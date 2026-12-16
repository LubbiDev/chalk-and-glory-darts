import * as T from '../../vendor/three/three.module.min.mjs?v=152';

// The tabletop is its own studio. Keep its exposure, reflection cards
// and finish controls independent of the live board renderer.
function finish(part,shaft=false){
  const f=part.finish;
  // The third channel is negative for a knurled collar, positive for resin.
  if(/matte tungsten/i.test(f))return new T.Vector3(.58,.84,-1);
  if(/blued steel/i.test(f))return new T.Vector3(.22,.91,0);
  if(/enamel|glaze|gloss|red|ocean|oxblood|green|blue|ivory|ink|white|pink/i.test(f))return new T.Vector3(.18,.13,shaft?.75:0);
  if(/oxide|graphite|smoked|gunmetal/i.test(f))return new T.Vector3(.39,.73,0);
  if(/satin|brushed|aged|pewter|sienna/i.test(f))return new T.Vector3(.34,.97,0);
  if(/brass|copper|gilt|gold/i.test(f))return new T.Vector3(.16,1,0);
  return new T.Vector3(.22,.94,shaft?.22:0);
}

const vertexShader=`
attribute vec3 finish;
attribute float section;
uniform vec3 pointStock,barrelStock,stemStock;
uniform vec3 pointTint,barrelTint,stemTint;
varying vec3 local,N,tint,stock,stroke,axis,radial;
varying float part;
void main(){
  part=section;
  tint=color;
  stroke=finish;
  local=position;
  N=normalMatrix*normal;
  axis=normalize(normalMatrix[0]);
  radial=normalMatrix*vec3(0.,position.yz);
  vec3 metal=section<.5?pointTint:section<1.5?barrelTint:stemTint;
  stock=section<.5?pointStock:section<1.5?barrelStock:stemStock;
  if(distance(tint,metal)>.0005)stock=vec3(.18,.47,.0);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;

const fragmentShader=`
varying vec3 local,N,tint,stock,stroke,axis,radial;
varying float part;
uniform float focus,foil,socket;
uniform vec3 colour;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float grain(vec2 q){
  vec3 p=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z)-.5;
}
float line(float x,float w,float blur){
  return smoothstep(-blur,blur,x+w)-smoothstep(-blur,blur,x-w);
}
vec3 reflection(vec3 r,float rough,float x){
  // Long softboxes above the product, a warm silver card below
  // and a dark flag through the middle of the reflection.
  float e=atan(r.y,r.z+1.e-6)+.014*x+.17*r.x;
  float px=length(fwidth(r.yz))/max(.28,length(r.yz));
  float blur=.013+.26*rough+min(.36,.41*px);
  float k=x*.038+r.x*.87;
  float skylight=line(e-.94,.42,1.37*blur)*(.99+.68*(e-.94));
  float white=line(e-.54,.088,.78*blur);
  float slit=line(e-.144,.027,.65*blur);
  float hot=line(e-2.17,.226,blur);
  float copper=line(e+1.223,.227,1.36*blur);
  float rail=line(e+1.492,.068,.69*blur);
  float low=line(e+2.37,.11,1.1*blur);
  float key=1.02*skylight+3.43*white+.92*slit;
  vec3 studio=vec3(.013,.024,.031)+vec3(.038,.046,.063)*max(0.,r.y);
  studio+=vec3(.025,.043,.041)*line(e+.61,.39,.46);
  studio+=vec3(.83,.94,1.03)*key*(.51+.97*line(k+.27,.33,.61));
  studio+=vec3(1.,.76,.44)*(.49*copper+1.71*rail)*(.48+1.08*line(k-.29,.32,.59));
  studio+=vec3(.54,.88,1.)*(1.6*hot+.87*low)*(.44+.72*line(k+.03,.64,.68));
  float wing=abs(r.x);
  float end=smoothstep(.63,.925,wing)*line(r.y-.20+.051*k,.134,.069+.16*rough);
  return mix(studio,vec3(.036,.057,.073),smoothstep(.63,.999,wing))+
     end*(r.x<0.?vec3(.25,.51,.69):vec3(.91,.70,.48));
}
vec3 metal(vec3 n){
  float x=local.x,r=length(local.yz),dx=max(.0001,fwidth(x));
  float rough=stock.x,alloy=stock.y;
  float angle=atan(local.z,local.y+1.e-6);
  float lathe=sin(84.*x+.12*sin(angle*3.))*(1.-smoothstep(.012,.041,dx));
  float scuff=grain(floor(vec2(43.*x,angle*9.)))*(1.-smoothstep(.018,.061,dx));
  float fine=grain(floor(vec2(28.*x,angle*44.)))*(1.-smoothstep(.033,.097,dx));
  float tool=(.42*lathe+.76*scuff+.63*fine)*(.37+rough*2.02);
  float grip=smoothstep(-8.10,-7.84,x)*(1.-smoothstep(7.26,8.18,x));
  float root=grip*smoothstep(.009,.124,1.25+.10*sin(.32*floor(x))-r);
  float cut=abs(dot(n,axis));
  float rim=grip*line(fract(x-.03)-.5,.023,.71*dx+.017);
  float lip=grip*line(fract(x+.5)-.5,.021,.71*dx+.018);
  n=normalize(n+axis*(.014*tool-.29*rim+.265*lip));
  // The rear collar of the black tungsten taper has the cross-cut
  // texture of a gain knob. Filter the grooves out below pixel size.
  float knurl=0.,width=length(fwidth(local.yz))/max(.1,r);
  if(stock.z<-.5){
    float dial=smoothstep(-5.76,-5.43,x)*(1.-smoothstep(-1.48,-1.04,x));
    float weight=dial*(1.-smoothstep(.054,.172,max(dx,width)));
    float left=24.*angle+16.*x,right=24.*angle-16.*x;
    float a=sin(left),b=sin(right);
    vec3 across=cross(axis,radial)/max(.1,r);
    n=normalize(n+.147*weight*((a+b)*across+(a-b)*axis));
    knurl=weight*(.5+.5*max(cos(left),cos(right)));
  }
  vec3 reflected=reflect(vec3(0.,0.,-1.),n);
  vec3 studio=reflection(reflected,rough,x);
  float fres=sq(1.-abs(n.z));
  vec3 albedo=tint*(.70+.35*n.y+.126*fine);
  vec3 conductor=.071+1.09*pow(tint,vec3(.63));
  vec3 spec=mix(vec3(.238),conductor,alloy);
  spec=mix(spec,vec3(.82),.43*fres);
  vec3 incident=studio*spec*(1.+.16*tool);
  vec3 surface=albedo*(1.-alloy*(1.024-.25*rough))+incident;
  // Worn edges catch cooler light on one side of the recess.
  float wear=(1.+.58*tool)*(.17+.83*sat(n.y+.25));
  surface+=vec3(.73,.85,1.)*(.038*cut+wear*(rim*.34+lip*.18));
  surface*=(1.-root*.72)*(1.-cut*.29*grip);
  if(stock.z<-.5){
    surface*=.83-.46*knurl;
    surface+=tint*(.48+.072*fine);
  }
  // Light from the folded flight reflects into the back of the socket.
  if(part>1.5){
    float backlight=smoothstep(.26,.96,abs(n.y));
    float resin=line(n.y+.38,.13,.15)*.32;
    surface+=stock.z*(tint+vec3(.04,.05,.03))*(.81*backlight+resin+.087);
    surface+=colour*.12*smoothstep(17.,25.,-x);
    surface*=.64+.36*smoothstep(0.,.51,abs(x+17.54));
  }
  float ferrule=min(abs(x-10.04),abs(x+11.4));
  surface*=.36+.64*smoothstep(.013,.32,ferrule);
  surface+=vec3(.79,.92,1.)*.14*fres;
  return surface;
}
vec3 flight(vec3 n){
  float x=stroke.x,h=stroke.y;
  bool rolled=stroke.z< -9.31;
  float ink=step(stroke.z,-9.12);
  vec3 plane=radial/max(.0001,length(radial));
  vec3 velvet=normalize(n+plane*(h-3.)*.069+axis*(x+25.)*.021);
  float normal=sat(n.z);
  float dust=grain(floor(stroke.xy*29.))*(1.-smoothstep(.026,.11,max(fwidth(x),fwidth(h))));
  float edge=sq(1.-normal);
  float soft=.5+.24*n.y+.56*normal;
  float fold=.40+.60*smoothstep(.19,1.35,h);
  float socketShadow=smoothstep(socket-1.2,socket+.41,x)*(1.-smoothstep(.64,1.86,h));
  float shade=.84+.23*smoothstep(1.4,5.3,h);
  float beam=x+24.3+.76*h+velvet.y*8.1+4.3*velvet.x;
  float sweep=line(beam,1.76,1.95);
  vec3 paper=tint*soft*fold*shade*(1.+.16*dust+.13*ink+.17*sweep);
  vec3 sheen=mix(vec3(.87,.96,1.),tint,.18);
  float iridescence=line(beam+.98,.23,.42);
  vec3 shine=sheen*(.016+.056*foil)*sweep+vec3(.029,.060,.086)*edge;
  shine+=vec3(1.,.84,.58)*foil*.098*iridescence;
  if(foil>1.)shine+=.077*sweep*(.5+.5*cos(beam*2.3+vec3(0.,2.1,4.2)));
  if(rolled){
    vec3 card=reflection(reflect(vec3(0.,0.,-1.),n),.42,x);
    paper=tint*(.59+.39*normal);
    shine=vec3(.055,.054,.045)+card*.33;
  }
  return (paper+shine)*(1.-socketShadow*.62);
}
void main(){
  vec3 n=normalize(N);
  vec3 light=part<2.5?metal(n):flight(n);
  float selected=step(-.5,focus);
  float off=selected*step(.5,abs(part-focus));
  float grey=dot(light,vec3(.2126,.7152,.0722));
  light=mix(light,mix(light,grey*vec3(.74,.89,.83),.31)*.34,off);
  light*=1.+.084*(selected-off);
  // Preserve bright dye hues, then round the electrical white of the
  // strip lights. The target controls conversion to display colour.
  vec3 hot=max(light-.68,vec3(.0));
  light=min(light,vec3(.68))+.32*hot/(.32+hot);
  gl_FragColor=vec4(max(vec3(.0),light),1.);
  #include <colorspace_fragment>
}`;

export function kitLight(kit){
  const focus={value:-1};
  const shader=new T.ShaderMaterial({
    name:'Equipment studio',vertexColors:true,toneMapped:false,
    uniforms:{
      focus,socket:{value:kit.stem.profile[0][0]},
      pointStock:{value:finish(kit.point)},barrelStock:{value:finish(kit.barrel)},stemStock:{value:finish(kit.stem,true)},
      pointTint:{value:new T.Color(kit.point.colour)},barrelTint:{value:new T.Color(kit.barrel.colour)},stemTint:{value:new T.Color(kit.stem.colour)},
      colour:{value:new T.Color(kit.flight.colour)},
      foil:{value:/shift/i.test(kit.flight.finish)?1.15:/foil/i.test(kit.flight.finish)?1:/gloss|lacquer|enamel/i.test(kit.flight.finish)?.54:.12}
    },vertexShader,fragmentShader
  });
  shader.userData.focus=(section=-1)=>{focus.value=section;};
  return shader;
}
