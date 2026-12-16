// The same three throws can be watched in real time or at fifth speed.
// This scene only consumes the visit clock. It never rolls, aims or scores.
import * as T from '../../vendor/three/three.module.min.mjs?v=148';
import { R_BOARD_EDGE,R_NUM_RING,R_OUTER_BULL,R_INNER_BULL,
  R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT } from '../engine.mjs?v=148';
import { makeSisalBoardTextures } from './textures.mjs?v=148';
import { boardFace,bullHeight,boardUnit } from './lane-flight.mjs?v=148';
import { followThrough } from '../game/film.mjs?v=148';
import { pavilion,workshop } from './pavilion.mjs?v=148';

const v=(x,y,z)=>new T.Vector3(x,y,z),pi=Math.PI;

// Keep the crease and a few raised ends in the board's existing draw.
// Coordinates below are millimetres. Only the undyed ends borrow grain
// from the ivory single. The pressed lip keeps the local colour.
function pointWear(face){
  const mm=boardUnit/100,r=boardUnit*R_BOARD_EDGE;
  const index=Array.from(face.index.array),start=index.length;
  const pos=Array.from(face.attributes.position.array),uvs=Array.from(face.attributes.uv.array);
  const colors=Array(pos.length).fill(1),pins=[];
  for(let j=0;j<3;j++){
    const offsets=[];
    pins.push(offsets);
    function point(i,d,h,q,bare=false){
      const a=i*pi/6,x=.93*d*Math.cos(a),y=1.03*d*Math.sin(a)-.184*d;
      const p=pos.length/3;
      offsets.push({p,x,y,bare});
      pos.push(0,0,h*mm);
      uvs.push(.58+x*.002,.74+y*.002);
      colors.push(q,bare ? .83*q : q,bare ? .61*q : q);
      return p;
    }
    const centre=point(0,0,.07,.026),lip=[],press=[],edge=[];
    for(let i=0;i<12;i++){
      const k=Math.sin(i*3.65+j);
      lip.push(point(i,1.03+.085*k,.26+.11*k,.19+.057*k));
      press.push(point(i,1.72+.13*k,.13,.55+.06*k));
      edge.push(point(i,2.89+.24*k,.03,1));
    }
    for(let i=0;i<12;i++){
      const a=lip[i],b=press[i],c=edge[i],next=(i+1)%12;
      index.push(centre,a,lip[next],a,b,lip[next],b,press[next],lip[next],
        b,c,press[next],c,edge[next],press[next]);
    }
    for(const i of [3,6,8,10]){
      index.push(point(i,.78,.52,.15,true),point(i+.19,1.63,.58,.48,true),point(i+.37,1.07,.49,.24,true));
    }
  }
  face.setIndex(index);
  face.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const position=new T.Float32BufferAttribute(pos,3),uv=new T.Float32BufferAttribute(uvs,2);
  face.setAttribute('position',position);
  face.setAttribute('uv',uv);
  face.deleteAttribute('normal');
  // Reposition only when the visit changes. Seeking within it just
  // exposes the prefix of marks that has already landed.
  const perDart=(index.length-start)/pins.length;
  return (count,sights)=>{
    face.setDrawRange(0,start+count*perDart);
    if(!sights)return;
    sights.forEach(({x,y},k)=>{
      const a=.84*Math.sin(x*51+y*32+k*4),c=Math.cos(a),s=Math.sin(a);
      for(const {p,x:dx,y:dy,bare} of pins[k]){
        const u=x*boardUnit+(dx*c-dy*s)*mm,v=y*boardUnit+(dy*c+dx*s)*mm;
        position.setXY(p,u,v);
        if(!bare)uv.setXY(p,.5+u/(2*r),.5+v/(2*r));
      }
    });
    position.needsUpdate=uv.needsUpdate=true;
    face.computeVertexNormals();
  };
}

function matchBoard(wall){
  const {metal,box,bake,ring}=workshop(wall);
  const {colorTex,bumpTex}=makeSisalBoardTextures(8,2048,true);
  const sisal=new T.MeshStandardMaterial({
    vertexColors:true,map:colorTex,bumpMap:bumpTex,bumpScale:.145,roughness:.89,metalness:0
  });
  const board=new T.Mesh(new T.CircleGeometry(boardUnit*R_BOARD_EDGE,196),sisal);
  board.receiveShadow=false;
  wall.add(board);
  const wire=0xb8b4a8;
  const rim=(r,z,d)=>ring(metal,wire,0,0,z,r*boardUnit,d,0,0,160);
  for(const r of [R_INNER_BULL,R_OUTER_BULL,R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT])rim(r,.082,.111);
  rim(R_NUM_RING+.128,.1,.206);
  for(let i=0;i<20;i++){
    const a=(i+.5)*pi/10,span=(R_DOUBLE_OUT-R_OUTER_BULL)*boardUnit,rc=R_OUTER_BULL*boardUnit+span/2;
    box(metal,wire,rc*Math.sin(a),rc*Math.cos(a),.055,.182,span,.202,0,0,-a);
  }
  for(const mesh of bake())mesh.castShadow=false;
  return pointWear(board.geometry);
}

export function decider(scene){
  const root=new T.Group(),wall=new T.Group(),lane=new T.Group();
  scene.add(root);
  root.add(wall,lane);
  wall.rotation.y=-pi/2;
  const score=pavilion(wall);
  const press=matchBoard(wall);
  let owner,marks,shots,landed=0;
  function hide(release=false){
    root.visible=false;
    if(release){
      owner=marks=null;
      shots=null;landed=0;
      lane.clear();
    }
  }
  function show(actor,plan){
    if(actor!==owner||marks!==plan.sights){
      owner=actor;marks=plan.sights;
      press(0,marks);
      // The actor can step away after throwing. The settled darts share
      // only the left-hander's reflection, geometry and materials.
      lane.clear();
      lane.scale.z=actor.frame.scale.z;
      wall.position.set(boardFace,bullHeight-actor.p.fit.floor,0);
      shots=plan.sights.map(aim=>{
        const dart=actor.airborne.clone();
        dart.castShadow=false;
        dart.receiveShadow=false;
        lane.add(dart);
        return {dart,shot:actor.trajectory(aim)};
      });
    }
    actor.airborne.visible=false;
    root.visible=true;
    landed=plan.landed;
    score(plan,landed);
    press(landed);
    shots.forEach(({dart,shot},i)=>{
      const age=plan.throws[i].t;
      dart.visible=age>=0;
      if(dart.visible)shot.pose(dart,age);
    });
  }
  // An orbit or front camera can pass through the back of the flats.
  function mask(x){
    wall.visible=x<boardFace-8;
    // A portrait lens can sit beyond the board while still looking
    // at the hand. Hide the settled darts with their marks there.
    // The dart in flight must remain visible from separation.
    const pins=x<boardFace-43;
    for(let i=0;i<landed;i++)shots[i].dart.visible=pins;
    if(!pins)press(0);
  }
  return {show,hide,mask,darts:()=>shots.map(q=>q.dart),clearMarks:()=>press(0)};
}

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
export function filmAngle(side,plan,actor,aspect,orbit,insets){
  const {at,elapsed,segment,travel,age}=plan;
  const hand=actor.frame.scale.z,floor=-actor.p.fit.floor,Y=floor+bullHeight;
  if(side==='director'){
    if(segment===1){
      // Start wide to show the distance. Cut on the forward extension.
      if(elapsed<travel-.098)side='full';
      else if(at.some(t=>elapsed>=t+travel-.098&&elapsed<t+travel+.336))side='board';
    }else if(segment===2&&age>=.042)side=age>=followThrough?'flight':'extension';
  }
  let target,pos,filmLens,shift,near=9;
  const width=Math.min(1,aspect);
  if(side==='full'){
    // On portrait phones turn slightly down the lane to keep both the
    // board and the full player in view. Lift the shoes clear of orbit.
    const narrow=1-smooth((aspect-.65)/.65);
    const bottom=insets?.rail?0:insets?.bottom||0;
    const compact=smooth((bottom-.21)/.04);
    const yaw=orbit-1.808-.26*narrow;
    const dist=Math.max(1234,(1600-300*narrow+110*compact)/aspect);
    const level=Math.min(212-40*narrow,Math.max(47,(.49-1.84*bottom)*dist*.5));
    target=v(242-11*narrow,floor+level,0);
    pos=v(Math.cos(yaw)*dist,88,Math.sin(yaw)*dist*hand).add(target);
    filmLens=31;
    near=35;
  }else if(side==='oche'&&(segment===1||segment===2)){
    // Stay behind the throwing shoulder. Use the same line through
    // the visit and replay, from the planted heel to the board.
    const narrow=1-smooth((aspect-.56)/.92);
    const {top,bottom}=insets||{top:0,bottom:0};
    const yaw=1-.49*narrow;
    const distance=1680,centre=257-75*narrow,level=floor+211;
    const box=insets?.board;
    const score=box?.portrait?Math.max(bottom,.048+9*box.em/box.h):bottom;
    const span=Math.max(538/Math.max(.35,1-top-score),468/aspect);
    const slope=span*.5/(distance-centre*Math.cos(yaw));
    target=v(centre,floor+244-22*narrow+(top-score)*span*.5,0);
    pos=v(centre-distance*Math.cos(yaw),level,distance*Math.sin(yaw)*hand);
    filmLens=2*Math.atan(slope)*180/pi;
    near=18;
  }else if(side==='player'&&(segment===1||segment===2)){
    // Stabilise the bull while the eye moves. Shift the frustum towards
    // the throwing hand to leave the board square and room for the grip.
    pos=actor.playerEye();
    target=v(boardFace,Y,0);
    const top=insets?.top||0;
    const close=1-smooth((actor.reach-16)/7);
    const narrow=1-smooth((aspect-.86)/.7);
    shift={x:(.11+.087*narrow+.059*close)*hand,y:.132-.125*top};
    const slope=Math.max(.505+.36*top,(.454+.093*close)/aspect);
    filmLens=2*Math.atan(slope)*180/pi;
    near=3;
  }else if(side==='oche'||side==='player'){
    target=v(boardFace,Y-19,0);
    pos=v(50+actor.reach,56,-21*hand);
    filmLens=2*Math.atan(Math.tan(21.5*pi/180)/Math.max(.54,width))*180/pi;
    near=3;
  }else if((side==='bed'||side==='target'||side==='wire')&&segment===1){
    // The TV lens frames the wedge and its number. Keep a little room
    // towards the flight even at the end of the slow optical push.
    // A split view can open earlier than the match dart. Follow the
    // current target without previewing the final change of bed.
    const insetDart=plan.back?Math.min(plan.featured,plan.landed):plan.featured;
    const i=side==='target'?insetDart:Math.max(0,plan.throws.findLastIndex(s=>s.t>=travel-.128));
    const s=plan.sights[i],lower=s.y<0,checkout=(plan.darts[i].aimed?.code||s.code)[0]==='D';
    const push=smooth((elapsed-travel+.16)/(at.at(-1)+.8));
    const inset=side==='target';
    const x=s.x+(inset?.09:.24)+(lower?.11:0),y=s.y+(checkout?inset?.14:.08:lower?-.45:.27);
    target=v(boardFace,Y+boardUnit*y,x*boardUnit);
    const rise=lower?.29:.045;
    const distance=212;
    pos=target.clone().add(v(-distance,rise*distance,(-.48-(lower?.05:0)+.045*push)*distance));
    filmLens=2*Math.atan((inset?1.64-.18*push:Math.max(2.34-.30*push,1.87/aspect))*boardUnit*.5/distance)*180/pi;
    // The cut back from Mick's face holds through the third dart.
    // Stay on the known treble and keep the two wire junctions in view.
    if(side==='bed'&&plan.idx===0&&i>0&&
        plan.darts[0].bed.code==='T20'&&plan.darts[1].aimed.code==='T20'){
      const wide=smooth((aspect-1.78)/.4);
      const span=Math.max(.414,Math.min(.536,.98/aspect),.49/aspect);
      const centre=(R_TREBLE_IN+R_TREBLE_OUT)/2;
      target=v(boardFace,Y+boardUnit*(centre+.048+.014*wide),-boardUnit*(.028+.041*wide));
      pos=target.clone().add(v(-178,22,-152));
      filmLens=2*Math.atan(span*boardUnit*.5/178)*180/pi;
    }
    if(side==='wire'){
      const k=smooth((elapsed-at.at(-1)-travel-.1)/1.12);
      target=v(boardFace,Y+boardUnit*(s.y+.013),boardUnit*(s.x+.08));
      pos=target.clone().add(v(-148,29,-81));
      filmLens=2*Math.atan(Math.max(.84-.16*k,.66/aspect)*boardUnit*.5/148)*180/pi;
    }
    near=28;
  }else if(side==='board'){
    // Reserve all five score rows even before a shared finish adds the
    // top line. Keep the whole number ring above the score on portrait,
    // or beside it in landscape, without a jump when controls fade.
    const box=insets?.board;
    let distance=238/width;
    if(box){
      const {portrait,w,h,em}=box;
      const left=portrait?0:.043+(15.6*em+.024*h)/w;
      const top=portrait?.023:.018+insets.top*smooth((left-.23)*9);
      const bottom=portrait?.047+9*em/h:insets.rail+.018;
      const span=Math.min(1-top-bottom,(.96-left)*aspect);
      const extent=boardUnit*R_BOARD_EDGE/Math.tan(pi/12);
      distance=Math.max(distance,extent/Math.max(.3,span));
      const radius=extent/(2*distance);
      const x=portrait?0:Math.min(0,.5-left-radius/aspect);
      const y=Math.min(.5-top-radius,Math.max(bottom+radius-.5,portrait?0:.055));
      shift={x,y};
    }
    const lift=!box&&aspect>1?-7:0;
    target=v(boardFace,Y+lift,0);
    pos=v(boardFace-distance,Y+14+lift,-47);
    filmLens=30;
    near=24;
  }else if(side==='extension'){
    // The wrist relaxes after release. Stay on the throwing side so
    // that screen direction survives the cut from grip to extension.
    const mid=105+actor.reach;
    target=v(mid,13,13*hand);
    const distance=Math.max(425,486/aspect);
    pos=v(mid+distance*.142,24,-distance*.99*hand);
    filmLens=31;
  }else if(side==='flight'){
    // A separate lens catches up with the deciding dart in the replay.
    // It can never read forward through an impact on the scoreboards.
    const t=clamp((age-followThrough)/(travel-followThrough));
    const k=smooth(t);
    const shot=actor.trajectory(plan.sights[plan.featured]);
    const pose={position:v(),quaternion:new T.Quaternion()};
    shot.pose(pose,age);
    // At first frame sit abeam of the barrel with a little lead.
    // Ease out to the centre of the board without telegraphing the hit.
    target=pose.position;
    target.z*=hand;
    target.x+=4;
    const settle=smooth((t-.43)/.57);
    target.lerp(v(boardFace,Y+3,0),settle);
    const yaw=-1.836-.97*k,dist=(209+57*k)/width;
    pos=v(Math.cos(yaw)*dist,18,Math.sin(yaw)*dist*hand).add(target);
    filmLens=30;
    near=23;
  }else return null;
  const d=pos.clone().sub(target);
  return {pos,target,angle:Math.atan2(d.z,d.x),dist:d.length(),filmLens,near,shift};
}
