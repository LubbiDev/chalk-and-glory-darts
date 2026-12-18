// Stage business. Props use the same knuckles and pivot as the live dart.
import * as T from '../../vendor/three/three.module.min.mjs?v=183';

import {clasp,bead,swivel,pinRadius,bob,links,suspension} from './suspension.mjs?v=183';

const PI=Math.PI, tau=PI*2;
const brass='#cf730e', gold='#ffc24d', light='#fff4b1', well='#542815';
const v=(...xyz)=>new T.Vector3(...xyz);
function dial(initials){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.translate(256,256);
  const ring=(r,colour,px=1)=>{
    c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=colour;c.lineWidth=px;c.stroke();
  };
  const enamel=c.createRadialGradient(14,9,95,0,0,256);
  enamel.addColorStop(0,'#ffefd2');enamel.addColorStop(.75,'#fff2ce');enamel.addColorStop(1,'#cca96a');
  c.fillStyle=enamel;c.fillRect(-256,-256,512,512);
  for(const [r,col,px] of [[248,'#342110',8],[239,'#cab489',4],[234,'#493323',3],[208,'#2d1e19',2],
    [146,'#c0a589',2],[141,'#79644a',2],[136,'#edd5a0',3]])ring(r,col,px);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#241928';
  const roman=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<60;i++){
    if(i%5===0){
      c.font='bold 61px Georgia,serif';c.fillText(roman[i/5],0,-176,88);
      c.fillRect(-4,-233,8,24);
    }else c.fillRect(-1.8,-233,3.6,17);
    c.rotate(tau/60);
  }
  c.font='italic bold 27px Georgia,serif';c.fillStyle='#644229';c.fillText(initials,0,-77);
  c.save();c.translate(0,78);ring(51,'#967b57',2);ring(42,'#d4bd8a',3);
  for(let i=0;i<30;i++){c.fillRect(-1.5,-50,3,i%5?7:14);c.rotate(tau/30);}
  c.restore();
  function hand(q,w,h){
    c.save();c.rotate(q);c.beginPath();
    c.moveTo(0,-h);c.lineTo(w,-h*.69);c.lineTo(w*.64,-h*.49);
    c.lineTo(w*1.18,-h*.31);c.lineTo(w*.75,26);c.lineTo(0,38);
    c.lineTo(-w*.68,26);c.lineTo(-w*1.16,-h*.31);c.lineTo(-w*.64,-h*.49);
    c.lineTo(-w,-h*.69);c.closePath();
    c.fillStyle='#171625';c.fill();c.strokeStyle='#51331d';c.lineWidth=2;c.stroke();
    c.beginPath();c.moveTo(0,-h*.95);c.lineTo(0,-h*.22);c.lineWidth=3;
    c.strokeStyle='#93805a';c.stroke();c.restore();
  }
  hand(-.97,11,134);hand(.937,7,216);
  ring(12,'#201219',13);ring(7,'#e49e43',11);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}
function watch({oval,loop,part,loft}){
  const y=-bob;
  // Convex band of burnished brass under a recessed enamel face.
  oval(well,-1,y,0,4.43,17.8,17.8);
  for(const [r,t,c,x] of [[17.34,1.14,well,-2],[17.67,1.47,brass,-1],[17.3,1.2,gold,1.6],
    [16.74,1.17,brass,2.67],[16.27,1.26,gold,3.3],[15.05,.47,well,4.28],[14.44,.55,light,4.33]]){
    loop(c,x,y,0,r,t,PI/2);
  }
  for(let j=0;j<60;j++){
    const a=j*tau/60;
    oval(j%3?gold:light,3.59,y+17.48*Math.cos(a),17.48*Math.sin(a),.46,.59,.59);
  }
  const porcelain=new T.CircleGeometry(14.55,64);
  const data=new Float32Array(porcelain.attributes.position.count*3);
  for(let i=0;i<porcelain.attributes.position.count;i++){
    data[3*i]=porcelain.attributes.position.getX(i)/14.55;
    data[3*i+1]=porcelain.attributes.position.getY(i)/14.55;
    data[3*i+2]=10;
  }
  porcelain.setAttribute('finish',new T.BufferAttribute(data,3));
  part(porcelain,0xffffff,4.11,y,0,0,PI/2);
  loft(brass,[[-9.2,0,0,3,3],[-8.5,0,0,2,2],[-5.5,0,0,3.71,3.71],[-3.66,0,0,2.53,2.53],[-3.34,0,0,.41,.41]]);
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    oval(gold,3.07*Math.cos(a),-5.4,3.07*Math.sin(a),.56,1.82,.56);
  }
  // The crown and two little chain eyes are part of the case.
  loft(gold,[[-4.1,0,0,1.31,1.31],[-3.1,0,0,1.38,1.38],[-2.8,0,0,.8,.8],[0,0,0,.8,.8]]);
  oval(well,0,0,0,1.51,1.23,1.43);
  oval(gold,.48,0,0,1.4,1.19,1.36);
  for(const s of [-1,1]){
    loop(brass,0,-40.46,s*13.82,1.77,.66,PI/2);
    loop(light,.21,-40.41,s*13.82,1.78,.23,PI/2);
    oval(gold,.3,-39.3,s*12.65,1.9,1.73,1.46);
  }
}

// The orientation of the palm is specified in the player's chest frame.
// Elbow motion should not tip a glass or turn a watch face away.
export function palmAt(A,x,y,z,mix=1){
  const target=new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
  const local=A.upper.quaternion.clone().multiply(A.fore.quaternion).invert().multiply(target);
  A.hand.quaternion.slerp(local,mix);
}

// This part moves with the knuckles. The small round stud seats
// between the pads, the sides curve out only once clear of the fingers.
function fastener({oval,line}){
  const top=v(...clasp),pin=v(...swivel),axis=pin.clone().sub(top).normalize();
  const across=v(.69,.13,.71).cross(axis).normalize();
  oval(gold,...clasp,bead,bead,bead);
  for(const s of [-1,1]){
    const rail=[[1,0],[2.8,.74],[5.4,1.89],[8.41,2.47],[10.3,1.84],[11.36,.68],[12.05,0]];
    line(s>0?gold:brass,.78,...rail.map(([d,z])=>top.clone().addScaledVector(axis,d).addScaledVector(across,s*z).toArray()));
  }
  for(const t of [.24,.84,.927]){
    const p=top.clone().lerp(pin,t);
    oval(t<.3?brass:light,...p.toArray(),1.07,1.07,1.07);
  }
  oval(brass,...swivel,pinRadius,pinRadius,pinRadius);
}

// The rings share one draw. Their positions come from adjacent masses,
// with alternate links turned through ninety degrees to interlock them.
function chain(body,sculpt){
  const mesh=sculpt(body,0,0,0,({part})=>{
    for(let j=0;j<links;j++){
      const ring=new T.TorusGeometry(1.33,.54,6,14).scale(1,2.29,1);
      ring.rotateY(.51+(j%2)*PI*.5);
      part(ring,j%2?brass:gold);
    }
  });
  const {position,normal}=mesh.geometry.attributes;
  const rest=position.array.slice(),base=normal.array.slice();
  const count=position.count/links;
  const rot=new T.Quaternion(),frame=new T.Matrix4();
  const p=v(),mid=v(),up=v(),across=v(),out=v();
  position.setUsage(T.DynamicDrawUsage);
  normal.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled=false;
  function place(points,orientation,size){
    across.set(1,0,0).applyQuaternion(orientation);
    for(let i=0;i<links;i++){
      mid.lerpVectors(points[i],points[i+1],.5);
      up.subVectors(points[i+1],points[i]);
      const length=up.length();
      up.normalize();
      out.crossVectors(across,up).normalize();
      across.crossVectors(up,out).normalize();
      rot.setFromRotationMatrix(frame.makeBasis(across,up,out));
      for(let j=i*count;j<(i+1)*count;j++){
        p.fromArray(rest,j*3);
        p.y*=length/(4.08*size);
        p.multiplyScalar(size).applyQuaternion(rot).add(mid);
        position.setXYZ(j,p.x,p.y,p.z);
        p.fromArray(base,j*3).applyQuaternion(rot);
        normal.setXYZ(j,p.x,p.y,p.z);
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
  }
  return {mesh,place};
}

export function attachKeepsake(body,p,sculpt){
  if(p.id!=='dot'&&p.id!=='lex')return;
  const map=dial(p.id==='dot'?'D.C.':'L.T.');
  const item=sculpt(body,0,0,0,watch,map);
  const clip=sculpt(body,0,0,0,fastener);
  const strap=chain(body,sculpt);
  const second=item.material.userData.second={value:0};
  const walk=suspension(p.id,p.speed,true),reply=suspension(p.id,p.speed,false);
  let concession;
  const pieces=[clip,item,strap.mesh];
  for(const part of pieces){
    part.material.roughness=.33;
    part.receiveShadow=true;
  }
  function hide(){for(const part of pieces)part.visible=false;}
  hide();
  return {
    dispose:()=>map.dispose(),hide,
    hinge:()=>item.getWorldPosition(v()),
    // Dot and Lex take the watch into a closed hand. Let the
    // elbow continue from the replay, then carry the whole suspension
    // with the final wrist. The clasp and swing stay in register.
    follow({upper,fore,hand}){
      hand.quaternion.copy(upper.quaternion).multiply(fore.quaternion).invert().multiply(clip.quaternion);
      const wrist=hand.position.clone().applyQuaternion(fore.quaternion).add(fore.position);
      const shift=wrist.applyQuaternion(upper.quaternion).add(upper.position).sub(clip.position);
      for(const part of pieces)part.position.add(shift);
    },
    hang(arm,seconds,approach,concede=false){
      // Each motion has its own pendulum history, including a direct
      // seek from a loss to a win. Build the spare path on first use.
      if(concede)concession??=suspension(p.id,p.speed,false,true);
      const sample=(approach?walk:concede?concession:reply)(seconds);
      const {wrist,palm,pin,rot,size,points,bend}=sample;
      // Half-second escapement. Keep the two stage ticks on the beat.
      const tick=seconds*2,index=Math.floor(tick);
      second.value=(89+index-Math.max(0,1-14*(tick-index))**2)*PI/60;
      const s=arm.side;
      const pose=palm.clone();
      pose.x*=s;pose.y*=s;
      arm.reach(wrist.x,wrist.y,s*wrist.z,bend,pose);
      arm.hand.quaternion.copy(arm.upper.quaternion).multiply(arm.fore.quaternion).invert().multiply(pose);
      arm.take('watch');
      for(const part of pieces)part.visible=true;
      clip.scale.z=s;
      clip.position.set(wrist.x,wrist.y,wrist.z*s).add(arm.upper.position);
      clip.quaternion.copy(pose);
      item.position.set(pin.x,pin.y,pin.z*s).add(arm.upper.position);
      item.quaternion.set(rot.x*s,rot.y*s,rot.z,rot.w);
      item.scale.setScalar(size);
      strap.mesh.position.copy(arm.upper.position);
      strap.mesh.scale.z=s;
      strap.place(points,rot,size);
    }
  };
}
