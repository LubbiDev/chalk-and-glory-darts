// Three shots in Throw Lab. No XP, checkout rules, saved scores or motor
// diagnosis. A miss describes the recorded press, lift and actual tip.
import { bedValue } from '../engine.mjs?v=176';
import { positionName } from './footwork.mjs?v=176';
import { livePracticeCue, spreadMiss } from './range.mjs?v=176';

export const warmTargets=Object.freeze(['S20','T20','D16']);
const onTime=release=>['Spot on','On time','Level'].includes(release);
const onLine=line=>line==='Centred'||line==='On line';
export function lessonDart(shot){
  const {aim,hit,execution:e={},centre}=shot;
  const side=e.pressLine||e.line;
  const pressed=onLine(side),lifted=onTime(e.release);
  const line=pressed?'On line':side||'–';
  const lift=lifted?e.stroke?'Level':'On time':
    e.release==='Held'?'Held':e.release?.endsWith('early')?'Early':
    e.release?.endsWith('late')?'Late':e.release||'–';
  let tip;
  // Keep both observations, but coach the change that would have put
  // this dart in its bed. The first off-line marker can be incidental.
  if(spreadMiss(shot))tip=livePracticeCue(shot);
  else if(hit!==aim&&shot.coach)tip=centre===aim&&shot.note?shot.note:shot.coach.tip;
  else if(lift==='Held')tip='Release before the second green pass ends.';
  else if(!e.stroke&&!pressed&&shot.press==='trim')tip=shot.input==='Timed'?
    'You pressed on line. Pull straight down.':'You pressed on line. Keep the trim still.';
  else if(!e.stroke&&!pressed&&shot.press==='late')tip='Press a touch sooner, as the marker enters green.';
  else if(!e.stroke&&!pressed&&shot.press==='early')tip='Wait a touch longer before you press.';
  else if(!pressed&&['Left','Right'].includes(side)){
    const toward=side==='Left'?'right':'left';
    tip=e.stroke?'Finish a little further '+toward+'.':'Press when the marker is in the middle of the green strip.';
  }else if(e.stick&&lift==='High')tip='Ease the forward push a little.';
  else if(e.stick&&lift==='Low')tip='Push through a little quicker.';
  else if(lift==='High')tip='End the flick a little lower.';
  else if(lift==='Low')tip='Flick back up to the height where you started.';
  else if(lift==='Early')tip='Wait for the marker to reach green before lifting.';
  else if(lift==='Late')tip=e.release.startsWith('Return ')?
    'Lift a little sooner on the way back. That’s the last pass.':
    'Lift a little sooner or wait for green on the way back.';
  else if(centre===aim&&hit!==aim)tip='Your line was good. The tip strayed across the wire.';
  else if(hit!==aim)tip='Aim a little further from the wire.';
  else tip='Keep that same release.';
  // Separate the first touch from the lift, including a steer that
  // dragged an initially centred press out of the strip.
  const start=pressed||e.stroke||lift==='Held'?line:shot.press==='late'?'Late press':
    shot.press==='early'?'Early press':shot.press==='trim'?'Drift '+line.toLowerCase():line;
  const end=lift==='Early'||lift==='Late'?lift+(e.release.startsWith('Return ')?' return':' lift'):lift;
  return {aim,hit,pressed,lifted,line,lift,start,end,points:bedValue(hit),tip,side:positionName(shot.spot||0),
    clean:pressed&&lifted,matched:aim===hit};
}
export function firstVisitReview(shots){
  const rows=shots.map(lessonDart);
  const clean=rows.filter(r=>r.clean).length,hits=rows.filter(r=>r.matched).length;
  const total=rows.reduce((n,r)=>n+r.points,0);
  // Lead with a repeated error. Don't recommend opposing corrections.
  const coached=rows.filter((r,i)=>!r.matched&&shots[i].coach&&!spreadMiss(shots[i]));
  const incorrect=coached.length?coached:rows.filter((r,i)=>!r.clean&&!spreadMiss(shots[i]));
  const repeated=incorrect.find(a=>incorrect.some(b=>a!==b&&a.tip===b.tip));
  const focus=repeated||incorrect.find(r=>!r.matched)||incorrect[0]||rows.find(r=>!r.matched);
  const advice=focus?(coached.length?focus.aim+' · ':'')+focus.tip:shots.some(s=>s.input==='Flick')?
    'Keep the return straight when you switch targets.':'Keep the same rhythm when you switch targets.';
  return {rows,clean,hits,total,advice};
}
export function warmCue({shots,aim,sight,position=0,landed=true,flick=false,touch=false,pad=false}){
  const i=shots.length;
  if(!landed)return {tag:'Warm-up  /  Dart '+(i+1),text:'In flight…'};
  if(i===3){
    const v=firstVisitReview(shots);
    return {tag:v.hits+'/3 on target  ·  '+v.clean+'/3 clean',text:v.advice};
  }
  const where=positionName(position);
  const target=aim==='S20'?'Single 20':aim==='T20'?'Treble 20':aim==='D16'?'Double 16':aim;
  const tag=!i?'Warm-up  /  1 of 3  ·  '+target+'  ·  '+where:
    'Dart '+(i+1)+'  ·  '+target+'  /  Last '+shots[i-1].hit;
  const last=shots.at(-1);
  if(pad){
    if(sight==='blocked'||sight==='tight')return {tag,text:'Use LB or RB to see past the flight.'};
    if(last&&spreadMiss(last))return {tag,text:livePracticeCue(last)};
    if(['Stick','Button'].includes(last?.input)&&!lessonDart(last).clean)return {tag,text:lessonDart(last).tip};
    return {tag,text:i===2&&aim==='D16'?'Double 16 finishes 32.':
      'A / × for timing. Right stick for a full stroke.'};
  }
  if(sight==='blocked')return {tag,text:'Flight in the way. Try Move for a clearer view.'};
  if(sight==='tight')return {tag,text:'Tight gap. Use Move to compare views.'};
  if(last&&spreadMiss(last))return {tag,text:livePracticeCue(last)};
  if(!i)return {tag,text:flick?'Pull to TURN. Flick up. Lift at the start.':
    touch?'Press on green. Pull past PAUSE. Lift on green.':'Press on green. Pull past PAUSE. Or hold Space on green. Lift on green.'};
  if(last.coach&&(flick?last.input==='Flick':last.input==='Timed'||!touch&&last.input==='Space')){
    return {tag,text:(aim==='D16'?'D16 is 32. ':'')+last.coach.tip};
  }
  const prev=lessonDart(shots[i-1]);
  if(!last.coach&&!flick&&!last.execution?.stroke&&!prev.pressed&&prev.lift!=='Held'&&last.press){
    const text=shots[i-1].press==='early'?'Wait a beat before pressing.':
      shots[i-1].press==='late'?'Press sooner, as it enters green.':
      shots[i-1].input==='Timed'?'On line at first. Pull straight.':'On line at first. Ease off trim.';
    return {tag,text:aim==='D16'?'D16 is 32. '+text:text};
  }
  if(i===1&&aim==='T20'){
    if(prev.lift==='Held'&&!flick)return {tag,text:'Thin red. Lift on the first or second green pass.'};
    return {tag,text:!prev.pressed?(flick?'Thin red. Flick straight back to the start.':'Thin red. Press when the line is green.'):
      !prev.lifted?(flick?'Thin red. Lift at your starting height.':'Thin red. Lift as the marker crosses green.'):
      'Clear from '+where.toLowerCase()+'. Try Move to compare.'};
  }
  if(i===2&&aim==='D16')return {tag,text:'D16 finishes 32. Try it or choose another bed.'};
  return {tag,text:'Clear from '+where.toLowerCase()+'. '+(flick?'Flick back to the start.':'Press and lift on green.')};
}
