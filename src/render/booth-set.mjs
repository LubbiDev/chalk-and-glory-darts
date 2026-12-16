// The box is modelled in the players' coordinates. Wood, enamel and
// steel share the same geometry batches. Only the chair and pencil move.
import * as T from '../../vendor/three/three.module.min.mjs?v=148';
import {sculpt} from './players.mjs?v=148';

const {sin,cos,PI}=Math,vec=(...v)=>new T.Vector3(...v);
const brass='#d79038',gold='#f8bf58',ebony='#13161c',russet='#55261b';
const plain=0,metal=1,walnut=2,leather=3,enamel=4,paper=5,pool=6,plastic=7;
export const deskY=-69;

// Rounded edges matter at the back of the monitor and on the sill,
// where the long reflection from the gallery runs along the bevel.
function bevel(w,h,d,r){
  if(!r)return new T.BoxGeometry(w,h,d);
  const g=new T.BoxGeometry(2,2,2,5,5,5);
  const {position:p,normal:n}=g.attributes;
  const q=vec(),k=vec(),a=vec();
  const rx=Math.min(r,.5*w),ry=Math.min(r,.5*h),rz=Math.min(r,.5*d);
  for(let i=0;i<p.count;i++){
    q.fromBufferAttribute(p,i);
    k.set(Math.sign(q.x),Math.sign(q.y),Math.sign(q.z));
    q.addScaledVector(k,-.2).normalize();
    a.set(q.x/rx,q.y/ry,q.z/rz).normalize();
    n.setXYZ(i,a.x,a.y,a.z);
    p.setXYZ(i,(.5*w-rx)*k.x+rx*q.x,(.5*h-ry)*k.y+ry*q.y,(.5*d-rz)*k.z+rz*q.z);
  }
  return g;
}

function furnish(parent,hands,build){
  const mesh=sculpt(parent,0,0,0,({part})=>{
    function add(g,c,kind,x=0,y=0,z=0,rx=0,ry=0,rz=0){
      const {uv,position}=g.attributes;
      const values=new T.BufferAttribute(new Float32Array(position.count*3),3);
      for(let i=0;i<position.count;i++)values.setXYZ(i,uv.getX(i),uv.getY(i),kind);
      g.setAttribute('finish',values);
      part(g,c,x,y,z,rx,ry,rz);
    }
    function box(c,m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
      add(bevel(w,h,d,r),c,m,x,y,z,rx,ry,rz);
    }
    function oval(c,m,x,y,z,w,h,d){
      add(new T.SphereGeometry(1,16,12).scale(w,h,d),c,m,x,y,z);
    }
    function cord(c,m,r,...points){
      const path=points.length===2?new T.LineCurve3(...points.map(p=>vec(...p))):
        new T.CatmullRomCurve3(points.map(p=>vec(...p)));
      add(new T.TubeGeometry(path,points.length===2?1:points.length*5,r,9),c,m);
    }
    function lathe(c,m,x,y,z,profile,tilt=0,lean=0,steps=36){
      const pts=profile.map(p=>new T.Vector2(...p));
      add(new T.LatheGeometry(pts,steps),c,m,x,y,z,tilt,0,lean);
    }
    build({box,oval,cord,lathe});
  });
  mesh.receiveShadow=true;
  mesh.material.onBeforeCompile=shader=>finishRoom(shader,hands);
  return mesh;
}

function finishRoom(shader,hands){
  shader.uniforms.contacts={value:hands};
  const shared='varying vec3 roomP; varying vec3 prop;\n';
  shader.vertexShader=shared+'attribute vec3 finish;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    roomP=position;
    prop=finish;
  `);
  shader.fragmentShader=shared+`
    uniform vec3 contacts[20];
    float hash21(vec2 p){
      vec3 d=fract(p.xyx*vec3(.1031,.103,.0973));
      d+=dot(d,d.yzx+33.33);
      return fract((d.x+d.y)*d.z);
    }
    float grain(vec2 p){
      vec2 q=floor(p),a=fract(p);
      a=a*a*(3.-2.*a);
      return mix(mix(hash21(q),hash21(q+vec2(1.,0.)),a.x),
        mix(hash21(q+vec2(0.,1.)),hash21(q+vec2(1.,1.)),a.x),a.y);
    }
    float bar(float x,float width){
      return 1.-smoothstep(width*.35,width+fwidth(x),abs(x));
    }
    float scoreGrid(vec2 p){
      vec2 a=abs(p-.5);
      if(max(a.x,a.y)>.442)return 1.;
      vec2 q=abs(fract((p-.06)*vec2(18.,9.)/.88+.5)-.5);
      float lines=max(bar(q.x,.052),bar(q.y,.026));
      float divider=bar(a.y-.22,.004)+bar(a.x-.44,.005);
      vec2 cell=(p-.06)*vec2(18.,9.)/.88;
      float vary=hash21(floor(cell));
      vec2 xy=fract(cell)-.5;
      float ink=bar(xy.x+.21*xy.y+.087*sign(xy.x),.2)*bar(xy.y,.31);
      float tally=step(.66,vary)*step(cell.x,8.)*ink;
      return 1.-.63*max(max(lines,.9*tally),min(1.,divider));
    }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float m=prop.z;
    bool brass=abs(m-1.)<.1, wood=abs(m-2.)<.1, hide=abs(m-3.)<.1;
    bool cup=abs(m-4.)<.1, sheet=abs(m-5.)<.1, counter=abs(m-6.)<.1;
    if(wood||counter){
      vec2 u=vec2(roomP.z,roomP.x+roomP.y);
      float b=grain(u*vec2(.024,.072));
      u.y+=b*1.93+sin(.064*u.x)*.69;
      float longGrain=grain(u*vec2(.053,.87));
      float pores=grain(u*vec2(.287,3.13));
      diffuseColor.rgb*=.42+b*.54+longGrain*.69+pores*.42;
    }else if(hide){
      float wrinkle=sin(.72*roomP.y+.22*roomP.z+5.3*grain(roomP.yz*.073));
      diffuseColor.rgb*=.64+.49*grain(roomP.yz*2.67)+.107*wrinkle;
    }else if(sheet){
      diffuseColor.rgb*=scoreGrid(prop.xy)*(.94+.09*grain(roomP.xz*5.7));
    }
  `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=brass?.226:cup?.217:sheet?.79:hide?.48:m>6.5?.695:.368;
  `).replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    metalnessFactor=brass?.62:.047;
  `).replace('#include <opaque_fragment>',`
    vec3 V=normalize(vViewPosition);
    vec3 R=reflect(-V,normal);
    float fres=pow(1.-clamp(dot(normal,V),0.,1.),3.);
    float key=bar(R.x+.52+.117*R.y,.17)+.47*bar(R.x-.57,.08);
    float sky=bar(R.y-.37,.24);
    vec3 strip=vec3(1.,.48,.154)*key+.41*vec3(.41,.73,1.)*sky;
    if(brass){
      outgoingLight+=vec3(.118,.051,.009)+strip*vec3(1.72,1.28,.61);
      outgoingLight*=.92+.13*grain(roomP.xy*3.6);
      if(roomP.x< -81.)outgoingLight*=.18+.57*bar(roomP.y-99.,32.)+.92*bar(roomP.y+34.,18.);
    }else if(!sheet){
      outgoingLight+=strip*(.016+.094*fres)*(cup?2.42:1.);
      outgoingLight+=fres*vec3(.027,.022,.019);
      if(hide)outgoingLight+=.034*strip+.04*sky*vec3(.19,.35,.42);
      if(roomP.x< -104.&&wood){
        float edge=bar(abs(prop.x-.5)-.48,.32);
        outgoingLight+=(.13+.75*edge)*vec3(.47,.152,.026)*(bar(roomP.y-105.,27.)+bar(roomP.y+35.,17.));
      }
    }
    if(cup&&length(roomP.xz)<1.2)outgoingLight*=1.-.61*bar(roomP.y,9.);
    // Polished walnut picks up the bases of the pencil tin and mug.
    // Trace the camera ray against a vertical strip at each prop.
    if(counter&&normal.y>.5){
      vec2 view=roomP.xz-cameraPosition.xz;
      vec2 ray=normalize(view);
      float noise=grain(roomP.xz*vec2(2.76,.36));
      vec3 glow=vec3(1.,.43,.102)*bar(roomP.z-106.,37.)+
        vec3(.17,.36,.41)*bar(roomP.z+96.,26.);
      outgoingLight=mix(outgoingLight,.37*outgoingLight+.44*glow,.38+.11*noise);
      for(int k=0;k<2;k++){
        bool mug=k==0;
        vec2 toCup=vec2(144.,mug?128.:-132.)-roomP.xz;
        float dist=dot(ray,toCup);
        float side=dot(vec2(-ray.y,ray.x),toCup)+.87*(noise-.5);
        float radius=mug?11.34:9.41;
        float soft=.59+max(0.,dist)*.051;
        float height=dist*(cameraPosition.y-roomP.y)/length(view);
        float mask=smoothstep(1.,11.,dist)*(1.-smoothstep(radius-soft,radius+soft,abs(side)));
        float ring=bar(height-3.41,1.42);
        float glint=bar(side-.36*radius,soft+1.2)+.71*bar(side+.62*radius,soft+.8);
        vec3 reflection=vec3(.011,.007,.009)+vec3(1.,.41,.082)*
          (mug?.21*glint+.39*ring:.17+.61*glint);
        outgoingLight=mix(outgoingLight,reflection,mask*(.64+.21*noise)*exp(-.041*height));
      }
    }
    if(counter||sheet){
      float shadow=0.,pad=0.;
      for(int i=0;i<20;i++){
        vec3 v=roomP-contacts[i];
        if(i==0){
          shadow+=1.59*exp(-.57*dot(v.xz,v.xz)-abs(v.y)*.41);
          continue;
        }
        float height=max(0.,-v.y-2.);
        bool heel=(i%5)==4;
        vec2 d=v.xz/((heel?vec2(8.,6.7):vec2(4.1,2.62))+height*.21);
        pad=max(pad,exp(-.83*dot(d,d)-height*.38));
        vec2 q=v.xz/((heel?vec2(19.,17.):vec2(11.,13.))+height*.34);
        shadow+=(heel?.52:.24)*exp(-1.24*dot(q,q)-height*.16);
      }
      shadow+=1.03*pad;
      float rim=abs(roomP.z);
      shadow+=exp(-.009*pow(abs(rim-139.),2.)-.005*pow(abs(roomP.x-144.),2.));
      shadow+=.76*(1.-smoothstep(37.,62.,rim))*exp(-.011*pow(abs(roomP.x-149.),2.));
      outgoingLight*=1.-.94*min(1.,shadow);
    }
    #include <opaque_fragment>
  `);
}

function chair(scene,hands,des){
  const chair=furnish(scene,hands,({box,oval,cord})=>{
    const leatherColour=des?'#231e20':'#321918';
    box(ebony,leather,-4,-51,0,14,136,132,16);
    box(leatherColour,leather,1,-49,0,17,136,129,15.1);
    for(const s of [1,-1]){
      box('#201b1d',leather,4,-51,47*s,15,126,27,12.85);
      cord('#6a4431',plain,.64,[3,-93,65*s],[3,2,65*s],[4,11,62*s],
        [5,16,56*s],[5.4,17.3,49*s],[5.4,17.3,23*s],[5.4,17.3,0]);
      cord('#3b2c27',plain,.42,[9,-89,35*s],[9,-3,35*s],[8,7,38*s],[7,13,43*s],[6,17,47*s]);
      for(let i=0;i<4;i++)oval('#654325',plain,8.48,11.4,s*(13+i*11),.6,.59,.6);
      box(ebony,leather,60,-83,s*68,82,18,23,7.3);
      box('#502c1b',walnut,64,-96,s*68,79,11,20,4.8);
      box(ebony,plain,90,-108,s*68,9,40,11,2);
    }
    for(const z of [-25,0,25])for(const y of [-22,2]){
      oval(ebony,leather,9.8,y,z,.86,3.11,3.11);
      oval('#714631',leather,10.7,y+.3,z,.39,1.98,1.98);
    }
  });
  chair.position.set(-61,des?11:5,des?101:-89);
  return chair;
}

function windowFrame(scene,hands){
  furnish(scene,hands,({box})=>{
    const iron='#1c1d22';
    for(const z of [209,6,-177]){
      for(const [x,off,d,c,m] of [[-120,0,23,ebony,plain],[-116,0,17,iron,plain],
        [-109,0,12,'#35251f',walnut],[-107,7,1.48,brass,metal],[-107,-7,1.03,'#794726',metal]]){
        // Continue the full rake beyond the tall two-shot. Keep the
        // same intersection at the sill as the tight broadcast view.
        box(c,m,x,13,z+off,10,1800,d,Math.min(1,d/3),-.209);
      }
    }
    box('#231813',walnut,-98,-165,0,37,226,1150,1);
    box('#572f1f',walnut,-101,-61,0,57,16,1150,1.8);
    box('#a35d2e',metal,-73,-57,0,3.1,2.15,1150,.49);
    box('#1b1715',plain,-98,-49,0,40,5,1150,1.18);
    box(brass,metal,-84,-46,0,7,1.7,1150,.28);
  });
}

function desk(scene,hands){
  const y=deskY;
  furnish(scene,hands,({box})=>{
    box('#5c2c20',pool,136,y-7,0,80,14,862,1.83);
    box(russet,walnut,132,y-24,0,76,34,860,3.46);
    box(brass,metal,172,y-11,0,9,1.2,860,.46);
    // The live call can open the two-shot all the way to a square.
    // Recess the desk front below the lip so it screens both seats
    // even at the bottom of the crane move.
    box('#2b1918',walnut,147,y-118,0,12,168,854);
    box('#111e21',leather,154,y-121,0,3,144,846);
    box('#41241f',walnut,153,y-46,0,12,7,854);
    for(const z of [-172,0,172])box('#321c19',walnut,156,y-121,z,6,147,9);
    // On a portrait stage the bottom rail and plinth remain in frame.
    box('#351c17',walnut,149,y-198,0,15,11,859);
    box('#704329',metal,157,y-194,0,1.31,1.39,855);
    box('#201417',leather,145,y-383,0,12,368,854);
    for(const [x,z,turn,w,d] of [[137,69,.13,36,53],[135,-84,-.126,36,53],[114,-145,.117,31,49]]){
      box('#3e2015',walnut,x,y+.72,z,w,1.44,d,.6,0,turn);
      box('#f5d9ac',paper,x,y+1.64,z,w-1.3,.39,d-1.72,0,0,turn);
      box('#fff3d6',paper,x,y+1.92,z,w-3,.13,d-4,0,0,turn-.024);
      const u=x+.48*w*cos(turn),v=z-.48*w*sin(turn);
      box('#b97c42',metal,u,y+1.89,v,4,1.22,d*.41,.5,0,turn);
      box(ebony,plain,u-.54,y+2.32,v,2.75,.7,d*.36,.22,0,turn);
      box(gold,metal,u-1.39,y+2.74,v,1.02,.49,d*.28,.1,0,turn);
    }
    box('#ffe9be',paper,124,y+.18,118,27,.29,27,0,0,-.16);
  });
  const effects=furnish(scene,hands,({box,oval,cord,lathe})=>{
    // The back of the low confidence monitor seen across the desk.
    const x=150,z=-4;
    box(ebony,enamel,x,y+4,z,8,33,93,3,0,0,.546);
    box('#282427',enamel,x+2.5,y+4,z,7.7,31,92,2.93,0,0,.546);
    box('#15141a',plastic,x+4,y+3,z,7.4,27,89,3.3,0,0,.546);
    box('#05060b',plastic,x+3.4,y+11,z,1,5.2,57,.39,0,0,.546);
    for(let j=-31;j<=31;j++)box('#221e1d',plastic,x+3.86,y+11.2,z+j*.88,.47,4.79,.49,0,0,0,.546);
    for(const s of [-1,1]){
      oval('#080709',plain,x+3.32,y+11.4,z+s*38.4,.77,.97,.96);
      oval('#423731',metal,x+3.81,y+11.67,z+s*38.4,.28,.51,.52);
    }
    box(ebony,plastic,x+10.6,y+.5,z,12,8.2,27,1.6);
    // Enamel mug with rolled brass lip and foot.
    const a=144,b=128;
    lathe('#131419',enamel,a,y,b,[[.01,.3],[10.2,.3],[11.1,1.4],[11.31,3],[11.21,28],[11.04,29],[10.36,29.1],[9.74,28],[9.71,2],[.01,2]]);
    for(const h of [1,28.33])lathe(brass,metal,a,y+h,b,[[10.2,0],[11.51,.11],[11.54,1.39],[11.32,1.68],[10.24,1.68],[9.8,.71]]);
    lathe('#120804',enamel,a,y+25,b,[[9.91,0],[.01,0]]);
    cord(brass,metal,1.61,[a,y+23,b+10],[a,y+23,b+16],[a,y+17,b+19],[a,y+10,b+17],[a,y+8,b+10]);
    // Brass stationery cup, two pens and a propelling pencil.
    const f=144,g=-132;
    lathe('#b66f2f',metal,f,y,g,[[.01,.1],[10.3,.14],[10.5,1.4],[9.4,2.41],[9.17,23.2],[9.54,24],[9.21,24.62],[8.01,24.53],[7.93,2],[.1,2]]);
    for(let i=0;i<3;i++){
      const z=g+(i-1)*2.58,tilt=(i-1)*.118,lean=.078-.06*i;
      const h=i===2?41:37;
      lathe(i?ebony:brass,i?enamel:metal,f+(i-1)*.78,y+1,z,[[.1,0],[1.24,1],[1.29,h],[1.11,h+1],[.01,h+1]],tilt,lean,16);
      lathe(gold,metal,f+(i-1)*.78,y+1,z,[[1.16,h-6],[1.48,h-5],[1.44,h-4],[1.26,h-4],[1.27,h],[1.39,h+.35],[.01,h+.89]],tilt,lean,16);
    }
  });
  effects.castShadow=true;
}

export function furniture(scene){
  const hands=Array.from({length:20},()=>vec());
  windowFrame(scene,hands);
  desk(scene,hands);
  chair(scene,hands,true);
  const seat=chair(scene,hands,false);
  return {hands,seat};
}

// Support the shaft at the web of the thumb and between the pads
// of the first two fingers. Keep the graphite tip in hand coordinates.
const socket=vec(22.9,7,-9.33),direction=vec(.78,-.547,-.491).normalize();
export const nib=socket.clone().addScaledVector(direction,25.2);
export function pencil(hand,hands){
  const pencil=furnish(hand,hands,({lathe})=>{
    lathe('#ffae23',enamel,0,0,0,[[.01,-13],[1.02,-13],[1.08,20],[.01,20]],0,0,6);
    lathe('#e6bb79',plain,0,0,0,[[1.08,20],[.27,24],[.01,24]],0,0,6);
    lathe('#1e1820',plain,0,0,0,[[.27,24],[.02,25.2]],0,0,8);
    lathe(brass,metal,0,0,0,[[1,-13.3],[1.16,-13],[1.16,-9],[1,-8.9]],0,0,12);
    lathe('#b95847',plain,0,0,0,[[.01,-15.7],[.9,-15.7],[1,-13],[.01,-13]],0,0,12);
  });
  pencil.position.copy(socket);
  pencil.quaternion.setFromUnitVectors(vec(0,1,0),direction);
  pencil.castShadow=true;
  return pencil;
}
