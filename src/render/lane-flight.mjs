// Coordinates stay in the unmirrored throwing frame. The board faces -X.
// Render the shot under the same Z reflection as its actor, without the
// actor's vertical step. No aim, scoring or random decisions live here.
import * as T from '../../vendor/three/three.module.min.mjs?v=121';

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
export function laneFlight(start,axis,target,duration,point,releaseRates){
  const velocity=new T.Vector3(),tip=new T.Vector3(),rotation=axis.clone();
  const angles=new T.Euler().setFromQuaternion(axis,'YZX');
  const {x:roll,y:yaw,z:pitch}=angles;
  const rad=Math.PI/180,spin=(releaseRates?.[0]||0)*rad,side=(releaseRates?.[1]||0)*rad;
  const tipRate=noseRate+(releaseRates?.[2]||0)*rad;
  let flat,heading,rise,origin,incidence,slip;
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
    return rotation.setFromEuler(angles.set(roll+spin*t,drift,angle+ring,'YZX'));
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
    attitude(duration);
  }
  // The approach may sample the same curve just before separation.
  // Only the shot's centre follows the parabola. The nose follows the body.
  function arc(out,time){
    out.position.copy(start).addScaledVector(velocity,time);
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
