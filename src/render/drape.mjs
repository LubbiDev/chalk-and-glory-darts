// Pose-space cloth correctives. The joint and the fingertips are solved
// first. Move the seam, underlying chest and bias folds together, leaving
// all the original hand and flight anchors alone.
import * as T from '../../vendor/three/three.module.min.mjs?v=124';
const {abs,sin,cos}=Math;
function ramp(t){return t<0?0:t>1?1:t*t*(3-2*t);}
const g=(x,w)=>Math.exp(-((x/w)**2));

export function shoulder(upper,fit,side,spread=1,cuff=0){
  const body=upper.parent;
  const {position:pos,normal}=body.geometry.attributes;
  const motion=new T.Vector3(),axis=new T.Vector3();
  const weights=[];
  // The rest weights are shared by the top cloth, its rolled edges, seam
  // tape and any pocket sewn onto it. A diagonal dart bunches when the
  // shoulder travels forward and smooths as the arm comes back down.
  const start=fit.shoulder*.39,span=fit.shoulder*.451;
  // A pair of bias folds cross the upper front. The longer of the two
  // reaches back to the waist when the arm is raised. Solve the slope
  // once so the normal follows the printed panel.
  function pulls(x,y,w){
    if(x< -3){
      // Pull the back panel towards a raised elbow. The blade takes
      // the tension over the top fold, leaving a smaller one below.
      const d=w-.71*fit.shoulder;
      const high=y+19.91-(.84+.13*side)*d+.012*d*d;
      const low=y+32.61-.42*d+.004*d*d+3*side;
      const span=g(d,fit.shoulder*.31)*ramp((-x-3)/13)*ramp((w-start)/12)*ramp((y+57)/13);
      const crease=g(high+1.93,5.27)-.66*g(high-2.41,4.16);
      const slack=g(low+1.23,5.84)-.72*g(low-1.41,3.71);
      return -span*((fit.athletic?1.41:fit.heavy?1.09:1.25)*crease+.93*slack);
    }
    if(x<=8)return 0;
    const d=w-.7*fit.shoulder;
    const bias=y+35-.92*d+.011*d*d;
    const pleat=y+47-1.33*d+.011*d*d;
    const mask=g(d,fit.shoulder*.31)*ramp((x-8)/19)*ramp((w-start)/9);
    // A thick cotton jersey takes a wider crease. Spread the pull
    // over several rows so it holds its silhouette as the elbow lifts.
    const top=1.58*g((bias+2.4)/spread,5.18)-1.36*g((bias-1.79)/spread,3.19);
    const low=1.82*g((pleat+3)/spread,5.62)-1.37*g((pleat-1.74)/spread,3.92);
    // Carry a diagonal pull from the front of the armhole towards
    // the collar. Stop before the neck, placket and shoulder seam.
    const press=y+13.71+.59*d-.018*d*d;
    const crest=g(press+2.68,5.71)-.79*g(press-1.82,3.68);
    const fold=(fit.athletic?1.47:fit.heavy?1.06:1.23)*g(y+13.41,15.41)*crest;
    const pull=g(y+34,25)*top+g(y+46,24)*ramp((y+69)/9)*low+fold;
    if(!fit.easyFront||y>=-10)return mask*pull;
    // The looser panel turns in one soft fold inside the armhole.
    // Keep the seam at the shoulder and the pressure at the cuff.
    const lift=g(bias+3.6,7.14)-.66*g(bias-2.66,4.86);
    const tuck=g(pleat+4.8,7.36)-.54*g(pleat-2.74,5.72);
    const wide=ramp((y+69)/17)*(1.21*lift+.82*tuck*g(d-4,11.3));
    return mask*(pull+(wide-pull)*ramp((-y-10)/14));
  }
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),h=pos.getY(i),z=pos.getZ(i),w=z*side;
    if(h< -69||w<=start)continue;
    const top=ramp((h+64)/56)*ramp((w-start)/span);
    const support=ramp((w-start)/span)*g(h+5,25);
    const nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i);
    if(fit.studio){
      const dx=h+36-(w-28)*.86;
      const chest=g(w-32,9.6)*g(h+32,26)*ramp((x-7)/19);
      const bias=chest*(g(dx,4.8)-.78*g(dx-4.7,3.11)+.6*g(dx+13,4.4)-.51*g(dx+8,3.6));
      weights.push(i,x,h,z,top,bias,support,nx,ny,nz,0,0);
    }else{
      // Across the two front folds, a narrow slope makes each row
      // catch its own glint. Average the normal over the width of a
      // crease, tapering back to the fine seam at the shoulder.
      const half=x>8?.5+5*ramp((-h-9)/16):.5;
      const dh=(pulls(x,h+half,w)-pulls(x,h-half,w))/(2*half);
      const dw=(pulls(x,h,w+half)-pulls(x,h,w-half))/(2*half);
      weights.push(i,x,h,z,top,pulls(x,h,w),support,nx,ny,nz,dh,dw);
    }
  }
  const cloth=new Float32Array(weights);
  pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
  function vector(){
    axis.set(1,0,0).applyQuaternion(upper.quaternion);
    const up=ramp((axis.y+.993)/1.29);
    const out=ramp((axis.x+.127)/1.031);
    const shrug=(upper.position.y+1)*.57;
    return motion.set(3.83*out-.8*up,up*4.76+out*1.14+shrug,
      side*(-1.16*out+.56*up));
  }
  function press(lumbar=false){
    const {x:move,y:lift,z:slide}=vector();
    const strain=.177*move+.108*lift;
    const stretch=fit.studio?strain:.31+.99*strain;
    const pressure=cuff?(cuff>42?10.6:12.62)*ramp((axis.x-.39)/.29):0;
    const clear=17.41*fit.sleeve;
    for(let j=0;j<cloth.length;j+=12){
      const i=cloth[j],low=lumbar&&cloth[j+2]< -1;
      // The pelvis pass has just reset the lower half in player rigs.
      // The studio actors always start from their rest coordinates.
      const x=low?pos.getX(i):cloth[j+1],y=low?pos.getY(i):cloth[j+2],z=low?pos.getZ(i):cloth[j+3];
      const w=cloth[j+4],wrinkle=cloth[j+5]*stretch;
      pos.setXYZ(i,x+move*w+wrinkle,y+lift*w+(fit.studio?0:.28*wrinkle),z+slide*w+side*wrinkle*.24);
      const nx=low?normal.getX(i):cloth[j+7];
      const ny=low?normal.getY(i):cloth[j+8],nz=low?normal.getZ(i):cloth[j+9];
      const roll=(nx*move+ny*lift+nz*slide)*cloth[j+6];
      const slope=stretch*(nx+.24*side*nz);
      normal.setXYZ(i,nx,ny-.014*roll-slope*cloth[j+10],nz-side*(.043*roll+slope*cloth[j+11]));
      // When a fuller chest meets the inside of the raised sleeve,
      // the jersey gives under the arm. Carry the printed panel,
      // pocket and piping together. Stay clear of the collar and hip.
      if(pressure&&x>9&&y<9&&y>-54){
        const X=pos.getX(i),Y=pos.getY(i)-upper.position.y,Z=pos.getZ(i)-upper.position.z;
        const along=X*axis.x+Y*axis.y+Z*axis.z;
        const dy=Y-along*axis.y,dz=Z-along*axis.z,dx=X-along*axis.x;
        const r=Math.sqrt(dx*dx+dy*dy+dz*dz);
        const u=(clear+9.6-r)/16;
        if(u<=0)continue;
        const load=pressure*ramp((9-y)/13)*ramp((y+54)/16)*ramp((x-9)/12)*ramp((along-cuff+24)/18);
        const shift=load*ramp(u);
        // Roll the normal with the radial slope of the fold.
        const angle=u<1?-.375*u*(1-u)*load*(.91*nx+.41*nz)/r:0;
        pos.setX(i,X-.91*shift);
        pos.setZ(i,pos.getZ(i)-.41*shift);
        normal.setY(i,normal.getY(i)+angle*dy);
        normal.setZ(i,normal.getZ(i)+angle*dz);
      }
    }
    pos.needsUpdate=normal.needsUpdate=true;
  }
  (body.userData.shoulderCloth??=[]).push(press);
  return {press,vector};
}

// Store the resting shape and the change under tension. Arm elevation
// drives the shirt cap, while elbow flexion controls the lower sleeve.
// Both are evaluated from the pose, including on a reverse seek.
export function creaseField(x,cs,sn,which,side){
  const roll=(u,t,h)=>g(u,t)-.86*g(u-h*t,t*.676);
  if(!which){
    if(x>52){
      const hinge=roll(x-66.71+9.24*cs+5.16*sn*side,4.54,1.18);
      const elbow=roll(x-79.41+6.53*cs-5.67*sn*side,4.12,-1.15);
      const blend=ramp((x-52)/6);
      return [.018*hinge*blend,(.056*hinge+.043*elbow)*blend];
    }
    // A relaxed sleeve hangs in a long bias fold on the front. As the
    // shoulder comes up a compression crease runs across it towards the pit.
    const lateral=sn*side;
    const fan=(lateral+.08-.017*x)*16;
    const hang=.072*roll(fan,5.29,-1.21)*ramp(.22+.81*cs)
      +.051*roll(fan+8.84-.11*x,4.16,-1.32)*ramp(.19+.93*cs)
      +.059*roll(x-29+11.36*cs-4.28*lateral,4.91,-1.11)*ramp(.72-.86*lateral)
      +.031*roll(x-24.49-4.61*cs+6.28*lateral,5.16,1.16)*ramp(.5+.75*lateral);
    const line=x-20.31+11.27*cs-.74*lateral;
    const pit=ramp(.51-.88*lateral);
    const crown=ramp(.61+.74*cs);
    const high=.103*roll(line,4.37,-1.16)*(.19+.61*crown)
      +.064*roll(x-15.26-5.88*cs-3.84*lateral,3.92,1.17)*pit*crown
      +.086*roll(x-23.91-9.41*cs+.45*lateral,3.67,1.16)*pit*(1-.73*crown)
      +.061*roll(x-14.84-8.17*cs+.82*lateral,4.36,-1.17)*(1-.76*crown)
      +.071*roll(x-11.98-8.36*cs-2.19*lateral,4.89,-1.23)*ramp(.07+lateral);
    const shift=x-21.4+.92*cs*cs+7.1*lateral-9.1*cs;
    const tuck=roll(shift,4.29,-1.21)*ramp(.6+.56*cs);
    const sail=roll(x-22.8+17.64*cs+.74*lateral,6.29,1.04)*ramp(.78+.24*lateral);
    const rest=.041*tuck+.038*sail;
    const press=.057*roll(x-16.3+.67*cs+9.18*lateral,5.71,-1.24)*ramp(.6-.71*lateral)+.039*tuck;
    const blend=ramp((52-x)/13);
    return [(hang+rest)*blend,(high+press-rest-hang)*blend];
  }
  const a=cs*.83+sn*.54*side;
  const reset=sin(.106*x+.36*side);
  const diagonal=cs*8.69+sn*(3.68+2.48*reset)*side;
  const fold1=roll(x-29+diagonal,4.9,1.1);
  const fold2=roll(x-42-6.71*a+4.1*cs,4.37,-1.08);
  const fold3=roll(x-49+9.77*sn*side+3.6*cs,3.76,1.16);
  const m=1.22*g(x-43,16.71)+.24;
  if(which===1){
    // A tailoring iron leaves a long diagonal on the outside seam.
    // Interrupt the short compression folds before they form rings.
    const outside=sn*side;
    const plane=.76*cs-.43*outside;
    const ridge=roll(x-32+15*cs-8.66*outside,6.7,1.21);
    const half=.47+.53*ramp((.63-plane)/1.37);
    const upper=1.12*fold1*half+1.37*fold2*(1-.51*outside)
      +.63*fold3*(.62+.32*cs)+.82*ridge*ramp((plane+.52)/1.21);
    const mid=roll(x-59.81-7.83*cs+5.7*a,4.76,1.19);
    const elbow=roll(x-67.34+7.4*cs-3.26*sn,3.31,1.24);
    const lower=roll(x-84.4-9.63*a+3.65*cs,5.66,-1.07);
    const outer=roll(x-95.1+9.71*a-7.1*cs,6.71,1.21);
    const compress=roll(x-64.61+11.36*cs+6.24*outside,5.69,-1.27);
    const channel=roll(x-85.32-7.58*cs-13.85*outside,6.73,1.05);
    return [.48*upper+.25*mid+.19*outer+.21*channel,upper*m
      +1.24*mid*(1-.42*plane)+1.07*elbow*(1+.57*cs)+1.36*compress*(.66+.49*outside)
      +1.42*lower*half+.48*outer*(1+.51*plane)+1.17*channel*(1-.52*cs)];
  }
  const atRoll=roll(x-53.89-2.13*cs+3.95*sn*side,3.95,-1.18);
  const pressed=1.68*fold1+1.63*fold2+1.48*fold3;
  return [.56*pressed+.88*atRoll,1.19*pressed+1.31*atRoll];
}

// Keep the belt fixed on the pelvis. The extra material above the belt
// and the diagonal pulls below it settle at different times during the
// rise. This is evaluated from the pose clock so scrubbing is reversible.
export function studioHem(body,des){
  const {position:pos,normal}=body.geometry.attributes;
  const list=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),h=pos.getY(i),z=pos.getZ(i);
    if(h>=-64||h< -191)continue;
    const a=Math.atan2(z,x);
    const taper=ramp((-h-64)/11);
    const cuff=taper*g(h+81,10.53);
    const crease=g(h+123+.286*abs(z-2),14)*ramp((x+5)/29);
    const skirt=sin(a*6.26+h*.4+.73);
    const ripple=cos(a*2.79+.31*h+1.06);
    const edge=ramp((-h-106)/41);
    list.push(i,x,h,z,cuff,skirt,crease,ripple,edge,
      normal.getX(i),normal.getY(i),normal.getZ(i),cos(a),sin(a));
  }
  const hem=new Float32Array(list);
  return (height,lean,roll,breath,t,beat,reduced)=>{
    const seated=1-ramp((height-14)/61);
    const motion=beat==='nine'&&!reduced&&!des;
    const drop=motion?g(t-.129,.066)*-2.54+g(t-.224,.046)*2.32
      -g(t-.286,.056)*1.03+g(t-.372,.061)*.57+g(t-.476,.068)*-.42:0;
    const recoil=motion?-2.14*g(t-.198,.092)+1.86*g(t-.263,.069)
      -.73*g(t-.336,.074):0;
    const sway=des?.69:1;
    const pitch=Math.min(.31,Math.max(-.18,lean))*.81;
    for(let j=0;j<hem.length;j+=14){
      const i=hem[j],x=hem[j+1],h=hem[j+2],z=hem[j+3];
      const welt=hem[j+4]*sway,fold=hem[j+5],dart=hem[j+6],bias=hem[j+7],low=hem[j+8];
      const tuck=.42*breath+roll*1.65+drop;
      const surface=welt*(.81*tuck*fold+.77*lean+bias*.32*breath);
      const strain=dart*(.89*recoil+1.53*seated+.37*roll);
      const n=surface+strain*fold,fall=(h+111)*low;
      pos.setXYZ(i,x+n*hem[j+12]-fall*(.63*seated+pitch),
        h+welt*(tuck+.46*bias*tuck)+strain*bias-low*x*pitch,
        z+n*hem[j+13]-.12*fall*roll);
      const pull=hem[j+9]*hem[j+12]+hem[j+11]*hem[j+13];
      const ridge=welt*(.31*tuck*bias-.12*breath*fold)-strain*.25*bias;
      normal.setXYZ(i,hem[j+9]+low*hem[j+10]*pitch,
        hem[j+10]-pull*ridge-low*hem[j+9]*pitch,hem[j+11]-.069*n*fold);
    }
    normal.needsUpdate=pos.needsUpdate=true;
  };
}
