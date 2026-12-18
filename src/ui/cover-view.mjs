// The camera slides to each contact. It never spins the board. The small
// upright board keeps the other darts visible across a switch of target.
import { SECTORS, SECTOR_INDEX, R_TREBLE_IN, R_TREBLE_OUT, R_DOUBLE_IN, R_DOUBLE_OUT } from '../engine.mjs?v=176';

const width=720,height=352,step=Math.PI/10,trebleRadius=568;
const scale=trebleRadius*2/(R_TREBLE_IN+R_TREBLE_OUT);
const axis=n=>SECTOR_INDEX[n]*step-Math.PI/2;

function hits(q){
  return q.beds.map((code,i)=>{
    const n=Number(code.slice(1)),single=code.startsWith('S');
    const offset=i===0?(q.blocked?-.112:.102):i===1?.069:-.024;
    const angle=axis(n)+offset;
    // Alternate radial depth with the slope of each bed.
    // Put the barrels on opposite sides of the same band to keep both tips visible.
    const spread=(n===18||n===19)?-1:1;
    const radius=trebleRadius+(single?(i===0?-40:-89):spread*[0,13,-13][i]);
    return {n,code,x:Math.cos(angle)*radius,y:Math.sin(angle)*radius};
  });
}
function band(g,r1,r2,a,fill){
  g.beginPath();g.arc(0,0,r2,a-step/2,a+step/2);
  g.arc(0,0,r1,a+step/2,a-step/2,true);g.closePath();g.fillStyle=fill;g.fill();
}
function disk(g,x,y,r,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
}
function sisal(){
  const tile=document.createElement('canvas');tile.width=tile.height=192;
  const ctx=tile.getContext('2d');
  let seed=13041;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  for(let i=0;i<12000;i++){
    ctx.fillStyle=random()<.52?'#26180743':'#ffecb525';
    ctx.fillRect(random()*192,random()*192,.5+random()*1.6,.55+random()*2.6);
  }
  for(let i=0;i<64;i++){
    const x=random()*192,y=random()*192,r=.25+random()*1.17;
    disk(ctx,x,y+.9,r,'#fffad247');disk(ctx,x,y,r,'#1208008e');
  }
  return tile;
}
function board(g,unit,macro,texture){
  const edge=R_DOUBLE_OUT*unit;
  SECTORS.forEach((n,i)=>{
    const a=axis(n),colour=i%2?'#00805c':'#ce2d23';
    band(g,0,edge,a,i%2?'#e4d5ae':'#141d1d');
    band(g,R_DOUBLE_IN*unit,edge,a,colour);
    band(g,R_TREBLE_IN*unit,R_TREBLE_OUT*unit,a,colour);
  });
  if(macro){
    g.fillStyle=g.createPattern(texture,'repeat');g.fillRect(-edge,-edge,edge*2,edge*2);
  }
  g.beginPath();
  for(const n of SECTORS){
    const a=axis(n)+step/2;
    g.moveTo(0,0);g.lineTo(edge*Math.cos(a),edge*Math.sin(a));
  }
  for(const r of [R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT]){
    g.moveTo(r*unit,0);g.arc(0,0,r*unit,0,2*Math.PI);
  }
  for(const [w,c] of macro?[[7,'#291f1796'],[4.8,'#7a7569'],[2.9,'#cabea6'],[1.2,'#fff4d5']]:[[.77,'#352519']]){
    g.lineWidth=w;g.strokeStyle=c;g.stroke();
  }
  disk(g,0,0,edge*.094,'#00805c');disk(g,0,0,edge*.037,'#bd2c22');
}
function locator(g,points){
  const active=points.at(-1),unit=73/R_DOUBLE_OUT;
  g.save();g.translate(112,176);
  disk(g,0,0,104,'#001611ab');disk(g,0,0,101,'#b89f70');disk(g,0,0,99,'#091714');
  board(g,unit,false);
  disk(g,0,0,74,'#010f0980');
  const a=axis(active.n);
  band(g,73*.105,73,a,'#facd5147');
  g.strokeStyle='#ffe6a4';g.lineWidth=1.9;g.stroke();
  g.textAlign='center';g.textBaseline='middle';
  for(const n of new Set([20,...points.map(p=>p.n)])){
    const current=n===active.n;
    g.fillStyle=current?'#ffdc88':'#e1eeea';
    g.font=(current?'24':'19')+'px Anton, Impact, sans-serif';
    g.fillText(String(n),Math.cos(axis(n))*86,Math.sin(axis(n))*86+1);
  }
  points.forEach(p=>{
    const x=p.x/scale*unit,y=p.y/scale*unit;
    disk(g,x,y,p===active?8:5,'#071915');
    disk(g,x,y,p===active?5.6:3.5,p===active?'#ffda78':'#fff8df');
  });
  g.restore();
}
function blend(g,x1,y1,x2,y2,...colours){
  const fill=g.createLinearGradient(x1,y1,x2,y2);
  colours.forEach((c,i)=>fill.addColorStop(i/(colours.length-1),c));
  return fill;
}
function barrel(g,x,y,a,scale){
  g.save();g.translate(x,y);g.rotate(a);
  g.scale(scale,scale);
  function shape(d,fill,stroke){
    const path=new Path2D(d);g.fillStyle=fill;g.fill(path);
    if(stroke){g.strokeStyle=stroke;g.lineWidth=1.2;g.stroke(path);}
  }
  const steel=blend(g,0,-11,0,11,'#261e17','#c7c3b1','#fafff1','#887f69','#3b372f','#12171a','#737c75');
  const brass=blend(g,0,-12,0,12,'#412204','#d39740','#fff5c6','#e8ad46','#4c2408','#331906','#c28325');
  const paint=blend(g,0,-6,0,6,'#101922','#566263','#182428','#080e11','#384b49');
  g.fillStyle='#070403';g.beginPath();g.ellipse(.5,0,4.6,3.2,0,0,Math.PI*2);g.fill();
  shape('M0 0 L12 -2.8 L51 -4 L51 4 L12 2.8Z',blend(g,0,-3,0,3,'#6d6e68','#fff6dd','#52524a','#121816'),'#0d1613');
  shape('M42 -6 Q49 -12 66 -12 H143 L158 -7 V7 L143 12 H66 Q49 12 42 6Z',steel,'#070d0d');
  for(let k=55;k<=145;k+=5){
    g.fillStyle='#120f0dd4';g.fillRect(k,-11.5,2.6,23);
    g.fillStyle='#fffdeabc';g.fillRect(k+2.6,-9,1,12);
  }
  for(const k of [62,97,107,138]){g.fillStyle=brass;g.fillRect(k,-12,6.8,24);}
  shape('M158 -7 H168 L178 -5 L250 -4 V4 L178 5 L168 7 H158Z',paint,'#121919');
  g.fillStyle=brass;g.fillRect(159,-7,5,14);g.fillRect(174,-5,4,10);
  shape('M216 0 L253 -32 L287 -29 L302 -5 L283 2Z',blend(g,232,-24,274,6,'#38b895','#14745c','#064638','#09332e'),'#07251f');
  shape('M216 0 L284 -2 L300 8 L270 28 L245 21Z',blend(g,248,0,266,25,'#3c7060','#147358','#084537'),'#052a23');
  shape('M233 -5 L256 -29 L267 -28 L240 -4Z M241 5 L265 23 L255 20Z','#f8df9b');
  shape('M215 0 L265 -6 L302 -5 L282 4 L246 3Z',paint,'#17201d');
  g.fillStyle='#e9cb87';g.fillRect(222,-1.6,65,1.35);
  g.restore();
}

export function createCoverLens({reduced=false}={}){
  let texture=null;
  function draw(base,overlay,q,{reveal=false}={}){
    const points=hits(q),tip=points.at(-1);
    const g=base.getContext('2d'),h=overlay.getContext('2d');
    // Keep the group to the right of the locator. The broad view also
    // shows the earlier contact when both darts are on the same wedge.
    const group=points.filter(p=>p.n===tip.n).sort((a,b)=>a.y-b.y);
    const left=Math.min(...group.map(p=>p.x)),bottom=Math.max(...group.map(p=>p.y));
    const x=Math.max(256-tip.x,232-left);
    const y=Math.min((q.kind==='choose'&&tip.code==='S20'?229:206)-tip.y,258-bottom);
    for(const c of [g,h]){
      c.clearRect(0,0,c.canvas.width,c.canvas.height);
      c.save();c.scale(c.canvas.width/width,c.canvas.height/height);
      c.fillStyle='#081412';
    }
    g.fillRect(0,0,width,height);
    g.save();g.translate(x,y);board(g,scale,true,texture??=sisal());g.restore();
    const light=g.createRadialGradient(358,170,50,368,196,402);
    light.addColorStop(0,'#ffcc7b13');light.addColorStop(.5,'#00161342');light.addColorStop(1,'#041711e8');
    g.fillStyle=light;g.fillRect(0,0,width,height);
    points.forEach((p,i)=>{
      const latest=p===tip,c=latest?h:g,px=x+p.x,py=y+p.y;
      if(p.n!==tip.n&&(px<24||px>=width||py<54||py>height-18))return;
      const first=i===0&&q.blocked;
      const rank=group.indexOf(p);
      // A step along the oche opens the line on the near side. Keep
      // older barrels clear of the locator and the new point.
      const a=i===0&&q.action==='move'&&p.code==='T20' ? .078 :
        group.length>1&&rank>=0?-.184+rank*.131:
        first?(p.code==='T20'?-.03:-.284):[-.19,-.087,-.145][i];
      c.save();
      if(!latest)c.globalAlpha=.86;
      const length=latest?Math.min(1.41,(width-px-17)/302):1.18;
      barrel(c,px,py,a,length);c.restore();
    });
    locator(g,points);
    g.restore();h.restore();
    overlay.getAnimations().forEach(a=>a.cancel());
    if(!reveal&&!reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      overlay.animate?.([{transform:'translate(10%, -3%)',opacity:0},{transform:'translate(0)',opacity:1}],{duration:140,easing:'ease-out'});
  }
  return {draw,dispose(){texture=null;}};
}
