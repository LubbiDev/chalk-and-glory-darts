import * as T from '../../vendor/three/three.module.min.mjs?v=148';
import {replyHold} from '../game/calls.mjs?v=148';
import {mix,sat} from './form.mjs?v=148';
import {deskY,nib} from './booth-set.mjs?v=148';

const {sin}=Math;
const smooth=x=>{const k=sat(x);return k*k*(3-2*k);};
const rise=(t,a,b)=>smooth((t-a)/(b-a));
const hold=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
const pulse=(t,a,b,c)=>hold(t,a,b,b,c);
const vec=(...args)=>new T.Vector3(...args);
const turn=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YZX'));

// Five rays. For each digit, spread, knuckle flexion, two more joints,
// and inward roll. The pads have different jobs at the cup and desk.
const fingers={
  writer:[[1.36,30,80,43,2],[0,53,87,43,5],[-2.5,60,87,42,5],[-4.7,57,84,39,4],[20.57,45.5,38,31.5,124.01]],
  ledger:[[9,8.02,5,4,-1.1],[.7,5.11,16,6,.4],[-2.1,2.15,24,10,1.9],[-4.8,-.58,31,13,3.4],[43,1.08,21,15,112]],
  brace:[[6,3.9,10,4,-1.1],[2,6.3,9,3,.4],[-1,3.81,13,4,1.9],[-5.2,6.32,15,8,3.4],[44,5.89,25,17,119]],
  rest:[[8,8.28,6,6,-1.1],[.4,4.52,17,7,.4],[-2.7,.31,24,11,1.9],[-6,-3.79,29,12,3.4],[47,7.85,21,18,116]],
  cup:[[10,5,30,23,2],[2,9,27,22,2],[-5,7,32,21,2],[-16,7,28,19,1],[47,16,26,11,107]],
  open:[[7,-7,16,9,1],[.7,-4,26,14,-1],[-1.7,2,40,18,2],[-8,11,49,21,3],[59,17,27,11,106]],
  offer:[[5,-4,14,6,2],[2,-2,19,9,1],[-2,4,27,16,1],[-8,16,35,17,2],[50,17,25,17,106]],
  fist:[[1,70,91,46,4],[0,71,93,49,5],[-2,73,90,46,4],[-3,73,88,44,5],[31,34,56,44,88]],
  point:[[5,-6,8,6,2],[1,57,87,49,5],[-3,62,88,43,5],[-5,64,88,38,4],[29,37,62,44,89]]
};

// The wrist is in desk space when resting, in shoulder space on a
// gesture, and in the moving head's space when cupping an earpiece.
function gesture(actor,p,arm,outer){
  const {body,head,side}=actor,s=arm.side;
  // Des traces the current line with his index. Monty puts weight on
  // the wrist by his watch and rests his other hand across the card.
  const [x,height,z,twist,yaw,pitch,rest]=actor.des?[101.4,10.01,52,-1.552,.34,-.108,fingers.ledger]:
    outer?[102,9.58,-116,-1.484,.37,-.123,fingers.brace]:[101,9.77,-50,-1.528,.73,-.102,fingers.rest];
  const wrist=body.worldToLocal(vec(x,deskY+height+p.wrist,z));
  const palm=body.getWorldQuaternion(new T.Quaternion()).invert().multiply(turn(twist*s,yaw*s,pitch));
  let pole=outer?1.31:actor.des?.29:1.53,forward=actor.des&&!outer?-.1:.12,parked=1;
  const shape=rest.map(digit=>digit.slice());
  // Lift the little finger from the page, leaving the planted pads still.
  const ease=(1-rise(p.lean,.23,.53))*(.59+.095*p.rest);
  shape[3][1]-=(outer?1.4:3.7)*ease;
  shape[3][2]+=1.96*ease;
  function pose(f,goal,target,shapeName,bend,ahead){
    if(f<=0)return;
    wrist.lerp(goal,f);palm.slerp(target,f);parked*=1-f;
    const targetShape=fingers[shapeName];
    for(let i=0;i<5;i++)for(let j=0;j<5;j++)shape[i][j]=mix(shape[i][j],targetShape[i][j],f);
    pole=mix(pole,bend,f);forward=mix(forward,ahead,f);
  }
  if(outer&&actor.des){
    const y=-4+9*p.mark+9*p.fist+7*p.listen-22*p.lower+3*p.tick;
    const pen=vec(64-5*p.listen+12*p.lower+9*p.tick,y-4,40-3*p.tick)
      .add(vec(0,p.pump*11,p.rest));
    pose(1,pen,turn(.16-.14*p.lower+.05*p.tick,1.16-.16*p.lower,
      .36-.08*p.mark-.27*p.lower+.51*p.tick),'writer',.78,-.121);
    if(p.write){
      // Solve from the tip of the pencil back to the knuckles. While
      // writing, breathing or looking up should never move the paper.
      const angle=turn(-.42,.48+.047*p.stroke,-.22+.029*p.stroke);
      const target=vec(135+1.97*p.stroke,deskY+2+p.lift,85+2.18*p.row);
      target.sub(nib.clone().applyQuaternion(angle));
      pose(p.write,body.worldToLocal(target),
        body.getWorldQuaternion(new T.Quaternion()).invert().multiply(angle),'writer',2.57,1.49);
      wrist.y+=14*sin(Math.PI*p.write);
      pole+=2.2*sin(Math.PI*p.write);
    }
  }else if(outer){
    const ear=vec(24.24-1.1*p.adjust,10+.92*p.adjust,s*(49.69+.27*Math.abs(p.adjust)))
      .multiply(head.scale).applyQuaternion(head.quaternion).add(head.position);
    pose(p.listen,ear,head.quaternion.clone().multiply(turn((.548+.026*p.adjust)*s,-.233*s,2.064-.024*p.adjust)),'cup',1.47,1.35);
    wrist.z+=s*31*sin(Math.PI*p.listen);
    if(p.gallery)pose(p.gallery,vec(-12-27*p.swing,3+9*p.swing,-84-7*p.swing),
      turn(-.82,1.49,.81-.14*p.swing),'offer',-.13,-.33);
    pose(p.drop,vec(81,-54,68*s),turn(.93*s,-.18*s,-.16),'offer',1.13,.27);
    pose(p.fist,vec(52,6+36*p.pump,61*s),turn(.79*s,.64*s,1.19),'fist',.7,.44);
    wrist.y+=17*sin(Math.PI*p.fist);
    pole+=1.42*sin(Math.PI*p.fist);
    pose(p.palm,vec(62+5*p.swing,4+13*p.shrug+13*p.swing,s*(68+13*p.swing)),
      turn(1.02*s,-.61*s,.83+.24*p.swing),'open',.6,-.11);
  }else{
    if(actor.des){
      pose(p.point,vec(63,-6+17*p.mark,40*s),turn(.22*s,-.34*s,.72+.45*p.mark),'point',.08,-.11);
      pose(p.grab,vec(54,3+18*p.pump,39*s),turn(-.41*s,.27*s,1.22),'fist',.13,.29);
      pose(p.offer,vec(76,-16+11*p.shrug,41*s),turn(.82*s,-.52*s,.21+.19*p.shrug),'offer',.37,-.22);
    }else{
      // Keep the rolled sleeve in silhouette. The crook of the elbow
      // clears the ribs before the palm turns up to address Des.
      const sweep=p.shrug*p.palm;
      if(p.card){
        // The extended fingertip lands on Monty's sheet, clear of the monitor.
        const target=body.worldToLocal(vec(111.67,deskY+28.69+p.lift,-57.93));
        const press=body.getWorldQuaternion(new T.Quaternion()).invert().multiply(turn(-1.47,.5,-.76));
        pose(p.card,target,press,'point',1.91,.31);
        wrist.y+=17*sin(Math.PI*p.card);
      }
      pose(p.point,vec(79,-7+15*p.mark,44),turn(.25,-.24,.72+.39*p.mark),'point',.43,.27);
      pose(p.grab,vec(70,-9+21*p.pump+12*p.trail,61+8*p.trail),
        turn(.47,-.23,1.21+.19*p.trail),'fist',.52,.36);
      pose(p.offer,vec(88-14*sweep-5*p.arc,-25+5*p.shrug+11*sweep+12*p.arc,53+11*p.arc),
        turn(1.43-.12*p.arc,-.29-.28*sweep,.21+.18*p.shrug+.04*sweep+.17*p.arc),'offer',.32,.24);
    }
    pose(p.down,vec(94,0,20*s),turn(-1.17*s,-.65*s,-.63),'point',.08,-.37);
    wrist.y+=12*sin(Math.PI*p.down);
  }
  if(actor.des&&!outer)arm.upper.position.set(0,-1,arm.upper.position.z);
  wrist.sub(arm.upper.position);
  const hint=new T.Quaternion().setFromUnitVectors(vec(-1,0,0),vec(forward,-1,s*pole).normalize());
  arm.reach(wrist.x,wrist.y,wrist.z,0,hint,1);
  // Preserve forearm twist, and keep extension inside the wrist's range
  // when a curved motion crosses between two differently oriented poses.
  arm.hand.quaternion.copy(arm.upper.quaternion).multiply(arm.fore.quaternion).invert().multiply(palm);
  const axis=vec(1,0,0),aim=axis.clone().applyQuaternion(arm.hand.quaternion);
  const raised=outer?Math.max(p.fist,p.palm,p.drop):Math.max(p.grab,p.offer);
  const bend=actor.des?(outer?1.29:.91):
    mix(outer?.73+.47*p.listen:.91,outer?.53:.61,raised);
  const limit=mix(bend-.17*p.down,1.23,parked),angle=axis.angleTo(aim);
  if(angle>limit){
    const correction=new T.Quaternion().setFromUnitVectors(aim,axis);
    arm.hand.quaternion.premultiply(new T.Quaternion().slerp(correction,1-limit/angle));
  }
  if(p.squeeze){
    const curl=Math.max(0,p.squeeze-(outer?p.fist:p.grab)*.32);
    for(let i=0;i<5;i++)for(let j=0;j<5;j++)shape[i][j]=mix(shape[i][j],fingers.fist[i][j],curl);
  }
  if(!actor.des){
    const fist=outer?p.fist:p.grab;
    const launch=p.palm*(outer?1:.41)*p.swing;
    for(let i=0;i<4;i++){
      shape[i][1]+=(2.1*i-7.5)*fist-(i+1)*1.5*launch;
      shape[i][2]+=(3.7*i-9.8)*fist+(2.7*i-5.1)*launch;
    }
    shape[4][0]+=5*fist;
    shape[4][2]-=9*fist;
  }
  arm.bend(shape);arm.flex();
}

// Mark the score with two short diagonal strokes and a lifted return.
function note(p,t,weight){
  p.write=weight;
  p.row=-1+rise(t,0,.52)+rise(t,.52,1);
  p.stroke=sin(4*Math.PI*t)*weight;
  p.lift=(pulse(t,.13,.28,.4)+pulse(t,.64,.77,.92))*1.3*weight;
}

// The call is live. Des has one score to mark before he can lift his
// pencil. Both watch the same part of the stage with their hands quiet.
function waitForDouble(p,t,des){
  const see=rise(t,.123,.287),set=rise(t,.354,.725);
  const breath=pulse(t,.421,.572,.737);
  if(des){
    note(p,Math.min(1,t/.246),1);
    p.lift+=2.55*rise(t,.241,.34);
    p.turn=.092*(1-see)-.148*see;
    p.glance=0;
    p.gaze=-.59+.69*rise(t,.116,.186);
    p.pitch=-.39+.509*see-.093*set;
    p.lean=.241-.037*see+.095*set;
    p.height=-5+5*see+2.61*breath;
    p.roll=-.095+.147*see;
    p.mark=p.listen=p.pump=0;
    p.brow=.34+.87*pulse(t,.147,.248,.486);
    p.squint=.12+.09*set;
    p.corners=-.17+.21*see;
    p.smirk=.49*see;
  }else{
    const check=pulse(t,.019,.097,.266);
    p.listen=p.adjust=0;
    p.glance=hold(t,0,.055,.103,.174);
    p.turn=.64*check-.058*see;
    p.gaze=.078*see;
    p.lean=.152-.12*check+.23*see+.23*set;
    p.height=3*check+5*see+7*set+2.2*breath;
    p.slide=-1.5*check-2*set;
    p.forward=-4*set;
    p.pitch=.075*check+.103*see-.042*set;
    p.roll=.107*check-.08*see;
    p.grab=p.pump=0;
    p.squint=.062+.09*set;
    p.brow=.76*check+.23*see-.67*set;
    p.smirk=.49*check-.38*see;
    p.corners=.27*check-.44*see;
    p.press=.4*see+.33*set;
  }
}

// Monty comes up once, catches his balance, then notices where he is.
// Des takes a beat before joining him. Keep the same height and sight
// line across the cut. His eyes give him away before he sits.
function lift(t,answer){
  if(answer)return 1-rise(t,.704,.984);
  return rise(t,.027,.224);
}
function chair(p,t,des,answer){
  const up=lift(t,answer);
  const land=answer?1-up:0;
  const catchBreath=answer?rise(t,.418,.649):0;
  const exchange=answer?1:rise(t,.731,.901);
  const seek=answer?0:pulse(t,.486,.629,.814);
  const brace=answer?0:pulse(t,0,.041,.124);
  const early=answer?0:pulse(t,.011,.083,.22);
  const punch=answer?0:pulse(t,.095,.208,.323);
  const second=answer?0:pulse(t,.306,.413,.553);
  const ready=answer?0:1-rise(t,.077,.239);
  if(des){
    // The pencil stalls, sinks as Monty stands, then comes up once
    // for “First”. The raised eyebrow and glance cross the line break.
    const shock=answer?0:hold(t,.076,.214,.33,.59);
    const spring=answer?0:pulse(t,.128,.229,.421);
    const turn=answer?1:rise(t,.142,.46);
    const look=answer?pulse(t,.246,.41,.617):0;
    const take=answer?1-rise(t,.09,.277):rise(t,.857,.983);
    const check=answer?0:pulse(t,.535,.712,.885);
    const returnToCard=answer?rise(t,.575,.91):0;
    const pen=answer?1-rise(t,.65,.95):rise(t,.133,.251);
    p.lower=answer?.21+.79*rise(t,.13,.556):rise(t,.321,.676)-.79*rise(t,.812,.993);
    p.tick=answer?.67+.33*rise(t,0,.093)-rise(t,.109,.41):.67*rise(t,.841,.998);
    p.write=answer?returnToCard:1-rise(t,.115,.294);
    p.row=1;p.lift=2.55;
    p.height=-3*early+7*shock+6*spring;
    p.pitch=-.087*early+.143*spring+.309*turn-.11*look-.29*land-.144*check-.063*take;
    p.roll=.045-.107*spring+.066*turn-.092*look-.095*take;
    p.turn=.897*turn-.193*look-.81*returnToCard-.058*check;
    p.glance=answer?1-rise(t,.566,.772):rise(t,.053,.119)-.232*check;
    p.gaze=.164*turn+.21*shock+.056*look-.396*land-.37*check+.118*take;
    p.lean=.24*ready+.057*early-.13*spring-.097*turn+.284*returnToCard+.051*take;
    p.slide=-12*shock-11*turn+3*look+9*returnToCard;
    p.mark=.82*pen;
    p.brow=-.31*ready+1.09*shock+.41*turn-.64*look+.22*land-.33*check+.63*take;
    p.squint=.136*ready+.064*turn+.03*look+.08*check-.11*take;
    p.gasp=answer?0:.32*pulse(t,.153,.224,.302);
    p.round=.41*shock;
    p.press=.64*ready+.63*turn*(1-land);
    p.corners=-.33*ready+.11*spring-.32*turn+.61*land+.39*look;
    p.smirk=-.19*turn+.68*look+.24*land+.65*take;
    if(answer){
      const breakFace=rise(t,.521,.687);
      p.corners+=.57*breakFace;
      p.squint+=.19*breakFace;
      p.brow+=.15*breakFace;
    }
  }else{
    // The outside hand comes free first. The other carries his weight
    // briefly, then follows the shoulder. The palms crest in sequence
    // and settle at different rates over the two lines.
    const exclaim=answer?0:hold(t,.026,.193,.433,.614);
    const clock=answer?1+.41*t:t;
    const shrug=pulse(clock,.639,.776,.935);
    const wobble=pulse(clock,.851,.971,1.134);
    p.swing=pulse(clock,.694,.843,1.014)-.63*pulse(clock,.985,1.119,1.294);
    p.arc=pulse(clock,.631,.74,.871)-.48*pulse(clock,.859,.955,1.043);
    p.height=84*up+12*ready-3*brace+10*punch+6*second-6*seek+4*shrug-3*wobble;
    p.pitch=-.11*brace+.12*early+.238*punch+.213*second-.51*seek-.297*exchange-.178*catchBreath*up+.276*land;
    p.roll=-.163*early+.186*punch-.208*second-.19*exchange+.192*catchBreath+.109*shrug-.047*wobble;
    p.turn=.19*early-.14*second+.173*seek+.762*exchange-.485*catchBreath;
    // He checks his feet and finds Des with his eyes before turning.
    const findDes=answer?1-rise(t,.501,.68):rise(t,.682,.744);
    p.glance=.74*findDes+(answer?0:.19*pulse(t,.711,.756,.87));
    p.gaze=-.48*seek-.24*exchange-.37*findDes*(1-exchange)-.098*catchBreath+.34*land;
    p.lean=.613*ready-.188*up+.184*second+.34*seek+.237*catchBreath*up;
    p.forward=-4*ready-7*up+12*seek;
    p.slide=-2*ready-18*up+2*early-8*second+11*exchange*up-6*catchBreath*up+4*shrug-3*wobble;
    p.fist=exclaim;
    p.drop=answer?0:hold(t,.426,.556,.621,.73);
    p.grab=answer?0:hold(t,.084,.27,.477,.673);
    p.squeeze=answer?0:hold(t,.128,.214,.433,.621);
    // The watch hand leads. Save the high point for “nine”, with
    // the other fist catching up about three frames later.
    p.pump=.28*early+.272*exclaim+.396*punch+.903*second;
    p.trail=answer?0:pulse(t,.342,.447,.565)-second;
    // Let the watch hand fall on “First” while the other palm stays
    // up for the answer. Keep both elbows bent until the desk is in reach.
    p.palm=.93*(answer?1-.54*rise(t,.095,.473)-.46*rise(t,.625,.91):rise(t,.472,.766));
    p.offer=.98*(answer?1-.45*rise(t,.418,.64)-.55*rise(t,.664,.941):rise(t,.504,.691));
    p.shrug=.13*p.offer+.31*exchange+.53*shrug-.31*catchBreath;
    p.squint=.21*ready+.32*brace+.25*punch+.29*second+.21*seek+.11*exchange+.16*catchBreath-.24*land;
    p.brow=-.44*ready+1.21*exclaim+1.02*exchange-1.35*catchBreath+.57*land;
    p.corners=-.32*ready+.45*punch+.39*second+.51*exclaim+.57*exchange-.91*catchBreath+.35*land;
    p.smirk=.72*exclaim-.61*exchange;
    p.press=.7*ready+.23*catchBreath;
    p.round=answer?.36*catchBreath:0;
    if(answer){
      // A silent double take on “lunch”, then a laugh as the chair
      // takes his weight. Keep the hands planted for the landing.
      const joke=hold(t,.514,.684,.856,.997);
      p.smirk+=.84*joke+.29*catchBreath;
      p.corners+=1.13*joke;
      p.squint+=.11*joke;
      p.gasp+=.45*pulse(t,.587,.706,.809)+.23*pulse(t,.754,.824,.94);
      p.round*=1-.83*joke;
      p.pitch-=.089*pulse(t,.695,.791,.876);
    }
  }
}

// Des checks his tick. In the pause Monty has already spotted the
// identical mistake on his own card. Keep the glance over the cut.
function scorecard(p,t,des){
  const compare=hold(t,.552,.862,1.473,1.771);
  if(des){
    const start=rise(t,.04,.149),stop=rise(t,.166,.253);
    const lift=rise(t,.279,.542),look=rise(t,.171,.376);
    const second=pulse(t,.39,.514,.656),read=rise(t,1.519,1.784);
    const doubleTake=rise(t,1.795,1.96);
    p.write=1-lift;
    p.lift=1.7*(1-rise(t,0,.04))+10*stop;
    p.stroke=-.91+1.51*start;p.row=-1+.88*start;
    p.lower=.77*lift-.29*compare-.39*doubleTake;
    p.tick=.83*second+.91*doubleTake;
    p.pitch=-.391+.512*look-.291*second-.223*compare-.436*read+.379*doubleTake;
    p.turn=.081+.734*compare+.553*read+.218*doubleTake;
    p.glance=rise(t,.546,.667)-.32*read+.32*doubleTake;
    p.gaze=-.561+.66*rise(t,.115,.188)-.57*second-.65*rise(t,1.415,1.583)+.43*rise(t,1.722,1.834);
    p.lean=.212-.261*look+.237*second+.052*compare+.341*read-.39*doubleTake;
    p.roll=-.082+.128*look-.176*second+.104*compare-.158*read+.177*doubleTake;
    p.brow=-.32+1.12*look-1.44*second-.49*compare-.77*read+1.21*doubleTake;
    p.squint=.18*second+.135*read;
    p.press=.49*compare+.21*read;
    p.corners=-.17+.19*look-.33*second-.24*read+1.06*doubleTake;
    p.smirk=.82*compare+1.04*doubleTake;
  }else{
    const check=hold(t,.101,.278,.384,.573),card=hold(t,.399,.619,.776,1.139);
    const nod=pulse(t,1.012,1.209,1.413),look=rise(t,1.491,1.759);
    const tap=rise(t,1.631,1.82),meet=rise(t,1.834,2);
    p.card=rise(t,1.332,1.694);
    p.lift=11*(1-tap);
    p.turn=.62*check+.104*card+.777*compare+.118*look+.498*meet;
    p.glance=hold(t,.038,.146,.321,.407)+hold(t,.711,.844,1.436,1.566)+.96*rise(t,1.778,1.923);
    p.gaze=-.74*check-.67*card-.51*rise(t,1.376,1.606)+.59*rise(t,1.778,1.918);
    p.pitch=-.463*check-.478*card+.096*compare-.234*nod-.452*look+.464*meet;
    p.roll=.119*check-.136*card-.108*compare+.13*look-.245*meet;
    p.lean=.243*check+.21*card-.077*compare+.177*nod+.142*look-.127*meet;
    p.slide=7*check+4*compare;
    p.brow=.89*check-.54*card+.68*compare-.93*nod-.53*look+1.52*meet;
    p.squint=.12*check+.073*card+.19*nod;
    p.corners=.28*check-.51*card-.39*compare-.42*look+.19*meet;
    p.press=.79*card+.57*compare;
    p.smirk=.74*check-.52*compare+.62*meet;
  }
}

// Monty cups one ear at the finish. His incredulous look to camera
// comes first. Then the watch hand sweeps back towards the gallery.
function witnesses(p,t,des){
  const ask=hold(t,.564,.843,1.197,1.413);
  const crowd=hold(t,1.493,1.72,1.816,1.999);
  if(des){
    const score=hold(t,.011,.194,.36,.547),take=pulse(t,.441,.669,.865);
    const aside=hold(t,.647,.93,1.647,1.966),breakFace=rise(t,1.649,1.929);
    p.tick=.33*score+.48*take;
    p.mark=.52*score+.68*take;
    p.grab=.84*score;p.pump=.44*score+.37*take;
    p.lower=.72*aside;
    p.turn=.812*aside-.11*score+.112*crowd;
    p.glance=hold(t,.602,.718,1.559,1.801);
    p.pitch=.182*score-.164*take+.071*aside-.143*breakFace;
    p.roll=-.134*score+.139*take-.135*aside+.14*crowd;
    p.lean=-.114*score+.294*take-.078*aside+.201*breakFace;
    p.brow=1.05*score-.29*take+.63*aside+.56*crowd;
    p.squint=.18*take+.27*breakFace;
    p.corners=.66*score+.58*take+.03*aside+.98*breakFace;
    p.smirk=.74*aside+.5*breakFace;
    p.press=.49*aside;
  }else{
    const start=pulse(t,.057,.22,.453),hear=hold(t,.181,.466,.646,.946);
    const camera=rise(t,1.18,1.41),lean=pulse(t,1.203,1.401,1.608);
    const show=rise(t,1.405,1.755),out=pulse(t,1.543,1.733,1.944);
    p.listen=hear;
    p.adjust=pulse(t,.531,.603,.731);
    p.gallery=show;p.swing=out;
    p.turn=-.13*start+.823*ask-.157*camera-.573*crowd;
    p.glance=hold(t,.527,.701,1.113,1.265);
    p.gaze=.167*start-.105*camera+.184*crowd;
    p.pitch=.185*start-.117*hear-.061*ask-.05*lean+.164*crowd-.063*show;
    p.roll=.17*start-.132*hear+.119*ask-.154*lean+.127*crowd-.09*show;
    p.lean=-.133*start+.157*hear-.076*ask+.328*lean-.058*show;
    p.slide=-2*hear+4*ask+15*show;
    p.brow=1.07*start-.37*hear+.94*ask-.62*lean+1.18*show;
    p.squint=.18*hear+.204*lean;
    p.corners=.31*start-.19*hear-.27*ask-.411*lean+.741*show;
    p.smirk=.41*hear+.76*ask+.93*show;
    p.gasp=.36*start;p.round=.88*start;
    p.press=.46*hear+.51*ask;
  }
}

// Each pair of lines shares a held pose. Evaluate both sides from the
// cue clock so a replay can begin at any frame without prior state.
const leave={ask:'ask',chalk:'notes',plan:'miss',fish:'wait',setup:'match',eight:'match'};
const enter={route:'ask',bogey:'notes',recovery:'miss',bigfish:'wait'};
function link(p,des,pose,weight){
  const target=pose==='ask'?{turn:des?.68:.53,glance:1,brow:des?.81:.24,
    corners:.21,listen:des?0:1,offer:des?.83:0,shrug:.51,roll:des?-.087:.102,lean:des?.074:-.05}:
    pose==='notes'?{pitch:-.21,gaze:-.46,brow:-.32,lean:.105,down:des?.93:0}:
    pose==='miss'?{palm:des?0:.82,roll:.118,lean:-.11,turn:.23,squint:.23,corners:-.27}:
    pose==='match'?des?{lean:.24,write:1,row:1,lift:2.55,pitch:.029,gaze:.06,roll:.045,brow:-.31,press:.64,squint:.136,corners:-.31}:
      {lean:.613,height:12,forward:-4,slide:-2,roll:-.08,pitch:.061,gaze:.08,
        brow:-.52,press:.73,squint:.142,corners:-.34}:
    {lean:des?.21:.226,slide:des?0:-4,listen:des?1:0,roll:des?.045:0,
      brow:des?-.31:-.44,squint:des?.136:.21,press:des?.64:.7,corners:des?-.31:-.32,
      grab:des?0:.72,pump:des?0:.21};
  for(const k in p)p[k]=mix(p[k],target[k]||0,weight);
}

// Amplitude controls the jaw. Lip posture can be specified independently
// for the recorded clips. During silent play use the caption's own clock.
function speech(id,line,t,mouth,round,press,reduced,voiced){
  let loud=sat(mouth);
  let seal=0,purse=0,dental=0;
  if(!voiced&&!reduced&&line){
    // The reader's clock advances through the caption. Let vowels lead
    // the jaw, but carry their shape into neighbouring consonants.
    const at=line.length*t-.5;
    let weight=0,opening=0,gate=rise(t,0,.032)*(1-rise(t,.937,.97));
    for(let i=Math.max(0,Math.floor(at)-2);i<Math.min(at+3,line.length);i++){
      const d=Math.abs(at-i),c=line[i],w=1-rise(d,.083,1.82);
      if(/[\s,.?!…]/.test(c)){
        gate=Math.min(gate,rise(d,.49,1.27));
        continue;
      }
      const close=/[mbp]/i.test(c);
      const high=/[aeiouy]/i.test(c);
      opening+=w*(high?.849:close?.121:.397);
      weight+=w;
      if(close)seal=Math.max(seal,1-rise(d,.16,1.09));
      if(/[owu]/i.test(c))purse=Math.max(purse,.87*(1-rise(d,.21,1.51)));
      if(/[fsv]/i.test(c))dental=Math.max(dental,.64*(1-rise(d,.16,1.21)));
    }
    gate=loud===0?0:gate;
    loud=(.19*loud+.81*opening/Math.max(.5,weight))*gate;
    seal*=gate;purse*=gate;dental*=gate;
  // Time the recorded consonants independently of the loudness curve.
  }else if(!reduced&&line&&id==='ask'){
    seal=hold(t,.622,.654,.673,.699);
    purse=.89*pulse(t,.343,.417,.465)+.79*pulse(t,.504,.568,.628)+.62*pulse(t,.664,.709,.768);
    dental=hold(t,0,.034,.087,.126)+.73*pulse(t,.128,.174,.205)+.82*pulse(t,.263,.321,.36);
  }else if(!reduced&&id==='setup'&&/^four apiece/i.test(line)){
    // Deciding-leg replay. The short intake between “twelve” and
    // “for” leaves the jaw quiet while the caller draws a breath.
    seal=pulse(t,.058,.083,.103)+pulse(t,.199,.222,.239)+pulse(t,.477,.493,.506)+pulse(t,.754,.772,.79);
    purse=.88*pulse(t,.016,.039,.065)+.49*pulse(t,.481,.512,.543)+.83*pulse(t,.712,.738,.757);
    dental=pulse(t,0,.015,.027)+.71*pulse(t,.23,.256,.288)+.76*pulse(t,.562,.597,.617)
      +.74*pulse(t,.713,.725,.737)+.71*pulse(t,.795,.805,.831);
  }else if(!reduced&&line&&id==='setup'){
    seal=pulse(t,.032,.065,.091)+hold(t,.59,.619,.632,.655);
    purse=.84*pulse(t,.003,.039,.071)+.77*pulse(t,.089,.123,.17);
    dental=pulse(t,.245,.287,.361)+.69*pulse(t,.492,.534,.562)+.82*pulse(t,.666,.71,.752);
  }else if(!reduced&&id==='route'&&/^sixteen/i.test(line)){
    // Sixteen. Single leaves tops. Treble? You've still got double four.
    seal=pulse(t,.414,.439,.453)+pulse(t,.574,.594,.611)+pulse(t,.822,.843,.867);
    purse=.75*pulse(t,.356,.405,.433)+.58*pulse(t,.636,.675,.703)+.84*pulse(t,.882,.94,.997);
    dental=hold(t,0,.008,.038,.056)+pulse(t,.191,.221,.253)+pulse(t,.326,.35,.382)
      +.63*pulse(t,.429,.456,.48)+pulse(t,.671,.706,.733)+pulse(t,.861,.89,.918);
  }else if(!reduced&&line&&id==='route'){
    seal=pulse(t,.893,.936,.973);
    purse=.81*pulse(t,.043,.091,.129)+.72*pulse(t,.523,.6,.67)+.56*pulse(t,.812,.858,.916);
    dental=.87*pulse(t,.107,.137,.168)+.68*pulse(t,.175,.21,.239)+.84*pulse(t,.475,.51,.541)
      +.79*pulse(t,.527,.55,.574)+.71*pulse(t,.629,.672,.705)+.68*pulse(t,.933,.971,.99);
  }else if(!reduced&&id==='nine'&&/feet!$/i.test(line)){
    // The laugh opens the vowel. Close twice for the two m sounds
    // in “I'm on my feet”, then put the lower lip against the teeth.
    purse=.52*pulse(t,.688,.715,.75);
    seal=pulse(t,.662,.691,.705)+pulse(t,.721,.746,.771);
    dental=.62*pulse(t,.032,.068,.099)+pulse(t,.782,.812,.841);
  }else if(!reduced&&line&&id==='nine'){
    purse=.44*pulse(t,.622,.642,.669);
    seal=pulse(t,.57,.604,.62)+pulse(t,.625,.644,.66);
    dental=.73*pulse(t,.02,.054,.081)+.79*pulse(t,.671,.699,.732)+.81*pulse(t,.89,.923,.956);
  }else if(!reduced&&line&&id==='reply'){
    seal=hold(t,.369,.399,.422,.447);
    dental=.76*pulse(t,0,.042,.105)+.57*pulse(t,.152,.21,.271)+pulse(t,.428,.461,.521);
  }else if(!reduced&&line){
    const at=line.length*t-.5;
    for(let j=Math.max(0,Math.floor(at)-1);j<Math.min(at+2,line.length);j++){
      const d=Math.abs(at-j);
      if(/[mbp]/i.test(line[j]))seal=Math.max(seal,(1-rise(d,.24,.93))*(1-.61*loud));
      if(/[owu]/i.test(line[j]))purse=Math.max(purse,.8*(1-rise(d,.29,1.67)));
      if(/[fsv]/i.test(line[j]))dental=Math.max(dental,.82*(1-rise(d,.17,1.17)));
    }
    if(/^oh\b/i.test(line))purse=Math.max(purse,hold(t,0,.013,.052,.107));
  }
  const closure=sat(press??Math.max(.35*(1-rise(loud,.024,.22)),seal));
  const ready=Math.max(.59*purse,rise(loud,0,.16));
  const vowel=sat(round??(purse+.047))*(1-closure)*ready*(1-.41*dental);
  const jaw=loud*(.57+.43*loud)*(1-closure)*(1-.77*dental);
  return {jaw,round:vowel,press:closure,dental:dental*loud};
}

function seatedPose(){
  return {height:0,slide:0,turn:0,pitch:0,roll:0,lean:0,glance:0,gaze:0,
    brow:0,squint:0,gasp:0,corners:.04,smirk:0,round:0,press:0,listen:0,point:0,
    mark:0,adjust:0,fist:0,grab:0,pump:0,offer:0,palm:0,shrug:0,down:0,
    write:0,stroke:0,lift:0,row:0,squeeze:0,forward:0,swing:0,arc:0,drop:0,
    lower:0,tick:0,trail:0};
}

// The last two lines of the 121 film share a take. Use seconds relative
// to Des's first consonant, including the holds at either end. The
// audience should see Monty lose his defence, then see him get the joke.
const comebackLead=1.98; // 14.073 to 16.053 on the film clock
const comebackTail=1.563; // through the last 603 ms of room sound

function lastWord(p,t,des){
  if(des){
    // Eyes first. Leave the pencil suspended and let just one eyebrow
    // go up as Monty gets to the word "back".
    const look=rise(t,-1.02,-.897);
    const turn=rise(t,-.947,-.463);
    const doubt=rise(t,-.766,-.338);
    const take=pulse(t,-.532,-.317,-.128);
    const tell=hold(t,-.124,.243,.555,.935);
    const hands=pulse(t,.303,.537,.836);
    const follow=hold(t,.598,.893,1.073,1.386);
    const soften=rise(t,1.277,1.53);
    p.slide=7.1+2.9*turn;
    p.lean=.107-.15*turn+.131*tell+.041*hands;
    p.height=1.3+1.1*turn-1.83*hands;
    p.turn=-.116+.648*turn+.062*tell;
    p.roll=.016-.144*doubt-.023*take+.069*tell;
    p.pitch=-.088+.076*turn+.041*take-.083*hands-.016*tell-.056*follow;
    p.glance=.959*look;
    p.gaze=-.061+.131*look+.04*hands-.292*follow;
    p.blink=pulse(t,-1.133,-1.086,-.983);
    p.squint=.067+.133*doubt-.11*tell+.036*soften;
    p.brow=-.147+.417*doubt-.166*tell+.122*take+.126*hands;
    p.arch=.051+1.567*doubt-.319*tell-.057*follow-.691*soften;
    p.lower=.671-.52*turn+.092*tell;
    p.tick=.13*take+.16*hands;
    p.mark=.17*tell;
    p.corners=-.11-.16*doubt+.363*soften;
    p.smirk=.058+.091*doubt+.298*soften;
    p.press=.43+.175*doubt-.313*soften;
  }else{
    // Offer the result as proof. The palm stays out through "shake".
    // Let the smile fail before the blink. His eyes find Des again
    // before the chin comes up and the grin breaks through.
    const show=hold(t,-1.47,-1.051,.352,.971);
    const ask=hold(t,-1.103,-.662,.467,.916);
    const look=hold(t,-1.174,-1.063,.518,.683);
    const nod=pulse(t,-.799,-.602,-.417);
    const boast=hold(t,-.738,-.336,.274,.55);
    const hit=pulse(t,.351,.574,.85);
    const lose=rise(t,.461,.702);
    const swallow=hold(t,.583,.897,1.035,1.293);
    const admit=rise(t,.995,1.323);
    // The audience gets Des's last word. Monty concedes the joke
    // with one raised cheek and a small breath through closed lips.
    const grin=rise(t,1.132,1.519);
    const catchUp=rise(t,.979,1.108);
    const chuckle=.4*pulse(t,1.21,1.392,1.574);
    p.offer=.917*hold(t,-1.47,-1.051,.427,1.078);
    p.arc=.18*show+.47*nod+.21*boast;
    p.shrug=.32*show+.37*boast+.27*nod;
    p.slide=8.8+4.4*ask-2.1*lose+2.8*admit;
    p.lean=.079-.177*ask+.179*nod+.173*swallow-.106*admit+.111*chuckle;
    p.height=4.1*show+2.7*boast-3.4*nod-4.7*lose+2.95*grin-2.53*chuckle;
    p.turn=.021+.426*ask+.357*admit;
    p.roll=.12*show-.192*ask+.126*hit+.064*swallow-.102*admit;
    p.pitch=.045*show-.077*boast-.135*nod+.061*hit-.174*swallow+.019*admit-.081*chuckle;
    p.glance=.973*look+.94*catchUp;
    p.gaze=.027-.143*look+.094*nod-.397*hold(t,.556,.764,.979,1.092)+.067*chuckle;
    p.blink=pulse(t,.653,.706,.815);
    p.squint=.031+.089*boast+.087*swallow+.166*grin+.064*chuckle;
    p.brow=.712*show+.32*boast-.31*nod+.697*hit+.21*lose+.31*swallow+.421*admit;
    p.arch=-.42*ask+.68*swallow-.59*grin;
    p.corners=.257*show+.482*boast-.204*(lose-admit)+.535*grin;
    p.wince=hold(t,.429,.809,1.043,1.278);
    p.smirk=-.214*ask+.051*swallow-.553*admit+.091*grin;
    p.press=.079+.27*swallow+.108*lose-.141*admit;
    p.round=.068*swallow;
    p.gasp=.228*rise(t,-.417,-.302)*boast+.117*hit+.009*grin+.012*chuckle;
  }
}

// Key the mouth to the short vowels of this exchange. The two b's
// have separate lip contacts with a brief opening between them.
// The reply has a long sh, a short stop, then the open a in "hands".
function lastSyllables(t,des){
  if(des){
    const to=pulse(t,-.016,.048,.128);
    const sh=hold(t,.059,.108,.151,.211);
    const shake=hold(t,.139,.217,.266,.37);
    const hands=hold(t,.369,.514,.562,.749);
    const end=hold(t,.623,.731,.796,.892);
    return {speak:hold(t,-.114,-.014,.811,.961),
      jaw:.342*to+.134*sh+.495*shake+.594*hands+.112*end,
      round:.51*to+.372*sh+.073*hands,press:.19*end};
  }
  const see=hold(t,-1.932,-1.822,-1.651,-1.499);
  const i=pulse(t,-1.462,-1.388,-1.312);
  const told=hold(t,-1.297,-1.192,-1.078,-.965);
  const you=pulse(t,-1.009,-.899,-.825);
  const he=pulse(t,-.897,-.791,-.733);
  const be=pulse(t,-.716,-.671,-.623);
  const back=hold(t,-.621,-.534,-.474,-.32);
  const seal=pulse(t,-.783,-.727,-.684)+pulse(t,-.667,-.619,-.573);
  return {speak:hold(t,-comebackLead,-1.912,-.414,-.297),
    jaw:.411*see+.377*i+.732*told+.419*you+.336*he+.256*be+.826*back,
    round:.72*told+.853*you,press:seal};
}

function comeback(cast,camera,t){
  const phase=sat((t+comebackLead)/(comebackLead+comebackTail));
  const push=rise(t,-1.48,.964);
  const ease=rise(t,.912,1.483);
  camera.fov=18.4-.47*push;
  camera.position.set(559-14*push,54,4.1-5.8*ease);
  camera.lookAt(0,28.6+.98*push,5.8-5.1*ease);
  if(cast[1].seat){
    cast[1].seat.position.set(-61,5,-85);
    cast[1].seat.rotation.y=-.11;
  }
  for(const actor of cast){
    const {des,side,root,spine,head,rig,arms}=actor;
    const p=seatedPose();
    lastWord(p,t,des);
    const {speak,jaw,round,press}=lastSyllables(t,des);
    const breath=sin(2.917*t+(des?.6:-1.17));
    const lean=.094+.81*p.lean+.009*breath;
    const swivel=.134+(des?.32:.268)*p.turn;
    root.position.set(p.forward,(des?-2:3)+p.height+.8*breath,side*((des?94:81)-p.slide));
    spine.rotation.set(side*(.018+.22*p.roll),side*swivel,-lean,'YXZ');
    head.rotation.set(side*(p.roll+.01*breath),side*(.224+p.turn-swivel),
      lean+.016+p.pitch+.009*breath-.033*jaw,'YXZ');
    const seal=mix(p.press,press,speak);
    const vowel=mix(p.round,round,speak);
    rig.press.value=seal;
    rig.arched.value=p.arch;
    rig.animate(p.squint+(1-p.squint)*p.blink,p.brow+.109*jaw,vowel,
      .127*(1-p.glance)-side*.481*p.glance,p.gaze-.084,
      mix(p.gasp,jaw,speak),p.corners*(1-.76*vowel)-.17*seal-.092*jaw,p.smirk);
    rig.nape();
    rig.wince?.(p.wince);
    p.rest=1.6*breath;
    for(const arm of arms){
      const outer=side===arm.side;
      // The watch hand rests on the scorecard. Curl just the open
      // hand as it falls, leaving the other fingertips planted.
      p.wrist=!des&&outer ? .49 : .078+.018*breath;
      p.squeeze=!des&&!outer ? .221*pulse(t,.497,.731,.938) : 0;
      gesture(actor,p,arm,outer);
    }
    // Keep the open shirt off the chest at the top of the shrug.
    const swell=des?breath:.73+.28*breath;
    actor.wardrobe?.(p.height,lean,p.roll,swell,phase,'call',false);
  }
}

function character(actor,active,beat,t,seconds,talk,reduced,id,continuing,duet){
  const {des,side,root,spine,head,rig,arms}=actor;
  const offset=des?0:1.7;
  const p=seatedPose();
  const beat1=pulse(t,0,.117,.27),beat2=pulse(t,.461,.63,.77);
  const inhale=sin(2.76*seconds+offset);
  const jaw=active?talk.jaw:0;
  const comic=beat==='reply'||beat==='nine';
  const tense=beat==='pressure';
  // The two lines share one pose at 1, whatever their reading times.
  const cue=duet?t+(id==='biro'||id==='witnesses'?1:0):0;
  if(reduced){
    p.brow=active?.21:0;p.turn=active?0:.22;p.glance=active?0:.54;
  }else if(duet)duet(p,cue,des);
  else if(comic)chair(p,t,des,beat==='reply');
  else if(beat==='roar'){
    const attack=active?t:t-.053;
    const high=hold(attack,.006,.162,.321,.56);
    const again=pulse(attack,.27,.424,.62);
    const bounce=pulse(attack,.025,.172,.288);
    const retreat=hold(t,.52,.67,.79,.96);
    p.height=(des?14:26)*high+(des?4:11)*bounce+7*again;
    p.lean=.12-.23*high+.21*again-.18*retreat;
    p.slide=9*bounce-12*again-6*retreat;
    p.turn=.07+.59*retreat;
    p.glance=hold(t,.466,.52,.782,.912);
    p.brow=.31+.9*high+.43*again+.56*retreat;
    p.squint=.29*bounce+.15*again;
    p.pitch=.168*bounce-.18*again+.057*retreat;
    p.roll=-.14*high+.2*again+.11*retreat;
    p.corners=.14+.46*high+.25*again;
    p.gasp=.42*high+.26*again;
    p.pump=.62*bounce+.39*high+.41*again;
    p.fist=hold(attack,.013,.157,.39,.63);
    p.grab=des?.72*high:hold(attack,.087,.214,.45,.62);
    p.offer=(active?.91:.14)*retreat;p.shrug=.64*retreat;
  }else if(beat==='miss'){
    const wince=hold(t,.01,.103,.224,.427);
    const release=pulse(t,.26,.38,.55);
    const glance=hold(t,.39,.556,.68,.846);
    p.lean=(active?-.31:-.21)*wince+.15*release;
    p.height=4*wince-7*release;
    p.slide=-6*glance;
    p.pitch=.21*wince-.212*release;
    p.roll=(des?-.07:.17)*wince-.2*glance;
    p.turn=.54*glance-.16*wince;
    p.glance=hold(t,.32,.41,.64,.76);
    p.squint=(des?.52:.93)*wince;
    p.brow=-.69*wince+.87*glance;
    p.corners=-.51*wince-.28*release;
    p.gasp=.29*wince;p.round=.76*wince;
    p.palm=(des?.59:1)*wince;p.shrug=.43*wince+.79*glance;
    p.offer=active?glance:0;
  }else if(tense){
    const draw=hold(t,.013,.268,.761,.972);
    const check=hold(t,.153,.311,.427,.593);
    const brace=hold(t,.405,.741,.882,1);
    p.lean=active?.198*draw+.051*beat1-.038*check:-.141*check+.207*brace;
    p.height=active?-3*draw-4*beat2:2*check-12*brace;
    p.slide=active?7*draw+3*beat1:-7*check-6*brace;
    p.turn=(active?.16:.718)*check;
    p.glance=active?.27*hold(t,.22,.284,.44,.532):hold(t,.102,.177,.37,.465);
    p.pitch=active?-.089*draw+.103*check-.068*beat2:.106*check-.094*brace;
    p.roll=active?.091*draw-.116*check:-.116*check+.053*brace;
    p.squint=active?.128*draw:.217*draw+.17*brace;
    p.brow=active?-.34*draw+.57*check+.49*beat2:.76*check-.71*brace;
    p.corners=active?-.25*draw:-.43*draw;
    p.press=active?0:.79*draw;
    p.listen=active?rise(t,.13,.338)*(leave[id]?1:1-rise(t,.728,.959)):0;
    p.adjust=pulse(t,.287,.39,.486)-.62*pulse(t,.42,.52,.61)+.71*pulse(t,.551,.637,.715);
    p.grab=active?0:.74*brace;
    p.pump=.224*brace;
    if(leave[id]==='match')waitForDouble(p,t,des);
    if(id==='last'||id==='level'){
      p.listen=0;p.grab=0;
      p.turn*=.31;p.glance*=.3;p.squint+=.17*draw;
    }
  }else{
    const explain=beat==='route';
    const follow=hold(t,active?.283:.154,active?.417:.318,.504,.683);
    const nod=pulse(t,.48,.555,.671)+.63*pulse(t,.645,.718,.823);
    p.lean=active?.051+.103*beat1+.063*beat2:-.077*follow+.051*nod;
    p.height=active?beat1*3:-4*nod;
    p.turn=follow*(active?.514:.71);
    p.glance=hold(t,active?.235:.083,active?.34:.17,.476,.579);
    p.gaze=-.08*nod;
    p.pitch=active?.072*beat1-.062*beat2:-.167*nod;
    p.roll=(active?-.072:.122)*follow;
    p.brow=.57*follow+.4*beat1-.26*nod;
    p.squint=active?.061:.24*follow;
    p.corners=active?.19+.12*beat1:.42*nod;
    p.smirk=.18*follow;
    p.offer=active?hold(t,.078,.188,.291,.411):0;
    p.shrug=.51*beat1+.32*follow;
    p.point=active&&explain?hold(t,.446,.575,.79,.983):0;
    p.mark=.86*beat2+.36*pulse(t,.718,.8,.92);
    if(id==='ask'){
      const ask=rise(t,.264,.536);
      p.turn=active?.682*ask:.514*rise(t,.388,.597);
      p.glance=active?rise(t,.226,.321):rise(t,.279,.392);
      p.offer=active?.84*rise(t,.331,.61):0;
      p.lean=active?.084+.069*beat1:-.081*ask;
      p.pitch=active?-.137*beat1+.076*ask:-.099*beat2;
      p.corners=active?.071:-.183*ask;
      p.brow=active?.491*ask-.211*beat1:.36*beat2;
      p.squint=active?.053:.107+.158*ask;
      p.press=active?0:.39*ask;
      if(!des)p.listen=rise(t,.422,.84);
      if(des){
        note(p,t/.419,1-rise(t,.21,.45));
        p.pitch-=.35*(1-rise(t,.091,.302));
        p.gaze=-.48*(1-rise(t,.064,.171));
        p.lean+=.132*(1-rise(t,.19,.426));
      }
    }else if(id==='route'&&des){
      const read=rise(t,.572,.826);
      note(p,(t-.637)/.363,rise(t,.516,.72));
      const consider=1-rise(t,.434,.674);
      // A closed-lip acknowledgement on “single”. The pencil and
      // the downward glance pick up the other route a beat later.
      const nod=pulse(t,.218,.302,.396);
      const smile=hold(t,.158,.314,.453,.614);
      p.turn=.63*consider-.04*nod;
      p.glance=.89*(1-rise(t,.452,.548))+.12*pulse(t,.151,.224,.379);
      p.brow=.36*consider+.34*pulse(t,.105,.207,.313)-.18*nod;
      p.smirk=.19*smile;
      p.press=.47*consider;
      p.corners=.05+.15*consider+.39*smile-.16*read;
      p.pitch=-.025*consider-.184*nod+.034*pulse(t,.395,.437,.522);
      p.roll=-.146*consider+.067*nod;
      p.gaze+=.18*nod;
      p.lower=.35*rise(t,.226,.469);
      p.lean+=.207*read;p.pitch-=.354*read;
      p.gaze-=.54*rise(t,.517,.626);
    }else if(active&&(id==='switch'||id==='double'||id==='option')){
      p.grab=p.offer;p.pump=.76*beat1;p.offer=0;
      p.corners+=.39*beat1;
    }else if(active&&(id==='bust'||id==='odd'||id==='straight'||id==='bail')){
      p.palm=p.offer;p.offer=0;p.corners=-.29*follow;
      p.pitch-=.17*beat2;p.brow-=.64*beat2;
    }
  }
  if(!reduced&&!des&&active&&beat==='route'){
    p.listen=hold(t,.013,.192,.658,.937);
    if(id==='route'){
      const answer=1-rise(t,.497,.684);
      if(continuing)p.listen=1-rise(t,.658,.937);
      const flick=pulse(t,.351,.449,.523);
      p.turn=.48*answer+.119*flick;
      p.glance=1-rise(t,.438,.539);
      p.roll=-.112*answer+.102*flick;
      p.pitch=.096*beat1-.104*flick-.098*beat2;
      p.offer=hold(t,.051,.211,.532,.702);
      p.point=hold(t,.508,.637,.796,.973);
      p.shrug=.43*beat1+.64*flick;
      p.adjust=.66*pulse(t,.164,.237,.312)-.29*pulse(t,.273,.334,.455);
    }
  }
  const pose=leave[id]||(continuing&&enter[id]);
  const join=reduced||!pose?0:leave[id]?rise(t,id==='ask'?.61:.757,.982):1-rise(t,0,.187);
  if(join)link(p,des,pose,join);
  if(!reduced&&beat==='nine'&&t<.064)link(p,des,'match',1-rise(t,0,.064));
  const still=duet?1-rise(Math.abs(1-cue),0,.104):
    beat==='reply'?1-rise(t,0,.115):beat==='nine'?1-hold(t,0,.072,.93,1):join;
  const life=(reduced?0:comic?.32:1)*(1-still);
  const breath=life*inhale;
  const rhythm=life*(active?1:.2)*(sin(seconds*9.43+offset)+.43*sin(seconds*5.31));
  const dip=life*jaw*(des?.038:.061);
  p.rest=life*((des?1.61:2.22)*inhale+1.53*rhythm);
  p.wrist=life*(.04+.028*inhale+.01*rhythm);
  const lean=(reduced?.083:.092)+.81*p.lean+.012*breath+.008*rhythm;
  root.position.set(p.forward,(des?-2:3)+p.height+1.36*breath+rhythm,side*((des?94:81)-p.slide));
  // While the near hand is bearing weight let the head turn farther
  // than the shoulders, to avoid swinging the ribs into the elbow.
  const follow=des?.32:mix(.227,.32,Math.max(p.offer,p.grab,p.point));
  const swivel=.134+follow*p.turn;
  spine.rotation.set(side*(.018+.22*p.roll),side*swivel,-lean,'YXZ');
  // The board is left of the lens. The eyes arrive before the neck on
  // the exchange and then both men pick up the same stage mark.
  const stage=(1-sat(p.glance*1.37))*mix(beat==='nine'?.95*(1-rise(t,.01,.12)):
    tense?.95:beat==='route'?.84:beat==='roar'?.67:beat==='miss'?.84:
    beat==='call'&&!active?.74:0,pose==='wait'||pose==='match'?.95:0,join);
  const yaw=side*(.224+p.turn-swivel+.026*breath)-.153*stage;
  // When marking the card, follow the tip. The upper lids descend
  // with the eyes before the chin follows them down.
  const reading=des?rise(-p.gaze,.13,.475)*p.write:0;
  head.rotation.set(side*(p.roll+.021*breath),yaw,
    lean+.016+p.pitch+.023*rhythm-dip+.034*stage-.09*reading,'YXZ');
  // Keep Monty's eyes open on the shouted vowel and let Des hold
  // eye contact through his reply. Blink in the intervening breaths.
  const first=des?.84:1.48;
  const close=beat==='nine'?Math.abs(t-(des?.286:.561))/.027:
    beat==='reply'?Math.abs(t-(des?.572:.702))/.032:
    Math.abs(((seconds-first+4.23)%4.23)-.08)/.085;
  const blink=(1-smooth(close))*(reduced?0:1-still);
  const iris=mix(side*(.026-.57*p.glance+.053*breath)+.238*stage,.366+.034*p.row-.019*p.stroke,reading);
  p.squint+=.26*reading;
  let aperture=beat==='roar'||beat==='nine'?1:des?.81:.9;
  if(!reduced){
    if(beat==='nine')aperture=.796+.17*pulse(t,.343,.418,.501);
    else if(beat==='reply')aperture=.625;
    else if(id==='route')aperture=.715;
  }
  const open=active?jaw*aperture:sat(p.gasp);
  const speaking=active?1-still*(1-rise(jaw,.01,.21)):0;
  const round=mix(sat(p.round),talk.round,speaking);
  const press=mix(sat(.117+p.press-.31*p.gasp),talk.press,speaking);
  rig.press.value=press;
  rig.arched.value=side*(.77*p.smirk+.51*p.glance+.116*rhythm+.235*p.brow);
  rig.animate(p.squint+(1-p.squint)*blink,p.brow+.21*jaw+.074*breath,
    round,iris,p.gaze-.076+.022*rhythm+.12*stage,open,
    p.corners*(1-.81*round)-.22*press+(active?.17*talk.dental-.154*jaw:0),p.smirk);
  rig.nape();
  rig.wince?.(0);
  for(const arm of arms)gesture(actor,p,arm,side===arm.side);
  actor.wardrobe?.(p.height,lean,p.roll,breath,t,beat,reduced);
}

export function direct(cast,camera,speaker,beat,time,duration,mouth,reduced,id='',continuing=false,line='',round,press,voiced=true,riseAt=0){
  if(!reduced&&(id==='backTold'||id==='backHands')){
    return comeback(cast,camera,id==='backTold'?time-comebackLead:time);
  }
  const span=Math.max(.15,duration);
  const answer=beat==='reply',nine=beat==='nine',roar=beat==='roar';
  const duet=reduced||typeof id!=='string'?null:id==='biro'||id.startsWith('ink')?scorecard:
    id==='witnesses'||id.startsWith('stolen')?witnesses:null;
  // Stay on the pair after the final syllable.
  // Stretch only the performance clock, never the words or lip contacts.
  const word=sat(time/span);
  // In the final, the director stays with the player first. Monty
  // pushes away from the desk on the cut back to the box. The body
  // catches up by the reply while the recorded mouth stays in sync.
  const start=nine?Math.min(.49*span,riseAt):0;
  const u=sat((time-start)/(span-start));
  const t=answer?.59*word+.41*sat((time-span)/replyHold):u*(1-start/span*(1-u));
  let wide=0,raise=0,dolly=0,pan=0;
  if(!reduced){
    if(nine||answer){
      // Follow Monty up but keep the desktop in the two-shot. Pull
      // back along the lens axis so the gallery keeps its framing.
      const high=answer?1-rise(t,.711,1):rise(t,.048,.212);
      wide=6.81*high;raise=51*high;dolly=62*high;
      pan=answer?4*pulse(t,.072,.416,.843):-11*hold(t,.055,.242,.566,.918);
    }else if(duet===scorecard){
      // Keep both scorecards above the name straps, even on a phone.
      wide=2.08;raise=-6.4;
    }else if(roar&&!duet){
      const lift=hold(t,0,.172,.388,.631);
      wide=3.6*lift;raise=15.6*lift;
    }
  }
  if(cast[1].seat){
    const move=reduced||(!nine&&!answer)?0:answer?1-rise(t,.722,.962):rise(t,.044,.242);
    cast[1].seat.position.set(-61-18*move,5,-85+23*move);
    cast[1].seat.rotation.y=-.11+.297*move;
  }
  const talk=speech(id,line,word,mouth,round,press,reduced,voiced);
  for(const actor of cast)character(actor,actor.des===(speaker==='des'),beat,t,time,talk,reduced,id,continuing,duet);
  // Hold the countershot on the other caller's eyes. The pupils take
  // up the difference as both heads move independently through the laugh.
  if(!reduced&&(nine||answer)){
    const look=[nine?rise(t,.165,.4):1-rise(t,.53,.72),
      nine?rise(t,.72,.876):1-rise(t,.44,.65)];
    for(let i=0;i<2;i++){
      const {head,rig}=cast[i],partner=cast[1-i];
      const target=partner.head.localToWorld(vec(26,partner.rig.eyeY,0));
      const ray=head.worldToLocal(target).sub(vec(26,rig.eyeY,0)).normalize();
      rig.track(ray,(i?.22:.33)*look[i]);
    }
  }
  const lead=speaker==='des'?1:-1;
  const focus=reduced||nine||answer||roar||duet?0:hold(t,0,.324,.78,1);
  camera.fov=22.35+wide-.31*focus;
  camera.position.set(565+dolly,48+.88*raise+1.4*focus,lead*9*focus+pan);
  camera.lookAt(0,-6.5+raise+focus,lead*4*focus+.74*pan);
}
