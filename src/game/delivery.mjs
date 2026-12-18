import { OCHE_DRAW_PAUSE_THRESHOLD } from '../engine.mjs?v=180';

// A finger starting in the middle of the puck reaches the line at the
// exact point that the draw changes phase. Cap travel on a tall monitor.
// Fractional CSS pixels cross a physical input grid, so keep the edge
// of the dashed line within a single CSS pixel of the trigger.
export const FLICK_TURN=.55;
// The pad changes shape when a phone turns. Keep the learned thumb
// travel constant, in CSS pixels, across the lesson and the live board.
// Mouse retains its longer travel where the panel has room.
export function drawSpan(touch=false,flick=false){
  if(!touch)return 82;
  return flick?28/FLICK_TURN:32/OCHE_DRAW_PAUSE_THRESHOLD;
}
export function padGeometry(height,touch=false,flick=false) {
  const h=Math.max(1,height);
  const start=h*.24;
  const span=Math.min(drawSpan(touch,flick),h*(touch?.55:.40)/OCHE_DRAW_PAUSE_THRESHOLD);
  const mark=start+span*(flick?FLICK_TURN:OCHE_DRAW_PAUSE_THRESHOLD);
  return {span,mark,start,travel:span/h,top:mark/h*100};
}

// Relative to the standard Oche calibration. Pace changes time to contact,
// never the score. Group width is shared by the forecast and the throw.
const choices = {
  float:   { arc:1.24, sway:.88, spread:1.19, loft:.80, duration:.322, pitch:.158, help:'Longer window · wider group' },
  classic: { arc:1,    sway:1,   spread:1,    loft:.56, duration:.260, pitch:.105, help:'Balanced timing and grouping' },
  drive:   { arc:.79,  sway:1.12,spread:.81,  loft:.32, duration:.204, pitch:.061, help:'Shorter window · tighter group' }
};
export function delivery(id) {
  return Object.hasOwn(choices,id) ? choices[id] : choices.classic;
}
export function groupForDelivery(focus,style) {
  return {...focus, sigmaMult:focus.sigmaMult * style.spread};
}

// Begin on the shoulder of the wave. Mirroring around pi preserves
// the time to first green for either direction. A fresh target used to
// start either 120 or 500 ms from the window depending on its side.
export function openingPhase(direction=0,travel=.5){
  const distance=1.86+.36*travel;
  return direction<.5?-distance:Math.PI-distance;
}

// Change the speed about the displayed position. Reset on a new draw,
// including a cancelled stroke with the same finger still on the pad.
export function cueClock(o,age,rate){
  if(o.cueEpoch!==o.swayEpoch||o.cueRate===undefined){
    o.cueOffset=0;o.cueEpoch=o.swayEpoch;o.cueRate=rate;
  }else if(o.cueRate!==rate){
    o.cueOffset+=(o.cueRate-rate)*age;
    o.cueRate=rate;
  }
  return Math.max(0,age*rate+o.cueOffset);
}

// Scale the time to the turn only after applying the usual lower limit.
// This keeps the warm-up exactly twice as long even on a fast draw.
export function timedPeriod(base,windowMult,draw,arc,rate=1){
  return Math.max(.36,base*windowMult*draw*arc)/rate;
}

// Hold the cadence fixed once the line is locked. Evaluate against the
// input clock on lift, even if a frame was dropped since the last render.
export function sweepAt(now,lock,seconds) {
  return Math.max(0,now-lock) / (1000*seconds);
}
// One definition for the illuminated gate, replay, and the coach.
// An offset from the centre is not a mistake inside the actual gate.
export function inReleaseWindow(locked,arc,v,vSweet){
  return locked&&arc<=2.02&&Math.abs(v)<=vSweet;
}
export function throwReport(u,arc,seconds,locked,hSweet,inWindow=null) {
  const line = Math.abs(u)<=hSweet ? 'On line' : u<0 ? 'Left' : 'Right';
  if (!locked) return 'Short pull';
  if (arc>2.02) return line+' · Held';
  const ms = Math.round((arc-(arc>1 ? 1.5 : .5))*seconds*1000);
  // Early and late are measured from the next green crossing. Height
  // reverses on the way back up, so name that pass in the recap.
  const clean=inWindow??Math.abs(ms)<=12;
  const detail=clean ? Math.abs(ms)<=12?'Spot on':'On time' :
    (arc>1?'Return ':'')+Math.abs(ms)+'ms '+(ms<0?'early':'late');
  return line+' · '+detail;
}

// A projected dart inside a bed can still come from an amber release.
// Keep any real input cue separate from the final grouping displacement.
export function releaseCorrection(e){
  if(!e)return '';
  const release=e.release||'';
  if(release==='Short pull')return 'Pull past the pause line.';
  if(release==='Held')return 'Lift on an earlier pass.';
  if(e.stick&&release==='High')return 'Ease the forward push a little.';
  if(e.stick&&release==='Low')return 'Push through a little quicker.';
  if(release==='High')return 'End the flick a little lower.';
  if(release==='Low')return 'Flick back up to your starting height.';
  if(release.endsWith('early'))return 'Wait a little longer before lifting.';
  if(release.endsWith('late'))return 'Lift a little sooner.';
  const line=e.pressLine||e.line;
  if(line==='Left')return e.stroke?'Finish a little further right.':'Lock the line a little further right.';
  if(line==='Right')return e.stroke?'Finish a little further left.':'Lock the line a little further left.';
  return '';
}

// Flick is a return stroke in CSS pixels. The peak is the bottom of the draw.
// Evaluate the latest input event, never the number of frames since the pull.
// A straight return to the original height is the neutral throw. A small
// velocity component rewards a consistent hand without requiring a fast swipe.
const signed = n => Math.max(-1,Math.min(1,n));
export function returnStroke(previous,dx,dy,stamp,span) {
  const peak = !previous || dy>=previous.depth;
  const depth = peak ? Math.max(0,dy) : previous.depth;
  const bottom = peak ? stamp : previous.bottom;
  const grip = peak ? dx : previous.grip;
  const reach = Math.max(0,depth-dy);
  const ready = depth>=span*FLICK_TURN;
  const raised = ready && reach>=depth*.45;
  // A lift often repeats the last move. Holding that height to read the
  // marker must not slow the return or turn a high stroke into a good one.
  const speed = !peak && dy===previous.dy ? previous.speed : reach/Math.max(36,stamp-bottom);
  const pace = signed((speed-.55)/.7)*.085;
  // A short phone pad should not turn one pixel of thumb noise into a
  // different segment. The starting height and lateral intent still matter.
  const u = signed((dx-.65*grip)/(Math.max(82,depth,span*.6)*.48));
  const v = ready ? signed(-dy/Math.max(64,depth)*1.30+pace) : 0;
  return {depth,bottom,grip,ready,raised,u,v,speed,dy,pull:Math.min(1,depth/span)};
}

export function strokeReport(u,v,limits){
  const line = Math.abs(u)<=limits.hSweet ? 'On line' : u<0?'Left':'Right';
  const height = Math.abs(v)<=limits.vSweet ? 'Level' : v<0?'Low':'High';
  return line+' · '+height;
}

// DOM events normally share the performance clock, but older engines
// report epoch milliseconds. Read once and preserve input time in a busy frame.
export function inputTime(stamp, now, origin=0) {
  const relative = stamp > 1e11 ? stamp-origin : stamp;
  return Number.isFinite(relative) && relative>0 && relative<=now+1 ? Math.min(now,relative) : now;
}

// A touch can arrive several frames after contact. Save the sent line,
// including pressure and cadence, at the end of the synchronous paint work.
// Record either colour. Never pick a better frame or wait for another one.
export function rememberGaugeFrame(frames, frame) {
  queueMicrotask(()=>{
    frame.at=performance.now();
    if(frames.length===16)frames.shift();
    frames.push(frame);
  });
}
export function lastGaugeFrame(frames, stamp, maxAge=150) {
  if(!frames || performance.now()-stamp>150)return null;
  for(let i=frames.length-1;i>=0;i--){
    const f=frames[i];
    if(f.at<=stamp)return stamp-f.at<=maxAge?f:null;
  }
  return null;
}

// Describe only a movement the player could see in practice. A left
// miss might be on the approach OR the way out. Reversals, missing
// frames and deliberate horizontal trim don't justify a timing tip.
export function pressMotion(frames,frame,stamp){
  if(!frame||!frames||stamp<frame.at||stamp-frame.at>70||Math.abs(frame.u)>.61)return null;
  const i=frames.indexOf(frame),a=frames[i-2],b=frames[i-1];
  if(!a||!b)return null;
  const last=frame.at-b.at,prior=b.at-a.at;
  if(Math.min(last,prior)<3||Math.max(last,prior)>75)return null;
  const v=(frame.u-b.u)/last,w=(b.u-a.u)/prior;
  if(v*w<=0||Math.min(Math.abs(v),Math.abs(w))<.00025)return null;
  return v*frame.u<0?'early':'late';
}
export function lineLesson(read,actual,hSweet){
  if(!read||!Number.isFinite(actual)||!Number.isFinite(read.u)||Math.abs(actual)<=hSweet)return null;
  if(Math.abs(read.u)<=hSweet)return 'trim';
  if(Math.abs(read.u-actual)>.01)return null;
  return read.motion;
}

// Use the most recent complete timed sweep visible at lift. Both the
// outward and return pass count. Stale frames, resets, overholds and
// freehand flicks never gain a second chance at a previous crossing.
export function releaseFrame(frames,stamp,lock,arc){
  if(!Number.isFinite(lock)||stamp<lock||arc>2.02)return null;
  const f=lastGaugeFrame(frames,stamp,68);
  if(!f||f.lock!==lock||!(f.arc>=0&&f.arc<=arc+1e-6))return null;
  const age=stamp-f.at;
  if(age<=35)return f;
  // On a steady 15–28 Hz display a frame can still be on screen at
  // 35 ms. Require two similar intervals in this draw, so a single
  // stall never extends a reading. Both colours get the same treatment.
  const i=frames.indexOf(f),prev=frames[i-1],older=frames[i-2];
  if(prev?.lock!==lock||older?.lock!==lock)return null;
  const a=f.at-prev.at,b=prev.at-older.at,period=Math.min(a,b);
  return period>35&&period<=68&&Math.abs(a-b)<=6&&age<=period+2?f:null;
}

// Locate the threshold between consecutive samples, including the steering
// position at that instant. Never infer motion across a hold or a stall.
export function drawCrossing(a,b,y){
  const dt=a?b.t-a.t:0;
  if(dt<=0||dt>80||b.y===a.y)return b;
  const f=(y-a.y)/(b.y-a.y);
  return f>=0&&f<=1?{t:a.t+f*dt,x:a.x+f*(b.x-a.x),y}:b;
}

export function keyTrim(oche,now) {
  const held=Math.max(0,now-(oche.trimAt??now));
  return Math.max(-.17,Math.min(.17,(oche.trim||0)+held*.00048*oche.keySteerDir));
}

// Use the same clock for both the release and fatigue. Sampling late
// cannot add a second shake or silently change the pass that was played.
export function heldLine(now,period,arcT) {
  if (!(arcT>2.02)) return 0;
  const held=(arcT-2.02)*period;
  // Ease in over the first 120 ms instead of jumping sideways at the bell.
  return Math.sin(now*.0245)*Math.min(.24,.08*Math.min(1,held/.12)+held*.16);
}

export function aimWaveAt(now, start, amp=0) {
  if (!amp) return 0;
  // One slow pulse and a faint harmonic. Rapid beats can cross a
  // whole double between two phone frames before the player can press.
  const phase=(now-start)*.012;
  return amp*(Math.sin(phase)+.18*Math.sin(2*phase));
}
