import * as T from '../../vendor/three/three.module.min.mjs?v=176';
import { tailoring } from './trousers.mjs?v=176';
import { walkOn } from './walk-on.mjs?v=176';
const {cos,sin,PI}=Math;
const sat=x=>Math.max(0,Math.min(1,x));
const ease=t=>{t=sat(t);return t*t*(3-2*t);};
const mix=(a,b,k)=>a+(b-a)*k;
const v=(...a)=>new T.Vector3(...a);

// A shoe rolls around a planted heel, rests flat, then raises its heel
// about the ball. The foot target is the ankle, not the bottom of the shoe.
function contact(x,z,angle,roll,lift=0){
  // Find the low point on the curved sole, including the upturned toe.
  const pivot=Math.min(45,29-128*Math.tan(roll)/3.7);
  const edge=3.7*sat((pivot-29)/16)**2;
  const arc=roll<0&&(45.8-pivot)*Math.tan(roll)<edge-3.7;
  const lever=roll<0?(arc?45.8:pivot):-16;
  const radius=21-(arc?3.7:edge);
  const fore=roll<0?29:lever;
  const along=fore*(1-cos(roll))-radius*sin(roll);
  return [v(x+along*cos(angle),lift+radius*cos(roll)-21-lever*sin(roll),z-along*sin(angle)),angle,roll];
}

export function approach(f,beat,marks,stance){
  const {stride,hip}=f;
  const step=i=>i===3?19:-18+(i-2)*stride;
  const u=sat(beat-2);
  // Decelerate through the last step. Neither of the planted shoes
  // follows the torso forward as the weight settles between them.
  const start=step(2)-.5*stride;
  const shift=beat<=2?start+(beat-2)*stride:start*(1-ease(u))+u*(1-u)**2*stride;
  const feet=[-1,1].map(side=>{
    const i=Math.floor((beat+(side>0?1:0))/2)*2-(side>0?1:0);
    const t=beat-i,done=i>=2;
    const flight=done?0:sat((t-1.19)/.81);
    const toe=(done?0:ease((t-.81)/.53))*(1-ease((t-1.33)/.49));
    const heel=(1-ease(t/.21))+ease((t-1.78)/.22);
    // The incoming player has a short first step and comes in on a
    // curve. The shoe rolls on the floor at each mark. Only during
    // the swing can it change its mark or turn across the oche.
    if(marks){
      const from=marks[i+2],to=done?from:marks[i+4],w=ease(flight);
      const rock=(.173*heel-.474*toe)*ease((beat+.87)/.26);
      const pitch=done?from[3]:i<0?rock:mix(rock,to[3],w);
      return contact(mix(from[0],to[0],w)-shift,mix(from[1],to[1],w)+side*3*sin(PI*flight),
        mix(from[2],to[2],w),pitch,13.7*sin(PI*flight)**2);
    }
    const final=done?1:i>=0?ease(flight):0;
    const end=stance?.[side>0?1:0];
    const x=mix(step(i),step(i+2),ease(flight))+final*(end?.[0]??0);
    const z=mix(side*.675*hip,end?.[1]??side*hip*1.2,final)+side*2.5*sin(PI*flight);
    const angle=mix(-side*.076,end?.[2]??-side*.284,final);
    return contact(x-shift,z,angle,.173*heel-.474*toe,13.7*sin(PI*flight)**2);
  });
  return {shift,feet};
}
export function posture(frame,spine,body,head,p,sculpt,style){
  const fit=p.fit;
  const pelvis=new T.Group();
  frame.add(pelvis);
  const suit=tailoring(frame,pelvis,p,sculpt);
  const hip=v(),hipLocal=v();
  const cloth=skinCoat(body,head,spine);
  function pelvisLevel(feet,offset,roll,turn,pitch,softness){
    pelvis.rotation.set(roll,turn,pitch,'YXZ');
    pelvis.position.set(offset.x,-110,offset.z);
    // Choose the highest pelvis that still reaches both points. The
    // unlocked supporting knee prevents a pop at the top of the stride.
    let y=2;
    for(let i=0;i<feet.length;i++){
      const point=feet[i][0];
      hipLocal.copy(suit.feet[i].hip);hipLocal.y+=110;
      hip.copy(hipLocal).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      const dx=point.x-hip.x,dz=point.z-hip.z;
      const length=fit.leg-softness;
      y=Math.min(y,point.y-124-fit.leg+Math.sqrt(Math.max(0,length*length-dx*dx-dz*dz))-hip.y);
    }
    return y;
  }
  function balance(feet,offset,roll,turn,pitch,softness,visible){
    const y=pelvisLevel(feet,offset,roll,turn,pitch,softness);
    frame.position.y=y;
    for(const [pt] of feet)pt.y-=y+124+fit.leg;
    suit.pose(feet,visible);
    cloth(suit.hipMap,(spine.position.y+110)*.9);
  }
  // The welt projects a fraction beyond the leather, particularly on
  // running shoes. Use the actual shoe at the two planted angles so the
  // following foot comes to rest on this side of the raised oche as well.
  const last=(leg,yaw)=>{
    const points=leg.foot.geometry.attributes.position,c=cos(yaw),s=sin(yaw);
    let edge=0;
    for(let i=0;i<points.count;i++){
      if(points.getY(i)>-11)continue;
      edge=Math.max(edge,c*points.getX(i)+s*points.getZ(i));
    }
    return 46.34-edge;
  };
  const landing=last(suit.feet[0],.078);
  const front=style.turn/32;
  const turn=.39+.33*front;
  // Plant the leading foot side-on. The back leg provides support
  // with its heel just clear. Keep pressure forward through release.
  const toe=style.toe??(.91+.36*front);
  const anchorX=last(suit.feet[1],-toe);
  const planted=()=>contact(anchorX,19,-toe,0);
  const anchor=-78.2-7.6*front;
  // A direct seek may begin during a step. Launch from the planted pose.
  const rearContact=()=>contact(anchor,-32,.16-.41*front,-.274);
  const launchLevel=pelvisLevel([rearContact(),planted()],v(1.31,0,3.91),-.044,turn,.019,.32);
  // Stage x, z, yaw and final pitch. The first pair are the waiting
  // stance. The last pair match the back toe and leading sole at address.
  const {stride:length,hip:width}=fit;
  const marks=[
    [-18-3.52*length,99-.81*width,.41,0],[-18-3*length,99+.76*width,.25,0],
    [-18-2*length,64-.95*width,.41,0],[-18-length,24+.95*width,.17,0],
    [anchor,-32,.16-.41*front,-.274],[anchorX,19,-toe,0]
  ];
  // Turn the leading toe during the final swing. Both soles are
  // still flat for the salute, a short step shy of the match stance.
  const leadX=style.toe?last(suit.feet[1],-.63*toe)-19:0;
  // The entrance ends on a personal mark. A square, broad plant for
  // the larger builds, an easy open toe for a showier stride, a narrower
  // step for the buttoned-up players. Only the swinging foot travels.
  // The match approach still lands on the exact release marks above.
  const open=style.type==='kick'||style.type==='lob',quick=style.type==='fast';
  const brace=fit.heavy||p.id==='riff',neat=style.type==='hold'||style.type==='check';
  const spread=width*(brace?1.57:quick?1.68:open?1.36:neat?1.06:1.29);
  const stepBack=length*(brace?.25:quick?.46:open?.34:neat?.24:.45);
  const angle=style.toe?.63:open?.78:neat?.48:.61;
  const salute=[[-stepBack,-spread-3,open?.29:.17-.23*front],
    [leadX+(style.toe?0:brace?-9:quick?3:neat?-6:0),spread-2,-angle*toe]];
  function walk(beat,idle,settle,reduced,address=false,arrive=false){
    const path=address?marks:null,stance=arrive?salute:null;
    const {shift,feet}=approach(fit,beat,path,stance);
    const move=1-ease((beat-2.18)/.82);
    const fall=sin(PI*beat),stride=cos(PI*beat);
    const catchUp=sin(settle*8)*Math.exp(-settle*3.22);
    // Move the weight over the planted foot and counter-rotate the hips.
    // Never shift a contact point to vary the walk.
    const {turn,rock,timing}=walkOn(p.id,style.type);
    // Let the free shoe pass earlier or later only while off the floor.
    // Express its ankle in the original frame. Heel strike, toe-off,
    // supporting foot and progress down the carpet all stay on time.
    const step=Math.floor(beat),phase=beat-step;
    // The handover camera also uses negative beats before the walk.
    if(timing&&step>=0&&step<3&&phase>.25&&phase<.91){
      const swing=approach(fit,beat+timing*sin(PI*(phase-.25)/.66)**2,path,stance);
      const next=1-step%2;
      feet[next]=swing.feet[next];
      feet[next][0].x+=swing.shift-shift;
    }
    // At the change of throw, land each shoe in its throwing stance.
    // Ease into the hip and torso pose set by throwWeight as the
    // leading foot comes down. Earlier contacts stay fixed.
    const set=address?ease((beat-1.95)/1.05):0;
    if(address){
      // Undo the root turn in the leg targets. Otherwise a shoe
      // drifts with the body while its sole is still on the carpet.
      const c=cos(address.yaw),s=sin(address.yaw);
      for(const shoe of feet){
        const pt=shoe[0],z=pt.z-address.side;
        pt.set(c*pt.x-s*z,pt.y,s*pt.x+c*z);
        shoe[1]-=address.yaw;
      }
    }
    const sway=-5.6*fall*move*rock+(1-move)*(4.2+idle*1.32+3.17*catchUp);
    const bias=-4.7*move+1.6*catchUp;
    const tilt=.047*fall*move*rock+(1-move)*(.016+.012*idle);
    const yaw=-.093*stride*move*turn+(1-move)*(.226+.012*idle);
    const pitch=.023+.011*idle;
    frame.position.set(shift,0,address?address.side*frame.scale.z:0);
    frame.rotation.set(0,address?address.yaw*frame.scale.z:0,0);
    const s=spine.position;
    s.set(mix(bias,s.x,set),mix(-110+.48*idle,s.y,set),mix(sway*.87,s.z,set));
    spine.rotation.z+=.013*stride*move;
    spine.rotation.x-=.026*fall*move*rock;
    const offset=v(bias,0,sway).lerp(pelvis.position,set),r=pelvis.rotation;
    const soft=.35+move*.71*rock+(reduced?0:.28*idle);
    balance(feet,offset,mix(tilt,r.x,set),mix(yaw,r.y,set),mix(pitch,r.z,set),mix(soft,.32,set),true);
  }
  function throwWeight(wave,draw,wide,finish=0,save=false){
    const lead=planted();
    // After the last flight, transfer weight to the planted foot.
    // The back heel rises before the knee comes through.
    const weight=ease((finish-.238)/.564);
    const step=sat((finish-.33)/.469);
    const pass=ease(step),flight=sin(PI*step)**2;
    const x=mix(anchor,landing,pass),z=-32-3*flight,angle=mix(.16-.41*front,.078,pass);
    const roll=-.274-.22*flight+.274*ease((step-.63)/.37);
    const rear=contact(x,z,angle,roll,11*flight);
    const shift=28*weight;
    const bias=1.31+.24*wave+shift;
    const sway=3.91+.32*wave+7.24*weight-4.11*pass;
    spine.position.x=style.reach*(1-weight)+shift;spine.position.z=7.24*weight-4.11*pass;
    const feet=[rear,lead],offset=v(bias,0,sway),tilt=-.044-.012*draw+.022*weight;
    const yaw=turn-.23*pass,soft=.32+1.1*flight;
    if(!save)return balance(feet,offset,tilt,yaw,.019,soft,wide);
    // The review takes just the skeleton. Skip the extra trouser
    // and shirt deformation when collecting the mark on a seek.
    frame.position.y=pelvisLevel(feet,offset,tilt,yaw,.019,soft);
    return {rear:[x,z,angle,roll,11*flight],side:frame.position.z,
      pelvis:pelvis.position.clone(),rotation:pelvis.rotation.clone(),
      spine:spine.position.clone(),soft};
  }
  function celebrate(turn,wide,from,time){
    const pulse=frame.position.y;
    const angle=frame.rotation.y;
    const roll=spine.rotation.x;
    const heel=sat(pulse*.083);
    const rear=contact(-31,-28,.17,-.28*heel);
    const lead=contact(18,28,-.29,-.25*heel);
    const sway=3.6+1.71*turn+roll*16;
    spine.position.set(0,-110+Math.min(1.8,pulse*.27),sway*.45);
    const offset=v(-2,0,sway),yaw=angle+.13+.16*turn,soft=.46-Math.min(0,pulse*.58);
    if(!from)return balance([rear,lead],offset,.022,yaw,.018,soft,wide);
    // The back shoe is already off the carpet. Land it first, then
    // turn the front toe on a small step. Keep each planted mark
    // stationary in room coordinates while the torso turns above it.
    const take=ease(time/.37),back=ease(time/.186),pivot=sat((time-.186)/.184);
    const sign=frame.scale.z,end=sign*angle,start=sign*from.side,now=end*take;
    frame.position.z=from.side*(1-take);frame.rotation.y=angle*take;
    function step([x,z,a,r,h],tx,tz,ta,tr,w,lift){
      const X=mix(x,tx*cos(end)+tz*sin(end),w);
      const Z=mix(z+start,tz*cos(end)-tx*sin(end),w)-start*(1-take);
      return contact(X*cos(now)-Z*sin(now),Z*cos(now)+X*sin(now),
        mix(a,ta+end,w)-now,mix(r,tr,w),h*(1-w)+lift);
    }
    const land=step(from.rear,-31,-28,.17,-.28*heel*take,back,0);
    const open=step([anchorX,19,-toe,0,0],
      18,28,-.29,-.25*heel,ease(pivot),6*sin(PI*pivot)**2);
    const r=from.rotation;
    spine.position.lerp(from.spine,1-take);
    balance([land,open],offset.lerp(from.pelvis,1-take),mix(r.x,.022,take),
      mix(r.y,yaw,take),mix(r.z,.018,take),mix(from.soft,soft,take),wide);
  }
  return {walk,throwWeight,celebrate,suit,pelvis,launchLevel};
}


// Blend the upper body and pelvis across the lumbar spine. Buttons,
// placket, the pocket chain and printed fabric use the same coordinates.
// The upper neck follows the skull while the neck opening stays put.
function skinCoat(body,head,spine){
  const geo=body.geometry;
  const pos=geo.attributes.position,normal=geo.attributes.normal;
  const rest=pos.array.slice(),direction=normal.array.slice();
  const low=[],high=[];
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),r=Math.hypot(pos.getX(i)+3,pos.getZ(i));
    if(y< -1){
      const w=ease((-y-13)/82);
      const breath=Math.sin(sat(-y/83)*Math.PI);
      const x=pos.getX(i),z=pos.getZ(i);
      low.push([i,w,x*.019*breath,.61*breath,z*.009*breath]);
    }
    else if(y>17&&r<24&&geo.attributes.finish.getZ(i)<-1.5)high.push([i,ease((y-17)/27)]);
  }
  pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
  const inv=new T.Matrix4(),neck=new T.Matrix4();
  const point=v(),to=v();
  function apply(map,list,breath){
    for(const [i,w,dx,dy,dz] of list){
      point.fromArray(rest,i*3);
      if(breath){
        point.x+=dx*breath;point.y+=dy*breath;point.z+=dz*breath;
      }
      point.lerp(to.copy(point).applyMatrix4(map),w);
      pos.setXYZ(i,point.x,point.y,point.z);
      point.fromArray(direction,i*3);
      point.lerp(to.copy(point).transformDirection(map),w).normalize();
      normal.setXYZ(i,point.x,point.y,point.z);
    }
  }
  return function(hips,breathing){
    spine.updateMatrix();body.updateMatrix();
    inv.multiplyMatrices(spine.matrix,body.matrix).invert().multiply(hips);
    apply(inv,low,breathing);
    neck.makeRotationFromQuaternion(head.quaternion);
    neck.setPosition(point.copy(head.position).negate().applyQuaternion(head.quaternion).add(head.position));
    apply(neck,high);
    for(const press of body.userData.shoulderCloth||[])press(true);
    pos.needsUpdate=normal.needsUpdate=true;
  };
}
