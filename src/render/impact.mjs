// A visit can land in a single frame on fast-forward. Draw all airborne
// flecks and the latest scoring ring in one batch, with no allocations per
// impact. Their local trajectories are evaluated at the actual frame time.
import * as T from '../../vendor/three/three.module.min.mjs?v=180';

const colours=[0xe4cea4,0xffbc54,0xffce70].map(n=>new T.Color(n));
const count=224;
export function createImpacts(scene,reducedMotion){
  const mesh=new T.InstancedBufferGeometry();
  mesh.setIndex([0,1,2,0,2,3]);
  mesh.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  const attr=name=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(count*4),4);
    mesh.setAttribute(name,a.setUsage(T.DynamicDrawUsage));
    return a;
  };
  const source=attr('origin'),speed=attr('velocity'),tint=attr('pigment');
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{clock:{value:0}},
    vertexShader:`
      attribute vec4 origin,velocity,pigment;
      uniform float clock;
      varying vec2 square;
      varying vec3 shade;
      varying vec2 timeKind;
      void main(){
        float t=clock-origin.z;
        float life=origin.w;
        if(life<=0.0||t<0.0||t>life){gl_Position=vec4(2.,2.,2.,1.);return;}
        float u=t/life;
        float kind=velocity.w;
        square=position.xy;
        timeKind=vec2(u,kind);
        shade=pigment.rgb;
        vec3 p=vec3(origin.xy,.037);
        if(kind>3.5){
          // A short hold over the winning pin. Keep the mark on the
          // cloth, below the steel, as the lens passes the first two.
          p.z=.005;
          p.xy+=square*mix(.106,.067,smoothstep(.05,.61,u));
        }else if(kind>2.5){
          float r=mix(.068,pigment.w,1.-pow(1.-u,3.));
          p.xy+=square*r;
        }else{
          // Cut strands lose their initial speed quickly. Let the
          // longer ones tumble while fine dust hangs in the light.
          float strand=kind<.5?step(.012,pigment.w):0.;
          float travel=kind<.5?t*(1.-u*.35):t;
          p+=velocity.xyz*travel;
          p.y-=t*t*(kind>.5?1.58:.65+strand*1.1);
          float angle=28.*pigment.w+t*(kind>1.5?9.:2.);
          if(kind<1.5)angle+=atan(velocity.y,velocity.x)+t*strand*11.;
          float c=cos(angle),s=sin(angle);
          vec2 scale=vec2(pigment.w);
          if(kind>1.5)scale.y*=.25+.38*abs(sin(t*9.+29.*pigment.w));
          if(kind<.5)scale*=mix(vec2(.75+.65*u),vec2(.98,.16+.14*abs(sin(angle))),strand);
          if(kind>.5&&kind<1.5)scale*=vec2(1.6,.42);
          p.xy+=mat2(c,s,-s,c)*(scale*square);
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 square;
      varying vec3 shade;
      varying vec2 timeKind;
      void main(){
        float u=timeKind.x,k=timeKind.y;
        float d=length(square);
        float a=1.-u;
        if(k>3.5){
          float aa=clamp(fwidth(d),.008,.19);
          a=.78*(1.-smoothstep(.63,1.,u))*(1.-smoothstep(.037,.052+aa,abs(d-.85)));
        }else if(k>2.5){
          float aa=clamp(fwidth(d),.007,.15);
          a*=.56*(1.-smoothstep(.013,.026+aa,abs(d-.83)));
        }else if(k>1.5){
          vec2 edge=abs(square);
          a*=(1.-smoothstep(.67,.86,max(edge.x,edge.y)))*(.75+.23*cos(u*17.));
        }else{
          float core=max(0.,1.-d*d);
          a*=core*(k>.5?.93:.56*core);
        }
        gl_FragColor=vec4(shade,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const cards=new T.Mesh(mesh,material);
  cards.name='Contact and applause';
  cards.frustumCulled=false;cards.visible=false;
  scene.add(cards);
  const color=new T.Color();
  let now=0,until=0,index=1,dirty=false;
  mesh.instanceCount=1;
  function add(i,x,y,vx,vy,vz,kind,life,hue,size){
    source.setXYZW(i,x,y,now,life);
    speed.setXYZW(i,vx,vy,vz,kind);
    tint.setXYZW(i,hue.r,hue.g,hue.b,size);
    mesh.instanceCount=Math.max(mesh.instanceCount,i+1);
    dirty=true;until=Math.max(until,now+life);
  }
  function burst(x,y,type='chalk'){
    if(reducedMotion.matches)return;
    const gold=type==='gold',spark=type==='spark',kind=gold?2:spark?1:0;
    const n=gold?42:spark?14:16;
    for(let i=0;i<n;i++){
      const angle=Math.random()*Math.PI*2,spd=(gold?2.24:spark?1.4:.48)*(.35+Math.random()*.9);
      const vx=Math.cos(angle)*spd,vy=Math.sin(angle)*spd+(gold?.84:.15),vz=.34+Math.random()*.63;
      const life=(gold?1.24:spark?.32:.36)*(.58+Math.random()*.42);
      const r=(gold?.042:spark?.018:.015)*(.5+.7*Math.random());
      const pigment=gold&&i%3===0?color.set(0xfff7d1):colours[kind];
      add(index,x,y,vx,vy,vz,kind,life,pigment,r);
      index=index===count-1?1:index+1;
    }
  }
  function ring(x,y,hex=0x7ae09f,maxScale=3.2){
    if(!reducedMotion.matches)add(0,x,y,0,0,0,3,.33,color.setHex(hex),.106*maxScale);
  }
  function finish(x,y){
    if(!reducedMotion.matches)add(0,x,y,0,0,0,4,.55,color.setHex(0xffdf73),0);
  }
  function frame(dt){
    now+=dt;
    if(now>until){
      cards.visible=false;
      if(index!==1||mesh.instanceCount!==1){mesh.instanceCount=1;index=1;}
      return;
    }
    cards.visible=true;
    if(dirty){source.needsUpdate=speed.needsUpdate=tint.needsUpdate=true;dirty=false;}
    material.uniforms.clock.value=now;
  }
  // Only use the already bound, offscreen warm-up target. One inactive
  // instance links the shader without spawning particles or advancing time.
  function prepare(renderer,camera){
    if(reducedMotion.matches||cards.visible||!renderer.getRenderTarget())return;
    cards.visible=true;
    try{renderer.render(cards,camera);}
    finally{cards.visible=false;}
  }
  return {burst,ring,finish,frame,prepare};
}
