import * as T from '../../vendor/three/three.module.min.mjs?v=160';

// Render the match mesh with its own product lighting through the idle
// walk-on context. No third WebGL context or animation loop while closed.
export function displayDart(buildDartMesh,paint,reduce){
  const scene=new T.Scene(),stand=new T.Group();
  const camera=new T.PerspectiveCamera(14,2,.1,12);
  const axis=new T.Vector3(0,0,1);
  scene.add(stand,new T.HemisphereLight(0xe1eeff,0xffce89,.37));
  for(const [colour,strength,x,y,z] of [
    [0xffe8c3,1.44,-.7,1,.8],[0xa2cefc,1.65,.4,-1,-.15],[0xfbead9,.44,-1,.03,.51],
    [0xd4e8ff,1.9,.8,.9,-.6]
  ]){
    const lamp=new T.DirectionalLight(colour,strength);
    lamp.position.set(x,y,z);scene.add(lamp);
  }
  let canvas,mesh,view,frame=0,roll=0,tilt=0,started=0,ready=true;
  const render=now=>{
    frame=0;
    if(!canvas?.isConnected||!mesh||!ready)return;
    const crop=view==='barrel',tail=view==='flight';
    const progress=reduce.matches||!started?1:Math.min(1,Math.max(0,(now-started)/860));
    const sweep=(1-progress)**3;
    const aspect=canvas.width/canvas.height;
    const height=(crop?.69:tail?.78:1.79)/aspect;
    camera.fov=Math.atan(height/(2*3.9))*360/Math.PI;
    camera.aspect=aspect;camera.position.set(0,0,3.9);camera.updateProjectionMatrix();
    stand.rotation.set(.01,-Math.PI/2+.11+tilt+sweep*.55,crop?-.19:tail?-.1:-.285,'ZXY');
    mesh.position.z=-(crop?.445:tail?1.238:.69);
    mesh.quaternion.setFromAxisAngle(axis,roll+.49+sweep*1.46);
    // Offset slightly to centre the larger top of the flight.
    stand.position.y=crop?0:tail?-.01:-.036;
    if(!paint(scene,camera,canvas)){
      ready=false;canvas.hidden=true;return;
    }
    if(sweep>0)frame=requestAnimationFrame(render);
  };
  function stop(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    if(mesh)stand.remove(mesh);
    mesh=null;canvas=null;
  }
  function redraw(){
    if(canvas&&!frame)frame=requestAnimationFrame(render);
  }
  function show(el,id){
    stop();
    canvas=el;view='all';tilt=roll=0;
    canvas.hidden=false;ready=true;
    mesh=buildDartMesh(null,{foreground:true,displaySet:id});
    stand.add(mesh);
    started=performance.now();redraw();
  }
  function turn(dx,dy){
    roll+=dx;
    tilt=Math.max(-.7,Math.min(.7,tilt+dy));
    started=0;
    redraw();
  }
  function focus(where){
    view=where;tilt=0;started=0;redraw();
  }
  return {show,turn,focus,stop};
}
