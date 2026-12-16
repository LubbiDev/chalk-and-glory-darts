// Pick one clear view of the actual settled visit. Work in height units
// so a point has the same margin on portrait, landscape and desktop.
import * as T from '../../vendor/three/three.module.min.mjs?v=148';
import {sectorNumberXY,xyToBed,getNeighborSectors,bedToXY} from '../engine.mjs?v=148';

// A tapered sleeve around each centreline, in the same units as
// dart-rig. Include the narrow point, grip, stem and folded flight.
const stations=[0,.018,.035,.075,.12,.18,.21,.254,.625,.689,1.03,1.13,1.37,1.46];
const radius=[.0038,.0054,.008,.0082,.0084,.009,.029,.0345,.031,.0195,.116,.136,.11];
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));

function outline(dart){
  const axis=new T.Vector3(0,0,1).applyEuler(new T.Euler(dart.entryPitch,dart.entryYaw,0));
  return stations.map(t=>dart.end.clone().addScaledVector(axis,t));
}

function clearance(p,darts,ignore){
  let gap=Infinity;
  for(const dart of darts){
    if(dart===ignore)continue;
    for(let i=0;i<radius.length;i++){
      const a=dart[i],b=dart[i+1];
      const x=b.x-a.x,y=b.y-a.y;
      const u=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
      const scale=a.z+(b.z-a.z)*u;
      gap=Math.min(gap,Math.hypot(p.x-a.x-u*x,p.y-a.y-u*y)/scale-radius[i]);
    }
  }
  return gap;
}

function cost(frame,darts,number){
  const winner=darts.at(-1);
  // A projection can expose the pin while crossing the first few
  // millimetres of steel. Protect both before composing the flights.
  let score=0;
  for(const [i,weight] of [[0,920],[2,250],[3,176],[4,134],[5,100]]){
    const gap=clearance(winner[i],darts,winner);
    score+=Math.max(0,(i===0?.04:i<4?.027:.015)-gap)*weight;
    if(gap<.0005)score+=i===0?1000-5000*gap:20;
  }
  const {aspect,wide,cy,cx,head,base,cluster}=frame;
  if(number){
    const x=cx+number.x-winner[0].x,y=cy+number.y-winner[0].y;
    const top=x<aspect*.32?head:.02;
    const off=Math.max(0,.075-x,x+.075-aspect*.576,top+.046-y,y+.046-base);
    score+=Math.min(5,off*67)+Math.max(0,.083-clearance(number,darts,null))*47;
  }
  for(const dart of cluster){
    if(dart!==winner){
      score+=Math.max(0,.026-clearance(dart[0],darts,dart))*206;
      score+=Math.max(0,.016-clearance(dart[3],darts,dart))*31;
    }
    for(const i of [7,9,11,12,13]){
      const p=dart[i],x=cx+p.x-winner[0].x,y=cy+p.y-winner[0].y;
      const extent=(i===13?.034:i>=11?.114:.027)*p.z;
      const over=Math.max(0,.012+extent-x,x+extent-(wide?.567:.985)*aspect,
        .08+extent-y,y+extent-base);
      const nearTitle=x<aspect*(wide?.29:.88)&&y-extent<head;
      const off=over+(nearTitle?Math.min(.25,head-(y-extent))*.7:0);
      score+=off*(dart===winner?27:12);
    }
  }
  return score;
}

export function chooseResultLens(darts,width,height,fov,frame){
  const tip=darts.at(-1);
  if(!tip?.landed||tip.wireTink||tip.ephemeral||tip.bounce)return null;
  const board=darts.filter(d=>d.landed&&!d.wireTink&&!d.ephemeral&&!d.bounce&&
    Number.isFinite(d.entryPitch)&&Number.isFinite(d.entryYaw));
  if(board.at(-1)!==tip||board.length<2)return null;
  const p=tip.end,aspect=width/height,wide=aspect>1.16;
  const distance=wide?Math.max(1.025,1.55/aspect):1.12/aspect;
  const lift=wide?(height<540?.157:.238):.284;
  const focus=p.clone().add(new T.Vector3(0,.08-lift*distance,.81));
  const preferred=p.x>.05?1:-1;
  const sector=xyToBed(p.x,p.y)?.sector;
  const numerals=wide&&sector&&sector<=20?sectorNumberXY(sector):null;
  const number=numerals?new T.Vector3():null;
  const lens=new T.PerspectiveCamera(fov,1,.1,38);
  const focal=.5/Math.tan(fov*Math.PI/360);
  const source=board.map(outline),projected=source.map(d=>d.map(()=>new T.Vector3()));
  // A distant dart can mask the winning pin, but it should not pull
  // the composition away from the group around the winning double.
  const cluster=projected.filter((d,i)=>board[i].end.distanceTo(p)<.56);
  const mid=frame.contactY/height,head=wide?(frame.top+frame.room)/height:mid-.045,base=wide?2*mid-head:mid+.06;
  let best=Infinity,choice;
  for(const side of [preferred,-preferred])for(const strength of [1.73,1.31]){
    for(const yaw of [.25,.18,.33,.10,.42,0,.54,-.17,-.25,.71,-.36,.92,-.64,1.18,-1.12]){
      const x=side*strength*Math.cos(yaw),y=strength*Math.sin(yaw),z=strength>1.5?1.55:1.94;
      lens.position.set(x,y,z).multiplyScalar(distance).add(focus);
      lens.lookAt(focus);
      lens.updateMatrixWorld();
      for(let j=0;j<source.length;j++)for(let i=0;i<stations.length;i++){
        const q=projected[j][i].copy(source[j][i]).applyMatrix4(lens.matrixWorldInverse);
        const scale=-focal/q.z;
        q.set(q.x*scale,-q.y*scale,scale);
      }
      if(number){
        number.set(numerals.x,numerals.y,.034).applyMatrix4(lens.matrixWorldInverse);
        const scale=-focal/number.z;
        number.set(number.x*scale,-number.y*scale,scale);
      }
      const winner=projected.at(-1);
      const run=cluster.reduce((lead,d)=>{
        const dx=d.at(-1).x-winner[0].x;
        return Math.abs(lead)>Math.abs(dx)?lead:dx;
      },0);
      const cx=clamp(aspect*(wide?.29:.5)-.50*run,aspect*(wide?.132:.128),aspect*(wide?.48:.872));
      const rise=cluster.reduce((v,d)=>v+d[12].y-winner[0].y,0)/cluster.length;
      const cy=wide?mid-clamp(.4*rise,-.053,.042):mid;
      const score=cost({aspect,wide,cx,cy,head,base,cluster},projected,number)+
        (strength>1.5?0:2.72)+
        4*Math.abs(yaw-.24)+(side===preferred?0:.8);
      if(score<best){
        best=score;
        choice={distance,x,y,z,contactX:height*cx,contactY:height*cy};
      }
    }
  }
  return choice;
}

// Score once after contact. The darts own their result shots, so
// changing the viewport can reframe a result without retaining a leg.
const choices=new WeakMap();
export function resultLens(darts,width,height,fov,frame){
  const tip=darts.at(-1);
  if(!tip?.landed)return null;
  const prior=choices.get(tip);
  if(prior&&prior.width===width&&prior.height===height)return prior.view;
  const view=chooseResultLens(darts,width,height,fov,frame);
  choices.set(tip,{width,height,view});
  return view;
}

// Translate the principal point, keeping the face parallel to the glass.
// The three cast numbers stay in board order. View the flights from above
// the upper beds or below the lower ones, clear of that number ring.
const groups=new WeakMap();
export function trebleLens(darts,n){
  const last=darts.at(-1);
  if(!last||darts.length<2)return null;
  if(groups.has(last))return groups.get(last);
  const p=bedToXY('T'+n,{rng:()=>.5}),z=12;
  const x=p.x+z*.24*p.x, y=p.y+z*(.13+.46*p.y);
  let l=Infinity,r=-Infinity,t=-Infinity,b=Infinity;
  function include(point,pad){
    const k=z/(z-(point.z||0));
    const u=(point.x-x)*k,v=(point.y-y)*k;
    l=Math.min(l,u-pad);r=Math.max(r,u+pad);
    t=Math.max(t,v+pad);b=Math.min(b,v-pad);
  }
  for(const code of [n,...getNeighborSectors(n)])include(sectorNumberXY(code),.177);
  for(const dart of darts){
    const points=outline(dart);
    include(points[0],.11);include(points[9],.06);
    include(points[11],.175);include(points[12],.175);include(points[13],.075);
  }
  const view={x,y,z,cx:(l+r)/2,cy:(t+b)/2,w:r-l,h:t-b};
  groups.set(last,view);
  return view;
}

export function frameTrebles(camera,lens,w,h,box){
  const scale=Math.min(box.w/lens.w,box.h/lens.h);
  const zoom=scale*lens.z*2*Math.tan(camera.fov*Math.PI/360)/h;
  camera.position.set(lens.x,lens.y,lens.z);
  camera.rotation.set(0,0,0);
  camera.setViewOffset(w*zoom,h*zoom,w*zoom/2-box.x+lens.cx*scale,h*zoom/2-box.y-lens.cy*scale,w,h);
}
