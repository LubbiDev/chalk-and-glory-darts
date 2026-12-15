import {resolveMatchDart} from '../engine.mjs?v=124';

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

export function routineNote({back,lie,streak,repeat}){
  if(back)return 'Set again · Same dart';
  if(lie==='blocked')return 'Blocked · Pick a line';
  if(streak>=2)return 'In the groove';
  if(lie==='guide')return 'Follow your marker';
  if(repeat)return 'Same line';
  if(streak===1)return 'In rhythm';
  return '';
}

// Both sides can think at the same time. A pending visit must never
// read the opponent's pre-rolled result or an unmarked subtraction.
export function visitTurn(state) {
  const {challenge:c,match501:m}=state;
  if(c?.kind!=='match501'||m?.finished||!m||m.event?.partner||m.festival||c.teamMate||c.festival||
     state.chalkerMatch||state.inTrial||state.ghostMode||state.spectator?.active||state.kevDemoActive||
     c.isIntroDemo||state.clinicActive||state.tutorialActive||!state.useAimGauge||
     ['mark_rival','oche_prep'].includes(c.phase))return '';
  if (c.onOche) return 'waiting';
  return c.phase==='throw'&&!state.busy&&!c.bust&&!c.noPeekFdi&&!c.darts?.length?'ready':'';
}

export function visitHeader(state) {
  const turn=visitTurn(state);
  if(!turn)return null;
  const {challenge:c,match501:m}=state;
  const waiting=turn==='waiting',counting=waiting&&c.countAway;
  return {waiting,score:m.playerScore,
    away:waiting?(counting?c.rivalFrom:(c.awayLive??c.rivalFrom)):m.rivalScore,
    counting:!!counting,needsDouble:!!(m.doubleIn&&!m.playerIsIn),
    guided:m.event?.kind==='friendly'&&m.event.scoring==='auto'};
}

export const openers=Object.freeze(['BULL','25',...['T','D','S'].flatMap(ring=>
  Array.from({length:20},(_,i)=>ring+(20-i)))]);
export function permittedOpener(bed,needsDouble) {
  return openers.includes(bed)&&(!needsDouble||bed==='BULL'||bed[0]==='D');
}

export function rehearse({score,needsDouble,guided},bed) {
  if(!permittedOpener(bed,needsDouble))return null;
  // One natural alternative, including an accidental treble on the single.
  const other=bed==='BULL'?'25':bed==='25'?'BULL':(bed[0]==='S'?'T':'S')+bed.slice(1);
  function outcome(code){
    if(!guided)return {code};
    const res=resolveMatchDart(score,code,{doubleIn:needsDouble,isIn:!needsDouble});
    return {code,left:res.newScore,status:res.status};
  }
  return [outcome(bed),outcome(other)];
}
