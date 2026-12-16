import * as T from '../../vendor/three/three.module.min.mjs?v=152';

// One diffuse bounce from the lit strip of baize. At each probe integrate
// the five receiving directions that can see the floor. We can factor
// out the reflectance of a single fabric, so changing that fabric only
// needs a new RGB coefficient. No scene capture, lens or view transform.
const taps=[];
const gaussian=(x,w)=>Math.exp(-(x*x)/(w*w));
function downlight(x,z){
 const key=.91*gaussian(x,239)*gaussian(z,179)+
   .36*gaussian(x+302,262)*gaussian(z-18,156)+.071*gaussian(x-30+z*.48,164);
 const fill=.29+.71*gaussian(x+55,464);
 const light=fill*(.39+.83*key);
 return Math.PI*light*light;
}
function sampleGrid(){
 if(taps.length)return taps;
 const d=10,edge=120;
 for(let z=-edge+d*.5;z<edge;z+=d){
   for(let x=-575;x<573;x+=d){
    if(x>46.7&&x<64.7&&Math.abs(z)<93)continue;
    taps.push([x,z,d*d*downlight(x,z)/Math.PI]);
   }
 }
 return taps;
}
let baked;
function bake(){
 if(baked)return baked;
 const floor=sampleGrid();
 const bytes=new Uint8Array(32*128*4);
 const s=255/6;
 for(let j=0;j<16;j++){
  const h=14+452*(j/15)**2;
  for(let k=0;k<8;k++){
   const z0=(k-3.5)*50;
   for(let i=0;i<16;i++){
    const x0=i*50-350;
    let d=0,l=0,r=0,f=0,b=0;
    for(let m=0;m<floor.length;m++){
     const cell=floor[m],x=cell[0]-x0,z=cell[1]-z0;
     const r2=x*x+z*z+h*h;
     // The source cosine is h/distance. The receiver cosine
     // contributes a second distance in the denominator.
     const e=cell[2]*h/(r2*r2);
     d+=e*h;
     if(x<0)l-=x*e;else r+=x*e;
     if(z<0)b-=z*e;else f+=z*e;
    }
    const at=4*(32*(16*k+j)+i);
    for(const [c,v] of [[0,r],[1,l],[2,f],[3,b],[64,d]]){
     bytes[at+c]=Math.round(Math.min(255,s*v));
    }
   }
  }
 }
 baked=bytes;return bytes;
}
const vertex=`
 uniform sampler2D apron;
 uniform float stageBase;
 varying vec4 wings;
 varying float below;
 void returnLight(vec3 v){
  vec3 q=clamp(vec3((v.x+350.)/50.,15.*sqrt(max(0.,v.y-stageBase-14.)/452.),v.z/50.+3.5),vec3(0.),vec3(15.,15.,7.));
  vec2 uv=vec2((q.x+.5)/32.,(q.y+.5+floor(q.z)*16.)/128.);
  vec2 u=vec2(0.,.125),s=vec2(.5,0.);
  wings=6.*mix(texture2D(apron,uv),texture2D(apron,uv+u),fract(q.z));
  below=6.*mix(texture2D(apron,uv+s).r,texture2D(apron,uv+u+s).r,fract(q.z));
 }
`;
const fragment=`
 uniform vec3 reflectedCloth;
 varying vec4 wings;
 varying float below;
`;
const receive=`
 #ifdef RE_IndirectDiffuse
   vec3 direction=inverseTransformDirection(normal,viewMatrix);
   vec3 weight=direction*direction;
   float energy=weight.x*(direction.x<0.?wings.y:wings.x)+weight.z*(direction.z<0.?wings.w:wings.z);
   if(direction.y<0.) energy+=weight.y*below;
   irradiance+=reflectedCloth*energy;
 #endif
`;
export function reflectedBaize(reflectance){
 const field=new T.DataTexture(bake(),32,128,T.RGBAFormat);
 field.magFilter=field.minFilter=T.LinearFilter;
 field.needsUpdate=true;
 const apron={value:field},stageBase={value:0},reflectedCloth=reflectance;
 const seen=new WeakSet();
 function dress(frame){
   frame.traverse(o=>{
    if(!o.isMesh||!o.material.isMeshStandardMaterial||seen.has(o.material))return;
    seen.add(o.material);
    const mat=o.material,compile=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>cache+' baize';
    mat.onBeforeCompile=function(shader,renderer){
     compile.call(this,shader,renderer);
     Object.assign(shader.uniforms,{apron,stageBase,reflectedCloth});
     shader.vertexShader=vertex+shader.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       returnLight((modelMatrix*vec4(transformed,1.)).xyz);
     `);
     shader.fragmentShader=fragment+shader.fragmentShader.replace('#include <lights_fragment_maps>',`
       #include <lights_fragment_maps>
       ${receive}
     `);
    };
    mat.needsUpdate=true;
   });
 }
 return (actor,floor)=>{
   stageBase.value=floor;
   dress(actor.frame);
 };
}
