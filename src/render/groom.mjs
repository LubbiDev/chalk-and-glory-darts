// Shapes are swept along the direction of growth. The parting, tips,
// sheen and change in colour all follow the same curved cross section.
import * as T from '../../vendor/three/three.module.min.mjs?v=160';
import {sat,mix} from './form.mjs?v=160';
import {roadie,roadieFinish} from './riff-hair.mjs?v=160';
const {sin,cos,PI}=Math;
const two=2*PI, gold='#ffb838', cream='#ffe3a3', black='#170e17',ink='#131927';
const v=(x,y,z)=>new T.Vector3(x,y,z);
const tint=(color,k)=>new T.Color(color).multiplyScalar(k);
const pale=(c,t=.2)=>new T.Color(c).lerp(new T.Color('#fff0cc'),t);
// A lock's v axis follows its growth. Reconstruct the tangent in view
// space from u, so every plait, curl and strand catches the key as the
// head turns. Filter each line width separately at walk-on distances.
// Finish 2.011 marks a copper beard, 2.019 a curled moustache,
// 2.06 stubble, 2.095 amber resin, 2.15 a champagne roll, 2.25 a
// ringlet, 2.35 paper and 2.45 cut stones. All use the head draw.
export const hairFinish=`
      ${roadieFinish}
      #ifdef PORTRAIT_HAIR
      if(stroke.z>2.001&&stroke.z<2.025){
        // Fine hair follows the sweep of each handlebar. The shorter
        // growth below it breaks into irregular tufts round the chin.
        bool handle=stroke.z>2.015;
        float u=stroke.x,v=stroke.y;
        float tuft=handle?u*6.2831853*5.:u*81.;
        tuft+=sin(tuft*.57-v*8.)+.58*sin(tuft*.31+v*11.);
        float fibre=(handle?u*6.2831853*35.+sin(tuft*.41+v*17.)*1.91:u*318.)+.77*sin(tuft+v*20.)+1.62*sin(tuft*.28+v*11.);
        float fine=fibre*2.53+1.75*sin(fibre*.56-v*41.);
        if(handle)fine+=.86*sin(tuft*.91)+1.65*sin(v*26.+u*41.);
        float cut=1.-smoothstep(1.7,4.7,fwidth(fibre));
        float strand=(1.-smoothstep(1.5,5.,fwidth(fine)))*sin(fine);
        float tip=.5+.5*sin(2.42*tuft+v*(handle?19.:83.)+sin(fine*.38));
        float flick=tip*(.6*strand+.41*cut*sin(fibre));
        float fur=.85+.14*sin(tuft)+.26*flick+.25*detail*(tooth-.5)+.13*cut*sin(fibre);
        if(handle)fur*=.92+.18*smoothstep(.22,.69,v)-.11*smoothstep(.78,.99,v)
          +.09*sin(14.*v)+.09*detail*(tooth-.5);
        float gloss=pow(max(0.,dot(n,normalize(vec3(-.12,.49,.83)))),6.);
        vec3 copper=vec3(1.,.32,.039);
        vec3 body=mix(totalDiffuse,diffuseColor.rgb,.29);
        float sheen=(.24+flick+.13*sin(tuft))*(.24+.41*gloss);
        outgoingLight=body*max(.24,fur)+.078*totalSpecular+max(.0,sheen)*copper*.39+rim*edge*.18;
      }else if(stroke.z>2.09&&stroke.z<2.10){
        // Flecks of honey suspended in deep amber, continuous around
        // the curved rims even as the lens changes direction.
        float fleck=sin(p.z*1.54+p.y*.77+2.9*drag)+cos(p.y*1.44+p.x*.87+2.25*weave);
        fleck+=.68*cos(4.3*p.x-2.4*p.y+.73*p.z+3.*drag)+.38*tooth*detail;
        float cloud=smoothstep(-.61,2.08,fleck+.32*drag);
        vec3 resin=mix(vec3(.136,.023,.004),vec3(.703,.154,.006),cloud);
        float glow=pow(max(0.,dot(n,normalize(vec3(.12,.56,.82)))),22.);
        outgoingLight=.35*totalDiffuse+.75*resin*(.81+.28*n.y)+glow*vec3(.86,.66,.32);
      }else if(stroke.z>2.03&&stroke.z<2.09){
        // A short, matte fade. Filter the stubble in a wide shot.
        float stubble=1.+detail*(.8*(tooth-.5)+.11*weave);
        outgoingLight=mix(totalDiffuse,diffuseColor.rgb,.37)*stubble;
      }else if(stroke.z>2.3&&stroke.z<2.4){
        // Soft pulp catches less glare than satin. Slightly warmer
        // through a single ply and cooler across the folded corners.
        float paper=1.+.18*detail*(tooth-.5)+.044*weave+.021*drag;
        vec3 pulp=mix(totalDiffuse,diffuseColor.rgb,.17);
        pulp*=vec3(1.09,.98,.97)/(vec3(.95)+.39*pulp);
        outgoingLight=pulp*paper+.13*outgoingLight;
      }else if(stroke.z>2.4&&stroke.z<2.5){
        // The facets of the central ruby throw two narrow flashes.
        vec3 r=reflect(-normalize(vViewPosition),n);
        float bevel=.56+.42*n.y-.27*n.x;
        float flash=pow(max(0.,dot(r,normalize(vec3(-.3,.46,.81)))),15.);
        float table=smoothstep(.53,.97,cos(5.43*r.x-3.73*r.y));
        outgoingLight=vec3(.68,.008,.066)*bevel*(.42+.66*table)+vec3(1.74,.97,.87)*flash;
      }else
      #endif
      if(stroke.z>1.58&&stroke.z<1.97){
        // Cap wool, herringbone, satin and printed ties share the head
        // draw. Filter the weave long before it becomes a screen pattern.
        vec2 uv=stroke.xy;
        float fade=1.-smoothstep(.22,.78,fwidth(uv.x));
        float fibre=.5+.5*cos(6.2831853*uv.x);
        float velvet=pow(max(0.,1.-cont),2.)*smoothstep(-.27,.68,n.y);
        vec3 base=mix(outgoingLight,diffuseColor.rgb,.065);
        if(stroke.z<1.67){
          float bristle=sin(7.*objectPt.x+12.*objectPt.z+3.*objectPt.y);
          base*=.89+.17*tooth+.21*bristle*fade;
        }else if(stroke.z<1.75){
          float row=sin(6.2831853*uv.y+1.3*cos(uv.x*3.14159));
          base*=1.+fade*(.29*(fibre-.5)+.19*row);
          base*=.83+.31*tooth;
        }else if(stroke.z<1.83){
          float pick=cos(6.2831853*(uv.y+1.83*abs(fract(uv.x)-.5)));
          float warp=cos(6.2831853*uv.x*6.);
          base*=.87+.212*tooth+fade*(.21*pick+.077*warp);
        }else{
          vec3 key=normalize(normalize(vViewPosition)+vec3(-.38,.77,.57));
          base+=(.072+.075*tooth)*pow(max(0.,dot(n,key)),22.);
          base*=.93+.144*tooth+.087*fade*(fibre-.5);
          if(stroke.z>1.91){
            float dotGap=length(fract(uv)-.5);
            float spot=1.-smoothstep(.11,.16,dotGap);
            base=mix(base,vec3(.99,.74,.44),.82*spot*fade);
          }
        }
        outgoingLight=base+vec3(.17,.14,.11)*velvet;
      }else{
      float u=stroke.x*6.2831853,v=stroke.y;
      bool crop=stroke.z>1.5 && stroke.z<2.5;
      #ifdef PORTRAIT_HAIR
      bool comb=stroke.z>2.1&&stroke.z<2.3;
      crop=crop&&!comb;
      #endif
      bool braid=stroke.z>2.5;
      bool coil=stroke.z>1.31 && stroke.z<1.5;
      bool carved=stroke.z<.82;
      float pitch=crop?10.:(braid?5.:(stroke.z>1.05?7.:13.));
      float sweep=u*pitch+sin(3.*u+7.*v)+.38*cos(2.*u-11.*v);
      float crossOver=6.*u+v*84.+2.5*cos(u*3.-v*42.);
      if(braid)sweep+=v*54.+1.82*cos(u*3.-v*31.);
      if(coil)sweep=3.*u-27.*v+1.41*sin(2.*u-v*4.);
      float fine=3.*sweep+2.*sin(2.*u+5.*v);
      float twist=u-8.6*v;
      float coilEdge=(1.-smoothstep(1.41,4.21,fwidth(twist)))*cos(twist);
      float cut=1.-smoothstep(1.6,4.6,fwidth(sweep));
      float detail=1.-smoothstep(1.3,4.3,fwidth(fine));
      float ridge=sin(sweep)*cut+.63*sin(fine)*detail;
      float plait=sin(crossOver)*(1.-smoothstep(1.6,4.7,fwidth(crossOver)));
      if(braid)ridge+=plait;
      vec3 axis=dFdx(vViewPosition)*dFdy(u)-dFdy(vViewPosition)*dFdx(u);
      axis-=n*dot(n,axis);
      axis*=inversesqrt(max(1e-15,dot(axis,axis)));
      vec3 halfKey=normalize(normalize(vViewPosition)+vec3(-.54,.73,.61));
      float tilt=dot(axis,halfKey);
      float strip=pow(max(.0,1.-tilt*tilt),19.);
      float hot=pow(max(.0,dot(n,halfKey)),8.);
      float crest=.5+.5*sin(2.*u-8.3*v+sin(u+6.*v));
      float root=mix(.54,1.,smoothstep(.0,.31,v));
      float strand=.967+.116*ridge+.069*cos(u*3.+sin(v*4.));
      float crestLine=smoothstep(.34,.97,sin(fine))-.36;
      strand*=1.+.22*detail*crestLine;
      float value=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
      vec3 hue=diffuseColor.rgb/(.038+value);
      float dense=1.-smoothstep(.018,.119,value);
      // Long, loose lengths catch the bounce from the front row.
      if(stroke.z>.96&&stroke.z<1.04)dense*=.49;
      vec3 reflection=mix(vec3(1.,.86,.72),hue,.53);
      vec3 base=outgoingLight*.84+.07*diffuseColor.rgb;
      if(braid)base*=.88+.18*plait;
      float light=(.021+.13*strip)*(.17+.83*hot);
      light*=.36+.64*crest+.21*ridge;
      light+=.086*hot*pow(clamp(strip,0.,1.),4.);
      light*=1.+.31*detail*crestLine;
      if(carved){
        // Paint broad changes in value along the flow first. Two finer
        // glints feather out independently as the camera pulls back.
        float arc=4.*u+.94*sin(7.*v+u)+.69*cos(13.*v-2.*u);
        float fall=sin(arc)+.37*sin(2.*arc+.23);
        float strandMask=1.-smoothstep(1.2,4.2,fwidth(arc));
        float line=pow(max(0.,cos(sweep)),7.)*cut;
        float wash=(.52+.48*crest)*(.25+.75*hot);
        float flare=pow(clamp(strip,0.,1.),1.94);
        root=.59+.46*smoothstep(.01,.39,v)-.14*smoothstep(.83,1.,v);
        base=mix(outgoingLight,diffuseColor.rgb,.11);
        strand=.94+.17*strandMask*fall+.091*ridge+.21*line+.15*detail*crestLine;
        reflection=mix(vec3(.92,.81,.73),hue,.51);
        light=(.07+strip*.19+flare*.13)*wash*(.85+.23*ridge+.31*line);
      }
      if(coil){
        root=(.33+.43*smoothstep(.19,.77,v))*(1.-.62*smoothstep(.82,.999,v));
        base*=vec3(.88,.94,1.14);
        strand*=.73+.47*coilEdge+.45*tooth;
        light*=(.24+.63*tooth)*(.67+.59*coilEdge);
      }
      if(crop){
        root=.69+.31*smoothstep(.02,.51,v);
        strand=.99+.27*(strand-.99);
        light*=.39;
      }
      #ifdef PORTRAIT_HAIR
      if(comb){
        // Round, backcombed rolls and dark ringlets. A few strands
        // split from a broader highlight and turn with the curl.
        bool dark=stroke.z>2.2;
        float curve=u+.06*sin(4.*u+4.3*v)+.035*sin(3.*u-10.*v);
        float wave=6.*curve+1.72*sin(2.*u+5.*v)+.57*cos(4.*u-12.*v);
        float line=41.*curve+1.67*sin(3.*u-8.*v)+1.36*sin(6.*u+11.*v);
        float mass=cos(wave)*(1.-smoothstep(1.4,4.7,fwidth(wave)));
        float combLine=sin(line)*(1.-smoothstep(1.4,4.7,fwidth(line)));
        // Face derivatives can turn abruptly at a segment boundary.
        // Use the interpolated normal for the champagne highlight.
        float flash=dark?pow(max(.0,1.-tilt*tilt),47.):hot*hot;
        float gleam=.5+.5*sin(3.*u+4.*v+.67*sin(6.*u));
        vec3 pigment=diffuseColor.rgb;
        vec3 key=totalDiffuse/(vec3(.82)+.32*totalDiffuse);
        vec3 warm=dark?vec3(.96,.58,.41):vec3(1.,.73,.36);
        float broad=.63+.42*gleam+.068*ridge;
        strand=(.96+.11*mass+.17*combLine+.061*ridge)*broad;
        root=(.27+.75*smoothstep(.0,.34,v))*(1.-.36*smoothstep(.75,1.,v));
        base=key*.67+pigment*vec3(.27,.23,.16);
        reflection=mix(warm,vec3(1.,.94,.98),(dark?.27:.69)*flash);
        if(dark){
          light=(.053+.23*strip+.67*flash)*(.117+.85*hot)*(.53+.62*gleam+.23*mass+.21*combLine)*.251;
          base*=.84;
          strand+=.086*ridge+.119*combLine;
          base+=mix(vec3(.38,.18,.04),vec3(.097,.128,.4),smoothstep(-.57,.24,n.x))*pow(1.-cont,1.7)*(.22+.68*max(0.,n.y));
        }else{
          float turn=.57+.36*gleam+.21*mass+.124*combLine;
          light=(.033+.41*hot+.37*flash+.057*strip)*turn*(.64+.36*hot);
          base+=vec3(.14,.21,.36)*pow(1.-cont,2.)*smoothstep(.12,.87,n.y);
        }
      }
      #endif
      // Dense, dark hair reflects in narrow bands along the fibres.
      // Suppress the broad white highlight on covered roots, keeping
      // the gallery light at the edges of the locks and plaits.
      float grainLight=.52+.48*crest+.17*ridge;
      float wrap=(1.-cont)*(1.-cont)*max(0.,.29+.47*n.y);
      vec3 pigmentLight=.74*totalDiffuse+.23*diffuseColor.rgb;
      pigmentLight+=edge*wrap*(.182+.123*crest)*smoothstep(1.1,14.,abs(objectPt.z));
      pigmentLight+=vec3(.023,.014,.026)*hot*grainLight;
      base=mix(base,pigmentLight,.779*dense);
      light*=1.-.69*dense;
      vec3 edgeTint=mix(vec3(.97,.46,.18),vec3(.31,.68,.93),smoothstep(-.2,.2,n.x));
      float back=pow(1.-cont,3.)*max(0.,.34+.64*n.y)*(.69+.31*crest);
      float stage=smoothstep(41.,71.,objectPt.y)*smoothstep(-.19,.74,n.y);
      vec3 kick=edgeTint*stage*pow(max(0.,1.-cont),1.51)*(.6+.33*ridge+.2*tooth);
      #ifdef PORTRAIT_HAIR
      if(comb){
        edgeTint=mix(vec3(1.,.44,.13),vec3(.36,.55,.97),smoothstep(-.2,.2,n.x));
        kick*=stroke.z>2.2?.49:1.09;
      }
      #endif
      outgoingLight=root*(base*strand+reflection*light)+(coil?.49:1.)*(.121*edgeTint*back+.21*kick)*(1.-.33*dense);
      }
`;

export function sweep(part,c,path,width,depth,options={}){
  const {up=[0,1,0],roll=0,tip=.05,root=.52,taper=.62,sections=11,steps=15,type=1,wave=0}=options;
  const curve=new T.CatmullRomCurve3(path.map(p=>v(...p)));
  const p=[],tris=[],paint=[];
  const n=v(...up).normalize(),t=v(0,0,0),b=v(0,0,0),d=v(0,0,0),pt=v(0,0,0);
  for(let j=0;j<=steps;j++){
    const h=j/steps;
    curve.getPoint(h,pt);curve.getTangent(h,t);
    if(Math.abs(n.dot(t))>.99999)n.set(Math.abs(t.z)<.8?0:1,0,Math.abs(t.z)<.8?1:0);
    b.crossVectors(t,n).normalize();
    n.crossVectors(b,t).normalize();
    const size=(root+(1-root)*Math.pow(Math.min(1,h*3.2),.68))*
      (tip+(1-tip)*Math.pow(Math.min(1,(1-h)*taper*2),.7));
    for(let i=0;i<=sections;i++){
      const a=two*i/sections;
      const relief=options.plait?1+.119*cos(3*a-18*PI*h+.48*cos(6*a+13*PI*h)):1;
      const u=cos(a)*width*size*relief,w=sin(a)*depth*size*relief*(1+.046*cos(6*a+.54*sin(two*h)));
      const rotate=roll*h+wave*Math.sin(h*two);
      d.copy(pt).addScaledVector(n,w*cos(rotate)-u*sin(rotate)).addScaledVector(b,u*cos(rotate)+w*sin(rotate));
      p.push(d.x,d.y,d.z);
      paint.push(i/sections,h,type);
      if(i&&j){
        const k=j*(sections+1)+i;
        tris.push(k-sections-2,k-1,k,k,k-sections-1,k-sections-2);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('finish',new T.Float32BufferAttribute(paint,3));
  geo.setIndex(tris);geo.computeVertexNormals();
  // Share light across the back seam without smearing the stroke UV.
  const N=geo.attributes.normal;
  for(let i=0;i<=steps;i++){
    const a=i*(sections+1),b=a+sections;
    const nn=d.fromBufferAttribute(N,a).add(t.fromBufferAttribute(N,b)).normalize();
    N.setXYZ(a,nn.x,nn.y,nn.z);N.setXYZ(b,nn.x,nn.y,nn.z);
  }
  part(geo,c);
}

// A continuous surface per lock, fold or lapel. Keep duplicate UVs at
// the join, but share the light across the edge when it closes.
function sheet(part,c,cols,rows,at,reverse=false,closed=true){
  const ps=[],ink=[],tris=[],shade=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const [x,y,z,u,w,type=0,k=1]=at(i/cols,j/rows,i,j);
    const d=ps.length/3;
    ps.push(x,y,z);ink.push(u,w,type);shade.push(k);
    if(i&&j){
      const a=d-cols-2,b=d-1,h=d-cols-1;
      if(reverse)tris.push(a,d,b,a,h,d);
      else tris.push(a,b,d,a,d,h);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(ps,3));
  g.setAttribute('finish',new T.Float32BufferAttribute(ink,3));
  g.setAttribute('shade',new T.Float32BufferAttribute(shade,1));
  g.setIndex(tris);g.computeVertexNormals();
  if(closed){
    const n=g.attributes.normal,b=v(),d=v();
    for(let j=0;j<=rows;j++){
      const a=(cols+1)*j;
      d.fromBufferAttribute(n,a).add(b.fromBufferAttribute(n,a+cols)).normalize();
      n.setXYZ(a,d.x,d.y,d.z);n.setXYZ(a+cols,d.x,d.y,d.z);
    }
  }
  part(g,c);
}

const smooth=x=>{x=sat(x);return x*x*(3-2*x);};
const arc=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n,j));
const powCos=(x,p)=>Math.sign(x)*Math.abs(x)**p;

// Keys give the spine, half-width, relief and roll of a sculpt. Lift
// one edge and turn the other under. This lets a single broad forelock
// change from a flattened root to a full wave and a sharp return.
export function plume(part,c,path,up=[1,.6,0],resolution=14,type=.76){
  const samples=(type===2.25||type===.79)&&resolution<=7?2:resolution>=14?4:3;
  const round=type===.79||type===2.15||type===2.25,relief=round?.39:1,exponent=round?.994:.88;
  const steps=(path.length-1)*samples;
  const guide=new T.CatmullRomCurve3(path.map(p=>v(...p)));
  const widths=new T.CatmullRomCurve3(path.map(p=>v(p[3],p[4],p[5]||0)),false,'catmullrom',.42);
  const n=v(...up).normalize(),t=v(),b=v(),pt=v(),size=v(),d=v();
  sheet(part,c,resolution,steps,(u,h,i)=>{
    if(!i){
      guide.getPoint(h,pt);guide.getTangent(h,t);widths.getPoint(h,size);
      if(Math.abs(n.dot(t))>.999)n.set(Math.abs(t.z)<.8?0:1,0,Math.abs(t.z)<.8?1:0);
      b.crossVectors(t,n).normalize();n.crossVectors(b,t).normalize();
    }
    const a=two*u,phi=size.z;
    const ridge=1+relief*.092*cos(a*3+.82*sin(PI*h)-.54)+relief*.041*sin(a*5+1.26*h);
    const x=Math.max(.028,size.x)*ridge*powCos(cos(a),exponent);
    const y=Math.max(.028,size.y)*ridge*powCos(sin(a),exponent);
    d.copy(pt).addScaledVector(b,x*cos(phi)+y*sin(phi)).addScaledVector(n,y*cos(phi)-x*sin(phi));
    let ao=.48+.52*smooth(.72+.63*sin(a-phi));
    if(type===.79){
      // Paint a little depth into each fold as it turns under the next.
      const fall=sin(a*4+h*1.7)+.48*cos(a*6+2*h);
      ao*=(.89+.13*fall)*(.68+.32*smooth(h*3.5));
    }
    return type===1.94?[d.x,d.y,d.z,4*u,7*h,type,ao]:[d.x,d.y,d.z,u,h,type,ao];
  });
}

// Tease fine curls out of the swept surface itself. Both ends stay
// rooted in the same lock, even under a close reverse camera.
function comb(part,colour,path,up,sections,type,threads=0){
  if(!threads)return plume(part,colour,path,up,sections,type);
  const dark=type===2.25;
  plume((g,c)=>{
    const {position,normal}=g.attributes;
    const n=sections+1,rows=position.count/n-1;
    const p=v(),q=v();
    for(let k=0;k<threads;k++){
      const col=Math.round(sections*(.244+.168*sin(4.68*k+2.1)));
      const strand=arc(Math.ceil(rows*.51),t=>{
        const i=Math.round(rows*t)*n+col;
        p.fromBufferAttribute(position,i);q.fromBufferAttribute(normal,i);
        const d=type===.79?-.43+(1.06+.42*k)*sin(t*PI):-.56+(1.34+.47*k)*sin(t*PI)+.48*sin(t*two*1.28+k);
        return p.addScaledVector(q,d).toArray();
      });
      const r=(dark?.22:type===.79?.286:.193)+.045*cos(k*5);
      const shade=dark?(k%2?1.24:2.1):type===.79?(k%2?.87:1.27):(k%2?.62:1.52);
      sweep(part,tint(c,shade),strand,r,r*.84,{up,type,steps:strand.length,sections:5,root:.13,tip:.04,taper:1.5});
    }
    part(g,c);
  },colour,path,up,sections,type);
}

// Soft edges in the stage silhouette. The largest folds carry the light,
// with fine, rooted wisps to break the outline on the close cameras.
const brush=(part,side=1,up=[.37,.52,1])=>(colour,path,threads=1,n=12)=>{
  const keys=path.map(([x,y,z,...q])=>[x,y,z*side,...q]);
  comb(part,colour,keys,[up[0],up[1],up[2]*side],n,.79,threads);
};

function feather({part}){
  nape('alf',part,'#decbbe');
  const shade='#8e7169',white='#eddacd',light='#fff2de';
  // Alf has a bare crown. A soft ridge follows the hollow behind
  // each ear, flaring into two asymmetric fans of fine white curls.
  for(const sign of [-1,1]){
    const fan=brush(part,sign);
    fan(shade,[[5,27,22,1,1],[4,36,27,4,3],[-8,39,28,8,5],[-20,35,21,9,6],[-28,31,10,8,5],[-24,28,0,.2,.2]]);
    fan('#bb9f95',[[5,32,23,2,1],[1,39,28,6,4],[-8,40,31,7,5],[-22,38,27,8,6],[-27,29,16,7,5],[-25,23,8,5,3],[-19,20,-2,.1,.1]]);
    fan(white,[[-4,32,24,1,.5],[-10,34,29,5,3],[-17,29,29,6,3.5],[-19,20,27,5,3],[-27,15,20,2,1.3],[-34,19,17,.1,.1]],2);
    fan(white,[[10,32,20,1,.6],[7,36,26,4,3],[3,39,31,5.5,3.8],[-10,38,33,5,3.1],[-22,37,32,3,1.8],[-30,44,34,.1,.1]]);
    fan(white,[[9,37,23,1,1],[5,41,27,4,3],[-5,45,30,7,5],[-19,48,26,6,4],[-26,48,20,4,3],[-33,56,13,.1,.1]]);
    const tip=64+sign*2;
    fan('#ceb6a9',[[4,36,23,.4,.3],[3,40,31,6,5],[-4,43,37,9,6],[-12,48,40,9,6],[-16,56,39,7,5],[-14,tip,32,.1,.1]],1,16);
    fan(white,[[8,33,22,.7,.5],[10,40,28,5,3.3],[6,46,32,7,6],[-2,46,39,8,6],[-12,51,43,8,5],[-15,59,41,5,4],[-13,tip,37,3,2],[-9,tip+3,32,.1,.1]],2,16);
    fan(light,[[10,32,22,.4,.3],[10,39,28,3,2],[6,42,34,4,3],[-2,41,40,5,3.6],[-12,44,45,4,3],[-19,52,46,2,1.4],[-19,59,43,.1,.1]],2);
    fan(white,[[6,37,24,1,.7],[3,46,28,5,4],[-3,50,34,6,5],[-9,54,36,6,4],[-11,60,35,4,3],[-7,64+sign*2,29,.1,.1]],1,16);
    fan(light,[[9,36,22,1,.6],[8,45,26,3,2],[3,51,31,4,3],[-3,55,32,3,2],[-4,59,30,2,1.5],[-2,62,26,.06,.04]],2);
    fan(light,[[6,38,25,1,.6],[8,46,31,3,2],[3,49,38,4,2.3],[-2,50,41,4,2.6],[-8,55,43,3.6,2.4],[-11,62,40,2,1.4],[-11,tip+3,34,.1,.1]],1);
    fan(white,[[12,29,21,.4,.3],[10,33,28,3,1.8],[6,37,33,4,2.8],[-1,36,37,4,2.7],[-8,34,39,2,1.6],[-13,36,42,.06,.06]]);
    fan(white,[[10,42,21,.7,.6],[9,38,26,4,3],[10,34,27,3,1.7],[12,29,26,2.7,1.6],[11,25,26,.1,.1]]);
    fan(light,[[-13,32,26,1,.5],[-18,28,31,2.6,1.7],[-26,27,33,2,1],[-33,33,32,.1,.08]],2,9);
  }
}

function medalRoll({part,line,oval}){
  const ash='#947975',pearl='#d2bbae',silver='#f0dbca';
  // A wide French roll fastened with two medal pins. These
  // continuous sections turn into one another behind the nape.
  const sweepBack=brush(part,1,[1,.64,0]);
  for(const sign of [-1,1]){
    const roll=brush(part,sign);
    roll(ash,[[12,31,21,.4,.3],[10,38,28,6,4],[0,43,30,8,5],[-18,41,27,9,6],[-33,43,14,9,6],[-37,56,0,.1,.1]]);
    roll(pearl,[[17,44,16,1,.4],[16,48,24,5,3],[6,48,29,8,5],[-12,47,29,9,6],[-26,52,20,10,7],[-31,65,9,6,4],[-19,70,4,.1,.1]],2);
    roll(ash,[[-3,30,21,1,1],[-17,27,23,7,5],[-26,33,21,10,7],[-33,44,15,8,5],[-26,61,10,.1,.1]]);
    roll(pearl,[[21,49,12,1,.7],[22,57,17,5,4],[13,59,24,10,6],[-4,56,28,10,6],[-20,61,22,10,7],[-30,72,11,.1,.1]],2);
    roll(silver,[[10,41,24,1,.4],[7,44,30,2.5,1.7],[-1,42,34,3,1.7],[-15,44,33,2,1.6],[-20,52,31,.09,.07]]);
    roll(silver,[[14,44,21,1,.8],[16,42,25,2,1.8],[16,35,27,1.5,1.23],[19,30,30,1,.75],[22,28,33,.56,.34],[24,25,35,.06,.08]],1,9);
  }
  // An unbroken hairline under the swept part and a loose, curled end.
  sweepBack(ash,[[22,50,6,3,2],[25,56,0,8,5],[25,61,-12,10,6],[10,61,-22,9,6],[-6,59,-26,7,5],[-21,60,-19,.09,.08]]);
  sweepBack(pearl,[[21,47,-12,1,.5],[25,55,-8,8,5],[23,62,3,10,7],[13,65,16,11,8],[0,63,22,13,7],[-20,64,19,12,6],[-31,69,6,.09,.09]],0,16);
  sweepBack(silver,[[24,51,-10,1,1],[27,56,0,4,2.6],[24,59,12,5,3],[13,56,23,5,3],[-1,57,28,4,2],[-15,66,27,.07,.07]],2);
  sweepBack(pearl,[[23,47,-7,1,.7],[26,54,-1,6,4],[26,57,11,8,5],[19,52,21,7,5],[8,48,28,6,4],[-3,48,32,4,2.7],[-14,55,31,.1,.1]],2);
  sweepBack(silver,[[24,50,-9,.5,.4],[30,55,-2,3,2],[29,56,8,4,2.5],[23,51,19,4,3],[14,48,25,3,2],[3,48,30,.1,.1]],1);
  sweepBack(pearl,[[21,51,-5,1,.4],[25,54,-13,6,4],[20,53,-21,7,4],[8,48,-28,6,4],[-4,45,-32,5,3],[-14,51,-31,.1,.1]],2);
  // One softly rolled volume with a combed ridgeline, tucked tips
  // and a darker hollow at either end. No open seams at the ends.
  const rim=(a,t,f=0)=>{
    const b=t*PI,k=sin(b),r=k**.59;
    const h=a+.39*cos(b)-.28;
    const ribs=1.24*sin(8*h+1.3*b)+.51*sin(16*h-1.1*b)+.34*sin(31*h+3.4*b);
    const d=(ribs+f)*r-3.8*k**12;
    // Lift the centre of the roll while both ends remain tucked
    // beneath the pins. The roots still meet the same swept part.
    const lift=(8.7*r+3.8*k**12)*smooth(sin(h));
    return [-22+(24*r+d)*cos(h)-2*cos(b)+lift*.29,
      62+(23*r+d)*sin(h)+2.4*cos(b)+lift,-31.2*cos(b)+2.7*cos(3*b)*cos(h)];
  };
  sheet(part,'#cfb5a9',80,20,(u,t)=>{
    const h=two*u,b=t*PI;
    return [...rim(h,.001+.998*t),u*5.03,t,.79,.67+.29*sin(b)+.11*cos(8*h+1.3*b)+.051*sin(23*h-b)];
  },true);
  for(let i=0;i<10;i++){
    const path=arc(6,t=>{
      const a=PI*(.32+.12*i),relief=sin(t*PI);
      return [...rim(a,t*.94+.03,3.1*relief-.7),relief*3.08+.04,relief*1.83+.04];
    });
    sweepBack(i%3?silver:pearl,path,0,9);
  }
  for(const s of [1,-1])for(const j of [0,1]){
    const y=j?58:69,end=j?68:55;
    line('#97531f',1.26,[-1,y-4,23*s],[-17,y,34*s],[-42,end,28*s]);
    line(gold,.91,[-1,y-4,23*s],[-17,y,34.6*s],[-42,end,28.6*s]);
    oval(gold,-42,end,28*s,3.21,3.23,3.1);
    oval(cream,-42,end+.68,30*s,1.73,1.91,1.67);
  }
}

function tiara({line,part,oval}){
  // Lift the centre clear of the forelock. The two ends of the
  // band dip under the side rolls, following the parting.
  const at=(a,h=0,d=0)=>{
    const tuck=smooth((Math.abs(a)-.83)/.3);
    return [-3+(39.5+d-h*.17)*cos(a),52.7+15.9*cos(a)+1.56*sin(a)+h,(35.6+d-3.71*tuck)*sin(a)];
  };
  const wire=(r,...path)=>{
    line('#7f370f',r*1.35,...path.map(([a,y])=>at(a,y-.23,-.75)));
    line(gold,r,...path.map(p=>at(...p)));
  };
  for(const [c,r,h,d] of [['#803913',1.43,-1.06,-.79],[gold,1.01,0,0],['#fee792',.34,.65,.49]]){
    line(c,r,...arc(12,t=>at((t-.5)*2.26,h,d)));
  }
  const jewel=(a,y,k)=>{
    oval('#82350c',...at(a,y,.48),1.39*k,4.57*k,3.55*k,0,-a);
    oval(gold,...at(a,y,1.23),1.51*k,4.42*k,3.33*k,0,-a);
    const stone=new T.IcosahedronGeometry(1,1).scale(1.62*k,3.62*k,2.62*k);
    stone.computeVertexNormals();
    const count=stone.attributes.position.count,finish=new Float32Array(3*count);
    for(let i=0;i<count;i++)finish[3*i+2]=2.45;
    stone.setAttribute('finish',new T.Float32BufferAttribute(finish,3));
    part(stone,'#bd113d',...at(a,y,2.37),0,-a);
    oval('#fff0df',...at(a+.017*k,y+1.34*k,2.37+1.45*k),.29*k,.71*k,.49*k,0,-a);
  };
  for(const s of [-1,1]){
    wire(.8,[0,.72],[s*.142,4.55],[s*.126,9],[s*.053,12.18],[0,14.11]);
    for(let i=0;i<4;i++){
      const a=.155+.25*i,k=1-.141*i,h=10.96*k;
      const curve=(...path)=>wire(.72,...path.map(([q,y])=>[s*(a+.25*q),y*h]));
      curve([0,.1],[.44,.45],[.51,.82],[.23,.99],[0,.86],[-.1,.57],[.11,.46]);
      curve([.28,.12],[.78,.52],[.83,.84],[.54,.98],[.39,.88]);
      oval('#fee792',...at(s*(a+.093),h,0),1.08*k,1.1*k,1.04*k);
      if(i===1)jewel(s*(a+.099),3.12,.49);
    }
    for(let i=0;i<7;i++)oval('#ffbf56',...at(s*(.08+i*.139),.92,.39),.71,.77,.69);
  }
  oval('#fee792',...at(0,14.03),1.02,1.13,1.01);
  jewel(0,6.97,1.13);
}

function champagne(parts){
  const {part}=parts,shadow='#713217',honey='#a45c22',wheat='#da903d',light='#ffce73';
  const lock=(c,path,up=[1,.33,0],n=2,sections=15)=>comb(part,c,path,up,sections,2.15,n);
  // High at the parting and gathered into a low roll at the nape.
  sheet(part,shadow,30,12,(t,h)=>{
    const a=two*t,b=PI*(h-.5),r=cos(b);
    return [-9+36*r*cos(a),56+36.8*sin(b)+6*r*cos(a),37*r*sin(a),6*t,h,2.15];
  });
  for(let j=-3;j<=3;j++){
    const u=j/3,k=u*u,z=25*u,w=10.1-1.7*k;
    lock(j%2?wheat:honey,[
      [14,53,z*.69,3,1],[21-4*k,62-7*k,z*.88,w,5.5],
      [23.6-9*k,75-10*k,z+2,w+1,8.46,.06],[14.7-10*k,94-14*k,z*1.15+4,w+1,9.5,.21],
      [-5-2*u,101-14*k,z*1.19+3,w+2,10.1-.9*k,.28],[-26+4*k,88-10*k,z*1.26+1,w+2,8.6],
      [-40+13*k,63-3*k,z*1.13-.5,w+1-.5*k,8.6],[-42+19*k+u*.6,43+3*k,z*.96-1,w+1-.6*k,7.7],
      [-35+14*k,25+9*k+1.3*u,z*.74-2,w+1,6.4],[-21,16+5*k,z*.51,1,1]
    ],[1,.04,0],1,16);
  }
  for(const s of [-1,1]){
    const side=(c,path,n=1)=>lock(c,path.map(([x,y,z,...q])=>[x,y,s*z,...q]),[.16,.12,s],n,13);
    side(honey,[[18,44,17,1,1],[12,42,25,6,4],[3,39,29,9,5],[-12,35,31,10,6],
      [-22,31,29,8.71,6.31],[-28,27,25,7.3,5.61],[-33,23,18,6.07,4.5],[-35,20,8,3.41,2.1],[-32,19,3,.1,.1]]);
    side(wheat,[[19,51,14,2,1],[15,47,26,6.2,4.7],[3,45,33,9,5.6],[-12,46,36,9,6],
      [-20,50,31,8.4,5.5],[-23,55,24,5.8,4.47],[-21,62,15,.2,.1]]);
    side(honey,[[18,53,19,1,1],[11,55,29,8,5],[0,57,36,10.5,6.5],[-14,60,37,11,6.7],
      [-22,68,30,9.5,5.73],[-23,76,19,5,4],[-21,81,14,.1,.1]]);
    side(wheat,[[14,57,22,1,1],[11,63,31,5,4],[0,71,37,10.16,5.39],[-14,76.9,36,10.12,5.94],
      [-21,78,27,7.61,5],[-23,75,19,.1,.1]]);
    side(wheat,[[7,47,32,.7,.5],[0,43,37,1.29,1.04],[-9,42,40,1.68,1.11],
      [-17,44,39,1.57,1.05],[-23,50,35,.87,.62],[-22,56,31,.09,.04]]);
    side(honey,[[-12,40,17,1,1],[-16,33,24,5,4],[-20,26,26,6,5.6],[-24,20,24,6.3,5],
      [-30,20,21,6.1,4.7],[-34,27,18,3.1,2.26],[-31,35,14,.1,.07]]);
    side(honey,[[-13,32,21,1,1],[-18,26,26,3,2.5],[-20,20,27,3.3,2.36],[-26,15,26,2.41,1.64],
      [-33,15,24,1.71,1.15],[-34,20,22,.08,.09]]);
    side(honey,[[-17,31,24,1,1],[-22,25,28,2.4,1.87],[-27,20,29,2.75,2.17],
      [-34,19,27,2.4,1.76],[-38,23,24,1.73,1.21],[-37,27,23,.78,.57],[-33,28,25,.09,.06]]);
    side(honey,[[13,52,21,1,1],[15,45,23,4.42,3.2],[14,37,27,4.1,2.87],
      [10,34,30,2.94,2.38],[6,29,31,.81,.65],[7,25,31,.08,.11]]);
    side(wheat,[[16,48,19,2,1],[17,43,25,4,3.8],[13,37,28,4.95,3.62],[5,33,32,3.61,2.81],
      [1,27,35,2.36,1.93],[4,19,35,1.41,1.22],[9,18+s,33,.1,.08]],3);
    side(light,[[16,50,21,.6,.32],[18,41,25,1.37,.9],[13,35,29,1.32,.94],
      [7,32,33,.95,.67],[6,27,34,.5,.33],[10,23,34,.05,.06]]);
    side(light,[[18,43,21,1,.61],[15,38,26,2.33,1.31],[10,35,31,2.39,1.56],
      [4,31,35,1.56,1.05],[2,24,36,1.06,.87],[6,20,35,.05,.06]]);
  }
  // The ends turn back under the bouffant. Two small wisps fall free
  // between the ear and the roll instead of leaving a cut edge.
  lock(honey,[[-19,36,-19,1,1],[-27,29,-25,6.1,4.76],[-34,22,-16,6.67,5.22],
    [-37,20,-5,6.8,5.31],[-36,22,6,6.3,5.12],[-33,26,16,5.6,4.19],
    [-29,31,23,3.66,2.99],[-25,38,18,.07,.06]],[-1,-.1,0],2,13);
  lock(honey,[[-25,31,-22,.29,.2],[-32,26,-23,3.11,2.23],[-36,19,-21,2.89,2.06],
    [-35,15,-16,2.17,1.66],[-34,16,-12,1.51,1.23],[-32,19,-11,.12,.07]],[-1,-.2,0],1,11);
  lock(honey,[[-29,26,19,.76,.61],[-34,21,16,2.56,2.08],[-34,17,13,2.43,1.74],
    [-35,15,9,1.53,1.02],[-34,17,4,.91,.64],[-33,21,4,.07,.04]],[-1,.1,0],1,11);
  // The long champagne wave rolls over the brow and turns up at
  // the temple. The smaller lock on the opposite side curls back in.
  lock(honey,[[20,48,-10,2,1],[27,55,-8,5.2,4.6],[30,58,1,6.2,4.7],
    [29,54,13,6,5],[23,46,23,6.7,5.2],[13,41,30,5,4],[7,46,33,.1,.1]]);
  lock(wheat,[[21,50,-13,3,2],[27,59,-12,5.8,5],[30,63,-4,7.6,6.1],
    [32,62,7,8,5.9],[30,56,17,7.8,5.3],[25,47,25,6.3,5.3],
    [17,46,33,5,3.9],[13,51,35,3,2.1],[14,55,31,.1,.1]],[1,.17,0],3,18);
  lock(light,[[24,52,-11,1,.5],[32,61,-11,2.16,1.68],[36,64,-1,2.7,1.91],[38,59,11,2.42,1.94],
    [34,52,19,2.44,1.92],[27,45,28,2.3,2.21],[19,44,35,1.61,1.4],[16,49,38,.07,.04]]);
  lock(wheat,[[18,46,-13,1,1],[23,52,-15,5.7,4.1],[24,56,-21,6.3,5.7],
    [24,52,-29,6,4.6],[21,45,-32,5.36,3.83],[18,38,-35,3.8,3.1],
    [17,36,-40,2.7,2.1],[16,41,-44,1.64,1.37],[15,45,-41,.06,.04]],[1,.4,-.3],3);
  lock(light,[[20,48,-14,.9,.6],[26,54,-18,3.1,1.9],[28,54,-25,3.2,2.1],
    [25,46,-31,2.1,1.56],[22,40,-34,1.6,1.06],[20,38,-41,.1,.05]]);
  lock(light,[[17,50,21,.3,.24],[22,46,26,.92,.73],[19,42,35,.99,.67],
    [14,44,39,.64,.44],[12,51,39,.38,.29],[16,54,37,.05,.06]],[1,.11,0],1,10);
  lock(wheat,[[23,49,-19,.3,.25],[27,51,-27,.98,.69],[24,44,-35,1.07,.81],
    [21,37,-40,.73,.61],[17,39,-45,.47,.33],[14,44,-43,.08,.06]],[1,.2,0],1,10);
  tiara(parts);
}

// The panels turn inwards to the ridge of the paper boat. The turned
// lip, ink stripe and inside return share the same tapered outline.
function paperCap({part,line}){
  const ivory='#ffe1d3',navy='#10234b',cobalt='#1e4698';
  // Lower edge, stripe and ridge from the front to the back.
  const panels=[
    [[28,57,0],[27,75,0],[26,82,0]],
    [[27,57,11],[26,76,9],[25,83.5,7]],
    [[21,55,22],[20,77,16],[18,86,11]],
    [[17,52,26],[11,77,18],[6,91,14]],
    [[-5,48,31],[-8,69,22],[-11,86,13]],
    [[-21,45,28],[-24,61,20],[-26,79,11]],
    [[-33,45,18],[-35,59,15],[-36,73,10]],
    [[-38,45,9],[-39,57,7],[-39,71,5]],
    [[-39,45,0],[-39,56,0],[-39,70,0]]
  ];
  const last=panels.length-1,ca=cos(.173),sa=sin(.173);
  const shades=[1.04,1,.94,.67,.76,.64,.89,.72];
  const corner=(i,row)=>{
    const s=i>last?-1:1;
    const [x,y,z]=panels[s>0?i:2*last-i][row];
    return v(x,y-s*z*(row===2?-.212:row===1?-.05:.04),z*s);
  };
  const fold=(i,h,out=0)=>{
    const p=h<1?corner(i,0).lerp(corner(i,1),h):corner(i,1).lerp(corner(i,2),h-1);
    const n=v(p.x+6,0,1.34*p.z).normalize();
    p.addScaledVector(n,out);
    return [p.x*ca+p.z*sa,p.y,p.z*ca-p.x*sa];
  };
  const band=(c,rows)=>{
    for(let i=0;i<2*last;i++){
      const shade=shades[Math.min(i,2*last-i-1)];
      sheet(part,c,2,rows.length-1,(u,t,_,j)=>{
        const [h,d,tone=1]=rows[j];
        const p=v(...fold(i,h,d)).lerp(v(...fold(i+1,h,d)),u);
        return [p.x,p.y,p.z,u,t,2.35,tone*shade];
      },false,false);
    }
  };
  band('#d8bba7',[[.21,-5,.41],[-.041,-2,.62],[-.05,-.3,.73],[0,.14,.86]]);
  band(ivory,[[0,.14,.82],[.05,.18,.88],[.49,.22],[.87,.12],[1,0],[1.5,.04],[2,0]]);
  band(navy,[[.927,.21],[.949,.43],[1.05,.47],[1.066,.2]]);
  band(cobalt,[[.964,.54],[1.027,.56]]);
  band('#fff2d6',[[1.86,.13],[1.97,.18],[2,.12]]);
  band(navy,[[1.937,.23],[1.99,.26],[2,.12]]);
  line('#85514b',.32,...arc(2*last,(t,i)=>fold(i,-.036,.29)));
  for(const i of [5,2*last-5]){
    line('#ffefdd',.34,fold(i,.02,.27),fold(i,.51,.34),fold(i,.92,.23));
    line('#ffefdd',.21,fold(i,1.09,.23),fold(i,1.88,.22));
  }
  for(const s of [-1,1]){
    // A shallow crease running down from the point to the cuff.
    const j=s>0?3:2*last-3;
    const at=(h,d=.25)=>v(...fold(j-s,h,d)).lerp(v(...fold(j,h,d)),.22+.39*h).toArray();
    line('#fff7ec',.36,at(.04,.32),at(.47,.39),at(.92));
    line('#fff8e3',.19,at(1.08),at(1.48),at(1.94));
    // The tucked corners leave one triangular return at each side.
    const a=s>0?5:2*last-5,b=s>0?7:2*last-7;
    sheet(part,'#d8aca2',1,1,(u,t)=>{
      const p=v(...fold(a,.03,.3)).lerp(v(...fold(b,.04,.3)),u);
      p.z+=s*3.26*u;
      p.y-=3.17*u;
      p.lerp(v(...fold(b,.82+.012*u,.42)),t);
      return [p.x,p.y,p.z,u,t,2.35,.75+.25*t];
    },s<0,false);
  }
  const edge=i=>v(...fold(i,2,.12));
  for(const s of [-1,1]){
    const at=(i,u)=>{
      const p=edge(s>0?i:2*last-i);
      const q=edge(s<0?i:2*last-i);
      const valley=p.clone().lerp(q,.5);
      valley.y-=p.distanceTo(q)*.23;
      return p.lerp(valley,u).toArray();
    };
    sheet(part,'#c49989',last,3,(u,t,i)=>[...at(i,t),u,t,2.35,1-.4*t],s<0,false);
  }
}

function takeaway(parts){
  const {part}=parts;
  const espresso='#2a150d',coffee='#412416',umber='#512b19',warm='#69371e';
  // A dark continuous underlayer keeps the gaps between ringlets
  // deep even with the lights looking straight down on the head.
  const base=(a,u)=>{
    const c=cos(a),s=sin(a),rear=Math.max(0,-c);
    const edge=17+15*smooth((c+.62)/.73)+17*smooth((c-.12)/.72);
    const r=.81+.191*sin(u*PI)+.046*cos(7*a+3*u);
    return [-4+(32+4*rear)*r*c,mix(edge,57+3*c,u),34*r*s];
  };
  sheet(part,espresso,46,11,(t,u)=>{
    const [x,y,z]=base(t*two,u),tuck=1-.32*smooth((y-40)/13);
    return [x*tuck,y,z*tuck,t*9,u,2.25,.7];
  });
  // The tips bend back into the curl or spring out past the cap.
  // Stagger the rows down behind the ears to the collar.
  const curl=(c,centre,a,r,tilt,hand,amount,threads,sections=9)=>{
    const ca=cos(a),sa=sin(a),ct=cos(tilt),st=sin(tilt);
    const key=(x,y,z,w)=>{
      const u=hand*r*(ct*x-st*y),h=r*(st*x+ct*y)*(1+.22*amount);
      return [centre[0]+ca*z*r-sa*u,centre[1]+h,centre[2]+sa*z*r+ca*u,w*r,w*r*.84];
    };
    const path=[
      key(-.36,.19,-1.21,.11),key(-.76,.36,-.19,.68),key(-.63,-.36,.18,.75),
      key(-.08,-.69,.42,.68),key(.53,-.43,.67,.49),key(.69,-.12,.72,.35)
    ];
    if(amount>.1)path.push(key(.53,.34,.68,.28),key(.18,.44,.6,.19),key(-.08,.21,.61,.11),key(.06,.08,.56,.03));
    else path.push(key(.72+.51*amount,.63,.69,.23),key(.46+.51*amount,.98,.25,.14),key(.12+.7*amount,1.01-.6*amount,.14,.03));
    comb(part,c,path,[ca,0,sa],sections,2.25,threads);
  };
  for(const [row,start,count,height] of [[0,.9,19,.64],[1,1.47,12,.42],[2,1.77,13,.17]]){
    for(let i=0;i<count;i++){
      const k=i*4.47+row*.94;
      const a=start+(two-2*start)*i/(count-1)+.072*sin(3*k);
      const c=cos(a),s=sin(a),p=base(a,height+.061*sin(1.88*k));
      const r=(row===2?5.13:6.12)+.96*sin(k)+.56*cos(i*1.1)-1.83*Math.max(0,c);
      p[0]+=(row===2?3.44:1.71)*c;p[2]+=(row===2?3.76:1.81)*s;
      const colour=[coffee,espresso,umber,coffee,espresso][(i+row)%5];
      curl(colour,p,a,r,k+.17*i,i%3===0?-1:1,cos(k)-.23,i%4===1?1:0,row?7:8);
    }
  }
  for(const s of [-1,1]){
    const lock=(c,...path)=>comb(part,c,path.map(([x,y,z,...q])=>[x,y,z*s,...q]),[.57,.08,s],10,2.25,1);
    lock(coffee,[13,51,17,1,1],[17,46,23,4.18,3.47],[16,41,26,4.31,3.49],
      [12,38,30,3.17,2.75],[11,33,31,2.39,1.93],[14,29,31,1.3,1.23],[18,31,31,.08,.05]);
    lock(espresso,[17,52,18,.8,.6],[21,49,24,3.64,2.98],[21,45,25,3.72,3.04],
      [17,42,27,3.11,2.44],[14,43,29,2.15,1.84],[14,46,29,1.04,.85],[17,47,30,.09,.05]);
    lock(umber,[13,48,23,.8,.6],[17,43,28,2.1,1.85],[17,37,29,1.66,1.24],
      [14,34,32,1.27,1.02],[15,31,33,.79,.44],[17,31,32,.22,.14],[17,33,31,.08,.06]);
    lock(espresso,[8,37,23,1,1],[11,38,30,2.6,2.1],[12,34,32,2.71,2.16],[9,30,32,2.34,1.68],
      [6,27,32,1.51,1.1],[7,23,32,.31,.22],[9,23,31,.08,.06]);
    lock(umber,[11,44,21,1,1],[8,44,29,3.37,2.79],[5,48,33,3.1,2.66],[7,53,34,2.7,2.08],
      [11,54,35,1.37,1.06],[12,51,36,.14,.08]);
    lock(coffee,[-3,39,27,.42,.41],[-4,38,33,1.6,1.14],[-6,36,36,2.1,1.73],
      [-3,33,37,1.53,1.19],[.41,34,37,1.12,.74],[1.86,37,36,.61,.41],[.45,39,35,.08,.05]);
    lock(warm,[-12,39,31,.62,.46],[-13,44,36,1.31,.96],[-9,47,39,1.26,.89],
      [-5,47,42,.97,.68],[-4,50,43,.51,.36],[-7,52,42,.28,.2],[-9,50,42,.06,.04]);
    lock(umber,[-14,34,27,.49,.43],[-17,35,34,2.76,2.16],[-19,39,38,2.63,2.04],
      [-20,41,42,1.82,1.36],[-20,40,45,1.19,.83],[-20,37,46,.78,.54],[-20,35,44,.27,.21],[-20,36,43,.08,.06]);
    curl(umber,[6,40,34*s],s*1.4,5.4,-.41+s*.31,s,-.6,1);
    curl(coffee,[-9,43,35*s],s*1.73,6.1,.83+s*.44,-s,-.41,1);
    curl(espresso,[-20,25,28*s],s*2.12,5.6,s*.69,-s,.61,1);
    curl(umber,[-22,41,31*s],s*2.2,5.29,s*.77,-s,.73,1);
  }
  // One heavy lock falls over the parting. The others spring back
  // at different heights, with two loose tips flicking over the hem.
  const fore=(c,...path)=>comb(part,c,path,[1,.15,0],11,2.25,1);
  fore(espresso,[14,52,-20,1,1],[22,53,-18,4.78,3.12],[27,55,-11,4.67,3.02],
    [28,56,-2,4.91,3.42],[27,55,9,4.4,3.8],[21,53,17,4.3,3.7],[15,52,21,.09,.05]);
  fore(coffee,[16,52,-23,1,1],[24,55,-22,3.3,2.96],[28,57,-18,3.86,3.21],
    [31,55,-13,2.82,2.13],[32,52,-14,1.78,1.36],[31,52,-17,.84,.69],[30,54,-18,.08,.04]);
  fore(umber,[22,53,-12,1,1],[27,58,-11,3.26,2.83],[31,57,-9,2.68,2.14],
    [32,54,-10,1.91,1.56],[32,53,-13,1.12,.94],[31,55,-14,.61,.48],[31,56,-12,.07,.05]);
  fore(espresso,[19,51,-7,1,1],[28,57,-2,4.31,3.68],[32,54,4,4.57,3.77],
    [34,49,4.9,4.19,3.45],[35,46.7,1.7,3.04,2.36],[35,48,-1.6,2.22,1.76],[35,50,-.67,1.1,.89],[34,49,1,.08,.05]);
  fore(coffee,[18,51,16,1,1],[23,53,14,3.25,2.82],[29,57,10,3.47,2.84],
    [33,55,8,2.56,2.36],[34,52,10,1.84,1.36],[33,52,13,.92,.76],[31,54,13,.07,.05]);
  fore(espresso,[15,48,18,.68,.52],[21,54,21,2.68,2.11],[26,55,19,3.31,2.64],
    [28,50,17,2.73,2.31],[27,47,19,1.72,1.41],[26,48,22,.84,.67],[26,50,20,.07,.05]);
  fore(coffee,[24,52,-3,.41,.33],[28,57,-6,2.41,1.72],[32,55,-6,2.73,1.98],
    [34,53,-4,2.43,1.91],[35,50,-6,1.81,1.43],[34,50,-8,.88,.67],[34,52,-8,.09,.05]);
  fore(espresso,[24,54,12,.46,.39],[30,54,14,1.82,1.44],[33,51,13,1.76,1.28],
    [33,49,11,1.43,1.23],[32,50,9,.81,.62],[32,52,10,.07,.04]);
  fore(umber,[22,52,13,1,1],[28,56,16,1.34,1.1],[29,61,17,1.01,.88],
    [28,64,14,.81,.65],[27,62,11,.51,.4],[27,60,12,.32,.23],[28,61,14,.07,.05]);
  fore(warm,[19,50,19,.68,.52],[26,54,22,1.17,.97],[28,58,24,.89,.62],
    [28,60,22,.52,.44],[27,59,20,.37,.32],[28,57,20,.08,.05]);
  fore(coffee,[15,50,-22,.5,.5],[20,49,-25,2.53,2.25],[22,52,-29,2.8,2.11],
    [22,57,-30,2.34,1.91],[20,60,-27,1.5,1.22],[20,59,-24,.71,.54],[21,57,-24,.08,.03]);
  fore(espresso,[23,53,-14,.32,.24],[29,55,-16,1.41,1.06],[32,55,-17,1.14,.94],
    [33,52,-17,.82,.71],[33,51,-15,.46,.36],[32,52,-14,.11,.07]);
  fore(coffee,[23,55,4,.41,.3],[31,55,3,1.53,1.33],[35,52,5,1.72,1.24],
    [37,49,5,1.26,.96],[37,47,2,.81,.64],[36,48,0,.39,.23],[36,49,1,.07,.04]);
  fore(umber,[22,52,12,.81,.43],[27,55,8,2.02,1.77],[30,52,9,2.28,1.95],
    [31,49,8,1.84,1.51],[33,48,5,1.08,.77],[34,49,4,.46,.32],[34,50,5,.06,.05]);
  paperCap(parts);
}

// The part sets the gesture of each cut. The long arc above the brow
// and the return behind the ear make a different outline in profile.
// A separate front, parting and leading edge for each of the short
// cuts. These locks are visible outside the skull in both game views.
function forelocks(part,id,hair){
  const front=brush(part,1,[1,.71,0]);
  const temple=brush(part);
  const dark=tint(hair,.56);
  const ginger=id==='nervy_nigel',messy=ginger||id==='frank';
  // The taper turns into the nape instead of ending abruptly on the
  // skull. Roll a few short, bright tips out over the temple.
  for(const s of [-1,1]){
    const edge=brush(part,s,[.05,.21,1]),turn=messy?4:0;
    edge(dark,[[11,32,21,.4,.3],[9,37,26,3,2],[1,40,28,4,3],[-9,39,28,5,3],[-20,31,23,5,2.6],[-25,22,14,.07,.05]],0,10);
    edge(hair,[[14,38,20,.4,.3],[12,42,26,3,2],[3,43,29,4,2.7],[-8,42,31,4,3],[-17,40+turn,29,3,2],[-25-turn,41+turn,24+turn,.1,.1]],1,10);
    edge(hair,[[-8,38,24,1,.7],[-15,39,27,4,3],[-23,33,22,4,3],[-28,29,18,4,2],[-31,26+turn,12+turn,.1,.1]],0,10);
    if(messy){
      edge(hair,[[15,41,20,1,.6],[15,46,26,4,3],[7,43,31,5,3],[-5,40,33,4,2],[-14,46,37,.1,.1]]);
      edge(tint(hair,1.32),[[-8,41,24,1,.6],[-15,45,29,3,2],[-21,45,31,4,3],[-29,46,29,3,2],[-33,50,28,.07,.08]]);
      edge(dark,[[-8,39,24,1,.5],[-14,36,29,3,2],[-17,32,28,3,2],[-24,30,26,2,1],[-30,35,24,.1,.1]],1,9);
    }
  }
  if(id==='steady_eddie'){
    // A precise low side part with the front roll pressed flat.
    const honey='#d68933',gold='#f2ab56';
    front(dark,[[19,48,-15,1,1],[24,54,-11,7,4],[24,58,4,10,6],[18,55,16,9,7],[4,50,26,7,5],[-8,50,24,.07,.05]]);
    front(hair,[[20,47,-14,.7,.6],[27,53,-9,6,4],[27,60,3,10,7],[22,60,16,11,7],[12,58,23,9,6],[-9,55,22,7,5],[-20,43,21,.1,.1]]);
    front(honey,[[21,49,-13,.7,.6],[26,58,-10,6,4],[24,66,0,10,6],[16,69,11,11,6],[3,67,18,8,6],[-10,61,22,6,4],[-25,46,19,.1,.1]],1,16);
    front(hair,[[24,49,-15,.7,.6],[29,55,-8,4,3],[32,57,4,6,5],[32,58,15,7,5],[27,55,23,6,5],[20,48,26,4,3],[13,44,24,.1,.1]],1,16);
    front(honey,[[23,49,-14,.9,.7],[29,54,-8,4,3],[31,61,2,6,4],[31,63,13,8,6],[26,59,22,8,5],[16,53,26,4,3],[7,50,27,.1,.1]],1,16);
    front(gold,[[26,54,-11,.4,.3],[31,58,-5,1.7,1.3],[36,59,8,2.4,1.6],[35,59,16,2.2,1.4],[30,55,22,1.7,1],[23,48,25,.09,.08]]);
    front(gold,[[26,58,-11,.4,.3],[28,64,-4,1.7,1.3],[24,70,6,2.1,1.6],[16,71,14,1.9,1.2],[5,66,19,.08,.06]]);
    temple(hair,[[19,47,13,1,.6],[20,50,21,4,3],[11,49,26,5,3],[1,45,28,4,3],[-18,37,24,.09,.07]]);
    return;
  }
  if(id==='treble_hunter'){
    // Silver at the temples, slate at the roots. His forelock sweeps
    // back in one high arc and turns up again above the nape.
    const ash='#756664',grey='#a69487',ice='#dfcfbe';
    front(dark,[[23,48,-10,1,.6],[26,56,-5,7,4],[22,61,7,13,8],[11,60,20,11,8],[-14,55,26,8,5],[-28,48,20,.1,.1]]);
    for(let j=-2;j<=2;j++){
      const z=j*7.6,k=1-Math.abs(j)*.36,x=21+k*3;
      front([grey,ash,hair,grey,ash][j+2],[[x-3,46,z,1,.6],[x+2,53,z+3,5,4],[x+5,58+8*k,z+5,8,6],
        [18+4*k,63+12*k,z+6,8,6],[5,65+12*k,z+3,8,5],[-13,61+10*k,z-4,6,4],[-26,59+8*k,z-6,3,2],[-30,59+4*k,z-7,.1,.1]],0,12);
    }
    front('#beaa9b',[[24,48,1,.6,.5],[28,54,5,3,2],[32,63,8,4,3],[26,75,11,4,3],[14,79,12,3,2],[2,79,7,.08,.06]],0);
    front(ash,[[23,49,-10,1,.5],[28,55,-6,3,2],[32,66,-3,4,3],[25,74,-2,5,3],[15,78,-4,6,4],[1,78,-7,5,3],[-11,73,-10,4,2],[-19,65,-11,.1,.1]],0);
    front(grey,[[23,48,-9,.6,.4],[28,56,-4,4,3],[31,63,4,5,3.4],[26,68,14,6,4],
      [14,68,22,5,3],[1,65,27,4,3],[-12,62,27,2,1.5],[-19,61,27,.1,.1]],0);
    for(const s of [-1,1]){
      const greyBack=brush(part,s);
      greyBack(grey,[[17,42,18,1,.6],[16,47,24,4,3],[8,48,28,5,3],[0,47,31,4,3],[-14,47,30,4,2],[-23,53,29,.1,.1]]);
      greyBack(ice,[[9,35,24,1,.5],[9,41,27,3,2],[3,44,30,3,1.8],[-6,44,31,2,1],[-19,38,27,.1,.1]]);
    }
    return;
  }
  if(id==='nervy_nigel'){
    // Ginger curls compressed by his palm. They spring back unevenly
    // at the corners, with a gap between the two leading tufts.
    const red='#9c3006',lit='#db5307',fire='#ff8a18';
    front(red,[[18,48,-15,.8,.5],[26,55,-12,7,6],[24,61,-2,10,7],[23,59,13,10,7],[11,55,22,8,5],[-5,53,25,.1,.1]]);
    front(hair,[[22,50,-13,1,.6],[28,55,-9,6,4],[27,57,5,9,6],[23,64,16,10,7],[14,72,16,8,5],[3,72,11,5,3],[-1,68,4,.1,.1]]);
    front(lit,[[24,49,-11,1,.5],[29,54,-6,4,3],[32,54,6,6,4],[31,59,16,8,5],[27,66,20,6,4],[23,75,16,3,2],[21,78,10,.1,.1]],2);
    front(red,[[24,50,-9,1,.5],[29,57,-6,4,3],[27,63,4,6,5],[21,71,7,7,5],[12,77,4,6,4],[6,78,-6,4,2],[-3,74,-11,.07,.06]]);
    front(lit,[[25,50,-11,.7,.5],[30,57,-8,4,3],[33,63,1,6,4],[30,71,8,6,4],[24,81,10,4,3],[18,86,6,2,1.5],[13,87,1,.1,.1]],2);
    front(fire,[[30,55,4,.3,.2],[36,57,13,2,1.5],[35,63,18,3,2],[32,71,19,1.5,1],[29,75,16,.1,.1]],2,9);
    front(lit,[[18,49,-15,1,.5],[25,56,-16,5,4],[22,62,-22,6,4],[13,66,-27,5,3],[3,69,-28,3,2],[-3,74,-25,.1,.1]]);
    for(const s of [-1,1]){
      const fray=brush(part,s);
      for(let j=0;j<5;j++){
        const x=18-j*7,y=42+3*j+s*1.6;
        fray(j%2?hair:lit,[[x,y,18,1,.8],[x,y+4,24,4,3],[x-5,y+5,30,4,3],[x-12,y+7,33,3,2],[x-20,y+9+j,34+2*s,2,1],[x-26,y+11+j,35,.09,.06]],1,10);
      }
    }
    return;
  }
  // Frankie's loose blond hook folds towards his ear, lifting much
  // higher on the part side. A few locks slide low across the brow.
  const wheat='#d07d14',sun='#ed9c38';
  front(dark,[[20,47,-13,1,1],[26,55,-10,7,5],[25,62,1,10,7],[20,58,13,10,8],[12,48,25,7,5],[5,39,28,.1,.1]]);
  front(hair,[[21,49,-13,1,.5],[24,64,-12,8,7],[23,71,-4,9,6],[23,69,9,10,8],[18,61,21,11,6],[3,57,25,7,6],[-7,52,29,.1,.1]]);
  front(wheat,[[22,49,-16,1,.4],[29,58,-12,5,4],[32,67,-11,8,5],[32,70,-6,8,6],[30,66,7,8,5],[24,57,18,6,4],[20,49,28,4,3],[14,50,36,.1,.1]],2,16);
  front(hair,[[20,52,-17,1,.6],[21,62,-15,6,4],[22,69,-17,8,6],[18,74,-20,8,5],[11,73,-23,7,5],[5,68,-24,4,3],[4,56,-27,.1,.1]]);
  front(wheat,[[23,56,-8,1,.6],[29,62,-8,6,4],[30,72,-10,8,6],[25,79,-14,9,6],[17,80,-16,7,5],[10,74,-19,6,4],[8,66,-22,3,2],[12,62,-24,.1,.1]],2);
  front(hair,[[22,52,-11,1,.6],[26,66,-10,5,4],[25,77,-13,7,5],[21,82,-16,7,5],[15,82,-21,6,4],[10,77,-22,4,3],[12,70,-22,.1,.1]],2);
  front(sun,[[25,55,-9,.5,.4],[31,64,-9,4,3],[30,76,-11,5,4],[26,83,-13,5,3],[20,87,-18,3,2.2],[13,85,-24,2,1.2],[10,78,-27,.1,.1]],2);
  front(hair,[[26,52,-10,.7,.5],[31,61,-6,4,3],[31,61,3,6,4],[30,54,14,6,4],[26,47,22,5,3],[21,46,29,3,2],[16,51,34,.1,.1]]);
  front(wheat,[[24,51,-11,.6,.5],[32,56,-6,4,3],[33,56,3,4,3],[32,50,12,4,3],[30,45,19,3,2],[24,42,24,2,1],[18,45,26,.1,.1]],2);
  front(sun,[[30,58,-4,.4,.3],[36,60,4,1.8,1.3],[34,57,12,2.4,1.7],[30,51,22,2,1.5],[23,49,31,.1,.1]],2,9);
  temple(wheat,[[20,50,17,1,.7],[22,47,25,4,3],[16,44,30,4.8,3],[7,43,32,4,2],[-2,49,38,.1,.1]],2);
  temple(hair,[[11,41,23,.8,.6],[8,43,28,4,2],[-3,42,32,4,3],[-11,45,35,3,2],[-16,51,37,.1,.1]]);
}

function waves({id,hair},parts){
  const cut={
    steady_eddie:[1,0,.4],silk:[1,1,.35],nervy_nigel:[1,4,.85],
    frank:[1,4,.91],stan:[1,2,1],lex:[-1,6,.8],
    pip:[1,4,.84],vera:[-1,5,.72],pearl:[1,3,.82],
    reg:[1,-1,.36],treble_hunter:[1,1,.53],dino:[1,9,.49],ezra:[1,1,.38]
  }[id];
  if(!cut)return;
  const [s,lift,depth]=cut;
  const tidy=id==='steady_eddie',ginger=id==='nervy_nigel',flow=id==='frank';
  const pigment={silk:'#180f19',nervy_nigel:'#ac3a07',frank:'#b16613',
    steady_eddie:'#ae5f17',treble_hunter:'#6e6058',vera:'#b43603',
    dino:'#978995',lex:'#261317',ezra:'#d5a467',pip:'#dac3b2'};
  hair=pigment[id]||hair;
  // Vic's flat, glossy sides sit close against the crown. Reg keeps
  // the sides lean and the top high, so his hook clears the outline.
  const vic=id==='silk',stage=id==='reg';
  const shadow=tint(hair,.44),mid=tint(hair,.74),lit=tint(hair,1.19);
  const grey=id==='treble_hunter',silver=grey?'#c9b7ac':id==='lex'?'#d9d1c6':lit;
  const long=id==='pip'||id==='ezra';
  const bouffant=id==='pearl'||id==='vera';
  const rebel=id==='nervy_nigel'||id==='frank'||id==='stan'||id==='lex';
  const side=(sign,c,up,...path)=>{
    const shaped=path.map(([x,y,z,w,h,r])=>{
      if(tidy||ginger||flow||grey){
        const edge=smooth((Math.abs(z)-16)/12);
        const back=smooth((-x-4)/27);
        const crown=smooth((y-43)/27);
        // Eddie combs the edges close. Nigel carries loose ends higher
        // on the crown. Frankie's part falls forward over one temple.
        if(tidy){
          x+=4*back;
          z*=1-.108*edge;
          y-=3.55*crown;
        }else if(ginger){
          y+=2.16*edge+3.77*back-5.2*crown;
          z*=1-.09*back;
          x+=5.1*back;
        }else if(flow){
          y+=4.28*back-4.67*crown;
          x+=5.6*back;
          z*=1-.13*edge;
        }else{
          z*=1-.072*edge;
          y+=2.7*edge+1.95*back-2.9*crown;
        }
      }
      if(id==='dino'){
        // Broaden the silver roll across the crown. The narrower
        // near-black clock hand belongs to Lex.
        const crest=smooth((y-58)/24);
        z*=1+.24*crest;
        w*=1+.18*crest;
        y-=4.38*smooth((y-71)/23);
      }
      if(id==='ezra'){
        const u=smooth((y-53)/18);
        y-=4.04*u;
        z*=1-.06*u;
      }
      if(vic){
        const top=smooth((y-48)/25);
        y-=top*6.74;
        z*=.935;
        h*=.84;
        x-=Math.max(0,x-26)*.29;
      }
      if(stage){
        y+=smooth((y-49)/20)*smooth((x-20)/17)*8.81;
        z*=.868;
      }
      return [x,y,z*sign,w,h,r];
    });
    const direction=[up[0],up[1],up[2]*sign];
    if(id==='pearl')plume(parts.part,c,shaped,direction);
    else comb(parts.part,c,shaped,direction,12,.79,rebel||long?1:0);
  };
  const wave=(c,...path)=>side(s,c,[1,.66,0],...path);
  const swept=(c,...path)=>side(s,c,[.8,1,0],...path);
  // Tuck into the hollow behind the ear. Separate the narrow temple
  // wisps from the substantial turned-over lock that shelters them.
  for(const k of [-s,s]){
    const over=k===s?1:-1;
    const temple=(c,...path)=>side(k,c,[.27,.18,1],...path);
    const turn=depth*(rebel||long?1:.44);
    temple(shadow,[13,31,22,.9,.7],[13,39,26,4.1,2.2],[7,43,28,5,3.1],[-7,41,28,6,3.8],[-19,31,22,3.1,2],[-21,24,17,.1,.1]);
    temple(grey?silver:mid,[17,41,19,3,1],[14,44,25,5,3.4],[6,44,29,5.2,3.5],[-9,43,29,6,4.2],
      [-20,39+2*over,23,6,4],[-27,30,18,4,2],[-25,24-turn*5,16,.1,.1]);
    temple(hair,[20,47,14,3,2],[18,51,23,6,4],[8,51,27.5,7.2,5],[-7,49,29.2,8+turn,5.4],
      [-22,44,24+turn*3,8,4.6],[-30,36,16+turn*3,6,3.7],[-31-turn*5,28+turn*7,9+turn*7,.06,.06]);
    temple(grey?silver:lit,[17,45,19,1,.7],[14,48,25,2.9,2.1],[6,47,31,2.84,1.63],[-11,48+turn*4,33,2.3,1.9],[-20,47+turn*7,30,.04,.04]);
    temple(mid,[18,51,13,2,1],[11,58,22,7,4.3],[0,60,25,8,6],[-18,54,23,9,7],
      [-29,47,17+turn*3,8,4.5],[-34-turn*6,39+turn*3,14+turn*2,2,2],[-33-turn*5,33+turn*11,11,.07,.07]);
    if(rebel||long)temple(hair,[13,47,24,.54,.61],[10,52,30,4,2.3],[1,52+4*over,32,4.42,2.74],
      [-14,53+3*over,32+3*over,3.1,2.6],[-20,60+4*over,32+turn*5,.06,.06]);
  }
  // The crown folds down towards the nape. Leave the high point off
  // centre so the upper line is still legible from the throwing camera.
  for(const k of [-1,1]){
    const d=k*s;
    side(d,k<0?mid:hair,[0,1,.46],[12,54,11,6,4],[13,62,15,10,7],
      [3,68+lift*.54+2*k,13,12,8],[-12,66+lift*.44,12,14,9],
      [-26,57+4*depth,15,11,7],[-35,43+7*depth,9,9,5],[-34,28,6,.05,.05]);
  }
  swept(mid,[24,48,1,6,3],[20,63,0,11,7],[8,70+lift*.66,2,15,9],
    [-11,69+lift*.54,1,16,8],[-27,60,-2,12,7],[-36,42,-4,8,5],[-33,30,1,.08,.08]);
  if(bouffant){
    for(const k of [-1,1]){
      side(s*k,mid,[-.2,.8,.53],[-23,28,12,2,2],[-33,40,18,12,8],[-35,60,22,14,11],[-23,72,21,14,12],
        [-14,76,13,12,9],[-6,64,1,5,4]);
      if(id==='pearl'){
        // Set the outer wave into a deep return instead of exposing
        // its root between the temple and the pinned-up crown.
        side(s*k,mid,[.29,.76,.66],[15,52,19,1,1],[10,57,28,7,6],[-4,62,34,10,8],
          [-20,69,31,10,8],[-34,63,23,9,6],[-37,43,19,5,3],[-33,33,13,.1,.1]);
        side(s*k,tint(hair,1.46),[.3,.15,1],[8,68,22,.1,.1],[11,63,29,4,3],[9,57,34,5.41,3.17],
          [1,50,36,4.45,3.27],[-13,46,33,4.16,3.11],[-24,50,28,2.11,1.85],[-28,55,16,.1,.1]);
      }
      side(s*k,hair,[.26,.3,1],[12,49,19,.8,1],[7,53,29,7,5],[-7,55,35,9,7],
        [-21,61,33,12,7],[-27,73,24,10,7],[-16,79,11,7,6],[-3,72,6,1,1]);
      side(s*k,lit,[.33,.87,.22],[15,59,15,6,4],[11,69,26,11,9],[-1,77,29,13,10],
        [-20,81,21,13,10],[-34,74,12,11,7],[-40,59,10,5,4],[-35,54,16,.1,.1]);
    }
    swept(hair,[16,54,-11,4,3],[17,73,-6,16,9],[2,84,0,19,10],[-17,84,1,20,11],[-37,72,2,17,11],[-43,51,-4,12,8],[-33,32,-6,.5,.5]);
  }
  // The part enters the forehead at a low angle on the cropped side.
  // The longer return on the opposite side controls the profile.
  wave(mid,[19,46,-13,2,2],[24,55,-18,5,4],[18,59,-22,7,5],[4,57,-26,7,5],[-9,49,-29,5,4],[-25,45,-21,.1,.1]);
  wave(hair,[20,47,-10,2,1],[24,56,-15,5.7,4.4],[17,63,-17,8,5],[3,64,-21,8,5],[-7,59,-26,7,5],[-25,50,-22,.1,.1]);
  if(tidy||ginger||flow||grey)return forelocks(parts.part,id,hair);
  const fly=(c,...path)=>side(s,c,[1,.22,.16],...path);
  if(id==='reg'||id==='silk'||id==='dino'||id==='lex'){
    const sharp=id==='lex',rock=id==='dino',slick=id==='silk',high=sharp||rock;
    const h=rock?10:sharp?5:slick?-3:0;
    swept(shadow,[20,48,14,3,2],[24,54,20,7,5],[15,58+h*.3,25,8,6],[2,57,28,9,5],[-18,50,27,7,4],[-30,42,19,.08,.07]);
    swept(mid,[23,48,4,3,2],[26,55,11,9,6],[25,63+h,15,12,8],[18,69+h,18,11,8],[3,66+h,22,10,7],[-11,57,26,8,5],[-31,51,22,.1,.1]);
    swept(hair,[22,48,-11,3,1],[27,56,-5,9,5],[27,64+h,1,11,8],[20,70+h,7,14,9],
      [4,73+h,9,13,6],[-11,71+h,13,9,6],[-33,57+h,17,.1,.1]);
    if(high){
      const white=sharp?'#f4dacc':'#cbbfc4';
      swept(lit,[24,45,-7,1,.5],[31,56,1,6,5],[39,66+h,6,9,8],[34,74+h,13,12,8],[22,75+h,15,12,7],[7,71+h,18,10,6],[-12,62,26,.06,.05]);
      swept(white,[25,46,-3,.8,.9],[32,54,3,3.1,2.8],[40,61+h,8,6,4],[43,69+h,12,6.6,4.7],[36,76+h,17,6,4],[23,77+h,22,4,2.9],[4,67+h,28,.08,.07]);
      swept(rock?'#675361':mid,[25,49,-10,1,.7],[32,58,-5,5.1,4.31],[34,68+h,-2,7.6,5],
        [25,75+h,-1,9,6.14],[15,81+h,3,6,4],[4,87+h,13,.06,.07]);
      fly(white,[37,65+h,13,1,.7],[38,73+h,19,1.74,1.54],[28,79+h,25,1.36,1.08],[13,78+h,29,.04,.05]);
      if(sharp){
        wave('#dbc8b7',[24,47,-8,.7,.6],[32,54,-6,4,3],[40,60,2,4.5,3],[44,70,8,5,4],
          [43,79,15,6,4],[36,83,19,5,3],[27,83,16,3,2],[19,80,10,.07,.08]);
        wave('#f9e1c8',[27,51,-7,.7,.5],[33,54,-4,2,1],[43,62,3,2,1.5],[48,69,10,2,1.5],
          [46,78,16,2,1.5],[41,81,21,.07,.06]);
      }else{
        swept('#857081',[21,47,-8,1,.7],[29,56,-6,6,4],[37,71,-4,8,5],[34,83,2,9,7],
          [22,92,8,11,8],[9,91,12,10,7],[-2,78,16,6,4],[-9,66,15,.1,.1]);
        swept('#796777',[20,46,-13,1,.7],[28,55,-11,7,5],[35,64,-10,9,6],[38,78,-11,11,7],
          [30,88,-10,12,8],[15,89,-9,10,8],[2,78,-10,7,5],[-14,67,-20,.1,.1]);
        swept('#d9cbc8',[24,51,-11,1,.7],[30,59,-13,4,3],[37,70,-14,5,4],[39,81,-12,5,3],
          [32,90,-8,5,3],[19,96,-2,3,2],[5,87,7,.1,.1]);
      }
    }else if(!slick){
      swept(mid,[23,49,8,2,2],[30,55,9,6,5],[31,68,7,7,7],[24,76,7,8,7],[13,74,8,8,6],[-8,66,15,.08,.08]);
      // Reg winds his pompadour into a tall, closed hook.
      wave(hair,[24,50,-14,2,2],[29,59,-8,6,5],[35,71,3,10,8],[40,65,15,9,8],[40,55,18,6,5],
        [37,50,12,4,3],[35,54,6,2,1.61],[36,57,11,.05,.06]);
      fly(lit,[26,55,-12,1,.6],[32,66,-7,3,2.1],[38,72,1,4.81,3.61],[43,68,13,4.2,3.1],[46,60,15,2.7,2.3],[46,54,10,.04,.05]);
    }else{
      // Vic's shorter glossy curl comes back on to the temple.
      wave(hair,[23,49,-14,2,2],[29,56,-9,6,4],[32,61,2,7,5],[34,57,15,8,7],[32,50,22,6,5],
        [29,45,21,5,3],[28,44,15,3,2],[29,49,13,.09,.08]);
      wave(lit,[23,50,-14,.4,.41],[29,57,-11,1.83,1.4],[34,61,0,3,2],[38,57,13,3.2,2.4],[37,50,21,1.61,1.37],[31,44,22,.045,.05]);
    }
    return;
  }
  const h=lift+(long?4:0);
  wave(mid,[21,48,-13,1.1,.7],[26,54,-9,6,4],[28,55+h,-1,7,5],[27,55+h,10,9,6],
    [22,52+h,20,8,5],[11,47,27,6,4],[-4,48,28,.07,.07]);
  wave(hair,[20,48,-13,3,2],[27,58,-9,8,6],[24,65+h,2,11,7],[20,65+h,14,10,7],
    [13,59+h,24,9,7],[-1,53,29,8,5],[-18,52,26,4,2],[-27,51,21,.1,.1]);
  if(id==='stan'){
    // The mirror never stays out long enough to fix the stray points.
    wave(hair,[24,51,-7,2,1],[29,59,-8,6,4],[35,61,-1,6,5],[35,56,9,5,3.5],[31,46,13,2.61,1.8],[31,38,10,.1,.06]);
    wave(lit,[24,49,-6,1,1],[34,54,-3,4,3],[35,57,3,4.5,3.49],[36,52,6,2.4,1.5],[32,44,4,.07,.09]);
    wave(mid,[24,49,-3,1,1],[28,55,8,5,4],[29,56,19,7,5],[25,49,30,3.71,2.91],[24,43,33,1.5,1.3],[25,38,30,.09,.09]);
    for(const k of [-1,1])for(const j of [0,1,3]){
      const a=sin(j*2+k),x=21-9*j;
      side(k,j%2?lit:hair,[.74,.58,.57],[x,52,15,1,.6],[x+4,57+3*a,23,5.41,4],[x+5,56+5*a,31,4,3.1],
        [x+3,57+7*a,38,2,1.6],[x-6,60+12*a,39+2*a,.1,.1]);
    }
    fly(hair,[15,59,2,1,1],[22,70,4,6,4],[28,76,2,4,3.3],[31,78,-6,2,1.6],[32,77,-14,.1,.08]);
    fly(lit,[7,67,12,1,.7],[11,73,16,4,3.2],[12,78,21,2.7,2.1],[14,85,22,.07,.05]);
  }else if(id==='vera'||id==='pearl'){
    const q=id==='pearl'?10:0;
    // Victory roll around an open centre. Pearl keeps the knot clear.
    wave(hair,[22,49,-16,3,2],[30,55,-6,7,5],[33,62,1+q,9,7],[34,66,14+q,10,7],
      [36,60,23+q,8,6],[36,51,22+q,6,4.6],[36,49,12+q,4,3],[35,56,8+q,3,2],[32,58,13+q,.13,.11]);
    fly(lit,[27,55,-9,.45,.34],[33,64,0+q,4,3],[36,69,14+q,4,3.37],[41,64,23+q,4.8,3.7],
      [42,55,24+q,3.73,3.17],[40,49,16+q,2.61,2.26],[37,51,10+q,1.47,1.18],[36,57,12+q,.08,.09]);
  }else if(id==='ezra'||id==='pip'){
    const cloud=id==='pip';
    wave(lit,[21,49,-11,2,1],[29,59,-11,7,5],[32,66+h,1,9,7],[31,59+h,16,9,6],[29,50+h,27,8,5.6],
      [23,45+h,34,6,4.61],[14,48+h,41,3.42,2.9],[8,54+h,42,.13,.14]);
    if(cloud){
      wave(hair,[24,49,-11,1,1],[32,59,-9,4,3],[36,71,1,7,5],[37,66,11,6,4],
        [33,58,18,4,3.4],[30,58,23,2.62,1.81],[29,63,24,.1,.1]);
      swept(lit,[21,55,-7,2,1],[32,70,-11,7,6],[30,79,-3,8,5],[20,84,1,8,6],[9,85,7,6,4],[-2,80,11,.1,.1]);
    }else{
      fly('#fff1c7',[24,55,-11,.7,.6],[30,62,-4,4,3],[34,64,7,5,3.4],[36,58,17,5,3.7],
        [34,47,23,4,3],[32,34,26,2,1.5],[34,25,31,1.31,1],[37,23,36,.1,.1]);
      fly(hair,[23,56,-15,2,1],[31,65,-7,6,5],[34,66,9,7,5],[36,57,20,7,5],[35,45,24,5,3.8],
        [30,36,22,4.21,3],[25,26,25,3.42,2.1],[25,18,31,.06,.08]);
      fly(lit,[27,64,0,1,1],[39,57,21,3.4,2.7],[41,46,23,2.7,2.1],[38,36,20,1.61,1.17],[37,27,23,.05,.06]);
    }
  }
}

// Keep the curved backs of the hoops visible from the reverse camera.
// The dark edge and a glint on the outer wire separate steel from skin.
function piercings({part,oval,line,loop},rig,kit){
  const steel='#b5c6d4',graphite='#231e2d',silver='#edf4ff';
  const hoop=(x,y,s,z,r,d,tilt=.94,roll=0)=>{
    const a=s*tilt;
    loop(graphite,x,y,z*s,r,d*1.07,a,roll);
    loop(steel,x+.28*d,y+.18*d,(z+.29*d)*s,r,d*.91,a,roll);
    loop(silver,x+.61*d,y+.51*d,(z+.62*d)*s,r-.11*d,d*.27,a,roll);
  };
  const stud=(x,y,z,r)=>{
    oval(graphite,x,y,z,r,r,r);
    oval(steel,x+.29*r,y+.11*r,z-.31*r,r*.79,r*.82,r*.73);
    oval('#ffffff',x+.72*r,y+.57*r,z-.61*r,r*.24,r*.31,r*.23);
  };
  for(const s of [-1,1]){
    const r=s>0?3.91:kit?4.51:2.37,z=s>0?30.87:kit?30.97:31.19;
    line(graphite,.58,[-2.18,17.89,s*28.31],[-2.41,17.31,s*30.21],[-2.3,16.92,s*z]);
    hoop(-2.32,16.92-r,s,z,r,kit?.84:.63);
  }
  stud(-2.41,17.11,-30.68,1.17);
  hoop(-5.97,22.51,-1,31.62,1.86,.51,.29,1.16);
  stud(-6.14,25.6,-32.23,.94);
  if(kit){
    hoop(-4.67,16.01,-1,31.64,3.48,.61,1.24,.18);
    line(steel,.53,[-4.13,19.39,-29.61],[-4.67,19.51,-31.61]);
    stud(-4.76,19.53,-31.21,.97);
    const top=[rig.surface(43.28,-15.21)+.56,43.28,-15.21];
    const end=[rig.surface(38.61,-16.6)+.48,38.61,-16.6];
    line(graphite,.53,top,[rig.surface(41.2,-16.06)+1.18,41.2,-16.06],end);
    stud(...top,1.17);stud(...end,1.08);
  }else{
    hoop(-6.19,28.41,-1,31.72,1.74,.56,.24,1.21);
    stud(-5.32,20.94,-31.47,.96);
    // One hot pink enamel drop on the exposed side of Zara's cut.
    hoop(-2.27,11.49,-1,31.8,1.26,.39,1.32);
    const bolt=[[-2.86,10.27],[1.05,11.32],[1.05,5.22],[5.18,6.81],
      [3.16,-6.4],[.37,1.09],[-2.76,-.38]];
    const pendant=(x,y,z)=>[-2.14-.57*x+.82*z,y,-32.35-.82*x-.57*z];
    enamel(part,bolt,'#72083c',pendant,1,.34);
    enamel(part,bolt,'#ff0078',(x,y,z)=>pendant(x,y,z+1.22),.36,.21);
    line('#ff8dba',.21,pendant(-2.77,.02,1.78),pendant(-2.78,5.11,1.78),pendant(-2.85,10.21,1.78));
  }
}

// Kit keeps the hair close to the chin. Trace the same curved surface
// for the short undercoat and the longer tufts. The head shader carries
// both through an open mouth or a closed-lip smile.
function chinTuft(part,rig){
  const root='#58321f',deep='#291819',umber='#422523',ash='#623324';
  const section=(u,t)=>{
    const k=Math.abs(u),span=9.13*(1-.21*t+.07*sin(PI*t));
    const z=u*span+.19*sin(13*u+3*t);
    const y=mix(1.53-1.26*k+.26*cos(11*u),-5.28+3.51*k*k,t);
    const x=rig.surface(y,z,25);
    return [x,y,z];
  };
  sheet(part,root,32,8,(u,t)=>{
    const k=u*2-1,[x,y,z]=section(k,t);
    return [x-.24+.81*sin(PI*t)*(1-k**3),y,z,u,t,2.06,.72+.21*sin(17*k+4*t)];
  },true,false);
  for(let j=-22;j<=22;j++){
    const u=j/22,k=Math.abs(u),q=sin(11.73*j),w=cos(4.73*j);
    const n=j%3===0,shade=n?(j%6?deep:umber):(j%3?umber:ash);
    const points=arc(5,t=>{
      const f=t*(n?1.03:.78)+.078*q+.14*w*(1-t);
      const [x,y,z]=section(u*(1-.1*t)+.061*w*sin(4*t)+.04*q,f);
      const size=.026+(n?.76:.38)*(1-.56*k)*(1+.21*q)*sin(PI*t);
      return [x-.16+(.84+.17*w)*sin(PI*t)*(1-.52*k),y,z,size,size*.64,w*.28];
    });
    plume(part,shade,points,[1,0,u*.68],6,j%7?2.06:2.25);
  }
}

// Shaved over one ear, long across the other. Both cuts grow out of
// the same low dark roots. Kit twists his crest back into the wave,
// Zara wears the ends loose and chopped at different heights.
function crest({id},parts,rig){
  const {part}=parts,kit=id==='kit';
  const root=kit?'#100e1a':'#05242a',dark=kit?'#071d2d':'#053234',mid=kit?'#073947':'#005149';
  const fall=(c,...path)=>comb(part,c,path,[-.31,.45,.81],11,2.25,1);
  for(let j=-2;j<=2;j++){
    const z=8*j,k=cos(j*.72),rear=-34-3*k;
    fall(j%2===0?root:dark,[7,54,z*.5,1,1],[1,66,z,8.1,5.2],[-10,68,z+1.54,9,6.6],
      [-23,59,z+1.11,8,6.1],[rear+2,47,z,8,6],[rear,33,z*.91,6.2,4.25],
      [rear+3,23+3*j,z*.54,3.61,2.71],[rear+7,16+3.73*j,z*.63,.08,.05]);
  }
  fall(root,[19,49,-16,1,1],[15,58,-9,8,6],[8,66,7,11,9],[1,66,22,11,9],
    [-14,58,28,10,6],[-29,44,25,7,5],[-33,31,19,3,2],[-35,27,17,.08,.06]);
  fall(dark,[16,49,-18,1,.8],[13,60,-7,6,4],[7,62,13,10,7],[3,56,25,11,8],
    [-9,44,32,9,6],[-22,36,29,6,4],[-28,26,23,3,2],[-31,21,19,.08,.06]);
  fall(dark,[16,47,-11,1,.71],[19,57,4,8,6],[19,58,20,9,7],[13,51,30,8.5,6.5],
    [7,45,34,7,5],[-6,46,38,4.6,3.1],[-14,51,39,2.17,1.74],[-19,56,38,.06,.04]);
  fall(mid,[21,51,-13,1,.68],[15,63,-11,6,4],[3,65,-19,8,6],[-10,62,-25,8,5.73],
    [-19,57,-27,6.8,4.56],[-27,51,-25,4.68,3.41],[-33,41,-23,2.72,2.09],[-35,35,-21,.08,.06]);
  // Fold the crest back across the lower roots to break up the
  // silhouette above the collar. Only a few dyed tips reach the nape.
  const rear=(c,...path)=>comb(part,c,path,[-1,.33,-.06],10,2.25,1);
  const jade=kit?'#005c71':'#00645b',edge=kit?'#008296':'#008975';
  rear(dark,[-6,60,-19,1,1],[-20,63,-15,7,5],[-31,56,-4,8,5.8],
    [-38,47,6,8,6],[-38,34,13,7,5],[-35,23,17,4,3],[-30,17,18,.09,.06]);
  rear(mid,[-7,64,-16,1,.68],[-21,64,-8,5.76,4.12],[-31,57,4,7.2,5.41],
    [-34,52,17,6.14,4.63],[-33,44,24,5.11,3.91],[-30,35,25,2.21,1.87],[-29,30,23,.08,.05]);
  rear(jade,[-6,68,-1,.87,.61],[-17,68,12,4.36,3.62],[-26,64,21,5.3,4.21],
    [-30,58,28,4.31,3.52],[-29,52,33,2.31,1.82],[-25,48,34,.07,.04]);
  rear(mid,[-16,52,17,.81,.64],[-24,48,26,5.17,3.91],[-29,39,27,5.31,3.52],
    [-29,31,24,4.21,2.89],[-26,23,20,2.84,2.24],[-24,20,15,.08,.05]);
  rear(dark,[-6,58,18,1,.84],[-22,57,16,7,5.16],[-34,49,8,7.1,5.51],
    [-39,37,-5,7,4.41],[-37,29,-13,5.1,3.59],[-32,20,-18,3.54,2.92],[-27,14,-18,.08,.05]);
  rear(jade,[-13,60,-14,.72,.42],[-27,58,-11,4.72,3.14],[-36,51,-3,5.61,4.71],
    [-40,43,8,5.11,3.71],[-40,31,15,3.67,2.83],[-36,24,18,1.11,.92],[-34,23,16,.06,.04]);
  rear(edge,[-17,59,-4,.66,.42],[-27,61,5,3.36,2.91],[-34,56,16,3.77,2.64],
    [-36,48,24,2.51,2.12],[-35,36,27,.97,.83],[-34,35,26,.05,.05]);
  rear(kit?'#860947':'#005f4e',[-26,54,9,.74,.51],[-36,50,5,2.81,2.36],[-41,44,-1,3.26,2.72],
    [-43,37,-7,2.46,1.71],[-41,28,-14,1.52,1.11],[-38,24,-17,.06,.05]);
  if(kit)colourSwitch(part);
  else arcade(part);
  piercings(parts,rig,kit);
}

function colourSwitch(part){
  const root='#0a0b19',navy='#081927',marine='#003045',deep='#00596d',blue='#007d91',teal='#00b5bf';
  const plum='#580d44',magenta='#be0054',pink='#f10b6b';
  const cut=(c,...path)=>comb(part,c,path,[.9,.68,.11],12,2.25,2);
  const flick=(c,...path)=>comb(part,c,path,[1,.47,.08],9,2.25,1);
  // The colour runs across the crest, then turns under. A separate
  // pink lock only emerges after the outer wave has cleared the face.
  cut(root,[19,48,-13,1,.8],[26,57,-8,7,6],[28,62,8,8,7],[24,58,21,10,8],
    [20,52,32,8.3,6.6],[17,47,43,6.23,4.8],[14,49,53,3.27,2.71],[10,54,58,.08,.05]);
  cut(navy,[18,50,-15,1,1],[21,65,-5,8,6],[18,71,14,12,9],[10,65,32,12,7.51],
    [1,59,42,9.3,7.2],[-11,63,47,6.7,5.1],[-17,71,46,3.23,2.43],[-21,80,41,.08,.05]);
  cut(marine,[20,48,-16,1,1],[26,60,-13,6,5],[28,69,-2,9.4,7.6],[26,73,15,11,8],
    [23,67,30,10,7.41],[18,63,45,8.2,5.73],[12,68,54,5.3,4.1],[5,80,56,.06,.06]);
  cut(blue,[21,49,-15,.67,.52],[27,60,-12,5.6,4.27],[32,69,2,8.36,6.8],[33,71,16,9,7.12],
    [29,67,28,8.17,6.33],[25,64,44,7.21,5.51],[21,68,54,4.71,3.68],[15,76,59,2.54,2.26],[11,83,57,.06,.04]);
  cut(marine,[21,48,-13,1,.73],[30,58,-7,6,4.34],[34,64,6,8.11,6.37],[33,62,17,7.6,5.82],
    [32,55,24,5.31,4.62],[29,45,26,3.94,2.61],[24,38,28,2.6,1.81],[23,30,32,.07,.06]);
  cut(deep,[23,50,-11,.69,.43],[32,60,-5,4.12,3.11],[38,65,5,5.1,3.81],[38,63,15,5.7,4.71],
    [36,55,22,4.62,3.71],[30,45,29,3.6,2.81],[25,36,32,2.26,1.78],[24,31,37,1.16,.87],[25,30,41,.06,.04]);
  cut(navy,[20,51,-18,1,.8],[22,65,-17,7.5,5.91],[17,74,-9,9.64,7.48],[10,78,3,10.7,7.6],
    [3,78,20,12,8.4],[-5,73,34,10,6.8],[-12,74,46,6,4],[-16,83,52,.09,.06]);
  cut(deep,[18,50,-18,1,.67],[16,62,-20,5.82,4.43],[11,70,-17,7.75,6.12],[2,76,-5,8.61,6.32],
    [-11,75,10,9.23,7.27],[-21,65,22,7.21,5.33],[-28,61,31,4.71,3.32],[-34,68,35,.09,.06]);
  cut(plum,[22,49,-12,.51,.41],[22,61,-14,4.21,3.62],[25,71,-8,6.1,4.76],[21,78,4,7.14,5.17],
    [15,81,19,7.62,5.77],[10,78,33,5.1,3.87],[2,76,42,3.12,2.31],[-2,80,48,.08,.05]);
  cut(magenta,[24,51,-14,.53,.4],[27,62,-15,3.21,2.34],[29,71,-9,5.32,3.81],[27,78,1,6.2,4.31],
    [21,81,13,6.42,4.61],[15,80,26,4.1,3.33],[11,78,36,2.41,2.11],[8,81,43,.07,.05]);
  cut(plum,[17,49,17,.71,.52],[25,57,23,5,3.22],[27,54,31,7.41,5.78],[24,50,43,7.17,5.31],
    [19,46,54,5.52,3.81],[13,49,62,3.1,2.36],[8,57,64,.08,.05]);
  cut(magenta,[23,58,16,.46,.34],[31,62,22,3.76,3.12],[32,60,30,5.61,4.11],[30,56,41,7.41,5.38],
    [26,53,51,6.19,4.13],[22,53,59,3.41,2.63],[17,58,64,1.81,1.41],[13,62,64,.07,.06]);
  flick(teal,[25,60,-12,.49,.34],[31,68,-2,3.12,2.34],[35,72,10,4.1,3.81],[35,71,22,4.41,3.79],
    [32,68,37,3.21,2.82],[27,68,48,2.46,1.81],[21,75,55,1.23,.93],[19,81,54,.07,.05]);
  flick(teal,[32,62,4,.43,.32],[38,65,10,3.12,2.64],[38,63,18,2.61,2.03],[35,57,25,2.14,1.79],
    [31,48,28,1.48,1.11],[27,42,29,.52,.43],[27,39,31,.07,.04]);
  flick(pink,[31,62,20,.46,.37],[35,61,28,2.76,2.11],[34,58,35,3.22,2.9],[32,55,47,3.72,2.88],
    [27,53,56,2.68,1.93],[23,55,62,1.26,1.06],[19,60,66,.06,.04]);
  flick(pink,[24,59,-15,.61,.48],[29,67,-12,2.36,1.86],[30,74,-7,3.21,2.18],[25,81,4,3.11,2.26],
    [20,83,18,2.34,2.11],[17,82,27,1.21,.98],[13,83,34,.08,.05]);
  flick(magenta,[15,53,-16,.67,.43],[17,65,-21,3.91,2.71],[11,73,-17,4.31,3.67],[3,79,-8,4.28,3.62],
    [-7,82,2,3.1,2.47],[-18,79,12,1.62,1.23],[-23,73,21,.08,.06]);
  flick(blue,[12,54,-14,1,.7],[7,63,-23,4.17,3.13],[-3,66,-29,5.11,4.33],[-13,65,-30,4.21,3.34],
    [-21,60,-28,2.83,2.12],[-25,56,-29,1.41,1.11],[-32,56,-32,.06,.04]);
  flick(teal,[9,57,-20,.61,.41],[1,62,-26,3.22,2.31],[-9,63,-31,2.83,1.71],[-16,61,-34,2.21,1.74],
    [-24,58,-34,.91,.74],[-26,55,-33,.06,.04]);
  flick(blue,[18,58,13,.71,.41],[18,64,28,5.12,4.33],[14,61,39,4.36,3.31],[8,60,48,3.27,2.71],
    [1,64,54,2.42,1.88],[-2,71,57,1.16,1.06],[-3,76,56,.08,.05]);
  flick(deep,[17,44,24,.61,.41],[16,41,30,3.11,2.23],[12,34,33,3.62,2.82],[8,27,32,2.71,2.21],
    [9,22,33,1.17,.87],[12,20,35,.06,.05]);
}

// A shorter swept fringe breaks into long summer-green feathers. The
// lime is concentrated at the tips around one temple.
function arcade(part){
  const green='#00785a',spruce='#00433e',pine='#00574d',blue='#007e76',turquoise='#00b593';
  const apple='#4a9e0e',lime='#98cf0b',spring='#2f9d27';
  const sweep=(c,...path)=>comb(part,c,path,[1,.67,0],12,2.25,1);
  const wing=(c,...path)=>comb(part,c,path,[.61,.19,1],11,2.25,1);
  const chop=(c,...path)=>comb(part,c,path,[-.44,.38,-1],10,2.25,1);
  sweep(spruce,[22,47,-12,1,1],[27,55,-7,7,5],[29,60,6,9,6],[27,57,18,9,7],
    [23,47,27,7,5],[17,36,32,6,4],[10,25,31,3.91,2.86],[6,17,30,.07,.05]);
  sweep(pine,[21,48,-16,1,.8],[22,61,-12,7,5.64],[19,68,-2,10,6.71],[15,69,12,11,8],
    [10,63,29,12,9],[5,54,39,11,7],[-3,41,42,8,5],[-8,34,44,3,2],[-12,30,42,.08,.05]);
  sweep(green,[19,48,-18,1,.61],[23,58,-15,6,4],[24,67,-4,8.11,6.7],[20,71,13,10,7],
    [15,68,26,8.63,6.36],[13,63,41,7,5],[9,53,51,4.18,3.11],[4,45,57,.06,.05]);
  sweep(blue,[21,49,-12,1,.81],[28,59,-9,6.37,4.62],[29,65,3,8.24,6.21],[27,63,16,9,6.61],
    [25,57,27,8.31,6.71],[21,51,39,6.92,5.1],[20,46,48,4.12,3.74],[22,40,54,1.71,1.47],[23,35,57,.06,.05]);
  sweep(turquoise,[23,52,-12,.63,.48],[29,60,-8,3.16,2.54],[33,67,2,4.22,3.12],[32,68,12,4.18,3.73],
    [30,63,22,3.86,3.22],[28,60,35,2.71,2.12],[23,58,46,1.38,1.06],[20,54,51,.06,.05]);
  sweep(green,[24,50,-9,.81,.61],[30,57,-2,3.92,2.81],[32,59,10,5,3.84],
    [31,55,20,5.16,4.12],[29,42,26,4.1,3.11],[26,34,29,2.42,1.73],[24,23,29,.07,.05]);
  sweep(turquoise,[29,58,3,.61,.42],[33,61,11,2.71,2.19],[34,57,19,3.26,2.14],
    [32,50,25,2.21,1.81],[31,43,28,1.32,1.02],[27,39,33,.08,.04]);
  sweep(turquoise,[13,56,-19,.51,.41],[18,64,-15,3.16,2.81],[18,72,-6,4.27,3.81],
    [14,77,6,5.16,3.73],[9,77,17,4.7,3.57],[2,78,27,2.6,1.82],[-4,82,34,.08,.05]);
  sweep(blue,[14,53,-16,.46,.34],[11,66,-15,4.73,3.71],[4,74,-5,5.62,4.13],
    [-6,74,11,6.34,4.43],[-12,69,26,4.87,3.62],[-18,65,37,2.87,2.24],[-22,61,43,.06,.05]);
  sweep(blue,[19,52,-15,.53,.48],[20,60,-18,2.73,2.16],[19,68,-17,2.81,2.23],
    [18,74,-13,1.57,1.16],[15,78,-14,.06,.04]);
  wing(spruce,[8,50,18,1,1],[14,48,29,6,4],[14,36,34,6,5],[11,28,35,5,3.72],
    [12,19,32,3.41,2.47],[14,10,29,.09,.05]);
  wing(green,[14,52,22,.78,.66],[19,45,29,5.9,4.13],[21,37,32,5.13,4.11],
    [18,26,33,4.3,3.45],[17,20,35,2.31,1.71],[18,15,34,.08,.04]);
  wing(green,[19,54,19,1,.8],[24,54,29,5.34,4.11],[24,46,37,6.18,5.56],
    [22,36,40,5.73,4.13],[18,28,44,3.71,2.86],[15,19,46,.08,.05]);
  wing(turquoise,[21,56,23,.76,.57],[28,55,31,2.84,2.37],[29,48,36,3.17,2.72],
    [27,40,41,2.46,1.96],[23,34,46,1.61,1.31],[22,30,50,.08,.05]);
  wing(green,[13,51,21,.73,.43],[17,51,32,5.13,4.23],[16,44,42,5.61,4.12],
    [11,35,46,5.37,4.29],[8,26,46,3.21,2.78],[6,15,43,.08,.05]);
  wing(blue,[3,48,22,.81,.64],[4,49,32,6.16,4.63],[3,44,36,6.41,4.82],[1,34,37,5.63,3.82],
    [2,24,37,3.74,2.61],[1,13,32,.07,.05]);
  wing(pine,[-7,51,18,1,1],[-8,49,31,5.73,4.23],[-10,41,37,7,5.38],
    [-11,32,36,6.21,4.61],[-15,23,34,4.32,3.81],[-19,15,28,2.47,1.82],[-22,12,22,.08,.05]);
  // Three angled steps in the dyed tips, cut short of the jaw.
  // Carry the running highlight around the blunt ends, then turn
  // the underside inward so the cut reads clearly in reverse too.
  for(let j=0;j<3;j++){
    const end=12+j*11,outer=37+j*9;
    const path=(u,t)=>{
      const a=two*u,blend=smooth(t*1.8);
      const taper=.01+.99*smooth(t*4)*(1-.48*smooth((t-.71)/.27))*(1-smooth((t-.94)/.06));
      const fold=sin(PI*t);
      const x=16+3.6*j+7.4*fold-2.8*blend;
      const z=mix(19+j*3.7,outer,1-(1-t)**2);
      const y=mix(58+j*2.3,end,t)+1.2*fold+3.41*t*sin(a);
      return [x+2.84*taper*cos(a),y,z+5.57*taper*sin(a),u,t,2.25];
    };
    const edge=u=>.59+.127*sin(two*u+.67)+.062*cos(two*3*u);
    sheet(part,[green,green,blue][j],14,9,(u,t)=>path(u,edge(u)*t),true);
    sheet(part,[apple,spring,lime][j],14,9,(u,t)=>path(u,mix(edge(u),1,t)),true);
  }
  wing(lime,[21,62,27,.54,.41],[23,61,36,2.31,1.83],[21,58,44,2.27,1.91],
    [20,55,52,1.61,1.18],[17,51,59,.09,.05]);
  chop(spruce,[-5,54,-14,1,.6],[-10,51,-24,7,5],[-16,43,-29,8,6],[-17,32,-30,7,5],
    [-20,20,-24,4.11,3.27],[-23,13,-21,.08,.05]);
  chop(green,[1,58,-14,.93,.72],[-7,56,-24,6.77,5.51],[-14,51,-31,6.18,4.73],
    [-18,39,-34,5.82,4.21],[-19,27,-32,3.81,2.71],[-23,18,-27,.08,.05]);
  chop(blue,[5,55,-16,.87,.61],[-2,58,-27,5.75,4.47],[-12,54,-33,5.94,4.12],
    [-17,46,-40,4.51,3.19],[-19,35,-41,2.27,1.81],[-22,27,-38,.07,.05]);
  chop(turquoise,[7,56,-13,.62,.47],[3,59,-24,3.12,2.47],[-6,58,-33,3.12,2.81],
    [-12,52,-40,2.37,1.82],[-15,46,-43,1.27,.92],[-16,41,-44,.05,.05]);
  chop(blue,[1,55,-16,.81,.67],[-4,61,-21,4.61,3.92],[-14,63,-26,5.11,3.85],
    [-23,60,-30,4.11,3.16],[-30,54,-34,3.12,2.26],[-37,42,-39,.08,.05]);
  chop(green,[-6,61,-12,.62,.56],[-12,66,-17,5.21,4.26],[-23,63,-23,5.37,4.31],
    [-33,58,-27,4.23,3.61],[-40,51,-31,2.46,2.02],[-44,45,-29,.08,.05]);
  chop(blue,[-14,51,-18,.64,.61],[-22,45,-26,5.74,4.37],[-28,36,-28,5.31,4.63],
    [-29,26,-28,4.27,3.12],[-31,18,-25,2.28,1.91],[-31,13,-20,.07,.04]);
}

// Overlapping panels continue through the back of the bob. Their
// curled ends turn independently. Only the loose lengths have sway.
function tresses({id,hair},{part}){
  const shark=id==='pub_shark',ada=id==='ada',nell=id==='nell';
  const pip=id==='pip',ezra=id==='ezra',basil=id==='basil',flo=id==='flo';
  if(!shark&&!ada&&!nell&&!pip&&!ezra&&!basil&&!flo)return;
  if(flo)hair='#302647';
  if(ada)hair='#14132c';
  if(shark)hair='#170e1b';
  if(nell)hair='#552314';
  if(ezra)hair='#d4a66e';
  const bob=shark||ada||nell,short=pip||ezra,loose=basil||flo;
  const light=flo?'#574669':tint(hair,1.46),mid=tint(hair,.78),dark=tint(hair,.49);
  const toss=(c,...path)=>{
    if(!bob)return plume(part,c,path,[1,.74,.11]);
    const cut=ada?path.map(([x,y,z,w,d])=>[x,y-3.76*smooth((y-51)/19),z,w,d]):path;
    comb(part,c,cut,[1,.74,.11],14,.79,1);
  };
  const fall=(s,c,...path)=>{
    const keys=path.map(([x,y,z,w,d,...q])=>{
      const hem=smooth((39-y)/35);
      if(shark){
        y-=hem*(s>0?9:6);
        x+=hem*(s>0?2:3);
        z*=1+.051*hem;
      }else if(ada){
        z*=1+.121*hem;
        y-=4.1*smooth((y-49)/20);
        y-=hem*3;
      }else if(ezra){
        y-=9*hem;
        z*=1-.081*hem;
      }
      return [x,y,s*z,w,d,...q];
    });
    if(loose)plume(part,c,keys,[.1,.26,s],12,13);
    else comb(part,c,keys,[.1,.26,s],12,.79,shark||pip?1:0);
  };
  for(const s of [-1,1]){
    const reach=bob?13:short?21:-13;
    // Overlap at the centre back and gather around to the side.
    fall(s,dark,[1,56,3,3,1],[-10,66,9,12,7],[-27,55,13,16,9],[-33,38,8,15,12],[-34,reach+6,9,14,11],[-26,reach,6,.1,.1]);
    fall(s,mid,[-6,60,6,3,2],[-20,61,19,11,7],[-30,47,21,14,10],[-32,29,21,15,11],[-25,reach+3,22,11,8],[-13,reach+2,20,.12,.1]);
    if(shark&&s<0){
      // Tuck the dark side behind the ear and curl the tips towards
      // the jaw. The silver hoop sits in the space this leaves.
      fall(s,dark,[4,55,17,2,2],[-17,52,30,10,7],[-22,31,35,14,9],
        [-21,12,36,12,8],[-14,2,32,8,5],[4,0,23,.1,.1]);
      fall(s,hair,[17,54,8,3,2],[6,63,20,9,8],[-6,54,32,10,8],[-12,39,37,11,8],
        [-14,22,39,10,6],[-13,9,35,7,5],[5,2,21,.07,.07]);
      fall(s,light,[17,52,14,2,1],[6,56,28,6,4],[-5,46,36,7,4],
        [-9,29,39,6,3],[-10,13,38,4,3],[-6,5,29,.11,.11]);
      fall(s,hair,[22,48,9,1,1],[18,52,22,7,4],[7,49,31,9,6],
        [-2,39,36,7,4],[-10,22,38,.1,.1]);
      fall(s,'#b5a79f',[24,49,12,.5,.5],[21,48,20,2,1.8],[15,43,26,2.9,2.4],
        [9,40,28,1.7,1.3],[4,34,28,.08,.08]);
      continue;
    }
    if(short){
      // Pip's flared, almost weightless ends. Ezra tucks the lit
      // side behind the ear and lets one fine crescent escape.
      const d=pip?8:0;
      fall(s,hair,[8,47,19,1,1],[3,51,27,6,5],[-7,45,31,8,5],[-18,35,30,9,6],
        [-31,31,27+d*.66,9,7],[-42,36,27+d,5,4],[-47,44,25+d,.09,.08]);
      fall(s,light,[11,50,23,3,2],[2,46,30,5,4],[-8,40,33,5.6,3.7],[-15,33,30,4.2,3.21],
        [-24,30,31+d*.55,4,3],[-35,35,34+d,1.7,1.3],[-39,41,34+d,.06,.07]);
      fall(s,hair,[-9,41,22,3,1],[-14,32,26,7,5],[-18,23,27,7,5],[-32,18,25,8,5],[-41-d,25,25,4.2,3.1],[-41-d,33,25,.07,.08]);
      fall(s,mid,[-18,40,20,2,1],[-26,31,26,7,5],[-31,26,29,8,5],[-37,27,31,7,5],[-45-d,35,33,.07,.06]);
      fall(s,light,[-16,36,22,1,1],[-22,27,29,3,2],[-32,25,33,3,2.3],[-41,27,33+d,2,1.6],[-46,33,35+d,.06,.06]);
      if(pip){
        fall(s,light,[12,51,18,1,.6],[14,58,31,6,5],[5,57,40,7,5],[-7,51,46,7,5],
          [-19,53,49,5,4],[-28,57,47,4,3],[-31,58,39,.1,.1]);
        fall(s,mid,[-6,44,22,.7,.4],[-18,39,31,5,4],[-30,39,39,6,4],[-36,45,44,5,4],
          [-40,52,47,3,2.7],[-38,55,44,.08,.07]);
      }
      if(pip)fall(s,hair,[15,50,20,2,2],[14,54,31,7,5],[5,53,39,8,6],[-9,45,42,8,5.2],[-24,46,44,5.7,4],[-32,53,42,.09,.06]);
      continue;
    }
    if(loose){
      for(const j of [0,1,2]){
        const x=6-j*15,u=s*3+j*5;
        fall(s,j===1?light:mid,[4,59,11,4,2],[x,58,24,10,8],[x-8,44,30,13,8],[x-5,31,33,11,8],
          [x-10,19,38-j*5,12,7],[x-19,4,35-j*6,11,7],[x-24,-7,38,11,6],[x-31,-18+u,37+u,7,4],[x-45,-14+u,29,.08,.1]);
      }

      // Turn the moonlit lock behind Flo’s ear. Keep the dark
      // temple in the line of her pale flight during the draw.
      if(flo&&s===1)fall(s,'#83b5f6',[22,56,16,2,1],[21,50,25,3.7,2.76],[12,43,35,4.4,2.91],
        [3,36,40,4.7,3.57],[-7,27,45,5.2,4.3],[-11,15,48,5.1,4.3],
        [-6,5,46,4.6,3.7],[3,-4,42,4.3,3.4],[4,-13,39,3.6,2.8],[-3,-22,39,.11,.07]);
      fall(s,hair,[19,50,15,2,1],[17,53,26,9,6],[6,45,33,10,6],[10,32,33,7,4],[-2,19,35,6,4],[-17,10,32,.07,.07]);
      fall(s,light,[17,49,19,2,1],[12,55,30,4,3],[3,47,36,5,3.47],[9,34,36,4,3.1],
        [6,24,39,4.2,2.81],[-8,15,38,5,4],[-9,4,39,5.1,4],[1,-8,39,3.7,2.2],[-3,-19,36,.09,.07]);
      fall(s,mid,[8,52,21,1,1],[-2,49,33,6,4],[-8,40,36,6,4],[-4,29,39,8,5],[-21,15,44,7,4],
        [-24,2,46,7,5],[-38,-10,46,3,2],[-48,-8,43,.09,.08]);
    }else{
      const lip=nell?8:ada?4:0;
      fall(s,mid,[-8,63,6,4,2],[-22,59,21,11,7],[-24,43,29,12,8],[-26,24,33,12,9],
        [-25,14+lip,36,9,7],[-30,10+lip,32,4,3],[-33,11+lip,24,.04,.06]);
      fall(s,hair,[4,63,8,5,4],[-6,65,20,12,7],[-12,53,30,14,7],[-13,34,34,11,6],
        [-14,19,36+lip,10,7],[-10,11,31+lip,9,6],[-6,14,20+lip,.1,.1]);
      fall(s,light,[13,55,12,3,2],[7,60,25,10,6],[1,50,31,11,7],[-1,34,34,12,7],
        [0,16,37+lip*.4,12,7],[5,9,32+lip*.55,9,6],[13,10,23+lip*.2,.09,.08]);
      // Nell's bob kicks up at the cheekbone to leave her draw clear.
      if(nell)fall(s,hair,[18,52,11,2,1],[20,56,23,8,5],[14,42,30,9,5],[10,29,33,9,6],
        [8,20,34,9,6],[10,17,34,7,5],[17,20,27,.11,.1]);
      else fall(s,hair,[18,52,11,2,1],[20,56,23,8,5],[14,42,30,9,5],[12,26,33,9,6],
        [12,15,34,9,6],[17,11,31,7,5],[22,13,24,.11,.1]);
      if(ada||nell){
        fall(s,hair,[22,52,14,1,1],[25,49,22,5,3],[22,39,28,6,4],[19,28,32,7,4],
          [nell?20:22,nell?24.7:20,34,6,4],[nell?26:28,nell?24.8:19,30,4,3],[nell?29:31,nell?28:23,24,.06,.06]);
        if(nell)fall(s,light,[11,52,23,1,1],[16,43,29,5,4],[19,32,31,6,4],[18,22,37,7,5],
          [14,18,44,7,5],[4,22,47,4,3],[-3,30,46,.07,.08]);
      }else{
        fall(s,hair,[20,56,10,1,1],[21,54,20,6,5],[19,43,26,7,4],[16,26,29,7,4],
          [14,14,29,6,4],[16,6,24,4,3],[20,2,22,.06,.06]);
      }
    }
    fall(s,hair,[7,63,1,4,3],[11,68,15,12,8],[5,59,25,12,7],[-3,45,32,10,6],[-19,38,32,5,4],[-24,35,25,.07,.08]);
  }
  if(short)return;
  toss(mid,[23,49,-8,4,3],[22,63,1,15,8],[6,70,5,19,9],[-13,68,2,18,9],[-26,58,2,14,9],[-32,35,4,.1,.1]);
  toss(hair,[21,48,-14,2,2],[26,56,-17,7,5],[21,59,-23,8,6],[17,51,-29,9,6],[12,38,-33,6,4],[10,28,-34,.06,.06]);
  if(shark){
    toss(hair,[20,51,-11,2,1],[27,60,-3,9,7],[24,63,11,11,8],[18,54,24,12,8],[12,39,31,7,5],[6,22,34,.1,.07]);
    // A slash of platinum turns into the tip of the longer side.
    toss('#eadcc9',[23,48,-10,1,1],[30,56,0,5,4],[29,56,12,5,4],[24,47,23,6,5],[21,34,28,6,3.8],
      [21,17,30,5,3.5],[22,6,27,4,2.6],[25,-1,22,2.4,1.6],[26,-4,17,.07,.07]);
    toss('#fff1d9',[24,49,-9,.5,.3],[32,55,1,2,1.6],[30,54,13,2.5,1.8],[27,45,21,2.1,1.6],
      [24,34,26,2,1.5],[24,17,28,1.5,1.2],[25,8,25,.08,.07]);
    toss(hair,[21,55,-9,1,.8],[24,67,0,6,4],[21,69,16,8,5],[13,58,28,8,5],[8,38,36,8,5],
      [8,18,37,6,4],[17,0,32,4,3],[23,-10,24,.1,.1]);
    toss(light,[18,51,-13,1,.6],[23,63,-2,5,4],[21,67,12,6,4],[13,60,27,6,4],[5,40,34,.05,.1]);
  }else if(ada){
    // A close, dark bob. The softly notched fringe hugs the brow
    // above the frames, then sweeps towards each cheek.
    for(let j=-3;j<=3;j++){
      const z=j*6,k=Math.abs(j),x=28.5-.53*k*k;
      const h=46.8+1.41*sin(j*4.71)-k;
      toss(j%3?hair:light,[3,59,z*.55,1,.6],[17-k,63,z*.71,6,4],[x-3,59,z-1,6,5],
        [x,53,z,6,4],[x,h,z+1,4,2.8],[x-2,h-3,z+3,.1,.1]);
    }
    for(const s of [-1,1]){
      fall(s,hair,[18,52,15,1,.7],[20,49,24,6,4],[15,38,31,7,5],[12,24,34,8,5],
        [16,14,33,7,5],[23,12,29,4,3],[27,16,26,.1,.1]);
    }
  }else{
    const high=basil?6:0;
    toss(hair,[22,48,-8,2,1],[30,58,-2,9,6],[30,61+high,11,10,8],[24,53+high,22,9,6],[17,46,28,7,5],[9,46,32,.07,.06]);
    toss(light,[21,48,-8,1,1],[31,52,0,4,3],[34,56+high,9,6,4],[31,55+high,21,6,5],[26,48,29,5,4],[20,41,30,4,3],[18,36,25,.07,.06]);
    if(basil)toss(mid,[23,47,0,1,1],[29,53,9,6,4],[29,51,18,8,5],[27,44,29,8,5],[17,42,37,6,4],[7,51,40,.08,.08]);
  }
}

// A tuft swells over its root, folds back and ends inside the next
// tuft. Vary the rake and width of the fold, keeping the hollow closed.
// The narrow sideburns are cut to follow the jaw. The outer wisps
// cross the edge separately, so the base disappears into the temple.
function whiskers({part},rig,flash){
  const root=flash?'#350716':'#512110',mid=flash?'#70101a':'#8d3812',lit=flash?'#ae1712':'#b14a12';
  for(const side of [-1,1]){
    const at=(x,y,d=0)=>{
      const a=side*(1.057-x/28),r=rig.radius(a,y)+d;
      return [-1.6+r*cos(a),y,r*sin(a)];
    };
    const taper=s=>smooth((s-.57)/.43),h=s=>48-(flash?34.8:32.8)*s;
    const run=(s,t)=>{
      const jaw=taper(s),width=(5.53+1.18*cos(6.6*s)+.89*s)*(1-.34*jaw);
      return .3+.76*sin(6*s)-jaw*.31+t*width;
    };
    sheet(part,root,18,16,(u,s)=>{
      const t=2*u-1,y=h(s)+(flash?-.86:2.34)*s*t+.7*cos(5*t);
      return [...at(run(s,t),y,1.17-1.31*t*t),u,s,2.25,.73];
    },side<0,false);
    for(let j=0;j<12;j++){
      const t=2*j/11-1,phase=sin(17.88*j+side),drop=1.36*sin(2.1*j+.5*side);
      const path=arc(5,s=>{
        const k=t+.08*sin(4.7*s+phase*1.6);
        const x=run(s,k)+.77*phase*s+1.09*sin(PI*s*2.47)-.62*s*sin(8*s+2.5*t);
        const y=h(s)-2.15*s*s+drop*s+(flash?-1.6:2.12)*t*s;
        const d=(.31+1.08*(1-k*k))*(.42+.58*sin(2.51*s))+.43*phase;
        const size=(.02+1.14*(1-s**4))*(1.08+.25*sin(3.2*j+2.53*s));
        return [...at(x,y,d),size,size*.82,-.53*k];
      });
      comb(part,[mid,root,mid,lit,mid][j%5],path,[.53,0,side],7,2.25,j%4===1?1:0);
    }
    // Fine strokes lean in the direction of the comb on the lower edge.
    for(let j=0;j<11;j++){
      const y=32-j*1.32+1.11*sin(5*j),shift=cos(3.51*j);
      const path=arc(4,t=>{
        const x=3.12-6*t+3.94*shift,drop=(6.51+2.14*shift)*t-.69*sin(4*t);
        const r=.03+(.87+.32*shift)*sin(PI*t);
        return [...at(x,y-drop,.39+.88*sin(PI*t)+.26*shift),r,r*.81];
      });
      comb(part,j%3?mid:j%2?root:lit,path,[.61,0,side],6,2.25);
    }
    if(!flash)continue;
    // A raised gold zig-zag wraps onto the hair on both cheeks.
    const shape=[[6.73,32],[-4.64,26.4],[-.61,24.74],[-5.26,20.57],
      [6.36,10.64],[.77,20.19],[5.88,24.29],[1.51,26.72]];
    enamel(part,shape,gold,(x,y,z)=>at(.73+x*.93,y,2.91+z),.52,.24,side<0);
    enamel(part,shape,'#ffae04',(x,y,z)=>at(.82+x*.73,(y-24)*.86+24,3.69+z),.21,.15,side<0);
  }
}

// Bevel the silhouette before projecting it onto the curve of the skin.
function enamel(part,outline,colour,project,depth,bevel,flip=false){
  const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)));
  const mesh=new T.ExtrudeGeometry(shape,{depth,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel});
  const p=mesh.attributes.position;
  for(let j=0;j<p.count;j++){
    const z=p.getZ(j);
    p.setXYZ(j,...project(p.getX(j),p.getY(j),flip?depth-z:z));
  }
  mesh.computeVertexNormals();
  part(mesh,colour);
}

// Rory's curls start close against the short temple, lift across
// the forehead and break into a much looser tumble on the other side.
function ricochet(parts,rig){
  const {part}=parts;
  const root='#532006',mahogany='#7b2e07',dark='#913808',russet='#ab4c0b',fire='#c7630b',amber='#da7b13';
  const head=(a,u)=>{
    const c=cos(a),s=sin(a),high=Math.sin(PI*.5*u),r=cos(PI*.5*u**1.44);
    const edge=15+17*smooth((c+.66)/.73)+20*smooth((c-.17)/.63)-5*s;
    const spill=7.4*smooth(s)*sin(2.61*u+.48);
    const shape=(1+.038*sin(4*a+3*u)+.037*cos(3*a+u)+.09*sin(PI*u))*(.77+.23*smooth(u/.16));
    const h=mix(edge+1.91*sin(7*a)+1.3*cos(4*a),76,high)+3*s*r;
    return [-4.8+(30.1+4.21*smooth(-c))*r*c*shape+.7*u,h,.47+u*3.1+(33+spill)*r*s*shape];
  };
  sheet(part,root,42,16,(u,t)=>[...head(u*two,t),u*7,t,2.25,.73]);
  // Stagger each curl's height, spring and direction. Open the tip as
  // it leaves the spiral and flick a thin strand across the silhouette.
  const spiral=(colour,centre,a,up,size,curl,hand,spin,thread=0)=>{
    const n=v(cos(a),up,sin(a)).normalize(),across=v(-sin(a),0,cos(a)),lift=v().crossVectors(across,n);
    const path=arc(9,t=>{
      const phase=spin+t*curl*hand,loop=(.99-.58*t*t)*size;
      const depth=(-1.08+1.68*smooth(t*2.62)+.31*t)*size;
      const p=v(...centre).addScaledVector(n,depth).addScaledVector(across,loop*cos(phase)).addScaledVector(lift,loop*sin(phase));
      const w=size*(.036+.74*(1-t**2)*smooth(7*t));
      return [...p.toArray(),w,w*.83,.24*sin(3*t+spin)];
    });
    comb(part,colour,path,n.toArray(),7,2.25,thread);
  };
  for(const [u,count,start,r] of [[.1,14,1.22,5.11],[.27,17,.91,6.06],[.47,21,.72,7.14],[.64,15,.41,6.76],[.79,10,0,6.33],[.91,4,0,6.14]]){
    for(let j=0;j<count;j++){
      const k=j*4.57+7.56*u,a=start+(two-2*start)*j/(count-(start?1:0))+.076*sin(7*k);
      const h=u+.054*cos(3.63*k),centre=head(a,h),s=sin(a);
      const size=r+.84*cos(k)+.68*sin(k*1.79)+.55*s;
      const palette=[mahogany,russet,dark,fire,dark,mahogany,russet];
      spiral(palette[(j+Math.floor(13*u))%7],centre,a,2.75*Math.max(0,h-.4)-.1,size,
        6.91+1.66*sin(k),j%3===0?-1:1,k,j%4===2?1:0);
    }
  }
  const fringe=(c,...path)=>comb(part,c,path,[1,.41,.07],11,2.25,1);
  fringe(mahogany,[15,46,-17,1,1],[25,56,-15,6,4],[27,63,-5,9,6],[28,63,8,8,6],
    [27,55,16,8,5],[23,50,24,6,4],[17,52,31,4,3],[13,57,35,.08,.07]);
  fringe(russet,[21,49,-13,1,.8],[28,57,-10,6,4],[32,61,-1,7,5],[32,61,9,7,4.7],
    [31,54,15,5,4],[30,48,14,4,3.26],[32,46,9,2.66,1.72],[34,48,6,1.36,.96],[33,51,8,.06,.05]);
  fringe(fire,[23,52,-12,1,.77],[30,60,-3,4.2,3.3],[35,60,5,4.71,3.96],
    [35,55,11,3.51,2.7],[34,48,9,2.32,1.86],[35,45,5,1.54,1.09],[34,46,2,.66,.52],[33,49,3,.07,.05]);
  fringe(dark,[18,54,-11,1,.8],[23,65,-12,7,5],[27,70,1,9,6],[22,69,14,8,6],
    [20,63,22,6,5],[23,53,24,5,4],[24,50,30,3.46,2.74],[25,53,34,1.62,1.1],[26,58,31,.07,.05]);
  fringe(fire,[19,55,-13,1,.6],[26,65,-13,4.71,3.12],[28,69,-4,5.28,4.47],[28,68,6,4,3.1],
    [29,63,13,2.48,2.1],[31,61,19,1.17,.92],[31,63,23,.17,.11],[30,65,21,.05,.03]);
  fringe(russet,[21,53,-12,1,.71],[27,57,-16,4,3],[28,64,-18,6.7,4.51],[27,69,-14,5.91,4.21],
    [22,76,-12,4,3.27],[20,81,-16,3.1,2.3],[21,82,-22,1.71,1.37],[22,78,-24,.86,.61],[21,76,-21,.05,.05]);
  fringe(amber,[19,63,-13,1,.81],[24,68,-15,3.1,2.21],[26,75,-12,2.79,2.1],
    [25,81,-8,1.73,1.46],[23,81,-4,.87,.62],[21,78,-4,.04,.05]);
  fringe(fire,[9,65,13,1,1],[16,73,11,5,4],[18,79,15,4,3],[16,81,21,3,2.3],[13,80,24,1.65,1.15],[13,77,24,.07,.05]);
  fringe(dark,[22,49,-16,1,.8],[24,55,-22,5.5,3.87],[18,59,-29,5.41,4.12],
    [12,56,-35,4.93,3.51],[8,50,-38,2.92,2.24],[5,49,-42,1.31,1.03],[4,54,-44,.06,.05]);
  const short=(c,...path)=>comb(part,c,path,[.53,.24,-1],9,2.25,1);
  short(dark,[21,46,-16,1,.8],[20,47,-23,4,3.41],[13,44,-29,4.1,3.64],[7,41,-30,3.2,2.44],
    [.1,42,-32,2.33,1.82],[-.5,45,-34,1.14,.83],[2,47,-35,.05,.04]);
  short(fire,[20,48,-14,.5,.42],[22,51,-22,3.12,2.71],[17,50,-29,3.18,2.82],
    [10,49,-34,2.21,1.78],[8,51,-37,1.32,1.13],[8,55,-36,.06,.06]);
  short(russet,[7,43,-21,.92,.56],[9,43,-29,3,2.42],[4,48,-36,4.22,3.2],
    [-2,49,-38,3,2.18],[-6,43,-39,2.56,1.96],[-2,40,-41,1.18,1.02],[.1,43,-42,.05,.05]);
  short(fire,[14,52,-17,.81,.41],[17,55,-25,4.53,3.82],[17,55,-33,3.14,2.92],
    [13,52,-38,2.13,1.78],[10,54,-43,1.38,1.15],[9,59,-44,.7,.46],[9,60,-41,.07,.04]);
  const side=(c,...path)=>comb(part,c,path,[.48,.23,1],10,2.25,1);
  side(fire,[19,49,9,.92,.62],[25,57,16,5,4],[28,56,25,5.81,4.74],[25,49,31,5,4],
    [23,42,29,3.71,2.73],[21,38,32,2.72,2.08],[22,40,37,1.17,.91],[23,44,36,.09,.06]);
  side(russet,[16,51,18,1,1],[22,48,25,5,4],[20,38,30,5.63,4.96],[15,34,35,4.12,3.69],
    [15,38,41,2.9,2.1],[17,42,41,1.41,.96],[19,42,38,.07,.05]);
  side(mahogany,[10,43,21,1,.8],[16,38,29,5,4],[16,29,32,5.11,4],[13,23,36,3.94,3.17],
    [13,20,41,2.34,1.91],[12,23,45,1.12,.87],[9,26,42,.08,.06]);
  side(fire,[18,53,22,.67,.51],[20,46,27,3.62,2.71],[21,37,33,3.12,2.71],[19,35,40,1.62,1.21],
    [17,38,43,1,.73],[17,41,40,.05,.04]);
  side(dark,[7,48,22,1,.82],[11,52,29,6,4.2],[12,50,37,6,4.8],[7,45,42,5,4.1],
    [5,42,48,3.54,2.73],[4,44,54,2.67,2.19],[6,48,56,1.71,1.37],[8,51,52,.72,.59],[9,49,50,.06,.05]);
  side(russet,[9,57,25,1,.71],[13,61,32,5,4],[17,59,39,5.71,4.64],[14,55,46,4.25,3.73],
    [12,57,52,2.73,2.24],[12,62,54,1.72,1.36],[15,65,51,.62,.47],[16,63,48,.06,.05]);
  side(amber,[9,53,30,.81,.71],[14,53,40,3.19,2.37],[16,51,46,2.56,1.91],
    [13,52,52,1.51,1.04],[10,56,53,.81,.64],[11,59,51,.09,.05]);
  for(const [j,p] of [[0,[7,36,37]],[1,[-2,27,36]],[2,[-12,40,39]],[3,[-22,24,28]],[4,[-16,23,-26]],[5,[-25,19,-20]]]){
    const a=Math.atan2(p[2],p[0]+3);
    spiral(j%2?russet:dark,p,a,-.14,5.21+.56*cos(4*j),6.51-.88*sin(j),j%2?1:-1,j*5.11,1);
  }
  // Break up the outline with loose ends at the temple and nape.
  side(fire,[9,49,29,1,.74],[14,53,38,3.72,2.82],[12,50,45,3.18,2.63],[10,47,52,2.41,1.92],
    [10,50,58,1.93,1.62],[12,54,59,1.26,.93],[15,56,55,.64,.47],[16,54,54,.05,.04]);
  side(russet,[1,39,32,.74,.58],[4,40,41,4.36,3.72],[4,33,47,4.1,3.47],[8,32,52,2.91,2.31],
    [11,36,56,1.91,1.41],[11,41,54,.93,.84],[12,39,51,.08,.05]);
  side(fire,[11,42,29,.61,.42],[14,35,33,3.82,2.79],[19,29,37,2.87,1.97],
    [19,23,39,1.51,1.12],[15,21,44,.81,.67],[11,23,45,.31,.24],[11,24,43,.07,.05]);
  fringe(fire,[8,68,-4,1,.8],[15,75,-4,3.86,3.1],[18,84,-6,3.11,2.64],[17,87,-1,2.54,2.07],
    [15,86,4,1.89,1.45],[14,83,6,1.04,.83],[14,81,3,.06,.04]);
  fringe(amber,[4,67,13,.81,.72],[11,72,20,3.21,2.68],[13,77,24,3.12,2.41],
    [11,84,24,2.27,1.91],[9,86,20,1.26,.91],[8,85,16,.08,.05]);
  for(let j=0;j<7;j++){
    const a=2.53+.239*j,p=head(a,.15);
    p[1]=18.21+1.54*cos(3.12*j)+1.53*sin(j*1.72);
    spiral(j%3?mahogany:russet,p,a,-.41,5.13+.87*sin(4*j),5.56+.88*sin(j),j%2?1:-1,j*3.74,0);
  }
  for(let j=0;j<6;j++){
    const a=2.5+.26*j,z=30*sin(a),rear=-5+36*cos(a);
    spiral(j%2?dark:russet,[rear,30.5+3.5*sin(3.72*j),z],a,-.47,
      6.11+.81*sin(j),6+.63*cos(j),j%2?1:-1,j*2.36);
  }
  whiskers(parts,rig,false);
}

// Mick combs the sides back and leaves a long red hook out in front.
// Roll the main wave back into the crown before splitting the points.
function redQuiff(parts,rig){
  const {part}=parts;
  const deep='#41080c',blackberry='#58080e',wine='#760909',cherry='#a5140d',red='#c4210c',hot='#e4380e';
  for(const s of [-1,1]){
    const tuck=(c,...path)=>comb(part,c,path.map(([x,y,z,...size])=>[x,y,s*z,...size]),[.46,.32,s],11,2.25,1);
    tuck(deep,[10,32,21,1,.74],[9,36,26,3.54,2.71],[.4,39,28,3.45,2.51],[-8,38,28,5,3.72],
      [-15,32,25,5,3.71],[-21,22,19,3.72,2.48],[-26,16,13,1.14,.88],[-28,18,14,.07,.05]);
    tuck(blackberry,[16,45,18,1,1],[12,40,25,4.51,3.4],[1,42,28,5.6,4.42],[-11,40,28,6,4.8],
      [-21,36,23,6.5,4.38],[-28,28,18,5,3.4],[-30,20,12,2.18,1.82],[-34,16,11,.06,.06]);
    tuck(wine,[18,47,17,1,1],[14,44,25,5,4],[5,46,29,5.43,4.12],[-6,45,30,6.82,4.82],
      [-18,42,26,6,4],[-29,36,20,5.13,3.81],[-34,29,15,2.74,2.1],[-34,23,12,.06,.06]);
    tuck(cherry,[21,48,15,.81,.71],[19,49,21,4.32,3.4],[11,50,28,5.51,4.13],[1,50,30,6,5],
      [-15,49,28,6,4.51],[-26,44,23,5,3.63],[-32,38,18,3.21,2.51],[-36,35,17,.08,.05]);
    tuck(red,[20,45,17,.73,.51],[15,46,25,2.76,2.18],[7,47,31,2.62,1.73],[-3,48,33,2.43,2.02],
      [-11,48,32,1.67,1.18],[-18,51,31,.08,.05]);
    tuck(wine,[20,51,11,1,1],[15,56,22,6.21,4.74],[1,57,26,7.54,5.89],[-13,55,28,6.86,5.46],
      [-26,52,23,6.11,4.61],[-34,45,13,3.51,2.71],[-36,40,7,.09,.06]);
    tuck(cherry,[15,52,14,.81,.62],[11,55,24,4.37,3.51],[4,57,29,3.54,3.21],[-9,57,31,3.38,2.43],
      [-18,54,30,2.62,2.18],[-25,52,28,1.28,.96],[-28,48,24,.07,.05]);
    tuck(red,[19,49,14,.74,.64],[17,54,23,2.84,2.11],[9,56,29,2.64,2.21],[1,57,32,2.13,1.86],
      [-8,59,32,1.33,1.14],[-14,62,29,.06,.05]);
    tuck(wine,[2,44,24,.73,.43],[-9,43,30,3.41,2.72],[-18,41,30,3.24,2.37],
      [-26,36,26,2.36,1.82],[-31,35,24,.08,.04]);
    tuck(blackberry,[-5,41,17,1,1],[-14,35,25,5.19,3.87],[-20,28,22,5.64,4.14],
      [-24,19,15,4.13,3.1],[-27,14,11,1.26,.94],[-29,13,8,.07,.05]);
  }
  for(let j=-3;j<=3;j++){
    const z=7.13*j,k=cos(j*.58),a=sin(j*4.21);
    const c=[blackberry,wine,cherry,blackberry,wine,cherry,blackberry][j+3];
    comb(part,c,[
      [19,52,z*.73,2,1],[15,59+6*k,z-.71,7.14,5.61],[3,64+6*k,z+.46,8.81,6.71],
      [-12,62+6*k,z+1.34,8.63,6.54],[-23-3*k,53+4*k,z+1.4*a,7,5.47],
      [-27-7*k,41+3*k,z*.86,6.41,4.68],[-27-8*k,28+a,z*.7,4.72,3.64],
      [-24-7*k,17+2*a,z*.51,3.26,2.31],[-21-8*k,12+4*a,z*.46,.06,.06]
    ],[.53,1,.23*j],12,2.25,j%3===0?1:0);
  }
  const roll=(c,...path)=>comb(part,c,path,[1,.73,0],13,2.25,2);
  const fly=(c,...path)=>comb(part,c,path,[1,.34,.09],10,2.25,1);
  roll(blackberry,[21,48,-13,1,1],[23,58,-14,7,5],[18,67,-10,10,7],[10,72,2,11,8],
    [2,73,17,12,8],[-9,67,24,11,8],[-21,62,23,7,5],[-29,57,18,3,2],[-35,51,15,.08,.05]);
  roll(wine,[16,46,-19,1,1],[17,57,-22,7,5],[12,64,-20,8,6],[6,68,-11,9,7],
    [-7,68,-2,10,7],[-18,65,7,7,5],[-28,60,10,4,3],[-32,58,8,.07,.05]);
  roll(cherry,[21,49,-16,1,1],[24,58,-17,5.92,4.12],[23,67,-11,7.4,5.84],[17,72,2,10,7],
    [12,70,19,10,8],[3,65,31,7,5],[-5,66,37,4,3.61],[-16,73,39,1.92,1.47],[-20,78,37,.07,.05]);
  roll(deep,[21,46,-13,1,1],[26,55,-8,6,4.8],[30,60,3,8.11,5.7],[30,57,19,7.6,5.83],[27,50,29,7,5],
    [21,47,38,5,4],[13,50,44,3,2.5],[8,54,49,.06,.05]);
  roll(wine,[22,47,-17,1,1],[27,57,-13,7,5.62],[30,66,-3,8.12,6.73],[31,68,12,9.4,6.6],
    [27,61,26,8.36,6.21],[24,54,37,7.16,5.04],[19,53,47,5.12,4.14],[13,58,55,2.94,2.32],[7,64,59,.08,.06]);
  roll(cherry,[21,48,-17,1,.8],[25,58,-16,4.73,3.91],[28,67,-8,6.19,4.71],[27,72,4,7.12,5.64],
    [24,71,19,9.32,6.81],[21,65,33,7.16,4.84],[19,63,44,4.54,3.73],[15,69,50,3.31,2.56],[9,77,49,1.33,1.23],[3,79,43,.07,.05]);
  fly(red,[27,55,-12,.31,.29],[32,62,-8,3.15,2.48],[35,68,2,4.32,3.64],[34,67,15,4.57,3.47],
    [31,60,27,4.66,3.34],[27,55,39,3.13,2.44],[22,55,49,2.73,1.96],[19,59,57,1.51,1.22],[15,65,61,.07,.05]);
  fly(hot,[26,59,-14,.63,.54],[29,67,-7,2.13,1.39],[32,73,5,2.46,1.81],[30,73,19,2.37,1.74],
    [27,69,29,1.66,1.23],[26,67,39,.81,.71],[25,70,43,.07,.05]);
  fly(blackberry,[24,52,-12,.41,.31],[29,57,-2,3.82,2.61],[33,59,11,5.11,3.91],[31,53,21,4.22,3.44],
    [27,44,25,3.18,2.42],[25,40,29,2.11,1.74],[25,38,34,.97,.74],[26,34,35,.04,.04]);
  fly(wine,[28,58,9,.62,.49],[33,56,17,2.54,2.12],[32,49,26,3,2.43],[31,46,39,3.27,2.41],
    [30,47,48,2.51,1.71],[28,43,53,1.34,1.19],[26,38,53,.62,.48],[25,36,50,.06,.05]);
  fly(red,[26,62,-16,.64,.41],[28,70,-14,3,2.35],[27,76,-6,3.36,2.71],[23,79,7,2.88,2.21],
    [18,78,22,2.03,1.72],[16,79,32,1.18,.94],[15,82,38,.58,.43],[14,83,37,.05,.03]);
  fly(cherry,[20,63,14,.68,.52],[21,70,26,2.56,2.17],[21,77,36,2.19,1.98],[20,81,44,1.64,1.17],
    [19,79,52,1.11,.86],[18,73,56,.63,.47],[19,69,55,.08,.05]);
  fly(red,[17,46,-17,.64,.36],[21,55,-20,2.64,2.13],[20,62,-23,3.32,2.42],[13,68,-24,2.63,1.92],
    [5,72,-21,1.42,1.23],[-4,72,-20,.08,.05]);
  fly(cherry,[17,51,-14,.56,.51],[20,62,-20,2.9,2.33],[18,68,-16,3.12,2.47],[12,74,-10,2.69,2.12],
    [4,77,-1,1.67,1.23],[-2,80,8,.06,.05]);
  fly(red,[25,54,-9,.66,.44],[31,60,1,2.42,2.07],[33,60,14,2.68,2.16],
    [31,54,23,2.72,2.17],[29,51,33,1.86,1.32],[27,51,41,.96,.74],[24,53,45,.11,.07]);
  fly(cherry,[22,53,-11,.7,.54],[27,57,-6,2.57,2.21],[31,57,3,2.61,2.09],
    [32,54,14,1.92,1.77],[30,48,20,1.11,.96],[30,42,22,.43,.37],[29,39,24,.06,.05]);
  fly(hot,[20,56,-18,.61,.39],[22,62,-18,2.31,1.78],[21,69,-14,1.92,1.51],[17,74,-5,1.73,1.31],
    [10,75,1,.89,.61],[6,78,6,.06,.05]);
  fly(wine,[19,60,18,.33,.31],[24,67,30,2.42,1.61],[24,72,42,2.13,1.43],[23,70,52,1.41,.94],
    [21,63,57,.82,.71],[18,61,59,.08,.05]);
  whiskers(parts,rig,true);
}

function curls({id,hair},{part,oval}){
  const pink=id==='vito',sides=id==='ice',marge=id==='marge',pat=id==='pat',eli=id==='eli';
  if(marge)hair='#62206c';
  if(pat)hair='#ac9589';
  if(pink)hair='#ef1968';
  const lit=tint(hair,1.48),mid=tint(hair,.76),dark=tint(hair,.47);
  const coil=(c,centre,n,r,phase,scale=1,compact=false)=>{
    const h=v().crossVectors(n,Math.abs(n.y)<.93?v(0,1,0):v(0,0,1)).normalize();
    const k=v().crossVectors(h,n).normalize();
    const ca=cos(phase),sa=sin(phase);
    const brush=(x,y,z,w,d)=>{
      const q=centre.clone().addScaledVector(h,r*(ca*x+sa*y)).addScaledVector(k,r*(ca*y-sa*x)).addScaledVector(n,r*z);
      return [q.x,q.y,q.z,r*w,r*d];
    };
    const path=[
      brush(-.86,-.53,-.67,.31,.28),brush(-.82,.25,.06,.79,.59),
      brush(-.22,.74,.41,.81,.67),brush(.51,.47,.57,.74,.66),
      brush(.61,-.19,.68,.58,.57),brush(.27,-.54,.79,.44,.42),
      brush(-.17,-.47,.78,.31,.26),brush(-.21,-.12,.59,.03,.03)
    ];
    if(sides){
      const swing=sin(phase*7.1);
      path[2]=brush(-.22,.74*scale,.47+.16*swing,.81,.67);
      path[3]=brush(.51,.46*scale,.61,.81+.11*swing,.71);
      path[4]=brush(.41+.21*scale,-.19,.72+.19*swing,.67,.61);
      path[5]=brush(.19,-.41*scale,.63,.49,.42);
      path[6]=brush(-.18,-.31,.52+.17*swing,.31,.27);
      path[7]=brush(-.11,.13,.27,.03,.03);
    }
    if(!compact){
      path.splice(5,3,brush(.19,-.57*scale,.7,.51,.45),brush(-.34,-.72*scale,.43,.28,.25),
        brush(-.46,-1.15*scale,.16,.035,.04));
    }
    plume(part,c,path,n.toArray(),compact?7:9,compact?1.24:.76);
  };
  // The large shape is defined before the individual locks. Let one
  // temple carry more volume, with a shorter return on the other side.
  const group=(x,y,z,rx,ry,rz,count,diameter,side)=>{
    const cap=(a,u)=>{
      const s=sin(a),c=cos(a),w=Math.sqrt(Math.max(0,1-u*u));
      const shift=pink?u*7:sides?1.72*side:eli?-5*u:0;
      const scallop=sin(3*a+2*u)+.91*cos(5*a+u);
      const shape=1+(sides?.104:marge?.071:eli?.059:.041)*scallop;
      const brow=marge?12*c:sides?3*s*side:pink?4*s+4*c:eli?7*c+2*s:3*c;
      const undercut=pink?6.23*smooth((-u+.21)*2):0;
      const point=v(x+rx*w*c*shape,y+u*ry+brow*w+undercut,z+shift+w*rz*s*shape);
      const n=v(c*w/rx,u/ry,s*w/rz).normalize();
      return {point,n};
    };
    sheet(part,dark,39,16,(a,u)=>{
      const {point:q}=cap(a*two,sin((u-.5)*3.141));
      return [q.x,q.y,q.z,a*4,u,2];
    });
    for(let j=0;j<count;j++){
      const a=2.399963*j+.23*sin(j*3.87);
      const u=1-(j+.54)/count*(sides||marge?1.85:1.72);
      const {point,n}=cap(a,u);
      if(!sides&&!marge&&point.y<40&&point.x>6)continue;
      // The lowest loop lies almost entirely inside Eli’s forehead.
      // Cut it before its bend can show through above the nose.
      if(eli&&point.x>12&&point.y<46&&Math.abs(point.z)<12)continue;
      const size=diameter*(1+.173*cos(35.3*j)+.142*sin(11.62*j));
      if((sides||marge||pink||eli)&&j%(sides?4:3)===1&&u>-.22){
        // Light can pass through the loops round the silhouette.
        // Both ends root in the underlying mass, avoiding stray dots.
        const cross=v().crossVectors(n,v(0,1,0)).normalize();
        const axis=v().crossVectors(n,cross).normalize();
        const path=arc(9,t=>{
          const a=6.4*t+j,b=sin(t*PI);
          return point.clone().addScaledVector(n,size*(2.14*b-.46))
            .addScaledVector(cross,size*(.53*cos(a)+t-.5)).addScaledVector(axis,size*.48*sin(a)).toArray();
        });
        sweep(part,j%2?lit:mid,path,.87,.61,{steps:16,sections:5,type:1.18,taper:1.4,up:n.toArray()});
      }
      const shade=pat&&u<-.41?mid:[hair,mid,hair,lit,hair,mid][j%6];
      const roll=j*.91+1.41*sin(3.74*j)+side;
      coil(shade,point,n,size,roll,.91+.37*sin(33*j),sides||marge||pink||pat);
    }
  };
  if(sides){
    for(const s of [-1,1]){
      group(-11,72+s*1.4,s*38,20,19,19,64,4.87,s);
      // Loose spiral at the temple, clear of her earrings.
      const path=arc(13,t=>[9+2.7*cos(12*t),48-22*t,s*(24+9*t+2.1*sin(12*t))]);
      sweep(part,hair,path,1.22,.9,{steps:29,sections:6,type:1.17,taper:1.43});
    }
    return;
  }
  if(marge)group(-12,58,0,41,34,46,134,6.88,0);
  else if(pink)group(-1,61,0,29,19,26,85,5.11,0);
  else if(pat)group(1,62,2,28,12,25,69,4.74,0);
  else if(eli)group(-8,54,0,33,24,34,59,7.12,0);
  if(eli)for(const s of [-1,1]){
    const h=4;
    const curl=(c,...path)=>plume(part,c,path.map(([x,y,z,...q])=>[x,y,z*s,...q]),[.4,.22,s],11);
    curl(hair,[21,45,18,1,.8],[21,50+h,24,5,4],[13,48+h,30,6,4.4],[9,39+h,31,6,5],
      [2,36+h,34,5,4],[-4,39+h,34,3,2.6],[-6,44+h,33,.06,.06]);
    curl(mid,[-4,45,23,2,1],[-10,37,28,7,5.2],[-17,33,28,6,4],[-25,36,27,5,4],[-29,42,29,.1,.1]);
    curl(hair,[-12,40,20,2,1],[-16,34,26,6,4],[-16,27,28,6,5],[-22,22,26,5,4],[-31,23,20,3,2],[-34,28,16,.06,.07]);
    curl(mid,[-24,40,4,2,1],[-31,34,12,7,5],[-32,25,17,7,5],[-28,19,12,6,5],[-23,14,16,4,2.8],[-27,10,20,.1,.1]);
  }
  if(pat||pink){
    const front=(c,...path)=>plume(part,c,path,[1,.47,0],11);
    const rise=pat?7:4;
    for(const j of [-1,0,1]){
      const z=j*10,h=rise+1.6*sin(4.51*j+.36),x=(pat?23:29)-Math.abs(j)*1.72;
      front(j===0?lit:hair,[x-9,49+h,z-8,1,1],[x-3,53+h,z-4,5,4],[x+2,55+h,z+2,6,4.7],
        [x+4+j,51+h,z+8-2*j,5,4],[x+4+j,46+h+j*2,z+7-3*j,4,3],[x+3,44+h,z+2,2.5,2],[x+2,48+h,z,.06,.05]);
    }
  }
  if(pat||pink){
    const wax=(c,...path)=>plume(part,c,path,[1,.3,.11],10);
    const h=pat?0:-3;
    wax(mid,[18,52,-14,1,1],[26,58,-14,6,4],[28,62+h,-5,7,5],[24,67+h,6,7,5],[13,71+h,17,4,3],[8,68,25,.1,.08]);
    wax(hair,[18,55,-18,1,1],[18,57,-24,5,4],[10,63,-23,7,5],[4,67,-19,5,4],[-2,66,-14,.09,.08]);
    wax(lit,[24,57,1,1,1],[29,61,8,6,4],[26,60+h,18,6,5],[22,55+h,22,4,3],[19,56+h,18,.1,.1]);
  }
  if(pink)for(const sign of [-1,1]){
    const path=[[17,47],[7,38],[8.32,44],[-9,36]];
    for(let j=0;j<3;j++){
      const [x,y]=path[j],[a,b]=path[j+1];
      sweep(part,'#ffb68e',arc(5,t=>{
        const px=mix(x,a,t),py=mix(y,b,t);
        const d=29.71*Math.sqrt(Math.max(.29,1-((px+2.71)/31.83)**2-((py-38)/35)**2));
        return [px,py,(d+1.16)*sign];
      }),1.07,.61,{up:[0,0,sign],tip:j===2?.04:1,root:j===0?.07:1,steps:7,sections:7});
    }
  }
  if(eli)for(let j=0;j<3;j++){
    // Three turned roses. Turn the petals towards the lens as they
    // climb past the ear and overlap the darker chocolate curls.
    const x=17+j*.5,y=40+j*14,z=36+(j===1?4:0);
    const direction=1.1-j*.13,c=cos(direction),s=sin(direction);
    for(let k=0;k<9;k++){
      const a=k*2.4,r=5.12-.46*k,d=k*.69;
      const petal=new T.SphereGeometry(1,9,6).scale(4.64-k*.24,3.31-k*.17,2.64);
      petal.rotateZ(a+PI*.51);petal.rotateY(direction);
      const color=['#8c0317','#ba041c','#ed0e23','#b50419','#d10518','#fc1c25','#c40414','#e31629','#860319'][k];
      part(petal,color,x+r*cos(a)*c+s*d,y+r*sin(a),z-r*cos(a)*s+c*d);
    }
    oval('#73071a',x+5.5*s,y,z+5.5*c,2.1,2.2,1.8);
  }
}

// The tie and the first ring of every tail share the same anchor.
// The free length keeps the existing quadratic follow-through weights.
function gather({id,hair,trim},{part,oval}){
  const mo=id==='mo',raf=id==='raf',rush=id==='rhea',joy=id==='joy';
  const lit=tint(hair,1.39),mid=tint(hair,.71),dark=tint(hair,.42);
  const lock=(c,...path)=>plume(part,c,path,[1,.55,.07]);
  const anchor=mo?[-25,71,5]:raf?[-34,34,4]:rush?[-26,70,12]:joy?[-24,64,11]:[-26,35,-17];
  const [x,y,z]=anchor;
  const tones=rush?['#ce2806','#f34508','#fc5b0a','#ff6b10']:['#ac6c2e','#804021','#da993c','#d18433'];
  if(rush||joy){
    // Alternating cornrows run to the tie rather than fanning from the
    // pole. At the nape they tuck upwards beneath the gathered plaits.
    const n=rush?23:18;
    for(let j=0;j<n;j++){
      const a=two*j/n,c=cos(a),s=sin(a),front=Math.max(0,c);
      const h=34+12*c+8*front+1.94*sin(3*a)*front;
      const start=Math.acos((h-38)/35);
      const path=arc(7,t=>{
        const q=start*(1-.8*t),b=a-.19*sin(t*PI);
        const r=28.44+6.13*smooth(t*3.91);
        return [-3.7+r*cos(b)*sin(q)-19*t*t,38+35.41*cos(q)+1.37*sin(PI*t),(r-2.14)*sin(b)*sin(q)+z*t*t];
      });
      sweep(part,tones[j%4],path,3.1,2.46,{up:[c,.26,s],steps:16,root:.09,tip:.66,taper:1.4,type:3,sections:8});
    }
  }else{
    for(const s of [-1,1]){
      const side=(c,...path)=>plume(part,c,path.map(([a,b,d,...q])=>[a,b,d*s,...q]),[.43,.21,s],13);
      side(mid,[13,32,24,1,1],[10,42,28,6,4],[0,44,30,8,5],[-17,42,26,9,6],[-26,36,15,6,5],[-32,32,6,.1,.1]);
      side(hair,[21,46,16,2,2],[19,49,25,6,4],[9,47,29,8,4],[-8,50,29,9,5],
        [-23,50,22,10,6],[-31,mo?58:40,14,7,5],[-28,mo?66:34,7,.1,.1]);
      side(lit,[20,48,13,2,1],[18,54,23,6,4],[5,58,27,9,5],[-12,59,24,10,6],[-27,56,18,8,6],[-36,mo?62:41,5,.1,.1]);
      side(hair,[16,51,11,1,1],[15,61,16,8,6],[4,67,19,11,7],[-11,66,20,12,7],
        [-27,58,13,11,7],[-36,mo?61:41,9,.06,.06]);
      if(!mo)side(raf&&s===1?'#f1e4d9':lit,[17,48,18,2,1],[23,47,24,4,3],[21,39,27,3,2],[17,34,27,2,1.72],[18,25,26,.1,.06]);
    }
    lock(mid,[21,48,-10,1,1],[24,58,-5,7,6],[13,67,-6,12,8],[-5,70,0,16,8],[-21,65,3,15,8],[-32,49,2,.1,.1]);
    lock(hair,[22,47,-10,2,1],[29,55,-5,7,5],[29,61,6,8,6],[23,60,16,9,7],
      [14,53,25,8,5],[4,49,31,5,4],[-13,49,30,.1,.1]);
    if(mo){
      lock('#ede0cf',[22,48,-6,1,1],[30,54,-2,4,3],[33,57,7,4,3],[30,53,16,4,3],
        [21,47,25,4,3],[12,43,30,2.71,2.1],[1,41,30,.11,.09]);
      lock(lit,[17,47,-11,1,1],[27,52,-14,4,3],[24,58,-22,5,4],[14,54,-27,4,3],[14,42,-28,.09,.09]);
    }else if(raf){
      lock(hair,[17,50,-9,1,1],[28,64,-8,6,4],[22,72,2,8,6],[8,76,11,8,6],[-3,74,25,6,4],[-19,65,33,.07,.08]);
      lock(lit,[15,55,-14,1,1],[19,65,-18,7,5],[14,72,-24,6,5],[4,69,-32,4,3],[-5,59,-37,.09,.1]);
      lock(hair,[14,51,18,1,1],[14,58,30,6,4],[8,54,36,7,5],[0,48,37,6,4],[-10,47,35,4,3],[-17,53,37,.09,.09]);
    }else{
      lock(lit,[23,51,-10,1,.7],[28,51,-1,4,3],[29,49,12,6,4],[25,43,19,6,4],[23,35,24,3,2],[24,27,26,.1,.1]);
      lock(hair,[19,46,-13,1,1],[26,51,-16,4,3],[23,48,-24,5,4],[19,40,-28,4,3.2],[24,30,-28,.1,.1]);
    }
  }
  oval(rush?'#31182a':tint(trim,.61),x,y,z,10.5,9.6,12.41);
  if(rush){
    // The high tie holds two layers. Throw the outer braids outwards
    // in long arcs and bring the finer ends back towards the shoulder.
    for(let j=0;j<15;j++){
      const a=two*j/15,c=cos(a),s=sin(a),inner=j%3===1;
      const length=109+11*cos(2.2*j)+(inner?-7:5);
      const fall=63+10*sin(2.41*j)-14*c;
      const reach=63+16*sin(1.73*j);
      const size=inner?4.15:5.13;
      const path=arc(18,t=>{
        const sweep=sin(PI*t),spread=(inner?.42:.93)*(.21+.79*sin(PI*t*.81));
        const kick=sin(t*7.19+1.81*j)*sweep;
        return [x-length*(t+.117*sweep)+4.51*c*spread+4.12*kick+8.42*t*t*t,
          y+5*sweep-fall*Math.pow(t,1.7)+17.36*spread*c+4.01*kick+7.15*t*t*s,
          z+reach*(t+.16*sweep)+24.12*spread*s+4.81*sin(t*8.37+1.3*j)*sweep+6.4*c*t*t];
      });
      sweep(part,tones[j*7%4],path,size,size*.93,
        {type:12,up:[0,1,.18],tip:.028,root:.79,taper:1.38,steps:51,sections:10,roll:.61,plait:true});
    }
    return;
  }
  if(joy){
    const n=12;
    for(let j=0;j<n;j++){
      const a=two*j/n,c=cos(a),s=sin(a),r=j%3===1?.63:1;
      const path=arc(12,t=>{
        const spread=r*(.16+.84*sin(PI*t*.79));
        const bend=sin(PI*t);
        const lateral=sin(7.6*t+a)*bend;
        return [x-48*Math.pow(t,.81)+10.6*c*spread-5*lateral,
          y+12*bend-59*t*t+spread*23.51*c+7.21*lateral,
          z+spread*s*30.34+12*t+4.6*bend*sin(a+7*t)];
      });
      sweep(part,tones[(j*7)%4],path,j%3===1?5.71:4.41,j%3===1?5.42:4.35,
        {type:12,up:[0,1,.18],tip:.61,root:.83,taper:1.51,steps:28,sections:10,roll:.71});
    }
    return;
  }
  if(!mo&&!raf){
    // A broad three-way plait over Ivy's left shoulder.
    const curve=new T.CatmullRomCurve3([v(x,y,z),v(-24,17,-27),v(-10,2,-34),v(12,-18,-38),v(23,-36,-39),v(29,-65,-31)]);
    const t=v(),a=v(0,0,-1),b=v();
    const strands=[[],[],[]];
    for(let j=0;j<=62;j++){
      const h=j/62,p=curve.getPoint(h);
      curve.getTangent(h,t);b.crossVectors(t,a).normalize();a.crossVectors(b,t).normalize();
      for(let k=0;k<3;k++){
        const angle=two*(3.27*h+k/3),r=1-.41*h*h;
        strands[k].push(p.clone().addScaledVector(a,4.71*r*cos(2*angle)).addScaledVector(b,7.22*r*sin(angle)).toArray());
      }
    }
    for(let j=0;j<3;j++)sweep(part,[mid,lit,hair][j],strands[j],6.21,5.77,{up:[0,0,-1],root:.89,tip:.18,taper:1.17,type:13,steps:77,sections:11});
    return;
  }
  for(const j of [0,1,-1,2,-2,3,-3]){
    const u=j/3,r=.57+.43*cos(j*1.27);
    const path=mo?[
      [x,y,z,3,2],[-34,78+6*r,7+u*12,11,7],[-45,72+6*r,8+u*18,14,9],
      [-50,49+7*r,12+u*23,13,8],[-46,22+9*r,17+u*26,12,8],
      [-49,4+7*r,22+u*27,11,8],[-61,-12+6*r,28+u*22,9,6],[-74,-14+12*r,19+u*20,.08,.07]
    ]:[
      [x,y,z,3,2],[-42,28+5*r,6+u*16,10,6],[-47,16+3*r,9+u*21,12,7],
      [-43,4+4*r,13+u*23,11,7],[-44,-9,13+u*24,10,7],[-52,-18,17+u*27,9,5],[-60,-19+7*r,21+u*24,.08,.06]
    ];
    plume(part,j===-1||j===2?lit:j===0?dark:j===1?mid:hair,path,[0,.9,u],12,13);
  }
}

// A soft wool cap made from eight gores. The lower rows turn under
// into the sweatband behind the ear, then sit just above the peak.
function flatCap({part,line,oval}){
  const wool='#3a2c25';
  // Height, front, back, breadth and slope of the crown.
  const band=[[77.8,-8,-8,.04,0],[75,13,-30,17,1.8],[69,26,-38,25.3,4.3],
    [63,35,-43,32.5,6.6],[57.4,40.9,-44,35,8.6],[52,42,-43,35.4,8.2],
    [48.6,39,-42,34.9,5.9],[46.3,35.8,-41,34,3.7],[44.1,28,-38,31.5,.68],
    [39,26,-36,31,-3.1],[34,24,-35,30,-7.6]];
  const edge=(a,j)=>{
    const [y,f,b,r,tilt]=band[j],s=sin(a),c=cos(a);
    const fold=(.5+.5*cos(8*a))**8;
    const weight=sin(j*PI/10);
    const pull=weight*(fold*.77+.42*sin(5*a+.19*j)+.37*sin(2*a+.3*j));
    return [(f+b)*.5+c*((f-b)*.5-pull),y-tilt*c+1.47*s*r/35-pull,s*(r-pull)];
  };
  const tape=a=>new T.CatmullRomCurve3(band.map((_,j)=>v(...edge(a,j))));
  const sections=arc(96,u=>tape(two*u));
  sheet(part,wool,96,27,(u,t,i)=>{
    const a=two*u,p=sections[i].getPoint(t);
    const shade=1-.29*(.5+.5*cos(8*a))**9-.53*smooth((t-.68)/.15);
    return [p.x,p.y,p.z,.174*p.z+.027*p.x,.094*p.x-.308*p.y,1.78,shade];
  },true);
  for(let j=0;j<8;j++){
    const path=tape(j*PI/4);
    line(tint(wool,.38),.38,...arc(8,t=>path.getPoint(t*.715).toArray()));
  }
  line(tint(wool,.31),.62,...arc(39,u=>tape(two*u).getPoint(.703).toArray()));
  const bill=(t,h,d=0)=>[mix(18-7*t*t,48-33*t*t,h),46.7-4.97*h-1.93*t*t+1.48*t+d,25*t];
  for(const s of [-1,1])sheet(part,s===1?wool:tint(wool,.33),24,5,(u,t)=>{
    const [x,y,z]=bill(2*u-1,t,s*.71);
    return [x,y,z,.17*z,.24*x,1.78];
  },s===1,false);
  line(tint(wool,1.26),1.1,...arc(28,t=>bill(2*t-1,1)));
  line(tint(wool,2.32),.34,...arc(28,t=>bill(2*t-1,.94,.79)));
  oval(tint(wool,.73),-8,79,0,4.5,2.42,4.75);
}

// Caps are tilted on the last fitting. A soft peak turns back under
// the crown. Wool bunches over the folded cuff of the watch cap.
// Short layers grow round the back of the skull. The parting closes
// under the crown, leaving a little tuft of daylight behind each ear.
function nape(id,part,hair){
  const high=id==='alf',ragged=id==='brock',dave=id==='big_dave';
  for(let j=-7;j<=7;j++){
    const a=PI+j*.166,wind=sin(2.36*j+.32),tip=cos(2.72*j);
    const root=(high?39:45)+1.9*wind,base=(high?21:ragged?9:16)+9*(j/7)**2+3*tip;
    const path=arc(5,t=>{
      const fullness=sin(PI*t)**.64;
      const curve=a+(.127*wind+.095*sin(two*t+tip))*t;
      const lift=(ragged?8:5.7)*fullness-3.7+1.9*wind+(ragged||dave?5:1)*t**3;
      return [...silver(mix(root,base,t),curve,lift),.09+5.13*fullness,2.76*fullness+.07];
    });
    comb(part,tint(hair,.58+.24*wind),path,[cos(a),.05,sin(a)],7,.79,0);
  }
}

function capHair(id,part,hair){
  const brock=id==='brock',dave=id==='big_dave';
  const deep=tint(hair,.48),warm=tint(hair,1.28);
  nape(id,part,hair);
  for(const s of [-1,1]){
    const flick=brush(part,s,[.13,.39,1]);
    const tuck=(c,keys,threads=1)=>flick(c,keys.map(([x,y,z,w,d])=>{
      const k=smooth((-x-10)/23);
      const u=smooth((z-24)/8);
      const loose=brock?2:dave?1:0;
      return [x+(dave?1:3)*k,y+3*u-(dave?7:brock?4:6)*k,z-(2-loose)*u,w*.87,d*.89];
    }),threads===2?1:0,10);
    const h=brock?7:dave?4:0;
    tuck(deep,[[15,48,15,1,1],[12,42,26,4,3],[0,41,29,6,4],[-15,40,25,8,5],[-29,37,14,6,3],[-33,31,4,.1,.1]]);
    tuck(hair,[[11,47,18,1,.6],[11,42,25,5,3.5],[6,40,29,4.5,3.2],[-2,37,31,4,3],[-11,38,31,3,2],[-16-h,42+h,31,.1,.1]]);
    tuck(warm,[[10,46,18,1,.7],[12,43,24,3.4,2],[9,39,29,3,2],[4,36,31,2,1.5],[0,31,30,.1,.1]]);
    tuck(hair,[[4,44,21,1,.5],[-4,40,30,5,3],[-15,36,30,6,4],[-25,36,26,4,3],[-32-h,40+h,21,.1,.1]]);
    tuck(warm,[[-4,43,23,1,.7],[-11,39,30,3.1,2],[-20,39,31,3.5,2.6],[-26,43,29,2.7,2],[-28-h,45,27+h*.54,.1,.1]]);
    tuck(hair,[[-7,38,20,1,.7],[-14,32,27,4,3],[-22,28,26,5,3.4],[-30,29,24,4,3],[-33-h,33+h,27,.1,.1]]);
    tuck(warm,[[-8,31,24,1,.7],[-14,25,28,3,2],[-22,23,25,3.5,2.5],[-30,24,22,2.4,1.7],[-32-h,28,24,.1,.1]]);
    if(!dave&&!brock){
      tuck(warm,[[15,41,18,1,.7],[11,43,24,3,2],[5,42,29,4,2.7],[-10,39,31,5,3],[-20,43,30,2,1.6],[-24,47,28,.07,.06]]);
      tuck(hair,[[12,42,19,.4,.3],[10,40,26,3,2],[12,33,29,3,2],[11,29,28,.06,.06]]);
    }
    if(dave||brock){
      tuck(hair,[[-9,29,22,1,.7],[-15,21,25,5,3.7],[-21,17,24,5,3],[-29,15,19,5,3.2],[-36,20,17,3,2],[-37-h,25,16,.1,.1]],2);
      tuck(warm,[[16,52,16,.8,.6],[15,42,25,4,2.7],[11,38,30,4,3],[3,34,32,3,1.7],[-5,36,34,.1,.1]]);
    }
    if(brock){
      tuck(deep,[[-17,29,16,1,.6],[-22,23,24,5,3.1],[-28,14,22,7,4],[-33,10,18,6,4],[-38,12,15,4,2],[-42,21,13,.08,.09]]);
      tuck(hair,[[16,44,12,.8,.5],[15,42,20,4,3],[13,39,29,5,3],[3,36,33,4,3],[-8,37,35,3,2],[-16,41,37,.1,.1]]);
    }
  }
  if(dave){
    const fringe=brush(part,1,[1,.29,.3]);
    fringe('#6d371b',[[21,51,-12,.8,.6],[26,46,-7,3,2],[29,44,4,3,2],[28,43,15,3,2],[24,39,21,.1,.1]]);
    fringe('#4d2515',[[20,50,-1,.8,.6],[26,46,7,3,2],[28,43,16,3,2],[26,41,22,2,1.6],[24,36,23,.1,.1]]);
  }
}

function hat({id,hair,has},{part,line,oval}){
  const soft=id==='brock';
  if(!has('turban'))capHair(id,part,hair);
  if(soft){
    const navy='#212346';
    const rings=[[42,29,29,-4],[43,35,31,-4],[54,36,33,-4],[59,36,33,-6],
      [62,36,33,-7],[68,34,32,-8],[75,31,29,-10],[83,26,24,-12],[88,18,17,-15],[90,9,8,-19],[89,.08,.08,-21]];
    sheet(part,navy,84,rings.length-1,(u,t,i,j)=>{
      const a=two*u,[y,r,w,x]=rings[j],k=sin(a),c=cos(a);
      const gather=smooth((y-56)/9)*(1.15*cos(5*a+2.41*t)+.63*sin(9*a-2*t));
      const d=1+(gather+.33*sin(18*a))*w*.00123;
      return [x+r*c*d,y+(8.25*c+.8*k)*w/33,w*k*d,42*u,y*.56,1.71,.83+.14*sin(5*a+3*t)];
    });
    const roll=[[43,32,30],[42,34,32],[42.3,35,33],[43.6,35.8,33.7],[46,36.11,34.2],[51,36.01,34.21],
      [55,36.9,35],[57.4,36.3,34.4],[58,35.18,33.13],[57.3,32.1,31]];
    function cuff(a,j){
      const [y,r,w]=roll[j],c=cos(a),s=sin(a),pleat=1.1+.87*cos(31*a)+.38*sin(5*a);
      return [-4+(r+pleat)*c,y+8.25*c+.8*s+.29*sin(3*a),s*(w+pleat)];
    }
    sheet(part,'#262848',155,roll.length-1,(u,t,i,j)=>[...cuff(two*u,j),31*u,t*9,1.71,.86+.34*cos(31*u*two)]);
    line('#14152e',.62,...arc(53,t=>cuff(t*two,2)));
    // A canvas patch with the red stripes of his lighthouse.
    const tag=(a,t,r=0)=>[-4+(38.3+r)*cos(a),39+8.25*cos(a)+t+.8*sin(a),(36.2+r)*sin(a)];
    sheet(part,'#e4c4a1',7,6,(u,t)=>[...tag(.59+.26*u,4+11*t),u,t,1.84],false,false);
    for(const j of [0,1])line('#b63428',.9,tag(.66,8+3*j,.34),tag(.72,8+3*j,.4),tag(.78,8+3*j,.34));
    line('#231d2a',.83,tag(.65,12,.4),tag(.72,13.72,.41),tag(.79,12,.4));
    return;
  }
  if(has('turban')){
    // Cross the upper sweep over a fan of three lower pleats. Each
    // section turns under the next and darkens inside the overlap.
    sheet(part,'#841226',72,16,(u,t)=>{
      const a=two*u,c=cos(a),h=1.91*t-.3393,d=cos(h),y=56+29*sin(h);
      return [-5+35.9*c*d,y+1.36*d*c,34*sin(a)*d,63*u,14*t,1.85,.82];
    });
    const wrap=(c,start,end,bottom,top,front,pleats)=>{
      sheet(part,c,90,pleats*7,(u,t)=>{
        const a=mix(start,end,u),z=sin(a),x=cos(a);
        const y=Math.min(84.64,mix(bottom(z,x),top(z,x),t));
        const fold=t*pleats+.041*sin(a*3+two*t);
        const line=.5-.5*cos(two*fold),bend=Math.sqrt(Math.max(.03,1-((y-57)/30.6)**2));
        const lift=(1.43+front+line*1.44)*smooth(u*8)*smooth((1-u)*8);
        const r=bend*34.7+lift-5.71*((1-t)**21+t**17);
        return [-5+x*r,y,z*(r-.49),94*u,28*t,1.85,.68+.31*line+.09*sin(a-2*t)];
      },false,false);
    };
    oval('#ad1620',-5,81,0,14,4.6,13);
    wrap('#b6192b',-3.86,3.84,(z,x)=>39+5*x-8*z,(z,x)=>75-13*z,0,4);
    wrap('#dd2420',-2.47,3.88,(z,x)=>48+3*x+12*z,(z,x)=>78+5*z,1.32,3);
    wrap('#c3192a',-.37,3.82,(z,x)=>46-5*x+23*z,(z,x)=>80+4*z,3.01,3);
    return;
  }
  if(id==='big_dave')return flatCap({part,line,oval});
  const cap='#c6a375',angle=.174;
  const point=(a,t)=>{
    const c=cos(a),s=sin(a),r=sin(1.96*t+.001);
    const seam=(.5+.5*cos(6*a))**9;
    const b=r*(1-.016*seam+.011*sin(4*a+2*t)),flat=.81;
    const h=54.61+cos(1.96*t)*24.41*flat-(3.9*c+34*s*angle+1.41*seam)*r;
    return [-9+(38.3+4.91*c+4.81*r)*c*b,h,34*s*b];
  };
  sheet(part,tint(cap,.48),52,4,(u,t)=>{
    const a=u*two;
    return [-5+(31.7+3.1*t)*cos(a),42+10*t-31*sin(a)*angle,(29+2.1*t)*sin(a),64*u,t*8,1.78];
  });
  sheet(part,cap,84,20,(u,t)=>{
    const a=two*u,[x,y,z]=point(a,t),seam=(.5+.5*cos(6*a))**9;
    return [x,y,z,.19*x+.042*y,.24*z+.12*y,1.78,.92-.31*seam+.11*sin(6*a+.36)];
  },true);
  // Bound edge and double topstitching on the gussets.
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    line(tint(cap,.48),.51,...arc(12,t=>point(a,t*.96)));
    line(tint(cap,1.27),.26,...arc(12,t=>point(a+.042,t*.96)));
  }
  const rim=arc(43,t=>point(t*two,.93));
  line(tint(cap,.46),.75,...rim);
  const peak=(t,h,d=0)=>{
    const z=27.16*t;
    const x=mix(16-5*t*t,47.4-33*t*t,h);
    return [x,47.63+.54*h-4.84*t*t-z*angle+d,z];
  };
  for(const s of [-1,1])sheet(part,s===1?cap:tint(cap,.29),24,5,(u,t)=>{
    const [x,y,z]=peak(2*u-1,t,s*.71);
    return [x,y,z,.196*x,.241*z,1.78];
  },s===1,false);
  line(tint(cap,.73),.81,...arc(30,t=>peak(2*t-1,1)));
  line(tint(cap,1.51),.28,...arc(27,t=>peak(2*t-1,.94,.79)));
}

// Folded, softly rounded bands. The seam follows the woven cloth even
// where the strap dips behind the ear or rises over the crown.
// Pair of gathered satin ties, each sitting on the diagonal between
// Faye's pulled-back hair and the base of one puff.
function ties(part){
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      sheet(part,j<0?'#152dc4':'#075af5',48,6,(u,t)=>{
        const a=two*u,d=j*3+5*t-2.5+.61*sin(6*a)+1.41*cos(3*a);
        const fold=1.5*sin(PI*t)+.71*sin(14*a+t*3);
        const r=16+fold+.25*d;
        return [-7+r*cos(a),59+.71*(d+r*sin(a)),s*(25+.71*(d-r*sin(a))),25*u,t*2,1.86,.78+.16*fold];
      },s>0);
    }
  }
}

function ribbon({id,has},{part,line,oval}){
  const flo=id==='flo',ice=id==='ice',nell=id==='nell',pearl=id==='pearl';
  const joy=id==='joy',ivy=id==='ivy',raf=id==='raf';
  const c=flo?'#8195ce':joy?'#af1723':ivy?'#bd3528':raf?'#f1dec6':'#ffbd1d';
  const print=joy||ivy?1.94:1.86;
  const strap=(a,t)=>{
    const u=cos(a),w=sin(a),q=.7*sin(t*PI)+.22*sin(t*9+.6*u);
    const h=flo?56:raf?41.51:52;
    const width=flo?6.8:raf?11.51:11.37;
    const front=flo?38.59:raf?37.62:ivy?39.16:32.96;
    const side=flo?39.41:raf?36.82:ivy?35.42:33.67;
    const back=flo?38.31:raf?35.41:33.73;
    const y=h+width*t+4.3*u+2.2*w;
    return [-2.83+u*((u>0?front:back)+q),y,w*(side+q)];
  };
  if(ice)return ties(part);
  if(!pearl&&!nell){
    sheet(part,c,76,9,(u,t)=>[...strap(two*u,t),25*u,2*t,print,.79+.21*sin(PI*t)]);
    for(const t of [0,1])line(tint(c,t?.94:.74),.57,...arc(40,u=>strap(two*u,t)));
  }else if(pearl){
    // The roll frames the temples, then disappears under the knot.
    for(const s of [-1,1]){
      const path=[[5,37,23*s,1,.45],[8,42,33*s,4.71,1.67],[9,49,39*s,6.3,2.07],
        [13,59,38*s,6.91,2.28],[17,69,34*s,6.53,2.22],[22,77,26*s,5.89,2.29],
        [26,81,15*s,4.96,2.35],[25,83,2*s,4.27,2.08],[19,79,-5*s,1,.71]];
      plume(part,c,path,[.53,.06,s],14,print);
    }
  }else{
    sheet(part,c,40,6,(u,t)=>{
      const a=PI*(u-.5),lift=cos(a),back=sin(a);
      return [-5+16*lift+11*t,42+32*lift+sin(t*PI),back*35.41,18*u,t*4,print];
    },false,false);
  }
  if(flo){
    // Padded, piped eye mask. Embroidered lashes sit on its surface.
    const top=(z,y)=>36.64-.014*z*z+.046*y;
    const at=(a,t)=>{
      const d=sin(PI*t),u=sin(a),z=26.41*d*cos(a);
      const y=60+d*u*(11.14-(u<0?4.31:1.62)*Math.exp(-(z*z/34)))+.071*z;
      return [top(z,y)-5.77*cos(PI*t),y,z];
    };
    sheet(part,'#accffa',48,14,(u,t)=>[...at(two*u,t),48*u,22*t,1.84]);
    line('#cde7ff',.89,...arc(49,t=>at(two*t,.55)));
    for(const s of [1,-1]){
      const lid=t=>{
        const z=s*(4+17*t),y=60.84-3.6*sin(PI*t)+.071*z;
        return [top(z,y)+5.61-1.61*t*t,y,z];
      };
      line(ink,1.05,...arc(9,t=>lid(t)));
      for(const t of [.49,.65,.78,.89]){
        const [x,y,z]=lid(t);
        line(ink,.56,[x,y,z],[x+.26,y-1.8,z+1.76*s],[x-.61,y-3,z+2.01*s]);
      }
    }
    return;
  }
  if(!has('bow'))return;
  const [x,y,z]=pearl?[29,81,-13]:nell?[25,71,21]:joy?[30,64,-8]:[30,64,-15];
  for(const s of [-1,1]){
    if(nell){
      // Two ticket-shaped loops with tucked tails and a deep gold lining.
      const rim=(u,t)=>{
        const a=two*u,q=sin(PI*t),d=cos(a),r=sin(a);
        const fold=1.74*sin(a*2+.56*t)*t;
        return [x+(2.1+2.56*t)*d+3*q-3.5*s*t+fold,
          y+9*t+5*s*t+(3+9*t)*r+1.67*d*q+2.4*q,z+(3+22*t-3.1*d*d*t)*s];
      };
      sheet(part,'#f3a508',22,10,(u,t)=>[...rim(u,t),6*u,t,1.86,.92-.38*(1-t)],s>0);
      sheet(part,'#985307',22,6,(u,t)=>{
        const [px,py,pz]=rim(u,1);
        return [mix(px,x,t),mix(py,y,t),mix(pz,z,t),6*u,t,1.86,.78-.48*t];
      },s<0);
      line('#ffd849',.66,...arc(22,u=>rim(u,1)));
      oval('#ac620b',x-3.5*s,y+9+5*s,z+21*s,4.43,11.61,2.56);
      plume(part,c,[[x,y,z,2,1],[x-2,y-5,z+s*8,5,2],[x-5,y-13,z+s*16,6,1.66],
        [x-7,y-20,z+s*21,4,.82],[x-6,y-22,z+s*25,.09,.05]],[1,.1,0],12,print);
      continue;
    }
    const w=pearl?18:joy?20:21;
    const bend=ivy?6:8;
    const path=arc(7,t=>{
      const q=sin(PI*t),fold=sin(two*t),rise=s===1?14:8;
      return [x-6.11*q+fold*bend,y+q*rise-2.31*fold,z+s*w*q,1.32+q*6.74,1.26+q*.82,.91*t-.3];
    });
    plume(part,c,path,[1,.23,0],12,print);
    if(ivy)plume(part,tint(c,.84),[[x,y,z+s*2,3,1.4],[x-2,y-3,z+s*9,4.31,1.53],
      [x-8,y-11,z+s*14,5.7,1.58],[x-12,y-13,z+s*19,2.31,.81]], [1,.26,.07],12,print);
  }
  oval(tint(c,.79),x,y,z,6,6.15,6.84);
  plume(part,tint(c,1.07),[[x,y+4,z-3,2,1],[x+4.5,y+3,z,4,2],
    [x+4.9,y-2,z+2,4,2],[x,y-5,z+2,2,1]],[1,0,0],12,1.84);
}

// The chops lie flat at the temple. The fuller tips sweep forward
// across the jaw, with a shorter edge where his flight passes.
function muttonChops(part){
  // Height and the three roots at the ear, outer cheek and chin.
  const rows=[[42,5,25,11,28.4,16,23],[31,7,26,12,29.7,16,24],
    [22,7,25,13,29.3,17,24],[17,7,24,14,29.7,21,23],
    [14,7,23,14,29.9,23.4,20.7],[11,8,22,14,29.6,25.6,17.9],
    [8,8,21,14,28.7,26.5,15.8],[5,9,20,15,26.2,25.6,14.1],
    [2,13,19,18,23.2,25,13.6],[.2,16,17,20,21,24,14],[-1,18,15,21,17,22,14]];
  const roots=[1,3,5].map(i=>new T.CatmullRomCurve3(rows.map(r=>v(r[i],r[0],r[i+1]))));
  for(const s of [-1,1]){
    const at=(u,t,d=0)=>{
      const [a,b,c]=roots.map(path=>path.getPoint(t));
      const m=2*u-1,r=Math.abs(m);
      const point=b.lerp(m<0?a:c,r);
      const curve=r*(1-r),wave=sin(6.7*u+3*t)*sin(PI*t);
      const lift=sin(PI*u)*(d+.33*wave+.16*sin(51*u+19*t));
      return [point.x+1.6*curve+u*.51*lift,point.y+.92*wave, (point.z+3.4*curve+lift)*s];
    };
    sheet(part,'#6f3715',19,22,(u,t)=>[...at(u,t),u*3.96,t,1.37,1.11+.21*cos(5*u-4*t)],s<0,false);
    for(let i=0;i<13;i++){
      const u=.076+i*.069;
      const start=.14+.019*i+.096*sin(i*5.2),end=.87+.094*sin(i*4.77);
      const path=arc(5,h=>{
        const t=mix(start,end,h),q=u+.04*sin(i*1.7+h*7.8)+.06*cos(PI*h);
        const r=sin(PI*h);
        return [...at(q,t,.08*r-.45*(1-r)),1.77*r+.045,1.13*r+.05];
      });
      plume(part,i%3===1?'#964d20':i%3===2?'#733513':'#884117',path,[u*.77,0,s],6,1.37);
    }
  }
}

// Near the mouth, take roots from the player's own subdivision mesh.
// The chin uses the jaw weights already shared with the talking face.
function facialHair({id,hair,skin,has},{part},rig){
  const silver=id==='treble_hunter',gus=id==='gus',rust=id==='remy';
  const stubble=id==='brock',goatee=id==='steady_eddie',dave=id==='big_dave';
  if(id==='kit')return chinTuft(part,rig);
  const trimmed=id==='vito',full=silver||gus||rust||stubble;
  const sideburn=has('chops')||silver||id==='silk'||gus||stubble;
  const colour=trimmed?'#201321':stubble?'#422934':hair;
  const grey=silver?'#d4c7bd':tint(colour,1.31);
  const dark=tint(colour,.48);
  if(dave)return muttonChops(part);
  if(sideburn)for(const s of [-1,1]){
    const big=gus||silver||stubble;
    const h=big?7:21;
    const curl=(c,...path)=>plume(part,c,path.map(([x,y,z,...q])=>[x,y,z*s,...q]),[.56,0,s],10);
    curl(dark,[1,48,24,2,2],[8,42,28,4,2.3],[11,33,27,4.1,2],
      [11,25,26,big?5:3,2],[12,h+4,25,big?6:2.5,1.98],[14,h,23,.13,.1]);
    curl(silver?'#aea59e':colour,[14,42,24,2,1],[12,33,27.1,3.87,1.8],[11,27,26.5,big?5:3,2.6],
      [12,h+6,26,big?6:3,2.5],[14,h,23,big?5:.06,big?2.1:.1],[13,h-2,21,.15,.07]);
    if(big)curl(grey,[13,32,25,2.2,1.8],[15,21,26,4,2],[16,12,24,6,2.89],[18,6,21,5.61,2.88],[21,3,18,.07,.05]);
  }
  if(full||goatee||trimmed){
    const span=trimmed?6.1:goatee?11.71:24.24;
    const depth=trimmed?1.21:stubble?1.79:goatee?3.24:rust?6.14:5.31;
    const length=trimmed?2:stubble?3.89:goatee?7:rust?14.41:gus?20.4:11.12;
    const cols=full?52:28;
    const sections=arc(cols,u=>{
      const z=(2*u-1)*span,k=Math.abs(z/span);
      const y=full?4.65-1.11*sin(k*PI*1.86)+16*k**2.42+(rust?1.32:0):3.73-1.52*k*k;
      const x=Math.max(27-13*k*k,rig.surface(y,z,28-13*k*k));
      const jaw=Math.max(26-13*k*k,rig.surface(Math.max(.3,y-3.38),z*.96,x-2.1));
      const chin=rig.surface(.7,z*.69,18);
      const bottom=full?mix(-length,6,k**(rust?3.31:1.83)):-length+k*k*length*.56;
      const pad=depth*(1-.69*k*k);
      const rounded=trimmed||goatee?1-.79*k**5:1;
      return new T.CatmullRomCurve3([
        v(x-1.06,y+.68,z),v(x+pad*.67*rounded,y-1,z*(1+k*.051)),
        v(jaw+pad*1.03*rounded,y-3.31,z*(1+k*.022)),
        v(mix(jaw,chin,.36)+pad*.89*rounded,(y-3.31)*.49+bottom*.51,z*.94),
        v(chin+pad*.32-3.31,bottom,z*.77),
        v(chin-11.57,bottom+.86,z*.62),v(3,bottom*.23+4,z*.34)
      ]);
    });
    sheet(part,stubble?tint(skin,.37):colour,cols,19,(u,t,i)=>{
      const k=2*u-1,pt=sections[i].getPoint(t);
      const arc=sin(PI*t);
      const wave=(cos(k*22+3*t)+.41*sin(k*13-7*t))*arc*(stubble?.1:.49);
      const shade=.61+.32*arc+.14*wave;
      return [pt.x+wave,pt.y-.64*wave,pt.z+k*.93*wave,u*2,t,stubble?1.63:1.09,shade];
    },true,false);
    // Vary the point and the width of adjacent clumps. The beard is
    // continuous beneath them, including when the jaw is wide open.
    if(!stubble){
      const n=full?6:3;
      for(let j=-n;j<=n;j++){
        const a=j/(n+.99),k=Math.abs(a),l=sin(4.12*j);
        const section=sections[Math.round((a+1)*cols*.5)];
        const size=full?(4.41+.83*l)*(1-.29*k):trimmed?1.53:2.67;
        const path=arc(5,t=>{
          const p=section.getPoint(.018+.76*t),w=sin(t*PI),r=1.12*w*(1-.26*t)+.037;
          return [p.x+(.31+.52*l)*w,p.y-(gus?2.44+1.69*l:rust?2+1.28*l:1.55)*w,p.z+l*w,
            size*r,size*r*.57,.2*l];
        });
        plume(part,j%3===1?grey:j%3===0?tint(colour,.71):colour,path,[1,.06,a*.73],10);
      }
    }
  }
  if(gus||rust||silver)for(const s of [-1,1]){
    const fall=(c,...path)=>plume(part,c,path.map(([x,y,z,...q])=>[x,y,z*s,...q]),[.74,-.11,s],11);
    const tip=gus?-18:rust?-13:-9;
    // Roll the underside towards the throat under the angle of the jaw.
    fall(dark,[8,19,20,1,1],[11,11,22,5,4],[12,5,21,6,4.7],[14,0,18,7,5.11],
      [14,tip*.61,13,7,5.3],[15,tip*.81,5,6,4.1],[16,tip*.55,1,.1,.1]);
    fall(dark,[10,24,23,.1,.1],[13,16,25,4,2.6],[17,7,24,6,3.4],
      [18,-1,21,6,4],[17,tip*.69,17,4,2.8],[17,tip,11,.1,.1]);
    fall(colour,[14,22,22,.1,.1],[16,14,24,5,3.6],[17,7,25,6,3.9],
      [22,0,22,6,4],[20,tip*.49,19,5,3],[20,tip*.84,12,.09,.1]);
    fall(grey,[19,16,19,.1,.1],[19,10,22,4,2],[21,6,23,5,2.9],[23,1,21,5,2],
      [23,tip*.37,18,4,2.4],[21,tip*.78,17,.09,.1]);
    if(gus||rust){
      fall(colour,[25,8,14,.1,.1],[25,6,17,4,3],[26,-.5,19,5,3.1],
        [25,tip*.37,18,6,4],[26,tip*.74,12,4,3],[22,tip*.97,13,.1,.1]);
      fall(dark,[21,9,19,.1,.1],[23,3,20,3,2.5],[27,-2,18,4,2.4],
        [28,tip*.43,15,4,2],[26,tip*.77,14,.08,.07]);
    }
  }
  if(goatee)for(const s of [-1,1]){
    const path=arc(5,t=>{
      const y=14.5-14.8*t,z=s*(9.7+1.86*sin(PI*t)),r=1.97-.52*cos(5.8*t);
      return [rig.surface(y,z,23)+.49,y,z,r,1.51];
    });
    plume(part,colour,path,[1,0,s*.43],10);
  }
  if(id==='gauge')for(const sign of [-1,1]){
    const wisp=(c,...path)=>plume(part,c,path.map(([x,y,z,...q])=>[x,y,sign*z,...q]),[-.26,.33,sign],9);
    wisp(dark,[3,33,25,1,1],[-5,37,27,4,2.71],[-18,35,22,5,3],[-28,30,15,4,2.61],[-31,23,12,.09,.08]);
    wisp(hair,[5,30,24,1,1],[-3,35,28,4,3],[-11,37,28,6,4],[-21,37,25,5,3],[-30,39,23,3,2],[-35,45,21,.06,.07]);
    wisp(grey,[-2,34,25,1,1],[-8,40,27,3,2],[-18,41,24,4,3],[-29,46,25,.1,.1]);
    wisp(hair,[-3,34,25,1,1],[-9,32,28,4,3],[-20,27,24,4,3],[-31,29,23,.1,.1]);
  }
  if(!full&&!goatee&&!has('tash')&&!['vito','gauge','silk'].includes(id))return;
  const handle=['alf','len','basil','silk','reg','pip','gus'].includes(id);
  const long=id==='gauge',thin=id==='silk'||id==='pip'||goatee||id==='vito'||rust;
  const volume=long?2.97:thin?1.52:handle?3.34:2.44;
  for(const sign of [-1,1]){
    const at=(z,y,w,d)=>{
      const x=Math.max(28.8-z*.33,rig.surface(y,z*sign,28.4));
      return [x+d,y,z*sign,w*volume,w*volume*.74];
    };
    const path=[at(.06,16.14,.54,.27),at(3.32,16.13,1,.91),at(8.42,15.16,.97,1.46),
      at(12.1,13.57,handle?.94:.73,1.48)];
    if(silver){
      path[3]=at(12.1,15.43,.77,1.53);
      path.push(at(15.9,16.2,.57,1.48),at(17.51,18.77,.08,.23));
    }else if(long){
      path.push([26,9,17*sign,2.87,2.31],[21.3,6,22*sign,2.13,2.18],[20.4,6.4,27*sign,1.22,1.24],[21.51,9,28*sign,.07,.07]);
    }else if(id==='basil'){
      path.push([25,12.61,16*sign,3.3,2.52],[22,14,25*sign,2.68,2.13],
        [22,18,28*sign,1.67,1.27],[23,21,25*sign,.09,.08]);
    }else if(handle){
      const angle=id==='pip'?6:id==='silk'?4:2;
      const reach=id==='alf'||id==='gus'?27:22;
      path.push([26,12.61,17*sign,volume*.85,volume*.74],[27,14.2,sign*reach,volume*.69,volume*.53],
        [28,17.9+angle,sign*(reach+1.28),volume*.41,volume*.37],[28,19+angle,sign*(reach-2),.09,.08]);
    }else path.push(at(stubble?15:14.1,11,.042,.54));
    plume(part,colour,path,[1,.1,0],12);
    if(!thin)plume(part,grey,path.map(([x,y,z,w,d],j)=>[x+.61*d,y+.48*w,z,w*.39,d*.39]),[1,.17,0],8);
  }
}

// Cross-sections of the fitted cranium. A lock starts inside the skin,
// forms a rounded root and then lifts to cross the temple and the nape.
function silver(y,a,extra=0){
  const section=[[11,-5,13,19],[20,-3,21,24],[28,-2,25.9,25.8],[36,-1.9,29,26.6],
    [43,-1.43,29.38,27.29],[50,-1.42,28.13,27.18],[55,-1.49,25.35,25.3],[60,-1.52,21.6,21.71],
    [65,-1.37,15.6,15.74],[69,-.46,6.8,6.79],[71,-.28,0,0]];
  const j=Math.max(1,section.findIndex(q=>q[0]>=y)),l=section[j-1],r=section[j];
  const t=sat((y-l[0])/(r[0]-l[0]));
  const k=i=>l[i]+t*(r[i]-l[i]);
  return [k(1)+(k(2)+extra)*cos(a),y,(k(3)+extra)*sin(a)];
}
function braids({part,oval}){
  const colours=['#9993a4','#e5d7d1','#b8adb4','#888296','#69667e'];
  function plait(path,up,r,turns,idx,loose=false){
    const curve=new T.CatmullRomCurve3(path.map(p=>v(...p)));
    const count=Math.ceil(turns*16);
    const n=v(...up).normalize(),b=v(),t=v(),o=v();
    const strands=[[],[],[]];
    for(let j=0;j<=count;j++){
      const h=j/count;
      curve.getPointAt(h,o);curve.getTangentAt(h,t);
      b.crossVectors(t,n).normalize();n.crossVectors(b,t);
      const a=h*two*turns+.89*idx;
      const size=r*(loose?1-.23*h:.12+.88*Math.min(h*5.47,1));
      const cross=.46-.1*cos(h*PI);
      for(let i=0;i<3;i++){
        const q=a+i*two/3;
        strands[i].push(o.clone().addScaledVector(n,cos(q*2-.39)*size*cross).addScaledVector(b,sin(q)*size*.61).toArray());
      }
    }
    for(let i=0;i<3;i++){
      const hair=colours[(i+idx)%5];
      sweep(part,hair,strands[i],r*.566,r*.514,{up,root:loose?.91:.11,tip:loose?.64:.77,
        taper:4.9,sections:8,steps:count,type:1});
    }
  }
  function clasp(path,t,r){
    const curve=new T.CatmullRomCurve3(path.map(p=>v(...p)));
    for(const [j,c] of ['#b56b27',gold,cream,'#f9a524',gold,'#aa5414'].entries()){
      const u=t+(j-2.5)*.011;
      const pos=curve.getPointAt(u),toward=curve.getTangentAt(u);
      const band=new T.TorusGeometry(r,.76,6,16);
      band.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,0,1),toward));
      part(band,c,...pos.toArray());
    }
  }
  // Graduated silver at the temples. The left side is swept up first
  // and tucked into the opposing plait across the crown.
  for(const side of [-1,1])for(let i=0;i<9;i++){
    const a0=[1.99,1.78,1.49,1.09,.83,.56,.25,-.041,-.33][i];
    const y0=[13.8,23,30.6,36,42,47,50.8,52.6,56.7][i];
    const a1=3.78-.253*i;
    const path=Array.from({length:24},(_,j)=>{
      const t=j/23,a=side*(a0+(a1-a0)*Math.pow(t,.95));
      const k=sat(t*6);
      const y=Math.min(68.8,y0+(53.48-y0+i*1.88)*t+(-6.9+i*1.71)*sin(t*PI)+.79*sin(t*PI*2));
      const pt=silver(y,a,-.64+3.79*k+3.4*t);
      pt[0]-=18.4*t*t*t;
      pt[1]+=k*(i>4?(i-4)*.67:0)+t**3*4;
      return pt;
    });
    const up=[cos(a0),.2+.061*i,side*sin(a0)];
    const r=2.96+.128*i;
    plait(path,up,r,3.7+i*.097,i);
    if(i===5&&side===1||i===4&&side===-1)clasp(path,.56,r*.99);
    // Short wisps break up the line of the part without opaque hair cards.
    for(let j=0;j<3;j++){
      const start=silver(y0+.78*j-1.11,side*(a0+.03*j-.026),-.26);
      const strand=[start,...path.slice(1,7).map(([x,y,z],k)=>[x+1.52*cos(a0),y+1.69*j-1.77+.61*sin(k),z+1.28*side*sin(a0)])];
      sweep(part,colours[(j+i)%5],strand,.38,.39,{up,root:.21,steps:8,sections:5,type:1});
    }
  }
  oval('#463b4b',-28,71,0,27,20,24,.41);
  for(let i=0;i<10;i++){
    const a=i*two/10;
    const path=Array.from({length:14},(_,j)=>{
      const t=j/13,b=a+3.44*t,k=sin(t*PI);
      const w=10+19.4*Math.pow(k,.71)+1.3*sin(a*2.2);
      return [-17-14*t+cos(b)*w,50.5+42*t-.22*cos(b)*w,sin(b)*.94*w];
    });
    plait(path,[cos(a),-.14,sin(a)],6.7,4.24,i+1,true);
  }
  const crown=[[12,68,8],[-3,81,10],[-18,92,11],[-37,92,5],[-49,78,-3],[-43,60,-12]];
  plait(crown,[0,.7,1],6.5,4.48,2,true);
  plait([[-19,88,-8],[-26,93,0],[-40,92,11],[-52,78,18],[-40,58,13]],[0,1,0],6.4,2.62,1,true);
  clasp(crown,.243,6.38);
  // The tail hangs over the left shoulder and settles with the turn.
  for(let i=0;i<2;i++){
    const path=[[-26,43,-12],[-24,26,-17],[-18,15,-21],[-10-i*4,5,-24.3-i],
      [2-i*4,-7,-26.5-i*3],[15-i*4,-17,-27.8-i*5],[26-i*6,-25-i*6,-27-i*4],[30-i*7,-33-i*6,-26-i*4]];
    plait(path,[0,0,-1],i?2.14:3.28,6.48,i+2,true);
    clasp(path,.932,i?1.93:2.86);
    const [x,y,z]=path[7];
    sweep(part,'#bcb1bf',[path[6],path[7],[x+1.5,y-4,z+.48],[x+2.1,y-8,z+1.82]],i?1.78:2.45,1.81,{root:1});
  }
}

// Frames, hinges and the curved lenses follow the same measured rim.
// The bridge height and top corners vary independently of eye size.
function eyewear({id},{part,line,oval},rig){
  // half width, half height, roundness, drop, outer lift, top flare,
  // rim weight, frame, temples, glint
  const [w,h,round,drop,tilt,wing,r,frame,arm,glint]={
    sid:[10.55,6.94,.46,.87,.21,.53,.89,'#963e0c','#742709','#ffbe5b'],
    ada:[10.7,9.9,.94,.3,.43,.21,1.31,'#102858','#132352','#268abe'],
    vera:[10.18,6.86,.74,1.85,2.18,4.5,1.05,'#150f20','#161322','#7691bc'],
    pat:[10.01,5.19,.61,7.05,.09,.14,.77,'#761f23','#6d1822','#cf755e'],
    len:[9.53,5.25,.78,6.97,.31,.14,.53,'#d88f2c','#744532','#ffda85'],
    gauge:[8.21,6.74,.94,2.63,.25,0,.47,'#d88f2c','#813f22','#f3ce88'],
    stan:[11.1,8.2,.94,2.81,.82,.24,.61,'#5e331f','#774430','#e7ae69'],
    dino:[10.31,6.53,.59,2.17,1.73,1.25,.69,'#d88f2c','#af4414','#ffd56a'],
    steady_eddie:[10.69,8.67,.88,.56,1.16,.82,1.03,'#371922','#341725','#b97538'],
    dot:[10.12,9.29,.99,1.45,.98,.2,.64,gold,'#d88f2c','#ffe699']
  }[id];
  const centre=rig.eyeY-drop;
  function point(a,s,scale=1,d=0){
    const u=powCos(cos(a),round),q=powCos(sin(a),round);
    const flare=wing*Math.max(0,u)*Math.max(0,.43+.57*q)**1.84;
    const z=12.37+scale*(w*u+flare);
    const arch=id==='dino'?2.21*smooth((q+.07)/.83):0;
    // A little clearance where the inside corner meets Sid's nose.
    const lift=id==='sid'?1.51*(1-smooth((z-5)/6))*smooth((-.19-q)/.55):0;
    return [33.66+.25*drop-.298*z+d+1.19*(1-scale*scale)+lift,centre+scale*(h*q+tilt*u+flare+arch),s*z];
  }
  for(const sign of [1,-1]){
    const rim=(t,d=0,k=1)=>point(t*two,sign,k,d);
    if(id==='sid'){
      const path=new T.CatmullRomCurve3(arc(36,t=>v(...rim(t))).slice(0,-1),true);
      const shape=new T.TubeGeometry(path,98,r,9,true);
      const finish=new T.BufferAttribute(new Float32Array(shape.attributes.position.count*3),3);
      for(let i=0;i<finish.count;i++)finish.setZ(i,2.095);
      shape.setAttribute('finish',finish);
      part(shape,frame);
    }else line(frame,r,...arc(28,t=>rim(t)));
    const winged=id==='vera'||id==='steady_eddie'||id==='pat'||id==='dino';
    if(winged){
      line(frame,r*1.09,...arc(13,t=>rim(.034+.414*t,.08,1+.092*(1-t))));
      line(glint,r*.19,...arc(7,t=>rim(.18+.2*t,r*1.19,1.03)));
    }else line(glint,r*.31,...arc(7,t=>rim(.09+.205*t,r*.93)));
    const anchor=rim(.056,.03,winged?1.062:1.01);
    const [x,y,z]=anchor;
    const end=[x-4,y+.88,z+1.3*sign];
    line(arm,r*.97,anchor,end,[12,33.4,sign*28.7],[2,34.28,sign*29.73],[-3.61,33.07,sign*27.72],[-7.43,30.1,sign*26.39],[-7.92,25.1,sign*23.82]);
    oval(frame,x,y,z,1.71*r,1.35*r,1.46*r);
    oval(gold,x+r*1.34,y,z+sign*r*.81,r*.5,r*.53,r*.62);
    if(winged)oval(glint,x+r*.93,y+r*.96,z-sign*1.13*r,r*.48,r*.29,r*.74);
  }
  const bridge=frame===gold||r<.8?gold:arm;
  const start=point(PI*.91,-1);
  line(bridge,r*1.05,start,[34.67+.24*drop,centre+2.74,0],point(PI*.91,1));
  const geo=new T.BufferGeometry(),pos=[],index=[],uv=[];
  for(const side of [-1,1])for(let j=0;j<=6;j++)for(let i=0;i<=36;i++){
    const k=pos.length/3,r=j/6,a=i*two/36;
    pos.push(...point(a,side,r));uv.push(r*cos(a)*side,r*sin(a));
    if(i&&j){
      if(side<0)index.push(k-38,k-1,k,k-38,k,k-37);
      else index.push(k-38,k,k-1,k-38,k-37,k);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);geo.computeVertexNormals();
  const lens=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{amber:{value:id==='dino'?1:0}},
    vertexShader:`
      varying vec2 q;
      varying vec3 refl;
      void main(){
        q=uv;
        vec4 p=modelViewMatrix*vec4(position,1.);
        refl=reflect(normalize(p.xyz),normalize(normalMatrix*normal));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float amber;
      varying vec2 q;
      varying vec3 refl;
      void main(){
        float d=length(q);
        float upper=smoothstep(-.19,.86,q.y);
        float soft=smoothstep(.51,.99,d);
        float gap=abs(refl.y+.2*refl.x-.29);
        float bar=(1.-smoothstep(.014,.044,gap))*(.35+.65*upper);
        float strip=1.-smoothstep(.04,.12,abs(refl.x+.62*refl.y+.58));
        vec3 tint=mix(vec3(.17,.117,.22),vec3(.62,.89,1.),upper+.1);
        vec3 glow=vec3(.99,.92,.72)*bar+vec3(.44,.54,.84)*strip;
        tint=mix(tint,vec3(.88,.124,.012),amber);
        float alpha=.032+.057*upper+.041*soft+.109*bar+.078*strip;
        if(amber>.5){
          // The brow shades the centre of Dino's amber lenses. Leave
          // the brighter bar reflection near the rim as he looks down.
          float edge=smoothstep(.46,.93,d);
          glow*=.1+.9*edge;
          alpha=(alpha+.115+.063*upper+.153*soft)*(.58+.42*edge);
        }
        gl_FragColor=vec4(tint+glow,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  lens.forceSinglePass=true;
  const panes=new T.Mesh(geo,lens);
  rig.face.parent.add(panes);
}

// A rounded beard follows Sid's chin into the throat. The high sides
// reach the hinges of the glasses but leave the entire crown bare.
function copperWhiskers(part,rig){
  const profiles=[
    [[28,8,0],[28,6.8,5],[26,9.7,9.1],[24,16.2,12.8],[20,19.3,20],[14,22,23],[11,30,24.5],[7,32,25.8],[5,32,25]],
    [[33.2,6.62,0],[32.1,5.37,5],[30.4,7.1,9.7],[28.2,13.97,13.4],[24,16,20],[19,20,23.5],[14,26,26.4],[9,29,27.2],[4,30,26.4]],
    [[34.91,1.54,0],[34.3,1.43,6],[32.32,2.98,11.6],[29.32,8.74,16],[25,12,20],[20,15,24.2],[14,21,27],[8,25,27.4],[3,26,26.4]],
    [[34.16,-4.22,0],[33.32,-4.14,6],[31.39,-2.6,11.7],[28.37,2.77,16.6],[24,6.4,21],[19.5,10.4,24.4],[13,14,26],[8,17,26.8],[2,22,25]],
    [[31.2,-8.91,0],[30.29,-8.2,6],[28.07,-6.62,12],[24.6,-3.11,16.3],[21,1,20],[16,5,22.4],[11,8.1,23.1],[6,11,22.9],[2,17,22.8]],
    [[23.13,-11.12,0],[22.85,-10.55,5.9],[21.03,-8.61,10],[18,-5.47,14],[15,-1,16.4],[11,2,18.2],[7,5,19],[4,9,19],[1,15,19]],
    [[11,-8,0],[11,-7,4],[11,-5.12,7],[10,-3.95,10],[8,0,13],[7,3,15],[5,7,16],[3,11,16],[1,14,16]]
  ].map(row=>new T.CatmullRomCurve3(row.map(([x,y,z])=>v(x,y,z))));
  const count=112;
  const sections=arc(count,u=>{
    const a=2*u-1;
    return new T.CatmullRomCurve3(profiles.map(curve=>{
      const p=curve.getPoint(Math.abs(a));
      p.z*=Math.sign(a);
      return p;
    }));
  });
  const tuft=(i,t,offset=0)=>{
    const a=2*i/count-1,pt=sections[i].getPoint(t);
    const curl=sin(79*a+1.6*sin(11*t)+1.4*a)+.63*sin(128*a-17*t)+.4*cos(172*a+32*t);
    // Seat the short temple growth against the measured cheeks.
    // Let the outer edge disappear into the skin just before the ear.
    const edge=smooth((1-Math.abs(a))/.132);
    const temple=smooth((Math.abs(a)-.27)/.29)*edge;
    pt.y+=temple*(2.24-2.2*smooth(t*1.91)+.32*curl);
    pt.x+=temple*.27*curl;
    const q=Math.atan2(pt.z,pt.x+1.6),d=Math.hypot(pt.x+1.6,pt.z);
    const pad=1.53*smooth(t/.26)-.81*(1-smooth(t/.17))-.31*t;
    const fit=smooth((Math.abs(a)-.29)/.21)*smooth((pt.y-4)/6);
    if(fit){
      const depth=(Math.max(d,rig.radius(q,pt.y)+pad)-d)*fit;
      pt.x+=cos(q)*depth;pt.z+=sin(q)*depth;
    }
    const r=(offset+.16*curl)*edge*sin(PI*t)-2.2*(1-edge);
    const s=.79+.084*curl+.18*sin(5*t+.7)+.071*cos(29*a-3*t)-.16*temple;
    return [pt.x+r*cos(a*1.39),pt.y-r*smooth((t-.26)/.43),pt.z+r*sin(a*1.39),a,t,2.011,s];
  };
  sheet(part,'#9c3605',count,30,(_,t,i)=>tuft(i,t),true,false);
  // Uneven wisps catch the light along the turn of the cheek and chin.
  for(let j=0;j<110;j++){
    const i=8+(j*47)%97,a=2*i/count-1;
    const t=.018+(.57-.21*smooth((Math.abs(a)-.29)/.26))*((j*.61804)%1);
    const tip=.123+.047*cos(2.97*j),c=['#9e3908','#bd4907','#d86a1c','#9c3806','#b54708'][j%5];
    const hairs=arc(5,u=>{
      const [x,y,z]=tuft(i,t+(.21+.064*sin(j*4))*u,-.44+1.14*sin(PI*u));
      return [x,y,z+.59*sin(6.8*u+3*j)];
    });
    sweep(part,c,hairs,tip+.041,tip,{up:[1,.16,a*2],steps:6,sections:5,type:1.11});
  }
  for(const sign of [-1,1]){
    // The upper lip stays underneath the curls. Each tip turns back
    // on itself in front of the cheek without touching the lens.
    const turn=[
      [30.2,17.86,-1.2,1.17,1.47],[31.42,18.02,1.9,2.28,2.38],
      [31.61,18.29,5.64,2.95,3.12],[30.42,16.85,10.09,2.83,3.42],
      [28.24,14.46,15.01,2.89,3.33],[25.52,14.1,19.79,2.56,3.03],
      [24.06,15.51,23.85,2.27,2.63],[23.7,18.13,25.72,1.85,2.04],
      [23.92,20.74,25.87,1.31,1.34],[24.29,22.09,24.8,.62,.7],
      [24.72,22.61,23.34,.08,.07]
    ].map(([x,y,z,w,d])=>[x,y+.34*sign*smooth((z-12)/13),sign*z,w,d]);
    // Parallel-transport the flyaway strands around the handlebar.
    // Both ends sit inside the curve, including on a reverse angle.
    plume((g,c)=>{
      part(g,c);
      const {position,normal}=g.attributes;
      for(let j=0;j<11;j++){
        const col=1+Math.round(j*1.44),rows=position.count/33-1;
        const path=arc(17,t=>{
          const frac=.037+.38*sin(2.53*j)**2+t*(.46+.086*cos(j*3.11));
          const i=Math.round(rows*frac)*33+col,pt=v().fromBufferAttribute(position,i);
          const rise=-.24+(.43+.12*sin(j*1.91))*sin(PI*t)+.091*sin(j*2+12*t);
          return pt.addScaledVector(v().fromBufferAttribute(normal,i),rise).toArray();
        });
        const shade=['#9a3808','#bf4609','#da671c','#922f06','#bc3f04'][j%5];
        sweep(part,shade,path,.1,.081,{up:[1,0,0],steps:19,sections:4,type:1.19});
      }
    },'#aa3f05',turn,[1,0,0],32,2.019);
  }
}

export function groom(p,parts,rig){
  const {hair,trim,id,has}=p;
  const {part,oval,loop,line}=parts;
  const lock=(...args)=>sweep(part,...args);
  const low=tint(hair,.46),lit=tint(hair,1.28);
  const isCap=['len','big_dave','brock'].includes(id);
  const bald=has('bald')||id==='gauge'||id==='alf';
  const dot=id==='dot';
  if(id==='nervy_nigel'){
    // A single caught bead at the temple, as on the illustrated card.
    const x=rig.surface(30,-21,18);
    const drop=new T.SphereGeometry(1,16,12),pos=drop.attributes.position;
    for(let j=0;j<pos.count;j++){
      const y=pos.getY(j),r=.98-.57*y;
      pos.setXYZ(j,r*1.24*pos.getX(j),y*3.98,r*1.73*pos.getZ(j));
    }
    drop.computeVertexNormals();
    part(drop,'#89c8d6',x+.41,30.5,-21,0,.71);
    oval('#f3ffff',x+1.22,29.2,-21.94,.61,.96,.51);
  }
  if(p.specs)eyewear(p,parts,rig);
  if(id==='riff')return roadie(p,parts,rig,{sheet,plume,comb,sweep});
  if(id==='sid')return copperWhiskers(part,rig);
  const dyed=id==='kit'||id==='zap';
  const dangling=has('hoops')||['pub_shark','sal','ice'].includes(id);
  for(const side of [-1,1]){
    if(dangling||dot||id==='ida'||id==='pearl'){
      const m=id==='pub_shark'?'#cbd3da':gold;
      line(m,.69,[.5,18,side*28.71],[-1.2,16.33,side*29.33],[-4,16,side*30.58]);
      if(id==='pub_shark'){
        const silver='#e8e7ee',angle=1.09*side;
        oval(m,-.3,17,side*31,1.98,2.1,2.62,0,-.33*side);
        loop('#555668',.4,9,side*33,7.88,1.29,angle);
        loop(silver,1.01,9,side*33.34,7.88,1.14,angle);
        loop('#fbfaff',1.61,9,side*33.63,7.61,.46,angle);
        continue;
      }
      if(dot){
        loop(gold,-3.5,11,side*30.75,4.15,.84,-.46*side);
        loop(cream,-3.35,11,side*30.9,3.13,.39,-.46*side);
        oval('#8f5123',-3.5,11,side*30.75,3.32,3.72,1.47,0,-.46*side);
        oval(gold,-2.3,11,side*31,2.94,3.26,1.3,0,-.46*side);
      }
      if(id==='sal'||id==='pearl'){
        const sal=id==='sal',r=sal?8.77:5.24,tilt=(sal?-.37:-.31)*side;
        loop(gold,-3.71,16.2-r,side*31.43,r,sal?1.29:1.05,tilt);
        loop(pale(gold,.62),-3.4,16.2-r,side*31.57,r+.49,.29,tilt);
      }else if(dangling){
        loop(m,-4,10,side*30,6.6,.73,-.31*side);
        loop(pale(m,.5),-4,10,side*30,6.39,.28,-.31*side);
      }
      oval(m,-4,16,side*30.6,1.8,2,1.64);
      if(dot||id==='ida'||id==='sal'){
        oval(m,-3.5,13.4,side*30.3,2.35,3.37,2.5);
        oval(cream,-2.4,14.2,side*32,1.06,1.49,1.08);
      }
    }
  }
  // The hairline grows directly from the fitted head. The margin at
  // the temple eases into the nape and leaves the ear uncovered.
  if(!bald){
    const tight=isCap||id==='ice'||has('crop')||has('turban')||has('braids')||id==='kit'||id==='zap'||id==='vito';
    const short=tight||id==='rory'||has('pony')||id==='ida';
    const rolled=id==='sal'||id==='chip';
    const parting=['silk','reg','treble_hunter','lex','dino','nervy_nigel'].includes(id)?3.9:0;
    const hairline=a=>{
      const side=Math.acos(cos(a));
      const corner=(2.1+parting)*Math.exp(-(((side-.59)/.29)**2));
      const point=(rolled?-2:dyed?4.6:8.2)*Math.exp(-(((side-1.138)/.142)**2));
      const shape=53.4+1.64*sin(3*a+.17)+.74*sin(8*a)+.44*sin(18*a);
      return shape+corner-point-18.7*smooth((side-.69)/.46)-20*smooth((side-1.48)/1.24);
    };
    const at=(a,y,e,extra=0)=>{
      const dome=smooth((y-58)/10),cap=Math.sqrt(Math.max(.00001,1-((y-38)/35)**2));
      const root=smooth((y-e)/3.54),lift=smooth((y-e)/18);
      const rear=Math.max(0,-cos(a)),wave=.47*sin(9*a+.23*y)+.36*cos(6*a+.13*y);
      const radius=Math.min(34,rig.radius(a,y))-.42+root*1.36;
      let d=mix(radius,30*cap,dome)+extra+cap*lift*(short?.39:1.5+3.76*rear*rear+wave);
      if(id==='chip')d*=1-.22*smooth((y-42)/16);
      return [mix(-1.6,-3.1,dome)+cos(a)*d,y,sin(a)*d];
    };
    const colour=id==='frank'?'#713916':id==='nervy_nigel'?'#702407':id==='treble_hunter'?'#4c4144':
      id==='steady_eddie'?'#844214':id==='pat'?'#755f5c':id==='ice'?'#150f18':id==='dino'?'#665667':id==='chip'?'#25120e':id==='sal'?'#924519':
      id==='rory'?'#542314':id==='flash'?'#440916':
      id==='rhea'?'#45121a':dot?'#484053':id==='vito'?'#241426':dyed?'#594036':tint(hair,short?.46:.59);
    sheet(part,colour,96,19,(t,u)=>{
      const a=two*t,forehead=Math.max(0,cos(a));
      if(dot){
        const base=11.82+12.15*(1+cos(a))+17.7*forehead+.53*sin(13*a);
        return [...silver(mix(base,70.99,u),a,.09+1.57*Math.min(1,u*12)),4*t,u,2];
      }
      const e=hairline(a),y=mix(e,72.994,sin(PI*.5*u**1.37));
      const grain=4*t-.58*sin(a)*u;
      if(dyed)return [...at(a,y,e),grain,u,2.06,1.21-.86*smooth(u*1.53)];
      return [...at(a,y,e),grain,u,2,.84+.11*sin(9*a+6*u)];
    });
    if(id==='ice')for(const sign of [-1,1])for(let j=0;j<8;j++){
      // Comb the roots up to the ties. Use the same scalp fit as the
      // hairline, so the front remains closed on a low throwing lens.
      const a=sign*(.026+.156*j),edge=hairline(a)-1.07-.63*sin(j*7.86+sign);
      const path=arc(6,t=>{
        const h=sin(PI*t)**.64,b=mix(a,sign*1.89,t**(1.42+.87*(1-j/7)));
        const y=mix(edge,56,t)+(16.2-j*1.18)*sin(PI*t);
        const x=at(b,y,hairline(b),.67*h-.32*(1-h));
        return [...x,.45+h*4.65,.15+h*1.44];
      });
      plume(part,j%3?'#190d1a':'#211322',path,[cos(a),.51,sin(a)],7,.79);
    }
    // Fine swept edges just ahead of the two gathered rows.
    if(id==='ice')for(const sign of [-1,1])for(let j=0;j<8;j++){
      const a=sign*(.092+.129*j+.021*cos(7*j+sign));
      const lift=.59+.32*sin(17*j+sign);
      const path=arc(5,t=>{
        const b=a+sign*(.153*t+.031*sin(4.2*t));
        const y=hairline(b)-lift*(1-t)+6.54*t*t+.74*sin(PI*t);
        return at(b,y,hairline(b),.61*sin(PI*t)-.17);
      });
      lock(j%3?colour:hair,path,.23+.119*sin(2.38*j),.127,
        {up:[cos(a),0,sin(a)],root:.06,taper:1.07,steps:6,sections:5});
    }
    if(!dot&&!dyed&&!isCap&&!rolled&&!has('turban'))for(const sign of [-1,1]){
      for(let j=0;j<13;j++){
        const a=sign*(.69+.052*j+.023*sin(17*j)),b=hairline(a);
        const path=arc(4,u=>{
          const t=a+sign*u*(.17+.042*sin(5*j));
          return at(t,b-1.62+(9.5+1.82*cos(j*8))*u,hairline(t),.38*sin(u*PI)-2*u**4);
        });
        lock(j%4?colour:hair,path,.67+.35*sin(.74*j),.33,
          {up:[cos(a),0,sin(a)],root:.034,taper:1.17,steps:6,sections:5});
      }
    }
  }
  if(id==='alf')feather(parts);
  else if(dot)braids(parts);
  else if(id==='ida')medalRoll(parts);
  else if(id==='nora'){
    // Close-cut velvet coils. Their bases meet on the measured scalp,
    // including the change of radius over the occipital ridge.
    const colours=['#793d82','#a35f97','#99489c','#77336d','#c37bbd'];
    const edge=a=>31.5+12*cos(a)+8*Math.max(0,cos(a))+1.76*sin(4*a);
    const centre=(a,y)=>{
      const d=Math.sqrt(Math.max(0,1-((y-38)/35)**2));
      const r=mix(Math.min(34,rig.radius(a,y))+1.41,31*d,smooth((y-54)/13));
      const x=mix(-1.6,-3,smooth((y-53)/13));
      return v(x+cos(a)*r,y,sin(a)*r);
    };
    sheet(part,'#833d82',78,17,(u,t)=>{
      const a=u*two,y=mix(edge(a),72.98,sin(PI*t*.5));
      const q=centre(a,y);
      return [q.x,q.y,q.z,5*u,t,1.4];
    });
    for(let j=0;j<771;j++){
      const a=j*2.39996+.027*sin(6.97*j),r=cos(a),z=sin(a);
      const y=72.96-(j+.37)*54/771,b=edge(a);
      if(y<b)continue;
      const f=smooth((y-b+2.54)/9.43),h=(y-37)/36;
      const size=(1.51+.88*f)*(.9+.18*cos(51*j));
      const up=Math.sqrt(1-h*h);
      const origin=centre(a,y);
      const dir=v(r*up,h,z*up),lat=v(-z,0,r),rise=v().crossVectors(lat,dir);
      const phase=8.21*j;
      sheet(part,colours[j%5],7,4,(u,t)=>{
        const d=PI*(.75*t-.25),q=two*u+phase-1.03*t;
        const ring=cos(d)*(1.06+.11*sin(3*q+phase));
        const x=ring*cos(q),y=ring*sin(q),k=.86*sin(d)+.207*x+.079*cos(q*2);
        const p=origin.clone().addScaledVector(dir,k*size).addScaledVector(lat,x*size).addScaledVector(rise,y*size);
        return [p.x,p.y,p.z,u,t,1.4,.76+.27*k];
      });
    }
    loop(gold,32.09,18.9,-5.02,1.32,.32,.72);
    for(let i=0;i<4;i++)oval(i%2?cream:gold,-4.03-i*.58,17.36+i*2.31,31.51+.23*i,1.17,1.03,1.76);
  }else if(id==='tess'){
    // Dark plum pixie. Cut the left temple close and carry the angular
    // fringe to a low point on the opposite side of the face.
    const crop=(c,...path)=>plume(part,c,path,[.91,.67,.13]);
    crop(low,[20,49,-14,1,1],[23,59,-10,8,5],[14,68,2,14,9],[0,69,16,15,9],[-17,59,22,12,6],[-24,42,21,.1,.1]);
    crop(hair,[20,49,-17,1,1],[22,59,-13,8,7],[7,63,-17,11,7],[-11,60,-22,11,7],[-22,49,-21,9,5],[-28,36,-16,.1,.1]);
    crop(hair,[20,47,-13,1,1],[29,55,-9,6,4],[30,56,3,8,6],[27,49,17,9,6],[21,44,25,7,5],[14,31,27,.06,.05]);
    crop('#922752',[23,51,-14,1,.7],[28,57,-8,5,4],[33,54,3,6,4],[31,47,13,5,4],[26,37,19,.06,.08]);
    crop(hair,[22,46,-13,2,1],[26,61,-8,6,5],[22,67,2,12,7],[18,60,22,11,6],[8,47,29,9,5],[2,37,29,.1,.1]);
    crop(lit,[19,55,-16,1,1],[23,67,-3,5,4],[18,71,12,7,5],[6,64,24,6,4],[2,53,32,.1,.08]);
    crop(hair,[20,49,-16,1,1],[27,55,-11,6,4],[32,52,-4,5,3],[31,43,3,.15,.06]);
    crop('#b63a57',[22,56,-8,1,.61],[28,64,-1,3,2],[28,64,10,4,3],[24,59,21,3,2],[18,52,29,.07,.07]);
    crop(lit,[22,56,-16,2,1],[23,57,-20,5,3],[11,53,-27,7,4],[1,45,-30,.06,.06]);
    crop(hair,[14,48,-16,1,1],[17,50,-23,6,4],[12,43,-27,6,4],[10,35,-27,.05,.05]);
    crop(lit,[6,65,-15,1,.7],[10,71,-4,4,3],[6,76,9,3.5,2.6],[-3,79,19,.07,.07]);
    crop(hair,[12,57,8,2,1],[5,62,24,8,5],[-7,56,29,10,5],[-16,40,27,.1,.08]);
  }
  if(id==='sal')return champagne(parts);
  if(id==='chip')return takeaway(parts);
  if(id==='rory')return ricochet(parts,rig);
  if(id==='flash')return redQuiff(parts,rig);
  waves(p,parts);
  if(dyed)crest(p,parts,rig);
  tresses(p,parts);
  if(has('afro')||id==='ice'||has('curls'))curls(p,parts);
  if(has('pony')||has('braids'))gather(p,parts);
  if(isCap||has('turban'))hat(p,parts);
  facialHair(p,parts,rig);
  if(has('bow')||has('band')||has('mask')||id==='ice')ribbon(p,parts);
  if(has('cans')){
    const band=[[0,28,36],[-1,50,41],[-3,76,41],[-7,90,29],[-7,95,0],
      [-7,90,-29],[-3,76,-41],[-1,50,-41],[0,28,-36]];
    line(black,3.06,...band);
    line('#94795f',.74,...band.map(([x,y,z])=>[x+2.63,y+.7,z]));
    for(const side of [1,-1]){
      oval(ink,-1,25,side*33,12,16,8);
      oval('#594038',-1,25,side*39,9,13,3);
      oval('#17151e',-1,25,side*41,7.8,11,3);
      oval(trim,-1,25,side*43,2.1,5,1.4);
      line('#846554',1.28,[3,26,side*42],[5,36,side*41],[2,43,side*39],[-1,47,side*40]);
    }
    line(black,1.5,[3,20,36],[19,14,32],[33,10,20]);
    oval(black,33,10,20,5,4,5);
  }
}
