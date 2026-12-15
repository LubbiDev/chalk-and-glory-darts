// Hand props are built once when a rival steps up. Each painted object
// stays rigid in the palm and is taken off stage before the throw.
import * as T from '../../vendor/three/three.module.min.mjs?v=124';
import { arrange,hangBelow } from './mounts.mjs?v=124';
import { cabinet,propsByRival } from './souvenirs.mjs?v=124';
import { steel as dartSize } from './hand.mjs?v=124';
import { matchDart } from './kit.mjs?v=124';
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

// The number is inked on the face of Sid's ticket. Positive local Z
// runs to the right of the viewer after his left-handed rig turns out.
function orderTicket({part,box}){
  const ink='#281812',rust='#9d542f';
  box('#bf955d',0,0,0,3.84,25.2,42.5);
  box('#ffe4ad',1.93,0,0,.063,24.78,42.09);
  for(const s of [-1,1]){
    box(rust,2,11.56*s,0,.06,.32,40.74);
    box(rust,2,0,20.19*s,.06,23.4,.32);
    for(let j=-4;j<=4;j++)box('#dca766',2,j*2.28,s*18.67,.07,1.05,.22);
  }
  // Keep all three printed figures inside the unused part of the stub.
  function print(shape){
    const g=new T.ShapeGeometry(shape,12).scale(.925,1,1).rotateY(half);
    part(g,ink,2.03,0,-1.74);
  }
  for(const start of [13.83,5.94]){
    const one=new T.Shape();
    one.moveTo(start+3.03,5.63);one.lineTo(start+1.21,6.66);
    one.lineTo(start+.42,8.12);one.lineTo(start-1.52,8.12);
    one.lineTo(start-1.52,-5.6);one.lineTo(start-3.25,-5.6);
    one.lineTo(start-3.25,-8.01);one.lineTo(start+3.31,-8.01);
    one.lineTo(start+3.31,-5.6);one.lineTo(start+1.53,-5.6);
    one.lineTo(start+1.53,3.35);one.lineTo(start+3.03,2.77);
    print(one);
  }
  const nine=new T.Shape(),hole=new T.Path();
  nine.moveTo(-.12,-4.63);
  nine.bezierCurveTo(-4.21,-6.4,-5.1,-4.03,-5.61,-1.54);
  nine.bezierCurveTo(2.92,-4.83,3.27,8.29,-3.59,8.29);
  nine.bezierCurveTo(-8.48,8.29,-8.68,4.21,-8.68,.42);
  nine.bezierCurveTo(-8.68,-5.04,-6.73,-9.79,-.12,-7.46);
  hole.absellipse(-3.71,3.08,1.88,2.54,0,tau,true);
  nine.holes.push(hole);print(nine);
}

// Soft folds under the contents, a pinched side gusset and a doubled
// lip. The creased base stays locked to the fingers through every pose.
function paperBag({part,line,map}){
  const height=60;
  // Fine, non-repeating pulp stays in paper coordinates. Generate one
  // small mipmapped swatch with the bag and share it across the folds.
  // Lines of compression at the base run into the two corners,
  // while the upper folds converge at the pinched opening.
  const bends=[[0,5,13,13],[5,3,26,5],[0,13,8,4],[11,13,26,11],[32,13,40,6],
    [2,27,19,23],[19,23,32,13],[39,31,30,18],[5,31,16,37],[15,39,9,15],
    [22,23,31,38],[32,37,38,30],[31,38,24,40],[31,13,40,15]];
  function crumple(x,y){
    let value=0;
    for(const [a,b,c,d] of bends){
      const h=c-a,k=d-b,m=h*h+k*k;
      const t=((x-a)*h+(y-b)*k)/m;
      if(t<=0||t>=1)continue;
      const s=((x-a)*k-(y-b)*h)/Math.sqrt(m)+.22*sin(t*9);
      if(Math.abs(s)<3.7)value+=s*Math.exp(-Math.abs(s)*1.29)*Math.sqrt(sin(PI*t));
    }
    return value;
  }
  // The same order number, stamped by hand over a steaming bowl.
  // Build the ink with the paper so the stamp turns into every crease.
  function stamp(x,y){
    const u=x-.114*y,v=y+.114*x,r=Math.hypot(u,v);
    if(r>10.14)return false;
    if(r>9.46||Math.abs(r-8.86)<.14)return true;
    const t=v-1.63;
    if(Math.abs(t)<3.41){
      for(const k of [-4.79,-1.13]){
        const a=u-k;
        if(Math.abs(a)<.69||t< -2.51&&Math.abs(a)<1.43||
          a<0&&a> -1.67&&Math.abs(t-.74*a-2.81)<.62)return true;
      }
      const s=u-3.78,loop=Math.hypot(s,(t-1.22)*1.09);
      if(Math.abs(loop-1.73)<.699||Math.abs(s-1.7)<.648&&t<1.42&&t> -1.62)return true;
      if(t< -1.27&&s> -1.52&&Math.abs(Math.hypot(s,(t+1.23)*1.1)-1.69)<.63)return true;
    }
    if(v< -3.72&&Math.hypot(u*.59,v+3.73)<2.36||v< -6.18&&v> -6.6&&Math.abs(u)<1.92)return true;
    return v>5.6&&v<7.53&&Math.abs(u)<2.7&&Math.abs(sin(1.63*u+.46*cos(4*v)))<.39;
  }
  // Printed and plain faces share one swatch. Keep the paper grain on
  // the gussets and rolled lip without stamping the order twice.
  const n=192,page=n*n*4,pixels=new Uint8Array(page*2);
  let seed=119;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  for(let i=0;i<page;i+=4){
    const x=(i/4)%n,y=Math.floor(i/(4*n));
    const fleck=rand()+rand()-.98,streak=sin(.78*y+1.91*sin(.24*x+.14*y));
    const crease=crumple(40*x/n,48*y/n);
    const fibre=Math.max(70,178+68*fleck+16*streak+221*crease);
    const ink=stamp(40*x/n-20,height*(y/n-.46))&&rand()>.065;
    pixels[i]=Math.min(255,ink?.71*fibre:fibre+5);
    pixels[i+1]=Math.min(255,ink?.39*fibre:fibre);
    pixels[i+2]=Math.min(255,ink?.34*fibre:fibre-8);
    pixels[i+3]=pixels[page+i+3]=255;
    pixels[page+i]=Math.min(255,fibre+5);
    pixels[page+i+1]=Math.min(255,fibre);
    pixels[page+i+2]=Math.min(255,fibre-8);
  }
  const pulp=new T.DataTexture(pixels,n,n*2);
  pulp.generateMipmaps=true;pulp.minFilter=T.LinearMipmapLinearFilter;pulp.magFilter=T.LinearFilter;
  pulp.needsUpdate=true;map(pulp);
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  // Every panel follows the same edge. Pull the roll to one side
  // and let the loaded base sag between the heel and the fingertips.
  function crease(x,y,z){
    const lip=smooth((y-35)/25);
    const pinch=2.79*sin(2.58*z/17)+.49*sin(.49*z)+.51*cos(.76*z+.5);
    const load=Math.max(0,1-((z+9)/9)**2)**2*(1-smooth(y/6));
    const sag=Math.max(0,6.425-.024*(x-6)**2)*load;
    return [x-2.3*lip,y+pinch*lip-sag,z+(1.6-.09*z)*lip];
  }
  function sheet(c,cols,rows,at,flip=false,print=false){
    const pos=[],uv=[],light=[],tris=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,k=pos.length/3;
      const [x,y,z,shade=1]=at(u,v);
      pos.push(...crease(x,y,z));light.push(shade);
      uv.push(u,print?v*.5:.5+v*.5*Math.min(1,rows/cols));
      if(!i||!j)continue;
      const a=k-cols-2,b=a+1,d=k-1;
      if(flip)tris.push(a,b,k,a,k,d);else tris.push(a,d,k,a,k,b);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const ink=new Float32Array(pos.length);
    for(let i=2;i<ink.length;i+=3)ink[i]=10;
    g.setAttribute('finish',new T.BufferAttribute(ink,3));
    g.setAttribute('shade',new T.Float32BufferAttribute(light,1));
    g.setIndex(tris);g.computeVertexNormals();part(g,c);
  }
  function seam(v){
    const foot=smooth(v/.092),roll=smooth((v-.33)/.68);
    const lilt=sin(v*8.6+.76)*foot*(1-v);
    return [16+.97*foot-14.92*roll+.74*lilt,18+2.58*foot-2.46*roll-.9*lilt];
  }
  function paper(side,u,v){
    const [depth,width]=seam(v);
    const edge=sin(PI*u),across=2*u-1,fill=smooth(v/.16);
    const grain=sin(v*27+u*11+.46*cos(22*u-6*v));
    const crush=sin(17*u-21*v+grain)+.52*cos(26*u+14*v+side);
    const light=sin(34*v-13*u+sin(28*u)+.85*grain);
    const welt=(1-smooth(Math.abs(v-.15)/.085))*(.48+.52*cos(PI*across));
    const ridge=crumple(40*u,48*v);
    const drag=(.52*crush+.28*light+1.02*welt+2.91*ridge)*edge*fill*(1-v);
    const x=side*(depth+drag+edge*2.18*fill*(1-v));
    const z=across*width+.81*edge*crush*v*(1-v);
    const y=height*v-.77*across*v-.61*edge*fill*(1-v)*light;
    const shade=.91+.073*light*edge+.11*welt+.053*crush+.07*edge+.57*ridge;
    const shadeLip=side>0?1-.54*smooth((v-.701)/.089):1;
    return [x,y,z,shade*shadeLip];
  }
  sheet('#a86833',14,32,(u,v)=>[32*u-16,0,36*v-18],true);
  for(const side of [-1,1]){
    sheet(side>0?'#f0b567':'#be793a',32,36,(u,v)=>paper(side,u,v),side<0,side>0);
    sheet('#d79251',14,36,(u,v)=>{
      const [depth,width]=seam(v),centre=1-Math.abs(2*u-1);
      const fold=centre*smooth(v/.27)*(1-smooth((v-.85)/.13));
      const vee=Math.abs(2*u-1);
      const dart=1-smooth(Math.abs(v-.22+.17*vee)/.082);
      const tuck=fold*(9.53+1.36*sin(9*v+.47)+.66*sin(24*v-7*u))-1.69*dart*centre;
      const ridge=crumple(40*u,48*v),ruffle=centre*smooth(v/.24)*(1-v);
      return [depth*(1-2*u),v*(height-.77*side),side*(width-tuck+2.13*ridge*ruffle),
        1.05-.56*fold-.21*dart*centre+.72*ridge*ruffle];
    },side<0);
  }
  // Roll the flap over the front, with a separate lip and shaded return.
  const fold=(u,v,d=0)=>{
    const bend=1.56*Math.abs(sin(12*u-.53))-.51*sin(21*u)+.27*sin(33*u)+3.1*(u-.5);
    const y=height-.77*(2*u-1)-v*(8.51+.81*bend);
    const [x,,z]=paper(1,u,1-v*(8.51+.81*bend)/height);
    const roll=sin(PI*Math.min(1,v*1.19));
    return [x+1.36*v+1.87*roll+.36*bend*v+d,y,z,.94+.15*bend*v-.26*roll];
  };
  sheet('#d59a55',32,9,(u,v)=>fold(u,v),true);
  for(const edge of [0,1])sheet('#985427',3,9,(u,v)=>{
    const [x,y,z]=fold(edge,v);
    const [bx]=paper(1,edge,(y+.77*(2*edge-1))/height);
    return [x+(bx-x)*u,y,z,.6+.26*u];
  },edge===1);
  sheet('#ac6a32',32,2,(u,v)=>fold(u,1,-1.26*v),true);
  sheet('#d89247',32,3,(u,v)=>{
    const [x,y,z]=paper(1,u,1);
    return [x*(1-2*v),y+.48*sin(v*PI)*sin(u*PI),z];
  });
  line('#e0a45a',.21,...steps(32,u=>crease(...fold(u,1))));
}

const builds={...cabinet,orderTicket,paperBag,chipCone,chip,spare:parts=>matchDart(parts,'#284792'),pint,arrows,tea,level,cherries,joystick,token};
const inventory={
  ...propsByRival,
  sid:['orderTicket','paperBag'],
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
