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
  const ready = depth>=span*.55;
  const raised = ready && reach>=depth*.45;
  const speed = reach/Math.max(36,stamp-bottom);
  const pace = signed((speed-.55)/.7)*.085;
  const u = signed((dx-.65*grip)/(Math.max(depth,span*.6)*.42));
  const v = ready ? signed(-dy/depth*1.36+pace) : 0;
  return {depth,bottom,grip,ready,raised,u,v,speed,pull:Math.min(1,depth/span)};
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
  return amp*(Math.sin((now-start)*.0213)+.42*Math.sin((now-start)*.0337));
}
