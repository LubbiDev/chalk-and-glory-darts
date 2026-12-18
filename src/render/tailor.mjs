// Studio outfits. The shirt, lapel, welt, facing, lining and knit
// borders are separate panels of one mesh. Positive X faces the desk.
import {sheet,neckSection} from './jersey.mjs?v=175';
import {studioSlacks} from './trousers.mjs?v=175';

const {min,max,abs,cos,sin,PI}=Math;
const g=(x,w)=>Math.exp(-((x/w)**2));
const mix=(a,b,t)=>a+(b-a)*t;
const sat=t=>min(1,max(0,t));
const ease=t=>{t=sat(t);return t*t*(3-2*t);};
const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const navy='#172035',ink='#0c1421',satin='#1e2a40',green='#0f3229';
const gold='#fcc756',brass='#d88f2c',ivory='#fff1d4',port='#8b1525';
const sidePair=[-1,1];

// Interpolate through pattern marks with a continuous cutting line.
function measure(nodes){
  return h=>{
    let i=0;
    while(i<nodes.length-2&&h>nodes[i+1][0])i++;
    const a=nodes[max(0,i-1)],b=nodes[i],c=nodes[i+1],d=nodes[min(nodes.length-1,i+2)];
    const dx=c[0]-b[0],t=sat((h-b[0])/dx);
    const p=(c[1]-a[1])/(c[0]-a[0]),q=(d[1]-b[1])/(d[0]-b[0]);
    return mix(b[1],c[1],ease(t))+dx*t*(1-t)*(p*(1-t)-q*t);
  };
}
function basePattern(p){
  const {fit}=p,des=p.id==='des';
  const collar=des?'#f5efeb':'#f1d4af';
  // Clothes bridge the hollows of the sternum. Along the side, long
  // diagonal tension folds run down from the front armhole notch.
  function outline(h,a){
    const [f,b,w]=fit.sections(h);
    const c=cos(a),s=sin(a),u=abs(a);
    const underarm=g(u-1,.52);
    const wisp=g(h+61,23)*(.24*cos(h*.21+4*a)+.12*cos(h*.73-2*a));
    const drag=h+40-22*(u-.77)+sin(3*a)*1.7;
    const bias=g(drag-4.12,4.78)-.86*g(drag,2.92)+.48*g(drag+6.69,3.13);
    const crease=des?1.1:2.18;
    const gather=h+72-5.18*cos(3.6*a+.85)-1.16*sin(7*a);
    const roll=(.62+.38*underarm)*(1.48*g(gather-2,4.42)-1.64*g(gather+3.73,2.63));
    const ridge=g(u-.61,.62)*g(h+62,22);
    const rake=h+64.74-16.2*sin(3.61*a+.24);
    const pleats=ridge*(1.9*g(rake-2.51,4.9)-1.46*g(rake+2.1,2.91)-.66*g(rake-8.1,5.82));
    const fold=des?.69*roll+.44*pleats:roll+pleats+2.34*g(gather+8.5,3.9)-1.76*g(gather+13.48,2.3);
    const pec=.59*g(u-.48,.28)*g(h+20,16)-.36*g(u,.12)*g(h+27,16);
    const delta=fit.chestFall(a,h)+pec+underarm*crease*bias+wisp+fold;
    return [.5*(f-b)+(.5*(f+b)+delta)*c,h,(w+.38*delta)*s,delta];
  }
  function wrap(h,a,d=0){
    const [x,,z]=outline(h,a);
    return [x+d*cos(a),h,z+d*sin(a)];
  }
  function at(h,z,d=0){
    const a=Math.asin(min(.997,max(-.997,z/fit.sections(h)[2])));
    return [outline(h,a)[0]+d,h,z];
  }
  function throat(h,a,d=0){
    const [x,,z,,,,shade,e]=neckSection(fit,false,p.full,h,a,d);
    const [u,,v]=wrap(max(10,h),a,d);
    return [mix(x,u,e),h,mix(z,v,e),0,0,-2,shade];
  }
  return {wrap,at,throat,collar,des,fit};
}

// Bare neck rolls underneath the top edge of the stand. The shirt
// front is exposed only above the other garments' V.
function dressShirt(parts,p,block){
  const {part,line,oval}=parts;
  const {at,wrap,throat,des,collar}=block;
  const pearl=des?'#ece9e2':'#e3c8a9';
  const gap=des?0:.246;
  const lowest=des?-54:-37;
  const aperture=h=>des?0:(7.38-.44*sin(.17*h))*sat((h-3.96)/12.8)**1.04;
  const plain=(h,z,d=0)=>{
    const under=abs(z);
    const crease=g(h+11,15)*(.37*sin(z*1.09-.21*h)+.43*sin(.51*z+.09*h));
    const edge=under-aperture(h);
    const flare=des?0:g(h-5,11)*(.78*g(edge-.78,1.31)+.41*g(edge-4,2.4));
    const top=des?.82*g(z,9.3)*g(h-15.2,5.8):.73*g(z,10.1)*g(h-13.45,3.21);
    return at(h,z,crease+flare+d-top);
  };
  // Close the chest, throat and nape with a single surface. The
  // tangents blend over the collarbone. Turn the shirt over the top
  // of this shell, behind the jaw and the knot of the tie.
  const throatShape=(u,v)=>{
    const a=PI*(2*v-1),h=-11.11+38.41*u;
    const [x,,z]=wrap(h,a,-1.06);
    const [nx,,nz,,,,ao]=throat(h,a,-1.24-3.43*ease((h-21)/6.21));
    const k=ease((h-7.67)/10.3);
    const cords=.68*g(abs(z)-.32*h-2.87,2.2);
    const hollow=g(h-3.3,7.18)*g(z,3.46);
    const edge=abs(z)-aperture(h);
    const form=.91*cords-1.01*hollow;
    const shade=.78-.31*g(edge,2.78)-.18*hollow-.36*g(h-12.9,7.93);
    const temple=ease((abs(a)-.42)/.45)*g(h-17.7,5.28);
    const seam=des?0:temple*1.73;
    const wide=mix(z,nz,k);
    const tighten=min(1,(des?19.51:16.32)/max(.001,abs(wide)));
    const side=wide*mix(1,tighten,temple);
    return [mix(x+form,nx,k)-seam*cos(a),h,side-seam*sin(a),0,0,-2,mix(shade,ao*.74,k)];
  };
  if(!des)p.throat=throatShape;
  // The closed shirt only exposes the last section above the knot.
  if(des)sheet(part,p.skin,27,92,(u,v)=>throatShape(.36+.64*u,v));
  // This seam is common to the stand and the two leaves. Both ends
  // of the collar turn forward, supporting the root of each point.
  const stand=(a,u,d=0)=>{
    const side=1-cos(a);
    const w=ease((abs(a)-gap)/1.31);
    const h0=mix(11.1,des?18.13:17.41,w);
    const h=mix(h0,mix(des?18.89:19.22,23.84,w)+1.25*side,u);
    const [x,,z]=wrap(h,a,-1.43-.78*w);
    const [cx,,cz]=throat(h,a,1.71+.53*sin(PI*u));
    const tuck=des?0:ease((abs(a)-.39)/.61);
    const across=mix(ease((h-13.69+1.35*w)/6.51),1,tuck);
    const radiate=.13+.41*sin(PI*u)+d-(des?1.04:2.16)*g(abs(a)-1.04,.71)*(1-u);
    const arc=abs(a)<1.3?cos(a*1.19):0;
    const width=mix(z,cz,across)+sin(a)*radiate;
    const back=ease((abs(a)-.49)/.44);
    const fit=des?width:width*mix(1,min(1,16.77/max(.01,abs(width))),back);
    return [mix(x,cx,across)+radiate*cos(a)+arc*.92,h,fit];
  };
  sheet(part,collar,13,74,(u,v)=>{
    const a=gap+(2*PI-2*gap)*v;
    return [...stand(a>PI?a-2*PI:a,u),a*17,u*8,24.25,.82-.13*u];
  });
  // Inside of the back collar rolls into the shirt, with no open seam
  // against the nape in the high angle.
  const facing=des?.33:.62;
  sheet(part,des?'#d4c6b9':'#debf9f',6,64,(u,v)=>{
    const a=facing+(2*PI-2*facing)*v;
    const [x,h,z]=stand(a>PI?a-2*PI:a,1);
    const depth=ease((min(a,2*PI-a)-facing)/.43)*u;
    return [x*(1-.216*depth),h-3.25*depth,z*(1-.216*depth),a*17,u*6,24,.86-.41*u];
  });
  for(const s of sidePair){
    function half(h,v){
      const z=s*mix(aperture(h),23.01-6.6*ease((h-8.01)/7.51),v),edge=abs(z)-aperture(h);
      const press=des?g(abs(z)-3.2,.88)*.42:g(edge-.22,.81)*.29;
      const tie=des?.49*g(z,5.41):0;
      const point=g(abs(z)-11.76,5.83)*g(h-7.31,7.74);
      const shade=.82-tie-.44*point-.19*g(h-11.81,5.48)-.24*g(abs(z)-21,5.6);
      return [...plain(h,z,press),z,h,24,shade];
    }
    sheet(part,collar,42,25,(u,v)=>half(mix(lowest,15.52,u),v),s<0);
    if(!des){
      const lap=(h,z,d)=>plain(h,s*(aperture(h)+z),d);
      // One side of the placket is turned under the other.
      sheet(part,pearl,26,8,(u,v)=>{
        const h=mix(-24.78,17.64,u),d=.73+.91*sin(v*PI)+s*.24;
        const z=3.49*v-1.09*(1-ease((h-1.82)/4));
        return [...lap(h,z,d),z,h,24,.86+.12*sin(v*PI)];
      },s<0);
      line('#b99674',.16,...steps(22,t=>lap(16.43-39.87*t,2.94,.84+s*.29)));
      line('#f3ddc2',.31,...steps(18,t=>lap(17.14-14.49*t,0,1.22+s*.29)));
      line('#845f48',.38,...steps(20,t=>lap(17.14-14.47*t,.12,.33)));
    }
    // The leaf of a spread collar forms a folded plane. Set the inner
    // edge against the tie and turn its point down over the facing.
    const leaf=(u,v,lift=0)=>{
      const tip=des?11.17:12.74+s*.96;
      const a=mix(des?.228:.246,1.39,v);
      const [topX,topH,topZ]=stand(a,1,.44);
      const bend=sin(PI*v),rise=sin(PI*u);
      const bottomH=mix(des?1.39:2.43+s*.81,des?13.44:14.22,v)+.52*bend;
      const h=mix(bottomH,topH,u);
      // A longer point on Des's starched spread. The Oxford rolls
      // more softly where the undone button opens Monty's placket.
      const edge=mix(tip,des?17.66:21.33,v)-.53*bend;
      const z=mix(edge,topZ,u)+rise*((des?-.24:-1.24)*(1-v)+1.19*bend);
      // The body section narrows sharply above the shoulder point.
      // Continue the fall on its tangent until it meets the stand.
      const x=at(min(16.21,h),z)[0]-1.18*max(0,h-16.21);
      const roll=(des?1.52:1.92)*rise*(1-.59*v)+1.42*bend;
      const sweep=(des?1.72:1.94)+roll+v*(des?3.86:2.13)+2.29*u;
      const front=mix(x+sweep,topX,u**3*(.79+.21*v))+(des?2.31*g(z-4.51,2.87)*g(h-17.36,3.41):0);
      return [front+lift+.31,h,z*s];
    };
    if(!des)sheet(part,'#c4a582',9,21,(u,v)=>{
      const [x,h,z]=leaf(.37+.63*u,v,0);
      const [tx,ty,tz]=stand(mix(.246,1.39,v),u,0);
      const w=(1-u)**1.6;
      return [mix(x,tx,w)-.52,mix(h,ty,w)-.16,mix(z,tz*s,w)-.31*s,z,h,24,.69+.09*sin(PI*v)];
    },s<0);
    sheet(part,collar,16,11,(u,v)=>{
      const pos=leaf(u,v);
      return [...pos,pos[2],pos[1],24.25,.86+.22*sin(v*PI)-.28*u*u-.22*g(v-.93,.16)+.12*g(v-.31-.18*u,.23)*sin(PI*u)];
    },s<0);
    const edgeCol=des?'#d6c7b7':'#d0ae85';
    for(const [i,edge] of [(t,d)=>leaf(0,t,d),(t,d)=>leaf(t,0,d),(t,d)=>leaf(t,1,d)].entries()){
      line('#534238',i===2?.25:.43,...steps(13,t=>edge(t,-.57)));
      line(edgeCol,.26,...steps(11,t=>edge(t,.04)));
    }
    line(pearl,.12,...steps(12,t=>leaf(.054,t,.16)));
    line(pearl,.12,...steps(12,t=>leaf(t,.058,.16)));
  }
  if(!des)for(const h of [.46,-9.17,-18.8]){
    const [x]=plain(h,0,1.77);
    oval('#694525',x,h,0,.59,1.38,1.26);
    oval('#c39154',x+.34,h,0,.51,1.01,1.04);
    oval('#fff4c2',x+.72,h+.41,.14,.23,.39,.33);
  }
}

function tie({line,part},block){
  const {at}=block;
  const width=measure([[-45,5.1],[-31,5.86],[-20,5.42],[-4,4.13],[5,3.4],[11,2.58],[14,2.13]]);
  const centre=h=>.34*sin(h*.12-.53)-.34;
  const strip=(h,v,lift=0)=>{
    const z=(2*v-1)*width(h),x=centre(h)+z;
    const gather=g(h-9.6,6.2)*(-1.16*g(z,.82)+.45*g(abs(z)-1.32,.62));
    const curl=1.26*sin(v*PI)+.21*sin(h*.412+2*v)*sin(PI*v);
    const tuck=.89*ease((-h-29)/10);
    return at(h,x,1.32+lift+curl+gather-tuck+g(h-11.4,5.2)*.84);
  };
  sheet(part,port,40,22,(u,v)=>{
    const h=mix(-44.64,14.17,u);
    const shadow=1-.43*g(h-11.7,2)-.34*g(h-8,7)*g(v-.5,.071);
    return [...strip(h,v),v*9,h,25,shadow];
  });
  for(const v of [0,1])line('#5f1321',.37,...steps(18,t=>strip(11.8-49*t,v,-.14)));
  // A half-Windsor with a tucked under-fold and a single dimple.
  const knot=measure([[9.93,2.76],[10.44,3.42],[14.1,5.21],[17.91,5.74],[19.26,4.22]]);
  sheet(part,'#971a27',19,24,(u,v)=>{
    const a=PI*(v*2-1),h=mix(9.93,19.24,u);
    const r=knot(h),z=sin(a)*r+.14*(u-.41);
    const curl=cos(a)*(1.48+1.81*ease(u*6)-2.38*ease((u-.84)/.16));
    const fold=h-17.48+z*.93;
    const x=at(h,0)[0]+2.71+curl+.33*cos(3*a+1.42*u)
      +.51*g(fold+1.09,1.21)-.82*g(fold,.67)-.72*ease((abs(z)-3.74)/1.06);
    const y=h+.119*z*(1-u)-.22*ease(u*3-2)*ease((abs(z)-3.03)/1.12);
    return [x,y,z,a*r,h,25,.71+.21*sin(PI*u)-.36*g(fold,.71)-.21*u];
  });
  const clip=t=>strip(-17.11+.29*t,-.025+1.05*t,.78+.28*cos(t*PI*2));
  line('#743825',.94,...steps(11,t=>clip(t).map((v,i)=>i===1?v-.36:v)));
  line(gold,.54,...steps(11,clip));
  line('#fef18a',.174,...steps(8,t=>clip(t).map((v,i)=>i===0?v+.47:i===1?v+.28:v)));
  line(brass,.44,clip(.42),clip(.59));
}

// A four-hole horn button, with turned brass rim and a small bar of
// thread. Tilt the whole button in the tangent plane of the panel.
function button({oval,loop,line},at,r,ang=0){
  const [x,h,z]=at,f=cos(ang),g=sin(ang);
  const pt=(off,y,l)=>[x+f*off+g*l,h+y,z-g*off+f*l];
  oval('#070d1a',...pt(0,-.31,0),r*.49,r*1.14,r*1.03,0,ang);
  oval('#624435',...pt(.27,0,0),r*.42,r*.93,r*.93,0,ang);
  loop(brass,...pt(.48,0,0),r*.884,.194,PI/2+ang);
  for(const j of [-1,1])line('#160e0d',r*.162,...[-1,1].map(i=>pt(.83,i*.27*r,j*.21*r)));
}

function blazer(parts,block){
  const {part,line,loop,oval}=parts;
  const {at,wrap,fit}=block;
  tie(parts,block);
  const opening=measure([[-57,0],[-39,.04],[-31,4.7],[-20,8.51],[-9,12.66],[6,15.43],[16,16.8]]);
  const jacket=measure([[-115,33.8],[-102,29],[-90,23.41],[-75,18],[-59,15.61],
    [-39,13.58],[-25,14.92],[-11,17.42],[3,18.2],[15,18.21],[19,13.22],[20.5,9.69]]);
  for(const s of sidePair){
    // The inner vest is darted at the waist. One placket overlaps the
    // other and opens into a soft V just below the keeper.
    const vest=(h,v,d=0)=>{
      const start=opening(h)-(s===1?1.69:0)*(1-ease((h+42)/5));
      const z=mix(start,min(31.6,fit.sections(h)[2]*.891),v);
      const tuck=g(h+84,14)*(.37*cos(.52*h+z*.43)+.24*sin(h*.91+z*.33));
      const roll=1.71*g(h+27,16)*g(v,.21)+1.06*g(h+38,8.46)*g(z,4.29);
      const dart=.69*g(z-11.74-.08*(h+49),.56);
      const dip=.56*(1-sin(.17*h))*g(h+76,16);
      return at(h,z*s,2.18+tuck+roll-dart+dip+d+.23*s);
    };
    const vestCut=(u,v,d=0)=>{
      const h=mix(-96.51-8.49*g(v-.26,.19),16.82,u);
      return vest(h,v,d);
    };
    sheet(part,'#192336',63,32,(u,v)=>{
      const pos=vestCut(u,v),[,h,z]=pos;
      const shade=1.07-.31*g(abs(z)-jacket(h),3.18)-.57*ease((abs(z)-jacket(h))/7);
      return [...pos,z*1.16+sin(.109*h+z*.25)*.31,h,21,shade];
    },s<0);
    line(ink,.61,...steps(30,t=>vestCut(t,0,.06)));
    line('#334052',.23,...steps(28,t=>vestCut(t,.012,.41)));
    line(ink,.61,...steps(18,t=>vestCut(0,t)));
    if(s===1)for(let j=0;j<5;j++){
      const h=-44.85-j*10.59;
      button(parts,vest(h,.047,.21),1.61);
    }
    // Jacket slopes over a two-piece canvas and breaks away from the
    // waistcoat at the hips. The roll line and notch have real edges.
    const panel=(h,a,lift=0)=>{
      const z=fit.sections(h)[2]*sin(a);
      const fold=g(z-22.3-.084*(h+30),.94);
      const shoulder=g(h-6,12)*g(a-1.01,.68);
      const flare=2.3*ease((-h-72)/39)+.71*g(h+43,15);
      const d=3.15+flare+lift+1.12*shoulder-.48*fold-3.43*ease((h-18)/3.52);
      const pt=wrap(h,a*s,d);
      pt[0]+=1.2*g(a-.43,.19)*g(h+48,58);
      return pt;
    };
    function front(h,z,lift=0){
      const a=Math.asin(min(.983,z/(fit.sections(h)[2]+3.48)));
      return panel(h,a,lift);
    }
    const cut=(u,v,lift=0)=>{
      // Bury the front binding in the gorge. The back can climb
      // to the nape without breaking the collar on either side.
      const h=mix(-113.47+6.69*g(v,.046),16.26+5.33*ease(v*6.1),u);
      const a=Math.asin(min(.98,jacket(h)/(fit.sections(h)[2]+3.18)));
      return panel(h,mix(a,PI,v),lift);
    };
    sheet(part,navy,69,62,(u,v)=>{
      const pos=cut(u,v);
      const [,h,z]=pos,shadow=g(h+9,26)*g(abs(z)-21.4,11.61);
      const pit=g(h+33,29)*g(abs(z)-43.57,7.5);
      return [...pos,v*116,h,20,.96-.44*shadow-.19*pit-.31*g(v,.0081)];
    },s<0);
    line(ink,.84,...steps(29,t=>cut(.91*t,0,.29)));
    line('#2a3447',.27,...steps(28,t=>cut(.91*t,.006,.17)));
    line(ink,.94,...steps(19,t=>cut(0,t)));
    const width=measure([[-59,.67],[-43,5.61],[-32,8.17],[-18,12.21],[-2,15.78],[9,17.46]]);
    function lapel(u,v,d=0){
      const h=mix(-57.1,6.94-3.78*v+3.11*max(0,(v-.56)/.44),u);
      const z=jacket(h)+v*width(h)-1.57*(1-v)*(1+sin(u*PI));
      const curl=(1.24+1.6*g(v-.13,.25)+1.64*sin(v*PI))*ease(u*7);
      return front(h,z,curl+d+.48);
    }
    sheet(part,satin,42,18,(u,v)=>{
      const pos=lapel(u,v),[,h,z]=pos;
      return [...pos,z,h,20,.89+.14*sin(v*PI)-.18*g(v-.97,.076)];
    },s<0);
    for(const fn of [(u,d)=>lapel(u,0,d),(u,d)=>lapel(u,1,d),(v,d)=>lapel(1,v,d)]){
      line(ink,.62,...steps(24,t=>fn(t,-.35)));
      line('#2c374e',.23,...steps(24,t=>fn(t,.23)));
    }
    // Upper collar, pitched across the notch.
    const rever=(u,v,d=0)=>{
      const h=mix(6.87-2.49*v+4.36*max(0,(v-.68)/.32),21.36-11.87*v,u);
      const z=mix(16.37-.88*u,31.34-.27*u,v);
      return front(h,z,2.82+1.89*sin(v*PI)+d-.86*u-2.91*g(v,.19)*ease((u-.12)/.46));
    };
    sheet(part,'#18253d',12,16,(u,v)=>{
      const pos=rever(u,v);
      return [...pos,pos[2],pos[1],20,.89+.13*sin(v*PI)];
    },s<0);
    line(ink,.68,...steps(11,t=>rever(0,t,-.28)));
    line('#344055',.23,...steps(11,t=>rever(0,t,.31)));

    line(ink,.38,...steps(10,t=>rever(1,.12+.88*t,-.18)));
    line('#344055',.18,...steps(11,t=>rever(1,.12+.88*t,.24)));
    // Pocket flap and its return. The open left breast pocket holds a
    // double silk point with a contrasting rolled hem.
    const welt=(u,v,d=0,lower=false)=>{
      const h=lower?-84.12+7.61*u+2.89*v:-30.61+5.63*u+2.31*v;
      return front(h,(lower?26.21:29.14)+(lower?18.04:13.41)*v,d+.42+u*.47);
    };
    if(s===-1){
      for(let j=0;j<2;j++){
        const square=(u,v,d=0)=>{
          const h=-25.17+u*(j?5.9:9.32)+v*1.7;
          const z=mix(28.06+j*3.42+6.81*u,36.72+j*2.79-.57*u,v);
          return front(h,z,.84+.4*j+.67*sin(v*PI)+d);
        };
        sheet(part,j?'#d5bba1':'#f6e0bd',10,9,(u,v)=>{
          const pos=square(u,v);
          return [...pos,pos[2],pos[1],25,.75+.23*u];
        },true);
        for(let k=0;k<2;k++)line(port,.29,...steps(12,t=>square(t,k,.15)));
      }
      const [x,h,z]=lapel(.81,.55,.7);
      oval(ink,x,h,z,.97,3.03,3.06,0,.43);
      loop(gold,x+.26,h,z,2.53,.42,PI/2+.43);
      loop('#138567',x+.42,h,z,1.67,.37,PI/2+.43);
      oval('#cf2232',x+.92,h,z,.46,1.21,1.26,0,.43);
    }
    for(const lower of s===-1?[false,true]:[true]){
      const sew=(u,v,d=0)=>welt(u,v,d,lower);
      sheet(part,navy,4,15,(u,v)=>{
        const pos=sew(u,v);
        return [...pos,pos[2],pos[1],20,.84+.13*u];
      },s<0);
      for(const j of [0,1])line(ink,.38,...steps(12,t=>sew(j,t,.17)));
      line('#31384c',.17,...steps(12,t=>sew(.91,t,.41)));
    }
    if(s===1)for(const h of [-65.7,-84.3])button(parts,front(h,jacket(h)+4.39,.87),2.32,-.42);
  }
}

function pullover(parts,block){
  const {part,line,oval}=parts;
  const {at,wrap,fit}=block;
  const vee=measure([[-93,0],[-23.61,0],[-16,6.42],[-7,12.46],[3,17.53],[9,18.74],[16,19.01],[18,18.79],[20.68,17.62]]);
  // The garment hangs free over the waistband, with slack taken up in
  // soft radiating tucks where the rib starts.
  function hem(a){
    return -83.5-1.02*cos(4*a+.51)-.81*sin(7*a-.23)-1.24*sin(a);
  }
  const surface=(h,a,d=0)=>{
    const v=h-hem(a);
    const loose=g(v-3.13,3.25);
    const pleat=(1.62*cos(a*16+h*.088+1.96)+.97*cos(a*23-h*.18))*g(v-9,11.3);
    const tuck=1.12*cos(6.58*a-h*.31)*g(h+64,14);
    const fall=1.87+1.88*loose+pleat+tuck-1.61*g(v+1.12,1.51);
    return wrap(h,a,fall+d-1.71*ease((h-11)/7));
  };
  const front=(h,z,d=0)=>{
    const a=Math.asin(min(.982,max(-.982,z/(fit.sections(h)[2]+1.51))));
    return surface(h,a,d);
  };
  // Knit front and back. The diamonds run true over the belly and
  // follow the drop at the waist. The lattice matches across the centre.
  for(const s of sidePair){
    function cut(u,v,d=0){
      const y=mix(-85,20.41,u);
      const w=fit.sections(y)[2];
      const a=s*mix(Math.asin(min(.987,vee(y)/(w+1.51))),PI,v);
      const h=mix(hem(a)-1.21,20.41,u);
      return [...surface(h,a,d),a];
    }
    sheet(part,'#ededec',77,83,(u,v)=>{
      const [x,h,z,a]=cut(u,v);
      const drop=h-hem(a),side=abs(a);
      const over=ease((h+8)/23);
      const bias=over*(1-ease((side-1.38)/1.47));
      // Cut the yoke in the shoulder plane. At a deep forward lean
      // the diamonds continue over the crest at the same gauge.
      const yoke=ease((h+2.14)/17.41);
      const rise=h+bias*(8.16+4.7*over+2.21*side);
      const y=mix(rise,35.1+.42*h-.96*x,yoke)
        -1.76*g(h+47,32)*cos(3*a)+.58*g(drop-3,11)*cos(a*17)+.91*g(h+62,21)*sin(9*a-.241*h);
      const span=mix(50.8*a,1.014*z+6.57*a,bias);
      const w=mix(span,z*1.11,yoke)-1.27*g(drop-5,15)*sin(a*13)+.47*g(h+62,23)*sin(10*a-.32*h);
      const ao=.97-.21*g(drop-1.41,2.14)-.12*g(drop-7.81,3.54)
        -.23*g(side-.91,.24)*g(h+11,24)-.31*g(v,.028)*ease((h+33)/12);
      return [x,h,z,w,y,22,ao];
    },s<0);
    // Sweep the doubled V rib over the shoulder and around the nape.
    const rib=(u,v,d=0)=>{
      const t=min(.89,u*1.31),turn=sat((u*1.31-.89)/.42);
      const h=mix(-22.39-6.34*v,16.21+.27*v,t);
      const w=vee(h+v*6.41*(1-t))*(1-.12*ease((t-.31)/.59));
      const z=w+v*(6.11+1.23*t)*ease(t*4.61);
      const lift=sin(.5*PI*sat(turn/.43));
      const a=mix(Math.asin(z/(fit.sections(h)[2]+1.51)),PI,turn**1.26);
      const y=mix(h,20.72-1.96*v,lift);
      const round=sin(v*PI);
      const [x,,b]=surface(y,s*a,1.76+1.19*round+d-1.66*ease((y-9)/7)-1.98*lift*(1-v));
      return [x,y+lift*(.68*round+.38+d),b];
    };
    sheet(part,green,52,10,(u,v)=>{
      const q=rib(u,v);
      return [...q,79*u,v*6,23,.91+.07*sin(v*PI)];
    },s<0);
    for(const [v,r,c,d] of [[0,.57,'#0a2720',-.41],[1,.68,'#08241c',-.31],
      [.298,.46,'#d39c42',.16],[.57,.32,'#fbe3a6',.21]]){
      line(c,r,...steps(43,t=>rib(t,v,d)));
    }
    // The armhole binding turns over the sleeve cap into the back.
    const trim=(u,v,d=0)=>{
      const t=sat((u-.65)/.35);
      const arch=sin(PI*t);
      const h=mix(-39.64,8.59,min(1,u/.65));
      const r=abs(h+9.44)/29;
      const a=.864+.25*r**2+.169*(1-v)-.057*g(h+6,11);
      const y=h+arch*(5.07+1.81*v)+.86*sin(PI*arch)*v;
      const q=surface(y,s*mix(a,PI-a,t),.56+sin(v*PI)*.91+d);
      q[1]+=arch*(.39+.42*sin(v*PI)+.51*d);
      return q;
    };
    sheet(part,green,39,8,(u,v)=>{
      const q=trim(u,v);
      return [...q,56*u,6.2*v,23,.72+.19*v];
    },s===1);
    for(const k of [0,1]){
      line(k?'#143a2f':'#091c18',k?.43:.66,...steps(29,t=>trim(t,k)));
    }
  }
  const band=(u,v,d=0)=>{
    const a=PI*(2*v-1);
    const h=mix(-94.83+.71*sin(3*a),hem(a)+.51,u);
    return wrap(h,a,1.04+d+sin(u*PI)*.64+.56*g(u-.11,.105)-.51*g(u-.93,.079));
  };
  sheet(part,'#12352c',11,112,(u,v)=>{
    const q=band(u,v);
    return [...q,336*v,u*10,23,.93-.43*g(u-.96,.12)-.21*g(u,.13)];
  });
  for(const k of [.02,.94])line('#0e231e',.43,...steps(78,t=>band(k,t,.26)));
  // A tiny gold flight pin, sewn to the jumper on the heart side.
  const dart=(t,d=0,z=0)=>front(-22.92+12.15*t,-21.96-10.81*t+z,1.07+d);
  line('#170e0e',1.13,...steps(10,t=>dart(t,-.92)));
  line(gold,.52,...steps(11,t=>dart(t)));
  line(brass,.76,dart(.23),dart(.45));
  line('#fee792',.28,dart(.23,.68),dart(.44,.68));
  for(let i=0;i<2;i++){
    const pt=dart(.85,.24,i*.99-.49);
    oval(gold,...pt,.81,2.71,1.16,0,.51,-.74+.22*i);
  }
  line('#fee792',.23,dart(.67,.84),dart(1.026,.76));
}

export function studioDress(parts,p){
  const block=basePattern(p);
  studioSlacks(parts,p);
  dressShirt(parts,p,block);
  if(block.des)blazer(parts,block);
  else pullover(parts,block);
}
