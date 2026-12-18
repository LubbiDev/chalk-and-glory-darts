import * as T from '../../vendor/three/three.module.min.mjs?v=183';
import {shoulder,creaseField} from './drape.mjs?v=183';
import {sat,poseNormals} from './form.mjs?v=183';

// Continue the bend in the first centimetres of the palm instead of
// forcing the entire wrist turn into the narrow strip above a bracelet.
// Use the same arc on either side of the shared ring. Preserve the
// hand transform and all of its attachments, including the dart.
function wristArc(hand,fullness){
  const {position,normal}=hand.geometry.attributes;
  const unit=new T.Vector3(1,0,0),direction=unit.clone();
  const axis=unit.clone(),towards=unit.clone();
  const point=unit.clone(),pivot=unit.clone();
  const rotation=new T.Quaternion(),inverse=rotation.clone(),twist=rotation.clone();
  const rest=rotation.clone(),local=rotation.clone();
  const span=11.5;
  const heel=[];
  for(let i=0;i<position.count;i++){
    if(position.getX(i)<span+2)heel.push({i,p:new T.Vector3(),n:new T.Vector3()});
  }
  let stamp=-1,angle=0,radius=0;
  // Blend the shirt size out at the bracelet seat. The wrist has
  // its own breadth, shared on both sides of the join. Carry it
  // over the heel and leave the thumb and fingers free to move.
  function breadth(x){
    const t=sat(1-Math.abs(x)/(x<0?13.8:10.24));
    return 1+fullness*t*t*(3-2*t);
  }
  function section(s){
    if(angle<.00001||s<=-span||s>=span){
      pivot.set(s,0,0);
      rotation.identity();
      if(s>=span){
        pivot.applyQuaternion(hand.quaternion);
        rotation.copy(hand.quaternion);
        return;
      }
    }else{
      const a=angle*.5*(1+s/span);
      pivot.copy(towards).multiplyScalar(radius*(1-Math.cos(a)));
      pivot.x=radius*Math.sin(a)-span;
      rotation.setFromAxisAngle(axis,a);
    }
    const k=sat((s+15)/15);
    rotation.multiply(rest.identity().slerp(twist,k*k*(3-2*k)));
  }
  function update(){
    const q=hand.quaternion;
    direction.copy(unit).applyQuaternion(q);
    angle=Math.acos(Math.max(-1,Math.min(1,direction.x)));
    towards.set(0,direction.y,direction.z).normalize();
    axis.crossVectors(unit,towards);
    radius=span/Math.max(.000001,Math.tan(angle*.5));
    inverse.copy(q).invert();
    twist.setFromUnitVectors(direction,unit).multiply(q);
    // A new finger pose replaces the whole position buffer. Keep the
    // unconstrained points between poses, so a seek never bends twice.
    const fresh=stamp!==position.version;
    for(const {i,p,n} of heel){
      if(fresh){
        p.fromBufferAttribute(position,i);
        n.fromBufferAttribute(normal,i);
      }
      if(p.x>=span)continue;
      section(p.x);
      local.multiplyQuaternions(inverse,rotation);
      const size=breadth(p.x);
      point.set(0,p.y*size,p.z*size).applyQuaternion(rotation).add(pivot).applyQuaternion(inverse);
      position.setXYZ(i,point.x,point.y,point.z);
      // The flare tilts the tangent of the heel, most noticeably on
      // the inside of a bent wrist. Preserve the shared seam normal.
      point.copy(n);
      if(fullness&&p.x>0&&p.x<10.24){
        const t=p.x/10.24;
        const slope=-6*fullness*t*(1-t)/10.24;
        point.x=point.x*size-slope*(n.y*p.y+n.z*p.z);
        point.normalize();
      }
      point.applyQuaternion(local);
      normal.setXYZ(i,point.x,point.y,point.z);
    }
    position.needsUpdate=normal.needsUpdate=true;
    stamp=position.version;
  }
  return {update,section,rotation,pivot,breadth};
}

// Apply a fine knit and the fold of stitching in rest coordinates, so
// the thread travels with the printed panel during the whole delivery.
function sleeveMaterial(finish,hinge,coarseHair){
  return function(shader,renderer){
    finish.call(this,shader,renderer);
    // Interpolate a direction across the angular seam. The inner fold
    // follows the actual hinge even when the spare hand turns over.
    shader.uniforms.hinge={value:hinge};
    shader.uniforms.coarseHair={value:coarseHair};
    shader.vertexShader='uniform vec4 hinge; varying vec4 bend;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 radial=vec2(cos(finish.x),sin(finish.x));
      bend=vec4(dot(hinge.xy,radial),hinge.z,radial);
    `);
    shader.fragmentShader='uniform vec4 hinge; uniform bool coarseHair; varying vec4 bend;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      if(stroke.z>4.5 && stroke.z<6.5)roughnessFactor=mix(.74,.67,smoothstep(126.,139.,stroke.y));
    `).replace('#include <opaque_fragment>',`
      if(stroke.z>4.5 && stroke.z<6.5){
        float t=stroke.y;
        float edgeJoin=smoothstep(36.,49.,t)*(1.-smoothstep(127.,138.,t));
        // Keep the floral ink's cool pigments clear of the skin tint.
        edgeJoin*=1.-.87*smoothstep(5.5,5.9,stroke.z);
        float fore=smoothstep(66.,79.,t)*(1.-smoothstep(126.,136.,t));
        // Keep the face's warm key and reflected cool fill on the silhouette.
        // Soften the white core of the reflected light over the forearm.
        float key=smoothstep(-.21,.742,dot(n,normalize(vec3(-.41,.51,.78))));
        float level=dot(outgoingLight,vec3(.27,.65,.08));
        vec3 body=outgoingLight/(1.+.536*level);
        vec3 skin=body*mix(vec3(.718,.562,.57),vec3(.936,.875,.892),key);
        skin*=.647+.418*smoothstep(-.16,.74,n.y+.47*n.z);
        skin+=diffuseColor.rgb*vec3(.101,.092,.145)*max(.0,.83-n.y);
        // Two short slanted creases close under the bending elbow.
        float elbow=1.-smoothstep(1.38,15.6,abs(t-76.));
        float cup=smoothstep(.59,.95,bend.x)*(.84*bend.y);
        float crossFold=dot(vec2(-hinge.y,hinge.x),bend.zw);
        float line=t-75.4+1.3*bend.x-4.4*crossFold;
        float d=min(4.2,fwidth(t));
        float crease=1.-smoothstep(.15,1.29+.31*d,abs(line));
        float fold=.36*(1.-smoothstep(.24,1.21+.42*d,abs(line-3.61+1.03*crossFold)));
        float pocket=.79*(1.-smoothstep(1.47,10.4,abs(line)));
        float lightEdge=.32*(1.-smoothstep(.68,5.47,abs(line+4.79)));
        skin*=1.+cup*(.31*lightEdge-.38*pocket-.49*crease-.28*fold)*vec3(.67,.84,.86);
        skin*=1.-elbow*vec3(.053,.079,.069);
        skin*=1.-.19*(1.-smoothstep(.86,6.74,t-hinge.w));
        // The extensor slopes inwards between the elbow and wrist.
        // Keep the broad sheen on its crown and a narrower return
        // down the outside of the forearm.
        float along=t-92.;
        float bank=bend.w+.021*along;
        float crest=1.-smoothstep(.08,.64,abs(bank-.36));
        float groove=1.-smoothstep(.04,.46,abs(bank+.11));
        float outside=1.-smoothstep(-.86,-.17,bend.z);
        float muscle=1.-smoothstep(.9,16.,abs(along+6.7*bend.w-2.9*bend.z));
        float shaft=1.-smoothstep(10.,31.,abs(along-8.));
        float cap=1.-smoothstep(1.2,8.2,abs(t-76.-4.9*bend.w));
        float roll=outside*(.395*crest-.229*groove)*shaft+.286*muscle;
        skin*=1.+roll-.129*shaft+.071*cap*outside;
        float turn=max(.0,dot(n,normalize(vec3(-.39,.47,.812))));
        float warm=max(.0,dot(n,normalize(vec3(-.79,.49,-.21))));
        float cool=max(.0,dot(n,normalize(vec3(.813,.42,-.209))));
        float lit=smoothstep(.19,.98,turn);
        float glow=pow(turn,8.)*(.41+.43*crest+.49*muscle);
        vec3 wash=vec3(.017,.019,.024)+.117*diffuseColor.rgb;
        skin*=mix(vec3(.917,.851,.888),vec3(1.064,.996,.907),key);
        skin+=wash*glow;
        skin+=diffuseColor.rgb*vec3(.064,.061,.059)*(.63+.62*elbow);
        skin+=vec3(.062,.143,.309)*pow(cool,8.)+vec3(1.073,.418,.082)*pow(warm,5.);
        // The brightest patch stops short of the point of the elbow.
        // Bring a little of the room colour back onto the bent joint.
        float strength=smoothstep(23.,54.,t)*(1.-smoothstep(113.,137.,t));
        float flash=pow(turn,19.)*(.31+.71*crest+.64*muscle)*(.23+.77*muscle);
        skin*=1.+strength*(.227*lit-.154);
        skin+=strength*vec3(.125,.093,.067)*flash;
        skin+=cap*outside*vec3(.015,.013,.014)*(.58+.42*lit);
        // Sparse low-contrast freckles on the outside of the forearm.
        // Project the direction, not the angle across the wrist seam.
        float across=bend.z+.38*bend.w;
        vec2 freckles=coarseHair?vec2(across*8.18+.079*t,.312*t):vec2(across*5.71,t*.447);
        float span=max(length(dFdx(freckles)),length(dFdy(freckles)));
        float detail=1.-smoothstep(.14,.42,span);
        vec2 cell=floor(freckles);
        float pick=fract(dot(fract(cell*vec2(.663,.27)),vec2(67.38,93.77)));
        vec2 at=fract(freckles)-.5+.361*(vec2(pick,fract(17.65*pick))-.5);
        float mole=smoothstep(.864,.96,pick)*(1.-smoothstep(.013,.146,length(at)));
        if(coarseHair){
          // Coarser, chestnut hairs lie with the forearm. Fade to
          // the wrist and let distant cameras see only the skin tone.
          float curl=at.x+.71*at.y*(pick-.42)+.34*at.y*at.y;
          float strand=(1.-smoothstep(.003,.121,abs(curl)))*(1.-smoothstep(.15,.37,abs(at.y)));
          float down=fore*(1.-smoothstep(.23,.52,span));
          skin*=1.-down*(.273*strand*smoothstep(.21,.73,pick)+.064*mole);
        }else{
          float flick=at.x-.39*at.y+.24*at.y*at.y;
          float hair=(1.-smoothstep(.008,.056,abs(flick)))*(1.-smoothstep(.07,.26,abs(at.y)));
          skin*=1.-fore*detail*(.19*mole+.16*hair*smoothstep(.42,.73,pick));
        }

        // Soften the edge where the forearm doubles back over its
        // upper arm. Preserve the stronger return around the point.
        float facing=smoothstep(-.14,.86,n.y);
        float inner=bend.y*smoothstep(-.94,-.27,bend.x)*fore*(.65+.35*facing);
        skin*=1.-(1.-.87*inner)*smoothstep(.64,.96,1.-cont)*vec3(.34,.36,.27);
        skin+=inner*facing*(1.-smoothstep(.055,.23,cont))*(.43*skin+.065*diffuseColor.rgb);
        outgoingLight=mix(outgoingLight,skin,edgeJoin);
      }else{
        vec2 p=vec2(stroke.x*16.71,stroke.y);
        float width=max(length(dFdx(p)),length(dFdy(p)));
        float fine=1.-smoothstep(.17,.43,width);
        vec2 loop=p*vec2(1.24,1.52);
        float ribs=cos(6.283*loop.x);
        float weft=sin(6.283*(loop.y+.67*abs(fract(loop.x)-.5)));
        bool shortSleeve=hinge.w<51.;
        if(shortSleeve&&stroke.z<4.5){
          // Match the soft light on the yoke. Carry navy dye through
          // the turn of a plain shoulder without brightening the cuff.
          float top=smoothstep(.33,.91,n.y);
          float chest=smoothstep(.21,.83,n.y+.47*n.z);
          float dark=1.-smoothstep(.016,.148,dot(diffuseColor.rgb,vec3(.33,.59,.08)));
          float cloth=dark*smoothstep(4.,14.,p.y);
          outgoingLight+=cloth*((top*.52+.21*chest)*vec3(.038,.026,.016)
            +diffuseColor.rgb*(.35*chest+.26*top)+vec3(.007,.009,.014)*top);
        }
        float run=abs(p.y-hinge.w-17.54);
        float seam=min(abs(p.y-.76),abs(p.y-4.51));
        float stitch=(1.-smoothstep(.052,.11+.46*width,seam))*min(1.,.22/(.04+width));
        float trim=1.-smoothstep(4.63,5.07,p.y);
        float thread=.53+.47*fine*cos(4.24*p.x);
        outgoingLight*=.96+fine*((.041+.068*trim)*ribs+(.074-.04*trim)*weft)+.29*thread*stitch;
        outgoingLight*=.13+.87*smoothstep(-.59,.17,p.y);
        float trace=(1.-smoothstep(.085,.25+.39*width,run))*min(1.,.33/(.04+width));
        float row=.82+.18*fine*cos(5.21*p.x);
        vec3 yarn=shortSleeve?vec3(.033,.029,.026):vec3(.078,.061,.05);
        outgoingLight+=trace*row*(yarn+(shortSleeve?.18:.21)*outgoingLight);
        float contact=smoothstep(17.95,20.57,p.y-hinge.w);
        outgoingLight*=1.-(shortSleeve?.24:.46)*contact;
      }
      #include <opaque_fragment>
    `);
  };
}

// Dot turns her linen sleeve back once above the binding. Reuse
// the fifteen rows between the shoulder cap and the inside return.
// Each row gives distance down the sleeve, radius and light.
const linenHem=[
  [28.10,17.88,1.00],[30.40,18.02,.98],[32.78,17.73,.87],[34.80,17.38,.59],
  [35.69,17.25,.33],[35.48,17.82,.45],[35.19,18.55,.73],
  [35.61,19.16,.98],[36.42,19.38,1.09],[38.06,19.49,1.04],
  [40.72,19.34,1.02],[43.26,18.94,1.02],[44.48,18.73,.99],
  [45.07,18.30,.87],[45.52,17.90,1.01]
];

// One continuous surface runs from the shoulder seam to the hand. The
// inside of the elbow compresses, while the outside rolls over the joint.
export function armSurface(upper,fore,hand,p,side,finish,band=false){
  const suit=p.id==='des',rolled=p.id==='monty',long=suit||p.id==='pub_shark',w=p.fit.arm;
  const soft=(x,d)=>Math.exp(-((x/d)**2));
  const ramp=x=>{const t=sat(x);return t*t*(3-2*t);};
  const {skin,trim,id}=p;
  const scholar=id==='stan',hooped=id==='big_dave';
  const sleeve=id==='alf'?p.contrast:hooped?'#11234b':scholar?'#dfebf1':p.sleeve;
  const cuff=id==='alf'?p.cloth:id==='riff'?sleeve:id==='sid'?'#02a2aa':hooped?'#15274d':scholar?'#eff7fa':id==='sal'?'#211827':suit?'#e2e4e9':rolled?'#edcca7':long?sleeve:id==='steady_eddie'||id==='dot'||id==='gauge'||id==='treble_hunter'?'#e6d4b8':trim;
  const length=id==='riff'?42:id==='sid'?41.5:long?124:rolled?68:scholar?66:id==='pearl'?47:id==='rhea'?33:id==='vera'?49:
    id==='dot'?46:hooped||id==='alf'?50:p.guest?(id==='nora'?44:36):id==='steady_eddie'||id==='gauge'||id==='treble_hunter'?67:39;
  const player=!p.fit.studio;
  const bareArm=player&&!long;
  const short=player&&length<=50;
  const linen=short&&id==='dot';
  const pleat=(d,w)=>soft(d,w)-.71*soft(d-1.02*w,.64*w);
  const cap=shoulder(upper,p.fit,side,hooped?1.89:1,short&&side===1&&p.fit.heavy?length:0);
  const armhole=p.fit.armholes?.[side];
  const checks=id==='vito';
  const sprint=id==='flash'||id==='rhea';
  const blouse=id==='vito'||id==='pearl'||id==='sal';
  // The pattern provides the size. Use the player's build to set how
  // plainly the bone and muscle planes show through that silhouette.
  const definition=p.fit.athletic?1.12:p.fit.slim?.81:p.fit.heavy?.46:p.fit.tailored?.61:.76;
  const silk=id==='sal'||id==='vera';
  // The short sports cut ends above the elbow. Longer, looser sleeves
  // and silk keep their own drape, including Dot's turned linen cuff.
  const fitted=short&&length<=42&&!silk;
  const rows=[],n=p.fit.studio?64:48;
  const row=(x,r,h,color=sleeve,light=1,type=4,crease=0)=>rows.push({x,r,h,color,light,type,crease});
  // A set-in sleeve. The cap rolls smoothly onto the deltoid. Folds
  // below the armhole taper with the pattern and stop at a stitched cuff.
  const finishAt=length-(id==='sid'?9.03:suit?8:rolled?12.93:hooped?11.17:scholar?11.83:id==='sal'?3.94:5.2);
  const end=suit?12.54:rolled?15.33:long?11.57:length>60?15.67:17.32;
  // A low cap for sports knits. From the shoulder to the binding
  // the fabric skims the upper arm with a small allowance for movement.
  const belly=!player?18.83:short?17.31:p.fit.heavy?18.14:p.fit.slim?17.28:17.57;
  // A closer cut leaves less slack to gather over a lifted shoulder.
  const fullness=p.fit.athletic?.83:p.fit.slim?.92:p.fit.heavy?1.09:1;
  const capRows=[-21,-20,-19.48,-18.81,-18.4,-17.6,-16,-15,-14,-12,-10.8,-10.12,-9.43,-8.97,-8.41,-7.54,
    -6,-4,-2,0,2,4,6,8,10,11.7,13.4,15.1,16.8,18.5,20.2,21.7,23,24.5,26];
  const capStep=player?capRows.flatMap((x,i)=>x>=6&&x<=15.1?[.5*(x+capRows[i-1]),x]:[x]):capRows;
  // Keep a narrow bridge across the change from the solid binding
  // to the printed sleeve, so interpolation stays inside the seam.
  // Bound the cream band with two very short rows on the cap.
  if(hooped){
    capStep.splice(capStep.indexOf(10),0,9.91);
    capStep.push(26.12);
  }
  if(checks)capStep.splice(capStep.indexOf(-6),0,-7.47);
  for(const x of capStep){
    const crown=ramp((x+18)/27),t=sat((x-6)/20);
    const r=short?17.26+1.04*crown-.99*t:
      17.72+2.48*crown-1.37*t+(player?-.86*ramp((x+13)/26):0)+(suit?.27:rolled?-1.63+1.05*t:0);
    const h=r-(rolled?1.39:.37);
    const insert=p.has('split')&&id!=='riff'&&x<21?p.cloth:id==='nora'&&x===23?trim:
      hooped&&x>=10&&x<=26?'#e7cfa2':id==='brock'&&x>=12&&x<=21?'#faeace':sleeve;
    // A green binding joins the chequered sleeve to the body.
    const facing=checks&&x<= -7.54?(x===-8.41?'#e485a5':'#113d32'):insert;
    row(x,r,h,facing,.72+.27*ramp((x+20)/10),silk?7:4,.18+.87*ramp((x+7)/34));
  }
  // Recut a narrow binding within the same number of sleeve rows.
  // Sid's three stripes sit farther down the biceps. Spend the two
  // rings covered by that longer sleeve on the cloth above the binding.
  const count=id==='sid'?3:Math.ceil((Math.min(finishAt,length-5.2)-26)/(p.fit.studio?1.16:1.81));
  for(let j=1;j<=count;j++){
    const t=j/count,x=26+(finishAt-26)*t;
    const forearm=ramp((x-75)/38),bicep=ramp((x-25)/49);
    const r=long?belly-(belly-15.51)*bicep+.71*soft(x-92,12)-(15.51-end)*forearm:
      rolled?18.25+(end-18.25)*t+.78*soft(x-45,6):belly+(end-belly)*t;
    const h=r-.34-.29*forearm-(rolled?1.05*(1-t):0);
    row(x,r,h,sleeve,1,silk?7:4,(.94+.21*soft(x-36,8))*(1-.87*ramp((t-.81)/.19)));
  }
  if(suit){
    row(116.18,12.79,12.19,sleeve,.68);
    row(116.68,13.05,12.43,sleeve,.95);
    row(119.75,12.59,12.22,sleeve,1.06);
    row(120.2,12.39,12.05,sleeve,.74);
    row(120.33,11.47,10.95,sleeve,.37);
    row(120.47,11.22,10.61,cuff,.65);
    row(123.52,10.98,10.04,cuff,1);
    row(123.86,10.93,10.06,cuff,.87);
  }else if(rolled){
    for(const [x,r,c] of [[.21,.21,.67],[.67,1.09,.77],[1.84,2.31,1],[3.71,2.72,1],[4.64,2.31,.93],
      [5.61,1.32,.79],[6.32,1.06,.76],[6.93,1.18,.85],[7.84,1.85,.9],[8.97,2.39,1],
      [9.98,2.56,1.06],[11.19,2.34,1],[12.01,1.92,.95],[12.57,1.31,.84],[12.85,.57,.67]]){
      row(finishAt+x,end+r,end+r-.46,cuff,c,4,.24);
    }
  }else if(hooped){
    // Twice rolled, with the edge of the cream stripe just visible
    // between the two turns. Their weight pulls on the fold above.
    for(const [x,r,c] of [[.11,.06,.59],[.61,.98,.79],[1.21,1.43,1.08],
      [3.92,1.83,1],[4.56,1.58,.83],[4.96,1.11,.74],[5.11,1.07,.61],
      [5.9,1.93,.84],[6.71,2.41,1.09],[8.73,2.21,1],[9.81,1.54,.89],
      [10.32,1.17,.87],[10.69,.73,.86]]){
      row(finishAt+x,end+r,end+r-.38,x<5?'#ebcf9e':cuff,c,4,.26);
    }
  }else if(scholar){
    // Two turns of the undershirt sleeve. The lips sit clear of the
    // elbow so they retain their cross-section through the throw.
    for(const [x,r,c] of [[.26,.09,.61],[.81,1.27,.71],[1.54,1.47,.93],
      [4.39,1.66,1],[5.32,1.14,.74],[5.76,.96,.62],[6.74,1.67,.92],
      [8.23,1.82,1.03],[10.42,1.81,1],[11.17,1.09,.94],[11.63,.44,.68]]){
      row(finishAt+x,end+r,end+r-.44,cuff,c,4,.18);
    }
  }else if(!short){
    row(finishAt+.14,end-.05,end-.39,sleeve,.68);
    row(finishAt+.28,end-.03,end-.37,cuff,.84);
    row(finishAt+.59,end+.06,end-.28,cuff,.99);
    row(length-1.08,end+.04,end-.3,cuff,.97);
    row(length-.83,end-.02,end-.36,cuff,.81);
    row(length-.54,end+.06,end-.28,cuff,1);
  }else{
    // The contrast strip is knitted into the hem. A shallow channel
    // keeps it flush with the run of the sleeve, even on a bent arm.
    if(checks)row(finishAt+.04,end-.07,end-.41,cuff,.74);
    if(fitted)row(finishAt+.14,end-.09,end-.43,sleeve,.76);
    else row(finishAt+.14,end-.23,end-.57,sleeve,.59);
    row(finishAt+.28,end+.07,end-.27,id==='sid'?'#fe3749':cuff,.86);
    row(finishAt+.64,end+.28,end-.06,id==='sid'?'#fe3749':cuff,1.027);
    if(id==='sid'){
      row(finishAt+2.99,end+.33,end-.01,'#fe3749',1);
      row(finishAt+3.11,end+.34,end,'#ffc114',1);
      row(finishAt+5.98,end+.34,end,'#ffc114',1);
      row(finishAt+6.11,end+.31,end-.03,cuff,.97);
    }
    if(id==='riff'){
      row(length-4.17,end+.31,end-.03,cuff,1);
      row(length-4.04,end+.35,end,'#fce4ae',1);
      row(length-3.03,end+.35,end,'#fce4ae',1);
      row(length-2.91,end+.24,end-.1,cuff,.96);
    }
    if(sprint||checks){
      const stripe=checks?'#104833':id==='rhea'?'#23191b':'#841537';
      row(finishAt+1.02,end+.31,end-.03,cuff,1);
      row(finishAt+1.18,end+.32,end-.02,stripe,.91);
      row(finishAt+1.81,end+.32,end-.02,stripe,1.02);
      row(finishAt+1.97,end+.27,end-.07,cuff,.91);
    }
    if(id==='sal'){
      row(length-2.79,end+.05,end-.29,cuff,.91);
      row(length-2.63,end+.09,end-.25,'#f9cd72',1.11);
      row(length-2.08,end+.09,end-.25,'#f4ba5c',1.07);
      row(length-1.92,end+.03,end-.31,cuff,.83);
    }
    row(length-1.08,end+.26,end-.08,cuff,.97);
    row(length-.83,end+.17,end-.17,cuff,.74);
    row(length-.54,end+.25,end-.09,cuff,1);
  }
  if(linen)for(const [i,turn] of linenHem.entries())rows[capStep.length+i].turn=turn;
  // Negative distance to the edge identifies the inside of the binding.
  const turnAt=rows.length+2;
  const bare=id==='kit'&&side===1?6:5;
  if(player){
    // Turn the binding back inside the sleeve and bring the arm out of
    // the shaded opening. Keep one indexed surface through the return.
    const depth=long?1.97:short?1.24:3.48;
    const r=long?9.44:length>60?13.34:15.17;
    const h=long?8.83:length>60?12.97:14.52;
    row(length-.19,end+(short?.17:.04),end-(short?.17:.3),cuff,.95);
    row(length,end-.14,end-.48,cuff,.76);
    row(length-.09,end-.45,end-.79,cuff,.36);
    row(length-.47,end-.57,end-.91,cuff,.19);
    row(length-depth,end-.67,end-1.01,cuff,.044);
    // Let the top of the arm catch the reflected warmth at the lip.
    // A short binding only needs a shallow return to hide its lining.
    const seat=short?(blouse?.61:.32):0;
    row(length-depth,r+seat-.14,h+seat-.09,skin,short?.14:.066,bare);
    row(length-(short?.61:.88),r+seat-.06,h+seat-.04,skin,short?.27:.14,bare);
    row(length+.24,r+seat,h+seat,skin,short?.41:.265,bare);
    if(length<=50){
      row(length+1.91,r+.11+.56*seat,h+.06+.56*seat,skin,.61,bare);
      row(Math.min(53,length+5.12),r+.26,h+.11,skin,length>48?.76:.87,bare);
      if(length<47)row(53,15.55,14.62,skin,.98,bare);
      row(59,14.94,14.26,skin,1,bare);
      row(65,13.81,13.27,skin,.98,bare);
    }
  }else{
    const rim=suit?10.09:end;
    row(length,rim+.46,rim+.03,cuff,.9,4,.12);
    row(length+.21,rim-1.59,rim-1.97,cuff,.41);
    row(length+.25,rim-2.41,rim-2.81,skin,.52,bare);
  }
  if(!long){
    for(const [x,r,h] of [[68,13.3,12.93],[71,12.99,12.33],[74,12.43,12.37],
      [76,12.35,12.32],[77,12.29,12.08],[78,12.61,12.25],[80,13.12,12.55],[83,13.78,12.97],
      [86,14.45,13.51],[90,14.68,13.74],[94,14.54,13.23],[99,14.27,12.98],[105,13.48,12.05],
      [111,12.56,11.5],[116,11.43,10.53],[120,10.49,9.67],[123,9.71,9.42]]){
      if(x<=length+.25)continue;
      const shadow=length===67?x===68?.39:x===71?.79:1:1;
      row(x,r,h,skin,shadow,bare);
    }
  }
  const wrist=skin;
  row(125.2,9.42,8.66,wrist,player&&long?.74:.99,bare);
  row(129,8.63,7.57,wrist,.98,bare);
  row(132,8.2,6.94,wrist,.97,5);
  row(135,7.8,6.51,wrist,.95,5);
  row(137.2,7.51,6.06,wrist,.91,5);
  row(139,7.33,5.88,wrist,.94,5);
  // Add contours only on exposed skin. A coarse outside arc reads
  // as straight facets in profile at the top of the draw.
  if(bareArm){
    for(let j=rows.length-1;j>0;j--){
      const b=rows[j],a=rows[j-1];
      if(a.type!==bare||a.x<length+.21||b.x>135)continue;
      const steps=Math.ceil((b.x-a.x)/(a.x>=65&&a.x<=87?1.55:3.42));
      for(let i=steps-1;i>0;i--){
        const t=i/steps;
        rows.splice(j,0,{...a,x:a.x+(b.x-a.x)*t,r:a.r+(b.r-a.r)*t,h:a.h+(b.h-a.h)*t,
          light:a.light+(b.light-a.light)*t});
      }
    }
  }
  const geo=new T.BufferGeometry();
  // The hand is subdivided from a different cage. Use its exact
  // boundary, including the interpolated edge points, as the last
  // section of the arm. Two almost-matching ovals leave visible holes
  // in a close-up when the wrist bends against a bright background.
  const border=hand.userData.wrist;
  const last=(rows.length-1)*n;
  const at=new T.BufferAttribute(new Float32Array((last+border.length)*3),3).setUsage(T.DynamicDrawUsage);
  const rgb=[],uv=[],faces=[],textile=[];
  // Rest coordinates and hem tilt, followed by both fold coefficients.
  const base=new Float64Array(at.count*6);
  const panel=['ice','pearl','ivy','flo','rory'].includes(id);
  const patterned=['kit','sal','vera','ivy','chip','marge','rory','dino','nell','basil','flo','gus','vito','rhea','pearl','ice'].includes(id);
  const v=new T.Vector3(),q=new T.Quaternion(),unit=new T.Vector3(1,0,0);
  for(const [j,item] of rows.entries()){
    const {x,r,h,color,light,type,crease}=item;
    if(x===139)break;
    const k=sat((x-110)/28);
    // Full shirts need room at the shoulder. The arm narrows through the
    // elbow, with its weight just below the joint, then meets the watch.
    const blend=p.fit.tailored?1-ramp((x-length+1)/26):sat((length+1-x)/5);
    const ease=short?1-.43*ramp((length+8-x)/8):1;
    let a=1+(w-1)*(1-k)+(p.fit.sleeve-w)*ease*blend;
    if(p.fit.tailored){
      a+=.019*soft(x-84,4.81)-.056*soft(x-101,12.8)+.031*soft(x-129,5.64);
    }
    const cloth=type===4||type===7;
    // The inside return and adjacent strip of skin follow the cut
    // together. Fade the tilt out before it reaches the lower arm.
    const hem=player?ramp((x-length+23)/18)*(1-ramp((x-length)/(long?5:15))):0;
    const c=new T.Color(color);
    const swell=soft(x-88,19.1),elbow=soft(x-76,5.49);
    const radial=soft(x-103.4,19.9),wristRidge=soft(x-129,3.34);
    const tendon=soft(x-121,13.73);
    // Hold the original binding, the watch seat and the hand border.
    const shape=bareArm&&!cloth?ramp((x-length-.4)/11)*(1-ramp((x-132)/5)):0;
    // Blend the forearm into a rigid band over a longer distance than
    // the bend. Otherwise the skin bulges just above the first link.
    const bandEnd=band?1-ramp((x-124)/9):0;
    item.shape=shape*(1-bandEnd*ramp((x-97)/12));
    // Store the position of each muscle in the undeformed sleeve.
    // At runtime the hinge only needs to supply direction and pressure.
    const volume=x>=117?0:rolled&&!cloth?.57*ramp((x-68)/9)*(1-ramp((x-95)/13)):definition*item.shape;
    if(volume)item.elbow={
      groove:.22*volume*soft(x-68.6,7.7),knuckle:volume*soft(x-75.26,6.47),
      taper:volume*soft(x-84.5,7.61),ball:.77*volume*soft(x-95.5,13.4),curve:volume*soft(x-58,11.28)
    };
    const sculpt=shape*(1-bandEnd*ramp((x-81)/29));
    // The tip of the elbow is just above the hinge. Build its pressure
    // profile and the opposing flexor and extensor slopes once per ring.
    // A turned-up sleeve covers the crease. A bracelet fixes the wrist.
    if(sculpt&&x<125&&(short||x>74)){
      const edge=short?1:.69*ramp((x-74)/13);
      const amount=edge*sculpt*ramp((125-x)/17)*(p.fit.heavy?1:.68);
      const triceps=soft(x-58.6,8.93),crease=soft(x-75.4,6.47);
      const hollow=soft(x-71.78,4.24),notch=soft(x-82.4,5.81);
      const crest=soft(x-91.37,12.33),taper=soft(x-106.12,11.31);
      item.landmark={
        point:amount*4.91*soft(x-74.39,4.82),
        ulna:amount*(.93*triceps+2.67*crest+1.51*taper),
        press:amount*(.83*crease+1.12*taper-.78*crest),
        fold:amount*1.43*hollow,
        width:amount*(1.02*crease-.69*hollow-1.23*notch-.53*crest-1.39*taper),
        radius:amount*(1.21*crest-.31*taper)
      };
    }
    const cut=definition*sculpt;
    // Carry the upper forearm mass further down its taper. The dip below
    // the elbow cast a second silhouette when seen along the radius.
    a+=sculpt*ramp((124-x)/9)*(.078*soft(x-104.7,13.1)-.062*soft(x-84.8,8.7));
    const lean=.44+.56*definition;
    const triceps=soft(x-52,13.1),jointLine=soft(x-74.6,7.4);
    const sweep=soft(x-89,17.3),palm=soft(x-94,14.6);
    const taper=soft(x-112,20.6);
    const heel=soft(x-129.7,3.48),styloid=soft(x-131.4,3.59);
    const notch=soft(x-68.7,8.3),point=soft(x-76.1,4.6);
    // The flatter side of the forearm runs further towards the hand
    // than the rounded muscle that rises on its outside. Resolve both
    // into the original wrist or bracelet well ahead of the binding.
    const mass=sculpt*(.14+.58*definition)*(1-ramp((x-106)/14));
    const peak=soft(x-87,10.9),fall=soft(x-106,16.3);
    const shaft=soft(x-95,20.6),drop=soft(x-80,10.2);
    const shave=lean*(.93*triceps+1.12*notch+.51*jointLine+1.89*sweep+1.28*taper);
    // The same pattern can fall over a compact, fleshy arm or over a
    // long lean one. Keep those differences clear below the sleeve too.
    // Both ends fade back to the measured cuff and wrist-band seats.
    const outline=p.fit.heavy?.99*soft(x-61,16)+.75*soft(x-91,14):
      p.fit.slim?-1.35*soft(x-58,16)-.88*soft(x-98,18):
      p.fit.athletic?.48*soft(x-55,8)-.23*soft(x-64,5.9):0;
    for(let i=0;i<n;i++){
      const angle=i*2*Math.PI/n;
      const cs=Math.cos(angle),sn=Math.sin(angle);
      // Long grain and a few short bias folds at the points of strain.
      // A single circular wave here would give every sleeve a ribbed outline.
      let ridge=0,shade=1;
      if(cloth){
        const a=angle*side+.011*(x-28)+side*.19;
        const grain=.33*Math.sin(5*a)+.21*Math.cos(8*a+.021*x);
        const axilla=sat(.22-.75*sn*side+.43*cs);
        const pull=x-22+12*Math.cos(a+.51)+4*Math.sin(a*2);
        const pleat=x-44+9*Math.cos(a-.53)-8*Math.sin(a);
        const hold=x-53+9*Math.cos(a+.63);
        const fold=.83*axilla*(1.12*soft(pull,4.85)-1.41*soft(pull-4.9,3.18))
          +(.48+.35*cs)*(soft(pleat,5.4)-.96*soft(pleat+5.65,3.29))
          +(rolled?.7:.17)*(soft(hold,3.65)-soft(hold-3.02,3.97));
        const plait=rolled&&x>=finishAt?
          .57*Math.sin(a*3+.27*x)+.45*Math.cos(5*a+.12*x)+.29*Math.cos(2*a-.55*x):0;
        ridge=player?crease*(.61*grain+.21*fold):crease*(grain+.54*fold)*(suit?.88:1.21)+plait;
        const seam=armhole?soft(x+19.58,.84):soft(x+17.4,.68);
        shade=1-.42*seam-.18*axilla*soft(x-12,16);
        if(armhole){
          // The folded allowance runs inside the edge of the actual
          // armhole. A small ridge catches light along the needle line.
          shade*=1+.19*soft(x+17.62,.91)-.071*soft(x+15.69,1.31);
        }else if(short){
          const seam=soft(x+9.11,1.07);
          const lip=soft(x+7.46,.86);
          const welt=soft(x+10.76,.71);
          shade*=1-.29*seam+.17*lip+.07*welt-.061*soft(x+5.94,1.41);
        }else if(player)shade*=1-.41*soft(x+8.71,.66)+.39*soft(x+7.57,.57)-.19*soft(x+5.89,.62);
        else if(suit)shade*=1-.38*soft(x+9.53,.76)+.18*soft(x+8.41,.61);
        if(rolled){
          shade*=1-.31*soft(a-1.37,.033);
          shade*=1-.13*soft(x-66.38,.53);
        }
      }
      const folds=cloth&&(player?x>-5:x>3)&&x<finishAt?creaseField(x,cs,sn,suit?1:rolled?2:0,side):null;
      if(folds){
        const weight=player?fullness*ramp((finishAt-x)/4.31)*ramp((x+5)/12):ramp((finishAt-x)/3.26)*ramp((x-4)/19);
        if(short){
          // Pinch two short bias folds into the armhole when raised.
          // Let the broad lower one unwind as the arm hangs loose.
          const sideAngle=sn*side;
          const across=cs*.72+sideAngle*.61;
          const a=x-22.4+12.71*across-4.33*sideAngle;
          const b=x-30.8-9.51*cs-7.61*sideAngle;
          const tuck=soft(a,4.21)-.72*soft(a-3.87,2.54);
          const stretch=soft(b,6.8)-.83*soft(b+5.88,3.51);
          const gather=ramp(.47-.81*sideAngle);
          const scale=blouse?1.11:sprint?.92:1;
          const gatherLine=x-11+7.76*cs+13.71*sideAngle;
          const fan=soft(gatherLine,4.41)-.68*soft(gatherLine-3.93,2.31);
          const rest=scale*(.071*stretch+.043*across*tuck);
          const lift=scale*(.081*tuck*(.16+gather)+.041*stretch+.052*fan);
          folds[0]=.68*folds[0]+.72*rest;
          folds[1]=.68*folds[1]+.72*(lift-rest);
          if(fitted){
            // The cloth eases into the narrower band on the bias.
            // Lifting the shoulder pulls most of the slack back out.
            const roll=.065*soft(x-finishAt+4.6+3.2*across,4.8);
            folds[0]+=roll;
            folds[1]-=.83*roll;
          }
          shade*=1+.18*tuck*gather+.063*stretch+.09*fan;
        }
        folds[0]*=weight;folds[1]*=weight;
      }
      let X=x;
      if(linen&&cloth&&x>1){
        // Preserve the fit against the waistcoat. On the outside,
        // a long hanging fold gives way to a shorter diagonal as
        // the arm rises. Use the same cloth motion as the cap.
        const outside=sn*side,open=ramp((outside+.22+.17*cs)/.415);
        const {turn}=item,at=turn?turn[0]:x;
        const free=ramp((at-1)/15)*ramp((35-at)/10);
        const bias=at-21.8+9.6*cs-6.8*outside;
        const gather=at-15.2-6.4*cs-6.2*outside;
        const hang=pleat(bias,4.98)+.54*pleat(bias+10.47+4.8*outside,4.12);
        const tuck=pleat(gather,4.64)+.61*pleat(gather-10.1-3.6*cs,4.7);
        if(folds&&open){
          const keep=1-open*(1-.46*free);
          folds[0]=keep*folds[0]+.105*open*free*hang;
          folds[1]=keep*folds[1]+.105*open*free*(tuck-hang);
        }
        const roll=turn?turn[1]-r-ridge:0;
        const shadow=turn?turn[2]/light-1:0;
        X+=open*(at-x);
        ridge+=open*(roll+1.58*free+.18*soft(at-35.32,6.49));
        shade*=1+(.73+.27*open)*shadow+.22*(.49+.51*open)*free*(.61*hang+.39*tuck);
      }
      // Carry the two long forearm masses across the twist. The thumb
      // side fills earlier, the thin ridge of the ulna runs to the cuff.
      const ext=sn*side,arc=angle*side+.018*(x-79);
      const ulnar=soft(ext+.83,.17)*sat(.51-.81*cs);
      const bellies=.52*Math.sin(3*arc)+.44*Math.cos(2*arc+.88);
      const carpal=.136*Math.cos(9.37*cs+.038*x)*sat(.53-.89*ext);
      const muscle=cloth?0:(1-sculpt)*(swell*bellies+radial*(.77*ulnar-.42+.27*cs)
        +elbow*.11+carpal*tendon+.54*wristRidge*(cs*cs-.34));
      const flex=(cloth?.61:.31)*cs**2*Math.sin(x*.076);
      let Y=(r+ridge+muscle)*cs*a+(cloth?.37:1)*flex*(1-k);
      let Z=(h+ridge+muscle)*sn*a;
      let plane=0,blush=0;
      if(sculpt){
        // From the shirt, the biceps falls into the thumb-side sweep
        // of the brachioradialis. Keep the triceps longer underneath.
        const back=sat(-cs),front=sat(cs),inner=sat(-ext),outer=sat(ext);
        const groove=soft(cs-.11+.014*(x-52),.26);
        const biceps=triceps*(.61*front+.3*back-.81*groove);
        const joint=jointLine*(.9*ext*ext-.03*front)+1.41*point*back*back;
        // A short high mass on the radius crosses a longer flexor
        // plane. Below them, the ulna is a straighter, flatter edge.
        const bridge=soft(ext-.54+.023*(x-82),.41)*front;
        const flexor=soft(cs-.22+.027*(x-90),.41)*inner;
        const extensor=soft(cs+.32-.016*(x-84),.47)*outer;
        const channel=soft(cs-.64+.021*(x-91),.19)*inner;
        const radius=sweep*(1.21*bridge+.16*front)+palm*(1.34*flexor+1.3*extensor-.48*channel);
        const ulna=soft(x-99,22.7)*back*back;
        // Both wrist bones rise slightly from the shallow hollows.
        // The tendons continue into the palm at different angles.
        const cord=soft(cs-.24+.013*(x-119),.19)*inner+soft(cs+.16,.22)*outer;
        const hollow=soft(cs+.46+.013*(x-97),.19)*inner;
        const edge=soft(cs-.09+.015*(x-89),.21)*outer;
        const wrist=.51*tendon*cord+.46*heel*front+.44*styloid*back;
        const relief=biceps+joint+radius+wrist-.46*ulna-.36*sweep*(hollow+edge);
        const under=p.fit.heavy?.73*triceps*back:0;
        const offset=cut*relief+sculpt*(outline+under-shave);
        Y+=a*cs*offset+cut*(.48*triceps+.34*jointLine+.70*palm+.3*taper);
        Z+=a*sn*(offset-cut*(.39*triceps+.42*palm+.31*taper));
        // A sloping plane follows the ulna with a shallower facet
        // beside it. Carry some of the turn in the vertex colour so
        // the planes stay legible in the shade during extension.
        const dorsal=ext-.31+.012*(x-90);
        const pad=soft(dorsal,.37)*back;
        const channelSide=soft(dorsal+.38,.34)*back;
        const lip=soft(dorsal+.81,.41)*back;
        const slope=shaft*(.96*pad-.27*channelSide+.64*lip);
        const cap=soft(x-76-4.18*ext,6.33)*back;
        const bulge=peak*soft(dorsal-.54,.39);
        const form=slope+.86*cap+1.22*bulge+.43*peak*front
          -.87*notch*outer-1.31*fall*(1+.23*outer)-.81*drop*inner;
        Y+=mass*(cs*form+.16*peak);
        Z+=mass*(sn*form+.59*side*peak);
        const hollowTone=.15*hollow+.13*edge+.15*channel;
        plane=cut*(.15*relief-.105*groove*triceps-hollowTone*palm-.17*back-.073*inner+.125*cord*tendon);
        plane-=.08*shape*soft(x-70.5,4.2)*soft(cs-.47,.56);
        plane+=mass*(shaft*(.48*pad-.28*channelSide+.17*lip)+.31*bulge
          -.21*drop*outer-.13*notch+.31*cap-.18*inner*peak);
        blush=sculpt*(.71*jointLine+.48*soft(x-81,9)*back+.33*heel-1.01*cord*tendon-.45*channel*sweep);
      }
      if(hooped&&x<length+11){
        const turn=ramp((x-17)/19)*(1-ramp((x-length)/11));
        X+=turn*(1.09*Math.cos(2*angle+.37*side)+.81*sn+.69*cs);
      }
      if(!player){
        const shift=rolled?Math.sin(2*angle+.32)*1.37+Math.sin(angle+.18)*1.27:sn*.76;
        const skew=(rolled?.52+.72*soft(x-61,2.69):.46)*Math.cos(angle*3)
          +(rolled?2.33*soft(x-60.14,3.81)*Math.cos(angle+.78):0);
        const adjusted=cloth||x<=length+.29?1:rolled?1-ramp((x-length-.29)/7.88):0;
        X+=adjusted*(skew+shift)*sat((x-8)/20)*(suit?.37:1);
      }
      if(rolled&&!cloth){
        // A rolled sleeve leaves a softer, fuller forearm over the table.
        const mask=ramp((x-68)/7)*(1-ramp((x-100)/15));
        const ridge=.46*soft(x-86,7.81)*ext-.96*soft(x-78.9,5.03)*cs*ext;
        Y+=mask*(ridge-.33-.44*soft(x-99,12))*cs;
        Z+=mask*(ridge-.72-.79*soft(x-76,5.8))*sn;
        shade*=1+mask*(.052*ridge-.079*ulnar-.089*soft(x-73,5));
      }
      const value=light*shade*(1+.063*ridge+.073*cs+.064*muscle-.13*sat(-sn*side)+plane);
      const bloom=cloth?0:.67*elbow+.17*swell+.17*tendon+blush;
      const lightSkin=cloth?0:sat((c.r-.23)/.59)*swell;
      const printed=patterned&&cloth&&x<=finishAt&&(!checks||x> -7.54);
      if(printed)rgb.push(value,value,value);
      else rgb.push(c.r*value*(1+.048*bloom-.061*lightSkin),
        c.g*value*(1-.092*bloom-.017*lightSkin),c.b*value*(1-.062*bloom+.036*lightSkin));
      if(cloth&&!player)uv.push(angle*14.71,x,suit&&x<=120.33?20:24);
      else if(cloth)uv.push(angle<Math.PI?angle:angle-2*Math.PI,
        j<turnAt?length-x:x-length,printed?(silk?9:8):type);
      else uv.push(angle,x,type);
      // Lay both halves of the sleeve flat for the print. Projecting
      // onto its diameter stretches dots and stripes across the seams.
      if(type===6)textile.push(cs,sn);
      else if(patterned){
        textile.push(.5+.247*side+.106*(1-4*Math.min(i,n-i)/n),id==='rhea'?.032:panel?Math.min(.092,.075-.0016*x):.73-x*.0091);
      }
      const restAt=(j*n+i)*6;
      base[restAt]=X;base[restAt+1]=Y;base[restAt+2]=Z;base[restAt+3]=hem;
      if(folds){base[restAt+4]=folds[0];base[restAt+5]=folds[1];}
      if(j){
        const u=j*n+i,t=j*n+(i+1)%n;
        faces.push(u-n,t-n,u,t-n,t,u);
      }
    }
  }
  const handSkin=hand.geometry.attributes.color;
  const handPoint=hand.geometry.attributes.position;
  for(const [i,ix] of border.entries()){
    const y=handPoint.getY(ix),z=handPoint.getZ(ix);
    const restAt=(last+i)*6;
    base[restAt]=139;base[restAt+1]=y;base[restAt+2]=z;
    rgb.push(handSkin.getX(ix),handSkin.getY(ix),handSkin.getZ(ix));
    uv.push(i*2*Math.PI/border.length,139,5);
    if(patterned)textile.push(0,0);
  }
  // Advance whichever loop has the next vertex in angular order.
  // This yields a closed strip for both the rolled and tailored sleeves.
  for(let a=0,b=0;a<n||b<border.length;){
    const u=last-n+a%n,t=last+b%border.length;
    if((a+1)*border.length<=(b+1)*n){
      faces.push(u,last-n+(a+1)%n,t);
      a++;
    }else{
      faces.push(u,last+(b+1)%border.length,t);
      b++;
    }
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('finish',new T.Float32BufferAttribute(uv,3));
  geo.setAttribute('position',at);geo.setIndex(faces);
  if(patterned)geo.setAttribute('uv',new T.Float32BufferAttribute(textile,2));
  // Give solid knitted panels the same roughness as the printed jersey.
  // Bare arms have their own response in sleeveMaterial.
  const mat=new T.MeshStandardMaterial({roughness:fitted?.86:.69,metalness:0,vertexColors:true,map:patterned?p.print:null});
  const hinge=new T.Vector4(0,0,0,length);
  if(player)mat.defines.PLAYER_ARM=1;
  mat.onBeforeCompile=player?sleeveMaterial(finish,hinge,hooped):finish;
  const mesh=new T.Mesh(geo,mat);
  mesh.frustumCulled=false;upper.add(mesh);
  const armDir=new T.Vector3(),hole=new T.Vector3(.061,-.316,.943*side).normalize();
  const toHole=new T.Quaternion(),inv=new T.Quaternion(),spin=new T.Quaternion(),full=new T.Quaternion();
  const sleeveBase=Array.from({length:n},(_,i)=>({
    ray:new T.Vector3(0,Math.cos(2*Math.PI*i/n),Math.sin(2*Math.PI*i/n)),
    edge:new T.Vector3(),drape:new T.Vector3(),deltoid:new T.Vector3(),
    cut:0,band:0,ease:0,tension:0,crown:0
  }));
  const chest=upper.parent.geometry.attributes.position;
  if(armhole)for(const [i,section] of sleeveBase.entries()){
    section.anchor=armhole[i];
    const phi=2*Math.PI*(i+(side>0?-3:7))/n;
    section.arc=Math.cos(phi);
    section.front=-side*Math.sin(phi);
  }
  const midArm=new T.Quaternion();
  const carpus=wristArc(hand,player?.042+.083*sat((w-.87)/.32):0);
  const forward=new T.Vector3(),pull=new T.Vector3();
  // The tip of the elbow lives on a very short radius. Blend adjacent
  // sections in their rest spacing so the skin rolls over the pressure
  // point without a hard ring when the arm draws back.
  const spanRows=[],stride=3*n;
  if(bareArm)for(let j=0;j<rows.length;j++){
    const x=rows[j].x;
    const start=short?55:length+4,end=band?108:123;
    if(x<start||x>end)continue;
    const width=Math.min(end-x+1,(short?4.9:3.36)+(band?.62:3.06)*ramp((x-81)/18));
    const f=.292*ramp((x-start)/(short?10:6))*ramp((end-x)/13);
    let a=j-1,b=j+1;
    while(rows[a].x>x-width)a--;
    while(rows[b].x<x+width)b++;
    const u=(x-width-rows[a].x)/(rows[a+1].x-rows[a].x);
    const v=(x+width-rows[b-1].x)/(rows[b].x-rows[b-1].x);
    spanRows.push({j:j*stride,a:a*stride,b:b*stride,u,v,f});
  }
  const smooth=new Float32Array(stride*spanRows.length);
  function softenElbow(){
    const points=at.array;
    let k=0;
    for(const {j,a,b,u,v,f} of spanRows){
      const left=f*(1-u),right=f*v,mid=1-2*f;
      for(let i=0;i<stride;i++){
        smooth[k++]=mid*points[j+i]+left*points[a+i]+(f-left)*points[a+stride+i]
          +right*points[b+i]+(f-right)*points[b-stride+i];
      }
    }
    if(spanRows.length)points.set(smooth,spanRows[0].j);
  }
  function flex(){
    armDir.copy(unit).applyQuaternion(upper.quaternion);
    inv.copy(upper.quaternion).invert();
    toHole.setFromUnitVectors(armDir,hole).multiply(upper.quaternion);
    // The set-in sleeve meets a fixed oval on the jacket. The top
    // leaves the trapezius at a shallow angle, while the underside
    // gathers into the armpit. Only the outer edge follows the humerus.
    midArm.copy(toHole).slerp(upper.quaternion,.52);
    const lift=sat(.38+.51*armDir.x+armDir.y*.78);
    const travel=cap.vector();
    const reach=p.fit.studio?0:ramp((armDir.x+.04)/.86)*ramp((armDir.y+.71)/.66);
    // The flexed upper arm leaves the chest on a diagonal. A raised
    // shoulder rolls out. A low shoulder sinks back into the cloth.
    // The seam descends with a lowered arm. Retain the shoulder
    // point when the elbow comes right against the side of the ribs.
    const slope=short?ramp((.06-armDir.y)/.76):0;
    const drop=slope*(1-.30*ramp((-armDir.y-.78)/.21));
    const slack=rolled?ramp((-armDir.y-.18)/.56):0;
    const back=rolled?ramp((.86-armDir.x)/.57):0;
    if(p.fit.studio)cap.press();
    forward.copy(unit).applyQuaternion(fore.quaternion);
    const angle=Math.acos(Math.max(-1,Math.min(1,forward.x)));
    pull.copy(forward);pull.x=0;pull.normalize();
    const flexion=ramp((angle-.29)/1.76);
    // A straight arm has no stable plane of rotation. Let the relief
    // settle before full extension, including during a reverse seek.
    const tension=ramp(angle/.81),pressure=.32+.68*flexion;
    hinge.set(pull.y,pull.z,flexion,length);
    const w=p.fit.sleeve;
    for(const section of sleeveBase){
      const {ray,edge,drape,deltoid}=section;
      if(player){
        // The top edge sits against the biceps while the loose side
        // falls away. Lifting the arm draws the underarm seam inward.
        const y=ray.y,z=ray.z*side;
        const above=v.copy(ray).applyQuaternion(upper.quaternion).y;
        const lobes=4*y*y-1;
        const turn=1.17*y*(lobes-2)-.86*z*lobes+.67*y*z;
        const vent=(1-reach)*soft(y-.58,.38)*ramp(z/.66);
        section.tension=flexion*ramp(.51+.71*ray.dot(pull));
        section.cut=(long?.34:length>60?.69:1)*(1.67*y-1.42*z+turn
          +reach*(2.52*y+.79*z)-2.47*vent-1.63*section.tension);
        section.ease=(long?.51:1)*(.57-.84*above+.47*turn-.31*y*z+1.25*vent);
        if(short){
          // Keep the rim close over the biceps and let the bottom fall
          // away into a broader oval. The support arm hangs lower.
          const fall=ramp(.38-.84*above)*(1-.53*reach);
          const swing=blouse?1.29:sprint?.62:.87;
          section.ease+=swing*(1.21*fall-.53*z*above-.29*turn);
          // A soft blouse pulls taut with the arm raised. On the
          // support arm the inner rim rests against the shirt.
          if(blouse)section.ease-=reach*(.71*ramp(.61-.81*above)+.62*Math.max(0,section.ease));
          if(side<0)section.ease-=ramp(-z)*Math.max(0,section.ease+.07);
          // Let gravity shape the hem. The cuff rides up against
          // the biceps as the returning arm comes into the draw.
          section.crown=ramp((above-.19)/.79);
          // A bound edge is still free to buckle. Give the lower
          // quadrant extra length as the cuff hangs off the muscle.
          // The opposite diagonal pulls up over the elbow on the draw.
          const crease=soft(y-.37,.48)*ramp((z-.11)/.73);
          const ridge=soft(y+.51,.51)*ramp((z+.14)/.73);
          const hang=ramp(.51-.76*above);
          const lay=soft(y+.15,.57)*ramp(.07-1.13*z);
          const tension=section.tension*reach;
          const give=fullness*(sprint?.63:hooped?.57:blouse?1.18:1);
          section.cut=.69*section.cut+.66*above+.78*z-2.08*tension+
            give*(1.73*hang+1.44*ridge-1.94*crease-.93*lay-.43*turn);
          section.ease=.53*section.ease+.53*fall+
            give*(1.07*hang+1.58*ridge-1.14*crease+.61*lay-.21*above-.68*tension);
          if(side<0)section.ease-=ramp(-z)*Math.max(0,section.ease-.36);
          // On the lower rim two flutes gather around a drawn-in
          // section. Keep the upper side over the bent muscle quiet.
          const pleat=soft(y+.96,.151)*hang;
          section.ease+=give*(1.34*lay-2.51*pleat+.61*z*hang);
          section.cut+=give*(.97*lay-.73*pleat);
          // As the inner edge settles, the underside of the binding
          // runs against the arm before its topstitch reaches the skin.
          if(section.ease<0)section.ease*=.46/(.46-section.ease);
          if(fitted)section.ease=.33*section.ease+.38*fall;
        }
      }
      v.copy(ray).applyQuaternion(toHole);
      const sy=v.y/.949,sx=v.x;
      const top=sat((sy+.16)/1.07);
      // Gather the underside into a shallow armhole as the elbow comes up.
      const pit=sat(.72-.8*sy)*reach;
      const crown=reach*sat(.49+.76*sy);
      let follow=1;
      if(armhole){
        edge.fromBufferAttribute(chest,section.anchor);
        const {arc,front}=section;
        const crest=ramp((arc+.22)/1.11);
        const under=ramp((.01-arc)/.93);
        drape.set(edge.x-1.11*front+reach*(2.62+1.44*crest),
          edge.y-1.04*crest+1.65*under+reach*.48,
          edge.z+side*(6.37+2.13*crest-5.22*under));
      }else{
        const Y=(suit?13.51:14.14)-(1-sy)*(14.1+7.97*w)+pit*(2.11-1.26*sx);
        const X=-1.36+((suit?21.69:20.32)*w+1.56)*sx+pit*(1.15-.23*sx)-.46*crown;
        const [a,b,r]=p.fit.sections(Y);
        const layer=suit?3.6:rolled?1.68:.16;
        const k=(2*X-a+b)/(a+b+2*layer);
        const Z=(r+layer)*Math.sqrt(Math.max(.058,1-k*k));
        follow=ramp((Y+64)/56)*ramp((Z-p.fit.shoulder*.39)/(p.fit.shoulder*.451));
        edge.set(X,Y,(Z-1.39-1.61*pit)*side).addScaledVector(travel,follow);
        drape.set(X+(1.31-1.74*slack)*sx+1.85*pit+3.19*crown,Y-1.37+(suit?2.71:1.02-.76*back)*top+pit*.28,
          (Z+6.42+(suit?9.34:6.04-2.18*back)*top-3.47*pit)*side)
          .addScaledVector(travel,follow);
        if(player){
          // Keep the underside of the seam inside the shirt as the
          // humerus rolls forward. The outer shoulder still rolls over.
          const gather=pit*ramp((.15-sy)/.76);
          // Turn the leading rows inside the armhole, particularly at
          // the rear of a raised arm. Let the stitched welt emerge later.
          edge.x*=short?.81:.83;
          edge.y-=1.81*top;
          edge.z-=side*(3.15*gather+4.76+1.23*top);
          drape.z-=side*(2.01+5.41*gather);
          drape.y+=1.29*top+2.48*gather;
          if(short){
            // Pull the sleeve head into the armhole as the player reaches.
            // Raise the top, take an extra tuck at the rear of the arm.
            const rear=ramp(.33-.89*sx)*(.33+.67*reach);
            edge.x-=.36*rear;
            edge.y+=1.04*top;
            drape.x+=1.73*rear;
            drape.y+=(.31-4.25*drop)*top+.72*rear;
            drape.z+=side*(.88*drop*top+.62*sx*sx);
            drape.x+=1.53*sx*(1-reach);
            drape.z-=side*(1.41*rear+1.04*pit);
          }
        }
      }
      const radius=short?17.41+.88*top:
        (player?18.97:20.51)+(suit?2.84:1.68)*top-(2.61+1.16*top)*slack;
      deltoid.copy(ray).multiplyScalar(radius*w).applyQuaternion(midArm);
      deltoid.x+=2.17*pit+4.61*crown-1.57*slack*sx;
      deltoid.y+=pit*1.71-1.34*crown;
      deltoid.y-=1.88*back*top;
      deltoid.y-=top*((suit?-1.15:1.44)+1.49*(1-lift));
      if(player){
        if(short){
          deltoid.z-=side*.73*top;
          deltoid.x+=1.66*ramp(.4-.74*sx)*reach;
          deltoid.y-=top*(2.4+.94*reach+5.97*drop);
        }
        deltoid.y+=top*(2.06+2.24*reach+(p.fit.athletic?1.63:p.fit.heavy?.46:0));
        deltoid.z+=side*top*(1.16+.48*reach);
      }else if(suit){
        deltoid.y+=2.4*top;
        drape.y+=1.18*top;
      }
      if(armhole){
        const {arc,front}=section;
        const roll=ramp((arc+.31)/1.26),pitch=1-reach;
        deltoid.x+=front*2.31+reach*(1.24+1.09*arc);
        deltoid.y+=roll*(2.49*pitch-1.97)-1.81*ramp(-arc);
        deltoid.z+=side*(2.39+pitch*roll*1.93-1.83*ramp(-arc));
      }
      deltoid.addScaledVector(travel,.52*follow);
      deltoid.z+=side*(1.17+1.2*top-1.23*slack-1.65*pit-1.64*crown);
      edge.sub(upper.position).applyQuaternion(inv);
      drape.sub(upper.position).applyQuaternion(inv);
      deltoid.applyQuaternion(inv);
      if(armhole){
        // Shorten the compressed inside of the cap as the forearm
        // crosses the chest. Let the outside keep its original length.
        const gather=Math.max(0,.49*edge.x+.51*drape.x-8);
        drape.x-=.79*gather;
        deltoid.x-=.37*gather;
      }
    }
    if(fitted){
      // A doubled knit band resists the small folds in the loose fabric.
      // Fit a plane through the evenly spaced rays of the opening to
      // follow its changing tilt. Leave some give above the biceps.
      let center=0,y=0,z=0;
      for(const s of sleeveBase){
        center+=s.cut;
        y+=s.cut*s.ray.y;
        z+=s.cut*s.ray.z;
      }
      for(const s of sleeveBase){
        const plane=(center+2*(y*s.ray.y+z*s.ray.z))/n;
        // Keep part of the 1.24-deep inside facing under the lip.
        s.band=Math.max(-.78,.99+.58*(plane-s.cut));
      }
    }
    // Remove forearm pronation from the hinge. It belongs along
    // the radius and ulna, not in the inside of the elbow.
    full.setFromUnitVectors(unit,forward);
    spin.copy(full).invert().multiply(fore.quaternion);
    if(spin.w<0)spin.set(-spin.x,-spin.y,-spin.z,-spin.w);
    const tangent=Math.max(.001,Math.tan(.5*angle));
    const posePress=.31+.26*lift+.63*flexion;
    // Distribute a strong turn over more of the arm. On a deep draw
    // the short inside of the elbow cannot also take the whole twist.
    const unwind=bareArm?Math.max(ramp((.97-spin.w)/.46)*flexion,ramp((angle-2.32)/.36)):0;
    const deepBend=bareArm?ramp((angle-1.9)/.52):0;
    const spread=short?19*unwind:0;
    // At a full tuck the other hand may support the elbow. Preserve
    // the contact at that reach while the forearm turns into the palm.
    const support=1-ramp((angle-2.32)/.274),load=flexion*support;
    const bulge=side*tension*support*(.42+.58*flexion);
    const tipX=.595*Math.sin(.46*angle),tipY=.27+.74*Math.cos(.38*angle);
    const stretch=1-ramp((angle-.56)/1.14);
    const spanBias=bareArm&&!band?8.1*load*(1-unwind):0;
    const twistSpan=suit?30:39+spread+(band?0:11)*unwind+spanBias;
    // Interpolate rotation over the forearm so pronation is not
    // concentrated at the wrist crease. The hand and the sleeve keep
    // their world anchors, including when pinching the pocket watch.
    carpus.update();
    const span=35.64,limit=(span-3.15)/tangent;
    const sleeveArc=Math.min(span-9.02,10.76+13.18*tangent);
    const skinArc=Math.min(span-10.6,3.11+9.23*tangent);
    for(const [j,{x,type,shape=0,elbow,landmark}] of rows.entries()){
      const arcStart=9.02+1.58*shape,arcSpan=sleeveArc+(skinArc-sleeveArc)*shape;
      const outerRadius=shape*(p.fit.heavy?.43:-1.94);
      const cloth=type===4||type===7;
      const twist=sat((x-72+spread)/twistSpan);
      const phase=twist*twist*(3-2*twist);
      q.identity().slerp(spin,phase+.78*unwind*(twist-phase));
      const t=sat((x-124)/15);
      if(t>0)carpus.section(x-139);
      const breadth=t>0?carpus.breadth(x-139):1;
      const u=sat((x+21)/47),w1=1-u;
      const bump=long?0:.57*flexion*soft(x-77,7.5);
      const olecranon=long?0:(.88+shape*(1.82+1.06*definition))*flexion*soft(x-76.51,5.23);
      const settle=shape*flexion*ramp((115-x)/17);
      const contract=definition*shape*flexion*soft(x-54,8.08);
      const groove=elbow&&elbow.groove*pressure;
      const taper=elbow&&elbow.taper*pressure;
      const c0=w1**4,c1=4*w1**3*u,c2=6*w1*w1*u*u,c3=4*w1*u**3,c4=u**4;
      const seamLip=armhole?(x< -13&&x> -21?.12*soft(x+17.69,.91)-.091*soft(x+19.43,.78):0):
        rolled||x< -14||x> -5?0:suit?.34*soft(x+8.41,.86):
        short?.21*soft(x+7.42,.93)-.19*soft(x+9.13,.98)+.08*soft(x+10.81,.93):
        .44*soft(x+7.66,.83)-.11*soft(x+8.81,.72)-.09*soft(x+6.17,.74);
      // All points on one ring share the cuff's compression profile.
      let pinch=0;
      if(p.fit.tailored&&x>20&&x<=length+.25){
        const tuck=soft(x-length+4,7.36);
        const crease=soft(x-length+9,3.61)-soft(x-length+14,4.71);
        pinch=-.037*tuck*flexion-.033*crease*lift;
      }
      // Fold the binding back onto its original seam inside the sleeve.
      const bind=j<=turnAt?1:j===turnAt+1?.64:0;
      const stop=x===139?at.count:(j+1)*n;
      for(let i=j*n;i<stop;i++){
        const restAt=i*6,axial=base[restAt],Y=base[restAt+1],Z=base[restAt+2],hem=base[restAt+3];
        const section=sleeveBase[i%n];
        const X=axial+hem*(section.cut+bind*section.band);
        let gain=1+(cloth?hem*section.ease/18:0);
        if(base[restAt+4]||base[restAt+5]){
          if(player){
            const pressure=x>52?section.tension:reach;
            const taut=short?1-.77*section.crown:1;
            gain+=(base[restAt+4]+base[restAt+5]*pressure)*(.91+.29*section.tension)*taut;
          }
          else{
            const dot=(Y*pull.y+Z*pull.z)*.053;
            const inner=ramp(.59+.53*dot);
            const strain=(.083+.917*inner)*posePress;
            gain+=(base[restAt+4]+base[restAt+5]*strain)*(suit?.056:.042);
          }
        }
        if(pinch){
          // The cuff flattens over a bent biceps and bunches in the
          // armpit. Keep its skin boundary on the same oval.
          const inner=(Y*pull.y+Z*pull.z)/21;
          gain+=pinch*sat(.25+.87*inner);
        }
        if(rolled&&x<66){
          const front=Y*pull.y+Z*pull.z;
          gain+=.069*soft(x-32-.47*front,9.62)*sat(front/13)-.054*soft(x-49,5.71)*sat(-front/13);
          gain+=(.059*soft(x-29+.58*front,4.51)-.062*soft(x-35+.58*front,3.93))*sat(.7+front/19);
        }
        if(x<26){
          // A quartic curve carries a continuous tangent onto the
          // biceps. Keep cloth ripples as actual folds in the sleeve.
          const {edge,drape,deltoid}=section;
          const radial=c3+c4;
          v.set(14.25*c3+26*c4+(X-x)*radial,Y*radial*gain,Z*radial*gain)
            .addScaledVector(edge,c0).addScaledVector(drape,c1).addScaledVector(deltoid,c2);
          if(player)v.addScaledVector(section.ray,(gain-1)*c2*14.4);
          // Continue the same elbow compression across the cap join
          // at x=26. A hard start here bunches the cloth at full draw.
          if(short&&x>16){
            const height=gain*(Y*pull.y+Z*pull.z);
            const delta=Math.max(0,height-.63*limit);
            v.addScaledVector(pull,-delta*delta/(.37*limit+delta)*ramp((X-16)/25));
          }
          // A short welt and two rows of top stitching define the
          // armhole along the turn of the shoulder.
          if(seamLip)v.addScaledVector(section.ray,seamLip);
          if(!player&&x< -16){
            const returnLip=.44*soft(x+16.73,.62)-.34*soft(x+17.81,.58);
            v.addScaledVector(section.ray,returnLip);
          }
        }else if(t>0){
          v.set(0,Y*breadth,Z*breadth).applyQuaternion(carpus.rotation).add(carpus.pivot);v.x+=62;
          v.applyQuaternion(fore.quaternion);v.x+=77;
        }else{
          // Round the outside of the elbow around a short radius.
          // Lengthen the inside arc under compression, avoiding the
          // pinched hole left by linear blending at a deep draw.
          v.set(0,Y*gain,Z*gain).applyQuaternion(q);
          let height=v.dot(pull);
          // The biceps lifts on the draw. Compress only the tissue
          // facing the hinge so it can settle against the forearm.
          if(elbow&&tension){
            const {curve,knuckle,ball}=elbow;
            // The two epicondyles sit off centre, flanking a shallower
            // valley between the upper arm and the turning forearm.
            const sidePlane=side*(v.z*pull.y-v.y*pull.z)*.078;
            const across=sidePlane*sidePlane;
            const bed=height*.073;
            const inwards=ramp(.36+.81*bed);
            const fullness=curve*(1.31-.54*across)-groove*(.58+.73*inwards)
              +knuckle*(1.13+.79*sidePlane)*across
              +taper*(.57-1.38*sidePlane)*inwards
              +ball*(.95+.82*sidePlane)-.47*groove*across;
            const swell=1+.061*fullness*tension;
            v.multiplyScalar(swell);
            height*=swell;
            const raise=(.44*curve-.36*groove+.56*taper+.39*ball)*tension;
            v.addScaledVector(pull,raise);
            height+=raise;
          }
          if(contract){
            const lift=1.92*contract*ramp((height+3)/13);
            v.addScaledVector(pull,lift);height+=lift;
          }
          if(settle){
            const excess=Math.max(0,height-8.61*p.fit.arm);
            const compact=.83*settle*excess*excess/(3.81+excess);
            v.addScaledVector(pull,-compact);height-=compact;
          }
          if(bump>.004){
            const medial=height/13,back=ramp(.04-medial*1.02-shape*.39*(1+medial));
            const hollow=ramp(.07+medial*.75);
            const dent=-bump*.38*hollow-olecranon*back;
            v.addScaledVector(pull,dent);
            height+=dent;
          }
          // The outside ridge of a straight arm is fixed to the elbow.
          // Keep its profile in upper-arm space as the bend plane turns.
          if(landmark&&stretch){
            const back=ramp((4-v.y)/16),sidewall=side*v.z*.067;
            const ledge=.78*landmark.ulna-.62*landmark.point;
            const plane=ledge-.14*landmark.radius*sidewall;
            v.y+=stretch*back*plane*(1-.14*sidewall);
            v.z+=stretch*side*(.33*landmark.width*sidewall+.4*landmark.radius);
            height=v.dot(pull);
          }
          let point=0;
          if(landmark&&bulge){
            // Let the inside crease close at a slant and flatten the
            // opposite side. The radial head fills higher than the ulna.
            const across=side*(v.z*pull.y-v.y*pull.z)*.069;
            const rear=ramp((-height-1)/12),front=ramp((height+2)/14);
            const pit=landmark.press+landmark.fold*ramp(.54+.39*across);
            const shift=load*(landmark.ulna*rear-pit*front);
            v.addScaledVector(pull,shift);
            height+=shift;
            const width=bulge*(across*landmark.width+landmark.radius);
            v.y-=pull.z*width;
            v.z+=pull.y*width;
            point=load*landmark.point*rear*(1-.31*across);
          }
          const d=X-77;
          const inner=sat(.5+height/27);
          // At extreme flexion allow the inner fold to flatten before
          // the two faces of the elbow would pass through each other.
          const delta=Math.max(0,height-.63*limit);
          const compress=delta*delta/(.37*limit+delta)*ramp((61-Math.abs(d))/25);
          height-=compress;v.addScaledVector(pull,-compress);
          let radius=arcStart+inner*arcSpan+outerRadius*(1-inner);
          // As the forearm closes, carry the whole inside fold on one
          // radius. Neighbouring strips turning on different centres
          // could otherwise pass through each other under the watch.
          if(deepBend)radius+=(span-radius)*deepBend*ramp((inner-.37)/.34);
          if(angle<.002||Math.abs(d)>=radius){
            v.x=d;if(d>0)v.applyQuaternion(full);
          }else{
            const space=radius/tangent-height;
            // A circular arc shortens the inside and lengthens the
            // outside. Match the slope of the straight run at both ends.
            const u=d/radius,edge=1-Math.abs(u);
            const speed=.5*angle*space/radius;
            const easing=shape*(1-speed)*Math.abs(u)*edge/(Math.max(.04,speed)+4*edge);
            const theta=.5*(1+u*(1-easing))*angle;
            v.addScaledVector(pull,space*(1-Math.cos(theta)));
            v.x=-radius+space*Math.sin(theta);
          }
          // The olecranon is fixed to the forearm. Roll it around the
          // outside of the bend without inflating the whole cross section.
          if(point){
            v.x+=tipX*point;
            v.addScaledVector(pull,-tipY*point);
          }
          v.x+=77;
        }
        at.setXYZ(i,v.x,v.y,v.z);
      }
    }
    softenElbow();
    at.needsUpdate=true;
    poseNormals(geo);
    const normals=geo.getAttribute('normal');
    for(let i=last;i<at.count;i++){
      const restAt=i*6,y=base[restAt+1],z=base[restAt+2];
      v.set(-.052,y/7.33,z/4.73).normalize().applyQuaternion(carpus.rotation).applyQuaternion(fore.quaternion);
      normals.setXYZ(i,v.x,v.y,v.z);
    }
  }
  flex();
  return flex;
}
