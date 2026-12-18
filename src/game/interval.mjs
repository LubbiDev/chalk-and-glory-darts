// Local, short-lived scorecards. Portable files contain the permanent
// player record only. Never load a leg from another draw into this one.
import { rivalById, fixture, decider } from './circuit.mjs?v=183';
import { tourState,tourOrder,tourCalls } from './season.mjs?v=183';
import { rivalNotes } from './rivalry.mjs?v=183';
import { reviewVisit } from './film.mjs?v=183';
import { festivalTurn, restoreCricketMarks } from './festival.mjs?v=183';
import { FORM,simulateBotMatchVisit } from '../bots.mjs?v=183';
import { playerKey } from './config.mjs?v=183';
import { checksum } from './locker.mjs?v=183';
import { parseBedCode, resolveMatchDart, pinToBed, BOARD_MM } from '../engine.mjs?v=183';

export const rooms=['season','events','match','show'];
export const intervalKey=room=>playerKey('chalk_glory_table_v1.'+room);
const int=(n,max=99999)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const text=v=>typeof v==='string'&&v.length<1024&&!v.includes('<');
const bed=c=>typeof c==='string'&&/^(BULL|25|MISS|[SDTQ]([1-9]|1[0-9]|20))$/.test(c);
const row=r=>r&&(r.scored===null||r.scored==='BUST'||int(r.scored,240))&&int(r.rem);
const phases=['throw','miss_check','chalk_visit','chalk_rem','festival_count'];
export function roomFor(event,show){
  if(!event)return show?'show':'match';
  if(event.kind==='tour')return 'season';
  if(event.kind==='friendly'&&(event.filmLeg||event.situation&&event.pressureBoard===true))return 'show';
  return event.kind==='friendly'?'match':'events';
}

export function trophyRoom(event,show){
  const room=roomFor(event,show);
  return room==='season'?'career':room==='events'?'club':room;
}

// A saved leg may predate the optional record of a rival's opening.
// Keep a resumption playable even when those darts don't match the slate.
function matchesOpening(m){
  const shots=m.rivalOpening,rows=m.rivalRows;
  if(!Array.isArray(shots)||![3,6].includes(shots.length)||m.awayDarts!==shots.length||
    m.startScore!==501||(m.event?.away??501)!==501||rows.length!==1+shots.length/3||
    rows[0].rem!==501||rows[0].scored!==null||rows.at(-1).rem!==m.rivalScore)return false;
  return rows.slice(1).every(({scored,rem},i)=>shots[i*3]?.from===rows[i].rem&&
    shots[i*3+2]?.after===rem&&scored===rows[i].rem-rem);
}

// Replay an interrupted reply using the same stream, including any pair
// partner and the second opponent. Cosmetic randomness remains independent.
export function visitRandom(seed){
  let x=seed>>>0;
  return ()=>{
    x=(Math.imul(1664525,x)+1013904223)>>>0;
    return x/4294967296;
  };
}
// V5 changes grouping, not routes. A resumed leg keeps its original
// scatter even when the interruption was on the human's turn.
const currentReply=5;
export function replyModel(match){
  return match?.festival?.kind==='cricket'?3:match?.classicScatter?4:currentReply;
}
// A seeded reply can include every player in a team rotation. Keep
// both the random stream and the targeting model until the human returns.
export function replyStream(seed,version){
  const rng=visitRandom(seed);
  return {rng,festival(state,bot){
    // Version 3 first looks for a winning Cricket dart. Earlier replies
    // retain their target and scatter even after repeated interruptions.
    return festivalTurn(state,bot,rng,version===3);
  },visit(bot,options){
    // Keep interrupted visits on their original routes, even if reloaded
    // between team-mates. Version 4 introduces the new finishing plans.
    const profile=version===currentReply?bot:version===4?{...bot,classicScatter:true}:
      {...bot,classicScatter:true,classicSetup:true,originalBoard:version!==2&&version!==3};
    return simulateBotMatchVisit(profile,{...options,rng});
  }};
}
export function newSeed(rng=Math.random){return Math.floor(rng()*4294967296);}
export function sameFixture(a,b){
  return !!a&&!!b&&['edition','tourFormat','proFrom','kind','id','year','month','index','game','rival','partner','other'].every(k=>a[k]===b[k])&&
    ['team','opponents'].every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]));
}
function currentEvent(event,d){
  if(!event)return null;
  switch(event.kind){
    case 'tour':return tourState(d.tour)?.next;
    case 'cup':
    case 'league':return fixture(d.ledger?.[event.kind]);
    case 'night':return decider(event.id);
    case 'friendly':
      if(event.filmLeg){
        // Two-player films lend the human the featured visit. The
        // opponent's solo highlight starts at a different score.
        const parts=['decidingLeg','sameDouble','bullReply'].filter(k=>event[k]);
        if(parts.length>1||parts.length&&event[parts[0]]!==true)return null;
        const reel=event.decidingLeg?{rival:'stan',from:141,away:147}:
          event.sameDouble?{rival:'stan',from:104,away:32}:
          event.bullReply?{rival:'flash',from:121,away:40}:reviewVisit(event.rival);
        if(reel?.rival&&event.rival!==reel.rival)return null;
        if(event.filmLeg!==true||event.situation||!reel||event.from!==reel.from||event.away!==reel.away||
          event.first!==true||event.game!=='301'||event.format==='bo3'||!text(event.subtitle))return null;
      }
      if(event.situation){
        const notes=rivalNotes(event.rival);
        // Early scouting cards let the guest throw first even with a
        // finish. Preserve a saved leg exactly as it was being played.
        const legacy=event.first===false&&(
          event.rival==='silk'&&event.from===138&&event.away===121||
          event.rival==='ice'&&event.from===40&&event.away===170||
          // Earlier 220 and 301 starts hid the switch to 19 or 18.
          event.rival==='basil'&&event.from===120&&event.away===220||
          event.rival==='dino'&&event.from===201&&event.away===301||
          ['chip','len','mo','pip','ida','reg','vera','ezra','nora','eli','pearl','rhea','gus','ada'].includes(event.rival)
            &&event.from===notes?.score&&event.away===notes?.rival);
        if(!notes||!legacy&&(event.from!==notes.score||event.away!==notes.rival||event.first!==!notes.guestFirst)||
           event.game!=='301'||event.format==='bo3'||!text(event.subtitle))return null;
      }
      return event.practice&&(event.scoring===undefined||['auto','self','both'].includes(event.scoring))&&event.id===event.rival&&['301','301di','501','170'].includes(event.game)&&text(event.title)&&text(event.round)?event:null;
    default:return null;
  }
}
function hasLaunch(f){
  if(!f?.start||!f.end)return false;
  // A pre-crest replay has no correction. Reject malformed optional
  // coefficients before they can displace an off-axis replay off the stage.
  if(f.arcLift!=null&&(!Number.isFinite(f.arcLift)||f.arcLift<0||f.arcLift>16))return false;
  if(f.held!=null&&f.opening!=null)return false;
  const q=f.held??f.opening;
  return q==null||Array.isArray(q)&&q.length===5&&q.every(Number.isFinite)&&
    Math.abs(Math.hypot(q[0],q[1],q[2],q[3])-1)<.00001&&
    (f.held!=null?q[0]*q[0]+q[1]*q[1]<.25&&q[4]>.25&&q[4]<=1:q[4]>=.08&&q[4]<=1.12);
}
function ready(m,turn,ch){
  if(!m||m.finished||!Object.hasOwn(FORM,m.form)||!int(m.playerScore)||!int(m.rivalScore)||
    !int(m.visitNum)||!m.visitNum||!int(m.dartsThrown)||!int(m.awayDarts)||
    ![m.playerRows,m.rivalRows].every(rows=>Array.isArray(rows)&&rows.length&&rows.every(row))||
    !Array.isArray(m.auditNotes)||!text(m.lastDaveNote))return false;
  if(m.review&&(!Array.isArray(m.review)||!m.review.every(s=>bed(s.hit)&&bed(s.aim)&&hasLaunch(s.flight))))return false;
  const f=m.festival;
  if(f){
    if(f.kind!==m.event?.special||!Array.isArray(f.visit)||!Array.isArray(f.sides)||f.sides.length!==2
      || ![0,1].includes(f.side)||!Array.isArray(f.history)||
      !f.sides.every(side=>int(side?.score)&&int(side?.turns)&&Array.isArray(side?.marks)&&side.marks.length===7&&side.marks.every(n=>int(n,3))))return false;
  }else if(m.playerScore<2||m.rivalScore<2||m.playerScore>m.startScore||m.rivalScore>(m.event?.away??m.startScore))return false;
  if(turn==='away')return !f||(f.side===1&&f.won===null);
  if(turn==='start')return true;
  if(turn!=='you'||!ch||!phases.includes(ch.phase)||!Array.isArray(ch.darts)||
      !ch.darts.every(bed)||ch.darts.length>3||ch.startScore!==m.playerScore||
      (ch.breathAt!=null&&!int(ch.breathAt,Math.min(2,ch.darts.length)))||
      !Array.isArray(ch.dartCoords)||ch.dartCoords.length!==ch.darts.length||
      !ch.dartCoords.every((p,i)=>p&&p.code===ch.darts[i]&&Number.isFinite(p.x)&&Number.isFinite(p.y)))return false;
  if(f)return f.side===0&&f.visit.length===ch.darts.length&&f.visit.every((p,i)=>p.code===ch.darts[i])&&
    f.visit.reduce((sum,h)=>sum+h.points,0)===ch.visitTotal&&['throw','festival_count'].includes(ch.phase);
  let rem=m.playerScore,inPlay=!ch.beganOutside;
  if(!Array.isArray(ch.dartEntries)||ch.dartEntries.length!==ch.darts.length)return false;
  for(const [i,code] of ch.darts.entries()){
    if(code.startsWith('Q'))return false;
    const result=resolveMatchDart(rem,parseBedCode(code),{doubleIn:m.doubleIn,isIn:inPlay,visitStartScore:m.playerScore});
    if(result.newScore<2||result.bust||result.scoredValue!==ch.dartEntries[i]?.scored)return false;
    if(result.doubledIn)inPlay=true;
    rem=result.newScore;
  }
  return rem===ch.liveRem&&m.playerScore-rem===ch.visitTotal&&
    (ch.phase==='miss_check'?ch.missExpected===rem:ch.phase.startsWith('chalk')?ch.darts.length===3&&ch.expectedRem===rem:ch.phase==='throw'&&ch.darts.length<3);
}

export function readCard(raw,room,d){
  try{
    if(!raw||raw.length>2000000)return null;
    const data=raw.slice(8);
    if(raw.slice(0,8)!==checksum(data))return null;
    const c=JSON.parse(data);
    const m=c.match;
    if(!m||!int(c.seed,4294967295)||!int(c.saved,8640000000000000)||!rooms.includes(room)||room!==roomFor(m.event,c.show)||
      !['single','bo3'].includes(c.format)||![null,''].includes(c.show)&&!rivalById(c.show)||!rivalById(c.rival))return null;
    if(m.event){
      const live=currentEvent(m.event,d);
      if(!sameFixture(m.event,live)||c.rival!==live.rival||c.game!==live.game||c.match.startScore!==live.from)return null;
      m.event={...live,first:m.event.first===true};
      // The next leg can have a different difficulty. Keep the interrupted
      // leg on its original form, including pre-ranking replies.
      if(live.kind==='tour'){
        m.event.form=m.form;
        if(Array.isArray(m.tourOrder))m.tourOrder=tourOrder(tourState(d.tour));
        else delete m.tourOrder;
      }else delete m.tourOrder;
    }else if(!['301','301di','501'].includes(c.game)||m.startScore!==(c.game==='501'?501:301))return null;
    // Keep the scoring rhythm of an interrupted leg, including the
    // original marking rules on old cards which predate Tour choices.
    if(m.event?.kind!=='tour'||m.event.special||!m.tourCalls)delete m.tourCalls;
    else m.tourCalls=tourCalls(m.tourCalls);
    if(!ready(m,c.turn,c.visit))return null;
    if(c.replyVersion!==undefined&&(!int(c.replyVersion,currentReply)||!c.replyVersion))return null;
    if(!m.festival&&c.replyVersion!==currentReply)m.classicScatter=true;
    restoreCricketMarks(m);
    if(m.rivalOpening!==undefined&&!matchesOpening(m))delete m.rivalOpening;
    // Earlier builds used enlarged rings. Keep the score and original
    // angle where possible, and move only pins which no longer agree.
    if(c.mm===undefined) {
      function adapt(code,p){
        if(!p||code.startsWith('Q')||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
        const q=pinToBed(parseBedCode(code),p);
        p.x=q.x;
        p.y=q.y;
      }
      for (const p of c.visit?.dartCoords||[])adapt(p.code,p);
      for (const s of m.review||[])adapt(s.hit,s.flight.end);
    }
    return c;
  }catch{return null;}
}
export function encodeCard(state,rival,turn='you',seed=0,now=Date.now(),replyVersion=replyModel(state.match501)){
  const m=state.match501;
  if(!m||m.finished||state.inTrial||state.ghostMode||state.inIntroDemo||state.stage!=='LEVEL_9')return null;
  const {challenge:ch}=state;
  let visit=null;
  if(turn==='you'){
    if(ch?.kind!=='match501'||ch.onOche||ch.isIntroDemo||!phases.includes(ch.phase))return null;
    // No timers, screen coordinates, HTML, callbacks or scene objects.
    visit={};
    for(const k of ['phase','darts','scoringDarts','dartEntries','dartCoords','visitTotal','liveRem','expectedRem','beganOutside','startScore',
        'noPeekFdi','breathAt','slipInfo','missExpected','missPromptFrom','missSingle','missChecked','firstCall','countedFull','countedCall','cleanFirst','lastMark','loggedCall',
        'credited','mathWrongCount','usedMethodAssist','mathRatios','mathTimedOut','hopped','snappedPair','chalkChainBonusMs','awardedCoverXp','awardedBiasXp']){
      if(ch[k]!==undefined)visit[k]=ch[k];
    }
    if([-1,0,1].includes(ch.ocheSide))visit.ocheSide=ch.ocheSide;
    if(Number.isFinite(ch.aimSkill)&&ch.aimSkill>=0&&ch.aimSkill<=1)visit.aimSkill=ch.aimSkill;
    if(ch.darts.length===3&&ch.phase==='throw'){
      visit.phase=m.festival?'festival_count':'chalk_visit';
      if(!m.festival)visit.expectedRem=ch.startScore-ch.visitTotal;
    }
    if(m.festival?.won===0)visit.phase='festival_count';
  }
  const raw=JSON.stringify({
    replyVersion,
    saved:now, mm:BOARD_MM, turn, seed, game:state.matchGame, format:state.matchFormat, rival, show:state.showId||null,
    missed:state.missedDoubleStreak||0, mark:!!state.markRival, usedHint:!!state.usedHint, bev:!!state.bevMatchVisitActive,
    match:m,visit
  });
  return checksum(raw)+raw;
}
// The calendar keeps the selected competition in tour. Home shows both
// competitions without changing that selection or persisting a hover.
export function tourSlot(data,edition){
  return [data.tour,data.secondTour].find(t=>t?.v===edition);
}
export function scorecards(mastery){
  const key=(room,edition)=>intervalKey(room==='season'&&edition===3?'season.full':room);
  function clear(room,edition=mastery.data.tour?.v){
    if(!mastery.journal.current())return;
    try {localStorage.removeItem(key(room,edition));}catch{/* storage disabled */}
  }
  function retrieve(room,edition=mastery.data.tour?.v){
    try {
      const data=mastery.data;
      const context=room==='season'?{tour:tourSlot(data,edition)}:data;
      return readCard(localStorage.getItem(key(room,edition)),room,context);
    }catch{return null;}
  }
  function activateTour(edition){
    const data=mastery.data;
    if(!mastery.journal.current())return false;
    if(data.tour?.v===edition)return true;
    if(data.secondTour?.v!==edition)return false;
    [data.tour,data.secondTour]=[data.secondTour,data.tour];
    if(mastery.save())return true;
    [data.tour,data.secondTour]=[data.secondTour,data.tour];
    return false;
  }
  function put(state,rival,turn='you',seed=0,replyVersion){
    const m=state.match501;
    if(!m||!mastery.journal.current())return false;
    const room=roomFor(m.event,state.showId);
    // v2 bookings predate the edition field. Never write their visit to the pro card.
    const edition=m.event?.edition===3?3:2;
    if(room==='season'&&mastery.data.tour?.v!==edition)return false;
    const raw=encodeCard(state,rival,turn,seed,Date.now(),replyVersion);
    if(!raw)return false;
    try{localStorage.setItem(key(room,edition),raw);return true;}
    catch{return false;}
  }
  return {get:retrieve,put,clear,activateTour,reset(){
    if(!mastery.journal.current())return;
    for(const room of [...rooms.filter(r=>r!=='season'),'season.full','season']){
      try{localStorage.removeItem(intervalKey(room));}catch{/* storage disabled */}
    }
  }};
}
