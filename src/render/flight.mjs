import * as T from '../../vendor/three/three.module.min.mjs?v=175';
import {flightSway} from '../game/actions.mjs?v=175';

const position=new T.Vector3(),velocity=new T.Vector3(),look=new T.Vector3();
const axis=new T.Vector3(),rotation=new T.Euler(),pose=new T.Quaternion();
const smooth=t=>t*t*(3-2*t);

// The board camera compresses a real lane. Match the initial tangent
// exactly to the barrel, then ease out this foreground correction. Both
// the displacement and its derivative vanish at the recorded board hit.
function sight(d){
  axis.set(0,0,-1).applyQuaternion(pose.fromArray(d.held));
  axis.multiplyScalar((d.end.z-d.start.z)/axis.z);
  axis.add(d.start).sub(d.end);
  axis.y-=4*d.loft;
  return axis;
}
function deliveryLine(d,u){
  velocity.subVectors(d.end,d.start);
  velocity.y+=4*(1-2*u)*d.loft;
  if(d.held)velocity.addScaledVector(sight(d),(1-4*u)*(1-u)**2);
  return velocity;
}

// The compressed camera puts the hand well below a high double.
// If the point would still be climbing with just the metal in front
// of the board, put the crest there. Leave an earlier crest alone.
// Solve once from the slope of u³(1-u)(4-3u) at the stem joint.
export function entryLift(d){
  const u=Math.max(.88,1-.68/(d.start.z-d.end.z));
  const rise=deliveryLine(d,u).y;
  return rise>0?rise/(u*u*(u*(28-15*u)-12)):0;
}
export function pointOnArc(d,u,out){
  out.lerpVectors(d.start,d.end,u);
  out.y+=4*u*(1-u)*d.loft;
  if(d.held)out.addScaledVector(sight(d),u*(1-u)**3);
  // Only the front view needs this lift. Keep the release position,
  // velocity and acceleration, and the exact hit and its acceleration.
  if(Number.isFinite(d.arcLift)&&d.arcLift>0)out.y+=d.arcLift*u*u*u*(1-u)*(4-3*u);
}
export function poseFlight(mesh,d,u){
  pointOnArc(d,u,position);
  mesh.position.copy(position);
  // A bare dart and a hand-held one share the same visual handover.
  // Only the hand needs the foreground correction to its path.
  const opening=d.held||d.opening;
  if(opening)mesh.scale.setScalar(opening[4]+(1-opening[4])*u);
  if(u>=1){
    mesh.rotation.set(d.entryPitch,d.entryYaw,d.entryRoll);
    return;
  }
  // Let the shaft keep its own pitch through the camera correction.
  deliveryLine(d,u);
  // Work in the board's XYZ convention. The line of travel is curved,
  // but a dart's pitch oscillates about it. Spread the angle-of-attack
  // correction across the shot. Position, target, gravity and score are
  // independent of pitch. Legacy films retain their recorded animation.
  if(Number.isFinite(d.preferred)){
    const {x,y,z}=velocity;
    const endV=d.end.y-d.start.y-4*d.loft;
    const turn=flightSway(u,d.stability,d.flightPhase);
    const rest=flightSway(1,d.stability,d.flightPhase);
    const k=smooth(u);
    const pitch=Math.atan2(y,-z)+turn.pitch+k*(d.entryPitch-Math.atan2(endV,-z)-rest.pitch);
    const drift=Math.atan2(d.start.x-d.end.x,Math.hypot(endV,z));
    const yaw=Math.atan2(-x,Math.hypot(y,z))+turn.yaw+k*(d.entryYaw-drift-rest.yaw);
    mesh.rotation.set(pitch,yaw,d.entryRoll-(1-u)*d.flightSpin);
    if(opening&&u<.41)mesh.quaternion.slerp(pose.fromArray(opening),1-smooth(u/.41));
    return;
  }
  // Local -Z is the steel point. Keep the measured opening orientation
  // through the finger roll, including on a paused or scrubbed replay.
  mesh.lookAt(look.copy(position).sub(velocity));
  const sway=flightSway(u,d.stability,d.flightPhase);
  mesh.rotateY(sway.yaw);
  mesh.rotateX(sway.pitch);
  mesh.rotateZ(d.entryRoll-(1-u)*d.flightSpin);
  if(d.held&&u<.41)mesh.quaternion.slerp(pose,1-smooth(u/.41));
  if(u>.8){
    pose.setFromEuler(rotation.set(d.entryPitch,d.entryYaw,d.entryRoll));
    mesh.quaternion.slerp(pose,smooth((u-.8)*5));
  }
}
