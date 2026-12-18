// Stage marks specify a point on the object, rather than a guessed
// offset from a wrist. Solve the arm backwards from that contact and
// respect the length of both bones, even when presenting to the gallery.
import * as T from '../../vendor/three/three.module.min.mjs?v=165';
import {clasp,swivel,bead,weightedDrop} from './suspension.mjs?v=165';
const {PI,sin,cos}=Math;
const v=(...p)=>new T.Vector3(...p);
const q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const Y=v(0,1,0);
export function plant(hand,fingers,wrist,palm,bend){
  const goal=wrist.clone().sub(hand.upper.position).clampLength(15.1,138.9);
  hand.reach(goal.x,goal.y,goal.z,bend,palm);
  hand.hand.quaternion.copy(hand.upper.quaternion).multiply(hand.fore.quaternion).invert().multiply(palm);
  hand.take(fingers);
  return goal.add(hand.upper.position);
}

// Palm coordinates in the level plane before the actor turns their
// wrist. The sign is the hand, independent of the camera mirror.
export function servicePose(s,pitch=.239,roll=.022){
  return q(s*PI/2,0,0).multiply(q(0,s*pitch,0)).multiply(q(s*roll,0,0));
}
export const restHeight=11.449;
export const cupSeat=[24.79,5.77,-14.68];
export const shaft=[25.65,2,-4.67];
export const radius=2.62;
export const cardSeat=[25.54,3,-5.63];
export function cardPose(s){return q(s*.332,0,0).multiply(q(0,s*1.2665,0));}
// A cylinder passes between the two finger pads along this tangent.
// The token has a flat face, with the same pinch just below its centre.
export const stylus=v(-.32,.94,.144).normalize();
export const coinFrame=q(.42,0,0).multiply(new T.Quaternion()
  .setFromUnitVectors(v(.69,.13,.71).normalize(),v(1,0,0)));
export const coinCentre=[0,4.6,-5.66];
const penFrame=new T.Quaternion().setFromUnitVectors(Y,stylus);
const bases={paperBag:0,bell:0,lighthouse:0,metronome:.5,level:-6.57,cups:-3,medals:-5,joystick:-5.5,tea:-15.45};
const centres={level:33,cups:30,medals:33,joystick:24,tea:24};
const bend={paperBag:1.34,bell:.52,lighthouse:.42,metronome:.37,level:.46,cups:.38,medals:.51,joystick:.48,tea:.45};
export function arrange(items,rise,pace,speed){
  // Carry heavy pieces close to the body. A short forward arc clears
  // the waist before the hand turns the object out to the audience.
  const swing=pace*speed,arc=sin(rise*PI);
  function spot(hand,at,high=-48){
    const s=hand.side;
    return v(79+3.6*s*swing,high+2.7*swing,s*(hand.upper.position.z*s+34))
      .lerp(v(...at),rise).add(v(11*arc,0,s*3*arc));
  }
  function serve(key,hand,at,yaw,tilt=0,bank=0,turn=.54){
    const s=hand.side,obj=items[key];
    obj.visible=true;
    const pose=q(tilt*rise,yaw,bank*rise);
    const aim=spot(hand,at,key==='metronome'?-58:-49);
    const plane=pose.clone().multiply(new T.Quaternion().setFromAxisAngle(Y,s*turn-yaw));
    // Sid cups the base with the outer fingers, then turns thumb
    // and first two fingers up around the front of the folded paper.
    const bag=key==='paperBag';
    const delta=(bag?v(21.86,11.455,-12.38*s):v(centres[key]??24,restHeight,4.8*s)).applyQuaternion(plane);
    const palm=plane.clone().multiply(bag?servicePose(s,.193,-.198):servicePose(s));
    const wrist=plant(hand,bag?'parcel':'shelf',aim.sub(delta),palm,bend[key]);
    obj.quaternion.copy(pose);
    obj.position.copy(wrist).add(delta).add(v(0,-bases[key],0).applyQuaternion(pose));
    return obj;
  }
  function handle(key,hand,at,yaw,tilt,bank,offset=0,turn=.47,grip=shaft,form='handle'){
    const s=hand.side,obj=items[key];
    obj.visible=true;
    const pose=q(tilt*rise,yaw,bank*rise+.082*(1-rise));
    const aim=spot(hand,at);
    // A round grip is free to turn about its axis. Constrain the
    // palm to that axis, keeping the index above the other fingers.
    const palm=pose.clone().multiply(q(0,s*turn-yaw,0));
    const delta=v(grip[0],grip[1],grip[2]*s).applyQuaternion(palm);
    const wrist=plant(hand,form,aim.sub(delta),palm,.56);
    obj.quaternion.copy(pose);
    obj.position.copy(wrist).add(delta).add(v(0,-offset,0).applyQuaternion(pose));
    return obj;
  }
  function card(key,hand,at,yaw,tilt,bank=0){
    const s=hand.side,obj=items[key];
    obj.visible=true;
    const pose=q(s*.17*(1-rise)+tilt*rise,-.64*s*(1-rise)+yaw*rise,bank*rise);
    const aim=spot(hand,at,-35);
    const palm=pose.clone().multiply(cardPose(s));
    const delta=v(cardSeat[0],cardSeat[1],cardSeat[2]*s).applyQuaternion(palm);
    const wrist=plant(hand,'slate',aim.sub(delta),palm,.92);
    const [centre,h,width,depth]=key==='board'?[.28,-13,26.5,.654]:
      key==='orderTicket'?[.05,-6,21.25,.922]:
      key==='clipboard'?[.28,-10,23.5,1.07]:[.05,-1,21.25,.91];
    obj.scale.x=depth;
    obj.quaternion.copy(pose);
    obj.position.copy(wrist).add(delta).sub(v(centre,h,(width-2.78)*s).applyQuaternion(pose));
    return obj;
  }
  function pinch(key,hand,aim,palm,bend=.54){
    const obj=items[key];
    const delta=v(...clasp).applyQuaternion(palm);
    const wrist=plant(hand,'watch',aim.sub(delta),palm,bend);
    obj.visible=true;
    obj.position.copy(wrist).add(delta);
    obj.quaternion.copy(palm).multiply(penFrame);
    return obj;
  }
  function small(key,hand,at,flick){
    const aim=spot(hand,at,-37);
    if(key==='token'){
      const pose=q(.12+flick*.21,-.14-.14*flick,.05+.17*rise);
      const obj=pinch(key,hand,aim,pose.clone().multiply(coinFrame));
      obj.quaternion.copy(pose);
      obj.position.add(v(...coinCentre).applyQuaternion(pose));
    }else{
      const palm=q(-.28-.15*rise-.21*flick,.24+.16*rise,.08+.53*rise-.27*flick);
      pinch(key,hand,aim,palm);
    }
  }
  function sign(hand,pad,t,stroke,turn){
    // Start at the board in the other hand, establish the nib on the
    // paper during a stroke, then solve back to the two fingers.
    const draw=rise*(1-turn*.91);
    const nib=v(2.29+11*(1-draw)+.35*(1-stroke),5+2.93*sin(19*t)*stroke,8-10*stroke)
      .applyQuaternion(pad.quaternion).add(pad.position);
    const axis=v(.57,.68,.52).normalize().applyQuaternion(pad.quaternion);
    const palm=q(.03,1.18,.17);
    palm.premultiply(new T.Quaternion().setFromUnitVectors(stylus.clone().applyQuaternion(palm),axis));
    const aim=spot(hand,[97,-6,51],-38).lerp(nib.addScaledVector(axis,19.7),draw);
    const carry=q(-.33,.32,.12+.34*rise);
    pinch('pencil',hand,aim,carry.slerp(palm,draw),.49);
  }
  return {serve,handle,card,small,sign};
}

const hanging={
  redPass:[55,.27,.964,'#e42845'],bluePass:[55,.27,.964,'#2366b6'],
  cherries:[27,.29,.967,'#627039'],tickets:[29,.22,.944,'#c27638'],cloth:[19,.17,.92,'#eea52b']
};
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
export function hangBelow(object,key,body,p,sculpt){
  if(!hanging[key])return;
  const [length,travel,damping,hue]=hanging[key];
  const ribbon=key.endsWith('Pass'),fruit=key==='cherries',clean=key==='cloth',polish=p.id==='pip';
  const s=key==='bluePass'||p.id==='eli'?-1:1;
  const top=v(...clasp),end=v(...swivel);
  const knot=sculpt(body,0,0,0,({line,oval})=>{
    oval(hue,...clasp,bead,bead,bead);
    const mid=top.clone().lerp(end,.47);
    if(fruit)mid.z-=.72;
    line(hue,fruit?.67:1.17,clasp,mid.toArray(),swivel);
    if(fruit){
      line('#90a542',.32,clasp,mid.add(v(.42,.17,.64)).toArray(),swivel);
      oval('#548320',...mid.toArray(),.82,1.37,1.56);
    }else{
      oval(clean?'#ffdf69':'#e5b567',...swivel,1.47,1.43,1.52);
      if(clean)oval('#ffc745',...mid.toArray(),1.23,1.43,1.61);
    }
  });
  knot.visible=false;
  knot.scale.z=s;
  const pulse=weightedDrop(t=>{
    const up=ease((t-.32)/(.41+.56*p.speed));
    const idle=sin(t*2.42);
    const accent=sin(PI*ease((t-1.18)/.97));
    const second=sin(PI*ease((t-1.89)/.78));
    const pitch=.147+.47*up,reach=polish?.91:.43;
    const pose=q(s*(-.39-.078*up),s*(.22+(reach-.22)*up),pitch);
    const sway=cos(t*PI/(.46*p.speed));
    const wanted=ribbon?v(88,47+12*(s===1?accent:second)+idle,s*65):
      fruit?v(75,66+8*accent+idle,88):
      polish?v(86+2.34*accent*sin(17*t),31+4*accent+idle,-24-4*accent):
      clean?v(82,33+10*second+idle,-73):
      v(74,52+13*accent+idle,92);
    const pinch=v(89+5*s*sway,-26+2.51*sway,67*s).lerp(wanted,up);
    pinch.x+=12*sin(PI*up);
    const delta=top.clone();delta.z*=s;
    const wrist=pinch.sub(delta.applyQuaternion(pose));
    const joint=end.clone();joint.z*=s;
    const pin=joint.applyQuaternion(pose).add(wrist);
    return {pin,wrist,pose,up};
  },length,travel,damping);
  return {
    hide(){knot.visible=false;},
    hold(hand,t){
      const {wrist,pose,rot,up}=pulse(t);
      knot.visible=object.visible=true;
      knot.position.copy(plant(hand,'watch',wrist,pose,.58+.39*up));
      knot.quaternion.copy(pose);
      object.position.copy(end);object.position.z*=s;
      object.position.applyQuaternion(pose).add(knot.position);
      const yaw=(ribbon?-.3:clean?-.52:-.23)+.065*sin(2*t);
      object.quaternion.copy(rot).multiply(q(0,yaw,0));
      if(key==='tickets')object.position.add(v(0,-4,0).applyQuaternion(object.quaternion));
      if(p.id==='eli')object.scale.setScalar(1.14);
    }
  };
}
