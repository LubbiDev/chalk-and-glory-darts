// Spectators occupy staggered rows behind the oche. One instanced draw
// poses the whole house, including the hands that hold up the signs.
// The room and defocus use a draw each. The big venues also have a
// bank of concert lights in the small, depth-tested crowd target.
import * as T from '../../vendor/three/three.module.min.mjs?v=183';

import { backRoom, roomLens } from './backroom.mjs?v=183';

const tau=2*Math.PI;
function spectators(table=null){
  const geometry=new T.InstancedBufferGeometry();
  const position=[],normal=[],part=[],index=[];
  function tube(bone,fabric,side,sections,n=8){
    // Sections run from the bottom to the top of the local Y axis.
    const start=position.length/3;
    for(let k=0;k<sections.length;k++){
      const [y,rx,rz,x=0,z=0]=sections[k];
      const a=sections[Math.max(0,k-1)],b=sections[Math.min(sections.length-1,k+1)];
      const slope=(a[1]-b[1])/(b[0]-a[0]);
      for(let j=0;j<n;j++){
        const u=Math.cos(tau*j/n),v=Math.sin(tau*j/n);
        position.push(x+u*rx,y,z+v*rz);
        normal.push(u,slope,v*rx/rz);
        part.push(bone,fabric,side);
        if(k){
          const i=start+k*n+j,h=start+k*n+(j+1)%n;
          index.push(i-n,i,h,h,h-n,i-n);
        }
      }
    }
  }
  // A common low-poly bust. Reuse the same sections for a peaked cap
  // or a swept crown, and the same side pieces for curls or a headset.
  tube(0,1,0,[[-151,43,30],[-76,40,26],[-27,49,30],[-7,48,24],[3,36,22],[8,16,15]],8);
  tube(0,0,0,[[6,15,13],[26,12,12]],5);
  tube(0,3,0,[[4,24,21],[11,15,15]],6);
  tube(1,0,0,[[13,8,8,0,9],[19,16,16,0,5],[30,21,21,0,2],[43,21,21],[54,17,18],[60,.1,.1]]);
  tube(1,0,0,[[27,3,3,0,21],[31,5,6,0,22],[39,.1,.1,0,20]],4);
  tube(1,2,0,[[32,21,17,0,-8],[46,23,24],[57,18,18],[63,.1,.1]]);
  tube(1,4,0,[[11,8,6,0,11],[20,17,13,0,9],[28,19,12,0,9]],6);
  for(const side of [-1,1]){
    if(!table)tube(0,10,side,[[-233,16,15,22*side],[-97,21,22,20*side]],4);
    tube(1,11,side,[[20,3,4,21*side],[27,7,11,21*side],[43,6,10,21*side],[49,3,5,20*side]],4);
    tube(1,0,side,[[26,.1,.1,21*side],[33,4,6,21*side],[39,.1,.1,21*side]],4);
    tube(2,1,side,[[-11,6,7],[2,18,17],[27,17,17],[32,16,16]],5);
    tube(2,0,side,[[30,12,12],[59,11,11],[66,7,7]],5);
    tube(3,0,side,[[-5,10,9],[12,12,11],[58,7,7]],5);
    if(table){
      // Round the fingers into the heel of a thinner palm. A separate
      // thumb catches the light even at the edge of the soft focus.
      tube(4,0,side,[[-4,6,6],[4,10,6],[12,9,4.5],[21,7,3],[24,.5,.5]],6);
      tube(4,0,side,[[0,5,3,-side*4],[6,4,4,-side*9,1],[14,2,2,-side*11,2],[16,.1,.1,-side*11,2]],4);
    }else tube(4,0,side,[[-4,7,7],[6,12,9],[18,9,7],[22,.1,.1]],4);
  }
  if(table){
    // The pencil shares the marker's draw and writing target.
    tube(7,14,0,[[0,.2,.2],[4,1.8,1.8],[30,1.8,1.8],[34,1.9,1.9],[35,.1,.1]],4);
    // The table and the gallery take turns using the same seats.
    for(const [name,attr] of Object.entries(table.attributes))
      if(attr.isInterleavedBufferAttribute)geometry.setAttribute(name,attr);
  }else{
    // Reuse the wrist goal for the raised glass.
    tube(6,13,0,[[-8,8,8],[16,10,10],[21,10,10]],5);
    // Cream placard with a painted stripe, or a team scarf.
    const j=position.length/3;
    for(const x of [-52,52])for(const y of [-26,26]){
      position.push(x,y,0);
      normal.push(0,0,1);
      part.push(5,7,0);
    }
    index.push(j,j+2,j+3,j,j+3,j+1);
  }
  geometry.setIndex(index);
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  geometry.setAttribute('part',new T.Float32BufferAttribute(part,3));
  return geometry;
}

// Front tables sit a service lane away from the stage. The two rails
// turn away from the oche at the players' entrance, along the red runner.
const rowRadius=a=>1160+101*Math.cos(a*2-.46)+55*Math.sin(5*a+.84);
const banks=[
  // Distance past the front rail, shoulder height, centre spacing.
  [99,-285,111],[263,-243,106],[460,-169,102],
  [650,-122,104],[837,-43,100],[1000,2,99]
];
const aisle=(a,r)=>Math.cos(a)<0&&Math.abs(Math.sin(a)*r)<164||
  Math.abs(a-2.19)<.035||Math.abs(a-4.23)<.043;

function landing(uniforms,lights,tables=[]){
  const position=[],paint=[],indices=[];
  function face(a,b,c,d,top,bottom=top){
    const i=position.length/3;
    position.push(...a,...b,...c,...d);
    paint.push(...top,...top,...bottom,...bottom);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function strip(a,b,y,h,top,bottom){
    face([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y-h,b[1]],[a[0],y-h,a[1]],top,bottom);
  }
  function upright(x,z,y,h,r,top,bottom){
    for(let j=0;j<4;j++){
      const a=tau*(j+.5)/4,b=tau*(j+1.5)/4;
      strip([x+r*Math.sin(a),z+r*Math.cos(a)],[x+r*Math.sin(b),z+r*Math.cos(b)],y,h,top,bottom);
    }
  }
  const black=[.014,.025,.033],green=[.032,.115,.106],oak=[.14,.087,.04];
  const brass=[.54,.37,.18],bulb=[1.,.8,.44],blue=[.12,.47,.55];
  const at=(a,r)=>[r*Math.cos(a),r*Math.sin(a)];
  function path(x,z,w,y,tone,edge=tone){
    face([x,y,z],[x,y,z+w],[-2730,y-6,z+w],[-2730,y-6,z],tone,edge);
  }
  // Negative red marks the runner. Both ends share the dye of the mat.
  path(-550,-142,284,-354,[-.34,.042,.07],[-.087,.017,.039]);
  for(const side of [-1,1]){
    path(-566,side*128-5,10,-351,brass,oak);
    strip([-895,side*145],[-2720,side*145],-329,180,green,black);
    strip([-895,side*145],[-2720,side*145],-326,7,brass,oak);
    for(let j=0;j<12;j++){
      const x=-905-j*157;
      upright(x,side*148,-313,45,9,oak,black);
      upright(x,side*148,-309,11,8,j%2?brass:bulb,brass);
    }
  }
  // Low stage edge and scalloped brass lip. Leave a dark gap to the
  // linen table fronts, so their glassware moves in a separate plane.
  for(let j=0;j<160;j++){
    const a=tau*j/160,b=tau*(j+1)/160;
    const inner=q=>868+43*Math.sin(q*3+.11)+54*Math.cos(q*2);
    const u=at(a,inner(a)),v=at(b,inner(b));
    const p=at(a,rowRadius(a)),q=at(b,rowRadius(b));
    const inDoor=(pt,width)=>pt[0]<0&&Math.abs(pt[1])<width;
    if(!inDoor(u,126)&&!inDoor(v,126)){
      strip(u,v,-348,223,black,[.009,.012,.022]);
      strip(u,v,-346,5,j%9===2?brass:green,green);
      if(j%4===2){
        lights.push(u[0],-351,u[1]);
        upright(...u,-351,11,7,bulb,brass);
      }
    }
    if(inDoor(p,153)||inDoor(q,153))continue;
    strip(p,q,-356,242,green,black);
    strip(p,q,-351,9,j%8===3?brass:oak,oak);
    // Slight pools of light catch the wood behind the rail.
    const x=at(a,rowRadius(a)+61),z=at(b,rowRadius(b)+61);
    face([p[0],-350,p[1]],[q[0],-350,q[1]],[z[0],-350,z[1]],[x[0],-350,x[1]],oak,j%7<2?brass:green);
    if(j%7===0){
      const [cx,cz]=at(a,rowRadius(a)+12);
      upright(cx,cz,-321,32,5,brass,oak);
      upright(cx,cz,-311,19,13,[1.,.84,.56],[.91,.36,.07]);
      upright(cx,cz,-308,4,11,brass,oak);
    }
    if(j%11===2||j%7===3){
      const [cx,cz]=at(a,rowRadius(a)+30);
      upright(cx,cz,-319,31,9,[.92,.47,.082],oak);
      upright(cx,cz,-316,7,10,[1.,.887,.67],brass);
      if(j%3)upright(cx+25,cz+4,-328,21,8,blue,green);
    }
  }
  // The run ends under a shallow arch in the curtains at the back.
  // Half lights mark the doors without putting a bright spot on axis.
  const velvet=[.24,.05,.079],indigo=[.022,.083,.107];
  strip([-2920,-240],[-2920,240],-117,393,indigo,[.089,.066,.049]);
  // Pleats take the side light and fall back into the room's shadow.
  for(let i=-6;i<6;i++){
    const a=-2784+(i%2)*14;
    const b=-2784+((i+1)%2)*14;
    strip([a,22*i],[b,22*i+22],-119,310,i%2?[.21,.154,.082]:[.1,.072,.074],black);
  }
  for(const s of [-1,1]){
    strip([-2717,140*s],[-2775,284*s],-154,319,velvet,indigo);
    strip([-2716,140*s],[-2691,199*s],-155,319,indigo,oak);
    upright(-2689,176*s,-121,294,21,oak,indigo);
    strip([-2724,150*s],[-2724,162*s], -149,275,brass,oak);
    for(let j=0;j<5;j++)upright(-2703,162*s,-156-j*39,20,11,bulb,brass);
  }
  for(let j=0;j<18;j++){
    const y=a=>-147+49*Math.sin(tau*a/36);
    const x=a=>162*Math.cos(tau*a/36);
    const p=(i,h)=>[-2718,y(i)-h,x(i)];
    face(p(j,0),p(j+1,0),p(j+1,16),p(j,16),brass,oak);
    face(p(j,16),p(j+1,16),[-2718,-183,x(j+1)],[-2718,-183,x(j)],velvet,black);
    if(j%2===1)upright(-2711,x(j),y(j),17,10,bulb,brass);
  }
  // Dim risers behind the gaps between tables.
  for(let j=0;j<88;j++){
    const a=tau*j/88,b=tau*(j+1)/88;
    const point=(q,r)=>at(q,rowRadius(q)+r);
    if(Math.abs(a-Math.PI)<.12||Math.abs(b-Math.PI)<.12)continue;
    for(const row of [1,3,5]){
      const [r,h]=banks[row];
      strip(point(a,r-61),point(b,r-61),h-91,152,indigo,black);
    }
  }
  // Pendant lights are in the same space as the seats, with three
  // independently dimmed circuits at the back of each gallery.
  const hangs=9,lamps=9;
  for(let j=0;j<hangs*lamps;j++){
    const a=.22+tau*j/(hangs*lamps),b=a+tau/(hangs*lamps);
    const [x,z]=at(a,2910),next=at(b,2910);
    const i=j%lamps;
    const fall=n=>174+52*Math.cos(3*(j-i+n)*tau/(hangs*lamps)+.4)-94*Math.sin(n*Math.PI/lamps);
    const y=fall(i),h=fall(i+1);
    lights.push(x,y-8,z);
    upright(x,z,y+3,23,i?12:16,bulb,brass);
    face([x,y+9,z],[next[0],h+9,next[1]],[next[0],h+6,next[1]],[x,y+6,z],oak);
    if(!i)upright(x,z,705,705-y,3,black,oak);
  }
  // The high gallery turns with the camera. The back rail, trussed
  // ceiling and light banks sit at three depths within the crowd pass.
  const lower=indices.length;
  const bulbs=lights.length/3;
  // Separate boards beyond the public rail. Keep the drinks on mats
  // along the front edge, leaving the other side free for elbows.
  for(const {mid,half,offset,height,count,index,level,toast} of tables){
    const point=(u,d)=>{
      const a=mid+half*u;
      return at(a,rowRadius(a)+offset+d);
    };
    const p=(u,d,h=0)=>{const [x,z]=point(u,d);return [x,height+h,z]};
    const linen=index%3===1?[.34,.14,.058]:[.043,.213,.183];
    const timber=[.37,.21,.11],edge=[.58,.32,.155];
    const spans=Math.ceil(count*.64);
    for(let j=0;j<spans;j++){
      const a=2*j/spans-1,b=2*(j+1)/spans-1;
      face(p(a,0),p(b,0),p(b,52),p(a,52),edge,timber);
      strip(point(a,0),point(b,0),height,8,timber,oak);
      strip(point(a,0),point(b,0),height-8,85,linen,black);
    }
    for(const u of [-1,1])strip(point(u,0),point(u,52),height,12,timber,oak);
    const groups=count>3?2:1;
    for(let j=0;j<groups;j++){
      const centre=groups===1?.17*Math.cos(index):j===0?-.49:.53;
      const span=25/((rowRadius(mid)+offset)*half);
      const a=centre-span,b=centre+span;
      face(p(a,3,1),p(b,3,1),p(b,33,1),p(a,33,1),indigo,green);
      const n=toast||count===1||(index+j)%4===1?1:2;
      for(let k=0;k<n;k++){
        const [x,z]=point(centre+(k-.41)*span,13+7*k);
        const drink=22+6*Math.sin(index+j*13+k*7),lip=height+drink;
        const ale=(index+j+k)%5?[.86,.38,.075]:[.25,.53,.61];
        upright(x,z,lip,drink,9,ale,[.27,.105,.029]);
        upright(x,z,lip+5,5,9,[.93,.837,.61],ale);
      }
    }
  }
  // Rails in front of the second and fourth banks catch the warm
  // side light. They physically occlude knees and the lower rows in
  // turn and the breaks line up with the two stairways.
  for(const [n,level] of [[2,-230],[4,-116]]){
    const step=banks[n][0]-96;
    for(let i=0;i<116;i++){
      const a=i*tau/116,b=(i+1)*tau/116;
      const radius=q=>rowRadius(q)+step;
      if(aisle(a,radius(a))||aisle(b,radius(b)))continue;
      const height=q=>level+10*Math.sin(q*5+n*.72)+13*Math.sin(q*9.);
      const point=(q,y,dr)=>[Math.cos(q)*(radius(q)+dr),height(q)+y,Math.sin(q)*(radius(q)+dr)];
      const ledge=(top,bottom,d,hue,shade=hue)=>
        face(point(a,top,d),point(b,top,d),point(b,bottom,d),point(a,bottom,d),hue,shade);
      const lit=.5+.5*Math.cos(8*a-2*n);
      ledge(-3,-122,0,[.051,.091,.117],black);
      ledge(-13,-23,-2,[2,.28+.18*lit,.14],[2,.09,.06]);
      ledge(0,-8,-2,[.5*lit+.22,.42*lit+.17,.29*lit+.09],oak);
      face(point(a,0,0),point(b,0,0),point(b,0,54),point(a,0,54),oak,black);
      if((i+2*n)%4===1){
        const [x,z]=at(a,radius(a)+13);
        upright(x,z,height(a)+36,36,7,brass,oak);
        upright(x,z,height(a)+39,16,11,bulb,[.75,.35,.05]);
      }
    }
  }

  for(const a of [2.19,4.23])for(const side of [-1,1]){
    const centre=a+.035*side;
    const foot=(r,h,w=0)=>{
      const theta=centre+w;
      const [x,z]=at(theta,rowRadius(theta)+r);
      return [x,h,z];
    };
    for(let k=0;k<6;k++){
      const r=154+163*k,h=-292+56*k;
      face(foot(r,h),foot(r+164,h+56),foot(r+164,h+45),foot(r,h-11),brass,oak);
      face(foot(r,h),foot(r,h,.008),foot(r,h-118,.008),foot(r,h-118),oak,black);
      if((k+side)%2)face(foot(r,h-64),foot(r,h-64,.01),foot(r,h-78,.01),foot(r,h-78),bulb,brass);
    }
  }
  // The standing boxes step up from the side stairs. Tops of the
  // arches catch the gallery spill. The recesses keep their own depth.
  const boxes=16;
  for(let i=0;i<boxes;i++){
    const lift=128+49*(1+Math.sin(i*1.73+.4)),radius=2700+143*Math.sin(2.53*i);
    const pt=(f,h,r)=>{const [x,z]=at((i+f+.47)*tau/boxes,radius+r);return [x,h+lift,z]};
    const bar=(a,b,y,h,r,tone,shade=tone)=>
      face(pt(a,y,r),pt(b,y,r),pt(b,y-h,r),pt(a,y-h,r),tone,shade);
    const pine=[.028,.046,.11],rail=[.31,.244,.153];
    // Backlit glazing and the ends of the boxes.
    for(let j=0;j<10;j++){
      const a=j*.1,b=a+.1;
      const height=f=>269+140*Math.sqrt(Math.max(0,1-(2*f-1)**2));
      const slopingBar=(y0,y1,r,h,tone,shade=tone)=>
        face(pt(a,y0,r),pt(b,y1,r),pt(b,y1-h,r),pt(a,y0-h,r),tone,shade);
      const y=height(a),z=height(b);
      slopingBar(y,z,316,112,[2,.185,.29],pine);
      slopingBar(y,z,305,22,[3,.43,.43],rail);
      slopingBar(y-22,z-22,301,8,[2,.25,.22]);
      const glow=.5+.5*Math.sin(i*4.76+j*.85);
      bar(a,b,311,209,304,[2,.24+.31*glow,.09],[2,.24,.06]);
      if(j===2||j===7)bar(a,a+.018,336,178,293,rail,black);
      if(j===2+(3*i)%7){
        bar(a+.01,a+.08,326,41,286,[3,.92,.7],oak);
        bar(a+.02,a+.07,319,19,278,bulb,brass);
      }

      bar(a,b,156,54,0,pine,black);
      face(pt(a,94,-11),pt(b,94,-11),pt(b,94,331),pt(a,94,331),pine,black);
      face(pt(a,102,0),pt(b,102,0),pt(b,48,236),pt(a,48,236),rail,black);
      bar(a,b,162,8,-7,brass,rail);
      bar(a,b,158,6,-8,[3,.64,.23],oak);
      bar(a,b,109,9,-7,rail,black);
      bar(a,b,188,7,-10,brass,rail);
      bar(a,a+.006,186,26,-10,brass,pine);
      if(j===0||j===9)bar(a,b,346,254,0,pine,black);
    }
    for(let j=0;j<12;j++){
      const a=.09+j*.069,b=a+.066;
      const light=.72+.27*Math.cos(j*.75+2*i);
      if(j%6!==0)bar(a,b,146,20,-12,[2,light*.45,.09],[2,light*.25,.09]);
      bar(a,b,124,6,-12,[3,.59,.18]);
      if(j%3===1)bar(a,a+.024,95,18,-9,[3,1.12,.65]);
    }
    // Silk draped over the rail. Some boxes keep the polished
    // wooden front bare. Others have a supporter scarf or two.
    if(i%4!==1){
      const a=.18+.41*(.5+.5*Math.sin(1.94*i));
      const silk=i%3?[.50,.109,.14]:[.034,.24,.34];
      for(const f of [a,a+.13]){
        if(f!==a&&i%3)continue;
        bar(f,f+.103,192,78,-19,silk,indigo);
        bar(f+.031,f+.068,192,78,-21,brass,oak);
        bar(f,f+.103,119,7,-22,brass,oak);
      }
    }
    for(const f of [.02,.905]){
      bar(f,f+.069,332,714,-15,pine,black);
      bar(f+.01,f+.022,106,284,-21,[3,.53,.26],pine);
      bar(f+.022,f+.058,65,363,-20,[2,.28,.16],black);
      bar(f+.018,f+.065,77,24,-21,brass,rail);
      bar(f+.018,f+.065,48,9,-21,[3,.36,.21]);
      bar(f+.021,f+.063,-122,27,-21,rail,black);
      const edge=f<.5?.16:-.16;
      face(pt(f,12,2),pt(f+edge,93,2),pt(f+edge,65,2),pt(f,-34,2),rail,pine);
      bar(f+.012,f+.051,311,165,-17,[2,.38,.21],pine);
      bar(f-.005,f+.008,321,196,-23,[2,1.,.46],pine);
      for(let j=0;j<3;j++){
        const x=f+.011;
        bar(x,x+.051,313-51*j,51,-24,[3,.32,.14],pine);
        bar(x+.012,x+.039,302-51*j,27,-27,[3,1.04,.57]);
      }
      bar(f-.006,f+.078,102,21,-23,brass,pine);
    }
  }
  // Low return of the balcony light in the table fronts.
  for(let j=0;j<120;j++){
    const a=j*tau/120,b=(j+1)*tau/120;
    if(Math.abs(a-Math.PI)<.15||Math.abs(b-Math.PI)<.15)continue;
    const seat=t=>at(t,rowRadius(t)-12);
    const u=seat(a),v=seat(b);
    const hue=.37+.19*Math.cos(a*17+.6);
    strip(u,v,-364,55,[2,hue*.27,.21],black);
    strip(u,v,-358,7,[2,hue*.91,.05]);
    if(j%6===0)strip(u,seat(a+.011),-369,13,[3,.64,.12]);
  }

  const bays=12,span=tau/bays;
  const steel=[.051,.094,.106],copper=[.43,.29,.17],glass=[.27,.49,.59];
  for(let i=0;i<bays;i++){
    const origin=(i-.5)*span;
    function pt(f,y,r){const [x,z]=at(origin+span*f,r);return [x,y,z];}
    function rib(a,y,b,h,r,depth,tone,shade=tone){
      face(pt(a,y,r),pt(b,h,r),pt(b,h-depth,r),pt(a,y-depth,r),tone,shade);
    }
    // Facing of the balcony and the dim aisle underneath it.
    for(let j=0;j<4;j++){
      const a=j/4,b=(j+1)/4;
      // Leave open bays under the boxes, with brasses at intervals.
      for(let k=0;k<5;k++){
        const x=a+.05*k,pass=(k+3*j+2*i)%4;
        rib(x,472,x+.009,472,3243,133,pass?steel:copper,steel);
        if(!pass)rib(x+.006,407,x+.022,407,3440,27,bulb,brass);
      }
      rib(a,461,b,461,3247,19,copper,black);
      rib(a,458,b,458,3244,9,brass,copper);
      rib(a,363,b,363,3250,76,steel,black);
      rib(a,365,b,365,3244,11,brass,copper);
      rib(a,306,b,306,3244,14,glass,steel);
      for(let k=0;k<4;k++){
        const x=a+k/16;
        rib(x,283,x+.011,283,3242,16,k===0?bulb:copper);
      }
    }
    for(const s of [-1,1]){
      const f=x=>s===1?x:1-x;
      rib(f(.008),1130,f(.044),1130,3130,1433,copper,black);
      rib(f(.017),440,f(.032),440,3110,762,brass,steel);
      rib(f(.011),243,f(.037),243,3107,21,brass,steel);
      rib(f(.002),148,f(.021),148,3121,469,steel,black);
      rib(f(.016),1083,f(.022),1083,3123,655,glass,copper);
      rib(f(.011),489,f(.053),489,3115,78,brass,steel);
      rib(f(.008),506,f(.056),506,3110,14,bulb,brass);
    }
    // Two curved girders over each bay. Narrow diagonal cross pieces
    // catch the spill at the spring of the arch.
    function loft(a){return 525+499*Math.sqrt(Math.max(0,1-(2*a-1)**2));}
    for(let j=0;j<16;j++){
      const a=j/16,b=(j+1)/16,y=loft(a),z=loft(b);
      rib(a,y,b,z,3200,58,steel,black);
      rib(a,y,b,z,3195,10,glass);
      rib(a,y-51,b,z-51,3195,7,copper);
      rib(a,y-(j%2?50:2),b,z-(j%2?2:50),3193,8,glass);
      if(j%2===0)rib(a+.012,y-11,a+.03,y-11,3189,21,bulb);
    }
    // Compact banks of theatrical lanterns and their power rails.
    const r=1840+131*Math.cos(3.51*i+.4),level=347+117*(.5+.5*Math.sin(2.53*i));
    for(const x of [.334,.645])rib(x,781,x+.005,781,r,781-level-52,steel,black);
    rib(.3,level+55,.7,level+55,r,20,steel,black);
    for(let j=0;j<4;j++){
      const a=.321+j*.098,b=a+.045;
      rib(a,level+42,b,level+42,r-3,73,steel,black);
      rib(a+.01,level+5,b-.01,level+5,r-10,27,glass,steel);
      const [x,z]=at(origin+span*(a+.0225),r-33);
      lights.push(x,level-8,z);
    }
  }
  // Behind the boxes, continue the hall round the orbit. Opposite
  // halves meet on the same column of the image, with no visible seam.
  const gallery=indices.length;
  const ends=j=>{
    const [x,z]=at(j*tau/96,6250);
    const u=Math.abs((j+12)%48-24)/24;
    return [[x,2780,z],[x,-2640,z],u];
  };
  for(let i=0;i<96;i++){
    const [a,d,u]=ends(i),[b,c,v]=ends(i+1),j=position.length/3;
    position.push(...a,...b,...c,...d);
    // Negative two selects the distant cloth. The other channels carry UVs.
    paint.push(-2,u,1,-2,v,1,-2,v,0,-2,u,0);
    indices.push(j,j+1,j+2,j,j+2,j+3);
  }

  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geometry.setAttribute('paint',new T.Float32BufferAttribute(paint,3));
  geometry.setIndex(indices);
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms,
    vertexShader:`
      attribute vec3 paint;
      uniform vec3 cool,warm;
      uniform float sink,t,energy,cheer,beat,baize,broadcast;
      varying vec3 colour;
      varying float behind;
      void main(){
        vec3 p=position;
        behind=(viewMatrix*vec4(p.x,0.,p.z,0.)).z;
        p.y-=sink;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        gl_Position.z=.98*gl_Position.w-60.;
        if(paint.r>1.5){
          // The house colours belong to the boxes. Keep the centre of
          // the picture quiet enough to see the small flights and hands.
          float wing=smoothstep(.08,.66,abs(gl_Position.x/gl_Position.w));
          float wave=.09+.27*(.5+.5*sin(position.x*.0038+position.z*.0025));
          float swell=cheer*smoothstep(wave,wave+.32,beat)*(1.-smoothstep(1.13,2.53,beat));
          vec3 light=paint.r>2.5?mix(warm,vec3(1.,.78,.46),.48):mix(cool,vec3(.058,.20,.684),.44);
          colour=light*(paint.g*(.51+.58*wing)+paint.b*.14)*(.94+.18*energy+.36*swell);
          return;
        }
        if(paint.r< -1.){
          colour=paint;
          return;
        }
        float pool=.5+.5*sin(p.z*.008+p.x*.013+sin(.4*t)*.74);
        vec3 surface=paint;
        if(paint.r<0.)surface=mix(abs(paint),vec3(paint.g,-paint.r,-paint.r*.89),baize);
        colour=surface*(.47+.62*mix(cool,warm,pool));
        float circuit=sin(p.z*.002+p.x*.006-.92*t);
        float cue=cheer*smoothstep(.2,1.15,beat)*(1.-smoothstep(1.7,3.,beat));
        if(position.y>0.)colour*=.59+.13*circuit+(.37+.22*circuit)*max(energy,cue);
        if(position.x < -2450.&&position.y<0.)colour=colour*.78+vec3(.018,.045,.048);
        if(position.y>0.&&paint.r<.22)colour+=vec3(.006,.027,.063);
        if(position.y>0.&&paint.r>.98)colour+=vec3(.28,.134,.055);
        if(position.y < -300.&&paint.b>.25)colour*=.98;
        if(broadcast>.5&&position.y>0.&&paint.r>.9){
          float wing=smoothstep(.08,.43,abs(gl_Position.x)/max(1.,gl_Position.w));
          colour*=mix(1.27,4.1,wing);
        }
      }
    `,
    fragmentShader:`
      varying vec3 colour;
      varying float behind;
      uniform sampler2D rafters;
      void main(){
        if(behind>0.)discard;
        if(colour.r< -1.){
          vec3 tex=texture2D(rafters,colour.gb).rgb;
          float value=dot(tex,vec3(.213,.715,.072));
          float wash=.26+.64*smoothstep(.45,.67,colour.b);
          gl_FragColor=vec4(mix(vec3(value),tex,.47)*wash,1.);
          return;
        }
        gl_FragColor=vec4(colour,1.);
      }
    `
  });
  const floor=new T.Mesh(geometry,material);
  floor.frustumCulled=false;
  geometry.userData.lower=lower;
  geometry.userData.gallery=gallery;
  geometry.userData.bulbs=bulbs;
  return floor;
}

// Bake the nearest pool and incidence once per seat. Each fitting
// uses the same centre line and colour as its visible shaft. Work
// in the seated spectator's basis so a glance moves through the light.
function seatLight(x,y,z,turn,spots){
  let closest=Infinity,source;
  for(const spot of spots){
    const {start,end}=spot;
    const u=Math.min(1,Math.max(0,(start[1]-y)/(start[1]-end[1])));
    const dx=x-(start[0]+(end[0]-start[0])*u);
    const dz=z-(start[2]+(end[2]-start[2])*u);
    const d=dx*dx+dz*dz;
    if(d<closest){closest=d;source=spot;}
  }
  const [a,b,c]=source.start;
  const dx=a-x,dy=b-y,dz=c-z,length=Math.hypot(dx,dy,dz);
  const sin=Math.sin(turn),cos=Math.cos(turn);
  return [(dz*cos-dx*sin)/length,dy/length,-(dx*cos+dz*sin)/length,
    (source.hue?1:-1)*Math.exp(-closest/59100)];
}

// Seat the first two banks at short tables, with side chairs turned
// towards companions. Reuse the ticket groups so no other row changes.
function frontTables(stadium,sections){
  const tables=[],places=[];
  const angle=r=>Math.atan2(r[2],r[0])+(r[2]<0?tau:0);
  function reserve(level,index,start,end){
    const count=end-start,mid=(angle(stadium[start])+angle(stadium[end-1]))*.5;
    const centre=.5*(count-1),kind=index%4;
    const depth=level?328:171,spacing=(101+5*Math.sin(index*7.3))/(rowRadius(mid)+depth);
    const height=(level?-269:-329)+7*Math.sin(index*2.34);
    const offset=level?229:64,half=(centre+(level?.51:.62))*spacing;
    const toast=count>1&&kind===1;
    tables.push({mid,half,offset,height,count,index,level,toast});
    const delay=stadium[start][20];
    for(let j=0;j<count;j++){
      const i=start+j,r=stadium[i],endSeat=j===0||j===count-1;
      const a=mid+(j-centre)*spacing;
      const lean=r[21],weight=r[22],mate=j===count-1||j%2?-1:1;
      const stand=(!endSeat&&j===1&&kind===0)||weight>.82||kind===2&&j===0;
      const distance=52+(57+(lean-.5)*12)*r[4];
      const radius=rowRadius(a)+offset+distance;
      r[0]=radius*Math.cos(a);
      r[2]=radius*Math.sin(a);
      // A pair raise their drinks from opposite sides of the table.
      // Store the point of contact in the coordinates of each seat.
      if(toast&&j<2){
        r[1]=height+75*r[4]+(r[15]-.5)*21;
        r[3]=a-mate*.17;
        r[7]=11;
        const b=mid+(.5-centre)*spacing,d=rowRadius(b)+offset+46;
        const gap=mate*10.4*r[4];
        const x=(d*Math.cos(b)+gap*Math.sin(b)-r[0])/r[4];
        const z=(d*Math.sin(b)-gap*Math.cos(b)-r[2])/r[4];
        const s=Math.sin(r[3]),c=Math.cos(r[3]);
        places[i]=[z*c-x*s,(height+94-r[1])/r[4],-x*c-z*s,-height*mate];
        continue;
      }
      r[1]=height+(stand?119:70)*r[4]+(r[15]-.44)*32;
      r[3]=a+(count>1?(j-centre)*.443/centre:0.)+(r[23]-.5)*.28;
      let outfit=0;
      if(kind===0&&(endSeat||j===2&&weight>.55)){
        outfit=1+Math.floor(index/4)%3;
        r[5]=.4+.21*r[5];
      }
      if(kind===2&&j===0){
        r[7]=level?9:3;
        r[22]=.72;
      }else if(stand)r[7]=r[23]>.55?2:r[23]<.24?1:5;
      else if(endSeat&&r[19]>.31||r[7]===7&&lean<.72)r[7]=12;
      const reach=(distance-36.5)/r[4];
      places[i]=[outfit,stand?-.07:.05+.14*lean,reach,-height*mate];
      r[20]=delay+.17*((j+index)%3);
    }
  }
  for(let level=0;level<2;level++){
    let start=sections[level],index=level*3;
    for(let i=start+1;i<=sections[level+1];i++){
      if(i<sections[level+1]&&stadium[i][20]===stadium[i-1][20]&&
          angle(stadium[i])-angle(stadium[i-1])<.116)continue;
      reserve(level,index++,start,i);
      start=i;
    }
  }
  return {tables,places};
}

function visitors(){
  let seed=218;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(random()*a.length)];
  const shirt=[0xcb5847,0x9e7742,0x275b82,0x4859af,0x157a69,0x344247,0x9b957f,0xd7d5c8,0x29363e,0x181d29,0x933440,0x487888,0xcc8374];
  const tones=[0xfead81,0xca835d,0xa86948,0x835542,0xf1b48a,0xbe825e,0xe3a981];
  const hair=[0x553126,0x18181e,0x2a1d15,0x9d6842,0xb9aaa0,0x221d19,0x452421,0xd1975a];
  const rgb=n=>[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];
  // Keep the pub regulars and their original places independent of
  // the arena. The desk and the snug each reserve three of these seats.
  const rows=[];
  for(let row=0;row<3;row++){
    const count=Math.floor((1280+row*142)*tau/(row===0?99:87));
    let offset=0;
    while(offset<count){
      const size=2+Math.floor(random()*4);
      const groupTurn=.56*(random()-.5);
      const rise=(random()-.5)*58+(random()<.24?-28:0);
      const response=.38*random()+.64*(random()<.17?1:0);
      const gap=random()<.42?.72:0;
      for(let i=0;i<size&&offset+i<count;i++){
        const angle=tau*(offset+i+.21*random()+.27*(row%2))/count;
        const radius=1368+92*Math.cos(angle*2-.46)+56*Math.sin(3*angle+.84)+row*142+46*(random()-.5);
        const x=radius*Math.cos(angle),z=radius*Math.sin(angle);
        if(x<0&&Math.abs(z)<210+row*8||Math.abs(angle-2.19)<.033||Math.abs(angle-4.23)<.037)continue;
        const tier=row<2?row*21:row*29;
        const y=-293+tier+55*(random()-.5)+(row?rise:rise*.32)+24*Math.sin(3*angle+row*.6)+21*Math.sin(angle*9.);
        const card=row>0&&random()<.092;
        const pose=card?3:pick(row?[0,0,1,2,2,5,1,2,6,7]:[0,2,5,6,7]);
        const scale=.61+random()*.23;
        const facing=angle+groupTurn+.38*(random()-.5)+(.5-i/(size-1))*(row?.54:1.31);
        rows.push([x,y,z,facing,scale,random(),random()*tau,pose,
          ...rgb(pick(shirt)),random(),...rgb(pick(tones)),random(),...rgb(pick(hair)),random(),
          response,random(),random(),random()]);
      }
      offset+=size+gap;
    }
  }
  // Travelling friends wear their colours in small groups. Keep a
  // couple of neutrals among the brighter shirts in each section.
  const strips=[
    [0xe86719,0x1d5086],[0xdf2d39,0xf9dfb3],[0xf4bf39,0x1d5366],
    [0x1976dd,0xc8e5e8],[0xda2771,0x632853],[0x1fa47d,0xf6c940],
    [0x26bfc0,0x234592],[0x5849bb,0xea85a8],[0xe3962d,0x2d2844],
    [0xe53640,0x1b2330],[0x1e5abf,0xf0dfce],[0x303d4d,0x9e354f]
  ];
  const stadium=[],sections=[];
  function party(a,r,y,count,turn,step,upper,front){
    const dyes=pick(strips),delay=.4*random()+(random()<.16?.55:0);
    const stand=random()<(front?.11:.23),rise=stand?28:0;
    const lean=(random()-.5)*.45;
    for(let i=0;i<count;i++){
      // The outside seats toe in to their table. Stagger bodies in
      // both directions, leaving bigger gaps between separate parties.
      const f=i-(count-1)*.5;
      const angle=a+(f+(random()-.5)*.18)*step;
      const radius=(upper?r:rowRadius(angle)+r)+(random()-.5)*(upper?56:44)+f*lean*82;
      if(!upper&&aisle(angle,radius-54))continue;
      const facing=angle+turn+lean-.47*f/(count*.51)+.5*(random()-.5);
      const stripe=random();
      const dye=stripe<.49?dyes[0]:stripe<.71?dyes[1]:pick(shirt);
      const size=(upper?.78:front?.82:.68)+.19*random();
      const shoulder=y+(random()-.5)*32+rise+(size-.88)*65;
      const pose=pick(front?[0,10,5,5,6,7,8,10,9,2]:[0,0,1,1,2,2,3,5,6,7,8,9,10]);
      const guest=[radius*Math.cos(angle),shoulder,radius*Math.sin(angle),facing,
        size,random(),random()*tau,pose,...rgb(dye),random(),...rgb(pick(tones)),random(),
        ...rgb(pick(hair)),random(),delay,random(),random(),random()];
      if(upper||guest[0]>=0||Math.abs(guest[2])>218)stadium.push(guest);
    }
  }
  for(const [j,[r,h,w]] of banks.entries()){
    const length=(1160+r)*tau;
    sections.push(stadium.length);
    for(let start=0;start<length-w;){
      const size=Math.min(pick([2,2,3,3,4,5]),Math.floor((length-start)/w));
      const a=(start+w*size*.5)*tau/length;
      const y=h+12*Math.sin(a*5+j*.72)+(j?18:7)*Math.sin(a*9.3);
      party(a,r,y,size,0,w/(1160+r),false,!j);
      start+=w*(size+.07+random()*.76);
    }
  }
  sections.push(stadium.length);
  // Gallery boxes have a short party at the rail and another on
  // higher stools further back, leaving different doorways open.
  for(let i=0;i<16;i++){
    const r=2700+143*Math.sin(2.53*i),h=128+49*(1+Math.sin(i*1.73+.4));
    const box=f=>(i+.47+f)*tau/16;
    party(box(.29),r+91,h+194,pick([2,3,4]),.16,99/r,true,true);
    party(box(.71),r+85,h+187,pick([2,3,4]),-.13,95/r,true,true);
    if(i%5!==2)party(box(.39+random()*.27),r+215,h+241,pick([2,3,4]),0,98/r,true,false);
  }
  sections.push(stadium.length);
  for(const [x,z,y,face] of [[-1066,259,-228,-1.18],[-1134,-245,-239,1.42],[-648,828,-232,-.37]]){
    const steward=[x,y,z,face,.91,.64,random()*tau,4,
      ...rgb(0x20343e),.35,...rgb(pick(tones)),.5,...rgb(0x281d19),.62,
      0,random(),random(),random()];
    rows.push(steward);stadium.push(steward.slice());
  }
  return {rows,stadium,sections,...frontTables(stadium,sections)};
}

function seats(geometry,spots,{rows,stadium,sections,places}=visitors()){
  // Each head can turn back towards the throw even when the shoulders
  // are angled across the table. Bake the radial offset, shoulder basis
  // and angle of elevation instead of recomputing them on every vertex.
  function sight(x,y,z,facing){
    const a=Math.atan2(z,x)-facing;
    const turn=a>Math.PI?a-tau:a< -Math.PI?a+tau:a;
    return [Math.cos(facing),Math.sin(facing),turn,(y+24)/Math.hypot(x,z)];
  }
  for(const r of stadium)r.push(...seatLight(r[0],r[1]+84,r[2],r[3],spots),...sight(r[0],r[1],r[2],r[3]));
  for(const r of rows)r.push(0,0,0,0,...sight(r[0],r[1],r[2],r[3]),0,0,0,0);
  for(let i=0;i<stadium.length;i++)stadium[i].push(...(places[i]||[0,0,0,0]));
  const stride=36;
  const buffer=new T.InstancedInterleavedBuffer(new Float32Array(Math.max(rows.length,stadium.length)*stride),stride);
  buffer.setUsage(T.DynamicDrawUsage);
  for(const [i,name] of ['seat','guest','kit','skin','hair','table','lightSeat','sight','bench'].entries())
    geometry.setAttribute(name,new T.InterleavedBufferAttribute(buffer,4,i*4));
  const direction=new T.Vector3(),visible=[];
  let current,tickets=stadium;
  // Move the parties as a group to a different sector at each stop.
  // The radial sightline and lamp belong to the seat. Keep the
  // supporters, clothes and gesture timings together on the circuit.
  function book(house){
    if(house===current)return;
    current=house;
    visible.length=0;
    tickets=stadium;
    if(!house||house==='palace')return;
    let seed=0;
    for(const c of house)seed=(seed*31+c.charCodeAt(0))>>>0;
    tickets=stadium.slice();
    for(let k=1;k<sections.length;k++){
      const first=sections[k-1],n=sections[k]-first;
      for(let j=0;j<n;j++){
        const source=stadium[first+(j+seed)%n];
        const guest=stadium[first+j].slice();
        // Keep the benches and paired cues in place. Rotate the
        // colours and faces without swapping a seat for a standing fan.
        if(k<=2){
          for(let i=8;i<19;i++)guest[i]=source[i];
        }else for(let i=4;i<24;i++)guest[i]=source[i];
        tickets[first+j]=guest;
      }
    }
  }
  function changed(n){
    buffer.clearUpdateRanges();
    if(n)buffer.addUpdateRange(0,n*stride);
    buffer.needsUpdate=true;
  }
  function place(camera,small,regulars){
    if(regulars){
      visible.length=0;
      // Reuse the ordinary seated poses. Only the reserved places change.
      for(let i=0;i<regulars.length;i++){
        const seat=regulars[i];
        const offset=i*stride;
        buffer.array.set(rows[seat[6]],offset);
        for(let j=0;j<5;j++)buffer.array[offset+j]=seat[j];
        // One regular sits by the lamp. The next rests a hand by
        // their chin, while the friend on the end folds their arms.
        buffer.array[offset+7]=i===0?seat[5]:i===1?8:6;
        buffer.array.set(seat[7],offset+24);
        buffer.array[offset+28]=Math.cos(seat[3]);
        buffer.array[offset+29]=Math.sin(seat[3]);
        buffer.array[offset+30]=0;
        buffer.array[offset+31]=-.034;
      }
      geometry.instanceCount=regulars.length;
      changed(regulars.length);
      return;
    }
    camera.getWorldDirection(direction);
    const {x,z}=camera.position,projection=camera.projectionMatrix.elements;
    const cone=1/projection[0],shift=projection[8]*cone;
    let count=0,dirty=false;
    for(const r of small?rows:tickets){
      if(small&&r[1]>-218)continue;
      const dx=r[0]-x,dz=r[2]-z;
      const along=dx*direction.x+dz*direction.z;
      const across=dx*direction.z-dz*direction.x;
      if(along<0||Math.abs(across+shift*along)>along*cone+167||r[0]*direction.x+r[2]*direction.z<0)continue;
      if(visible[count]!==r){
        visible[count]=r;
        buffer.array.set(r,count*stride);
        dirty=true;
      }
      count++;
    }
    geometry.instanceCount=count;
    // Stationary match lenses and small orbit steps normally keep
    // the same seats. Only the uniforms move while that holds.
    if(dirty)changed(count);
  }
  return {book,place};
}

const vertexShader=`
  #ifdef NEAR_TABLE
    uniform float baize;
  #endif
  attribute vec4 seat,guest,kit,skin,hair,table,lightSeat,sight,bench;
  attribute vec3 part;
  uniform float t,energy,beat,cheer,sink,broadcast,big,flinch;
  uniform vec3 warm,cool;
  varying vec3 colour;
  varying vec4 detail;
  varying vec2 character;
  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  mat3 axis(vec3 d){
    vec3 y=normalize(d);
    vec3 x=normalize(cross(y,vec3(.1,.1,1.)));
    return mat3(x,y,cross(x,y));
  }
  // Undo the movement about the hips for contact with a fixed table
  // or another guest's glass. Solve the arms in shoulder space as usual.
  vec3 anchor(vec3 goal,float lean,float forward,vec2 drift){
    goal.yz-=drift;
    goal.yz=rot(-forward)*vec2(goal.y+70.,goal.z)-vec2(70.,0.);
    goal.xy=rot(-lean)*vec2(goal.x,goal.y+110.)-vec2(0.,110.);
    return goal;
  }
  void main(){
    float bone=part.x,shade=part.y,side=part.z;
    float scale=guest.x,phase=guest.z,style=guest.w;
    #ifdef NEAR_TABLE
      bool marker=style==5.&&baize>.5;
      bool regular=style==5.&&baize<.5;
      bool friendAtTable=style==8.&&baize<.5;
      float flip=sight.y<0.?-1.:1.;
      if(bone==7.&&!marker){
        gl_Position=vec4(-2.,0.,0.,1.);
        return;
      }
    #endif
    bool sign=style==3.;
    bool crew=style==4.;
    float radius=length(seat.xz);
    float upper=step(2450.,radius);
    bool phone=style==7.;
    bool cap=guest.y<.138;
    bool toast=style==11.;
    bool glass=style==10.||toast;
    bool benchSeat=bench.w!=0.;
    float mate=bench.w>0.?1.:-1.;
    float costume=benchSeat&&!toast?bench.x:0.;
    bool beard=hair.w<.27&&guest.y<.71;
    bool locks=guest.y>.71;
    // Empty accessories do not need the pose and lighting calculation.
    if((bone==6.&&!glass)||(shade==4.&&!beard)||(shade==11.&&!crew&&!locks)||(bone==5.&&!sign&&!phone)
      ||(shade==10.&&!crew&&(big<.5||upper>.5))
      ||(shade==2.&&!cap&&guest.y<.218)){
      gl_Position=vec4(-2.,0.,0.,1.);
      return;
    }
    bool scarf=sign&&table.z>.63;
    float boardX=scarf?1.24:mix(.61,1.04,table.y);
    float boardY=scarf?.39:mix(1.42,.85,table.y);
    // The first cheers spread to neighbouring tables. A few people
    // stand late, others clap seated or keep watching the finish.
    float delay=big>.5?.09+table.x*.69+.18*table.y+.14*upper:.04+table.x+.35*table.y;
    #ifdef NEAR_TABLE
      delay=.115+.227*table.y;
    #endif
    float since=beat-delay;
    float lift=smoothstep(0.,.18+.38*table.w,since);
    float hold=big*smoothstep(.94,1.,cheer)*(.8+1.75*guest.y);
    float fall=1.-smoothstep(1.12+table.z+hold,2.21+table.z*1.47+hold,since);
    float pop=crew?0.:cheer*lift*fall;
    float wince=crew?0.:flinch*table.w;
    float mood=crew?0.:max(pop,energy);
    float excitement=mood*(.43+.57*skin.w);
    float time=t*(.83+.43*kit.w);
    float sway=sin(time*1.72+phase)+.42*sin(time*2.83+phase*4.);
    float bounce=sin(time*(6.+4.*guest.y)+phase);
    float fan=step(.945,hair.w)*smoothstep(-.18,.65,sin(time*1.19+phase));
    float raise=smoothstep(.26,.88,max(mood*(.66+.47*skin.w),.74*fan)+.19*sin(time*2.31+phase));
    float breadth=crew?1.:.70+table.z*.46;
    detail=vec4(0.);
    character=vec2(kit.w,skin.w);
    #ifdef NEAR_TABLE
      character.y=friendAtTable?-1.:style==5.?baize:0.;
    #endif
    if(bone==1.&&shade==0.)detail=vec4(position.xy,position.z,excitement-wince);
    if(bone==0.&&shade==1.)detail=vec4(position.xy,-100.-abs(position.z),crew?1.:0.);
    if(bone==0.&&shade==1.&&benchSeat)detail.w=-1.-costume;
    if(bone==5.)detail=vec4(position.xy,-200.,phone?-1.:scarf?1.:0.);
    if(beard&&shade==4.)detail=vec4(position.xy,position.z,excitement-wince);
    vec3 p=position,n=normalize(normal);
    float roll=.055*sway+.086*excitement*bounce+.29*wince*(2.*hair.w-1.);
    float glance=smoothstep(.61,.98,sin(time*.85+phase));
    float yaw=(.19+.14*mood)*sin(time*1.44+phase*2.4)+glance*(table.z-.5)*1.38;
    if(crew)yaw+=.6*sin(time*.92+phase);
    else yaw+=big*(table.z-.5)*(.95*pop+.72*wince);
    // Look down the lane or turn to a companion when a shot lands.
    float turn=2.*table.w-1.;
    float peer=style==8.?1.:1.-smoothstep(.21,.54,guest.y);
    float forward=(style==5.?.20:.08)*(1.-raise)+big*(.168*peer-.11*raise);
    #ifdef NEAR_TABLE
      // The marker stays over the paperwork when others sit up.
      if(style==5.)forward=mix(forward,.195+.037*pop,baize);
    #endif
    float nod=sight.w-forward+.046*sin(time*1.77+phase)-.087*excitement+.205*wince;
    if(big>.5&&!crew){
      float look=.26*turn+.17*sin(time*.86+phase);
      yaw+=sight.z*(.78-.51*glance);
      yaw+=look*smoothstep(.23,.77,table.y);
      roll+=.08*turn*(.37+peer);
    }
    float lean=.049*sway+.026*sin(time*2.53+phase*.62)+.072*excitement*sway;
    lean+=big*(.071*turn+.056*peer*sway+.096*wince*turn);
    if(crew)lean*=.26;
    #ifdef NEAR_TABLE
      lean*=1.-.72*baize;
    #endif
    // The front party rises in stages. Some clap seated, others
    // stand up with a quick shoulder lift before settling back down.
    float rise=style==6.?2.:7.+45.*smoothstep(.22,.78,table.z);
    float heave=excitement*(6.+7.*bounce)+pop*rise;
    #ifdef NEAR_TABLE
      heave*=.246*(1.-baize);
    #endif
    float salute=0.;
    if(benchSeat){
      // A friend catches the reaction a fraction of a beat later.
      float elapsed=beat-.18-.48*table.x;
      float lag=mate>0.?0.:.142;
      float turnBack=smoothstep(lag,.41+lag,elapsed)*(1.-smoothstep(.73,1.37,elapsed));
      salute=smoothstep(.6,.9,cheer)*turnBack;
      float greet=toast?salute:salute*step(.46,table.w);
      yaw=mix(yaw,-mate*(toast?1.13:.71),greet);
      float pitch=toast?.06:bench.y*(1.-.85*raise);
      forward+=pitch;
      nod-=pitch;
      lean=.62*lean-mate*(.015+.057*greet);
      heave*=toast?.24:bench.y<0.?.51:1.;
    }
    vec2 drift=vec2(2.*sin(time*2.+phase)+heave-19.*wince,6.*sin(time*1.4+phase*.74));
    #ifdef NEAR_TABLE
      // The regular keeps watching the stage while his neighbour
      // checks his reaction. Give her time to turn back to the board.
      if(regular)yaw=flip*(.63-.36*pop)+yaw*.48;
      if(friendAtTable){
        float glance=pop*smoothstep(.16,.5,since)*(1.-smoothstep(.93,1.39,since));
        yaw=flip*(.215+.855*glance)+yaw*.35;
        nod+=.092-.069*pop;
      }
      // The pencil rests just off the scoresheet. The marker dips
      // his head and makes two short strokes after a public call.
      vec3 tip=vec3(0.);
      vec3 pencil=vec3(-.51*flip,.8,-.31);
      if(marker){
        float mark=min(1.,pop/.92)*smoothstep(.06,.39,since);
        float line=clamp((since-.32)*1.45,0.,1.);
        tip=vec3(flip*(-27.-14.*line),-54.17,101.+4.*sin(12.*line));
        tip+=vec3(-5.*flip,12.,-13.)*(1.-mark);
        nod+=.054+.583*pop;
        yaw=flip*(.106+.265*pop)+yaw*(.56-.33*pop);
      }
    #endif
    float cheers=glass?max(smoothstep(.39,.92,mood),.25+.19*sway):0.;
    vec3 drink=vec3(36.*(turn>0.?1.:-1.),-34.+78.*cheers,58.+13.*cheers);
    if(toast){
      vec3 rim=anchor(bench.xyz,lean,forward,drift);
      vec3 held=vec3(mate*14.,-18.+8.*pop+4.*sway,51.);
      drink=mix(held,rim-vec3(-5.*mate,5.,7.),salute);
    }
    float tilt=.24*(table.w-.5)+.1*sin(time*1.83+phase)+.21*sway*excitement;
    vec3 board=vec3(7.*sway*excitement,-44.+raise*(148.+8.*bounce),68.-38.*raise);
    // A tilted card raises one hand before the other. Lower its
    // centre rather than stretching an arm past the wrist.
    if(sign)board.y=min(board.y,94.+15.*boardY-46.*boardX*abs(tilt));
    if(phone){
      float record=max(raise,.8*smoothstep(.12,.88,table.y));
      board=vec3(22.*(table.z-.5),-22.+90.*record+4.*sway,83.-18.*record);
      tilt*=.26;
    }
    if(bone<.5){
      // Use the same trouser legs as the stewards when a fan stands.
      if(p.y< -126.&&shade==1.)p.y=upper>.5?-94.:big>.5||crew?-132.:-117.;
      if(!crew&&shade==10.&&big>.5)p.y=max(-200.,p.y);
      if(benchSeat){
        // Keep the trouser tops under the belt as a seated fan rises.
        if(shade==10.)p.xz*=vec2(.76,.69);
        if(shade==3.&&costume>0.){
          p.xz*=1.18;
          p.y+=position.y<5.?-10.:2.;
        }
      }
      p.x*=breadth;
      if(big>.5&&shade==1.&&!crew){
        // Taper some shirts and let others hang over the belt.
        // Ease both shoulders down from the crew neck.
        float belt=1.-smoothstep(8.,57.,abs(p.y+76.));
        p.x*=1.+belt*(.34*table.w-.233);
        p.z+=belt*(14.*table.w-4.);
        p.y-=.114*abs(p.x)*(.43+table.y);
      }
      p.y-=smoothstep(17.,44.,abs(p.x))*8.*table.y;
      p.z+=5.*table.w;
    }else if(bone<1.5){
      // Change the silhouette, not just the dye. Low caps, bald
      // crowns, short quiffs, high curls and shoulder-length bobs.
      if(shade==2.&&costume>0.){
        // Four rings become a striped top hat, a crown, or a curly wig.
        float ring=position.y;
        vec2 brim=vec2(position.x,position.z+(ring<40.?8.:0.));
        if(costume<1.5){
          p.xz=brim*(ring<40.?1.67:ring<50.?1.03:1.47);
          p.y=ring<40.?43.:ring<50.?48.:ring<60.?76.:78.;
          p.x+=.19*mate*(p.y-42.);
        }else if(costume<2.5){
          float point=step(116.,abs(brim.x*brim.y));
          p.xz=brim*(ring<40.?1.26:ring<50.?1.13:1.63);
          p.y=ring<40.?43.:ring<50.?52.:ring<60.?61.+(10.+8.*table.w)*point:60.;
        }else{
          p.xz=brim*(ring<40.?1.24:ring<50.?1.46:1.52);
          p.y=ring<40.?37.+.35*brim.y:ring<50.?48.:ring+14.;
          p.z-=6.;
          p.x+=.147*max(0.,p.y-37.);
        }
        detail=vec4(position.x,p.y,-250.,costume);
      }else if(shade==2.){
        float top=smoothstep(39.,61.,position.y);
        if(cap){
          p.z+=max(0.,p.z)*.53*(1.-top);
          p.y+=1.6;
        }else if(locks){
          p.y-=12.*(1.-top)*(1.-smoothstep(-8.,10.,p.z));
          p.xz*=1.14;
          p.x+=top*(7.*table.w-3.);
        }else{
          float fringe=1.-smoothstep(.30,.48,guest.y);
          p.y+=top*(7.*table.y-2.)+9.*fringe*smoothstep(1.,17.,p.z);
          p.x+=top*(12.*table.w-6.)+fringe*4.;
          p.xz*=1.+.08*table.y;
        }
      }
      if(shade==11.&&!crew){
        if(guest.y>.924){
          p.x=(p.x-side*21.)*1.65+3.*side;
          p.y+=23.;
          p.z-=13.;
        }else{
          p.y-=mix(4.,26.,kit.w)*(1.-smoothstep(21.,43.,position.y));
          p.z-=.276*(p.y-38.);
          p.x*=1.06;
          p.x+=side*1.6*table.w;
        }
      }
      #ifdef NEAR_TABLE
        if(friendAtTable){
          if(shade==2.){
            // A side part and a swept crown, clear of the dark bob.
            float top=smoothstep(41.,62.,position.y);
            p.y+=6.*top-3.*flip*p.x*.1*(1.-top);
            p.x+=4.5*flip*top;
          }
          if(shade==0.)p.x*=.83+.15*smoothstep(17.,36.,p.y);
        }
      #endif
      if(shade==4.)p.y-=(2.+13.*kit.w)*(1.-smoothstep(11.,25.,p.y));
      if(benchSeat&&(shade==0.||shade==4.)){
        float shout=pop*(.78+.22*bounce)*(.33+.67*skin.w);
        // Move the chin and beard together. A companion calls back
        // across the table, a spectator at the rail gasps at a miss.
        character.x=-1.-kit.w;
        detail.w=shout-wince;
        p.y-=3.7*(shout+.46*wince)*(1.-smoothstep(14.,29.,p.y));
      }
      float head=1.+big*(.067+.157*skin.w);
      p.x*=1.+(.18*table.z-.09)*(1.-smoothstep(20.,49.,p.y));
      p=vec3(p.x*head,(p.y-22.)*(head-.034*big)+22.,p.z*head);
      p.yz=rot(nod)*vec2(p.y-26.,p.z)+vec2(26.,0.);
      n.yz=rot(nod)*n.yz;
      p.xz=rot(yaw)*p.xz;
      n.xz=rot(yaw)*n.xz;
      p.xy=rot(roll)*vec2(p.x,p.y-15.)+vec2(0.,15.);
      n.xy=rot(roll)*n.xy;
      p.z+=6.*table.w;
    }else if(bone<4.5){
      vec3 shoulder=vec3(39.*side*breadth,-5.-5.*table.y,3.);
      vec3 hand=vec3((26.+11.*guest.y)*side,-48.-36.*hair.w,72.);
      if(sign){
        hand=board+vec3(rot(tilt)*vec2(46.*side*boardX,-18.*boardY),-3.);
      }else if(phone){
        hand=board+vec3(12.*side,-5.,-3.);
      }else if(style<.5){
        // Claps are paired. The palms meet in front of the sternum.
        float clap=.5+.5*sin(time*(13.+7.*hair.w)+phase);
        clap*=max(mood,smoothstep(.35,.84,sin(time*1.6+phase)));
        hand=vec3((9.+31.*clap)*side,-43.+(36.+49.*table.z)*mood+6.*sway,86.+3.*side);
      }else if(crew||style==6.){
        // Folded arms, one elbow over the other.
        hand=vec3(-33.*side,-35.+9.*side,39.+3.*side);
        if(benchSeat){
          vec3 clap=vec3(side*(21.+13.*sin(15.*since)),24.+19.*sway,74.+3.*side);
          hand=mix(hand,clap,raise);
        }
      }else if(style==5.){
        // Leaning in for the throw, or punching one fist in the air.
        float reach=raise*smoothstep(.16,.72,table.w)*step(0.,side*(hair.w-.5));
        hand=mix(vec3(21.*side,-51.,77.),vec3(side*31.,69.+18.*bounce,49.),reach);
      }else if(glass){
        hand=side*(toast?mate:turn)>0.?drink:vec3(-18.*side,-54.,48.);
      }else if(style==12.){
        float level=(-abs(bench.w)-seat.y)/scale;
        vec2 place=rot(sight.z)*vec2(side*21.+19.*sight.z,bench.z);
        vec3 rest=anchor(vec3(place.x,level+8.,place.y),lean,forward,drift);
        vec3 clap=vec3(side*(23.+14.*sin(18.*since)),7.+24.*sin(4.*since+phase),76.+3.*side);
        hand=mix(rest,clap,smoothstep(.05,.39,pop));
      }else if(style==8.){
        // One fist under the chin, the other hand steadying the elbow.
        bool chin=side*turn>0.;
        hand=chin?vec3(side*17.,7.+4.*sway,42.):vec3(-22.*side,-49.,49.);
        hand=mix(hand,vec3(side*(11.+12.*bounce),55.+10.*sway,68.),raise*.87);
      }else if(style==9.){
        // A tense clasp or hands cupped to call to the stage.
        hand=vec3(side*(13.+16.*raise),-13.+46.*raise+8.*sway,58.+9.*turn);
      }else if(style<1.5||side*(hair.w-.5)>0.){
        // A two-handed salute leads with one shoulder. Even at
        // full height leave a little bend in the elbow.
        float amt=raise*(style<1.5?.87+.13*side*turn:.95);
        hand=mix(hand,vec3(side*(41.+29.*guest.y+12.*sin(time*4.6+side+phase)),
            75.+14.*sin(time*7.9+phase+side)+3.*side*turn,33.+9.*sway),amt);
      }
      #ifdef NEAR_TABLE
        bool penHand=side*flip<0.;
        if(marker){
          hand=penHand?tip+vec3(-7.*flip,11.5,-13.):vec3(4.*flip,-48.,79.);
          hand=anchor(hand,lean,forward,drift);
        }else if(regular){
          float clap=.5+.5*cos(18.4*since);
          vec3 rest=vec3((side*flip>0.?12.:-21.)*flip,-53.,61.5+12.5*side*flip);
          vec3 palms=vec3(side*(6.8+20.*clap),-11.+4.*sway,73.+1.3*side);
          hand=mix(anchor(rest,lean,forward,drift),palms,pop);
        }else if(friendAtTable){
          // Keep the spare hand by the coaster as she turns.
          if(side*flip>0.)hand=vec3(side*(12.+5.*pop),-5.+sway-7.*pop,26.+8.*pop);
          else hand=anchor(vec3(-13.*flip,-50.,94.),lean,forward,drift);
        }
      #endif
      if(wince>0.&&!crew&&!phone&&!glass&&!sign){
        // The same public miss can draw a hand to a temple or
        // bring both hands together. Let their neighbours stay still.
        vec3 stress=side*turn>0.?vec3(side*31.,37.,29.):vec3(side*12.,-7.,51.);
        hand=mix(hand,stress,wince);
      }
      vec3 d=hand-shoulder;
      float reach=min(117.,length(d));
      vec3 u=normalize(d);
      vec3 guide=vec3(.48*side,-.85,-.41);
      vec3 bend=normalize(guide-dot(guide,u)*u);
      float a=(reach*reach+62.*62.-56.*56.)/(2.*reach);
      vec3 centre=shoulder+u*a;
      float radiusArm=sqrt(max(.001,62.*62.-a*a));
      #ifdef NEAR_TABLE
        // Carry the forearm over the table edge, even as the hips
        // turn. The elbow travels around the shoulder-to-wrist axis
        // so both arm lengths and the contact with the top survive.
        if(marker||regular||friendAtTable){
          vec3 up=vec3(sin(lean)*cos(forward),cos(lean)*cos(forward),-sin(forward));
          vec3 plane=up-u*dot(u,up);
          vec3 pole=normalize(plane);
          float y=dot(up,centre+vec3(0.,110.,0.))-40.*cos(forward)-70.+drift.x;
          float bound=clamp(((marker?-52.:-46.)-y)/(radiusArm*length(plane)),-1.,.99);
          // Tuck her inside elbow in to leave space for his clap.
          float outwards=friendAtTable&&side*flip<0.?-side:side;
          float high=max(bound,dot(bend,pole));
          bend=pole*high+normalize(cross(pole,u))*outwards*sqrt(max(0.,1.-high*high));
        }
      #endif
      vec3 elbow=centre+radiusArm*bend;
      mat3 basis=axis(bone==2.?elbow-shoulder:hand-elbow);
      if(bone==4.){
        basis=axis(normalize(hand-elbow)+vec3(0.,1.6,0.));
        #ifdef NEAR_TABLE
          if(marker||regular||friendAtTable){
            // Rest the hands flat and open the palms into the clap.
            // The neighbour curls her fingers under her chin.
            float lift=regular?pop:friendAtTable&&side*flip>0.?1.:0.;
            vec3 up=mix(vec3(0.,-1.,0.),vec3(0.,0.,1.),lift);
            vec3 toward=friendAtTable?vec3(-.23*side,1.,-.291):vec3(.008*side,1.,.219);
            vec3 along=mix(vec3(-.32*side,.139,.94),toward,lift);
            if(marker)along=penHand?vec3(.24*flip,-.18,1.):vec3(-.53*flip,.157,.95);
            vec3 direction=normalize(along);
            vec3 across=normalize(cross(direction,up));
            basis=mat3(across,direction,cross(across,direction));
            float twist=side*(1.29*lift);
            p.xz=rot(twist)*p.xz;
            n.xz=rot(twist)*n.xz;
            if(friendAtTable)p.y*=1.-.234*lift;
          }
        #endif
      }
      p=(bone==2.?shoulder:bone==3.?elbow:hand)+basis*p;
      n=basis*n;
    #ifdef NEAR_TABLE
    }else if(bone==7.){
      p=anchor(tip+axis(pencil)*p,lean,forward,drift);
    #endif
    }else if(glass){
      if(toast){
        p.yz=rot(-forward)*p.yz;
        p.xy=rot(-lean)*p.xy;
      }
      p+=drink+vec3((toast?mate:turn)>0.?-5.:5.,5.,7.);
    }else{
      p.xy*=phone?vec2(.28,.36):vec2(boardX,boardY);
      p.xy=rot(tilt)*p.xy;
      p=sign||phone?board+p:vec3(0.);
    }
    p.xy=rot(lean)*vec2(p.x,p.y+110.)-vec2(0.,110.);
    p.yz=rot(forward)*vec2(p.y+70.,p.z)-vec2(70.,0.);
    p.yz+=drift;
    #ifdef NEAR_TABLE
      // Settle the hips on the pub banquette, especially the
      // end seat, so the hem stays behind the cushion as they lean.
      if(baize<.5&&bone==0.&&shade==1.)
        p.z-=(style==6.?44.:18.)*(1.-smoothstep(-86.,-38.,p.y));
    #endif
    vec3 world=seat.xyz;
    world.xz+=scale*(mat2(sight.x,sight.y,-sight.y,sight.x)*vec2(-p.z,p.x));
    world.y+=scale*p.y-sink;
    vec4 view=viewMatrix*vec4(world,1.);
    gl_Position=projectionMatrix*view;
    // Use the full depth range of this separate pass, even in a wide,
    // vertical framing where the main lens lies behind the near seats.
    gl_Position.z=.98*gl_Position.w-60.;
    vec3 base=skin.rgb;
    if(shade==1.)base=kit.rgb;
    if(shade==1.&&bone==2.&&kit.w>.57)base=mix(kit.rgb,vec3(.04,.08,.14),.78);
    if(shade==2.||shade==4.||shade==11.)base=hair.rgb;
    if(shade==2.&&costume>0.)base=costume==2.?vec3(.96,.63,.12):kit.rgb;
    if(shade==2.&&cap)base=position.y<44.?vec3(.96,.78,.5):kit.rgb;
    if(shade==3.||bone==2.&&shade==1.&&position.y>28.)base=kit.w>.75?vec3(.95,.85,.74):kit.rgb*.38;
    if(benchSeat&&shade==3.&&costume>0.)base=mix(kit.rgb,vec3(.96,.77,.55),.65);
    if(shade==13.)base=position.y>16.?vec3(1.,.96,.82):vec3(.96,.46,.053);
    if(crew&&shade==11.)base=vec3(.07,.05,.04);
    if(crew&&shade==1.)base=position.y>-52.&&bone==0.?vec3(.09,.14,.17):vec3(.03,.06,.08);
    if(crew&&shade==3.)base=vec3(.94,.75,.28);
    if(shade==10.)base=vec3(.039,.062,.084);
    if(shade==7.)base=kit.rgb;
    if(phone&&bone==5.)base=vec3(.06,.12,.19);

    // Light the same tilted shoulders that the camera sees.
    if(big>.5){
      n.xy=rot(lean)*n.xy;
      n.yz=rot(forward)*n.yz;
    }
    float front=max(0.,dot(n,vec3(.40,.79,.46)));
    float rim=max(0.,dot(n,vec3(-.5,.61,-.61)));
    float depth=smoothstep(1170.,2370.,radius);
    float occlusion=.29+.71*smoothstep(-91.,25.,p.y);
    float li=.84+.36*hair.w;
    if(big>.5){
      // Spill from the deck, then a pool from the overhead rig. The
      // shoulder opposite the source stays under the house lights.
      float power=abs(lightSeat.w);
      float key=max(0.,dot(n,lightSeat.xyz));
      vec3 gel=lightSeat.w>0.?warm:cool;
      vec3 spill=mix(vec3(.27,.44,.84),cool,.42);
      vec3 lamp=mix(gel,vec3(1.,.84,.72),.56);
      // Local amber at the first tables, an indigo bounce farther
      // back. A warm key models the brow and separates neighbouring
      // heads. The opposite shoulder catches the cooler stage rim.
      float near=1.-depth;
      float face=bone==1.&&(shade==0.||shade==4.)?1.:0.;
      vec3 bounceLight=mix(vec3(.28,.37,.7),vec3(.55,.39,.35),near);
      vec3 soft=mix(vec3(.86,.75,.92),vec3(1.,.83,.68),near);
      vec3 fill=.435*bounceLight+(.495+.18*near)*front*soft+.16*rim*spill;
      fill+=face*vec3(.218,.175,.15)+(shade==1.?.165:0.);
      float edge=max(0.,dot(n,vec3(-.88,.45,.09)));
      colour=base*(fill+power*(.144+.522*key)*lamp);
      colour+=.19*rim*spill+.12*edge*edge*spill+power*gel*key*(.077+.164*key);
      // Let the key fall off below the shoulder and catch a
      // cool reflection on the sleeve nearest the stage.
      if(shade==1.&&!crew){
        float fold=smoothstep(.17,.87,abs(n.x));
        float shoulder=smoothstep(-68.,-5.,p.y);
        float cut=.626+.26*key+.278*shoulder-.34*fold;
        colour*=cut;
        colour+=vec3(.146,.124,.118)*shoulder*front;
        colour+=vec3(.05,.101,.161)*edge*edge*shoulder;
      }
      if(benchSeat)colour+=face*vec3(.053,.039,.035);
      colour+=face*front*front*vec3(.074,.047,.028);
      colour+=face*pop*(.6+.46*front)*vec3(.111,.083,.063);
      occlusion=.23+.77*smoothstep(-105.,12.,p.y);
      li=(.74+.43*hair.w)*(1.+.17*mood)*(1.-.2*depth);
      colour+=upper*vec3(1.,.71,.38)*(.011+.124*max(0.,n.y));
    }else{
      float pool=.5+.5*sin(4.1*seat.w+.73*sin(.66*t)+1.1*sin(seat.w*9.)+.53*sway);
      vec3 tint=mix(cool,warm,pool);
      colour=base*(.17+.32*front)*(vec3(.44)+.78*tint)+.27*rim*tint;
      if(bone==1.&&shade==0.)colour*=1.31;
      li*=.93+.26*pool+.2*mood;
    }
    if(shade==13.)colour+=position.y>16.?vec3(.4,.39,.3):vec3(.25,.09,.016);
    if(bone==5.&&sign)colour*=1.3;
    if(crew)colour*=.95;
    if(crew&&shade==3.)colour+=vec3(.42,.26,.09);
    if(bone==0.&&shade==1.&&big<.5)colour*=.78;
    colour*=li*occlusion*(1.+broadcast*.09);
    colour+=big>.5?mix(vec3(.038,.005,.014),vec3(.044,.014,.057),depth)
      :mix(vec3(.01,.02,.03),vec3(.022,.066,.077),depth);
    // Grazing light catches shoulders in the back rows and standing boxes.
    float seating=smoothstep(1640.,2210.,radius);
    colour+=big*mix(cool,vec3(.32,.52,.95),.56)*(.042+.158*rim)*seating;
    colour*=1.-upper*.055;
    #ifdef NEAR_TABLE
      // Pendant light falls on the near cheek. The lower County lamp
      // lights the chin and catches sleeves by the marking sheet.
      float key=max(0.,dot(n,lightSeat.xyz));
      float tableLight=smoothstep(-134.,18.,p.y);
      float ledge=max(0.,dot(n,vec3(-.67,.73,-.18)));
      vec3 spill=mix(vec3(.49,.31,.27),vec3(.49,.64,.72),baize);
      vec3 lamp=vec3(1.,.68,.34);
      vec3 wall=mix(vec3(.21,.48,.61),vec3(.35,.72,.94),baize);
      float pool=(.045+.79*key)*lightSeat.w;
      vec3 bounced=wall*(.26+.065*baize)*ledge+lamp*.106*key*key;
      colour=base*(spill*(.44+.54*front)+pool*lamp)+bounced;
      if(shade==0.)colour+=base*vec3(.135,.097,.082);
      if(bone==1.&&shade==0.){
        // Soften the one hot side of the face immediately beside
        // the lamp. A little desk bounce reaches the shaded cheek.
        colour=colour/(1.+.24*colour.r)+base*vec3(.103,.081,.102);
      }
      if(shade==1.)colour+=vec3(.075,.107,.149)*ledge;
      if(friendAtTable&&shade==1.)colour*=vec3(.64,.63,.85);
      if(friendAtTable&&shade==2.)colour+=vec3(.065,.029,.018)*(front+key);
      if(shade==2.)colour+=vec3(.117,.088,.058)*key;
      if(shade==3.)colour*=.66;
      colour*=.19+.81*tableLight;
      if(bone==7.)colour=position.y<4.?vec3(.18,.11,.05):
        position.y>29.?vec3(.78,.18,.09):vec3(1.,.62,.13);
    #endif
  }
`;

// On the full-length lens give the bulbs in the stands a soft halo.
// A single point draw uses the existing positions around the stage lip
// and along the strings. Keep it behind the player during a full orbit.
function practicals(points,uniforms){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,
    vertexShader:`
      varying vec3 tint;
      uniform float t,stageY,screenHeight,sink;
      uniform vec3 warm,cool;
      varying float lantern;
      void main(){
        lantern=step(300.,position.y);
        vec3 p=position;
        float roof=step(0.,p.y);
        p.y=mix(stageY+3.,p.y-sink,roof);
        vec4 eye=viewMatrix*vec4(p,1.);
        float farSide=(viewMatrix*vec4(p.x,0.,p.z,0.)).z;
        gl_Position=projectionMatrix*eye;
        gl_Position.z=.999999*gl_Position.w;
        float size=lantern>.5?256.:mix(58.,175.,roof);
        gl_PointSize=size*screenHeight*projectionMatrix[1][1]/max(1.,-2.*eye.z);
        float phase=p.z*.021+p.x*.039;
        float level=.67+.12*sin(phase+.9*t)+.18*cos(phase*1.21);
        // A dimmer central string keeps a clear sightline to the hand.
        float field=abs(eye.x)/max(1.,-eye.z);
        float lamp=mix(.81,.16+.43*smoothstep(.051,.23,field),roof);
        vec3 glow=mix(vec3(1.,.58,.18),warm,.25);
        tint=glow*level*lamp*(1.-smoothstep(-186.,-21.,farSide));
        if(lantern>.5){
          float focus=1.-smoothstep(.08,.28,abs(eye.x)/max(1.,-eye.z));
          float dim=(.74+.31*cos(phase+t*.34)+.19*sin(phase*2.1))*(1.-.72*focus);
          vec3 lampColour=mix(warm,cool,smoothstep(-.2,.58,sin(p.x*.003+p.z*.004)));
          tint=dim*mix(vec3(1.),lampColour,.51);
        }
        if(farSide>0.)gl_Position.x=2.*gl_Position.w;
      }
    `,
    fragmentShader:`
      varying vec3 tint;
      varying float lantern;
      void main(){
        vec2 q=gl_PointCoord-.5;
        float d=length(q);
        float core=1.-smoothstep(.023,.14,d);
        float glow=exp(-dot(q,q)*18.);
        float star=exp(-dot(q*vec2(5.,34.),q*vec2(5.,34.)));
        vec3 colour=tint*(core+.42*glow+.17*star);
        if(lantern>.5){
          float bulb=1.-smoothstep(.034,.082,d);
          float flare=.32*exp(-dot(q,q)*42.)+.09*exp(-dot(q,q)*13.);
          colour=tint*(bulb+flare+.15*star);
        }
        gl_FragColor=vec4(colour,0.);
      }
    `
  });
  const lamps=new T.Points(geometry,material);
  lamps.renderOrder=-3;
  lamps.frustumCulled=false;
  return lamps;
}

const spectatorPaint=`
  varying vec3 colour;
  varying vec4 detail;
  varying vec2 character;
  void main(){
    vec3 c=colour;
    vec2 p=vec2(abs(detail.x),detail.y);
    if(detail.z>8.){
      // Work in the animated face's coordinates so the gaze, cheeks
      // and open mouth turn with the actual pose. Keep the marks broad
      // enough to read at less than a dozen texels across a face.
      float cheer=max(0.,detail.w);
      #ifdef NEAR_TABLE
      // The small rooms put the nearest three people close enough
      // to see a lash line and the hint of colour under the brow.
      vec2 eye=p-vec2(8.6,35.6);
      float socket=1.-smoothstep(1.2,5.8,length(eye*vec2(.71,1.)));
      float lash=1.-smoothstep(.62,1.94,length(eye*vec2(.39,1.)));
      float brow=1.-smoothstep(.54,1.69,length(vec2(eye.x*.287,eye.y-4.21+.05*eye.x*eye.x)));
      float cheek=1.-smoothstep(.6,6.1,length((p-vec2(12.,30.))*vec2(.73,1.)));
      float nose=1.-smoothstep(.64,4.21,length((p-vec2(.38,31.5))*vec2(1.,.72)));
      float jaw=1.-smoothstep(17.,26.,p.y-.21*p.x);
      float lower=1.-smoothstep(.6,2.7,abs(eye.y+1.9));
      float mouth=p.y-24.+.49*cheer-(.009+.021*cheer)*p.x*p.x;
      float smile=1.-smoothstep(.63+cheer,2.03+cheer,length(vec2(.186*p.x,mouth)));
      float stubble=smoothstep(.41,.56,character.x);
      vec3 paint=c*(1.-.223*socket-.55*brow-.722*lash-.071*jaw-.18*stubble*jaw);
      paint+=vec3(.115,.069,.047)*nose+vec3(.104,.033,.021)*cheek;
      paint+=vec3(.113,.108,.098)*(socket*lower+.16*cheek);
      paint*=1.-vec3(.52,.677,.614)*smile;
      paint+=vec3(.34,.31,.26)*cheer*smile*smoothstep(-.5,.46,mouth);
      if(character.y>.5){
        // A dark brow bar and one cool edge on the marker's specs.
        vec2 q=abs(eye)*vec2(.67,1.);
        float rim=abs(length(max(q-vec2(1.74,.78),vec2(0.)))-2.71);
        float bridge=(1.-smoothstep(2.,3.,p.x))*(1.-smoothstep(.41,1.3,abs(eye.y-1.68)));
        paint=mix(paint,vec3(.105,.059,.048),.67*max(bridge,1.-smoothstep(.31,1.07,rim)));
        paint+=vec3(.076,.128,.202)*brow;
      }
      c=mix(c,paint,smoothstep(8.,15.,detail.z));
      #else
      if(character.x<0.){
        // The tables are close enough for an open jaw and an arched
        // brow. Keep these marks wide in the soft crowd render.
        float gasp=max(-detail.w,0.),type=-1.-character.x;
        vec2 eye=p-vec2(8.6,35.8+.17*(type-.5)*(p.x-8.));
        float lid=1.-smoothstep(1.32,4.12,length(eye*vec2(.74,1.+.32*cheer)));
        float brow=1.-smoothstep(.89,2.71,length(vec2(eye.x*.45,eye.y-4.13-2.*gasp+.35*cheer)));
        float cheek=1.-smoothstep(1.,7.4,length((p-vec2(12.,29.))*vec2(.75,1.)));
        float nose=1.-smoothstep(.8,5.,length(vec2(p.x,.71*(p.y-30.))));
        float curl=.011+.016*character.y+.018*cheer-.031*gasp;
        float arc=p.y-23.82-curl*p.x*p.x;
        float depth=1.53+(2.55+2.51*type)*cheer+1.84*gasp;
        float mouth=1.-smoothstep(.52,1.27,length(vec2(p.x*(.116-.038*type),arc/depth)));
        c*=1.-.71*lid-.48*brow;
        c+=vec3(.112,.028,.019)*cheek+vec3(.15,.096,.063)*nose;
        c=mix(c,vec3(.129,.047,.033),.85*mouth);
        c+=vec3(.79,.69,.59)*mouth*smoothstep(.13,1.51,arc)*(.31+.69*cheer);
        if(character.y<.18){
          float rim=1.-smoothstep(.19,1.68,abs(length(eye*vec2(.76,1.))-4.3));
          c=mix(c,vec3(.086,.054,.046),.76*rim);
        }
      }else{
      float eyeY=36.+.22*(p.x-8.)*(character.x-.5);
      vec2 eye=vec2((p.x-8.6)*.76,p.y-eyeY);
      float lid=1.-smoothstep(.84,3.6,length(eye));
      float brow=1.-smoothstep(.6,2.4,length(vec2(eye.x*.5,eye.y-3.9)));
      float nose=1.-smoothstep(.5,5.,length(vec2(p.x,.69*(p.y-31.))));
      float arc=.014+.028*character.y-.044*max(-detail.w,0.);
      float line=p.y-24.-arc*p.x*p.x;
      float smile=1.-smoothstep(.53+cheer*1.52,2.2+cheer*1.8,length(vec2(.17*p.x,line)));
      c*=1.-.68*lid-.56*brow-.66*smile;
      c+=vec3(.146,.084,.052)*nose;
      c+=vec3(.42,.36,.29)*(.34+.66*cheer)*smile*smoothstep(-.15,.46,line);
      if(character.y<.21){
        float frame=1.-smoothstep(.37,1.9,abs(length(eye)-3.7));
        c=mix(c,vec3(.066,.042,.048),frame*.7);
      }
      }
      #endif
    }else if(detail.z< -240.){
      if(detail.w<1.5){
        float band=1.-smoothstep(5.,7.,abs(p.y-61.));
        c=mix(c,vec3(.69,.61,.48),.78*band);
      }else if(detail.w<2.5){
        c+=vec3(.25,.146,.09)*(1.-smoothstep(3.,5.,abs(p.y-45.)));
      }else{
        c+=vec3(.083,.065,.129)*(1.-smoothstep(3.,8.,abs(p.x-14.)));
      }
    }else if(detail.z< -180.){
      if(detail.w<-.5){
        if(p.x<31.&&abs(p.y)<13.)c=vec3(.32,.48,.62);
      }else if(detail.w>.5){
        float stripe=step(.36,fract((detail.x+3.)*.049));
        c=mix(c,vec3(.62,.53,.42),.72*stripe);
      }else if(p.x<35.&&abs(p.y)<9.){
        // Three painted flights on a supporter card.
        float edge=abs(mod(detail.x+11.,22.)-11.)+.7*abs(p.y);
        c+=vec3(.54,.41,.23)*(1.-smoothstep(6.,9.,edge));
      }else if(p.x<46.&&abs(p.y)<21.)c=mix(c,vec3(.82,.73,.54),.66);
    }else if(detail.z< -106.){
      float w=character.x;
      float band=0.;
      if(detail.w<-.5){
        // Broad enough to survive the depth pass. Friends in fancy dress
        // echo their hats, with a few ordinary supporters in hoops.
        if(detail.w== -2.||w<.23){
          float line=abs(mod(p.y+35.,34.)-17.);
          band=1.-smoothstep(5.,8.,line);
        }else if(detail.w== -3.||w<.45){
          band=1.-smoothstep(7.,10.,abs(p.y+34.+.79*detail.x));
        }else if(w<.68){
          band=1.-smoothstep(8.,11.,abs(p.y+29.+.48*p.x));
        }
        band*=1.52;
      }else if(detail.w>.5){
        c+=vec3(.41,.27,.064)*(1.-smoothstep(4.,7.,abs(p.y+19.)));
      }else if(w<.13){
        band=1.-smoothstep(4.,6.,abs(p.y+27.+.42*detail.x));
      }else if(w<.26){
        band=1.-smoothstep(5.,8.,abs(p.x-16.));
      }else if(w<.37){
        band=1.-smoothstep(6.,9.,abs(p.y+29.-.42*p.x));
      }
      c+=band*vec3(.19,.17,.137);
      #ifdef NEAR_TABLE
        if(character.y<0.){
          float collar=1.-smoothstep(6.,11.,p.x-.29*p.y);
          c=mix(c,vec3(.732,.498,.38),.56*collar);
        }
      #endif
    }
    gl_FragColor=vec4(c,1.);
  }
`;

// Blurring premultiplied colour and coverage together keeps bright shirt
// edges free of dark halos. Never blur a dart, a hand or the board.
function lens(scene,uniforms){
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,premultipliedAlpha:true,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main(){st=uv;gl_Position=vec4(position.xy,.999999,1.);}
    `,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D stands;
      uniform vec2 texel;
      uniform float amount,trim,t,energy,cheer,beat,wide,broadcast,big,topFade,side,house;
      uniform vec3 warm,cool;
      void main(){
        // Seven bilinear taps. Keep the near tables slightly clearer
        // than the distant boxes and lights behind them.
        vec2 d=texel*mix(.89,1.45,smoothstep(.45,.82,st.y));
        vec4 c=.22*texture2D(stands,st);
        for(int i=0;i<3;i++){
          float a=float(i)*1.04719755+.19;
          vec2 v=d*vec2(cos(a),sin(a));
          c+=.13*(texture2D(stands,st+v)+texture2D(stands,st-v));
        }
        float edge=min(st.x,1.-st.x);
        float vignette=mix(1.,smoothstep(0.,.18,edge)*smoothstep(0.,.16,st.y),trim);
        // Blend the gallery into the venue above the split camera.
        // Fade colour and alpha together, behind the player and dart.
        if(topFade>0.)vignette*=smoothstep(0.,topFade,1.-st.y);
        // A very low wash moves under the rafters at entrance and at
        // the finish. It is behind the talent, cut entirely in the booth.
        float cue=cheer*smoothstep(.15,1.,beat)*(1.-smoothstep(1.7,3.,beat));
        float level=(.004+.051*max(cue,energy))*(1.-trim);
        float drop=1.-st.y;
        float left=st.x-.118-drop*(.34+.13*sin(t*.79));
        float right=st.x-.94+drop*(.42+.14*cos(t*.74));
        float width=.03+.16*drop;
        vec2 beams=1.-smoothstep(vec2(.0),vec2(width),abs(vec2(left,right)));
        beams*=level*(1.-smoothstep(.24,.88,drop));
        c.rgb+=warm*beams.x+cool*beams.y;
        if(wide>.5){
          // Crosslit dust catches the two rigs above the walk-on.
          float pulse=max(cue,energy);
          float spill=(.78+.56*pulse)*(1.-.67*trim);
          vec2 rays=abs(vec2(st.x-.085-drop*(.54+.13*sin(t*.51)),
                             st.x-.96+drop*(.46+.07*cos(t*.59))));
          vec2 haze=exp(-pow(rays/(.048+drop*.162),vec2(2.)));
          haze+=.54*exp(-pow(abs(rays-.086)/(.054+.071*drop),vec2(2.)));
          haze*=.085*spill*(1.-smoothstep(.06,.87,drop));
          c.rgb+=haze.x*warm+haze.y*cool;
          float shoulder=1.-smoothstep(.0,.31,abs(st.x-.5));
          float wash=shoulder*(1.-smoothstep(.0,.4,abs(st.y-.77)));
          c.rgb+=.054*wash*mix(warm,cool,smoothstep(.26,.62,st.x));
          c.rgb*=1.-.21*shoulder*smoothstep(.17,.31,st.y)*(1.-smoothstep(.48,.62,st.y));
        }
        // Pull the house down between the walk and applause. The light
        // on the athlete stays up, as it would on the televised stage.
        float hush=(1.-wide)*(.985-.78*max(house,max(cue,energy)))*(1.-broadcast*.46)*(1.-.41*big);
        float y=dot(c.rgb,vec3(.213,.715,.072));
        vec3 room=c.rgb*(.467+.58*smoothstep(.10,.67,y));
        c.rgb=mix(c.rgb,room,hush);
        // Keep the balcony lights on in the wide. A dark curtain behind
        // the throw separates the moving hand from the gallery.
        float curtain=.65*hush*(1.-c.a)*(1.-trim);
        c.rgb+=vec3(.019,.019,.027)*curtain;
        c.a+=curtain;
        // Keep the back of the throwing lane in shade, as on a
        // televised stage. This is one broad fixed light per lens.
        // It never follows the dart or the hand through a stroke.
        vec2 delta=abs(vec2(st.x-.5+.065*side,drop-.382));
        vec2 falloff=1.-smoothstep(vec2(.065,.092),vec2(.47,.407),delta);
        float lane=falloff.x*falloff.y;
        float rows=smoothstep(.28,.54,drop)*(1.-smoothstep(.7,.91,drop));
        float dim=big*(1.-house)*(.081+.138*rows+.464*lane);
        c.rgb=mix(c.rgb,vec3(.009,.016,.029),dim);
        c.a+=dim*(1.-c.a);
        gl_FragColor=c*(amount*vignette);
      }
    `
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material);
  mesh.frustumCulled=false;
  mesh.visible=false;
  mesh.renderOrder=-20;
  scene.add(mesh);
  return mesh;
}

// A bank of lights high above the tables. Their shafts share one draw
// in the small crowd target. Spectators in front of them occlude the
// haze and a cut to the other shoulder picks up a different bank.
function houseRig(uniforms,fixtures,offset,spots){
  const p=[],uv=[],colour=[],index=[];
  for(let i=offset;i<fixtures.length/3;i++){
    const start=fixtures.slice(i*3,i*3+3);
    const j=(i-offset)%4;
    if(j===1||j===2)continue;
    const bay=Math.floor((i-offset)/4);
    const a=Math.atan2(start[2],start[0]);
    const side=j?1:-1;
    const reach=.222+.047*Math.cos(2.63*bay)+.031*side;
    const high=start[1],lower=-157+39*Math.cos(i*1.59);
    const end=[1810*Math.cos(a+reach),lower,1810*Math.sin(a+reach)];
    spots.push({start,end,hue:j});
    const n=p.length/3;
    for(const y of [-.23,1.05])for(const x of [-1,1]){
      const across=x*342;
      p.push(start[0]+y*(end[0]-start[0])-across*Math.sin(a),
        high+y*(lower-high),start[2]+y*(end[2]-start[2])+across*Math.cos(a));
      uv.push(x,y);
      colour.push(j?1:.07,.23+.15*Math.cos(i*2.49),.91+.09*Math.cos(i*4.11));
    }
    index.push(n,n+1,n+2,n+2,n+1,n+3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setAttribute('light',new T.Float32BufferAttribute(colour,3));
  geometry.setIndex(index);
  const material=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,transparent:true,premultipliedAlpha:true,
    blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true,
    vertexShader:`
      uniform vec3 warm,cool;
      uniform float sink,energy,cheer,beat;
      attribute vec3 light;
      varying vec2 ray;
      varying vec3 tint;
      void main(){
        vec3 p=position;
        p.y-=sink;
        vec4 view=viewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*view;
        gl_Position.z=.98*gl_Position.w-60.;
        ray=uv;
        float wing=smoothstep(.09,.68,abs(gl_Position.x)/max(gl_Position.w,1.));
        float cue=cheer*smoothstep(light.y,light.y+.4,beat)*(1.-smoothstep(1.4,2.74,beat));
        vec3 lamp=mix(mix(cool,vec3(.16,.53,1.),.23),mix(warm,vec3(1.,.58,.23),.63),light.x);
        tint=lamp*(.55+.58*wing)*light.z*(1.+.16*energy+.32*cue);
        if((viewMatrix*vec4(p.x,0.,p.z,0.)).z>0.)tint=vec3(0.);
      }
    `,
    fragmentShader:`
      varying vec2 ray;
      varying vec3 tint;
      void main(){
        vec2 q=vec2(ray.x*.64,ray.y);
        float radius=length(q);
        float core=1.-smoothstep(.005,.044,radius);
        float halo=.33*exp(-14.*radius);
        float f=clamp(q.y,0.,1.);
        float spread=.035+.172*f;
        float r=q.x/spread;
        float shaft=exp(-1.17*r*r)*smoothstep(-.016,.074,q.y)*(1.-smoothstep(.22,1.,f));
        shaft*=.68+.29*exp(-86.*(r-.45)*(r-.45));
        vec3 colour=tint*(halo+.69*shaft)+mix(tint,vec3(dot(tint,vec3(.3,.59,.11))),.54)*core*.46;
        gl_FragColor=vec4(colour,0.);
      }
    `
  });
  const beams=new T.Mesh(geometry,material);
  beams.frustumCulled=false;
  return beams;
}

// Read the same public marks as the scorebug, never an upcoming bed.
// An absolute clock makes a pause, a seek and a camera cut agree.
export function galleryCue({seconds,frame,previous}){
  const {landed,p,left}=frame;
  const complete=landed===3||landed>0&&left===0;
  const visit=complete?p:previous;
  const index=complete?landed-1:visit?visit.impacts.length-1:-1;
  const age=visit?seconds-visit.impacts[index]:-1;
  const last=age>=0?visit.darts[index]:null;
  const total=last?visit.from-last.left:0;
  // Allow even the latest table to settle before dropping an old cue.
  const cheer=last?.left===0?1:age>=5?0:total===180?.92:total>=170?.82:0;
  const pulse=(t,start,peak,end)=>Math.min(1,Math.max(0,(t-start)/(peak-start)),Math.max(0,(end-t)/(end-peak)));
  const miss=last?.isMatchDart&&last.left?pulse(age,.12,.46,1.8):0;
  // A pair gets a stir at the tables, then the house watches the double.
  const response=landed&&!complete?pulse(seconds-p.impacts[landed-1],.12,.45,1.1):0;
  return {age:Math.max(0,age),cheer,miss,energy:.075+response*(p.from-left>=117?.29:.12)};
}

// A public score brings the house lights up over the first applause.
// Let the cheer settle between visits. Hold a winning shot through
// the whole two-and-a-half second reaction. Seeking is deterministic.
function houseLight(energy,cheer,age){
  const curve=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const welcome=curve((energy-.37)/.34);
  const hold=cheer===1?2.9:1.57;
  const applause=cheer*curve((age-.11)/.83)*(1-curve((age-hold)/1.69));
  return Math.max(welcome,applause);
}

export function terrace(scene){
  const stage=new T.Scene(),geometry=spectators();
  const uniforms={
    big:{value:0},rafters:{value:null},stageY:{value:0},screenHeight:{value:0},baize:{value:0},wide:{value:0},broadcast:{value:0},
    t:{value:0},sink:{value:0},energy:{value:0},beat:{value:0},cheer:{value:0},flinch:{value:0},
    warm:{value:new T.Color()},cool:{value:new T.Color()}
  };
  const material=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,vertexShader,
    fragmentShader:spectatorPaint
  });
  const crowd=new T.Mesh(geometry,material);
  crowd.frustumCulled=false;
  stage.add(crowd);
  const lights=[];
  const plan=visitors();
  const architecture=landing(uniforms,lights,plan.tables);
  stage.add(architecture);
  const spots=[];
  const rig=houseRig(uniforms,lights,architecture.geometry.userData.bulbs,spots);
  const {book,place}=seats(geometry,spots,plan);
  stage.add(rig);
  const lamps=practicals(lights,uniforms);
  lamps.visible=false;
  scene.add(lamps);
  const target=new T.WebGLRenderTarget(1,1,{samples:2});
  const diffuse={...uniforms,stands:{value:target.texture},texel:{value:new T.Vector2()},
    trim:{value:0},amount:{value:0},topFade:{value:0},side:{value:1},house:{value:0}};
  const layer=lens(scene,diffuse);
  let film=false,live=false,small=false,active=false,room=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-height: 540px)');
  const portrait=matchMedia('(max-width: 560px)');
  const split=matchMedia('(min-aspect-ratio: 118/100)');
  const arenaLens=layer.material;
  const sets={};
  let tableHost=null,local=null,tableLens,tableGuests,tableBody,still,watching;
  function venue(host,house,lights,baize=0,hand=1,floor=-339){
    uniforms.baize.value=baize;
    diffuse.side.value=hand;
    film=host.classList.contains('pr-scene');
    live=host.id==='stage-cam';
    small=!film&&['pub','local','county','club'].includes(house);
    book(film?'palace':small?'':house);
    active=film||live||host.id==='leg-reaction'||host.classList.contains('walk-on');
    if(film&&!uniforms.rafters.value&&!reduced.matches){
      uniforms.rafters.value=new T.TextureLoader().load('./assets/matchroom/arena.webp?v=183');
    }
    // Club and pub throws keep their low back tables. At large
    // venues put the bank of seats just below the hand at address.
    room=live&&!small?host:null;
    if(live){
      delete host.dataset.applause;
      host.classList.toggle('grandstand',!!room);
      host.classList.remove('tight');
    }
    still=null;
    if(local)local.mesh.visible=false;
    local=null;
    if(active&&!film&&(house==='pub'||house==='county')){
      if(!sets[house]){
        sets[house]=backRoom(house,uniforms);
        stage.add(sets[house].mesh);
      }
      local=sets[house];
      local.arrange(hand,floor,host.classList.contains('walk-on'));
      tableLens??=roomLens(arenaLens);
      tableBody??=spectators(geometry);
      tableGuests??=new T.ShaderMaterial({
        uniforms,side:T.DoubleSide,defines:{NEAR_TABLE:1},vertexShader,fragmentShader:spectatorPaint
      });
    }
    tableHost=local&&live?host:null;
    crowd.geometry=local?tableBody:geometry;
    crowd.material=local?tableGuests:material;
    if(live)host.classList.toggle('back-room',!!local);
    layer.material=local?tableLens:arenaLens;
    architecture.visible=!local;
    rig.visible=!small;
    uniforms.big.value=small?0:1;
    uniforms.broadcast.value=room?1:0;
    uniforms.sink.value=film?0:small?64:room?-120:18;
    diffuse.trim.value=film?0:1;
    diffuse.amount.value=film?.96:room?.93:live?.76:small?.65:.82;
    uniforms.warm.value.set(film?'#ffc47d':lights[2]).convertLinearToSRGB();
    uniforms.cool.value.set(film?'#4de2dc':lights[0]).convertLinearToSRGB();
  }
  function cue(t,shot,age,stands){
    // The film and the local tables keep a frozen audience in reduced
    // motion. Stepping or seeking never animates a spectator or lamp.
    layer.visible=active&&(reduced.matches?film||!!local:Number.isFinite(t));
    if(!layer.visible)return;
    uniforms.flinch.value=0;
    if(reduced.matches){
      diffuse.house.value=0;
      uniforms.t.value=uniforms.energy.value=uniforms.cheer.value=uniforms.beat.value=0;
      return;
    }
    uniforms.t.value=shot==='replay'?4.5+age:t;
    uniforms.energy.value=shot==='walk'?.72*Math.max(0,1-Math.max(0,age-1.65)*.58):.075;
    uniforms.cheer.value=shot==='result'?1:0;
    uniforms.beat.value=age||0;
    if(film&&stands){
      const reaction=galleryCue(stands);
      uniforms.t.value=stands.seconds;
      uniforms.cheer.value=reaction.cheer;
      uniforms.beat.value=reaction.age;
      uniforms.flinch.value=reaction.miss;
      if(shot!=='walk')uniforms.energy.value=reaction.energy;
    }
    // Fit the front tables' staggered response into the short hold
    // before returning the lane. Release the cue with the visit.
    const applause=(room||tableHost)?.dataset.applause;
    if(applause){
      uniforms.cheer.value=.92;
      uniforms.beat.value=Math.max(0,t-applause*.001)*1.46;
    }
    diffuse.house.value=houseLight(uniforms.energy.value,uniforms.cheer.value,uniforms.beat.value);
  }
  function frame(gl,camera,floor){
    lamps.visible=layer.visible&&!local&&Number.isFinite(floor);
    if(!layer.visible)return;
    // Keep the upper gallery in every arena shot. The distant
    // backing cloth is only needed on full-body film inserts.
    const hall=architecture.geometry,wide=lamps.visible;
    const {lower,bulbs,gallery}=hall.userData;
    const count=film&&!reduced.matches&&uniforms.rafters.value?.image?Infinity:gallery;
    hall.setDrawRange(0,small?lower:wide?count:gallery);
    if(wide)lamps.geometry.setDrawRange(0,small?bulbs:Infinity);
    uniforms.wide.value=wide?1:0;
    uniforms.stageY.value=floor||0;
    uniforms.screenHeight.value=gl.domElement.height;
    const aspect=camera.aspect;
    const h=Math.max(1,Math.round(Math.min(film?332:local?324:224,600/aspect,gl.domElement.height*.57)));
    const w=Math.max(1,Math.round(h*aspect));
    // On reduced motion, the reverse remains a still. Reuse that view
    // until the lens, viewport, context or room changes.
    if(!watching){
      // Detach the old framebuffer before restoring this renderer.
      // The same target may be resized on the next orientation change.
      gl.domElement.addEventListener('webglcontextlost',()=>{target.dispose();still=null;});
      watching=true;
    }
    if(reduced.matches&&(film||local&&live)){
      camera.updateMatrixWorld();
      if(still&&target.width===w&&target.height===h&&
         still.floor===floor&&still.eye.equals(camera.matrixWorld)&&still.glass.equals(camera.projectionMatrix))return;
      still={floor,eye:camera.matrixWorld.clone(),glass:camera.projectionMatrix.clone()};
    }else still=null;
    target.setSize(w,h);
    // The split canvas in broadcast.css covers 88–97% of the viewport
    // height, so this blends over 24–26 CSS pixels. Stacked shots sit flush.
    diffuse.topFade.value=room&&split.matches?27/Math.max(1,window.innerHeight):0;
    // The long lens cuts into the existing plate. Only the soft
    // background changes framing. Never resize the player or the pass.
    const tight=room&&camera.fov<30;
    if(room){
      room.classList.toggle('tight',tight);
      diffuse.amount.value=compact.matches?.55:portrait.matches?.71:.93;
    }
    const radius=film?(wide?1.02:1.26):room?(tight?.87:.76):1.15;
    diffuse.texel.value.set(radius/w,radius/h);
    place(camera,small,local?.seats);
    if(local)tableBody.instanceCount=geometry.instanceCount;
    const previous=gl.getRenderTarget();
    try{
      gl.setRenderTarget(target);
      gl.render(stage,camera);
    }finally{
      gl.setRenderTarget(previous);
    }
  }
  return {venue,cue,frame};
}
