// Coordinates in the right hand. +X runs from wrist to fingertips,
// +Y points towards the thumb and +Z is the back of the hand.
// On each ray the three distances are rigid. On the thumb they start
// at the saddle joint, so that opposition also turns the thumbnail.
import * as T from '../../vendor/three/three.module.min.mjs?v=160';
export const digits=['index','middle','third','little','thumb'];
export const rays=[
  [22.51,9.06,.69, 8.11,5.18,4.56],
  [23.27,4.27,2.08, 8.91,5.68,4.78],
  [22.92,-.71,2.11, 8.34,5.35,4.55],
  [21.73,-5.39,1.53, 6.86,4.19,3.88],
  [8.21,7.54,-3.75, 11.18,8.04,6.47]
];
const R=Math.PI/180;
const V=()=>new T.Vector3();
const {sin,cos,tan,abs}=Math;
export function bones(i){
  const [x,y,z,a,b,c]=rays[i];
  const root=new T.Vector3(x,y,z),first=V(),last=V(),end=V();
  const along=V(),middle=V(),tip=V(),side=V(),up=V(),upper=V(),normal=V();
  const across=V(),vertical=V(),p=V(),n=V(),dir=V();
  const joints=[root,first,last,end];
  let bend,curl,roll;
  function articulate(angles){
    // Spread and base flexion set the direction of the first bone.
    // Roll picks the plane shared by the two subsequent hinge joints.
    const s=angles[0]*R,e=angles[1]*R;
    bend=angles[2]*R;curl=angles[3]*R;roll=angles[4]*R;
    along.set(cos(s)*cos(e),sin(s)*cos(e),-sin(e));
    across.set(-sin(s),cos(s),0);
    vertical.crossVectors(along,across);
    side.copy(across).multiplyScalar(cos(roll)).addScaledVector(vertical,-sin(roll));
    up.copy(vertical).multiplyScalar(cos(roll)).addScaledVector(across,sin(roll));
    middle.copy(along).multiplyScalar(cos(bend)).addScaledVector(up,-sin(bend));
    upper.copy(up).multiplyScalar(cos(bend)).addScaledVector(along,sin(bend));
    tip.copy(along).multiplyScalar(cos(bend+curl)).addScaledVector(up,-sin(bend+curl));
    normal.copy(up).multiplyScalar(cos(bend+curl)).addScaledVector(along,sin(bend+curl));
    first.copy(root).addScaledVector(along,a);
    last.copy(first).addScaledVector(middle,b);
    end.copy(last).addScaledVector(tip,c);
  }
  // Only the skin over a knuckle rounds the corner. A circular fillet
  // keeps a continuous tangent over each hinge and leaves the straight
  // portions of the underlying bones alone.
  function wrap(joint,t,u,angle,s,radius){
    const r=Math.sign(angle)*radius;
    const width=Math.min(b*.487,r*tan(angle*.5));
    if(abs(s)>=width||width<1e-5)return false;
    const phi=angle*(s/width+1)*.5;
    const size=width/tan(angle*.5);
    p.copy(joint).addScaledVector(t,size*sin(phi)-width).addScaledVector(u,size*(cos(phi)-1));
    n.copy(u).multiplyScalar(cos(phi)).addScaledVector(t,sin(phi));
    dir.copy(t).multiplyScalar(cos(phi)).addScaledVector(u,-sin(phi));
    return true;
  }
  function sample(s){
    const r=i===4?2.91:i===3?1.99:2.39;
    if(wrap(first,along,up,bend,s-a,r)||wrap(last,middle,upper,curl,s-a-b,r*.925))return;
    if(s<a){p.copy(root).addScaledVector(along,s);n.copy(up);dir.copy(along);}
    else if(s<a+b){p.copy(first).addScaledVector(middle,s-a);n.copy(upper);dir.copy(middle);}
    else{p.copy(last).addScaledVector(tip,s-a-b);n.copy(normal);dir.copy(tip);}
  }
  return {set:articulate,sample,joints,p,n,dir,side};
}
