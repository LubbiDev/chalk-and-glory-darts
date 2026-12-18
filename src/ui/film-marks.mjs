// Transparent overlay only. Marks live here until the clip is cleared.
// The player owns both clocks and the video elements.
import {contentBox,normalPoint,viewPoint,angleAt,comparePoints} from '../game/film-geometry.mjs?v=183';

const mint='#65ffd0',gold='#ffda74',ink='#05271f',keys=['a','b'];
const singlePoint=tool=>tool==='head'||tool==='point';
const centre=()=>({x:.5,y:.5});
const clamp=x=>Math.max(0,Math.min(1,x));
const sameShape=(a,b)=>Math.abs((a.width/a.height)/(b.width/b.height)-1)<.01;
const stamp=clip=>{
  if(clip?.status!=='ready'||clip.seeking||!Number.isFinite(clip.width)||!Number.isFinite(clip.height)||
    clip.width<=0||clip.height<=0)return null;
  const ms=clip.displayMs??clip.timeMs;
  return Number.isFinite(ms)&&ms>=0?Math.round(ms*1000):null;
};
function release(f){
  const {drag,canvas}=f;
  f.drag=f.cursor=null;
  if(drag&&canvas.hasPointerCapture?.(drag.id))canvas.releasePointerCapture(drag.id);
}

function describe(tool,frames,state){
  if(tool==='off')return ['','Choose a tool to mark a still.'];
  if(state.playing)return ['','Pause to mark the picture.'];
  const ready=frames.filter(f=>f.time!=null);
  if(!ready.length)return ['',frames.some(f=>f.clip?.seeking)?'Wait for the picture to settle.':'Choose a clip to mark.'];
  const active=ready.filter(f=>f.points.length);
  const first=ready.find(f=>f.key===state.selected)||ready[0];
  if(singlePoint(tool)){
    if(active.length<2){
      const next=active.length?ready.find(f=>!f.points.length):first;
      return [active.length?active[0].label+' marked':'',next?(tool==='head'?'Tap the ear in ':'Tap the elbow in ')+next.label+'.':'Tap again to move the dot.'];
    }
    const [a,b]=active,{width,height}=a.clip;
    if(!sameShape(a.clip,b.clip))return ['Different picture shapes','Match the framing to compare positions.'];
    const {dx,dy}=comparePoints(a.points[0],b.points[0],width,height);
    const shift=(d,text)=>Math.abs(d)<.5?'':Math.round(Math.abs(d))+'% '+text;
    const delta=[shift(dx,dx<0?'left':'right'),shift(dy,dy<0?'higher':'lower')].filter(Boolean);
    return [delta.length?'B · '+delta.join(' · '):'A and B line up within 1%.','Compare the same framing. Percentages use picture width and height.'];
  }
  const done=ready.filter(f=>f.points.length===3);
  const summary=done.map(f=>f.label+' '+Math.round(angleAt(...f.points,f.clip.width,f.clip.height))+'°').join(' · ');
  const next=ready.find(f=>f.points.length>0&&f.points.length<3)||
    (first.points.length<3?first:ready.find(f=>!f.points.length));
  const instruction=next?'Mark the '+['shoulder','elbow','wrist'][next.points.length]+' in '+next.label+'.':'Move a dot to adjust the angle.';
  return [summary?'On screen · '+summary:'',instruction];
}

// Dark keylines keep the marks separate from both a shirt and a bright wall.
function draw(f,peer,tool){
  const {g,box,points,key,cursor}=f,accent=key==='a'?mint:gold;
  const local=p=>viewPoint(box,p);
  const line=(colour,width)=>{
    g.strokeStyle=ink;g.lineWidth=width+3;g.stroke();
    g.strokeStyle=colour;g.lineWidth=width;g.stroke();
  };
  const ring=(p,r,colour)=>{
    g.beginPath();g.arc(p.x,p.y,r,0,Math.PI*2);line(colour,2);
  };
  const pts=points.map(local);
  if(f.drag&&cursor)pts[f.drag.index]=local(cursor);
  g.save();
  g.beginPath();g.rect(box.x,box.y,box.w,box.h);g.clip();
  g.lineCap=g.lineJoin='round';
  if(singlePoint(tool)&&key==='b'&&pts.length&&peer.points.length&&sameShape(f.clip,peer.clip)){
    const a=local(peer.points[0]),b=pts[0];
    if(Math.hypot(a.x-b.x,a.y-b.y)>14){
      g.setLineDash([3,5]);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);line(mint,1.5);
      g.setLineDash([]);ring(a,4,mint);
    }
  }
  if(pts.length>1){
    const [a,b,c]=pts;
    g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);
    if(c)g.lineTo(c.x,c.y);
    line(accent,2);
    if(c){
      const r=Math.min(23,.4*Math.hypot(a.x-b.x,a.y-b.y),.4*Math.hypot(c.x-b.x,c.y-b.y));
      const start=Math.atan2(a.y-b.y,a.x-b.x),end=Math.atan2(c.y-b.y,c.x-b.x);
      if(r>9){
        g.beginPath();g.arc(b.x,b.y,r,start,end,Math.sin(end-start)<0);line('#fff8e9',1.5);
      }
    }
  }
  pts.forEach((p,i)=>ring(p,singlePoint(tool)||i===1?6:4,accent));
  if(cursor){
    const p=local(cursor);
    g.beginPath();
    for(const d of [-1,1]){
      g.moveTo(p.x+3*d,p.y);g.lineTo(p.x+12*d,p.y);
      g.moveTo(p.x,p.y+3*d);g.lineTo(p.x,p.y+12*d);
    }
    line('#fff',1.5);
  }
  g.restore();
}

export function createFilmMarks({a,b,read,onChange=()=>{}}){
  if(!a||!b||a===b||typeof read!=='function')throw new TypeError('Provide two overlays and a film reader.');
  const host=a.ownerDocument?.defaultView||globalThis;
  const frames=[a,b].map((canvas,i)=>({
    key:keys[i],label:keys[i].toUpperCase(),canvas,g:canvas.getContext('2d'),
    tab:canvas.getAttribute('tabindex'),labelled:canvas.hasAttribute('aria-label')||canvas.hasAttribute('aria-labelledby'),
    width:canvas.width,height:canvas.height,
    styles:{touchAction:canvas.style.touchAction,cursor:canvas.style.cursor,pointerEvents:canvas.style.pointerEvents}
  }));
  const history=[],off=[];
  let tool='off',closed=false,notice='',report;
  const observer=host.ResizeObserver?new host.ResizeObserver(paint):null;
  function last(key){
    const time=frames[key==='a'?0:1].time;
    if(time==null||tool==='off')return -1;
    for(let i=history.length-1;i>=0;i--){
      const item=history[i];
      if(item.tool===tool&&item.key===key&&item.time===time)return i;
    }
    return -1;
  }
  function changed(){notice='';paint();onChange(report);return true;}
  function clear(key){
    if(closed||(key!=null&&!keys.includes(key)))return false;
    const count=history.length;
    for(const f of frames)if(!key||f.key===key)release(f);
    for(let i=history.length-1;i>=0;i--)if(!key||history[i].key===key)history.splice(i,1);
    if(!notice&&history.length===count){paint();return true;}
    return changed();
  }
  function undo(key){
    if(closed||(key!=null&&!keys.includes(key)))return false;
    paint();
    const i=key?last(key):Math.max(last('a'),last('b'));
    if(i<0)return false;
    for(const f of frames)if(f.drag&&f.key===history[i].key)release(f);
    history.splice(i,1);
    return changed();
  }
  function setTool(value){
    if(closed||!['off','point','head','angle'].includes(value))return false;
    if(value===tool)return true;
    tool=value;
    for(const f of frames)release(f);
    return changed();
  }
  function place(f,p,index){
    if(!notice&&p.x===f.points[index]?.x&&p.y===f.points[index].y){paint();return;}
    const points=singlePoint(tool)?[p]:f.points.slice();
    if(tool==='angle'){
      points[index]=p;
      const [a,b,c=a]=points;
      if(b&&angleAt(a,b,c,f.clip.width,f.clip.height)==null){
        notice='Those marks are too close. Try again.';paint();onChange(report);return;
      }
    }
    history.push({key:f.key,time:f.time,tool,points});
    changed();
  }
  function paint(){
    if(closed)return;
    const state=read();
    if(state.closed){close();return;}
    for(const f of frames){
      const clip=state[f.key],time=state.playing?null:stamp(clip);
      if(f.time!==time){release(f);notice='';}
      f.clip=clip;f.time=time;f.points=history[last(f.key)]?.points||[];
    }
    for(const f of frames){
      const {canvas,g,time,clip}=f;
      const rect=time!=null&&tool!=='off'&&g?canvas.getBoundingClientRect():null;
      const box=rect?contentBox(rect.width,rect.height,clip.width,clip.height):null;
      if(f.drag&&(!box||rect.width!==f.rect.width||rect.height!==f.rect.height))release(f);
      f.box=box;f.rect=rect;
      if(f.active!==!!box){
        f.active=!!box;canvas.tabIndex=box?0:-1;
        canvas.style.pointerEvents=box?'auto':'none';canvas.style.touchAction=box?'pinch-zoom':'auto';
        canvas.style.cursor=box?'crosshair':'';
        if(!f.labelled)canvas.setAttribute('aria-label','Clip '+f.label+'. Move with arrows, Shift for larger steps. Enter marks. Backspace undoes.');
      }
      if(f.painted){g.clearRect(0,0,f.w,f.h);f.painted=false;}
      if(!box||(!f.points.length&&!f.cursor))continue;
      const ratio=Math.min(2,host.devicePixelRatio||1,4096/Math.max(rect.width,rect.height),
        Math.sqrt(2400000/(rect.width*rect.height)));
      const w=Math.max(1,Math.round(rect.width*ratio)),h=Math.max(1,Math.round(rect.height*ratio));
      if(canvas.width!==w)canvas.width=w;
      if(canvas.height!==h)canvas.height=h;
      f.w=rect.width;f.h=rect.height;
      g.setTransform(w/f.w,0,0,h/f.h,0,0);
      draw(f,frames[1-frames.indexOf(f)],tool);f.painted=true;
    }
    const [summary,action]=describe(tool,frames,state);
    const pair=!state.playing&&tool!=='off'&&frames.every(f=>f.time!==null&&f.points.length===(tool==='angle'?3:1))&&
      sameShape(frames[0].clip,frames[1].clip);
    report=Object.freeze({tool,summary,pair,action:notice||action,canUndo:frames.some(f=>f.points.length>0),canClear:!!history.length});
    return report;
  }
  // Use the pressed dot when dragging a finished angle. Keyboard movement
  // can reposition the nearest dot with Enter. Ignore every tap in the bars.
  function target(f,p){
    if(singlePoint(tool))return 0;
    if(f.points.length<3)return f.points.length;
    const d=f.points.map(q=>Math.hypot((q.x-p.x)*f.box.w,(q.y-p.y)*f.box.h));
    return d.indexOf(Math.min(...d));
  }
  function input(f){
    const {canvas}=f;
    const listen=(name,fn)=>{
      canvas.addEventListener(name,fn);
      off.push(()=>canvas.removeEventListener(name,fn));
    };
    const at=e=>f.box&&normalPoint(f.box,{x:e.clientX-f.rect.left,y:e.clientY-f.rect.top});
    function cancel(){
      if(f.drag||f.cursor){release(f);paint();}
    }
    listen('pointerdown',e=>{
      if(e.button!==0||e.isPrimary===false||f.drag)return;
      paint();
      const p=at(e);
      if(!p)return;
      e.preventDefault();
      try{canvas.setPointerCapture?.(e.pointerId);}catch{}
      f.drag={id:e.pointerId,index:target(f,p)};f.cursor=p;
      canvas.focus?.({preventScroll:true});paint();
    });
    listen('pointermove',e=>{
      if(f.drag&&e.pointerId===f.drag.id){f.cursor=at(e);paint();}
    });
    listen('pointerup',e=>{
      paint();
      if(!f.drag||f.drag.id!==e.pointerId)return;
      const p=at(e),{index}=f.drag;
      release(f);
      if(p)place(f,p,index);
      else paint();
    });
    for(const name of ['pointercancel','lostpointercapture'])listen(name,e=>{
      if(f.drag&&f.drag.id===e.pointerId)cancel();
    });
    listen('click',e=>{
      if(!f.active)return;
      e.stopPropagation();
      // A tap also generates click. Only use it on older touch browsers.
      if(!host.PointerEvent){
        paint();const p=at(e);
        if(p)place(f,p,target(f,p));
      }
    });
    const aim=()=>f.points[1]||f.points[0]||centre();
    listen('focus',()=>{if(f.active&&!f.drag){f.cursor=aim();paint();}});
    listen('blur',cancel);
    listen('keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||f.drag)return;
      paint();
      if(!f.box||!['Enter',' ','Backspace','Home','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
      e.stopPropagation();e.preventDefault();
      if(e.key==='Backspace'){if(!e.repeat)undo(f.key);return;}
      const p=f.cursor||aim(),step=e.shiftKey?10:1;
      if(e.key==='Enter'||e.key===' '){
        if(!e.repeat)place(f,p,target(f,p));
        return;
      }
      const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
      const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
      f.cursor=e.key==='Home'?centre():{x:clamp(p.x+dx*step/f.box.w),y:clamp(p.y+dy*step/f.box.h)};
      paint();
    });
  }
  function close(){
    if(closed)return false;
    closed=true;history.length=0;observer?.disconnect();
    host.removeEventListener?.('resize',paint);
    for(const remove of off)remove();
    for(const f of frames){
      const {canvas}=f;
      if(f.painted)f.g.clearRect(0,0,f.w,f.h);
      release(f);
      f.clip=f.box=f.rect=null;f.points=[];
      canvas.width=f.width;canvas.height=f.height;
      if(f.tab==null)canvas.removeAttribute('tabindex');
      else canvas.setAttribute('tabindex',f.tab);
      if(!f.labelled)canvas.removeAttribute('aria-label');
      Object.assign(canvas.style,f.styles);
    }
    report=Object.freeze({tool:'off',summary:'',action:'',canUndo:false,canClear:false});
    return true;
  }
  for(const f of frames){input(f);observer?.observe(f.canvas);}
  host.addEventListener?.('resize',paint);
  paint();
  return {paint,setTool,undo,clear,close,get report(){return report;}};
}
