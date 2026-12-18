import * as THREE from '../../vendor/three/three.module.min.mjs?v=183';
import { entryLift, pointOnArc, poseFlight } from './flight.mjs?v=183';
import {playerEntry,rivalEntry} from '../game/entry.mjs?v=183';
import { fitGroup, vaneProfile } from '../game/grouping.mjs?v=183';
import { getDartSetSpec } from '../game/config.mjs?v=183';
import { getFlightPatternTexture } from './textures.mjs?v=183';
import { mergeStaticGeometries, makeTransformMatrix, poseStudyDart } from './geometry.mjs?v=183';
import { rivalKit } from '../game/rival-kit.mjs?v=183';
import { rivalDartGeometry } from './rival-dart.mjs?v=183';
import { audio } from '../audio/mix.mjs?v=183';

// Shared static dart sub-geometries (built once, never re-allocated per throw!)
// Collapses each 3D dart from 15 draw calls -> JUST 3 draw calls (metal body, stem, 4 merged flight vanes)!
const _sharedStemGeo = (() => {
  const g = new THREE.CylinderGeometry(0.014, 0.017, 0.44, 18);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, 0.90);
  return g;
})();

const _sharedFlightsGeo = (() => {
  // Four pressed polyester vanes. The first rows hold the shoulder
  // radius, then the trailing edge pulls back to a narrow kite. A small
  // crown across the sheet lets the box light move as the dart rolls.
  const profile=vaneProfile;
  const folds=[0,.018,.04,.08,.16,.27,.38,.49,.6,.71,.82,.92,.972,.993,1];
  const fGeo=new THREE.PlaneGeometry(1,1,folds.length-1,profile.length-1);
  const {position,uv}=fGeo.attributes;
  for(const [j,[z,w]] of profile.entries())for(const [i,t] of folds.entries()){
    const k=j*folds.length+i;
    const x=.00012+w*t;
    const bend=.0034*Math.sin(t*Math.PI)*Math.sin(z*6.8)+.0016*Math.sin(t*12)*Math.exp(-t*8);
    position.setXYZ(k,x,bend+.00055*Math.max(0,(t-.972)/.028),1.03+z);
    uv.setXY(k,Math.min(1,x/.145),z/.43);
  }
  fGeo.computeVertexNormals();
  const vanes=Array.from({length:4},(_,i)=>({
    geometry:fGeo,matrix:makeTransformMatrix([0,0,0],[0,0,i*Math.PI/2])
  }));
  const merged=mergeStaticGeometries(vanes);
  // Distance across one vane. Keep a continuous edge glint on the
  // rounded shoulder instead of clipping the print to a rectangle.
  const foldPosition=new Float32Array(merged.attributes.position.count);
  for(let k=0;k<foldPosition.length;k++){
    foldPosition[k]=folds[fGeo.index.getX(k%fGeo.index.count)%folds.length];
  }
  merged.setAttribute('foldPosition',new THREE.BufferAttribute(foldPosition,1));
  fGeo.dispose();
  return merged;
})();

function flightLaminate(shader) {
  shader.vertexShader='attribute float foldPosition; varying float foldSpan;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n foldSpan=foldPosition;');
  shader.fragmentShader='varying float foldSpan;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    vec3 env=reflect(-eye,normal);
    float fold=abs(dot(normal,eye));
    vec2 plane=vMapUv-.5;
    float line=dot(env,normalize(vec3(.38,.84,.26)))+.07*plane.y;
    float box=exp(-pow(abs(line-.62)*5.,2.));
    float strip=exp(-pow(abs(line+.20)*12.,2.));
    float glint=pow(1.-min(1.,fold),4.);
    vec3 ink=diffuseColor.rgb;
    // Warm foil takes a sharp, narrow reflection. The coloured laminate
    // underneath has a broad highlight with tiny variations in the weave.
    float foil=smoothstep(.21,.58,ink.r)*smoothstep(.09,.32,ink.g)*(1.-smoothstep(.44,.8,ink.b));
    float grain=sin(531.*plane.x+830.*plane.y)*sin(531.*plane.x-830.*plane.y);
    grain*=1.-smoothstep(.002,.009,length(fwidth(plane)));
    float upper=.5+.5*dot(normal,normalize(vec3(-.18,.84,.43)));
    float edge=1.-smoothstep(0.,.019+min(.04,fwidth(foldSpan)),1.-foldSpan);
    float spine=1.-smoothstep(.007,.038,foldSpan);
    float fire=pow(upper,2.);
    vec3 printColour=ink*(.55+1.18*fire+.52*box+.065*grain)+.23*min(outgoingLight,vec3(1.25));
    vec3 gloss=vec3(.98,.86,.79)*(.024*box+.035*strip+.061*glint);
    vec3 gilt=ink*(.68+.57*upper+.73*glint+box*.96+strip*1.82)+vec3(1.,.75,.46)*.34*pow(box,6.);
    outgoingLight=mix(printColour+gloss,gilt,foil*.92);
    outgoingLight+=vec3(1.,.74,.48)*(.14+.81*fire)*(.59*edge+.24*spine);
    // On a distant flight each face is only a handful of pixels wide.
    // Keep the dye visible under the box light and catch the folded edge.
    float small=smoothstep(.026,.106,length(fwidth(vMapUv)))*smoothstep(4.5,9.,vViewPosition.z);
    vec3 edgeLight=mix(vec3(.92,.38,.13),vec3(1.,.79,.42),upper);
    float back=smoothstep(.81,.96,vMapUv.y);
    vec3 lacquer=ink*(1.53+.71*fire);
    float bevel=(.61+1.08*fire)*edge+.42*spine+.15*back;
    outgoingLight+=small*(lacquer+edgeLight*bevel-gloss*.4);
    #include <opaque_fragment>
  `);
}

// Axial coordinates in view space keep the streaks on the turned metal
// and the stem continuous as the replay camera orbits. Instanced live
// darts and the single held and replay models use the same frame.
function cylinderFinish(shader){
  shader.vertexShader='varying vec3 dartLocal,shaftAxis;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    dartLocal=position;
    vec3 shaft=vec3(0.,0.,1.);
    #ifdef USE_INSTANCING
      shaft=mat3(instanceMatrix)*shaft;
    #endif
    shaftAxis=normalize(mat3(modelViewMatrix)*shaft);
  `);
  shader.fragmentShader=`
    varying vec3 dartLocal,shaftAxis;
    // Project the overhead strip on the curved wall. Damp small details
    // near the ends and in the foreshortened player's-eye view.
    float latheHeight(vec3 normal){
      vec3 lamp=normalize(vec3(-.28,.96,.16));
      vec3 up=lamp-shaftAxis*dot(lamp,shaftAxis);
      vec3 wall=normal-shaftAxis*dot(normal,shaftAxis);
      return dot(wall,up)*inversesqrt(max(.001,dot(wall,wall)*dot(up,up)));
    }
    float stripLight(float h,float centre,float width){
      float q=(h-centre)/width;
      return exp(-q*q);
    }
  `+shader.fragmentShader;
}

// One lighting pass for all four parts of a rival's dart. The light
// catches opposite sides of the same print without painting a gradient
// into the artwork. The far view integrates the thin metal reflections.
function rivalFinish(shader){
  cylinderFinish(shader);
  const vary='varying vec4 kitPart; varying vec3 vane;\n';
  shader.vertexShader='attribute float section;\nattribute vec3 finish;\n'+vary+
    shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      kitPart=vec4(section,finish.zxy);
      vec3 spoke=vec3(position.xy,0.);
      #ifdef USE_INSTANCING
        spoke=mat3(instanceMatrix)*spoke;
      #endif
      vane=mat3(modelViewMatrix)*spoke;
    `);
  shader.fragmentShader=vary+`
    // Integrate small strip reflections without blowing out a narrow
    // point when the footprint covers nearly its whole diameter.
    float cardLight(float a,float centre,float width,float blur){
      float w=inversesqrt(width*width+blur*blur);
      float q=(a-centre)*w;
      return exp(-q*q)*(width*w);
    }
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 ink=diffuseColor.rgb;
    vec3 eye=normalize(vViewPosition);
    float rim=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
    vec3 room=min(outgoingLight,vec3(1.25));
    float x=kitPart.z;
    float dx=fwidth(x);
    float fine=1.-smoothstep(.19,.72,dx);
    if(kitPart.x>2.5){
      // The opposing folds block the light near the socket. Follow the
      // rolled rim and let a wide reflection sweep across the laminate.
      float trim=step(9.34,-kitPart.y),print=step(9.12,-kitPart.y);
      float h=kitPart.w;
      vec3 outwards=vane*inversesqrt(max(.0000001,dot(vane,vane)));
      vec3 lamp=normalize(vec3(-.29,.89,.37));
      float up=dot(outwards,lamp);
      float lit=dot(normal,lamp);
      float wing=.87+.47*up+.39*lit;
      float fold=1.-smoothstep(.12,1.59,h);
      float bow=smoothstep(.67,4.83,h);
      float beam=x+25.8+.79*(h-2.6)+2.25*lit+1.25*up+dot(eye,shaftAxis)*1.4;
      float box=stripLight(beam,0.,2.44);
      float edgeLight=stripLight(beam,-1.31,.34+min(.5,dx));
      vec3 card=mix(vec3(.57,.77,1.),vec3(1.,.85,.58),.5+.5*lit);
      vec3 paper=ink*(.19+.81*wing+.43*box+.21*print+.21*bow+.42*(1.-fine))+.15*room;
      vec3 sheen=card*(.016+.041*rim+.053*box+.081*edgeLight*fine);
      vec3 surface=(paper+sheen*(1.-.70*print))*(1.-.64*fold);
      vec3 edge=ink*(.64+wing)+card*(.15+.45*box+.22*rim+.13*lit);
      outgoingLight=mix(surface,edge,trim);
    }else{
      float shaft=step(1.5,kitPart.x);
      float face=abs(dot(normal,shaftAxis));
      float h=latheHeight(normal);
      float blur=min(.36,.43*fwidth(h));
      float a=h-.0075*x-.09*dot(reflect(-eye,normal),shaftAxis);
      float key=cardLight(a,.48,.25,blur);
      float line=cardLight(a,.33,.085,blur);
      float rail=cardLight(a,.86,.078,blur);
      float fill=cardLight(a,-.62,.14,blur);
      float low=cardLight(a,-.79,.055,blur);
      // Recess the roots of the grip cuts and polish their entry lips.
      float grip=step(-8.,x)*(1.-step(8.,x))*fine;
      float halfPixel=.025+.45*dx;
      float root=grip*(1.-smoothstep(.23-halfPixel,.23+halfPixel,abs(fract(x+.26)-.5)));
      float lip=grip*cardLight(fract(x),.545,.044,halfPixel);
      vec3 broad=ink*(.24+.88*key+.38*shaft+.22*rim-.17*stripLight(a,-.18,.18));
      vec3 spec=vec3(.77,.91,1.)*(.59*key+2.79*line+1.26*rail);
      spec+=vec3(1.,.69,.39)*(.73*fill+1.41*low);
      vec3 alloy=.143+ink*1.55;
      vec3 shine=alloy*spec*(1.-.58*shaft)*(1.-.67*face);
      vec3 wear=vec3(.73,.86,1.)*(.35*lip+.067*rim+.074*face);
      float seat=min(abs(x-10.),abs(x+11.4));
      outgoingLight=((broad+.13*room)*(1.-.55*root)+shine*(1.-.91*root)+wear)*
        (.53+.47*smoothstep(0.,.34,seat));
      outgoingLight+=(1.-fine)*vec3(.75,.86,1.)*(.054+.34*key+.25*fill);
      // Recover distance to the board plane from the view-space point.
      // Keep the steel lit in flight, then darken its contact with sisal.
      float gap=cameraPosition.z-dot(viewMatrix[2].xyz,vViewPosition);
      outgoingLight*=1.-.78*smoothstep(16.85,18.25,x)*(1.-smoothstep(.05,.16,gap));
    }
    #include <opaque_fragment>
  `);
}

function stemFinish(shader){
  cylinderFinish(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    float h=latheHeight(normal);
    float z=dartLocal.z;
    float rim=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
    float over=stripLight(h,.57,.19);
    float accent=stripLight(h,.86,.073);
    float cool=stripLight(h,-.47,.12);
    float endFade=smoothstep(.69,.77,z)*(1.-smoothstep(.95,1.045,z));
    vec3 sleeve=diffuseColor.rgb*1.9+vec3(.021,.019,.016);
    vec3 shine=vec3(1.,.84,.68)*(.063*over+.24*accent)+vec3(.78,.87,1.)*(.046*cool+.032*rim);
    outgoingLight=.48*min(outgoingLight,vec3(.38))+sleeve+shine*(.61+.39*endFade);
    float clear=1.-smoothstep(.008,.023,fwidth(z));
    float strip=stripLight(h-.29*(z-.8),.29,.115);
    outgoingLight+=clear*vec3(.63,.81,1.)*(.18*strip+.044*rim);
    float small=smoothstep(.015,.068,fwidth(z))*smoothstep(4.5,9.,vViewPosition.z);
    outgoingLight+=small*(vec3(.53,.71,.92)*(.022+.59*stripLight(h,-.51,.26))+
      vec3(1.,.82,.52)*(.036+1.27*stripLight(h,.72,.25)));
    #include <opaque_fragment>
  `);
}

const _metalGeoCache = new Map();
// Model the shape all the way along the axis. Each band has a bevel to
// pick up a line from the pendant and a cooler edge from the brass cabinet.
function turned(rows,segments=38){
  return new THREE.LatheGeometry(rows.map(([z,r])=>new THREE.Vector2(r,z)),segments).rotateX(Math.PI/2);
}
function steelFinish(shader){
  cylinderFinish(shader);
  shader.vertexShader='attribute float finish; varying float cut;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n cut=finish;');
  shader.fragmentShader='varying float cut;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    vec3 env=reflect(-eye,normal);
    float angle=atan(dartLocal.y,dartLocal.x);
    float z=dartLocal.z;
    float grainSize=fwidth(z);
    float grain=sin(5095.*z+sin(angle*14.))*sin(1777.*z-angle*8.);
    grain*=1.-smoothstep(.00035,.0025,grainSize);
    float h=latheHeight(normal);
    float key=stripLight(h,.42,.25);
    float lineLight=stripLight(h,.54,.123);
    float rim=stripLight(h,.88,.075);
    float bounce=stripLight(h,-.62,.15);
    float dark=stripLight(h,-.2,.18);
    float bevel=abs(dot(normal,shaftAxis));
    float level=clamp(dot(normal,eye),0.,1.);
    float side=pow(1.-level,3.);
    // Brushed tungsten has neutral broad faces. Copper, black and gilt
    // retain their own finish in the same warm and cool strip lights.
    vec3 alloy=vColor.rgb;
    float silver=smoothstep(.12,.29,alloy.b)*smoothstep(.15,.33,alloy.r);
    float value=dot(alloy,vec3(.26,.62,.12));
    alloy=mix(alloy,vec3(1.04,1.,.96)*value,silver);
    vec3 broad=alloy*(.37+1.04*key-.23*dark+.16*side);
    vec3 lamp=vec3(1.,.98,.94)*lineLight*1.65+vec3(1.,.69,.39)*rim*2.2;
    vec3 returnLight=vec3(.76,.88,1.)*(bounce*.44+.09*side);
    float arc=stripLight(dot(env,normalize(vec3(-.2,.92,.34))),.73,.17);
    vec3 shine=(lamp+returnLight)*(1.-.76*bevel)+arc*vec3(.72,.69,.61)*bevel;
    float polish=.86+.14*smoothstep(.24,.42,z);
    float ridges=mix(.8,1.,cut)*(.983+.07*grain);
    float grooves=mix(.16,1.,smoothstep(.19,.93,cut));
    vec3 finishLight=broad*grooves+(.088+alloy*1.46)*shine*polish*grooves;
    outgoingLight=(finishLight+.14*min(outgoingLight,vec3(1.25)))*ridges;
    // In the live lens, a cool top light and a thinner warm return
    // break across the grip. The distant oche keeps its broad lights.
    float close=1.-smoothstep(.005,.017,grainSize);
    float polished=close*smoothstep(.16,.23,z);
    float a=h-.44*(z-.44)-.09*dot(env,shaftAxis);
    float glint=stripLight(a,.32,.10);
    float rail=stripLight(a,-.69,.097);
    vec3 cards=vec3(.73,.89,1.)*glint*1.45+vec3(1.,.67,.35)*rail*1.17;
    outgoingLight*=1.-polished*(.27+.36*dark);
    outgoingLight+=cards*(.13+alloy*.93)*grooves*polished*(1.-.72*bevel);
    // The point is still visible in the red and black beds even at
    // shallow entry angles. Keep the very end dark where it meets sisal.
    if(z<.21)outgoingLight=(outgoingLight+vec3(.15,.113,.078))*smoothstep(-.006,.026,z);
    // At a shallow angle many grooves fall inside a single sample. Blend
    // toward the broad reflection of the overhead lamp on turned metal.
    float small=smoothstep(.013,.053,grainSize)*smoothstep(4.5,9.,vViewPosition.z);
    float cylinder=stripLight(h,.49,.26)+.55*stripLight(h,-.58,.22);
    vec3 cool=vec3(.59,.79,1.);
    vec3 lap=alloy*(.21+1.77*cylinder)+cool*(.046+.86*cylinder);
    outgoingLight=mix(outgoingLight,lap+outgoingLight*.65,small*smoothstep(.16,.23,z));
    // Engraved club diamond, repeated on both sides of the polished band.
    float band=1.-smoothstep(.018,.019,abs(z-.44));
    float around=asin(clamp(sin(angle+.49),-.999,.999))*.03;
    float diamond=abs(z-.44)+abs(around);
    float line=1.-smoothstep(.0009,.0009+max(.0003,grainSize),abs(diamond-.012));
    float chip=1.-smoothstep(.004,.005,diamond);
    outgoingLight=mix(outgoingLight,outgoingLight*.09,band*min(1.,line+chip));
    #include <opaque_fragment>
  `);
}
function getSharedMetalGeo(barrelHex,spec) {
  const key = spec?.id||String(barrelHex);
  if (_metalGeoCache.has(key)) return _metalGeoCache.get(key);
  const tip=turned([[-.08,.0003],[-.026,.0017],[0,.00245],[.013,.00325],
    [.057,.0075],[.181,.0083],[.207,.0083],[.214,.0095],[.221,.0125]],22);
  // Profile and cut spacing are cosmetic. Keep a common maximum radius
  // and contact point so unlocking a new barrel never alters a score.
  const count=({dave_bombers:10,bev_leopard:12,black_tungsten:18,nigel_spark:17,rita_pearls:13})[key]||15;
  const collar=({pub_brass:0xa7b1bf,black_tungsten:0x393f45,bev_leopard:0xe39877,eddie_metro:0xa5b7cd,rita_pearls:0xe6e9ef})[key]||0xe1b25e;
  const index=({dave_bombers:0x202a3d,nigel_spark:0x092b15,eddie_metro:0x123462,bev_leopard:0x502219,
    guvnor_obsidian:0xe3bf6b,rita_pearls:0x642c5c,oxblood_gold:0x441315,black_tungsten:0x116645})[key]||0x222933;
  const shape=z=>{
    const u=(z-.26)/.36;
    if(key==='dave_bombers'||key==='bev_leopard')return 1-.22*Math.pow(Math.abs(u-.37)*1.58,2);
    if(key==='nigel_spark'||key==='oxblood_gold')return 1-.18*u;
    if(key==='guvnor_obsidian'||key==='eddie_metro')return 1-.14*Math.exp(-((u-.52)**2)*34);
    return .95;
  };
  const pitch=.36/count;
  const tipR=.0301*shape(.26);
  const heelR=.0301*shape(.62);
  const core=[[.21,.007],[.212,.014],[.221,.019],[.233,.024],[.248,tipR*.985],[.258,tipR]];
  const parts=[{geometry:tip,color:0x757e88}];
  for(let i=0;i<count;i++){
    const z=.26+(i+.5)*pitch;
    if(Math.abs(z-.44)<.021)continue;
    const r=shape(z);
    core.push([z,.0301*r]);
    const geo=turned([[-.45,.029],[-.35,.031],[-.28,.0337],[-.22,.0344],[.17,.0344],[.27,.034],[.36,.0312],[.43,.029]]
      .map(([a,b])=>[z+a*pitch,b*r]),36);
    const mark=i===1||i===count-2||key==='nigel_spark'&&i%5===0;
    const high=i===0||i===count-1;
    parts.push({geometry:geo,color:mark?index:high?collar:barrelHex,rib:true});
  }
  core.push([.62,heelR],[.631,heelR],[.638,heelR*.98],[.656,.024],[.676,.0195],[.68,.017],[.681,.011]);
  parts.push({geometry:turned(core,36),color:barrelHex,core:true});
  const bandR=shape(.44)*.034;
  parts.push({geometry:turned([[.419,.027],[.421,bandR*.94],[.423,bandR],[.457,bandR],[.459,bandR*.94],[.461,.027]],44),color:barrelHex});
  const caps=[[.681,.017,.02],[.691,.017,.019],[.703,.017,.019],[1.024,.015,.018],[1.033,.015,.018],[1.042,.015,.018]];
  for(const [i,[z,inset,r]] of caps.entries())parts.push({
    geometry:turned([[z-.006,inset*.84],[z-.005,r*.95],[z-.003,r],[z+.003,r],[z+.005,r*.95],[z+.006,inset*.8]],20),
    color:i%3===1?index:collar
  });
  const merged=mergeStaticGeometries(parts,{vertexColors:true});
  const finish=new Float32Array(merged.attributes.position.count);
  let e=0;
  for(const part of parts){
    const geo=part.geometry;
    const end=e+(geo.index?.count||geo.attributes.position.count);
    for(;e<end;e++){
      const z=merged.attributes.position.getZ(e);
      const radial=Math.hypot(merged.attributes.position.getX(e),merged.attributes.position.getY(e));
      finish[e]=part.core&&z>.25&&z<.635?.21:
        part.rib?Math.max(.18,Math.min(1,((radial/shape(z))-.029)*200)):.92;
    }
    geo.dispose();
  }
  merged.setAttribute('finish',new THREE.BufferAttribute(finish,1));
  _metalGeoCache.set(key, merged);
  return merged;
}

const _sharedMatCache = new Map();
function getCachedMaterial(key, factory) {
  if (_sharedMatCache.has(key)) return _sharedMatCache.get(key);
  const m = factory();
  _sharedMatCache.set(key, m);
  return m;
}

export function createDartRig({
  scene,
  brassMat,
  getDartSetId = () => 'pub_brass',
  canonicalRival = id => id,
  spawnBurst = () => {},
  spawnShockwave = () => {},
  getCurTension = () => 0,
  onPin = () => {},
  onCameraKick = () => {},
  onClutchHitstop = () => {},
  consumeLaunchPos = null,
}) {
const activeDarts = [];
const dartPoolGroup = new THREE.Group();
scene.add(dartPoolGroup);

// A full visit shares one indexed model and one instanced draw. Keep a
// small working set for doubles, colour changes and scrubbing past visits.
const models=new Map();
function boardModel(kit){
  let geometry=models.get(kit);
  if(geometry)models.delete(kit);
  else{
    if(models.size===6){
      const oldest=models.keys().next().value;
      models.get(oldest).dispose();
      models.delete(oldest);
    }
    // Actor +X points down the lane. On this board the point faces -Z,
    // buried .08 past the impact pivot. Align the fins with entryRoll
    // and hold the vane radius to .132 for the grouping calculation.
    const radial=.132/6.14,length=1.54/54;
    geometry=rivalDartGeometry(kit);
    const mount=new THREE.Matrix4().makeScale(radial,radial,length);
    mount.multiply(new THREE.Matrix4().makeRotationY(Math.PI/2));
    mount.multiply(new THREE.Matrix4().makeRotationX(-.35*Math.PI/2));
    geometry.applyMatrix4(mount.setPosition(0,0,21*length-.08));
  }
  models.set(kit,geometry);
  const material=getCachedMaterial('rival',()=>{
    const m=new THREE.MeshStandardMaterial({
      fog:false,vertexColors:true,roughness:.47,metalness:.18,envMapIntensity:.8
    });
    m.onBeforeCompile=rivalFinish;
    return m;
  });
  return new THREE.Mesh(geometry,material);
}

function buildDartMesh(accentHex = 0x8f231e, { foreground = false, displaySet=null, rivalId=null, visitNumber=1 } = {}) {
  const g = new THREE.Group();
  g.castShadow = false;
  const kit = rivalId && rivalKit(canonicalRival(rivalId),visitNumber);
  if(kit){
    g.userData.rivalId=kit.id;
    g.userData.visitNumber=Number.isSafeInteger(visitNumber)&&visitNumber>0?visitNumber:1;
    g.add(boardModel(kit));
    return g;
  }
  const isPlayerDart = accentHex === null || accentHex === undefined || accentHex === 0x8f231e;
  const spec = isPlayerDart ? getDartSetSpec(displaySet||getDartSetId()) : null;
  g.userData.setId = spec?.id;
  const barrelHex = spec ? spec.barrelHex : 0x7b8088;
  const shaftHex = spec ? spec.stemHex : 0x1a1d22;
  const flightBaseHex = spec ? spec.flightHex : accentHex;
  const trimColor = spec ? spec.trimHex : 0xe6c47a;
  const pTex = getFlightPatternTexture(spec ? spec.pattern : 'solid', flightBaseHex, trimColor);

  const fgSuffix = foreground ? '_fg' : '';
  const metalRough = spec && spec.id === 'black_tungsten' ? 0.40 : spec && spec.id === 'oxblood_gold' ? 0.24 : 0.30;
  // The sisal and the darts are inside the same pool of light. The
  // backdrop's atmospheric haze must not darken a dart at the oche.
  const metalMat = getCachedMaterial(`metal_${metalRough}${fgSuffix}`, () => new THREE.MeshStandardMaterial({
    fog: false,
    color: 0xffffff,
    vertexColors: true,
    roughness: foreground ? Math.max(0.18, metalRough - 0.10) : metalRough,
    metalness: foreground ? 0.64 : 0.88,
    envMapIntensity: foreground ? 2.1 : 1.35,
    emissive: 0x000000,
  }));
  metalMat.onBeforeCompile=steelFinish;
  const shaftMat = getCachedMaterial(`shaft_${shaftHex}${fgSuffix}`, () => new THREE.MeshStandardMaterial({
    fog: false,
    color: shaftHex,
    roughness: foreground ? 0.42 : 0.56,
    metalness: 0.22,
    envMapIntensity: foreground ? 1.55 : 0.85,
    emissive: foreground ? shaftHex : 0x000000,
    emissiveIntensity: foreground ? 1.7 : 0,
  }));
  const flightMat = getCachedMaterial(`flight_${spec ? spec.pattern : 'solid'}_${flightBaseHex}_${trimColor}${fgSuffix}`, () => new THREE.MeshStandardMaterial({
    fog: false,
    color: 0xffffff,
    map: pTex,
    roughness: foreground ? 0.45 : 0.62,
    metalness: 0.08,
    envMapIntensity: foreground ? 1.35 : 0.55,
    emissive: foreground ? 0xffe4b5 : 0xffe7e1,
    emissiveMap: pTex,
    emissiveIntensity: foreground ? .31 : .29,
    side: THREE.DoubleSide,
  }));

  flightMat.onBeforeCompile=flightLaminate;
  shaftMat.onBeforeCompile=stemFinish;
  // One merged mesh for the point, barrel, grip and stem collars.
  const metalMesh = new THREE.Mesh(getSharedMetalGeo(barrelHex,spec), metalMat);
  metalMesh.castShadow = false;
  g.add(metalMesh);

  // 2) Stem (1 draw call!)
  const stemMesh = new THREE.Mesh(_sharedStemGeo, shaftMat);
  stemMesh.castShadow = false;
  g.add(stemMesh);

  // 3) Merged 4-vane sculpted pear flights with baked metallic trim band (1 draw call!)
  const flightMesh = new THREE.Mesh(_sharedFlightsGeo, flightMat);
  flightMesh.castShadow = false;
  g.add(flightMesh);

  return g;
}

function disposeDartMesh() {
  // All dart geometries & materials are shared/cached across the session (zero GC churn & zero leaked GPU buffers!)
}

// Retain the individual transforms for impact, recoil and replays. Submit
// matching barrels, stems and flights as three instanced draws per visit.
// A different set (or accent) falls back to its own meshes for that dart.
const batches=[];
function syncDarts(){
  for(const batch of batches)batch.count=0;
  for(const {mesh} of activeDarts){
    if(!mesh.visible)continue;
    mesh.updateMatrix();
    for(let j=0;j<mesh.children.length;j++){
      const part=mesh.children[j];
      let batch=batches[j];
      if(!batch){
        batch=new THREE.InstancedMesh(part.geometry,part.material,3);
        batch.frustumCulled=false;
        batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        batch.castShadow=false;
        batch.count=0;
        batches.push(batch);
      }
      if(!batch.count){
        if(!batch.parent)dartPoolGroup.add(batch);
        batch.geometry=part.geometry;
        batch.material=part.material;
      }
      const match=batch.count<3&&batch.geometry===part.geometry&&batch.material===part.material;
      part.visible=!match;
      if(match)batch.setMatrixAt(batch.count++,mesh.matrix);
    }
  }
  for(const batch of batches){
    batch.visible=batch.count>0;
    if(batch.visible)batch.instanceMatrix.needsUpdate=true;
  }
}
function clearDarts() {
  for (const d of activeDarts) {
    dartPoolGroup.remove(d.mesh);
    disposeDartMesh(d.mesh);
  }
  activeDarts.length = 0;
  while (dartPoolGroup.children.length) {
    const orphan=dartPoolGroup.children.at(-1);
    dartPoolGroup.remove(orphan);
    disposeDartMesh(orphan);
  }
}

// Already thrown in the question. Never roll a release, play an
// impact or count a score for either dart when the visit resumes.
function restoreStudyDart(pose) {
  const mesh=buildDartMesh(undefined,{displaySet:pose.setId});
  poseStudyDart(mesh,pose);
  dartPoolGroup.add(mesh);
  activeDarts.push({
    mesh,kind:pose.kind,end:mesh.position.clone(),landed:true,
    entryPitch:mesh.rotation.x,entryYaw:mesh.rotation.y,entryRoll:mesh.rotation.z,
    wobbleSettled:true,wobbleT:0,wobbleAmp:.048,wobbleYawRatio:0,wobbleRollRatio:0
  });
  // Save the angles actually shown. An illustrated question uses a
  // direction, a replay uses the original recorded rotation.
  return {kind:pose.kind,x:pose.x,y:pose.y,entryPitch:mesh.rotation.x,
    entryYaw:mesh.rotation.y,entryRoll:mesh.rotation.z,setId:mesh.userData.setId};
}

function throwDartTo(
  x,
  y,
  {
    kind = 'S',
    accent = 0x8f231e,
    displaySet = null,
    rivalId = null,
    visitNumber = 1,
    delay = 0,
    onLand = null,
    wireTink = false,
    ephemeral = false,
    ringHex = null,
    ringScale = 2.4,
    stability = 0.75,
    clutch = false,
    yawBias = 0,
    startPos = null,
  } = {}
) {
  // Wrong/trap throws automatically pull back out shortly after impact so the board never fills past 3 real darts!
  const isEphemeral = ephemeral || wireTink;
  // Never keep more than 3 committed darts on the board at once
  if (!isEphemeral) {
    const committed = activeDarts.filter(d => !d.ephemeral);
    while (committed.length >= 3) {
      const oldest = committed.shift();
      const idx = activeDarts.indexOf(oldest);
      if (idx >= 0) activeDarts.splice(idx, 1);
      dartPoolGroup.remove(oldest.mesh);
      disposeDartMesh(oldest.mesh);
    }
  }

  const stab = Number.isFinite(stability) ? Math.min(1, Math.max(0, stability)) : 0.75;
  const instab = 1 - stab;

  const mesh = buildDartMesh(accent, {displaySet,rivalId,visitNumber});
  const resolvedStart = startPos || (typeof consumeLaunchPos === 'function' ? consumeLaunchPos() : null);
  const profile = resolvedStart?.delivery;
  const held=resolvedStart?.held;
  const loft = (profile?.loft ?? 0.56) + instab * 0.14;
  const start = (resolvedStart && Number.isFinite(resolvedStart.x) && Number.isFinite(resolvedStart.y) && Number.isFinite(resolvedStart.z))
    ? new THREE.Vector3(resolvedStart.x, resolvedStart.y, resolvedStart.z)
    : new THREE.Vector3(x * 0.35 + (Math.random() - 0.5) * 0.45, -1.55, 6.2);
  const end = new THREE.Vector3(x, y, 0.0);
  mesh.position.copy(start);
  mesh.visible = delay <= 0;
  dartPoolGroup.add(mesh);

  // Always consume exactly the three existing visual samples. Choosing a
  // lie does not advance the score stream. Demonstration darts retain
  // their authored yaw fan and are independent of the player's setup.
  const pitchNoise=Math.random(),yawNoise=Math.random(),rollNoise=Math.random();
  const sample=resolvedStart?.sample;
  const planned=rivalId&&profile?rivalEntry(canonicalRival(rivalId),visitNumber,activeDarts.length):null;
  const heldRoll=held?new THREE.Euler().setFromQuaternion(new THREE.Quaternion().fromArray(held)).z:0;
  const roll=sample?sample.hand*(sample.precise?.29:.16+.52*rollNoise):(rollNoise-(held?.5:0))*Math.PI;
  const entry=planned||(sample?playerEntry(sample,2*pitchNoise-1,2*yawNoise-1,roll):{
      entryPitch:-(profile?.pitch??.105)-pitchNoise*(.045+instab*.045),
      entryYaw:(Number.isFinite(yawBias)?yawBias:0)+(yawNoise-.5)*(.038+instab*.065),
      entryRoll:roll
    });

  // High-speed tip-pivot tail-whip amplitude scaled from Beat-1 stability & bed type (0.048..0.115)
  const bedWobbleBias =
    kind === 'MISS' ? 0.010 :
    (kind === 'T' || kind === 'D' || kind === 'BULL') ? 0.005 :
    0.0;
  const wobbleAmp = Math.min(0.115, Math.max(0.048, 0.048 + instab * 0.057 + bedWobbleBias));

  const dart = {
    mesh, start, end, held, opening: resolvedStart?.opening, t: -delay, duration: profile?.duration ?? 0.26,
    landed: false, wobbleT: 0, wobbleSettled: false,
    wobbleAmp,
    wobbleYawRatio: (Math.random() < 0.5 ? 1 : -1) * (0.45 + instab * 0.30),
    wobbleRollRatio: (Math.random() < 0.5 ? 1 : -1) * (0.20 + instab * 0.18),
    ...entry,
    stability: stab,
    clutch: Boolean(clutch),
    loft,
    flightPhase: Math.random() * Math.PI * 2,
    flightSpin: (Math.random() < 0.5 ? 1 : -1) * (0.45 + instab * 0.55),
    kind, wireTink, onLand, ringHex, ringScale,
    ephemeral: isEphemeral,
    pullAge: 0,
    // Snappy high-restitution steel-wire elastic bounce-out recoil parameters
    bVx: (Math.random() - 0.5) * 2.9 + (x >= 0 ? 0.55 : -0.55),
    bVy: 2.05 + Math.random() * 0.95,
    bVz: 3.9 + Math.random() * 1.3,
    bRx: 11.0 + Math.random() * 6.0,
    bRy: (Math.random() - 0.5) * 8.5,
    bRz: (Math.random() - 0.5) * 11.0,
  };
  dart.contact=fitGroup(dart,activeDarts);
  if(Number.isFinite(entry.preferred)){
    dart.freePitch=entry.entryPitch;
    dart.freeYaw=entry.entryYaw;
    if(planned)dart.placement={x,y,entryPitch:dart.entryPitch,entryYaw:dart.entryYaw,entryRoll:dart.entryRoll};
  }
  if(sample){
    dart.arcLift=entryLift(dart);
    const travel=dart.entryRoll-heldRoll;
    // Pick the nearest folded vane to the one at release. Avoid a full
    // turn during a short flight when the orientation wraps through pi.
    const turns=Math.round(travel/(Math.PI/2));
    dart.entryRoll-=turns*(Math.PI/2);
    dart.flightSpin=dart.entryRoll-heldRoll;
  }
  if(held||dart.opening)poseFlight(mesh,dart,0);
  activeDarts.push(dart);
  return dart;
}

// A tap may skip a measured draw, a change of target or a pause before
// the double. Advance to each actual contact in order. Computing a new
// interval from the next live dart keeps all times on the same clock.
function settleVisit(){
  const pending=activeDarts.filter(d=>!d.landed).sort((a,b)=>(a.duration-a.t)-(b.duration-b.t));
  for(const d of pending){
    if(d.landed||!activeDarts.includes(d))continue;
    const dt=Math.max(0,d.duration-d.t)+.000001;
    updateDarts(dt,pending.at(-1));
  }
}

// The live scene and replay sample the same position and tangent.
function updateDarts(dt,skippingTo=null) {
  if (!(dt > 0)) return;
  for (let i = activeDarts.length - 1; i >= 0; i--) {
    const d = activeDarts[i];
    if (!d.landed) {
      if (!skippingTo && d.beat != null && d.t < 0 && d.t + dt >= 0) audio.playRivalRelease?.(d.start.x);
      d.t += dt;
      if (d.t < 0) continue;
      d.mesh.visible = true;
      const u = Math.min(1, d.t / d.duration);

      if (u < 1) {
        poseFlight(d.mesh,d,u);
      } else {
        d.landed = true;
        d.wobbleT = 0;
        d.wobbleSettled = false;
        d.mesh.scale.setScalar(1);
        d.mesh.position.copy(d.end);
        d.mesh.rotation.set(d.entryPitch, d.entryYaw, d.entryRoll);
        if(skippingTo&&d!==skippingTo){
          // Keep the actual pins and scoring callbacks. Earlier impacts
          // must not sound like three darts hitting at the same instant.
          if(!d.ephemeral)onPin(d.end.x,d.end.y);
          d.wobbleSettled=true;
        } else if (d.wireTink) {
          // Real spider-wire elastic bounce-out: instant face recoil pop + sharp steel CLINK + sparks!
          d.mesh.position.z = 0.045;
          audio.playWireTink(true);
          spawnBurst(d.end.x, d.end.y, 'spark');
          onCameraKick(0.048);
        } else {
          audio.playThud(d.kind,d.end.x);
          if(!d.ephemeral)onPin(d.end.x,d.end.y);
          // Sympathetic tungsten-flight clack & fresh tail-whip impulse when landing within 0.24 of an embedded dart
          if(d.contact!=='clear' && activeDarts.some(o=>o!==d&&o.landed&&!o.wireTink&&!o.ephemeral)){
            audio.playFlightClack(d.contact,d.end.x);
          }
          for (const other of activeDarts) {
            if (other === d || !other.landed || other.wireTink) continue;
            const dist = Math.hypot(d.end.x - other.end.x, d.end.y - other.end.y);
            if (dist < 0.24) {
              const prox = Math.max(0.35, 1 - dist / 0.24);
              const pushSign = (other.end.x - d.end.x) >= 0 ? 1 : -1;
              other.wobbleT = 0;
              other.wobbleSettled = false;
              other.wobbleAmp = Math.min(0.115, Math.max(other.wobbleAmp * 0.5, 0.048 + prox * 0.044));
              other.wobbleYawRatio = pushSign * (0.55 + prox * 0.30);
              other.wobbleRollRatio = -pushSign * (0.24 + prox * 0.14);
              d.wobbleAmp = Math.min(0.115, d.wobbleAmp + 0.012 * prox);
            }
          }
          spawnBurst(d.end.x, d.end.y, 'chalk');
          if (d.ringHex) {
            spawnShockwave(d.end.x, d.end.y, d.ringHex, d.ringScale || 2.6);
          } else if (d.kind === 'T' || d.kind === 'D' || d.kind === 'BULL') {
            const ringScale = d.kind === 'BULL' ? (d.clutch ? 3.5 : 3.2) : (d.clutch ? 2.7 : 2.3);
            spawnShockwave(d.end.x, d.end.y, d.kind === 'BULL' ? 0xffe494 : 0xf3cc7d, ringScale);
          }
          if (d.clutch) {
            if (typeof onClutchHitstop === 'function') onClutchHitstop(0.038);
            onCameraKick(0.074);
          } else {
            onCameraKick((getCurTension() > 0.35) ? 0.068 : (d.kind === 'T' || d.kind === 'BULL') ? 0.042 : 0.032);
          }
        }
        if (d.onLand) d.onLand();
      }
    } else if (d.wireTink) {
      // Snappy high-restitution steel-wire ricochet, brief upward pop & crisp tumble off-screen!
      d.pullAge += dt;
      const airDrag = Math.exp(-0.95 * dt);
      d.bVx *= airDrag;
      d.bVz *= airDrag;
      d.bVy -= 17.4 * dt;
      d.mesh.position.x += d.bVx * dt;
      d.mesh.position.y += d.bVy * dt;
      d.mesh.position.z += d.bVz * dt;
      d.mesh.rotation.x += d.bRx * dt;
      d.mesh.rotation.y += d.bRy * dt;
      d.mesh.rotation.z += d.bRz * dt;
      if (d.pullAge > 0.78 || d.mesh.position.y < -4.6 || d.mesh.position.z > 8.5) {
        dartPoolGroup.remove(d.mesh);
        disposeDartMesh(d.mesh);
        activeDarts.splice(i, 1);
      }
    } else {
      // High-speed slow-mo tip-pivot (z = 0) tail whip decaying cleanly over ~200ms with coupled yaw & roll settle
      if (!d.wobbleSettled) {
        d.wobbleT += dt;
        if (d.wobbleT >= 0.38) {
          d.wobbleSettled = true;
          d.mesh.rotation.set(d.entryPitch, d.entryYaw, d.entryRoll);
        } else {
          const env = Math.exp(-d.wobbleT * 13.5) * d.wobbleAmp;
          const pitchWhip = env * Math.sin(d.wobbleT * 68);
          const yawWhip = env * Math.sin(d.wobbleT * 61) * d.wobbleYawRatio;
          const rollSettle = env * Math.sin(d.wobbleT * 49) * d.wobbleRollRatio;
          d.mesh.rotation.x = d.entryPitch + pitchWhip;
          d.mesh.rotation.y = d.entryYaw + yawWhip;
          d.mesh.rotation.z = d.entryRoll + rollSettle;
        }
      }
      if (d.ephemeral) {
        d.pullAge += dt;
        if (d.pullAge > 0.65) {
          dartPoolGroup.remove(d.mesh);
          disposeDartMesh(d.mesh);
          activeDarts.splice(i, 1);
        }
      }
    }
  }
}

  return {
    activeDarts, poseFlight, pointOnArc, syncDarts,
    dartPoolGroup,
    buildDartMesh,
    disposeDartMesh,
    clearDarts,
    throwDartTo,restoreStudyDart,
    updateDarts,settleVisit,
  };
}
