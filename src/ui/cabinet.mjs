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
