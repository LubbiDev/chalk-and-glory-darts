import {bedValue,resolveMatchDart,canLeaveFinish,getRealOcheAdvice,isCheckoutable1Dart,
  isCheckoutable2Dart,isCheckoutable3Dart} from '../engine.mjs?v=175';

// The line comes from the previous action, never the scatter or where
// the next dart will land. A different target needs a fresh sight picture.
export function carryLine(memory,visit,bed,lie,now,style){
  if(!memory||!visit||visit!==memory.visit||visit.darts?.length!==memory.index||
     memory.bed!==bed||visit.bust||visit.noPeekFdi||memory.style!==style||
     lie?.lie==='blocked'||now<memory.released||now-memory.released>3600)return null;
  return memory;
}

// Repeat the natural left/right start and the pace of the previous draw.
// Any new input, tremor, trim, flight and actual score stay independent.
export function rememberLine(visit,gauge,now,style){
  if(!['301','501','sector_combo'].includes(gauge.mode)||!visit||visit.noPeekFdi||
      !gauge.isOche||!gauge.aimedBed||!Array.isArray(visit.darts)||visit.darts.length>=2)return null;
  const o=gauge.oche;
  if(o.state!=='paused'||o.arcT>2.02||o.arcT<.05)return null;
  return {visit,bed:gauge.aimedBed.code,index:visit.darts.length+1,released:now,style,
    seed:o.swaySeed};
}

export function routineNote({back,lie,streak,repeat,lastShot}){
  if(back)return 'Set again · Same dart';
  if(lie==='blocked')return 'Blocked · Pick a line';
  // A missed bed can still earn a timing bonus. Name the pace alone.
  if(lastShot && lastShot.aim!==lastShot.code)
    return streak>=2?'Steady tempo':streak===1?'Even pace':'';
  if(streak>=2)return 'In the groove';
  if(lie==='guide')return 'Follow your marker';
  if(repeat)return 'Same line';
  if(streak===1)return 'In rhythm';
  return '';
}

// Share the score strip's visibility rule. While a player is chalking
// a high visit the planner can only repeat the score it started from.
export function publicThrowScore(c,auto){
  return auto?Number.isFinite(c.liveRem):!c.noPeekFdi&&c.liveRem<=189&&c.darts.length<3;
}

// Check the previous aim against the score after the actual landing.
// Any route that keeps a finish alive is fair, including splitting a double.
export function keepsCheckout(score,darts,bed){
  const {bust,doubledOut,newScore}=resolveMatchDart(score,bed);
  if(bust||doubledOut)return doubledOut;
  if(darts===1)return !isCheckoutable1Dart(score);
  if(darts===2)return !isCheckoutable2Dart(score)||isCheckoutable1Dart(newScore);
  return !isCheckoutable3Dart(score)||isCheckoutable2Dart(newScore);
}

// A spectator can inspect the last hit, never the simulated next dart.
// Distinguish what can still be won now from a leave for the next visit.
export function watchVisit({from,live,shots,result},favDouble){
  const thrown=shots.length;
  if(result==='Bust')return {math:'Bust · Back to '+from,lead:'Visit ends',route:[]};
  const math=thrown?`${from} − ${from-live} = ${live}`:`${live} to go`;
  if(!live)return {math,lead:'Game shot · '+shots.at(-1),route:[]};
  const left=result?3:3-thrown;
  const now=[null,isCheckoutable1Dart,isCheckoutable2Dart,isCheckoutable3Dart][left]?.(live);
  if(now){
    const route=isCheckoutable1Dart(live)?[live===50?'BULL':'D'+live/2]:getRealOcheAdvice(live,left,favDouble).route;
    return {math,lead:result?'Next visit':route.length===1?'For the leg':'One way out',route};
  }
  if(live<=170&&!isCheckoutable3Dart(live))return {math,lead:result?'Bogey · No three-dart out':'Bogey · Set up a finish',route:[]};
  if(!result&&live<=170)return {math,lead:'Set up the next visit',route:[]};
  return {math,lead:result?'Visit complete':thrown===2?'Last dart':thrown?'Two darts left':'Three darts',route:[]};
}

// Both sides can think at the same time. A pending visit must never
// read the opponent's pre-rolled result or an unmarked subtraction.
export function visitTurn(state) {
  const {challenge:c,match501:m}=state;
  if(c?.kind!=='match501'||m?.finished||!m||m.event?.partner||m.festival||c.teamMate||c.festival||
     state.chalkerMatch||state.inTrial||state.g44Exam?.active||state.dailyRun||state.stage==='CALIBRATION'||
     state.ghostMode||state.spectator?.active||state.kevDemoActive||
     c.isIntroDemo||state.clinicActive||state.tutorialActive||!state.useAimGauge||
     ['mark_rival','oche_prep'].includes(c.phase))return '';
  if (c.onOche) return 'waiting';
  if(c.phase!=='throw'||state.busy||c.bust||c.noPeekFdi||c.replySaved||c.inFlight)return '';
  const played=c.darts?.length||0;
  if(played && (played>=3||state.dartsLeft!==3-played||!Number.isInteger(c.liveRem)||c.liveRem<2))return '';
  return 'ready';
}

export function visitHeader(state) {
  const turn=visitTurn(state);
  if(!turn)return null;
  const {challenge:c,match501:m}=state;
  const waiting=turn==='waiting',counting=waiting&&c.countAway;
  const friendly=m.event?.kind==='friendly',auto=friendly&&m.event.scoring==='auto';
  const played=waiting?0:c.darts?.length||0;
  const from=!!played&&!publicThrowScore(c,auto);
  const score=played&&!from?c.liveRem:m.playerScore;
  // Only friendlies can ask for a route comparison. A self-marked visit
  // can compare finish vs setup, but cannot ask for either subtraction.
  const study=friendly&&!from&&state.hintMode!=='blind'&&(auto||score<=189);
  return {waiting,score,from,visitStart:m.playerScore,darts:3-played,
    away:waiting?(counting?c.rivalFrom:(c.awayLive??c.rivalFrom)):m.rivalScore,
    counting:!!counting,needsDouble:!!(m.doubleIn&&!m.playerIsIn),
    guided:study&&auto,study,fav:state.favDouble};
}

export const openers=Object.freeze(['BULL','25',...['T','D','S'].flatMap(ring=>
  Array.from({length:20},(_,i)=>ring+(20-i)))]);
export function permittedOpener(bed,needsDouble) {
  return openers.includes(bed)&&(!needsDouble||bed==='BULL'||bed[0]==='D');
}

// The centre is double 25. The green 25 is a single and cannot open.
export function openingLesson(fav){
  const bed=permittedOpener(fav,true)&&fav!=='BULL'?fav:'D16';
  return {bed,tip:bed+' scores '+bedValue(bed)+'. Any double or the centre bull opens. The outer 25 scores zero until then.'};
}

// A short opening call may have just one scoring dart. Give the learner
// the operation, even then, and leave the answer for the keypad.
export function openingSumCue(codes){
  const term=code=>code==='BULL'?'(2 × 25)':code==='MISS'?'0':
    code[0]==='D'?'(2 × '+code.slice(1)+')':code[0]==='T'?'(3 × '+code.slice(1)+')':String(bedValue(code));
  return 'Count from '+codes[0]+' · '+codes.map(term).join(' + ')+' = ?';
}

// Keep the three physical landings for the camera. Only the scoring
// suffix belongs on the marker's pad or in a confirmed equation.
export function openingReceipt(codes,ignored=0){
  const counted=codes.slice(ignored);
  const line=ignored?codes.slice(0,ignored).map(code=>code+' (0)').join(' · ')+
    (counted.length?' · '+counted.join(' + '):''):codes.join('+');
  return {counted,line};
}

export function rehearse({score,needsDouble,guided,visitStart=score},bed) {
  if(!permittedOpener(bed,needsDouble))return null;
  // One natural alternative, including an accidental treble on the single.
  const other=bed==='BULL'?'25':bed==='25'?'BULL':(bed[0]==='S'?'T':'S')+bed.slice(1);
  function outcome(code){
    if(!guided)return {code};
    const res=resolveMatchDart(score,code,{doubleIn:needsDouble,isIn:!needsDouble,visitStartScore:visitStart});
    return {code,left:res.newScore,status:res.status};
  }
  return [outcome(bed),outcome(other)];
}

// Only an automatic friendly may suggest a route. The full selector
// still lets the player test any bed. Nothing is selected for them.
export function planTargets(h){
  if(h.needsDouble)return ['D20','D16','D12','BULL'];
  const high=['T20','T19','T18','BULL'];
  if(!h.guided||h.from||!canLeaveFinish(h.score,h.darts))return high;
  const {score,darts}=h;
  const win=isCheckoutable1Dart(score)?(score===50?'BULL':'D'+score/2):null;
  if(win&&darts===1)return [win];
  const {route,alts}=getRealOcheAdvice(score,darts,h.fav);
  // If a direct double is awkward, compare a single to a favourite.
  // Prefer different leaves to four ways of scoring the same points.
  const setup=[bedValue(h.fav||'D20'),32,40,36,24,20,16,8,4,50].map(n=>score-n);
  const singles=setup.filter(n=>n>=1&&n<=20).map(n=>'S'+n);
  const trebles=setup.filter(n=>n>=3&&n<=60&&n%3===0).map(n=>'T'+n/3);
  const pair=score>=72&&score<=80&&score%2===0?'D20':null;
  const options=[win,route[0],...alts.map(a=>a[0]),pair,...singles,...trebles,...high,...openers];
  // On 101 with two darts only T17 keeps the finish alive. With three,
  // T20 leaves 41 and two darts. With one, both are reasonable setups.
  const direct=isCheckoutable2Dart(score)&&(darts!==3||score<=100);
  const possible=direct?isCheckoutable1Dart:
    isCheckoutable3Dart(score)?isCheckoutable2Dart:left=>canLeaveFinish(left,darts-1);
  const picks=new Map();
  for(const bed of options){
    if(!permittedOpener(bed,false))continue;
    const left=score-bedValue(bed);
    if(bed!==win){
      if((score<=40&&bed[0]!=='S')||(bed==='25'&&score<50)||(left===2&&score!==3))continue;
      const setupOnly=darts===1&&bed===route[0]&&isCheckoutable2Dart(left);
      if(!setupOnly&&!possible(left))continue;
    }
    if(!picks.has(left))picks.set(left,bed);
    if(picks.size===4)break;
  }
  return [...picks.values()];
}

function finishName(n){
  return n===50?'Bull':'D'+n/2;
}

function routeLine(h,item){
  const {code,left,status}=item;
  const darts=h.darts-1;
  // Even the DOM of a self-marked comparison must omit the answers.
  const result=(kind,detail)=>({code,kind,detail,
    points:h.guided&&status!=='checkout'&&status!=='not_in'?left:null});
  if(status==='checkout')return result('win','Game shot');
  if(status==='bust')return result('bust',h.guided?'Bust · back to':'Bust');
  if(status==='not_in')return result('out','Still need a double');
  if(isCheckoutable1Dart(left)){
    if(!h.guided)return result('double',darts?'One dart to win':'One-dart out next visit');
    return result('double',finishName(left)+(darts?' to win':' next visit'));
  }
  if(darts===2&&isCheckoutable2Dart(left)){
    if(h.guided){
      const pair=getRealOcheAdvice(left,2,h.fav).route;
      if(pair.length===2)return result('finish',pair.map(x=>x==='BULL'?'Bull':x).join(' → '));
    }
    return result('finish','Finish in two');
  }
  if(!darts){
    if(left<=170&&!isCheckoutable3Dart(left))return result('bogey','Bogey · no out in 3');
    if(isCheckoutable3Dart(left))return result('next','Finish next visit');
    return result('score','Keep scoring');
  }
  if(h.guided&&darts===1&&left<=110){
    const next=getRealOcheAdvice(left,1,h.fav).route[0];
    const set=resolveMatchDart(left,next);
    if(!set.bust&&isCheckoutable1Dart(set.newScore))
      return result('setup',(next==='BULL'?'Bull':next)+' sets up '+finishName(set.newScore));
  }
  if(!canLeaveFinish(left,darts))return result('score','Keep scoring');
  return result('setup','Set up next visit');
}

// The second line is the other bed on the same wire. At a double the
// outside wire matters too. It uses a dart and leaves the same score.
export function readPlan(h,bed){
  if(!h?.study||h.from||![1,2,3].includes(h.darts)||!permittedOpener(bed,h.needsDouble))return null;
  const scenarios=rehearse({...h,guided:true},bed);
  if(bed[0]==='D')scenarios.push({code:'MISS',left:h.score,status:h.needsDouble?'not_in':'score'});
  return scenarios.map(item=>routeLine(h,item));
}
