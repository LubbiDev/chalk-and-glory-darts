// Pose-space cloth correctives. The joint and the fingertips are solved
// first. Move the seam, underlying chest and bias folds together, leaving
// all the original hand and flight anchors alone.
import * as T from '../../vendor/three/three.module.min.mjs?v=160';
const {abs,sin,cos}=Math;
function ramp(t){return t<0?0:t>1?1:t*t*(3-2*t);}
const g=(x,w)=>Math.exp(-((x/w)**2));

export function shoulder(upper,fit,side,spread=1,cuff=0){
  const body=upper.parent;
  const {position:pos,normal}=body.geometry.attributes;
  const motion=new T.Vector3(),axis=new T.Vector3();
  const weights=[],pins=[],roll=[],carried=[];
  const holes=fit.armholes;
  // When Ronnie folds his arms, the heel of his hand tucks in the
  // front panel. The leather cuff takes up the slack just below.
  const palm=side<0&&fit.foldArms?[]:null;
  function tuck(y,z){
    const heel=7.7*g(y+49-.16*(z-18),14.8)*g(z-18,25);
    const wrist=3.6*g(y+61,13.6)*g(z+3,31);
    return (heel+wrist)*ramp((-y-19)/19)*ramp((y+91)/17);
  }

  // The rest weights are shared by the top cloth, its rolled edges, seam
  // tape and any pocket sewn onto it. A diagonal dart bunches when the
  // shoulder travels forward and smooths as the arm comes back down.
  const start=fit.shoulder*.39,span=fit.shoulder*.451;
  const base=fit.shoulder*.213,neck=fit.shoulder*.381;
  const tape=fit.shoulder*.17;
  const finish=body.geometry.attributes.finish;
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
    // The bias runs in opposite directions on either side of the
    // opening. The throwing sleeve pulls the front up. The jersey
    // trapped beneath the other elbow turns down over the ribs.
    const lead=side>0,thick=fit.heavy||spread>1;
    const upper=lead?y+31.6-.76*d+.0042*d*d:y+25.94+.49*d+.0087*d*d;
    const lower=upper+(lead?11.81-.15*d:9.71+.29*d);
    const fall=lead?32.17:25.68;
    const wide=thick?1.24:fit.athletic?1.08:1;
    // On the resting side the elbow pins two short gathers against
    // the printed front. They fan open as they turn under the sleeve.
    const pitch=(q,k)=>lead?g(q+3.14*wide,5.31*wide)-k*g(q-1.58*wide,3.42*wide):
      g(q-2.06*wide,5.25*wide)-k*g(q+1.39*wide,3.48*wide);
    const high=lead?0:.51*pitch(y+16.4+.17*d,.65)*g(y+18.63,11.6);
    const pullUp=pitch(upper,.93)+.84*pitch(lower,.83)+high;
    const held=g(d+6,fit.shoulder*.43)*g(y+fall,28.2);
    const front=held*ramp((x-7)/16)*ramp((w-tape)/11.62)*ramp((-y-6)/13)*ramp((y+63)/18);
    const printed=fit.foldArms&&lead?1-.97*g(w-21,16)*g(y+16.4,17.1):1;
    const drape=front*pullUp*printed*(lead?(thick?2.09:1.54):thick?2.81:2.52);
    const bias=y+35-.92*d+.011*d*d;
    const pleat=y+47-1.33*d+.011*d*d;
    const mask=g(d,fit.shoulder*.42)*ramp((x-8)/16)*ramp((w-start)/9);
    // A thick cotton jersey takes a wider crease. Spread the pull
    // over several rows so it holds its silhouette as the elbow lifts.
    const top=1.58*g((bias+2.4)/spread,5.18)-1.36*g((bias-1.79)/spread,3.19);
    const low=1.82*g((pleat+3)/spread,5.62)-1.37*g((pleat-1.74)/spread,3.92);
    // Carry a diagonal pull from the front of the armhole towards
    // the collar. Stop before the neck, placket and shoulder seam.
    const press=y+13.71+.39*d-.013*d*d;
    const crest=g(press+3.31,7.63)-.67*g(press-2.67,5.94);
    // A lifted elbow draws the fabric tight across the outer chest.
    // Don't leave a pointed projection at the end of a short fold.
    const tight=lead?g(d-1,fit.shoulder*.31):.36;
    const fold=(1.02-.88*tight)*g(y+13.41,15.41)*crest;
    const smooth=tight*g(y+16.3,8.9)*(fit.athletic?.84:.41)*printed;
    const ribs=y+26-.53*d;
    const bridge=g(d+3,fit.shoulder*.31)*ramp((-y-8)/9);
    const tension=bridge*(1.72*g(ribs+3.91,5.33)-1.28*g(ribs-1.72,3.84));
    const pull=1.04*g(y+34,25)*top+1.14*g(y+46,24)*ramp((y+69)/9)*low+fold-smooth+.76*tension;
    const release=1-(lead?.48:.79)*held*printed;
    // The looser panel turns in one soft fold inside the armhole.
    // Keep the seam at the shoulder and the pressure at the cuff.
    let biasCut=pull;
    if(fit.easyFront&&y< -10){
      const lift=g(bias+3.6,7.14)-.66*g(bias-2.66,4.86);
      const tuck=g(pleat+4.8,7.36)-.54*g(pleat-2.74,5.72);
      const loose=ramp((y+69)/17)*(1.21*lift+.82*tuck*g(d-4,11.3));
      biasCut+=(loose-pull)*ramp((-y-10)/14);
    }
    let gathers=drape+release*mask*biasCut;
    // A second layer of canvas damps the short creases beneath the bib.
    if(fit.apron)gathers*=1-.81*ramp((-y-20)/18)*ramp((y+76)/16);
    if(!lead){
      // Thick embroidery bridges the hollow under the badge. The
      // heavy striped knit also lies flat next to its button stand.
      const badge=fit.badge?.97*g(w-fit.badge,21.7)*g(y+20.61,18.7):0;
      const cotton=spread>1?.93*g(w-17,19.7)*g(y+21.6,16.1):0;
      return gathers*(1-badge-cotton);
    }
    // Across the stretched front the three small gathers flatten
    // into one wider pull from the bottom of the armhole.
    const taut=g(d-.113*fit.shoulder,fit.shoulder*.32)*g(y+30.13,17.7)*ramp((x-8)/13)*ramp((w-tape)/12);
    const sweep=.57*g(y+21.6-.41*d,11.5)-.11*g(y+36.6-.43*d,7.7);
    return gathers+.83*taut*(sweep-gathers);
  }
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),h=pos.getY(i),z=pos.getZ(i),w=z*side;
    const ring=holes?.points[i-holes.start];
    const release=ring?ramp(ring[2]/.27):1;
    if(palm&&x>5&&h< -19&&h> -91){
      const k=release*ramp((x-5)/23);
      palm.push(i,k*tuck(h,z),k*(tuck(h+1,z)-tuck(h-1,z))*.5,k*(tuck(h,z+1)-tuck(h,z-1))*.5);
    }
    if(h< -69||w<0||w===0&&side<0)continue;
    const collar=fit.collar&&release&&h>7&&h<33&&x*x+z*z<(fit.neck+14)**2&&finish.getZ(i)>-1.5;
    if(w<=tape&&!collar)continue;
    // The outer collar point rides up with the clavicle. Leave its
    // inner roll, the neck and skin free to move with the head.
    const yoke=holes&&h> -13&&h<23&&finish.getZ(i)>-1.5?
      ramp((w-base)/neck)*g(h-6,10.87)*ramp((h+13)/8)*ramp((23-h)/6):0;
    const front=!fit.studio&&x>8&&h< -6&&h> -63;
    const arm=w>tape&&(w>start||yoke||front);
    if(collar){
      const r=Math.sqrt(x*x+z*z),side=Math.max(0,(r-fit.neck-2)/12);
      const edge=release*(1-ramp(side)),t=(h-7)/19,margin=Math.max(0,1.21-t);
      const fall=t*t*(2-t),bow=7.49*t*t*margin*margin;
      const dh=t*(4-3*t)/19,db=14.98*t*margin*(1.21-2*t)/19;
      const fade=side>0?-.5*release*side*(1-side)/r:0;
      if(arm)carried.push(roll.length);
      roll.push(i,x,h,z,normal.getX(i),normal.getY(i),normal.getZ(i),
        edge,fall,bow,dh,db,fade);
    }
    if(!arm)continue;
    const slope=ramp((w-start)/span);
    const top=ramp((h+64)/56)*slope+.41*yoke*(1-slope);
    const support=slope*g(h+5,25)+.46*yoke*(1-slope);
    const nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i);
    if(!release){
      pins.push(i,x,h,z,top);
      continue;
    }
    if(fit.studio){
      const dx=h+36-(w-28)*.86;
      const chest=g(w-32,9.6)*g(h+32,26)*ramp((x-7)/19);
      const bias=chest*(g(dx,4.8)-.78*g(dx-4.7,3.11)+.6*g(dx+13,4.4)-.51*g(dx+8,3.6));
      weights.push(i,x,h,z,top,bias,support,nx,ny,nz,0,0,1);
    }else{
      // Across the two front folds, a narrow slope makes each row
      // catch its own glint. Average the normal over the width of a
      // crease, tapering back to the fine seam at the shoulder.
      const half=x>8?.5+(side>0?2.9:1.91)*ramp((-h-9)/16):.5;
      const dh=(pulls(x,h+half,w)-pulls(x,h-half,w))/(2*half);
      const dw=(pulls(x,h,w+half)-pulls(x,h,w-half))/(2*half);
      weights.push(i,x,h,z,top,pulls(x,h,w),support,nx,ny,nz,dh,dw,release);
    }
  }
  const cloth=new Float32Array(weights);
  const band=new Float32Array(roll),up=new T.Vector3();
  const depth=ramp((33.1-fit.chin)/1.59);
  // The back of the stand keeps its shape. The folded edge at the
  // front gives under a lowered jaw and turns out over the shoulder.
  // Move the stand, binding, leaf and tucked lining by the same field.
  function settle(head){
    up.set(0,1,0).applyQuaternion(head);
    const turn=1.23*ramp((abs(head.y)-.19)/.34);
    for(let j=0;j<band.length;j+=13){
      const i=band[j],x=band[j+1],y=band[j+2],z=band[j+3];
      const nx=band[j+4],ny=band[j+5],nz=band[j+6];
      const edge=band[j+7],fall=band[j+8],bow=band[j+9];
      // Round the onset so the highlight can travel over the turn.
      const load=up.x*x+up.z*z+.37;
      const slope=Math.min(1,Math.max(0,.5*load));
      const pressure=slope*(load-slope);
      const loadY=.27+1.13*depth+turn+.89*pressure;
      const stop=Math.min(1,Math.max(0,.5*(loadY-9.11)));
      const drop=loadY-stop*(loadY-9.11-stop);
      const out=.052+.041*depth+.009*pressure;
      const flex=.011*pressure;
      const spread=fall*out+bow*flex;
      const k=1+edge*spread;
      pos.setXYZ(i,x*k,y-edge*fall*drop,z*k);
      const radial=nx*x+nz*z;
      const pitch=edge*slope*(fall*(1-stop)*.89*ny-(.009*fall+.011*bow)*radial);
      const lift=edge*(band[j+10]*(ny*drop-out*radial)-band[j+11]*flex*radial);
      const rim=band[j+12]*(ny*drop*fall-spread*radial);
      normal.setXYZ(i,nx+pitch*up.x+rim*x,ny+lift,nz+pitch*up.z+rim*z);
    }
    pos.needsUpdate=normal.needsUpdate=true;
  }
  if(band.length)fit.collar.push(settle);
  pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
  function vector(){
    axis.set(1,0,0).applyQuaternion(upper.quaternion);
    const up=ramp((axis.y+.993)/1.29);
    const out=ramp((axis.x+.127)/1.031);
    const shrug=(upper.position.y+1)*.57;
    motion.set(3.83*out-.8*up,up*4.76+out*1.14+shrug,
      side*(-1.16*out+.56*up));
    // The arm and waist passes run in the opposite order on a
    // celebration. Both start the seam at the same shoulder pose,
    // independent of the previous frame, even on a reverse seek.
    for(let j=0;j<pins.length;j+=5){
      const t=pins[j+4];
      pos.setXYZ(pins[j],pins[j+1]+motion.x*t,pins[j+2]+motion.y*t,pins[j+3]+motion.z*t);
    }
    return motion;
  }
  function press(lumbar=false){
    const {x:move,y:lift,z:slide}=vector();
    const strain=.177*move+.108*lift;
    const draw=fit.studio?strain:.53+.91*strain;
    const held=side<0&&!fit.studio?.91+.36*strain:draw;
    const pressure=cuff?(cuff>42?10.6:12.62)*ramp((axis.x-.39)/.29):0;
    const clear=17.41*fit.sleeve;
    for(let j=0;j<cloth.length;j+=13){
      const i=cloth[j],low=lumbar&&cloth[j+2]< -1,release=cloth[j+12];
      // The pelvis pass has just reset the lower half in player rigs.
      // The studio actors always start from their rest coordinates.
      let x=cloth[j+1],y=cloth[j+2],z=cloth[j+3];
      if(low){
        x+=release*(pos.getX(i)-x);
        y+=release*(pos.getY(i)-y);
        z+=release*(pos.getZ(i)-z);
      }
      const stretch=x>8&&y< -6?held:draw;
      const w=cloth[j+4],wrinkle=cloth[j+5]*stretch*release;
      pos.setXYZ(i,x+move*w+wrinkle,y+lift*w+(fit.studio?0:.28*wrinkle),z+slide*w+side*wrinkle*.24);
      const nx=low?normal.getX(i):cloth[j+7];
      const ny=low?normal.getY(i):cloth[j+8],nz=low?normal.getZ(i):cloth[j+9];
      const roll=(nx*move+ny*lift+nz*slide)*cloth[j+6];
      const slope=release*stretch*(nx+.24*side*nz);
      normal.setXYZ(i,nx,ny-.014*roll-slope*cloth[j+10],nz-side*(.043*roll+slope*cloth[j+11]));
      // When a fuller chest meets the inside of the raised sleeve,
      // the jersey gives under the arm. Carry the printed panel,
      // pocket and piping together. Stay clear of the collar and hip.
      if(pressure&&x>9&&y<9&&y>-54){
        const X=pos.getX(i),Y=pos.getY(i)-upper.position.y,Z=pos.getZ(i)-upper.position.z;
        const along=X*axis.x+Y*axis.y+Z*axis.z;
        const dy=Y-along*axis.y,dz=Z-along*axis.z,dx=X-along*axis.x;
        const r=Math.sqrt(dx*dx+dy*dy+dz*dz);
        // Pressure spreads as it travels down from the sleeve.
        // Keep the fitted upper chest clear of the turning neck.
        const reach=(-y+.6*(z-.5*fit.shoulder)-12)/16;
        const width=16+14*ramp(reach);
        const u=1+(clear-6.4-r)/width;
        if(u<=0)continue;
        const load=release*pressure*ramp((9-y)/13)*ramp((y+54)/16)*ramp((x-9)/12)*ramp((along-cuff+24)/18);
        const shift=load*ramp(u);
        pos.setX(i,X-.91*shift);
        pos.setZ(i,pos.getZ(i)-.41*shift);
        // Roll the normal with the radial slope of the fold.
        if(u>=1)continue;
        const angle=-6*u*(1-u)*load*(.91*nx+.41*nz)/width;
        const fall=reach>0&&reach<1?5.25*reach*(1-reach)*(1-u):0;
        normal.setY(i,normal.getY(i)+angle*(dy/r+fall));
        normal.setZ(i,normal.getZ(i)+angle*(dz/r-.6*fall));
      }
    }
    // Save the part of the collar that rides on this shoulder.
    // A second camera may settle it again without a new arm pose.
    for(const j of carried){
      const i=band[j];
      band[j+1]=pos.getX(i);band[j+2]=pos.getY(i);band[j+3]=pos.getZ(i);
      band[j+4]=normal.getX(i);band[j+5]=normal.getY(i);band[j+6]=normal.getZ(i);
    }
    if(palm&&lumbar){
      // The elbow turns in as the wrist folds across. It stays wide
      // when he raises the same hand to cup his ear.
      // Apply to the fresh pelvis pass so reverse seeks cannot accumulate.
      const cross=ramp((axis.x-.55)/.115)*ramp((axis.z+.34)/.13);
      if(cross)for(let j=0;j<palm.length;j+=4){
        const i=palm[j],scale=cross*normal.getX(i);
        pos.setX(i,pos.getX(i)-cross*palm[j+1]);
        normal.setY(i,normal.getY(i)+scale*palm[j+2]);
        normal.setZ(i,normal.getZ(i)+scale*palm[j+3]);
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
    // The short side of the raised sleeve gathers against the seam.
    // Let a shallow counterfold open over the top of the biceps.
    const gather=roll(x-19.7+11.2*lateral+4.6*cs,4.71,-1.21)*ramp(.34-.69*cs);
    const arm=roll(x-24.63-7.64*cs+6.4*lateral,5.54,1.15)*ramp(.64+.48*cs);
    const press=.057*roll(x-16.3+.67*cs+9.18*lateral,5.71,-1.24)*ramp(.6-.71*lateral)
      +.039*tuck+.064*gather+.039*arm;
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
