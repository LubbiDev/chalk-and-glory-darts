// The clasp is in the coordinate frame of the closed hand. Only the
// short bow above the swivel is rigid. The dial hangs from that swivel
// and the two ends of the chain attach to the case.
import * as T from '../../vendor/three/three.module.min.mjs?v=148';
const {min,max,cos,sin,PI}=Math;
const clamp=(a,b=0,c=1)=>max(b,min(c,a));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const v=(...a)=>new T.Vector3(...a);
const q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
export const clasp=[31.99,8.1,-5.32];
export const bead=1.78;
const reach=v(.139,-1,-.615).normalize();
export const swivel=v(...clasp).addScaledVector(reach,12.05).toArray();
export const links=28;
export const pinRadius=1.04;
export const bob=26.02;
const dt=1/120,gravity=2390;
const halfSpan=13.82,hanger=40.46,step=4.08;
const down=v(0,-1,0);
const lower=v(0,-bob,0);
const work=v(),temp=v();

// The stage path is in a right-hand reference frame even when a watch
// is carried on the other arm. Give the elbow clearance before the lift.
// The dial can turn on its spindle without turning the wrist with it.
export function holdWatch(id,t,walk,speed,concede=false){
  const dot=id==='dot';
  const tempo=dot?1.22:1,age=t/tempo;
  const idle=sin(t*(walk?2.42:2.52)+(walk?0:.25));
  const raise=walk?ease((t-(dot?.58:.44))/(dot?.92:.9)):ease(age/.79);
  const turn=walk?ease((t-1.58)/.73):ease((age-1.15)/.73);
  const peek=walk?sin(PI*ease((t-1.23)/.8)):sin(PI*ease((age-.14)/.68));
  const pulse=walk?cos(PI*t/(.46*speed))*(1-ease((t/(.46*speed)-2.24)/.76)):0;
  // Dot checks the time, gives the watch a little lift to make
  // sure, then lets the case fall back towards her waistcoat.
  const lower=concede?ease((age-1.08)/.79):0;
  const tap=concede?sin(PI*ease((age-.83)/.37)):0;
  const held=1-raise,arc=sin(PI*raise);
  const wrist=v(66+held*(-5+4.2*pulse)+2*turn+11*arc+(dot?0:4),
    42+peek*(walk?4:7)+idle*1.42-held*(92-3.3*pulse)+turn*2.4,
    50+8*turn-14*held+8.7*arc);
  const palm=q(-.391-.061*raise+.04*peek,
    concede?.17+.23*raise+.41*lower:.17+.224*raise+.046*turn,
    concede?.142+.336*raise-.51*lower+.057*tap:.142+.451*raise+.032*peek);
  if(concede){
    wrist.x-=7*lower;
    wrist.y-=29*raise+45*lower-7*tap;
    wrist.z-=14*raise+22*lower;
  }
  const grip=v(...clasp).applyQuaternion(palm).add(wrist);
  const pin=v(...swivel).applyQuaternion(palm).add(wrist);
  const yaw=.43-.2*held-.34*turn+.047*idle+.29*peek+(concede?.43*raise+.32*lower:0);
  const bend=.71+.48*raise;
  return {palm,wrist,grip,pin,yaw,bend};
}

// Distance constraints act on the two neighbouring masses. Both ends
// of the chain remain fixed to the two tiny eyelets under the bezel.
function eyelets(points,frame){
  const {rot,pin,size}=frame;
  for(const s of [-1,1]){
    const end=points[s<0?0:links];
    end.set(0,-hanger,s*halfSpan).multiplyScalar(size).applyQuaternion(rot).add(pin);
  }
}
function chainInitial(frame){
  const points=Array.from({length:links+1},()=>v());
  eyelets(points,frame);
  const mid=points[0].clone().lerp(points[links],.5);
  const far=(step*links-PI*halfSpan)*.5;
  const across=points[links].clone().sub(points[0]).normalize();
  for(let i=1;i<links;i++){
    const walk=i*step,arc=clamp((walk-far)/halfSpan,0,PI);
    const z=-halfSpan*cos(arc);
    const y=min(far,walk,step*links-walk)+halfSpan*sin(arc);
    points[i].copy(mid).addScaledVector(down,y*frame.size).addScaledVector(across,z*frame.size);
  }
  return points;
}
// Solve all of the link lengths at once. The constraint matrix has
// just three diagonals since each segment only shares its two endpoints.
// Projection one link at a time visibly stretched the first few links
// when a fast-moving hand came to rest.
const axes=Array.from({length:links},()=>v());
const nextRow=new Float64Array(links),rhs=new Float64Array(links);
function project(points,length){
  for(let j=0;j<links;j++){
    const dir=axes[j].subVectors(points[j+1],points[j]);
    const gap=dir.length();
    dir.multiplyScalar(1/max(.00001,gap));
    rhs[j]=gap-length;
  }
  let lower=0;
  for(let j=0;j<links;j++){
    const upper=j<links-1?-axes[j].dot(axes[j+1]):0;
    const weight=(j===0||j===links-1?1:2)+.00001;
    const inv=1/(weight-(j?lower*nextRow[j-1]:0));
    nextRow[j]=upper*inv;
    rhs[j]=(rhs[j]-(j?lower*rhs[j-1]:0))*inv;
    lower=upper;
  }
  for(let j=links-1;j>=0;j--){
    if(j<links-1)rhs[j]-=nextRow[j]*rhs[j+1];
    if(j)points[j].addScaledVector(axes[j],rhs[j]);
    if(j+1<links)points[j+1].addScaledVector(axes[j],-rhs[j]);
  }
}
function constrain(points,inv,frame,passes){
  const {size,pin,rot}=frame;
  const d=step*size;
  for(let k=0;k<passes;k++){
    project(points,d);
    // Collide with the disc in the coordinate frame of its spindle.
    // Keep the first loose links below the lugs, even on a downstroke.
    for(let j=1;j<links;j++){
      const point=points[j];
      if(point.y<pin.y-54*size)continue;
      work.subVectors(point,pin).applyQuaternion(inv).multiplyScalar(1/size);
      work.y=min(work.y,-hanger);
      if(Math.abs(work.x)<7.1&&Math.abs(work.z)<20.9){
        work.y=min(work.y,-bob-Math.sqrt(20.9**2-work.z**2));
      }
      point.copy(work).multiplyScalar(size).applyQuaternion(rot).add(pin);
    }
  }
}
function solveChain(frame,prev,last){
  const points=prev?prev.points.map(p=>p.clone()):chainInitial(frame);
  const inv=frame.rot.clone().invert();
  if(!prev){
    // Let the new chain find its catenary before the first exposure.
    for(let k=0;k<42;k++){
      for(let j=1;j<links;j++)points[j].y-=.68;
      constrain(points,inv,frame,4);
    }
  }else{
    eyelets(points,frame);
    for(let j=1;j<links;j++){
      const p=points[j];
      if(last)p.addScaledVector(work.subVectors(p,last.points[j]),.962);
      p.addScaledVector(frame.load,dt*dt);
    }
  }
  constrain(points,inv,frame,6);
  frame.points=points;
}

// Keep a narrow cone of motion when the fingers are wrapped around the
// swivel. A collision is solved against the closed hand, then the weight
// is projected back to the pendulum radius. Coordinates are in model units.
const pads=[[0,0,0,9],[9,2,0,9],[19,1,0,10],[26,4,0,6.33],
  [26,-1,-1,5.61],[27.62,-6.15,-1,2.11],[26.45,-6.42,-4.16,2.16],
  [24.31,-6.22,-5.42,2.16],[28,10,-6,3.47],[32,10,-1,3.51]];
function dial(frame,prev,last){
  const {pin,palm,wrist,yaw,size}=frame;
  const r=bob*size;
  const centre=prev?prev.centre.clone():lower.clone().multiplyScalar(size).add(pin);
  if(prev){
    if(last)centre.addScaledVector(work.subVectors(centre,last.centre),.951);
    else centre.add(work.subVectors(pin,prev.pin));
    centre.addScaledVector(frame.load,dt*dt);
  }
  const swivel=q(0,yaw,0),rot=new T.Quaternion();
  const inv=new T.Quaternion(),arm=v(),normal=v();
  for(let k=0;k<6;k++){
    arm.subVectors(centre,pin).normalize();
    if(arm.y>-.925){
      arm.y=0;
      arm.setLength(Math.sqrt(1-.925**2));
      arm.y=-.925;
    }
    centre.copy(pin).addScaledVector(arm,r);
    rot.setFromUnitVectors(down,arm).multiply(swivel);
    inv.copy(rot).invert();
    let blocked=false;
    for(const [x,y,z,pad] of pads){
      temp.set(x,y,z).applyQuaternion(palm).add(wrist).sub(centre).applyQuaternion(inv);
      const dx=Math.abs(temp.x)-size*4.67;
      const m=Math.hypot(temp.y,temp.z);
      const dz=m-size*18.86;
      const gap=Math.hypot(max(0,dx),max(0,dz))+min(0,max(dx,dz));
      if(gap>=pad+.28)continue;
      const edge=dz>0||dz>dx;
      const depth=edge?max(.0001,dz)/max(.0001,m):0;
      normal.set(dx>0||dx>=dz?Math.sign(temp.x)*max(dx,.0001):0,temp.y*depth,temp.z*depth);
      normal.applyQuaternion(rot).normalize();
      centre.addScaledVector(normal,gap-pad-.28);
      blocked=true;
    }
    if(!blocked)break;
  }
  frame.rot=rot;
  frame.centre=centre.copy(lower).multiplyScalar(size).applyQuaternion(rot).add(pin);
}

// A fixed step with addressable samples gives the same poses at 30,
// 60 and 120 Hz, on a backward seek, and after a call from another scene.
export function suspension(id,speed,walk,concede=false){
  const size=id==='dot'?.848:.697;
  const frames=[];
  const reach=walk?1.38*speed:0;
  function next(){
    const i=frames.length,t=i*dt;
    const frame=holdWatch(id,t,walk,speed,concede);
    frame.size=size;
    frame.load=v(0,-gravity,0);
    if(walk&&t<reach){
      // The wearer decelerates through the last step. Preserve
      // momentum relative to the hand while the feet come to rest.
      frame.load.x=548*sin(PI*ease((t-reach+.55)/.55));
      frame.load.z=89*sin(t*PI/(.46*speed));
    }
    const prev=frames[i-1],last=frames[i-2];
    dial(frame,prev,last);
    solveChain(frame,prev,last);
    frames.push(frame);
  }
  const samples=Array.from({length:links+1},()=>v());
  return function pose(seconds){
    const t=clamp(seconds,0,9),step=t/dt,i=Math.floor(step),part=step-i;
    while(frames.length<=i+1)next();
    const a=frames[i],b=frames[i+1];
    const frame=holdWatch(id,t,walk,speed,concede);
    const rot=a.rot.clone().slerp(b.rot,part);
    // Evaluate the exact animated parent at this time. Interpolate
    // offsets from it, never the world position of the joint itself.
    const delta=temp.copy(a.pin).lerp(b.pin,part).sub(frame.pin);
    for(let j=0;j<=links;j++)samples[j].copy(a.points[j]).lerp(b.points[j],part).sub(delta);
    const f={...frame,rot,size,points:samples};
    eyelets(samples,f);
    return f;
  };
}

// A single pendulum is sufficient for a ribbon, stem or strip of
// tickets. Carry the actual attachment point through the same fixed
// clock as the watch and constrain the maximum swing near the wrist.
export function weightedDrop(support,length,maxAngle=.31,decay=.96){
  const path=[];
  const arm=v(),load=v(0,-gravity*dt*dt,0);
  const swing=-cos(maxAngle);
  function step(){
    const i=path.length;
    const {pin}=support(i*dt);
    const p=path[i-1],last=path[i-2];
    const centre=p?p.centre.clone():pin.clone().addScaledVector(down,length);
    if(last)centre.addScaledVector(arm.subVectors(centre,last.centre),decay);
    else if(p)centre.add(arm.subVectors(pin,p.pin));
    centre.add(load);
    arm.subVectors(centre,pin).normalize();
    if(arm.y>swing){
      arm.y=0;
      arm.setLength(sin(maxAngle));arm.y=swing;
    }
    centre.copy(pin).addScaledVector(arm,length);
    path.push({pin,centre,rotation:new T.Quaternion().setFromUnitVectors(down,arm)});
  }
  return seconds=>{
    const t=clamp(seconds,0,8.5),k=t/dt,i=Math.floor(k);
    while(path.length<i+2)step();
    const pose=support(t);
    pose.rot=path[i].rotation.clone().slerp(path[i+1].rotation,k-i);
    return pose;
  };
}
