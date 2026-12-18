// A visual fitting. The reference is decoded to a small, short-lived canvas.
// No image, metadata or measurements are written into the player record.
import {createHoldView} from '../render/hold-view.mjs?v=183';
import {gripChoice,holdSettings,contacts,gripPositions,skinKeys} from '../game/hold.mjs?v=183';

const labels=['Light','Warm','Tan','Brown','Deep'];
const skin=['#e8b899','#c17f63','#a85b3f','#773e33','#492622'];
const names=['Thumb + index','Thumb + two fingers','Thumb + three fingers'];
const padNames=['Thumb and index','Thumb, index and middle','Thumb, index, middle and ring'];
const groups=[
  ['side','Throwing hand',[1,-1],['Right','Left']],
  ['tone','Skin tone',skinKeys,labels],
  ['fingers','Contact points',contacts,['2','3','4']],
  ['position','Pinch on the barrel',gripPositions,['Front','Centre','Rear']]
];
function field([key,label,options,choices]){
  const head=key==='tone'||key==='fingers'?' <span data-caption="'+key+'"></span>':'';
  return `<div class="fit-row" role="group" aria-label="${label}" data-fit="${key}">
    <div class="fit-key">${label}${head}</div>
    ${options.map((v,i)=>`<button type="button" data-value="${v}" aria-pressed="false" aria-label="${key==='fingers'?v+' · '+padNames[i]:choices[i]}">
      ${key==='tone'?'<span style="--skin:'+skin[i]+'"></span>':choices[i]}
    </button>`).join('')}
  </div>`;
}
const cap=n=>n[0].toUpperCase()+n.slice(1);
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const cue={
  front:'Near the point. Try finding the same groove each time you pick up a dart.',
  centre:'Halfway along the barrel. Find that spot by feel before each throw.',
  rear:'Near the stem. Check the flight has room to clear your fingers.'
};
function plate(){
  return `<header><div><small>Player locker</small><h2 id="fit-title">My grip</h2></div>
    <div class="fit-kit"><small>Equipped</small><b></b></div>
    <button type="button" data-do="cancel" aria-label="Close without saving">×</button></header>
  <article>
    <section class="fit-model" aria-label="Grip preview">
      <div class="fit-stage">
        <canvas class="fit-three" role="img"></canvas>
        <svg class="fit-pins" aria-hidden="true" preserveAspectRatio="none"></svg>
        <div class="fit-still" hidden><canvas class="fit-image" aria-label="Your reference photo"></canvas></div>
        <p class="fit-error" hidden>Preview paused. You can still choose your grip.</p>
      </div>
      <div class="fit-tools">
        <button type="button" data-do="turn" aria-label="Rotate grip by 90 degrees">Turn ↻</button>
        <button type="button" data-do="pins" aria-pressed="false">Contacts</button>
        <button type="button" data-do="home">Reset view</button>
      </div>
    </section>
    <div class="fit-pages" role="group" aria-label="Choose settings">
      <button type="button" data-page="grip" aria-pressed="true">Grip</button>
      <button type="button" data-page="hand" aria-pressed="false">Hand</button>
      <button type="button" data-page="photo" aria-pressed="false">Photo</button>
    </div>
    <section class="fit-set" aria-label="Grip settings">
      ${groups.map(field).join('')}
      <p class="fit-tip"></p>
    </section>
    <section class="fit-refs" aria-label="Photo comparison">
      <div class="fit-photo">
        <p>Drag to rotate. Add a photo to match your grip by eye.</p>
        <button type="button" data-do="pick">Match a photo</button>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden>
      </div>
      <div class="fit-blend" hidden>
        <label>Grip <input type="range" min="0" max="100" value="55" step="5" aria-label="Photo opacity"> Photo</label>
        <button type="button" data-do="flip" aria-pressed="false">Mirror</button>
        <button type="button" data-do="remove">Remove</button>
      </div>
      <p class="fit-note" role="status">The photo stays on this device and clears on close.</p>
    </section>
  </article>
  <footer><p class="fit-foot"></p>
    <button type="button" data-do="save">Use this grip</button></footer>`;
}

// A leader ends on the actual contact. The view can be rotated to check
// the hidden side of the barrel. The labels stay away from one another.
function leaders(svg,pins,side){
  const w=svg.clientWidth,h=svg.clientHeight;
  if(!pins||!w||!h){svg.replaceChildren();return;}
  const font=clamp(w/32,12,17);
  let r=font*.21;
  const contacts=Object.values(pins);
  for(let i=0;i<contacts.length;i++)for(let j=0;j<i;j++){
    const a=contacts[i],b=contacts[j];
    r=Math.min(r,(Math.hypot(w*(a.x-b.x),h*(a.y-b.y))-1.5)/2);
  }
  if(r<1.6){svg.replaceChildren();return;}
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  const boxes={thumb:[.18,.86],index:[.84,.14],middle:[.49,.095],ring:[.16,.19]};
  svg.innerHTML=Object.entries(pins).map(([name,p])=>{
    const [u,v]=boxes[name],a=(side===1?u:1-u)*w,b=v*h;
    const x=w*p.x,y=h*p.y,edge=b+(v>.5?-1:1)*font*.82;
    return `<path d="M${a} ${edge} L${a} ${edge+(v>.5?-1:1)*h*.055} L${x} ${y}"/>
      <circle cx="${x}" cy="${y}" r="${r}"/>
      <rect x="${a-font*2.14}" y="${b-font*.81}" width="${font*4.28}" height="${font*1.62}" rx="${font*.29}"/>
      <text x="${a}" y="${b+font*.34}" font-size="${font}">${cap(name)}</text>`;
  }).join('');
}

async function readPhoto(file){
  if(!['image/jpeg','image/png','image/webp','image/heic','image/heif'].includes(file.type.toLowerCase())||file.size>16*1024*1024)
    throw Error('Choose a phone photo, JPEG, PNG or WebP up to 16 MB.');
  if(globalThis.createImageBitmap){
    try{return await globalThis.createImageBitmap(file,{imageOrientation:'from-image'});}catch{}
  }
  // Some browsers support a phone format through Image only.
  const src=URL.createObjectURL(file),photo=new Image();
  try{photo.src=src;await photo.decode();return photo;}
  catch{throw Error('Try a JPEG or PNG. This browser could not read the photo.');}
  finally{URL.revokeObjectURL(src);}
}

export function openHold({trigger,player,kit,renderer,buildDartMesh,disposeDartMesh,save,afterSave}){
  if(document.getElementById('my-grip'))return;
  const modal=document.createElement('dialog');
  modal.id='my-grip';modal.dataset.page='grip';modal.dataset.padSequence='';
  modal.setAttribute('aria-labelledby','fit-title');
  modal.innerHTML=plate();
  document.body.append(modal);
  const get=selector=>modal.querySelector(selector);
  const key=name=>get('[data-do="'+name+'"]');
  const canvas=get('.fit-three'),pins=get('.fit-pins'),stage=get('.fit-stage');
  const image=get('.fit-image'),photo=get('.fit-still'),input=get('input[type=file]');
  const note=get('.fit-note'),slider=get('input[type=range]'),notice=note.textContent;
  const view=createHoldView({canvas,renderer,buildDartMesh,disposeDartMesh});
  const draft=gripChoice(player);
  const source=renderer.domElement;
  let yaw=0,pitch=0,drag=null,serial=0,frame=0,marks=false,saved=false;
  get('.fit-kit b').textContent=kit.name;
  get('.fit-foot').textContent=player.grip==='off'?'Saving turns the hand view back on.':
    'Your grip changes the view. Aim and release still count.';

  function redraw(){
    if(frame||!modal.open)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      if(!modal.open)return;
      const bearing=yaw-(marks ? .32 : .24)*draft.side,tilt=pitch-(marks ? .29 : .225);
      const points=view.draw({...draft,yaw:bearing,pitch:tilt,detail:marks,setId:kit.id});
      canvas.style.visibility=points?'visible':'hidden';
      get('.fit-error').hidden=!!points;
      // A far-side pad can pass behind the knuckles as the view
      // turns. Hide those leaders until the open side comes back.
      leaders(pins,marks&&Math.cos(bearing)>.78&&Math.abs(tilt)<.5?points:null,draft.side);
    });
  }
  function refresh(){
    for(const [name] of groups){
      for(const b of get('[data-fit="'+name+'"]').querySelectorAll('button'))
        b.setAttribute('aria-pressed',String(draft[name])===b.dataset.value?'true':'false');
    }
    get('[data-caption=tone]').textContent=labels[skinKeys.indexOf(draft.tone)];
    get('[data-caption=fingers]').textContent=names[contacts.indexOf(draft.fingers)];
    get('.fit-tip').textContent=cue[draft.position];
    const caption=(draft.side===1?'Right':'Left')+' hand, '+draft.position+' grip, '+
      ['thumb','index','middle','ring'].slice(0,draft.fingers).join(' and ')+' on '+kit.name;
    canvas.setAttribute('aria-label',caption);
    key('pins').setAttribute('aria-pressed',String(marks));
    redraw();
  }
  function blend(){
    photo.style.opacity=String(Number(slider.value)/100);
    slider.setAttribute('aria-valuetext',slider.value+' percent photo');
  }
  function clearPhoto(){
    serial++;
    input.value='';
    image.width=image.height=1;
    image.style.transform='none';
    key('flip').setAttribute('aria-pressed','false');
    get('.fit-blend').hidden=photo.hidden=true;
    get('.fit-photo').hidden=false;
    note.textContent=notice;
  }
  input.addEventListener('change',async()=>{
    const file=input.files?.[0];
    if(!file)return;
    input.value='';
    const ticket=++serial;
    note.textContent='Opening on this device…';
    let bmp;
    try{
      bmp=await readPhoto(file);
      if(ticket!==serial||!modal.open)return;
      const w=bmp.naturalWidth||bmp.width,h=bmp.naturalHeight||bmp.height;
      const scale=Math.min(1,1440/Math.max(w,h));
      image.width=Math.max(1,Math.round(w*scale));
      image.height=Math.max(1,Math.round(h*scale));
      image.getContext('2d').drawImage(bmp,0,0,image.width,image.height);
      get('.fit-blend').hidden=photo.hidden=false;
      get('.fit-photo').hidden=true;
      slider.value='55';blend();
      slider.focus({preventScroll:true});
      note.textContent='Slide to compare. Match the fingers by eye. Closing clears the photo.';
    }catch(err){
      if(ticket===serial&&modal.open)note.textContent=err.message||'Choose a different photo.';
    }finally{bmp?.close?.();}
  });
  slider.addEventListener('input',blend);
  stage.addEventListener('pointerdown',ev=>{
    if(!ev.isPrimary||ev.button!==0||drag)return;
    drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,yaw,pitch};
    stage.setPointerCapture(ev.pointerId);
  });
  stage.addEventListener('pointermove',ev=>{
    if(drag?.id!==ev.pointerId)return;
    yaw=drag.yaw+draft.side*(ev.clientX-drag.x)*Math.PI*2/stage.clientWidth;
    const offset=marks ? .29 : .225;
    pitch=clamp(drag.pitch+(ev.clientY-drag.y)*2/stage.clientHeight,offset-.68,offset+.6);
    redraw();
  });
  stage.addEventListener('lostpointercapture',()=>{drag=null;});
  modal.addEventListener('click',ev=>{
    const button=ev.target.closest('button');
    if(!button)return;
    if(button.dataset.page){
      modal.dataset.page=button.dataset.page;
      for(const opt of modal.querySelectorAll('[data-page]'))opt.setAttribute('aria-pressed',String(opt===button));
      return;
    }
    const field=button.closest('[data-fit]');
    if(field){
      if(saved){
        saved=false;key('save').textContent='Use this grip';
        get('.fit-foot').textContent='Match your grip by eye. Line and release still decide the throw.';
      }
      const name=field.dataset.fit;
      draft[name]=['side','fingers'].includes(name)?Number(button.dataset.value):button.dataset.value;
      refresh();return;
    }
    switch(button.dataset.do){
      case 'turn':yaw+=Math.PI/2;redraw();break;
      case 'home':yaw=pitch=0;redraw();break;
      case 'pins':
        marks=!marks;
        if(marks){yaw=pitch=0;}
        refresh();break;
      case 'pick':input.click();break;
      case 'flip':{
        const mirror=button.getAttribute('aria-pressed')!=='true';
        image.style.transform=mirror?'scaleX(-1)':'none';
        button.setAttribute('aria-pressed',String(mirror));break;
      }
      case 'remove':clearPhoto();key('pick').focus({preventScroll:true});break;
      case 'cancel':modal.close();break;
      case 'save':
        if(saved){modal.close();break;}
        if(save(holdSettings(draft))===false){
          get('.fit-foot').textContent='Grip applied for now. Check Player locker before leaving this device.';
          button.textContent='Close';
          saved=true;
          break;
        }
        saved=true;modal.close();break;
    }
  });
  const resize=new ResizeObserver(redraw);
  modal.addEventListener('close',()=>{
    clearPhoto();
    resize.disconnect();
    source.removeEventListener('webglcontextrestored',redraw);
    cancelAnimationFrame(frame);
    view.dispose();modal.remove();
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
    if(saved)afterSave?.();
  },{once:true});
  source.addEventListener('webglcontextrestored',redraw);
  modal.showModal();
  resize.observe(stage);
  refresh();
  const entry=get('.fit-pages').offsetWidth?'.fit-pages':'[data-fit=side]';
  get(entry+' [aria-pressed=true]').focus({preventScroll:true});
  return modal;
}
