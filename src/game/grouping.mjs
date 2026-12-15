// Board units, tip at the origin, local +Z towards the tail. Negative
// pitch raises the flight. Clearance is a 3D test, independent of the
// camera and of the player's line of sight through the folded vanes.
import {rivalKit} from './rival-kit.mjs?v=124';

// Distance from the shoulder of a pressed flight, half span. The
// renderer and the four-vane sight test use the same outline.
export const vaneProfile=[
    [0,.00035],[.005,.011],[.018,.032],[.04,.066],[.063,.097],[.081,.116],[.09,.119],
    [.11,.122],[.13,.124],[.15,.126],[.17,.128],[.19,.130],[.21,.132],[.23,.133],
    [.25,.134],[.27,.135],[.29,.1352],[.31,.135],[.33,.134],[.342,.133],[.35,.132],
    [.357,.127],[.37,.110],[.4,.069],[.424,.034],[.429,.028],[.43,.024]
  ];

const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const cross=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const move=(a,b,s)=>({x:a.x+s*b.x,y:a.y+s*b.y,z:a.z+s*b.z});
const length=a=>Math.sqrt(dot(a,a));

// A turned part is the convex envelope of its circular cuts. Keep the
// steel, grip and stem separate so a waist near the collar stays open.
// Each pair of opposing leaves forms one *thin* sheet, not a radial disc.
function part(rows,skin=0,crown=false){
  const hull=[];
  for(const p of rows){
    while(hull.length>1){
      const a=hull.at(-2),b=hull.at(-1);
      if((p[1]-b[1])*(b[0]-a[0])<(b[1]-a[1])*(p[0]-b[0]))break;
      hull.pop();
    }
    hull.push(p);
  }
  const r=Math.max(...rows.map(p=>p[1]));
  return {hull,skin,crown,lo:rows[0][0],hi:rows.at(-1)[0],r:Math.hypot(r,skin)};
}
const standard=[
  part([[0,.00245],[.013,.00325],[.057,.0075],[.181,.0083],[.21,.0083]]),
  part([[.21,.007],[.212,.014],[.221,.019],[.233,.024],[.248,.0297],[.265,.0344],
    [.615,.0344],[.631,.0301],[.638,.0295],[.656,.024],[.676,.0195],[.681,.017]]),
  part([[.675,.017],[.678,.02],[.684,.02],[.706,.019],[1.045,.018],[1.12,.014]]),
  part(vaneProfile.map(([z,r])=>[1.03+z,r+.00012]),.0036,true)
];

// Same mounting transform as boardModel in dart-rig. Retain the actual
// kit's stem length and flight outline, including during a queued visit.
const stock=new WeakMap();
function shape(dart){
  const data=dart.mesh?.userData||dart;
  const kit=data?.rivalId&&rivalKit(data.rivalId,data.visitNumber);
  if(!kit)return standard;
  if(stock.has(kit))return stock.get(kit);
  const radial=.132/6.14;
  const mounted=([x,r])=>[(21-x)*1.54/54-.08,r*radial];
  const cuts=rows=>rows.map(mounted).sort((a,b)=>a[0]-b[0]);
  const steel=cuts(kit.point.profile),tip=steel.findIndex(p=>p[0]>=0);
  const [s,r]=steel[tip-1],[t,q]=steel[tip];
  const parts=[part([[0,r-s*(q-r)/(t-s)],...steel.slice(tip)]),
    part(cuts(kit.barrel.profile)),part(cuts(kit.stem.profile)),
    part(cuts(kit.flight.outline),.066*radial)];
  stock.set(kit,parts);
  return parts;
}

// THREE.Euler XYZ, expressed without a renderer or mutable scene state.
function pose(p,parts,pitch,yaw,roll){
  const sp=Math.sin(pitch),cp=Math.cos(pitch),sy=Math.sin(yaw),cy=Math.cos(yaw);
  const sr=Math.sin(roll),cr=Math.cos(roll);
  const axis={x:sy,y:-sp*cy,z:cp*cy};
  const leaf={x:cr*cy,y:sr*cp+cr*sy*sp,z:sr*sp-cr*sy*cp};
  return {p,axis,leaf,fold:cross(axis,leaf),parts};
}
const point=d=>({x:d.end.x,y:d.end.y,z:d.end.z??0});
const settled=d=>pose(point(d),shape(d),d.entryPitch,d.entryYaw,d.entryRoll||0);

// Furthest actual section in direction n. For a body of revolution the
// radial cut faces n. A flight only extends along the current fold.
function support(d,i,n){
  const {axis,leaf,fold}=d;
  const part=d.parts[Math.min(i,3)];
  const s=dot(axis,n);
  const along=i===3?leaf:fold,normal=i===3?fold:leaf;
  const lateral=i>=3?dot(along,n):0;
  const k=i>=3?Math.abs(lateral):Math.sqrt(Math.max(0,dot(n,n)-s*s));
  let max=-Infinity,row,width=1,skin=part.skin;
  const h=part.crown?Math.abs(dot(n,normal)):0;
  for(const p of part.hull){
    let v=p[0]*s+p[1]*k;
    if(part.crown){
      // The pressed vane bows in the middle but its edge is thin.
      // Bound its sine crown with two supporting lines, not a slab.
      const inner=p[0]*s+p[1]*k*.73+.0036*h;
      if(inner>max){max=inner;row=p;width=.73;skin=.0036;}
      v+=.00055*h;
    }
    if(v>max){max=v;row=p;width=1;skin=part.crown ? .00055 : part.skin;}
  }
  const centre=move(d.p,axis,row[0]);
  if(i<3)return k<1e-14?centre:move(centre,move(n,axis,-s),row[1]/k);
  const edge=move(centre,along,(lateral<0?-1:1)*row[1]*width);
  return move(edge,normal,dot(normal,n)<0?-skin:skin);
}

// Closest feature to the origin after adding w to a simplex. The old
// face was already closest before w arrived, so only new faces can win.
function reduce(old,w){
  let near=w,simplex=[w],best=dot(w,w);
  const edges=old.map(x=>sub(x,w));
  if(edges.length===3){
    const [a,b,c]=edges,n=cross(b,c),vol=dot(a,n);
    if(Math.abs(vol)>1e-22){
      const u=-dot(w,n)/vol,v=-dot(w,cross(c,a))/vol,t=-dot(w,cross(a,b))/vol;
      if(u>=0&&v>=0&&t>=0&&u+v+t<=1)return null;
    }
  }
  for(let i=0;i<edges.length;i++){
    const a=edges[i],aa=dot(a,a),wa=-dot(w,a);
    if(aa===0)continue;
    if(wa>0&&wa<aa){
      const x=move(w,a,wa/aa),d=dot(x,x);
      if(d<best){near=x;best=d;simplex=[w,old[i]];}
    }
    for(let j=0;j<i;j++){
      const b=edges[j],bb=dot(b,b),ab=dot(a,b),wb=-dot(w,b);
      const den=aa*bb-ab*ab;
      if(den<=1e-15*aa*bb)continue;
      const u=(wa*bb-wb*ab)/den,v=(wb*aa-wa*ab)/den;
      if(u<=0||v<=0||u+v>=1)continue;
      const x=move(move(w,a,u),b,v),d=dot(x,x);
      if(d<best){near=x;best=d;simplex=[w,old[i],old[j]];}
    }
  }
  return {near,simplex};
}

// GJK on the two finite solids. A positive support bound proves a gap.
// For intersecting solids keep a signed overlap estimate, not a force.
function gap(a,i,b,j,direction,detail){
  let simplex=[],n=direction,bound=-Infinity;
  if(dot(n,n)<1e-20)n=a.leaf;
  for(let step=0;step<26;step++){
    const dist=length(n);
    if(dist<1e-9)break;
    const w=sub(support(a,i,{x:-n.x,y:-n.y,z:-n.z}),support(b,j,n));
    bound=Math.max(bound,dot(w,n)/dist);
    if(!detail&&bound>0)return bound;
    if(step&&dist-bound<1e-7)return bound;
    const next=reduce(simplex,w);
    if(!next)break;
    n=next.near;simplex=next.simplex;
  }
  return bound;
}

// Closest points on *independent* finite axial intervals. Unequal pitch
// puts the same local depth at different distances from the board.
function pair(a,b,detail=false,ignoreTip=false){
  // A grazing hit can be within the final numerical tolerance. Always
  // start the simplex on the same side, including the reverse query.
  const order=a.p.x-b.p.x||a.p.y-b.p.y||a.p.z-b.p.z||
    a.axis.x-b.axis.x||a.axis.y-b.axis.y||a.leaf.x-b.leaf.x||a.leaf.y-b.leaf.y;
  if(order>0){const swap=a;a=b;b=swap;}
  const delta=sub(a.p,b.p),u=dot(delta,a.axis),v=dot(delta,b.axis),c=dot(a.axis,b.axis);
  const start=(c*v-u)/Math.max(1e-15,1-c*c);
  let body=Infinity,flight=Infinity;
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    if(ignoreTip&&i===0&&j===0)continue;
    const p=a.parts[i],q=b.parts[j];
    // A plate cannot reach the point or grip of the other dart.
    if((i===3&&j<2)||(j===3&&i<2))continue;
    const t=clip(v+c*clip(start,p.lo,p.hi),q.lo,q.hi);
    const s=clip(c*t-u,p.lo,p.hi);
    const axisGap=move(move(delta,a.axis,s),b.axis,-t);
    const radius=p.r+q.r;
    if(dot(axisGap,axisGap)>radius*radius&&!detail)continue;
    const vane=i===3||j===3;
    for(let m=i;m<=(i===3?4:i);m++)for(let n=j;n<=(j===3?4:j);n++){
      const h=gap(a,m,b,n,axisGap,detail);
      if(!detail&&h<=0)return vane?'flight':'barrel';
      if(vane)flight=Math.min(flight,h);
      else body=Math.min(body,h);
    }
  }
  return detail?{body,flight}:null;
}

export function spacing(a,b){
  const x=settled(a),y=settled(b);
  const {body,flight}=pair(x,y,true);
  const delta=sub(x.p,y.p),axis=sub(x.axis,y.axis);
  const at=move(delta,axis,1.25),grip=move(delta,axis,.43);
  const contact=body<=0?'barrel':flight<=0?'flight':'clear';
  return {contact,barrel:Math.hypot(grip.x,grip.y),tail:Math.hypot(at.x,at.y),
    angle:Math.atan2(at.y,at.x),overlap:-flight,bodyGap:body,flightGap:flight};
}

const fan=Array.from({length:20},(_,i)=>[Math.cos(i*Math.PI/10),Math.sin(i*Math.PI/10)]);
const swings=[.0005,.002,.009,.022,.043,.075,.115,.16,.215,.28,.36,.46,.58,.74];
const twists=[-.18,.18,-.37,.37,-.57,.57,Math.PI/4];
const solid=d=>d&&!d.ephemeral&&!d.wireTink&&!d.bounce&&d.end;

// Preserve the initial contact for the impact cue. Search only the new
// orientation. Neither previously planted darts nor scoring points move.
export function fitGroup(d,earlier){
  if(!solid(d)||!earlier.length)return 'clear';
  const peers=earlier.filter(o=>o!==d&&solid(o)).map(settled);
  if(!peers.length)return 'clear';
  const start=settled(d);
  let contact='clear';
  for(const other of peers){
    const hit=pair(start,other);
    if(hit)contact=hit;
    if(hit==='barrel')break;
  }
  if(contact==='clear')return contact;

  // An exact repeat already occupies the same steel at the board. If it
  // cannot clear, fit the barrels and leaves while retaining the contact
  // in spacing(). Never move a point to force a physically impossible fit.
  const fixed=peers.map(other=>length(sub(start.p,other.p))<
    start.parts[0].hull[0][1]+other.parts[0].hull[0][1]);
  const p=d.entryPitch,y=d.entryYaw,r=d.entryRoll||0;
  const level=Math.max(0,1-Math.abs(p)/.07);
  const at=(a,b,c)=>pose(start.p,start.parts,a,b,c);
  let best=null,price=Infinity;
  // Keep the familiar pitch range for routine impacts. A high natural
  // tail can remain high. Use the full travel if the group is pinched.
  let floor=clip(p-.16,-.44,-.34);
  function clears(candidate){
    for(let i=0;i<peers.length;i++)if(pair(candidate,peers[i],false,fixed[i]))return false;
    return true;
  }
  function tryLine(pitch,yaw,turn=0){
    const a=clip(pitch,floor,.30),b=clip(yaw,-.24,.24);
    const dp=(a-p)**2,dy=(b-y)**2;
    // Share a large correction between the two axes. Prefer the existing
    // lie and printed flight orientation to a reversal or an abrupt roll.
    const cost=dp*(1.10+level)+dy+.6*Math.max(dp,dy)
      +(a*p<0 ? .018 : 0)+turn*turn*.12+(turn ? .001 : 0);
    if(cost>=price)return;
    if(clears(at(a,b,r+turn))){
      best={pitch:a,yaw:b,roll:r+turn};price=cost;
    }
  }
  function search(){
    tryLine(p,y);
    for(const distance of swings){
      if(contact==='barrel'&&distance<.009)continue;
      if(distance*distance>price*1.3)break;
      for(const [x,z] of fan)tryLine(p+distance*z,y+distance*x);
    }
    if(contact==='flight'||!best){
      for(const turn of twists){
        if(turn*turn*.12+.001>=price)break;
        tryLine(p,y,turn);
      }
    }
  }
  search();
  if(!best&&floor>-.44){floor=-.44;search();}
  if(!best){
    // The outer corners can lie between fan rays, particularly with
    // opposing yaw. Look for a clean fit before relaxing a tip conflict.
    for(let i=0;i<=16;i++)for(let j=0;j<=12;j++)tryLine(-.44+.74*i/16,-.24+.48*j/12);
  }
  if(!best){
    for(let k=0;k<peers.length;k++)fixed[k]=length(sub(start.p,peers[k].p))<
      start.parts[0].r+peers[k].parts[0].r;
    if(fixed.some(Boolean))search();
  }
  if(!best){
    // Both earlier barrels can physically trap this one against the
    // limits. Minimise metal compression first, then the remaining rub.
    for(let i=0;i<=16;i++)for(let j=0;j<=12;j++){
      const pitch=-.44+.74*i/16,yaw=-.24+.48*j/12;
      const c=at(pitch,yaw,r);
      let loss=0;
      for(let k=0;k<peers.length;k++){
        const {body,flight}=pair(c,peers[k],true,fixed[k]);
        loss+=16*Math.max(0,-body)**2+Math.max(0,-flight)**2;
      }
      const cost=loss+1e-7*((pitch-p)**2+(yaw-y)**2);
      if(cost<price){best={pitch,yaw,roll:r};price=cost;}
    }
  }
  if(!best)return contact;
  const blend=t=>at(p+(best.pitch-p)*t,y+(best.yaw-y)*t,r+(best.roll-r)*t);
  // Settle against the obstruction rather than leaving a fan-sized gap.
  let lo=0,hi=1;
  if(clears(blend(1)))for(let i=0;i<13;i++){
    const t=(lo+hi)*.5;
    if(clears(blend(t)))hi=t;else lo=t;
  }
  d.entryPitch=clip(p+(best.pitch-p)*hi,-.44,.30);
  d.entryYaw=clip(y+(best.yaw-y)*hi,-.24,.24);
  if(best.roll!==r)d.entryRoll=r+(best.roll-r)*hi;
  return contact;
}
