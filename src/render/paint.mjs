// Orthographic paint registration for the head. All movement is on the
// connected mesh. Lashes, iris and the inside of the mouth stay independent.
import * as T from '../../vendor/three/three.module.min.mjs?v=180';

const lineup=[
  ['joy','lex','remy','zap','./assets/players/lineup-11.webp?v=180'],
  ['vito','flo','tess','alf','./assets/players/lineup-10.webp?v=180'],
  ['raf','pat','stan','ivy','./assets/players/lineup-09.webp?v=180'],
  ['rhea','frank','gus','ada','./assets/players/lineup-08.webp?v=180'],
  ['ezra','dino','eli','pearl','./assets/players/lineup-07.webp?v=180'],
  ['ida','reg','vera','basil','./assets/players/lineup-06.webp?v=180'],
  ['mo','marge','pip','brock','./assets/players/lineup-05.webp?v=180'],
  ['treble_hunter','pub_shark','rory','nell','./assets/players/lineup-04.webp?v=180'],
  ['chip','big_dave','steady_eddie','nervy_nigel','./assets/players/lineup-03.webp?v=180'],
  ['silk','flash','ice','gauge','./assets/players/lineup-02.webp?v=180'],
  ['len','nora','kit','sal','./assets/players/lineup-01.webp?v=180'],
];
const plates=new Map([['dot',['./assets/players/dot.webp?v=180',0,0,1]]]);
plates.set('sid',['./assets/exhibition/sid.webp?v=180',0,0,1]);
plates.set('riff',['./assets/exhibition/riff.webp?v=180',0,0,1]);
for(const row of lineup){
  for(let i=0;i<4;i++)plates.set(row[i],[row[4],.5*(i%2),i<2?.5:0,.5]);
}

export function paintFor(id,r){
  if(!plates.has(id))return null;
  const [url,u,v,w]=plates.get(id);
  const paint={amount:{value:0},scale:{value:new T.Vector2(r.width,r.length)}};
  paint.cell={value:new T.Vector3(u,v,w)};
  paint.ready=new Promise(resolve=>{
    const texture=new T.TextureLoader().load(url,()=>{
      paint.amount.value=1;
      resolve(true);
    },null,()=>resolve(false));
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;
    texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;
    paint.map={value:texture};
    paint.dispose=()=>texture.dispose();
  });
  return paint;
}

export function albedo(shader,paint){
  if(!paint)return;
  shader.uniforms.cell=paint.cell;
  shader.uniforms.portrait=paint.map;
  shader.uniforms.scalp=paint.scale;
  shader.uniforms.coverage=paint.amount;
  shader.fragmentShader=`
    uniform sampler2D portrait;
    uniform vec2 scalp;
    uniform vec3 cell;
    uniform float coverage;
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 xy=vec2(-localPt.z,localPt.y)*scalp;
    vec2 at=vec2(.5,.5)+(xy-vec2(0.,31.))/82.;
    if(cell.z>.9){
      at.y+=.014*smoothstep(.08,.29,at.y)*(1.-smoothstep(.29,.5,at.y));
      at.y+=.010*smoothstep(.5,.6,at.y);
    }
    vec3 bristle=texture2D(portrait,cell.xy+cell.z*at).rgb;
    // Let the underlying paint take over at the silhouette. Keep the
    // real lids attached to the socket even while the eye is closed.
    float front=smoothstep(4.,18.,localPt.x);
    float edge=1.-smoothstep(20.,24.5,abs(xy.x));
    vec2 socket=(vec2(abs(xy.x),xy.y)-vec2(11.9,30.6))/vec2(7.,2.99);
    float lid=smoothstep(.86,1.25,length(socket));
    float usePaint=front*edge*lid*smoothstep(-4.,3.,xy.y)*coverage;
    usePaint*=1.-step(.1,abs(eyeCoord.z));
    vec3 dap=bristle*vec3(.97,.96,1.02);
    diffuseColor.rgb=mix(diffuseColor.rgb,dap,usePaint*.94);
  `);
}
