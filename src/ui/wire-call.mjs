import * as T from '../../vendor/three/three.module.min.mjs?v=124';
import {BOARD_MM,R_BOARD_EDGE,R_DOUBLE_IN,R_DOUBLE_OUT,R_TREBLE_IN,R_TREBLE_OUT,R_INNER_BULL,R_OUTER_BULL} from '../engine.mjs?v=124';
import {miniStudio} from '../render/mini-studio.mjs?v=124';
import {wireDeck,wireName,judgeWire} from '../game/wire-call.mjs?v=124';

// Same centre and focal length for both sides of each wire. On the
// dividing wire the view includes the real enamel 5, 20 and 1.
const glass={
  treble:[1.034,.61],
  double:[1.81,.902],
  sector:[1.548,1.434],
  bull:[0,.442]
};
const vec=(...a)=>new T.Vector3(...a);

// A shallow angle keeps the wire and both neighbouring numbers clear.
function desk(options,canvas){
  const kit=miniStudio(options,canvas);
  if(!kit)return;
  const {stage,camera}=kit;
  const steep=vec(.15,.22,1).normalize(),low=vec(.22,.052,1).normalize();
  let dart;
  try{
    dart=options.buildDartMesh();
    stage.add(dart);
  }catch(error){
    kit.dispose();throw error;
  }
  function expose(ctx,shot){
    const [y,span]=glass[shot.view];
    dart.position.set(shot.x,shot.y,0);
    dart.quaternion.setFromUnitVectors(vec(0,0,1),shot.view==='sector'?low:steep);
    camera.position.set(-1.74,y-.69,4.4);
    camera.lookAt(0,y,0);
    camera.zoom=1.5/span;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const tip=dart.position.clone().project(camera);
    if(!kit.read(ctx,[shot]))return;
    return [canvas.width*(1+tip.x)/2,canvas.height*(1-tip.y)/2];
  }
  return {expose,dispose:kit.dispose};
}

// On context loss the teaching texture uses the exact same bed
// coordinates. Draw the wires at scoring radii, without touch padding.
function flat(ctx,board,shot){
  const {width:w,height:h}=ctx.canvas;
  const [y,span]=glass[shot.view],unit=h/span,r=R_BOARD_EDGE*unit;
  const top=h/2+y*unit;
  const tip=[w/2+shot.x*unit,top-shot.y*unit];
  ctx.save();
  ctx.fillStyle='#0a131a';ctx.fillRect(0,0,w,h);
  ctx.translate(w/2,top);
  ctx.drawImage(board,-r,-r,2*r,2*r);
  ctx.beginPath();
  for(const k of [R_INNER_BULL,R_OUTER_BULL,R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT]){
    ctx.moveTo(k*unit,0);ctx.arc(0,0,k*unit,0,2*Math.PI);
  }
  for(let i=0;i<20;i++){
    const a=(i+.5)*Math.PI/10,x=unit*Math.sin(a),z=-unit*Math.cos(a);
    ctx.moveTo(x*R_OUTER_BULL,z*R_OUTER_BULL);ctx.lineTo(x*R_DOUBLE_OUT,z*R_DOUBLE_OUT);
  }
  ctx.strokeStyle='#302b2b';ctx.lineWidth=unit*BOARD_MM*1.22;ctx.stroke();
  ctx.strokeStyle='#c5c4b9';ctx.lineWidth=unit*BOARD_MM*.79;ctx.stroke();
  ctx.restore();
  ctx.save();ctx.translate(...tip);ctx.rotate(-.61);ctx.scale(unit,unit);
  const steel=ctx.createLinearGradient(0,-.009,0,.009);
  for(const [n,c] of [[0,'#112434'],[.25,'#adb8c2'],[.47,'#fffde9'],[.63,'#838f92'],[1,'#172129']])steel.addColorStop(n,c);
  ctx.fillStyle=steel;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(.04,-.008);ctx.lineTo(.182,-.009);
  ctx.lineTo(.182,.009);ctx.lineTo(.04,.008);ctx.closePath();ctx.fill();
  const brass=ctx.createLinearGradient(0,-.034,0,.034);
  for(const [n,c] of [[0,'#281910'],[.26,'#cea263'],[.38,'#fff4c4'],[.63,'#b67530'],[1,'#2a1611']])brass.addColorStop(n,c);
  ctx.fillStyle=brass;ctx.fillRect(.165,-.033,1,.066);ctx.fillStyle='#1d1614cc';
  for(let x=.174;x<1;x+=.024)ctx.fillRect(x,-.033,.008,.066);
  ctx.restore();
  return tip;
}

// The context view shows the whole patch under the camera, never a
// precise dot or a scored bed. The point itself has to settle the call.
function locator(ctx,board,view){
  if(view!=='treble'||!board)return;
  const [y,span]=glass[view];
  const d=ctx.canvas.width*.205,unit=d/(2*R_BOARD_EDGE);
  ctx.save();ctx.translate(d*.61,d*.61);
  ctx.beginPath();ctx.arc(0,0,d/2,0,2*Math.PI);
  ctx.fillStyle='#051316';ctx.fill();ctx.strokeStyle='#e2c98d';ctx.lineWidth=3;ctx.stroke();
  ctx.clip();ctx.drawImage(board,-d/2,-d/2,d,d);
  ctx.strokeStyle='#ffdf83';ctx.lineWidth=4;
  ctx.strokeRect(-span*unit*.67,(-y-span/2)*unit,span*unit*1.34,span*unit);
  ctx.restore();
}

function mark(ctx,tip,points,view){
  const w=ctx.canvas.width,h=ctx.canvas.height,[x,y]=tip;
  const dx=-.207*w,dy=y>h*.51?-.154*h:.16*h;
  const ax=x+dx,ay=y+dy;
  const radius=w*(view==='sector'?.022:view==='double'?.027:.037);
  ctx.save();ctx.lineCap='round';
  ctx.beginPath();ctx.arc(x,y,radius,.16,Math.PI*1.49);
  const start=radius/Math.hypot(dx,dy);
  ctx.moveTo(x+dx*start,y+dy*start);ctx.lineTo(ax,ay);
  ctx.strokeStyle='#061416';ctx.lineWidth=10;ctx.stroke();
  ctx.strokeStyle='#ffdd80';ctx.lineWidth=4.4;ctx.stroke();
  ctx.beginPath();ctx.arc(ax,ay,w*.058,0,Math.PI*2);
  ctx.fillStyle='#071b1b';ctx.fill();ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff5d6';
  ctx.font='800 '+w*.056+'px Manrope, sans-serif';
  ctx.fillText(String(points),ax,ay+2);
  ctx.restore();
}

export function openWireCall(options){
  const previous=document.getElementById('wire-call');
  // A native close event runs on the next turn. Keep one focus owner.
  if(previous)return previous;
  const anchor=document.activeElement;
  const {board,onFinish,onClose}=options;
  const modal=document.createElement('dialog');
  modal.id='wire-call';modal.setAttribute('aria-labelledby','wire-title');
  modal.innerHTML=`
    <header><div><small>LEVEL 0 · READ THE BOARD</small><h2 id="wire-title">Which side of the wire?</h2></div>
      <button type="button" data-wire="close" aria-label="Close wire game">×</button></header>
    <section>
      <figure><canvas width="960" height="720" role="img"></canvas>
        <button type="button" data-wire="read" aria-pressed="false" aria-controls="wire-copy">Describe the point</button>
        <figcaption id="wire-desc" hidden></figcaption>
      </figure>
      <article>
        <div class="wc-row"><b></b><strong></strong></div><ol aria-label="Dart scores"></ol>
        <div class="wc-call" role="status" aria-atomic="true"><h3 tabindex="-1"></h3><p id="wire-copy"></p></div>
        <div class="wc-choices"></div>
      </article>
    </section>`;
  document.body.append(modal);
  const find=q=>modal.querySelector(q);
  const canvas=find('canvas'),ctx=canvas.getContext('2d'),choices=find('.wc-choices');
  const desc=find('figcaption'),describe=find('[data-wire=read]');
  const heading=find('h3'),copy=find('.wc-call p');
  let deck,results,side=Math.random()<.5?-1:1,tip,view,hint,answered=false,closed=false;
  try{view=desk(options,canvas);}catch{}
  function button(id,label,key){
    const el=document.createElement('button');
    el.type='button';el.dataset.wire=id;
    if(key){
      const k=document.createElement('kbd');k.textContent=key;k.setAttribute('aria-hidden','true');
      el.setAttribute('aria-keyshortcuts',key);
      el.append(k);
    }
    el.append(label);choices.append(el);return el;
  }
  function report(){
    return {correct:results.filter(r=>r.correct).length,total:deck.length,points:results.reduce((n,r)=>n+r.value,0)};
  }
  function score(){
    const {correct,total}=report();
    find('.wc-row b').textContent='Dart '+(results.length+(answered?0:1))+' of '+total;
    find('.wc-row strong').textContent=(answered&&results.length===total?correct+' of '+total:correct)+' right';
    for(const [i,item] of [...find('ol').children].entries()){
      const result=results[i];
      item.textContent=result?.value??'';
      item.className=result?result.correct?'right':'miss':!answered&&i===results.length?'current':'';
      item.setAttribute('aria-label','Dart '+(i+1)+(result?', '+result.value+', '+(result.correct?'right':'missed'):''));
    }
  }
  function question(){
    const shot=deck[results.length];
    answered=false;modal.classList.remove('answered');
    describe.setAttribute('aria-pressed','false');
    desc.textContent=shot.description;
    canvas.setAttribute('aria-label',shot.description);
    try{tip=view?.expose(ctx,shot);}catch{tip=null;}
    if(!tip)tip=flat(ctx,board,shot);
    locator(ctx,board,shot.view);
    heading.setAttribute('aria-describedby','wire-desc');
    heading.textContent=results.length%2?'Same wire. Your call?':'Where did it land?';
    copy.textContent=hint=shot.view==='sector'?'Trace the wedge up to its number.':
      shot.view==='bull'?'Find the smallest circle. Which side is the point on?':
      'Look where the steel enters the board under 20.';
    choices.replaceChildren();
    for(const [i,code] of shot.choices.entries())button(code,wireName(code),'ABC'[i]);
    score();heading.focus({preventScroll:true});
  }
  function start(){
    deck=wireDeck(Math.random,side);side*=-1;results=[];
    find('ol').replaceChildren(...deck.map(()=>document.createElement('li')));
    question();
  }
  function answer(id){
    if(answered)return;
    const result=judgeWire(deck[results.length],id);
    if(!result)return;
    answered=true;results.push(result);
    describe.setAttribute('aria-pressed','false');
    modal.classList.add('answered');
    const record=report(),done=results.length===record.total;
    mark(ctx,tip,result.value,deck[results.length-1].view);score();
    heading.removeAttribute('aria-describedby');
    const name=wireName(result.code);
    heading.textContent=(result.correct?'Yes! '+name:'It’s '+name.toLowerCase())+'.';
    copy.textContent=hint=result.sum+'. '+result.reason;
    const total=document.createElement('b');
    total.className='wc-total';
    total.textContent='Board total '+record.points;
    choices.replaceChildren(total);
    if(done){
      button('again','Play again');
      button('exit','Finish').focus({preventScroll:true});
      onFinish?.(record);
    }else button('next','Next dart ›').focus({preventScroll:true});
  }
  function act(id){
    if(!modal.open)return;
    if(id==='close'||id==='exit'){modal.close();return;}
    if(id==='read'){
      const read=describe.getAttribute('aria-pressed')!=='true';
      describe.setAttribute('aria-pressed',String(read));
      copy.textContent=read?desc.textContent:hint;return;
    }
    if(!answered)answer(id);
    else if(id==='next'&&results.length<deck.length)question();
    else if(id==='again'&&results.length===deck.length)start();
  }
  for(const type of ['pointerdown','pointerup','click','keydown','keyup']){
    modal.addEventListener(type,e=>e.stopPropagation());
  }
  modal.addEventListener('click',e=>{
    const b=e.target.closest('button[data-wire]');
    if(b)act(b.dataset.wire);
  });
  modal.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const i='abc'.indexOf(e.key.toLowerCase());
    if(e.key==='Escape'||i>=0){
      e.preventDefault();e.stopPropagation();
      if(e.repeat)return;
      if(e.key==='Escape')modal.close();
      else if(!answered&&i<deck[results.length].choices.length)answer(deck[results.length].choices[i]);
    }else if(e.repeat&&(e.key===' '||e.key==='Enter'))e.preventDefault();
  });
  function finish(){
    if(closed)return;
    closed=true;
    view?.dispose();modal.remove();
    if(anchor?.isConnected)anchor.focus({preventScroll:true});
    onClose?.();
  }
  modal.addEventListener('close',finish,{once:true});
  try{modal.showModal();start();}catch(error){finish();throw error;}
  return modal;
}
