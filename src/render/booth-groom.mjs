// The ear cups press the hair close at the temples. Both cuts grow
// from the radial slices of the fitted skull, including the nape.
import * as T from '../../vendor/three/three.module.min.mjs?v=183';
import {mix,sat} from './form.mjs?v=183';
import {sweep,plume} from './groom.mjs?v=183';

const {cos,sin,PI}=Math;
const steps=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
const smooth=x=>{const u=sat(x);return u*u*(3-2*u);};
const scatter=n=>{const x=sin(n*472.87+.037)*15731;return x-Math.floor(x);};

function scalp(part,rig,des){
  const pos=[],tris=[],uv=[],shade=[];
  const cols=84,rows=16;
  const floor=a=>{
    const t=Math.acos(cos(a));
    const recession=smooth((t-.69)/.48);
    const sideburn=6.6*Math.exp(-(((t-1.09)/.104)**2));
    const temple=des?0:(4.19+.63*sin(46*a))*Math.exp(-(((t-.895)/.144)**2));
    const nape=19*smooth((t-1.52)/1.07);
    return (des?50.87:49.3)+1.43*sin(5.8*t)+.47*cos(21*a)+.58*sin(13*a)-15.8*recession-sideburn-temple-nape;
  };
  const top=des?73.26:72.16;
  function at(a,y,rise=0){
    const root=smooth((y-floor(a))/2.47),crown=smooth((y-56)/10);
    const r=rig.radius(a,y)-.62+root*(1.7+.16*cos(25*a+y*.28));
    const dome=Math.sqrt(Math.max(0,1-((y-39)/(top-39))**2));
    const radius=mix(r,29.98*dome,crown)+rise;
    return [mix(-1.6,-3.2,crown)+cos(a)*(radius+2.12*crown*dome),y,sin(a)*radius];
  }
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const a=i*2*PI/cols,u=j/rows;
    const y=mix(floor(a),top,sin(u**1.23*PI*.5));
    const k=pos.length/3;
    pos.push(...at(a,y));uv.push(4*i/cols,u,2);
    shade.push(.75+.23*sin(7*a+2*u)+.12*cos(25*a-3*u));
    if(i&&j)tris.push(k-cols-2,k-1,k,k,k-cols-1,k-cols-2);
  }
  const cap=new T.BufferGeometry();
  cap.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  cap.setAttribute('finish',new T.Float32BufferAttribute(uv,3));
  cap.setAttribute('shade',new T.Float32BufferAttribute(shade,1));
  cap.setIndex(tris);cap.computeVertexNormals();
  const n=cap.attributes.normal,b=new T.Vector3(),d=b.clone();
  for(let j=0;j<=rows;j++){
    const k=j*(cols+1);
    b.fromBufferAttribute(n,k).add(d.fromBufferAttribute(n,k+cols)).normalize();
    n.setXYZ(k,b.x,b.y,b.z);n.setXYZ(k+cols,b.x,b.y,b.z);
  }
  part(cap,des?'#17141b':'#6b200c');
  return {at,floor,top};
}

// Each coil is a small twisted dome cut into the scalp at its root.
// The directions across a ring span the tangent plane of the head.
function coil(part,at,a,h,ny,size,phase,colour){
  const c=cos(a),s=sin(a),r=Math.sqrt(Math.max(0,1-ny*ny));
  const [x,y,z]=at(a,h,.23*sin(phase*.93)-.31);
  const ps=[],norm=[],tris=[],uv=[],cols=h<35||c<-.48?6:9;
  const turn=.87+.27*sin(phase),lean=.17+.16*cos(phase);
  for(let j=0;j<=5;j++){
    const v=j*.2,lat=mix(-.81,PI*.5,v);
    const rad=cos(lat)*(1+.12*sin(PI*v)),height=.78*sin(lat)-(j===5?.21:0);
    for(let i=0;i<=cols;i++){
      const u=i/cols,t=2*PI*u+phase-turn*v;
      const twist=sin(2*t+v*8);
      const thick=size*(1+rad*(.105*twist+.084*cos(3*t-v*4)));
      const d=cos(t)*rad+lean*cos(phase)*v,b=sin(t)*rad+lean*sin(phase)*v;
      const f=height+.116*twist*rad+.19*b;
      const k=ps.length/3;
      ps.push(x+thick*(c*(r*f-ny*b)-s*d),y+thick*(ny*f+r*b),z+thick*(s*(r*f-ny*b)+c*d));
      const peak=height+.167*cos(t+4*v)*rad+.43;
      const dx=.72*d-.17*twist*rad,dy=.76*b+.14*cos(2*t+v*8)*rad;
      norm.push(c*(r*peak-ny*dy)-s*dx,ny*peak+r*dy,s*(r*peak-ny*dy)+c*dx);
      uv.push(u,v,1.4);
      if(i&&j){
        if(j<5)tris.push(k-cols-2,k-1,k);
        tris.push(k-cols-2,k,k-cols-1);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(ps,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  g.setAttribute('finish',new T.Float32BufferAttribute(uv,3));
  g.setIndex(tris);part(g,colour);
}

function crop(part,{at,floor,top}){
  const lock=(...args)=>sweep(part,...args);
  const coal=['#110f18','#1a181f','#2b2628','#141319','#17141a','#393437','#27232b'];
  const salt=['#575254','#726967','#8e8178','#746969','#625d60'];
  const count=597;
  for(let i=0;i<count;i++){
    const a=2.39996*i+.044*sin(i*137),s=sin(a);
    const h=top-(top-19.3)*(i+.6)/count+.97*sin(39.2*i)*Math.min(1,i/23);
    const edge=floor(a);
    if(h<edge+.64||h<27&&Math.abs(s)>.78)continue;
    const ny=(h-39)/(top-39);
    const fade=smooth((h-edge+1.7)/9.14);
    const size=(2.51+1.46*fade)*(.742+.485*scatter(i))*(.64+.36*smooth((h-21)/15));
    const grey=scatter(17.73*i+2.19)<.038+.68*(1-fade)*Math.abs(s);
    const tone=grey?salt[(i*7)%5]:coal[(i*11)%7];
    coil(part,at,a,h,ny,size,63.24*i,tone);
  }
  for(let i=0;i<21;i++){
    const a=1.17*(i/10-1)+.036*sin(i*7),h=floor(a)+.71+1.47*scatter(i);
    coil(part,at,a,h,(h-39)/(top-39),1.69+.67*scatter(11*i),i*.92,coal[i%7]);
  }
  for(const side of [-1,1])for(let j=0;j<17;j++){
    const a=side*(.91+.184*j/16);
    const h=32.8+.83*cos(j*6.27)-2.41*scatter(j);
    const path=steps(6,t=>at(a+side*(.14*t-.023*sin(PI*t)+.034*sin(j+5*t)),h+.71*sin(j)+9.43*t,
      -.34+2.56*sin(PI*t)+1.42*t));
    lock(j%3===0?coal[j%7]:salt[(j*2)%5],path,.51,.43,{up:[cos(a),.1,sin(a)],steps:6,sections:5,root:.021,type:1.2});
  }
  for(const side of [-1,1])for(let i=0;i<23;i++){
    const a=side*(.897+.038*sin(i)+.138*scatter(i));
    const h=33.32+.43*i+.32*sin(5.92*i);
    coil(part,at,a,h,(h-39)/(top-39),1.39+.69*scatter(i),i*.92,i%5?salt[i%5]:coal[i%7]);
  }
  for(const side of [-1,1])for(let i=0;i<36;i++){
    const a=side*(.83+scatter(i)*.66);
    const h=floor(a)+scatter(i+.57)*10.58;
    const path=steps(5,t=>at(a+side*(.17*t+.04*sin(4*t+i)),h-1.73+6.5*t,-.43+sin(PI*t)*1.69));
    const tone=i%3===0?coal[(i*3)%7]:salt[(i*3)%5];
    lock(tone,path,.42+.31*scatter(i+.11),.46,{up:[cos(a),0,sin(a)],root:.035,taper:1.35,steps:5,sections:5,type:1.2});
  }
}

// The quiff rises at the part, clears the brow and folds back below
// the headphones. The fringe rolls in the opposite direction.
function copper(part,{at,floor}){
  const root='#66200f',low='#7a260b',copper='#a3370d',light='#bf4d14',ginger='#d8621b';
  const front=(c,...path)=>plume(part,c,path,[1,.32,.18],18);
  const side=(c,s,...path)=>plume(part,c,path.map(([x,y,z,...q])=>[x,y,z*s,...q]),[.32,.16,s],14);
  // A broad, dark return under the band. Each half turns down at a
  // different height and tapers just inside the hairline at the neck.
  for(const s of [-1,1]){
    side(low,s,[3,48,15,3,1],[-9,59,20,10,5],[-20,51,23,11,5],[-29,38,15,9,5],[-29,25,10,6,3],[-22,16,10,.08,.08]);
    side(root,s,[-8,63,3,5,3],[-19,61,12,10,6],[-30,50,11,12,5],[-33,36,7,10,5],[-28,22,5,7,4],[-24,14,1,.08,.07]);
    side(copper,s,[-5,63,10,3,2],[-20,64,10,7,4],[-30,55,10,7,4],[-34,37,11,6,4],[-28,19,8,.07,.06]);
    side(low,s,[10,49,15,3,1],[5,56,24,8,5],[-11,55,24,10,6],[-24,42,20,9,5],[-26,29,13,6,3],[-24,19,12,.07,.06]);
    side(copper,s,[11,27,23,.08,.06],[11,36,27,4,2.2],[6,42,28,6,3],[-7,41,27,6,3],[-19,36,20,.08,.09]);
    side(light,s,[15,36,20,.6,.4],[12,43,26,5,3],[5,45,28,5,3.1],[-5,42,29,3.6,2.13],[-10,36,26,.07,.08]);
    side(copper,s,[15,41,19,.1,.1],[16,47,23,5,4],[10,51,27,6,3],[3,49,28,6,3],[-8,44,24,.1,.1]);
    for(let j=0;j<7;j++){
      const a=s*(.864+.037*j),h=floor(a)-.45;
      const path=steps(6,t=>at(a+s*(.24*t+.03*sin(PI*t+j)),h+8.8*t,-.64+1.71*sin(PI*t)+.46*t));
      sweep(part,j%3?low:copper,path,.5,.38,{up:[.51,0,s],root:.044,type:1.2,steps:6,sections:5});
    }
  }
  front(low,[10,52,8,3,1],[12,64,5,9,6],[4,68,-8,12,6],[-8,63,-15,11,5],[-24,54,-14,9,5],[-31,36,-7,.07,.07]);
  front(copper,[16,49,9,2,1],[17,60,12,6,4],[8,66,16,8,5],[-8,59,22,9,4],[-21,48,17,7,5],[-25,34,13,.1,.1]);
  front(low,[20,47,10,2,1],[20,56,15,6,4],[17,58,19,8,5],[10,53,23,9,6],[4,46,27,7,4],[-7,41,24,.1,.1]);
  front(light,[21,47,10,.51,.4],[24,53,14,4,3],[22,55,19,5,3],[17,51,23,4,3],[9,44,25,.07,.07]);
  front(copper,[20,46,8,1.31,.8],[24,57,10,4,3],[17,63,15,6,4],[8,61,20,6,4],[-2,53,25,4,2.5],[-9,47,23,.1,.1]);
  // Turn over a raised centre and let a narrow edge catch the key.
  front(root,[21,46,9,2,1],[26,52,3,7,4.6],[26,52,-9,9,7],[21,48,-19,7,5],[14,40,-24,4,3],[9,34,-24,.07,.07]);
  front(copper,[21,47,10,1,.8],[24,56,6,7,5],[20,66,-2,12,7],[13,69,-12,12,8],
    [5,59,-21,10,6],[-8,48,-25,7,4],[-23,36,-13,.06,.06]);
  front(light,[22,47,10,1,.7],[28,56,5,5,4],[27,62,-4,8,6],[21,61,-16,8,6],[13,52,-23,7,5],
    [6,47,-27,5,3],[-7,42,-25,.06,.06]);
  front(copper,[22,47,10,1,.51],[30,54,5,5,4],[31,56,-5,6,4],[26,54,-17,6,4],
    [16,49,-24,4,3],[10,43,-27,.08,.08]);
  front(ginger,[21,48,9,.4,.43],[29,59,2,2.7,1.8],[27,67,-6,4,3],[21,70,-16,4.7,3.7],
    [16,66,-23,3,2],[10,58,-26,.08,.07]);
  // Distinctive copper flick with a fine golden return.
  front(low,[23,46,10,1,1],[29,52,6,4,3],[34,52,1,5,4],[35,47,-6,5,3.67],[31,46,-12,4,3],[26,51,-19,.09,.09]);
  front(light,[21,46,11,1,1],[28,51,7,4,3],[34,50,2,5,3.74],[35,45,-4,4.71,3.2],[32,44,-10,3.62,2.61],
    [30,47,-15,2.1,1.5],[29,51,-16,.11,.1]);
  front(ginger,[27,49,8,.4,.3],[32,52,5,2,1.36],[37,51,0,2.3,1.74],[38,47,-6,2.1,1.61],[36,46,-11,1.2,.88],[32,49,-14,.06,.07]);
}

export function hair({part},p,rig,des=p.id==='des'){
  const head=scalp(part,rig,des);
  const shaded=(g,c)=>{
    const {position,normal}=g.attributes;
    const dark=new Float32Array(position.count);
    const n=new T.Vector3(),r=n.clone();
    for(let i=0;i<position.count;i++){
      n.fromBufferAttribute(normal,i);
      r.fromBufferAttribute(position,i);r.x+=2.34;r.y-=38;r.normalize();
      dark[i]=(.48+.52*smooth((n.dot(r)+.39)*.89))*(g.attributes.shade?.getX(i)??1);
    }
    g.setAttribute('shade',new T.BufferAttribute(dark,1));
    part(g,c);
  };
  if(des)crop(shaded,head);
  else copper(shaded,head);
}
