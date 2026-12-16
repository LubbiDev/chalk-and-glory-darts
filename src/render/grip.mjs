// The hand and the dart share a line while held. Once the release has
// been sampled only the hand follows the animation, never the score.
import * as T from '../../vendor/three/three.module.min.mjs?v=160';
import {wristFromSteel,spareSeat} from './stroke.mjs?v=160';
import {fingers,seat,pitch} from './hand.mjs?v=160';
import {fitPinch} from './pinch.mjs?v=160';

const vector=(...a)=>new T.Vector3(...a);
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=k=>{const t=sat(k);return t*t*(3-2*t);};
const scale=.0426,upMs=191,downMs=167;
const tones={one:'#e8b899',two:'#c17f63',three:'#a85b3f',four:'#773e33',five:'#492622'};
const opens=[.028,.021,.026,.023,.019];

// The hand by the lens has a view of the board lamp and the warm room
// behind it. Keep the open pose for its paint and the moving pose for light.
function lampFinish(shader){
  shader.vertexShader='attribute vec3 finish; varying vec3 stroke, objectPt;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    stroke=finish;
    objectPt=position;
  `);
  shader.fragmentShader='varying vec3 stroke, objectPt;\n'+shader.fragmentShader;
}

// Soft penumbra of one phalanx on the next. Evaluate the distance to
// the lamp ray at the vertices only. No board shadow or extra pass.
const lampRay=`
  uniform vec2 gripLight;
  centroid varying float knuckle;
  varying vec3 lampDir;
  vec3 boardSource(){
    float facing=gripLight.x<0. ? -gripLight.y : gripLight.y;
    return normalize(vec3(-.416*facing,.804,.431));
  }
`;
const fingerShade=`
  float occluder(vec3 p,vec3 n,vec3 light,vec3 a,vec3 b,float r){
    vec3 bone=b-a;
    vec3 crossRay=bone-light*dot(light,bone);
    float t=clamp(dot(p-a,crossRay)/(.001+dot(crossRay,crossRay)),0.,1.);
    vec3 h=a-p+t*bone;
    float depth=dot(h,light);
    float blur=.39+.34*max(0.,depth-r);
    float blocked=1.-smoothstep(r-blur,r+blur,length(h-light*depth));
    return blocked*smoothstep(.08*r,.97*r,dot(h,n))*smoothstep(.3*r,1.1*r,depth)/(1.+.0012*depth*depth);
  }
`;

function boardLight(material,hold,stems){
  const skin=material.onBeforeCompile;
  // The near hand sits in the thrower's light, in front of the venue haze.
  material.fog=false;
  material.defines.FIRST_GRIP=1;
  material.onBeforeCompile=function(shader,renderer){
    skin.call(this,shader,renderer);
    // Keep the samples on a curved knuckle or nail inside its own
    // triangle. An MSAA sample near the outline can straddle a face.
    for(const pass of ['vertexShader','fragmentShader']){
      shader[pass]=shader[pass].replaceAll('varying vec4 nailOrSkin','centroid varying vec4 nailOrSkin')
        .replaceAll('varying float coverAmount','centroid varying float coverAmount')
        .replaceAll('varying vec3 stroke','centroid varying vec3 stroke');
    }
    shader.vertexShader=shader.vertexShader.replace('#include <color_pars_vertex>',
      T.ShaderChunk.color_pars_vertex.replaceAll('varying','centroid varying'));
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_pars_fragment>',
      T.ShaderChunk.color_pars_fragment.replaceAll('varying','centroid varying'));
    shader.uniforms.gripLight=hold;
    shader.uniforms.gripPoint={value:stems?.[0]||vector(...seat)};
    shader.uniforms.sparePoint={value:stems?.[2]||vector()};
    shader.uniforms.spareAxis={value:stems?.[3]||vector()};
    shader.uniforms.gripAxis={value:stems?.[1]||vector(Math.cos(pitch),Math.sin(pitch),0)};
    shader.vertexShader=lampRay+fingerShade+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      lampDir=normalize(boardSource()*normalMatrix);
      vec3 side=vec3(1.,1.,handSide);
      vec3 pt=position*side,dir=lampDir*side,n=normal*side;
      knuckle=0.;
      for(int finger=0;finger<5;finger++){
        int j=finger*4;
        float r=finger==4?2.61:finger==3?1.72:2.1;
        float base=occluder(pt,n,dir,anchors[j],anchors[j+1],r);
        float tip=occluder(pt,n,dir,anchors[j+1],anchors[j+3],.95*r);
        knuckle=max(knuckle,max(base,tip));
      }
    `);
    shader.fragmentShader=lampRay+`
      uniform vec3 gripPoint, gripAxis, sparePoint, spareAxis;
      float stemShade(vec3 samplePt,vec3 center,vec3 axis,float r){
        vec3 shaft=center-samplePt;
        vec3 q=axis-lampDir*dot(lampDir,axis);
        float t=clamp(-dot(shaft,q)/(.001+dot(q,q)),-8.,8.);
        vec3 h=shaft+t*axis;
        float depth=dot(h,lampDir);
        float blur=.27+.23*max(0.,depth);
        float shade=1.-smoothstep(r-blur,r+blur,length(h-lampDir*depth));
        return shade*smoothstep(.37*r,1.08*r,depth)/(1.+.033*depth*depth);
      }
    `+shader.fragmentShader.replace('#include <transmission_fragment>',`
      {
        vec3 source=boardSource();
        vec3 plane=normalize(normal);
        float nl=dot(plane,source);
        float direct=mix(max(0.,(nl+.16)/1.16),smoothstep(.23,.612,nl),.46);
        float pool=smoothstep(-.6,.52,plane.y+.32*plane.z);
        float stem=stemShade(objectPt,gripPoint,gripAxis,gripLight.x<0. ? .59 : .9);
        if(gripLight.x< -1.)stem=max(stem,stemShade(objectPt,sparePoint,spareAxis,.59));
        float occlusion=max(knuckle,stem*min(abs(gripLight.x),1.));
        float open=1.-.926*occlusion;
        vec3 diffuse=mix(vec3(.316,.196,.171),vec3(.376,.38,.517),pool);
        diffuse+=vec3(1.665,1.581,1.422)*direct*open;
        diffuse*=1.-vec3(.438,.47,.488)*occlusion;
        totalDiffuse=diffuseColor.rgb*diffuse;
        totalSpecular*=vec3(.32,.29,.24)*open;
      }
      #include <transmission_fragment>
    `).replace('#include <opaque_fragment>',`
      {
        vec3 face=normalize(vViewPosition);
        vec3 plane=normalize(normal);
        float lift=max(.0,dot(plane,face));
        float facing=gripLight.x<0. ? -gripLight.y : gripLight.y;
        vec3 key=boardSource();
        vec3 strip=normalize(face+key);
        vec3 flash=reflect(-face,plane);
        float bone=smoothstep(3.,20.,abs(stroke.x));
        float sheen=pow(max(.0,dot(plane,strip)),22.)*(.24+.76*bone);
        float edge=pow(max(.0,dot(plane,normalize(vec3(.78*facing,.59,-.122)))),3.6);
        float fold=1.-smoothstep(.05,.44,lift);
        float outer=smoothstep(1.1,2.48,nailOrSkin.x)+.47*smoothstep(.32,.69,abs(stroke.y)/9.);
        vec3 nominal=max(diffuseColor.rgb,vec3(0.));
        vec3 lamp=vec3(.98,.973,1.)*sheen*.148;
        lamp+=vec3(.061,.154,.207)*edge*(.36+.6*outer);
        lamp+=vec3(.462,.281,.117)*fold*outer*smoothstep(.28,.9,dot(plane,key));
        outgoingLight+=lamp*(1.-.87*max(knuckle,coverAmount));
        // Ink catches the turnover at the edge of a rounded form.
        float grazing=1.-smoothstep(.055,.24,lift);
        outgoingLight*=1.-vec3(.386,.417,.41)*grazing;
        outgoingLight*=vec3(.957,.946,.93)*(1.-.124*smoothstep(.52,.78,nominal.r));
        if(stroke.z< -2.29){
          vec2 uv=nailOrSkin.xy;
          // A clipped nail shows the bed through the plate. Only the
          // last narrow crescent catches the pale edge of the board light.
          float r=nailOrSkin.z;
          float gloss=1.-smoothstep(.72,.99,r);
          float rim=smoothstep(.72,.98,uv.y+.17*uv.x*uv.x);
          float arc=abs(uv.x+.387-.14*uv.y+.22*uv.y*uv.y-.36*flash.x);
          float band=(1.-smoothstep(.04,.25+min(.14,fwidth(arc)),arc))*(1.-smoothstep(.16,.79,abs(uv.y)));
          float root=smoothstep(.38,.86,-uv.y+.17*uv.x*uv.x);
          outgoingLight*=mix(vec3(.853,.731,.749),vec3(.854,.938,1.052),rim);
          outgoingLight*=1.-vec3(.096,.161,.133)*root;
          outgoingLight+=vec3(.039,.017,.017)*gloss*(1.-root);
          outgoingLight+=.106*nominal*rim+gloss*(.081*sheen+.219*band)*vec3(1.,.955,.936);
          outgoingLight*=1.-.069*smoothstep(.856,1.04,r)*(1.-rim);
        }else{
          float q=nailOrSkin.x;
          // Creases follow the articulated skin around each hinge.
          // At normal play size let the folds merge into a wider shadow.
          float across=nailOrSkin.y,back=nailOrSkin.z;
          float pad=smoothstep(2.11,2.71,q);
          float hinge=q-(q<1.52?1.:2.);
          float joint=1.-smoothstep(.052,.31,abs(hinge));
          float aa=clamp(.52*fwidth(q),.007,.081);
          float tilt=sin(.48*stroke.y+.3*stroke.x);
          float ridge=hinge-(.092+.04*tilt)*across*across+.041*across*tilt;
          float crease=1.-smoothstep(.005,.03+aa,abs(ridge));
          float twin=1.-smoothstep(.003,.023+aa,abs(ridge+.128+.071*across));
          float lip=1.-smoothstep(.001,.049+aa,abs(ridge-.068));
          float centre=1.-smoothstep(.19,.88,abs(across+.18*tilt));
          float saddle=smoothstep(10.8,14.,stroke.y)*(1.-smoothstep(1.24,1.84,q));
          float line=(crease+.56*twin)*centre*(1.-5.*aa)*(1.-.46*saddle);
          float padTone=joint*(1.-.49*saddle)+.82*pad;
          outgoingLight*=1.+vec3(.018,-.063,-.069)*padTone;
          outgoingLight*=1.-vec3(.274,.341,.346)*line+vec3(.094,.08,.061)*centre*lip;
          float side=abs(across)*smoothstep(.025,.46,abs(back));
          outgoingLight*=1.-.186*side+.09*joint*back;
          float crown=smoothstep(.13,.77,back);
          outgoingLight+=.11*nominal*crown*joint*(1.-abs(across));
          // The pad at the base of the thumb rises out of the heel.
          // Follow its contour across the palm and into the web.
          if(stroke.z> -1.91){
            float u=stroke.x,v=stroke.y;
            float curve=v+3.5-.049*(u-6.3)*(u-6.3);
            float heel=smoothstep(2.,7.,u)*(1.-smoothstep(15.,20.,u));
            float inner=heel*smoothstep(-1.906,-1.84,stroke.z);
            float hollow=1.-smoothstep(.25,2.86,abs(curve));
            float muscle=1.-smoothstep(.51,5.,abs(curve-4.2));
            float arch=1.-smoothstep(.25,2.,abs(u-13.64+.24*v+.021*v*v));
            outgoingLight*=1.+inner*(.143*muscle-.258*hollow-.136*arch);
            // Tendons radiate out from the wrist towards the four
            // knuckles. Their high plane turns into a warm quarter tone.
            float back=1.-smoothstep(-1.911,-1.859,stroke.z);
            float span=.54+.022*clamp(u,0.,22.);
            float ridge=cos(1.31*(v+.38+.09*u+.29*sin(.23*u+v*.4))/span);
            float knuckles=1.-smoothstep(.41,4.24,abs(u-21.69+.046*(v-1.)*(v-1.)));
            float channel=(1.-smoothstep(19.,23.,u))*smoothstep(-2.6,12.1,u)*back;
            float high=smoothstep(.12,.99,ridge);
            outgoingLight*=1.+channel*(.126*ridge-.064+.129*high);
            outgoingLight*=1.-knuckles*back*vec3(.04,.162,.183);
            float wrist=1.-smoothstep(.11,3.6,abs(u-1.21-.23*v));
            outgoingLight*=1.-vec3(.041,.102,.128)*wrist;
            float muscleEdge=cos(.845*v+.114*u+.9*sin(.088*u+.11*v));
            outgoingLight*=1.+(.121*muscleEdge-.055)*(1.-smoothstep(-19.,8.,u));
          }
        }
        // A little brushwork on the planes near the lens. Fade fine
        // marks before they can shimmer on the far hand.
        float tooth=fract(sin(dot(floor(3.17*objectPt),vec3(37.9,18.7,5.44)))*16571.7);
        float weave=sin(.884*stroke.x+4.6*stroke.y+1.12*sin(.369*stroke.x-.84*stroke.y));
        outgoingLight*=1.+nearSkin*(.066*(tooth-.5)+.027*weave);
        // Warm bounce in deep skin shadows leaves the cool arena rim.
        float shadow=(1.-smoothstep(.06,.27,nominal.r))*(1.-.48*edge);
        outgoingLight*=1.+vec3(.106,.281,.054)*shadow;
        vec3 shaft=objectPt-gripPoint;
        float along=dot(shaft,gripAxis);
        float radial=length(shaft-gripAxis*along);
        // Narrow contact on the pads, soft occlusion around it.
        float print=1.-smoothstep(.78,3.2,radial);
        float seam=1.-smoothstep(.91,1.84,radial);
        float mark=gripLight.x*max(.89*print,seam)*(1.-smoothstep(4.,6.,abs(along)));
        // At the other hand the thumb pins one or two much thinner
        // stems. Their contact darkens the skin only, in palm space.
        if(gripLight.x<0.){
          float pad=1.-smoothstep(.39,2.26,radial);
          mark=pad*(1.-smoothstep(8.,13.,abs(along)));
          if(gripLight.x< -1.){
            vec3 second=objectPt-sparePoint;
            float offset=dot(second,spareAxis);
            float gap=length(second-spareAxis*offset);
            mark=max(mark,(1.-smoothstep(.39,2.26,gap))*(1.-smoothstep(8.,13.,abs(offset))));
          }
        }
        outgoingLight*=1.-mark*vec3(.668,.755,.823);
      }
      #include <opaque_fragment>
    `);
  };
}

// Continue the palm through the wrist. The original hand solver still
// owns its vertices and contact angles. Share its boundary indices,
// material and draw call with the forearm that comes up into shot.
function joinWrist(mesh,room,spare=false) {
  const arm=mesh.geometry,ring=mesh.userData.wrist,palmCount=arm.index.count;
  const distances=[0,1.6,3.3,5.1,7,9.2,11.5,14,17,20,24,29,35,42,50,57,62];
  const n=ring.length,start=arm.attributes.position.count;
  const faces=Array.from(arm.index.array);
  // Grow the buffers once, before their first upload. The finger solver
  // keeps its references to the original position and normal attributes.
  for(const attribute of Object.values(arm.attributes)){
    const size=attribute.itemSize;
    const array=new Float32Array((start+n*(distances.length-1))*size);
    array.set(attribute.array);
    attribute.copy(new T.BufferAttribute(array,size).setUsage(attribute.usage));
  }
  const {position,normal,finish,color,surface}=arm.attributes;
  const plane=vector(),pivot=vector(),axis=vector(1,0,0),direction=vector(),p=vector(),norm=vector();
  const hinge=vector(),q=new T.Quaternion();
  const layers=[];
  for(let j=1;j<distances.length;j++){
    const s=distances[j],row=start+(j-1)*n;
    const blend=smooth(s/21),muscle=smooth((s-7)/38);
    const rowData=[];
    for(let k=0;k<n;k++){
      const a=row+k,b=row+(k+1)%n,c=j===1?ring[k]:a-n,d=j===1?ring[(k+1)%n]:b-n;
      faces.push(c,a,d,d,a,b);
      const i=ring[k],y=position.getY(i),z=position.getZ(i);
      const ridge=.034*Math.exp(-(((s-7.1)/3.1)**2))*(y*y/53-.27);
      rowData.push([y*(1+ridge+.32*muscle),z*(1+.101*blend+.51*muscle)]);
      position.setXYZ(a,-s,y,z);
      const light=1-.105*muscle+.021*blend*y/7.33;
      color.setXYZ(a,color.getX(i)*light,color.getY(i)*light,color.getZ(i)*light);
      finish.setXYZ(a,-s,y,finish.getZ(i));
      surface.setXYZW(a,0,0,0,5);
    }
    layers.push(rowData);
  }
  const palmSpan=10.5,thumbSpan=16,heel=[];
  let span=palmSpan;
  const edges=ring.map(i=>vector(.02,position.getY(i)/7.33,position.getZ(i)/5.88).normalize());
  for(let i=0;i<start;i++){
    const x=position.getX(i);
    if(x<palmSpan||!spare&&x<thumbSpan)heel.push({i,thumb:x>=palmSpan,at:vector(),out:vector()});
  }
  arm.setIndex(faces);
  arm.boundingSphere=new T.Sphere(vector(),75);
  // Carry the turn into the heel of the hand. Each cross-section
  // follows the same circular bend, tangent to the arm at either end.
  let angle,radius;
  function section(x){
    if(x>=span){
      pivot.set(x,0,0);q.identity();
      return;
    }
    if(x<=-span){
      pivot.copy(direction).multiplyScalar(x);
      q.setFromAxisAngle(hinge,angle);
      return;
    }
    const a=angle*.5*(1-x/span);
    pivot.copy(plane).multiplyScalar(-radius*(1-Math.cos(a)));
    pivot.x=span-radius*Math.sin(a);
    q.setFromAxisAngle(hinge,a);
  }
  function pose(i,y,z){
    p.set(0,y,z).applyQuaternion(q).add(pivot);
    position.setXYZ(i,p.x,p.y,p.z);
    norm.applyQuaternion(q);
    normal.setXYZ(i,norm.x,norm.y,norm.z);
  }
  // A nearly full-width pad can leave distracting strips of skin
  // in its gutters. Trim only when an entire ring fits under the pad.
  // Use the final world matrices, including lift, offer and breath.
  const screen=new T.Matrix4(),rows=spare?4:6;
  let underPad=false;
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
    if(!underPad)return;
    arm.setDrawRange(0,arm.index.count);
    const pad=room.pad,view=camera.view;
    if(!pad||!view?.enabled||pad.width<view.width-28||pad.height<20)return;
    screen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
    for(let i=start+(rows-1)*n;i<start+rows*n;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(screen);
      const x=(1+p.x)*view.width*.5,y=(1-p.y)*view.height*.5;
      if(x<pad.left+4||x>pad.right-4||y<pad.top+4||y>pad.bottom-4)return;
    }
    arm.setDrawRange(0,palmCount+6*n*rows);
  };
  let stamp=-1;
  function bend(rotation,reach,show,celebrating=false,deck=false,raised=deck){
    // A centred pad can be much narrower than the viewport. Carry
    // both forearms out of frame even while the controls are up.
    underPad=deck&&!show;
    const end=show||deck?distances.length:1;
    arm.setDrawRange(0,palmCount+6*n*(end-1));
    arm.boundingSphere.radius=deck?320:75;
    const fresh=stamp!==position.version;
    if(end===1&&fresh)return;
    const stretch=deck?(spare?7.5:6.52):0;
    const taper=raised&&!spare;
    span=taper?thumbSpan:palmSpan;
    // Cache the unbent heel before either taper is applied. Rotation
    // can change the wrist and draw range with the grip held still.
    // As the palm turns down, keep the elbow outside the wrist.
    // Pointing the whole forearm at the lens hides the heel in a crease.
    const slope=raised?1.208-.843*reach:.8-.522*reach;
    if(celebrating)direction.set(-.29,.91,-.32);
    else direction.set(raised?.38+.07*reach:.535*reach,Math.sin(slope),Math.cos(slope));
    direction.normalize().applyQuaternion(q.copy(rotation).invert());
    angle=Math.acos(Math.max(-1,Math.min(1,direction.x)));
    plane.set(0,direction.y,direction.z).normalize();
    hinge.crossVectors(axis,plane);
    radius=span/Math.max(.000001,Math.tan(.5*angle));
    for(const {i,at,out,thumb} of heel){
      if(fresh){
        at.fromBufferAttribute(position,i);
        out.fromBufferAttribute(normal,i);
      }
      if(end===1||thumb&&!taper){
        if(!fresh){
          position.setXYZ(i,at.x,at.y,at.z);
          normal.setXYZ(i,out.x,out.y,out.z);
        }
        continue;
      }
      // On a small screen the whole heel is visible below the
      // thumb. Let its pad broaden gradually from the wrist ring.
      const rise=taper?smooth(at.x/span):1;
      const gradient=taper?.02-.086*sat(at.x/5):.02;
      norm.set(gradient,at.y/7.33,at.z/5.88).normalize()
        .lerp(out,taper?rise:smooth(at.x/6)).normalize();
      const width=taper?rise+(1-rise)/Math.max(1,Math.hypot(at.y/7.33,at.z/5.88)):1;
      section(at.x);
      pose(i,at.y*width,at.z*width);
    }
    for(let j=1;j<end;j++){
      const s=distances[j];
      // Space the last sections out below a raised wrist.
      section(-s-stretch*Math.max(0,s-28));
      const width=deck?1+.276*smooth((s-18)/37):1;
      for(let k=0;k<n;k++){
        const i=start+(j-1)*n+k,[y,z]=layers[j-1][k];
        norm.copy(edges[k]);
        norm.x=.02+.062*smooth(s/19);
        norm.normalize();
        pose(i,y*width,z*width);
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
    stamp=position.version;
  }
  return bend;
}

// Rest the spares in the opposite palm. The camera stays on the bed.
// The low hand turns to offer one stem and the pickup happens below
// the lower edge, so neither the point nor the hand crosses the board.
function reserveHand(scene,steel,room){
  const root=new T.Group(),ray=vector();
  const light={value:new T.Vector2(0,1)},stems=[vector(),vector(),vector(),vector()];
  const axis=new T.Quaternion().setFromAxisAngle(vector(0,1,0),-Math.PI/2);
  // Continue the heel of the palm down and out of the frame.
  const wrist=new T.Quaternion().setFromUnitVectors(vector(.94,.33,-.17).normalize(),
    vector(0,Math.sin(.8),Math.cos(.8)));
  let support,palm,source,skin,bend;
  let spares=[],previousCount=0,previousSlide=-1,previousOffer=-1,covered=false,behindDeck=false;
  root.visible=false;scene.add(root);
  function hide(){root.visible=false;}
  function equip(tone){
    const next=steel.children[0];
    if(!next?.children[1])return false;
    if(skin!==tone){
      if(palm){
        root.remove(palm);
        palm.geometry.dispose();
        palm.material.dispose();
      }
      skin=tone;
      support=fingers(root,{id:'oche',skin},-1,lampFinish);
      palm=support.mesh;
      boardLight(palm.material,light,stems);
      palm.material.color.multiplyScalar(.947);
      bend=joinWrist(palm,room,true);
      source=null;
    }
    // Share the chosen set's geometry, plating and flight pattern.
    if(next!==source){
      source=next;
      if(spares.length)palm.remove(...spares);
      spares=[next.clone(),next.clone()];
      palm.add(...spares);
      // Preserve a narrow highlight on foreshortened shafts at the
      // edge of the focal plane. Do not rescale the patterned vanes.
      for(const dart of spares){
        dart.children[0].scale.set(1.11,1.11,1);
        dart.children[1].scale.set(1.26,1.26,1);
        dart.scale.setScalar(1/scale);
      }
      previousCount=0;
    }
    return true;
  }
  function put(i,t){
    const dart=spares[i];
    // The lane asset points down -Z. Seat its stem at the same contact
    // on the index that the side camera uses for a +X stage dart.
    const slot=spareSeat(t,0);
    // Fan the flights out around the pad, keeping both stems pinned.
    const turn=1-2*t;
    dart.position.copy(slot.seat);
    // Roll onto the thumb pad as the second stem reaches the fingertip.
    dart.position.z+=.116*t*t;
    dart.quaternion.setFromEuler(new T.Euler(0,-.102*turn,.095*turn))
      .premultiply(slot.pose).multiply(axis);
    stems[i*2].copy(dart.position);
    stems[i*2+1].set(0,0,1).applyQuaternion(dart.quaternion);
    dart.translateZ(-.69/scale);
  }
  function show(camera,radius,side,tone,count,rise,offer,draw,edge,corner,feed=rise,extra=0,quiet=false){
    if(!count||rise<=0||!equip(tone)){hide();return;}
    root.visible=true;
    light.value.set(-count,side);
    // Turn into the last spare as it slides beneath the thumb.
    const slide=count===1?Math.max(previousCount===1?previousSlide:0,.9*smooth((feed-.52)/.48)):0;
    // The opposite palm turns in slightly while the pad is raised.
    if(count!==previousCount||slide!==previousSlide||offer!==previousOffer||
      behindDeck!==(edge>-1)||covered!==(edge>-1&&!extra)){
      // Keep the outer fingers cupped around both stems. Begin
      // opening them as the wrist turns to offer the front dart.
      support.offer(offer,0,0,0,1,slide);
      covered=edge>-1&&!extra;
      behindDeck=edge>-1;
      bend(wrist,0,!covered,false,behindDeck);
      put(0,slide);
      if(count===2)put(1,.9);
      spares[1].visible=count===2;
      previousCount=count;previousSlide=slide;previousOffer=offer;
    }
    const z=camera.position.z,f=camera.projectionMatrix.elements[5]*radius/z;
    const low=1-rise;
    // A settling breath moves the reserve alone. Keep the steel in
    // the throwing hand on the player's sampled line.
    const breath=quiet?0:Math.sin(performance.now()*.00167)*(1-draw)*(1-offer)*rise;
    const present=offer*(1-.64*low),collect=offer*(.28+.72*offer);
    const x=corner>=0 ? .637+.082*corner+.081*room.spread : .695;
    const y=corner>=0 ? .207-.045*corner+room.lift+.044*room.spread : .248;
    ray.set(0,0,0).project(camera);
    ray.x-=side*(x-.588*collect-.154*low+.004*breath)*f/camera.aspect;
    ray.y=edge+(y-(.399+extra)*low-.027*draw-.193*collect+.008*breath)*f;
    ray.z=.5;
    ray.unproject(camera).sub(camera.position).normalize();
    root.position.copy(camera.position).addScaledVector(ray,(.84-.038*present)*z);
    root.quaternion.copy(camera.quaternion);
    const depth=-ray.copy(root.position).applyMatrix4(camera.matrixWorldInverse).z;
    const k=(corner>=0 ? .0134-.00119*corner : .01352)*radius*depth/z;
    root.scale.set(k*side,k,k);
    palm.rotation.set(
      .054-.169*present+.134*slide+.067*draw+.017*breath,
      .338+.129*slide+.183*present-.084*low,
      (covered?.713:.612)+.227*present+.118*slide+.04*low);
    palm.position.set(-31,-4.5,-4).applyQuaternion(palm.quaternion);
  }
  return {show,hide,get visible(){return root.visible;}};
}

// Use the settled frame so stepping up to the board cannot swap
// between a bare dart and a pair of hands. Allow space for both grips.
function gripDeck(camera,radius,frame){
  if(!frame||!camera.view?.enabled)return null;
  const h=camera.view.height;
  if(frame.diameter){
    // Compact landscape and tall tablet windows can show the same
    // near hands when both wrist ends run below the viewport.
    return frame.diameter>=205&&h-frame.y>=.58*frame.diameter ? h : null;
  }
  const px=h/(2*frame.z*Math.tan(camera.fov*Math.PI/360));
  const r=radius*px,bottom=frame.bottomPx;
  const space=bottom-(h*.5+frame.y*px);
  // Keep the wrists below the numbers and within reach of the edge.
  return r>=86&&r<=460&&space>=1.024*r&&h-bottom<=2.52*r ? bottom : null;
}

// An empty, tightly closed hand. Leave clearance for the thumbnail
// across the first two fingers and for the four tips against the palm.
const clench=[
  [1.3,67,100,59,4.28],
  [1.4,74,102,62,4.6],
  [1.3,75,100,57,4.29],
  [2.1,79,99,54,2.66],
  [32,43.3,68,45,102.1]
];

export function firstGrip(scene,steel){
  const phone={spread:0,lift:0,pad:null};
  const supply=reserveHand(scene,steel,phone);
  const origin=new T.Group(),roll=new T.Group(),joint=new T.Group();
  origin.visible=false;
  scene.add(origin);origin.add(roll);roll.add(joint);
  joint.scale.setScalar(scale);
  const ray=vector(),hold={value:new T.Vector2(1,1)};
  const shade=[vector(...seat),vector(Math.cos(pitch),Math.sin(pitch),0)];
  const pose=new T.Quaternion(),front=vector(0,0,1);
  let skin=null,hand=null,active=false,lowering=false,quiet=false;
  const base=vector(),finish=vector(),startPose=new T.Quaternion(),current=vector(),held=vector();
  let raised=0,mark=0,drawn=false,reset=-Infinity;
  let cropped=false,address=0,rail=0,bend,edge=-1,corner=-1,lowBed=0,bearing=0;
  const wrist=vector(),end=vector();
  let grip=0,unit=1,swing=0,curl=0,lastCurl=NaN,lastView=-1;
  let spareCount=0,riseMs=upMs,view,rim,draw=0,extra=0;
  let pinchCount=3,position='centre',pinch;
  function configure(options){
    pinchCount=options?.fingers===2||options?.fingers===4?options.fingers:3;
    position=options?.position==='front'||options?.position==='rear'?options.position:'centre';
  }
  function dress(tone){
    // Seat the hand relative to the dart. No change to its aim, its
    // measured release sample or a flight that's already under way.
    const metal=steel.children[0]?.children[0]?.geometry;
    if(!pinch||pinch.count!==pinchCount||pinch.position!==position||pinch.metal!==metal){
      pinch=fitPinch(pinchCount,position,metal);
      shade[0].set(...seat).addScaledVector(shade[1],(pinch.slide-.046)/scale);
      lastCurl=NaN;
    }
    const color=tones[tone]||tones.two;
    if(color===skin)return;
    if(hand){
      joint.remove(hand.mesh);
      hand.mesh.geometry.dispose();
      hand.mesh.material.dispose();
    }
    skin=color;lastCurl=NaN;
    hand=fingers(joint,{id:'oche',skin},1,lampFinish);
    boardLight(hand.mesh.material,hold,shade);
    hand.mesh.position.set(0,0,0);
    bend=joinWrist(hand.mesh,phone);
  }
  // Release the thumb and the steadying fingers ahead of the index.
  // Fold only the free fingers as the wrist loads for the draw.
  function fit(goal){
    if(swing<opens[0])for(let i=0;i<5;i++){
      const release=smooth(swing/opens[i]);
      const angle=goal[i];
      for(let j=0;j<5;j++)angle[j]=pinch.angles[i][j]*(1-release)+angle[j]*release;
      if(i>=pinch.count-1&&i<4){
        // The little finger gathers first, the middle last. Keep
        // the last hinge soft as the knuckles come together.
        const load=sat((curl+.235)/.805);
        const gather=load*(1-load)*(i-2);
        const fold=(curl+.29*gather)*(1-release)*(i===1?.36:i===2?.62:1);
        angle[0]+=1.67*fold;
        angle[1]+=4.6*fold;
        angle[2]+=10.9*fold;
        angle[3]+=6.7*fold;
      }else if(i===1||i===2){
        // Let the narrow end roll free before the index. The wrist
        // is already turning in the first millisecond of the flight.
        const open=sat(swing/opens[i]);
        angle[2]-=(i===2?13.4:3.6)*open*(1-open)**2;
      }
    }
    // Rock the thumb pad off its edge so the wider barrel clears.
    const open=sat(swing/opens[4]);
    goal[4][1]+=15*open*(1-open)**2;
    if(cropped&&swing>.009){
      // The thumb slides along the barrel before it falls away.
      const leave=smooth((swing-.009)/.018)*(1-smooth((swing-.066)/.029));
      goal[4][0]+=2*leave;
      goal[4][1]-=6*leave;
      goal[4][2]+=leave;
      goal[4][3]+=2*leave;
    }
    if(cropped&&swing>.023){
      // Lead with the index, then soften the outside pair.
      const extend=smooth((swing-.028)/.039);
      const stagger=smooth((swing-.023)/.025)*(1-smooth((swing-.054)/.032));
      goal[0][0]+=3.3*extend+5.7*stagger;
      goal[0][1]-=2.4*extend+3.1*stagger;
      goal[1][0]-=1.8*stagger;
      goal[2][1]-=3.1*stagger;
      goal[0][2]+=1.8*extend;
      goal[1][1]+=1.2*extend;
      goal[1][2]-=1.6*extend;
      goal[2][0]-=1.1*extend;
      goal[2][2]+=6.3*extend;
      goal[3][0]-=2.4*extend;
      goal[3][1]+=4.8*extend;
      goal[3][2]+=8.1*extend;
      goal[4][0]-=11*extend;
      goal[4][1]+=6.8*extend;
      // After separation let the thumb fold back and the outer
      // fingers relax one after another, little finger first.
      const settle=smooth((swing-.057)/.067);
      goal[4][2]+=1.86*settle;
      goal[4][3]+=1.22*settle;
      if(corner<0){
        // Let the thumb fall back underneath the index once the barrel clears.
        const relax=smooth((swing-.054)/.057);
        goal[4][0]-=4*relax;goal[4][1]-=3*relax;
        goal[4][2]+=8*relax;goal[4][3]+=6*relax;
        goal[4][4]+=6*relax;
      }
      for(let i=1;i<4;i++){
        const relax=smooth((swing-.066+.004*i)/.068)*i;
        goal[i][0]+=1.4*relax;
        goal[i][2]+=4.76*relax;
        goal[i][3]+=3.01*relax;
      }
    }
  }
  function animate(t){
    hold.value.set(1-smooth(t/.014),roll.scale.x);
    // The same curl may need a different forearm after a rotation
    // or when the controls slide away. Cache what the bend uses.
    const wide=cropped&&corner<0;
    const show=cropped&&(edge<=-1||extra>0);
    const mode=(cropped?1:0)+(wide?2:0)+(edge>-1?4:0)+(show?8:0);
    if(!t&&!swing&&lastCurl===curl&&mode===lastView)return;
    lastCurl=curl;lastView=mode;
    // Ease through the same wrist hinge as the side view once the
    // fingers have opened. The compact camera keeps the original arc.
    const reach=cropped?smooth((t-.036)/.053):0;
    const flex=.0435*Math.tanh(t/.075)+.032*reach;
    const settled=smooth((t-.048)/.086);
    wristFromSteel(flex,joint.position,joint.quaternion);
    joint.rotateX(.382*reach);
    joint.position.multiplyScalar(scale);
    // Return to the common follow-through once the pads are open,
    // before the passing vanes can brush a rear grip.
    joint.position.z-=.394+pinch.slide*(1-smooth((t-.006)/.04));
    swing=t;
    hand.act(0,0,0,0,0,0,0,1-settled,settled,0,0,0,fit);
    // Both landscape cameras show the heel before release.
    bend(joint.quaternion,reach,show,false,edge>-1,wide||edge>-1);
  }
  // The kit turntable uses its own holder in the same coordinate
  // system as aim(). Its callouts track the pads in holder space.
  function preview(side=1,tone='two',pull=.65){
    dress(tone);
    supply.hide();active=lowering=false;
    origin.visible=steel.visible=true;
    origin.position.copy(steel.position);
    origin.scale.copy(steel.scale);
    origin.quaternion.copy(steel.quaternion);
    cropped=true;edge=corner=-1;extra=0;
    const load=sat(pull);
    roll.scale.x=side<0?-1:1;
    roll.rotation.z=roll.scale.x*(pinch.roll+.193+.018*smooth(load/.712));
    curl=-.235+.805*load;
    animate(0);
    const pins={};
    for(const {key,x,y,z} of pinch.pads){
      pins[key]=vector(x*roll.scale.x,y,z).applyQuaternion(roll.quaternion);
    }
    return pins;
  }
  function aim(camera,radius,side,target,pull,lift,tremor,shiver,tone,count=1,guideX=0,guideY=lift,deck=null,still=false){
    quiet=still;
    if(!active){
      if(!lowering)raised=0;
      // Settle into the opening dart. A pull always takes precedence.
      riseMs=count===3?264:upMs;
      mark=performance.now()-raised*riseMs;
      lowering=drawn=false;
      reset=-Infinity;
    }
    dress(tone);
    active=origin.visible=steel.visible=true;
    // Offset the point in units of the projected board radius. The
    // fingers clear the numbers, including 2/17 on a low right draw.
    ray.set(0,0,0).project(camera);
    const z=camera.position.z,f=camera.projectionMatrix.elements[5]*radius/z;
    const bedX=Math.max(-1,Math.min(1,side*target.x/1.7));
    cropped=Boolean(camera.view?.enabled);
    spareCount=cropped?Math.max(0,Math.min(3,count)-1):0;
    view=camera;rim=radius;draw=pull;
    edge=cropped&&deck!=null ? 1-2*deck/camera.view.height : -1;
    corner=cropped&&deck!=null ? smooth((1.235-(ray.y-edge)/f)/.195) : -1;
    let elevation,turn;
    if(cropped){
      // Move with the guide's actual sample. At full draw most of the
      // lateral travel is in the wrist, with the point on the set line.
      const bedY=Math.max(-1,Math.min(1,target.y/1.7));
      lowBed=1-smooth((bedY+.72)/.90);
      const sway=side*guideX,load=smooth(pull/.65);
      // Angle and size share the same line sample as the near hand.
      // On phones, aim from just above the measured controls.
      const eye=.946*side*camera.position.x/z;
      if(corner>=0){
        // The sides of a short phone leave more room than its lower
        // rim. Carry the grip up that arc as the wrist comes back.
        const landscape=edge<=-1,span=camera.aspect/f;
        const margin=smooth((span-1.081)/.19);
        // In the horizontal layout the coach strip spans the rim.
        // Lift both hands above it, turning in as the side panels close.
        const slack=Math.max(0,(ray.y-edge)/f-1.256);
        phone.spread=landscape ? smooth((span-2.217)/.265)*(1-smooth(slack/.027)) : 0;
        phone.lift=landscape ? .029+Math.min(.1,.85*slack) : 0;
        const sweep=(.024+(landscape?.012:.061)*margin)*load;
        const x=.649+.083*corner+(landscape?.103*phone.spread-.013:0)
          +.009*bedX+(.038-.02*load)*sway+.005*bedY+sweep;
        const y=.208-.062*corner+phone.lift+.08*phone.spread
          +(.024-.013*load)*guideY+.011*sway*load+.005*bedY+.003*bedX
          +(.052+(landscape?.012:.056)*margin+.011*bedY)*load;
        ray.x+=side*x*f/camera.aspect;
        ray.y=edge+y*f;
        elevation=.003-.029*corner+.007*bedY+.027*guideY+.009*sway*load+(.057+.016*bedY)*load;
        turn=.236-.033*corner-.04*bedX-.048*sway+eye-.074*load;
        steel.scale.setScalar(.717-(.143-.049*margin)*corner);
      }else{
        // Bring the point up beside the numbers. As the elbow folds,
        // the flight turns in towards the viewer, close to the shoulder.
        const ready=smooth(pull/.712);
        const x=.663+.008*bedX+(.053-.043*load)*sway+.006*bedY+.056*ready;
        const y=.232+.006*bedY+(.032-.021*load)*guideY+.009*sway*load+.006*bedX
          +(.103+.017*bedY)*ready;
        // Steer the index from a wrist just below the rim towards the
        // chosen bed. .406 rad is its neutral inward angle at full reach.
        bearing=Math.atan2(.914*radius-side*target.x,1.012*radius+target.y)-.406;
        // A shorter window needs more room at the edge of the controls.
        // Move clear of the lower numbers as the board fills the frame.
        const room=smooth((camera.view.height-587)/157);
        rail=Math.max(0,1.25-(1+ray.y)/f);
        ray.x+=side*(x+rail*1.11)*f/camera.aspect;
        ray.y=-1+y*f;
        elevation=.046-.018*room+.01*bedY+.035*guideY+.011*sway*load+(.083+.029*bedY)*ready;
        turn=.284-.033*bedX-.042*sway+eye-.14*ready;
        steel.scale.setScalar(.752+.017*room);
      }
    }else{
      ray.x+=side*(.711+.009*bedX+.005*pull)*f/camera.aspect;
      ray.y-=(.935+.006*pull-.005*lift)*f;
      elevation=.006+pull*.068+.015*lift+.009*target.y;
      turn=.249-.064*bedX-.039*pull;
      steel.scale.setScalar(.731);
    }
    ray.z=.5;
    ray.unproject(camera).sub(camera.position).normalize();
    // Move the complete grip toward the lens, preserving the pad contacts
    // and using the same measured steel pose for the first flight sample.
    const distance=z*(cropped ? (corner<0?.604:edge<=-1?.553:.588)-.028*pull : .647-.054*pull);
    steel.position.copy(camera.position).addScaledVector(ray,distance);
    steel.position.x+=tremor*.036;
    steel.position.y+=shiver*.008;
    steel.rotation.set(-elevation,Math.PI+side*turn,0,'YXZ');
    origin.position.copy(steel.position);
    origin.scale.copy(steel.scale);
    origin.quaternion.copy(steel.quaternion);
    roll.scale.x=side;
    // Start with the arm further out and the point lower. The approach
    // is visual only and has finished before the line locks.
    address=cropped?(1-smooth(pull/.56))**2:0;
    // On short portrait screens, turn the extended fingers out past
    // the low numbers. The dart itself stays on the measured line.
    const turnOut=edge>-1?1.47*corner*Math.max(0,-pinch.slide):0;
    grip=pinch.roll+turnOut+(cropped ? .193+.018*smooth(pull/.712) : .416-.162*pull);
    roll.rotation.z=side*grip;
    curl=-.235+.805*pull;
    if(pull>.25)reset=-Infinity;
    if(pull>.56)drawn=true;
    if(drawn&&pull<.22){reset=performance.now();drawn=false;}
    raised=quiet?1:Math.max(raised,smooth(pull/.33));
    if(quiet){reset=-Infinity;drawn=false;address=0;}
    unit=radius*(z-steel.position.z)/z;
    base.copy(origin.position);
    startPose.copy(origin.quaternion);
    // Deform once per displayed frame, even on coalesced pointer moves.
    if(!Number.isFinite(lastCurl))animate(0);
  }
  function launch(mesh){
    if(!active||!origin.visible)return undefined;
    active=false;
    mesh.getWorldQuaternion(pose);
    base.copy(origin.position);
    startPose.copy(origin.quaternion);
    held.set(0,0,1).applyQuaternion(startPose);
    return [...pose.toArray(),steel.scale.x];
  }
  // Presentation runs after the input sample. A quick draw takes
  // priority over lifting and re-aim reverses a step back in place.
  function carry(){
    animate(0);
    const now=performance.now(),sign=roll.scale.x;
    if(!steel.visible&&!lowering){
      lowering=true;active=false;mark=now+raised*downMs;
    }
    raised=lowering?sat((mark-now)/downMs):Math.max(raised,sat((now-mark)/riseMs));
    const lift=smooth(Math.min(1,raised*1.28));
    // Keep the spare hand facing inward while the next dart rises.
    const pickup=cropped&&riseMs===upMs;
    const offer=pickup ? 1-smooth(raised/.64) : 0;
    supply.show(view,rim,sign,skin,spareCount,lift,offer,draw,edge,corner,raised,extra,quiet);
    if(!lowering&&raised===1&&reset===-Infinity&&!address)return;
    if(lowering&&!raised){clear();return;}
    const settle=smooth((now-reset)/235);
    if(settle===1)reset=-Infinity;
    const dip=4*settle*(1-settle);
    const low=(1-raised)**2*(1+1.2*raised);
    steel.position.copy(base).addScaledVector(ray,address*1.72);
    // The next dart comes up from the low meeting point. A quick
    // pull brings raised to one, clearing this offset before release.
    const take=pickup ? 1-smooth((raised-.242)/.585) : 0;
    steel.position.x+=unit*sign*(.087*low+.025*dip-.013*address-.862*take);
    steel.position.y-=unit*((.581+extra-.164*take)*low+.092*dip+.046*address);
    steel.quaternion.copy(startPose);
    steel.rotateX(-.097*low+.081*dip+.033*address);
    steel.rotateY(sign*(.077*low+.024*dip-.068*address));
    steel.visible=true;
    origin.position.copy(steel.position);
    origin.quaternion.copy(steel.quaternion);
    roll.rotation.z=sign*(grip+.248*(1-smooth((raised-.18)/.82))+.081*dip-.04*address);
  }
  // Once the steel is clear, keep the fingertips outside the rim,
  // including a sight from either side. Project the lower arc at each
  // fingertip's depth. Move the empty hand only, never the dart.
  function clearRim(t){
    joint.updateWorldMatrix(true,false);
    const eye=view.position,pad=scale*origin.scale.x*2.12;
    let drop=0;
    for(const finger of hand.joints){
      const tip=finish.copy(finger[3]).applyMatrix4(joint.matrixWorld);
      const f=tip.z/eye.z,x=tip.x-eye.x*f,r=rim*(1-f)+pad;
      if(x*x<r*r)drop=Math.max(drop,tip.y-eye.y*f+Math.sqrt(r*r-x*x));
    }
    origin.position.y-=drop*smooth((t-.046)/.019);
  }
  function tick(dart,allow,covered=true,pad=null){
    phone.pad=covered?pad:null;
    if(!origin.visible&&!supply.visible)return;
    if(!allow||quiet&&(!active||!steel.visible)){clear();return;}
    // The lab puts the controls away while a dart flies and when
    // stepping back. Lower both hands all the way through that gap.
    const gap=covered||edge<=-1?0:(edge+1)*view.position.z/(view.projectionMatrix.elements[5]*rim);
    if(Boolean(gap)!==Boolean(extra))lastCurl=NaN;
    extra=gap;
    if(active||lowering){carry();return;}
    if(!dart?.held||dart.landed||dart.t<0){clear();return;}
    const t=dart.t*.26/dart.duration;
    // Keep both hands in their own lanes through impact. Let the
    // spare hand settle first. Only carry() offers the next dart.
    const stay=1-smooth((t-.069)/.185);
    const drop=edge<=-1||extra ? extra+.16 : 0;
    supply.show(view,rim,roll.scale.x,skin,spareCount,stay,0,1,edge,corner,stay,drop);
    if(!stay||(!cropped&&t>=.19)){origin.visible=false;return;}
    current.set(0,0,-1).applyQuaternion(dart.mesh.quaternion);
    origin.quaternion.setFromUnitVectors(held,current).multiply(startPose);
    const free=cropped ? smooth((t-.009)/.059) : smooth((t-.01)/.058);
    finish.copy(base).addScaledVector(held,14*t);
    if(cropped)finish.y-=.101*smooth((t-.021)/.063)+1.62*smooth((t-.063)/.142);
    else finish.y-=.178*smooth((t-.013)/.054)+1.74*smooth((t-.084)/.112);
    // At full field of view the tail takes longer to pass the thumb.
    // Delay the sideways turn there, still finishing it at 82 ms.
    const turnAt=cropped?.016:.024;
    finish.x+=roll.scale.x*(.31*smooth((t-turnAt)/(.082-turnAt))+.3*smooth((t-.058)/.078));
    origin.quaternion.slerp(startPose,free);
    origin.position.copy(dart.mesh.position).lerp(finish,free);
    // The longer opening arc takes the flight past the fingers earlier.
    // Let the thumb drop under the stem, then carry the wrist outside it.
    if(cropped){
      const away=smooth((t-.005)/.031)*(1.-smooth((t-.033)/.04));
      const sweep=smooth((t-.022)/.024);
      // Carry the heel inside the score panel while the thumb drops.
      const drift=.044*unit*sweep*(1-smooth((t-.046)/.032));
      origin.position.x+=roll.scale.x*(.065*away+.132*sweep-drift);
      origin.position.y-=.255*away+.043*sweep;
    }
    origin.scale.setScalar(dart.mesh.scale.x+(dart.held[4]-dart.mesh.scale.x)*free);
    animate(t);
    if(!cropped)return;
    roll.rotation.z=roll.scale.x*(grip+.088*smooth((t-.035)/.060));
    // As the flight clears the fingers, turn the palm back up. Carry
    // the wrist forward down the lane before lowering the elbow.
    origin.rotateX(-.173*smooth((t-.028)/.044));
    origin.position.y+=unit*.034*smooth((t-.021)/.017);
    if(t>.027){
      const stretch=smooth((t-.044)/.081);
      // Extend, soften the wrist and lower the elbow down the
      // throwing side. Follow the dart clock even in slow flight.
      const fall=smooth((t-.153)/.101);
      const follow=smooth((t-.063)/.036)*(1-smooth((t-.132)/.052));
      origin.rotateY(roll.scale.x*(.101*follow-.21*stretch));
      origin.rotateX(-.187*follow);
      if(corner<0){
        const reach=smooth((t-.055)/.042)*(1-smooth((t-.122)/.06));
        origin.quaternion.premultiply(pose.setFromAxisAngle(front,.71*roll.scale.x*reach*bearing));
      }
      wrist.copy(joint.position).multiply(roll.scale).applyQuaternion(roll.quaternion)
        .applyQuaternion(origin.quaternion).multiplyScalar(origin.scale.x);
      // Blend out to the wrist before the receding shaft can pull it
      // backward. The palm pitches down about this joint.
      const lean=smooth((t-.029)/.061),lift=smooth((t-(edge>-1?.047:.052))/.033);
      end.copy(base).addScaledVector(ray,1.037+1.841*smooth((t-.035)/.095));
      end.x+=roll.scale.x*unit*(-.218+.463*lean);
      if(corner>=0){
        const room=edge<=-1 ? Math.max(0,phone.lift-.055)*smooth((t-.09)/.032)*follow : 0;
        end.y-=unit*(.967-.589*lift+.026*lowBed-room+(.94+(extra?extra+.55:0))*fall);
      }else{
        end.y-=unit*(.71*rail+.879-.566*lift+.083*lowBed+.96*fall);
      }
      end.y-=unit*(edge>-1?.046:.142)*follow;
      origin.position.lerp(end.sub(wrist),smooth((t-.027)/.035));
      if(t>.046&&t<.2)clearRim(t);
    }
  }
  // Let the point read, close the fingers on the way up and pull the
  // fist back towards the throwing shoulder. Use the same hand and
  // forearm with no steel attached as the camera moves in on the bed.
  function celebrate(camera,ms){
    if(!hand||ms<44||ms>=550)return;
    const lift=smooth((ms-44)/196),close=smooth((ms-94)/165);
    const pull=smooth((ms-245)/119),out=smooth((ms-371)/179);
    const motion=lift*(1-out);
    const side=roll.scale.x;
    origin.visible=true;
    hold.value.set(0,side);
    hand.act(1,0,0,0,0,0,0,0,0,0,0,0,angles=>{
      // Little finger first. The thumb circles the closing fingers.
      for(let i=0;i<5;i++){
        const curl=i===4?smooth((ms-134)/140):.17+.83*smooth((ms-106+8*i)/116);
        const a=angles[i];
        for(let j=0;j<5;j++)a[j]+=(clench[i][j]-a[j])*curl;
        if(i===4)a[1]+=18*curl*(1-curl);
      }
    });
    lastCurl=NaN;
    joint.position.set(0,0,0);
    joint.rotation.set(2.15+.46*close-.185*pull,.375-.55*close-.084*pull,1.83+.176*lift-.078*pull,'ZYX');
    roll.rotation.z=0;
    bend(joint.quaternion,0,true,true);
    // Follow the throwing edge of the moving lens.
    const aspect=camera.aspect;
    const tall=smooth((.707-aspect)/.22);
    // A squarer frame has less side room as a low double enlarges.
    const span=Math.min(aspect,.56+.44*smooth((aspect-1.04)/.53));
    const x=1-span/aspect*(.31+.088*lift-.07*pull);
    const y=-1+span*(-.849-.10*(1-lift)+(1.095+.397*tall)*motion-.15*pull*(1-out));
    const depth=1.74-.21*pull+.17*out;
    camera.updateMatrixWorld();
    ray.set(side*x,y,.5).applyMatrix4(camera.projectionMatrixInverse);
    ray.multiplyScalar(-depth/ray.z);
    origin.position.copy(ray).applyMatrix4(camera.matrixWorld);
    origin.quaternion.copy(camera.quaternion);
    origin.scale.setScalar((.0202+.0018*pull+.00165*tall)*span*depth/(camera.projectionMatrix.elements[5]*scale));
  }
  function clear(){
    supply.hide();
    if(lowering)steel.visible=false;
    lowering=active=origin.visible=false;
  }
  return {aim,launch,tick,clear,celebrate,configure,preview,deck:gripDeck,
    get visible(){return origin.visible||supply.visible;},
    get sparesVisible(){return supply.visible;}
  };
}
