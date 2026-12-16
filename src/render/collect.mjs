// The fourth visit in The perfect leg. The board supplies the real
// impact poses again on every seek. Keep the lane meshes in place and
// solve the two arms against them, then pull the same darts out.
import * as T from '../../vendor/three/three.module.min.mjs?v=160';
import {spareSeat} from './stroke.mjs?v=160';

const v=(...args)=>new T.Vector3(...args);
const x=v(1,0,0),q=()=>new T.Quaternion();
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
// The two fingertips that take the stem close into the spare grip.
// The others tuck back so the outer knuckles clear the wire.
const open=[[4,-4,6,4,1],[2,-4,12,9,1],[-2,-3,16,11,0],[-6,-1,20,14,-1],[16,19,18,1,141]];
const pinch=[
  [2.793,1.851,14.25,9.13,.487],[-2,-2,32,21,.2],
  [-7,-8,38,23,-1],[-11,1,55,33,-2],[14.752,9.162,19.201,-2.912,139.819]
];
function basis(axis,across){
  const normal=axis.clone().cross(across).normalize();
  return q().setFromRotationMatrix(new T.Matrix4().makeBasis(axis,normal.clone().cross(axis),normal));
}
// Build a frame at the stems, 8.2 units behind the barrel centres.
// For the pair the line between shafts fixes the roll. Use the middle
// of the index pad, turned ten degrees to seat both stems at once.
function grip(darts,side,tops){
  const pair=side<0;
  const a=darts[0],b=darts.at(-1);
  const u=x.clone().applyQuaternion(a.getWorldQuaternion(q()));
  const w=x.clone().applyQuaternion(b.getWorldQuaternion(q()));
  const start=a.getWorldPosition(v()),end=b.getWorldPosition(v());
  const centre=start.clone().lerp(end,.5);
  const line=u.clone().lerp(w,.5).normalize();
  const along=pair?start.addScaledVector(u,-8.2).sub(end).addScaledVector(w,8.2):v(0,.697,-.717);
  // Reach a little higher on the planted shafts than on a spare in hand.
  const pinch=pair?.75:.56;
  const {seat,pose}=spareSeat(pinch,7.95+.5*pinch);
  const local=x.clone().applyQuaternion(pose);
  local.z*=-side;
  seat.z*=-side;
  const palm=basis(line,along);
  if(pair){
    // The two at tops are closer and splay apart above the wire.
    // Set them across the pads a fraction nearer the thumb.
    palm.multiply(q().setFromAxisAngle(x,tops?-.1714:-.175));
    seat.add(tops?v(-.625,.043,.041):v(-.71,.24,.155));
  }
  palm.multiply(basis(local,x).invert());
  return {line,palm,wrist:centre.sub(seat.applyQuaternion(palm))};
}
function take(arm,darts,phase,tops){
  const {upper,fore,hand,side}=arm,body=upper.parent;
  const pair=side<0;
  // The higher hand closes first. Leave the points planted for an
  // instant under pressure before drawing back along the shafts.
  const hold=pair?.495:.362;
  const rise=ease((phase-(pair?.082:0))/(pair?.315:.279));
  const close=ease((phase-hold+.075)/.075);
  const meet=ease((phase-hold+.145)/.097);
  const draw=ease((phase-hold-.012)/.15);
  const under=tops&&!pair;
  const lower=ease((phase-hold-(under?.065:.106))/(pair?.394:.466));
  if(!rise){
    arm.flex();
    return;
  }
  const {line,palm,wrist}=grip(darts,side,tops);
  // Approach with the thumb underneath. Leave room for the flights
  // between the fingertips before the pinch closes.
  const target=wrist.clone().addScaledVector(v(-16,0,5.7*meet*side).applyQuaternion(palm),1-meet).addScaledVector(line,-19*draw);
  // Clear the treble underneath the rising left thumb as soon as
  // the point is free of the sisal.
  if(under)target.y-=6*ease((phase-.406)/.064)*(1-lower);
  const from=body.worldToLocal(hand.getWorldPosition(v())).sub(upper.position);
  // The incoming wrist position is the walking pose, centred eleven
  // units ahead of the shoulder. Retain part of that swing on exit.
  const swing=(from.x-11)*.41;
  const aim=body.worldToLocal(target).sub(upper.position).lerp(v(52+swing,-86+.22*swing,11*side),lower);
  const turn=q().setFromEuler(new T.Euler(-.66*side,.39*side,-.23+.011*swing,'YXZ'));
  const local=body.getWorldQuaternion(q()).invert().multiply(palm).slerp(turn,lower);
  // A straight sweep would take the hand through the board on lift
  // and across the other hand on the way down.
  const arc=4*rise*(1-rise);
  if(rise<1){
    aim.lerp(from,1-rise);
    aim.x+=12*arc;
    aim.z+=side*34*arc;
  }
  const reach=4*lower*(1-lower);
  aim.x+=10*reach;
  aim.z+=side*(pair?7:24)*reach;
  const wristQ=hand.quaternion.clone();
  // Ramp the palm's influence on the elbow from zero. Otherwise the
  // elbow can jump sideways while the wrist is still on its walking arc.
  arm.reach(aim.x,aim.y,aim.z,1.84-1.45*lower,local,.6*rise,1-rise);
  hand.quaternion.copy(upper.quaternion).multiply(fore.quaternion).invert().multiply(local).slerp(wristQ,1-rise);
  arm.act(.2,.26,0,0,0,0,0,0,0,0,0,0,goals=>{
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      const a=open[i][j],b=pinch[i][j];
      goals[i][j]+=rise*(a+(b-a)*close-goals[i][j]);
    }
  });
  arm.flex();
  if(!draw)return;
  // Apply one rigid displacement per hand, preserving the separation
  // and the individual angle of each dart below the bull.
  const point=hand.getWorldPosition(v());
  const rot=hand.getWorldQuaternion(q()).multiply(palm.invert());
  for(const d of darts){
    const m=d.getWorldPosition(v()).sub(wrist).applyQuaternion(rot).add(point);
    const orientation=d.getWorldQuaternion(q()).premultiply(rot);
    d.position.copy(d.parent.worldToLocal(m));
    d.quaternion.copy(d.parent.getWorldQuaternion(q())).invert().multiply(orientation);
  }
}
export function collect(lead,free,darts,phase,tops=false){
  take(lead,darts.slice(0,1),phase,tops);
  take(free,darts.slice(1),phase,tops);
}
