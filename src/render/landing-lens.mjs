// The spare camera sees the same marked sisal, spider and live instanced
// darts. A visit gets one new exposure per public hit. The playing camera
// never changes and there is no second WebGL context.
import * as T from '../../vendor/three/three.module.min.mjs?v=176';

const v=(...a)=>new T.Vector3(...a);
function compose(camera,darts,report){
  const hit=darts.at(-1).end;
  const mark=v(report.mark.x,report.mark.y,0);
  const local=darts.filter(d=>hit.distanceTo(d.end)<.27||mark.distanceTo(d.end)<.235);
  const wide=hit.distanceTo(mark);
  const group=new T.Box3().setFromPoints([mark,...local.map(d=>d.end)]);
  const target=group.getCenter(v());
  const span=Math.max(report.aim==='BULL'?.44:local.length>1?.455:.485,wide*1.65,...local.map(d=>d.end.distanceTo(target)*2.84));
  // Sight the wire from below to clear the flights. Turn across the
  // group until the barrels and points separate in the projection.
  const right=document.body.classList.contains('left-handed')?-1:1;
  let best=-Infinity,from;
  for(const side of [right,-right])for(const angle of [.54,.87,1.27,.15]){
    const dir=v(-side*.56*Math.cos(angle),-.56*Math.sin(angle),.83).normalize();
    let score=angle===.54?.6:angle===.87?.42:0;
    if(side===right)score+=.12;
    for(const dart of local){
      const shaft=v(0,0,1).applyQuaternion(dart.mesh.quaternion);
      const axis=v().crossVectors(dir,shaft).normalize();
      for(const other of local){
        if(other===dart)continue;
        const gap=Math.abs(axis.dot(v().subVectors(other.end,dart.end)));
        score+=Math.min(1,gap/.074);
      }
    }
    if(score>best){from=dir;best=score;}
  }
  target.z=wide>.16?.055:.09;
  const distance=2.68;
  camera.position.copy(target).addScaledVector(from,distance);
  camera.fov=2*Math.atan(span/(2*distance))*180/Math.PI;
  camera.lookAt(target);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const tip=hit.clone().project(camera);
  const stem=v(0,0,.23).applyQuaternion(darts.at(-1).mesh.quaternion).add(hit).project(camera);
  const heading=Math.atan2(stem.y-tip.y,stem.x-tip.x);
  return {hit:tip,aim:mark.project(camera),heading,wide,span,near:target.length()+span<1.9,group:local.length};
}
export function createLandingLens({renderer,scene,boardGroup,dartPoolGroup,quality,postScene,postCam,postMat,numbers}){
  const screen=renderer.domElement;
  const uniforms=postMat.uniforms;
  let target,camera,task,off=false;
  if(!renderer.capabilities.isWebGL2)return;
  // Capture a single frame after release. A software renderer can spare
  // a small crop between darts. During play the adaptive quality budget
  // keeps a two-dimensional pin when the GPU is under strain.
  const size=quality.software?208:Math.min(screen.width,screen.height)<408?256:384;
  function release(){
    target?.dispose();
    target=task=null;
  }
  screen.addEventListener('webglcontextlost',release);
  function prepare(){
    target=new T.WebGLRenderTarget(size,size,{depthBuffer:true,type:uniforms.tDiffuse.value.type});
    camera=new T.PerspectiveCamera(16,1,.15,5.1);
  }
  function expose(darts,report){
    if(!target)prepare();
    const previous=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate;
    const {tDiffuse,uEconomy,uPlayCentre}=uniforms;
    const input=tDiffuse.value,economy=uEconomy.value,centre=uPlayCentre.value;
    const crop=renderer.getViewport(new T.Vector4());
    const clip=renderer.getScissor(new T.Vector4());
    const clipped=renderer.getScissorTest();
    const hidden=scene.children.filter(o=>o.visible&&!o.isLight&&o!==boardGroup&&o!==dartPoolGroup);
    const shot=compose(camera,darts,report);
    // Keep the number crown for doubles. Skip the outer casting near
    // the treble and bull, where it cannot enter the frustum.
    if(shot.near&&numbers.visible)hidden.push(numbers);
    try{
      for(const o of hidden)o.visible=false;
      renderer.shadowMap.autoUpdate=false;
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
      const {calls,triangles}=renderer.info.render;
      // The next main pass replaces the back buffer before presentation.
      // Composite in its lower-left corner for the copy to the optic.
      renderer.setRenderTarget(null);
      const extent=size/renderer.getPixelRatio();
      renderer.setViewport(0,0,extent,extent);
      renderer.setScissor(0,0,extent,extent);
      renderer.setScissorTest(true);
      tDiffuse.value=target.texture;
      uEconomy.value=true;
      uPlayCentre.value=new T.Vector2(.5,.5);
      renderer.render(postScene,postCam);
      shot.calls=calls+renderer.info.render.calls;shot.triangles=triangles+renderer.info.render.triangles;
      return shot;
    }finally{
      tDiffuse.value=input;uEconomy.value=economy;uPlayCentre.value=centre;
      renderer.setViewport(crop);renderer.setScissor(clip);
      renderer.setScissorTest(clipped);
      renderer.setRenderTarget(previous);renderer.shadowMap.autoUpdate=shadow;
      for(const o of hidden)o.visible=true;
    }
  }
  function print(ctx,shot){
    const n=ctx.canvas.width;
    ctx.drawImage(screen,0,screen.height-size,size,size,0,0,n,n);
    ctx.save();
    const vignette=ctx.createRadialGradient(n/2,n/2,n*.18,n/2,n/2,n*.52);
    vignette.addColorStop(0,'#040c1600');vignette.addColorStop(1,'#040c1621');
    ctx.fillStyle=vignette;ctx.fillRect(0,0,n,n);
    // Leave the metal in view. Only the last of a group receives
    // the two open brackets, and the aim is indicated on a miss.
    function corners(point,r,ink,heading=0){
      const x=n*.5*(point.x+1),y=n*.5*(1-point.y);
      ctx.lineCap='round';
      for(const flip of [-1,1]){
        const t=-heading+flip*Math.PI/2;
        ctx.beginPath();ctx.arc(x,y,r,t-.63,t+.63);
        ctx.strokeStyle='#031319e3';ctx.lineWidth=10.2;ctx.stroke();
        ctx.strokeStyle=ink;ctx.lineWidth=6.2;ctx.stroke();
      }
    }
    if(shot.group>1||task.report.aim!==task.report.code)corners(shot.hit,n*.049,task.report.aim===task.report.code?'#8fffc9':'#ffd164',shot.heading);
    if(shot.wide>.104&&task.report.aim!==task.report.code)corners(shot.aim,n*.064,'#fffada');
    ctx.restore();
  }
  function request(ctx,report,darts){
    task=null;
    const shelf=ctx.canvas.parentElement?.classList.contains('optic-between');
    if(!off&&report&&(quality.level<=1||quality.software&&shelf))task={ctx,report,darts,frames:0,tip:darts.at(-1)};
  }
  function frame(blocked){
    if(!task)return;
    const {ctx,tip,darts,report}=task;
    const classes=document.body.classList;
    if(blocked||screen.width<size||screen.height<size||(!quality.software&&quality.level>1)||++task.frames>12||
      (quality.software||!classes.contains('input-desktop'))&&!ctx.canvas.parentElement?.classList.contains('optic-between')||
      classes.contains('oche-pulling')||classes.contains('m-coach-peek')||
      !tip?.mesh.userData.setId||tip!==darts.at(-1)||!tip.landed||tip.wireTink||
      tip.ephemeral||tip.bounce||Math.hypot(tip.end.x-report.impact.x,tip.end.y-report.impact.y)>.0001){
      task=null;return;
    }
    if(!tip.wobbleSettled&&tip.wobbleT<=.14)return;
    if(!darts.every(d=>d.landed&&!d.ephemeral&&!d.wireTink&&!d.bounce&&d.mesh.visible))return;
    try{
      const shot=expose(darts,report);
      print(ctx,shot);
      task=null;
      return shot;
    }catch{release();off=true;}
  }
  return {request,frame};
}
