// Small, rigid silhouettes from the players' portraits. Geometry is built
// only for the current performer and batched once for each moving hand.
import * as T from '../../vendor/three/three.module.min.mjs?v=160';
const {PI,sin,cos}=Math;
const tau=PI*2,half=PI/2;
const ink='#161826',ivory='#fff1d3',paper='#fffadf',steel='#b0c6db';
const red='#cb1631',gold='#ffc24d',brass='#9c5714',edge='#ffec9c';
const tint=(c,k)=>new T.Color(c).multiplyScalar(k);

// A ticket, medal case or scoreboard can show ink on either face, using
// the same UV convention as the cuffs and the enamel pocket watch.
function decal({part,map},width,height,draw,x=0,y=0,z=0,radius=0){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=Math.round(512*height/width);
  const ctx=canvas.getContext('2d');
  ctx.translate(canvas.width/2,canvas.height/2);
  ctx.scale(canvas.width/width,canvas.height/height);
  ctx.lineJoin='round';ctx.lineCap='round';
  draw(ctx);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  map(texture);
  const geo=radius?new T.CircleGeometry(radius,56):new T.PlaneGeometry(width,height);
  const finish=new Float32Array(geo.attributes.position.count*3);
  for(let i=2;i<finish.length;i+=3)finish[i]=10;
  geo.setAttribute('finish',new T.BufferAttribute(finish,3));
  part(geo,'#ffffff',x,y,z,0,half);
}

function tickets(parts){
  parts.box('#f98d34',0,-23.5,0,.8,55.5,19.3);
  decal(parts,19.23,55.3,c=>{
    c.fillStyle='#f68137';c.fillRect(-10,-28,20,56);
    for(let j=-1;j<=1;j++){
      c.save();c.translate(0,18.4*j);
      c.fillStyle=j===0?'#ffd07a':'#ff9d49';
      c.fillRect(-9,-8.3,18,16.6);
      c.strokeStyle='#5c1919';c.lineWidth=.51;
      c.strokeRect(-7.8,-6.9,15.6,13.8);
      c.fillStyle='#781b24';c.textAlign='center';
      c.font='bold 3.45px sans-serif';c.fillText('DRAW',0,-2.75);
      c.font='bold 8.5px Georgia';c.fillText(String(26+j),0,4.76);
      for(let n=-4;n<=4;n++)c.fillRect(n*2-.4,8.7,.9,.72);
      c.restore();
    }
  },.42,-23.5);
}

function bell({loft,oval,loop}){
  loft(ink,[[0,0,0,.1,.1],[0,0,0,19,19],[1,0,0,20.1,20.1],[4,0,0,20,20],[6,0,0,16,16]]);
  loft(gold,[[6,0,0,16.6,16.6],[7,0,0,17,17],[12,0,0,16.5,16.5],[17,0,0,14,14],
    [21,0,0,9.5,9.5],[22.4,0,0,5,5],[22.8,0,0,.3,.3]]);
  for(const [y,r,c] of [[2.56,19.92,brass],[5,18.23,edge],[7.6,16.9,gold],[11,16.65,brass],[16,14.68,edge],[22,5,brass]]){
    loop(c,0,y,0,r,.52,0,half);
  }
  loft(brass,[[22,0,0,1.9,1.9],[32,0,0,1.16,1.16]]);
  oval(gold,0,32,0,5.64,1.77,5.64);
  oval(edge,1.7,33,1.14,3.17,.86,2);
}

function cloth({part,line}){
  const vertices=[],triangles=[];
  const at=(u,v)=>{
    const frill=sin(v*24+u*1.9)+.49*sin(37*v);
    const gather=Math.min(1,u*4.1);
    const x=gather*(-3+14*sin(v*PI)+5*sin(PI*u)+2.72*frill);
    return [x,-33*u+u*(3.14*frill-9*v),(v-.5)*(1.43+7*gather+26*u)+4*sin(u*PI)];
  };
  for(let i=0;i<=20;i++)for(let j=0;j<=22;j++){
    vertices.push(...at(i/20,j/22));
    if(i&&j){
      const k=vertices.length/3-1;
      triangles.push(k-24,k-1,k-23,k-23,k-1,k);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setIndex(triangles);geo.computeVertexNormals();
  part(geo,'#ed9221');
  geo.setIndex(triangles.reverse());geo.computeVertexNormals();
  part(geo,'#fbba2f');
  for(const u of [.89,.94])line('#af421e',.46,...Array.from({length:23},(_,j)=>at(u,j/22)));
}

function lighthouse({loft,loop,oval,line,box}){
  loft('#713420',[[0,0,0,.1,.1],[0,0,0,15,15],[1,0,0,18,18],[3,0,0,18,18],
    [6.91,0,0,15,15],[9.4,0,0,16,16],[10,0,0,.2,.2]]);
  loop(gold,0,2,0,18,.76,0,half);
  loop(brass,0,7,0,16,.91,0,half);
  oval('#1a7899',0,10,0,15,3,15);
  for(let i=0;i<6;i++){
    const y=12+i*3.21,r=6.34-.49*i;
    loft(i%2?red:ivory,[[y,0,0,r,r],[y+3.26,0,0,r-.49,r-.49]]);
  }
  oval(ink,0,31,0,5.1,1.03,5.1);
  box('#ffe354',0,34,0,6.5,5,6.5,0,.38);
  loft(ink,[[36,0,0,5.38,5.38],[39.4,0,0,.41,.41]]);
  box(ink,5.81,15,0,1.43,4.2,2.8);
  // Gaps in the arc leave the little lighthouse legible through the glass.
  const arc=(a,l,h,r=21.18)=>Array.from({length:24},(_,i)=>{
    const b=l+(h-l)*i/23;
    return [r*cos(b)*cos(a),25+r*sin(b),r*cos(b)*sin(a)];
  });
  for(const [ang,lo,hi,w,c] of [[-1.34,-.83,1.54,.51,'#94ddef'],[1.8,-.76,1.62,.49,steel],
    [-.91,.35,1.16,1.26,ivory],[.96,-.41,.22,.71,'#82cadd'],[1.61,.27,.99,.66,paper]]){
    line(c,w,...arc(ang,lo,hi));
  }
  for(let j=0;j<83;j++){
    const a=j*2.399,b=sin(51.74*j),r=8+sin(3.3*j)**2*12.91;
    const d=.24+.46*sin(j*.89)**2;
    oval(j%3?paper:'#b2ddfd',r*cos(b)*cos(a),23+r*sin(b),r*cos(b)*sin(a),d,d,d);
  }
}

function opera({loft,oval,loop,line,box,part}){
  line(gold,1.49,[0,-12,0],[0,17,0],[1,23,-1]);
  loft(ink,[[-10.5,0,0,2.51,2.51],[-9.4,0,0,2.62,2.62],[10.3,0,0,2.62,2.62],[11,0,0,2.09,2.09]]);
  oval(gold,0,-12,0,2.91,3.62,2.91);
  for(let j=0;j<3;j++)loop(j%2?edge:brass,0,11+j*2,0,2.27,.82,0,half);
  box('#3e221b',.12,21,-12,4.74,3.72,23);
  oval(gold,0,21,-12,2.89,3.31,3.19);
  for(const z of [0,-24]){
    part(new T.CylinderGeometry(9,5.49,19,24),ink,0,23,z,0,0,-half);
    for(const [x,w] of [[-9,5.68],[-6.5,6.2],[4,8],[8.6,9.17],[10,9.32]])loop(gold,x,23,z,w,1,half);
    oval('#142f43',10,23,z,1.56,8.63,8.63);
    oval('#488ca6',11,24,z+1,.59,6.53,6.63);
    oval('#eaffff',11.56,26,z+2.2,.64,1.68,2.33);
  }
}

function clipboard(parts){
  const {box,loop,oval}=parts;
  box('#793620',0,6,0,2.86,64,47);
  box('#461e19',1.43,6,0,.43,61,43);
  box('#70422b',1.72,6,0,.34,60,42);
  box(steel,2.4,35.4,0,4.53,7,17);
  box('#372a34',4.7,36,0,.76,3.34,15);
  loop(steel,1,40,0,3.83,.93,half);
  for(const s of [-1,1])oval(ink,4.79,35.32,s*6,1.44,1.33,1.28);
  decal(parts,31,35,c=>{
    c.fillStyle='#71432e';c.fillRect(-16,-18,32,36);
    c.fillStyle='#fed382';c.textAlign='center';
    c.font='bold 6.4px serif';c.fillText('EAST END',0,-8.31);
    c.strokeStyle='#fed382';c.lineWidth=.59;
    for(const a of [-1,1]){
      c.beginPath();c.moveTo(a*9,10);c.lineTo(-a*9,-5);c.stroke();
      c.fillRect(a*6.9-2,-4.6,4,4);
    }
    c.font='bold 5.1px serif';c.fillText('DARTS',0,16.3);
  },2,6,0);
}
function pencil({loft,oval,loop}){
  loft('#ebbd8b',[[-18,0,0,.34,.34],[-13,0,0,1.77,1.77]]);
  loft('#ffca12',[[-13,0,0,1.77,1.77],[19,0,0,1.77,1.77]]);
  oval(ink,0,-18,0,.62,1.7,.62);
  loop(steel,0,17,0,1.71,.43,0,half);
  oval('#ff745b',0,19,0,1.76,2.26,1.76);
}

// A straight-sided pyramid with a separate brass sliding weight.
function metronome({part,box,oval,line}){
  const taper=new T.CylinderGeometry(5.44,27,57,4,1).rotateY(PI*.25);
  part(taper,'#793419',0,32,0);
  box('#4b2123',0,4,0,40,7,43);
  box('#bc6a20',0,7,0,38.66,2.86,41);
  box('#592b17',0,61.8,0,9.72,3.61,10.44);
  oval(gold,0,66,0,2.63,3.2,2.63);
  const front=y=>20.97-y*.268;
  for(let s of [-1,1])line(gold,.87,[front(10),10,s*14.3],[front(58),58,s*1.64]);
  for(let j=0;j<14;j++){
    const y=13+j*3.11;
    box(j%3?brass:gold,front(y),y,0,1.34,1.37,17-j*.86);
    box(ink,front(y)+.52,y,-1.1,1.49,.91,5);
  }
  oval(gold,20,10,0,3.37,3.2,3.2);
}
function tick({box,oval}){
  box(edge,0,21,0,1.69,45,1.25);
  box('#f2b84b',1,29,0,3.43,10.4,7.27);
  box(brass,2,31,0,2.4,1.19,7.8);
  oval(steel,1,45,0,1.22,2.46,1.25);
}

function megaphone({loft,box,loop,oval,line}){
  const y=21;
  const horn=(color,rings)=>loft(color,rings.map(([h,w])=>[h,0,0,w,w]),-half,0,y,0);
  horn(red,[[-20,.36],[-19,5],[-9,6.43],[4,10],[21,16],[31,22.8],[33,23.4],[33.5,21]]);
  horn('#8f1023',[[33,21.92],[31,21],[15,12.4],[-3,6],[-9,1]]);
  horn(ink,[[-16,7],[-9,8],[-8,7]]);
  oval(ink,0,y,0,3.16,8.96,8.91);
  for(const [d,w,r,c] of [[32.6,22.3,1.59,ivory],[28,20,.83,gold],[-20,5,1.22,ink],[-15,6.7,.87,steel]]){
    loop(c,d,y,0,w,r,half);
  }
  loft(ink,[[-20,0,0,.12,.12],[-20,0,0,3.2,3.2],[-18.9,0,0,2.62,2.62],
    [7,0,0,2.62,2.62],[11,0,0,4.6,4.6],[14,0,0,4.35,4.35]]);
  box(gold,1,8.6,1,4.63,3,5);
  line('#ff9a7d',.91,[3,y+2,9],[18,y+3,14],[28,y+5,19.7]);
}
function plunger({loft,oval,loop,line}){
  loft('#ae5928',[[-53,0,0,2.66,2.66],[-51,0,0,3.1,3.1],[-31,0,0,2.6,2.6],[32,0,0,2.6,2.6]]);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    line('#e7993b',.13,[2.96*cos(a),-50,2.96*sin(a)],[2.51*cos(a+.04),-31,2.51*sin(a+.04)],[2.51*cos(a+.16),32,2.51*sin(a+.16)]);
  }
  oval('#c87b33',0,-53,0,3,2.11,3);
  loft(red,[[29,0,0,4,4],[35,0,0,6,6],[38,0,0,10,10],[41,0,0,15.62,15.62],
    [46,0,0,18,18],[51,0,0,19.34,19.34],[52,0,0,20.37,20.37],[52.5,0,0,17.71,17.71]]);
  loft('#680e28',[[52.45,0,0,18,18],[49,0,0,17,17],[44,0,0,10,10],[42,0,0,.1,.1]]);
  loop('#8b0d23',0,51,0,19.97,2.13,0,half);
  loop('#ff574d',0,50,0,20.69,.75,0,half);
  loop('#fb473a',0,33,0,5.61,.87,0,half);
  oval('#ff7f63',14,45,9,2.24,4.72,1.69,-.36);
}
function cups({loft,loop,oval,box}){
  box('#362529',0,0,0,17,6,58);
  box(brass,0,3,0,17.33,1.74,58.72);
  for(const z of [-19,0,19]){
    const rings=[[4,0],[4,7.2],[6,6.81],[9,3.24],[11,2.84],[13,4],[16,6.9],[19,8.71],[28,9.1],[28,7.92]];
    loft(gold,rings.map(([y,w])=>[y,0,z,w,w]));
    loop(edge,0,27.6,z,9.43,.82,0,half);
    oval('#874817',0,26,z,8.21,1.8,8.21);
    oval(edge,0,12,z,4.18,2.33,4.18);
    for(const s of [-1,1])loop(gold,0,22,z+s*8.39,3.43,.72,half);
    oval(brass,8.74,21.5,z,1.1,4.41,4.33);
    oval(gold,9.33,21.5,z,.72,3.81,3.8);
  }
}

function medals({box,loop,oval,line}){
  const plush='#630e24';
  box(ink,0,12,0,9,34,61);
  box(ink,-8,42.3,0,5.12,31.62,60,0,0,.32);
  box('#272036',-6.28,42.33,0,4.2,28,55.5,0,0,.32);
  box(plush,4.43,12.14,0,2.17,30.58,57.3);
  for(const z of [-19,0,19]){
    for(const s of [-1,1]){
      line('#da1033',2.91,[6.18,27,z+s*4.6],[6.18,19,z+s*1.4]);
      line('#f7835e',.61,[8.82,27,z+s*4.6],[8.82,19,z+s*1.4]);
    }
    loop(gold,6.68,18,z,2.31,.49,half);
    oval(brass,6.17,10,z,1.74,8.3,8.3);
    oval(gold,7.21,10,z,1.74,7.72,7.72);
    loop(ivory,8.65,10,z,6.28,.48,half);
    box(brass,8.9,10,z,1.08,6.91,2.21);
  }
  box(gold,-10.53,56,0,4,4.62,9);
}

function mosaic(parts){
  const {oval,loop}=parts;
  const tile=new T.CylinderGeometry(21.3,21.3,3.88,48).rotateZ(-half);
  parts.part(tile,'#774230');
  loop(brass,1.63,0,0,21.12,.53,half);
  decal(parts,41,41,c=>{
    c.fillStyle='#efe1c9';c.fillRect(-22,-22,44,44);
    for(const [i,col] of [red,'#faf0ca','#107268','#0f7773','#fff3bc',red,'#f69652','#f4eed3','#177070','#1f6b5e'].entries()){
      const n=i===0?1:5*i+3;
      for(let j=0;j<n;j++){
        c.rotate(tau/n);
        c.fillStyle=j%3?col:j%2?col:'#ffc270';
        c.fillRect(-.87,2*i,1.72,1.83);
      }
    }
    c.fillStyle=red;c.beginPath();c.arc(0,0,2.1,0,tau);c.fill();
  },2.04,0,0,20.5);
}
const silver={x:4.36,y:32,r:14.5,stretch:1.174};
// Reflect the viewer across the moving glass and use the glass itself
// as the near plane. Its four corners stay at the texture corners even
// when Stan tips the handle or we cut to the other side of the runway.
function mirrorView(){
  const centre=new T.Vector3(),normal=new T.Vector3(),delta=new T.Vector3();
  const right=new T.Vector3(),up=new T.Vector3(),basis=new T.Matrix4();
  return (frame,viewer,lens)=>{
    if(!frame.visible)return false;
    frame.updateWorldMatrix(true,false);
    const m=frame.matrixWorld;
    centre.set(silver.x,silver.y,0).applyMatrix4(m);
    normal.setFromMatrixColumn(m,0).normalize();
    viewer.getWorldPosition(lens.position);
    const d=delta.subVectors(lens.position,centre).dot(normal);
    if(d<.01)return false;
    lens.position.addScaledVector(normal,-2*d);
    right.setFromMatrixColumn(m,2);
    up.setFromMatrixColumn(m,1);
    const w=silver.r*right.length(),h=silver.r*silver.stretch*up.length();
    lens.quaternion.setFromRotationMatrix(basis.makeBasis(right.normalize(),up.normalize(),normal.negate()));
    delta.subVectors(centre,lens.position);
    const x=delta.dot(right),y=delta.dot(up);
    lens.near=d;lens.far=d+570;
    lens.projectionMatrix.makePerspective(x-w,x+w,y+h,y-h,d,lens.far);
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
    return true;
  };
}
function mirror(parts){
  const {box,oval,loop,part,map,loft}=parts;
  loft(brass,[[-18,0,0,3.15,3.15],[-15,0,0,2.62,2.62],[13,0,0,2.62,2.62],[17,0,0,4,4]]);
  box(gold,2.52,0,0,.2,32,1.1);
  oval(gold,0,-18,0,3.71,4.17,3.75);
  oval('#73411c',0,32,0,4.1,19.5,16.8);
  for(const [x,r,c] of [[1.67,16.42,gold],[2,15.1,edge],[3.22,14.47,brass]]){
    part(new T.TorusGeometry(r,.95,8,42).scale(1,1.18,1),c,x,32,0,0,half);
  }
  for(let j=0;j<24;j++){
    oval(gold,2,32+18.67*cos(j*PI/12),15.88*sin(j*PI/12),1.54,1.46,1.77);
  }
  loop(gold,1,53,0,2.12,.77,half);
  // Enamel reverse, with the paired diamonds from Stan's shirt.
  oval('#101940',-3.18,32,0,1.72,17.11,14.49);
  part(new T.TorusGeometry(14.36,1.16,8,42).scale(1,1.18,1),gold,-3,32,0,0,half);
  for(const dy of [-5.93,5.93]){
    for(const [x,size,t] of [[-4.8,6.51,gold],[-5.16,4.58,'#254aaa']]){
      part(new T.OctahedronGeometry(1).scale(.97,size,.7*size),t,x,32+dy,0);
    }
  }
  // CircleGeometry's U points down local -Z, while the reflected
  // camera's right points up +Z. Flip once, at the texture.
  const target=new T.WebGLRenderTarget(144,172);
  target.texture.repeat.x=-1;
  target.texture.offset.x=1;
  map(target.texture,target,mirrorView());
  const g=new T.CircleGeometry(silver.r,48).scale(1,silver.stretch,1);
  const f=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<g.attributes.position.count;i++){
    f[3*i]=2*g.attributes.uv.getX(i)-1;
    f[3*i+1]=2*g.attributes.uv.getY(i)-1;
    f[3*i+2]=10.3;
  }
  g.setAttribute('finish',new T.BufferAttribute(f,3));
  part(g,'#fffdf1',silver.x,silver.y,0,0,half);
}


function board(parts){
  const {box}=parts;
  box('#62311d',0,0,0,4.63,68,53);
  box('#22151e',2.37,0,0,1.5,63,48);
  decal(parts,47,62,c=>{
    c.fillStyle='#15262c';c.fillRect(-24,-32,48,64);
    c.fillStyle='#fffbe2';c.textAlign='center';
    c.font='bold 6px serif';c.fillText('THE RUN',0,-22);
    c.strokeStyle='#f5ecd9';c.lineWidth=1;
    function stroke(x,y,u,v){
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
    }
    stroke(-21,-19.4,21,-19.4);
    for(let j=0;j<8;j++){
      const x=(j%3)*14-18.6,y=Math.floor(j/3)*15-15;
      for(let k=0;k<(j===7?3:4);k++)stroke(x+k*2.62,y+.73*sin(k+j),x+k*2.52-.93,y+9.1+.68*cos(j));
      if(j<7)stroke(x-2,y+8,x+9.2,y-.48);
    }
  },3.18);
}
function chalk({loft,oval}){
  loft(ivory,[[-4,0,0,1.62,1.62],[-3.8,0,0,1.77,1.77],[10.7,0,0,1.77,1.77],[13,.18,0,1.21,1.28]]);
  oval(paper,.18,12.76,0,1.29,.54,1.34,0,0,.31);
}

function feather({line,oval,loft}){
  loft(gold,[[-12.3,0,0,.71,.71],[-10.8,0,0,2.62,2.62],[10,0,0,2.62,2.62],[13.4,0,0,.72,.72]]);
  const pink='#e94887';
  line('#f8dab2',.69,[0,-13,0],[0,11,0],[0,37,-6],[0,55,-14]);
  for(let j=0;j<39;j++){
    const t=j/38,y=10+t*44,z=-14*t**1.55;
    const r=1+12.46*sin(PI*t)**.62;
    for(const s of [1,-1]){
      const w=(s>0?r:r*.78)*(j%7?1:.56);
      const pts=[[.1,y,z],[1.19,y+3.2,z+s*w*.54],[.1,y+3+5*sin(PI*t)+1.6*cos(j),z+s*w]];
      line(j%5===0?'#ffacc8':j%3?pink:'#bf2968',.98,...pts);
    }
  }
  oval(ink,-.2,-13,0,.8,2.73,.8);
}
function ticketBand({loft,oval,box,line,loop},t){
  for(const s of [-1,1]){
    const z=6.4*s;
    line(t,2.5,[0,0,0],[-2,-14,z],[0,-31,z*.62],[0,-42,0]);
    line(tint(t,1.87),.49,[2.31,.3,0],[.42,-14,z],[2.26,-31,z*.62],[2.43,-42,0]);
  }
  loop(gold,0,-43,0,4.11,.76,half);
  box(ink,0,-62,0,2.47,32,25);
  box(steel,1,-62,0,1.68,31,24);
  box(ivory,2,-62,0,1.63,29,22);
  box(t,3.04,-51,0,.74,5.41,22);
  box(ink,2.96,-46,0,2.71,6.31,4.11);
  oval(t,3.25,-61,0,1.46,5.11,5.2);
  for(let j=0;j<3;j++)box(ink,3.23,-69.1-j*2.23,0,.52,.82,17);
  loft(gold,[[-48,0,0,1.45,1.45],[-45,0,0,1,1]]);
}

export const cabinet={tickets,bell,cloth,lighthouse,opera,clipboard,pencil,
  megaphone,metronome,tick,plunger,cups,medals,mosaic,mirror,board,chalk,feather,
  redPass:p=>ticketBand(p,red),bluePass:p=>ticketBand(p,'#1668e2')};
export const propsByRival={
  nell:['tickets'],pip:['bell','cloth'],brock:['lighthouse'],reg:['opera'],vera:['clipboard','pencil'],
  eli:['cloth'],frank:['metronome','tick'],gus:['megaphone'],ada:['plunger'],
  raf:['cups'],pat:['medals'],stan:['mirror'],ivy:['mosaic'],tess:['board','chalk'],
  alf:['feather'],remy:['redPass','bluePass']
};
