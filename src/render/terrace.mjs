// Spectators occupy staggered rows behind the oche. One instanced draw
// poses the whole house, including the hands that hold up the signs.
// The room and defocus use a draw each. The big venues also have a
// bank of concert lights in the small, depth-tested crowd target.
import * as T from '../../vendor/three/three.module.min.mjs?v=124';

import { backRoom, roomLens } from './backroom.mjs?v=124';

const tau=2*Math.PI;
function spectators(){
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
  // Shoulder seam, collar, neck, jaw, brow and crown.
  tube(0,1,0,[[-180,41,28],[-80,39,24],[-42,45,27],[-20,49,29],[-3,47,23],[7,27,20],[9,12,12]]);
  tube(0,12,0,[[-25,50,30],[-14,50,30]]);
  tube(0,0,0,[[6,14,13],[28,12,12]]);
  tube(0,3,0,[[5,26,20],[10,18,16],[12,14,14]]);
  tube(1,0,0,[[14,5,7,0,8],[20,15,16,0,4],[37,21,21,0,2],[54,18,17],[61,.1,.1]]);
  tube(1,0,0,[[27,3,3,0,22],[32,4,5,0,22],[40,.1,.1,0,20]],5);
  tube(1,2,0,[[38,21,17,0,-6],[47,22,23,0,-1],[58,18,17],[63,.1,.1]]);
  tube(1,4,0,[[18,10,8,0,11],[26,19,14,0,9],[28,18,12,0,8]]);
  tube(1,5,0,[[40,23,24],[47,24,24],[59,19,18],[64,.1,.1]]);
  for(const side of [-1,1]){
    tube(0,10,side,[[-233,16,15,22*side],[-97,21,22,20*side]],5);
    tube(1,11,side,[[24,4,4,21*side],[28,6,10,21*side],[41,6,10,21*side],[44,3,3,21*side]],5);
    tube(1,0,side,[[27,1,2,21*side],[34,3,5,21*side],[40,.1,.1,21*side]],5);
    tube(1,6,side,[[32,7,2,9*side,21],[36,8,3,9*side,21],[39,6,2,9*side,21]],5);
    tube(2,1,side,[[-9,4,6],[1,17,17],[28,16,16],[32,15,15]],6);
    tube(2,3,side,[[28,16.4,16.4],[32,16,16]],6);
    tube(2,0,side,[[31,12,12],[62,11,11],[66,7,7]],6);
    tube(3,0,side,[[-6,8,8],[10,12,11],[52,7,7],[58,7,7]],6);
    tube(4,0,side,[[-7,7,6],[3,10,7],[15,9,6],[20,.1,.1]],6);
  }
  // Cream placard with a painted stripe, or a team scarf.
  function panel(fabric,w,h,z,n=4){
    const start=position.length/3;
    for(let j=0;j<n;j++){
      const a=tau*(j+.5)/n;
      position.push(w*Math.cos(a),h*Math.sin(a),z);
      normal.push(0,0,1);part.push(5,fabric,0);
      if(j>1)index.push(start,start+j-1,start+j);
    }
  }
  panel(7,73,37,0);panel(8,73,30,.5);panel(9,57,13,1);
  geometry.setIndex(index);
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  geometry.setAttribute('part',new T.Float32BufferAttribute(part,3));
  return geometry;
}

// Front tables sit a service lane away from the stage. The two rails
// turn away from the oche at the players' entrance, along the red runner.
const rowRadius=a=>1270+92*Math.cos(a*2-.46)+56*Math.sin(3*a+.84);
function landing(uniforms,lights){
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
    for(let j=0;j<5;j++){
      const a=tau*j/5,b=tau*(j+1)/5;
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
    if(j%6===0){
      const [cx,cz]=at(a,rowRadius(a)+11);
      upright(cx,cz,-329,26,6,brass,oak);
      upright(cx,cz,-314,17,10,bulb,[.64,.23,.06]);
    }
    if(j%11===2||j%7===3){
      const [cx,cz]=at(a,rowRadius(a)+30);
      upright(cx,cz,-319,31,9,brass,oak);
      upright(cx,cz,-316,7,10,[.7,.71,.62],brass);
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
  // Tables and shallow banks have risers. The dimmed front keeps
  // sightlines and the aisle clear as the camera arcs around the player.
  for(let j=0;j<128;j++){
    const a=tau*j/128,b=tau*(j+1)/128;
    const point=(q,r)=>at(q,rowRadius(q)+r);
    if(Math.abs(a-Math.PI)<.12||Math.abs(b-Math.PI)<.12)continue;
    for(let row=1;row<=5;row++){
      const r=140*row+21;
      strip(point(a,r),point(b,r),-346+30*row,216,indigo,black);
    }
  }
  // Pendant lights are in the same space as the seats, with three
  // independently dimmed circuits at the back of each gallery.
  const hangs=9,lamps=11;
  for(let j=0;j<hangs*lamps;j++){
    const a=.22+tau*j/(hangs*lamps),b=a+tau/(hangs*lamps);
    const [x,z]=at(a,2910),next=at(b,2910);
    const i=j%lamps;
    const fall=n=>130+112*(1.-Math.sin(n*Math.PI/lamps));
    const y=fall(i),h=fall(i+1);
    lights.push(x,y-8,z);
    upright(x,z,y+3,23,i?12:16,bulb,brass);
    face([x,y+9,z],[next[0],h+9,next[1]],[next[0],h+6,next[1]],[x,y+6,z],oak);
    if(!i)upright(x,z,705,464,3,black,oak);
  }
  // The high gallery turns with the camera. The back rail, trussed
  // ceiling and light banks sit at three depths within the crowd pass.
  const lower=indices.length;
  const bulbs=lights.length/3;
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
      slopingBar(y,z,316,112,[2,.36,.48],pine);
      slopingBar(y,z,305,22,[3,.51,.64],rail);
      slopingBar(y-22,z,301,8,[2,.38,.54]);
      bar(a,b,294,190,304,[2,.36,.31],[2,.71,.39]);

      bar(a,b,156,54,0,pine,black);
      face(pt(a,102,0),pt(b,102,0),pt(b,48,236),pt(a,48,236),rail,black);
      bar(a,b,162,8,-7,brass,rail);
      bar(a,b,109,9,-7,rail,black);
      bar(a,b,188,7,-10,brass,rail);
      bar(a,a+.006,186,26,-10,brass,pine);
      if(j===0||j===9)bar(a,b,346,254,0,pine,black);
    }
    for(let j=0;j<12;j++){
      const a=.09+j*.069,b=a+.066;
      const light=.72+.27*Math.cos(j*.75+2*i);
      if(j%6!==0)bar(a,b,146,20,-12,[2,light*.68,.19],[2,light*.32,.14]);
      bar(a,b,124,6,-12,[3,.38,.15]);
      if(j%3===1)bar(a,a+.024,95,18,-9,[3,.72,.58]);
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
    const r=1770,level=371+(i%3)*43;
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
          vec3 light=paint.r>2.5?mix(warm,vec3(1.,.78,.46),.66):mix(cool,vec3(.058,.20,.684),.41);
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
        if(position.y>0.)colour*=.46+.16*circuit+(.5+.27*circuit)*max(energy,cue);
        if(position.x < -2450.&&position.y<0.)colour=colour*.78+vec3(.018,.045,.048);
        if(position.y>0.&&paint.r<.22)colour+=vec3(.006,.027,.063);
        if(position.y < -300.&&paint.b>.25)colour*=.74;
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

function seats(geometry,spots){
  let seed=218;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(random()*a.length)];
  const shirt=[0xcb5847,0x9e7742,0x275b82,0x4859af,0x157a69,0x344247,0x9b957f,0xd7d5c8,0x29363e,0x181d29,0x933440,0x487888,0xcc8374];
  const tones=[0xfead81,0xca835d,0xa86948,0x835542,0xf1b48a,0xbe825e,0xe3a981];
  const hair=[0x553126,0x18181e,0x2a1d15,0x9d6842,0xb9aaa0,0x221d19,0x452421,0xd1975a];
  const rgb=n=>[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];
  // A table has its own sightline and reaction time. Singles sometimes
  // turn to the neighbour on the outside of their group.
  const rows=[];
  for(let row=0;row<6;row++){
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
        const radius=rowRadius(angle)+98+row*142+46*(random()-.5);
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
  // Stewards watch down the aisle or across a bank of tables. They keep
  // their place when a checkout brings the rest of the house to its feet.
  for(const [x,z,y,face] of [[-1066,259,-228,-1.18],[-1134,-245,-239,1.42],[-648,828,-232,-.37]]){
    rows.push([x,y,z,face,.91,.64,random()*tau,4,
      ...rgb(0x20343e),.35,...rgb(pick(tones)),.5,...rgb(0x281d19),.62,
      0,random(),random(),random()]);
  }
  // Groups in the gallery lean out over the brass handrail.
  for(let box=0;box<16;box++)for(let j=0;j<8;j++){
    if(random()<.23)continue;
    const a=(box+.47+.155+.098*j+.041*(random()-.5))*tau/16;
    const r=2810+143*Math.sin(2.53*box)+58*random();
    rows.push([r*Math.cos(a),332+49*(1+Math.sin(box*1.73+.4))+35*random(),r*Math.sin(a),a+.32*(random()-.5),
      .74+.20*random(),random(),random()*tau,pick([0,1,2,2,5,6,7]),
      ...rgb(pick(shirt)),random(),...rgb(pick(tones)),random(),...rgb(pick(hair)),random(),
      .08+.47*random(),random(),random(),random()]);
  }
  // A party travels in its colours, with a few friends in a second
  // strip or their own clothes. Use the existing table seed so changing
  // venue never reshuffles seats, timing, faces or the pub regulars.
  const strips=[
    [0xff6011,0x1a408e],[0xe81d39,0xfdf4d5],[0xdbea18,0x17435a],
    [0x176aea,0xf6dd35],[0xf52288,0x45155f],[0x33be57,0xffdc47],
    [0x16d3d9,0x183596],[0x743bec,0xf186c0],[0xffb51a,0x2d2844],
    [0xe92d3a,0x181d2a],[0x1645bc,0xfcfaf1],[0x25253c,0xff288b]
  ];
  const stadium=rows.map(r=>{
    if(r[1]>0||r[7]===4||r[21]>.88)return r;
    const band=strips[Math.floor(r[20]*1e6)%strips.length];
    const fan=r.slice(),dye=rgb(band[r[21]<.68?0:1]);
    for(let i=0;i<3;i++)fan[8+i]=dye[i]*(.87+.13*r[15]);
    return fan;
  });
  for(const r of stadium)r.push(...seatLight(r[0],r[1]+84,r[2],r[3],spots));
  const stride=28;
  const buffer=new T.InstancedInterleavedBuffer(new Float32Array(rows.length*stride),stride);
  buffer.setUsage(T.DynamicDrawUsage);
  for(const [i,name] of ['seat','guest','kit','skin','hair','table','lightSeat'].entries())
    geometry.setAttribute(name,new T.InterleavedBufferAttribute(buffer,4,i*4));
  const direction=new T.Vector3();
  return (camera,small,regulars)=>{
    if(regulars){
      // Reuse the ordinary seated poses. Only the reserved places change.
      for(let i=0;i<regulars.length;i++){
        const seat=regulars[i];
        const offset=i*stride;
        buffer.array.set(rows[seat[6]],offset);
        for(let j=0;j<5;j++)buffer.array[offset+j]=seat[j];
        buffer.array[offset+7]=seat[5];
        buffer.array.set(seat[7],offset+24);
      }
      geometry.instanceCount=regulars.length;
      buffer.needsUpdate=true;
      return;
    }
    camera.getWorldDirection(direction);
    const {x,z}=camera.position,cone=Math.tan(camera.fov*Math.PI/360)*camera.aspect;
    let count=0;
    for(const r of small?rows:stadium){
      if(small&&r[1]>-218)continue;
      const dx=r[0]-x,dz=r[2]-z;
      const along=dx*direction.x+dz*direction.z;
      const across=dx*direction.z-dz*direction.x;
      if(along<0||Math.abs(across)>along*cone+180||r[0]*direction.x+r[2]*direction.z<0)continue;
      buffer.array.set(r,count*stride);
      count++;
    }
    geometry.instanceCount=count;
    buffer.needsUpdate=true;
  };
}

const vertexShader=`
  #ifdef NEAR_TABLE
    varying vec3 features;
    uniform float baize;
  #endif
  attribute vec4 seat,guest,kit,skin,hair,table,lightSeat;
  attribute vec3 part;
  uniform float t,energy,beat,cheer,sink,broadcast,big,flinch;
  uniform vec3 warm,cool;
  varying vec3 colour;
  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  mat3 axis(vec3 d){
    vec3 y=normalize(d);
    vec3 x=normalize(cross(y,vec3(.1,.1,1.)));
    return mat3(x,y,cross(x,y));
  }
  void main(){
    float bone=part.x,shade=part.y,side=part.z;
    float scale=guest.x,phase=guest.z,style=guest.w;
    bool sign=style==3.;
    bool crew=style==4.;
    bool phone=style==7.;
    bool scarf=sign&&table.z>.63;
    float boardX=scarf?1.24:mix(.61,1.04,table.y);
    float boardY=scarf?.39:mix(1.42,.85,table.y);
    // The first cheers spread to neighbouring tables. A few people
    // stand late, others clap seated or keep watching the finish.
    float delay=big>.5?.09+table.x*.78+.18*table.y:.04+table.x+.35*table.y;
    float since=beat-delay;
    float lift=smoothstep(0.,.18+.38*table.w,since);
    float hold=big*smoothstep(.94,1.,cheer)*(.8+1.75*guest.y);
    float fall=1.-smoothstep(1.12+table.z+hold,2.21+table.z*1.47+hold,since);
    float pop=cheer*lift*fall;
    float wince=crew?0.:flinch*table.w;
    float mood=crew?0.:max(pop,energy);
    float excitement=mood*(.43+.57*skin.w);
    float time=t*(.83+.43*kit.w);
    float sway=sin(time*1.72+phase)+.42*sin(time*2.83+phase*4.);
    float bounce=sin(time*(6.+4.*guest.y)+phase);
    float fan=step(.91,hair.w)*smoothstep(-.3,.48,sin(time*1.72+phase));
    float raise=smoothstep(.26,.88,max(mood*(.66+.47*skin.w),.74*fan)+.19*sin(time*2.31+phase));
    float breadth=crew?1.:.71+table.z*.39;
    vec3 p=position,n=normalize(normal);
    float roll=.051*sway+.08*excitement*bounce+.29*wince*(2.*hair.w-1.);
    float glance=smoothstep(.72,.97,sin(time*1.34+phase));
    float yaw=(.16+.12*mood)*sin(time*1.44+phase*2.4)+glance*(table.z-.5)*1.38;
    if(crew)yaw+=.6*sin(time*.92+phase);
    else yaw+=big*(table.z-.5)*(.95*pop+.72*wince);
    float tilt=.24*(table.w-.5)+.1*sin(time*1.83+phase)+.21*sway*excitement;
    vec3 board=vec3(7.*sway*excitement,-44.+raise*(148.+8.*bounce),68.-38.*raise);
    if(phone){
      float record=max(raise,.8*smoothstep(.12,.88,table.y));
      board=vec3(22.*(table.z-.5),-22.+90.*record+4.*sway,83.-18.*record);
      tilt*=.26;
    }
    if(bone<.5){
      if(!crew&&(shade==12.||shade==10.&&big<.5))p=vec3(0.);
      // Use the same trouser legs as the stewards when a fan stands.
      if((crew||big>.5)&&p.y< -126.&&shade==1.)p.y=-112.;
      if(!crew&&shade==10.&&big>.5)p.y=max(-200.,p.y);
      p.x*=breadth;
      p.y-=smoothstep(17.,44.,abs(p.x))*8.*table.y;
      p.z+=5.*table.w;
    }else if(bone<1.5){
      if((shade==4.&&hair.w>.29)||(shade==5.&&guest.y>.15)||(shade==6.&&skin.w>.24)){
        p=vec3(0.,30.,0.);
      }
      if(shade==2.&&guest.y>.69){
        p.y-=44.*(1.-smoothstep(38.,57.,p.y))*smoothstep(-8.,8.,-p.z);
        p.z-=4.;
      }
      if(shade==5.)p.z+=8.*(1.-smoothstep(40.,47.,p.y));
      if(shade==11.&&!crew)p=vec3(0.,30.,0.);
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
      }else if(style==5.){
        // Leaning in for the throw, or punching one fist in the air.
        float reach=raise*smoothstep(.22,.75,table.w)*step(0.,side*(hair.w-.5));
        hand=mix(vec3(21.*side,-51.,77.),vec3(side*31.,69.+18.*bounce,49.),reach);
      }else if(style<1.5||side*(hair.w-.5)>0.){
        float amt=raise*(style<1.5?1.:.95);
        hand=mix(hand,vec3(side*(41.+32.*guest.y+16.*sin(time*4.6+side+phase)),
            80.+19.*sin(time*7.9+phase+side),38.+11.*sway),amt);
      }
      #ifdef NEAR_TABLE
        // Elbows just over the desk, one hand on the sheet.
        if(style==5.){
          vec3 rest=baize>.5?vec3(24.*side,-34.,94.+5.*side):vec3(25.*side,-37.,82.);
          hand=mix(rest,hand,raise);
        }
      #endif
      vec3 d=hand-shoulder;
      float reach=min(117.,length(d));
      vec3 u=normalize(d);
      vec3 guide=vec3(.48*side,-.85,-.41);
      vec3 bend=normalize(guide-dot(guide,u)*u);
      float a=(reach*reach+62.*62.-56.*56.)/(2.*reach);
      vec3 elbow=shoulder+u*a+sqrt(max(.001,62.*62.-a*a))*bend;
      mat3 basis=axis(bone==2.?elbow-shoulder:hand-elbow);
      if(bone==4.)basis=axis(normalize(hand-elbow)+vec3(0.,1.6,0.));
      p=(bone==2.?shoulder:bone==3.?elbow:hand)+basis*p;
      n=basis*n;
    }else{
      p.xy*=phone?vec2(.28,.36):vec2(boardX,boardY);
      p.xy=rot(tilt)*p.xy;
      p=sign||phone?board+p:vec3(0.);
    }
    float lean=.04*sway+.026*sin(time*2.53+phase*.62)+.055*excitement*sway;
    if(crew)lean*=.26;
    p.xy=rot(lean)*vec2(p.x,p.y+110.)-vec2(0.,110.);
    float forward=(style==5.?.21:.08)*(1.-raise);
    p.yz=rot(forward)*vec2(p.y+70.,p.z)-vec2(70.,0.);
    p.y+=2.*sin(time*2.+phase)+excitement*(6.+7.*bounce)+pop*(style==6.?2.:11.+34.*table.z)-19.*wince;
    p.z+=6.*sin(time*1.4+phase*.74);
    vec3 world=seat.xyz;
    world.xz+=scale*(rot(seat.w)*vec2(-p.z,p.x));
    // Rake the arena seating behind the throwing shoulder. The first
    // tables stay low and the last tier can see over the row in front.
    float radius=length(seat.xz);
    float upper=step(2450.,radius);
    world.y+=scale*p.y-sink+mix(58.*big,190.,broadcast)*(1.-upper)*smoothstep(1350.,2130.,radius);
    vec4 view=viewMatrix*vec4(world,1.);
    gl_Position=projectionMatrix*view;
    // Use the full depth range of this separate pass, even in a wide,
    // vertical framing where the main lens lies behind the near seats.
    gl_Position.z=.98*gl_Position.w-60.;
    vec3 base=skin.rgb;
    if(shade==1.||shade==5.)base=kit.rgb;
    if(shade==1.&&bone==0.){
      float stripe=smoothstep(7.,22.,abs(position.y+34.));
      if(guest.y>.73)base=mix(vec3(.95,.86,.65),base,stripe);
      if(hair.w<.26)base*=1.-.59*smoothstep(-2.,10.,position.x);
      if(big>.5)base*=.32+.68*smoothstep(-113.,-51.,p.y);
    }
    if(shade==2.||shade==4.)base=hair.rgb;
    if(shade==3.)base=kit.w>.4?vec3(.97,.89,.75):kit.rgb*.48;
    if(shade==6.||shade==11.)base=vec3(.09,.07,.06);
    if(crew&&shade==1.)base=position.y>-52.&&bone==0.?vec3(.09,.14,.17):vec3(.03,.06,.08);
    if(crew&&shade==3.)base=vec3(.94,.75,.28);
    if(shade==10.)base=vec3(.039,.062,.084);
    if(shade==7.)base=kit.rgb;
    if(shade==9.)base=scarf?vec3(.81,.68,.54):mix(vec3(.61,.32,.24),vec3(.09,.18,.25),hair.w);
    if(shade==8.)base=scarf?kit.rgb:mix(vec3(.92,.67,.32),vec3(.92,.97,.99),table.w);
    if(phone&&bone==5.)base=vec3(.06,.12,.19);
    if(shade==5.&&position.y<46.)base=vec3(.94,.88,.81);
    float front=max(0.,dot(n,vec3(.40,.79,.46)));
    float rim=max(0.,dot(n,vec3(-.5,.61,-.61)));
    float depth=smoothstep(1140.,2120.,radius);
    float occlusion=.29+.71*smoothstep(-91.,25.,p.y);
    float li=.84+.36*hair.w;
    if(big>.5){
      // Spill from the deck, then a pool from the overhead rig. The
      // shoulder opposite the source stays under the house lights.
      float power=abs(lightSeat.w);
      float key=max(0.,dot(n,lightSeat.xyz));
      vec3 gel=lightSeat.w>0.?warm:cool;
      vec3 spill=mix(vec3(.27,.44,.84),cool,.42);
      vec3 house=mix(vec3(.98,.67,.91),vec3(.73,.59,.93),depth);
      vec3 fill=(.24+.44*front)*house+.134*rim*spill;
      vec3 lamp=mix(gel,vec3(1.,.8,.67),.45);
      float cloth=shade==1.||shade==5.?1.:0.;
      occlusion=.33+.67*smoothstep(-127.,12.,p.y);
      li=(.81+.33*hair.w)*(1.+.13*mood);
      colour=base*(fill+cloth*.181+power*(.135+.561*key)*lamp);
      colour+=.097*rim*spill+power*gel*key*(.117+.174*key);
      if(bone==1.&&shade==0.)colour*=1.19;
      colour+=upper*vec3(1.,.72,.45)*(.023+.152*max(0.,n.y));
    }else{
      float pool=.5+.5*sin(4.1*seat.w+.73*sin(.66*t)+1.1*sin(seat.w*9.)+.53*sway);
      vec3 tint=mix(cool,warm,pool);
      colour=base*(.17+.32*front)*(vec3(.44)+.78*tint)+.27*rim*tint;
      if(bone==1.&&shade==0.)colour*=1.31;
      li*=.93+.26*pool+.2*mood;
    }
    if(bone==5.&&phone&&shade==9.)colour=vec3(.58,.74,.95);
    if(bone==5.&&sign)colour*=1.3;
    if(crew)colour*=.95;
    if(crew&&shade==3.)colour+=vec3(.42,.26,.09);
    if(shade==12.)colour=vec3(.68,.44,.16);
    if(bone==0.&&shade==1.&&big<.5)colour*=.78;
    colour*=li*occlusion*(1.+broadcast*.09);
    colour+=big>.5?mix(vec3(.038,.005,.014),vec3(.044,.014,.057),depth)
      :mix(vec3(.01,.02,.03),vec3(.022,.066,.077),depth);
    // Grazing light catches shoulders in the back rows and standing boxes.
    float seating=smoothstep(1640.,2210.,radius);
    colour+=big*cool*(.017+.116*rim)*seating;
    colour*=1.+upper*.08;
    #ifdef NEAR_TABLE
      // In the pub and by the score table the first guests are close
      // enough to see their faces in profile.
      features=bone==1.&&shade==0.?position:vec3(0.);
      // Pendant light falls on the near cheek. The lower County lamp
      // lights the chin and catches sleeves by the marking sheet.
      float key=max(0.,dot(n,lightSeat.xyz));
      float tableLight=smoothstep(-134.,18.,p.y);
      float ledge=max(0.,dot(n,vec3(-.67,.73,-.18)));
      vec3 spill=mix(vec3(.49,.31,.27),vec3(.44,.62,.73),baize);
      vec3 lamp=vec3(1.,.68,.34);
      vec3 wall=mix(vec3(.21,.48,.61),vec3(.35,.72,.94),baize);
      float pool=(.045+.79*key)*lightSeat.w;
      vec3 bounced=wall*(.26+.065*baize)*ledge+lamp*.106*key*key;
      colour=base*(spill*(.44+.54*front)+pool*lamp)+bounced;
      if(shade==0.)colour+=base*vec3(.135,.097,.082);
      if(shade==3.)colour*=.66;
      colour*=.19+.81*tableLight;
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
          float dim=(1.+.19*cos(phase+t*.69))*(1.-.74*focus);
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

const nearTable=`
  varying vec3 colour,features;
  void main(){
    vec3 c=colour;
    if(features.z>7.){
      vec2 p=vec2(abs(features.x),features.y);
      float eyes=length((p-vec2(8.2,36.))*vec2(.63,1.));
      float nose=length((p-vec2(0.,31.))*vec2(1.,.59));
      float lips=length((p-vec2(0.,24.))*vec2(.31,1.));
      c*=.34+.66*smoothstep(1.1,4.5,min(eyes,lips));
      c+=vec3(.096,.076,.047)*(1.-smoothstep(1.,5.,nose));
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
      uniform float amount,trim,t,energy,cheer,beat,wide,broadcast,big,topFade;
      uniform vec3 warm,cool;
      void main(){
        // Two diagonally offset hexagons avoid visible rows of samples.
        vec4 c=texture2D(stands,st);
        for(int i=0;i<6;i++){
          float a=float(i)*1.04719755;
          c+=texture2D(stands,st+texel*vec2(cos(a),sin(a)));
          c+=texture2D(stands,st+texel*1.8*vec2(cos(a+.524),sin(a+.524)));
        }
        c*=1./13.;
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
          float spill=(.57+.71*pulse)*(1.-.67*trim);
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
        float hush=(1.-wide)*(.985-.78*max(cue,energy))*(1.-broadcast*.46)*(1.-.41*big);
        float y=dot(c.rgb,vec3(.213,.715,.072));
        vec3 room=c.rgb*(.467+.58*smoothstep(.10,.67,y));
        c.rgb=mix(c.rgb,room,hush);
        // Keep the balcony lights on in the wide. A dark curtain behind
        // the throw separates the moving hand from the gallery.
        float curtain=.65*hush*(1.-c.a)*(1.-trim);
        c.rgb+=vec3(.019,.019,.027)*curtain;
        c.a+=curtain;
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

export function terrace(scene){
  const stage=new T.Scene(),geometry=spectators();
  const uniforms={
    big:{value:0},rafters:{value:null},stageY:{value:0},screenHeight:{value:0},baize:{value:0},wide:{value:0},broadcast:{value:0},
    t:{value:0},sink:{value:0},energy:{value:0},beat:{value:0},cheer:{value:0},flinch:{value:0},
    warm:{value:new T.Color()},cool:{value:new T.Color()}
  };
  const material=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,vertexShader,
    fragmentShader:'varying vec3 colour;void main(){gl_FragColor=vec4(colour,1.);}'
  });
  const crowd=new T.Mesh(geometry,material);
  crowd.frustumCulled=false;
  stage.add(crowd);
  const lights=[];
  const architecture=landing(uniforms,lights);
  stage.add(architecture);
  const spots=[];
  const rig=houseRig(uniforms,lights,architecture.geometry.userData.bulbs,spots);
  const place=seats(geometry,spots);
  stage.add(rig);
  const lamps=practicals(lights,uniforms);
  lamps.visible=false;
  scene.add(lamps);
  const target=new T.WebGLRenderTarget(1,1,{samples:2});
  const diffuse={...uniforms,stands:{value:target.texture},texel:{value:new T.Vector2()},
    trim:{value:0},amount:{value:0},topFade:{value:0}};
  const layer=lens(scene,diffuse);
  let film=false,live=false,small=false,active=false,room=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-height: 540px)');
  const portrait=matchMedia('(max-width: 560px)');
  const split=matchMedia('(min-aspect-ratio: 118/100)');
  const arenaLens=layer.material;
  const sets={};
  let local=null,tableLens,tableGuests,still,watching;
  function venue(host,house,lights,baize=0,hand=1,floor=-339){
    uniforms.baize.value=baize;
    film=host.classList.contains('pr-scene');
    live=host.id==='stage-cam';
    small=!film&&['pub','local','county','club'].includes(house);
    active=film||live||host.id==='leg-reaction'||host.classList.contains('walk-on');
    if(film&&!uniforms.rafters.value&&!reduced.matches){
      uniforms.rafters.value=new T.TextureLoader().load('./assets/matchroom/arena.webp?v=124');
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
        sets[house]=backRoom(house);
        stage.add(sets[house].mesh);
      }
      local=sets[house];
      local.arrange(hand,floor,host.classList.contains('walk-on'));
      tableLens??=roomLens(arenaLens);
      tableGuests??=new T.ShaderMaterial({
        uniforms,side:T.DoubleSide,defines:{NEAR_TABLE:1},vertexShader,fragmentShader:nearTable
      });
    }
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
    const applause=room?.dataset.applause;
    if(applause){
      uniforms.cheer.value=.92;
      uniforms.beat.value=Math.max(0,t-applause*.001)*1.46;
    }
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
    if(reduced.matches&&(film||local&&live)){
      camera.updateMatrixWorld();
      if(!watching){
        gl.domElement.addEventListener('webglcontextrestored',()=>{still=null;});
        watching=true;
      }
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
    const radius=film&&!wide?1.64:room&&!compact.matches?(tight?.76:.582):1.15;
    diffuse.texel.value.set(radius/w,radius/h);
    place(camera,small,local?.seats);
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
