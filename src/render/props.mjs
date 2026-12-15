// Hand props are built once when a rival steps up. Each painted object
// stays rigid in the palm and is taken off stage before the throw.
import * as T from '../../vendor/three/three.module.min.mjs?v=121';
import { arrange,hangBelow } from './mounts.mjs?v=121';
import { cabinet,propsByRival } from './souvenirs.mjs?v=121';
import { steel as dartSize } from './hand.mjs?v=121';
import { matchDart } from './kit.mjs?v=121';
const {sin,cos,PI}=Math;
const tau=PI*2,half=PI/2;
const cream='#fff1cf',black='#17131c',steel='#a9adbd',white='#fffcec',gold='#ffc24d',brass='#9e5b19';
const tint=(c,k)=>new T.Color(c).multiplyScalar(k);
const steps=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n,j));

function pint({loft,oval,line,loop}){
  // Dimpled base, amber ale and the collar of foam inside a nonic glass.
  const glass='#b9b6a8',glow='#f7f5e8';
  loft(glass,[[-20,0,0,.1,.1],[-19.5,0,0,9,9],[-18.3,0,0,9.92,9.92],[-15.8,0,0,9.26,9.26]]);
  loft('#c6670e',[[-16,0,0,9,9],[-13,0,0,9.3,9.3],[9,0,0,11.4,11.4],
    [14,0,0,12.32,12.32],[17,0,0,11.65,11.65],[18,0,0,11.71,11.71]]);
  for(const [y,w,c,r] of [[-18.7,9.42,glow,.46],[-16,8.9,'#ffb926',.64],[17.72,11.5,cream,.46],
    [21.86,11.98,glow,.49],[22.16,11.26,'#ab703b',.33]])loop(c,0,y,0,w,r,0,half);
  for(let i=0;i<64;i++){
    const y=-14+31*((i*17)%65)/65,a=2.4*i,r=10.52+y*.097;
    const size=.14+.36*sin(i*25.35)**6;
    oval(i%2?gold:cream,r*cos(a),y,r*sin(a),size,size,size);
  }
  loft(cream,[[17,0,0,11.88,11.88],[21,0,0,11.72,11.72],[23,0,0,10,10]]);
  oval(cream,0,22,0,11.54,2.86,11.59);
  for(let j=0;j<16;j++){
    const a=j*tau/16;
    oval(cream,10.33*cos(a),21.09+sin(j*1.71),10.33*sin(a),1.69,1.84+sin(j*1.53),1.69);
  }
  for(const [a,c,r,base] of [[-.65,glow,.49,-17],[-.82,cream,.22,-5],[.73,glow,.28,-16],[.24,'#ffba47',.13,-8]]){
    line(c,r,...steps(20,t=>{
      const y=base+(21-base)*t,w=10.88+y*.085+.66*Math.exp(-(((y-13)/2.3)**2));
      return [w*cos(a),y,w*sin(a)];
    }));
  }
}

function tea({loft,oval,loop,line}){
  const ivory='#fcf0d4';
  // The foot of the cup sits in a gold-lined saucer.
  loft(ivory,[[-15.45,0,0,.1,.1],[-15.45,0,0,16.3,16.3],[-14.72,0,0,19.34,19.34],
    [-12.36,0,0,22,22],[-11.67,0,0,21.4,21.4],[-14.1,0,0,16.1,16.1],[-14.1,0,0,.04,.04]]);
  loop(gold,0,-11.94,0,21.63,.48,0,half);
  loop('#ebaf51',0,-14.1,0,10.21,.38,0,half);
  loft(ivory,[[-14,0,0,.1,.1],[-14,0,0,7.8,7.8],[-11.7,0,0,8.19,8.19],[-9.62,0,0,8,8],
    [-7,0,0,12,12],[-2.6,0,0,15.8,15.8],[3.71,0,0,18,18],[9,0,0,18.96,18.96],
    [11.2,0,0,19.51,19.51],[11.2,0,0,18.47,18.47],[9,0,0,18,18]]);
  for(const [y,w,s] of [[-13,7.91,.43],[-9,9.72,.53],[7.98,18.89,.29],[11,19.53,.67]])loop(gold,0,y,0,w,s,0,half);
  oval('#5d2618',0,9,0,18.46,.3,18.46);
  line(ivory,1.95,[0,8.31,17],[0,10.2,25],[0,7.42,30],[0,-.5,27],[0,-6.7,12]);
  line(gold,.46,[1.81,8.31,17],[1.81,10.2,25],[1.81,7.42,30],[1.81,-.5,27],[1.81,-6.7,12]);
  const spot=(c,a,y,w,h,depth=0)=>{
    const r=17.61+.39*y-.027*y*y+depth;
    oval(c,r*cos(a),y,r*sin(a),.45,h,w,-.31,-a);
  };
  for(let j=-1;j<=1;j++){
    const b=j*1.48;
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      spot('#47733b',b+.32*cos(a),2+4.16*sin(a),1.65,1.42);
      spot('#cc4260',b+.14*cos(a),2+2.51*sin(a),2.47,2.06,.35);
      spot('#f28189',b+.071*cos(a),2+1.32*sin(a),1.45,1.41,.77);
    }
    spot('#ffca73',b,2,1.08,.96,1.33);
  }
}

function arrows(parts){
  const {loft,loop,box,oval}=parts;
  const navy='#2b1c3d';
  loft(navy,[[-15,0,0,2.27,2.27],[-14,0,0,2.62,2.62],[12,0,0,2.62,2.62],[16,0,0,3.81,7.32],
    [23,0,0,3.81,9.29],[24,0,0,3.5,8.3]]);
  for(const y of [-13,-11,11])loop(gold,0,y,0,2.56,.29,0,half);
  box(brass,0,23,0,7.2,2.47,18.78);
  box(navy,0,24,0,6.9,1.46,17.98);
  for(let j=-1;j<=1;j++){
    const colour=['#ff38aa','#16caff','#aff235'][j+1];
    matchDart(parts,colour,[0,33,j*7.32],-half+j*.21,half);
    oval(colour,3.78,19,j*4.3,.67,1.14,1.14);
  }
}


function level({box,loop,oval}){
  const yellow='#ffbe0c',lime='#d7fd61';
  box('#bd590a',0,0,0,7,13,85);
  box(yellow,1,0,0,7.24,12.34,84);
  for(let s of [-1,1]){
    box(black,1,s*6,0,7.32,1.14,84.5);
    box(black,0,0,s*42.3,8,13,3);
    const z=29*s;
    oval(black,4.5,0,z,1,5,5);
    loop(steel,4.91,0,z,4.5,.62,half);
    box(lime,5.68,0,z,1.24,6.6,2.2);
    for(let d of [-1,1])box(black,6.41,d*1.82,z,.45,.36,2.57);
  }
  box(black,4.71,0,0,.96,6.75,19.4);
  box(lime,5.3,0,0,.96,4.1,16.1);
  oval(white,5.5,0,1,.87,2,2.5);
  for(const k of [-1,1])box(black,6.1,0,k*3.4,.5,4.1,.63);
}

function cherries({line,oval}){
  for(const j of [-1,0,1]){
    const z=j*14.1,h=-31+5*j*j-1.08*j;
    line('#556929',.61,[0,0,0],[-1,h*.59,z*.61],[1,h,z]);
    oval('#bc1022',0,h,z,7.83,7.52,7.91);
    oval('#fb4f33',5.75,h+2.86,z+3.4,1.62,2.14,2.12);
    oval(white,6.6,h+3.61,z+3.63,.71,.92,.82);
  }
}

function joystick({box,part,oval}){
  box('#211c21',0,0,0,24,11,33,0,.24);
  box('#4a4146',0,5.6,0,23.2,1.06,32.31,0,.24);
  part(new T.CylinderGeometry(1.34,1.63,18,12),steel,0,14.42,-5);
  oval('#e40a32',0,25,-5,7.5,7.5,7.5);
  oval('#ffebe4',4,30,-3,2,2,1.4);
  for(const i of [1,-1]){
    oval(black,i*4.49,6.3,9,4,1.32,4);
    oval('#de2721',i*4.49,7.5,9,3.46,1.21,3.49);
  }
}
function token({part,loop,box}){
  part(new T.CylinderGeometry(7.91,7.91,3.54,40),gold,0,0,0,0,0,-half);
  for(const sign of [-1,1]){
    loop(cream,sign*1.41,0,0,7.61,.36,half);
    loop(brass,sign*1.58,0,0,6.72,.19,half);
  }
  const icon=['0001000','0011100','0110110','1100011','1100011','0110110','0011100','0001000'];
  for(const [j,row] of icon.entries())for(const [i,b] of [...row].entries()){
    if(b==='1')box('#6c3212',1.77,4.3-j*1.28,3.8-i*1.28,.047,1.3,1.3);
  }
}


function chipCone({loft,oval,box,loop}){
  loft(cream,[[-27,0,0,.57,.57],[-14,0,0,9.19,9.19],[9,0,0,11.4,11.4],
    [20,0,0,17.33,17.33],[20.3,0,0,16,16]]);
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    const y=i%2?17.1:13.8,r=15.89+.54*(y-17.1);
    box('#0c3976',r*cos(a),y,r*sin(a),.53,3.9,r*.268,0,-a,-.494);
  }
  loop('#d21b2f',0,20,0,17.13,.64,0,half);
  loop('#d21b2f',0,10.78,0,12.3,.46,0,half);
  oval('#ce670b',0,19.6,0,16.3,1.25,16.3);
  for(let j=0;j<19;j++){
    const a=j*2.4,r=3.06*Math.sqrt(j),h=11+cos(j*3.92)*5;
    const x=cos(a)*r,y=21+h*.22,z=sin(a)*r;
    const color=['#ffc430','#fb9512','#ffba11','#f8b139'][j%4];
    box(color,x,y,z,3.83,h+6,4.26,.58*sin(a),a,-.43);
    oval('#ffe369',x+cos(a)*2,y+h*.48+1,z+sin(a)*2,1.89,.83,1.89,-.28);
  }
}
function chip({loft,oval}){
  loft('#ffc223',[[-6.1,0,0,1.64,1.48],[-5.57,0,0,1.77,1.77],[7,0,0,1.77,1.77],
    [13,.32,0,1.78,1.67],[16,.46,0,1.56,1.38]]);
  oval('#df2a0b',.41,15.71,0,1.89,1.17,1.76);
  oval('#c2190b',1.98,14.48,-.28,.48,1.81,.71);
}

const builds={...cabinet,chipCone,chip,spare:parts=>matchDart(parts,'#284792'),pint,arrows,tea,level,cherries,joystick,token};
const inventory={
  ...propsByRival,
  chip:['chipCone','chip'],big_dave:['pint','spare'],kit:['arrows'],silk:['tea'],nora:['tea'],gauge:['level'],
  pearl:['cherries'],zap:['token','joystick']
};
export function stageKit(body,p,sculpt){
  const props={},drops={},names=inventory[p.id]||[];
  let inset,project;
  for(const key of names){
    let decal=null;
    const obj=sculpt(body,0,0,0,parts=>builds[key]({...parts,map(value,target,view){
      decal=value;if(target){inset=target;project=view;}
    }}),()=>decal);
    if(key==='pint')obj.castShadow=true;
    obj.visible=false;
    props[key]=obj;
    const mount=hangBelow(obj,key,body,p,sculpt);
    if(mount)drops[key]=mount;
  }
  const nodes=Object.values(props);
  return {
    stage:(...args)=>arrange(props,...args),
    inset,
    mirror:(viewer,lens)=>project?.(props.mirror,viewer,lens),
    dispose(){
      for(const obj of nodes)if(obj.material.map!==inset?.texture)obj.material.map?.dispose();
      inset?.dispose();
    },
    spare(arm,seat,pitch){
      const obj=props.spare;obj.visible=true;
      obj.position.set(seat[0],seat[1],seat[2]*arm.side);
      obj.rotation.set(0,0,pitch);
      obj.scale.setScalar(dartSize);
      for(const node of [arm.hand,arm.fore,arm.upper]){
        obj.position.applyQuaternion(node.quaternion).add(node.position);
        obj.quaternion.premultiply(node.quaternion);
      }
    },
    drop(key,hand,seconds){drops[key].hold(hand,seconds);},
    hide(){
      for(const obj of nodes)obj.visible=false;
      for(const hook of Object.values(drops))hook.hide();
    },
    tick(base,lean){
      const obj=props.tick;
      obj.visible=true;
      obj.position.set(21,10,0).applyQuaternion(base.quaternion).add(base.position);
      obj.quaternion.setFromEuler(new T.Euler(.28*lean,0,.24)).premultiply(base.quaternion);
    }
  };
}
