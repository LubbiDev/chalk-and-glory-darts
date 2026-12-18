// Pan to the actual wedge. Never revolve the board under the camera.
// The reverse question uses the same neutral title plate for all numbers.
import * as T from '../../vendor/three/three.module.min.mjs?v=176';
import { SECTORS,SECTOR_INDEX,R_BOARD_EDGE,R_TREBLE_IN,R_TREBLE_OUT,
  R_INNER_BULL,R_OUTER_BULL,R_DOUBLE_IN,R_DOUBLE_OUT } from '../engine.mjs?v=176';
import { miniStudio } from '../render/mini-studio.mjs?v=176';

const mid=(R_TREBLE_OUT+R_TREBLE_IN)*.5,step=Math.PI/10;
const polar=(n,r,t=0)=>{
  const turn=step*SECTOR_INDEX[n]+t;
  return {x:r*Math.sin(turn),y:r*Math.cos(turn)};
};
export function visitPlan(q,aspect=2){
  const n=q.number,theta=step*SECTOR_INDEX[n];
  // Look from the side that shows the steel entering the sisal. A small
  // change in elevation keeps the two lower beds clear of the barrels.
  const lift=Math.sin(theta)*Math.cos(theta)<-1e-6?-1:1;
  const tilt=lift*(.158+.15*Math.abs(Math.cos(theta))**6);
  const tangent=tilt*Math.cos(theta)+.452*Math.sin(theta);
  const radial=tilt*Math.sin(theta)-.452*Math.cos(theta);
  const pivot=polar(n,mid);
  const cross=Math.sign(tangent*radial)||1;
  const shots=q.beds.map((code,i)=>{
    const bed=+code.slice(1),slot=[0,-1,1][i];
    const r=code[0]==='S'?mid-.14:mid+slot*cross*.023;
    const o=bed===n?slot*.089:0;
    const pt=polar(bed,r,o);
    const height=(pt.x-pivot.x)*tilt-(pt.y-pivot.y)*.50;
    return {code,...pt,z:0,height,roll:[.7,.24,1.14][i]};
  });
  const stray=shots.find(d=>+d.code.slice(1)!==n);
  const dx=stray?(stray.x-pivot.x):0,dy=stray?(stray.y-pivot.y):0;
  const span=Math.max(.425,Math.min(.60,1.12/aspect),Math.abs(dy)+.327,(Math.abs(dx)+.57)/aspect);
  const width=span*aspect;
  const centre={x:pivot.x+.048*width+dx*.50,y:pivot.y+.067*span*lift+dy*.50};
  for(const s of shots){
    s.slope=tilt-Math.max(-.105,Math.min(.105,s.height*1.43));
  }
  return {n,pivot,shots,span,width,centre,tilt,lift};
}

function glass(studio,surface){
  const kit=miniStudio(studio,surface);
  if(!kit)return;
  const {stage,camera}=kit;
  const darts=Array.from({length:3},()=>studio.buildDartMesh());
  stage.add(...darts);
  // All the numbers on the painted rim stay upright. The orthographic
  // lens translates with the target at fixed magnification for a group.
  function shoot(g,plan){
    const {centre:p,width,span,shots}=plan;
    Object.assign(camera,{left:-width/2,right:width/2,top:span/2,bottom:-span/2});
    camera.position.set(p.x-.81,p.y,4.48);
    camera.lookAt(p.x,p.y,0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    darts.forEach((d,i)=>{
      const s=shots[i];
      d.visible=!!s;
      if(!s)return;
      d.position.set(s.x,s.y,s.z);
      d.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(.252,s.slope,1).normalize());
      d.rotateZ(s.roll);
    });
    return kit.read(g,shots);
  }
  function closed(g){
    const aspect=surface.width/surface.height,width=Math.max(2.08,aspect*.998);
    Object.assign(camera,{left:-width/2,right:width/2,top:width/(2*aspect),bottom:-width/(2*aspect)});
    camera.position.set(0,0,4.48);camera.lookAt(0,0,0);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    darts.forEach((dart,i)=>{
      dart.visible=true;
      dart.position.set(width*.128-.77,.286*(i-1)-.078,0);
      dart.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(1,.097,.05).normalize());
      dart.rotateZ([.45,.75,.55][i]);
    });
    return kit.read(g);
  }
  return {shoot,closed,dispose:kit.dispose};
}

// The flat illustration doubles as the orientation map and context-loss
// fallback. All wire boundaries come from the scorer, even at 320px.
function paintBoard(g,cx,cy,u,board){
  const r=R_BOARD_EDGE;
  g.save();g.translate(cx,cy);g.scale(u,u);
  g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.clip();
  if(board?.width)g.drawImage(board,-r,-r,2*r,2*r);
  else{
    g.fillStyle='#131812';g.fillRect(-r,-r,r*2,r*2);
    for(let k=0;k<20;k++){
      const a=step*(k-.5)-Math.PI/2;
      const dark=!(k%2);
      for(const [inner,outer,isBand] of [[R_OUTER_BULL,R_DOUBLE_OUT,false],[R_TREBLE_IN,R_TREBLE_OUT,true],[R_DOUBLE_IN,R_DOUBLE_OUT,true]]){
        g.beginPath();g.arc(0,0,outer,a,a+step);g.arc(0,0,inner,a+step,a,true);g.closePath();
        g.fillStyle=isBand?(dark?'#bb2921':'#087453'):(dark?'#191f1c':'#e6d6ae');g.fill();
      }
    }
    for(const [radius,colour] of [[R_OUTER_BULL,'#018755'],[R_INNER_BULL,'#bb3128']]){
      g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.fillStyle=colour;g.fill();
    }
  }
  g.beginPath();
  for(let k=0;k<20;k++){
    const t=step*(k-.5)-Math.PI/2,a=Math.cos(t),b=Math.sin(t);
    g.moveTo(R_OUTER_BULL*a,R_OUTER_BULL*b);g.lineTo(R_DOUBLE_OUT*a,R_DOUBLE_OUT*b);
  }
  for(const radius of [R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT,R_OUTER_BULL,R_INNER_BULL]){
    g.moveTo(radius,0);g.arc(0,0,radius,0,Math.PI*2);
  }
  g.lineWidth=.011;g.strokeStyle='#292319';g.stroke();g.lineWidth=.0056;g.strokeStyle='#fff6db';g.stroke();
  g.restore();
}
function diagram(g,board,p){
  const w=g.canvas.width,h=g.canvas.height,u=h/p.span;
  const ox=w/2-p.centre.x*u,oy=h/2+p.centre.y*u;
  paintBoard(g,ox,oy,u,board);
  for(const s of p.shots){
    const a=-Math.atan2(s.slope,.49);
    g.save();g.translate(ox+s.x*u,oy-s.y*u);g.rotate(a);
    g.scale(u*.00246,u*.00276);
    paintArrow(g);g.restore();
  }
}

function blend(g,x1,y1,x2,y2,...colours){
  const fill=g.createLinearGradient(x1,y1,x2,y2);
  colours.forEach((c,i)=>fill.addColorStop(i/(colours.length-1),c));
  return fill;
}

function paintArrow(g){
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
}


function blind(g){
  const w=g.canvas.width,h=g.canvas.height;
  g.save();g.fillStyle=blend(g,0,0,w,h,'#153c33','#041712','#326153');g.fillRect(0,0,w,h);
  const k=Math.min(w/442,h/252);
  for(let i=0;i<3;i++){
    g.save();g.translate(w*.30,h*(.48+i*.30));g.rotate(-.27);
    g.scale(k,k);paintArrow(g);g.restore();
  }
  g.restore();
}

function locator(g,p,board){
  const w=g.canvas.width,h=g.canvas.height;
  const size=Math.min(w*.23,h*.51);
  const x=w*.132,y=size*.548;
  const u=size*.497/R_BOARD_EDGE;
  g.save();
  const tint=blend(g,0,0,.32*w,0,'#001712f4','#051b15d9','#05261b00');
  g.fillStyle=tint;g.fillRect(0,0,w*.32,h);
  paintBoard(g,x,y,u,board);
  g.translate(x,y);
  g.beginPath();g.arc(0,0,size*.50,0,Math.PI*2);
  g.lineWidth=size*.014;g.strokeStyle='#ffdc88bd';g.stroke();
  const t=SECTOR_INDEX[p.n]*step-Math.PI/2;
  g.beginPath();g.arc(0,0,size*.48,t-step*.5,t+step*.5);
  g.lineTo(0,0);g.closePath();g.fillStyle='#ffd75e7d';g.fill();
  const mark=polar(p.n,mid);
  g.beginPath();g.arc(mark.x*u,-mark.y*u,size*.058,0,2*Math.PI);
  g.fillStyle='#ffdb67';g.fill();g.lineWidth=size*.021;g.strokeStyle='#111c13';g.stroke();
  g.restore();
}

export function createVisitLens(studio={}){
  let api,base,overlay,card,observer,ratio=0;
  function paint(){
    if(!base?.isConnected||!card)return;
    const rect=base.getBoundingClientRect();
    if(rect.width<1||rect.height<1)return;
    const aspect=Math.min(4,Math.max(1,rect.width/rect.height));
    const w=Math.max(720,Math.min(1344,Math.round(rect.width*2.7))),h=Math.round(w/aspect);
    if(base.width!==w||base.height!==h||!ratio){
      api?.dispose();
      base.width=overlay.width=w;base.height=overlay.height=h;
      api=glass(studio,base);
      ratio=aspect;
    }
    const {q,masked}=card;
    const g=base.getContext('2d'),hud=overlay.getContext('2d');
    hud.clearRect(0,0,w,h);
    const box=base.parentElement;
    if(masked){
      if(!api?.closed(g))blind(g);box.dataset.lens='covered';
      return;
    }
    const plan=visitPlan(q,aspect);
    const rendered=api?.shoot(g,plan);
    if(!rendered)diagram(g,studio.board,plan);
    box.dataset.lens=rendered?'match':'diagram';
    locator(hud,plan,studio.board);
    const n=SECTOR_INDEX[q.number];
    box.dataset.wings=plan.lift>0?'high':'low';
    const vertical=Math.abs(Math.sin(n*step))>Math.abs(Math.cos(n*step));
    box.classList.toggle('tt-side',vertical);
    const sign=vertical?Math.sign(Math.sin(n*step)):Math.sign(Math.cos(n*step));
    const labels=[-sign,0,sign].map(i=>SECTORS[(n+i+20)%20]);
    const guide=box.querySelector('.tt-wedges');
    if(guide)guide.innerHTML=labels.map((v,i)=>i===1?'<b>'+v+'</b>':'<span>'+v+'</span>').join('');
  }
  return {
    draw(surface,marks,q,{masked=false,reveal=false}={}){
      if(!base){
        base=surface;overlay=marks;
        observer=new ResizeObserver(()=>{
          if(base&&base.clientWidth>0&&Math.abs(base.clientWidth/base.clientHeight-ratio)>.018)paint();
        });
        observer.observe(base);
      }
      if(!reveal||!card||card.masked!==masked||card.q!==q){
        card={q,masked};paint();
        const rect=surface.parentElement;
        rect.getAnimations().forEach(a=>a.cancel());
        if(!masked&&!reveal&&!studio.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
          rect.animate([{filter:'brightness(1.24)'},{filter:'brightness(1)'}],{duration:160});
      }
    },
    dispose(){observer?.disconnect();api?.dispose();api=base=overlay=card=null;}
  };
}
