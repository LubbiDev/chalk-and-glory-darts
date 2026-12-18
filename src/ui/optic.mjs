import {throughEye,bodyProfile} from '../game/footwork.mjs?v=183';
import {vaneProfile} from '../game/grouping.mjs?v=183';
import {boardIrradiance,kitFor} from '../render/board-kit.mjs?v=183';
import {BOARD_MM,R_DOUBLE_OUT,R_DOUBLE_IN,R_TREBLE_IN,R_TREBLE_OUT,R_INNER_BULL,R_OUTER_BULL} from '../engine.mjs?v=183';

function drawWires(lens,half,k,ax,ay,stock){
  // Same world coordinates as the scoring engine. Round pub wire and
  // thin tournament blades get different profiles, never different beds.
  lens.save();
  lens.translate(half-k*ax,half+k*ay);
  lens.scale(k,-k);lens.beginPath();
  const tau=Math.PI*2,round=stock==='pub'||stock==='local';
  for(const r of [R_INNER_BULL,R_OUTER_BULL,R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT]){
    lens.moveTo(r,0);lens.arc(0,0,r,0,tau);
  }
  for(let n=0;n<20;n++){
    const a=(n+.5)*tau/20,u=Math.sin(a),v=Math.cos(a);
    lens.moveTo(u*R_OUTER_BULL,v*R_OUTER_BULL);
    lens.lineTo(u*R_DOUBLE_OUT,v*R_DOUBLE_OUT);
  }
  lens.lineWidth=round?.0158:.006;
  lens.strokeStyle=round?'#817b6a':'#717578';lens.stroke();
  lens.lineWidth=round?.006:.003;
  lens.strokeStyle=round?'#ddd3b5':'#e2ecec';lens.stroke();
  lens.restore();
}

// The dial overlays misses from different beds. This separate, straight-on
// crop uses the actual board and world coordinates of the selected dart.
export function markDetail(canvas,face,edge,point){
  const {aim,landed,mm,hit}=point;
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const x=(aim.x+landed.x)/2,y=(aim.y+landed.y)/2;
  const px=Math.min(w,h)/Math.max(.44,(mm+13)*BOARD_MM);
  const unit=face.width/(edge*2),sw=w*unit/px,sh=h*unit/px;
  ctx.fillStyle='#081317';ctx.fillRect(0,0,w,h);
  ctx.drawImage(face,(edge+x)*unit-sw/2,(edge-y)*unit-sh/2,sw,sh,0,0,w,h);
  ctx.save();ctx.translate(0,(h-w)/2);
  drawWires(ctx,w/2,px,x,y,kitFor(document.body.dataset.ground));
  ctx.restore();
  const shade=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.65);
  shade.addColorStop(0,'#00150f0a');shade.addColorStop(1,'#000b12bd');
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
  const ax=w/2+(aim.x-x)*px,ay=h/2-(aim.y-y)*px;
  const lx=w-ax,ly=h-ay;
  const ink=(colour,t)=>{
    ctx.lineWidth=t+5;ctx.strokeStyle='#000d12ef';ctx.stroke();
    ctx.lineWidth=t;ctx.strokeStyle=colour;ctx.stroke();
  };
  ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(lx,ly);
  ctx.setLineDash([7,6]);ink('#f8d897',2);ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(ax-13,ay);ctx.lineTo(ax+13,ay);
  ctx.moveTo(ax,ay-13);ctx.lineTo(ax,ay+13);ink('#fff',4);
  ctx.beginPath();ctx.arc(lx,ly,13,0,Math.PI*2);ink(hit?'#7df7ce':'#ffb79f',4);
  ctx.beginPath();ctx.arc(lx,ly,3.5,0,Math.PI*2);ink('#fff5dc',2);
  ctx.fillStyle='#091010';ctx.fill();
}

// Let a thumb see the same bed that lifting will choose. This uses the
// active board and its actual wire geometry without copying a WebGL frame.
export function createTouchLens(panel,board,edge){
  const lens=document.createElement('canvas'),detail=document.createElement('span');
  const heading=document.createElement('b'),hint=document.createElement('span');
  const mark=document.createElement('span');
  mark.className='aim-mark';
  hint.className='sub';detail.append(heading,mark,hint);
  lens.width=lens.height=144;
  lens.setAttribute('aria-hidden','true');
  const ctx=lens.getContext('2d');
  let x,y,version=-1,g,mx,my;
  function place(clientX,clientY,space,aim){
    const w=window.innerWidth,h=window.innerHeight;
    let width=Math.min(aim?238:space?176:224,w-12);
    panel.classList.remove('narrow-sight');
    let left=clientX,top=clientY<132&&h>clientY+133?clientY+125:Math.max(80,clientY-50);
    if(space){
      // Keep the score and deck visible, including left-handed and Lab layouts.
      const {score,row,rail,pad,face}=space;
      const stacked=face||score.width>w*.58||rail.height;
      const low=face?face.top+6:stacked?(row||score).bottom+5:6;
      const high=(face?face.bottom:rail.height?rail.top:pad.width>w*.58&&pad.top>h*.45?pad.top:h)-5;
      const sides=stacked?[]:[score,pad].filter(r=>r.width&&r.width<w*.47);
      const inset=r=>r.left<w/2?r.right:w-r.left;
      const side=Math.max(0,...sides.map(inset))+4;
      const narrow=aim&&(face?face.width<width+10:!stacked&&w-2*side<width);
      if(narrow){width=204;panel.classList.add('narrow-sight')}
      const small=aim&&(narrow||high-low<272),short=aim&&high-low<232;
      panel.classList.toggle('compact-sight',!!small);
      panel.classList.toggle('short-sight',!!short);
      const height=aim?(short?64:small?88:108):74;
      if(!stacked){
        // Include the actual panel inset as well as its width. The
        // wings swap sides when the player is left-handed.
        const margin=Math.min(side,(w-width)/2);
        left=Math.max(margin+width/2,Math.min(w-margin-width/2,left));
      }
      if(face)left=Math.max(face.left+width/2+5,Math.min(face.right-width/2-5,left));
      // Put the sight across the board from the initial finger. A
      // correction towards the outer ring now moves away from the lens.
      // Stay anchored for the entire hold, even across a wire.
      const below=clientY-low<high-clientY&&!(face&&clientY-low>=height+105);
      const room=(below?high-clientY:clientY-low)-height;
      const gap=Math.min(aim?100:48,room);
      top=below?clientY+gap+height:clientY-gap;
      const old=space.prior;
      if(old&&Math.abs((1+old.x)*w/2-left)<width/2+10&&
          Math.abs((1-old.y)*h/2-top+height/2)<height/2+10){
        top=below?high:low+height;
      }
      top=Math.min(high,Math.max(low+height,top));
    }
    panel.style.left=Math.max(width/2+5,Math.min(w-width/2-5,left))+'px';
    panel.style.top=top+'px';
  }
  function inspect(pt,ring,name,action,clientX,clientY,aim,space){
    place(clientX,clientY,space,aim);
    if(!panel.contains(lens))panel.replaceChildren(lens,detail);
    panel.classList.add('with-lens');
    if(aim){
      const label=space.pick?'Your choice':aim.shifted?'Wire aim':ring==='25'?'Aim on ring':ring==='S'?'Your aim':'Aim at centre';
      if(mark.textContent!==label)mark.textContent=label;
    }
    if(heading.textContent!==name)heading.textContent=name;
    if(hint.textContent!==action)hint.textContent=action;
    const kit=kitFor(document.body.dataset.ground);
    if(x===pt.x&&y===pt.y&&version===board.version&&g===kit&&mx===aim?.x&&my===aim?.y)return;
    mx=aim?.x;my=aim?.y;
    x=pt.x;y=pt.y;version=board.version;g=kit;
    const face=board.image,half=lens.width/2,span=aim ? .30 : ring==='BULL'||ring==='25'?.25:.31;
    const scale=face.width/(edge*2),size=2*span*scale;
    ctx.fillStyle='#071719';ctx.fillRect(0,0,lens.width,lens.height);
    ctx.drawImage(face,(edge+x-span)*scale,(edge-y-span)*scale,size,size,0,0,lens.width,lens.height);
    drawWires(ctx,half,half/span,x,y,kit);
    ctx.save();ctx.translate(half,half);
    ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);
    for(let i=0;i<4;i++){
      ctx.moveTo(15,0);ctx.lineTo(26,0);ctx.rotate(Math.PI/2);
    }
    ctx.strokeStyle='#02130e';ctx.lineWidth=7;ctx.stroke();
    ctx.strokeStyle=aim?'#fff':'#fff3c4';ctx.lineWidth=3;ctx.stroke();
    if(aim){
      const k=half/span;
      ctx.beginPath();
      ctx.arc((aim.x-x)*k,(y-aim.y)*k,5.5,0,Math.PI*2);
      ctx.lineWidth=3;ctx.strokeStyle='#190e03';ctx.stroke();
      ctx.fillStyle='#ffcd5b';ctx.fill();
    }
    ctx.restore();
  }
  inspect.place=place;
  return inspect;
}

// Live aiming always uses the board’s own sisal canvas. A public recap
// can replace that still with a single exposure of the same 3D scene.
export function createOptic(panel,board,edge,landing) {
  const canvas=panel.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const label=panel.querySelector('b');
  const heading=panel.querySelector('div>span');
  const caption=panel.querySelector('footer').lastChild;
  const feel=panel.querySelector('.optic-feel span'), note=panel.querySelector('.optic-feel em');
  const legend=panel.querySelector('footer i');
  // Cache the backing at the selected bed. Repaint only when a visit
  // leaves a mark, the venue changes or the player picks a new target.
  const half=canvas.width/2;
  let span=.65,k=half/span;
  const crop=document.createElement('canvas'),wash=document.createElement('canvas');
  crop.width=crop.height=canvas.width;
  wash.width=wash.height=16;
  const lens=crop.getContext('2d'),filter=wash.getContext('2d');
  let version=-1,stock='',ax,ay;
  function focus(anchor,range=.65){
    const kind=kitFor(document.body.dataset.ground);
    if(anchor.x===ax&&anchor.y===ay&&board.version===version&&kind===stock&&range===span)return;
    span=range;k=half/span;
    ax=anchor.x;ay=anchor.y;version=board.version;stock=kind;
    panel.dataset.stock=stock;
    const face=board.image,sample=face.width/(2*edge),size=span*2*sample;
    lens.fillStyle='#041817';
    lens.fillRect(0,0,crop.width,crop.height);
    lens.drawImage(face,(edge+ax-span)*sample,(edge-ay-span)*sample,size,size,0,0,crop.width,crop.height);
    const light=boardIrradiance(stock),map=filter.createImageData(16,16);
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const rgb=light(ax+span*((x+.5)/8-1),ay+span*(1-(y+.5)/8)),p=(y*16+x)*4;
      for(let i=0;i<3;i++)map.data[p+i]=255*Math.pow(rgb[i],1/2.2)*[.895,.941,1][i];
      map.data[p+3]=255;
    }
    filter.putImageData(map,0,0);
    lens.save();
    lens.globalCompositeOperation='multiply';
    lens.drawImage(wash,0,0,crop.width,crop.height);
    if(stock==='stage'||stock==='county'){
      lens.globalCompositeOperation='screen';
      lens.fillStyle=stock==='stage'?'#3c779b1a':'#28497910';
      lens.fillRect(0,0,crop.width,crop.height);
    }
    lens.restore();
    drawWires(lens,half,k,ax,ay,stock);
  }
  const write=(el,s)=>{if(el.textContent!==s)el.textContent=s;};
  let group='',last=-Infinity,cached=null;
  return (now,anchor,code,drop,radius,zone,darts,flight,help,match=false,report=null)=>{
    if(!ctx||now-last<16||(!document.body.classList.contains('cabinet-view')&&!document.body.classList.contains('split-camera')&&!panel.classList.contains('optic-pass')))return;
    last=now;
    // A match has one moving sight. The other window is a still close-up
    // of the current target or a record of the *last* public impact.
    const key=match&&(report||anchor);
    if(key&&cached===key&&version===board.version&&stock===kitFor(document.body.dataset.ground))return;
    cached=key;
    const recap=match&&!!report;
    landing?.request(ctx,recap?report:null,darts);
    panel.classList.toggle('optic-last',recap);
    const number=panel.classList.contains('optic-between')?darts.length:0;
    write(heading,recap?(number?'Dart '+number:'Last dart'):match?'Target':'Board cam');
    write(label,recap?report.label:code);
    write(caption,recap?' '+report.short:match?' Aim point':' Group spread');
    // A made shot is a measurement, never a steer back to an obscured
    // target. Projected pixels are not millimetres on a tilted board.
    if(recap){
      const extra=report.adjust;
      const offset=Math.hypot(report.impact.x-report.mark.x,report.impact.y-report.mark.y)/BOARD_MM;
      const cause=extra==='Normal spread'||extra==='Pulse sway';
      panel.classList.toggle('optic-distance',!extra);
      write(feel,extra?(cause?'Cause':'Try'):'From aim');
      write(note,extra||offset.toFixed(1)+' mm');
    }else{write(feel,flight);write(note,help);}
    let range=.65;
    if(match){
      if(recap){
        anchor=report.mark;drop=report.impact;
        range=Math.max(.42,1.26*Math.hypot(drop.x-anchor.x,drop.y-anchor.y));
        zone=report.code===report.aim?'green':'amber';
      }else{drop=anchor;zone='amber';range=.43;}
    }
    focus(anchor,range);
    const x=half+(drop.x-anchor.x)*k;
    const y=half-(drop.y-anchor.y)*k;
    ctx.drawImage(crop,0,0);
    const line=(a,b,c,d)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();};
    const ring=(cx,cy,r)=>{ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);};
    ctx.strokeStyle='#09191b97';ctx.lineWidth=3;
    line(0,half,2*half,half);line(half,0,half,2*half);
    ctx.strokeStyle='#fffdda';ctx.lineWidth=1;
    for(let n=-4;n<=4;n++){
      line(half+n*34,half-6,half+n*34,half+6);
      line(half-6,half+n*34,half+6,half+n*34);
    }
    for (const dart of darts) {
      if(!dart.landed||dart.bounce||dart.ephemeral||dart.wireTink)continue;
      ring(half+(dart.end.x-anchor.x)*k,half-(dart.end.y-anchor.y)*k,8);
      ctx.fillStyle='#061016';ctx.fill();ctx.lineWidth=3;ctx.stroke();
    }
    const ink=zone==='green'?'#69ffc1':zone==='amber'?'#ffd566':'#ff864e';
    if(group!==ink){
      group=ink;
      legend.style.borderColor=ink;
    }
    if(match){
      // The white ring stays over the requested bed. A gold or mint pin
      // marks where the point landed, including the other side of a wire.
      ctx.lineCap='round';
      ctx.strokeStyle='#071413';ctx.lineWidth=13;ring(half,half,35);ctx.stroke();
      ctx.strokeStyle='#fff7de';ctx.lineWidth=6;ctx.stroke();
      if(recap){
        const t=Math.hypot(x-half,y-half);
        if(t>58){
          const dx=(x-half)/t,dy=(y-half)/t;
          ctx.strokeStyle='#041613';ctx.lineWidth=12;line(half+dx*39,half+dy*39,x,y);
          ctx.strokeStyle=ink;ctx.lineWidth=5;line(half+dx*39,half+dy*39,x,y);
        }
        ctx.fillStyle=ink;ctx.lineWidth=10;ctx.strokeStyle='#051b1b';ring(x,y,17);ctx.stroke();ctx.fill();
        ctx.fillStyle='#031210';ring(x,y,6);ctx.fill();
      }
      return;
    }
    ctx.strokeStyle='#00171d';ctx.lineWidth=8;
    ring(x,y,k*radius);ctx.stroke();
    ctx.fillStyle=ink+'44';ctx.fill();
    ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.stroke();
    ctx.lineWidth=5;ctx.strokeStyle='#021414';
    ring(x,y,5);ctx.stroke();ctx.fillStyle='#fff';ctx.fill();
  };
}

// One small canvas per position, drawn only when the player opens Move.
// Use the marked sisal and wire gauges from the current venue. In the
// close-up the ink dot goes *under* the flight so a hidden spot disappears.
const lieHalf=.356;
export function inLieWindow(dart,aim){
  // The projected spine is a straight line. Intersect each section with
  // the crop, expanded by the section radius and a small outline allowance.
  for(const side of [-1,0,1]){
    const ray=throughEye(dart,side);
    let start=ray(0);
    for(const [z,r] of [[1.03,.044],[1.46,.155]]){
      const end=ray(z),x=start.x-aim.x,y=start.y-aim.y;
      const dx=end.x-start.x,dy=end.y-start.y;
      const u=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy||1)));
      if(Math.hypot(x+u*dx,y+u*dy)<lieHalf+r)return true;
      start=end;
    }
  }
  return false;
}
// The learning windows can magnify the entire view, including the dart,
// ink and wires. A dot covered at match scale must stay covered here.
export function drawLie(canvas,board,edge,aim,darts,side,zoom=1){
  const ctx=canvas.getContext('2d'),half=canvas.width/2,span=lieHalf/zoom,k=half/lieHalf;
  const face=board.image,s=face.width/(2*edge),crop=2*span*s;
  ctx.fillStyle='#071719';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(face,(edge+aim.x-span)*s,(edge-aim.y-span)*s,crop,crop,0,0,canvas.width,canvas.height);
  drawWires(ctx,half,k*zoom,aim.x,aim.y,kitFor(document.body.dataset.ground));
  ctx.save();
  ctx.translate(half,half);
  ctx.scale(zoom,zoom);
  const ring=(r,stroke,width)=>{
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
  };
  ring(18,'#05181d',7);ring(18,'#fff6c9',3);
  ctx.fillStyle='#072222';ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fdcf61';ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fill();
  ctx.lineJoin='round';ctx.lineCap='round';
  for(const dart of darts){
    const ray=throughEye(dart,side);
    const point=(depth,u,v)=>{
      const p=ray(depth,u,v);
      return [(p.x-aim.x)*k,(aim.y-p.y)*k,p.scale];
    };
    const stroke=(a,b,colour,width)=>{
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
      ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke();
    };
    let a=point(0);
    for(const [z,r] of bodyProfile){
      const b=point(z),w=2*k*r*b[2];
      stroke(a,b,'#0b171d',w+2);stroke(a,b,z>.7?'#566676':'#afbec2',w);
      stroke(a,b,'#edf3f5',Math.max(1,w*.23));a=b;
    }
    // Show all four folds. The finish uses analyst colours to keep the
    // leading edge legible against both the red and the dark beds.
    const leaves=[[1,0],[0,1],[-1,0],[0,-1]];
    const polys=leaves.map(([u,v])=>vaneProfile.map(([z,r])=>point(z+1.03,r*u,r*v)));
    polys.sort((a,b)=>a[14][2]-b[14][2]);
    for(const [index,points] of polys.entries()){
      ctx.beginPath();
      for(const [x,y] of points)ctx.lineTo(x,y);
      ctx.closePath();
      ctx.fillStyle=['#392227','#733239','#9b3331','#c9493a'][index];ctx.fill();
      ctx.lineWidth=4;ctx.strokeStyle='#241b1a';ctx.stroke();
      ctx.lineWidth=1.7;ctx.strokeStyle='#ffe296';ctx.stroke();
    }
  }
  ctx.restore();
}
