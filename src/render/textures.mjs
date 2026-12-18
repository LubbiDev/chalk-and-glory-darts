import * as THREE from '../../vendor/three/three.module.min.mjs?v=183';
import {paintNumbers} from './number-ring.mjs?v=183';
import {
  R_INNER_BULL, R_OUTER_BULL, R_TREBLE_IN, R_TREBLE_OUT, R_DOUBLE_IN, R_DOUBLE_OUT, R_BOARD_EDGE,
} from '../engine.mjs?v=183';

// Mobile-safe CPU-backed 2D canvas context: avoids Android Chrome GPU Skia surface eviction
// (which silently wipes hardware-accelerated 2D canvases to transparent black on memory trim or resume!).
export function getSafe2DContext(canvas) {
  if (!canvas) return null;
  try {
    return canvas.getContext('2d', { willReadFrequently: true }) || canvas.getContext('2d');
  } catch (_) {
    return canvas.getContext('2d');
  }
}

const _proceduralTextures = [];

export function verifyCanvasNonBlank(canvas, probePts = null) {
  if (!canvas || !canvas.width || !canvas.height) return false;
  try {
    const ctx = getSafe2DContext(canvas);
    if (!ctx) return false;
    const w = canvas.width, h = canvas.height;
    const pts = probePts && probePts.length
      ? probePts
      : [
          [Math.floor(w * 0.5), Math.floor(h * 0.5)],
          [Math.floor(w * 0.25), Math.floor(h * 0.25)],
          [Math.floor(w * 0.75), Math.floor(h * 0.75)],
        ];
    for (const [px, py] of pts) {
      const x = Math.max(0, Math.min(w - 1, px));
      const y = Math.max(0, Math.min(h - 1, py));
      const d = ctx.getImageData(x, y, 1, 1).data;
      if (d[3] > 0 && (d[0] + d[1] + d[2]) > 6) return true;
    }
    return false;
  } catch (_) {
    return true;
  }
}

export function registerProceduralTexture(tex, canvas, redraw, probePts = null) {
  const entry = { tex, canvas, redraw, probePts };
  _proceduralTextures.push(entry);
  if (canvas && typeof canvas.addEventListener === 'function') {
    canvas.addEventListener('contextlost', (e) => {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
    });
    canvas.addEventListener('contextrestored', () => {
      try { redraw(); } catch (_) {}
      tex.needsUpdate = true;
    });
  }
  return tex;
}

export function recoverAllProceduralTextures({ forceRedraw = false } = {}) {
  let redrawn = 0;
  for (const entry of _proceduralTextures) {
    const needsDraw = forceRedraw || !verifyCanvasNonBlank(entry.canvas, entry.probePts);
    if (needsDraw) {
      try {
        entry.redraw();
        redrawn += 1;
      } catch (_) {}
    }
    entry.tex.needsUpdate = true;
  }
  return { total: _proceduralTextures.length, redrawn };
}

function roughCell(n) {
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296-.5;
}

// An interpolated strip per scale lets us shade every fibre without
// retaining multiple full-sized noise images, even on a 2K board.
function grainStrip(size,pitch,seed) {
  const stride=Math.ceil(size/pitch)+2;
  const noise=new Float32Array(stride*stride);
  for(let i=0;i<noise.length;i++)noise[i]=roughCell(seed+i*419771);
  const row=new Float32Array(size);
  const weights=Float32Array.from({length:pitch},(_,i)=>{
    const t=i/pitch;
    return t*t*(3-2*t);
  });
  return y=>{
    const offset=Math.floor(y/pitch)*stride,v=weights[y%pitch];
    for(let x=0;x<size;x+=pitch){
      const j=offset+x/pitch;
      const a=noise[j]*(1-v)+noise[j+stride]*v;
      const b=noise[j+1]*(1-v)+noise[j+1+stride]*v;
      const end=Math.min(pitch,size-x);
      for(let i=0;i<end;i++)row[x+i]=a+(b-a)*weights[i];
    }
    return row;
  };
}

function toneSisal(ctx,size,half,scale,tour){
  const k=size/2048;
  const tuft=grainStrip(size,4*k,15307),bunch=grainStrip(size,18*k,57131);
  const bale=grainStrip(size,86*k,38583),dye=grainStrip(size,248*k,87354);
  const image=ctx.getImageData(0,0,size,size),rgb=image.data;
  const inPlay=(R_DOUBLE_OUT*scale)**2;
  for(let y=0;y<size;y++){
    const dy=(y-half)**2;
    const span=Math.sqrt(Math.max(0,half*half-dy));
    const tips=tuft(y),burl=bunch(y),leaf=bale(y),wash=dye(y);
    const step=Math.round(k*4);
    for(let x=Math.floor(half-span);x<half+span;x++){
      const i=(y*size+x)*4;
      const n=roughCell(i);
      const r=(x-half)**2+dy;
      const ivory=rgb[i+1]>160;
      const dyed=!ivory && (rgb[i]>105 || rgb[i+1]>90);
      // Low soft hills carry tone through the mip chain. The brightest
      // ends are warm where a shaved strand has lost some of its dye.
      // Dense ink evens out large colour shifts in the double and
      // treble rings. Keep the fine relief visible beneath this coat.
      const broad=(wash[x]*11+leaf[x]*14)*(dyed?.33:1)+burl[x]*9;
      // Pigment collects between tufts. A combed lip sits across
      // each sheared bundle, well above the individual cut fibres.
      const tuftEdge=tips[x]-tips[Math.max(0,x-step)];
      let grit=tips[x]*15+n*38+tuftEdge*21;
      if(n>.489)grit+=ivory?8:27;
      if(n<-.483)grit-=44;
      // The stage camera can fill a screen with just one treble.
      // Keep a tight weave on the new press. A coarse mottled dye
      // reads as deep holes when a single tuft spans several pixels.
      const grain=tour&&r<=inPlay?(dyed?.41:ivory?.69:.59):dyed?.86:ivory?1:.74;
      const value=(broad+grit)*(r>inPlay?.54:ivory?.91:1)*grain;
      const amber=ivory?leaf[x]*10+wash[x]*8:0;
      rgb[i]+=value+amber*.5;
      rgb[i+1]+=value-amber*.13;
      rgb[i+2]+=value*.88-amber*.67;
    }
  }
  ctx.putImageData(image,0,0);
}

function pressSisal(ctx,half,scale){
  // Compression is intrinsic to the cut face. No light can cast a
  // dart or wire shadow here. The scoring boundaries stay dead-centre.
  ctx.save();
  ctx.translate(half,half);ctx.beginPath();
  for(const r of [R_DOUBLE_OUT,R_DOUBLE_IN,R_TREBLE_OUT,R_TREBLE_IN,R_INNER_BULL,R_OUTER_BULL]){
    ctx.moveTo(r*scale,0);ctx.arc(0,0,r*scale,0,2*Math.PI);
  }
  for(let i=0;i<20;i++){
    const a=Math.PI*(i+.5)/10,x=Math.sin(a)*scale,y=Math.cos(a)*scale;
    ctx.moveTo(x*R_OUTER_BULL,y*R_OUTER_BULL);
    ctx.lineTo(x*R_DOUBLE_OUT,y*R_DOUBLE_OUT);
  }
  for(const [width,opacity] of [[.041,.091],[.025,.237],[.014,.54]]){
    ctx.lineWidth=width*scale;
    ctx.strokeStyle='rgba(30,16,10,'+opacity+')';
    ctx.stroke();
  }
  // A fine line at the crease keeps narrow steel readable even
  // when a wire projects to less than one pixel on a small phone.
  ctx.lineWidth=.0088*scale;
  ctx.strokeStyle='rgba(187,184,176,.91)';
  ctx.stroke();
  ctx.restore();
}

function dressBeds(ctx,half,scale) {
  // Seed locally so surface detail never changes a throw or a replay.
  let seed=12053;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const tau=Math.PI*2;
  ctx.save();
  ctx.translate(half,half);
  ctx.scale(scale,scale);
  ctx.beginPath();
  ctx.arc(0,0,R_DOUBLE_OUT,0,tau);
  ctx.clip();
  ctx.lineCap='round';
  for(let i=0;i<1800;i++){
    const a=rand()*tau,r=Math.sqrt(rand())*R_DOUBLE_OUT;
    const x=r*Math.cos(a),y=r*Math.sin(a),lean=rand()*tau;
    const dx=Math.cos(lean),dy=Math.sin(lean);
    ctx.strokeStyle=i%3?'rgba(255,237,198,.157)':'rgba(38,16,6,.18)';
    ctx.lineWidth=.001+rand()*.0021;
    ctx.beginPath();
    for(let j=0;j<16;j++){
      const across=(rand()-.5)*.047,along=(rand()-.5)*.075;
      const u=x+across*dy+along*dx,v=y-across*dx+along*dy;
      const len=.003+rand()*.011;
      ctx.moveTo(u,v);
      ctx.lineTo(u+dx*len+(rand()-.5)*.005,v+dy*len);
    }
    ctx.stroke();
  }
  // Old point marks are slit-shaped with a displaced lip of straw.
  // Favour the most played trebles, doubles and the bull.
  function pin(x,y,w){
    ctx.save();
    ctx.translate(x,y);ctx.rotate(rand()*1.5-.75);
    ctx.scale(w,w*(1.1+rand()*.7));
    ctx.fillStyle='rgba(64,30,14,.18)';
    ctx.beginPath();ctx.ellipse(0,0,1.45,1.32,0,0,tau);ctx.fill();
    ctx.fillStyle='rgba(20,9,4,.54)';
    ctx.beginPath();ctx.moveTo(-.2,-1.13);ctx.lineTo(.95,-.57);
    ctx.lineTo(.43,.89);ctx.lineTo(-.73,.38);ctx.lineTo(-.85,-.51);ctx.fill();
    ctx.strokeStyle='rgba(255,218,148,.38)';
    ctx.lineWidth=.39;ctx.beginPath();ctx.moveTo(-.83,.42);ctx.lineTo(.15,1.03);
    ctx.lineTo(.75,.8);ctx.moveTo(-.54,.5);ctx.lineTo(-.29,1.41);ctx.stroke();
    ctx.restore();
  }
  for(let i=0;i<250;i++){
    const a=rand()*tau,r=Math.sqrt(rand())*R_DOUBLE_OUT;
    pin(Math.cos(a)*r,Math.sin(a)*r,.0011+rand()**2*.0036);
  }
  const treble=(R_TREBLE_IN+R_TREBLE_OUT)*.5,dbl=(R_DOUBLE_IN+R_DOUBLE_OUT)*.5;
  for(const [sector,r,count] of [[0,treble,10],[11,treble,7],[0,dbl,3],[13,dbl,2],[0,0,4]]){
    const a=sector*Math.PI/10;
    for(let i=0;i<count;i++){
      const spread=rand()*rand()*.33+.04,lean=rand()*tau;
      pin(Math.sin(a)*r+Math.cos(lean)*spread,-Math.cos(a)*r+Math.sin(lean)*spread*.84,
        .0017+rand()*.0041);
    }
  }
  ctx.restore();
}

// A board at the local has seen several rotations. Faded colour, the
// edges of compressed bundles and raised straw cluster around the old
// and current treble beds. County fixtures keep a lighter pattern.
function ageBoard(ctx,half,scale,kind){
  const pub=kind==='pub',level=pub?.96:kind==='county'?.41:.63;
  let seed=pub?10191:6187;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const span=()=>rand()+rand()+rand()-1.5;
  const tau=2*Math.PI,treble=(R_TREBLE_IN+R_TREBLE_OUT)*.5;
  const dbl=(R_DOUBLE_IN+R_DOUBLE_OUT)*.5;
  ctx.save();
  ctx.translate(half,half);ctx.scale(scale,scale);
  ctx.beginPath();ctx.arc(0,0,R_DOUBLE_OUT,0,tau);ctx.clip();
  ctx.globalAlpha=level;
  ctx.fillStyle='rgba(169,123,69,.054)';ctx.fillRect(-1.71,-1.71,3.42,3.42);
  // Fine torn seams between sisal cakes. Jitter shared vertices once so
  // adjoining seams end together. Break the lines before they read as a grid.
  const anchors={};
  function anchor(x,y){
    const k=Math.round(x*100)+':'+Math.round(y*100);
    return anchors[k]??=[x+span()*.084,y+span()*.072];
  }
  function split(a,b,depth){
    if(!depth){
      if(rand()<.13)ctx.moveTo(...b);else ctx.lineTo(...b);
      return;
    }
    const c=[(a[0]+b[0])*.5+(b[1]-a[1])*span()*.164,(a[1]+b[1])*.5+(a[0]-b[0])*span()*.164];
    split(a,c,depth-1);split(c,b,depth-1);
  }
  for(let j=-5;j<=5;j++)for(let i=-4;i<=4;i++){
    const size=.252;
    const x=(i+(j&1)*.5)*Math.sqrt(3)*size,y=j*size*1.5;
    const p=k=>anchor(x+size*Math.sin(k*tau/6),y+size*Math.cos(k*tau/6));
    for(let k=0;k<3;k++){
      if(rand()<.23)continue;
      ctx.beginPath();ctx.moveTo(...p(k));
      split(p(k),p(k+1),5);
      ctx.strokeStyle='rgba(56,34,9,'+(.20*rand()+.24)+')';
      ctx.lineWidth=.0016+rand()*.0036;ctx.stroke();
      ctx.save();ctx.translate(0,.0027);
      ctx.strokeStyle='rgba(233,203,165,.21)';ctx.stroke();ctx.restore();
    }
  }
  // Fold widths vary with the pressure of repeated visits, especially
  // around the middle of the twenty. Leave lots of imperfect older holes.
  const groups=[[0,treble,318],[11,treble,152],[2,treble,69],[18,treble,90],
    [8,treble,56],[13,dbl,103],[0,dbl,116],[5,dbl,68],[0,0,142],[16,treble,49]];
  for(const [i,rad,n] of groups){
    const theta=i*Math.PI/10,cx=Math.sin(theta)*rad,cy=-Math.cos(theta)*rad;
    const wear=ctx.createRadialGradient(cx,cy,.005,cx,cy,.26);
    wear.addColorStop(0,'rgba(191,153,106,'+Math.min(.11,.029+n*.00021)+')');
    wear.addColorStop(1,'rgba(156,138,110,0)');
    ctx.fillStyle=wear;ctx.fillRect(cx-.27,cy-.27,.54,.54);
    // A few compressed patches, inside the more diffuse wear.
    for(let t=0;t<5;t++){
      const x=cx+.08*Math.cos(t*3.88+i),y=cy+.066*Math.sin(t*4.53+i);
      const rr=.032+.031*(.5+.5*Math.sin(t*5.61+i*2.55));
      const m=ctx.createRadialGradient(x,y,0,x,y,rr);
      m.addColorStop(0,t%3?'rgba(191,144,92,.15)':'rgba(30,18,5,.18)');
      m.addColorStop(1,'rgba(138,102,57,0)');
      ctx.fillStyle=m;ctx.fillRect(x-rr,y-rr,2*rr,2*rr);
    }
    for(let j=0;j<n*level;j++){
      const dx=span()*(.104+rand()*.31),dy=span()*(.095+rand()*.44);
      const x=cx+dx,y=cy+dy;
      // Old slits close in from both ends, leaving a few torn fibres.
      const r=.0029+.0049*rand()**2;
      ctx.fillStyle=j%8?'rgba(20,11,6,.65)':'rgba(181,138,92,.45)';
      ctx.save();ctx.translate(x,y);ctx.rotate(span()*.95);
      ctx.scale(r*.73,r*(.94+rand()*.85));
      ctx.beginPath();ctx.moveTo(-.56,-1.04);ctx.lineTo(.48,-.54);
      ctx.lineTo(.32,.12);ctx.lineTo(.84,.88);ctx.lineTo(-.53,.62);ctx.lineTo(-.89,-.25);
      ctx.fill();ctx.restore();
      ctx.beginPath();
      for(let f=0;f<5;f++){
        const u=span()*r,v=span()*r;
        ctx.moveTo(x+u,y+v);ctx.lineTo(x+u*1.63+span()*.009,y+v+r*rand()*1.5);
      }
      ctx.lineWidth=.0011+rand()*.0016;
      ctx.strokeStyle=j%4?'rgba(229,188,131,.39)':'rgba(38,21,11,.65)';ctx.stroke();
    }
  }
  ctx.restore();
}

export function makeSisalBoardTextures(maxAnisotropy = 8, preferredSize = 2048, tour = false) {
  // The face is made once, then restamped for each room. Recreate that
  // same base on context restoration, even after a change of venue.
  const broadcast=tour;
  let stamp,kit=tour?'stage':'fresh';
  const size = preferredSize <= 1024 ? 1024 : 2048;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const bc = document.createElement('canvas');
  bc.width = bc.height = 512;

  function drawSisalColor() {
    const ctx = getSafe2DContext(c);
    const half = size / 2;
    const scale = half / R_BOARD_EDGE;
    const k = size / 2048;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const field = ctx.createRadialGradient(half, half, R_DOUBLE_OUT * scale, half, half, R_BOARD_EDGE * scale);
    field.addColorStop(0, '#121616');
    field.addColorStop(.24, '#292727');
    field.addColorStop(.57, '#1d1e20');
    field.addColorStop(1, '#111113');
    ctx.fillStyle = field;
    ctx.fillRect(0,0,size,size);

    const COL_DARK = '#181615';
    const COL_CREAM = '#edd7b2';
    const COL_RED = broadcast ? '#bb2a28' : '#c72522';
    const COL_GREEN = broadcast ? '#227738' : '#128344';

    function drawWedge(rIn, rOut, i, color) {
      // Canvas angle: 0 at +X, clockwise down (+Y). Sector 0 (20) is at -PI/2 (top).
      const a0 = -Math.PI / 2 + (i - 0.5) * (Math.PI / 10);
      const a1 = -Math.PI / 2 + (i + 0.5) * (Math.PI / 10);
      ctx.beginPath();
      ctx.arc(half, half, rOut * scale, a0, a1, false);
      ctx.arc(half, half, rIn * scale, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    for (let i = 0; i < 20; i++) {
      const even = i % 2 === 0;
      const singleCol = even ? COL_DARK : COL_CREAM;
      const ringCol = even ? COL_RED : COL_GREEN;
      drawWedge(R_OUTER_BULL, R_TREBLE_IN, i, singleCol);
      drawWedge(R_TREBLE_IN, R_TREBLE_OUT, i, ringCol);
      drawWedge(R_TREBLE_OUT, R_DOUBLE_IN, i, singleCol);
      drawWedge(R_DOUBLE_IN, R_DOUBLE_OUT, i, ringCol);
    }

    // Outer Bull (25) & Inner Bull (50)
    ctx.beginPath(); ctx.arc(half, half, R_OUTER_BULL * scale, 0, Math.PI * 2);
    ctx.fillStyle = COL_GREEN; ctx.fill();
    ctx.beginPath(); ctx.arc(half, half, R_INNER_BULL * scale, 0, Math.PI * 2);
    ctx.fillStyle = COL_RED; ctx.fill();

    // Pigment sits on the cut ends of compressed fibre bundles. Break up
    // the grain at three scales before stamping individual torn strands.
    toneSisal(ctx,size,half,scale,broadcast);
    pressSisal(ctx,half,scale);
    dressBeds(ctx,half,scale);

    // Draw surround lettering, corner badges & outer numbers in 2048-virtual coords scaled cleanly by k = size / 2048
    ctx.scale(k, k);
    const halfV = 1024;
    const scaleV = halfV / R_BOARD_EDGE;

    function drawArcText(text, radiusPx, centerAng, tracking, { font, fill, bottomArc = false }) {
      ctx.save();
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const chars = String(text).split('');
      const advances=chars.map(c=>(ctx.measureText(c).width+tracking)/radiusPx);
      let edge=-advances.reduce((total,w)=>total+w,0)/2;
      for (let i = 0; i < chars.length; i++) {
        const off=edge+advances[i]*.5;
        edge+=advances[i];
        const ang = bottomArc ? (centerAng - off) : (centerAng + off);
        const px = halfV + Math.sin(ang) * radiusPx;
        const py = halfV - Math.cos(ang) * radiusPx;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(bottomArc ? (ang - Math.PI) : ang);
        ctx.fillStyle = chars[i]==='&'?'#e7b66c':fill;
        ctx.fillText(chars[i], 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }

    // Use the same print on the live board, the optical sight and the
    // broadcast insert. The number ring starts at 1.953, leaving a slim
    // band of pressed fibre outside the double wire.
    function printRim(){
      const home=kit==='home',county=kit==='county',club=kit==='club'||home,old=!tour&&!county&&!club;
      const ink=home?'#142729':county?'#1a3744':club?'#14372f':tour?'#101216':'#251e17';
      const foil=home?'#efd59e':tour?'#eed097':county?'#f1cf87':'#c99556';
      const ivory=old?'#f1dec2':'#fff5dd';
      const band=1.83*scaleV,inner=(R_DOUBLE_OUT+.012)*scaleV,outer=1.953*scaleV;
      ctx.save();ctx.translate(halfV,halfV);
      ctx.beginPath();ctx.arc(0,0,outer,0,Math.PI*2);ctx.moveTo(inner,0);ctx.arc(0,0,inner,0,Math.PI*2,true);ctx.clip();
      const dye=ctx.createRadialGradient(0,0,inner,0,0,outer);
      dye.addColorStop(0,'#0e0f10');dye.addColorStop(.27,ink);
      dye.addColorStop(.78,ink);dye.addColorStop(1,'#101214');
      ctx.fillStyle=dye;ctx.fillRect(-900,-900,1800,1800);
      function rule(radius,start,end,width,colour) {
        ctx.beginPath();ctx.arc(0,0,radius,start,end);ctx.lineWidth=width;ctx.strokeStyle=colour;ctx.stroke();
      }
      if(old){
        // Pinstriping on the older press, rubbed away at the four clips.
        for(let i=0;i<4;i++){
          const a=i*Math.PI/2;
          rule(outer-8,a-.70,a+.70,2,'#ab7f4a');
          rule(outer-14,a-.66,a+.66,1.3,'#75532e');
        }
      }else if(county||club){
        for(const i of [0,Math.PI]){
          rule(outer-10,i-1.14,i+1.14,6,county?'#b02325':'#438c72');
          rule(outer-17,i-1.10,i+1.10,2.5,foil);
        }
      }
      for(const sector of [3,7,13,17]){
        ctx.save();ctx.rotate(sector*Math.PI/10);ctx.translate(0,-band);
        if(old||club){
          ctx.lineWidth=3.8;ctx.strokeStyle=foil;
          ctx.stroke(new Path2D('M0 -24L35 0 0 24 -35 0Z'));
          ctx.fillStyle=ivory;
          ctx.fill(new Path2D('M0 -15L4 -4 21 0 4 4 0 15 -4 4 -21 0 -4 -4Z'));
          ctx.fillStyle=foil;
          ctx.fill(new Path2D('M36 -5L93 0 36 5 42 0Z M-36 -5L-93 0 -36 5 -42 0Z'));
        }else if(county){
          // A two-chevron transfer matches the stitched badge on the cloth.
          const shield=new Path2D('M-29 -29Q0 -36 29 -29V-2Q26 24 0 34Q-26 24 -29 -2Z');
          ctx.lineWidth=4;ctx.strokeStyle=foil;ctx.stroke(shield);ctx.clip(shield);
          ctx.fillStyle=foil;ctx.fill(new Path2D('M-32 10L0 -13 32 10V-2L0 -25 -32 -2Z'));
          ctx.fillStyle='#d82b2a';ctx.fill(new Path2D('M-32 30L0 7 32 30V18L0 -5 -32 18Z'));
        }else{
          // Pressed foil on the tournament board. Give the mark a long
          // silhouette that survives the smaller live camera.
          for(const s of [-1,1]){
            ctx.save();ctx.scale(s,1);
            ctx.fillStyle='#b7a880';ctx.fill(new Path2D('M29 0L87 -13 102 -3 39 8Z'));
            ctx.fillStyle='#aa8c50';ctx.fill(new Path2D('M31 13L78 10 51 19Z'));ctx.restore();
          }
          ctx.fillStyle='#ddbd7c';ctx.fill(new Path2D('M0 -35L8 -11 34 -11 13 5 21 30 0 15 -21 30 -13 5 -34 -11 -8 -11Z'));
        }
        ctx.restore();
      }
      // Let the same fibre relief show through the printing. A few
      // old misses beyond tops and double sixteen have split the ink.
      ctx.globalCompositeOperation='overlay';
      ctx.fillStyle=ctx.createPattern(bc,'repeat');
      ctx.fillRect(-900,-900,1800,1800);
      if(kit==='pub'||kit==='local'){
        ctx.globalCompositeOperation='source-over';
        for(const sector of [0,13,5,2]){
          let seed=7331+sector;
          const rand=()=>roughCell(++seed)+.5;
          for(let i=0;i<(kit==='pub'?80:28);i++){
            const a=sector*Math.PI/10+(rand()-.5)*.34,r=inner+rand()**3*72;
            const x=Math.sin(a)*r,y=-Math.cos(a)*r;
            ctx.fillStyle=i%4?'#b8895966':'#dfc49488';
            ctx.beginPath();ctx.ellipse(x,y,1.4,1+rand()*3,a+.4,0,Math.PI*2);ctx.fill();
            ctx.fillStyle='#0f0c0bce';ctx.fillRect(x-1,y-1.8,2,3);
          }
        }
      }
      ctx.restore();
      const name=home?'FREE THROW':county?'COUNTY':club?'THE CLUB':tour?'WORLD TOUR':'EAST END';
      const type=old?'Georgia, "Times New Roman", serif':'"Barlow Condensed", Arial, sans-serif';
      drawArcText('CHALK & GLORY',band+8,0,old?2:4,{
        font:'800 '+(old?65:tour?85:74)+'px '+type,fill:ivory
      });
      drawArcText(name,band+3,Math.PI,tour?7:9,{
        font:'800 '+(old?53:tour?73:62)+'px '+type,fill:foil,bottomArc:true
      });
    }

    paintNumbers(ctx,halfV,scaleV);
    ctx.restore();

    // Include the ink band and its antialiased edge. Stamping a new
    // press onto the old one left a hairline at both seam radii, darkening
    // with each trip from the pub to the stage and back. Keep a single
    // clean impression shared by the board, sight and teaching guides.
    const cut=Math.ceil(scale*1.953)+4,corner=half-cut;
    const reserve=ctx.getImageData(corner,corner,cut*2,cut*2);
    stamp=(first=false)=>{
      if(!first)ctx.putImageData(reserve,corner,corner);
      if(kit==='pub'||kit==='local'||kit==='county')ageBoard(ctx,half,scale,kit);
      ctx.save();
      ctx.setTransform(k,0,0,k,0,0);
      printRim();
      ctx.restore();
    };
    stamp(true);
  }

  function drawSisalBump() {
    const bctx = getSafe2DContext(bc);
    const bimg = bctx.createImageData(512, 512);
    const bundle=grainStrip(512,5,57131);
    for(let y=0;y<512;y++){
      const relief=bundle(y);
      for(let x=0;x<512;x++){
        const i=(y*512+x)*4;
        const v=128+roughCell(i+387)*69+relief[x]*42;
        bimg.data[i]=bimg.data[i+1]=bimg.data[i+2]=v;
        bimg.data[i+3]=255;
      }
    }
    bctx.putImageData(bimg, 0, 0);
  }

  drawSisalBump();
  drawSisalColor();

  const colorTex = new THREE.CanvasTexture(c);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = Math.max(1, maxAnisotropy);
  colorTex.needsUpdate = true;
  registerProceduralTexture(colorTex, c, ()=>{drawSisalColor();colorTex.userData.onSisalRestore?.();}, [[size >> 1, size >> 1]]);

  const bumpTex = new THREE.CanvasTexture(bc);
  bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(3,3);
  bumpTex.needsUpdate = true;
  registerProceduralTexture(bumpTex, bc, drawSisalBump);

  function setTour(active,next=active?'stage':'pub') {
    if(tour===active&&kit===next)return;
    tour=active;
    kit=next;
    stamp();
    colorTex.needsUpdate=true;
  }
  return { colorTex, bumpTex, setTour };
}

export function makeWoodTexture(baseHex = '#3c2115', grainHex = '#190c07') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 190; i++) {
      const x = ((i * 37.3 + (i % 5) * 11) % 512);
      ctx.strokeStyle = i % 4 === 0 ? 'rgba(138, 84, 42, 0.19)' : i % 7 === 0 ? 'rgba(168, 108, 52, 0.11)' : grainHex;
      ctx.lineWidth = 1 + (i % 7) * 0.55;
      ctx.globalAlpha = 0.24 + (i % 5) * 0.08;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + Math.sin(i * 1.7) * 16, 170, x + Math.cos(i * 2.3) * 16, 340, x + Math.sin(i * 0.9) * 10, 512);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

export function makeWoodPBRMaps(baseHex = '#3d2013', grainHex = '#180b06') {
  const mapC = document.createElement('canvas');
  const bumpC = document.createElement('canvas');
  const roughC = document.createElement('canvas');
  mapC.width = mapC.height = bumpC.width = bumpC.height = roughC.width = roughC.height = 512;

  const drawAll = () => {
    const mCtx = getSafe2DContext(mapC);
    const bCtx = getSafe2DContext(bumpC);
    const rCtx = getSafe2DContext(roughC);

    mCtx.fillStyle = baseHex;
    mCtx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = '#888888';
    bCtx.fillRect(0, 0, 512, 512);
    // Warm waxed-satin pub mahogany base roughness (~0.72 so angled doors never blow out into white glare!)
    rCtx.fillStyle = '#b8b8b8';
    rCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 210; i++) {
      const x = ((i * 37.3 + (i % 5) * 11) % 512);
      const cp1 = x + Math.sin(i * 1.7) * 18;
      const cp2 = x + Math.cos(i * 2.3) * 18;
      const xEnd = x + Math.sin(i * 0.9) * 10;
      const lw = 1.0 + (i % 7) * 0.55;
      const isHighlight = i % 4 === 0;
      const isPore = i % 3 === 1;

      mCtx.strokeStyle = isHighlight ? 'rgba(156, 94, 46, 0.24)' : i % 7 === 0 ? 'rgba(182, 118, 58, 0.14)' : grainHex;
      mCtx.lineWidth = lw;
      mCtx.globalAlpha = 0.26 + (i % 5) * 0.08;
      mCtx.beginPath(); mCtx.moveTo(x, 0); mCtx.bezierCurveTo(cp1, 170, cp2, 340, xEnd, 512); mCtx.stroke();

      bCtx.strokeStyle = isPore ? 'rgba(42, 42, 42, 0.55)' : isHighlight ? 'rgba(218, 218, 218, 0.34)' : 'rgba(90, 90, 90, 0.30)';
      bCtx.lineWidth = lw;
      bCtx.beginPath(); bCtx.moveTo(x, 0); bCtx.bezierCurveTo(cp1, 170, cp2, 340, xEnd, 512); bCtx.stroke();

      // Open pores matte (0.88), waxed grain ridges subtle satin (0.62)
      rCtx.strokeStyle = isPore ? 'rgba(226, 226, 226, 0.45)' : 'rgba(158, 158, 158, 0.38)';
      rCtx.lineWidth = lw;
      rCtx.beginPath(); rCtx.moveTo(x, 0); rCtx.bezierCurveTo(cp1, 170, cp2, 340, xEnd, 512); rCtx.stroke();
    }
    mCtx.globalAlpha = 1;
    const pixels=mCtx.getImageData(0,0,512,512);
    const heights=bCtx.getImageData(0,0,512,512);
    // Fine open pores ride across longer, undulating bands of polished
    // mahogany. Fixed grain makes a restored cabinet match its first frame.
    let seed=40192;
    const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const streaks=Float32Array.from({length:512},()=>noise()-.5);
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      const i=(y*512+x)*4,dx=x-127,dy=(y-289)*.53;
      const knot=24*Math.exp(-(dx*dx+dy*dy)/2870);
      const core=x+4*Math.sin(y*.021+x*.032)+knot+1.27*Math.sin(.02*x-y*.065);
      const curl=Math.sin(.34*core)+.68*Math.sin(.64*core+2*Math.sin(y*.041));
      const sliver=streaks[Math.floor(core+512)%512];
      const pore=noise()>.974?-19:0;
      const tint=6*curl+sliver*8+(noise()-.5)*13+pore;
      for(let k=0;k<3;k++){
        pixels.data[i+k]+=tint*(1-k*.24);
        heights.data[i+k]+=tint*.62;
      }
    }
    mCtx.putImageData(pixels,0,0);bCtx.putImageData(heights,0,0);
  };
  drawAll();

  const map = new THREE.CanvasTexture(mapC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.needsUpdate = true;
  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.needsUpdate = true;

  registerProceduralTexture(map, mapC, drawAll);
  registerProceduralTexture(bumpMap, bumpC, drawAll);
  registerProceduralTexture(roughnessMap, roughC, drawAll);
  return { map, bumpMap, roughnessMap };
}

export function makeBrickTexture() {
  return makeBrickPBRMaps().map;
}

export function makeBrickPBRMaps() {
  const mapC = document.createElement('canvas');
  const bumpC = document.createElement('canvas');
  const roughC = document.createElement('canvas');
  mapC.width = mapC.height = bumpC.width = bumpC.height = roughC.width = roughC.height = 512;

  const drawAll = () => {
    const mCtx = getSafe2DContext(mapC);
    const bCtx = getSafe2DContext(bumpC);
    const rCtx = getSafe2DContext(roughC);

    // Deep recessed East End lime mortar (matte roughness ~0.96, dark bump recess)
    mCtx.fillStyle = '#15100d';
    mCtx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = '#202020';
    bCtx.fillRect(0, 0, 512, 512);
    rCtx.fillStyle = '#f2f2f2';
    rCtx.fillRect(0, 0, 512, 512);

    const rows = 12, cols = 6;
    const bh = 512 / rows, bw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const seed = (r * 31 + (col + 2) * 17) & 255;
        const shade = 29 + (seed % 21);
        const warmBias = (seed * 3) % 15;
        const bx = col * bw + off + 3;
        const by = r * bh + 3;
        const w = bw - 6, h = bh - 6;

        mCtx.fillStyle = `rgb(${shade + 18 + warmBias}, ${shade + 5 + Math.floor(warmBias * 0.45)}, ${shade})`;
        mCtx.fillRect(bx, by, w, h);
        mCtx.fillStyle = 'rgba(12, 7, 5, 0.28)';
        mCtx.fillRect(bx, by, w, 4);
        mCtx.fillStyle = 'rgba(180, 126, 84, 0.08)';
        mCtx.fillRect(bx, by + h - 3, w, 3);

        // Raised brick face in bump map + subtle kiln sheen variance in roughness map
        const bVal = 178 + (seed % 42);
        bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
        bCtx.fillRect(bx + 1, by + 1, w - 2, h - 2);
        const rVal = 188 + (seed % 46);
        rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
        rCtx.fillRect(bx, by, w, h);
      }
    }
  };
  drawAll();

  const wrap = (c, isColor) => {
    const t = new THREE.CanvasTexture(c);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.5, 2.2);
    t.needsUpdate = true;
    return registerProceduralTexture(t, c, drawAll);
  };
  return { map: wrap(mapC, true), bumpMap: wrap(bumpC, false), roughnessMap: wrap(roughC, false) };
}

export function makeBrushedBrassRoughnessMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    ctx.fillStyle = '#505050';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const v = 56 + ((y * 29) % 44);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 1);
    }
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

export function makeSlateBumpMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      const x = (i * 53) % 256;
      const y = (i * 97) % 256;
      const v = i % 2 === 0 ? 114 : 146;
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(x, y, 3 + (i % 5), 1 + (i % 2));
    }
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

export const CHALK_FONT = '"Caveat", "Bradley Hand", Georgia, cursive';
export const SLATE_SERIF = '"Fraunces", Georgia, serif';
export const SLATE_MONO = '"JetBrains Mono", ui-monospace, monospace';

// Both doors and replay share one blank plate at the current texture size.
// Snapshot the opaque paint before any labels, scores or handwriting. The
// CPU copy survives a lost WebGL context without retaining a second canvas.
let cleanSlate = null;
export function drawSlateBackdrop(ctx) {
  const {width,height} = ctx.canvas;
  if (cleanSlate?.width === width && cleanSlate.height === height) {
    try {
      ctx.putImageData(cleanSlate, 0, 0);
      return;
    } catch {
      // A device under memory pressure can discard the backing storage.
      cleanSlate = null;
    }
  }
  paintSlate(ctx);
  if (ctx.isContextLost?.()) return;
  try {
    const plate = ctx.getImageData(0, 0, width, height);
    if (plate.data[3] === 255 && plate.data[0] > 0) cleanSlate = plate;
  } catch {
    // The painted version still works when the pixel readback is unavailable.
  }
}

function paintSlate(ctx) {
  // Deep weathered Welsh pub slate with subtle bottle-charcoal warmth
  const bg = ctx.createLinearGradient(0, 0, 0, 768);
  bg.addColorStop(0, '#151c1d');
  bg.addColorStop(0.55, '#192122');
  bg.addColorStop(1, '#1c2322');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 768);

  // Damp-sponge diagonal wipe marks (authentic pub chalk-rag patina)
  ctx.save();
  ctx.strokeStyle = 'rgba(236, 228, 206, 0.028)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    ctx.lineWidth = 28 + (i % 3) * 14;
    ctx.beginPath();
    const y0 = 110 + i * 72;
    ctx.moveTo(36 + (i % 2) * 28, y0);
    ctx.quadraticCurveTo(256, y0 - 28 + (i % 3) * 16, 470 - (i % 2) * 24, y0 + 22);
    ctx.stroke();
  }
  // Dusty chalk powder accumulation along the bottom ledge edge
  const dustGrad = ctx.createLinearGradient(0, 680, 0, 768);
  dustGrad.addColorStop(0, 'rgba(238, 230, 210, 0)');
  dustGrad.addColorStop(1, 'rgba(238, 230, 210, 0.085)');
  ctx.fillStyle = dustGrad;
  ctx.fillRect(0, 680, 512, 88);
  ctx.restore();

  // Subtle chalk smudge clouds
  for (let i = 0; i < 18; i++) {
    const cx = 64 + ((i * 97) % 384);
    const cy = 76 + ((i * 151) % 620);
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 105);
    g.addColorStop(0, 'rgba(238, 230, 210, 0.032)');
    g.addColorStop(1, 'rgba(238, 230, 210, 0)');
    ctx.fillStyle = g;
    // The rest of the rectangle is transparent. Allow for edge filtering.
    ctx.fillRect(cx - 107, cy - 107, 214, 214);
  }
}

export function drawChalkText(ctx, text, x, y, color, bloomAlpha = 0.24) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = bloomAlpha;
  ctx.fillText(text, x + 0.9, y + 0.8);
  ctx.fillText(text, x - 0.7, y - 0.5);
  ctx.globalAlpha = 0.96;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function wrapText(ctx, text, maxW) {
  const words = String(text || '').split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function makePubGlassTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    // Rich glowing Victorian amber etched leaded-glass pub window (reads warmly even through peripheral vignette!)
    ctx.fillStyle = '#24140a';
    ctx.fillRect(0, 0, 256, 512);
    const g = ctx.createRadialGradient(128, 236, 18, 128, 250, 265);
    g.addColorStop(0, 'rgba(255, 204, 114, 0.92)');
    g.addColorStop(0.42, 'rgba(222, 134, 48, 0.68)');
    g.addColorStop(0.78, 'rgba(126, 62, 22, 0.38)');
    g.addColorStop(1, 'rgba(44, 22, 10, 0.16)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 512);
    // Subtle frosted glass pebble mottling
    for (let i = 0; i < 90; i++) {
      const px = (i * 73) % 256;
      const py = (i * 137) % 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 234, 174, 0.10)' : 'rgba(60, 28, 10, 0.10)';
      ctx.beginPath(); ctx.arc(px, py, 8 + (i % 14), 0, Math.PI * 2); ctx.fill();
    }
    // Victorian diamond leadwork mullions
    ctx.strokeStyle = 'rgba(24, 14, 8, 0.86)';
    ctx.lineWidth = 5;
    for (let y = -256; y < 768; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y + 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(256, y); ctx.lineTo(0, y + 256); ctx.stroke();
    }
    // Etched brass-frosted Victorian border arch
    ctx.strokeStyle = 'rgba(255, 222, 148, 0.42)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 220, 476);
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

const flightTexCache = new Map();
export function getFlightPatternTexture(pattern, flightHex, trimHex = 0xe6c47a) {
  const mode = pattern || 'solid';
  const key = `${mode}_${flightHex}_${trimHex}`;
  if (flightTexCache.has(key)) return flightTexCache.get(key);
  const c = document.createElement('canvas');
  const scale=mode==='solid'?1:2;
  c.width=c.height=256*scale;
  const hexStr = (h) => '#' + Number(h).toString(16).padStart(6, '0');

  const draw = () => {
    const ctx = getSafe2DContext(c);
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.fillStyle = hexStr(flightHex);
    ctx.fillRect(0, 0, 256, 256);

    if (mode === 'leopard') {
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#e3ad4e');
      grad.addColorStop(0.55, '#cf8f34');
      grad.addColorStop(1, '#b67322');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      const spots = [
        [42, 46, 24], [122, 34, 22], [204, 52, 25],
        [78, 108, 26], [166, 102, 23], [234, 128, 20],
        [34, 168, 23], [116, 174, 27], [198, 184, 24],
        [68, 228, 22], [158, 232, 23], [228, 234, 18],
      ];
      spots.forEach(([sx, sy, sr], idx) => {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate((idx * 1.1) % Math.PI);
        ctx.fillStyle = '#99571c';
        ctx.beginPath();
        ctx.ellipse(0, 0, sr * 0.56, sr * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2b160a';
        ctx.lineWidth = Math.max(4, sr * 0.25);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, sr * 0.72, 0.25, 2.35);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, sr * 0.72, 3.15, 5.45);
        ctx.stroke();
        ctx.restore();
      });
      ctx.strokeStyle = 'rgba(248, 214, 132, 0.75)';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 248, 248);
    } else if (mode === 'stripe') {
      ctx.fillStyle = hexStr(trimHex);
      ctx.fillRect(0, 34, 256, 16);
      ctx.fillRect(0, 62, 256, 8);
      ctx.fillRect(0, 198, 256, 12);
      ctx.strokeStyle = 'rgba(255, 232, 162, 0.5)';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 240, 240);
    } else if (mode === 'chevron') {
      ctx.strokeStyle = hexStr(trimHex);
      ctx.lineWidth = 14;
      for (let y = 32; y <= 232; y += 54) {
        ctx.beginPath();
        ctx.moveTo(0, y + 26);
        ctx.lineTo(128, y - 10);
        ctx.lineTo(256, y + 26);
        ctx.stroke();
      }
    } else {
      const sheen = ctx.createLinearGradient(0, 0, 256, 256);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      sheen.addColorStop(0.6, 'rgba(0, 0, 0, 0.0)');
      sheen.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, 256, 256);
    }
    if(mode==='club'){
      const red=ctx.createLinearGradient(8,0,243,203);
      for(const [t,h] of [[0,'#420510'],[.28,'#970f1a'],[.46,'#4f040d'],[.74,'#990a12'],[1,'#490206']])red.addColorStop(t,h);
      ctx.fillStyle=red;ctx.fillRect(0,0,256,256);
      for(let q=-256;q<500;q+=4){
        ctx.strokeStyle='#f08c761c';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(0,q);ctx.lineTo(256,q-220);ctx.stroke();
        ctx.strokeStyle='#0f04083d';
        ctx.beginPath();ctx.moveTo(0,q);ctx.lineTo(256,q+220);ctx.stroke();
      }
      for(const [x,y,width] of [[31,188,5],[47,204,3]]){
        ctx.strokeStyle=hexStr(trimHex);ctx.lineWidth=width;
        ctx.beginPath();ctx.moveTo(0,x);ctx.lineTo(256,y);ctx.stroke();
      }
    }
    if (mode === 'solid') {
      ctx.strokeStyle = hexStr(trimHex);
      for (let j=0; j<3; j++) {
        ctx.lineWidth = j === 0 ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(0, 60 + j*17);
        ctx.lineTo(152, 95 + j*17);
        ctx.lineTo(256, 198 + j*17);
        ctx.stroke();
      }
    }
    // Fold highlight and inset metallic edge, baked once per flight.
    const foil=ctx.createLinearGradient(0,0,250,22);
    for(const [at,ink] of [[0,'#0b000999'],[.14,'#fff2bc16'],[.38,'#00010b45'],[.75,'#fdfcee26'],[1,'#1209088a']]) foil.addColorStop(at,ink);
    ctx.fillStyle=foil;
    ctx.fillRect(0,0,256,256);
    ctx.strokeStyle=hexStr(trimHex);
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.moveTo(8,6);
    ctx.lineTo(193,52);
    ctx.quadraticCurveTo(239,137,220,206);
    ctx.lineTo(40,251);
    ctx.lineTo(8,251);
    ctx.stroke();
    ctx.strokeStyle='#ffedb997';
    ctx.lineWidth=.85;
    ctx.beginPath();
    ctx.moveTo(8,10);
    ctx.lineTo(185,55);
    ctx.quadraticCurveTo(230,135,213,203);
    ctx.lineTo(35,247);
    ctx.stroke();
    if(mode==='club'){
      // A small foil version of the rhombus engraved on the barrel.
      ctx.save();
      ctx.translate(147,71);
      ctx.scale(1,.355);
      ctx.strokeStyle=hexStr(trimHex);ctx.lineWidth=4;
      for (const r of [33,26]) {
        ctx.beginPath();ctx.moveTo(0,-r*1.23);ctx.lineTo(r,0);ctx.lineTo(0,r*1.23);ctx.lineTo(-r,0);ctx.closePath();
        ctx.stroke();
      }
      ctx.fillStyle=hexStr(trimHex);ctx.beginPath();
      ctx.moveTo(0,-21);ctx.lineTo(4,-4);ctx.lineTo(15,0);ctx.lineTo(4,4);ctx.lineTo(0,21);ctx.lineTo(-4,4);ctx.lineTo(-15,0);ctx.lineTo(-4,-4);
      ctx.fill();ctx.restore();
    }
    if(mode!=='club'){
      ctx.fillStyle = hexStr(trimHex);
      ctx.fillRect(0,39,256,14);
      ctx.fillStyle = 'rgba(18,12,8,.35)';
      ctx.fillRect(0,37,256,2);
      ctx.fillRect(0,53,256,2);
    }
  };
  draw();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
  tex.anisotropy=4;
  tex.needsUpdate = true;
  registerProceduralTexture(tex, c, draw);
  flightTexCache.set(key, tex);
  return tex;
}

// Realistic ribbed charcoal wool-felt chalkboard duster pad with powdery white chalk residue
// (Export name preserved as makeSpongeTexture for backward compatibility!)
export function makeSpongeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    // Classic British pub charcoal-taupe wool felt heavily dusted with powdery white chalk
    const baseGrad = ctx.createLinearGradient(0, 0, 0, 128);
    baseGrad.addColorStop(0.0, '#464742');
    baseGrad.addColorStop(0.35, '#66665d');
    baseGrad.addColorStop(0.72, '#969386');
    baseGrad.addColorStop(1.0, '#bdb7a6'); // powdery chalk-loaded bottom wiping face
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 256, 128);

    // 7 thick stitched wool-felt pleats / lamellae running vertically
    const pleats = 7;
    for (let p = 0; p < pleats; p++) {
      const px = (p / pleats) * 256;
      const pw = 256 / pleats;
      // Subtle highlight along each felt strip crown
      const stripG = ctx.createLinearGradient(px, 0, px + pw, 0);
      stripG.addColorStop(0.0, 'rgba(10, 12, 10, 0.58)');
      stripG.addColorStop(0.14, 'rgba(255, 250, 240, 0.07)');
      stripG.addColorStop(0.55, 'rgba(255, 252, 245, 0.03)');
      stripG.addColorStop(0.88, 'rgba(12, 14, 12, 0.42)');
      stripG.addColorStop(1.0, 'rgba(6, 8, 6, 0.72)');
      ctx.fillStyle = stripG;
      ctx.fillRect(px, 0, pw, 128);
    }

    // Fine woven wool-felt fibre speckle (deterministic, zero flicker on recovery)
    for (let i = 0; i < 620; i++) {
      const fx = (i * 73 + 17) % 256;
      const fy = (i * 41 + 29) % 128;
      const fw = 1.2 + (i % 4) * 0.7;
      const fh = 0.9 + ((i * 3) % 3) * 0.5;
      ctx.fillStyle = i % 3 === 0
        ? 'rgba(18, 20, 18, 0.34)'
        : i % 5 === 0
          ? 'rgba(232, 226, 212, 0.16)'
          : 'rgba(110, 112, 104, 0.18)';
      ctx.fillRect(fx, fy, fw, fh);
    }

    // Organic powdery chalk-dust smears rubbed into the felt edge & lower corners
    [
      [54, 104, 58, 0.48],
      [136, 110, 74, 0.54],
      [212, 98, 52, 0.42],
      [96, 76, 44, 0.22],
      [178, 72, 46, 0.20],
    ].forEach(([cx, cy, r, a]) => {
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0, `rgba(242, 236, 222, ${a})`);
      g.addColorStop(0.55, `rgba(226, 220, 206, ${(a * 0.42).toFixed(3)})`);
      g.addColorStop(1, 'rgba(226, 220, 206, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 128);
    });

    // Subtle dark adhesive seam line where felt bonds to the mahogany handle above
    ctx.fillStyle = 'rgba(24, 14, 8, 0.62)';
    ctx.fillRect(0, 0, 256, 7);
    ctx.fillStyle = 'rgba(165, 118, 66, 0.24)';
    ctx.fillRect(0, 7, 256, 2);
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

// Realistic matte pub hand-chalk stick texture (warm plaster grain + vintage oxblood/brass paper grip sleeve)
export function makeChalkStickTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    // Warm matte calcium-carbonate chalk body (never harsh pure white)
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.0, '#e3ddd0'); // worn writing tip (brighter fresh chalk)
    g.addColorStop(0.35, '#d5cebe');
    g.addColorStop(0.72, '#c8c0af'); // slightly finger-smudged grip zone
    g.addColorStop(1.0, '#d2cbb9');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);

    // Powdery matte plaster pores & longitudinal chalk wear streaks
    for (let i = 0; i < 420; i++) {
      const px = (i * 59 + 11) % 256;
      const py = (i * 37 + 19) % 128;
      const r = 0.8 + (i % 3) * 0.6;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 84, 70, 0.14)' : 'rgba(255, 252, 244, 0.22)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vintage British pub oxblood-and-gold paper wrapper sleeve around the back grip third
    ctx.fillStyle = '#5c1f1c';
    ctx.fillRect(0, 82, 256, 30);
    // Hairline antique brass ink stripes on the paper sleeve
    ctx.fillStyle = '#c9a050';
    ctx.fillRect(0, 85, 256, 2.5);
    ctx.fillRect(0, 107, 256, 2.5);
    // Soft chalk dust rubbed over the paper sleeve edge so it looks genuinely handled
    const dust = ctx.createLinearGradient(0, 78, 0, 96);
    dust.addColorStop(0, 'rgba(232, 226, 212, 0.45)');
    dust.addColorStop(1, 'rgba(232, 226, 212, 0)');
    ctx.fillStyle = dust;
    ctx.fillRect(0, 78, 256, 18);
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

// Grounded chalk-dust smear & soft contact-AO shadow strip for the right mahogany chalk tray
export function makeChalkTrayDustTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const draw = () => {
    const ctx = getSafe2DContext(c);
    ctx.clearRect(0, 0, 256, 64);

    // Subtle wispy chalk-powder dust clouds settled in the wooden tray groove
    [
      [62, 32, 54, 0.22],
      [104, 38, 42, 0.16],
      [182, 34, 62, 0.26],
      [148, 30, 38, 0.14],
    ].forEach(([cx, cy, r, a]) => {
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0, `rgba(236, 230, 216, ${a})`);
      g.addColorStop(0.55, `rgba(224, 216, 198, ${(a * 0.45).toFixed(3)})`);
      g.addColorStop(1, 'rgba(224, 216, 198, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 64);
    });

    // Scattered fine chalk crumbs along the tray
    for (let i = 0; i < 65; i++) {
      const sx = 22 + ((i * 43 + 17) % 212);
      const sy = 14 + ((i * 29 + 7) % 36);
      const sr = 0.7 + (i % 3) * 0.45;
      ctx.fillStyle = `rgba(244, 238, 224, ${(0.22 + (i % 4) * 0.09).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft dark contact AO shadows right underneath the main chalk stick, stub, and mahogany duster
    const drawAO = (cx, cy, rx, ry, alpha) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
      g.addColorStop(0, `rgba(6, 4, 2, ${alpha})`);
      g.addColorStop(0.7, `rgba(6, 4, 2, ${(alpha * 0.42).toFixed(2)})`);
      g.addColorStop(1, 'rgba(6, 4, 2, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawAO(72, 34, 34, 10, 0.56);   // main chalk stick shadow
    drawAO(114, 42, 18, 9, 0.48);   // broken chalk stub shadow
    drawAO(188, 35, 48, 20, 0.64);  // mahogany-and-felt wiper shadow
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return registerProceduralTexture(tex, c, draw);
}

// Small tufts of compressed fibre at actual contact points. One instanced
// draw for the most recent hits. No shadow, per-hit allocation or scoring role.
export function createBoardWear(parent) {
  const count=72;
  const positions=[],colours=[];
  const p=(a,r,z)=>[r*Math.cos(a),r*Math.sin(a),z];
  function wedge(a,b,c,tint){
    positions.push(...a,...b,...c);
    const rgb=new THREE.Color(tint).toArray();
    colours.push(...rgb,...rgb,...rgb);
  }
  // A shallow tear, with a few ends pointing out of the cloth. Keep
  // the opening centred on the recorded pin, including wire scrapes.
  const lip=Array.from({length:16},(_,i)=>{
    const v=p(i*Math.PI/8,.0072+.0022*roughCell(i*2063),.0003);
    v[0]*=.84;
    return v;
  });
  for(let i=0;i<16;i++){
    const v=lip[i],w=lip[(i+1)%16],a=i*Math.PI/8;
    wedge([0,0,0],v,w,0x180e0c);
    const rim=p(a+.19,.0095+.004*Math.sin(i*11)**2,.0018);
    wedge(v,rim,w,i>7?0xb3936f:0x563a2b);
    if(i%3===0){
      const curl=p(a+.08,.014+.005*Math.sin(i*7)**2,.0086);
      wedge(v,curl,w,i>7?0xf8deb0:0xa68458);
      wedge(rim,curl,w,0xc7a983);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  const material=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.86,depthWrite:false});
  const marks=new THREE.InstancedMesh(geo,material,count);
  marks.frustumCulled=false;
  marks.count=0;
  marks.castShadow=false;
  parent.add(marks);
  const stamp=new THREE.Object3D();
  let n=0,history=[],key,room;
  const rooms=new Map(),fixtures=new WeakMap();
  function press(x,y){
    stamp.position.set(x,y,.00065);
    stamp.rotation.z=Math.sin(n*5.7)*.6;
    stamp.scale.set(.91,1+.42*Math.cos(n*2.8)**2,1);
    stamp.updateMatrix();
    marks.setMatrixAt(n%count,stamp.matrix);
    marks.count=Math.min(++n,count);
    marks.instanceMatrix.needsUpdate=true;
  }
  function mark(x,y){
    if(Math.hypot(x,y)>R_DOUBLE_OUT)return;
    if(history.length===count)history.shift();
    history.push([x,y]);press(x,y);
  }
  // The publican keeps the same board. A fresh competition fixture
  // starts with clean sisal. The rehearsal and scorer never add darts.
  mark.hang=(ground,fixture)=>{
    const local=ground==='pub'||ground==='local'||!fixture;
    const next=local?ground:fixture;
    if(key===next&&room===ground)return;
    key=next;room=ground;
    if(!local&&!fixtures.has(fixture))fixtures.set(fixture,new Map());
    const shelf=local?rooms:fixtures.get(fixture);
    if(!shelf.has(ground))shelf.set(ground,[]);
    history=shelf.get(ground);n=marks.count=0;
    for(const point of history)press(...point);
  };
  return mark;
}
