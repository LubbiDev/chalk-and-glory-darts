// The stand borrows the board context only for a requested frame. It never
// resizes the game or takes the walk-on canvas away from a player poster.
import * as T from '../../vendor/three/three.module.min.mjs?v=152';
import {BOT_PROFILES} from '../bots.mjs?v=152';
import {CAST} from '../game/exhibition.mjs?v=152';
import {circuits,circuitIndex} from '../game/visitors.mjs?v=152';
import {rivalKit} from '../game/rival-kit.mjs?v=152';
import {rivalDartGeometry} from '../render/rival-dart.mjs?v=152';
import {kitLight} from '../render/kit-light.mjs?v=152';
import {headshot} from './portraits.mjs?v=152';

const locals=Object.values(BOT_PROFILES).sort((a,b)=>a.ladderOrder-b.ladderOrder);
const rivals=[...locals,...CAST];
const parts=['point','barrel','stem','flight'];
const title=word=>word[0].toUpperCase()+word.slice(1);
const views=[
  // Shaft roll, turn towards the viewer, tilt, minimum visible width.
  [-.343,.161,-.119,43],[-.415,.29,-.175,12.5],[-.16,.275,-.15,22],
  [-.184,.198,-.094,16],[-.351,.17,-.095,16]
];
const count=n=>String(n).padStart(2,'0');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let active;

// A static elevation still shows the real profiles and print during a
// context loss. It uses the same part selector as the lit view.
function drawing(ctx,kit,section){
  const {width:w,height:h}=ctx.canvas;
  const [centre,span]=[[-6,58],[15,15],[-.6,26],[-18,19],[-25,19]][section+1];
  const scale=Math.min(w/span,h/(section<0||section===3?15:6));
  ctx.save();
  ctx.clearRect(0,0,w,h);
  ctx.translate(w/2,h/2);
  ctx.scale(scale,scale);
  ctx.translate(-centre,0);
  const fill=(pts,ink)=>{
    ctx.beginPath();
    for(const [x,y] of pts)ctx.lineTo(x,y);
    ctx.closePath();ctx.fillStyle=ink;ctx.fill();
  };
  for(const i of [3,2,1,0]){
    const p=kit[parts[i]];
    ctx.globalAlpha=section<0||section===i?1:.47;
    if(i===3){
      const ys=p.art.flatMap(a=>a.points.map(q=>q[1]));
      const mirror=Math.min(...ys)+Math.max(...ys);
      for(const side of [1,-1]){
        ctx.save();
        fill(p.outline.map(([x,y])=>[x,y*side]),p.colour);
        ctx.clip();
        for(const {points,colour} of p.art)fill(points.map(([x,y])=>[x,side>0?y:y-mirror]),colour);
        ctx.restore();
      }
    }else{
      ctx.save();
      fill([...p.profile,...p.profile.slice().reverse().map(([x,y])=>[x,-y])],p.colour);
      ctx.clip();
      for(const [a,b,colour] of p.bands){ctx.fillStyle=colour;ctx.fillRect(a,-2,b-a,4);}
      ctx.restore();
    }
  }
  ctx.restore();
}

function stand(canvas,renderer,signal,onMode,reducedMotion){
  const ctx=canvas.getContext('2d');
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-32,32,16,-16,.1,140);
  camera.position.z=70;
  const clear=new T.Color(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>reduce.matches||reducedMotion?.matches;
  let mesh,kit,section=-1,roll=0,turn=0,frame=0,move,last;
  let target,pixels,data,aspect=1,flat=!renderer||!ctx||renderer.getContext().isContextLost();
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal});
  function release(){
    if(mesh){
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
      mesh=null;
    }
    target?.dispose();
    target=data=pixels=null;
  }
  function updateModel(){
    const geometry=rivalDartGeometry(kit,{detail:'hero'});
    const light=kitLight(kit);
    if(mesh){
      // Preserve the linked program when comparing players.
      mesh.geometry.dispose();
      mesh.geometry=geometry;
      for(const key of Object.keys(light.uniforms))mesh.material.uniforms[key].value=light.uniforms[key].value;
      light.dispose();
    }else{
      mesh=new T.Mesh(geometry,light);
      scene.add(mesh);
    }
  }
  // Project only the inspected part. A tapered point and the short,
  // rounded wings need very different framing on a portrait phone.
  function framePart(){
    const [x,y,z,min]=views[section+1];
    const tilt=z-(section<0?.66:section===3?0:.54)*clamp(2.28-aspect,0,1);
    const pose={x:x+roll,y:clamp(y+turn,-1.13,1.13),z:tilt};
    mesh.rotation.set(pose.x,pose.y,pose.z,'ZYX');
    mesh.updateMatrix();
    const m=mesh.matrix.elements;
    const {position,section:which}=mesh.geometry.attributes;
    const p=position.array,t=which.array;
    let l=Infinity,r=-Infinity,a=Infinity,b=-Infinity;
    for(let i=0,j=0;i<t.length;i++,j+=3){
      if(section>=0&&t[i]!==section)continue;
      const u=m[0]*p[j]+m[4]*p[j+1]+m[8]*p[j+2];
      const v=m[1]*p[j]+m[5]*p[j+1]+m[9]*p[j+2];
      l=Math.min(l,u);r=Math.max(r,u);a=Math.min(a,v);b=Math.max(b,v);
    }
    const width=Math.max(min,(r-l)*(section<0?1.075:section===3?1.115:1.22),(b-a)*aspect*1.15);
    return {...pose,u:(l+r)*.5,v:(a+b)*.5,width};
  }
  function size(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h)return false;
    aspect=w/h;
    const k=Math.min(2,Math.max(1.25,window.devicePixelRatio||1),2048/w,1536/h,Math.sqrt(1180000/(w*h)));
    const width=Math.max(1,Math.round(w*k)),height=Math.max(1,Math.round(h*k));
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;canvas.height=height;
      target?.setSize(width,height);
      data=pixels=null;
    }
    return true;
  }
  function paint(p){
    mesh.rotation.set(p.x,p.y,p.z,'ZYX');
    mesh.position.set(-p.u,-p.v,0);
    camera.right=p.width*.5;camera.left=-camera.right;
    camera.top=camera.right/aspect;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    const {width:w,height:h}=canvas;
    if(!target)target=new T.WebGLRenderTarget(w,h,{
      colorSpace:T.SRGBColorSpace,samples:Math.min(2,renderer.capabilities.maxSamples||0)
    });
    const fresh=!data;
    if(fresh){
      data=ctx.createImageData(w,h);
      pixels=new Uint8Array(data.data.buffer);
    }
    const prev=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel();
    const alpha=renderer.getClearAlpha();
    renderer.getClearColor(clear);
    try{
      renderer.setRenderTarget(target);
      if(fresh){
        const gl=renderer.getContext();
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
          target.dispose();target.samples=0;
          renderer.setRenderTarget(target);
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Gallery target unavailable');
        }
      }
      renderer.setClearColor(0,0);
      renderer.render(scene,camera);
      renderer.readRenderTargetPixels(target,0,0,w,h,pixels);
    }finally{
      renderer.setRenderTarget(prev,face,level);
      renderer.setClearColor(clear,alpha);
    }
    // The canvas flips the rows in CSS, avoiding a second CPU pixel copy.
    ctx.putImageData(data,0,0);
  }
  function pick(x,y){
    if(!mesh||flat)return;
    const bounds=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera({x:2*(x-bounds.left)/bounds.width-1,y:1-2*(y-bounds.top)/bounds.height},camera);
    const hit=ray.intersectObject(mesh,false)[0];
    return hit&&mesh.geometry.attributes.section.getX(hit.face.a);
  }
  function draw(now){
    frame=0;
    if(!canvas.isConnected||!size())return;
    if(!flat)try{
      if(!mesh||mesh.userData.kit!==kit){
        updateModel();
        mesh.userData.kit=kit;
      }
      mesh.material.userData.focus(section);
      const p=framePart();
      if(move&&!still()){
        const t=clamp((now-move.at)/move.duration,0,1);
        const fade=(1-t)**3;
        if(move.from)for(const key in p)p[key]+=(move.from[key]-p[key])*fade;
        else p.x+=fade*.49;
        if(t<1)redraw();
        else move=null;
      }
      paint(p);last=p;onMode(true);
      return;
    }catch{
      release();flat=true;
    }
    if(ctx)drawing(ctx,kit,section);
    onMode(false);
  }
  function redraw(){
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function select(value,part,reset=false){
    if(reset||part!==section){
      const from=kit===value&&last?{...last}:null;
      // Return by the shorter arc after several turns.
      if(from)from.x-=Math.round((from.x-views[part+1][0])/(2*Math.PI))*2*Math.PI;
      move=still()?null:{from,at:performance.now(),duration:390};
      roll=turn=0;
    }
    kit=value;section=part;
    redraw();
  }
  function rotate(dx,dy){
    move=null;
    roll+=dy;
    turn=clamp(turn+dx,-1.13-views[section+1][1],1.13-views[section+1][1]);
    redraw();
  }
  const resize=new ResizeObserver(redraw);
  resize.observe(canvas);
  listen(reduce,'change',()=>{move=null;redraw();});
  if(renderer){
    listen(renderer.domElement,'webglcontextlost',()=>{flat=true;release();redraw();});
    listen(renderer.domElement,'webglcontextrestored',()=>{flat=!ctx;redraw();});
  }
  signal.addEventListener('abort',()=>{
    resize.disconnect();
    cancelAnimationFrame(frame);
    release();
  });
  return {select,rotate,pick};
}

const symbols={
  back:'M20 12H4m7-7-7 7 7 7',
  prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',
  reset:'M4 10a8.3 8.3 0 1 1 2 8M4 4v6h6',
  left:'m7 5-5 5 5 5M2 10h13a5 5 0 0 1 0 10h-4',
  right:'m17 5 5 5-5 5m5-5H9a5 5 0 0 0 0 10h4',
  roll:'M2 12h20M7 8c.8-3 2.6-5 5-5 3 0 5.5 4 5.5 9s-2.5 9-5.5 9c-2 0-4-2-5-5m-.4 4L7 16l4 1'
};
const profiles=[
  'M50 12H24L13 6 3 8l3 4-3 4 10 2 11-6H6m24-1h9m-9 2h9',
  'M6 8 44 12 6 16z',
  'M2 9 6 7h38l6 5-6 5H6l-4-2zM11 8v8m5-8v8m5-8v8m10-8v8m5-8v8m5-8v8',
  'M5 9h4l26 1h11l-4 2 4 2H35L9 15H5zM11 9v6m4-6v6',
  'M7 4h18l18 8-18 8H7l5-8zM12 12h31M18 8l8 4-8 4'
];
const icon=(key,wide=false)=>`<svg aria-hidden="true" viewBox="0 0 ${wide?52:24} 24" width="${wide?52:22}" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${wide?key:symbols[key]}"/></svg>`;
const button=(key,name,label='')=>`<button type="button" data-gear="${key}" aria-label="${name}" title="${name}">${icon(key)}${label}</button>`;
const markup=`
  <header>
    ${button('back','Back','Back')}
    <h1 id="gear-title">Rivals’ darts</h1>
    <span class="gg-count"></span>
    <div class="gg-players">
      ${button('prev','Previous rival')}
      <label><span class="gg-photo"></span><strong></strong>${icon('down')}<select aria-label="Choose a rival"></select></label>
      ${button('next','Next rival')}
    </div>
  </header>
  <div class="gg-copy">
    <h2></h2>
    <div class="gg-story" aria-live="polite" aria-atomic="true"></div>
    <div class="gg-colours" role="group" aria-label="Kit’s flight colours by visit" hidden>
      <span>Visit</span>
      ${['Pink','Blue','Lime'].map((name,i)=>`<button type="button" data-visit="${i+1}" aria-label="Visit ${i+1}, ${name} flight">${i+1}</button>`).join('')}
    </div>
  </div>
  <div class="gg-stage">
    <canvas role="img" aria-describedby="gear-help" tabindex="0"></canvas>
  </div>
  <div class="gg-tools">
    <div role="group" aria-label="Turn the dart">${button('left','Turn left')}${button('right','Turn right')}${button('roll','Roll the dart')}</div>
    <span>Drag to turn</span>
    ${button('reset','Reset the view','Reset')}
  </div>
  <p class="gg-help" id="gear-help">Drag sideways to turn or up and down to roll. Tap a part to inspect it. Use the arrow keys to turn and roll, Enter to cycle parts and Home to reset.</p>
  <nav aria-label="Inspect a part">
    ${[-1,3,2,1,0].map(i=>`<button type="button" data-part="${i}">${icon(profiles[i+1],true)}<span>${i<0?'Whole<em> dart</em>':title(parts[i])}</span><small></small></button>`).join('')}
  </nav>`;

export async function openGear({id='big_dave',trigger,renderer,reducedMotion}={}){
  if(active?.open)return;
  const origin=trigger||document.activeElement;
  const dialog=document.createElement('dialog');
  dialog.id='gear-gallery';
  dialog.setAttribute('aria-labelledby','gear-title');
  dialog.innerHTML=markup;
  const find=s=>dialog.querySelector(s);
  const canvas=find('canvas'),chooser=find('select'),story=find('.gg-story');
  const visits=[...dialog.querySelectorAll('[data-visit]')],keys=[...dialog.querySelectorAll('[data-part]')];
  const controller=new AbortController(),{signal}=controller;
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal});
  const indexOf=key=>Math.max(0,rivals.findIndex(p=>p.id===key));
  let index=indexOf(id),visit=1,section=-1,kit,drag;
  const mode=available=>{
    const value=available?'model':'drawing';
    if(dialog.dataset.view===value)return;
    dialog.dataset.view=value;
    find('.gg-tools span').innerHTML=available?'Drag to turn<em> &nbsp; · &nbsp; Tap a part to inspect</em>':'Profile view';
    for(const b of dialog.querySelectorAll('.gg-tools button'))b.disabled=!available;
    canvas.tabIndex=available?0:-1;
    if(available)canvas.setAttribute('aria-describedby','gear-help');
    else canvas.removeAttribute('aria-describedby');
  };
  const studio=stand(canvas,renderer,signal,mode,reducedMotion);
  for(const [i,name] of ['Pub locals',...circuits].entries()){
    const group=document.createElement('optgroup');
    group.label=name;
    for(const p of i?CAST.filter((_,j)=>circuitIndex(j)===i-1):locals)group.append(new window.Option(p.name,p.id));
    chooser.append(group);
  }
  function describe(){
    const rival=rivals[index],p=kit[parts[section]];
    dialog.toggleAttribute('data-detail',section>=0);
    dialog.style.setProperty('--flight',kit.flight.colour);
    const name=section<0?'Whole dart':title(parts[section]);
    for(const key of keys)key.setAttribute('aria-pressed',Number(key.dataset.part)===section);
    const text=p?p.shape+' · '+p.finish:kit.story;
    story.textContent='';
    if(p){
      const label=document.createElement('strong');
      label.textContent=p.name;
      story.append(label);
    }
    story.append(text);
    const visitLabel=kit.id==='kit'?`, visit ${visit}`:'';
    canvas.setAttribute('aria-label',`${rival.name}, ${kit.name}${visitLabel}. ${name}. ${p?p.name+'. '+text:kit.story}`);
  }
  function choose(at){
    index=(at+rivals.length)%rivals.length;
    const rival=rivals[index];
    visit=1;
    kit=rivalKit(rival.id,visit);
    dialog.dataset.rival=rival.id;
    chooser.value=rival.id;
    find('.gg-photo').innerHTML=headshot(rival);
    find('label strong').textContent=rival.name.replaceAll('"','');
    find('.gg-count').textContent=count(index+1)+' / '+rivals.length;
    find('h2').textContent=kit.name;
    dialog.style.setProperty('--letters',Math.max(12,kit.name.length));
    if(visits.includes(document.activeElement))find('[data-gear=next]').focus({preventScroll:true});
    find('.gg-colours').hidden=rival.id!=='kit';
    if(rival.id==='kit')for(const b of visits){
      b.style.setProperty('--swatch',rivalKit('kit',+b.dataset.visit).flight.colour);
      b.setAttribute('aria-pressed',+b.dataset.visit===visit);
    }
    for(const b of keys){
      const i=Number(b.dataset.part);
      const label=i<0?'Overview':kit[parts[i]].name;
      b.querySelector('small').textContent=label;
      b.setAttribute('aria-label',i<0?'Whole dart':title(parts[i])+', '+label);
    }
    describe();
    studio.select(kit,section,true);
  }
  const token='gear-'+performance.now();
  function close(pop=true){
    if(signal.aborted)return;
    controller.abort();
    dialog.close();
    dialog.remove();
    active=null;
    const to=origin?.isConnected&&origin!==document.body?origin:document.querySelector('#foyer [data-room="career"]');
    to?.focus({preventScroll:true});
    if(pop&&history.state?.gear===token)history.back();
  }
  listen(window,'popstate',()=>close(false));
  listen(dialog,'close',()=>close());
  listen(dialog,'cancel',e=>{e.preventDefault();close();});
  listen(chooser,'change',()=>choose(indexOf(chooser.value)));
  listen(dialog,'click',e=>{
    const key=e.target.closest('button')?.dataset;
    if(!key)return;
    if(key.part!=null){
      section=Number(key.part);
      describe();studio.select(kit,section,true);
    }else if(key.visit&&kit.id==='kit'){
      visit=Number(key.visit);kit=rivalKit('kit',visit);
      for(const b of visits)b.setAttribute('aria-pressed',+b.dataset.visit===visit);
      describe();studio.select(kit,section);
    }else switch(key.gear){
      case 'back':close();break;
      case 'prev':choose(index-1);break;
      case 'next':choose(index+1);break;
      case 'reset':studio.select(kit,section,true);break;
      case 'left':studio.rotate(-.23,0);break;
      case 'right':studio.rotate(.23,0);break;
      case 'roll':studio.rotate(0,Math.PI/8);break;
    }
  });
  listen(dialog,'keydown',e=>{
    e.stopPropagation();
    if(e.target===chooser||e.altKey||e.metaKey||e.ctrlKey)return;
    const sign=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
    if(e.target===canvas&&e.key.startsWith('Arrow')){
      const yaw=e.key==='ArrowLeft'||e.key==='ArrowRight';
      studio.rotate(yaw?sign*.14:0,yaw?0:sign*.29);
    }else if(e.target===canvas&&e.key==='Enter'){
      keys[(keys.findIndex(b=>+b.dataset.part===section)+1)%keys.length].click();
    }else if(keys.includes(e.target)&&e.key.startsWith('Arrow')){
      const next=keys[(keys.indexOf(e.target)+sign+keys.length)%keys.length];
      next.focus();next.click();
    }else if(e.key==='Home')studio.select(kit,section,true);
    else if(e.key==='PageUp'||e.key==='PageDown')choose(index+(e.key==='PageUp'?-1:1));
    else return;
    e.preventDefault();
  });
  listen(canvas,'pointerdown',e=>{
    if(e.button!==0||drag||dialog.dataset.view!=='model')return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  listen(canvas,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
    drag.moved=true;
    studio.rotate((e.clientX-drag.x)*3.2/canvas.clientWidth,(e.clientY-drag.y)*5/canvas.clientHeight);
    drag.x=e.clientX;drag.y=e.clientY;
  });
  listen(canvas,'pointerup',e=>{
    if(drag?.id!==e.pointerId||drag.moved)return;
    const hit=studio.pick(e.clientX,e.clientY);
    if(hit!==undefined)keys.find(b=>+b.dataset.part===(section===hit?-1:hit)).click();
  });
  listen(canvas,'lostpointercapture',()=>{drag=null;});
  active=dialog;
  document.body.append(dialog);
  dialog.showModal();
  try{history.pushState({gear:token},'',location.href);}catch{}
  choose(index);
  find('[data-gear=back]').focus({preventScroll:true});
}
