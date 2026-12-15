import * as T from '../../vendor/three/three.module.min.mjs?v=122';
import {R_BOARD_EDGE,R_NUM_RING,R_INNER_BULL,R_OUTER_BULL,R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT} from '../engine.mjs?v=122';
import {mergeStaticGeometries} from './geometry.mjs?v=122';
import {bentFigures} from './number-ring.mjs?v=122';

// The playing surface stays in one plane. Only the hardware around the
// same six circles and twenty sector boundaries changes between venues.
export function kitFor(ground){
  return ['pub','local','county','club'].includes(ground)?ground:ground?'stage':'pub';
}

function oldSpider(){
  const pack=[],cuts=[];
  const add=(geometry,x=0,y=0,z=0,a=0)=>{
    pack.push({geometry,matrix:new T.Matrix4().makeRotationZ(-a).setPosition(x,y,z)});
    cuts.push(geometry);
  };
  const ring=(r,w,z,n)=>add(new T.TorusGeometry(r,w,8,n),0,0,z);
  for(const r of [R_INNER_BULL,R_OUTER_BULL,R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT])
    ring(r,r<.25?.0067:.0085,.0068,r<.25?64:256);
  ring(R_NUM_RING+.13,.012,.02,196);
  const rod=new T.CylinderGeometry(.0079,.0079,R_DOUBLE_OUT-R_OUTER_BULL,8,1,true);
  const span=(R_DOUBLE_OUT+R_OUTER_BULL)*.5;
  // Small U clips span the wire. The open ends dip into the black margin.
  const path=new T.CatmullRomCurve3([[-.023,-.018],[-.022,.008],[-.014,.018],
    [0,.020],[.014,.018],[.022,.008],[.023,-.018]].map(([x,z])=>new T.Vector3(x,0,z)));
  const fixing=new T.TubeGeometry(path,10,.0046,6,false);
  for(let i=0;i<20;i++){
    const a=(i+.5)*Math.PI/10,x=Math.sin(a),y=Math.cos(a);
    add(rod,x*span,y*span,.0061,a);
    for(const r of [R_TREBLE_OUT+.048,R_DOUBLE_OUT+.014])
      add(fixing,x*r,y*r,0,a);
  }
  const g=mergeStaticGeometries(pack);
  for(const geo of new Set(cuts))geo.dispose();
  return g;
}

// The lamps are fixed to each board. Integrate irradiance once when its
// fittings change. Normalise at bull, retaining colour temperature and the
// falloff from the actual arrangement. No projected dart or wire shadows.
function sources(kind){
  if(kind==='pub')return [[-.56,2.92,2.15,1.1],[.46,2.86,2.10,.81]];
  if(kind==='local')return [[-3.1,2.4,3.7,1.55],[.16,3,2.2,.56]];
  if(kind==='county')return [[-2.95,1.32,2.4,1],[2.95,1.32,2.4,1]];
  const lights=[];
  if(kind==='club'){
    for(let i=0;i<40;i++){
      const a=i*Math.PI/20;
      lights.push([Math.sin(a)*2.85,Math.cos(a)*2.85,1.60,1]);
    }
  }else{
    for(const sign of [-1,1]){
      lights.push([sign*3.6,3.5,6,1],[sign*3.2,-1.7,6,.84]);
      lights.push([sign*1.5,.85,5,.61]);
    }
  }
  return lights;
}
const rigs={
  // Ambient, key, warm or cool balance. The darkest lower beds must
  // remain readable even with an old fitting above a pub cabinet.
  pub:   [[.53,.49,.452],[.378,.306,.241]],
  local: [[.675,.695,.738],[.33,.32,.298]],
  county:[[.635,.665,.685],[.38,.385,.39]],
  club:  [[.685,.715,.73],[.271,.29,.303]],
  stage: [[.64,.664,.665],[.48,.49,.499]]
};

export function boardIrradiance(kind){
  const [ambient,key]=rigs[kind],sourcesHere=sources(kind);
  function light(x,y){
    let sum=0;
    for(const [a,b,z,power] of sourcesHere){
      const d2=(x-a)**2+(y-b)**2+z*z;
      sum+=power*z/(d2*Math.sqrt(d2));
    }
    return sum;
  }
  const centre=light(0,0);
  return (x,y)=>{
    const lux=light(x,y)/centre;
    // Compress only the very top of the pool of light near a fitting.
    const strength=lux<=1?lux:1+Math.tanh((lux-1)*.9)*1.03;
    return ambient.map((v,i)=>v+key[i]*strength);
  };
}

// Different varnish, enamel and fittings share the same six scoring radii.
// Use the normal of the hardware to reflect the actual pair of lights.
// There is no moving light or cast shadow over the scoring beds.
const treatment={
  // Ordered by plain straw, full black and lacquered beds.
  pub:[[1.16,1.11,1.096],[1.17,1.177,1.075],[1.08,1.04,.92]],
  county:[[1.035,.964,.925],[1.11,1.016,.88],[1.05,1.01,.88]],
  stage:[[1.26,1.088,.948],[1.061,.83,.628],[1.27,1.11,.84]],
  club:[[1,1,1],[1,1,1],[1,1,1]]
};
const glint=`
  vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  vec3 a=normalize(lampLeft-vec3(plate,0.));
  vec3 b=normalize(lampRight-vec3(plate,0.));
  float alignment=clamp(max(dot(a,ray),dot(b,ray)),.0,1.);
  float source=pow(alignment,12.)*(.38+.94*pow(alignment,35.));
  float forwardLight=max(0.,inverseTransformDirection(normal,viewMatrix).z);
`;

const response={
  face:`
    vec3 ink=outgoingLight;
    float deep=1.-smoothstep(.058,.23,max(ink.r,max(ink.g,ink.b)));
    float ivory=smoothstep(.25,.52,min(ink.r,ink.g));
    outgoingLight*=mix(mix(pigment,paper,ivory),velvet,deep);
    outgoingLight+=fixtureLight.a*vec3(.088,.066,.037);
  `,
  wire:`
    ${glint}
    vec3 polished=vec3(.146,.151,.158)+min(vec3(1.4),outgoingLight)*.16;
    float ridge=smoothstep(.38,.92,forwardLight);
    float flash=pow(max(0.,normal.y*.63+normal.x*.46+.27),7.);
    vec3 silver=mix(vec3(.82,.89,1.),vec3(1.,.85,.63),stock.x+.27*stock.y);
    vec3 gleam=silver*(.73*ridge+1.89*source+.79*flash);
    outgoingLight=polished+gleam+silver*fixtureLight.a*.91;
    float edge=smoothstep(2.18,2.19,length(plate));
    outgoingLight*=1.-edge*(.04*stock.x+.12*stock.y+.86*stock.z);
  `,
  numbers:`
    if(rimPoint.z>.01){
      ${glint}
      float face=smoothstep(.36,.95,forwardLight);
      vec3 white=vec3(1.)+stock.x*vec3(.16,.06,-.03)+stock.y*vec3(.18,.20,.13)+stock.z*vec3(-.22,-.23,-.24);
      vec3 reflection=mix(vec3(.88,.92,1.),vec3(1.,.77,.53),stock.x);
      float roll=.82+.18*cos((length(plate)-2.14)*23.);
      outgoingLight=outgoingLight*white*roll+reflection*(source*1.18*(1.-.73*face)+.07*face);
      outgoingLight*=1.-.23*(1.-smoothstep(.016,.044,rimPoint.z));
      outgoingLight+=fixtureLight.a*vec3(.75,.57,.35);
    }else{
      float d=length(plate);
      float bevel=1.-smoothstep(.004,.016,abs(d-1.984));
      float hem=1.-smoothstep(.002,.008,abs(d-2.18));
      float edge=1.-smoothstep(.01,.07,min(abs(d-1.954),abs(d-2.223)));
      vec3 dye=vec3(.95,.88,.76)+stock.x*vec3(.08,.08,.11)+stock.y*vec3(.08,.30,.63)+stock.z*vec3(-.11,-.25,-.31);
      float gleam=.21+.13*plate.y+.093*plate.x;
      outgoingLight=outgoingLight*dye*(1.-.26*edge)+vec3(.057,.051,.049)*(bevel*.29+.45*hem)*max(gleam,.15);
      vec3 spill=mix(vec3(.066,.062,.061),vec3(.114,.079,.034),stock.x+.41*stock.y);
      outgoingLight+=spill*fixtureLight.a*(.51+.49*edge);
    }
  `
};
// The back of the cabinet sits 39.5 mm behind the face. Respect
// its actual recess when shading the felt and the polished woodwork.
function lineCabinet({recess,wood}){
  for(const mat of [recess,wood]){
    mat.onBeforeCompile=shader=>{
      const varying='varying vec3 casePoint;\n';
      shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        casePoint=position;
      `);
      const timber=`
        vec2 p=casePoint.xy;
        if(max(abs(p.x),abs(p.y))<2.53&&casePoint.z<-.36){
          float nearRail=min(2.47-abs(p.x),2.49-abs(p.y));
          float light=smoothstep(-.06,.34,nearRail);
          float seam=smoothstep(2.41,2.61,length(p));
          float overhead=.93+.18*p.y;
          float edge=(1.-smoothstep(.005,.043,abs(nearRail-.112)));
          outgoingLight*=vec3(1.38,1.37,1.29)*(.33+.67*light)*(.24+.76*seam)*overhead;
          outgoingLight+=vec3(.17,.095,.049)*edge*(.45+.18*p.x);
        }
      `;
      const felt=`
        vec2 p=casePoint.xy;
        float d=length(p);
        vec2 q=floor(p*376.);
        float grain=fract(52.982*fract(dot(q,vec2(.06711,.00584))))-.5;
        float pool=.87+.21*p.y+.07*p.x;
        float inset=smoothstep(2.244,2.36,d);
        float rail=1.-.61*smoothstep(2.40,2.46,d);
        float piping=1.-smoothstep(.002,.017,abs(d-2.347));
        outgoingLight=vec3(.074,.151,.127)*pool*(.39+.61*inset)*rail*(.94+.31*grain);
        outgoingLight+=vec3(.18,.21,.17)*piping;
      `;
      shader.fragmentShader=varying+shader.fragmentShader.replace('#include <opaque_fragment>',`
        ${mat===wood?timber:felt}
        #include <opaque_fragment>
      `);
    };
    mat.customProgramCacheKey=()=>mat===wood?'wood-recess':'cloth-recess';
  }
}

// A shallow reflection on the unscored margin picks up the outline of
// the fittings. Store it with the fixed light map when the room changes.
function glancingLight(kind,x,y){
  const turn=T.MathUtils.smoothstep(Math.hypot(x,y),R_DOUBLE_OUT+.05,R_NUM_RING);
  if(turn===0)return 0;
  const wash=(u,v,r)=>Math.exp(-((x-u)**2+(y-v)**2)*r);
  if(kind==='county')return turn*(wash(-1.50,1.47,7.4)+wash(1.50,1.47,7.4));
  if(kind==='pub')return turn*(.84*wash(-.34,2.07,1.54)+.17*wash(.88,-1.89,2.9));
  if(kind==='local')return turn*.74*wash(-1.49,1.46,1.78);
  if(kind==='stage')return turn*.62*(wash(-.98,1.86,3.7)+wash(.98,1.86,3.7)+
    .59*(wash(-1.78,-1.13,5.2)+wash(1.78,-1.13,5.2)));
  return 0;
}

export function boardKit(face,spider,numbers,cabinet){
  if(cabinet)lineCabinet(cabinet);
  const vector=()=>({value:new T.Vector3()});
  const stock=vector(),lampLeft=vector(),lampRight=vector();
  const paper=vector(),velvet=vector(),pigment=vector();
  let active,rods,bends;
  const folded=spider.geometry,cut=numbers.geometry;
  const data=new Uint8Array(64*64*4);
  const irradiance=new T.DataTexture(data,64,64,T.RGBAFormat);
  irradiance.magFilter=irradiance.minFilter=T.LinearFilter;
  for(const [mat,k] of [[face.material,'face'],[spider.material,'wire'],[numbers.material,'numbers']]){
    const original=mat.onBeforeCompile;
    mat.onBeforeCompile=(shader,renderer)=>{
      original.call(mat,shader,renderer);
      shader.uniforms.lightOnBoard={value:irradiance};
      Object.assign(shader.uniforms,{stock,lampLeft,lampRight,paper,velvet,pigment});
      shader.vertexShader='varying vec2 bedPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        bedPosition=.5+position.xy/${(2*R_BOARD_EDGE).toFixed(4)};
      `);
      shader.fragmentShader='uniform vec3 stock,lampLeft,lampRight,paper,velvet,pigment;uniform sampler2D lightOnBoard;\nvarying vec2 bedPosition;\n'+
        shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec4 fixtureLight=texture2D(lightOnBoard,bedPosition);
          {
            vec2 plate=(bedPosition-.5)*${(2*R_BOARD_EDGE).toFixed(4)};
            ${response[k]}
          }
          vec3 roomColour=2.*fixtureLight.rgb;
          outgoingLight*=mix(vec3(1.),roomColour,${k==='face'?'1.0':k==='wire'?'.79':'.48'});
          #include <opaque_fragment>
        `);
    };
    mat.customProgramCacheKey=()=>`lit-board-${k}`;
  }
  return kind=>{
    if(kind===active)return;
    active=kind;
    const old=kind==='pub'||kind==='local';
    stock.value.set(old?1:0,kind==='county'?1:0,kind==='stage'?1:0);
    const [straw,black,dye]=treatment[old?'pub':kind];
    paper.value.fromArray(straw);
    velvet.value.fromArray(black);
    pigment.value.fromArray(dye);
    const lamps=sources(kind);
    lampLeft.value.fromArray(lamps[0]);
    // The stage has three lamps per side. Reflect the upper pair
    // or opposite sides of the continuous strip in the club.
    lampRight.value.fromArray(lamps[kind==='stage'?3:kind==='club'?20:1]);
    const pressed=numbers.userData.pressed||cut;
    numbers.geometry=old?(bends??=bentFigures()):kind==='county'?pressed:cut;
    spider.geometry=old?(rods??=oldSpider()):folded;
    spider.material.roughness=old?.54:kind==='stage'?.26:.37;
    numbers.material.roughness=old?.58:kind==='stage'?.54:.36;
    numbers.material.emissiveIntensity=old?.845:kind==='stage'?.88:.724;
    face.material.bumpScale=old?.033:kind==='stage'?.018:.022;
    const lamp=boardIrradiance(kind);
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){
      // Reflect some light up from the lower rail. Keep the warm falloff
      // on the numbers and the cloth while spreading light across the beds.
      const u=((x+.5)/32-1)*R_BOARD_EDGE,v=((y+.5)/32-1)*R_BOARD_EDGE;
      const rgb=lamp(u,v);
      if(kind!=='stage'&&kind!=='club'){
        const bounce=lamp(u,-v);
        const mix=(kind==='pub'?.47:.38)*(1-T.MathUtils.smoothstep(Math.hypot(u,v),R_DOUBLE_OUT,R_NUM_RING-.10));
        for(let i=0;i<3;i++)rgb[i]+=(bounce[i]-rgb[i])*mix;
      }
      const n=(64*y+x)*4;
      for(let i=0;i<3;i++)data[n+i]=Math.round(127.5*rgb[i]);
      data[n+3]=Math.round(255*glancingLight(kind,u,v));
    }
    irradiance.needsUpdate=true;
  };
}
