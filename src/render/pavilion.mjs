import * as T from '../../vendor/three/three.module.min.mjs?v=183';
import {mergeStaticGeometries} from './geometry.mjs?v=183';
import {getSafe2DContext,registerProceduralTexture} from './textures.mjs?v=183';
import {marker} from './marker.mjs?v=183';

const pi=Math.PI,TAU=2*pi;
const vec=(...p)=>new T.Vector3(...p);
export function workshop(parent){
 const shell=new T.Group(),dull=[],metal=[],lamp=[];
 parent.add(shell);
 function item(g,tint,mode,x=0,y=0,z=0,rx=0,ry=0,rz=0){
   const o=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
   const e={geometry:g,matrix:o,color:tint};mode.push(e);return e;
 }
 const box=(mode,c,x,y,z,w,h,d,rx,ry,rz)=>item(new T.BoxGeometry(w,h,d),c,mode,x,y,z,rx,ry,rz);
 const drum=(mode,c,x,y,z,r,d,rad=r,rx=pi/2,n=72)=>item(new T.CylinderGeometry(rad,r,d,n),c,mode,x,y,z,rx);
 const ring=(mode,c,x,y,z,r,d,rx=0,ry=0,n=128)=>item(new T.TorusGeometry(r,d,8,n),c,mode,x,y,z,rx,ry);
 function bar(mode,c,x1,y1,z1,x2,y2,z2,r=1,n=8,end=r){
   const a=vec(x1,y1,z1),b=vec(x2,y2,z2),axis=b.clone().sub(a);
   const q=new T.Quaternion().setFromUnitVectors(vec(0,1,0),axis.clone().normalize());
   const e=item(new T.CylinderGeometry(end,r,axis.length(),n),c,mode);
   e.matrix.makeRotationFromQuaternion(q).setPosition(a.lerp(b,.5));return e;
 }
 function bake(){
  const parts=[];
  for(const group of [metal,dull,lamp]){
   if(!group.length)continue;
   const g=mergeStaticGeometries(group,{vertexColors:true});
   const m=group===lamp?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):
     new T.MeshStandardMaterial({vertexColors:true,roughness:group===metal?.304:.72,metalness:group===metal?.68:.03});
   const piece=new T.Mesh(g,m);
   shell.add(piece);parts.push(piece);
   for(const {geometry} of group)geometry.dispose();
   group.length=0;
  }
  return parts;
 }
 return {dull,metal,lamp,item,bar,drum,ring,box,shell,bake};
}
function panel(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const p=c.getContext('2d',{alpha:false});
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.anisotropy=8;
 function face(parent,x,y,z,width,height,angle=0){
   const geo=new T.PlaneGeometry(width,height);
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,toneMapped:false}));
   mesh.position.set(x,y,z);mesh.rotation.y=angle;parent.add(mesh);
   return mesh;
 }
 return {p,map,face};
}
function beam(p,x,y,r,tint,s=1,rad=0){
 p.save();p.translate(x,y);p.rotate(rad);p.scale(s,1);
 p.globalCompositeOperation='lighter';
 const g=p.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,tint);g.addColorStop(1,'#000000');
 p.fillStyle=g;p.fillRect(-r,-r,2*r,2*r);p.restore();
}
function weave(p,w,h,grain=5){
 const b=p.getImageData(0,0,w,h),a=b.data;
 let k=3261;
 for(let i=0;i<a.length;i+=4){
   k=(Math.imul(1664525,k)+1013904223)>>>0;
   const n=grain*(k*2.3283064e-10-.5);
   for(let j=0;j<3;j++)a[i+j]+=n;
 }
 p.putImageData(b,0,0);
}
function drawFlock(p,house){
 const live=tourColours[house];
 const [edge,pile,,foil]=live||[];
 p.fillStyle='#10202a';p.fillRect(0,0,1024,1024);
 p.save();
 p.translate(512,512);p.textAlign='center';p.textBaseline='middle';
 const stop=p.createRadialGradient(0,0,live?366:292,0,0,510);
 if(live){
   stop.addColorStop(0,'#200610');stop.addColorStop(.16,edge);stop.addColorStop(.52,pile);
   stop.addColorStop(.94,edge);stop.addColorStop(1,'#260b11');
 }else{
   stop.addColorStop(0,'#200610');stop.addColorStop(.15,'#70091d');stop.addColorStop(.63,'#ac1830');stop.addColorStop(.94,'#8d1927');stop.addColorStop(1,'#4c101c');
 }
 p.fillStyle=stop;p.fillRect(-512,-512,1024,1024);
 for(let j=0;j<144;j++){
   p.rotate(TAU/144);
   if(j%36>=8&&j%36<29){
    p.strokeStyle=live?foil+(j%4?'33':'9b'):j%4?'#d1494392':'#f29769cc';
    p.lineWidth=j%4?.94:3;
    p.beginPath();p.moveTo(0,-471);p.lineTo(0,j%4?-459:-447);p.stroke();
   }
 }
 const rules=live?[[487,2,foil+'c6'],[492,4,'#13081655'],[383,2.3,'#1209194f'],[391,1.5,foil+'80']]:
 [[487,2,'#dc8356'],[492,4,'#742024'],[341,3,'#681722'],[354,1.5,'#f5a26799']];
 for(const [r,w,t] of rules){
    p.strokeStyle=t;p.lineWidth=w;p.beginPath();p.arc(0,0,r,0,TAU);p.stroke();
 }
 if(live){
   // Flocked rubber curves away from the board. Catch overhead banks
   // on the raised roll, leaving the cutout tight around the steel.
   const edge=p.createRadialGradient(0,0,358,0,0,507);
   for(const [stop,ink] of [[0,'#070416e8'],[.114,'#120318ce'],[.125,'#230b1566'],
       [.148,'#f7d5bf49'],[.175,'#ffdcc119'],[.28,'#f9ac9900'],[.62,'#00000000'],
       [.755,'#1c051024'],[.82,'#ffdec523'],[.865,'#fff0d445'],[.896,'#18102839'],[.94,'#19091bb5'],[1,'#060611eb']])edge.addColorStop(stop,ink);
   p.fillStyle=edge;p.fillRect(-512,-512,1024,1024);
   p.save();
   const wash=p.createLinearGradient(0,-490,0,490);
   wash.addColorStop(0,'#ffd5b42d');wash.addColorStop(.52,'#00000000');wash.addColorStop(1,'#19051a8f');
   p.fillStyle=wash;p.fillRect(-512,-512,1024,1024);
   for(const sign of [-1,1]){
     p.save();p.scale(sign,1);p.translate(270,-319);p.rotate(.69);p.scale(1,.39);
     const shine=p.createRadialGradient(0,0,0,0,0,190);
     shine.addColorStop(0,sign<0?'#fff1c53c':'#cfe2ff44');shine.addColorStop(1,'#fff2dd00');
     p.fillStyle=shine;p.fillRect(-190,-190,380,380);p.restore();
   }
   p.restore();
   // A lower bank grazes the rounded shoulder of the matte foam.
   beam(p,-355,235,179,'#251114',1.2,.9);
   beam(p,368,232,227,'#11171c',1.14,-.97);
 }
 const crest=new Path2D(dies[house]||dies.palace);
 p.fillStyle=live?foil:'#f1c26f';
 for(let i=0;i<4;i++){
  if(live){
   const a=pi/4+i*pi/2;
   p.save();p.translate(423*Math.cos(a),423*Math.sin(a));
   // The die compresses the pile around the pressed foil.
   p.lineJoin='round';p.lineWidth=2.5;p.strokeStyle='#15051769';p.stroke(crest);
   p.translate(0,1.8);p.fillStyle='#fff4dd84';p.fill(crest,'evenodd');
   p.translate(0,-2.4);p.fillStyle=foil;p.fill(crest,'evenodd');p.restore();continue;
  }
  // Keep the film's larger surround clear of duplicate lettering when
  // the phone camera frames both the cloth and the printed board.
  const side=i%2;
  for(const j of side?[0]:[-1,0,1]){
   const scale=side?1.35:j?.75:1.08;
   p.save();p.rotate(i*pi/2+.145*j);p.translate(0,i===2?-446:-420);p.scale(scale,scale);
   p.fill(crest);p.restore();
  }
 }
 p.restore();beam(p,390,27,658,live?'#241208':'#380d01',1.4,.07);
 weave(p,1024,1024,live?15:22);
}
function surround(g){
 const c=panel(1024,1024);
 drawFlock(c.p);
 const mesh=new T.Mesh(new T.CircleGeometry(81.54,144),new T.MeshStandardMaterial({map:c.map,roughness:.86,metalness:0,emissive:0x5b1420,emissiveIntensity:.21}));
 mesh.position.z=-4.61;g.add(mesh);
 return c.map;
}
const filmBill=visit=>visit.eventName||(visit.opponent?'WORLD FINAL':'CHECKOUT');
function paintWall(p,name){
 p.fillStyle='#08131a';p.fillRect(0,0,1024,2048);
 for(const dir of [-1,1]){
   p.save();p.translate(512,836);p.scale(dir,1);
   const glow=p.createLinearGradient(0,0,512,0);
   glow.addColorStop(0,'#0e3333');glow.addColorStop(.65,'#074445');glow.addColorStop(.99,'#00161a');
   p.fillStyle=glow;p.fillRect(0,-836,512,2048);
   p.lineWidth=2;
   for(let i=0;i<23;i++){
     p.beginPath();p.moveTo(523+18*i,-1024);p.lineTo(78+18*i,0);p.lineTo(688+18*i,1350);
     p.strokeStyle=i%4?'#0e56567f':'#007972af';p.stroke();
   }
   p.fillStyle='#081817';p.fillRect(493,-892,38,2240);
   p.restore();
 }
 beam(p,534,558,676,'#19402e',.9,-.11);
 beam(p,90,260,804,'#055758',.26,.19);beam(p,902,222,795,'#075142',.31,-.2);
 beam(p,512,1586,610,'#022323',.73,0);
 const shade=p.createLinearGradient(0,860,0,2048);
 shade.addColorStop(0,'#00061200');shade.addColorStop(.22,'#000a12b7');shade.addColorStop(.83,'#00081176');shade.addColorStop(1,'#000000d1');
 p.fillStyle=shade;p.fillRect(0,860,1024,1188);
 for(const [x,y,r,a] of [[509,846,306,.91],[525,862,367,.52],[515,900,398,.21]]){
  const ao=p.createRadialGradient(x,y,235,x,y,r);
  ao.addColorStop(0,`rgba(0,0,0,${a})`);ao.addColorStop(1,'rgba(0,0,0,0)');
  p.fillStyle=ao;p.fillRect(0,275,1024,1315);
 }
 p.fillStyle='#d9bd7e';p.textAlign='center';p.letterSpacing='12px';p.font='800 28px Manrope';p.fillText('LONDON',512,314);
 p.font='400 91px Anton';p.letterSpacing='2px';p.fillStyle='#f5e7c6';p.fillText('CHALK & GLORY',512,436);
 p.fillStyle='#dfb573';p.letterSpacing='19px';p.font='700 33px "Barlow Condensed"';p.fillText('DARTS',512,495);
 p.letterSpacing='0px';
 for(const dir of [1,-1]){
  p.save();p.translate(512,1448);p.scale(dir,1);
  for(let i=0;i<5;i++){
   p.strokeStyle=i?'#167571':'#cc9656';p.lineWidth=i?2:5;
   p.beginPath();p.moveTo(429-i*17,-291+10*i);p.lineTo(429-i*17,-224+10*i);p.lineTo(132,38+10*i);p.stroke();
  }
  p.restore();
 }
 p.font='700 36px "Barlow Condensed"';p.letterSpacing='14px';p.fillStyle='#d6af72';p.fillText(name==='MATCH NIGHT'?'DECIDER':'THE',512,1217);
 p.font='400 87px Anton';p.letterSpacing='2px';p.fillStyle='#f3e4c4';p.fillText(name,512,1320,590);
 p.letterSpacing='0px';p.fillStyle='#eab260';p.font='400 103px Anton';p.fillText('C&G',512,1460);
 p.strokeStyle='#eab260';p.lineWidth=3;
 for(let i=-1;i<=1;i+=2){
  p.beginPath();p.moveTo(512+i*203,1389);p.lineTo(512+i*203,1450);p.lineTo(512,1610);p.stroke();
 }
 weave(p,1024,2048,12);
}
function scorer(g,x,onLeft=false){
 const {p,face,map}=panel(512,1024);
 face(g,x,-78,1.23,101,202);
 const paint=filmPanel(p,onLeft);
 return (visit,n)=>{if(paint(visit,n))map.needsUpdate=true;};
}

// The camera can hold the three darts while their owner walks back.
// Only read public impacts, including on a rewind or a call-along pause.
const rings={S:'SINGLE',D:'DOUBLE',T:'TREBLE','25':'OUTER'};
export function filmPanel(p,onLeft){
 let last;
 return function draw(visit,n){
  const hits=visit.darts.slice(0,n);
  const left=hits.at(-1)?.left??visit.from,won=left===0;
  const name=filmBill(visit);
  const h=visit.bot.short.toUpperCase();
  const line=won?visit.winningLine||'GAME SHOT':visit.setLine||'ONE VISIT';
  const key=[name,h,visit.from,visit.away,visit.opponent,visit.legs,visit.who,line,left,...hits.map(d=>d.bed.code)].join('/');
  if(last===key)return false;
  last=key;
  p.fillStyle='#081418';p.fillRect(0,0,512,1024);
  p.textAlign='center';p.textBaseline='middle';
  const txt=(s,f,y,c='#f1eee4',x=256,w=470)=>{p.font=f;p.fillStyle=c;p.fillText(s,x,y,w)};
  p.fillStyle='#edc477';p.fillRect(0,0,512,119);
  txt(onLeft?'THIS VISIT':name,'400 69px Anton',63,'#141417');
  if(onLeft){
    txt(won?visit.from+' OUT':n===3?(visit.from-left)+' SCORED':'FROM '+visit.from,'800 54px "Barlow Condensed"',180,'#fae2b2');
    txt(h,'750 86px "Barlow Condensed"',289,'#40dbcc');
    for(let k=0;k<3;k++){
      const y=426+169*k,bed=hits[k]?.bed;
      p.fillStyle=k<n?'#143135':'#101f24';p.fillRect(28,y-71,456,146);
      txt(String(k+1),'750 59px "Barlow Condensed"',y,'#82a6a5',68);
      // T20 in a narrow typeface reads as 120 from the collection shot.
      if(bed&&rings[bed.ring]){
        txt(rings[bed.ring],'800 74px "Barlow Condensed"',y,'#89e2d7',211,200);
        txt(bed.sector,'400 94px Anton',y+4,'#f5e9d3',397,132);
      }else txt(bed?.code||'–','400 94px Anton',y+4,bed?'#f5e9d3':'#80a7a7',284,320);
    }
    txt(won?'GAME SHOT':left+' LEFT','400 76px Anton',941,'#ffd389');
  }else{
   txt(line,'800 38px "Barlow Condensed"',180,'#fae2b2');
   for(let j=0;j<2;j++){
    const y=236+316*j;
    p.fillStyle=j?'#1a2930':'#0f4a47';p.fillRect(0,y,512,310);
    txt(j?(visit.opponent||'OPPONENT'):h,'700 69px "Barlow Condensed"',y+63,'#eff2ea',256,436);
    txt(j?visit.away:left,'400 176px Anton',y+204,j?'#c5c8c8':'#ffedbb');
   }
   const {legs,who}=visit;
   txt(legs?'LEGS   '+(legs[who]+Number(won))+' – '+legs[1-who]:'POINTS LEFT','400 69px Anton',941,'#ffd389');
  }
  p.fillStyle='#0920253d';
  for(let j=0;j<1024;j+=5)p.fillRect(0,j,512,1);
  return true;
 }
}

export function pavilion(g){
 const kit=workshop(g);
 const {box,dull,metal,lamp,bar,drum,ring,bake}=kit;
 const oak=0x48231b,coal=0x091015,ink=0x092323,gold=0xc79346,steel=0x5e605c;
 const cloth=panel(1024,2048);
 cloth.face(g,0,-60.8,-12.9,334,666);
 let event;
 box(dull,coal,0,-44,-44,655,707,41);
 box(dull,ink,0,-40,-19,337,693,11);
 const boards=[];
 for(const s of [-1,1]){
   // A recessed scorer on either flank, set back into the off-stage black.
   const x=247*s;
   box(dull,0x111b23,x,-45,-21,159,688,14);
   box(metal,steel,x,-78,-9,112,214,14);
   box(dull,0x0c1718,x,-78,-.7,108,208,3.5);
   boards.push(scorer(g,x,s<0));
   for(const i of [-1,1]){
     box(metal,steel,x+i*56,-77,-6,.9,204,5);
     for(let j=0;j<3;j++){
       const m=x+i*56.31;
       drum(metal,0xc89b65,m,-157+j*79,.47,.82,.7,.66,pi/2,10);
     }
   }
   for(let j=0;j<15;j++){
     const u=187+j*8.55;
     box(metal,j%2?0x10393a:0x0c282c,s*u,129,-10,5,253,8);
     box(metal,ink,s*u,-275,-10,4,172,8);
   }
   box(metal,0x0b171c,s*175,-45,-7,18,688,25);
   box(metal,gold,s*171,-45,7,6,687,8);
   box(lamp,0xffdfa0,s*173,-44,11.4,1.7,678,.91);
   box(lamp,0xbd8b47,s*170,-44,11.4,1.1,678,.91);
   box(metal,steel,s*323,-46,0,8,684,36);
   for(let i=0;i<2;i++){
     const col=i?0x338684:0x87ffee;
     box(lamp,col,s*(321+i*4),-44,18,1.9,650,1);
   }
   // Open aluminium ladder truss framing the edge of the stage.
   const u=381*s;
   for(const j of [-1,1]){
     for(const k of [-1,1])bar(metal,steel,u+j*22,-377,k*19-3,u+j*22,270,k*19-3,2.6);
     for(let i=0;i<13;i++){
       const y=-377+i*49,w=i%2?22:-22;
       bar(metal,steel,u+w,y,j*19-3,u-w,y+49,j*19-3,1.56);
       bar(metal,steel,u+j*22,y,w-3,u+j*22,y+49,-w-3,1.54);
     }
   }
   box(metal,0x232327,u,-365,-4,73,35,66);
   box(metal,0x3c4043,u,-346,-4,74,3,66);
   for(let i=0;i<11;i++){
    box(dull,i%2?0x090f14:0x101d24,s*(431+i*14),-44,-98,14,679,62);
    box(lamp,i%2?0x15595b:0x176666,s*(431+i*14),-53,-65,2.2,647,3);
   }
 }
 box(dull,oak,0,-367,-3,657,34,26);
 box(metal,gold,0,-352,8,657,6,13);box(lamp,0xfcc774,0,-349,15,634,2.1,1.1);
 box(metal,0x2f1b16,0,-378,11,652,8,22);
 // The bed is 451 mm across. Its rolled steel hoop projects beyond
 // the flocked surround which sits in a dark, wider gasket.
 drum(dull,coal,0,0,-11,90.5,4,88);
 drum(metal,0x65442d,0,0,-8.75,86.75,3.93,86.5);
 ring(metal,gold,0,0,-7.3,86.4,1.18);
 ring(lamp,0xf9c26a,0,0,-6.8,85.2,.43);
 drum(dull,0x4e0b19,0,0,-6.62,83.48,3.9,81.6);
 ring(dull,0x931426,0,0,-6.2,81.3,1.68);
 surround(g);
 drum(dull,0x120f15,0,0,-4.23,51.1,7.78,50.56);
 ring(metal,0xa49b83,0,0,-.9,50.21,.57);
 ring(metal,steel,0,0,-3.48,50.62,.46);
 for(let i=0;i<16;i++){
   const a=(i+.5)*pi/8;
   drum(metal,steel,84*Math.cos(a),84*Math.sin(a),-6.08,.76,.7,.62,pi/2,8);
 }
 const fitMarker=marker(kit,workshop(g));
 const [,wall]=bake();
 const updateMarker=fitMarker(wall.geometry);
 return (visit,n)=>{
  // One reusable cloth per viewing room, changed only at the next bill.
  const name=filmBill(visit);
  if(name!==event){
   event=name;
   paintWall(cloth.p,name);
   cloth.map.needsUpdate=true;
  }
  updateMarker(visit,n);
  for(const board of boards)board(visit,n);
 };
}

// Inner felt, lit pile, stage cloth, foil. Keep the board neutral.
export const tourColours={
  county:  ['#161f32','#294762','#202c46','#ffda94'],
  club:    ['#48111e','#195346','#8c2730','#cca15e'],
  palace:  ['#951629','#cf282f','#2e755b','#ffce80'],
  forum:   ['#173266','#2660b7','#155c6a','#ace7ef'],
  ballroom:['#153344','#255e73','#4b314c','#ffcb73'],
  pavilion:['#075135','#168555','#1b4a44','#ffe5a2'],
  tower:   ['#371d65','#813ca7','#19576b','#78eeff'],
  marquee: ['#7f2416','#de4f26','#5e3028','#ffd68b'],
  arena:   ['#242267','#4147b1','#623968','#ff9ddb'],
  show:    ['#66123e','#bf2265','#45226b','#ffce80']
};

// Small pressed emblems on the shoulders, clear of the scoring wires.
const dies={
  palace:'M0-20 5-6 21-6 8 3 13 18 0 9-13 18-8 3-21-6-5-6Z',
  forum:'M0-21 19 0 0 21-19 0Z M0-13 11 0 0 13-11 0Z M0-6 5 0 0 6-5 0Z',
  ballroom:'M0 16-7-13 0-21 7-13Z M-5 16-23-4-12-11Z M5 16 23-4 12-11Z',
  pavilion:'M0 17Q-16 0 0-20Q16 0 0 17 M-5 16Q-21 14-23-6Q-11-7-5 16 M5 16Q21 14 23-6Q11-7 5 16',
  tower:'M-15 5 3-21 13-21 3-5 16-5-6 21-2 5Z',
  marquee:'M-19-11-8-5 0-20 8-5 19-11 12 9-12 9Z M-13 13H13V17H-13Z',
  arena:'M-20 2 0-17 20 2 20 11 0-7-20 11Z M-10 13 0 3 10 13 0 20Z',
  show:'M-3-21Q0-3 15 0Q0 3-3 21Q-6 3-21 0Q-6-3-3-21 M13-21 16-14 23-11 16-8 13-1 10-8 3-11 10-14Z'
};

// The chalk maps use a 512 × 768 drawing space, irrespective of their GPU
// texture size. Keep one scale for both axes on all forward-facing slates.
const slateW=1.6,slateH=slateW*768/512,slateX=3.5+slateW/2;

function scenery(p,house){
 const [,felt,cloth,ink]=tourColours[house];
 p.save();p.translate(512,256);
 p.fillStyle='#040911';p.fillRect(-512,-256,1024,512);
 for(const dir of [-1,1]){
   p.save();p.scale(dir,1);
   const glow=p.createLinearGradient(132,0,512,0);
   glow.addColorStop(0,cloth);glow.addColorStop(.43,'#172433');glow.addColorStop(1,'#070b14');
   p.fillStyle=glow;p.fillRect(0,-256,512,512);
   for(let i=0;i<22;i++){
     const x=81+10*i;
     p.beginPath();p.moveTo(x+116,-256);p.lineTo(x,0);p.lineTo(x+116,256);
     p.strokeStyle=i%4?cloth+'68':'#72e4ea40';p.lineWidth=i%4?1:2;p.stroke();
   }
   for(let i=0;i<14;i++){
     const x=349+i*13;
     p.fillStyle=i%2?'#132735':'#101824';p.fillRect(x,-256,11,512);
     p.fillStyle=cloth;p.fillRect(x+1,-256,1.4,512);
   }
   beam(p,294,-188,274,cloth,.45,.16);
   beam(p,374,150,219,felt,.41,-.16);
   for(const x of [224,340]){
     p.fillStyle='#0b1720';p.fillRect(x,-256,6,512);
     p.fillStyle=ink;p.fillRect(x+2,-256,2.5,512);
     beam(p,x,-115,223,ink,.023,0);
     beam(p,x,133,276,ink,.045,0);
   }
   p.restore();
 }
 const shade=p.createLinearGradient(0,-256,0,256);
 shade.addColorStop(0,'#070b12');shade.addColorStop(.178,'#07101836');
 shade.addColorStop(.64,'#08111225');shade.addColorStop(1,'#070b12');
 p.fillStyle=shade;p.fillRect(-512,-256,1024,512);
 for(const side of [-1,1]){
   p.save();p.scale(side,1);p.translate(64*slateX+4,4);
   const tone=p.createLinearGradient(0,-106,0,106);
   tone.addColorStop(0,'#0b161f00');tone.addColorStop(.13,'#02040be6');
   tone.addColorStop(.9,'#02040bec');tone.addColorStop(1,'#0b161f00');
   p.fillStyle=tone;p.fillRect(-61,-106,122,212);
   p.restore();
 }
 const ao=p.createRadialGradient(0,6,182,0,6,240);
 ao.addColorStop(0,'#00020aff');ao.addColorStop(.54,'#00020ac7');ao.addColorStop(1,'#00020a00');
 p.fillStyle=ao;p.fillRect(-246,-238,492,492);
 p.restore();
 weave(p,1024,512,13);
}

// A county stage carries a fitted match cloth. The social club has a
// protective foam surround under a removable, inward-facing LED hoop.
function matchCloth(p,key){
 const county=key==='county';
 const [deep,pile,cloth,thread]=tourColours[key];
 p.save();p.translate(512,512);
 const wash=p.createLinearGradient(0,-512,0,512);
 wash.addColorStop(0,cloth);wash.addColorStop(.36,pile);wash.addColorStop(1,deep);
 p.fillStyle=wash;p.fillRect(-512,-512,1024,1024);
 for(const s of [-1,1]){
   if(county){
     beam(p,307*s,-278,355,'#252d2d',.88,.76*s);
   }
   p.save();p.scale(s,1);
   if(county){
     // A folded hem holds the braiding proud of the field. The nap
     // picks up the two lamps most where the cloth turns over the edge.
     const fold=p.createLinearGradient(397,0,512,0);
     for(const [at,ink] of [[0,'#12285200'],[.48,'#05132e64'],[.56,'#718a9e5a'],
       [.60,'#10101db8'],[.71,'#0e1e38'],[.86,'#263646'],[.96,'#08162c'],[1,'#01061a']])fold.addColorStop(at,ink);
     p.fillStyle=fold;p.fillRect(397,-512,115,1024);
     p.fillStyle=thread;p.fillRect(477,-512,5,1024);
     p.fillStyle='#bd4c41';p.fillRect(485,-512,11,1024);
     const tape=p.createLinearGradient(475,0,500,0);
     tape.addColorStop(0,'#170d275f');tape.addColorStop(.51,'#ffeac736');tape.addColorStop(1,'#0d071c8a');
     p.fillStyle=tape;p.fillRect(475,-512,25,1024);
     p.strokeStyle='#b1c3c987';p.lineWidth=1.8;p.setLineDash([7,5]);
     p.beginPath();p.moveTo(0,-465);p.lineTo(465,-465);p.lineTo(465,465);p.lineTo(0,465);p.stroke();
     // Diffuse pool on the cloth, with a dark seat for the bracket.
     p.translate(316,-306);p.rotate(-.775);
     const seat=p.createRadialGradient(0,0,16,0,0,77);
     seat.addColorStop(0,'#020715da');seat.addColorStop(1,'#070c1500');
     p.fillStyle=seat;p.scale(1.1,.94);p.fillRect(-88,-88,176,176);
   }
   p.restore();
 }
 const felt=p.createRadialGradient(0,0,361,0,0,509);
 for(const [at,tone] of county?
   [[0,'#020510'],[.14,'#080e20'],[.20,'#0d2139'],[.22,'#355977'],
     [.238,'#0a1832'],[.257,'#000318a7'],[.43,'#09192700']]:
   [[0,'#030805'],[.14,'#163229'],[.45,'#2d5042'],[.72,'#517964'],[.79,'#5f836e'],[.88,'#223531'],[.98,'#0a1010']])felt.addColorStop(at,tone);
 p.fillStyle=felt;p.beginPath();p.arc(0,0,511,0,TAU);p.fill();
 if(county){
   p.setLineDash([7,5]);p.strokeStyle='#9ab9d283';p.lineWidth=1.6;
   p.beginPath();p.arc(0,0,398,0,TAU);p.stroke();p.setLineDash([]);
   // Light reflected by the cloth beneath each hood.
   for(const s of [-1,1]){
     beam(p,276*s,-268,118,'#573b20',.64,-.786*s);
     beam(p,279*s,-273,58,'#ac8848',.44,-.786*s);
   }
   // The pair of short hoods pick up the pile on the outer seam.
   for(const s of [-1,1]){
     beam(p,s*274,-263,149,'#514129',1.02,s*.78);
     beam(p,s*268,-261,78,'#63461d',1.32,s*.78);
   }
   // Two small woven shields in the league colours.
   for(const s of [-1,1]){
     p.save();p.translate(s*333,307);
     const crest=new Path2D('M-33-32Q0-42 33-32V-3Q31 27 0 44Q-31 27-33-3Z');
     p.save();p.translate(0,3.3);p.lineWidth=8;p.strokeStyle='#040819a8';p.stroke(crest);p.restore();
     p.save();p.translate(0,-1.8);p.lineWidth=5;p.strokeStyle='#fff1cc87';p.stroke(crest);p.restore();
     p.fillStyle='#193954';p.fill(crest);p.strokeStyle=thread;p.lineWidth=3.6;p.stroke(crest);
     p.clip(crest);p.fillStyle='#eec581';
     p.fill(new Path2D('M-34 22 0-4 34 22 34 8 0-17-34 8Z'));
     p.fillStyle='#ce4138';p.fill(new Path2D('M-34 41 0 15 34 41 34 26 0 0-34 26Z'));
     p.fillStyle=thread;
     // Short diagonal threads on a satin shield.
     p.beginPath();p.lineWidth=.93;p.strokeStyle='#fff3c550';
     for(let i=-70;i<70;i+=3){p.moveTo(i-22,-40);p.lineTo(i+22,48);}
     p.stroke();
     for(const x of [-17,0,17]){p.save();p.translate(x,-25);p.fill(new Path2D('M0-6 4 0 0 6-4 0Z'));p.restore();}
     p.restore();
   }
 }else{
   for(let i=0;i<4;i++){
     p.rotate(pi/2);p.fillStyle='#0c1418';p.fillRect(-1.5,-503,4,140);
     p.fillStyle='#95968765';p.fillRect(3,-503,1.6,140);
   }
 }
 p.restore();weave(p,1024,1024,county?13:27);
}

function curtains(p,key){
 const [dark,,colour,ink]=tourColours[key];
 p.fillStyle='#06080c';p.fillRect(0,0,1024,512);
 for(let i=0,x=-10;x<1024;i++){
   const w=24+7*Math.cos(3.66*i);
   const g=p.createLinearGradient(x,0,x+w,0);
   g.addColorStop(0,'#090811');g.addColorStop(.34,dark);g.addColorStop(.69,colour);g.addColorStop(1,'#120b0e');
   p.fillStyle=g;p.fillRect(x,0,w+1,512);x+=w;
 }
 for(const s of [-1,1]){
   const x=512+223*s;
   beam(p,x,48,337,key==='county'?'#294368':'#6f2e16',.64,.14*s);
   p.fillStyle='#121216';p.fillRect(x-5,0,10,512);
   p.fillStyle=ink;p.fillRect(x-1.5,0,2.4,512);
 }
 const shade=p.createLinearGradient(0,0,0,512);
 shade.addColorStop(0,'#040810');shade.addColorStop(.2,'#07071421');
 shade.addColorStop(.69,'#07091466');shade.addColorStop(1,'#04060c');
 p.fillStyle=shade;p.fillRect(0,0,1024,512);
 weave(p,1024,512,9);
}

function countyFittings({box,drum,bar,ring,metal,lamp}){
 const steel=0x686d71,carbon=0x1d2128;
 box(metal,carbon,0,0,-.33,6.51,6.53,.28);
 ring(metal,steel,0,0,-.135,2.38,.019);
 for(const s of [-1,1]){
   box(metal,steel,s*3.23,0,-.22,.048,6.52,.21);
   // The bracket is bolted to the cloth. The can slopes back into the
   // board, keeping the lens behind its hood from the player's viewpoint.
   const at=(r,u,z)=>[s*(.714*r+.7*u),.7*r-.714*u,z];
   const tube=(parts,c,a,b,r,end=r)=>bar(parts,c,
     ...at(a,0,.074+(a-2.5)*.95),...at(b,0,.074+(b-2.5)*.95),r,24,end);
   box(metal,carbon,...at(2.778,0,-.124),.445,.451,.075,0,0,-s*.795);
   for(const u of [-.184,.184]){
     for(const r of [2.611,2.946])drum(metal,steel,...at(r,u,-.069),.022,.038,.018,pi/2,8);
     bar(metal,steel,...at(2.876,u,-.082),...at(2.707,u,.276),.034);
     bar(metal,0x948878,...at(2.707,u*.5,.276),...at(2.707,u*1.22,.276),.054);
   }
   // Amber light shows at the hood lip and through the ventilation
   // slots. Its face remains turned in towards the painted cloth.
   tube(lamp,0xffda96,2.472,2.509,.213);
   tube(metal,0xb58c58,2.509,2.522,.224);
   tube(lamp,0xe2aa68,2.596,2.61,.204);
   tube(metal,0x675c4b,2.61,2.632,.199,.181);
   tube(metal,0x746456,2.517,2.541,.218);
   tube(metal,0x2e353a,2.541,2.679,.215,.123);
   tube(metal,steel,2.679,2.7,.138);
   tube(metal,carbon,2.7,2.856,.124,.112);
   for(let j=0;j<4;j++)tube(metal,0x50575b,2.74+.03*j,2.751+.03*j,.132);
   tube(metal,carbon,2.856,2.89,.117,.083);
   tube(metal,steel,2.89,2.893,.044);
 }
}

function clubFittings({box,drum,bar,ring,metal,lamp}){
 const casework=0x19191c,buckle=0x53575a;
 drum(metal,casework,0,0,-.33,3.224,.307,3.19);
 ring(metal,casework,0,0,-.176,3.17,.036);
 // Make the light read from the inner lip only. Four feet sit on
 // the surround, with a clear opening outside the wire and numbers.
 ring(metal,casework,0,0,.278,2.85,.085);
 ring(metal,buckle,0,0,.314,2.874,.052);
 ring(lamp,0xf1faff,0,0,.319,2.768,.025);
 ring(lamp,0x5f9685,0,0,.314,2.738,.011);
 for(let i=0;i<4;i++){
   const a=(i+.5)*pi/2,x=Math.sin(a),y=Math.cos(a);
   const lug=(c,r,z,w,h,d)=>box(metal,c,r*x,r*y,z,w,h,d,0,0,-a);
   lug(buckle,2.55,-.085,.19,.315,.119);
   lug(casework,2.482,-.02,.211,.114,.057);
   lug(0x879491,2.452,.018,.162,.025,.015);
   bar(metal,buckle,x*2.55,y*2.55,-.034,x*2.85,y*2.85,.28,.048);
   lug(casework,2.857,.296,.243,.176,.162);
   lug(buckle,2.885,.374,.214,.052,.018);
   for(const t of [-1,1])drum(metal,0x98a393,x*2.87+.058*t*y,y*2.87-.058*t*x,.39,.018,.015,.015,pi/2,8);
   drum(metal,0xbbafa2,x*2.62,y*2.62,-.012,.035,.068,.026,pi/2,8);
 }
}

function fittings(group,kind){
 const kit=workshop(group);
 const {drum,metal,ring,box,lamp,bake}=kit;
 const steel=0x343b40;
 box(metal,0x070b12,0,0,-.66,84,56,.09);
 if(kind==='county')countyFittings(kit);
 else if(kind==='club')clubFittings(kit);
 else{
   drum(metal,0x171a21,0,0,-.354,3.37,.25,3.33);
   ring(metal,0xc99c5a,0,0,-.232,3.308,.04);
   ring(lamp,0xffca70,0,0,-.186,3.253,.014);
   ring(metal,steel,0,0,-.192,3.181,.045);
   for(let i=0;i<16;i++){
     const a=(i+.5)*pi/8;
     drum(metal,steel,3.218*Math.cos(a),3.218*Math.sin(a),-.175,.027,.03,.022,pi/2,8);
   }
 }
 for(const side of [-1,1]){
   const x=side*slateX,y=-.025;
   box(metal,steel,x,y,-.421,slateW+.106,slateH+.194,.14);
   box(metal,0x090e13,x,y,-.341,slateW+.063,slateH+.141,.044);
   for(const i of [-1,1]){
     const rail=x+(slateW/2+.037)*i;
     box(metal,0x928976,rail,y,-.346,.017,slateH+.096,.047);
     for(const j of [-1,1])drum(metal,0xa59475,rail,y+(slateH/2+.073)*j,-.332,.022,.024,.016,pi/2,8);
     box(lamp,i>0?0xffdd92:0x81ddd3,x,y+(slateH/2+.073)*i,-.326,slateW-.02,.021,.027);
   }
 }
 const [,led]=bake();
 led.material.color.multiplyScalar(kind==='club'?3.2:1.94);
 return kit.shell;
}

// Build all static fittings in the same group so the cabinet cache
// can collect its opaque meshes once. Only one pair of batches is drawn.
// Two shared printed surfaces and both live slate maps stay in service.
export function tourWall(parent,left,right,anisotropy){
 const group=new T.Group();parent.add(group);
 const sets={stage:fittings(group,'stage'),county:fittings(group,'county'),club:fittings(group,'club')};
 let house;
 function print(geo,z,height,paint,light){
   const canvas=document.createElement('canvas');
   canvas.width=1024;canvas.height=height;
   const p=getSafe2DContext(canvas);
   const map=new T.CanvasTexture(canvas);
   map.anisotropy=anisotropy;map.colorSpace=T.SRGBColorSpace;
   const mat=new T.MeshBasicMaterial({map,toneMapped:false,fog:false});
   mat.color.multiplyScalar(light);
   const face=new T.Mesh(geo,mat);
   face.position.z=z;group.add(face);
   const draw=()=>{paint(p,house);map.needsUpdate=true;};
   registerProceduralTexture(map,canvas,draw);
   return {face,draw};
 }
 const round=new T.CircleGeometry(3.19,180);
 const square=new T.PlaneGeometry(6.38,6.38);
 const fitted=k=>k==='county'||k==='club';
 const flock=print(round,-.16,1024,(p,k)=>fitted(k)?matchCloth(p,k):drawFlock(p,k),1.62);
 const cloth=print(new T.PlaneGeometry(16,8),-.5,512,(p,k)=>fitted(k)?curtains(p,k):scenery(p,k),1.21);
 for(const side of [-1,1]){
   const x=side*slateX,y=-.025;
   const slate=new T.Mesh(new T.PlaneGeometry(slateW,slateH),
     new T.MeshBasicMaterial({map:side<0?left:right,toneMapped:false,fog:false}));
   slate.material.color.multiplyScalar(1.5);
   slate.position.set(x,y,-.312);group.add(slate);
 }
 function select(key){
   if(house===key)return;
   house=key;
   const active=sets[key]||sets.stage;
   for(const set of Object.values(sets))set.visible=set===active;
   flock.face.geometry=key==='county'?square:round;
   flock.draw();cloth.draw();
 }
 return {group,select};
}
