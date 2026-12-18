import {BOARD_MM,R_BOARD_EDGE} from '../engine.mjs?v=183';
import {poseStudyDart} from './geometry.mjs?v=183';
import * as T from '../../vendor/three/three.module.min.mjs?v=183';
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
  function read(ctx,shots=[],lens=camera,unmarked=false){
    surface.forEach((node,i)=>{node.visible=unmarked?i<2:!!shots.length;});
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

// Expose just the face at the scoring radius, without the peripheral
// number ring. For this lesson the rim itself is a selectable control.
export function studyBoard(options,edge){
  if(!options)return;
  const board=document.createElement('canvas');
  board.width=board.height=1024;
  const view=miniStudio(options,board);
  if(!view)return;
  try{
    const lens=view.camera;
    Object.assign(lens,{left:-edge,right:edge,top:edge,bottom:-edge});
    lens.position.set(0,0,5);
    lens.updateProjectionMatrix();lens.updateMatrixWorld();
    if(view.read(board.getContext('2d'),[],lens,true))return board;
  }finally{view.dispose();}
}

// A portrait of the player's actual set, seen from the front. Each new
// landing uses one small off-screen exposure. Cursor moves, ring changes
// and the impact animation reuse it. Never add a dart to the live scene.
export function studyArrows({renderer,scene,buildDartMesh}={}){
  if(!renderer?.capabilities?.isWebGL2||!scene||!buildDartMesh)return;
  const side=384,half=.79;
  const rig=new T.Scene();
  rig.environment=scene.environment;
  for(const light of scene.children){
    if(!light.isLight)continue;
    const lamp=light.clone();
    lamp.castShadow=false;rig.add(lamp);
    if(lamp.target)rig.add(lamp.target);
  }
  const mesh=buildDartMesh();
  rig.add(mesh);
  const lens=new T.OrthographicCamera(-half,half,half,-half,.1,4.5);
  const target=new T.WebGLRenderTarget(side,side,{colorSpace:T.SRGBColorSpace,samples:Math.min(2,renderer.capabilities.maxSamples)});
  const raw=new Uint8Array(side*side*4);
  const faces=new Array(3);
  function expose(i,pose){
    const {x,y,dx,dy,roll}=pose;
    const key=[x,y,dx,dy,roll].join(',');
    if(faces[i]?.key===key)return faces[i];
    const gl=renderer.getContext();
    if(gl.isContextLost()||renderer.xr?.isPresenting||renderer.getRenderTarget()!==null)return;
    poseStudyDart(mesh,pose);
    lens.position.set(x,y,4.5);
    lens.updateMatrixWorld();
    const colour=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
    try{
      renderer.setRenderTarget(target);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return;
      renderer.setClearColor(0,0);
      renderer.render(rig,lens);
      renderer.readRenderTargetPixels(target,0,0,side,side,raw);
    }finally{
      renderer.setRenderTarget(null);
      renderer.setClearColor(colour,alpha);
    }
    if(gl.isContextLost())return;
    const canvas=faces[i]?.canvas||document.createElement('canvas');
    canvas.width=canvas.height=side;
    const g=canvas.getContext('2d'),image=g.createImageData(side,side);
    let opaque=false;
    for(let j=0;j<side;j++){
      const row=raw.subarray(j*side*4,(j+1)*side*4);
      for(let k=3;k<row.length;k+=4)if(row[k]===255){opaque=true;break;}
      image.data.set(row,(side-j-1)*side*4);
    }
    if(!opaque)return;
    g.putImageData(image,0,0);
    return faces[i]={key,canvas,half};
  }
  function dispose(){
    for(const frame of faces)if(frame)frame.canvas.width=frame.canvas.height=1;
    faces.length=0;target.dispose();rig.clear();
  }
  return {expose,dispose};
}
