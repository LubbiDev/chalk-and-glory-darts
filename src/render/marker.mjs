import * as T from '../../vendor/three/three.module.min.mjs?v=122';
import {bullHeight} from './lane-flight.mjs?v=122';
import {skull} from './scans.mjs?v=122';
import {unpack} from './form.mjs?v=122';

const pi=Math.PI,TAU=2*pi;
export const markerOffset=470;
export const markerDepth=65;

// The marker stands outside the players' return path, by the terminal.
// Coordinates below are in the same 222 units per metre as the players.
export function marker(kit,headKit){
 const start=kit.dull.length;
 let tools=kit;
 const oval=(c,x,y,z,a,b,d,t=0)=>tools.item(new T.SphereGeometry(1,10,7).scale(a,b,d),c,tools.dull,x,y,z,0,0,t);
 const line=(c,r,a,b,end=r)=>tools.bar(tools.dull,c,...a,...b,r,8,end);
 const panel=(c,x,y,z,w,h,d,a=0)=>tools.box(tools.dull,c,x,y,z,w,h,d,0,0,a);
 const skin=0xc06b49,ink=0x111725,cloth=0x12424a;
 const band=0x17625e,trim=0xd9aa56,linen=0x829898;
 const smooth=T.MathUtils.smoothstep;
 const bell=(x,y=0)=>Math.exp(-x*x-y*y);
 const up=new T.Vector3(Math.sin(.65),Math.cos(.65),0),vertical=new T.Vector3(0,1,0);
 const count=g=>g.index?.count||g.attributes.position.count;
 const offset=parts=>parts.reduce((a,p)=>a+count(p.geometry),0);
 const begin=offset(kit.dull);

 // Carry baked fold shadows and warm skin planes into the venue's
 // existing colour buffer. The wall and uniform still share a draw.
 function fit(parts,first=0){
  const spans=[];
  for(const {geometry:g,dye} of parts){
   const n=count(g);
   if(dye)spans.push({first,n,dye,index:g.index?.array});
   first+=n;
  }
  return ({attributes:{color}})=>{
   const a=color.array;
   for(const {first,n,dye,index} of spans){
    for(let j=0;j<n;j++){
     const i=3*(first+j),k=3*(index?index[j]:j);
     a[i]*=dye[k];a[i+1]*=dye[k+1];a[i+2]*=dye[k+2];
    }
   }
   spans.length=0;
  };
 }
 function mesh(c,verts,index,dye){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  g.setIndex(index);g.computeVertexNormals();
  const part=tools.item(g,c,tools.dull);
  if(dye)part.dye=dye;
  return part;
 }
 // Cut a garment on horizontal sections, or run its sections along
 // a bent limb. Each ring can carry a continuous tint or a local tuck.
 function tube(c,rows,n,guide,finish,join){
  const verts=[],index=[],axis=new T.Vector3(),across=new T.Vector3(),rise=new T.Vector3();
  const centres=guide&&rows.map(([x,y,z])=>new T.Vector3(x,y,z));
  const dye=finish?[]:null;
  for(const [j,[x,y,z,a,b=a]] of rows.entries()){
   if(guide){
    axis.subVectors(centres[Math.min(j+1,rows.length-1)],centres[Math.max(0,j-1)]).normalize();
    across.crossVectors(axis,guide).normalize();
    rise.crossVectors(across,axis);
   }else{
    rise.set(1,0,0);across.set(0,0,1);
   }
   for(let i=0;i<n;i++){
    const t=i*TAU/n,h=a*Math.cos(t),w=b*Math.sin(t);
    const v=[x+rise.x*h+across.x*w,y+rise.y*h+across.y*w,z+rise.z*h+across.z*w];
    if(finish){
     const shade=finish(v,t,j);
     if(typeof shade==='number')dye.push(shade,shade,shade);
     else dye.push(...shade);
    }
    verts.push(...v);
    const k=j*n+i,l=j*n+(i+1)%n;
    if(j){
     if(guide)index.push(k-n,l-n,k,k,l-n,l);
     else index.push(k-n,k,l,l,l-n,k-n);
    }
   }
  }
  if(join)join(verts,index,dye,n);
  else if(guide){
   const end=(rows.length-1)*n;
   for(let i=1;i<n-1;i++)index.push(0,i+1,i,end,end+i,end+i+1);
  }
  return mesh(c,verts,index,dye);
 }
 const cut=(c,rows,n=16,finish)=>tube(c,rows.map(([y,a,b,x=0,z=0])=>[x,y,z,a,b]),n,null,finish);
 const sweep=(c,rows,n=10,guide=up,finish,join)=>tube(c,rows,n,guide,finish,join);

 for(const side of [-1,1]){
  const x=side*11,z=side*27;
  oval(ink,x+9,5,z,29,5,12);
  oval(0x212633,x+9,10,z,27,7,11);
  oval(ink,x,14,z,15,10,11);
  line(0x555158,1,[x+2,13,z],[x+16,14,z]);
  cut(0x1f2936,[[14,13,10,x,z],[18,15,12,x-2,z],[24,13,12,x+1,z],
   [51,14,12,x-2,z],[92,15,14,x+3,z*.82],[98,15,14,x+6,z*.82],[104,16,14,x+3,z*.82],
   [119,16,14,x+4,z*.82],[151,21,18,x*.26,z*.77],[169,24,20,-1,z*.76],[198,25,20,0,z*.65]],16,
   ([,y],t)=>1+.135*Math.cos(4*t)*(1-.84*bell((y-99)/8))-.34*bell((y-97)/3)-.31*smooth(y,157,188));
 }
 cut(0x17212b,[[164,14,13],[181,25,37,-2],[201,24,35,-2],[218,21,31]]);
 cut(ink,[[198,27,37.6,-1],[210,26,36,-1]]);
 panel(0xa88054,27.21,201.84,0,3,6.72,13.76);
 panel(ink,29,201.84,0,1,4.87,11);
 panel(trim,29.67,201.84,4,1,1.17,6);

 // A fitted bottle-green waistcoat. Let the sides crease below
 // the ribs and spread over the belt either side of the fastening.
 const front=([x,y,z],t)=>{
  const seam=bell((Math.abs(t-pi)-2.4)/.096);
  const edge=Math.abs(Math.sin(t)),f=smooth(x,4,22);
  const press=y+.29*z-2.1*Math.sin(3*t);
  const wrinkle=bell((press-223)/3)-.7*bell((press-229)/4)+.42*bell((press-238)/6);
  return {wrinkle,seam,edge,f};
 };
 const trunk=[[204,28,39],[206,29,39],[208,29,38],[213,28,37],[218,27,36],[222,27,36],
  [226,26.6,36],[231,26.4,35],[236,27,35],[242,27,36],[250,28,37],[262,30,39,1],
  [274,31,42,1],[286,32,44,1],[292,32,46,1],[299,30,47,1],[305,27,45,1],
  [310,23,39,1],[314,19,31,1],[317,17,21,1],[319,12,13,1]];
 cut(cloth,trunk,40,(v,t)=>{
  const [x,y,z]=v,{wrinkle,seam,edge,f}=front(v,t);
  const side=edge**2;
  const arm=smooth(Math.abs(z),24,41)*bell((y-275)/24);
  const fold=side*(.96*wrinkle-1.17*arm*Math.sin(.31*y-.26*x))-.52*seam;
  v[0]+=fold*Math.cos(t);v[2]+=fold*Math.sin(t);
  v[1]+=f*(1-smooth(y,201,223))*(5*bell(z/6)-2*bell((Math.abs(z)-9)/6));
  return .98+side*.4*wrinkle-.26*seam-.54*arm-.31*bell((y-309)/8)+.14*f*bell((y-288)/17);
 });
 cut(skin,[[308,21,20,1],[317,17,16,1],[327,16,15,3],[335,15.3,14.8,4],
  [342,14.5,14.2,5],[350,10,9,5],[352,1,1,5]],24,([x,y,z])=>{
  const neck=.83-.42*bell((y-339+.14*z)/8)-.14*bell((y-321)/6)+.12*bell((z-4)/6);
  return [neck,.94*neck,.9*neck];
 });
 cut(0xb3a38e,[[306,25,24],[312,24.5,23,1],[318,22,19,2],[323,19.2,17,2.5],
  [325,18.5,16.7,2.8],[325.4,16.7,15,2.8],[321,16,14.4,3]],28,([x,y])=>.74+.31*bell((y-323.5)/2)-.18*smooth(x,9,21));
 // Fit all three layers on the same chest surface. The raised
 // points of the collar and both lapels stand proud of the bib.
 function chest(y,z){
  const j=trunk.findIndex(row=>row[0]>=y);
  const [v,a,b,x]=trunk[j<0?trunk.length-1:j];
  const [u,c,d,w]=trunk[j<0?trunk.length-2:j-1];
  const t=Math.max(0,(v-y)/(v-u)),r=a+(c-a)*t,h=b+(d-b)*t;
  const px=(x||0)+((w||0)-(x||0))*t+r*Math.sqrt(Math.max(0,1-(z/h)**2));
  return y<309?px:Math.max(px,2+Math.sqrt(Math.max(0,(22.7-.29*(y-310))**2-z*z)));
 }
 function leaf(c,rows,s,turned=false){
  const verts=[],index=[],dye=[],rim=[];
  for(const [j,[y,w,z,a,b,v=1]] of rows.entries()){
   for(let i=0;i<=5;i++){
    const t=i/5,d=w+(z-w)*t,shade=v*(.81+.29*Math.sin(t*pi));
    const x=chest(y,d)+a+(b-a)*t+.46*Math.sin(t*pi);
    verts.push(x,y,s*d);
    if(i===0)rim.push([x,y,s*d]);
    dye.push(shade,shade,shade);
    const k=6*j+i;
    if(i&&j){
     if(s>0)index.push(k-7,k-6,k,k-7,k,k-1);
     else index.push(k,k-6,k-7,k-1,k,k-7);
    }
   }
  }
  if(turned){
   // The underside returns into the stand so the turned edge reads
   // even with the camera looking back over the shoulder.
   const count=verts.length/3,faces=index.length;
   for(let i=0;i<count;i++){
    const [x,y,z]=verts.slice(i*3,i*3+3);
    verts.push(x-1.34,y-.46,z*.97);dye.push(.47,.45,.42);
   }
   for(let i=0;i<faces;i+=3)index.push(count+index[i],count+index[i+2],count+index[i+1]);
   const join=(a,b)=>index.push(a,b,a+count,a+count,b,b+count);
   const edge=(a,b)=>s>0?join(a,b):join(b,a);
   for(let i=6;i<count;i+=6){edge(i-6,i);edge(i+5,i-1);}
   for(let i=0;i<5;i++){edge(i+1,i);edge(count-6+i,count-5+i);}
  }
  mesh(c,verts,index,dye);
  return rim;
 }
 for(const s of [-1,1]){
  const lapel=[[311,17,30,2,.16,.77],[306,16.5,28,1.8,.51],[299,15,26,1.8,.83],
   [293,14,25,2.16,.72],[284,10,18,2.18,.65],[273,5.7,13,1.87,.77],[264,0,8,1.75,.54],
   [258,.25,3,1.44,.3,.61]];
  leaf(0x7d8782,[[319,0,19,.45,.42,.4],...lapel.slice(0,-1).map(([y,w])=>[y,0,w+1,.46,.58])],s);
  const edge=leaf(0x1c5a61,lapel,s);
  for(let i=1;i<edge.length-1;i++)line(0x62927a,.48,edge[i],edge[i+1]);
  const rim=leaf(0xc4b69b,[[324,3,15,.48,-.31,.67],[320,4,20,1.2,.23,.97],
   [315,5,23,2.4,2.06],[310,7,23,3.6,2.3],[307,9,22,3.91,2.66],
   [300,14.5,20.3,4.1,2.97],[297,17.81,18.52,3.71,3.29,.82]],s,true);
  for(let i=1;i<rim.length-1;i++)line(0xb9ae94,.44,rim[i],rim[i+1]);
  // Back panel, adjustment tab and inset brass slide.
  line(0x155057,1.1,[-26.7,230,s*7],[-23.1,230,s*18]);
 }
 panel(0xb68c56,-27.1,230,0,2.8,3,14);
 panel(ink,-28.1,230,0,1,1.6,9);
 // A narrow oxblood tie, a pin and the brass waistcoat buttons.
 cut(0x781f32,[[265,1,.52,32],[277,1.48,5.9,33],[291,1.84,4.45,34],
  [300,2.08,3.6,32],[307,2.04,3.4,30],[311,1,3.9,27]],12);
 cut(0x8d2936,[[306,1.21,3.8,30],[309,3.18,5.3,30],[314,4.8,6.7,27],
  [318,3.8,6.6,25],[321,2.57,3.1,23]],14);
 line(trim,.94,[35.35,285,-6.16],[35.35,285,6.16]);
 for(const [x,y] of [[31,260],[28.75,244],[28,228],[29.9,212]]){
  oval(0x0b222b,x-.35,y,0,1.2,2.52,2.35);
  oval(trim,x+.63,y,0,.8,1.48,1.57);
 }
 // Embroidered pocket welt and a small brass club roundel.
 for(const s of [-1,1]){
  line(0x062431,1.06,[29.41,277,17*s],[23.18,279,31*s]);
  line(0x38736a,1.02,[29.45,278,17*s],[23.14,280,31*s]);
 }
 const badgeNormal=new T.Vector3(.856,.03,-.517).normalize();
 function badge(c,r,d,t){
  const p=new T.Vector3(26.32,288,-26.21).addScaledVector(badgeNormal,t);
  const pin=tools.drum(tools.dull,c,...p.toArray(),r,d,r,0,18);
  pin.matrix.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(vertical,badgeNormal)).setPosition(p);
 }
 badge(0x0c2429,5.71,1.48,0);
 badge(trim,5.37,.76,.92);
 badge(0x161d2c,4.15,.42,1.43);
 badge(0x987032,2.68,.37,1.7);
 badge(0x236865,1.81,.3,1.96);
 badge(0xf7d689,.81,.3,2.17);

 // The screen is the common reference for the wrists, fingertips and pen.
 const co=Math.cos(.65),si=Math.sin(.65);
 const point=(u,h,d,...radii)=>[70+si*h+co*d,259+co*h-si*d,u,...radii];
 const dark=0xa65134,light=0xca7251;
 const arm=([x,y,z],t,j)=>{
  const lit=Math.cos(t),w=Math.abs(z),elbow=bell((x-14)/9,(y-239)/10);
  const turn=.93+.15*lit+.085*Math.cos(t*3+.34*j)-.46*bell((y-251)/5,(w-54)/6);
  return [turn*(1+.05*elbow),turn*(1-.25*elbow),turn*(1-.16*elbow)];
 };
 const digit=(v,t,j)=>{
  const sides=Math.cos(t)**2;
  const shade=1.1-.31*sides-.16*bell((j-2)/.51)-.071*Math.cos(t*3+j*1.46);
  return [shade,shade*(.92-.14*sides),shade*(.96-.12*sides)];
 };
 // Continue the heel of the hand into all four finger webs. Upper and
 // lower rolls share a seam, with the pads flattened on the backplate.
 function support(verts,index,dye,n){
  const wrist=verts.length/3-n;
  const add=(side,count,row,prior)=>{
   const ids=[];
   for(let i=0;i<=count;i++){
    const [u,h,d,v,nail=0]=row(i);
    const a=verts.length/3;
    ids.push(a);
    verts.push(...point(u,h,d));
    dye.push(v*(1+.28*nail),v*(.91+.44*nail),v*(.95+.63*nail));
    if(!i||!prior)continue;
    const b=prior[i-1],c=prior[i];
    if(side>0){if(b!==c)index.push(b,c,a);index.push(a,a-1,b);}
    else{if(b!==c)index.push(a,c,b);index.push(b,a-1,a);}
   }
   return ids;
  };
  for(const side of [-1,1]){
   let span=Array.from({length:25},(_,i)=>wrist+(n*1.5+side*Math.round(n*i/48))%n);
   for(const [u,y,z,w,r,web] of [[-31.76,-14.66,2,7.79,5.68,0],
    [-29.4,-11.8,4.6,9.24,5.36,0],[-26.8,-10.88,6.13,9.48,4.16,.05],
    [-24.5,-10.81,6.12,9.28,3.91,.24],[-22.3,-10.7,6.19,9,3.63,.67],
    [-20.9,-10.7,6.25,8.92,2.39,1]]){
    span=add(side,24,i=>{
     const flat=i/24,round=(1-Math.cos(flat*pi))/2;
     const t=round+(flat-round)*smooth(u,-33,-26),arc=(i%6)*pi/6;
     const top=Math.sqrt(Math.max(0,1-(2*t-1)**2));
     const knuckle=Math.sin(arc);
     const h=y+(2*t-1)*w+web*2.23*(1-Math.cos(arc)-2*(i%6)/6);
     const d=z+side*r*((1-web)*top+web*knuckle);
     return [u,h,d,.96+.116*top+web*.25*(knuckle-.87)];
    },span);
   }
   for(let i=0;i<4;i++){
    let prior=span.slice(6*i,6*i+7);
    const y=-17.39+4.46*i,r=i?2.22:1.95,u=[-11.3,-7.1,-5.4,-7.9][i],a=(i-1.5)*.32;
    for(const [x,z,b,l,nail] of [[-19.1,6.49,1,.94,0],[-17.46,6.26,.96,.86,0],
     [u-5.36,5.41,.97,1.04,0],[u-4.14,4.98,.91,.83,0],[u-3.46,4.79,.91,.96,.45],
     [u-2.41,4.38,.85,1.13,1],[u-1.32,4.15,.76,1.12,.84],[u-.57,4.18,.53,.98,.14]]){
     prior=add(side,6,j=>{
      const t=pi*j/6,q=Math.sin(t),n=side>0?nail*smooth(q,.51,.89):0;
      const v=l*(.77+.25*q);
      return [x,y+a*smooth(x,-20,u-2)-b*r*Math.cos(t),z+side*b*r*q+.094*n,v,n];
     },prior);
    }
    const tip=verts.length/3;
    verts.push(...point(u,y+a,4.17));dye.push(.91,.81,.85);
    for(let j=0;j<6;j++){
     if(side>0)index.push(prior[j],prior[j+1],tip);
     else index.push(prior[j+1],prior[j],tip);
    }
   }
  }
 }
 let handStart,wrist,penEnd;
 for(const s of [-1,1]){
  const z=s*54;
  // The sleeve breaks over the deltoid and gathers above its turnback.
  const shirt=([x,y,z],t)=>{
   const side=Math.abs(z),press=y+2.1*Math.sin(t)+.24*x;
   const crease=.19*bell((press-267)/2.9)-.18*bell((press-271)/3.18);
   return .88+crease-.37*bell((y-257)/4)-.51*smooth(46-side,0,8)
    +.117*Math.cos(4*t+.06*y)-.18*bell((side-45)/2,(y-298)/14);
  };
  cut(linen,[[252,15.1,14.9,11,z],[257,16.9,15.5,10,z],[260,15.5,15.4,10,z],
   [262,16.4,15.7,10,z],[266,17.26,16.41,8,z],[269,16.6,16.4,7,z-.7*s],
   [274,17.3,16.5,6,z-2*s],[281,18.7,18,5,z-4.6*s],[288,18.9,18,4,z-7*s],
   [293,18.9,17.7,3,z-8*s],[300,17.4,16.3,2,z-10*s],[305,14.3,14,1,z-13*s],
   [309,11,11.9,1,z-16*s],[312,7,8,1,z-21*s],[313,1,1,0,z-24*s]],24,(v,t)=>{
   const fold=bell((v[1]-266)/9);
   v[1]+=fold*(1.58*Math.sin(t+.21*v[1])+.77*Math.sin(3*t));
   v[0]+=Math.cos(t)*fold*.78*Math.cos(.51*v[1]+t);
   return shirt(v,t);
  });
  cut(0x98a49a,[[250,11,10,11,z],[249.7,15,14.8,11,z],[250.5,16.1,15.8,11,z],
   [252,16.4,16,10.9,z],[258.4,17.2,16.6,10,z],[259.4,17,16.3,10,z],[259.5,15,15,10,z]],24,
   ([x,y],t)=>.9+.13*Math.sin(t*4)+.24*bell((y-251)/1.88)-.37*bell((y-259)/1.24));
  cut(cloth,[[251.6,16.51,16.17,11,z],[254.1,16.9,16.48,10.7,z]],24);
  cut(trim,[[254.17,16.91,16.51,10.7,z],[255.24,17,16.56,10.5,z]],24);
  oval(0xb6b0a2,14.2,256,z+s*15.61,1.55,1.6,.76);
  const elbow=[[10,267,z,11.7,11.4],[11,258,z,12.4,12],[11.6,251,z,12.8,12.3],
   [12.9,245.5,z-.45*s,12.54,12.1],[15.9,240.6,z-1.4*s,12.21,11.8],[19.6,237.2,z-2.8*s,11.4,11.63],
   [24.4,235.45,z-4.6*s,11.3,11.6]];
  if(s<0){
   sweep(skin,[...elbow,[29.4,235.1,-47,11.3,11.6],[37,237,-43.6,10.7,10.2],[46,240,-40,9.3,8.4],
    [51,242,-38.2,8.5,7.7],[55,243.7,-36,7.9,6.9],[58.8,245.3,-33.9,7.3,6.2]],48,up,arm,support);
   // A dark leather strap and a fine, brass-cased watch.
   sweep(0x40261e,[[48,240.8,-39.2,9.32,8.6],[49,241.2,-38.9,9.5,8.7],
    [53.5,243,-36.9,8.8,7.9],[54,243.25,-36.65,8.62,7.86]],18);
   const dial=(c,r,x,y,z,d)=>{
    const ring=tools.drum(tools.dull,c,x,y,z,r,d,r,pi/2,20);
    ring.matrix.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(vertical,
     new T.Vector3(.24,.46,-.86).normalize())).setPosition(x,y,z);
   };
   dial(trim,5.4,53,245.9,-45.4,2.5);
   dial(ink,4.34,53.4,246.6,-46.7,.46);
   line(0xf1d693,.39,[51.4,247.9,-47],[53.6,246.7,-47]);
   line(0xf1d693,.31,[53.6,246.7,-47],[55.6,247.9,-45.8]);
   // Thumb on the display. Let each finger bend around the bezel,
   // leaving a little daylight beside the shorter fifth finger.
   sweep(light,[point(-34,-15,0,2.76),point(-31,-11,-2.6,3.88),point(-28,-8,-5.7,3.5),
    point(-24,-5.2,-5.9,3),point(-20.4,-3.4,-5.8,2.7),point(-19,-3,-5.7,2.1),point(-18,-3,-5.6,.19)],11,up,digit);
  }else{
   handStart=offset(kit.dull);
   wrist=sweep(skin,[...elbow,[28.6,235.6,47.1,11.5,11.8],[32.6,237.25,44.3,11.8],[36.8,241.6,41.3,11.8,10.6],
    [41.4,249.1,37.3,10.3,9.4],[46,257,33,8.4,7.4],point(29,-7,-20,7,6.3),
    point(23,-4,-20,8.5,5.7),point(18,0,-19,9.3,5.7),point(14,2.7,-17,7.7,4.4),point(11,3.7,-16,4.3,2)],18,up,arm);
   sweep(light,[point(21,-5,-19,3.4),point(17,-3,-17,3.7),point(13,1,-14,3.3),
    point(10,2.94,-11.9,2.76),point(8,3.04,-10.8,2.4),point(6.3,3.52,-10.5,1.69),point(5.6,3.73,-10.5,.31)],11,up,digit);
   sweep(skin,[point(23,1,-20,3.2),point(18,6.2,-20.8,3.1),point(13,9.6,-18.2,2.71),
    point(10.6,10.5,-14.6,2.27),point(8.1,9.28,-11.5,2.37),point(6.7,8.32,-9.2,1.98),point(5.9,7.47,-8,.21)],11,up,digit);
   for(let i=0;i<3;i++){
    const u=i*3.6,h=i*2.15,d=i*.64;
    sweep(i===2?dark:skin,[point(18+u,-2-h,-18,2.6),point(14+u,1-h,-15,2.41),
     point(12+u,3-h,-11-d,2.19),point(13+u,2-h,-8-d,2.06),
     point(15+u,-h,-7.1-d,1.82),point(16+u,-1.5-h,-7.4-d,.19)],9,up,digit);
   }
   const tip=point(3,5,-5.2),tail=point(20,9,-30);
   line(trim,.2,tip,point(4.6,5.38,-7.54),1.09);
   line(ink,1.08,point(4.6,5.38,-7.54),tail,1.22);
   line(trim,1.24,point(18.6,8.67,-27.96),point(19.52,8.887,-29.3));
   penEnd=offset(kit.dull);
  }
 }

 // Soft rubber corners, chamfered frame and a recessed scoring face.
 function slate(c,w,h,r,d,b){
  const verts=[],index=[],dye=[],n=24;
  for(const [j,[depth,round,v]] of [[d,.69*r,.81],[d+.46,r,1.23],[b-.49,r,1.08],[b,.69*r,.86]].entries()){
   for(let i=0;i<n;i++){
    const q=Math.floor(i/6),angle=(q+(i%6)/5)*pi/2;
    const u=(q===0||q===3?1:-1)*(w-r)+Math.cos(angle)*round;
    const y=(q<2?1:-1)*(h-r)+Math.sin(angle)*round;
    verts.push(...point(u,y,depth));
    dye.push(v,v,v);
    const k=j*n+i,l=j*n+(i+1)%n;
    if(j)index.push(k-n,k,l,l,l-n,k-n);
   }
  }
  for(let i=1;i<n-1;i++)index.push(0,i,i+1,n*3,n*3+i+1,n*3+i);
  mesh(c,verts,index,dye);
 }
 slate(0x1f2938,26.5,22,4.6,-2,2);
 slate(0x3b535e,24.4,19.8,3.1,-2.56,-1.2);
 for(let i=-2;i<=2;i++){
  const [x,y]=point(0,i*6,-2.55);
  panel(i===1?0x91cbc4:0x648685,x,y,0,.41,2.6,35,-.65);
 }
 const axis=new T.Vector3(co,-si,0);
 const wreath=(r,b,c)=>{
  const ring=new T.TorusGeometry(r,b,6,28);
  ring.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis));
  tools.item(ring,c,tools.dull,...point(0,1,2.14));
 };
 wreath(6.3,.52,0x90714a);wreath(3.7,.47,0x647c80);
 oval(0xd7aa54,...point(0,1,2.25),.46,1.42,1.43,-.65);
 const tint=fit(kit.dull.slice(start),begin);
 const weights=new Float32Array(penEnd-handStart).fill(1);
 const order=wrist.geometry.index.array;
 for(let i=0;i<order.length;i++)weights[i]=smooth(Math.floor(order[i]/18),8,14);
 const mount=new T.Matrix4().makeRotationY(pi+.07).setPosition(markerOffset,-bullHeight,markerDepth);
 for(const piece of kit.dull.slice(start))piece.matrix.premultiply(mount);
 tools=headKit;

 // A broad brow, a pointed bridge and fuller jaws than the base cage.
 // Warm the projecting cheek and turn the socket cool under the brow.
 const {a,quads,touch,edges}=unpack(skull);
 const pts=[],index=[],colour=[],rim=[];
 const lid=new Float32Array(a.length/3);
 for(const side of skull.edge)for(const i of side)lid[i]=.67;
 for(const side of skull.lid)for(const i of side)lid[i]=1;
 for(let i=0;i<a.length;i+=3){
  const x=a[i]/64,y=a[i+1]/64,z=a[i+2]/64;
  const chin=smooth(-y,68,123);
  const nape=smooth(-y,62,122)*smooth(-z,15,51);
  const w=Math.abs(x),front=smooth(z,-36,2);
  const cheek=front*bell((w-42)/16,(y+24)/14);
  const jaw=front*bell(w/24,(y+89)/14);
  const hollow=front*bell((w-49)/13,(y+49)/19);
  const nose=bell(x/12,(y+35)/14);
  const brow=front*bell((w-31)/21,(y-14)/10);
  const eye=front*bell((w-31)/16,y/12);
  const lip=front*bell(x/21,(y+72)/5.7);
  const px=(15+.248*z)*(1-.74*nape)+1.39*cheek+2.28*nose+1.6*jaw+.38*brow-.61*hollow;
  const py=(29+.267*y)*(1-.85*nape)+nape*8-.84*jaw+lid[i/3]*.39*(.42+.267*y);
  const pz=-x*.29*(1-.039*chin+.051*cheek)*(1-.84*nape);
  pts.push(px,py,pz);
  const temple=smooth(w,51,75);
  const socket=front*bell((w-32)/21,(y-4)/11);
  const crease=front*bell((w-34)/14,(y+12)/4);
  const stubble=(1-smooth(py,8,18))*(1-.81*lip);
  const shade=(1-.21*stubble-.28*temple-.28*socket-.14*hollow-.24*crease)
   *(1-.53*smooth(y,25,56))*(1-.26*bell(x/24,(y+59)/13));
  const warm=cheek+.84*nose+.51*temple;
  colour.push(shade*(1.07+.122*warm+.12*brow-.19*lip),
   shade*(.96-.147*warm-.39*lip-.18*eye+.17*brow),shade*(.93-.122*warm+.29*stubble-.16*lip));
 }
 // Relax angular planes at the chin and close-cropped nape.
 for(let pass=0;pass<2;pass++){
  const rest=pts.slice();
  for(let i=0;i<touch.length;i++){
   const p=3*i,x=rest[p],y=rest[p+1];
   const w=.47*Math.max(1-smooth(y,3,9),1-smooth(x,2,12));
   if(!w||!touch[i].length)continue;
   for(const e of touch[i]){
    const [a,b]=edges[e],k=3*(a===i?b:a);
    for(let j=0;j<3;j++)pts[p+j]+=(rest[k+j]-rest[p+j])*w/touch[i].length;
   }
  }
 }
 for(const [a,b,c,d] of quads){
  const target=lid[a]||lid[b]||lid[c]||lid[d]?rim:index;
  target.push(a,b,c,a,c,d);
 }
 const eyeStart=index.length;
 index.push(...rim);
 mesh(0xcf7955,pts,index,colour);
 const lock=(c,rows,n=11,gloss=.28)=>{
  // Shade along a whole lock. The lifted side keeps a narrow light
  // ribbon, while the valleys and the roots remain darker.
  const sample=(i,k)=>rows[i][k]??rows[i][3];
  const smooth=rows.map((row,i)=>!i||i===rows.length-1?row:
   row.map((v,k)=>.73*v+.135*(sample(i-1,k)+sample(i+1,k))));
  const long=n>11;
  if(long)n+=3;
  return sweep(c,smooth,n,vertical,([x,y,z],t,j)=>{
   const root=Math.sin(pi*j/(rows.length-1));
   const side=.44+.56*Math.max(0,Math.cos(t));
   const channel=long?.26*Math.cos(7*t+.12*j)+.17*Math.cos(5*t-.14*j):0;
   const wave=1+.14*Math.cos(3*t-.21*j)+.13*Math.sin(5*t+.08*j)+channel;
   const value=(.73+.36*root)*(.67+.46*side)*wave;
   const high=gloss*root*bell((Math.cos(t)-.46)/.149);
   return [value+high,value+1.28*high,value+1.77*high];
  });
 };
 const brows=0x3a2119;
 const eyes=[];
 for(const s of [-1,1]){
  const first=offset(tools.dull);
  oval(0xfbe0bf,13.72,28.57,9*s,4.59,3.68,4.58);
  const pupil=offset(tools.dull);
  oval(0x633c21,17.99,28.63,9*s+.42,.41,1.99,1.86);
  oval(0x18101a,18.29,28.63,9*s+.42,.32,1.39,1.29);
  oval(0xffeecd,18.58,29.32,9*s+.04,.22,.36,.39);
  const lash=offset(tools.dull);
  lock(0x562e27,[[17.7,28.61,s*5.43,.09],[18.22,29.74,s*6.84,.28],
   [18.59,30.37,s*8.93,.37],[17.96,30.33,s*11.47,.41],[16.94,29.69,s*12.92,.27],
   [16.42,29.11,s*13.62,.06]],7,.03);
  const brow=offset(tools.dull);
  lock(brows,[[18.94,32.32,3.91*s,.19],[20.05,33.73+.38*s,5.92*s,1.42,.98],
   [20.21,34.53+.34*s,8.22*s,1.51,1],[19.56,35.24+.24*s,11.27*s,1.28,.91],
   [18,35.3,13.18*s,1.04,.82],[16.89,34.6,15.42*s,.78,.59],[15.5,33.14,17.49*s,.091,.12]],10,.09);
  eyes.push({first,pupil,lash,brow,end:offset(tools.dull),s});
 }
 // Hair sweeps from a high part over the temple, with silver at the
 // ear. The front locks stand clear of the low, close-cut nape.
 cut(0x372323,[[7,12,11,-12],[10,14,14,-13],[17,17.81,17,-11],
  [24,21,20,-10],[30,24,22.73,-6.68],[35,24.81,23.52,-5.4],[41,24.68,23.24,-5.8],
  [47,23.39,20.84,-5.6],[52,21.1,19.12,-5.8],[56,17.7,15.65,-6],[60,11,9,-6],[61,.3,.4,-6]],28,
  ([x,y,z],t)=>.82+.21*Math.cos(8*t+.09*y)+.13*Math.sin(4*t-.22*y));
 // A continuous swept crown. The leading wave travels up over
 // the temple, then winds into a narrower, close-cut back.
 const arc=[[14,36],[20.4,38.7],[23,41],[24,45],[23.3,50.1],[20.2,54.6],
  [15,58],[9,61.6],[2,64.3],[-6,65],[-13,63.91],[-20,60.57],[-25.94,53],
  [-29.31,46],[-31.34,37],[-31.86,30],[-30.7,22],[-28.4,15],[-25.1,10],[-22,8]];
 const curve=new T.CatmullRomCurve3(arc.map(([x,y])=>new T.Vector3(x,y,0)));
 const crown=[],tones=[],waves=[],n=24,m=48;
 for(let j=0;j<=m;j++){
  const t=j/m,row=curve.getPoint(t),slope=curve.getTangent(t);
  for(let i=0;i<=n;i++){
   const u=(i/n-.5)*pi,round=Math.cos(u),side=Math.sin(u);
   const sweep=side*2.6+.74*Math.sin(4*u+.6)+t*3.63;
   const angle=TAU*(t*6.5+.84*t*t)+sweep;
   const sweep1=Math.cos(angle),sweep2=Math.cos(angle*2+.72);
   const twist=.81*sweep1-.28*sweep2;
   const lift=round*((.67+.81*bell((t-.23)/.21))*twist-1.1*side);
   const x=-4.3+(row.x+4.3)*round+lift*slope.y+1.16*side;
   const y=34.4+(row.y-34.4)*round-lift*slope.x+1.4*Math.sin(2*u+.8)*bell(t/.35);
   const z=(25.53-3.51*smooth(t,.71,1))*side-1.64*round*bell((t-.26)/.27);
   crown.push(x,y,z);
   const value=(1+.34*sweep1-.21*sweep2+.13*Math.sin(3*angle))*(.89+.31*round-.37*smooth(t,.55,.99));
   const warm=.11*bell((t-.24)/.26),grey=.61*Math.abs(side)**4;
   tones.push(value*(1+warm),value*(1+grey),value*(1+grey*2));
   const k=j*(n+1)+i;
   if(i&&j)waves.push(k-n-2,k-1,k,k,k-n-1,k-n-2);
  }
 }
 mesh(0x543227,crown,waves,tones);
 for(const s of [-1,1]){
  oval(0xa34b37,-6.5,25.18,19.52*s,4.4,5.49,2.23);
  lock(0x6c4b3e,[[8,28.8,s*17.8,.32],[6.13,30.9,s*20.48,2.29,2.56],[3.1,33.74,s*22.75,2.87,2.8],
   [-1.1,36.14,s*23.5,3.5,3.07],[-6.8,37.17,s*23.77,3.47,2.86],
   [-13.6,36.2,s*21.88,3.06,2.51],[-20,34.4,s*17.2,2.14,2.07],[-24,28,s*9.7,.33]],13,.52);
  lock(0xa88875,[[5.71,28.31,s*20.51,.13],[4.81,30.4,s*22.4,.86,.93],[1.42,32.86,s*23.89,1.12,1.33],
   [-3.25,34.11,s*24.8,1.36,1.48],[-8.12,34.63,s*24.42,1.33,1.52],[-15,33.61,s*22.06,.96],
   [-22,29.66,s*15.8,.23]],10,.51);
  lock(0x45322e,[[4.97,22.4,s*19.47,.17],[4.88,24.7,s*20.61,2.4,2.1],
   [4.4,28.2,s*21.74,3.12,2.64],[2,32.41,s*22.87,3.29,2.61],[-2,35.6,s*22.7,.37]],9);
  // A narrow break over the lip, lifting subtly at either end.
  lock(0x43251e,[[22.34,13.24,s*.1,.82,.77],[22.61,12.49,s*2.1,1.86,1.68],
   [22.53,12.07,s*4.46,2.05,1.93],[21.4,11.43,s*6.59,1.96,1.51],[20.76,11.29,s*8.22,1.61,1.59],
   [19.69,11.53,s*9.51,1.09,.76],[18.97,12.34,s*10.83,.33],[18.42,12.69,s*11.2,.08]],12,.29);
 }
 oval(0x4c2522,21.33,9.64,0,.83,.66,5.48);
 for(const part of tools.dull)part.matrix.elements[13]-=15;
 const tone=fit(tools.dull);
 const [face]=tools.bake();
 const head=tools.shell;
 tone(face.geometry);
 face.material.roughness=.645;
 head.scale.setScalar(1.045);
 head.position.set(8,347,0).applyMatrix4(mount);
 // Only the rim of each eye, pupil and eyebrow move within the head.
 // Keep them contiguous so a blink never uploads the rest of the face.
 const pos=face.geometry.attributes.position;
 const end=eyes[1].end;
 const base=pos.array.slice(eyeStart*3,end*3);
 const shut=(i,t)=>{
  const j=(i-eyeStart)*3,y=base[j+1],z=base[j+2];
  pos.setY(i,y+(13.12+.094*(Math.abs(z)-9)-y)*t);
 };
 let previous=false;
 function read(age,look){
  const active=age>=0&&age<1;
  if(!active&&!previous)return;
  previous=active;
  const gaze=smooth(age,.025,.16)*(1-smooth(age,.61,.82));
  const blink=active?bell((age-.154)/.064)+.31*bell((age-.762)/.081):0;
  for(let i=0;i<rim.length;i++){
   const weight=lid[rim[i]];
   if(weight)shut(i+eyeStart,weight*blink);
  }
  for(const eye of eyes){
   const {first,pupil,lash,brow,end,s}=eye;
   for(let i=first;i<brow;i++){
    const j=(i-eyeStart)*3;
    shut(i,blink);
    if(i>=pupil&&i<lash){
     pos.setX(i,base[j]-.94*blink-.162*gaze);
     pos.setY(i,pos.getY(i)-(.61*gaze-.24*look)*(1-blink));
     pos.setZ(i,base[j+2]-.28*gaze);
    }
   }
   for(let i=brow;i<end;i++){
    const j=(i-eyeStart)*3;
    pos.setY(i,base[j+1]+(.54*(gaze-look)+(.24*s+.29)*look-.37*blink));
   }
  }
  pos.clearUpdateRanges();
  pos.addUpdateRange(eyeStart*3,base.length);pos.needsUpdate=true;
 }

 // Only update the small contiguous range from wrist to pen. Rebuild
 // each pose from the neutral grip for seeks, pauses and reverse cuts.
 return body=>{
  tint(body);
  const pos=body.attributes.position,start=3*handStart,size=3*weights.length;
  const rest=pos.array.slice(start,start+size);
  const local=new T.Vector3(),rotation=new T.Matrix3().setFromMatrix4(mount);
  let last=0;
  return (plan,n)=>{
   const elapsed=n?plan.throws[n-1].t-plan.travel:-1;
   const age=elapsed*(n===2?1.073:n===3?.96:1);
   const gate=(a,b,c,d)=>smooth(age,a,b)*(1-smooth(age,c,d));
   const look=gate(.097,.315,.685,.95);
   read(age,look);
   head.rotation.set(0,pi-.038+.11*look,.039-.677*look,'YXZ');
   const take=gate(.17,.36,.59,.79);
   if(take===0&&last===0)return;
   last=take;
   const touch=gate(.29,.36,.585,.68);
   const u=take*(3.4*smooth(age,.365,.59)-1.4);
   const h=take*(.93-.91*smooth(age,.36,.435)+1.73*smooth(age,.435,.585));
   // The oblique tip has its own radius. Leave the lowest point
   // on the lit row instead of moving its centre through the glass.
   local.set(si*h+co*2.331*touch,co*h-si*2.331*touch,u).applyMatrix3(rotation);
   for(let i=0;i<weights.length;i++){
    const j=3*i,w=weights[i];
    pos.setXYZ(handStart+i,rest[j]+w*local.x,rest[j+1]+w*local.y,rest[j+2]+w*local.z);
   }
   pos.clearUpdateRanges();
   pos.addUpdateRange(start,size);pos.needsUpdate=true;
  };
 };
}
