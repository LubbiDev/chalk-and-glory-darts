// The spare room. One board unit is 100 mm, measured from the sisal face.
// Static contact and window light keep this independent of the venue rigs.
import * as T from '../../vendor/three/three.module.min.mjs?v=175';

const wall=-.40, tau=2*Math.PI;
const printX=-5.08, printY=.28, printW=2.58, printH=3.58, tilt=.019;
const ledgeY=-.86;
function sheet(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c.getContext('2d');
}

// Pigment, plaster aggregate and roughness share a seamless detail map.
// Filter the same high-frequency grain at two scales to get the ridges
// where an uneven skim of paint catches the light from the side.
function plaster(){
  const n=256, data=new Uint8Array(n*n*4);
  let seed=196027;
  for(let i=0;i<data.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    data[i]=seed>>>24;
  }
  const tex=new T.DataTexture(data,n,n);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.magFilter=T.LinearFilter;
  tex.minFilter=T.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

// An old screen print of a local winter pairs night. A ticket is tucked
// into the frame rather than printed over the art. Both use this sheet.
function keepsakes(){
  const c=sheet(512,1024);
  const cream='#e6ce9f',ink='#1f3940',red='#ab4537',sky='#407072',sun='#dd9150';
  const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
  const disc=(x,y,r,t)=>{c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
  function path(points,t){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fillStyle=t;c.fill();
  }
  function label(txt,x,y,width,height,colour,font='Arial Black, Arial, sans-serif'){
    c.save();c.fillStyle=colour;c.textAlign='center';c.font='900 '+height+'px '+font;
    c.translate(x,y);c.scale(width/c.measureText(txt).width,1);
    c.fillText(txt,0,0);c.restore();
  }
  box(0,0,512,1024,cream);
  box(20,20,472,728,ink);box(25,25,462,718,cream);
  box(36,36,440,538,sky);
  c.save();c.beginPath();c.rect(36,36,440,538);c.clip();
  disc(325,298,148,sun);
  for(const [x,y,w] of [[15,196,142],[301,365,136],[104,235,102],[409,308,92],[270,386,92]]){
    path([[x,y],[x+w,y-7],[x+w-15,y],[x+1.4*w,y+3],[x+14,y+7]],'#f1d39c93');
  }
  // A railway arch, chimney pots, TV aerials and the last lights at home.
  for(let j=0;j<24;j++){
    const x=j*21,y=398+Math.sin(j*2.12)*18;
    box(x,y,23,126,'#786950');box(x+13,y-19,5,25,'#786950');
  }
  box(292,378,220,108,red);
  for(let i=0;i<4;i++){
    const x=321+i*58;
    disc(x,429,21,ink);box(x-21,429,42,55,ink);
    box(x-26,370,2,11,ink);
  }
  box(290,368,247,3,ink);
  for(let i=0;i<7;i++){
    const x=-8+i*83,y=396+Math.sin(i*1.76)*32+(i>3?49:0);
    box(x+5,y-22,11,51,ink);box(x+4,y-23,13,4,ink);box(x+8,y-31,5,10,ink);
    if(i===1||i===5){
      box(x+37,y-51,2,55,ink);
      for(let k=0;k<3;k++)box(x+24+k*4,y-46+k*6,28-8*k,2,ink);
    }
    path([[x-4,y+43],[x+14,y],[x+70,y],[x+88,y+43]],ink);
    box(x,y+39,85,145,ink);box(x+2,y+44,78,4,red);
    for(let k=0;k<3;k++){
      const X=x+8+24*k;
      box(X,y+62,13,21,(i+k)%3===1?cream:sky);
      box(X+5,y+61,2,23,ink);box(X,y+68,16,2,ink);
      box(X-2,y+83,17,3,'#9e7857');
    }
    box(x+7,y+99,19,72,red);box(x+37,y+100,33,29,i%2?sky:sun);
    box(x+52,y+97,3,34,ink);box(x+37,y+109,33,3,ink);
  }
  c.save();c.translate(266,250);c.rotate(-.46);
  for(let i=0;i<3;i++)box(-310,-8+9*i,197+12*i,2.8,cream);
  path([[-103,-5],[139,-7],[229,0],[139,7],[-103,5]],ink);
  path([[37,-10],[133,-12],[152,1],[137,10],[37,10]],cream);
  for(let i=0;i<8;i++)box(47+11*i,-10,5,20,ink);
  path([[-70,0],[-149,-59],[-214,-45],[-196,0],[-214,45],[-149,59]],cream);
  path([[-85,0],[-150,-50],[-200,-40],[-185,0],[-200,40],[-150,50]],red);
  path([[-71,0],[-182,-12],[-203,0],[-182,12]],ink);c.restore();
  c.restore();
  label('EAST END',256,121,389,85,cream);
  label('WINTER PAIRS',256,659,396,86,ink);
  box(52,681,409,3,red);
  label('D A R T S    •    1 9 9 8',176,720,230,29,red,'Georgia, serif');
  box(0,768,512,158,'#ede0bb');
  box(8,776,496,142,red);box(12,780,488,134,'#ede0bb');
  label('PAIRS  FINAL',198,839,322,64,ink);
  label('A D M I T    T W O',176,893,262,36,ink);
  for(let j=0;j<12;j++)box(386,779+j*12,3,6,ink);
  c.save();c.translate(465,849);c.rotate(-Math.PI/2);label('0683',0,0,108,45,red);c.restore();
  c.save();c.translate(318,855);c.rotate(-.31);
  c.globalAlpha=.69;c.beginPath();c.arc(0,0,54,0,tau);c.lineWidth=6;c.strokeStyle=red;c.stroke();
  label('PAID',0,14,98,39,red);c.restore();
  box(0,928,512,96,'#cf9f61');
  label('DOUBLES   •   1998',256,992,397,51,'#59351e','Georgia, serif');
  const tex=new T.CanvasTexture(c.canvas);
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

// Soft shadows are attached to the objects in board space. They do not
// require a light, a depth pass, or a shadow map on the playing surface.
function contact(){
  const c=sheet(1024,512);
  c.fillStyle='white';c.fillRect(0,0,1024,512);
  c.translate(512,256);c.scale(50,-50);
  function cast(x,y,blur,alpha,shape){
    c.save();c.translate(x,y);c.globalAlpha=alpha;c.fillStyle='#000';
    c.shadowColor='black';c.shadowBlur=blur*50;
    c.shadowOffsetX=1024;c.translate(-1024/50,0);shape();c.restore();
  }
  function picture(){
    c.rotate(tilt);c.fillRect(-printW/2,-printH/2,printW,printH);
  }
  cast(printX,printY,.095,.66,picture);
  cast(printX+.11,printY-.136,.135,.63,picture);
  cast(printX+.19,printY-.20,.35,.46,picture);
  function shelf(){c.fillRect(3.70,ledgeY-.20,4.22,.21)}
  cast(.008,-.06,.105,.73,shelf);
  cast(.18,-.13,.32,.56,shelf);
  cast(.48,-.41,.48,.61,()=>{
    c.fillRect(3.68,ledgeY-.23,4.28,.56);
    c.fillRect(4.02,ledgeY,.86,.48);c.fillRect(4.33,ledgeY+.36,.23,.77);
    c.beginPath();c.arc(4.45,ledgeY+1.24,.54,Math.PI,tau);c.fill();
    c.fillRect(4,ledgeY+1.2,.90,.70);c.fillRect(5.46,ledgeY,.93,.98);
    c.fillRect(6.71,ledgeY,.96,1.65);
  });
  for(const [x,len,tip] of [[4.69,1.20,.074],[5.15,.856,-.049]]){
    for(const [dx,dy,spread,weight] of [[.011,-.03,.095,.39],[.163,-.18,.166,.45]]){
      cast(x+dx,ledgeY-.18+dy,spread,weight,()=>{
        c.rotate(tip);c.fillRect(-.095,-len,.19,len);
        c.beginPath();c.arc(0,-len-.24,.25,0,tau);c.fill();
      });
    }
  }
  cast(.045,-.03,.076,.51,()=>c.fillRect(.402,-4.04,.042,.67));
  cast(.464,-.083,.075,.66,()=>c.fillRect(-.045,-3.79,.095,.077));
  cast(6.44,.274,.21,.27,()=>{
    for(let i=-1;i<=1;i++){
      c.save();c.rotate(i*.37);
      c.fillRect(-.12,.013,.24,.34);c.fillRect(-.031,-.32,.062,.42);c.restore();
    }
  });
  cast(7.83,.128,.49,.40,()=>{
    for(const [x,y,r] of [[-.36,.02,.50],[.13,.16,.54],[.59,-.58,.31],[.66,-1.17,.27]]){
      c.beginPath();c.arc(x,y,r,0,tau);c.fill();
    }
  });
  for(const x of [4.12,7.56])cast(x+.05,ledgeY-.20,.15,.64,()=>c.fillRect(-.068,-.76,.136,.78));
  const tex=new T.CanvasTexture(c.canvas);
  return tex;
}

const acrossRoom=`
  uniform sampler2D textureGrain;
  varying vec3 p;
  // Broad window from high on the left. Project the sash shadow through
  // the room so light continues over the frame, moulding and shelf front.
  float sun(vec3 at){
    vec2 q=at.xy+vec2(.83,-.68)*(at.z+.4);
    float x=q.x+.34*q.y+4.3;
    float y=q.y+.59*q.x+1.63;
    float pane=1.-smoothstep(3.3,4.,abs(x));
    pane*=1.-smoothstep(2.02,2.74,abs(y));
    pane*=.4+.6*smoothstep(.04,.28,abs(x-.97));
    pane*=.39+.61*smoothstep(.05,.39,abs(y+.36));
    return pane;
  }
  vec3 daylight(vec3 at){
    float x=at.x,y=at.y;
    float shade=1.-.29*smoothstep(5.,10.,abs(x))-.25*smoothstep(2.,6.,abs(y));
    vec3 room=mix(vec3(.705,.746,.79),vec3(.94,.75,.55),smoothstep(-7.,7.,x));
    return room*shade + sun(at)*vec3(1.23,.95,.59) +
      vec3(.75,.79,.82)*exp(-max(0.,length(at.xy)-3.4)*2.25);
  }
  vec3 dust(vec2 at){
    return texture2D(textureGrain,at).rgb-.5;
  }
`;
const finish=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;
function backdrop(grain){
  const mat=new T.ShaderMaterial({
    uniforms:{textureGrain:{value:grain},shade:{value:contact()}},
    vertexShader:`
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:acrossRoom+`
      uniform sampler2D shade;
      void main(){
        vec2 q=p.xy;
        vec3 tiny=dust(q*.60),skim=dust(q*.061),wash=dust(q*.007);
        float random=dot(tiny,vec3(.065,.058,.061))+dot(skim,vec3(.052,.029,.035));
        float textureTurn=(dust(vec2(.00084*q.x,.0039*q.y)).y+wash.r)*.5;
        vec3 paint=vec3(.538,.445,.344)+textureTurn*vec3(.082,.064,.038);
        random+=.045*(dust(q*.24+skim.x*.005).r+.4*wash.g);
        vec3 light=daylight(p);
        // A slightly darker roll below the picture rail. The lower
        // panelling is painted pine with a shallow V at each joint.
        float low=-p.y-4.05;
        if(low>0.){
          float board=fract(.952*q.x+.28);
          float groove=min(board,1.-board);
          float edge=smoothstep(.002,.022,groove);
          paint=vec3(.083,.175,.161)*(.41+.59*edge);
          float knot=q.x+.031*sin(q.y*3.+board*6.);
          paint*=1.+.12*dust(vec2(floor(q.x*.952+.28)*.03,.023)).x;
          random+=.20*dust(vec2(.37*knot,.018*q.y)).x;
          paint+=vec3(.025)*smoothstep(.964,.995,board)*edge;
          light*=.55+.45*smoothstep(.2,.60,low);
          random*=.53;
        }
        light*=.65+.35*smoothstep(0.,.29,abs(p.y-4.34));
        vec2 uv=q*vec2(50./1024.,50./512.)+.5;
        light*=texture2D(shade,uv).r;
        // Extinction under the rubber lip and a soft offset shadow from
        // the slightly proud front of the surround. No glow in the seam.
        float contact=length(q)-3.40;
        float offset=length(q+vec2(-.16,.235))-3.40;
        light*=1.-.78*exp(-max(0.,contact)*13.);
        light*=.53+.47*smoothstep(-.04,.24,offset);
        light*=1.-.33*smoothstep(5.8,7.,q.y);
        vec3 colour=paint*light*(1.+random);
        gl_FragColor=vec4(colour,1.);
        ${finish}
      }`
  });
  const w=new T.Mesh(new T.PlaneGeometry(52,52).translate(0,0,wall),mat);
  w.name='Limewash and painted pine';
  return w;
}

const satin=0, oak=1, upright=2, brass=3, paper=4, ceramic=5, flight=6, leafInk=7;
function finishings(grain){
  return new T.ShaderMaterial({
    uniforms:{textureGrain:{value:grain},art:{value:keepsakes()}},
    vertexShader:`
      attribute vec3 ink;
      attribute float surface;
      varying vec3 p,n,tint,eye;
      varying vec2 st;
      varying float kind;
      void main(){
        p=position;n=normal;tint=ink;kind=surface;st=uv;
        eye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:acrossRoom+`
      uniform sampler2D art;
      varying vec3 n,tint,eye;
      varying vec2 st;
      varying float kind;
      void main(){
        vec3 N=normalize(n),V=normalize(eye);
        vec3 ray=reflect(-V,N);
        vec3 key=normalize(vec3(-.82,.79,.59));
        float warm=sun(p);
        float k=max(0.,dot(key,N));
        vec3 base=tint;
        vec3 textureNoise=dust(p.xy*.61+p.z*.052);
        float spec=.036;
        if(kind>.5 && kind<2.5){
          vec2 wood=kind<1.5?vec2(p.x,p.y+p.z):vec2(p.y,p.x+p.z);
          float vein=wood.y+.029*sin(wood.x*5.+wood.y*2.)+.032*dust(wood*.014).x;
          vec3 stain=dust(vec2(.013*wood.x,.33*vein));
          base*=1.+.31*stain.x+.27*stain.y+.12*sin(vein*174.+stain.z*2.);
          spec=.09;
        }
        if(kind>3.5 && kind<4.5){
          base*=texture2D(art,st).rgb;
          spec=.04;
        }
        if(kind>5.5 && kind<6.5){
          // Ink on the foil. The stripes follow both faces and the fins.
          float band=abs(st.y-.073);
          base=mix(base,vec3(.75,.63,.36),1.-smoothstep(.012,.024,band));
          base*=1.-.25*smoothstep(.089,.148,abs(st.x));
        }
        if(kind>6.5){
          float rib=1.-smoothstep(.018,.089,abs(st.x));
          float vein=abs(fract(4.*st.y-.65*abs(st.x))-.5);
          base*=1.+.23*st.x+.42*rib+.18*(1.-smoothstep(.01,.08,vein));
          base+=vec3(.024,.032,.007)*smoothstep(.44,1.,st.y);
        }
        base*=1.+.086*textureNoise.x+.05*textureNoise.g;
        vec3 diffuse=base*daylight(p)*(.70+.51*k+.12*N.y);
        // The satin objects sit in room light. Turned brass and glazed
        // stoneware reflect the bright window and the dark dado beneath.
        float height=ray.y+ray.x*.06;
        // The back edge of the oak shelf and each little foot sit in shade.
        if(p.x>3.52 && p.x<8.2){
          float up=max(0.,p.y+.86);
          if(up>0.) diffuse*=.69+.31*smoothstep(.01,.14,up);
          if(N.y>.99 && abs(p.y+.86)<.002){
            float mug=length(p.xz-vec2(5.92,.115))-.37;
            float saucer=length(p.xz-vec2(7.33,.125))-.47;
            float foot=length(max(vec2(0.),abs(p.xz-vec2(4.48,.157))-vec2(.46,.39)));
            diffuse*=.35+.65*smoothstep(0.,.16,min(foot,min(mug,saucer)));
          }
          if(p.y<-.86 && p.z<.2) diffuse*=.55+.45*smoothstep(0.,.48,-p.y-.86);
        }
        float band=1.-smoothstep(.24,.47,abs(height-.28));
        float strip=(1.-smoothstep(.16,.35,abs(ray.x+.62)))*smoothstep(-.84,.05,ray.z);
        float pane=strip*(.3+1.45*band);
        float glint=pow(max(0.,dot(ray,key)),48.);
        vec3 colour=diffuse+vec3(1.,.91,.69)*spec*(glint+.44*pane);
        if(kind>2.5 && kind<3.5){
          float reach=.154+.55*smoothstep(-.135,.08,height)+.27*N.y;
          reach+=.15*smoothstep(.33,.54,ray.z)*(.83+.24*textureNoise.y);
          float bar=1.-smoothstep(.014,.047,abs(ray.x+.52));
          float litStrip=(1.-smoothstep(.025,.123,abs(ray.x+.24)))*smoothstep(-.4,.3,ray.z);
          pane*=1.-.62*bar;
          pane+=litStrip*.37;
          float floorLine=1.-smoothstep(.06,.19,abs(height+.39));
          float edge=1.-smoothstep(.021,.068,abs(ray.x-.54));
          colour=base*(max(.11,reach)+.29*band+.32*floorLine+.49*edge+1.71*pane);
          colour+=vec3(1.,.88,.61)*(glint*1.9+.19*pane);
        }
        if(kind>4.5 && kind<5.5) colour+=vec3(.84,.93,1.)*(pane*.21+.65*glint+.26*exp(-145.*(N.x-.39)*(N.x-.39)));
        if(kind>3.5 && kind<4.5 && st.y>.249){
          float reflection=1.-smoothstep(.47,.56,abs(st.x+.63*st.y-.23));
          colour+=vec3(.035,.049,.060)*reflection;
          colour+=vec3(.016,.022,.034)*(1.-smoothstep(.01,.04,abs(st.x+.63*st.y-.784)));
          colour*=.85+.15*smoothstep(.0,.027,min(st.x,1.-st.x));
        }
        gl_FragColor=vec4(colour,1.);
        ${finish}
      }`
  });
}

// A single indexed batch. Material class and print coordinates travel
// with each part so adding a handle or a bead costs no extra draw.
function joiner(){
  const points=[],normals=[],ink=[],surface=[],uv=[],faces=[];
  function add(g,x,y,z,pigment,kind=satin,angles=null,region=null){
    if(angles)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...angles)));
    g.translate(x,y,z);
    if(!g.attributes.normal)g.computeVertexNormals();
    const {position:pos,normal:n,uv:st}=g.attributes,base=points.length/3;
    const shade=new T.Color(pigment);
    for(let i=0;i<pos.count;i++){
      points.push(pos.getX(i),pos.getY(i),pos.getZ(i));
      normals.push(n.getX(i),n.getY(i),n.getZ(i));
      ink.push(shade.r,shade.g,shade.b);surface.push(kind);
      if(region)uv.push((2+508*st.getX(i))/512,1-(region[0]+(1-st.getY(i))*region[1])/1024);
      else if(kind===flight||kind===leafInk)uv.push(st.getX(i),st.getY(i));
      else uv.push(0,0);
    }
    const nIndices=g.index?.count??pos.count;
    for(let i=0;i<nIndices;i++)faces.push(base+(g.index?g.index.getX(i):i));
    g.dispose();
  }
  function box(x,y,z,w,h,d,colour,kind,turn){
    add(new T.BoxGeometry(w,h,d),x,y,z,colour,kind,turn);
  }
  function turn(x,y,z,profile,colour,kind,segments=28){
    const path=profile.map(([r,h])=>new T.Vector2(r,h));
    add(new T.LatheGeometry(path,segments),x,y,z,colour,kind);
  }
  function tube(path,r,colour,kind,count=16){
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    add(new T.TubeGeometry(curve,count,r,count>=12?7:5),0,0,0,colour,kind);
  }
  function mesh(grain){
    const g=new T.BufferGeometry();
    for(const [key,attr,size] of [['position',points,3],['normal',normals,3],['ink',ink,3],['surface',surface,1],['uv',uv,2]]){
      g.setAttribute(key,new T.Float32BufferAttribute(attr,size));
    }
    g.setIndex(faces);
    const made=new T.Mesh(g,finishings(grain));
    made.name='Spare room keepsakes';
    return made;
  }
  return {mesh,add,box,turn,tube};
}

function mouldings({box,tube,add}){
  // Picture rail above, moulded tongue-and-groove cap below.
  for(const [y,z,h,d,paint] of [
    [4.52,.055,.24,.11,0xceb999],[4.46,.096,.075,.11,0x998269],
    [4.58,.114,.11,.095,0xefe1c6],[4.399,.067,.051,.063,0xd5c6ac],
    [6.29,.08,.18,.16,0xc5b79d],[6.45,.17,.18,.28,0xe4d6bf],
    [-4.30,.066,.46,.132,0x527d74],[-4.51,.086,.047,.17,0x37534d],
    [-4.44,.10,.068,.168,0x416c65],[-4.13,.149,.115,.107,0x47736e],
    [-4.045,.133,.103,.266,0x62877a],[-3.984,.122,.035,.234,0x8d9b82]
  ])box(0,y,wall+z,50,h,d,paint,oak);
  // Low-voltage lead exits through the back of the surround.
  tube([[.41,-3.30,-.364],[.41,-3.55,-.37],[.45,-3.82,-.371],[.45,-4.03,-.37]],.019,0x645a4b,satin,16);
  box(.469,-3.835,-.379,.098,.058,.038,0x514437);
  box(.493,-3.835,-.35,.052,.044,.021,0x998a6e);
  add(new T.CylinderGeometry(.012,.012,.016,8),.493,-3.835,-.337,0x67584d,brass,[Math.PI/2,0,0]);
}

function picture({box,add}){
  const {cos,sin}=Math;
  function where(x,y,z){
    return [printX+x*cos(tilt)-y*sin(tilt),printY+x*sin(tilt)+y*cos(tilt),z];
  }
  const a=[0,0,tilt],dark=0x654331;
  box(...where(0,0,wall+.062),printW-.023,printH-.023,.12,0x493529,oak,a);
  box(...where(0,0,wall+.129),printW-.16,printH-.16,.03,0xbeaf91,satin,a);
  add(new T.PlaneGeometry(2.02,3.03),...where(0,0,wall+.148),0xffffff,paper,a,[2,762]);
  // Stepped oak frame, recessed mat and a worn brass slip.
  function frame(inset,rim,depth,d,colour){
    for(const s of [-1,1]){
      box(...where(s*(printW*.5-inset-rim*.5),0,wall+depth),rim,printH-inset*2,d,colour,upright,a);
      box(...where(0,s*(printH*.5-inset-rim*.5),wall+depth),printW-(inset+rim)*2,rim,d,colour,oak,a);
    }
  }
  frame(.001,.117,.119,.217,dark);
  frame(.025,.067,.228,.036,0x986a46);
  frame(.117,.051,.164,.088,0x4b3120);
  frame(.136,.024,.204,.033,0xcaa66e);
  frame(.168,.022,.171,.036,0x856742);
  frame(.190,.023,.149,.009,0xa69880);
  // A souvenir ticket in the lower corner of the frame.
  add(new T.PlaneGeometry(.87,.269),...where(.625,-1.351,wall+.165),0xeae7db,paper,[0,0,.149],[770,153]);
}

function trophy({box,turn,tube,add}){
  const x=4.48,y=ledgeY,z=.157;
  const gold=0xd4a359;
  box(x,y+.074,z,.91,.148,.78,0x47332c,oak);
  box(x,y+.232,z,.805,.204,.70,0x372e29,oak);
  box(x,y+.36,z,.84,.06,.722,0x6b4631,oak);
  box(x,y+.338,z,.842,.014,.73,0xac8052,brass);
  add(new T.PlaneGeometry(.643,.123),x,y+.234,z+.352,0xffffff,paper,null,[930,90]);
  turn(x,y,z,[[.001,.39],[.32,.39],[.32,.439],[.275,.46],[.22,.52],[.14,.55],
    [.113,.69],[.18,.741],[.175,.79],[.121,.812],[.107,.913],[.24,.951],
    [.27,1.01],[.18,1.023],[.24,1.042],[.321,1.09],[.382,1.19],[.403,1.38],
    [.416,1.6],[.472,1.76],[.524,1.80],[.537,1.838],[.511,1.857],
    [.478,1.812],[.428,1.769],[.383,1.638],[.346,1.29],[.18,1.122],[.001,1.122]],gold,brass,32);
  for(const [h,r,b] of [[.445,.314,.022],[.747,.173,.018],[.97,.263,.019],
    [1.148,.369,.019],[1.64,.438,.018],[1.75,.47,.015],[1.823,.528,.018]]){
    add(new T.TorusGeometry(r,b,5,28),x,y+h,z,gold,brass,[Math.PI*.5,0,0]);
  }
  for(const s of [-1,1]){
    const trace=(nodes,r)=>tube(nodes.map(([u,v])=>[x+s*u,y+v,z]),r,gold,brass,24);
    trace([[.39,1.58],[.514,1.68],[.67,1.725],[.762,1.671],[.754,1.527],[.64,1.411],[.48,1.311],[.374,1.19]],.047);
    trace([[.744,1.61],[.778,1.738],[.681,1.794],[.61,1.74],[.646,1.69]],.022);
  }
  // A crest with a rolled lip on the cup.
  add(new T.CylinderGeometry(.139,.144,.024,28),x,y+1.398,z+.409,0xaa7842,brass,[Math.PI/2,0,0]);
  add(new T.TorusGeometry(.123,.013,6,32),x,y+1.398,z+.427,0xf7d68e,brass);
  add(new T.CircleGeometry(.105,24),x,y+1.398,z+.428,0x3d6659);
  const star=new T.Shape();
  for(let i=0;i<10;i++){
    const a=tau*i/10,r=i%2?.037:.092;
    star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
  }
  star.closePath();
  add(new T.ShapeGeometry(star),x,y+1.398,z+.431,0xf5cc76,brass);
}

function enamel({turn,tube,box,add}){
  const x=5.92,y=ledgeY,z=.115,ivory=0xe3d9be,blue=0x3b6b75;
  turn(x,y,z,[[.001,0],[.348,0],[.36,.03],[.398,.08],[.427,.806],[.454,.857],
    [.444,.874],[.408,.85],[.372,.14],[.001,.118]],ivory,ceramic);
  for(const [h,r,t]of [[.13,.402,.022],[.685,.425,.036],[.748,.427,.011],[.857,.445,.027]])
    add(new T.TorusGeometry(r,t,5,28),x,y+h,z,blue,ceramic,[Math.PI/2,0,0]);
  tube([[x+.36,y+.67,z],[x+.584,y+.712,z],[x+.676,y+.531,z],
    [x+.625,y+.333,z],[x+.38,y+.215,z]],.060,ivory,ceramic,22);
  // Practice darts, steel points down.
  for(const [dx,h,a,tint] of [[-.186,1.61,.34,0x9a453d],[.01,1.745,-.082,0x498575],[.226,1.44,-.456,0xac553e]]){
    const u=x+dx,v=y+1.05;
    const pos=(dy,dz=0)=>[u-dy*Math.sin(a),v+dy*Math.cos(a),z+dx*.56+dz];
    const to=h-1.05;
    add(new T.CylinderGeometry(.016,.022,to+.195,9),...pos((to-.45)/2),0x777b70,satin,[0,0,a]);
    add(new T.CylinderGeometry(.036,.04,.236,10),...pos(-.153),0x908576,brass,[0,0,a]);
    for(let i=0;i<2;i++){
      const f=new T.Shape();
      f.moveTo(0,-.215);
      for(const [X,Y] of [[.149,-.076],[.14,.139],[.085,.184],[-.085,.184],[-.14,.139],[-.149,-.076]])f.lineTo(X,Y);
      f.closePath();
      const angle=i*Math.PI/2-.46+dx*.59;
      const g=new T.ExtrudeGeometry(f,{depth:.007,bevelEnabled:false});
      g.rotateY(angle);g.rotateZ(a);
      add(g,...pos(to-.121),tint,flight);
    }
  }
}

function medals({tube,box,add}){
  for(const [x,len,slant,metal,ribbon]of [
    [4.69,1.20,.073,0xe8b362,0xa54740],[5.15,.856,-.046,0xc7bdac,0x436d74]
  ]){
    const y=ledgeY-.18,z=-.096;
    tube([[x,y+.03,wall+.13],[x,y-.064,z],[x,y-.04,z+.07]],.031,0x6d5639,brass,7);
    // Silk wrapped under the hanger, narrowing as it folds into the ring.
    const fold=(s,t)=>[
      x+len*slant*t+s*(.11-.051*t*t)+.013*Math.sin(t*tau),
      y-len*t,z+.013*Math.cos(3.4*s+9*t)+.04*Math.sin(2.7*t)*s
    ];
    function tape(lo,hi,tint){
      const pos=[],ix=[];
      for(let k=0;k<=12;k++){
        const t=k/12;
        pos.push(...fold(lo,t),...fold(hi,t));
        const a=k*2;
        if(k)ix.push(a-2,a,a+1,a-2,a+1,a-1);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setIndex(ix);add(g,0,0,0,tint);
    }
    for(const [a,b,col]of [[-1,-.84,ribbon],[-.84,-.66,0xd3b989],[-.66,-.28,ribbon],
      [-.28,.3,ribbon],[.3,.66,ribbon],[.66,.84,0xd3b989],[.84,1,ribbon]])tape(a,b,col);
    const mx=x+slant*len,my=y-len-.27;
    box(mx,my+.29,z,.155,.055,.055,metal,brass);
    add(new T.TorusGeometry(.054,.022,6,18),mx,my+.24,z,metal,brass);
    add(new T.CylinderGeometry(.223,.23,.055,32),mx,my,z,metal,brass,[Math.PI/2,0,0]);
    add(new T.TorusGeometry(.212,.018,6,32),mx,my,z+.023,metal,brass);
    add(new T.TorusGeometry(.19,.007,5,32),mx,my,z+.032,metal,brass);
    for(let i=0;i<12;i++){
      const u=(i+.5)*.35-2.1;
      add(new T.SphereGeometry(.022,5,3).scale(.72,1.61,.62).rotateZ(-u+.36),
        mx+Math.sin(u)*.151,my-Math.cos(u)*.151,z+.029,metal,brass);
    }
    const relief=new T.Shape();
    relief.moveTo(-.074,-.048);
    for(const [a,b] of [[-.101,.051],[-.041,.008],[0,.088],[.041,.008],[.101,.051],[.074,-.048]])relief.lineTo(a,b);
    relief.closePath();
    const stamp=slant>0?0x936633:0x68665b;
    add(new T.ExtrudeGeometry(relief,{depth:.014,bevelEnabled:false}),mx,my,z+.028,stamp,brass);
    box(mx,my-.073,z+.034,.144,.018,.02,stamp,brass);
  }
}

// A cutting on the outer end of the shelf. Cupped leaves put a soft,
// irregular outline against the plaster without crossing the play area.
function cutting({turn,tube,add}){
  const x=7.33,y=ledgeY,z=.125;
  const terracotta=0xbe6242;
  turn(x,y,z,[[.001,0],[.481,0],[.50,.09],[.48,.096],[.36,.084],[.45,.632],
    [.492,.643],[.50,.788],[.47,.807],[.424,.796],[.423,.692],[.001,.68]],terracotta,satin,24);
  turn(x,y,z,[[.428,.763],[.001,.752]],0x3c2e22,satin,22);
  for(const [h,r,colour] of [[.099,.362,0x7d3c28],[.633,.45,0x9d5031],[.675,.499,0xd67e54]]){
    add(new T.TorusGeometry(r,.016,5,24),x,y+h,z,colour,satin,[Math.PI*.5,0,0]);
  }
  function leaf(a,b,c,width,start,end,shade){
    const pos=[],ix=[],veins=[];
    for(let k=0;k<=8;k++){
      const t=k/8;
      const bend=Math.sin(t*Math.PI);
      const rib=width*bend**.69*(1.4-.80*t)+.001;
      for(let f=-1;f<=1;f++){
        pos.push(a+start*t+.03*bend*Math.sin(16*a)+rib*f,
          b+end*t+.085*bend+rib*f*start,
          c+.13*t+rib*(f===0?.47:.22*f));
        veins.push(f,t);
      }
      const i=k*3;
      if(k)for(const h of [i,i+1]){
        if(end<0)ix.push(h-3,h,h+1,h-3,h+1,h-2);
        else ix.push(h-3,h+1,h,h-3,h-2,h+1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(veins,2));
    g.setIndex(ix);add(g,x,y,z,shade,leafInk);
  }
  const greens=[0x5c8257,0x659667,0x73986a,0x406649,0x859f5e];
  for(let i=0;i<12;i++){
    const angle=2.4*i,h=1.08+.68*(i%5)/5;
    const X=.49*Math.cos(angle),Z=.37*Math.sin(angle);
    tube([[x,y+.74,z],[x+X*.38,y+h-.14,z+Z*.47],[x+X,y+h,z+Z]],.018,0x617445,satin,6);
    leaf(X,h,Z,.14+.019*(i%3),X*.43,(i%3===1?.266:-.45),greens[i%5]);
  }
  tube([[x,y+.7,z],[x+.38,y+.96,z+.37],[x+.57,y+.75,z+.53],[x+.53,y-.08,z+.644],[x+.68,y-.735,z+.608]],.022,0x456044,satin,16);
  for(let i=0;i<7;i++){
    leaf(.52+.023*i,.85-i*.23,.57+.01*i,.121+.023*Math.cos(i*3),i%2===0?-.234:.156,-.39,greens[(i+2)%5]);
  }
}

function shelf(j){
  const {box}=j;
  box(5.81,ledgeY-.105,.144,4.22,.21,1.085,0xae7649,oak);
  box(5.81,ledgeY-.108,.694,4.206,.17,.034,0x8f5e39,oak);
  box(5.81,ledgeY-.026,.702,4.20,.026,.024,0xbb894f,oak);
  for(const x of [4.12,7.56]){
    box(x,ledgeY-.61,-.318,.128,.81,.142,0x54332a,upright);
    box(x,ledgeY-.271,.121,.13,.127,.86,0x654029,oak);
    box(x,ledgeY-.583,.045,.12,.122,.89,0x825637,oak,[-.76,0,0]);
  }
  trophy(j);enamel(j);medals(j);cutting(j);
}

export function homeWall(){
  const room=new T.Group();
  room.name='The spare room';
  const grain=plaster(),j=joiner();
  mouldings(j);picture(j);shelf(j);
  room.add(backdrop(grain),j.mesh(grain));
  return room;
}
