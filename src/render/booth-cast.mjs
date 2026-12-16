// Des and Monty have independent portrait fits on the player animation
// cage. The set's +X is towards the lens and +Z is screen left.
import * as T from '../../vendor/three/three.module.min.mjs?v=152';
import {group,sculpt,makeArm} from './players.mjs?v=152';
import {modelFace} from './face.mjs?v=152';
import {fitFor} from './fit.mjs?v=152';
import {poseNormals} from './form.mjs?v=152';
import {studioHem} from './drape.mjs?v=152';
import {studioDress} from './tailor.mjs?v=152';
import {sweep} from './groom.mjs?v=152';
import {hair} from './booth-groom.mjs?v=152';
import {boothFaces} from './booth-fits.mjs?v=152';

const {cos,sin,PI}=Math;
const ease=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const pulse=(x,w)=>Math.exp(-((x/w)**2));
const vec=(...p)=>new T.Vector3(...p);
const ink='#101524',black='#070914',gold='#fcc756';
const steps=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));

// The broad low brow line leaves room for each eyebrow to rise independently.
function spectacles(head,{line,oval}){
  const corners=x=>Math.sign(x)*Math.abs(x)**.71;
  const pos=[],tris=[],uv=[];
  for(const s of [1,-1]){
    function at(t,r=1,d=0){
      const a=2*PI*t;
      const z=12.83+r*10.55*corners(cos(a));
      return [34-.326*z+1.01*(1-r*r)+d,30.14+6.6*corners(sin(a))*r+.061*(z-12),s*z];
    }
    line('#bb9255',.71,...steps(32,t=>at(t)));
    line('#21141b',1.02,...steps(17,t=>at(-.008+.528*t,1,.11)));
    line('#654439',.46,...steps(12,t=>at(.03+.421*t,1.07,.98)));
    line(ink,1.08,at(.052),[23,34.1,s*25.6],[14,34.2,s*28.36],[3,32.2,s*30]);
    oval(gold,27.2,34.08,s*23.36,.82,.73,.8);
    for(let j=0;j<=6;j++)for(let i=0;i<=32;i++){
      const k=pos.length/3;
      const t=i/32,r=j/6;pos.push(...at(t,r));uv.push(cos(2*PI*t)*r*s,sin(2*PI*t)*r);
      if(i&&j)tris.push(k-34,k-1,k,k-34,k,k-33);
    }
  }
  line(gold,.98,[33.4,31.5,-2.7],[34,33,0],[33.4,31.5,2.7]);
  const glass=new T.BufferGeometry();
  glass.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  glass.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  glass.setIndex(tris);glass.computeVertexNormals();
  const lens=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      varying vec2 samplePt;
      varying vec3 reflected;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        samplePt=uv;
        reflected=reflect(normalize(p.xyz),normalize(normalMatrix*normal));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 samplePt;
      varying vec3 reflected;
      void main(){
        float stroke=reflected.x+.55*reflected.y;
        float bar=1.-smoothstep(.02,.108,abs(stroke+.77));
        float strip=1.-smoothstep(.003,.029,abs(stroke+.6));
        float glare=.16*bar+.1*strip+.13*smoothstep(.87,1.,length(samplePt));
        gl_FragColor=vec4(vec3(.58,.87,1.),.022+glare);
      }`});
  lens.forceSinglePass=true;head.add(new T.Mesh(glass,lens));
}

function headset({part,line,oval,loop},s){
  const metal='#747583',navy='#22293a';
  const arch=[[-2,32,35],[-1,53,34],[-2,69,23],[-2,75,0],[-2,69,-23],[-1,53,-34],[-2,32,-35]];
  sweep(part,ink,arch,3.3,5.1,{up:[1,0,0],root:1,tip:1,steps:33,type:0});
  for(const x of [1.3,3.2])line(x===3.2?metal:gold,.52,...arch.map(([f,y,z])=>[x,y+1,z]));
  for(const d of [1,-1]){
    // Double cushion, satin mount, yoke with a pair of pivot studs.
    oval(black,-1,26,d*29,13.77,17.6,6.86,.09);
    oval(navy,-1,26,d*33,13.91,17.52,5,.09);
    oval(ink,-1.7,26,d*36,12.65,15.37,5.7,.09);
    oval('#344352',-1.7,26,d*39,10.33,12.87,3.9,.09);
    loop(gold,-1.45,26,d*41.45,8.43,.59);
    oval(black,-1.6,26,d*41.13,8.43,8.96,2.55);
    loop(metal,-1.59,26,d*43,5.41,.42);
    oval('#a7262c',-1.65,26,d*43.55,3.05,3.05,.59);
    line('#37303b',1.94,[0,48,d*35],[1,41,d*37],[8,35,d*39],[9,29,d*38]);
    line('#acabb2',.48,[1.5,48,d*35],[2.2,41,d*37],[9.6,35,d*39],[10.7,29,d*38]);
    oval(gold,9,28,d*38.63,2.3,2.6,2.59);
    oval(black,10.65,28,d*39,1.29,1.54,1.42);
  }
  // Des turns further across the desk. Set his boom just below the cheek
  // so the windscreen stays beside his mouth even in profile.
  const [mx,my,mz]=s>0?[26.8,6.2,26.4]:[39.59,8.31,18.39];
  const boom=[[5,18,39],[16,11,36],s>0?[20,7,34.4]:[27,6.4,31],
    [mx-3.19,my-1.21,mz+5.61],[mx-.09,my+.29,mz-.99]];
  line(ink,1.08,...boom.map(([x,y,z])=>[x,y,z*s]));
  line('#93929b',.32,...boom.map(([x,y,z])=>[x+.69,y+.59,z*s]));
  oval(ink,6,17,s*39,3.1,3,2.5);
  oval(gold,7,17,s*41,1.4,1.4,.89);
  oval(metal,mx-2.31,my-.64,(mz+4.51)*s,1.54,1.53,2.67,.03,-.41*s);
  oval('#111224',mx,my,s*mz,3.11,3.32,5.16,.07,-.41*s,-.19*s);
}

export function announcer(scene,atlas,des){
  const id=des?'des':'monty',side=des?1:-1;
  const shape=boothFaces[id], [u,v,du,dv]=shape.uv;
  // Both images share a single GPU upload, with independent landmarks.
  const p={id,full:!des,female:false,width:des?1.045:1.145,has:k=>k==='crop',
    skin:des?'#995032':'#f5a076',hair:des?'#39333c':'#af410d',trim:gold,
    cloth:des?'#182035':'#144038',sleeve:des?'#172139':'#eccda9',
    pants:des?'#1c2333':'#282030',
    paint:{map:atlas.map,amount:atlas.amount,cell:{value:new T.Vector3(0,0,1)}},
    scan:{...shape,uv:[u*.5+(des?0:.5),v,du*.5,dv]},
    sculpt:{width:des?.97:1.067,length:des?1.03:.96,jaw:des?.23:.59,
      nose:des?.9:1.09,smile:.15,age:des?.71:.36,iris:des?0x955020:0x6b9d80}};
  p.fit=fitFor(p);p.fit.crown=des?.862:.853;p.fit.chin=des?26.77:26.58;
  const root=group(scene),spine=group(root,0,-101,0);
  const body=sculpt(spine,0,101,0,parts=>studioDress(parts,p));
  body.material.roughness=.714;
  const head=group(body,des?6.9:7.1,p.fit.chin,0),rig=modelFace(head,p);
  const hairpiece=sculpt(head,0,0,0,parts=>hair(parts,p,rig,des));
  const cans=sculpt(head,0,0,0,parts=>{
    headset(parts,side);
    if(des)spectacles(head,parts);
  });
  // The full sleeves stop at the wrist on Des and below the elbow on Monty.
  const armData={...p,skin:des?'#874930':'#e7976c'};
  const arms=[side,-side].map(s=>makeArm(body,armData,s,gold));
  for(const a of arms)if(a.dart)a.dart.visible=false;
  prepareVoice(rig,des);
  for(const mesh of [body,rig.face,hairpiece,cans])mesh.castShadow=mesh.receiveShadow=true;
  for(const a of arms)a.upper.traverse(o=>{
    if(o.isMesh){o.receiveShadow=true;o.castShadow=o===a.hand;}
  });
  const dress=coatFront(body,des,arms,p.fit.shoulder);
  return {des,side,root,spine,body,head,rig,arms,wardrobe:des?dress:balance(body,arms,p.fit,dress)};
}

// Vertical component of the upper arm's forward axis.
const armLift=({upper:{quaternion:q}})=>ease(.94+2*(q.x*q.y+q.w*q.z));

// Let the fronts ease between the breathing chest and the two shoulders.
// Keep Des's silk fixed at the knot and tie bar, with one free span.
function coatFront(body,des,arms,shoulder){
  const hem=studioHem(body,des);
  const {position,finish}=body.geometry.attributes;
  const pos=position.array;
  const centre=[],sides=[],tie=[];
  for(let k=0;k<pos.length;k+=3){
    const x=pos[k],h=pos[k+1],z=pos[k+2],w=Math.abs(z);
    if(h< -61||h>14||x<14||w>shoulder*.72)continue;
    const weight=ease((h+61)/23)*ease((14-h)/21)*ease((x-14)/12)*ease((shoulder*.72-w)/15);
    const side=weight*ease(.5+z/39);
    // drape.shoulder resets its outer panels every pose. Only the
    // inner panels need a stored rest position for the next frame.
    if(w>shoulder*.39)sides.push(k,weight,side);
    else centre.push(k,x,h,weight,side);
    if(des&&w<6&&h> -15&&h<9){
      const style=finish.getZ(k/3);
      if(style===25||style===0)tie.push(k,z,ease((h+15)/9)*ease((9-h)/8));
    }
  }
  const panel=new Float32Array(centre),edge=new Float32Array(sides),silk=new Float32Array(tie);
  return (height,lean,roll,breath,t,beat,reduced)=>{
    // The match-dart hold and the first frame of the reaction coincide.
    if(!t&&beat==='nine')beat='pressure';
    hem(height,lean,roll,breath,t,beat,reduced);
    const right=armLift(arms[des?0:1]),left=armLift(arms[des?1:0]);
    const wave=beat==='nine'?-.96*pulse(t-.145,.056)+1.1*pulse(t-.246,.062):
      beat==='reply'?.68*sin((t-.61)*5*PI)*ease((t-.54)/.15)*ease((1-t)/.14):0;
    const lag=reduced?0:wave*(des?.42:1);
    const swell=.61*breath+.58*left+.41*lag,rise=.54*breath+1.48*left+lag;
    const dx=.58*(right-left),dh=1.48*(right-left);
    for(let i=0;i<panel.length;i+=5){
      const k=panel[i],w=panel[i+3],bias=panel[i+4];
      pos[k]=panel[i+1]+swell*w+dx*bias;
      pos[k+1]=panel[i+2]+rise*w+dh*bias;
    }
    for(let i=0;i<edge.length;i+=3){
      const k=edge[i],w=edge[i+1],bias=edge[i+2];
      pos[k]+=swell*w+dx*bias;
      pos[k+1]+=rise*w+dh*bias;
    }
    for(let i=0;i<silk.length;i+=3){
      const k=silk[i],w=silk[i+2];
      pos[k]+=(1.71*lean-.42*lag)*w;
      pos[k+2]=silk[i+1]-2.94*roll*w;
    }
  };
}

// Only the tops of the trousers are in shot. Use the hidden ankle
// contacts and both leg lengths to find each visible thigh direction.
function supportingLeg(fit,side){
  const up=vec(0,1,0),down=vec(0,-1,0);
  const a=fit.leg*.516,b=fit.leg-a;
  const hip=vec(-1.46,-124,fit.hip*side),ankle=vec(-4+12*side,-213,-92+39*side);
  const axis=vec(),joint=vec(),pole=vec(),point=vec(),thigh=new T.Matrix4();
  const q=new T.Quaternion(),turn=new T.Quaternion().setFromAxisAngle(up,-.19*side);
  function aim(pelvis,inverse){
    joint.copy(hip).applyMatrix4(pelvis);
    axis.copy(ankle).sub(joint);
    const d=Math.min(fit.leg-.01,axis.length()),along=(a*a-b*b+d*d)/(2*d);
    axis.normalize();
    pole.set(1,0,.159*side);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    const bend=Math.sqrt(Math.max(0,a*a-along*along));
    axis.multiplyScalar(along).addScaledVector(pole,bend).normalize();
    q.setFromUnitVectors(down,axis).multiply(turn);
    thigh.makeRotationFromQuaternion(q);
    thigh.setPosition(point.copy(hip).negate().applyQuaternion(q).add(joint));
    thigh.premultiply(inverse);
    return bend/a;
  }
  return {aim,thigh};
}

function balance(body,arms,fit,dress){
  const geo=body.geometry;
  const {position,normal}=geo.attributes;
  const pos=position.array,n=normal.array;
  const cloth=[],pants=[],still=[];
  for(let i=0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2],w=Math.abs(z);
    if(y>= -12)continue;
    // The existing shoulder and hem passes reset their own panels.
    // Store the untouched span so a replay can seek in either direction.
    if(y< -191||(y>= -64&&w<=fit.shoulder*.39))still.push(i,x,y,z,n[i],n[i+1],n[i+2]);
    if(y< -87.5){
      // The two sides still share the same point at the fly.
      const thigh=ease((-y-108)/72)*ease((w+.61*Math.max(0,-y-142))/33);
      const line=y+136-.32*w;
      const pleat=ease((x-7)/24)*ease((-y-108)/12)*pulse(w-23,21)
        *(pulse(line,4.9)-.88*pulse(line+5.9,3.3)+.74*pulse(line+13,4.4)-.6*pulse(line+17,3));
      pants.push(i,x,y,z,thigh,pleat);
    }else{
      // Pull the diamond pattern up on the side of the raised elbow.
      // Two bias folds run to the free span above the ribbing.
      const a=Math.atan2(z,x-7),c=Math.cos(a),s=Math.sin(a);
      const mask=ease((-y-12)/23)*ease((y+89)/15);
      const front=ease((x+4)/27);
      const line=y+56-.56*(w-22)-.062*z;
      const gather=y+68+.12*z+4.1*Math.sin(3*a);
      const pinch=front*pulse(w-24,21)*(pulse(line,5.1)-.74*pulse(line+6.1,4.3));
      const fold=(.47+.53*front)*(pulse(gather,5.7)-.79*pulse(gather+6.2,3.9));
      cloth.push(i,ease((-y-16)/70),mask,ease(.5+z/64),pinch,fold,c,s,
        x,y,z,ease((-y-72)/15));
    }
  }
  const knit=new Float32Array(cloth),slacks=new Float32Array(pants),rest=new Float32Array(still);
  const legs=[supportingLeg(fit,-1),supportingLeg(fit,1)],elbows=[vec(),vec()],axes=[vec(),vec()];
  const inverse=new T.Matrix4(),pelvis=new T.Matrix4(),map=new T.Matrix4();
  const frame=new T.Euler(),p=vec(),q=vec(),r=vec();
  const triangles=[],idx=geo.index.array;
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    if(pos[3*a+1]< -12||pos[3*b+1]< -12||pos[3*c+1]< -12)triangles.push(a,b,c);
  }
  const surface={index:{array:new idx.constructor(triangles)},attributes:{position,normal:normal.clone()}};
  const changed=surface.attributes.normal.array;
  function apply(i,weight){
    pos[i]+=weight*(q.x-pos[i]);
    pos[i+1]+=weight*(q.y-pos[i+1]);
    pos[i+2]+=weight*(q.z-pos[i+2]);
  }
  function shade(list,stride,weight){
    for(let j=0;j<list.length;j+=stride){
      const i=list[j];
      n[i]+=weight*(changed[i]-n[i]);
      n[i+1]+=weight*(changed[i+1]-n[i+1]);
      n[i+2]+=weight*(changed[i+2]-n[i+2]);
    }
  }
  return (height,lean,roll,breath,t,beat,reduced)=>{
    for(let j=0;j<rest.length;j+=7){
      const i=rest[j];
      pos[i]=rest[j+1];pos[i+1]=rest[j+2];pos[i+2]=rest[j+3];
      n[i]=rest[j+4];n[i+1]=rest[j+5];n[i+2]=rest[j+6];
    }
    dress(height,lean,roll,breath,t,beat,reduced);
    if(reduced||(beat!=='nine'&&beat!=='reply'))return;
    // A continuous clock across the retort. Start from the planted
    // inside palm, drive over the outside leg, turn back to Des, sit.
    const u=beat==='reply'?1+t:t;
    const weight=ease((u-.012)/.113)*ease((2-u)/.119);
    if(!weight)return;
    const push=pulse(u-.137,.076),crest=pulse(u-.219,.069),catching=pulse(u-.303,.064);
    const again=pulse(u-.419,.113),check=pulse(u-.609,.107),sit=pulse(u-1.797,.114);
    const turn=ease((u-.641)/.169)*(1-ease((u-1.26)/.341));
    const load=-.47*push+.67*crest-.14*catching+again-.41*check-.79*turn+.42*pulse(u-1.612,.141);
    const x=12*push+3*again-4*check-6*sit+10*ease((height-22)/58);
    const y=4*push-3*catching-1.6*check-4*sit;
    const spine=body.parent,root=spine.parent.position;
    frame.set(.106*load+.17*spine.rotation.x,.035+.117*load+.53*spine.rotation.y,
      -.44*lean,'YXZ');
    body.updateWorldMatrix(true,false);
    inverse.copy(body.matrixWorld).invert();
    pelvis.makeRotationFromEuler(frame);
    pelvis.setPosition(p.set(0,101,0).applyEuler(frame).add(root).add(q.set(x,y-101,-7*load)));
    map.multiplyMatrices(inverse,pelvis);
    // Let the flexed hip take up some material above the knee. Keep the
    // buckle, loops and welts on the pelvis as the trouser legs part.
    const extend=.34+.66*ease((height-30)/43);
    const outside=legs[0].aim(pelvis,inverse),inside=legs[1].aim(pelvis,inverse);
    for(let j=0;j<slacks.length;j+=6){
      const i=slacks[j],z=slacks[j+3],w=slacks[j+4]*extend;
      const tension=z<0?outside:inside;
      p.set(slacks[j+1]+slacks[j+5]*(1.87*tension-.39),slacks[j+2],z);
      q.copy(p).applyMatrix4(map);
      if(w)q.lerp(r.copy(p).applyMatrix4(legs[z<0?0:1].thigh),w);
      apply(i,weight);
    }
    const left=armLift(arms[0]),right=armLift(arms[1]);
    for(let j=0;j<2;j++){
      const {upper,fore}=arms[j];
      elbows[j].copy(fore.position).applyQuaternion(upper.quaternion).add(upper.position);
      axes[j].set(1,0,0).applyQuaternion(fore.quaternion).applyQuaternion(upper.quaternion);
    }
    // Knit trails the rise and falls back after both shouts. The lower
    // band takes up the slack as his centre of mass returns to the seat.
    const lag=-2.6*push+3.3*pulse(u-.237,.064)-1.64*catching+1.77*pulse(u-.464,.068)
      -1.41*check+1.57*pulse(u-.81,.083)-2.4*pulse(u-1.61,.083)+2.8*sit-2*pulse(u-1.942,.062);
    // Blend each course from the moving chest to the belt in body space.
    // The gold thread shares these vertices and keeps its knitted spacing.
    const m=map.elements;
    for(let j=0;j<knit.length;j+=12){
      const i=knit[j],w=knit[j+1],mask=knit[j+2],s=knit[j+3];
      const pull=left+s*(right-left),tilt=(2*s-1)*load;
      const depth=mask*((2.8*pull+.92*tilt)*knit[j+4]+(.56*lag-1.24*tilt+lean)*knit[j+5]);
      const hem=knit[j+11],c=knit[j+6],sn=knit[j+7];
      const x=pos[i]+hem*(knit[j+8]-pos[i])+depth*c;
      const y=pos[i+1]+hem*(knit[j+9]-pos[i+1])+mask*(4.86*pull+lag*w+.79*tilt);
      const z=pos[i+2]+hem*(knit[j+10]-pos[i+2])+depth*sn;
      q.x=x+w*(m[0]*x+m[4]*y+m[8]*z+m[12]-x);
      q.y=y+w*(m[1]*x+m[5]*y+m[9]*z+m[13]-y);
      q.z=z+w*(m[2]*x+m[6]*y+m[10]*z+m[14]-z);
      // The elbows press into the wool as the open hands come down.
      if(x>0&&Math.abs(z)>12){
        const side=s<.5?0:1,axis=axes[side];
        r.subVectors(q,elbows[side]);
        r.addScaledVector(axis,-Math.max(-4,Math.min(26,r.dot(axis))));
        const near=Math.max(0,1-r.lengthSq()/864);
        const press=12.8*mask*near*near*near;
        q.x-=press*c;
        q.z-=press*sn;
        q.y-=press*.11;
      }
      apply(i,weight);
    }
    // Light the new ridges from the deformed surface. Retain the fitted
    // normals on his collar, neck and the untouched shoulder seams.
    poseNormals(surface);
    shade(knit,12,weight);shade(slacks,6,weight);
  };
}

// Monty's mouth when the penny drops. Pin the centre of the seal,
// lower both corners into the cheeks and roll the lower lip forward.
// Build this field only if the shot calls for it. Reapply it from rest
// after the neck solve so a seek can leave the shot on any frame.
function lipRoll(point){
  let field,active=false;
  return (weight=0)=>{
    if(!weight&&!active)return;
    if(!field){
      const rows=[];
      for(let i=0;i<point.count;i++){
        const x=point.getX(i),y=point.getY(i),w=Math.abs(point.getZ(i));
        // Leave the nape solver exclusive control of the jaw hinge.
        if(x<=16||y<=3.2||y>=21.2||w>=20)continue;
        const band=(1-ease((Math.abs(y-12.2)-1)/8))*ease((x-16)/7);
        const corner=ease((w-1.9)/11.2)*(1-ease((w-13.1)/6.9));
        const roll=.59*(1-ease((y-8)/5))-.16*corner;
        rows.push(i,x,y,band*roll,-2.95*band*corner);
      }
      field=new Float32Array(rows);
    }
    active=weight>0;
    for(let j=0;j<field.length;j+=5){
      point.setXY(field[j],field[j+1]+weight*field[j+3],field[j+2]+weight*field[j+4]);
    }
    const start=field[0],end=field[field.length-5];
    point.addUpdateRange(3*start,3*(end+1-start));
    point.needsUpdate=true;
  };
}

// Fit the vowel opening to each lip line. At a sustained call the whole
// mandible drops. A separate articulation control draws the corners in.
function prepareVoice(rig,des){
  const {geometry,material}=rig.face;
  const {move,position:point,stroke,closeLip}=geometry.attributes;
  const centre=des?-1.11:-.08,half=des?10.97:12.09,seam=des?11.26:12.2;
  const shape=new T.BufferAttribute(new Float32Array(3*move.count),3);
  geometry.setAttribute('phonation',shape);
  for(let i=0;i<move.count;i++){
    const x=point.getX(i),y=point.getY(i),z=point.getZ(i)-centre;
    const u=Math.abs(z)/half;
    // More sclera at the upper lid. The blink still closes completely.
    const lift=move.getX(i);
    if(lift){
      const delta=-lift*(des?.145:.188);
      point.setY(i,y+delta);move.setX(i,lift-delta);
      if(stroke.getW(i)>.5)stroke.setZ(i,stroke.getZ(i)+delta);
    }
    if(y>25||x<4)continue;
    const weight=ease((x-4)/16)*(1-ease((u-1)/1.09));
    const lip=weight*(1-ease((Math.abs(y-seam)-1.35)/7.3));
    const corner=ease((u-.31)/.69);
    const open=stroke.getW(i)<-1.5?stroke.getZ(i):
      y<seam-1.1||move.getW(i)<-.15?1:0;
    const wide=(des?7.8:9.72)*(1-.87*corner-.126*Math.min(1,u*u));
    const jaw=weight*(des?7.1:8.99);
    const upper=(des?1.13:1.33)*(1-corner)-1.35*corner;
    const delta=(1-open)*upper-open*wide;
    move.setW(i,delta*lip-jaw*(1-lip)*ease((seam-y)/3.56));
    // The /m/ and /p/ seal retains the bow of the upper lip. For /o/
    // pull the corners in, advance the vermilion and leave the jaw free.
    const bow=.21*Math.exp(-(((u-.26)/.17)**2));
    const line=seam+bow+.08*(1-2*open)*(1-Math.min(1,u**3));
    const circle=Math.sqrt(Math.max(.001,1-u*u));
    const vowel=(des?.89:1)*(-3.45+(1-2*open)*5.15*circle);
    shape.setXYZ(i,lip*(vowel-delta),lip*(line-y)*.62,lip*(.94-.21*corner));
    closeLip.setXY(i,lip*(.27-.49*(y-seam)),-.424*z*lip);
  }
  rig.bindSpeech?.();
  rig.arched={value:0};
  rig.press={value:0};
  if(!des)rig.wince=lipRoll(point);
  const apply=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    apply(shader);
    shader.uniforms.browArch=rig.arched;
    shader.uniforms.press=rig.press;
    shader.vertexShader='uniform float browArch,press; attribute vec3 phonation;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      transformed.y+=phonation.y*press+phonation.x*expression.w*expression.z;
      transformed.x+=phonation.z*(1.91*expression.z-.38*press);
      float raise=browArch*move.y*clamp(position.z*.13,-1.,1.);
      transformed.y+=raise;
      if(optic.z>.5)optic.y+=raise;
      // The raised cheek cups the outer corner of the eye. Keep the
      // speech cage from the mouth to the chin free to articulate.
      vec2 delta=vec2(abs(position.z)-14.3,position.y-23.5)/vec2(6.7,4.81);
      float smile=clamp(.81*affect.x+.49*smirk+.53*expression.w,-.36,1.);
      float pad=smile*exp(-dot(delta,delta))*smoothstep(10.,21.,position.x);
      transformed.xy+=vec2(1.32,1.17)*pad;
      liveP=transformed;
      #include <project_vertex>
    `);
    shader.uniforms.muzzle={value:new T.Vector2(centre,half)};
  };
}
