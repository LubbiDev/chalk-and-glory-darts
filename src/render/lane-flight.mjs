// Coordinates stay in the unmirrored throwing frame. The board faces -X.
// Render the shot under the same Z reflection as its actor, without the
// actor's vertical step. No aim, scoring or random decisions live here.
import * as T from '../../vendor/three/three.module.min.mjs?v=176';

const metre=222,gravity=2178;
export const oche=46.7;
export const boardFace=oche+2.37*metre;
export const bullHeight=1.73*metre;
export const boardUnit=metre/10;

// James & Potts, Sports Engineering 21 (2018), DOI 10.1007/s12283-018-0279-9.
// Model incidence against the instantaneous tangent. Its measured damped
// wavelength is 2.16 m, so flight distance sets the phase even on a lob.
const damping=.11,wave=2*Math.PI/(2.16*metre),loss=damping/Math.sqrt(1-damping*damping);
const noseRate=-32*Math.PI/180;
// The upright board model takes local +X to -Z, after aligning its four
// fins. Carry the complete frame into the lane. Reflect the frame once
// for a left-hander, including the vane angle, not just the centreline.
const align=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2);
const inverse=align.clone().invert();
const mount=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.35*Math.PI/2);
export function laneSeat(placement,hand){
  const {entryPitch:p,entryYaw:y,entryRoll:r}=placement;
  const q=new T.Quaternion().setFromEuler(new T.Euler(p,y,r));
  q.premultiply(inverse).multiply(align);
  if(hand<0)q.set(-q.x,-q.y,q.z,q.w);
  // The 31.5° offset belongs to the mesh in both hands. Reflecting
  // that correction too would put the left player's leaves 27° out.
  q.multiply(mount);
  return new T.Euler().setFromQuaternion(q,'YZX');
}
export function laneFlight(start,axis,target,duration,point,releaseRates,placement,hand=1,releaseVelocity=null){
  const velocity=new T.Vector3(),tip=new T.Vector3(),rotation=axis.clone();
  const angles=new T.Euler().setFromQuaternion(axis,'YZX');
  const {x:roll,y:yaw,z:pitch}=angles;
  const rad=Math.PI/180,spin=(releaseRates?.[0]||0)*rad,side=(releaseRates?.[1]||0)*rad;
  const tipRate=noseRate+(releaseRates?.[2]||0)*rad;
  let flat,heading,rise,origin,incidence,slip;
  const seat=placement?laneSeat(placement,hand):null;
  let pitchBias=0,yawBias=0,rollBias=0;
  // Integrate the speed of the freely falling centre along the arc.
  function primitive(y){
    return .5*(y*Math.hypot(flat,y)+flat*flat*Math.asinh(y/flat));
  }
  function attitude(t,ring=0){
    const y=velocity.y-gravity*t;
    const phase=(origin-primitive(y))*wave/gravity;
    const envelope=Math.exp(-loss*phase),c=Math.cos(phase),s=Math.sin(phase);
    const gain=envelope*(c+loss*s);
    const angle=Math.atan2(y,flat)+(pitch-rise)*gain+incidence*envelope*s;
    // The fins damp lateral error just as they damp pitch. Roll is
    // about the moving long axis. It stops when the point is seated.
    const drift=heading+(yaw-heading)*gain+slip*envelope*s;
    // The selected trim acts across the whole flight with no change of
    // rate at either end. No rotation on the last frame to hide a mismatch.
    const u=Math.max(0,Math.min(1,t/duration));
    const trim=u*u*(3-2*u);
    return rotation.setFromEuler(angles.set(roll+spin*t+trim*rollBias,
      drift+trim*yawBias,angle+ring+trim*pitchBias,'YZX'));
  }

  // The tip hits the exact scored point. Solve for the centre only
  // after accounting for the shaft's attitude at contact. There is no
  // last-frame steering or compression of gravity.
  for(let i=0;i<10;i++){
    tip.set(point,0,0).applyQuaternion(rotation);
    velocity.subVectors(target,start).sub(tip).divideScalar(duration);
    velocity.y+=.5*gravity*duration;
    flat=Math.hypot(velocity.x,velocity.z);
    heading=Math.atan2(-velocity.z,velocity.x);
    rise=Math.atan2(velocity.y,flat);
    origin=primitive(velocity.y);
    const speed=velocity.length();
    // The nose is still turning down at release, independently of
    // the speed at which the tangent starts to fall away.
    incidence=(tipRate+gravity*flat/(speed*speed))/(wave*speed);
    slip=side/(wave*speed);
    if(seat){
      pitchBias=yawBias=rollBias=0;
      attitude(duration);
      pitchBias=seat.z-angles.z;
      yawBias=seat.y-angles.y;
      const spinDiff=seat.x-angles.x;
      // Opposite pairs of folded vanes have the same plane each quarter turn.
      rollBias=spinDiff-Math.round(spinDiff/(Math.PI/2))*(Math.PI/2);
    }
    attitude(duration);
  }
  // The hand knows the aim. The free dart knows its error as well. Join
  // their tangents over the first 32 ms of separation so changing the
  // seated angle cannot jerk the point at the fingers. The correction
  // and its first two derivatives are zero long before the apex.
  const impulse=releaseVelocity?.clone().sub(velocity),transfer=.032;
  function arc(out,time){
    out.position.copy(start).addScaledVector(velocity,time);
    if(impulse&&time<transfer){
      const u=Math.max(0,time/transfer);
      out.position.addScaledVector(impulse,time*(1-u*u)**3);
    }
    out.position.y-=.5*gravity*time*time;
    out.quaternion.copy(attitude(time));
  }
  function pose(dart,age){
    if(age<duration)return arc(dart,Math.max(0,age));
    const settled=age-duration;
    const ring=.029*Math.sin(112*settled)*Math.exp(-19*settled);
    dart.quaternion.copy(attitude(duration,ring));
    tip.set(point,0,0).applyQuaternion(dart.quaternion);
    dart.position.subVectors(target,tip);
  }
  return {start,target,point,duration,velocity,arc,pose};
}
