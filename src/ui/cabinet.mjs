// Fit the two instruments over the actual cabinet doors. Use the neutral
// camera on resize, so breathing, impact kicks and replays never move a key.
export function fitCabinet(camera, position, look, door, width, height, phoneLandscape) {
  const root = document.body;
  const wide = width >= 1080 && height >= 541 && width >= height*.95 && !phoneLandscape;
  root.classList.toggle('cabinet-view',wide);
  if (!wide) return;
  const lens = camera.clone();
  if(lens.view?.enabled)lens.clearViewOffset();
  lens.position.copy(position);
  lens.fov=37;
  lens.lookAt(look);
  lens.updateMatrixWorld();
  lens.updateProjectionMatrix();
  door.updateWorldMatrix(true,false);
  const {width:w,height:h}=door.geometry.parameters;
  const corner=(x,y)=>look.clone().set(x*w/2,y*h/2,0).applyMatrix4(door.matrixWorld).project(lens);
  const inner=corner(-1,1), outer=corner(1,1), bottom=corner(1,-1);
  const inside=width*.5*inner.x, outside=width*.5*outer.x;
  const top=height*.5*(1-outer.y), base=height*.5*(1-bottom.y);
  const size=Math.round(Math.min(width*.5-inside+2,Math.max(272,outside-inside+26),414));
  const centre=Math.round(Math.min(width*.5-10-size/2,Math.max(inside+size/2-12,(outside+inside)/2)));
  const tall=Math.round(Math.min(height-165,Math.max(356,base-top+12),656));
  const mid=Math.round(Math.min(height-48-tall/2,Math.max(111+tall/2,(top+base)/2)));
  root.classList.toggle('tight-wings',width*.5-centre-size/2<119);
  for(const [name,value] of Object.entries({size,centre,tall,mid})){
    root.style.setProperty('--wing-'+name,value+'px');
  }
}

// Point the foreground dart along a tangent outside the entire number ring.
// Use the actual projection after the phone solver has moved the camera.
export function placeHand(out, camera, radius, width, height, side, bedX, portrait, deckTop, pull, lift, cabinet){
  out.set(0,0,0).project(camera);
  const cx=out.x*width*.5, cy=out.y*height*.5;
  const r=height*.5*radius*camera.projectionMatrix.elements[5]/camera.position.z;
  // Both door instruments stay in front of the 3D scene. Hold the dart
  // below their inside corners so it never disappears behind a button.
  if(cabinet){
    const y=r*(.886+pull*.052-lift*.024);
    const dx=r*(.614+.046*side*bedX);
    return out.set((cx+side*dx)*2/width,(cy-y)*2/height,.5);
  }
  const offset=Math.min(r*.92,Math.max(r*.49,r*(portrait?.70:.78)+pull*r*.09-lift*r*.055));
  const y=portrait ? Math.min(offset,deckTop-height*.5+cy-Math.min(65,r*.39)) : offset;
  const dx=Math.max(.57*r,Math.sqrt(Math.max(0,1.18*r*r-y*y)))+r*(.07+.034*side*bedX);
  return out.set((cx+side*dx)*2/width,(cy-y)*2/height,.5);
}

// Independent of the height of the question, one reserved circle runs
// from the first selection to the last answer. The wide view keeps both
// the score and the release controls completely outside the number ring.
export function laneFrame(w,h){
  const gap=Math.round(Math.min(44,Math.max(12,h*.029)));
  const footer=Math.max(50,Math.min(h*.08,96));
  const minimum=Math.max(245,Math.min(w*.2,325));
  const diameter=Math.floor(Math.min(h-footer-2.52*gap,w-2*(minimum+2*gap)));
  const side=Math.floor(Math.min(458,(w-diameter)*.5-2*gap));
  const x=(w-diameter)*.5-gap-side;
  const y=(h-footer*.7)*.5;
  // The camera ends within the palm. On a tall or shallow layout,
  // keep the foreground dart but never leave a floating wrist above the rail.
  const grip=2*(h-y)/diameter<1.31&&h>=600;
  return {w,h,gap,diameter,side,x,y,footer,grip};
}
export function applyFrame(frame){
  const {x,side,gap,diameter,footer}=frame;
  for(const [key,value] of Object.entries({x,side,gap,diameter,footer})){
    document.body.style.setProperty('--lane-'+key,value+'px');
  }
}

// A compact match has to work on both sides of an actual phone notch.
// Size the keys and the playing surface together so the number ring is
// always inside the free rectangle, including during a change of maths task.
export function pocketFrame(w,h,edge=0,top=0,base=0){
  const gap=Math.max(4,Math.min(14,Math.round(h*.015)));
  const margin=Math.max(gap,edge);
  const cap=Math.max(136,Math.floor((w-2*margin-212)/2)-gap);
  const side=Math.min(cap,Math.max(154,Math.min(312,Math.round(w*.257))));
  const x=margin;
  const footer=Math.max(34,Math.min(h*.096,55))+base;
  const diameter=Math.floor(Math.min(w-2*(side+margin+gap),h-top-footer-2*gap));
  return {w,h,gap,side,x,footer,diameter,y:(h+top-footer)/2};
}
export function fitPocket(w,h){
  const style=getComputedStyle(document.body);
  const inset=edge=>parseFloat(style.getPropertyValue('--cut-'+edge))||0;
  const frame=pocketFrame(w,h,Math.max(inset('left'),inset('right')),inset('top'),inset('bottom'));
  applyFrame(frame);
  return frame;
}

// Both cameras share the space above the result. The measured top edge
// varies with translated text, caption size, set scores and safe areas.
// Use offsetTop so the animated arrival of the title can't move the dart.
let endView;
export function resultFrame(w,h) {
  if (!endView) {
    const out=document.getElementById('leg-out');
    endView={out};
    const observer=new ResizeObserver(()=>{endView.frame=null;});
    observer.observe(out);
    observer.observe(document.getElementById('leg-scene'));
  }
  if (endView.frame && endView.w===w && endView.h===h) return endView.frame;
  const portrait=w/h<1.18, left=Math.max(9,Math.round(w*.032));
  const top=Math.max(7,Math.min(21,Math.round(h*.018)));
  const width=portrait?w-2*left:Math.min(w*.52,Math.max(314,.86*h),760);
  const outTop=endView.out.offsetTop;
  const room=Math.floor(Math.min(Math.max(52,Math.min(outTop*.407-top,.19*h,190)),outTop-top-38));
  const centre=(top+Math.max(0,room)+outTop)/2;
  // On tall layouts the opponent comes in below the board at 49%.
  const contactY=Math.round(w/h<=1.16?Math.min(centre,endView.out.parentElement.clientHeight*.42):centre);
  endView.w=w;endView.h=h;
  return endView.frame={left,top,width,room,contactY};
}

// Use reported display regions, never a phone model or a guessed hinge.
// The board and the throw pad each get a complete, touchable surface.
export function splitFrame(segments,w,h,leftHanded=false) {
  if(segments?.length!==2)return null;
  const [a,b]=Array.from(segments).sort((a,b)=>a.left-b.left||a.top-b.top);
  const across=a.right<=b.left+1 && Math.abs(a.top-b.top)<2;
  const down=a.bottom<=b.top+1 && Math.abs(a.left-b.left)<2;
  if(!across&&!down)return null;
  if([a,b].some(r=>!Number.isFinite(r.left+r.top+r.width+r.height) ||
    r.width<314 || r.height<280 || r.left<0 || r.top<0 || r.right>w+2 || r.bottom>h+2))return null;
  const [face,tray]=across&&leftHanded?[b,a]:[a,b];
  if(tray.height<386)return null;
  const mode=across?'book':'table';
  const key=[mode,face.left,face.top,face.width,face.height,tray.left,tray.top,tray.width,tray.height].join('/');
  return {mode,key,face,tray};
}

export function placeSplit(frame){
  const body=document.body;
  body.classList.toggle('tiny-cover',frame?.mode==='cover'&&frame.face.height<193);
  body.classList.toggle('split-camera',!!frame&&frame.tray.height>=650);
  if(!frame){
    delete body.dataset.split;
    return;
  }
  const {mode,face,tray}=frame;
  body.dataset.split=mode;
  if(mode==='cover'){
    body.style.setProperty('--cover-x',frame.scoreX+'px');
    body.style.setProperty('--cover-side',frame.side+'px');
    body.style.setProperty('--cover-pad',frame.pad+'px');
  }
  body.style.setProperty('--tray-foot',frame.foot+'px');
  for(const [name,r] of Object.entries({face,tray})){
    for(const edge of ['left','top','width','height']){
      body.style.setProperty('--'+name+'-'+edge,r[edge]+'px');
    }
  }
}


// Read the same physical margins as the HUD. A cutout is only on an
// outside edge, so intersect each leaf separately. In particular the gap
// at a hinge is not a second status bar.
function fitLeaves(frame,w,h){
  if(!frame)return null;
  const style=getComputedStyle(document.body);
  const inset=side=>parseFloat(style.getPropertyValue('--screen-'+side))||0;
  const clip=r=>{
    const x=Math.max(inset('left'),r.left),y=Math.max(inset('top'),r.top);
    const right=Math.min(w-inset('right'),r.right),bottom=Math.min(h-inset('bottom'),r.bottom);
    return new window.DOMRect(x,y,right-x,bottom-y);
  };
  const face=clip(frame.face),tray=clip(frame.tray);
  if(face.width<260||face.height<232||tray.width<292||tray.height<360)return null;
  const foot=h-tray.bottom;
  const key=[frame.mode,face.x,face.y,face.width,face.height,tray.x,tray.y,tray.width,tray.height,foot].join('/');
  return {mode:frame.mode,face,tray,foot,key};
}

// On a short cover screen, stack scores beside the board and leave
// the full width below for the pull. Reuse the handed camera fitting.
function coverFrame(w,h,left){
  if(w<310||w>=510||h<335||h>605)return null;
  const full=new window.DOMRect(0,0,w,h);
  const frame=fitLeaves({mode:'cover',face:full,tray:full},w,h);
  if(!frame)return null;
  const r=frame.tray;
  if(r.height>Math.min(525,r.width+140))return null;
  const side=Math.max(152,Math.min(186,Math.round(r.width*.43)));
  const pad=Math.round(Math.max(176,Math.min(196,r.height*.42)));
  const face=new window.DOMRect(r.left+(left?side:0),r.top,r.width-side,r.height-pad-56);
  const scoreX=left?r.left+4:face.right+2;
  return {...frame,key:frame.key+'/'+face.x,face,side,scoreX,pad};
}

// The device can report its hinge in CSS pixels. Where that information
// is unavailable, offer an equal split and remember it on this device.
// A preference for a particular screen must not travel with a player save.
export function createBoardLayout(key,change) {
  const names={auto:'Auto',book:'Book',table:'Tabletop'};
  let choice='auto';
  try{
    const saved=localStorage.getItem(key);
    if(saved==='book'||saved==='table')choice=saved;
  }catch{/* Session-only when storage is unavailable. */}
  const option=(mode,w,h,left)=>{
    if(mode==='auto')return null;
    const x=mode==='book'?Math.floor(w/2):0,y=x?0:Math.floor(h/2);
    if(!x&&h<810 || x&&h<438)return null;
    return fitLeaves(splitFrame([new window.DOMRect(0,0,x||w,y||h),new window.DOMRect(x,y,w-x,h-y)],w,h,left),w,h);
  };
  function read(w,h,left){
    return fitLeaves(splitFrame(window.viewport?.segments,w,h,left),w,h)||option(choice,w,h,left)||coverFrame(w,h,left);
  }
  function sync(){
    const w=window.innerWidth,h=window.innerHeight;
    for(const el of document.querySelectorAll('[data-board-layout]')){
      const sensed=fitLeaves(splitFrame(window.viewport?.segments,w,h),w,h);
      const book=!!option('book',w,h),table=!!option('table',w,h);
      el.hidden=choice==='auto'&&!sensed&&!book&&!table;
      if(el.hidden)continue;
      const select=el.querySelector('select');
      select.value=choice;
      select.hidden=!!sensed;
      select.options[1].disabled=!book;
      select.options[2].disabled=!table;
      el.querySelector('span').textContent=sensed?
        'The board and throw pad follow the fold during play.':
        choice!=='auto'&&!option(choice,w,h)?
        'Using Auto until there’s room for '+names[choice]+'.':
        choice==='book'?'The pad goes on your throwing side. The board goes opposite.':
        choice==='table'?'Stand the top half upright. Use the lower half to throw.':
        book&&table?'For matches and practice. Choose a board beside or above the throw pad.':
        book?'Try Book to put the board beside the throw pad.':'Try Tabletop to keep the board above the fold.';
      select.onchange=()=>{
        choice=select.value;
        try{localStorage.setItem(key,choice);}catch{/* Still works for this visit. */}
        change();
      };
    }
  }
  const control=`<label data-board-layout hidden>
          <strong>Board &amp; throw pad</strong>
          <select aria-label="Board and throw pad layout">
            <option value="auto">Auto</option><option value="book">Book</option><option value="table">Tabletop</option>
          </select>
          <span></span>
        </label>`;
  return {read,sync,control};
}
