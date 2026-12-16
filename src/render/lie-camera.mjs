import * as T from '../../vendor/three/three.module.min.mjs?v=152';
import {R_BOARD_EDGE} from '../engine.mjs?v=152';
import {projectedLane,bodyProfile} from '../game/footwork.mjs?v=152';
import {vaneProfile} from '../game/grouping.mjs?v=152';
import {miniStudio} from './mini-studio.mjs?v=152';
import {drawLie} from '../ui/optic.mjs?v=152';

// Keep the eye at the steel oche. Cropping the centre after a wide-angle
// photograph is different from putting a magnifier against the board.
export function eyeLens(w,h,point,side){
  const span=Math.max(.66,.34*w/h),height=span*h/w;
  const fov=Math.atan(height/2)*360/Math.PI;
  const lens=new T.PerspectiveCamera(fov,w/h,.1,35);
  const lane=projectedLane({width:w,height:h,fov,z:1,x:point.x,y:point.y},side);
  lens.position.set(lane.x,lane.y,lane.z);
  lens.setViewOffset(lane.fullWidth,lane.fullHeight,lane.offsetX,lane.offsetY,w,h);
  lens.updateMatrixWorld();
  return lens;
}

// A separate orthographic lens isolates a single dart. Drift across the
// board cannot foreshorten the elevation. Look along the perpendicular
// to the dart's own horizontal bearing, with a small reveal for sisal.
export function profileLens(w,h,dart){
  const {x,y}=dart.end;
  const direction=new T.Vector3(0,0,1).applyEuler(new T.Euler(dart.entryPitch,dart.entryYaw,0));
  const turn=Math.atan2(direction.x,direction.z);
  const reveal=.086;
  const height=Math.max(2.12*h/w,.44+Math.abs(direction.y)*1.5);
  const span=height*w/h,rise=direction.y*.78;
  const lens=new T.OrthographicCamera(-.16*span,.84*span,rise+height/2,rise-height/2,.1,12);
  const a=Math.max(.055,turn+reveal);
  lens.position.set(x-5*Math.cos(a),y,5*Math.sin(a));
  lens.lookAt(x,y,0);
  lens.updateMatrixWorld();
  return lens;
}

function horizon(ctx,dart,lens){
  const {width:w,height:h}=ctx.canvas;
  const dot=new T.Vector3(dart.end.x,dart.end.y,0).project(lens);
  const x=(dot.x+1)*w/2,y=(1-dot.y)*h/2;
  const step=Math.max(1,w/510);
  ctx.save();
  ctx.lineWidth=1.25*step;
  ctx.setLineDash([5*step,5*step]);ctx.strokeStyle='#ffffd8b8';
  const start=Math.abs(dart.entryPitch)<.033?x+w*.705:x;
  ctx.beginPath();ctx.moveTo(start,y);ctx.lineTo(.91*w,y);ctx.stroke();
  ctx.font=`bold ${Math.max(12,step*16)}px sans-serif`;ctx.fillStyle='#fff8ce';ctx.textAlign='left';
  ctx.fillText('0°',w*.928,y+step*5);
  ctx.setLineDash([]);ctx.strokeStyle='#ffd673';ctx.lineWidth=2.4*step;
  ctx.beginPath();ctx.arc(x,y,5*step,0,2*Math.PI);ctx.stroke();
  ctx.restore();
}

function cloth(w,h){
  const paper=document.createElement('canvas');
  paper.width=w;paper.height=h;
  const ctx=paper.getContext('2d');
  const grade=ctx.createLinearGradient(0,0,w*.8,h);
  grade.addColorStop(0,'#030d16');grade.addColorStop(.64,'#153541');grade.addColorStop(1,'#040e19');
  ctx.fillStyle=grade;ctx.fillRect(0,0,w,h);
  const spot=(x,y,r,colour)=>{
    const beam=ctx.createRadialGradient(w*x,y*h,0,w*x,y*h,r*w);
    beam.addColorStop(0,colour);beam.addColorStop(1,'#15374700');
    ctx.fillStyle=beam;ctx.fillRect(0,0,w,h);
  };
  spot(.8,.34,.32,'#1b819255');spot(.46,.92,.29,'#c0833c30');
  for(let i=0;i<8;i++)spot(1-.075*i,.07+.017*i,.049,i%3?'#a6e1ff1e':'#ffcb692c');
  return paper;
}

// Diagram for software renderers. Use the same offsets, barrel profile,
// and vane outline as the sight test, including actual entry yaw.
function sketch(ctx,dart,lens,back){
  const {width:w,height:h}=ctx.canvas;
  ctx.drawImage(back,0,0);
  const p=new T.Vector3(),m=new T.Euler(dart.entryPitch,dart.entryYaw,dart.entryRoll||0);
  const plot=(z,r,a)=>{
    p.set(Math.sin(a)*r,Math.cos(a)*r,z).applyEuler(m);
    p.x+=dart.end.x;p.y+=dart.end.y;p.project(lens);
    ctx.lineTo(w*(1+p.x)/2,h*(1-p.y)/2);
  };
  ctx.fillStyle='#374339';ctx.fillRect(0,0,.16*w,h);
  function shape(profile,offset,a,fill){
    ctx.beginPath();
    for(const [z,r] of profile)plot(z+offset,r,a);
    for(let i=profile.length-1;i>=0;i--)plot(profile[i][0]+offset,-profile[i][1],a);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  shape(bodyProfile,0,0,'#d4dddb');
  shape(vaneProfile,1.03,0,'#ffc255');shape(vaneProfile,1.03,Math.PI/2,'#c7422b');
}

export function lieCamera(options,canvas){
  const w=canvas.width,h=canvas.height;
  const ctx=canvas.getContext('2d'),back=cloth(w,h),kit=miniStudio(options,canvas);
  const models=[];
  const backdrop=new T.CanvasTexture(back);
  backdrop.colorSpace=T.SRGBColorSpace;
  const pin=new T.Mesh(new T.CircleGeometry(.0061,40),new T.MeshBasicMaterial({color:0xffcf52,toneMapped:false}));
  const halo=new T.Mesh(new T.RingGeometry(.009,.012,56),new T.MeshBasicMaterial({color:0x192222,toneMapped:false}));
  pin.add(halo);
  const plate=new T.Mesh(new T.CylinderGeometry(R_BOARD_EDGE,R_BOARD_EDGE,.385,144,1,true),
    new T.MeshStandardMaterial({roughness:.72,metalness:.31,color:0x222930}));
  if(kit){
    kit.stage.background=backdrop;
    kit.stage.add(pin);
    // Real thickness behind the circular face. From the side a bare
    // disc would be a luminous oval with light showing through the back.
    plate.rotation.x=Math.PI/2;
    plate.position.z=-.194;
    kit.stage.add(plate);
    const lamp=new T.DirectionalLight(0xc4eeff,1.18);
    lamp.position.set(-4.6,2.3,-2);
    kit.stage.add(lamp);
  }
  function pose(darts){
    models.forEach(slot=>slot.mesh.visible=false);
    darts.forEach((d,i)=>{
      const key=[d.setId,d.rivalId,d.visitNumber].join('.');
      if(models[i]?.key!==key){
        if(models[i])kit.stage.remove(models[i].mesh);
        const mesh=options.buildDartMesh(undefined,{displaySet:d.setId,rivalId:d.rivalId,visitNumber:d.visitNumber});
        models[i]={key,mesh};kit.stage.add(mesh);
      }
      const {mesh}=models[i];
      mesh.position.set(d.end.x,d.end.y,0);mesh.visible=true;
      mesh.rotation.set(d.entryPitch,d.entryYaw,d.entryRoll||0);
    });
  }
  function photo({darts,point,side=0,profile=false}){
    const selected=darts.at(-1);
    if(!selected){ctx.drawImage(back,0,0);return 'none';}
    const visible=profile?[selected]:darts;
    const lens=profile?profileLens(w,h,selected):eyeLens(w,h,point,side);
    let done=false;
    if(kit){
      pose(visible);
      pin.visible=!profile;pin.position.set(point.x,point.y,.0015);
      done=kit.read(ctx,visible.map(d=>d.end),lens);
    }
    if(!done){
      if(profile)sketch(ctx,selected,lens,back);
      else {
        const square=document.createElement('canvas');
        square.width=square.height=764;
        drawLie(square,{image:options.board},R_BOARD_EDGE,point,darts,side);
        const size=.712*w/Math.max(.66,.34*w/h);
        ctx.drawImage(back,0,0);
        ctx.drawImage(square,(w-size)/2,(h-size)/2,size,size);
      }
    }
    if(profile)horizon(ctx,selected,lens);
    return done?'photo':'diagram';
  }
  function dispose(){
    backdrop.dispose();kit?.dispose();
    for(const node of [pin,halo,plate]){node.geometry.dispose();node.material.dispose();}
  }
  return {photo,dispose};
}
