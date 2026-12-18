import * as THREE from '../../vendor/three/three.module.min.mjs?v=176';
import {poseStudyDart} from '../render/geometry.mjs?v=176';
import {visitAt} from '../game/lie.mjs?v=176';
import {practiceReplayCue} from '../game/range.mjs?v=176';
import { explainThrow, wireReview, retainedDart } from '../game/review.mjs?v=176';

// An isolated, silent presentation of a completed throw. The live leg,
// score, camera targets, dart pool and player settings stay untouched.
export function createReview({angles,analyse,slates,scene,camera,pool,buildDartMesh,poseFlight,pointOnArc,reducedMotion}) {
  const root=document.getElementById('replay');
  const find=q=>root.querySelector(q);
  const slider=find('input'), play=find('[data-run]'), panel=find('section'),heading=find('header');
  let log=[], i=0, u=0, running=false, last=0, mesh=null;
  const settles=find('[data-angles]');
  const lens=find('[data-wire]'),boxButton=find('[data-box]');
  let closeup=false,wire=null,coaching=null;
  const ghost=new THREE.Group();
  const group=new THREE.Group();
  ghost.add(group);
  function copyDart(shot) {
    const model=buildDartMesh(undefined,{displaySet:shot.setId,rivalId:shot.rivalId,visitNumber:shot.visitNumber});
    group.add(model);
    return model;
  }
  function setGroup(index) {
    // Rebuild the visit in sequence using each throw's actual equipment,
    // point and settled angle. Never carry a bounced dart into a replay.
    group.clear();
    const shot=log[index];
    // The previous lesson darts have a pose, but no invented throws to scrub.
    if(shot.lab&&shot.placed)for(const p of shot.placed)poseStudyDart(copyDart({setId:p.setId||shot.setId}),p);
    const count=shot.inVisit ?? (shot.lab?index:3-shot.left);
    if (Number.isInteger(count) && count>=1 && count<=2) {
      for(let n=Math.max(0,index-count);n<index;n++) {
        if(retainedDart(log[n]))poseFlight(copyDart(log[n]),log[n].flight,1);
      }
    }
    mesh=copyDart(shot);
  }
  const points=Array.from({length:65},()=>new THREE.Vector3());
  const geometry=new THREE.BufferGeometry().setFromPoints(points);
  const colours=[];
  for(let n=0;n<points.length;n++)colours.push(1,1,1,Math.min(1,n/12,(64-n)/9));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colours,4));
  const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:0xffd17c,transparent:true,vertexColors:true,depthWrite:false}));
  line.frustumCulled=false;
  ghost.add(line);
  ghost.visible=false;
  scene.add(ghost);
  const look=new THREE.Vector3();
  let previousPool=true,hiddenLamp=null;
  const text=(selector,value)=>{find(selector).textContent=value;};
  function run(value) {
    running=value;
    last=performance.now();
    play.textContent=running?'Pause':u>=1?'Replay':'Play';
  }
  function setLens(active) {
    closeup=!!(active&&wire);
    root.toggleAttribute('data-wire',closeup);
    lens.setAttribute('aria-pressed',String(closeup));
    lens.textContent=closeup?'Flight Cam':'Wire Cam';
    lens.title=closeup?'Return to the flight':'Inspect the closest scoring wire';
    line.visible=!closeup;
    text('[data-view]',closeup?log[i].hit+' · '+wire.gap+' to wire':'Replay  ·  ⅛ speed');
    text('p',closeup?wire.advice:coaching.fact);
    const next=closeup?'':coaching.next;
    find('[data-replay-tip]').hidden=!next;
    text('[data-replay-tip] span',next);
    if(closeup){
      u=1;
      run(false);
    }
  }
  function select(index) {
    i=index;
    setGroup(index);
    const shot=log[i], info=explainThrow(shot);
    settles.hidden=!angles||!visitAt(log,i).some(d=>Number.isFinite(d.flight?.entryPitch));
    boxButton.hidden=!!(shot.lab||shot.special||!analyse);
    const resume=shot.lab&&shot.resumed;
    const number=resume?shot.resumed+shot.ordinal:shot.ordinal;
    text('[data-count]',shot.controls?'Throw '+(i+1)+' of '+log.length:'Dart '+number+' of '+(resume?3:log.length));
    slates?.(shot,number);
    text('h2',shot.lab ? (shot.controls?'Coach':shot.model?'No spread':shot.noSpread?'Spread off':'Lab')+' · '+shot.aim+' › '+shot.hit : shot.from+'  ›  '+info.result);
    text('[data-aim]',shot.aim);
    text('[data-hit]',shot.hit);
    text('[data-style]',shot.delivery);
    text('[data-line]',shot.execution?.line || '–');
    text('[data-release]',shot.execution?.release || 'Untimed');
    coaching=shot.lab?practiceReplayCue(shot):{fact:info.advice,next:''};
    wire=wireReview(shot);
    lens.hidden=!wire;
    const box=find('aside');
    box.hidden=!info.comparison;
    if(info.comparison){
      const c=info.comparison;
      text('aside small',c.label);
      text('aside b',c.shortcut+'   /   '+c.alternative);
      text('aside span',c.route);
    }
    find('[data-step="-1"]').disabled=i===0;
    find('[data-step="1"]').disabled=i===log.length-1;
    const attrib=geometry.getAttribute('position');
    points.forEach((pt,n)=>{
      pointOnArc(shot.flight,n/64,pt);
      attrib.setXYZ(n,pt.x,pt.y,pt.z);
    });
    attrib.needsUpdate=true;
    u=reducedMotion.matches ? 1 : 0;
    run(u===0);
    setLens(closeup);
  }
  function show(shots,selected=shots?.length-1,onReturn) {
    if (!shots?.length || root.open) return;
    if(onReturn)root.addEventListener('close',()=>onReturn(i),{once:true});
    log=shots;
    previousPool=pool.visible;
    pool.visible=false;
    // The home light's housing crosses the macro lens near the doubles.
    // Keep the surround and illumination, remove only the rig for this replay.
    const lamp=shots[selected]?.lab&&scene.getObjectByName('Practice luminaire');
    if(lamp?.visible){hiddenLamp=lamp;lamp.visible=false;}
    ghost.visible=true;
    root.showModal();
    select(selected);
  }
  function close(){
    if (!root.open) return;
    setLens(false);
    slates?.();
    root.close();
    ghost.visible=false;
    group.clear();
    mesh=null;
    pool.visible=previousPool;
    if(hiddenLamp){hiddenLamp.visible=true;hiddenLamp=null;}
    log=[];
    camera.clearViewOffset();
  }
  root.addEventListener('cancel',e=>{e.preventDefault();close();});
  find('[data-exit]').onclick=close;
  for(const step of root.querySelectorAll('[data-step]')) step.onclick=()=>select(i+Number(step.dataset.step));
  lens.onclick=()=>setLens(!closeup);
  settles.onclick=()=>{
    run(false);
    u=1;
    angles({trigger:settles,shots:visitAt(log,i),readOnly:true});
  };
  boxButton.onclick=()=>{
    run(false);
    analyse(log[i].ordinal,ordinal=>{
      const target=log.findIndex(d=>d.ordinal===ordinal);
      if(!root.open||target<0||target===i)return;
      select(target);
      // Land on the same mark the player just studied, in their
      // chosen lens. A fresh throw only starts if they press Replay.
      u=1;
      run(false);
    });
  };
  play.onclick=()=>{setLens(false);if(u>=1)u=0;run(!running);};
  slider.oninput=()=>{setLens(false);u=Number(slider.value)/1000;run(false);};
  root.onkeydown=e=>{
    e.stopPropagation();
    if(e.key.toLowerCase()==='w'&&wire&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
      e.preventDefault();
      setLens(!closeup);
    }
    if(e.target===slider) return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      select(Math.max(0,Math.min(log.length-1,i+(e.key==='ArrowLeft'?-1:1))));
    }
  };
  function frame(now) {
    const d=log[i].flight;
    if(running) {
      u=Math.min(1,u+Math.max(0,now-last)/(d.duration*8000));
      if(u===1) run(false);
    }
    last=now;
    slider.value=String(Math.round(u*1000));
    text('time',Math.round(u*d.duration*1000)+' ms');
    geometry.setDrawRange(0,1+Math.floor(u*64));
    line.material.opacity=.7*Math.min(1,(1-u)*7);
    poseFlight(mesh,d,u);
    const p=mesh.position;
    const aspect=camera.aspect;
    const k=Math.max(1,1.05/aspect);
    const sign=d.end.x>.10?1:-1;
    const top=heading.getBoundingClientRect().bottom, bottom=panel.getBoundingClientRect().top;
    const shift=(window.innerHeight-top-bottom)*.5;
    // Frame the point above the transport controls even in portrait.
    camera.setViewOffset(window.innerWidth,window.innerHeight,0,shift,window.innerWidth,window.innerHeight);
    if(closeup) {
      // Look along the wire so its perpendicular gap retains its true scale.
      // Include the two neighbouring beds on both wide and narrow screens.
      const {nx,ny,dist}=wire;
      const s=ny>0?1:-1;
      const scale=Math.max(1,.72/aspect,.49*window.innerHeight/Math.max(1,bottom-top));
      const range=scale*Math.max(.8,.5+dist*2.1);
      look.set(p.x-.38*dist*nx,p.y-.38*dist*ny,p.z+.025);
      camera.position.set(look.x+range*(.59*s*ny+.15*nx),
        look.y+range*(-.59*s*nx+.15*ny),look.z+range*.79);
      camera.lookAt(look);
      return camera.position.distanceTo(p);
    }
    // Ease in along the flight, then settle at a three-quarter macro.
    // Scrubbing to the same time always restores the identical frame.
    const t=u*u*(3-2*u);
    // Anchor on the actual barrel/flight axis, including an upward loft
    // or a dipping entry. The camera starts near the player's sightline
    // and comes around as the dart reaches the wire.
    const theta=.4+.6*t;
    const rise=(d.end.y-d.start.y)/Math.max(1,d.start.z-d.end.z);
    const pitch=.24*t-(1-t)*Math.atan(rise);
    const short=Math.min(1,(bottom-top)/(window.innerHeight*.59));
    const distance=Math.max(k,1/Math.max(.6,short))*(3.72-1.39*t);
    look.set(0,0,.8).applyQuaternion(mesh.quaternion).add(p);
    camera.position.set(
      look.x+sign*distance*Math.sin(theta)*Math.cos(pitch),
      look.y+distance*Math.sin(pitch),
      look.z+distance*Math.cos(theta)*Math.cos(pitch)
    );
    camera.lookAt(look);
    return camera.position.distanceTo(look);
  }
  return {show,frame,get open(){return root.open;}};
}
