// Keep the original key and raw JSON readable by older copies of the pub.
// A rolling copy protects normal play. A separate restore point survives
// subsequent saves after a deliberate import or reset.
import { STORAGE_KEY, DIFFICULTY_ORDER, DART_SETS } from './config.mjs?v=183';

export const backupKey = STORAGE_KEY + '.previous';
export const undoKey = STORAGE_KEY + '.before-restore';
export const maximumFileBytes = 5 * 1024 * 1024;
const marker = 'Chalk & Glory Darts';
const map = v => !!v && typeof v === 'object' && !Array.isArray(v);
const values = v => Object.values(v || {});
const finite = v => Number.isFinite(v) && Math.abs(v) <= Number.MAX_SAFE_INTEGER;
const bool = v => typeof v === 'boolean';
const nonNegative = v => finite(v) && v >= 0;
const count = v => Number.isSafeInteger(v) && v >= 0;
const fail = msg => { throw new Error(msg); };
function expect(ok, message = 'That file contains invalid player data.') {
  if (!ok) fail(message);
}
export function checksum(s) {
  // Detect accidental truncation or bit flips. No signing or authentication.
  let n = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 0x01000193);
  return (n >>> 0).toString(16).padStart(8, '0');
}
export function encodeProfile(player, now = Date.now()) {
  const content = JSON.stringify(player);
  return JSON.stringify({ game:marker, format:1, saved:now, checksum:checksum(content), player });
}

const protectedKeys = new Set([...Object.getOwnPropertyNames(Object.prototype), 'prototype']);
function checkTree(value, proLogs, depth=0) {
  expect(depth < 14);
  if (value == null || bool(value) || finite(value)) return;
  if (typeof value === 'string') {
    // Only short labels and game tokens, never HTML, code or asset URLs.
    expect(value.length <= 512 && !/[<>\u0000-\u001f]/u.test(value));
    return;
  }
  if (Array.isArray(value)) {
    expect(value.length <= (proLogs.has(value) ? 3000 : 1024));
    for (const item of value) checkTree(item, proLogs, depth+1);
    return;
  }
  expect(map(value));
  for (const [k,v] of Object.entries(value)) {
    expect(!protectedKeys.has(k) && k.length <= 256 && !/[<>"'&\\\u0000-\u001f]/u.test(k));
    checkTree(v, proLogs, depth+1);
  }
}
const enums = {
  difficulty:DIFFICULTY_ORDER, aimMode:['oche','2beat','3beat','scatter'],
  commentary:['stadium','all','captions','off'],
  careerMode:['progressive','free_roam'], delivery:['classic','drive','float'],
  entryStyle:['natural','high','level','low'],
  venueMood:['auto','boozer','sunday','league','ally_pally'], favDouble:['D16','D18','D20'],
  routingMode:['shortcuts','pro_ev'], proSkillTier:['pub','county','pro'],
  grip:['off','one','two','three','four','five'],
  dartSet:DART_SETS.map(d=>d.id),
};
function checkProfile(d) {
  expect(map(d) && map(d.items) && map(d.records) && map(d.levelStars) && count(d.xp),
    'That file is not a player save. Choose a file exported from the locker.');
  // Only first-to-six league seasons and their long majors may exceed
  // the ordinary array bound. Keep the file, depth and row checks intact.
  const proLogs=new Set([d.tour,d.secondTour].filter(t=>t?.v===3&&t.tourFormat===1).map(t=>t.log));
  checkTree(d,proLogs);
  for (const [k,options] of Object.entries(enums)) if (k in d) expect(options.includes(d[k]));
  for (const k of ['bestStreak','streak','totalCorrect','totalAttempts','unlockedMaxIdx','gauntlet170Best','firstPintCompletedCount'])
    if (k in d) expect(count(d[k]));
  for (const k of ['levelPips','levelStars','promotedStages','placedLevels','seenIntros','seenLessons','stageStamps','level6Stamps','items','adaptive','adaptiveAim','flowBank','daily','records','checks','physical','cabinet','ledger','notebook','exhibition','lastOrders','sayings'])
    if (k in d) expect(map(d[k]));
  for (const k of ['promotedStages','placedLevels','seenIntros','seenLessons']) expect(values(d[k]).every(bool));
  expect(values(d.levelStars).every(n=>count(n)&&n<=3) && values(d.levelPips).every(count));
  for (const row of [...values(d.items), ...values(d.adaptive), d.adaptiveAim || {}]) {
    expect(map(row) && values(row).every(v=>finite(v)||bool(v)));
  }
  for (const row of values(d.stageStamps)) expect(map(row));
  for (const row of [...values(d.level6Stamps), ...values(d.stageStamps).flatMap(values)]) {
    expect(map(row));
    for (const v of values(row))
      expect(bool(v)||finite(v)||(Array.isArray(v) && v.every(x=>finite(x)||typeof x==='string'||bool(x))));
  }
  for (const k of ['placedStage','lastStage']) if (d[k]!=null)
    expect(/^(LEVEL_[0-9]|CALIBRATION|CHALKER_(301|501))$/.test(d[k]));
  for (const k of ['rivalStats','challengeBests']) if (k in d.records) expect(map(d.records[k]));
  for (const [k,v] of Object.entries(d.records)) if (k!=='rivalStats'&&k!=='challengeBests') expect(finite(v));
  for (const row of [...values(d.records.rivalStats),...values(d.exhibition)])
    expect(map(row) && values(row).every(x=>nonNegative(x)||bool(x)));
  for (const row of values(d.records.challengeBests))
    expect(finite(row)||(map(row)&&values(row).every(finite)));
  for(const t of [d.tour,d.secondTour])if(t!=null)expect(map(t)&&Array.isArray(t.log)&&Array.isArray(t.history));
  for (const [key, day] of Object.entries(d.daily?.history || {})) {
    expect(/^\d{4}-\d{2}-\d{2}$/.test(key)&&map(day)&&count(day.score)&&count(day.total));
    expect(Array.isArray(day.tiles)&&day.tiles.every(x=>['green','amber','red'].includes(x)));
    expect((!day.shotLogs||Array.isArray(day.shotLogs)) && values(day.shotLogs).every(x=>map(x)&&typeof x.label==='string'&&typeof x.tag==='string'&&nonNegative(x.ms)));
  }
  return d;
}
export function decodeProfile(raw) {
  expect(typeof raw==='string'&&raw.length<=maximumFileBytes, 'Choose a save file up to 5 MB.');
  let envelope;
  try { envelope = JSON.parse(raw); } catch { fail('Couldn’t read this file. Try a different copy.'); }
  expect(envelope?.game===marker && envelope.format===1 && count(envelope.saved) && envelope.saved<=8.64e15 && map(envelope.player),
    'Choose a Chalk & Glory Darts player save exported from the locker.');
  expect(checksum(JSON.stringify(envelope.player))===envelope.checksum,
    'The save has changed or is incomplete. Try a different copy.');
  return {saved:envelope.saved,player:checkProfile(envelope.player)};
}

// Never overwrite another tab's more recent progress. The owner of a stale
// tab can still export its in-memory record.
export function createJournal(allowWrite=()=>true) {
  let head, verified, damaged=false;
  let status='local';
  function notify(next) {
    if(status===next)return;
    status=next;
    if(typeof window!=='undefined' && typeof window.dispatchEvent==='function')
      window.dispatchEvent(new Event('player-storage'));
  }
  function load(migrate) {
    verified=undefined;damaged=false;
    try {
      head=localStorage.getItem(STORAGE_KEY);
      for(const index of [0,1]) {
        const str=index?localStorage.getItem(backupKey):head;
        if(str===null)continue;
        // Even an empty string or a lone damaged backup is existing data.
        damaged=true;
        try {
          const parsed=JSON.parse(str);
          if(!map(parsed)||!Object.keys(parsed).length)continue;
          const data=migrate(parsed);
          if(data) {
            verified=str;damaged=false;
            if(index)notify('recovered');
            return data;
          }
        } catch { /* roll back to the previous complete save */ }
      }
      if(damaged)notify('damaged');
    } catch { head=undefined;notify('unavailable'); }
    return null;
  }
  function save(player,prepare=false) {
    let rollback;
    try {
      const raw=JSON.stringify(player);
      const current=localStorage.getItem(STORAGE_KEY);
      // Storage may become readable again. Protect any record we never
      // loaded, including a surviving backup.
      if(head===undefined ? current!==null||localStorage.getItem(backupKey)!==null : head!==current){
        notify('conflict');return false;
      }
      if(damaged&&!prepare){notify('damaged');return false;}
      if(!allowWrite(player)){notify('incomplete');return false;}
      if(prepare){
        const previous=localStorage.getItem(undoKey);
        const undo=encodeProfile(prepare);
        localStorage.setItem(undoKey,undo);
        rollback=()=>{
          if(localStorage.getItem(undoKey)!==undo)return;
          if(previous===null)localStorage.removeItem(undoKey);
          else localStorage.setItem(undoKey,previous);
        };
        if(localStorage.getItem(undoKey)!==undo)throw new Error();
        if(localStorage.getItem(STORAGE_KEY)!==current){rollback();notify('conflict');return false;}
      }
      if(current!==raw){
        localStorage.setItem(STORAGE_KEY,raw);
        if(localStorage.getItem(STORAGE_KEY)!==raw)throw new Error();
        if(verified && verified!==raw){
          try { localStorage.setItem(backupKey,verified); } catch { /* primary takes precedence */ }
        }
      }
      head=verified=raw;damaged=false;
      if(status!=='recovered'||prepare)notify('local');
      return true;
    } catch {
      // A quota failure during an import or undo must leave the old
      // restore point available. Leave another tab's changes alone.
      if(rollback)try{
        if(localStorage.getItem(STORAGE_KEY)===(head??null))rollback();
      }catch{/* storage still unavailable */}
      notify('unavailable');return false;
    }
  }
  function current(){
    if(damaged||status==='incomplete')return false;
    try {
      if(localStorage.getItem(STORAGE_KEY)===head)return true;
      notify('conflict');
    }catch{notify('unavailable');}
    return false;
  }
  return {load,save,current,get status(){return status;},undo(){
    try {return localStorage.getItem(undoKey)||null;}catch{return null;}
  }};
}
