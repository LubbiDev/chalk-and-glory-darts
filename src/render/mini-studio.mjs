import {BOARD_MM,R_BOARD_EDGE} from '../engine.mjs?v=122';
import * as T from '../../vendor/three/three.module.min.mjs?v=122';
const vec=(...a)=>new T.Vector3(...a);

// Share only the actual game's geometry, materials and environment.
// The spare dart never joins the live pool or marks the sisal.
export function miniStudio({renderer,scene,boardFace,mergedWireMesh,numbers,buildDartMesh},canvas){
  if(!renderer?.capabilities?.isWebGL2||!scene||!boardFace||!mergedWireMesh||!numbers||!buildDartMesh)return;
  const w=canvas.width,h=canvas.height;
  const stage=new T.Scene();
  stage.background=new T.Color(0x0c1518);
  stage.environment=scene.environment;
  for(const node of scene.children)if(node.isLight){
    const lamp=node.clone();lamp.castShadow=false;
    stage.add(lamp);
    if(lamp.target)stage.add(lamp.target);
  }
  // Entering directly from the foyer can precede the first change
  // of venue. Give only this lens a neutral club light in that case.
  const neutral=new T.DataTexture(new Uint8Array([127,126,124,0]),1,1);
  neutral.needsUpdate=true;
  const owned=[],surface=[];
  const contact=Array.from({length:3},()=>new T.Vector2(500,500));
  for(const node of [boardFace,mergedWireMesh,numbers]){
    const source=node.material;
    const material=source.clone();
    owned.push(material);
    material.customProgramCacheKey=()=>source.customProgramCacheKey()+'-lesson';
    material.onBeforeCompile=(shader,gl)=>{
      source.onBeforeCompile(shader,gl);
      const u=shader.uniforms;
      if(u.lightOnBoard?.value.version===0){
        u.lightOnBoard={value:neutral};
        for(const name of ['velvet','paper','pigment'])u[name]={value:vec(1,1,1)};
        u.lampLeft={value:vec(-3.6,3.5,6)};
        u.lampRight={value:vec(3.6,3.5,6)};
      }
      if(node===boardFace){
        // Grade for the direct sRGB target, without the game's full-screen
        // pass. A pressed lip of sisal meets the steel at its true entry.
        u.contactMM={value:contact};
        shader.fragmentShader='uniform vec2 contactMM[3];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 patchMM=(vMapUv-.5)*${(2*R_BOARD_EDGE/BOARD_MM).toFixed(2)};
          vec2 tuft=fract(floor(patchMM*vec2(9.2,6.1))*vec2(.1031,.1030));
          float ends=fract(dot(tuft,tuft.yx+33.33)*(tuft.x+tuft.y));
          float strength=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
          vec3 tone=outgoingLight*mix(vec3(.36,.52,.56),vec3(.98,.90,.81),smoothstep(.025,.4,strength));
          tone*=1.+(ends-.5)*.29;
          float lip=min(length(patchMM-contactMM[0]),min(length(patchMM-contactMM[1]),length(patchMM-contactMM[2])))+.16*(ends-.5);
          outgoingLight=tone/(vec3(1.)+tone*.42)*mix(.10,1.,smoothstep(.78,2.04,lip));
          #include <opaque_fragment>
        `);
      }
    };
    const copy=new T.Mesh(node.geometry,material);
    copy.position.copy(node.position);
    copy.quaternion.copy(node.quaternion);
    copy.scale.copy(node.scale);
    stage.add(copy);surface.push(copy);
  }

  const target=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace,samples:Math.min(2,renderer.capabilities.maxSamples)});
  const data=new Uint8Array(w*h*4);
  const camera=new T.OrthographicCamera(-1,1,.75,-.75,.1,9);
  function read(ctx,shots=[],lens=camera){
    surface.forEach(node=>{node.visible=!!shots.length;});
    contact.forEach((pin,i)=>{
      if(!shots[i])pin.set(500,500);
      else pin.set(shots[i].x/BOARD_MM,shots[i].y/BOARD_MM);
    });
    const gl=renderer.getContext();
    if(gl.isContextLost()||renderer.xr?.isPresenting||renderer.getRenderTarget()!==null)return false;
    try{
      renderer.setRenderTarget(target);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return false;
      renderer.render(stage,lens);
      data[3]=0;
      renderer.readRenderTargetPixels(target,0,0,w,h,data);
    }finally{
      renderer.setRenderTarget(null);
    }
    if(gl.isContextLost()||data[3]===0)return false;
    const image=ctx.createImageData(w,h);
    for(let i=0;i<h;i++)image.data.set(data.subarray(i*w*4,(i+1)*w*4),(h-i-1)*w*4);
    ctx.putImageData(image,0,0);
    return true;
  }
  function dispose(){
    target.dispose();neutral.dispose();
    for(const material of owned)material.dispose();
    stage.clear();
  }
  return {stage,camera,read,dispose};
}
