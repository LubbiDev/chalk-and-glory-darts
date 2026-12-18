// The last cut. The outgoing player has cleared his hands and both
// men are back on the carpet. All timing is local to this shot.
import * as T from '../../vendor/three/three.module.min.mjs?v=175';

const {PI,sin,cos}=Math;
const v=(...p)=>new T.Vector3(...p);
const turn=(x,y,z,order='YXZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,order));
function ease(x){
  const t=Math.max(0,Math.min(1,x));
  return t*t*(3-2*t);
}
const span=(t,a,b)=>ease((t-a)/(b-a));
const arc=(t,a,b,c)=>span(t,a,b)-span(t,b,c);
const between=(a,b,u)=>a+(b-a)*u;
const rad=PI/180;

// Spread, flexion, two interphalangeal joints and the plane of curl.
// Oppose the thumb over the other player's metacarpals. The fingers
// close under the heel of his hand, outside pair first.
const easy=[
  [3,9,23,14,1],[1,15,35,19,1],[-1,18,42,24,1],
  [-4,22,46,28,-1],[24,24,29,16,112]
];
const open=[
  [3,-3,9,5,1],[.5,-3,13,7,1],[-2,-1,17,11,0],
  [-6,1,19,13,0],[65,48,16,9,101]
];
const bare=[
  [0.899,-3.902,53.103,33.543,1.038],
  [0.255,12.685,50.972,36.144,-0.645],
  [-1.618,27.918,62.73,33.997,-3.687],
  [-4.393,20.962,74.042,41.61,1.697],
  [53.55,62.46,38.18,60.412,90.52]
];
const glove=[
  [0.888,-5.37,56.557,32.498,1.014],
  [0.463,10.46,55.833,36.078,-1.664],
  [-0.926,26.925,66.131,27.136,-4.284],
  [-4.348,25.742,65.981,42.558,0.865],
  [62.312,59.29,40.602,56.302,101.872]
];

// Let the winner spot Mick while the hand is still leaving his glasses.
// Carry the descending elbow through the edit into the first stride.
export function turnToMick({lead,free,spine,head,rig,p},t,notice){
  const body=span(t,.95,1.48),eyes=span(t,.868,1.47);
  const facing=spine.rotation.y+head.rotation.y;
  spine.rotation.y=between(spine.rotation.y,-.89,body);
  head.rotation.y=between(facing,-.9,eyes)-spine.rotation.y;
  head.rotation.x=between(head.rotation.x,.018,eyes);
  head.rotation.z=between(head.rotation.z,-.042,eyes);
  rig.track(v(.7,-.073,.71),notice*.91);
  function lower(arm,amount,...goal){
    if(!amount)return;
    const chain=[arm.upper,arm.fore,arm.hand];
    const pose=chain.map(b=>b.quaternion.clone());
    arm.reach(...goal);
    chain.forEach((b,i)=>b.quaternion.slerp(pose[i],1-amount));
    arm.flex();
  }
  const drop=span(t,.985,1.484);
  if(t>1.14){
    const open=.69*span(t,1.14,1.481);
    lead.act(open,1-open);
  }
  lower(lead,drop,76,-58,7,.27,null,.59,.95);
  lower(free,span(t,.947,1.486),5,-125.6,-Math.max(22,p.fit.seat-p.fit.shoulder+19),.34,null,.59,.94);
}

function meet(t){
  const rise=arc(t,1.03,1.216,1.468);
  const dip=arc(t,1.216,1.468,1.754);
  const release=span(t,1.753,2.06);
  const seal=span(t,.794,1.097)-release;
  const level=arc(t,.68,1.03,1.76);
  // Both wrists share this moving basis throughout the pump. A
  // shoulder or knee settling cannot pull the occupied hands apart.
  const centre=v(7+4*rise-3*dip,-73+3*level+8*rise-11*dip,-1-3*rise+2*dip);
  const basis=turn(.075*rise-.06*dip,PI/2+.337+.052*rise,.041-.062*dip);
  return {centre,basis,seal,rise,dip};
}

function player(actor,t,stan,floor,link){
  const {frame,p,head,props,airborne}=actor;
  const {spine,rig,balance,lead,free,rack}=actor.pair;
  const sign=stan?-1:1;
  props.hide();
  p.trinket?.hide();
  airborne.visible=lead.dart.visible=false;
  for(const dart of rack)dart.visible=false;
  lead.upper.position.y=free.upper.position.y=-1;
  const ready=span(t,stan?.045:.19,stan?.694:.82);
  const settle=span(t,.75,1.18);
  const away=span(t,1.75,2.49);
  const nod=stan?arc(t,1.39,1.61,1.954):arc(t,1.056,1.315,1.625);
  const look=stan?span(t,.01,.41):span(t,.03,.46);
  const breath=sin(t*3.21+sign);
  const beat=Math.min(3.24,stan?2.165+1.16*t:1.558+1.84*t);
  const swing=cos(PI*beat)*(1-ease(beat-2));
  const yaw=sign*(stan?1.31:1.346);
  const shrug=.038*swing+.016*breath-.032*link.dip;
  const torso=sign*((stan?-.55:-.158)*(1-ready)+.09*settle-.185*away);
  p.sway.set(4*swing+1.51*breath,-5*nod,6*swing+3*breath);
  const glance=stan?arc(t,.617,.88,1.19):arc(t,.56,.807,1.025);
  const sight=sign*(1.478-(stan?.71:.21)*(1-look)-.116*away);
  head.rotation.set(sign*(.021*breath+.04*nod),sight-yaw-torso,
    (stan?-.051:.134)+.092*settle-.216*nod-.19*glance,'YXZ');
  const blink=stan?arc(t,.22,.313,.415):arc(t,1.197,1.294,1.387);
  // A beat to swallow the loss before Mick smiles at the handshake.
  const press=stan?0:arc(t,-.46,.21,.925);
  const smile=stan?.41+.27*(1-look)+.18*nod:-.17-.71*press+.53*settle+.23*away;
  rig.animate(.081+.91*blink+.074*nod+.089*press,.09+.27*look-.2*nod-.31*press,.75-.42*smile,
    0,0,.032+.10*smile+.041*nod,smile,stan?.16:-.1-.22*press,
    {arch:.23-.11*nod-.19*press,inner:stan?.23:.43+.27*press});
  // Walk on the existing heel, toe and pelvis solver, then rotate
  // the whole path about the final mark. Both planted shoes stay put.
  function step(){
    spine.rotation.set(sign*shrug,torso,-.047-.078*settle+.067*away-.043*nod,'YXZ');
    balance.walk(beat,.53*breath,0,false);
    const shift=frame.position.x;
    frame.position.set((stan?6:-23)+cos(yaw)*shift,
      frame.position.y+p.fit.floor-floor,sign*119-sin(yaw)*shift);
    frame.rotation.set(0,yaw,0);
  }
  step();
  const lane=Math.max(22,p.fit.seat-p.fit.shoulder+19);
  free.reach(23-19*swing+9*away+3*breath,-128+3*swing,-lane,.34,null,.59,.94);
  free.take('relaxed');
  const arm=span(t,stan?.248:.121,stan?.905:.81)-span(t,2.012,2.56);
  const unfurl=span(t,stan?.193:.105,.737)-span(t,1.99,2.43);
  const {centre,basis,seal}=link;
  const wrist=v(-sign*(18.331+13*(1-seal)),0,sign*(6.586+10*(1-seal)))
    .applyQuaternion(basis).add(centre);
  const target=lead.upper.parent.worldToLocal(wrist).sub(lead.upper.position);
  const rest=v(27+17*swing,-126+9*swing,lane);
  if(stan)rest.lerp(v(76,-58,7),1-span(t,.1,.627));
  rest.lerp(target,arm);
  rest.x+=19*sin(arm*PI);
  rest.z+=14*sin(arm*PI);
  lead.reach(rest.x,rest.y,rest.z,.27+.33*arm,null,.59,.95-.91*arm);
  const palm=basis.clone().multiply(turn(-6.053*rad,(stan?PI:0)+2.087*rad,-27.976*rad,'YZX'));
  const local=lead.fore.getWorldQuaternion(new T.Quaternion()).invert().multiply(palm);
  lead.hand.quaternion.slerp(local,arm);
  lead.bend((stan?bare:glove).map((finger,i)=>{
    const offset=[.036,.022,.011,.018,.046][i];
    const lift=i===4?-.018:offset;
    const hold=span(t,.924+offset,1.092+offset)-span(t,1.736+lift,1.927+lift);
    return finger.map((a,j)=>between(between(easy[i][j],open[i][j],unfurl),a,hold));
  }));
  // Refit the shoulders after the reach. The shirt and sleeves
  // both use the new elbow directions, including on a backward seek.
  step();
  lead.flex();free.flex();
  return glance;
}

// Very tall phones can see Mick’s shoes beside the carpet. The runway
// already shades Stan. Keep this second soft contact with Mick’s rig.
function footprints(mick,floor){
  const {pair,frame,stance}=mick;
  if(!pair.shade){
    const soles={value:[v(),v(),v(),v()]};
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{soles},
      vertexShader:`varying vec2 p;
        void main(){p=position.xz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 p;uniform vec3 soles[4];
        float contact(vec3 a,vec3 b){
          vec2 axis=b.xz-a.xz;
          vec3 q=mix(a,b,clamp(dot(p-a.xz,axis)/dot(axis,axis),0.,1.));
          float h=max(0.,q.y),d=length(p-q.xz);
          float sole=1.-smoothstep(7.,16.+.19*h,d);
          float haze=d/(23.+h*.33);
          return (.69*sole+.46*exp(-haze*haze))*exp(-.084*h);
        }
        void main(){
          float ao=max(contact(soles[0],soles[1]),contact(soles[2],soles[3]));
          gl_FragColor=vec4(.019,.013,.029,min(.95,ao));}`
    });
    pair.shade=new T.Mesh(new T.PlaneGeometry(340,212).rotateX(-PI/2),material);
    pair.shade.renderOrder=-4;
    frame.add(pair.shade);
  }
  const shade=pair.shade;
  shade.visible=true;
  shade.position.y=-floor-frame.position.y;
  const soles=shade.material.uniforms.soles.value;
  for(const [i,{foot}] of stance.feet.entries()){
    for(let j=0;j<2;j++){
      const point=soles[2*i+j].set(j?32:-10,-21,0);
      frame.worldToLocal(foot.localToWorld(point));
      point.y-=shade.position.y;
    }
  }
}

export function respect(stan,mick,t,aspect,insets){
  const link=meet(t);
  const first=player(stan,t,true,stan.p.fit.floor,link);
  const second=player(mick,t,false,stan.p.fit.floor,link);
  if(aspect<.70)footprints(mick,stan.p.fit.floor);
  const look=(a,b,u)=>a.eyeLine(b.head.localToWorld(v(28,26,0)).lerp(link.centre,u*.64),.91);
  look(stan,mick,first);
  look(mick,stan,second);
  const tight=1-ease((aspect-.62)/.9);
  const push=span(t,.1,1.37);
  const start=1-span(t,0,.91);
  const compact=ease(((insets?.top||0)-.083)/.072);
  const dist=570-26*push+(58+103*tight)*start+41*tight;
  const angle=-.113-.237*tight+.193*span(t,0,2.5);
  const eye=[dist*cos(angle),17+39*tight,dist*sin(angle)];
  const pan=compact*(11-27*ease((aspect-1.06)/.4));
  // Short landscape screens put the score and caption on opposite
  // sides of the pump. Leave room for both faces above their boxes.
  const {board,rail=0,bottom=0}=insets||{};
  const short=board&&!board.portrait?1-ease((board.w-522-45*tight)/46):0;
  const rows=rail>bottom+.01?short:0;
  const wrap=short?1-ease((board.w-333)/16):0;
  let spanY=Math.max(327+58*compact+(114+135*tight)*short+139*rows+530*wrap,355/aspect);
  const target=[-6,-14-16*tight+7*compact-10*start-(26+23*tight)*short-45*rows-138*wrap,3*start+pan];
  if(board?.portrait){
    const room=Math.max(.11,.448-7.39*board.em/board.h);
    const extra=Math.max(0,84/room-spanY);
    target[1]-=.11*extra;
    spanY+=extra;
  }
  if(short){
    // Project the grip into the gap. The score is 15.6 em wide
    // and the caption can wrap once the line exceeds its limit.
    const gap=15.6*board.em+Math.max(222-board.w,-245)-23*wrap;
    target[2]=between(target[2],gap*spanY/(2*board.h),short);
  }
  const fov=2*Math.atan(.5*spanY/(570+41*tight))/rad;
  return {eye,target,fov,dist,angle};
}
