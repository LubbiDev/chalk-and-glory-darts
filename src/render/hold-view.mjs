// The kit borrows the board renderer only for one requested frame.
// Leave its canvas, live meshes, input clock and camera alone.
import * as T from '../../vendor/three/three.module.min.mjs?v=175';
import {firstGrip} from './grip.mjs?v=175';
import {vaneProfile} from '../game/grouping.mjs?v=175';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const finite=(x,otherwise=0)=>Number.isFinite(x)?x:otherwise;
const aim=new T.Vector3(0,-.14,-.54);
const azimuth=Math.atan2(-.39,1),elevation=Math.atan2(.43,Math.hypot(1,.39));
const halfFov=Math.tan(9.5*Math.PI/180);

// A normal render target bypasses Three's screen tone mapping. Apply
// the studio exposure in the four existing materials, before the sRGB
// write. The scene has its own copies of the three dart materials.
const film=T.ShaderChunk.tonemapping_pars_fragment.replace('uniform float toneMappingExposure;',
  'const float toneMappingExposure=1.18;');
function studio(material,skin=false,pads=null){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.toneMapped=false;
  material.customProgramCacheKey=()=>key+(skin?'-held-skin':pads?'-held-barrel':'-hold');
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    if(skin){
      // Flatten the reflection at the true grip contacts. The dark
      // line touches the barrel and the rest of the pad catches bounce.
      shader.uniforms.pads={value:pads};
      shader.vertexShader='uniform vec3 pads[4]; varying float touch;\n'+
        shader.vertexShader.replace('#include <defaultnormal_vertex>',`
        #include <defaultnormal_vertex>
        touch=0.;
        if(surface.x>1.94){
          vec3 pt=(modelMatrix*vec4(position,1.)).xyz*vec3(-1.,1.,-1.);
          float gap=1.;
          vec3 face=vec3(1.,0.,0.);
          for(int i=0;i<4;i++){
            vec3 offset=pt-pads[i];
            float d=dot(offset,offset);
            if(d<gap){face=vec3(pads[i].x,-pads[i].y,0.);gap=d;}
          }
          touch=1.-smoothstep(.009,.085,sqrt(gap));
          if(touch>0.)transformedNormal=mix(normalize(transformedNormal),
            mat3(viewMatrix)*normalize(face),.63*touch);
        }
      `);
      shader.fragmentShader='varying float touch;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight+=touch*(1.-touch)*diffuseColor.rgb*vec3(.59,.36,.21);
        outgoingLight*=1.-vec3(.35,.44,.49)*smoothstep(.68,.96,touch);
        #include <opaque_fragment>
      `);
    }else if(pads){
      // A fingertip eclipses the light reflected in the turned metal.
      // Centre each soft footprint on the contact used by the callout.
      shader.uniforms.pads={value:pads};
      shader.fragmentShader='uniform vec3 pads[4];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float gap=1.;
        for(int i=0;i<4;i++){
          vec3 offset=(dartLocal-pads[i])*vec3(1.,1.,.56);
          gap=min(gap,dot(offset,offset));
        }
        float reach=sqrt(gap);
        float shade=.79*(1.-smoothstep(.011,.042,reach))+.21*(1.-smoothstep(.025,.058,reach));
        outgoingLight*=1.-vec3(.931,.973,.985)*shade;
        #include <opaque_fragment>
      `);
    }
    // The very end of the forearm can enter a tall frame when looking
    // straight past the knuckles. Let it fall away before the open ring.
    shader.fragmentShader=film+'\n'+shader.fragmentShader.replace('#include <tonemapping_fragment>',
      'gl_FragColor.rgb=ACESFilmicToneMapping(gl_FragColor.rgb);'+
      (skin?'gl_FragColor.a*=smoothstep(-58.,-28.,stroke.x);':''));
  };
  return material;
}

// Size the canvas in CSS and flip it with scaleY(-1). draw takes
// radians relative to the palm view, not an absolute camera bearing.
// Pass setId if the player changes darts without closing the viewer.
export function createHoldView({canvas,renderer,buildDartMesh,disposeDartMesh}={}){
  const scene=new T.Scene(),holder=new T.Group();
  const camera=new T.PerspectiveCamera(19,1,.07,60);
  const key=new T.DirectionalLight(0xffe2cc,2.15);
  const fill=new T.DirectionalLight(0xccdbff,1.35);
  key.position.set(2,4,2);fill.position.set(-1,2,-3);
  scene.add(holder,key,fill,new T.HemisphereLight(0xfff4e8,0x6a7388,1.14));
  let hand=firstGrip(scene,holder);
  const point=new T.Vector3(),clear=new T.Color();
  const steel=[0,0,.08];
  for(const [z,r] of vaneProfile)for(const s of [-1,1]){
    steel.push(s*r,0,-1.03-z,0,s*r,-1.03-z);
  }
  let limits,count;
  const finishes=[];
  const pads=Array.from({length:4},()=>new T.Vector3());
  let source,model,wrist,pins,previous,requested;
  let ctx,target,pixels,data,disposed=false,lost=false;

  function releaseDart(){
    if(model)holder.remove(model);
    for(const material of finishes)material.dispose();
    finishes.length=0;
    if(source)disposeDartMesh?.(source);
    source=model=previous=null;
  }

  function fit({side,tone,fingers,position,pull,setId}){
    if(!model||(setId&&source.userData.setId!==setId&&requested!==setId)){
      releaseDart();
      requested=setId;
      source=buildDartMesh(0x8f231e,{foreground:true,displaySet:setId});
      const copy=source.clone();
      copy.rotation.y=Math.PI;
      copy.traverse(node=>{
        if(!node.isMesh)return;
        const shared=node.material;
        node.material=shared.clone();
        finishes.push(node.material);
        node.material.onBeforeCompile=shared.onBeforeCompile;
        studio(node.material,false,node===copy.children[0]?pads:null);
      });
      holder.add(copy);
      model=copy;
    }
    if(previous&&previous.side===side&&previous.tone===tone&&previous.fingers===fingers&&
        previous.position===position&&previous.pull===pull)return;
    hand.configure({fingers,position});
    pins=hand.preview(side,tone,pull);
    // The preview's barrel faces back down its holder's Z axis.
    let n=0;
    for(const p of Object.values(pins))pads[n++].set(-p.x,p.y,-p.z);
    while(n<pads.length)pads[n++].set(0,0,-1);
    scene.traverse(node=>{
      if(!node.userData.wrist||node===wrist)return;
      wrist=node;
      studio(node.material,true,pads);
    });
    // Keep a packed silhouette per pose. Orbiting reuses this buffer
    // and leaves the finger solver at rest. Taper the lower wrist's
    // influence so a turning heel can't jump in or out of the fit.
    wrist.updateWorldMatrix(true,false);
    const p=wrist.geometry.attributes.position;
    if(!limits||limits.length<steel.length+3*p.count){
      limits=new Float32Array(steel.length+3*p.count);
      limits.set(steel);
    }
    count=steel.length;
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(wrist.matrixWorld);
      if(point.y<=-.60)continue;
      if(point.y<-.52)point.lerp(aim,(-.52-point.y)/.08);
      point.toArray(limits,count);
      count+=3;
    }
    previous={side,tone,fingers,position,pull};
  }

  function frame(aspect,side,yaw,pitch,detail){
    if(camera.view?.enabled)camera.clearViewOffset();
    const a=azimuth+side*yaw,b=elevation+clamp(pitch,-.68,.6);
    camera.aspect=aspect;
    camera.position.set(side*Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)).add(aim);
    camera.lookAt(aim);
    camera.rotateZ(-side*(.08+.185*Math.cos(yaw)));
    camera.position.copy(aim);
    camera.updateMatrixWorld();
    // Each point bounds four sides of the perspective frustum. Orbit
    // about the contact area, moving off centre only to save a fingertip
    // or a flight near an edge. Keep the heel below the grip on wide cards.
    const x=.92*aspect*halfFov,y=.9*halfFov;
    let l=0,r=0,t=0,d=0;
    for(let i=0;i<count;i+=3){
      point.fromArray(limits,i).applyMatrix4(camera.matrixWorldInverse);
      l=Math.max(l,x*point.z-point.x);r=Math.max(r,x*point.z+point.x);
      t=Math.max(t,y*point.z+point.y);d=Math.max(d,y*point.z-point.y);
    }
    const distance=Math.max(2.04/(2*aspect*halfFov),(l+r)/(2*x),(t+d)/(2*y));
    camera.translateX(clamp(0,r-distance*x,distance*x-l));
    camera.translateY(clamp(0,t-distance*y,distance*y-d));
    camera.translateZ(distance);
    camera.far=distance+9;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if(detail){
      // Frame the contact pads in the same projection. Crop in the
      // camera, so the closer view still gets the full pixel budget.
      const pads=Object.values(pins);
      let u=0,v=0;
      for(const pad of pads){
        point.copy(pad).project(camera);
        u+=(1+point.x)/2;v+=(1-point.y)/2;
      }
      const span=1/1.87;
      const x=clamp(u/pads.length-.012*side-span/2,0,1-span);
      const y=clamp(v/pads.length+.017-span/2,0,1-span);
      camera.setViewOffset(aspect,1,x*aspect,y,span*aspect,span);
    }
  }

  function resize(width,height){
    const ratio=Math.min(2,Math.max(1.25,globalThis.devicePixelRatio||1),
      1536/width,1280/height,Math.sqrt(580000/(width*height)));
    const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    if(target&&target.width===w&&target.height===h)return false;
    if(!target)target=new T.WebGLRenderTarget(w,h,{
      colorSpace:T.SRGBColorSpace,samples:Math.min(2,renderer.capabilities.maxSamples||0)
    });
    else target.setSize(w,h);
    data=ctx.createImageData(w,h);
    pixels=new Uint8Array(data.data.buffer);
    return true;
  }
  function render(gl,fresh){
    const old=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel();
    const alpha=renderer.getClearAlpha(),auto=renderer.autoClear;
    renderer.getClearColor(clear);
    try{
      renderer.setRenderTarget(target);
      if(fresh&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
        target.dispose();target.samples=0;
        renderer.setRenderTarget(target);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Hold target unavailable');
      }
      renderer.setClearColor(0,0);
      renderer.autoClear=false;
      renderer.clear(true,true,false);
      renderer.render(scene,camera);
      // Some lost or unsupported contexts return no pixels without a
      // thrown error. The centre of the metal band is always opaque.
      const {width,height}=target;
      point.set(0,0,-.44).project(camera);
      const x=Math.floor((point.x+1)*width*.5),y=Math.floor((point.y+1)*height*.5);
      const probe=4*(y*width+x)+3;
      pixels[probe]=0;
      renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
      if(!pixels[probe]&&Math.min(width,height)>40)throw Error('No grip image');
    }finally{
      renderer.autoClear=auto;
      renderer.setRenderTarget(old,face,level);
      renderer.setClearColor(clear,alpha);
    }
  }
  function releaseSurface(){
    target?.dispose();
    target=data=pixels=null;
  }
  function onLost(){
    lost=true;
    releaseSurface();
    // Drop the old GPU disposal callbacks before a restored context
    // can receive stale handles. The next render reuploads the data.
    for(const material of finishes)material.dispose();
    wrist?.geometry.dispose();wrist?.material.dispose();
  }
  function onRestored(){lost=false;releaseSurface();}
  const board=renderer?.domElement;
  board?.addEventListener('webglcontextlost',onLost);
  board?.addEventListener('webglcontextrestored',onRestored);

  function draw(options={}){
    if(disposed||lost||!canvas||!renderer||renderer.xr?.isPresenting)return null;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return null;
    try{
      const gl=renderer.getContext();
      ctx??=canvas.getContext('2d');
      if(!ctx||ctx.isContextLost?.()||gl.isContextLost())return null;
      const {tone='two',fingers=3,position='centre',setId}=options;
      const side=options.side===-1?-1:1,pull=clamp(finite(options.pull,.65),0,1);
      fit({side,tone,fingers,position,pull,setId});
      frame(w/h,side,finite(options.yaw),finite(options.pitch),options.detail);
      render(gl,resize(w,h));
      if(gl.isContextLost())return null;
      // Flip only the canvas in CSS. The callouts are already expressed
      // in screen coordinates with the origin in the top left.
      ctx.putImageData(data,0,0);
      const out={};
      for(const [key,p] of Object.entries(pins)){
        point.copy(p).project(camera);
        out[key]={x:(1+point.x)/2,y:(1-point.y)/2};
      }
      return out;
    }catch{
      releaseSurface();
      return null;
    }
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    board?.removeEventListener('webglcontextlost',onLost);
    board?.removeEventListener('webglcontextrestored',onRestored);
    releaseSurface();releaseDart();
    wrist?.geometry.dispose();wrist?.material.dispose();
    scene.clear();
    hand=wrist=pins=limits=ctx=null;
  }
  return {draw,dispose};
}
