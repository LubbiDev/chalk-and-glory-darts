// Live release cues in seconds. Keep the fixed film and review clocks separate.
// Intake, second dart and third dart are different parts of a player's routine.
// Take the time back on the same line. The arm and the flight run at full speed.
import {actionFor,firstDart,turnBeat} from './actions.mjs?v=180';
import {gapForShot} from './tactics.mjs?v=180';

const rhythm={
  fast:  [.116,-.019,-.080],
  kick:  [.074,-.085, .029],
  dip:   [.041, .015,-.088],
  hold:  [.092,-.042,-.046],
  check: [.134, .034,-.098],
  lob:   [.115,-.094,-.019],
  push:  [.053,-.027,-.071]
};
const even=new Set(['riff','steady_eddie','stan','tess','ice','ida']);
const roadie=[.314,-.061,-.102];
const ms=n=>Math.round(n*1000)/1000;
const sector=code=>code==='BULL'||code==='25'?'25':code.slice(1);

// Only the intent of this dart, and the previous marks, may affect its clock.
// A saved reply with the same visible history must stage identically on resume.
export function visitPace(bot,tempo,shots,{visit=bot.visitNumber||1,lastScore,missed=false,squad=false,reduced=false}={}){
  const {id}=bot,type=actionFor(id).type;
  const steady=even.has(id),quick=type==='fast';
  const measure=type==='check'||type==='hold'||id==='nervy_nigel';
  const base=turnBeat(tempo),shape=id==='riff'?roadie:rhythm[type];
  const actor={id,visitNumber:visit};
  // A bad previous visit can hold up the walk-in. A running player takes
  // that breath here, rather than breaking up two clean throws at the treble.
  const breathe=!steady&&!squad&&(missed||lastScore==='BUST'||lastScore===26);
  const rolling=!steady&&lastScore>=100;
  const first=firstDart(tempo)+shape[0]+(breathe?.242:visit===1?.071:rolling?-.118:0);
  const lead=reduced?.16:ms(Math.min(1.414,Math.max(.83,first)));
  const prior=[];
  let at=lead,paused=breathe;
  return shots.map(({aimed,isMatchDart},i)=>{
    if(!i)return {lead,beat:0,at};
    const last=shots[i-1],hit=last.landed.code;
    prior.push(hit);
    const gap=gapForShot(actor,base,{aimed,isMatchDart},i,prior);
    const change=sector(last.aimed.code)!==sector(aimed.code);
    const offLine=sector(hit)!==sector(last.aimed.code);
    // One restart at most. A wire inside the same number normally keeps
    // the hand moving. A player who checks can settle again after a miss.
    const reset=!steady&&!quick&&!paused&&!squad&&id!=='sid'&&
      (last.isMatchDart&&measure||offLine&&(measure||hit==='MISS')&&(visit+i)%3!==0);
    paused||=reset;
    const swing=change?(quick?(isMatchDart?.158:.23):steady?.048:.109):0;
    // Ronnie sets the first dart, then carries two through almost
    // together. A change of end costs him only a short look.
    let spacing=id==='riff'?base+shape[i]+(change?.062:0):
      gap+(steady||change?0:shape[i])+swing+(reset?.309:0);
    // Rhea sights the first T20 before following it in. Only a second
    // T20 releases that pause. Her fastest handover stays untouched.
    if(id==='rhea'&&prior[0]==='T20'&&(i===1||hit!=='T20'))spacing=Math.max(spacing,base+.14);
    // Leave 600 ms from collection to release even for a 375 ms flight.
    const floor=Math.max(1.13,.375+.094+.188*tempo+.601);
    const beat=reduced?ms(Math.min(1.36,base)):
      ms(Math.min(2.33,Math.max(floor,squad?Math.min(spacing,base):spacing)));
    at=ms(at+beat);
    return {lead,beat,at};
  });
}
