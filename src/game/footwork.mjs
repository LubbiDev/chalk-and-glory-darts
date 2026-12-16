import {bedToXY,soundCover} from '../engine.mjs?v=152';
import {vaneProfile} from './grouping.mjs?v=152';

// Eye displacement in board units per unit of distance. A small step along
// the oche changes the sight of a flight without moving the bed beneath it.
export const SIDE_SLOPE=.112;
export const positionName=side=>side<0?'Left':side>0?'Right':'Centre';
// Crop a camera at the steel oche to the board rectangle the HUD can
// actually fit. A close-up from a shorter distance would change the lie
// of every flight. x,y,z describe the old framing, in board units.
const eyeAtOche={z:23.7,y:0};
export function projectedLane({width,height,fov,z,x=0,y=0},side=0){
  const scale=height/(2*z*Math.tan(fov*Math.PI/360));
  const mag=eyeAtOche.z/z,eyeX=eyeAtOche.z*SIDE_SLOPE*side;
  return {mag,x:eyeX,y:eyeAtOche.y,z:eyeAtOche.z,
    fullWidth:width*mag,fullHeight:height*mag,
    offsetX:width*.5*(mag-1)-(eyeX-x)*scale,
    offsetY:height*.5*(mag-1)+(eyeAtOche.y-y)*scale};
}

// Transform the sight line into the settled dart's local frame. The
// metal is round, but the flight is folded into four flat vanes. A clear
// gap between two folds stays playable. Ignore the brief tail whip.
export const bodyProfile=[[0,.00245],[.013,.00325],[.057,.0075],[.095,.008],[.18,.008],[.226,.02],[.265,.032],[.32,.034],[.39,.034],
  [.46,.034],[.53,.034],[.615,.031],[.675,.018],[.72,.017],[.84,.016],[.98,.015],[1.03,.017]];
export function sightGap(dart,point,side,eye=eyeAtOche){
  const sy=Math.sin(dart.entryYaw),cy=Math.cos(dart.entryYaw);
  const sp=Math.sin(dart.entryPitch),cp=Math.cos(dart.entryPitch);
  const sr=Math.sin(dart.entryRoll||0),cr=Math.cos(dart.entryRoll||0);
  // Inverse of THREE.Euler XYZ, without a render dependency.
  function local(x,y,z){
    const h=y*cp+z*sp,k=z*cp-y*sp;
    const w=x*cy-k*sy;
    return [w*cr+h*sr,h*cr-w*sr,x*sy+k*cy];
  }
  const [ox,oy,oz]=local(point.x-dart.end.x,point.y-dart.end.y,0);
  const [a,b,c]=local(SIDE_SLOPE*side-point.x/eye.z,(eye.y-point.y)/eye.z,1);
  const dx=a/c,dy=b/c,x=ox-dx*oz,y=oy-dy*oz;
  let gap=Infinity;
  for(const [s,r] of bodyProfile)gap=Math.min(gap,Math.hypot(x+dx*s,y+dy*s)-r);
  // At the rows of the actual mesh, sample each of the two crossing
  // sheets. Include where the ray crosses either plane between rows.
  let prev=0,last=0;
  function check(s,r){
    const u=Math.abs(x+dx*s),v=Math.abs(y+dy*s);
    const edge=Math.max(0,Math.max(u,v)-r);
    gap=Math.min(gap,Math.hypot(edge,Math.min(u,v))-.01);
  }
  const ax=-x/dx,ay=-y/dy;
  for(const [z,r] of vaneProfile){
    const s=1.03+z;
    check(s,r);
    if(prev&&ax>prev&&ax<s)check(ax,last+(r-last)*(ax-prev)/(s-prev));
    if(prev&&ay>prev&&ay<s)check(ay,last+(r-last)*(ay-prev)/(s-prev));
    prev=s;last=r;
  }
  return gap;
}
export function fixedInBoard(d){
  return !!(d.landed&&!d.wireTink&&!d.bounce&&!d.ephemeral&&Number.isFinite(d.entryPitch)&&Number.isFinite(d.entryYaw));
}
// Project the barrel and the four leaves through the same eye as the live
// camera. This is also the inverse of the ray used in sightGap. The small
// windows in Move are photographs of the lie, never a predicted landing.
export function throughEye(dart,side){
  const {x,y}=dart.end,{z}=eyeAtOche;
  const sy=Math.sin(dart.entryYaw),cy=Math.cos(dart.entryYaw);
  const sp=Math.sin(dart.entryPitch),cp=Math.cos(dart.entryPitch);
  const sr=Math.sin(dart.entryRoll||0),cr=Math.cos(dart.entryRoll||0);
  return (depth,u=0,v=0)=>{
    const i=u*cr-v*sr,j=u*sr+v*cr;
    const a=depth*cy-i*sy,b=depth*sy+i*cy,h=a*cp+j*sp;
    const k=z/(z-h);
    return {x:(x+b-h*side*SIDE_SLOPE)*k,y:(y-a*sp+j*cp)*k,scale:k};
  };
}
export function lineOfSight(darts,point,side,eye=eyeAtOche){
  let gap=Infinity;
  for(const d of darts){
    if(fixedInBoard(d))
      gap=Math.min(gap,sightGap(d,point,side,eye));
  }
  return !Number.isFinite(gap)?'open':gap<-.006?'blocked':gap<.004?'tight':'open';
}
export function readLie(lie,darts,point,side,bed){
  // Two-dimensional fallbacks only know the tip, so they can mistake a
  // clear approach for a block. Use the same verdict as the Move lenses
  // when we have a settled dart with a physical pose.
  if(!darts?.length||!point)return lie;
  if(!darts.some(fixedInBoard))return darts.some(d=>d.wireTink||d.bounce)?null:lie;
  const gap=lineOfSight(darts,point,side);
  if(gap==='tight')return null;
  if(gap==='open'&&lie?.lie==='blocked')return null;
  if(gap==='blocked'&&lie?.lie!=='blocked')
    return {lie:'blocked',targetBed:bed,focusMult:.94,horizMult:.95,vertMult:.9,
      tag:'Flight in the way',cue:'A flight hides the mark. Use Move to compare views.'};
  return lie;
}

// Reward a switch when the 20 is obstructed from this stance and
// the 19s still offer a sound scoring shot. At checkout range the
// intended treble must leave a double (bull counts). With one dart
// left outside checkout range, don't coach the player onto a bogey.
const twenty=bedToXY('T20',{rng:()=>.5});
export {soundCover};
export function coverAvailable(from,left,lie20,darts,side,lie19,physical=true){
  if(lie19?.lie==='blocked'||!soundCover(from,left))return false;
  const lie=physical?readLie(lie20,darts,twenty,side,'T20'):lie20;
  return lie?.lie==='blocked';
}

const ease=t=>t*t*(3-2*t);
function glide(ms,initial){
  let start=initial,from=initial,to=initial,value=initial;
  return (v,now,instant)=>{
    if(instant){to=from=value=v;start=now;return v;}
    if(v!==to){from=value;to=v;start=now;}
    if(to===value)return value;
    const u=Math.max(0,Math.min(1,(now-start)/ms));
    return value=u>=1?to:from+(to-from)*ease(u);
  };
}
// Independent of the aim clock. Use a single projection, even if a player
// acts before settling. Selecting a target never consumes a dart or a beat.
export function approachCamera(){
  const walk=glide(328,1),across=glide(314,0);
  let visit,origin=0,destination=0,last={zoom:1,side:0};
  return ({now,turn,back,side,drawing,quiet,dragging,arrive=false})=>{
    const fresh=turn!==visit;
    visit=turn;
    // The board under the finger is the one on which the drag began.
    if(!fresh&&dragging&&!quiet&&!drawing)return last;
    const cut=!!(!turn||drawing||quiet||fresh);
    const resting=turn&&back&&!quiet&&!drawing;
    const approach=!!(turn&&fresh&&arrive&&!drawing&&!quiet&&!back);
    if(approach)walk(.882,now,true);
    const zoom=walk(resting ? .735 : 1,now,cut&&!approach);
    const target=turn?side:0;
    if(target!==destination){origin=last.side;destination=target;}
    const angle=across(target,now,cut);
    // Ease away from the board as weight comes off the front foot, then
    // settle at the calibrated distance. Neither the aim nor the wires move
    // on release. A draw, reduced motion or a new visit completes the step.
    const stride=Math.abs(target-origin);
    const u=stride?Math.min(1,Math.abs(angle-origin)/stride):1;
    const dip=4*u*(1-u)*Math.min(.068,.048*stride);
    return last={zoom:zoom*(1-dip),side:angle};
  };
}
