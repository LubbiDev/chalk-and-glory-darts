// Side-camera kinematics in the plane of the oche. Angles are absolute
// inclinations from horizontal, in degrees. Time zero is separation. The
// tangents on either side of that frame are deliberately identical.
import * as T from '../../vendor/three/three.module.min.mjs?v=176';
import {seat,pitch,steel,gripRest} from './hand.mjs?v=176';
import {laneFlight,boardFace,bullHeight,boardUnit} from './lane-flight.mjs?v=176';

const rad=Math.PI/180;
const sat=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const w=sat(x);return w*w*(3-2*w);};
const upper=[
  [-.604,-13.4,0],[-.46,-14.31,-11],[-.232,-16.8,0],[-.107,-17.02,-3],
  [-.06,-17,21],[-.028,-15.87,90],[0,-12.08,198],[.034,-5.32,184],
  [.076,1,82],[.122,3.15,1],[.206,1.74,-5]
];
const fore=[
  [-.604,59.8,0],[-.48,70.21,143],[-.34,99.41,205],[-.225,115.42,0],
  [-.12,110.8,-133],[-.065,94.15,-484],[-.026,73.28,-562],[0,56.74,-685],
  [.029,34.3,-817],[.06,12.1,-513],[.087,3.17,-55],[.114,3.43,0],[.206,3.2,-7]
];
const palm=[
  [-.604,97,0],[-.47,108,140],[-.33,132,177],[-.22,146.8,2],
  [-.128,145.69,-17],[-.059,140.64,-87],[-.027,137.18,-232],
  [0,114,-1578],[.029,61.6,-1897],[.065,3,-1272],[.098,-26.45,-467],
  [.131,-34.7,0],[.206,-24.7,53]
];
// On a checked delivery the elbow settles on the way in. Let the
// wrist open against the bending forearm to keep the point low, then
// load it late. The offsets and their slopes vanish before separation.
const braceLine=[
  [-.604,0,0],[-.46,-1.03,0],[-.232,.21,3],[-.13,1.78,28],
  [-.065,3.13,-2],[-.028,2.3,-62],[-.001,0,0]
];
const checkedFore=[
  [-.18,0,0],[-.1,1.73,39],[-.062,3.07,7],[-.028,2.2,-84],[-.001,0,0]
];
const checkedGrip=[
  [-.604,0,0],[-.47,1.5,40],[-.33,13.2,115],[-.22,24,2],
  [-.128,23.5,-15],[-.059,17.28,-167],[-.027,8.5,-394],[-.012,1.36,-281],[-.001,0,0]
];
// Let the hand trail the dart. The elbow holds its line briefly while
// the fingers fall away, then the shoulder can ease out of extension.
const carryThrough=[
  [.035,0,0],[.074,3.3,176],[.121,13.8,146],[.182,23.51,90],[.226,25.08,0],
  [.298,13.54,-191],[.43,0,0]
];
// Keep the forearm under the palm for longer, raising the elbow as
// the dart comes forward. Start opening at the wrist before the arm
// straightens and let the hand lag behind the barrel as it leaves.
const raiseArm=[
  [-.136,0,0],[-.073,.93,34],[-.023,3.16,26],[0,3.09,-45],
  [.027,1.61,-19],[.049,1.92,68],[.071,3.55,0],[.105,0,0]
];
const support=[
  [-.094,0,0],[-.069,1.73,140],[-.027,9.45,44],
  [0,7.45,35],[.024,8.19,-50],[.055,4.28,-208],[.086,0,0]
];
const spring=[
  [-.11,0,0],[-.043,-6.58,-112],[-.025,-8.49,9],[0,-5.31,92],[.04,0,0]
];
const wristWeight={check:1,hold:.53,push:.59,kick:.68,lob:.79,fast:.73,dip:.74};
// How far the palm turns over, and how long the elbow stays up.
// A pushed dart goes out behind two fingers. A flick rolls the
// knuckles over sooner and comes back for the next barrel.
const finishRoll={push:24,hold:13,lob:18,check:-11,kick:-21,fast:-16,dip:6};
const holdLine={push:.84,hold:1,lob:.72,check:.79,kick:.34,fast:.09,dip:.53};
function sample(curve,t){
  if(t<curve[0][0])return curve[0][1];
  for(let i=1;i<curve.length;i++){
    const [b,y,n]=curve[i];
    if(t>b)continue;
    const [a,x,m]=curve[i-1],w=b-a,k=(t-a)/w;
    return x+(y-x)*k*k*(3-2*k)+w*k*(1-k)*(m*(1-k)-n*k);
  }
  return curve[curve.length-1][1];
}
export function angles(time,style,draw){
  const {set,elbow,follow,roll,type,drive=1}=style;
  const transfer=1-ease((Math.abs(time)-.025)/.092);
  time*=1+(drive-1)*transfer;
  const pull=ease((time+.58)/.355)*(1-ease((time+.135)/.135));
  const extension=ease(time/.095);
  const setUp=1-ease((time+.2)/.2);
  const address=1-ease((time+.55)/.33);
  const lower=type==='dip'?5.6*Math.sin(Math.PI*pull):0;
  const high=type==='lob'?3:type==='push'?-2:0;
  const back=Math.max(-9,Math.min(8,(-draw-114)*.51));
  const shape=Math.max(.06,Math.min(1.13,(set+9-elbow*.7)/23));
  const lift=shape*(4.4*setUp+1.63*(1-extension));
  let arm=sample(upper,time)+lift+.46*elbow-.38*lower-.52*high+pull*(type==='kick'?1.71:0);
  let bend=sample(fore,time)+pull*(back*.74-5.71*shape)+.39*high-.15*elbow-1.42*lower+address*(set-7)*.52;
  let grip=sample(palm,time)+(set-7)*(.23+.67*setUp)*(1-extension)+(.39*back-8.31*shape)*pull-
    (follow-20)*.69*extension;
  if(style.shortDraw){
    // A shallow fold, easing back into the unmodified release tangent.
    // The wrist follows without cocking the point towards the forehead.
    const short=style.shortDraw*ease((time+.58)/.355)*(1-ease((time+.128)/.109));
    bend-=short;
    grip-=.51*short;
  }
  if(type==='fast'){
    // The quickest throwers take a shorter draw in front of the eye.
    // Stop the forearm first and keep a little more angle at the wrist.
    // The offset is gone before the final acceleration and release.
    const short=(13+.45*back-.54*Math.max(0,set-1))*ease((time+.58)/.355)*(1-ease((time+.125)/.109));
    bend-=short;
    grip-=.4*short;
  }
  if(type==='check'&&time<-.001){
    // Leave the longest draws steep so the flight clears the cheek.
    const weight=1-ease((back-1)/6);
    // Start setting the elbow for the bed while the dart comes back.
    // The full throwing chain takes over as the forward swing begins.
    const aim=(style.high||0)*2.21*ease((time+.59)/.26)*(1-ease((time+.149)/.112));
    // Set the elbow before the draw. The forearm hinges toward
    // the cheek without the whole upper arm sinking with the dart.
    // Release the brace on the forward swing, before separation.
    const tuck=.76*Math.max(0,5-elbow-2*Math.abs(back));
    const drop=tuck*(1-ease((time+.094)/.093));
    arm+=weight*(sample(braceLine,time)+aim-drop);
    bend+=weight*sample(checkedFore,time);
    grip-=weight*sample(checkedGrip,time);
  }
  if(type!=='flat'&&time>-.136&&time<.105){
    bend+=sample(support,time);
    arm+=sample(raiseArm,time);
    grip+=sample(spring,time);
  }
  if(time>.035&&type!=='flat'){
    const tail=sample(carryThrough,time)*(wristWeight[type]??.7);
    // The elbow keeps climbing while the index traces the line.
    const rise=ease((time-.041)/.071)*(1-ease((time-.147)/.174));
    const height=(13.5-.31*follow)*rise;
    arm+=height;
    bend+=height;
    grip+=height+(16-.24*follow)*ease((time-.041)/.041)*(1-ease((time-.091)/.052));
    // Run the final tangents of the delivery out before recovery.
    if(time>.206&&time<.262){
      const dt=time-.206,coast=dt*(1-dt/.056)**2;
      arm-=5*coast;
      bend-=7*coast;
      grip+=53*coast;
    }
    // Take the remaining slack out of the forearm without locking
    // the elbow backwards. Offset around the same extended wrist.
    const raise=Math.max(0,1.23+arm-bend)*ease((time-.035)/.052);
    arm+=.075*tail-.446*raise;
    bend+=.075*tail+.554*raise;
    grip-=tail;
    // A strong flick runs out of flex at the heel of the hand.
    const curl=bend-grip-54;
    if(curl>0)grip+=curl-5.4*Math.tanh(curl/5.4);
  }
  const turn=(finishRoll[type]||0)*ease((time-.046)/.085)*(1-ease((time-.179)/.145));
  return {arm,bend,grip,roll:roll*(.9*setUp+.1)+extension*(roll*.63-44)+turn,pull,extension};
}
const V=(...args)=>new T.Vector3(...args);
const Q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x*rad,y*rad,z*rad,'YXZ'));
function rotations(t,style,draw,shoulderZ){
  const {arm,bend,grip,roll,pull,extension}=angles(t,style,draw);
  // A slightly open elbow gives the flight room to pass the cheek.
  const line=style.line??25.48;
  const room=style.drawRoom?style.drawRoom*(1-ease((t+.146)/.121)):0;
  const lane=line+(3.15+room)*pull+Math.max(0,shoulderZ-43)*.22;

  const yaw=Math.asin(Math.max(-.45,Math.min(.45,(shoulderZ-lane)/(77*Math.cos(arm*rad)))))/rad;
  // A slow, lofted delivery needs a higher release. Rotate the whole
  // throwing chain as one so the grip and wrist still meet. Ease the
  // offset back on the draw to leave room alongside the cheek.
  const factor=ease((t+.149)/.112)*(1-ease((t-.069)/.114));
  const ground=Math.atan((style.high||0)/19.8)/rad;
  const sweep=-Math.atan(((style.across||0)-(style.offset||0)/boardUnit)/19.8)/rad;
  // The loft runs out as the wrist opens. Keep pointing at the
  // actual bed until the elbow starts to fold on the way back.
  const lineHeld=ease((t+.149)/.112)*(1-ease((t-.161)/.141));
  const rise=(1-(style.drive??1))*23*factor+ground*lineHeld;
  const sight=Q(0,sweep*lineHeld,rise);
  return {
    shoulder:Q(0,yaw,arm).premultiply(sight),
    elbow:Q(0,2.18*(1-extension),bend).premultiply(sight),
    wrist:Q(0,0,grip).multiply(Q(roll,0,0)).premultiply(sight)
  };
}
function point(pose){
  return V(77,0,0).applyQuaternion(pose.shoulder).add(V(62,0,0).applyQuaternion(pose.elbow))
    .add(V(...seat).applyQuaternion(pose.wrist));
}
export function travel(shoulderZ,style,draw,t){
  const loc=s=>point(rotations(s,style,draw,shoulderZ));
  const release=rotations(0,style,draw,shoulderZ);
  const delta=.0001;
  const velocity=loc(delta).sub(loc(-delta)).multiplyScalar(.5/delta);
  const centre=point(release).addScaledVector(velocity,t);
  centre.y-=.5*2178*t*t;
  const axis=release.wrist.multiply(Q(0,0,pitch/rad-32*t));
  return {centre,velocity,axis};
}
// Construct a shot directly from the planted stance. This also works on
// a backward seek or a cut straight to the last frame of the flight.
export function releasePlan({shoulder,rotation,level,floor,hand,style,draw,duration,pointLength}){
  const joint=shoulder.clone().applyQuaternion(rotation),z=joint.z;
  joint.add(V(0,110,0).applyQuaternion(rotation));
  joint.x+=style.reach;
  joint.z+=style.offset||0;
  joint.y+=level-110;
  const cache=[null,null];
  return function trajectory({x=0,y=0,releaseRates,placement}){
    const previous=cache[placement?1:0];
    if(previous&&previous.x===x&&previous.y===y&&previous.releaseRates===releaseRates&&previous.placement===placement)return previous.shot;
    const line={...style,across:x*hand,high:y};
    const {centre,axis,velocity}=travel(z,line,draw,0);
    const start=joint.clone().add(centre);
    // Only the moving dart sees the landing. A released shot may miss,
    // but the eyes and the release hand must still follow the line aimed.
    const hit=placement||{x,y};
    const target=V(boardFace,bullHeight-floor+hit.y*boardUnit,hit.x*boardUnit*hand);
    const launch=placement?trajectory({x,y,releaseRates}).velocity:null;
    const shot=laneFlight(start,axis,target,duration,pointLength,releaseRates,placement,hand,launch);
    shot.change=shot.velocity.clone().sub(velocity);
    shot.joint=joint;
    cache[placement?1:0]={x,y,releaseRates,placement,shot};
    return shot;
  };
}

// The final few milliseconds of the hand and the airborne dart follow
// one analytic path. At contact the blend and its slope match the dart.
// At each outer boundary the stroke resumes with two smooth derivatives.
const transition=.056;
const weight=(t,radius)=>Math.max(0,1-(t/radius)**2)**3;
const aim={position:V(),quaternion:new T.Quaternion()};
const reversePitch=Q(0,0,-pitch/rad);
function matchRelease(pose,t,shot){
  shot.arc(aim,t);
  // Spread the speed change through the swing so the opening fingers
  // fall behind the steel. Align the short final approach to the arc.
  const wrist=point(pose).addScaledVector(shot.change,t*weight(t,transition));
  wrist.lerp(aim.position.sub(shot.joint),weight(t,.008));
  pose.wrist.slerp(aim.quaternion.multiply(reversePitch),weight(t,.011));
  wrist.sub(V(...seat).applyQuaternion(pose.wrist));
  aimAt(pose,wrist);
}
function aimAt(pose,wrist){
  // Two rigid links meet at the elbow. Preserve the old bend plane
  // and the twist about each bone. The hand never slides off the arm.
  const upper=V(1,0,0).applyQuaternion(pose.shoulder);
  const fore=V(1,0,0).applyQuaternion(pose.elbow);
  const length=wrist.length(),direction=wrist.clone().divideScalar(length);
  const along=.5*(length+(77*77-62*62)/length);
  const normal=upper.clone().addScaledVector(direction,-upper.dot(direction)).normalize();
  const elbow=direction.multiplyScalar(along).addScaledVector(normal,Math.sqrt(Math.max(0,77*77-along*along)));
  pose.elbow.premultiply(new T.Quaternion().setFromUnitVectors(fore,wrist.sub(elbow).normalize()));
  pose.shoulder.premultiply(new T.Quaternion().setFromUnitVectors(upper,elbow.normalize()));
}
export function delivery(spine,lead,style,draw,time,trajectory){
  const {upper,fore,hand,dart}=lead;
  const base=upper.position.clone().applyQuaternion(spine.quaternion);
  const pose=rotations(time,style,draw,base.z);
  if(trajectory&&Math.abs(time)<transition){
    matchRelease(pose,time,trajectory());
  }
  // Turn the palm in around the barrel while drawing back. Solve
  // for the wrist again so the point still travels on the sight line.
  const address=ease((time+.526)/.261);
  const roll=-(.41-.009*style.roll)*ease((time+.595)/.218)*(1-ease((time+.185)/.16))
    +(gripRest(style).turn-4)*rad*address*(1-ease((time+.148)/.106));
  const loaded=address*(1-ease((time+.058)/.045));
  if(roll||loaded){
    const centre=point(pose);
    if(loaded){
      // Keep the rear flight clear of the face. Tip the raised point
      // towards the bed about that flight, easing out during the drive.
      const axis=pickup.clone().applyQuaternion(pose.wrist);
      const high=Math.max(0,Math.asin(axis.y)/rad-13);
      const lift=high<6?high*high/12:high-3;
      const reach=style.shortDraw?.73:style.type==='lob'?.87:1;
      pose.wrist.premultiply(Q(0,0,-.75*lift*reach*loaded));
      const next=pickup.clone().applyQuaternion(pose.wrist);
      centre.addScaledVector(next.sub(axis),33*steel);
    }
    pose.wrist.multiply(new T.Quaternion().setFromAxisAngle(pickup,roll));
    aimAt(pose,centre.sub(V(...seat).applyQuaternion(pose.wrist)));
  }
  upper.quaternion.copy(spine.quaternion).invert().multiply(pose.shoulder);
  fore.quaternion.copy(pose.shoulder).invert().multiply(pose.elbow);
  hand.quaternion.copy(pose.elbow).invert().multiply(pose.wrist);
  dart.position.set(...seat);
  dart.rotation.set(0,0,pitch);
}

// Let the resting hand soften when a low carriage and cocked wrist
// would add up to excessive bend. Reduce only swing about the wrist,
// preserving the forearm's axial twist and the dart in the finger pads.
export function relaxWrist(hand,clock){
  const w=ease((-clock-.235)/.26);
  if(!w)return;
  const q=hand.quaternion;
  const bend=2*Math.asin(Math.min(1,Math.hypot(q.y,q.z)));
  const excess=bend-36*rad;
  if(excess<=0)return;
  const eased=13*rad*Math.tanh(excess/(13*rad));
  const twist=new T.Quaternion(q.x,0,0,q.w).normalize();
  q.slerp(twist,w*(excess-eased)/bend);
}

// The loose dart belongs to the lane from the instant the grip opens.
// Rebuild its origin at the exact release pose, even on a seek directly
// into the follow-through. The next throw has its own target and clock.
export function releasedDart(dart,shoulder,rotation,style,draw,age){
  const joint=shoulder.clone().applyQuaternion(rotation);
  const shot=travel(joint.z,style,draw,age);
  joint.add(V(0,110,0).applyQuaternion(rotation));
  joint.y-=110;
  dart.position.copy(joint).add(shot.centre);
  dart.quaternion.copy(shot.axis);
}

// Local frame of the off hand. The thumb holds the two stems against
// the inside of the index, one by the knuckle and one by the fingertip.
// The other three fingers open underneath to expose the forward barrel.
function cradle(x,z,dx,dz,h,roll){
  const forward=V(dx,-1,dz).normalize();
  const up=V().crossVectors(V(0,0,-1),forward).normalize();
  const side=V().crossVectors(forward,up);
  const pose=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(forward,up,side));
  return {seat:V(x,9.7,z).addScaledVector(forward,h),pose:pose.multiply(Q(roll,0,0))};
}
// Sliding the last dart under the thumb follows the pad of the index.
// Roll onto the same pickup spot while the other hand comes up to aim.
const feedLine=[[2.25,.27],[2.15,.28],[2.05,.26],[1.98,.236],[1.97,.206],
  [2.02,.216],[2.115,.245],[2.226,.30],[2.33,.34],[2.568,.362],[2.798,.402]];
// Hold a constant depth through the roll so the thumb stays on the stem,
// clear of the wider grip rings, including when play stops for a checkout.
export function spareSeat(t,depth=8.45){
  const n=Math.min(9,Math.floor(t*10));
  const lerp=i=>feedLine[n][i]+(t*10-n)*(feedLine[n+1][i]-feedLine[n][i]);
  return cradle(24.91+8.3*t,lerp(0),.51+.04*t,lerp(1),depth,53+t*33);
}
export const slots=[spareSeat(0),spareSeat(1)];
const show=Q(-7,-51,-6);
const align=Q(0,0,-pitch/rad);
const pickup=V(Math.cos(pitch),Math.sin(pitch),0);

// Relative to the fitted waist. Forward, up and out from centre,
// palm roll, yaw and pitch in degrees, and optional elbow flare.
// A high set keeps the spare near the lower ribs. A loose arm waits
// by the outside pocket. Both stems stay seated between the pads.
const rests={
  riff:[-5, 0,20,-13,18, 3,-.27], sid:[4,19,-7,-9,-6,15],
  flash:[4,14,2,9,16,20], rory:[3,1,10,-25,15,6,-.05],
  ivy:[4,0,-6,-32,7,1], nell:[7,8,16,-2,20,11,-.22],
  ida:[7,0,8,9,7,8,-.07], big_dave:[8,9,-8,-31,3,11],
  dot:[3,5,10,-18,12,4,-.17], ice:[4,14,-2,2,15,20],
  kit:[1,3,10,-36,18,8], zap:[3,14,-1,3,8,20],
  flo:[3,3,11,-11,21,-1,-.21], nervy_nigel:[4,11,-8,-11,6,15],
  len:[4,12,-7,-9,-7,9], alf:[8,6,5,-23,7,7,-.32],
  stan:[6,2,-5,-28,6,4], remy:[7,6,6,9,9,13,-.22],
  nora:[4,3,8,-16,12,10,-.09], vera:[3,9,-6,-6,-3,10],
  marge:[6,8,9,-3,13,5,-.3], sal:[7,4,-6,-29,3,8],
  tess:[4,2,6,-14,5,9,-.12], rhea:[5,2,-5,-5,17,12],
  pub_shark:[2,8,-4,-12,11,10], treble_hunter:[7,13,0,2,8,13,-.06]
};

export function exchange(lead,free,rack,{type,carrier,raised=false,height,count,willTake,wave,reset,watch,waiting,finish=0,build=1,hip=49,clearance=0,offerHeight=0,liftArc}){
  const rest=finish?ease((finish-.148)/.476):ease((waiting-.16)/.34);
  // Cradle the spares near the belt and bring the next one up to
  // meet the returning hand, releasing it from the support last.
  const approach=ease(reset/.96);
  const taken=willTake&&count<2&&reset>0;
  // Fetch eases to a stop on the transfer frame. Measure progress
  // along the pickup, so the two hands can travel through it together.
  const feed=Math.sqrt(Math.max(0,1-reset));
  const give=(taken?1:-1)*feed*ease((reset-.62)/.22);
  const clear=taken?ease(feed/.48):0;
  const last=count===1?(willTake?ease((.82-reset)/.72):1):0;
  const roll=last*(1-last)*4;
  const tilt=Math.max(-1,Math.min(1,(height+54)/22));
  const carry=Q(-11+5*tilt,-55,-15+2*tilt).slerp(show,approach)
    .multiply(Q(-7*roll-8*give,-1.4*roll-3*give,-2*roll+6.5*give));
  const waist=7*Math.max(0,build-1);
  const post=V(55+waist,-72+(height+54)*.49+wave,-35).lerp(V(57+waist,-61+(height+54)*.26+wave,-23),approach);
  post.x+=clearance*(11+8*approach);
  // Both wrists solve against one moving pickup point. This height
  // is continuous across the frame when the other hand takes ownership.
  post.y+=clearance*(4+10*approach)+offerHeight;
  post.addScaledVector(V(3.12,4.86,-.95),give);
  // Dot offers the next stem just above her buckle. Keep her
  // resting elbow and wrist angle as the hands come together.
  const present=raised?ease(reset/.93)*(1-rest)*(1-watch):0;
  post.y+=11*present;
  // The empty hand drops with its own weight. Keep the earlier pickup
  // firm so the same fingers still have the second stem under control.
  const fall=count===0?feed:0;
  if(fall>.16){
    const lower=ease((fall-.16)/.51);
    post.addScaledVector(V(-1.8,-7.1,-3.7),lower);
    carry.multiply(Q(-1.3*lower,-5.3*lower,-9.7*lower));
  }
  // Clear the waist after the last pickup. Pass outside the trouser
  // seam on the way down, with a slight backswing as the foot lifts.
  if(fall>.72){
    const room=Math.max(0,build-1.126)*ease((fall-.72)/.28);
    post.x+=35*room;
    post.z-=49*room;
  }
  if(finish){
    const drop=ease((finish-.086)/.435);
    const drift=ease((finish-.265)/.5);
    const width=Math.max(42.7,hip);
    post.lerp(V(34-31*drift+waist,-120-9*drift,-18-width-4*drift),drop);
    carry.slerp(Q(7,-43,-68-15*drift),drop);
  }
  if(watch>0){
    // A pair of stems sits higher in the palm than the final spare.
    // Keep the wrist under the barrels while checking the watch.
    carry.slerp(Q(14,-59,count===2?-6:-17),watch);
    post.lerp(V(67,-11,-25),watch);
  }
  function hold(A,wrist,orient,weight,flare=0){
    const v=wrist.clone().sub(A.upper.position);
    const bones=[A.upper,A.fore,A.hand];
    const from=bones.map(n=>n.quaternion.clone());
    // In the carry position the off elbow rests just outside the
    // ribs. Let it come forward a little to make room at the pickup.
    if(A===free)A.reach(v.x,v.y,v.z,(A.carryBend??.16)+flare+clearance*(.56-.479*ease((finish-.08)/.33)),orient,.21+.13*approach);
    else if(finish)A.reach(v.x,v.y,v.z,.55+.11*rest+.07*clearance,orient,.47-.055*rest);
    else A.reach(v.x,v.y,v.z,.55+1.43*clearance,orient,.47);
    A.hand.quaternion.copy(A.upper.quaternion).multiply(A.fore.quaternion).invert().multiply(orient);
    if(weight<1){
      // Interpolating the rotations alone swings the fingertips in
      // a wide arc. Follow a shorter wrist path over the spare hand.
      const offset=V(62,0,0).applyQuaternion(from[1]).add(V(77,0,0)).applyQuaternion(from[0]);
      bones.forEach((b,j)=>b.quaternion.copy(from[j].slerp(b.quaternion,weight)));
      if(reset&&!finish){
        const arc=4*weight*(1-weight);
        const path=V(taken?15:23,8,9);
        // Wait until the stem is clear of the other hand. The arc
        // vanishes at full lift, preserving the approaching draw.
        if(taken&&liftArc)path.lerp(V(...liftArc),ease((.84-reset)/.44));
        const target=offset.lerp(v,weight).addScaledVector(path,arc);
        const shoulder=A.upper.quaternion.clone();
        const elbow=shoulder.clone().multiply(A.fore.quaternion);
        const palm=elbow.clone().multiply(A.hand.quaternion);
        const pose={shoulder,elbow};
        aimAt(pose,target);
        // Let the wrist follow the forearm until the fingers align
        // with the barrel. Fade the correction on a checkout.
        const adjust=(1-ease(rest/.61))*(taken?1:weight*(1.5-.5*weight));
        A.upper.quaternion.slerp(pose.shoulder,adjust);
        A.fore.quaternion.slerp(pose.shoulder.invert().multiply(pose.elbow),adjust);
        palm.premultiply(pose.elbow.invert());
        A.hand.quaternion.slerp(palm,adjust*(.24+.76*ease((weight-.85)/.11)));
      }
    }
  }
  // Only the support wrist turns in with the remaining spare. The
  // throwing hand continues on its original path from the handover.
  // Ease back to the same meeting point for the next pickup.
  const offer=ease((reset-.46)/.47);
  const fold=count===1?1-offer:0;
  const pocket=count&&reset<.74&&rests[carrier];
  if(fold||pocket){
    const at=post.clone(),wrist=carry.clone();
    if(fold){
      at.addScaledVector(V(4,0,3.5),fold);
      wrist.multiply(Q((-6+3*tilt)*fold,-9*fold,(4+5*watch)*fold));
    }
    // Unroll first, then meet the returning fingers on the existing
    // handover path. The throwing hand never chases a moving barrel.
    let flare=0;
    if(pocket){
      const [x,y,out,spin,yaw,pitch,bend=0]=pocket;
      const weight=(1-rest)*(1-watch);
      const turn=weight*(1-ease(reset/.64)),reach=weight*(1-ease(reset/.74));
      at.addScaledVector(V(x,y,-out),reach);
      wrist.multiply(Q(spin*turn,yaw*turn,pitch*turn));
      flare=bend*reach;
    }
    hold(free,at,wrist,1,flare);
  }else hold(free,post,carry,1);
  const slack=taken?ease(feed/.207)*(1-ease((1-reset-.4)/.46)):0;
  free.offer(offer,slack,count===0?ease((.75-reset)/.68):0,fall,taken&&count===1?feed:0,last);
  for(const [j,dart] of rack.entries()){
    dart.visible=j<count;
    const slot=j===1?slots[1]:last===0?slots[0]:last===1?slots[1]:spareSeat(last);
    dart.position.copy(slot.seat);
    dart.quaternion.copy(slot.pose);
  }
  if(finish&&rest>0){
    // The throwing arm swings through later. Aim the wrist directly
    // instead of reaching for the next barrel in an empty palm.
    const settle=ease((finish-.244)/.544);
    // Clear the wide seam as the wrist settles beside the hip.
    hold(lead,V(74-40*settle,-91-37*settle,18+hip+3.6*clearance*settle),Q(-8,38,-50-20*settle),rest);
  }else if(reset>0||rest>0){
    const slot=slots[1];
    const angle=carry.clone().multiply(slot.pose);
    const receive=angle.clone().multiply(align);
    const point=slot.seat.clone().applyQuaternion(carry).add(post);
    const opening=ease(feed/.36);
    if(taken)point.add(V(13,-4,5+3.15*(1-clear)).multiplyScalar(clear).applyQuaternion(carry));
    // Reach round the exposed side of the stem. Approaching along the
    // hand's normal would sweep the thumb right through the barrel.
    else if(reset)point.add(V(0,-8.4,.12).multiplyScalar(opening).applyQuaternion(angle));
    // Peel the selected barrel away after the fingers let it go.
    if(taken&&present)point.z+=4*present*ease((feed-.035)/.245)*(1-ease((feed-.36)/.5));
    // A checkout with darts to spare can interrupt the start of a
    // pickup. Let that hand clear the barrel and settle at the hip.
    if(rest>0){
      const hip=V(63+clearance*12,-69+clearance*9,34+6*clearance);
      if(reset)point.lerp(hip,ease(rest/.61));
      else point.copy(hip);
    }
    // Catch the exposed barrel first, then settle into the throwing grip.
    const grip=V(...seat).addScaledVector(pickup,-4.28*ease((reset-.17)/.67));
    if(taken)lead.dart.position.copy(grip);
    const t=1-reset;
    const reach=1-t*t/(.087+.913*t)+.81*reset*t*t;
    // Follow the departing point before folding the elbow. Settle into
    // the original catch with the same position and velocity at the pass.
    const lag=taken?0:(holdLine[type]||0)*reset*t*t*t;
    const weight=reach+(1-reach)*rest-lag*(1-rest);
    hold(lead,point.sub(grip.applyQuaternion(receive)),receive,weight);
  }
}

// The first-person rig has no visible shoulder. Evaluate the same
// forward swing in a frame centred on the departing barrel. Cache the
// neutral action once so the throw adds no skeleton work at aim time.
const neutral={set:7,elbow:0,follow:20,roll:0,type:'flat'};
const atRelease=rotations(0,neutral,-114,42.87);
const fromRelease=point(atRelease);
const initial=travel(42.87,neutral,-114,0);
const frame=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,0,1),V(0,1,0),V(-1,0,0)));
const wind=V(...seat);
export function wristFromSteel(t,at,orientation){
  const pose=rotations(t,neutral,-114,42.87);
  const move=point(pose).sub(wind.clone().applyQuaternion(pose.wrist));
  const inv=frame.clone().multiply(initial.axis.clone().invert());
  at.copy(move).sub(fromRelease).addScaledVector(initial.velocity,-t);
  at.y+=1089*t*t;
  at.applyQuaternion(inv);
  orientation.copy(inv).multiply(pose.wrist);
}
