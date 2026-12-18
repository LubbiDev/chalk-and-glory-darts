// The last switch of throw in The perfect leg is played in real time.
// Times are relative to the point landing, so a seek to either side of a
// cut has the same blocking and the same three physical darts.
import {REVERSE_TO_MICK} from '../game/film.mjs?v=183';
import {boardFace} from './lane-flight.mjs?v=183';
import {collect} from './collect.mjs?v=183';

const {PI,sin,cos,sqrt,min,max}=Math;
const clamp=t=>min(1,max(0,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const mark=boardFace-135;
const pull=2.04,span=1.16,plant=2.25;
const moving=3.33;
const curve=.74,radius=134,pace=radius*PI/(2*curve);
const tangent=.163;

export function footwork(t,stride){
  const locking=ease((t-1.88)/.37);
  const first=2.5+(18-mark)/stride;
  const beat=first+(3-first)*clamp((t-.39)/(plant-.39));
  const phase=clamp((t-pull)/span);
  if(t<=moving)return {beat,phase,locking,turn:PI*.5*ease((t-3.01)/.55),x:mark,z:0};
  // Round the open side of the board. Continue along the outside of
  // the lane so there is space for the next player to walk on.
  const dt=t-moving,k=clamp(dt/curve),a=k*(PI*.5-tangent);
  const slow=clamp((t-5.94)/.46);
  const straight=max(0,min(6.4,t)-moving-curve-.23*slow*slow)*pace;
  const x=mark-radius*(1-cos(a))-straight*cos(tangent);
  const z=-radius*sin(a)-straight*sin(tangent);
  const turn=PI*.5*ease((t-3.01)/.55)+a-3.18*ease((t-5.87)/.84);
  const walk=min(3,3+(t-6.36)*pace/stride);
  return {beat:walk,phase,turn,locking,depart:true,x,z};
}

// The visit ending on tops is shorter. The last steps slow into the
// board, then the hands draw the treble and the upper pair 158 ms apart.
function topsSteps(t,stride){
  const locking=ease((t-1.857)/.372);
  const dt=t-1.857;
  const beat=min(3,2+dt*(2.58+.305*max(-.408,dt)));
  const phase=clamp((t-2.063)/1.19);
  const at=mark+4;
  if(t<2.99)return {beat,phase,locking,turn:0,x:at,z:0};
  // Turn away along the open side. Integrating the eased stride
  // keeps the first departing step smooth as the knees unlock.
  const move=t-2.99,r=clamp(move/.32);
  const distance=(move-.32*r+.32*r*r*r*(1-.5*r))*stride/.357;
  const bend=min(.43,distance/119),away=max(0,distance-119*.43);
  const x=at-119*(1-cos(bend))-away*sin(bend);
  const z=-119*sin(bend)-away*cos(bend);
  const turn=(PI*.5+.43)*ease(move/.504);
  const gait=(t-3.155)/.357,pace=ease(r);
  return {beat,phase,locking,turn,x,z,gait,pace};
}

// The body moves at walking speed while each foot retains its own
// contact. Leave the arm joints live until the final grip has closed.
export function exchangeEnds({frame,p,spine,lead,free,head,blink,balance},t,darts,tops=false){
  const {beat,turn,phase,locking,depart,x,z,gait=beat,pace}=tops?
    topsSteps(t,p.fit.stride):footwork(t,p.fit.stride);
  const speed=pace??(depart?ease((t-moving)/.33)*(1-ease((t-5.92)/.42)):1-locking);
  const step=cos(PI*gait)*speed,swing=sin(PI*gait)*speed;
  const glance=ease((t-2.33)/.32)*(1-ease((t-2.94)/.27));
  const pivot=ease((t-2.93)/.43)*(1-ease((t-3.25)/.45));
  spine.rotation.set(.014*step,.112*step+.22*pivot,-.053-.034*locking,'XYZ');
  spine.position.y=-110;
  p.sway.set(4*swing,3*step,8*step);
  const idle=sin(t*3.37)*speed;
  balance.walk(beat,idle,0,false);
  frame.position.x=(depart?0:frame.position.x)+x;
  frame.position.z=z;
  frame.rotation.y=turn;
  head.rotation.set(-.025*step,-.103*step+.41*pivot,.147-.149*glance-.129*ease((t-2.86)/.33),'YXZ');
  if(tops)head.rotation.z=.153+.158*glance-.229*ease((t-2.81)/.42);
  blink(t,.78,.012,(tops?-.09:.12)*glance,-.27,.1,.02,-.41);
  lead.upper.position.y=free.upper.position.y=-1;
  for(const arm of [lead,free]){
    const side=arm===lead?1:-1,lane=max(17,p.fit.seat-p.fit.shoulder+17);
    const forward=11+side*31*step;
    arm.reach(forward,-sqrt(135**2-lane**2-forward**2),side*lane,.33,null,.59,1);
    arm.act(.2,.26);
  }
  if(phase>0)collect(lead,free,darts,phase,tops);
  else{lead.flex();free.flex();}
  return phase;
}

// The cut follows the outgoing arm, moves in for the extraction and
// reverses onto the incoming player as he steps up. Remain on the same
// side of the line until we can see the board in the second camera.
export function changeLens(t,actor,spare,width,height,tops=false,board=null){
  if(tops)return topsLens(t,actor,spare,width/height);
  const aspect=width/height,skinny=1-ease((aspect-.54)/.92);
  const hand=actor.frame.scale.z;
  if(t<1.96){
    const x=actor.frame.position.x;
    const s=ease((t-.55)/1.45);
    return {eye:[x-137+122*s,22+37*s,(545+121*skinny)*hand],
      target:[x+95-58*s,-32+49*s,0],fov:30+10*skinny};
  }
  if(t<REVERSE_TO_MICK){
    const s=ease((t-1.96)/1.47);
    return {eye:[336+39*s,87-12*s,(154+22*s)*hand],
      target:[533+7*s,29-3*s,-1],fov:28+18*skinny};
  }
  const s=ease((t-REVERSE_TO_MICK)/2.07);
  const x=spare.frame.position.x;
  // Cut on the lift instead of pushing straight through Mick's hand.
  // Frame the flight on the dark side of his hair with his eyes clear.
  // A landscape ledger leaves less room on the throwing side.
  if(t>=5.052){
    const push=ease((t-5.052)/1.38);
    const margin=board&&!board.portrait?15.6*board.em/board.w:0;
    const pad=clamp((margin-.204)/.2);
    return {eye:[420-38*push,44+5*push,(-288+36*push)*hand],
      target:[x+39,16+9*push,spare.frame.position.z+(22+26*skinny+91*pad)*hand],
      fov:32-3*push+24*skinny+2*pad};
  }
  const carry=1-ease((t-4.92)/.49),wide=1-ease((t-4.25)/1.13);
  const expand=ease((t-3.77)/.83)*carry;
  return {eye:[450-37*s,64-9*s-32*wide,(146-89*s)*hand],
    target:[x+36,-11+32*s-27*carry+(4-18*skinny)*expand-128*wide,spare.frame.position.z-(62-28*skinny)*hand],
    fov:29+20*skinny+(10-4*skinny)*expand+(16-10*skinny)*wide};
}

// Come level with Mick and let the board arrive on the right. Read
// the two pulls close, turn with him, then reverse on the chapter cut.
function topsLens(t,out,incoming,aspect){
  const tall=1-ease((aspect-.53)/.97),x=out.frame.position.x;
  if(t<2.18){
    const s=ease((t-.66)/1.52);
    return {eye:[x+224-347*s,21+44*s,435+68*tall],
      target:[x+55+13*s-tall*(22-17*s),9+13*s-27*tall,0],fov:32+9*tall};
  }
  if(t<2.92){
    const s=ease((t-2.18)/.74);
    return {eye:[423+23*s,104+5*s,163+12*s],
      target:[548-9*s,84-8*s-11*tall,0],fov:19+17*tall};
  }
  if(t<3.431){
    const s=ease((t-2.92)/.511);
    return {eye:[290-48*s,34,-406-114*s],
      target:[x+30-(65-24*tall)*s,3-8*s-17*tall,-62*s],fov:32+8*tall};
  }
  const s=ease((t-3.431)/1.03);
  const a=incoming.frame.position;
  // Keep the throw on the same side of the frame as the next
  // camera. The phone cuts to his front, the TV to his right side.
  const phone=aspect<=1.38;
  const y=-37+70*s+58*s*(1-s)-(20+18*s)*tall;
  if(phone)return {eye:[517-52*s,65-8*s,-51-76*s],
    target:[a.x+40+27*s,y,a.z-60+60*s],fov:28-5*s+(13+6*s)*tall};
  return {eye:[517-218*s,65-8*s,-51+399*s],
    target:[a.x+40+30*s,y,a.z-60+58*s],fov:28-5*s};
}
