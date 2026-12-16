// A pair of trousers is one cloth surface. Two half panels meet at the
// fly and seat, then wrap into closed tubes beyond the fork. Creases are
// built in pattern space so that movement also carries the grain of cloth.
import * as T from '../../vendor/three/three.module.min.mjs?v=160';
import {poseNormals} from './form.mjs?v=160';
import { coversBelt,sheet } from './jersey.mjs?v=160';
const {sin,cos,PI}=Math;
const sat=x=>Math.max(0,Math.min(1,x));
const fade=t=>{t=sat(t);return t*t*(3-2*t);};
const mix=(a,b,k)=>a+(b-a)*k;
const g=(x,d)=>Math.exp(-((x/d)**2));
const tint=(t,k)=>new T.Color(t).multiplyScalar(k);
const steps=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const V=(...a)=>new T.Vector3(...a);
const down=V(0,-1,0);
const up=V(0,1,0);
const leather='#1c171e',brass='#d29644',pale='#f2d19c';

// Flat fronts skim the calf. A trouser with a pleat needs more cloth below
// the pocket. A straight or flared leg hangs from the knee over the shoe.
const cuts={
  pleat:    {ease:1.09,hem:17.6,turn:9.6,rise:5.4,press:1.28,fold:.88},
  straight: {ease:1.08,hem:19.7,turn:0,  rise:3.7,press:1.16,fold:.89},
  flare:    {ease:.928,hem:22.2,turn:0,  rise:2.8,press:1.34,fold:.84},
  pencil:   {ease:.91, hem:12.6,turn:0,  rise:10.8,press:.89,fold:.76},
  taper:    {ease:1,   hem:13.8,turn:6.1,rise:7.8,press:1.05,fold:1.04},
  match:    {ease:.96, hem:13.3,turn:0,  rise:6.7,press:.74, fold:1.23}
};
const nickel='#b7c3ce',oxblood='#59232b',tan='#77412d',ink='#121724';
function outfit(cut,tone,shoe,hide,metal=brass,seam=''){
  return {cut:cuts[cut],tone,shoe,hide,metal,seam,sport:shoe==='court'||shoe==='runner'};
}
// Dress each bill as a group. Dyes stay quiet below the shirt, with
// contrasting braid reserved for the match kit and the evening suits.
const wardrobe={
  riff:          outfit('straight','#252432','oxford','#17151c',nickel),
  sid:           outfit('pleat','#1e202a','oxford',leather,brass),
  big_dave:      outfit('pleat','#3e4b55','brogue',tan),
  steady_eddie:  outfit('pleat','#55575d','loafer',oxblood),
  nervy_nigel:   outfit('taper','#303d49','oxford',tan,nickel),
  treble_hunter: outfit('pleat','#2d3a39','brogue',leather,brass,'chalk'),
  pub_shark:     outfit('pencil','#271e31','monk',oxblood,nickel,'satin'),
  sal:           outfit('flare','#26223e','loafer',leather,brass,'satin'),
  silk:          outfit('straight','#233a36','monk',oxblood,brass,'satin'),
  dot:           outfit('pleat','#1b3c46','brogue',leather,brass,'chalk'),
  flash:         outfit('match','#242330','runner','#841c27',nickel,'piping'),
  kit:           outfit('taper','#29243e','court','#1b3754',nickel),
  ice:           outfit('pencil','#202f52','court',ink,nickel,'piping'),
  gauge:         outfit('straight','#1b2e54','oxford',ink,brass,'chalk'),
  chip:          outfit('taper','#48363a','court','#6d1d24'),

  rory:          outfit('taper','#382534','runner','#78202e',brass,'piping'),
  len:           outfit('pleat','#6c6459','brogue',tan),
  mo:            outfit('pencil','#394266','loafer',ink,nickel),
  nell:          outfit('straight','#56453e','loafer',tan),
  marge:         outfit('pleat','#562b42','monk',oxblood),
  pip:           outfit('pleat','#473133','oxford',oxblood,brass,'chalk'),
  brock:         outfit('straight','#1c2d45','brogue',ink,nickel),
  ida:           outfit('taper','#274738','monk',leather),

  reg:           outfit('pencil','#22242b','monk',leather,nickel,'satin'),
  vera:          outfit('pleat','#48546a','oxford',ink,nickel),
  basil:         outfit('straight','#382531','oxford',oxblood,brass,'satin'),
  ezra:          outfit('match','#202039','court',ink,nickel),
  dino:          outfit('flare','#352046','loafer','#452042',nickel,'satin'),
  nora:          outfit('taper','#343044','runner','#352437',nickel),
  eli:           outfit('pencil','#36232e','monk',oxblood),
  pearl:         outfit('taper','#115150','loafer','#301c25',brass),

  rhea:          outfit('match','#352d31','runner','#763323',nickel,'piping'),
  frank:         outfit('flare','#3c4d61','brogue',tan,nickel),
  gus:           outfit('pleat','#32232a','brogue',leather),
  ada:           outfit('taper','#39393b','oxford',leather,nickel),
  raf:           outfit('straight','#243935','court',ink,brass,'piping'),
  pat:           outfit('pleat','#3e2733','monk',oxblood,brass,'chalk'),
  stan:          outfit('straight','#394965','oxford',leather,nickel,'chalk'),
  ivy:           outfit('flare','#654937','loafer',tan),

  vito:          outfit('pencil','#243333','court',ink,nickel,'piping'),
  flo:           outfit('pleat','#354469','loafer',ink,nickel),
  tess:          outfit('match','#2b2833','court','#662c26',nickel,'piping'),
  alf:           outfit('pleat','#50594f','brogue',tan),
  joy:           outfit('pencil','#412133','runner','#851e27',brass,'piping'),
  lex:           outfit('match','#1b1b24','oxford',leather,brass,'piping'),
  remy:          outfit('straight','#242844','runner','#1c2941',nickel),
  zap:           outfit('taper','#372445','court','#522750',nickel,'piping')
};

// Formal trousers close with a short overlap, runners wear a woven
// waistband and the rest of the field tuck their shirts into leather.
function waistband(p,kit){
  if(!kit||coversBelt(p.id)||p.id==='dot'||kit.seam==='satin')return 'plain';
  if(kit.shoe==='runner'||p.id==='ice')return 'rib';
  if(kit.seam==='chalk'||kit.shoe==='loafer'||p.id==='vera')return 'tab';
  if(p.id==='riff')return 'studded';
  return 'plain';
}

function buckle({line,box,oval,part},p){
  const {belt:r,beltDepth:d,beltX:x,breakAt:y}=p.fit;
  const kit=wardrobe[p.id];
  const metal=kit?.metal||brass,light=metal===nickel?'#eff7ff':pale;
  const wool=kit?.tone||p.pants,band=waistband(p,kit);
  const sport=band==='rib',hidden=sport||band==='tab';
  const hide=hidden?tint(wool,sport?.71:1.25):p.id==='sal'?'#181421':kit&&!kit.sport?tint(kit.hide,.68):leather;
  const cut=(u,v,extra=0)=>{
    const a=v*PI*2;
    const drop=(sport?4.5:band==='tab'?3.7:p.fit.heavy?1.9:0)*(1-u);
    const h=(u-.5)*10.51-drop,load=extra+.47*sin(u*PI)-.45*u-
      1.3-.76*u-(p.id==='dot'?1.41*u:0);
    return [x+(d+load)*cos(a),y+h+1.23*sin(a)**2,(r+load+1.22*(1-u))*sin(a)];
  };
  sheet(part,hide,7,96,(u,v)=>[...cut(u,v),0,0,0,.67+.47*sin(u*PI)]);
  if(coversBelt(p.id))return;
  if(hidden){
    // The inner tab and the folded return meet under the shirt.
    // Draw the flat piping and keepers as part of the same band.
    for(const u of [.061,.89])line(tint(wool,.43),.48,...steps(48,t=>cut(u,t,.31)));
    if(sport){
      const stripe=(k,colour,span)=>sheet(part,colour,2,94,(u,v)=>
        [...cut(k+span*u,v,.27),v*r*6,u,24,.72+.29*sin(PI*u)]);
      stripe(.18,tint(p.trim,.79),.122);
      stripe(.41,tint(wool,2.21),.247);
    }else{
      const tab=(u,v)=>cut(.075+.82*u,-.023+v*(.104-.022*Math.abs(2*u-1)),.43+.56*sin(PI*v));
      sheet(part,tint(wool,1.37),8,14,(u,v)=>[...tab(u,v),v*21,u*11,20,.83+.24*sin(PI*u)]);
      line(tint(wool,.46),.46,...steps(10,u=>tab(u,1)));
      const [dx,dy,dz]=tab(.5,.77);
      oval(tint(wool,.38),dx+.28,dy,dz,.92,2.5,2.5,0,-.32);
      oval(metal,dx+.81,dy,dz+.26,.89,1.87,1.87,0,-.32);
      for(const side of [-1,1]){
        const keeper=(v,u)=>cut(.23+.41*u,side*(.142+.054*v),.58+.58*sin(PI*v));
        sheet(part,tint(wool,1.67),6,3,(v,u)=>keeper(v,u),side>0);
        line(metal,.43,...steps(5,v=>keeper(.3,v)));
      }
    }
    return;
  }
  if(p.id==='sal'){
    // An evening clasp echoes the centre stone above her hair.
    const cx=x+d,cy=y+.46;
    const antique='#a46226';
    for(const side of [-1,1]){
      const plume=(u,v)=>{
        const h=cy+u*(8.43-4.11*v)-3.41+3.91*v;
        const z=side*(5.1+u*(12.46-4.21*v));
        return [cx+1.71-z*z*.009,h,z];
      };
      for(const j of [0,1,2]){
        const strip=(u,v)=>plume(u,(j+v*.67)/3);
        sheet(part,j===2?antique:brass,6,3,strip,side>0);
        line(pale,.47,...steps(9,u=>strip(u,.92)));
      }
    }
    oval(antique,cx+1,cy,0,2.41,7.18,9.19);
    oval('#ffcc5c',cx+2.16,cy+.43,0,1.91,6.39,8.44);
    oval('#40152c',cx+3.35,cy+.49,0,1.21,4.88,6.17);
    oval('#ab1133',cx+3.84,cy+.64,0,1.69,4.01,5.33);
    oval('#ff7462',cx+5.13,cy+2.11,-1.12,.48,1.36,1.76);
    oval('#fff1d2',cx+5.27,cy+2.31,-1.62,.47,.72,.84);
    return;
  }
  for(const a of [.11,.9]){
    line(tint(hide,2.7),.26,...steps(48,t=>cut(a,t,.028)));
    line(tint(hide,.41),.51,...steps(48,t=>cut(a>.5?1:0,t)));
  }
  if(band==='studded'){
    for(const sign of [-1,1])for(const j of [0,1,2,3,4]){
      const a=sign*(.109+.019*j);
      oval(metal,...cut(.53,a,.38),.81,1.28,1.21,0,-a*2*PI);
    }
  }
  for(const ang of [.077,.223,.386,.614,.777,.923]){
    const loop=(u,v)=>cut(1.26*u-.14,ang+(v-.5)*.017,
      1.06+.41*sin(u*PI)-4.31*(g(u,.128)+g(u-1,.143)));
    sheet(part,tint(wool,1.3),8,4,loop);
    for(const j of [0,1])line(tint(wool,.63),.42,...steps(11,t=>loop(t,j)));
  }
  const q=x+d-1.21;
  const clasp=kit?.seam==='satin'||p.id==='dot',flat=kit?.sport;
  const w=clasp?8.43:flat?8.56:band==='studded'?10.6:p.fit.heavy?9.83:7.45;
  const h=flat?4.02:p.fit.heavy?5.64:5.07;
  const edge=(u,lift=0)=>{
    const a=2*PI*u;
    const square=t=>Math.sign(t)*Math.abs(t)**(clasp?.83:flat?.23:.426);
    return [q+2.26+lift,y+square(cos(a))*h,square(sin(a))*w];
  };
  if(clasp){
    // A raised oval cabochon and fine bright rim for the evening belts.
    oval(metal,q+1.53,y,0,1.43,h+.24,w);
    oval(tint(wool,.63),q+2.32,y,0,1.18,h-.68,w-1.19);
    oval(light,q+3.48,y,0,.38,1.56,1.56);
  }else{
    box(hide,q+.89,y,0,2.57,h*1.84,w*1.92);
    if(flat){
      box(tint(metal,.49),q+1.94,y,0,.69,2*h-.48,w*2-.37);
      box(hide,q+2.39,y,0,.47,2*h-1.69,w*2-2.06);
      box(p.trim,q+2.71,y,w-3,.27,2*h-1.84,.93);
    }else{
      line(light,.54,[q+2.98,y,-w],[q+2.93,y,-1.38],[q+2.32,y,.21]);
      for(let k=0;k<3;k++)oval('#100d14',...cut(.5,.052+k*.012,.31),.4,.62,.54);
    }
  }
  line(tint(metal,.28),flat?.69:1.03,...steps(24,t=>edge(t,-.61)));
  line(metal,flat?.43:.77,...steps(24,t=>edge(t,.24)));
  line(light,.24,...steps(8,t=>edge(t*.272,flat?.65:1.05)));
}

function shoe({part,line,oval},p,side){
  const kit=wardrobe[p.id];
  const kind=kit?.shoe,trainer=kit?.sport,runner=kind==='runner';
  const loafer=kind==='loafer',monk=kind==='monk',brogue=kind==='brogue';
  const main=kit?.hide||leather;
  const trim=trainer?p.trim:kit?.metal||brass;
  const welt=trainer?'#ede0c8':main===tan?'#996546':'#58403b';
  const binding=trainer?'#222132':tint(main,.4);
  const facing=p.id==='pearl'?'#fff0cb':tint(main,trainer?.55:brogue?.65:1.38);
  const thread=trainer?welt:main===tan?'#c48756':'#805643';
  // The last uses the same contact curve as the rolling shoe in posture.
  // Front and back endpoints are kept fixed even on a high instep.
  const profiles=[[-16,0,-14],[-15,7.25,-1.4],[-12,10.8,3.46],[-6,11.78,5.81],[0,11.63,6.41],
    [6,11.41,7.84],[11,11.16,6.85],[16,11.36,2.29],[22,12.16,-1.79],[27,12.72,-3.84],
    [34,12.18,-5.16],[39,11.09,-6.19],[43,9.14,-7.45],[45,5.92,-9.21],[45.8,0,-13.28]];
  // A padded collar and round toe on the sports shoes, a lower vamp on
  // the loafers and a narrower chisel toe on the single-strap shoes.
  for(const row of profiles){
    const x=row[0];
    row[2]+=(trainer?1.43:loafer?-1.48:0)*g(x-5,14)+(runner?1.84:brogue?.94:0)*g(x-33,9);
    row[1]*=1+(monk?-.095:loafer?.034:0)*g(x-38,8);
  }
  function last(u){
    const v=sat(u)*(profiles.length-1),i=Math.min(profiles.length-2,Math.floor(v)),a=v-i;
    const b=profiles[i],c=profiles[i+1],lo=profiles[i-1]||b,hi=profiles[i+2]||c;
    return b.map((x,j)=>mix(x,c[j],fade(a))+.5*a*(1-a)*((1-a)*(c[j]-lo[j])-a*(hi[j]-x)));
  }
  function upper(u,v,h=0){
    const [x,w,y]=last(u);
    const angle=PI*(v-.5),s=sin(angle),c=Math.max(0,cos(angle));
    const z=w*s;
    const collar=Math.hypot((x+1.6)/10.9,z/9.71);
    const rim=2.54*g(collar-1,.138)-3.48*g(collar,.72);
    const toe=g(x-24,5)*(.38*cos(.9*x+z*.19)-.19);
    const shape=c**(loafer?.47:trainer?.64:.76)*sat(w/4);
    return [x,-15.62+(15.62+y+rim+toe)*shape+c*h,side*(z+s*h)];
  }
  function sole(x){return -21+2.1*g(x-10,7)+3.7*sat((x-29)/16)**2;}
  const edge=(u,v)=>{
    const [x,w]=last(u);return [x,-14.94,(v*2-1)*(w+.53*sat(w))*side];
  };
  sheet(part,'#10111a',56,6,(u,v)=>{
    const [x,,z]=edge(u,v);return [x,sole(x),z,0,0,0,.52];
  },side>0);
  sheet(part,binding,56,3,edge,side<0);
  // Round the edge of the welt continuously across the toe and heel.
  const lip=(sign,h,v)=>{
    const [x,,z]=edge(v,sign>0?1:0);
    return [x,mix(sole(x),-14.81,h),z*(1+.019*sin(PI*h))];
  };
  for(const sign of [-1,1]){
    sheet(part,trainer?welt:'#1b1721',5,56,(u,v)=>[...lip(sign,u,v),0,0,0,.33+.72*fade(u*2)],side*sign<0);
  }
  for(const [color,size,height] of [[welt,.73,.91],[binding,.35,.27]]){
    line(color,size,...steps(50,t=>{
      const u=(t+.25)%1;
      return u<.5?lip(-1,height,2*u):lip(1,height,2-2*u);
    }));
  }
  sheet(part,main,56,32,(u,v)=>{
    const [x,y,z]=upper(u,v);
    const opening=Math.hypot((x+1.6)/10.9,z/9.71);
    const shine=trainer?.15:.64;
    const shade=.71+.29*sin(v*PI)+shine*g(u-.74,.135)-.58*g(opening,.78)-.31*g(u-.92,.08);
    return [x,y,z,0,0,0,shade];
  },side<0);
  // Fold the heel counter over the side panels. All welts, stays and
  // straps are cut on the last, so they also fit the higher sports shoe.
  for(const sign of [-1,1]){
    const flip=side*sign<0;
    const counter=(u,v)=>upper(.074+u*(trainer?.184+.029*v:.21+.072*v),.5+sign*(.22+.28*v),.36);
    sheet(part,facing,11,6,counter,flip);
    line(binding,.29,...steps(7,t=>counter(1,t)));
    line(trainer?trim:thread,.17,...steps(7,t=>counter(.96,t)));
    if(loafer||monk)continue;
    const stay=(u,v)=>upper(.356+.259*u,.5+sign*(.116+v*(.177-.066*u)),.39+.15*sin(v*PI));
    sheet(part,facing,14,6,stay,flip);
    line(binding,.31,...steps(8,t=>stay(t,0)));
    line(thread,.21,...steps(9,t=>stay(t,.98)));
    if(runner){
      // Curved heel panels sweep forward into a contrasting toe guard.
      const panel=(u,v)=>upper(.211+.467*u+.061*v,
        .5+sign*(.48-v*(.089+.14*(1-u)**2+.092*g(u-.78,.22))),.62);
      sheet(part,tint(main,1.95),17,5,panel,!flip);
      line(thread,.48,...steps(13,t=>panel(t,1)));
      line(trim,.51,...steps(9,t=>panel(t*.51,.68)));
    }else if(trainer){
      const saddle=(u,v)=>upper(.29+.272*u+.103*v,.5+sign*(.493-.181*v),.46);
      sheet(part,tint(main,1.78),11,6,saddle,!flip);
      const inset=(u,v)=>upper(.337+.076*u+.114*v,.5+sign*(.495-.19*v),.77);
      sheet(part,trim,6,5,inset,!flip);
      line(thread,.39,...steps(8,t=>saddle(.86,t)));
    }
  }
  if(loafer){
    const apron=(t,h)=>upper(.458+.381*sin(PI*t)**.59,
      .5-.254*Math.sign(cos(PI*t))*Math.abs(cos(PI*t))**.61,h);
    line(facing,.76,...steps(27,t=>apron(t,.35)));
    line(thread,.23,...steps(27,t=>apron(t,1.02)));
    const band=(u,v)=>upper(.425+.118*u+.032*sin(PI*v),.111+.778*v,1.08+.21*sin(PI*u));
    sheet(part,facing,7,20,band,side<0);
    for(const u of [0,1])line(binding,.34,...steps(17,t=>band(u,t)));
    // The slot is recessed into the saddle. A brass bar catches the
    // light above it, with a return on each side.
    line(binding,.71,...steps(9,t=>band(.51,.343+.314*t)));
    line(trim,.54,...steps(9,t=>upper(.514,.394+.212*t,2.21)));
    for(const sign of [-1,1])oval(trim,...upper(.514,.5+.109*sign,2.16),.94,.55,.84);
    return;
  }
  if(monk){
    const strap=(u,v,h=0)=>upper(.373+.148*u+.094*v,.11+.771*v,.68+.26*sin(PI*u)+h);
    sheet(part,facing,9,22,(u,v)=>strap(u,v),side<0);
    for(const u of [.09,.91])line(thread,.21,...steps(15,t=>strap(u,t,.08)));
    const corner=t=>Math.sign(t)*Math.abs(t)**.47;
    line(trim,.59,...steps(19,t=>strap(.5+.394*corner(sin(2*PI*t)),.83+.084*corner(cos(2*PI*t)),.52)));
    line(trim,.38,strap(.5,.92,.71),strap(.5,.806,.92));
  }
  const front=t=>brogue?.66+.097*sin(t*PI)**2+.052*cos(4*PI*t)-.116*g(t-.5,.121):
    runner?.673+.127*sin(t*PI):.671+.055*sin(t*PI);
  const border=(t,d=0)=>upper(front(t)+d,t,.48);
  if(brogue||trainer){
    sheet(part,brogue?tint(main,.62):runner?facing:tint(main,1.55),11,28,(u,v)=>
      upper(mix(front(v),1,u),v,.27*(1-u)),side<0);
  }
  line(binding,.43,...steps(24,t=>border(t)));
  line(runner?trim:thread,.22,...steps(24,t=>border(t,.019)));
  if(brogue){
    for(let i=1;i<17;i++)oval(binding,...border(i/18,.033),.45,.42,.4);
    for(const sign of [-1,1])for(let i=0;i<4;i++){
      oval(binding,...upper(.77+.036*cos(i*1.01),.5+sign*(.024+.042*i),.27),.53,.41,.49);
    }
  }
  if(monk)return;
  for(let i=0;i<5;i++){
    const u=.391+i*.048;
    for(const sign of [-1,1]){
      const pos=upper(u,.5+.164*sign,.91);
      oval(trim,...pos,.73,.58,.74);
      const end=i===4?u:u+.048;
      if(i!==4||sign===1)line(trainer?'#f5e6ce':'#17131b',trainer?.59:.42,
        pos,upper(mix(u,end,.36),.5+.061*sign,1.19),upper(mix(u,end,.65),.5-.061*sign,1.17),upper(end,.5-.164*sign,.91));
    }
  }
}

// The fork sets where the two half panels become separate legs.
// The other four measurements add to the stock cut at the outer thigh,
// knee, calf and hem. They dress the existing joints and foot targets.
const trouserFit={
  //             fork  thigh   knee   calf    hem
  riff:          [151,  2.22, -3.31,   .63,   .94],
  sid:           [151,   .91, -2.20,   .38,  1.09],
  big_dave:      [151,  1.21,  -.86,   .25,  2.64],
  steady_eddie:  [151,  1.28, -2.57,   .42,  -.78],
  nervy_nigel:   [148,   .69, -2.88,   .21,  -.42],
  treble_hunter: [153,  1.25,  -.69,   .64,  1.31],
  pub_shark:     [148,  1.24, -2.12,  1.04,  1.12],
  sal:           [149,  2.11, -3.81,  -.83,  3.12],
  silk:          [152,  1.31, -2.41,  -.33,  1.39],
  dot:           [150,  1.72, -2.46,   .56,  1.14],
  flash:         [151,  2.97, -2.79,   .63,   .08],
  kit:           [148,  1.63, -2.27,  1.45,  1.13],
  ice:           [147,  1.51, -1.38,  1.14,   .89],
  gauge:         [151,   .35, -1.18,  -.48,   .52],
  chip:          [153,  1.57, -1.76,   .38,  1.61],

  rory:          [148,  1.05, -2.29,  1.36,   .14],
  len:           [152,   .86, -1.26,   .11,  1.84],
  mo:            [148,  1.46,  -.79,   .61,   .25],
  nell:          [151,  1.57, -1.35,   .22,  1.87],
  marge:         [151,  1.92, -3.57,  1.16, -1.32],
  pip:           [150,   .72, -2.35,   .43,  -.46],
  brock:         [149,  1.84,  1.24,  1.63,  1.86],
  ida:           [148,  1.34, -2.51,   .96,   .78],

  reg:           [149,   .91, -2.73,   .37,   .14],
  vera:          [153,  1.45, -1.39,  -.21,  1.92],
  basil:         [151,  1.72, -1.19,   .43,  1.45],
  ezra:          [153,  2.53,  -.47,   .61,  1.36],
  dino:          [152,  1.69, -1.73,   .27,  1.48],
  nora:          [149,  1.16, -2.46,  1.14,  -.59],
  eli:           [147,   .52, -1.26,   .42,   .46],
  pearl:         [150,  2.28, -2.27,   .77,   .71],

  rhea:          [149,  2.41, -1.74,  1.93,   .37],
  frank:         [150,   .81,  -.54,  -.33,   .12],
  gus:           [153,  1.09,  -.76,   .86,  1.41],
  ada:           [150,  2.11, -1.78,  1.24,  1.08],
  raf:           [151,  1.86, -2.42,   .48, -1.25],
  pat:           [152,  1.61, -1.47,   .12,  1.32],
  stan:          [149,   .47, -1.78,  -.44,  1.07],
  ivy:           [150,  1.39, -2.12,  -.48,  1.72],

  vito:          [148,  2.08, -1.86,   .71,   .54],
  flo:           [150,  1.52, -2.85,   .74,  1.11],
  tess:          [150,  1.47, -2.32,  1.62,   .73],
  alf:           [151,  1.45, -1.54,   .44,  1.38],
  joy:           [147,  1.96, -2.23,  1.87,  -.38],
  lex:           [148,   .68, -2.45,   .16,  1.18],
  remy:          [151,  1.52, -1.24,   .51,   .47],
  zap:           [148,  1.89, -3.11,  1.18,  -.52]
};
function trouserPattern(p){
  const f=p.fit,dot=p.id==='dot',kit=wardrobe[p.id],block=kit?.cut||cuts.taper;
  const {ease,rise,fold,press}=block;
  const track=block===cuts.match&&kit?.sport,turn=track?11.4:block.turn;
  const flare=block===cuts.flare,pleat=block===cuts.pleat,pencil=block===cuts.pencil;
  const chalk=kit?.seam==='chalk',sport=kit?.sport,straight=block===cuts.straight;
  const full=pleat&&f.heavy,tab=waistband(p,kit)==='tab';
  const denim=p.id==='riff',tailored=pleat||straight;
  const L=f.leg,A=L*.516,B=L-A,baseline=124+L,kn=124+A;
  const zip=-f.breakAt;
  // The hip measurement also controls how far a bent wrist has to clear
  // the body. The outseam hangs inside that envelope, well above the
  // widest part of the thigh. The two legs share one seat width here.
  const seat=p.female?f.belt+(dot?6.8:f.heavy?4.4:f.athletic?5:5.9):f.seat;
  const centre=.5*(seat-.76),depth=f.seatDepth-(p.female?2.69:0);
  const tone=kit?.tone||new T.Color(p.pants).lerp(new T.Color('#464359'),.32);
  const scale=dot?1.052:f.heavy?1.14:f.slim?.884:f.athletic?.94:1;
  const [fork,sweep,nip,peak,opening]=trouserFit[p.id]||[149,0,0,0,0];
  const knee=nip+(tailored?22.6:flare?20.14:21.4)*scale*ease;
  const width=Math.min(centre*(tailored?1.013:.96),knee*(full?1.031:straight?1.01:pencil?.885:flare?.901:.954));
  const heel=Math.max(11.78,opening+block.hem*(.49+.51*scale)+(flare?1.92:straight?.89:track?1.06:0));
  // Keep whole repeats around each leg so chalk stripes match at the
  // inseam. Use the same grain on both sides of the fork and on the hem.
  const grain=chalk?5.14*(f.slim?12:16)/(2*PI):17;
  const weave=chalk?21:kit?.sport?24:kit?20:-4;
  // Cut the jogger from a deeper rib band. These rings replace the
  // turned hem to keep the same number of vertices at the cuff.
  const bottom=baseline-rise+(track?-1.41:pleat?4.13:straight?3.6:flare?2.73:0);
  const cuff=track?[
    [-turn,1.32],[.19-turn,-.71],[.66-turn,-1.63],[1.42-turn,-1.43],
    [-2,-1.35],[-1.04,-1.51],[-.18,-1.76],[0,-2.62],[-.31,-2.88]
  ]:turn?[
    [-turn,0],[.04-turn,.56],[.31-turn,1.17],[1.4-turn,1.22],
    [-2,1.02],[-.54,.93],[-.07,.47],[0,-.68],[-.28,-1.16]
  ]:[
    [-8,.09],[-4,-.03],[-2.7,-.17],[-2.1,.12],
    [-1.2,.18],[-.51,.11],[-.09,-.26],[0,-.81],[-.42,-1.02]
  ];
  const seatDepth=y=>3.08+2.75*g(y-135,21);
  function cut(y,t,side){
    // The two halves share their exact fly and seat endpoints. At the
    // fork both curves end on the single point below the pelvis.
    // Shape the front and rear as independent arcs. Keep the seat broad
    // across the back until it turns under the pelvis at the inseam.
    const progress=sat((y-109)/(fork-109));
    const a=t*PI,angle=PI*.5*progress**(1.44+.61*fade(2*t-.5));
    const u=a+angle*(2*t-1),open=sin(angle);
    const drop=fade((y-zip+5)/(147-zip));
    const cx=mix(f.beltX,-1.46,drop);
    const top=5.68*(1-fade((y-zip+14)/9))+1.9*(1-fade((y-zip+3)/15));
    // The wool folds below the keeper and opens over the knee.
    // Keep the drawn fronts cleaner, with a bias pull from the pocket.
    const crease=a-(pleat?.46:.58)-.003*(y-zip);
    const press=g(crease,.109)-.77*g(crease+.107,.089)+.41*g(a-1.13,.071)-.32*g(a-1.24,.092);
    const bias=sin(a*8+.17*y+.91*side*sin(a))+.51*cos(.42*y-a*4);
    const pocket=fade((y-zip-3)/6)*(1-fade((y-zip-(denim?16:21))/7));
    const edge=denim?.559+.685*(1-cos(sat((y-zip-5)/13)*PI*.5)):.907+.012*(y-zip-5);
    const seam=g(a-edge,.056)*pocket;
    const line=y-134+(pleat?10:sport?22:16)*sin(a*1.91)+1.67*side*sin(a);
    const fold=(g(line,4.12)-.77*g(line-4,3.12))*sat(1-t*2.24);
    const soft=fade((y-126)/(fork-126));
    const cloth=(pleat?4.07:tab?2.64:straight?1.81:sport?.42:.99)*press*g(y-116,pleat?24:17)+
      (sport?1.07:tab?.36:.63)*fold+.22*bias-.76*seam;
    const pull=cloth*(1-soft);
    const D=mix(f.beltDepth-1.81,depth-6.61,drop)+pull-top;
    const s=mix(f.belt-1.58,seat-.76,drop)+pull-top;
    const rear=sat(-cos(u)),outer=sat(sin(u));
    const x=cx+D*cos(u)-seatDepth(y)*drop*rear**2;
    const z=(s+sweep*drop*.83*outer**2)*(sin(u)+open)/(1+open);
    const shade=1.04+.165*pull-.39*g(y-zip-5,6)-.46*seam+.032*bias-.32*sat(-sin(u))*soft;
    // Distribute the pinstripes across the opening of the fork instead
    // of letting the inner stripes snake around the top of the thigh.
    let warp=t;
    if(chalk){
      const flat=Math.acos(1-2*sat(z/s))/(2*PI);
      warp=mix(t,t<.5?flat:1-flat,.93);
    }
    return [x,-y,side*z,(warp*2-.5)*PI*grain,y,weave,shade];
  }
  const at=(side,i,t)=>{
    if(i<=26)return cut(mix(zip-13,fork,i/26),t,side);
    const a=(t*2-.5)*PI,x=t===0||t===1?0:cos(a),z=sin(a);
    const [offset,lip]=i>=100?cuff[i-100]:[0,0];
    const y=i>=100?bottom+offset:mix(fork,bottom+cuff[0][0],(i-26)/74);
    const reach=fade((y-fork)/(kn-fork));
    const k=y-kn,hem=y-bottom;
    const calf=fade((k-(pencil?9:15))/(B-(pencil?24:31)));
    const release=fade((y-fork)/14);
    // The flare hangs from the knee. Other cuts break over the calf.
    const slope=flare?sat((k+7)/(B+7-rise))**1.48:calf;
    const fall=mix(sat((y-fork)/(kn-fork)),reach,.53);
    const depthAt=mix(mix(depth-6.61,knee,fall),heel,slope);
    const widthAt=mix(mix(centre,width,reach**(tailored?.91:.74)),heel,slope);
    const rear=sat(-x),front=sat(x);
    const sideSeam=g(x,.059)*sat(z);
    const grainLine=z-.061*side*sin(.049*y);
    const pressed=pleat?1.49:tab?1.26:denim?.41:sport?.24:1;
    const crease=(g(grainLine,.154)-.27*g(grainLine,.294))*(front+.53*rear)*press*pressed*fade((y-fork+5)/39);
    const drape=(1-g(k,17)*.71)*(1-.65*fade((hem+31)/20));
    // Tension travels from the hip to the inside seam. Leave a broad
    // pressed plane over the knee, with the fabric gathered behind it.
    const tug=y-fork-(sport?12:18)+(sport?22:11)*z+9*x+(2.4+sweep)*side;
    const upper=(g(tug,4.4)-.78*g(tug-5,3.91))*(.48+.51*front);
    const bias=turn?11.7:flare?8.3:7.1;
    const line=k-4.7+(bias+3.1*side)*z-4.5*x+3.48*side-3.8*z*z*rear;
    const hinge=(g(line-2.8,6.2)-.61*g(line+2,4.18))*(.26+.54*rear-.21*front);
    // A turned cuff supports the cloth higher than a plain hem.
    // The pencil leg pulls to the inside of the ankle, a pressed
    // flare hangs mostly free and the tracksuit stacks on the vamp.
    const ankle=flare?hem+11.2+3.6*z-5.9*x:pencil?hem+14-11.7*z+6.3*x:
      pleat?hem+24.6+4.9*z+1.6*x:hem+19+turn*.49-8*z+7*x-3.17*side;
    const breakFold=(g(ankle-4,5.12)-.69*g(ankle,3.62))*(.29+.68*front+.27*sat(z));
    const set=k+5-(6.1+2.54*side)*z-4.73*x;
    const tuck=(g(set+3,4.6)-.43*g(set-1,3.94))*(.19+.18*sat(-z)+.44*rear);
    // The cloth stacks above the shoe on the instep side, leaving a
    // straight line from the knee down the back of the leg.
    const stack=hem+12+turn+(tailored?5:12)*z-6.8*x-2.4*side;
    const returnFold=(g(stack+5,4.71)-.89*g(stack,3.27))*sat(.34+.82*x-.4*z);
    const shoe=flare?1.14*breakFold:pencil?1.84*breakFold:pleat?1.43*breakFold+.64*returnFold:
      tailored?1.91*breakFold+.44*returnFold:track?1.28*breakFold+.85*returnFold:2.24*breakFold+1.63*returnFold;
    const gather=fold*((tailored?.43:sport?.84:.55)*upper+(tailored?1.57:2.31)*hinge+
      (pencil?1.46:1.1)*tuck+(track?1.37:1.17)*shoe);
    const rib=track?fade((hem+turn+5)/7):0;
    const wrinkle=release*(lip+(1-rib)*(.52*sideSeam+3.46*crease*drape+gather+.29*cos(a*4+.088*y)));
    const belly=g(k-28,21),outside=sat(z);
    const calfBack=(tailored||flare?.56:pencil?2.29:1.62)+peak;
    const cap=(tailored?.97:sport?1.77:1.39)*g(k+1,13);
    const thigh=g(y-fork,36),seatEase=1-fade((y-fork)/49);
    const mid=mix(centre,f.hip+1.04,reach)-1.04*calf-.27*g(k,14);
    const quad=sweep*thigh*release*(.24+.76*outside);
    // Let the pressed front skim the calf. A knitted leg pulls over
    // the thigh, narrows at the joint and gathers behind the knee.
    const spring=release*g(k+28,26)*(track?2.81:sport?1.72:.53);
    const posX=-1.46+(depthAt+wrinkle+calfBack*belly*rear+(cap+quad+spring)*front)*x-
      seatDepth(y)*seatEase*rear**2;
    const inset=1.63*release*(1-fade((y-fork-9)/19))*sat(-z)**3;
    // Continue the outer arc of the seat into the front of the thigh.
    const high=sweep*.83*(1-release)*outside**2*(1+outside)*.5;
    const sideRoll=release*((full?.96:pleat?.55:.31)*thigh+spring*.49);
    const posZ=mid+(widthAt+wrinkle+high+(sideRoll+quad)*outside+(.46*calfBack+.51*peak)*belly)*z+inset;
    const bend=fade((hem+32)/20);
    const slant=turn?1.37:2.4;
    const shade=1.02-.32*rib+.099*wrinkle+.35*crease*drape-.27*sideSeam+.104*gather-
      .24*g(hem+(turn||2.7),.56)-.27*sat(-z)*(1-reach)-.16*g(hem,2.1)*rear;
    return [posX,-y+bend*(slant*x+.57*z+.19*side),side*posZ,a*grain,y,rib>.89?23:weave,shade];
  };
  return {f,L,A,B,zip,tone,cut,at,kit,grain,seat,fork,turn};
}

// Each host is visible down to the upper thigh when leaving his seat.
// Keep the same fly, inseam and waistband as the full-body characters.
export function studioSlacks(parts,p){
  const {tone,cut,at,zip}=trouserPattern(p);
  const {part,line}=parts;
  buckle(parts,p);
  for(const side of [-1,1]){
    sheet(part,tone,55,42,(v,u,i)=>at(side,i,u),side===1);
    const welt=(t,m)=>cut(zip+5+17*t,.288+.085*t,side)
      .slice(0,3).map((v,j)=>j===2?v+m*side:v);
    line(tint(tone,.46),.72,...steps(10,t=>welt(t,1.05)));
    line(tint(tone,1.34),.41,...steps(10,t=>welt(t,1.53)));
  }
  for(const k of [0,1]){
    const fly=t=>cut(zip+2+32*t,.001+k*.023,1).slice(0,3).map((x,j)=>j===0?x+.31:x);
    line(tint(tone,k?1.55:.46),k?.21:.42,...steps(13,fly));
  }
}

// Cut the coloured braid as two adjacent panels. The measurements
// are fractions of the leg circumference in the flat pattern. Place
// the narrow panel at the leading edge of the satin or track stripe.
const braid={
  flash:  {dye:'#991f32',trim:'#fbbc39',edge:u=>{
    const flick=fade((u-.14)/.29)-fade((u-.43)/.043),thigh=1-fade((u-.46)/.24);
    return [-.044+.045*flick-.016*thigh,.032+.031*thigh,.015+.013*flick];
  }},
  rhea:   {dye:'#191923',trim:'#ee7629',edge:u=>{
    const slash=g(u-.37,.163);
    return [-.026-.054*slash,.042+.014*slash,.015+.024*slash];
  }},
  joy:    {dye:'#9c2032',trim:'#efac59',edge:u=>{
    const curve=sin(u*PI);
    return [-.034-.031*curve,.016+.043*curve,.009+.005*curve];
  }},
  ice:    {dye:'#1d478d',trim:'#8ce2ff',edge:u=>{
    const arc=fade((u-.26)/.44);
    return [-.064+.049*arc,.019+.033*arc,.013];
  }},
  sal:    {dye:'#1b162b',trim:'#bb8443',edge:u=>{
    const fan=fade((u-.63)/.35);
    return [-.031-.025*fan,.029+.029*fan,.009+.004*fan];
  }}
};

export function tailoring(frame,anchor,p,sculpt){
  const {f,L,A,B,zip,tone,cut,at,grain,kit,seat,fork,turn}=trouserPattern(p);
  const band=sculpt(anchor,0,110,0,m=>buckle(m,p));
  // Each panel has a duplicate point on its inseam to close the ring.
  const rows=108,quarter=16,ring=4*quarter+1;
  let secondPanel=0;
  const mesh=sculpt(frame,0,0,0,({part,line,oval})=>{
    for(const side of [-1,1]){
      sheet((...q)=>{const k=part(...q);if(side===1)secondPanel=k;},tone,rows,ring-1,(v,u,i)=>at(side,i,u),side===1);
      // The bottom of the sock is buried in the shoe. Its upper end
      // follows the shin through the full bend, including toe-off.
      sheet(part,'#171728',3,24,(u,v)=>{
        const a=2*PI*v,r=8.19+.31*u;
        return [-1.46+r*cos(a),-124-L-6+19*u,side*(f.hip+r*sin(a))];
      },side<0);
      // The braid is cut from the same rows as the leg. Its angular
      // coordinate also drives the animated compression behind the knee.
      if(kit?.seam==='piping'||kit?.seam==='satin'){
        const satin=kit.seam==='satin',span=satin?.032:.022;
        const last=turn?100:104,pattern=braid[p.id];
        const dye=pattern?.dye||tint(tone,satin?.33:.67);
        const trim=pattern?.trim||tint(tone,.61).lerp(new T.Color(p.trim),.68);
        const first=pattern?6:8;
        const strip=edge=>{
          const columns=pattern?(edge?3:5):4;
          sheet(part,edge?trim:dye,last-first,columns,(u,v,i)=>{
            const [left,right,pin]=pattern?pattern.edge(u):[-span,span,.014];
            const s=edge?mix(left,left+pin,v):mix(left+(pattern?pin:0),right,v);
            const [x,y,z,a,h]=at(side,i+first,.5+s);
            const lift=pattern?.51:edge?.48:.34;
            return [x,y,z+side*lift,a,h,edge?24:25,.87+.27*sin(v*PI)];
          },side===1);
        };
        strip(false);
        if(!satin||pattern)strip(true);
      }
      // A folded opening runs from the waistband to the outseam.
      // Both returns use the same cut as the pocket bag underneath.
      const welt=(t,u)=>{
        const w=sin(t*PI),thick=(.42+.91*u+.45*sin(u*PI))*(.71+.4*w);
        const [x,y,z]=p.id==='riff'?cut(zip+5+13*t,.178+.218*(1-cos(t*PI*.5))+.021*u,side):
          cut(zip+5+22*t,.286+.086*t+.022*u,side);
        return [x+.59*thick,y,z+.88*side*thick];
      };
      sheet(part,tint(tone,1.19),13,4,(t,u)=>[...welt(t,u),0,0,0,.43+.76*u],side===1);
      line(tint(tone,.32),.52,...steps(10,t=>welt(t,0)));
      line(tint(tone,1.74),.24,...steps(10,t=>welt(t,.91)));
      if(p.id==='riff'){
        line('#925f45',.28,...steps(13,t=>welt(t,.72)));
        oval(kit.metal,...welt(.87,.81),.66,.96,1.06,0,-.96*side);
      }
      if(!kit?.sport||side===1){
        const seam=(t,m)=>cut(zip+11+(kit?.sport?1.8:3.4)*t+m,.671+.174*t,side).slice(0,3);
        line(tint(tone,.39),.64,...steps(9,t=>seam(t,0)));
        line(tint(tone,1.5),.39,...steps(9,t=>seam(t,.88)));
        if(kit?.cut.turn){
          const [x,y,z]=seam(.5,3.14);
          oval(tint(tone,.33),x-.22,y,z+.29*side,.79,1.46,1.46,0,.58*side);
          oval(tint(tone,1.46),x-.67,y,z+.57*side,.52,1.04,1.04,0,.58*side);
        }
      }

      if(side===1){
        for(const k of [0,1]){
          const fly=t=>cut(zip+4+21*t,.001+k*.023*Math.sqrt(1-t**8),side)
            .slice(0,3).map((x,j)=>j===0?x+.16:x);
          line(tint(tone,k?1.31:.48),k?.18:.29,...steps(16,fly));
        }
      }
    }
  });
  mesh.material.roughness=kit?.sport?.75:.86;mesh.material.side=T.DoubleSide;
  mesh.frustumCulled=false;
  const geo=mesh.geometry,attr=geo.attributes.position;
  const rest=attr.array.slice(),weights=new Float32Array(attr.count);
  const joints=new Uint8Array(attr.count*2);
  attr.setUsage(T.DynamicDrawUsage);geo.attributes.normal.setUsage(T.DynamicDrawUsage);
  const hipMap=new T.Matrix4();
  const bones=[hipMap],feet=[];
  for(const side of [-1,1]){
    const foot=sculpt(frame,0,0,0,o=>shoe(o,p,side));
    foot.material.roughness=kit?.sport?.55:kit?.shoe==='brogue'?.434:.376;
    foot.material.metalness=.067;foot.material.side=T.DoubleSide;
    const thigh=new T.Matrix4(),shin=new T.Matrix4();
    const hip=V(-1.46,-124,f.hip*side),knee=V(-1.46,-124-A,f.hip*side);
    const origin=hip.clone().negate(),pivot=knee.clone().negate();
    const spin=new T.Quaternion(),axis=new T.Quaternion();
    const folds=[],pleats=[];
    const start=V(),joint=V(),end=V(),delta=V(),elbow=V();
    function solve(pos,yaw,roll){
      foot.position.copy(pos);foot.rotation.set(0,yaw,roll,'YXZ');
      start.copy(hip).applyMatrix4(hipMap);
      delta.copy(pos).sub(start);
      const d=Math.max(1,Math.min(L-.003,delta.length()));
      const m=(A*A-B*B+d*d)*.5/d;
      delta.normalize();
      // The knee tracks towards the toe. A wider plant also turns the
      // thigh out, while the trailing foot stays light through toe-off.
      const track=f.heavy?.64:f.athletic?.46:f.slim?.38:.49;
      elbow.set(cos(yaw*track),0,-sin(yaw*track)+side*(f.heavy?.113:f.slim?.012:.044));
      elbow.addScaledVector(delta,-delta.dot(elbow)).normalize();
      const bend=Math.sqrt(Math.max(0,A*A-m*m));
      joint.copy(start).addScaledVector(delta,m).addScaledVector(elbow,bend);
      const load=fade(bend/(A*.49));
      for(let j=0;j<folds.length;j+=5){
        const i=folds[j];
        rest[i]=folds[j+1]+folds[j+3]*load;
        rest[i+2]=folds[j+2]+folds[j+4]*load;
      }
      // Measure the forward swing relative to the pelvis so that
      // turning the whole player doesn't switch the leading leg.
      const facing=delta.subVectors(joint,start).dot(end.setFromMatrixColumn(hipMap,0))/A;
      const compression=fade(.21+1.34*facing);
      for(let j=0;j<pleats.length;j+=3)rest[pleats[j]]=pleats[j+1]+compression*pleats[j+2];
      const aim=(a,b,offset,turn,mat)=>{
        spin.setFromUnitVectors(down,end.copy(b).sub(a).normalize()).multiply(axis.setFromAxisAngle(up,turn));
        mat.makeRotationFromQuaternion(spin);
        mat.setPosition(end.copy(offset).applyQuaternion(spin).add(a));
      };
      aim(start,joint,origin,yaw*.29,thigh);
      aim(joint,pos,pivot,yaw*.61,shin);
    }
    bones.push(thigh,shin);
    feet.push({side,foot,solve,start,joint,hip,folds,pleats});
  }
  const pt=V(),from=V(),to=V();
  for(let i=0;i<attr.count;i++){
    const z=attr.getZ(i),y=-attr.getY(i);
    // Leave both edges of the fly on the pelvis through the last
    // shared point. The leg panels can separate only below the fork.
    const k=i<secondPanel?1:3;
    // Ease out from that seam radially so a wide stance stays smooth
    // on both the loaded thigh and the folded side of the seat.
    const slip=Math.max(0,y-fork);
    const t=fade((y-107)/67)*fade(Math.sqrt(z*z+slip*slip)/22);
    const n=fade((y-124-A+32)/63);
    joints[2*i]=n>0?k:0;
    joints[2*i+1]=n>0?k+1:k;
    weights[i]=n>0?n:t;
    // Two loose diagonals open between the fly and the raised knee.
    // Weight the opening and the panel together, keeping both ends of
    // the centre seam fixed on the pelvis throughout the stride.
    if(y>112&&y<179){
      const x=attr.getX(i),lateral=Math.abs(z)/seat;
      const cloth=fade((x-4)/17)*fade((lateral-.09)/.22)*fade((.96-lateral)/.27);
      if(cloth>0){
        const cut=kit?.cut;
        const sport=kit?.sport,press=cut===cuts.pleat||cut===cuts.straight;
        const line=y-(sport?144:137)+(press?19:32)*(lateral-.47)+1.96*sin(7*lateral);
        const rake=y-(press?154:146)-(sport?26:18)*(lateral-.36);
        const ridge=1.67*g(line-3.64,5.6)-1.14*g(line+2.11,4.3);
        const tuck=1.28*g(rake-4,5.21)-.81*g(rake+1,4.14);
        feet[k===1?0:1].pleats.push(i*3,x,cloth*((press?.62:1.22)*ridge+(sport?1.23:.87)*tuck));
      }
    }
    // A flexed knee pulls the front flat and compresses two bias folds
    // behind it. Bake their directions once in the undeformed panels.
    if(Math.abs(y-124-A)<27){
      const a=geo.attributes.finish.getX(i)/grain,x=cos(a),v=sin(a);
      const seam=y-124-A+8*v+4*x;
      const pull=(.21-.61*x)*(2.36*g(seam+7,4.4)-1.73*g(seam,4.2)+1.79*g(seam-7,5.1));
      const leg=feet[k===1?0:1];
      leg.folds.push(i*3,attr.getX(i),z,x*pull,leg.side*v*pull);
    }
  }
  // As a shoe rolls, its tongue takes up some of the trouser break.
  // Project the lowest ring into the shoe's frame and ease the same
  // displacement up the last few rows, keeping the folded hem intact.
  const inverse=new T.Matrix4(),lift=new Float32Array(ring);
  function settleHem({foot,side}){
    const first=side===1?secondPanel:0;
    foot.updateMatrix();
    inverse.copy(foot.matrix).invert();
    to.setFromMatrixColumn(foot.matrix,1);
    for(let j=0;j<ring;j++){
      const {x,y,z}=pt.fromBufferAttribute(attr,first+(rows-1)*ring+j).applyMatrix4(inverse);
      const arch=mix(7.65,kit?.sport?10.48:9.6,fade((x+9)/16));
      const top=arch+1.94*g(x-10,2.73)-.71*Math.max(0,x-10)-.68*Math.max(0,-11.56-x)**2;
      const pressure=top-.041*z*z-y;
      lift[j]=.5*(pressure+Math.sqrt(pressure*pressure+1.44));
    }
    for(let i=88;i<=rows;i++){
      const start=first+ring*i,w=fade((i-88)/14);
      for(let j=0;j<ring;j++){
        const point=start+j;
        pt.fromBufferAttribute(attr,point).addScaledVector(to,w*lift[j]);
        attr.setXYZ(point,pt.x,pt.y,pt.z);
      }
    }
  }
  // The inside of a wide leg brushes its neighbour during the passing
  // step. Compress the cloth on that side and release it as the legs part.
  const separate=(i,side,load)=>{
    const z=side*attr.getZ(i);
    if(z<4)attr.setZ(i,side*mix(z,4*Math.exp(.25*z-1),load));
  };
  function separateLegs(){
    for(let i=34;i<=rows;i++){
      const l=i*ring,r=l+secondPanel;
      const gap=attr.getX(r+quarter)+attr.getX(r+3*quarter)-
        attr.getX(l+quarter)-attr.getX(l+3*quarter);
      const load=fade((67-.5*Math.abs(gap))/34)*fade((i-34)/17);
      if(!load)continue;
      for(let j=0;j<=quarter;j++){
        separate(l+j,-1,load);
        separate(l+ring-1-j,-1,load);
        separate(r+j,1,load);
        separate(r+ring-1-j,1,load);
      }
    }
  }
  function pose(contacts,visible=true){
    mesh.visible=visible;
    anchor.updateMatrix();band.updateMatrix();
    hipMap.multiplyMatrices(anchor.matrix,band.matrix);
    for(const [j,leg] of feet.entries()){
      leg.foot.visible=visible;
      if(visible)leg.solve(...contacts[j]);
    }
    if(!visible)return;
    for(let i=0;i<attr.count;i++){
      const a=joints[2*i],b=joints[2*i+1],w=weights[i];
      pt.fromArray(rest,i*3);
      from.copy(pt).applyMatrix4(bones[a]);
      if(w>0)from.lerp(to.copy(pt).applyMatrix4(bones[b]),w);
      attr.setXYZ(i,from.x,from.y,from.z);
    }
    separateLegs();
    for(const leg of feet)settleHem(leg);
    attr.needsUpdate=true;
    poseNormals(geo);
  }

  return {pose,feet,band,hipMap,mesh};
}
