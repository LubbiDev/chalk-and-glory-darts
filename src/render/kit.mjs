import * as T from '../../vendor/three/three.module.min.mjs?v=124';
import {rivalKit} from '../game/rival-kit.mjs?v=124';
import {rivalDartGeometry} from './rival-dart.mjs?v=124';

// All three darts, the in-flight model and the darts in the replay
// share one geometry. Switch the complete set only at a visit boundary.
export function visitDart(id,visit=1,reversePrint=false){
  let kit=rivalKit(id,visit);
  if(!kit)return null;
  const geometry=rivalDartGeometry(kit,{reversePrint});
  function setFlight(number=1){
    if(id!=='kit')return;
    const next=rivalKit(id,number);
    if(next.flight.colour===kit.flight.colour)return;
    kit=next;
    // Only the ground changes. Keep the foil illustration, point,
    // grip and stem, along with the actor's existing GPU buffers.
    const tint=new T.Color(kit.flight.colour);
    const {color,finish,section}=geometry.attributes;
    for(let i=0;i<color.count;i++){
      if(section.getX(i)===3&&finish.getZ(i)!==-9.25)color.setXYZ(i,tint.r,tint.g,tint.b);
    }
    color.needsUpdate=true;
  }
  return {geometry,setFlight};
}

// Same four-stroke profile as the flight in the throwing view. In the side
// camera the point runs along the local X axis through the pinch.
export function matchDart({part},colour,offset=[0,0,0],pitch=0,yaw=0){
  const [x,y,z]=offset;
  const axis=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,yaw,pitch,'YXZ'));
  // Keep the machining and foil in local coordinates. They follow
  // the flight when a player turns the barrel or changes hands.
  function add(geo,c,finish,turn=0){
    const p=geo.getAttribute('position'),uv=new Float32Array(3*p.count);
    for(let i=0;i<p.count;i++){
      uv[3*i]=p.getX(i);
      uv[3*i+1]=p.getY(i);
      uv[3*i+2]=finish;
    }
    geo.setAttribute('finish',new T.BufferAttribute(uv,3));
    if(turn)geo.rotateX(turn);
    geo.applyMatrix4(axis);
    part(geo,c,x,y,z);
  }
  // One continuous profile for each machined part. The sides of each
  // grip cut catch and lose the same light as the nose when it turns.
  function turned(c,profile,surface=-7,n=20){
    const rings=profile.map(([x,r])=>new T.Vector2(r,x));
    add(new T.LatheGeometry(rings,n).rotateZ(-Math.PI/2),c,surface);
  }
  const steel='#a4a5aa',charcoal='#191d2c',silver='#c1c2c4';
  turned(charcoal,[[-26,0],[-26,.92],[-17.6,.817],[-16.85,.807],[-11.4,.742],[-10,.724]],-8);
  turned(silver,[[-17.47,.81],[-17.43,.845],[-17.09,.845],[-17.04,.80]]);
  turned(steel,[[-11.4,.695],[-11.31,.79],[-10.66,.81],[-10.62,.77],[-10.46,.77],[-10.38,.81],
    [-10.14,.82],[-9.57,1.01],[-8.66,1.109],[-8,1.12]]);
  // Keep a thin band of team colour in two recessed cuts.
  const grip=[[-8.05,1.12]];
  for(let j=-8;j<8;j++){
    const r=1.25+.10*Math.sin(j*.32),root=r-.13;
    grip.push([j+.056,root],[j+.422,root],[j+.493,r-.045],[j+.53,r],[j+1,r],[j+1.016,r-.044]);
    if(j===-6||j===5)turned(colour,[[j+.045,root],[j+.078,root+.016],[j+.252,root+.016],[j+.28,root]],-8);
  }
  grip.push([8.04,1.255],[8.38,1.21],[8.94,1.082],[9.68,.805],[9.98,.63],[10.045,.477],[10.045,.42]);
  turned(silver,grip,-7,20);
  // Reflect the room right down to the slightly dulled last millimetres.
  turned(steel,[[10,.441],[10.15,.428],[19.31,.362],[20.37,.336],[20.83,.29],[21,.255],[21,0]],-7,24);
  for(let j=0;j<4;j++){
    const f=new T.Shape();
    f.moveTo(-17.4,.18);
    f.lineTo(-20.5,4.77);
    f.quadraticCurveTo(-24.92,6.34,-30.65,5.71);
    f.lineTo(-33,.91);f.lineTo(-33,.18);
    f.closePath();
    const turn=(j+.35)*Math.PI*.5;
    const wing=new T.ExtrudeGeometry(f,{depth:.12,bevelEnabled:false,curveSegments:7});
    add(wing,colour,-9,turn);
  }
}
