// A centre part over the crown. The near temple has a single silver
// streak and the opposite lobe carries one steel hoop.
import * as T from '../../vendor/three/three.module.min.mjs?v=122';
import {sat,mix} from './form.mjs?v=122';
const {sin,cos,PI}=Math;
const smooth=x=>{x=sat(x);return x*x*(3-2*x);};
const shade='#261417',chestnut='#502b20',oak='#40221b',russet='#633521';

// Filter the bronze glints across each bend in the lock. The fibres
// live in strand space and follow the tilt of the head through a replay.
export const roadieFinish=`
  #ifdef ROADIE_HAIR
  if(stroke.z>2.12&&stroke.z<2.29){
    float h=stroke.y,u=6.2831853*stroke.x;
    float curl=u+.044*sin(3.*u+6.7*h)+.021*cos(u-18.*h)+.017*sin(6.*u-14.*h);
    float bundle=9.*curl+.94*sin(18.*h+3.*u)+.42*cos(9.*u);
    float ply=39.*curl+2.13*sin(9.*h+3.*u)+1.19*cos(4.*u+21.*h);
    float fine=121.*curl+2.41*sin(17.*h+7.*u)+1.15*cos(8.*u+13.*h);
    float grain=.094*sin(bundle)*(1.-smoothstep(1.7,4.1,fwidth(bundle)))+
      .153*cos(ply)*(1.-smoothstep(.91,3.82,fwidth(ply)))+
      .242*cos(fine)*(1.-smoothstep(1.12,3.29,fwidth(fine)));
    vec3 axis=dFdx(vViewPosition)*dFdy(u)-dFdy(vViewPosition)*dFdx(u);
    axis-=n*dot(n,axis);
    axis*=inversesqrt(max(1e-15,dot(axis,axis)));
    vec3 key=normalize(normalize(vViewPosition)+vec3(-.64,.78,.62));
    float tilt=dot(axis,key);
    float strip=pow(max(.0,1.-tilt*tilt),9.);
    float flash=pow(max(.0,dot(n,key)),6.);
    float wave=.74+.23*sin(2.*u+8.*h+sin(u-12.*h));
    float root=.46+.56*smoothstep(.02,.18,h)-.17*smoothstep(.87,1.,h);
    vec3 hue=diffuseColor.rgb;
    float silver=.0;
    if(stroke.z<2.19){
      // Dye the outer fibres of one lock. Ends thin out along the wave
      // and retain the same texture, shadows and parallax as the base.
      float core=1.54+.19*sin(10.*h)+.17*cos(16.*h);
      float brush=cos(u-core)+.31*grain+.056*cos(23.*u+1.9*sin(7.*h));
      float bank=.743+.215*smoothstep(.42,.82,h)+.079*cos(13.*h);
      silver=smoothstep(bank,bank+.26,brush)*smoothstep(.019,.134,h)*(1.-smoothstep(.46,.78,h));
      hue=mix(hue,vec3(.44,.364,.319),silver);
    }
    vec3 metal=mix(vec3(1.,.51,.28),vec3(.82,.85,.94),smoothstep(.16,.29,hue.r));
    vec3 light=mix(totalDiffuse,hue,.31+.51*silver)+.084*totalSpecular;
    vec3 echo=mix(vec3(.49,.18,.025),vec3(.023,.088,.36),smoothstep(-.45,.54,n.x));
    float back=pow(1.-cont,2.3)*(.39+.31*n.y)*(.76+.17*sin(bundle));
    float sheen=(.57*strip+.43*flash)*(.022+.143*flash)*wave;
    float fibre=.5+.5*cos(89.*curl+1.52*sin(21.*h+u)+.62*cos(3.*u));
    sheen+=.069*pow(fibre,7.)*strip*(1.-smoothstep(.7,3.8,fwidth(curl)*89.));
    outgoingLight=light*root*(.93+.78*grain)+metal*sheen*(1.+grain+.71*silver)+echo*back*.96;
  }else
  #endif
`;

function beard(part,rig,{sheet,plume}){
  // Narrow the short growth under the lip to one point above the chin.
  const at=(u,t)=>{
    const z=u*(4.51-4.43*t+.31*sin(PI*t));
    const y=8.87-1.39*u*u-6.16*t+.24*sin(21*u)*(1-t);
    return [rig.surface(y,z,25)-.03+.53*sin(PI*t),y,z];
  };
  sheet(part,'#351913',24,7,(u,t)=>[...at(2*u-1,t),u,t,2.06],true,false);
  for(let j=-15;j<=15;j++){
    const k=sin(11.34*j),u=j*.0719;
    const path=Array.from({length:5},(_,i)=>{
      const t=i/4,[x,y,z]=at(u+.062*k*sin(t*PI),t*(.96+.17*k)-.087*k);
      const size=.047+.214*sin(PI*t);
      return [x+.22*sin(t*PI),y,z,size,.57*size];
    });
    plume(part,[chestnut,oak,'#5d3223','#77492f'][(j+15)%4],path,[1,0,.3*u],5,2.06);
  }
}

function crown({part,loop,line,oval},rig,{sheet,plume,comb,sweep}){
  // The opening at the temple comes down to a short, narrow sideburn.
  // Ease into the underlying surface at the hairline and at the ear.
  sheet(part,shade,94,23,(u,t)=>{
    const a=u*2*PI,s=Math.acos(cos(a));
    const rim=Math.max(18.1,54.17+2.93*sin(4.77*s)-15.74*smooth((s-.67)/.57)
      -8.92*Math.exp(-(((s-1.104)/.109)**2))-25.7*smooth((s-1.47)/1.07));
    const y=mix(rim+.54*cos(31*a),70.84,sin(PI*.5*t**1.36));
    const top=smooth((y-57)/10.7),dome=Math.sqrt(Math.max(.00002,1-((y-38)/32.87)**2));
    const r=mix(Math.min(32,rig.radius(a,y)),31*dome,top);
    const d=r-.59+smooth((y-rim)/2.63)*(1.32+2.13*smooth((y-34)/18))*dome;
    return [-1.6+d*cos(a),y,d*sin(a),4*u,t,2.25,.53+.14*sin(15*a+.57*t)];
  });

  // The roots meet in a narrow central parting. Both sides sweep
  // back over the ears before joining the longer locks below.
  for(const s of [-1,1]){
    const lock=(ink,keys,up=[.49,.63,.71],size=12,type=2.25,threads=1)=>
      comb(part,ink,keys.map(([x,y,z,w,d,r=0])=>[x,y,s*z,w,d,r*s]),[up[0],up[1],s*up[2]],size,type,threads);
    const roots=u=>{
      const a=sin(PI*u),b=sin(2.67*u),x=24.63-47.17*u,y=54.94+20.35*b;
      const riser=1-smooth((u-.14)/.34);
      const seam=1.87*smooth((u-.08)/.24)*(1-smooth((u-.84)/.19));
      const crest=[[x+(2.19+2.63*a)*riser,y+.94*a+seam,0],
        [x+1.57-.94*u+(1.41+2.68*a)*riser,y+2.35+.47*seam,2.56],
        [x+2.86-4.77*u+2.13*a*riser,y+6.01-2.81*u,7.17+2.87*a],[x+1.11-5.82*u,y+5.85-5.37*u-1.23*a,13.59-3.87*u+6.34*a],
        [22.83-51.36*u,55.16+16.78*b-3.94*u,21.46-7.92*u+8.65*a],
        [17.83-47.11*u,47.68+14.53*b-4.83*u,27.57-10.81*u+8.67*a],
        [10.73-39.21*u,42.01+9.73*b-4*u,31.27-11.21*u+7.76*a],
        [1.37-28.97*u,36.52+5.72*a-5.38*u,33.41-11.41*u+6.87*a],
        [-8.11-20.31*u,29.15+3.21*a-5.64*u,32.77-11.41*u+6.37*a],
        [-17-13.62*u,18+1.87*a-7*u,29.93-11.02*u+5.11*a]];
      return new T.CatmullRomCurve3(crest.map(p=>new T.Vector3(...p)));
    };
    const cols=116,rows=39;
    const paths=Array.from({length:cols+1},(_,j)=>roots(j/cols));
    const crownPoint=(u,t,path,r=0)=>{
      const p=path.getPoint(t);
      const part=.51*cos(11*u)+.23*sin(37*u-.47);
      const angle=22*u+.46*sin(8*t-7*u+s)+.71*cos(7*u+3*t+s);
      const ridge=.61*sin(angle)+.32*cos(39*u-12*t+s)+.19*cos(63*u+8*t-2*s);
      const curl=.61*sin(7*u+4*t+1.83*s);
      const roll=smooth(t/.18)*(1-smooth((t-.81)/.19));
      const lift=(ridge+curl)*roll+r;
      p.x+=lift*(.91-1.87*u)*(1-.61*t);
      p.y+=lift*(.59+.65*sin(PI*u))*(1-.68*t);
      p.z=s*(p.z+lift*smooth(t/.36))+part*(1-t);
      return [p.x,p.y,p.z,u*2,t,2.25,(.81+.19*ridge+.09*curl)*(.51+.49*smooth(t/.136))];
    };
    sheet(part,chestnut,cols,rows,(u,t,i)=>crownPoint(u,t,paths[i]),s>0,false);
    // Narrow strands arch out of the same swept surface and rejoin it.
    for(let i=0;i<18;i++){
      const u=.037+.054*i+.011*sin(11*i+s),path=roots(u);
      const line=Array.from({length:28},(_,j)=>{
        const h=j/27,t=(.09+.08*sin(i*3+s))+.76*h;
        return crownPoint(u,t,path,-1.23+(1.95+.74*sin(i*7.4+s))*sin(PI*h)).slice(0,3);
      });
      const w=i%3?.151:.331;
      sweep(part,[russet,oak,'#82452d',chestnut][i%4],line,w,w*.71,
        {up:[1-u*2,.74,s*.56],type:2.25,sections:4,steps:26,root:.05,tip:.04});
    }
    // A few wisps turn down at the temple, ahead of the ear.
    for(let j=0;j<8;j++){
      const a=j/7,b=sin(7.16*j);
      lock(j%3?oak:chestnut,[[17.84,47.71,21.83,.13,.09],[15.91-3*a,41.38,24.48,1.55,.96],
        [12.86-4.88*a,36.21,26.03,1.76,1.23],[10.23-5.15*a,31.17,26.91,1.66,1.02],
        [9.31-4.11*a,26.77+b,26.18,1.32,.83],[8.98-2.44*a,21.64+3.16*b,25.97,.035,.02]],
        [.41,0,1],6,2.25,0);
    }
    lock(oak,[[24,54,.15,.79,.42],[24.3,58,6.38,3.87,2.49],[22.17,57.91,13.66,5.72,3.09],
      [20.11,52.91,20.89,6.17,3.53],[16.17,44.23,24.57,5.42,3.39],
      [9.8,39.76,29.79,4.49,2.53],[-2.32,35.32,32.61,3.42,1.93],[-14.52,27,32.21,.36,.19]], [1,.58,.3],14,2.25,2);
    for(let j=0;j<5;j++){
      const h=sin(j*2.42);
      const path=[[24.9,53.96+.32*j,.71+j*.96],[25.52,56.5+.66*j,6.34+.76*j],
        [23.89,55.14+.84*j,13.72+.49*j],[21.8,49.6+.83*j,19.19+.81*j],
        [15.9+.59*h,42.36+.75*j,25.32+.51*j],[9.4,36+.73*j,28.48+.76*j],
        [-1.36+h,33.51+.71*j,31.11+.81*j],[-10,28.48,32.2+j*.42]];
      sweep(part,j%2?russet:oak,path.map(([x,y,z])=>[x,y,s*z]),.23,.16,{up:[1,0,.33*s],type:2.25,steps:21,sections:5});
    }
    // A single continuous temple wave carries the streak.
    if(s>0){
      const fall=[[24,55.47,1.51,.16,.13],[26.19,59.71,6.29,.92,.54],
        [25.11,60.39,13.27,1.56,.94],[23.01,56.92,20.13,2.28,1.21],[19.23,48.48,25.71,2.97,1.55],
        [13.38,42.24,30.17,2.74,1.52],[4.93,37.28,35.43,2.62,1.23],[-2.42,32.11,37.89,2.27,1.17],
        [-7.74,25.09,39.19,2.21,1.16],[-10.72,14.36,40.38,1.82,.93],[-15.24,3.52,43.86,1.33,.72],
        [-20.67,-5.63,47.13,.74,.52],[-30.93,-16.42,49.18,.12,.04]];
      lock(oak,fall.map(([x,y,z,w,d])=>[x-.83,y-.26,z-.48,1.81*w,1.99*d]),
        [1,.26,.59],19,2.15,0);
    }
  }
  line('#695763',.62,[-2,18.88,-28.2],[-2.09,17.16,-29.8],[-2.49,16.2,-30.31]);
  oval('#e5dce1',-2.47,16.71,-30.22,.89,.91,1.04);
  for(const [c,r,x,y,z] of [['#261625',.73,-2.44,12.53,-30.25],['#b5c5d6',.62,-2.23,12.65,-30.49],['#fdf3d7',.18,-1.95,12.91,-30.74]])
    loop(c,x,y,z,3.56,r,-1.04,.13);
}

// The curtain travels with the crown above the ears, with the
// shoulders below the collar. Reconstruct every pose from rest so
// a replay, hard cut or reduced-motion hold cannot accumulate lag.
function drape(head,hair,rig,sway){
  const {position,normal}=hair.geometry.attributes;
  const a=position.array,b=normal.array;
  // Reduce the height above the parting, retaining the full width at
  // the temples. Carry the inverse slope into the surface normals.
  const v=new T.Vector3();
  for(let i=0;i<a.length;i+=3){
    const d=a[i+1]-53;
    if(d<=0)continue;
    a[i+1]-=.31*(d<4?d*d/8:d-2);
    v.fromArray(b,i);v.y/=1-.31*Math.min(d*.25,1);v.normalize().toArray(b,i);
  }
  const from=a.slice(),norm=b.slice(),links=[];
  const {x:sx,y:sy,z:sz}=head.scale;
  // Read one point on the centre back of the moving shirt. As he leans
  // into the throw the waist moves back relative to the shoulders.
  const cloth=head.parent?.geometry?.attributes.position;
  let back=-1,depth=Infinity;
  if(cloth)for(let i=0;i<cloth.count;i++){
    const y=cloth.getY(i),z=cloth.getZ(i),x=cloth.getX(i);
    if(y< -82&&y> -96&&Math.abs(z)<3&&x<depth){back=i;depth=x;}
  }
  let lo=a.length,hi=0;
  for(let i=0;i<a.length;i+=3){
    const x=a[i],y=a[i+1],z=a[i+2];
    if(y>=44||x>=-7)continue;
    const w=smooth((44-y)/61)*smooth((-7-x)/13);
    const wave=smooth((8-y)/148)*(.84+.16*sin(.078*z));
    const belt=smooth((-33-y)/93)*(1-.84*smooth((Math.abs(z)-22)/49));
    from[i]-=2.23*smooth((-6-y)/22)+smooth((-31-y)/59)*(3.71+2.04*smooth((Math.abs(z)-51)/21));
    from[i]*=sx;from[i+1]*=sy;from[i+2]*=sz;
    norm[i]/=sx;norm[i+1]/=sy;norm[i+2]/=sz;
    links.push(i,w,wave,belt);
    lo=Math.min(lo,i);hi=i;
  }
  for(const attr of [position,normal])attr.setUsage(T.DynamicDrawUsage);
  const inv=new T.Quaternion(),hip=new T.Vector3(),offset=new T.Vector3();
  const nape=rig.nape,weights=new Float32Array(links);
  const ix=1/sx,iy=1/sy,iz=1/sz;
  rig.nape=()=>{
    nape();
    inv.copy(head.quaternion).invert();
    offset.set(.23*sway.x,.28*sway.y,.73*sway.z).applyQuaternion(inv);
    hip.set(back<0?0:Math.min(0,cloth.getX(back)-depth)*1.14,0,0).applyQuaternion(inv);
    // A normalised linear blend from identity to the shoulder frame.
    // Rotate point and normal together using the same coefficients.
    const sign=inv.w<0?-1:1;
    const qx=sign*inv.x,qy=sign*inv.y,qz=sign*inv.z,qw=sign*inv.w-1;
    for(let j=0;j<weights.length;j+=4){
      const i=weights[j],w=weights[j+1],wave=weights[j+2],belt=weights[j+3];
      const x=qx*w,y=qy*w,z=qz*w,k=1+qw*w,r=2/(1+2*qw*w*(1-w));
      const xx=1-r*(y*y+z*z),xy=r*(x*y-z*k),xz=r*(x*z+y*k);
      const yx=r*(x*y+z*k),yy=1-r*(x*x+z*z),yz=r*(y*z-x*k);
      const zx=r*(x*z-y*k),zy=r*(y*z+x*k),zz=1-r*(x*x+y*y);
      const px=from[i],py=from[i+1],pz=from[i+2];
      a[i]=(xx*px+xy*py+xz*pz+offset.x*wave+hip.x*belt)*ix;
      a[i+1]=(yx*px+yy*py+yz*pz+offset.y*wave+hip.y*belt)*iy;
      a[i+2]=(zx*px+zy*py+zz*pz+offset.z*wave+hip.z*belt)*iz;
      const nx=norm[i],ny=norm[i+1],nz=norm[i+2];
      const dx=(xx*nx+xy*ny+xz*nz)*sx,dy=(yx*nx+yy*ny+yz*nz)*sy,dz=(zx*nx+zy*ny+zz*nz)*sz;
      const length=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
      b[i]=dx/length;b[i+1]=dy/length;b[i+2]=dz/length;
    }
    for(const attr of [position,normal]){
      attr.clearUpdateRanges();
      attr.addUpdateRange(lo,hi-lo+3);attr.needsUpdate=true;
    }
  };
}

export function roadie(p,parts,rig,tools){
  const {part}=parts,{plume,comb,sweep}=tools;
  crown(parts,rig,tools);
  beard(part,rig,tools);
  // Long tapered locks overlap across the spine. Open the silhouette
  // above the shoulder and separate again as the tips reach the belt.
  for(let j=-7;j<=7;j++){
    const f=j/7,u=Math.abs(f),a=sin(j*4.93),b=cos(7.84*j);
    const length=141+12.44*a-6*u*u;
    const path=[[-6,70,12*f,2.2,1],[-18+8*u,63.45,21*f,8.43,6.34],
      [-30+15*u*u,46+2*b,30.81*f+a,8.23,7.67],[-34+16*u*u,24+2*a,33.48*f+1.39*b,8.7,7.69],
      [-35+15*u*u,7,37.74*f+1.4*a,9.13,7.19],[-41+13*u*u,-11,44.61*f+1.3*b,9.49,7.19],
      [-52+12*u*u+1.81*b,-32+3*b,60.11*f+2.4*a,10.67,7.4],[-57+11*u*u+1.71*a,-52+6*a,71*f+3.3*b,11.31,7.89],
      [-56+9*u*u+1.39*a,-73,77*f+2*a,11.51,8.34],[-54+9*u*u+2.14*b,-96,77*f+3*b,10.38,7.26],
      [-54+8*u*u+3*a,-111,76*f+2*a,8.17,6.19],[-52+7*u*u+3.36*b,-length+12,73*f+b,4.52,3.51],
      [-49+4*u*u+2*a,-length,70*f+4*a,.06,.04]];
    const up=[-1,.24,.5*f],ink=[oak,chestnut,shade,'#492318','#341917'][(j+8)%5];
    comb(part,ink,path,up,11,2.25,2);
    if(j%2===0){
      const line=path.slice(1).map(([x,y,z,w,d],i,ps)=>{
        const edge=Math.sin(PI*i/(ps.length-1));
        return [x-7.7*edge,y-.61*i,z+5.93*sin(j*1.81+i*.66),.11+2.44*edge,.09+1.29*edge];
      });
      plume(part,j%4?russet:chestnut,line,up,7,2.25);
    }
  }
  // Split off a few fine, loose strands around the silhouette.
  for(const s of [-1,1])for(let i=0;i<9;i++){
    const a=sin(3.71*i+s),b=cos(5.16*i-2*s),u=i/8;
    const path=[[-14,42,26],[-19+2*a,32,36+3*b],[-17-8*u,18+2*b,39.89+3.3*a],
      [-22-11*u,5+3*a,44+4*b],[-29-11*u,-12+8*b,53+4*a],[-39-9*u,-34+8*a,71+3*b],
      [-45-8*u,-54+8*b,82+4*a],[-47-8*u,-81+5*a,88+5*b],[-47-9*u,-98+9*b,86+4*a],
      [-49-6*u,-117+8*a,82+4*b],[-53,-132+4*b,75+6*a]];
    sweep(part,[oak,chestnut,russet][i%3],path.map(([x,y,z])=>[x,y,s*z]),.24+.21*u,.29,
      {up:[1,.07,s*.52],type:2.25,steps:34,sections:5,root:.02,tip:.02,taper:1.2});
  }
  rig.drape=(head,hair)=>{
    hair.material.defines.PORTRAIT_HAIR=1;
    hair.material.defines.ROADIE_HAIR=1;
    drape(head,hair,rig,p.sway);
  };
}
