// The same connected mesh runs from the wrist to all five fingertips.
// Four jointed fingers and an opposed thumb have independent axes.
import * as T from '../../vendor/three/three.module.min.mjs?v=175';
import {actionFor} from '../game/actions.mjs?v=175';
import {palm} from './anatomy.mjs?v=175';
import {subdivide,unpack,sat,poseNormals} from './form.mjs?v=175';
import {rays,digits,bones} from './digits.mjs?v=175';
const V=(...xyz)=>new T.Vector3(...xyz);
const ease=x=>{const t=sat(x);return t*t*(3-2*t);};
export const seat=[27.82,5.27,-6.19];
export const pitch=-108*Math.PI/180;
export const steel=.698;


// Angles in degrees. Spread, flexion, second and third joint, roll.
const actions={
  grip:[
    [1.925,-1.624,67.93,44.349,1.941],
    [0.349,5.831,82.359,51.876,2.539],
    [-1.5,11.4,70,43,-1.85],
    [-5.6,8.26,49.8,30.1,-2.7],
    [34.617,23.853,45.265,41.468,102.673]
  ],
  open:[
    [5.35,-5.67,6.57,4.34,0.91],
    [2.49,-5.12,8.9,5.99,0.64],
    [-4.97,-3.44,9.55,6.2,1.39],
    [-11.21,-3.54,10.23,6.72,2.01],
    [49,12,15,10,102]
  ],
  fist:[
    [-0.23,19.14,84.42,55.83,4.28],
    [-0.3,27.43,84.18,55.22,4.6],
    [-0.28,25.76,84.75,55.67,4.29],
    [0.08,26.59,80.64,52.35,2.66],
    [29.73,30.08,57.47,29.19,96.11]
  ],
  pointer:[
    [5.09,-10.45,23.87,17.02,-1.94],
    [-0.75,36.37,81.07,51.84,6.85],
    [-0.74,34.9,81.8,52.34,6.55],
    [-0.36,36.15,78.0,49.4,4.86],
    [29.02,27.13,62.16,40.72,89.06]
  ],
  pinch:[
    [1.21,-11.44,48.61,31.05,7.48],
    [5.17,8.76,87.55,52.91,-7.42],
    [3.82,15.99,88.26,52.3,-9.1],
    [0.78,21.62,85.58,50.89,-7.32],
    [19.29,21.3,33.31,17.48,129.52]
  ],
  thumb:[
    [-0.23,19.14,84.42,55.83,4.28],
    [-0.3,27.43,84.18,55.22,4.6],
    [-0.28,25.76,84.75,55.67,4.29],
    [0.08,26.59,80.64,52.35,2.66],
    [67,8,9,3,101]
  ],
  victory:[
    [12.52,-12.0,26.3,19.85,-8.89],
    [-2.48,-12.0,29.05,22.6,2.98],
    [-0.28,25.76,84.75,55.67,4.29],
    [0.08,26.59,80.64,52.35,2.66],
    [29.73,30.08,57.47,29.19,96.11]
  ],
  watch:[
    [1.34,-14.0,54.205,39.225,7.315],
    [-3.561,26.98,98.0,59.115,4.471],
    [-0.46,21.25,91.19,53.71,-0.26],
    [-2.98,16.45,82.13,49.16,0.92],
    [20.751,27.083,41.048,20.797,125.614]
  ],
  trail:[
    [5,-4,8,4,1],
    [1,-3,12,6,1],
    [-3.71,.74,22.1,13.2,-.42],
    [-8.61,2.17,28.7,17.7,-1.02],
    [38,22,24,9,111]
  ],
  settle:[
    [6.45,-1.27,18.67,12.23,0.43],
    [3.9,1.74,30.66,19.7,-1.03],
    [-0.83,5.9,35.96,22.91,-0.56],
    [-4.94,10.64,34.26,21.69,-0.54],
    [34,23,22,12,116]
  ],
  shelf:[
    [3.264,0.518,7.822,4.736,1.2],
    [1.084,3.646,6.838,4.019,0.977],
    [-4.054,4.13,7.114,4.183,1.078],
    [-10.646,5.597,10.698,6.49,1.755],
    [58.546,12.8,50.119,33.49,139.871]
  ],
  parcel:[
    [1.29,45.165,3.52,2.084,1.2],
    [-2.06,26.436,3.077,1.768,0.977],
    [-4.054,15.681,3.201,1.841,1.078],
    [-10.646,27.689,4.814,2.856,1.755],
    [43.143,19.323,41.995,11.821,62.202]
  ],
  tumbler:[
    [2.308,12.468,34.474,21.286,1.52],
    [0.4,19.282,38.144,23.549,1.021],
    [-2.059,21.394,34.893,21.514,1.041],
    [-4.6,18.04,34.571,21.229,0.599],
    [34.991,71.921,-7.944,55.994,106.837]
  ],
  slate:[
    [2.659,0.666,39.043,24.181,1.482],
    [1.684,7.521,36.365,22.33,-0.27],
    [-2.67,8.391,36.019,22.163,1.098],
    [-4.213,7.131,37.667,23.151,0.034],
    [25.505,32.635,34.993,19.83,125.419]
  ],
  cradle:[
    [2.793,1.851,14.25,9.13,0.487],
    [1.35,1.5,28.5,15.7,1.4],
    [-.52,-2.91,35.3,21,-1.7],
    [-3.49,-2.96,41.5,23.9,-3.4],
    [14.752,9.162,19.201,-2.912,139.819]
  ],
  offer:[
    [2.793,1.851,14.25,9.13,0.487],
    [-12.8,-10.4,18.9,11.89,5.8],
    [-14,-6.4,27.9,17.89,5],
    [-15.8,-3.4,38.9,21.89,5],
    [14.752,9.162,19.201,-2.912,139.819]
  ],
  loose:[
    [2.8,0.33,0.21,0.5,0.65],
    [-12.8,-10.4,18.9,11.89,5.8],
    [-14,-6.4,27.9,17.89,5],
    [-15.8,-3.4,38.9,21.89,5],
    [14.752,9.24,18.3,-5.2,139.81]
  ],
  // Empty support hand. Rest the thumb across the palm and curl
  // the outer fingers a little further than the index.
  relaxed:[
    [2.5,13,32,16,1],
    [.6,18,39,22,1],
    [-1,21,45,25,.5],
    [-3.4,24,50,27,-.5],
    [13,23,34,16,115]
  ],
  unpinch:[
    [5,3.7,23.7,11.8,.6],
    [-2,-1,18.2,9.6,1],
    [-7.1,2.9,22.6,12.7,-1],
    [-13,4.5,35,21,-1.5],
    [27,15,20,8,128]
  ],
  receive:[
    [1.925,-1.624,68.16,44.349,1.941],
    [0.349,5.831,82.359,51.876,2.539],
    [0.25,7.9,71.18,43.91,-1.06],
    [-1.39,8.64,63.98,39.29,-2.01],
    [31.101,32.874,46.389,37.78,122.003]
  ],
  handle:[
    [0.623,8.384,77.793,49.902,0.918],
    [0.366,16.121,79.922,51.021,1.873],
    [-0.564,10.765,76.081,48.822,4.499],
    [-0.926,6.226,60.455,38.965,5.084],
    // Place the heel of the thumb on the shaft. Its tip now
    // curls around the handle below the index nail.
    [30.999,36.469,57.98,32.493,113.552]
  ]
};

// While the last spare is still near the palm, curl around the
// exposed barrel before it slides forward to the fingertips.
const cup=[
  [2.8,1.85,18,11,.5],
  [-7.5,-8,39,24,1.5],
  [-8.2,-8.5,47,30,.1],
  [-10,-9.4,63,39,-1]
];
// Once the stem reaches the front slot, only the middle, ring and
// little fingers change their resting angles. Keep both pads seated.
const retained=[
  [-1.5,-8.3,43,29,.5],
  [-3.8,-2,52,32,-2.5],
  [-5.6,3,61,37,-4.5]
];

// Cross sections have permanent positions on each bone. The first and
// second knuckles get their own loops on either side of the crease.
function sections(i){
  const [,,,a,b,c]=rays[i],d=a+b;
  if(i===4)return [
    [7,3.72],[9.41,3.24],[a,3.01],[a+.35*b,2.78],[a+.71*b,2.58],
    [d,2.61],[d+.25*c,2.52],[d+.56*c,2.42],[d+.79*c,2.05],[d+.93*c,1.42],[d+c,0]
  ];
  const s=i===3?.81:i===2?.96:1;
  const rings=[
    [3.14,2.51],[.53*a,2.32],[.69*a,2.23],[a-.24*b,2.29],
    [a,2.42],[a+.24*b,2.18],[a+.52*b,2.12],[a+.76*b,2.04],
    [d,2.12],[d+.29*c,2.03],[d+.61*c,2.02],[d+.87*c,1.55],[d+c,0]
  ];
  if(i===3)rings.splice(1,1);
  return rings.map(([u,r])=>[u,r*s]);
}

function digitSkin(i,base,marks,near){
  const key=digits[i],list=palm[key],slice=sections(i),thumb=i===4;
  const rows=slice.map(([u,r],j)=>{
    const ids=list.slice(j*8,j*8+8),centre=V();
    for(const k of ids)centre.add(base[k]);
    centre.divideScalar(ids.length);
    return {u,r,centre,ids};
  });
  const main=rows.at(-2).centre.clone().sub(rows[0].centre).normalize();
  const side=thumb?V(-.23,1,.15).normalize():V(0,1,0);
  const normal=V().crossVectors(main,side).normalize();
  side.crossVectors(normal,main);
  for(const [j,row] of rows.entries()){
    const {u,r,ids}=row;
    const [,,,a,b,c]=rays[i];
    const d=a+b;
    const pad=sat((u-d)/(.4*c));
    // Bring the broad, opposed thumb up under the first knuckle.
    // The last control rings and the pressure pads retain their fit.
    const weight=thumb?(near?[.72,.93]:[.15,.6,.93])[j]??1:j===0?.71:1;
    row.control=ids.map(k=>{
      // Keep each vertex in the same place around the cross section.
      // The thumb's nail faces out as the pad turns across the palm.
      const offset=base[k].clone().sub(row.centre);
      const angle=Math.atan2(offset.dot(normal),offset.dot(side))+(thumb?Math.PI:0);
      const back=Math.sin(angle),width=Math.cos(angle);
      const across=r*width*(1+.049*pad+.028*(1-Math.abs(back)));
      const out=r*back*(1-(back>0?.16:.024)*pad);
      const crease=Math.min(Math.abs(u-a),Math.abs(u-d));
      const phase=u<a?u/a:u<d?1+(u-a)/b:2+(u-d)/c;
      marks[k]=[Math.exp(-.62*crease*crease),pad,back,phase,1,width,phase-(thumb?1.23:.595)];
      if(near||(!thumb&&phase<2)){
        // The broad joints carry the tendon. Draw in each shaft,
        // leaving the inner contact faces of the opposed pads alone.
        const roll=sat((back+.34)*2)*(near?1:.46*sat((2-phase)*2.84));
        const saddle=near&&thumb&&phase<1.6;
        const first=(saddle?-.06:1)*Math.exp(-((phase-1)**2)*29);
        const second=Math.exp(-((phase-2)**2)*35);
        const waist=Math.exp(-((phase-1.49)**2)*14);
        const root=Math.exp(-((phase-.63)**2)*24);
        const knuckle=.115*first+.095*second;
        const narrow=(thumb?.159:.174)*waist+(thumb?.046:.136)*root;
        const tip=sat((phase-2.21)*3.9)*(1-sat((phase-2.68)*4));
        const outside=thumb?sat((width+.23)*1.2):i<2?sat((.19-width)*1.5):1;
        const taper=sat((phase-2.54)*2.84)*outside;
        const breadth=1+roll*(knuckle-narrow-.095*tip-.225*taper);
        const plane=1+roll*(.184*first+.037*second-.83*narrow);
        const round=saddle?.97*sat((back+.56)*.78)*Math.exp(-((phase-.973)**2)*8.1):0;
        return {k,across:across*breadth,out:out*plane-round,weight};
      }
      return {k,across,out,weight};
    });
  }
  function deform(controls,angles,sign,bone){
    bone.set(angles);
    for(const {u,control} of rows){
      bone.sample(u);
      const {p,side,n}=bone;
      for(const {k,across,out,weight} of control){
        const v=base[k],j=k*3;
        controls[j]=v.x*(1-weight)+(p.x+across*side.x+out*n.x)*weight;
        controls[j+1]=v.y*(1-weight)+(p.y+across*side.y+out*n.y)*weight;
        controls[j+2]=sign*(v.z*(1-weight)+(p.z+across*side.z+out*n.z)*weight);
      }
    }
  }
  return deform;
}

// The moving corners never change. Skip open boundaries and the
// untouched palm when applying the thumb's finer subdivision.
function stencil({touch,quads,edges}){
  const corners=[];
  for(let j=0;j<touch.length;j++){
    const ring=touch[j];
    if(ring.length&&ring.every(k=>edges[k].length===4))corners.push(j);
  }
  return {touch,quads,edges,corners};
}

// Apply one subdivision step using the same topology as the face. The
// control vertices occupy the first part of the buffer. The face and
// edge averages follow. Both hands reuse the immutable stencils.
function refine(cage,xyz){
  const {touch,quads,edges,corners}=cage;
  const nq=touch.length,nk=nq+quads.length;
  for(let j=0;j<quads.length;j++){
    const q=quads[j],k=3*(nq+j);
    for(let d=0;d<3;d++)xyz[k+d]=(xyz[q[0]*3+d]+xyz[q[1]*3+d]+xyz[q[2]*3+d]+xyz[q[3]*3+d])*.25;
  }
  for(let j=0;j<edges.length;j++){
    const e=edges[j],k=3*(nk+j);
    for(let d=0;d<3;d++){
      const t=xyz[e[0]*3+d]+xyz[e[1]*3+d];
      xyz[k+d]=e.length===3?t*.5:(t+xyz[(nq+e[2])*3+d]+xyz[(nq+e[3])*3+d])*.25;
    }
  }
  for(let v=0;v<corners.length;v++){
    const j=corners[v],links=touch[j],n=links.length;
    for(let d=0;d<3;d++){
      let sum=0;
      for(let l=0;l<n;l++)sum+=xyz[(nk+links[l])*3+d];
      const k=j*3+d;
      xyz[k]=xyz[k]*(1-4/n)+sum*(4/(n*n));
    }
  }
}

// The polished surface is continuous, including where it turns into
// the lateral folds and rolls over the pad. Keep the high point on
// the last bone. Only the half-moon follows skin stretching at the joint.
function nails(start,faces,near){
  const loops=[0,.34,.64,.83,.94,.984,1.007,1.031,1.044];
  const steps=32,points=[],surfaces=[],cuticle=[];
  for(let i=0;i<digits.length;i++){
    const [,,,a,b,c]=rays[i],thumb=i===4;
    const scale=[1,.99,.947,.807,1.25][i];
    const width=[1.195,1.174,1.094,.902,1.424][i];
    const table=[],centre=start+points.length;
    for(const r of loops)for(let k=0;k<(r?steps:1);k++){
      const angle=2*Math.PI*k/steps;
      const s=Math.cos(angle),t=Math.sin(angle);
      const across=s*(1+.249*t*t)*(1+.031*t);
      const along=t*(1+(t>0?.338:.172)*s*s);
      const tip=sat((along-.44)*2.4);
      const x=r*across,y=along*(r-.86*tip*Math.max(0,r-1));
      const u=(thumb?.534:.509)+(thumb?.292:.286)*y;
      const v=u-.5;
      // The crown is almost flat lengthwise, with a stronger arch
      // across the finger. The front edge has a short ivory return.
      const drop=.129*sat((u-.655)/.139)**2*(1-.5*x*x);
      const arch=1.666-.587*v-.93*v*v-(.311+.132*v+.03*x*x)*x*x;
      const edge=r<.94?0:r<.99?-.012:r<1.02?-.039:r<1.04?-.123:-.356;
      const root=(thumb?.095:.117)*sat((.438-u)*4.3);
      const index=start+points.length;
      if(near&&r>.84&&y<.75){
        // Lift the normal fractionally towards the nail bed as
        // the rolled edge disappears into the surrounding skin.
        const target=centre+1+2*steps+k;
        cuticle.push(3*index,3*target,.39*ease((r-.9)*8)*(1-ease((y-.18)/.57)));
      }
      points.push([x,y,r]);
      // The short plate sinks into the side walls. Keep the pale
      // return fractionally proud at the free edge.
      const bed=near ? ((i===3?.074:thumb?.061:.041)-.014*r*r+
        (thumb?.08+.022*x:.106-.009*x)*x*x)*sat((u-.28)*5) : 0;
      table.push(x*width,c*u,(arch+edge-drop-bed)*scale,root*scale);
      if(!r)continue;
      const next=index+(k===steps-1?1-steps:1);
      // The hand cage is wound inwards before the per-side flip.
      if(r===loops[1])faces.push(centre,index,next);
      else faces.push(index-steps,index,next,next,next-steps,index-steps);
    }
    surfaces.push({a,b,c,table});
  }
  function pose(data,sign,rigs){
    let j=3*start;
    for(const [i,{a,b,c,table}] of surfaces.entries()){
      const rig=rigs[i],p=rig.joints[2];
      rig.sample(a+b+c);
      const {dir,side,n}=rig;
      const middle=rig.joints[1];
      const bend=sat(((p.x-middle.x)*n.x+(p.y-middle.y)*n.y+(p.z-middle.z)*n.z)/(.74*b));
      for(let k=0;k<table.length;k+=4){
        const x=table[k],y=table[k+1],h=table[k+2]-table[k+3]*bend;
        data[j++]=p.x+x*side.x+y*dir.x+h*n.x;
        data[j++]=p.y+x*side.y+y*dir.y+h*n.y;
        data[j++]=sign*(p.z+x*side.z+y*dir.z+h*n.z);
      }
    }
  }
  return {points,pose,cuticle:Float64Array.from(cuticle)};
}

// Add just one local subdivision around the close thumb joint.
// Split both faces touching each new edge so the outline stays
// watertight as the thumb swings. Reuse the same deformation stencil.
function roundThumb(ctrl,faces){
  const nq=ctrl.length,quads=[],edges=[],lookup=new Map();
  const touch=Array(nq).fill([]),thumb=[];
  for(let i=0;i<nq;i++){
    const [x,y,z,,,,phase,,,hem]=ctrl[i];
    // Phase minus hem is 1.23 on the thumb, .595 on the palm.
    const joint=phase-hem>.87&&phase<1.28;
    const web=x>12&&x<16&&y>8&&y<11.9&&z< -2;
    if(joint||web){thumb[i]=true;touch[i]=[];}
  }
  // The first subdivision emits each quad as ABC and CDA.
  const copy=faces.slice();
  faces.length=0;
  for(let k=0;k<copy.length;k+=6){
    const q=[copy[k],copy[k+1],copy[k+2],copy[k+4]];
    if(q.some(i=>thumb[i]))quads.push(q);
    else faces.push(q[0],q[1],q[2],q[2],q[3],q[0]);
  }
  const mid=(a,b,c,d)=>ctrl[a].map((v,i)=>(v+ctrl[b][i]+ctrl[c][i]+ctrl[d][i])*.25);
  for(const q of quads)ctrl.push(mid(...q));
  for(let j=0;j<quads.length;j++){
    const q=quads[j],centre=nq+j;
    for(let n=0;n<4;n++){
      const a=q[n],b=q[(n+1)%4];
      if(!thumb[a]&&!thumb[b]){faces.push(a,b,centre);continue;}
      const key=Math.min(a,b)*nq+Math.max(a,b);
      if(!lookup.has(key)){
        const k=edges.length;
        lookup.set(key,k);
        if(thumb[a])touch[a].push(k);
        if(thumb[b])touch[b].push(k);
        edges.push([a,b]);
      }
      const k=lookup.get(key),index=nq+quads.length+k;
      edges[k].push(j);
      faces.push(a,index,centre,index,b,centre);
    }
  }
  for(const [a,b,c,d] of edges)ctrl.push(mid(a,b,nq+c,nq+d));
  return stencil({touch,quads,edges});
}

const cached=new Map();
function targetPoses(near){
  if(cached.has(near))return cached.get(near);
  const cage=unpack(palm),a=cage.a;
  const wrist=new Map(palm.wrist.map((k,i)=>[k,Math.PI*.5+Math.PI*2*i/palm.wrist.length]));
  const base=[];
  for(let i=0;i<a.length;i+=3){
    const h=(44-a[i+2]/64)*.18;
    const t=sat((h-1)/18);
    const z=(a[i]/64-2-t*7)*.175;
    const y=(4-a[i+1]/64)*.184;
    const at=wrist.has(i/3);
    if(at){
      const a=wrist.get(i/3);
      base.push(V(0,7.33*Math.cos(a),5.88*Math.sin(a)));
    }else{
      const dx=.72+.81*h+1.46*(1-t);
      const x=Math.max(1.37,dx)*(1-t)+(h+.58)*t;
      const hy=y*(1+.09*(1-t)),hz=z*(1+.39*(1-t));
      const k=sat((x-1.2)/6.2);
      const blend=k*k*(3-2*k);
      const angle=Math.atan2(hz/5.88,hy/7.33);
      base.push(V(x,hy*blend+7.32*Math.cos(angle)*(1-blend),hz*blend+5.77*Math.sin(angle)*(1-blend)));
    }
  }

  const marks=base.map(()=>null);
  const shapes=digits.map((_,i)=>digitSkin(i,base,marks,near));
  const rigs=digits.map((_,i)=>bones(i));
  // Rest coordinates follow the very same subdivision as the flesh.
  // Joint positions, circumferential direction and glove opening are
  // independent of the shape of a particular grip.
  const ctrl=base.map((v,i)=>[v.x,v.y,v.z,...(marks[i]||[0,0,0,0,0,0,-.595])]);
  const faces=subdivide(cage,ctrl);
  const skin=stencil(cage),round=near?roundThumb(ctrl,faces):null;
  const plates=nails(ctrl.length,faces,near);
  const count=ctrl.length+plates.points.length;
  const data=new Float32Array(3*count);
  // The web between first metacarpal and index travels with an
  // opposed thumb. Move the connected palm skin, leaving the wrist,
  // the bones and the three barrel contacts where they are.
  const web=[];
  for(const [i,{x,y,z}] of base.entries()){
    if(marks[i]||y<2.1||z>1||x<6||x>23)continue;
    const w=Math.exp(-(((x-14.1)/4.94)**2+((y-9.1)/5.02)**2+((z+4)/3.44)**2));
    // Fade into the first thumb loop. Pushing the web further
    // than the moving thumb turns the inner saddle inside out.
    if(w>.022)web.push([3*i,w*sat(near?(12.18-y)*.224:(10.2-y)*.34)]);
  }
  // The knuckles fan out like the four tendons on the back of the hand.
  for(const [i,p] of base.entries()){
    if(marks[i]||p.x<5||p.z<.42)continue;
    for(let j=0;j<4;j++){
      const [x,y]=rays[j],reach=p.x-x,side=p.y-y*(1+.018*reach);
      const line=Math.exp(-((side/1.56)**2));
      const dome=Math.exp(-((reach/2.54)**2));
      p.z+=sat((p.z-.42)*.42)*(line-.32)*(.49*sat((p.x-5)*.114)+.95*dome)*(near?.71:1);
    }
  }
  // The transverse arch rests on linked pads at the heads of the
  // metacarpals. Fill out the outer edge of the hand towards the heel.
  if(near)for(const [i,p] of base.entries()){
    const {x,y,z}=p;
    if(marks[i]||x<2||z>.4)continue;
    const pad=Math.exp(-(((x-20.58+.017*(y-2)**2)/2.29)**2));
    const edge=Math.exp(-(((x-12.5)/6.64)**2+((y+5.89)/4.41)**2));
    const drop=Math.exp(-(((x-9.72)/5.24)**2+((y-.53)/1.84)**2));
    let rise=0;
    for(let j=0;j<4;j++)rise+=Math.exp(-(((y-rays[j][1]+.29)/1.82)**2));
    p.z-=sat((.5-z)/2)*(.29*edge+.84*pad*rise-.28*drop);
  }
  const thenar=[],soften=[];
  // The saddle joint has a wider radius than the finger joints.
  // Follow the local surface so the thumb flows into the heel as
  // it turns. Keep the wrist ring and the distal pads out of it.
  for(const [i,{x,y,z}] of base.entries()){
    if(x<2||x>21||y<.4||marks[i]&&marks[i][3]>(near?1.48:.74))continue;
    const w=near?Math.exp(-(((x-11.8)/9.54)**2+((y-10.4)/8.94)**2+((z+5.91)/7.34)**2))
      :Math.exp(-(((x-10.1)/7.63)**2+((y-8.5)/6.53)**2+((z+5.38)/5.17)**2));
    if(w<.076)continue;
    const ring=cage.touch[i].map(k=>{
      const [a,b]=cage.edges[k];
      return (i===a?b:a)*3;
    });
    if(ring.length)soften.push([3*i,ring,w]);
  }
  const rest=new Float32Array(3*soften.length);
  // Round the web in an opposed grip. The inside of the first
  // loop moves away from the palm, leaving room for the arch when
  // the thumb folds over the spare darts in the other hand.
  if(near)for(const [i,p] of base.entries()){
    if(p.x<3||p.x>21||p.y<.21)continue;
    const {x,y,z}=p;
    const [,,back,phase]=marks[i]||[];
    if(phase>1.08)continue;
    const webbing=phase?(1-ease((phase-.5)*1.61))*sat((-back-.06)*1.56)
      :Math.exp(-(((x-13.14)/4.12)**2+((y-8.33)/2.7)**2+((z+5.17)/3.84)**2));
    const mound=Math.exp(-(((x-9.44)/4.69)**2+((y-9.41)/5.97)**2+((z+6.76)/3.47)**2));
    const arch=Math.exp(-(((x-14.3)/2.31)**2+((y-10.68)/2.48)**2+((z+4.09)/2.8)**2));
    const inside=phase?ease((.89-phase)*3.71)*sat((.42-back)*1.14):0;
    // Spread the heel out towards the first joint. Move the long
    // outer curve into the palm instead of pointing at the knuckle.
    const ball=Math.exp(-(((x-8.06)/4.66)**2+((y-11.68)/5.32)**2+((z+4.47)/5.1)**2));
    const root=phase?ease((phase-.56)*2.32)*sat((back+.25)*1.18):0;
    thenar.push([3*i,1.35*webbing+1.82*arch-.19*ball+.63*root,
      -.32*webbing-.19*mound-.36*arch+2.56*inside+1.52*ball-.61*root,
      .09*webbing-1.23*mound-1.07*inside-1.15*ball+.42*root]);
  }
  // Carry the ball of the thumb into the heel. The open cage has
  // the thumb stretched out to the side. The saddle of a turned
  // thumb sits closer to the palm and a little further from the wrist.
  for(const [i,p] of base.entries()){
    if(p.x<=.1||p.x>=22||marks[i]&&marks[i][3]>.83)continue;
    const {x,y,z}=p;
    const mound=Math.exp(-(((x-9.1)/4.8)**2+((z+4.9)/5.3)**2));
    const saddle=mound*sat((y-5.2)/6.6);
    const heel=Math.exp(-(((x-5.36)/3.81)**2))*sat((y-1.27)/5.1)*sat((1.44-z)/5.74);
    const pad=Math.exp(-(((x-13.1)/6.4)**2))*sat((5.8-y)/8.3);
    thenar.push([3*i,1.1*saddle,.24*heel-1.58*saddle-(near?.09:.52)*pad*sat((-y-1.19)/4.3),
      .23*saddle-.54*heel+pad*(.74*sat(z*.25)-(near?.26:.67)*sat(-z*.23))]);
  }
  // The webbing between fingers follows part of the turn at the
  // base knuckles. A rigid web turns inside out in a closed fist.
  const knuckles=[[],[],[],[]];
  if(!near)for(const [i,{x,y,z}] of base.entries()){
    if(marks[i]||x<=21)continue;
    const j=Math.round(3*sat((9.06-y)/14.45));
    const [cx,,cz]=rays[j];
    const w=sat((x-21)/4.2);
    knuckles[j].push([3*i,x-cx,z-cz,w*w*(3-2*w)]);
  }
  const shift=Float64Array.from(thenar.flat());
  const blank=new Float32Array(3*base.length);
  for(const [i,p] of base.entries())p.toArray(blank,3*i);
  function pose(pos,targets,sign,rigs){
    pos.set(blank);
    if(sign<0)for(let k=2;k<blank.length;k+=3)pos[k]*=-1;
    for(let i=0;i<5;i++)shapes[i](pos,targets[i],sign,rigs[i]);
    const cradle=near?0:sat((30-targets[4][0])/16)*sat((targets[4][4]-126)/18)*sat((targets[0][2]-54)/23);
    const press=Math.max(.68*cradle,sat((targets[4][2]-20)/24)*sat((targets[0][2]-16)/45));
    if(press)for(const [j,w] of web){
      const f=press*w;
      pos[j]+=3.14*f;
      pos[j+1]+=.81*f;
      pos[j+2]-=sign*1.83*f;
    }
    const tuck=sat((43-targets[4][0])/12),turn=tuck*tuck*(3-2*tuck);
    if(turn)for(let k=0;k<shift.length;k+=4){
      const j=shift[k];
      pos[j]+=turn*shift[k+1];
      pos[j+1]+=turn*shift[k+2];
      pos[j+2]+=turn*sign*shift[k+3];
    }
    if(!near)for(let digit=0;digit<4;digit++){
      const bend=sat((targets[digit][2]-8)/41)*(targets[digit][1]-31);
      if(bend<=0)continue;
      const a=bend*(digit===3?.0173:.009),co=Math.cos(a)-1,si=Math.sin(a);
      for(const [k,x,z,w] of knuckles[digit]){
        pos[k]+=w*(co*x+si*z);
        pos[k+2]+=sign*w*(co*z-si*x);
      }
    }
    if(turn)for(let pass=0;pass<(near?2:1);pass++){
      let n=0;
      for(let v=0;v<soften.length;v++){
        const row=soften[v],i=row[0],ring=row[1],f=turn*row[2]*(near?.88:.73);
        let x=0,y=0,z=0;
        for(let j=0;j<ring.length;j++){
          const k=ring[j];
          x+=pos[k];y+=pos[k+1];z+=pos[k+2];
        }
        rest[n++]=pos[i]*(1-f)+x*f/ring.length;
        rest[n++]=pos[i+1]*(1-f)+y*f/ring.length;
        rest[n++]=pos[i+2]*(1-f)+z*f/ring.length;
      }
      n=0;
      for(let v=0;v<soften.length;v++){
        const i=soften[v][0];
        pos[i]=rest[n++];pos[i+1]=rest[n++];pos[i+2]=rest[n++];
      }
    }
    refine(skin,pos);
    if(round)refine(round,pos);
  }
  pose(data,actions.open,1,rigs);
  const result={count,pose,plates,data,ctrl,faces};
  cached.set(near,result);
  return result;
}

// A separate material define keeps the player's first-person grip on
// its own lighting and compiles the padded surface only for Mick and Joy.
const gloveFinish=`
      #ifdef PADDED_GLOVE
      if(stroke.z> -2.29&&seam<.071){
        vec2 q=vec2(-stroke.x,stroke.y);
        float back=smoothstep(.19,.78,h.z);
        float whiteGlove=step(.4,leather.r);
        float scale=max(length(dFdx(q)),length(dFdy(q)));
        float width=clamp(.55*scale,.04,.44);
        float close=1.-smoothstep(.22,.71,scale);
        float handAA=1.-smoothstep(-cuffAA,cuffAA,seam);
        // The crest follows the back of the glove. Keep the
        // signature visible even when the stitched border resolves
        // to a single gold line.
        vec2 at=vec2(q.x-14.,q.y-.11*(q.x-14.))*1.1;
        float panel=max(abs(at.x)+.34*abs(at.y)-7.04,abs(at.y)+.239*abs(at.x)-5.89);
        float bevel=1.-smoothstep(-.91-width,.19+width,panel);
        float patchMask=back*(1.-smoothstep(-width,width,panel));
        float turn=cos(6.4*(abs(at.x)-abs(at.y)));
        float stitch=(1.-smoothstep(.024,.11+width,abs(panel+.71)))*smoothstep(-.51,.37,turn);
        float bolt;
        if(whiteGlove>.5){
          float a=abs(mod(atan(at.y,at.x)+.628,1.256)-.628);
          bolt=length(at)*(.378*cos(a)+.926*sin(a))-1.21;
        }else{
          float y=at.y+.54*at.x;
          float a=max(abs(y-1.016)-.233*(5.29+at.x),at.x-.83);
          float b=max(abs(y+1.016)-.233*(5.29-at.x),-at.x-.83);
          bolt=min(a,b);
        }
        float sigil=1.-smoothstep(-width,width,bolt);
        // A rolled strap at the wrist, four padded knuckles and
        // narrow welted joins to the soft insert round the thumb.
        float latch=abs(q.x-3.63-.064*q.y);
        float cuff=(1.-smoothstep(2.20-width,2.63+width,latch))*smoothstep(.11,1.9,q.x);
        float piping=1.-smoothstep(.098,.25+width,abs(latch-1.91));
        float tongue=q.x-21.46+.028*(q.y-2.)*(q.y-2.);
        float curve=.74+.26*cos(1.277*(q.y+.71)+.14*sin(q.x));
        float ribs=pow(max(.0,curve),3.);
        float padBand=(1.-smoothstep(1.79,3.25,abs(tongue)))*back;
        float knuckles=padBand*ribs;
        float gaps=padBand*(1.-smoothstep(.51,.83,curve));
        float fold=abs(tongue-1.48-.77*ribs);
        float jointEdge=(1.-smoothstep(.021,.26+width,fold))*back;
        float field=abs(q.y-.092*q.x)-6.41+.056*(q.x-13.)*(q.x-13.);
        float border=smoothstep(5.68,9.42,q.x)*(1.-smoothstep(17.21,21.43,q.x));
        float insert=smoothstep(-width,width,field);
        float side=(1.-smoothstep(.024,.36+width,abs(field)))*border;
        float gusset=(1.-smoothstep(.031,.24+width,abs(field-.6)))*border;
        float tape=1.-smoothstep(.091,.153,abs(seam));
        float binding=1.-smoothstep(.005+cuffAA,.045+cuffAA,abs(seam+.084));
        float stripe=insert*border;
        vec2 tile=vec2(q.x+q.y*.4,q.y-.25*q.x);
        float hatch=(.62+.38*cos(4.4*tile.x))*cos(4.42*tile.y)*border;
        float grain=fract(dot(fract(floor(q*2.45)*vec2(.7357,.583)),vec2(22.2,35.18)));
        float pores=smoothstep(.71,.98,grain)*(1.-smoothstep(.16,.41,scale));
        float dotLace=(1.-smoothstep(.052,.197+width*.21,length(fract(q*.79)-.5)))*close*border;
        float edgeShade=1.-smoothstep(.08,1.02,abs(panel-.39));
        float thread=back*(1.-smoothstep(.029,.134+width,abs(panel+.21)));
        vec3 ink=mix(vec3(.023,.016,.026),vec3(.782,.672,.518),whiteGlove);
        vec3 pipingColour=mix(vec3(.658,.012,.009),vec3(.34,.034,.011),whiteGlove);
        vec3 gold=vec3(.88,.398,.046);
        vec3 dyed=mix(vec3(.61,.009,.012),vec3(.609,.025,.014),whiteGlove);
        vec3 leatherBase=mix(ink,ink*vec3(.51,.61,.86),stripe*.73+gaps*.19);
        leatherBase*=.78+knuckles*.83+.047*close*hatch-.18*dotLace-.039*pores;
        leatherBase=mix(leatherBase,pipingColour,side*.48+jointEdge*.19);
        leatherBase*=1.-.59*gusset;
        leatherBase=mix(leatherBase,pipingColour,cuff*(.91+.09*whiteGlove));
        leatherBase=mix(leatherBase,ink*.48,piping*cuff);
        leatherBase=mix(leatherBase,ink*(1.39-.47*whiteGlove),tape*.74);
        leatherBase=mix(leatherBase,pipingColour,binding*.89);
        leatherBase*=1.-.59*back*edgeShade;
        vec3 badge=dyed*(.81+.19*at.y/6.);
        badge=mix(badge,gold*vec3(1.4,1.49,1.54),sigil);
        badge=mix(badge,vec3(.972,.67,.41),stitch*(.21+.67*close));
        leatherBase=mix(leatherBase,badge,patchMask);
        leatherBase=mix(leatherBase,gold,thread*.79);
        // Perturb the same fitted surface across the raised leather,
        // embossed badge and tape. No second mesh to lag the thumb.
        float bump=.017*close*hatch+.76*back*bevel+.19*back*sigil*bevel+.25*thread+
          .76*knuckles+.32*side-.16*gusset+.39*cuff-.15*piping+.33*tape+.12*binding;
        vec3 viewDir=normalize(vViewPosition),N=normalize(normal);
        vec3 right=dFdx(-vViewPosition),up=dFdy(-vViewPosition);
        vec3 r1=cross(up,N),r2=cross(N,right);
        float det=dot(right,r1);
        vec3 grad=sign(det)*(dFdx(bump)*r1+dFdy(bump)*r2);
        vec3 n=normalize(max(abs(det),.0000001)*N-grad*.73);
        float rib=dot(n,normalize(vec3(-.42,.52,.77)));
        float form=smoothstep(-.48,.84,rib);
        float cool=max(.0,dot(n,normalize(vec3(.91,.02,.47))));
        float lit=pow(max(.0,rib),32.);
        float gloss=pow(max(.0,dot(n,normalize(vec3(.21,.62,.73)))),14.);
        float rim=pow(1.-clamp(dot(viewDir,n),0.,1.),2.24);
        vec3 glove=leatherBase*(vec3(.414,.404,.51)+vec3(.679,.656,.573)*form);
        glove+=vec3(.073,.095,.127)*pow(cool,5.)+vec3(.099,.077,.058)*lit;
        glove+=vec3(.091,.085,.081)*gloss*(.73+1.25*patchMask*sigil);
        glove+=mix(vec3(.017,.044,.069),vec3(.172,.054,.019),smoothstep(-.12,.34,n.x))*rim;
        glove*=1.-.48*gaps-.43*(1.-smoothstep(.003,.047,abs(seam)));
        outgoingLight=mix(outgoingLight,glove,handAA*smoothstep(.09,1.02,q.x));
      }
      #endif
`;
const stageFinish=`
      #ifdef STAGE_SKIN
      if(seam>.035||stroke.z< -2.29){
        vec3 N=normalize(normal),eye=normalize(vViewPosition);
        float profile=1.-clamp(dot(N,eye),0.,1.);
        float key=dot(N,normalize(vec3(-.44,.477,.786)));
        float warm=max(0.,dot(N,normalize(vec3(-.79,.534,-.17))));
        float cool=max(0.,dot(N,normalize(vec3(.812,.467,-.116))));
        float form=smoothstep(-.28,.82,key);
        float heel=smoothstep(3.1,15.2,abs(stroke.x));
        vec3 ink=outgoingLight*mix(vec3(.773,.614,.596),vec3(.967,.934,.913),form);
        vec3 rim=vec3(.31,.137,.048)*pow(warm,3.8)+vec3(.064,.162,.223)*pow(cool,3.1);
        ink+=vec3(.092,.087,.069)*pow(max(.0,key),41.)+.8*rim;
        ink*=1.-smoothstep(.67,.99,profile)*vec3(.34,.36,.27);
        if(stroke.z< -2.29){
          float aa=clamp(.46*fwidth(h.z),.021,.31);
          float roll=1.-smoothstep(.021,.15+aa,abs(h.z-.969));
          float border=1.-smoothstep(.029,.21+aa,abs(h.z-.75));
          float lip=smoothstep(.43,.94,h.y+.149*h.x*h.x);
          float polished=h.w;
          ink=outgoingLight*vec3(.903,.772,.832);
          ink+=vec3(.197,.16,.14)*lip*(1.-.92*polished);
          ink+=vec3(.055,.042,.034)*border*(1.-smoothstep(-.87,.23,h.y))+.7*rim;
          ink*=1.-vec3(.171,.265,.321)*roll;
          heel=1.;
        }else if(h.x>.15){
          // Flush the hinge in the same coordinate as the actual bend.
          float phase=h.x,across=h.y,front=h.z;
          float level=phase-(phase>1.51?2.:1.);
          float aa=clamp(.49*fwidth(phase),.011,.204);
          float crease=abs(level+.03*across-.062*across*across);
          float hinge=1.-smoothstep(.081,.36,abs(level));
          float valley=1.-smoothstep(.005,.042+aa,crease);
          float ridge=1.-smoothstep(.009,.075+aa,abs(crease-.12));
          float dimple=1.-smoothstep(.02,.15+aa,abs(crease-.169));
          float pad=smoothstep(2.17,2.93,phase);
          float tissue=smoothstep(.23,.77,abs(front));
          float tip=1.-smoothstep(.17,.89,abs(across));
          ink*=1.-vec3(.044,.122,.102)*(hinge+.4*pad);
          ink*=1.-tissue*vec3(.174,.213,.189)*valley*(1.-.55*smoothstep(.08,.16,aa));
          ink+=vec3(.053,.034,.021)*ridge*tip*tissue;
          ink*=1.-.13*dimple*(1.-tissue);
          ink*=1.-smoothstep(.15,.38,phase)*(.215-.221*smoothstep(-.04,.79,abs(front)));
          ink+=vec3(.084,.033,.016)*tip*pad*max(.08,form);
        }else{
          vec2 q=stroke.xy;
          float back=1.-smoothstep(-1.909,-1.834,stroke.z);
          float hinge=1.-smoothstep(.04,3.3,abs(q.x-22.42+.034*(q.y-2.)*(q.y-2.)));
          // The knuckles fan out from the heel. Lose the channels
          // before they reach the wrist, leaving the palm soft.
          float spread=.693+.0137*clamp(q.x,3.,23.);
          float tendon=cos(1.285*(q.y+.64+.13*cos(q.x*.28))/spread);
          float plane=smoothstep(10.8,20.7,q.x)*(1.-smoothstep(21.,25.,q.x))*back;
          ink*=1.+plane*(.091*tendon-.061+.096*hinge);
          ink*=1.-vec3(.033,.115,.092)*hinge;
          ink+=plane*vec3(.029,.027,.021)*pow(max(0.,tendon),4.)*(.64+.36*form);
        }
        outgoingLight=mix(outgoingLight,ink,heel);
        // The key grazes the wrist and reflects across the cupped
        // palm. Warm that reflection without tinting the fingertips
        // or the highlight on the back of the hand.
        float openPalm=smoothstep(-1.91,-1.833,stroke.z)*smoothstep(0.,4.,stroke.x);
        float reflection=max(0.,outgoingLight.b-.24*outgoingLight.r);
        outgoingLight+=openPalm*reflection*vec3(.12,-.59,-.89);
      }
      #endif
`;

// In the close hand the third paint coordinate measures which side
// of the open palm is showing. Zero the map at the first finger loop.
// A fold has a warm valley and a short, rolled lip. Blend the two at
// play size so a line cannot sparkle as the hand leaves the lens.
const palmFinish=`
      #ifdef FIRST_GRIP
      if(stroke.z> -2.22){
        float u=stroke.x,v=stroke.y;
        float front=smoothstep(-2.047,-1.932,stroke.z);
        float back=1.-smoothstep(-2.16,-2.053,stroke.z);
        float aa=clamp(.48*pitchSize,.013,.31);
        if(front>0.){
          float root=u-6.4;
          float arc=v-.41-root*(.054+root*(.029+.0013*root))+.09*sin(root*.94+.22);
          float crossPalm=u-15.33-v*(.567-.023*v)+.12*sin(.76*v-.2);
          float shelf=u-18.13-.132*(v+5.62)-.026*(v+3.08)*(v+3.08)-.13*sin(1.11*v);
          float heel=smoothstep(4.2,10.3,u)*(1.-smoothstep(14.8,19.36,u));
          float fold=smoothstep(-4.66,.03,v)*(1.-smoothstep(4.32,8.8,v));
          float pads=smoothstep(-8.42,-5.33,v)*(1.-smoothstep(-.03,5.3,v));
          vec3 creases=heel*palmFold(arc,aa)+fold*palmFold(crossPalm,aa)+pads*palmFold(shelf,aa);
          float hollowPad=1.-smoothstep(.15,2.87,abs(v+2.63));
          float pocket=1.-smoothstep(.11,2.63,abs(u-11.7));
          creases+=.37*hollowPad*palmFold(shelf+.92+.21*v,aa);
          creases+=.46*pocket*palmFold(arc+.74-.23*root,aa);
          float valley=1.-smoothstep(.26,4.14,abs(crossPalm+1.2));
          float inner=1.-smoothstep(.8,5.4,abs(arc-3.8));
          float hollow=1.-smoothstep(.13,3.8,abs(arc+.6));
          outgoingLight*=1.+front*(creases+heel*(.083*inner-.198*hollow)-.11*valley);
          outgoingLight+=front*.092*diffuseColor.rgb*(1.-smoothstep(.13,.84,outgoingLight.r));
        }
        if(back>0.){
          float lift=smoothstep(4.,17.,u)*(1.-smoothstep(20.,24.,u));
          float span=.62+.017*min(u,22.);
          float gap=abs((v-1.81)/max(.4,span));
          float ray=min(abs(gap-2.49),abs(gap-7.26));
          float bone=1.-smoothstep(.14,1.58,ray);
          float cap=1.-smoothstep(.66,3.7,abs(u-22.63+.025*(v-1.)*(v-1.)));
          outgoingLight*=1.+back*(lift*(.126*bone-.066)-cap*vec3(.034,.116,.113));
        }
        float wrist=1.-smoothstep(.29,3.73,abs(u-1.21-.172*v));
        outgoingLight*=1.-vec3(.044,.112,.119)*wrist;
        nearSkin*=1.-.58*(front+back);
      }
      #endif
`;

// Estimate the small shadows between fingers in local space. The
// key light's shadow map is sized for a whole performer, much too
// coarse to resolve a few millimetres across the side of a finger.
// Capsule ends use the existing live joint positions, so there is no
// second mesh or extra pass, even in a slow, reversed handover.
function contactLight(material,finish,rigs,sign,leather,holding){
  const half=V(Math.cos(pitch),Math.sin(pitch),0).multiplyScalar(9*steel);
  const ends=[V(...seat).sub(half),V(...seat).add(half)];
  const anchors=rigs.flatMap(rig=>rig.joints);
  material.onBeforeCompile=function(shader,renderer){
    finish.call(this,shader,renderer);
    shader.uniforms.leather={value:leather};
    shader.uniforms.anchors={value:anchors};
    shader.uniforms.handSide={value:sign};
    shader.uniforms.holding=holding;
    shader.uniforms.barrelEnds={value:ends};
    shader.vertexShader=`
      attribute vec4 surface;
      varying vec4 nailOrSkin;
      uniform vec3 anchors[20];
      #ifdef STAGE_SKIN
        uniform vec3 barrelEnds[2];
        uniform float holding;
      #endif
      uniform float handSide;
      varying float coverAmount;
      float jointCover(vec3 p,vec3 n,vec3 a,vec3 b,float r){
        vec3 axis=b-a;
        float t=clamp(dot(p-a,axis)/max(.01,dot(axis,axis)),0.,1.);
        vec3 h=a+t*axis-p;
        float inv=inversesqrt(dot(h,h)+.38);
        float radius=min(1.,r*inv);
        float face=clamp(dot(h,n)*inv+.11,0.,1.);
        return radius*radius*face*smoothstep(.18,.55,radius);
      }
      `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        nailOrSkin=surface;
        vec3 mirror=vec3(1.,1.,handSide);
        vec3 lightPt=position*mirror;
        vec3 axisN=normal*mirror;
        float cover=0.;
        for(int finger=0;finger<5;finger++){
          int j=finger*4;
          float r=finger==4?2.61:finger==3?1.72:2.1;
          float one=jointCover(lightPt,axisN,anchors[j],anchors[j+1],r);
          float two=jointCover(lightPt,axisN,anchors[j+1],anchors[j+2],.93*r);
          float three=jointCover(lightPt,axisN,anchors[j+2],anchors[j+3],.86*r);
          cover+=max(one,max(two,three));
        }
        #ifdef STAGE_SKIN
          // The real barrel is smaller than the key light's shadow
          // texels. Shade only the side of each pad facing the steel.
          if(holding>0.)cover+=.94*holding*jointCover(lightPt,axisN,barrelEnds[0],barrelEnds[1],.922);
          cover+=.71*smoothstep(18.,26.,lightPt.x)*jointCover(lightPt,axisN,
            vec3(9.,1.,.2),vec3(17.4,1.,.2),5.46);
        #endif
        coverAmount=smoothstep(4.,17.,position.x)*(1.-exp(-1.23*cover));
      `);
    shader.fragmentShader=`
      varying vec4 nailOrSkin;
      varying float coverAmount;
      uniform vec3 leather;
      #ifdef FIRST_GRIP
      vec3 palmFold(float d,float aa){
        float groove=1.-smoothstep(.025,.19+aa,abs(d));
        float roll=1.-smoothstep(.02,.49+aa,abs(d-.38));
        float soft=1.-smoothstep(.01,1.26,abs(d+.12));
        return (1.-1.64*aa)*(vec3(.13,.118,.08)*roll-vec3(.119,.171,.158)*groove)
          -vec3(.099,.133,.112)*soft;
      }
      #endif
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec4 h=nailOrSkin;
      float seam=h.w;
      float cuffAA=clamp(.62*fwidth(seam),.005,.05);
      if(stroke.z> -2.29&&seam<.07){
        // A bound edge around each finger. Work in the open hand so
        // the leather panel and its stitching flex with the knuckles.
        float lap=smoothstep(.02,.16,h.x)*(1.-smoothstep(-cuffAA,cuffAA,seam));
        diffuseColor.rgb=mix(diffuseColor.rgb,leather,lap);
      }
    `).replace('#include <opaque_fragment>',`
      float pitchSize=max(length(dFdx(objectPt)),length(dFdy(objectPt)));
      float nearSkin=1.-smoothstep(.16,.43,pitchSize);
      if(stroke.z< -2.29){
        // Let the bed show through a faint lunula and translucent
        // white margin. A coat of lacquer obscures both.
        vec2 uv=h.xy;
        float r=h.z,lacquer=h.w;
        float aa=clamp(.52*fwidth(r),.007,.12);
        float plate=1.-smoothstep(.951-aa,.986+aa,r);
        float side=uv.x*uv.x;
        float moon=(1.-smoothstep(-.878-aa,-.746+aa,uv.y+.44*side))*(1.-lacquer)*plate;
        float lip=uv.y+.105*side+.009*sin(6.*uv.x)-.026*uv.x;
        float white=smoothstep(.827-aa,.926+aa,lip)*(1.-lacquer);
        float root=1.-smoothstep(-.97,.31,uv.y);
        float wall=1.-smoothstep(.004,.069+aa,abs(r-.998));
        float fold=1.-smoothstep(.007,.031+aa,abs(r-.909));
        vec3 glow=vec3(1.,.94,.82)*(.16+outgoingLight.r*.84);
        outgoingLight*=1.-vec3(.062,.152,.127)*smoothstep(.20,.99,r);
        outgoingLight=mix(outgoingLight,glow,.228*moon+.55*white);
        #ifdef FIRST_GRIP
          // Skin reflects into the tucked edge around a plain nail.
          float channel=smoothstep(.844,.996,r)*(1.-white);
          outgoingLight+=channel*(vec3(.049,.022,.014)+diffuseColor.rgb*vec3(.237,.192,.164));
        #else
          outgoingLight*=1.+root*nearSkin*(.116*fold-vec3(.176,.248,.23)*wall);
        #endif
        float groove=sin(62.*uv.x+2.6*uv.y+1.5*sin(27.*uv.x))*.014;
        outgoingLight*=1.+groove*plate*(1.-smoothstep(.02,.067,aa));
        vec3 ray=reflect(-normalize(vViewPosition),normalize(normal));
        float glint=pow(max(0.,dot(ray,normalize(vec3(-.51,.44,.66)))),32.);
        float stripe=uv.x+.293-.23*ray.x+.086*uv.y+.107*uv.y*uv.y;
        float gleam=1.-smoothstep(.011,.071+aa,abs(stripe));
        gleam*=1.-smoothstep(.054,.461,abs(uv.y-.07+.28*ray.y));
        float soft=1.-smoothstep(.002,.38+aa,abs(stripe));
        outgoingLight+=plate*(.59+.51*lacquer)*vec3(.93,.93,1.)*(.31*glint+.24*gleam+.049*soft);
      }else if(seam<.08){
        float welt=1.-smoothstep(.0,.073,abs(seam));
        float thread=1.-smoothstep(.002,.015+cuffAA,abs(seam+.044));
        float grain=cos(23.*stroke.x)*sin(21.*stroke.y);
        float stitch=.67+.33*sin(11.*(h.y-h.z));
        outgoingLight*=1.-.53*welt+.063*grain*(1.-smoothstep(.032,.13,pitchSize));
        outgoingLight+=vec3(.127,.088,.037)*thread*stitch;
      }else if(h.x>.17){
        float across=h.y,back=h.z,q=h.x;
        // Hinge positions are integers in this coordinate. The palmar
        // crease is deeper and shorter than the lines on the back.
        float joint=q-(q>1.52?2.:1.);
        float pad=1.-smoothstep(-.54,.11,back);
        float aa=clamp(.66*fwidth(q),.001,.04);
        float close=1.-smoothstep(.014,.041,aa);
        float zone=smoothstep(.21+.13*pad,.77,abs(back));
        float tilt=sin(.28*stroke.y+.48*q);
        float bow=.054+.025*tilt;
        float fold=joint-bow*across*across+.032*across*tilt+.004*sin(11.*across+tilt);
        float valley=1.-smoothstep(.001,.013+aa,abs(fold));
        float lip=1.-smoothstep(.0,.019+aa,abs(fold-.022));
        float flick=1.-smoothstep(.12,.71,abs(across+.29*tilt));
        valley+=.72*flick*(1.-smoothstep(.0,.011+aa,abs(fold+.051-.039*across*across)));
        valley+=.37*(1.-smoothstep(.0,.009+aa,abs(fold-.057+.02*tilt+.03*across)));
        #ifdef FIRST_GRIP
          // Leave a short soft fold over the round first thumb joint.
          float ball=smoothstep(11.,14.,stroke.y)*(1.-smoothstep(1.25,1.88,q));
          zone*=1.-.86*ball;
          outgoingLight*=1.+ball*vec3(.13,.19,.14)*(1.-smoothstep(.03,.32,abs(joint)));
          // The centre of a pad carries broad, warm reflected light.
          float pulp=smoothstep(2.13,2.79,q)*(1.-smoothstep(.22,.86,back));
          outgoingLight+=pulp*diffuseColor.rgb*vec3(.036,.019,.009);
        #endif
        float glow=smoothstep(2.04,2.65,q);
        float warmth=glow+.82*(1.-smoothstep(.019,.29,abs(joint)));
        outgoingLight*=1.+vec3(.006,-.135,-.087)*warmth;
        outgoingLight*=1.+close*zone*(vec3(.191,.162,.128)*lip-vec3(.193,.294,.261)*valley*(1.+.28*pad));
        // Raised skin at the cuticle and the shallow groove beneath
        // the free edge. This stays on the pad as the finger straightens.
        vec2 bed=abs(vec2(across*1.79,(q-2.514)*3.62));
        float canal=dot(bed*bed,bed);
        float edge=smoothstep(.31,.65,back)*nearSkin;
        float shadow=1.-smoothstep(.83,1.52,canal);
        float rolled=1.-smoothstep(.0,.54,abs(canal-1.71));
        outgoingLight*=1.+edge*(vec3(.12,.107,.086)*rolled-vec3(.19,.288,.237)*shadow);
        // Small friction ridges and pores stop at the lens resolution.
        vec2 grain=vec2(q+.011*sin(7.*across),across+.082*back);
        float pore=fract(sin(dot(floor(59.*grain),vec2(13.11,67.79)))*3741.21);
        float whorl=length((grain-vec2(2.567,.237))*vec2(1.,.45))+.065*grain.y;
        float print=sin(whorl*186.)*(1.-smoothstep(.005,.016,fwidth(whorl)));
        float fleck=(.5-pore)*(1.-smoothstep(.013,.038,fwidth(grain.y)));
        outgoingLight*=1.+nearSkin*(.061*fleck+.043*print*glow*pad);
      }
      ${gloveFinish}
      ${stageFinish}
      ${palmFinish}
      outgoingLight*=1.-vec3(.48,.63,.65)*coverAmount;
      #include <opaque_fragment>
    `);
  };
}

// Pinch the stud above the moving bow obliquely, with the ball of
// the thumb behind the index. Pencil and token grips keep their
// original straight pinch across the same point in the hand.
const watchGrip={...actions,watch:[
  [-6.237,-22.47,67.511,49.233,10.686],
  actions.watch[1],actions.watch[2],actions.watch[3],
  [17.18,20.238,24.141,7.994,126.444]
]};

// Resting angles of the unladen fingers, relative to the fitted grip.
// The first three holds use the centre ring. A quick action leads with
// its outer fingers, and a rear grip leaves the little finger further out.
const lowRest={turn:3,ring:[-3,7,-5,9,-1.5],little:[-3,6,-13,-5,2]};
const highRest={turn:9,ring:[-2,9,-6,5,2],little:[-4,8,-18,-7,4]};
const pushRest={turn:6,ring:[-3,6,-5,7,-2],little:[-2,4,-8,-2,3]};
const quickRest={turn:-2,ring:[-2,3,-3,2,1],little:[-1,6,-7,-3,2]};
const rearRest={turn:3,ring:[-7,7,-7,4,1],little:[-5,7,-14,-5,6]};
export function gripRest({type,set}){
  if(type==='hold'&&set<=3)return set<=0?lowRest:highRest;
  if(type==='push')return pushRest;
  return type==='fast'||type==='kick'||type==='check'?quickRest:rearRest;
}

export function fingers(parent,p,sign,finish){
  const {count,pose,plates,data,ctrl,faces}=targetPoses(p.id==='oche');
  const rigs=digits.map((_,i)=>bones(i));
  const poses=p.id==='dot'||p.id==='lex'?watchGrip:actions;
  const action=actionFor(p.id),resting=gripRest(action);
  const direct=action.type==='fast'||action.type==='push'||action.set<=3;
  const spread={check:.64,lob:.35,dip:.3,fast:.54,kick:.64,hold:.21,push:.48}[action.type]||0;
  const geo=new T.BufferGeometry();
  const position=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',position);
  geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage));
  geo.setIndex(sign>0?faces.slice().reverse():faces);
  geo.boundingSphere=new T.Sphere(V(18.2,1,0),35);
  const base=new T.Color(p.skin),rose=new T.Color('#c75e43'),polish=new T.Color('#851538');
  const glove=p.id==='joy'||p.id==='flash',red=new T.Color('#dc1721');
  const leather=new T.Color(p.id==='joy'?'#fff3cf':'#201621');
  const color=[],paint=[],detail=[];
  const blush=base.clone().lerp(new T.Color('#e48b80'),.37+.21*Math.sqrt(base.r));
  const vein=base.clone().multiply(new T.Color(.65,.94,1.19));
  const pale=new T.Color('#f19f7a');
  for(let i=0;i<count;i++){
    const u=data[i*3],v=data[i*3+1],w=data[i*3+2];
    const c=base.clone();
    if(i>=ctrl.length){
      const [s,t,r]=plates.points[i-ctrl.length];
      c.copy(p.female?polish:blush);
      if(r>.98)c.lerp(base,r>1.025?.92:.29);
      paint.push(0,0,-2.39);
      detail.push(s,t,r,p.female?1:0);
    }else if(glove&&ctrl[i][7]<.95){
      c.copy(leather);
      if(p.id==='flash'){
        // The red wrist strap is separate from the stitched patch.
        const strap=sat(2.26-Math.abs(u-2.89))*sat(w+.74);
        c.lerp(red,strap);
      }
      paint.push(-u,v,-2.11);
    }else{
      const [,,,hinge,tip,back,,digit]=ctrl[i];
      const ridge=Math.exp(-(((u-23.52)/3.86)**2));
      const fold=.5+.5*Math.cos((v-.09*u+2.39)*1.235);
      const bridge=Math.exp(-(((u-15.8)/7.81)**2))*sat(.28+w*.26);
      const lifeline=.38+.32*Math.cos(.63*u+.35*v)+.24*Math.sin(.43*u-.81*v);
      c.lerp(vein,.39*bridge*lifeline);
      c.lerp(pale,sat(.53-.22*w)*.114*sat(u/12));
      c.lerp(rose,.207*hinge+.145*ridge+.119*tip);
      c.multiplyScalar(1+ridge*(.21*fold-.142)+.078*bridge*fold-.069*hinge*sat(.63-back));
      // Encode palm and back on either side of neutral finger skin.
      // This stays inside the plain skin band in the board lamp
      // shader, separate from its broad wrist paint and the nails.
      if(p.id==='oche')paint.push(u,v,-2.05-.114*(1-digit)*(2*ease((w+1.6)/3.6)-1));
      else if(digit>.99)paint.push(glove?-u:u,v,-2.05);
      else paint.push(u,v,-1.83-.083*sat(w*.29+.41));
    }
    if(i<ctrl.length){
      const [,,,,,back,phase,,width,hem]=ctrl[i];
      detail.push(phase,width,glove&&ctrl[i][7]<.69?sat(.39*w):back,glove?hem:5);
    }
    const cuff=.94+.09*v/7.33-.16*sat(-w/5.88);
    const skin=.88+.14*sat((v+9)/10)-.18*sat(-w/8);
    const occlude=skin+(cuff-skin)*sat(1-u/6);
    color.push(c.r*occlude,c.g*occlude,c.b*occlude);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geo.setAttribute('surface',new T.Float32BufferAttribute(detail,4));
  geo.setAttribute('finish',new T.Float32BufferAttribute(paint,3));
  const mat=new T.MeshStandardMaterial({roughness:.67,metalness:0,vertexColors:true});
  if(glove)mat.defines.PADDED_GLOVE=1;
  if(p.id!=='oche')mat.defines.STAGE_SKIN=1;
  const holding={value:0};
  contactLight(mat,finish,rigs,sign,leather,holding);
  const mesh=new T.Mesh(geo,mat);
  mesh.position.set(62,0,0);
  parent.add(mesh);
  // The open border has both cage vertices and edge midpoints. Give
  // every vertex on it the same tangent as its forearm counterpart.
  const wrist=[];
  for(let i=0;i<ctrl.length;i++)if(Math.abs(data[i*3])<.0001)wrist.push(i);
  // Lift only the back of the hand. The palm, folded thumb and every
  // part of the fingers in contact with the barrel remain unchanged.
  const padding=[];
  if(glove){
    const dune=(x,w)=>Math.exp(-((x/w)**2));
    for(let i=0;i<ctrl.length;i++){
      const x=data[i*3],y=data[i*3+1],z=data[i*3+2];
      if(x<.28||x>25.4||z<.48||ctrl[i][7]>.68)continue;
      const stop=sat((z-.48)*.34)*sat((25.4-x)*.38);
      const pad=dune(x-21.46+.028*(y-2)**2,2.48);
      const centre=dune(x-13.7,6.38)*dune(y-1,6.1);
      const cuff=dune(x-3.58-.064*y,1.92)*sat((x-.3)*.69);
      const dome=.63+.51*Math.cos(1.277*(y+.71)+.14*Math.sin(x));
      const rise=stop*(1.14*pad*dome+1.04*centre+.83*cuff+.23*sat(x*.14));
      if(rise>.009)padding.push([3*i+2,rise]);
    }
  }
  const angles=digits.map(()=>new Float64Array(5).fill(NaN));
  const goal=digits.map(()=>new Float64Array(5));
  function apply(targets,pressure=0){
    holding.value=pressure;
    let change=false;
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      const q=targets[i][j];
      if(angles[i][j]!==q)change=true;
      angles[i][j]=q;
    }
    if(!change)return;
    pose(position.array,angles,sign,rigs);
    plates.pose(position.array,sign,rigs);
    if(glove)for(const [j,dz] of padding)position.array[j]+=sign*dz;
    poseNormals(geo);
    const normals=geo.attributes.normal;
    if(plates.cuticle.length){
      const n=normals.array,c=plates.cuticle;
      for(let k=0;k<c.length;k+=3){
        const i=c[k],j=c[k+1],w=c[k+2];
        const x=n[i]+w*(n[j]-n[i]),y=n[i+1]+w*(n[j+1]-n[i+1]),z=n[i+2]+w*(n[j+2]-n[i+2]);
        const u=1/(Math.sqrt(x*x+y*y+z*z)||1);
        n[i]=x*u;n[i+1]=y*u;n[i+2]=z*u;
      }
    }
    for(const i of wrist){
      const n=V(-.052,position.getY(i)/7.33,position.getZ(i)/4.73).normalize();
      normals.setXYZ(i,n.x,n.y,n.z);
    }
    position.needsUpdate=normals.needsUpdate=true;
  }
  function mix(list,free=0,unwind=0,openThumb=0,roll){
    for(let i=0;i<5;i++)goal[i].fill(0);
    for(let n=0;n<list.length;n+=2){
      const src=poses[list[n]],w=list[n+1];
      if(!w)continue;
      for(let i=0;i<5;i++)for(let j=0;j<5;j++)goal[i][j]+=src[i][j]*w;
    }
    // Ring and little fingers never bear the barrel. Let them rest
    // straighter on a push and fold more on a high, wristy delivery.
    // Keep the contact fingers out of this variation.
    if(free){
      for(const i of [2,3]){
        const u=free*(i===3?1:.68);
        // The same change of joint angle moves the shorter fifth
        // finger further off the line of the point. Vary its reach
        // independently for players with an extended little finger.
        const extend=Math.max(0,-u),spread=i===3?1:.37;
        goal[i][0]+=.87*u-2.12*extend*spread;
        goal[i][1]+=2.02*u-6.3*extend*spread;
        goal[i][2]+=5.2*u-22*extend*spread;
        goal[i][3]+=3.5*u-14*extend*spread;
      }
    }
    // The outside pair start opening before the thumb moves. The
    // adjustment consumes the remaining grip weight only, leaving
    // the other three contact points fixed until release.
    if(unwind>0)for(const i of [2,3])for(let j=0;j<5;j++){
      goal[i][j]+=unwind*(actions.trail[i][j]-actions.grip[i][j]);
    }
    // Give the thumb pad a little extra room while the barrel is
    // sliding away, before the thumb falls into the follow-through.
    if(openThumb)goal[4][1]+=2.61*openThumb*(1-openThumb);
    const pressure=roll?.(goal,p.id==='rory',direct,spread,action.type,resting,p.id==='kit');
    apply(goal,pressure);
  }
  function take(key,relax=0){
    if(!actions[key])throw new TypeError('Unknown hand pose '+key);
    if(relax)mix([key,1-relax,'fist',.23*relax,'grip',.77*relax]);
    else apply(poses[key]);
  }
  function present(reach,release,empty,fall=0,feed=0,slide=0){
    // The little finger curls first as the other hand pulls away.
    // The index waits for the barrel to clear. Leave the thumb
    // against the last stem throughout the transfer.
    function gather(goal){
      for(let i=0;i<4;i++){
        const t=sat((feed-.1+.017*i)/.295);
        const w=t*t*(3-2*t)*reach*(i<2?reach:1)*release;
        for(let j=0;j<5;j++)goal[i][j]+=w*(cup[i][j]-actions.loose[i][j]);
      }
      // Keep the cup as the wrist turns back. Only the index and
      // thumb need to stay in their original two-dart positions.
      for(let i=1;i<4;i++)for(let j=0;j<5;j++){
        goal[i][j]+=(1-reach)*(retained[i-1][j]-actions.cradle[i][j]);
      }
      // Give the passing barrel room at the ring knuckle, then let
      // the outer pair fold in as the stem settles against the pad.
      const clear=4*slide*(1-slide);
      goal[2][1]-=13*clear;
      goal[2][2]-=4*clear;
      goal[3][1]-=8*(1-reach)*(1-slide);
      // After the first pickup, draw the thumb back against the
      // remaining stem. Push it towards the fingertip, uncurling
      // the index first so the shaft can roll between the pads.
      if(feed&&slide<1&&p.id!=='oche'){
        const t=ease((feed-.155)/.28)*(1-slide);
        const hook=t*(1-slide)*(1-slide);
        const early=ease(feed/.19)*(1-ease((feed-.19)/.2));
        goal[0][2]+=10*hook;
        goal[0][3]+=4*hook;
        goal[4][0]+=8*t;
        goal[4][1]+=t*(6.12+.25*t+1.31*ease((feed-.15)/.6))-.15*early;
        goal[4][2]+=23*t;
        goal[4][3]-=14*t;
        goal[4][4]+=6*t;
      }
    }
    // Once the last stem has cleared, the thumb and index part first.
    // The outer fingers follow in turn, before the palm comes to rest.
    function letGo(goal){
      for(let i=0;i<5;i++){
        const start=[.17,.224,.267,.356,.166][i];
        const bend=sat((fall-start)/.31),soft=bend*bend*(3-2*bend);
        const finish=sat((fall-.55-start*.51)/.29),rest=finish*finish*(3-2*finish);
        for(let j=0;j<5;j++){
          const angle=actions.unpinch[i][j];
          goal[i][j]+=(angle-goal[i][j])*soft+(actions.relaxed[i][j]-angle)*rest;
        }
      }
    }
    mix(['cradle',(1-empty)*(1-reach),'offer',(1-empty)*reach*(1-release),
      'loose',(1-empty)*reach*release,'settle',empty],0,0,0,fall>.166?letGo:feed||slide?gather:null);
  }
  // As the palm closes, the middle and ring fingers fold deepest.
  // Keep a shallower final bend in the shorter little finger.
  const clench=[[40,11,7,-1.7],[44,15,9,-.5],[43.4,15.3,10,1],[43.7,10,5,2.9]];
  const sequence=['open','fist','pointer','pinch','thumb','victory','watch','trail','settle'];
  take('grip');
  const angle=i=>Math.atan2(position.getZ(i)/5.88,position.getY(i)/7.33);
  mesh.userData.wrist=wrist.sort((a,b)=>(angle(a)+Math.PI*2+.001)%(Math.PI*2)-(angle(b)+Math.PI*2+.001)%(Math.PI*2));
  return {mesh,take,offer:present,bend:apply,joints:rigs.map(r=>r.joints),
    // Both palms are empty by the end of the review. Carry the
    // joint angles, so even a fist closes through a natural arc.
    fromRelease(){
      const loose=angles.map(row=>row.slice());
      return weight=>{
        for(let i=0;i<5;i++)for(let j=0;j<5;j++)
          goal[i][j]=angles[i][j]+weight*(loose[i][j]-angles[i][j]);
        apply(goal);
      };
    },
    act(open=0,curl=0,pointer=0,hook=0,thumb=0,victory=0,clasp=0,release=0,finish=0,collect=0,free=0,early=0,roll){
      const gesture=p.id!=='oche'&&!roll&&!clasp&&!release&&!finish&&!collect&&!early&&!free;
      let weight=1;
      const values=[open,curl,pointer,hook,thumb,victory,clasp,release,finish],blend=[];
      for(let n=0;n<values.length;n++){
        const amount=Math.min(weight,sat(values[n]));
        if(amount)blend.push(sequence[n],amount);
        weight-=amount;
      }
      blend.push('receive',weight*collect,'grip',weight*(1-collect));
      const carry=weight*(1-collect),unwind=Math.min(carry,Math.max(early,0));
      if(gesture&&(curl||pointer||hook||thumb||victory))roll=pose=>{
        // Outside a throw, close the fingers against the empty palm.
        // Turn the thumb around the middle knuckle, then let it rest
        // on the curled fingers. Keep the pointing tip on its mark.
        const close=sat((curl-.4)/.58),point=sat(pointer),pinch=sat(hook);
        for(let i=0;i<4;i++){
          const [base,hinge,tip,turn]=clench[i];
          pose[i][1]+=base*close+23*thumb+(i?17*point:0)+(i>1?24*victory:0);
          pose[i][2]+=hinge*close+8*thumb;
          pose[i][3]+=tip*close+5*thumb;
          pose[i][4]+=turn*close;
        }
        pose[1][0]-=.92*pinch;
        pose[4][0]+=3*point-7*close;
        pose[4][1]+=8.5*close+13.1*point+4.61*pinch+43*close*(1-close)+29*point*(1-point)*(1-close)+13*point*victory;
      };
      mix(blend,free*(carry-unwind),unwind,release,roll);
    }
  };
}

// Joint angles are fitted to the skin after subdivision. On the low
// set and the quicker actions the thumb meets the index near centre.
// On a high draw both pads meet the rear ring. The middle finger
// steadies a second ring further forward in each grip.
const rearGrip=[
  [1.4498,-13.3095,80.2027,57.3948,0.7193],
  actions.grip[1],
  [-.6,14,64,42,1.5],
  [-5,12,59,32,2.5],
  [8.63498,22.5909,6.74237,37.70142,157.63328]
];
const centreGrip=[
  [-10.17322,-4.07488,72.93626,61.60922,23.46774],
  [-12.41099,3.5649,92.02382,35.398,14.54851],
  [-14.6,14,69,43,6.5],
  [-16.6,14,59,35,7.8],
  [-.65536,33.53524,37.71624,12.3673,152.34886]
];
const lifted=[
  [2,-13,27,18,2],
  [1,-14,49,30,3],
  [-3,-13,49,38,4],
  [-8,-12,57,37,-2],
  [30,37,41,17,125]
];
const fold=[
  [3,-3,17,11,2],
  [1,5,29,17,2],
  [-3,12,37,20,1],
  [-7,16,42,24,-1],
  [16.5,23.7,29,14,125]
];
// The index traces the flight as the wrist falls. The remaining
// fingers trail from the knuckles, still soft at the last joint.
// On a drive the middle finger follows the index further out.
// Spread, flexion at the knuckle, the two finger joints and axial roll.
const pair=[
  [5,-3,6.5,4,1], [1,-2,18,8,2],[-4,11,28,13,-1],[-10,16,35,16,-3],[35,17,23,13,120]
];
const point=[
  [8,-5,7,3,1], [1,-7,31,10,2], [-5,4,40,14,1], [-15,22,45,16,-4], [28,21,28,15,123]
];
const trace=[
  [6,-3,8,4,1], [2,7,22,10,3],
  [-4,10,31.5,12,3], [-11,21,37,14,-5], [29,21,26,15,123]
];
// Start lifting, reach full extension, begin folding. Times are relative
// to separation. Only the two unladen fingers can move before zero.
const fingerTimes=[
  [0,.022,.027],[0,.022,.024],[-.001,.017,.018],[-.003,.013,.013],[0,.021,.02]
];
// For 16 degrees of barrel turn, the three pads travel about .24 rig
// units tangentially. Fitted on each grip with no axial or radial slide.
// Index, middle and thumb in the joint order used above.
const rearTurn=[
  [[.09477,-.54909,1.2173,1.06245,-.35814],[.01849,.19832,.01669,-.08983,-.0384]],
  [[-.00249,-.99515,.98927,1.13889,.00179],[.01595,.12293,.11539,.00819,-.06879]],
  [[-.42882,-.96305,-.86358,-2.26427,-.2424],[.02126,-.02394,.1004,.08519,.02686]]
];
const centreTurn=[
  [[.04666,-.70032,1.20153,1.2186,.21548],[-.01556,.16526,.08588,-.04125,-.03342]],
  [[2.13644,-.16833,-.2467,3.20952,1.57379],[-.62098,-.0947,.425,-.52914,-.36582]],
  [[-2.27698,-1.03954,-3.17025,.74346,3.75103],[.52018,-.17369,.35388,-.56731,-.98977]]
];
// Travel along the actual knurled surface, from the offered barrel
// to the final grip. Each row is the distance travelled as a fraction,
// then the small opening of the index, middle and thumb in degrees.
// The two grips cross different rings. Ronnie's wider front shoulders
// need room even as his fingers arrive on the exposed barrel.
const rearSlide=[
  [0,0,0,0],[.07,.506,.06,.862],[.145,.85,-.026,1.422],
  [.25,.93,.164,2.014],[.33,1.135,.022,2.285],[.43,1.544,.065,2.298],
  [.55,1.481,.011,2.141],[.68,.969,-.095,1.704],[.775,.665,-.156,1.298],
  [.846,.448,-.158,.992],[.905,.156,-.067,.564],[.939,-.147,-.29,.347],
  [.959,-.133,-.502,.257],[.979,-.203,-.457,.053],[1,0,0,0]
];
const centreSlide=[
  [0,0,0,0],[.08,-.074,-.039,.945],[.16,.524,-.035,1.719],
  [.277,.583,-.033,2.108],[.365,.348,-.302,2.106],[.46,.64,-.387,1.893],
  [.59,.703,.146,1.903],[.74,.189,.136,1.149],[.85,.281,.004,.56],
  [.94,.029,-.262,.149],[1,0,0,0]
];
// On the wider barrel the thumb rolls forward onto its shoulder
// as the dart seats. The index stays on the rear ring.
const shoulderThumb=[-7.53,-2.72,-2.9,-7.67,-18.57];
// On Kit's turning grip the thumb comes forward two rings, then
// rolls back opposite the index as the wrist comes through.
const turningThumb=[0.968,0.646,5.869,2.243,-22.576];
const shoulderGrip=[
  [0,1.95,2.83,.32],[.05,2.779,2.701,.657],[.15,3.387,2.667,2.072],
  [.22,3.562,2.693,2.837],[.32,3.97,2.69,3.342],[.4,4.004,2.62,3.404],
  [.51,3.962,2.601,3.221],[.56,3.84,2.543,3.089],[.65,3.333,2.093,2.646],
  [.73,2.525,1.98,2.126],[.81,1.817,1.346,1.556],[.88,1.047,.588,1.166],
  [.922,.59,.326,.798],[.95,.297,.067,.505],[.978,-.071,-.271,.136],
  [.989,-.273,-.304,.057],[1,0,0,0]
];
function openGrip(goal,path,slide,weight=1){
  if(slide===1)return;
  let i=1;
  while(path[i][0]<slide)i++;
  const a=path[i-1],b=path[i],k=(slide-a[0])/(b[0]-a[0]);
  goal[0][1]-=weight*(a[1]+k*(b[1]-a[1]));
  goal[1][1]-=weight*(a[2]+k*(b[2]-a[2]));
  goal[4][1]+=weight*(a[3]+k*(b[3]-a[3]));
}
export function releaseHand(arm,clock,reset,curl,held,ritual,broad=false,raised=false){
  const settled=ease((clock-.058)/.087);
  const reach=held?0:.31*ease(reset/.75)*ease(Math.sqrt((1-reset)/.026));
  const loose=ease(clock/.031)*(1-reset);
  const guide=ease((clock-.029)/.049)*(1-ease((clock-.163)/.12))*(1-reset);
  // Follow the same slide as the barrel in exchange(). The correction
  // below rounds the paths of the pads as they roll onto the ridges.
  const seated=1-ease((reset-.17)/.67);
  const weight=(held?seated:1)*(1-ease((clock-.04)/.05));
  function roll(goal,shoulderPop,direct,spread=0,type,resting,spin){
    const grip=direct?centreGrip:rearGrip;
    const slide=held?4*seated*(1-seated):0;
    const liftOff=ease(clock/.0017)*(1-ease((clock-.0017)/.007));
    const flick=shoulderPop?13*ease((clock-.003)/.019)*(1-ease((clock-.035)/.055)):0;
    for(let i=0;i<5;i++){
      const [start,peak,fall]=fingerTimes[i];
      const lift=ease((clock-start)/(peak-start)),rest=ease((clock-fall)/.022);
      const outer=i===2||i===3;
      const row=goal[i];
      const forward=broad&&i===4?ease(1-reset/.17):0;
      if(held&&reset&&!outer)row.set(actions.receive[i]);
      for(let j=0;j<5;j++){
        const turn=(grip[i][j]+forward*shoulderThumb[j])*(1-lift)+lifted[i][j]*lift;
        const q=turn+(fold[i][j]-turn)*rest;
        row[j]+=weight*(q-row[j]);
      }
      if(outer){
        // Keep the pads seated while the two unloaded fingers
        // separate slightly. Each action has its own resting curl.
        const w=weight*(1-lift)*curl;
        const s=spread+(ritual?.spread||0),u=weight*(1-lift)*s;
        row[0]-=(i===2?2.7:6.2)*u;
        row[1]+=(i===2?1.4:1)*w+(i===2?5:-1.8)*u;
        row[2]+=2*w-(i===2?19:32)*u;
        row[3]+=w-(i===2?15:21)*u;
        // Drape the ring finger towards the point. Let the little
        // finger hang higher, bending more at the last joint.
        const hang=weight*(1-lift)*ease((.66-reset)/.45);
        row[0]-=hang*(i===2?(direct?1.2:.25):1.4);
        row[1]+=hang*(i===2?9+10*s:6+8*s);
        row[2]+=hang*(i===2?4+4*s:11+3*s);
        row[3]+=hang*(i===2?1:7);
        if(i===3)row[4]+=1.2*hang;
        // As the barrel seats, curl the free pair independently.
        // Unwind the shorter finger first on the forward stroke.
        const turn=(broad?.33:1)*weight*ease((.52-reset)/.42)*(1-ease((clock+(i===3?.138:.119))/.096));
        const offset=i===3?resting.little:resting.ring;
        for(let j=0;j<5;j++)row[j]+=turn*offset[j];
      }
      // Rory drops the shoulder as the dart passes the knuckles.
      if(i<4)row[1]-=flick;
    }
    if(spin){
      const swivel=weight*ease(1-reset/.17)*(1-ease((clock+.148)/.122));
      for(let j=0;j<5;j++)goal[4][j]+=swivel*turningThumb[j];
      goal[4][1]+=.024*swivel*(ritual?.barrel||0);
    }
    if(ritual?.barrel){
      const turns=direct?centreTurn:rearTurn;
      const scale=ritual.barrel/16;
      // Follow the radius of the machined rings. A straight tangent
      // alone opens a fine gap between each pad and the turning steel.
      for(let i=0;i<3;i++){
        const row=goal[i===2?4:i],[tangent,curve]=turns[i];
        for(let j=0;j<5;j++)row[j]+=scale*(tangent[j]+scale*curve[j]);
      }
    }
    if(guide){
      const finish=type==='push'||type==='lob'?pair:type==='kick'||type==='check'?point:trace;
      for(let i=0;i<5;i++){
        const q=goal[i];
        for(let j=0;j<5;j++)q[j]+=(finish[i][j]-q[j])*guide;
      }
      // The middle pair keep reaching as the wrist drops. Let the
      // shorter finger fold at its base, especially on a wristy throw.
      const fall=guide*ease((clock-.061)/.063)*(finish===point?1:finish===trace?.6:0);
      goal[1][1]-=1.5*fall;
      goal[2][1]-=4*fall;
      goal[3][1]+=3.5*fall;
    }
    if(slide){
      goal[0][2]+=slide*(direct?1.43:.53);
      if(direct)goal[1][2]+=.73*slide;
      if(!broad)openGrip(goal,direct?centreSlide:rearSlide,seated);
    }
    // Unload the pads in the first fraction of a millisecond. The
    // centre grip leaves the index last. The rear grip leaves the middle.
    goal[4][1]+=(broad?1.28:.72)*liftOff;
    goal[1][1]-=.93*liftOff;
    if(direct)goal[0][1]-=.16*liftOff;
    if(broad&&reset)openGrip(goal,shoulderGrip,held?seated:0,held?1:ease((reset-.69)/.27));
    return held?.8+.2*seated:(1-ease(clock/.004))*weight;
  }
  // Once the offered stem is clear, Dot lets the unloaded fingers
  // trail it at slightly different times. Preserve all three contact
  // pads and let the regular grip take over before the draw.
  const hold=weight||guide||broad&&reset?roll:null;
  const phase=raised&&held?Math.sqrt(Math.max(0,1-reset)):0;
  function relax(goal,...args){
    const pressure=hold?.(goal,...args);
    const ring=ease((phase-.07)/.17)*(1-ease((phase-.42)/.35));
    const pinky=ease((phase-.04)/.17)*(1-ease((phase-.38)/.37));
    // Keep the ring finger clear of the point. Let the little
    // finger open slightly earlier and trail below it.
    goal[2][0]-=2*ring;
    goal[2][1]-=21*ring;
    goal[2][2]-=16*ring;
    goal[2][3]-=7*ring;
    goal[2][4]+=14*ring;
    goal[3][0]-=6*pinky;
    goal[3][1]-=16*pinky;
    goal[3][2]-=8*pinky;
    goal[3][3]-=5*pinky;
    goal[3][4]+=12*pinky;
    return pressure;
  }
  arm.act(reach,0,0,0,0,0,0,loose*(1-settled),loose*settled,ease(reset/.67),
    curl,0,phase>.04&&phase<.77?relax:hold);
}
