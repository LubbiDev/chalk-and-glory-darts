// The same three throws can be watched in real time or at fifth speed.
// This scene only consumes the visit clock. It never rolls, aims or scores.
import * as T from '../../vendor/three/three.module.min.mjs?v=165';
import { R_BOARD_EDGE,R_NUM_RING,R_OUTER_BULL,R_INNER_BULL,
  R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT } from '../engine.mjs?v=165';
import { makeSisalBoardTextures } from './textures.mjs?v=165';
import { boardFace,bullHeight,boardUnit } from './lane-flight.mjs?v=165';
import { followThrough } from '../game/film.mjs?v=165';
import { pavilion,workshop } from './pavilion.mjs?v=165';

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

// The replay starts focused on a moving dart. Shoot the set once,
// then let the scored board come into focus before the dart reaches it.
// Use the displayed colours so the lighting stays identical on the cut.
function replayFocus(scene,gl){
  const plate={value:null},radius={value:new T.Vector2()},amount={value:0};
  const lens=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{plate,radius,amount},depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D plate;
      uniform vec2 radius;
      uniform float amount;
      void main(){
        vec4 colour=texture2D(plate,st);
        for(int i=0;i<12;i++){
          float angle=2.39996*float(i),r=sqrt((float(i)+.55)/12.);
          colour+=texture2D(plate,st+r*radius*vec2(cos(angle),sin(angle)));
        }
        gl_FragColor=colour/13.;
        gl_FragColor.rgb*=1.-.19*amount;
      }
    `
  }));
  lens.frustumCulled=false;
  lens.renderOrder=-1;
  lens.layers.set(2);
  scene.add(lens);
  for(const part of scene.children)if(part.isLight)part.layers.enable(2);
  const origin=new T.Vector2();
  function clear(){
    plate.value?.dispose();
    plate.value=null;
  }
  gl.domElement.addEventListener('webglcontextlost',clear);
  function shoot(camera,dart,pull){
    const {width,height}=gl.domElement;
    if(plate.value?.image.width!==width||plate.value.image.height!==height){
      clear();
      plate.value=new T.FramebufferTexture(width,height);
      plate.value.minFilter=plate.value.magFilter=T.LinearFilter;
    }
    amount.value=pull;
    const r=.007*Math.min(width,height)*pull;
    radius.value.set(r/width,r/height);
    const autoClear=gl.autoClear,view=camera.layers.mask,base=dart.layers.mask;
    try{
      // The room and fixed darts share one exposure. Reuse its depth
      // to place the sharp dart over the softened, premultiplied set.
      dart.layers.set(2);
      gl.render(scene,camera);
      gl.copyFramebufferToTexture(origin,plate.value);
      gl.autoClear=false;
      gl.shadowMap.autoUpdate=false;
      camera.layers.set(2);
      gl.render(scene,camera);
    }finally{
      camera.layers.mask=view;
      dart.layers.mask=base;
      gl.autoClear=autoClear;
    }
  }
  return {shoot,clear};
}

export function decider(scene){
  const root=new T.Group(),wall=new T.Group(),lane=new T.Group();
  scene.add(root);
  root.add(wall,lane);
  wall.rotation.y=-pi/2;
  const score=pavilion(wall);
  const press=matchBoard(wall);
  let owner,marks,shots,landed=0;
  let lens;
  function follow(gl,camera,pull){
    lens??=replayFocus(scene,gl);
    lens.shoot(camera,shots[landed].dart,pull);
  }
  function hide(release=false){
    root.visible=false;
    if(release){
      lens?.clear();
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
  return {show,hide,mask,follow,darts:()=>shots.map(q=>q.dart),clearMarks:()=>press(0)};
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
    }else if(segment===2){
      // On short screens, cut after the fingertips part but before
      // the point crosses the replay badge or sound controls.
      const out=aspect<1.4?.042:.032-.011*smooth(((insets?.top||0)-.108)/.074);
      if(age>=out)side=age>=followThrough?'flight':'extension';
    }
  }
  let target,pos,filmLens,shift,pull,near=9;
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
    // A longer lens keeps the marker outside the line of the throw.
    // Turn in for a full figure on portrait, including the back foot.
    const portrait=1-smooth((aspect-.69)/.36);
    const mid=138+.64*actor.reach-23*portrait;
    const distance=Math.max(960,(1770-184*portrait)/aspect);
    const angle=.314+.261*portrait;
    target=v(mid,35+74*(insets?.top||0)-139*portrait,13*hand);
    pos=v(mid+distance*Math.sin(angle),26,-distance*Math.cos(angle)*hand);
    filmLens=16;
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
    // Steer only from the visible tip. Once it seats, the moving
    // flights must never pull the frame around the stationary board.
    const tip=v(shot.point,0,0).applyQuaternion(pose.quaternion);
    const elevation=target.y+tip.y-Y;
    // A compact transport leaves a gap between the score and sound
    // buttons. Keep the high doubles and the previous pins in that gap.
    const tight=smooth(((insets?.top||0)-.127)/.046);
    const trim=(.45-.24*tight)*Math.min(elevation,0)+.12*tight*Math.max(elevation,0);
    target.lerp(v(boardFace,Y+3+trim,22*tight*hand),settle);
    const yaw=-1.836-.97*k,dist=(209+57*k+55*tight*settle)/width;
    pull=1-smooth((t-.31)/.54);
    // Start below the lane, clear of the marker and upper gallery.
    // Rise into the established board angle before the point seats.
    const low=.31+.24*(1-smooth((aspect-.59)/.5));
    const rise=18-(18+low*dist)*(1-smooth((t-.24)/.54));
    pos=v(Math.cos(yaw)*dist,rise,Math.sin(yaw)*dist*hand).add(target);
    filmLens=30;
    near=23;
  }else return null;
  const d=pos.clone().sub(target);
  return {pos,target,angle:Math.atan2(d.z,d.x),dist:d.length(),filmLens,near,shift,pull};
}
