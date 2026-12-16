// Club competitions have their own ledger. No short start can count as
// an exhibition scalp, a normal match, an Academy star or a fastest leg.
import { BOT_PROFILES, FORM, rivalForm, simulateBotMatchVisit } from '../bots.mjs?v=152';
import { BILL, CAST, performer, dressVisit } from './exhibition.mjs?v=152';

export const nights = [
  {id:'clock', title:'Against the clock', rival:'dot', from:68, away:32, mood:'boozer',
    note:'Dot has left her favourite double. Three darts in hand. Recover if the treble slips.'},
  {id:'rush', title:'The quick change', rival:'flash', from:99, away:40, mood:'league',
    note:'Mick is waiting on tops. You need all three darts to finish 99. Plan the whole visit.'},
  {id:'velvet', title:'The long way home', rival:'silk', from:188, away:116, mood:'sunday',
    note:'Too much for one visit. Leave a score you can finish next time and watch Vic’s reply.'},
  {id:'ice', title:'Silence, please', rival:'ice', from:170, away:50, mood:'ally_pally',
    note:'The biggest possible finish. Can you take it out before Faye returns for the bull?'},
  {id:'needle', title:'Last chance', rival:'gauge', from:2, away:2, mood:'league',
    note:'Both on double one. An inside single busts the visit. Keep your nerve.'},
];
export const competitionName = {cup:'East End Open',league:'Pub league'};
export const rivalById = id=>performer(id) || (Object.hasOwn(BOT_PROFILES,id)?BOT_PROFILES[id]:null);
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const you='you';
const forms=Object.keys(FORM);
const formId=id=>forms.includes(id)?id:'league';
export const roundName=(kind,n)=>kind==='cup'?['Quarter-final','Semi-final','Final'][n]:'Match '+(n+1)+' of 5';
function shuffle(pool,rng) {
  const out=pool.slice();
  for(let i=out.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
export function decider(id){
  const row=nights.find(x=>x.id===id);
  return row?{...row,kind:'night',game:'301',first:true,round:'Decider'}:null;
}
export function newSeason(kind,form='league',rng=Math.random) {
  if(!Object.hasOwn(competitionName,kind))throw new RangeError('Unknown competition');
  const pool=kind==='cup'?BILL.map(x=>x.id):Object.keys(BOT_PROFILES);
  const entrants=[you,...shuffle(pool,rng).slice(0,kind==='cup'?7:5)];
  return {kind,form:formId(form),entrants,rounds:[],id:Math.floor(rng()*2147483647)};
}
const winner=g=>g.players[g.won];
export function pairings(s) {
  const i=s.rounds.length;
  if(s.kind==='cup'){
    const live=i?s.rounds[i-1].map(winner):s.entrants;
    return Array.from({length:Math.floor(live.length/2)},(_,j)=>live.slice(j*2,j*2+2));
  }
  if(i>=5)return [];
  // Round robin with a fixed pivot. Every pair plays exactly once, with
  // two or three starts per player across the five rounds.
  const [pivot,...field]=s.entrants;
  const at=n=>field[(n+i+5)%5];
  return [i%2?[at(0),pivot]:[pivot,at(0)], [at(1),at(-1)],[at(-2),at(2)]];
}
export function fixture(s) {
  if(!s)return null;
  const i=s.rounds.length, pair=pairings(s).find(p=>p.includes(you));
  if(!pair)return null;
  const cup=s.kind==='cup',game=cup&&i===2?'501':'301';
  const rival=pair.find(p=>p!==you);
  const mood=cup?['boozer','league','ally_pally'][i]:['sunday','boozer','boozer','league','league'][i];
  return {kind:s.kind,id:s.id,index:i,rival,form:s.form,first:pair[0]===you,game,mood,
    title:competitionName[s.kind],from:Number(game),away:Number(game),round:roundName(s.kind,i)};
}
export function table(s) {
  const rows=s.entrants.map(id=>({id,played:0,points:0,wins:0,darts:0,scored:0,avg:0}));
  for(const round of s.rounds)for(const g of round)g.players.forEach((id,i)=>{
    const r=rows.find(x=>x.id===id);
    r.played++;
    if(i===g.won){r.points+=2;r.wins++;}
    r.scored+=g.scored[i];r.darts+=g.darts[i];
    r.avg=r.darts?3*r.scored/r.darts:0;
  });
  return rows.sort((a,b)=>b.points-a.points||b.avg-a.avg);
}
export function champions(s) {
  if(!s || pairings(s).length)return [];
  if(s.kind==='cup')return [winner(s.rounds[2][0])];
  const rank=table(s);
  return rank.filter(p=>p.points===rank[0].points && p.avg===rank[0].avg).map(p=>p.id);
}
export function playFixture(players,start,form,rng=Math.random) {
  const bots=players.map(id=>rivalForm(rivalById(id),form));
  const remaining=[start,start],flow=bots.map(b=>b.flowStart),darts=[0,0],d1=[0,0];
  for(let turn=0;turn<1000;turn++) {
    const i=turn%2,other=1-i;
    const result=simulateBotMatchVisit(dressVisit(bots[i],1+Math.floor(turn/2)),{
      startScore:remaining[i],rivalScore:remaining[other],botFlow:flow[i],rng,
      rivalName:bots[other].name,priorD1Darts:d1[i]
    });
    darts[i]+=result.dartsThrown;
    remaining[i]=result.endScore;
    d1[i]+=result.d1Darts;
    flow[i]=result.botFlowAfter;
    if(result.won)return {players,won:i,darts,scored:remaining.map(n=>start-n)};
  }
  throw new Error('Leg did not finish');
}
// Simulate the rest of the draw in the same transaction, even on elimination.
// Replaying a result screen or loading a stale checkpoint cannot advance twice.
export function enterResult(s,event,won,m,rng=Math.random) {
  const booked=fixture(s);
  if(!booked || ['kind','id','index','rival','game'].some(k=>event[k]!==booked[k]))return false;
  const proposed={...s,rounds:s.rounds.slice()};
  do {
    const start=s.kind==='cup'&&proposed.rounds.length===2?501:301;
    const results=pairings(proposed).map(players=>{
      const i=players.indexOf(you);
      if(i===-1)return playFixture(players,start,s.form,rng);
      const order=(home,away)=>i?[away,home]:[home,away];
      return {players,won:won?i:1-i,darts:order(m.dartsThrown,m.awayDarts||0),
        scored:order(start-m.playerScore,start-m.rivalScore)};
    });
    proposed.rounds.push(results);
  }while(!won && s.kind==='cup' && proposed.rounds.length<3);
  s.rounds=proposed.rounds;
  return true;
}

export function readSeason(raw,kind) {
  if(!raw || !['cup','league'].includes(kind)||raw.kind!==kind||!Array.isArray(raw.entrants)
    ||!Array.isArray(raw.rounds)||count(raw.id)!==raw.id)return null;
  const cup=kind==='cup', field=raw.entrants;
  if(field.length!==(cup?8:6)||field[0]!==you||new Set(field).size!==field.length||
    !field.slice(1).every(id=>cup?!!performer(id):Object.hasOwn(BOT_PROFILES,id))||raw.rounds.length>(cup?3:5))return null;
  const s={kind,id:raw.id,form:formId(raw.form),entrants:field.slice(),rounds:[]};
  for(const round of raw.rounds) {
    const pairs=pairings(s);
    const start=cup&&s.rounds.length===2?501:301;
    if(!Array.isArray(round)||round.length!==pairs.length || !round.every((g,j)=>
      Array.isArray(g?.players)&&g.players.length===2&&pairs[j].every((id,i)=>id===g.players[i])
      &&[0,1].includes(g.won)&&Array.isArray(g.darts)&&g.darts.length===2&&g.darts.every(x=>count(x)===x)
      &&Array.isArray(g.scored)&&g.scored.length===2&&g.scored[g.won]===start&&g.scored[1-g.won]<=start-2
      &&g.scored.every(n=>count(n)===n)
    ))return null;
    s.rounds.push(round);
  }
  return s;
}
export function readLedger(raw={}) {
  const result={cup:readSeason(raw?.cup,'cup'),league:readSeason(raw?.league,'league'),
    cups:count(raw?.cups),titles:count(raw?.titles),duels:{},records:{},situations:{},history:{},formLog:[]};
  for(const n of nights){
    const p=raw?.duels?.[n.id];
    result.duels[n.id]={wins:count(p?.wins),losses:count(p?.losses),best:count(p?.best)};
  }
  for(const r of [...CAST,...Object.values(BOT_PROFILES)]) {
    const p=raw?.records?.[r.id];
    if(p)result.records[r.id]={wins:count(p.wins),losses:count(p.losses),checkout:Math.min(170,count(p.checkout))};
    const scene=raw?.situations?.[r.id];
    if(scene&&r.signature)result.situations[r.id]={wins:count(scene.wins),losses:count(scene.losses),best:count(scene.wins)?count(scene.best):0};
    const h=raw?.history?.[r.id];
    if(h && typeof h.won==='boolean' && /^(?:BULL|D(?:[1-9]|1[0-9]|20))$/.test(h.bed)){
      result.history[r.id]={won:h.won,bed:h.bed,streak:count(h.streak)};
    }
  }
  if(Array.isArray(raw?.formLog)) result.formLog=raw.formLog.filter(x=>forms.includes(x?.form)&&typeof x?.won==='boolean').slice(-12);
  return result;
}
export function rememberLeg(ledger,m,rival,won,bed) {
  // A film challenge is a rehearsal from an uneven score. It cannot
  // decide a rivalry, qualify an opponent or complete a pressure leg.
  if(m.event?.kind==='friendly'&&m.event.filmLeg)return;
  // The pressure legs have uneven starts and a fixed order of throw.
  // Keep these records separate from full legs and Tour meetings.
  if(m.event?.kind==='friendly'&&m.event.situation){
    const record=ledger.situations[rival.id]??={wins:0,losses:0,best:0};
    record[won?'wins':'losses']++;
    if(won&&m.dartsThrown>0)record.best=Math.min(record.best||Infinity,m.dartsThrown);
    return;
  }
  // Team results belong to the pairing. Don't turn a partner's finish
  // into a personal scalp, or a pairs loss into a singles rivalry.
  if(!m.event?.partner && !m.festival){
    const record=ledger.records[rival.id]??={wins:0,losses:0,checkout:0};
    record[won?'wins':'losses']++;
    if(won&&bed)record.checkout=Math.max(record.checkout,Math.min(170,count(m.checkout)));
  }
  const h=ledger.history[rival.id];
  if(bed&&!m.event?.partner)ledger.history[rival.id]={won,bed,streak:h?.won===won?Math.min(999,h.streak+1):1};
  if(!rival.signature && !m.event?.practice){
    ledger.formLog.push({form:formId(m.form),won});
    ledger.formLog=ledger.formLog.slice(-12);
  }
  const event=m.event;
  if(!event)return;
  if(event.kind==='night'){
    const r=ledger.duels[event.id];
    if(won){r.wins++;r.best=Math.min(r.best||Infinity,m.dartsThrown);}
    else r.losses++;
  }else if(['cup','league'].includes(event.kind)&&enterResult(ledger[event.kind],event,won,m)){
    if(champions(ledger[event.kind]).includes(you))ledger[event.kind==='cup'?'cups':'titles']++;
  }
}
export function suggestForm(ledger,form) {
  const recent=ledger.formLog.filter(row=>row.form===form).slice(-5);
  if(recent.length<4)return null;
  const wins=recent.filter(x=>x.won).length;
  const next=forms[forms.indexOf(form)+(wins>=recent.length-1?1:wins<=1?-1:0)];
  return next && next!==form?{form:next,wins,legs:recent.length}:null;
}
export function callback(ledger,id){
  const h=ledger.history[id];
  if(!h)return '';
  const bed=h.bed==='BULL'?'the bull':h.bed;
  const line=h.won?{
    dot:`${bed} last time. You were four seconds ahead of schedule.`,
    flash:`You hit ${bed}. I’d already started the next leg.`,
    gauge:`I measured that ${bed}. Had room to spare.`,
    kit:`After that ${bed} I changed my shirt. Twice.`,
    chip:`You hit ${bed} before my order came. Still waiting.`,
    sal:`${bed}? The balcony still talks about it.`,
    silk:`I’ve had that ${bed} polished for you.`,
    ice:`You hit ${bed}. I remember the silence.`,
  }[id]:null;
  if(line)return line;
  if(h.streak>1)return h.won?`${h.streak} in a row for you. I’m due a turn.`:`${h.streak} on the spin. Still think I’m lucky?`;
  return h.won?`You got me on ${bed}. I owe you a leg.`:`Remember my ${bed}? I’ve been practising it.`;
}
