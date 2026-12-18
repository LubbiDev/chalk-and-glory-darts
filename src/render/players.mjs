// A joint is one draw, including jewellery, tailoring and hair. Each
// performer has a single skeleton for the entrance and the live side view.
// +X is down the throwing lane, +Y up, +Z the throwing shoulder.
import * as T from '../../vendor/three/three.module.min.mjs?v=176';

import { delivery,exchange,releasePlan,relaxWrist } from './stroke.mjs?v=176';
import { stanceFor,preparation,liftArcFor } from '../game/gestures.mjs?v=176';
import { throwCycle } from '../game/throw-cycle.mjs?v=176';
import { bedToXY } from '../engine.mjs?v=176';
import { boardFace,bullHeight,boardUnit } from './lane-flight.mjs?v=176';
import { reviewClock, REVERSE_TO_MICK } from '../game/film.mjs?v=176';
import { houseLights } from '../game/houses.mjs?v=176';
import { actionFor,rivalLaunch } from '../game/actions.mjs?v=176';
import { respect,turnToMick } from './respect.mjs?v=176';
import { reaction } from './reactions.mjs?v=176';
import { exchangeEnds,changeLens } from './changeover.mjs?v=176';
import { introduction,entranceGrip } from './entrances.mjs?v=176';
import { walkOn } from './walk-on.mjs?v=176';
import { stageKit } from './props.mjs?v=176';
import { matchDart,visitDart } from './kit.mjs?v=176';
import { runway } from './runway.mjs?v=176';
import { decider,filmAngle } from './decider.mjs?v=176';
import { reflectedBaize } from './baize.mjs?v=176';
import { beam } from './atmosphere.mjs?v=176';
import { modelFace } from './face.mjs?v=176';
import { posture } from './posture.mjs?v=176';
import { fitFor } from './fit.mjs?v=176';
import { tailored,printShirt } from './jersey.mjs?v=176';
import { armSurface } from './limbs.mjs?v=176';
import { fingers,seat,pitch,steel,releaseHand } from './hand.mjs?v=176';
import { attachKeepsake, palmAt } from './keepsakes.mjs?v=176';
import { shirtFinish,tailoringFinish } from './textiles.mjs?v=176';
import { groom,hairFinish } from './groom.mjs?v=176';

const pi=Math.PI,rad=pi/180,gold='#ffb733',cream='#fff1d3',black='#160f20',ink='#131927';
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=t=>{const v=clamp(t);return v*v*(3-2*v);};
const tint=(color,k)=>new T.Color(color).multiplyScalar(k);
const v=(x,y,z)=>new T.Vector3(x,y,z);
// The film's projectile follows the scripted landing, which may be a
// miss. The player sees the chosen bed until the point is in the board.
// Use the live camera's reading times, independent of the arm handover.
const centre=()=>.5;
function filmSight({darts,throws,travel}){
  const i=Math.max(0,throws.findLastIndex(d=>d.t>=0));
  const shot=throws[i],seconds=shot.t<0?Infinity:shot.t-travel;
  const aimed=bedToXY(darts[i].aimed.code,{rng:centre});
  const sight={...aimed,seconds,chin:aimed};
  if(shot.t<0||seconds<=.052)return sight;
  const dart=darts[i];
  if(dart.bed.code!==dart.aimed.code)sight.cue=darts[i+1]?'wire':'left';
  else if(!dart.left)sight.cue='score';
  const spot=smooth((seconds-.052)/.07);
  sight.x+=(shot.sight.x-sight.x)*spot;
  sight.y+=(shot.sight.y-sight.y)*spot;
  if(seconds>.154&&darts[i+1]){
    const next=bedToXY(darts[i+1].aimed.code,{rng:centre});
    const eyes=smooth((seconds-.154)/.097),head=smooth((seconds-.167)/.217);
    sight.x+=(next.x-sight.x)*eyes;
    sight.y+=(next.y-sight.y)*eyes;
    aimed.x+=(next.x-aimed.x)*head;
    aimed.y+=(next.y-aimed.y)*head;
  }
  return sight;
}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);parent.add(g);
  return g;
}

export function finishShader(shader){
  shader.uniforms.second=this.userData.second||{value:-1};
  shader.uniforms.tailSway={value:this.userData.tailSway||new T.Vector3()};
  shader.uniforms.beardDrop=this.userData.beardDrop||{value:0};
  shader.vertexShader='uniform float beardDrop; uniform vec3 tailSway; attribute vec3 finish; varying vec3 stroke; varying vec3 objectPt;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    stroke=finish;
    if(finish.z>11.5&&finish.z<13.5){
      float w=finish.y*finish.y;
      transformed+=tailSway*w*(.76+.24*sin(7.*finish.y));
      stroke.z=finish.z>12.5?1.:3.;
    }
    if(beardDrop!=0.){
      float chin=(1.-smoothstep(5.,13.,position.y))*smoothstep(5.,19.,position.x);
      float shift=beardDrop*chin*(1.-smoothstep(9.,22.,abs(position.z)));
      transformed.xy-=vec2(.17,1.)*shift;
    }
    objectPt=position;
  `);
  shader.fragmentShader='uniform float second; varying vec3 stroke; varying vec3 objectPt;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    // The shoulders, badges and cuffs all live in the same draw. Negative
    // material indices keep them outside the printed regions of the atlas.
    float cont = clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    vec3 n = normalize(normal);
    float rim = pow(1.0-cont,2.3);
    vec3 edge=mix(vec3(.04,.24,.39),vec3(.5,.186,.053),smoothstep(-.3,.11,n.x));
    vec3 p=objectPt;
    // Everywhere on the rig, a fibre narrower than the screen sample
    // blends into the larger plane. Keeps moving forearms and collars
    // clear in the long lens without losing grain on an insert.
    float tooth=fract(sin(dot(floor(p*1.91),vec3(7.2,16.7,42.31)))*1607.219);
    float footprint=max(length(dFdx(p)),length(dFdy(p)));
    float detail=1.-smoothstep(.24,.76,footprint);
    float dither=1.+detail*.055*(tooth-.5);
    float drag=sin(.52*p.y+1.64*p.x+.82*p.z+cos(p.x*.76+p.y*.33)*2.);
    float weave=sin(.192*p.y-.359*p.x+.68*p.z+drag*.38);
    float strokeLight=.961+.047*weave+(.012+detail*.022)*drag;
    float bands=smoothstep(-.07,.84,n.z+.34*n.y);
    bool bare=(stroke.z>=-2.5&&stroke.z< -1.5)||(stroke.z>4.5&&stroke.z<6.5);
    #ifdef RIVAL_DART
      // The board insert shares the same renderer and dart materials.
      outgoingLight*=mix(vec3(.64,.65,.814),vec3(1.065,1.02,1.),bands);
      outgoingLight*=dither*(.77+.23*smoothstep(.0,.61,cont));
      outgoingLight+=rim*max(0.,.54+.63*n.y)*edge;
    #else
      float keySide=smoothstep(-.22,.811,dot(n,vec3(-.513,.551,.658)));
      outgoingLight*=mix(vec3(.437,.387,.532),vec3(1.127,1.006,.971),.54*bands+.46*keySide);
      outgoingLight*=dither*(.77+.23*smoothstep(.0,.61,cont));
      // A narrow warm rim opposite the cool light from the gallery.
      // Skin has its own broader pigment-coloured response below.
      float softSide=smoothstep(.23,.821,abs(n.x))*max(.0,.79+.77*n.y);
      // The floor gives wool and denim a softer edge at the seat,
      // with the grain and pinstripes still visible at the ankle.
      if((stroke.z>19.5&&stroke.z<24.5)||abs(stroke.z+4.)<.05){
        softSide*=1.-.77*smoothstep(88.,119.,stroke.y);
      }
      // On dark printed cloth let a little white into the cool rim.
      // Keep the light's luminance, and the colours of the trim.
      vec3 coolEdge=vec3(.048,.177,1.066);
      if(stroke.z>7.5&&stroke.z<9.5){
        float dark=1.-smoothstep(.007,.067,dot(diffuseColor.rgb,vec3(.33,.59,.08)));
        coolEdge=mix(coolEdge,vec3(.214),.43*dark);
      }
      edge=mix(vec3(1.41,.481,.066),coolEdge,smoothstep(-.54,.31,n.x));
      outgoingLight+=rim*(.16+.84*rim)*softSide*edge*(bare ? .03 : .94);
    #endif
    outgoingLight=mix(outgoingLight,vec3(.014,.005,.019),.48*(1.-smoothstep(.056,.19,cont)));
    if(stroke.z< -9.5){
      // Enamel watch face. Print the minute track and hands directly
      // on the dial so they cannot detach when the wrist turns over.
      vec2 at=stroke.xy;
      float radius=length(at);
      float theta=atan(at.y,at.x);
      float aa=min(.13,fwidth(radius)*.65+.005);
      vec3 ivory=diffuseColor.rgb*(1.14-.49*smoothstep(.7,1.,radius));
      float tick=smoothstep(.72-aa,.72+aa,radius)*(1.-smoothstep(.904-aa,.904+aa,radius));
      tick*=smoothstep(.84,.977,cos(theta*12.));
      float seconds=smoothstep(.84,.896,radius)*smoothstep(.97,.99,cos(theta*60.));
      float sector=1.-smoothstep(.009,.009+aa,abs(radius-.94));
      vec3 enamel=mix(ivory,vec3(.014,.007,.021),max(tick,.72*seconds));
      vec2 h=vec2(-.826,.564);
      vec2 m=vec2(.631,.776);
      vec2 d=vec2(.24,-.971);
      float hour=length(at-h*clamp(dot(at,h),-.096,.52));
      float minute=length(at-m*clamp(dot(at,m),-.166,.74));
      float secondHand=length(at-d*clamp(dot(at,d),-.244,.81));
      float index=min(hour-.056,minute-.036);
      enamel=mix(enamel,vec3(.009,.009,.013),1.-smoothstep(-aa,aa,index));
      enamel=mix(enamel,vec3(.47,.033,.026),1.-smoothstep(.016-aa,.016+aa,secondHand));
      enamel=mix(enamel,vec3(.93,.52,.092),max(sector,1.-smoothstep(.069,.086+aa,radius)));
      float window=dot(at,vec2(.4,.63))+.8*n.y;
      float gloss=.19*smoothstep(.48,.61,window)+.13*(1.-smoothstep(.0,.046,abs(window-.393)));
      outgoingLight=enamel+gloss;
    }else if(stroke.z< -8.5){
      #ifdef RIVAL_DART
      // Both faces are printed into the surface. The folded edge turns
      // through the key light while the centre stays legible at distance.
      float label=step(stroke.z,-9.12);
      float bevel=step(stroke.z,-9.31);
      float softbox=pow(max(0.,dot(n,normalize(vec3(-.36,.72,.59)))),6.);
      float ridge=1.-smoothstep(.28,1.15,stroke.y);
      vec3 paper=diffuseColor.rgb*(.92+.24*cont+.18*n.y+.16*label);
      paper*=1.-ridge*.44;
      float gloss=1.-smoothstep(.1,1.4,abs(dot(stroke.xy,vec2(.45,.84))+8.9-2.*n.x));
      paper*=.92+.126*smoothstep(.3,4.5,stroke.y)+.094*gloss;
      paper*=1.+.012*detail*(tooth-.5);
      vec3 shine=vec3(.74,.85,1.)*(.034+.054*label)*softbox;
      outgoingLight=paper+shine+bevel*vec3(.19,.19,.16)*(.34+1.02*abs(n.y));
      #else
      // Dyed flight, graphite chevrons and two hot foil stripes.
      float u=-stroke.x,v=stroke.y;
      float w=max(.07,.68*fwidth(u));
      float cut=u-.39*v;
      float beam=1.-smoothstep(.17,.17+w,abs(cut-28.42));
      beam+=1.-smoothstep(.061,.061+w,abs(cut-27.74));
      float slash=smoothstep(.0,w,u-abs(v-3.15)*.88-23.12);
      float shade=1.-smoothstep(0.,w,u-abs(v-3.15)*.88-23.71);
      float edgeLine=smoothstep(5.21,5.48,v+.026*abs(u-27.));
      float tail=smoothstep(28.52,28.78,cut);
      float foil=pow(max(.0,cos(.51*n.x+.83*n.y-.12*n.z)),13.);
      vec3 vane=diffuseColor.rgb*(.7+.25*max(.0,n.y)+.3*cont)*(.91+tooth*.15);
      vane=mix(vane,vec3(.016,.022,.044)+.04*diffuseColor.rgb,max(.87*tail,edgeLine));
      vane+=.1*foil*vec3(.58,.72,.91);
      float centre=1.-smoothstep(.29,.79,v);
      vane=mix(vane,vec3(.016,.018,.026),centre);
      vec3 type=vec3(.81,.86,.86)*(.66+.75*foil);
      float mark=min(1.,beam+.93*slash*shade);
      outgoingLight=mix(vane,type,mark/(1.+.25*w));
      #endif
    }else if(stroke.z< -6.5){
      vec3 r=reflect(-normalize(vViewPosition),n);
      // Softboxes in the ceiling, a strip of warm board light and
      // the dark auditorium below. The cuts in the barrel break up
      // each reflection. Fine turning marks average out at distance.
      float x=stroke.x;
      float metal=step(-7.5,stroke.z);
      float tip=smoothstep(9.91,10.17,x);
      float cut=1.-smoothstep(7.83,8.06,abs(x));
      float ring=smoothstep(.407,.53,fract(x))*(1.-smoothstep(.953,1.,fract(x)));
      float facet=1.-cut*(1.-ring)*detail;
      float finish=metal*mix(.115,1.,facet);
      float band=r.y-.325*r.x+.17*r.z;
      float sky=smoothstep(-.37,.45,band);
      float box=1.-smoothstep(.053,.36,abs(band-.734));
      float tape=1.-smoothstep(.015,.161,abs(band+.264));
      float board=pow(max(0.,dot(r,normalize(vec3(-.37,.29,.7)))),5.);
      float line=1.-smoothstep(.035,.11,abs(.47*r.z+r.x-.355));
      float grain=1.+.051*(tooth-.5)+.062*cos(19.*x+.08*p.y)*(1.-smoothstep(.05,.21,footprint));
      vec3 soft=mix(vec3(.084,.094,.128),vec3(.71,.77,.85),sky);
      vec3 glow=vec3(.97,.966,.94)*(box*1.05+.49*line*sky)+vec3(1.,.77,.55)*(tape*.59+board*.42);
      vec3 surface=grain*(diffuseColor.rgb*soft*mix(.93,.69,metal)+(.075+.84*finish)*glow);
      #ifdef RIVAL_DART
      // Soft reflected room colour in the recesses, with a narrower
      // highlight on each real raised land. Preserve the enamel hue.
      vec3 alloy=mix(vec3(1.),sqrt(diffuseColor.rgb),.43);
      float turning=cos(74.*x+.13*p.y)*(1.-smoothstep(.023,.057,footprint));
      surface=(1.+.025*turning)*(diffuseColor.rgb*(soft+.27)+(.085+.74*finish)*glow*alloy);
      facet=.46+.54*facet;
      #endif
      float tipSeat=1.-.75*smoothstep(20.18,21.,x);
      outgoingLight=(surface+rim*.028)*tipSeat*mix(1.,.89,tip)*mix(.42,1.,facet);
    }else if(stroke.z< -3.5){
      float pleat=pow(clamp(abs(normal.x),0.,1.),9.);
      float speckle=.997+detail*.061*(tooth-.5);
      vec3 ambient=diffuseColor.rgb*vec3(.29,.32,.38);
      outgoingLight=ambient+mix(outgoingLight,1.19*diffuseColor.rgb,.23)*speckle;
      outgoingLight+=.007*pleat;
    }else if(stroke.z< -2.5){
      vec2 twill=stroke.xy*12.;
      float slant=mod(floor(twill.x),2.)-.5;
      float pick=cos(12.*twill.y+12.*slant*fract(twill.x))*detail;
      outgoingLight*=.94+.23*pick+.12*detail*cos(6.28*twill.x);
      outgoingLight+=vec3(.062,.028,.011)*step(.85,pick);
    }else if(bare){
      // Warm bounce on the underside of the hand, and cool planes in
      // the shadows. Retain the knuckle, muscle and nail colours.
      vec3 pigment=diffuseColor.rgb;
      // Keep the key and the warm edge of the room on the silhouette.
      // The fill runs over the rounded plane instead of flattening it.
      float panel=smoothstep(-.21,.91,dot(n,vec3(-.48,.54,.76)));
      vec3 fill=(totalDiffuse+.61*totalSpecular)*mix(vec3(.63,.67,.879),vec3(1.04,1.018,1.02),panel);
      outgoingLight=mix(outgoingLight,fill,.26)*vec3(.982,.94,.922);
      outgoingLight*=.979+.027*weave+detail*.016*drag;
      // Warm fill from the floor is particularly visible on the open
      // palm in the reverse angle. Avoid a grey stripe in the shadow.
      float pool=1.-smoothstep(.0,.3,outgoingLight.r);
      outgoingLight=mix(outgoingLight,outgoingLight*vec3(.91,.78,.804)+pigment*vec3(.39,.273,.269),pool);
      outgoingLight+=.052*pigment;
      outgoingLight+=pigment*vec3(.131,.054,.039)*max(0.,.73-n.y);
      #ifndef PLAYER_ARM
      if(stroke.z>4.5){
        // Rest-space pigment follows the forearm through pronation.
        // Keep marks below a pixel out of the wide stadium cameras.
        float a=stroke.x,t=stroke.y;
        vec2 uv=vec2(a*13.37,t);
        float footprint=max(length(dFdx(uv)),length(dFdy(uv)));
        float closeup=1.-smoothstep(.41,1.18,footprint);
        float wrist=smoothstep(105.,129.,t)*(1.-smoothstep(130.,138.,t));
        float cover=smoothstep(73.,84.,t)*(1.-smoothstep(108.,122.,t));
        float line=cos(3.*a-.043*t+.44*sin(.11*t+a));
        float tendon=cos(7.*a+.036*t);
        float softEdge=pow(max(0.,line),3.);
        outgoingLight*=vec3(.951,.979,1.004)*(.99+.04*softEdge+.058*wrist*tendon);
        float elbow=1.-smoothstep(.73,8.,abs(t-78.+1.48*sin(a*3.)));
        outgoingLight*=1.-elbow*vec3(.029,.109,.142);
        // Sparse follicles and short reddish hairs lie with the elbow.
        vec2 plane=vec2(uv.x+.29*uv.y,uv.y)*vec2(.518,.426);
        vec2 cell=floor(plane),q=fract(plane)-.5;
        float pick=fract(52.982*fract(dot(cell,vec2(.06711,.00584))));
        q+=.47*(vec2(pick,fract(47.99*pick))-.5);
        float freckle=(1.-smoothstep(.036,.141,length(q)))*smoothstep(.89,.983,pick);
        float hair=1.-smoothstep(.009,.059,abs(q.x+.26*q.y*(pick-.58)+.19*q.y*q.y));
        hair*=(1.-smoothstep(.11,.28,abs(q.y)))*smoothstep(.37,.73,pick);
        outgoingLight*=1.-cover*closeup*(.48*freckle+.31*hair);
      }
      #endif
      if(stroke.z< -2.29){
        float shine=pow(max(.0,dot(n,normalize(vec3(.42,.47,1.)))),21.);
        outgoingLight+=vec3(.34,.29,.28)*shine*smoothstep(.1,.67,stroke.y);
      }else if(stroke.z< -2.104){
        // A fold belongs to the skin directly over its own hinge. Fall
        // back to the broad pigment colour at a distance.
        float ridge=clamp(stroke.x,0.,1.);
        float pad=1.-smoothstep(-.79,.22,stroke.y);
        float aa=clamp(fwidth(ridge),.016,.19);
        float pit=smoothstep(.57-aa,.73+aa,ridge);
        float rimFold=smoothstep(.39-aa,.51+aa,ridge)-pit;
        float inner=smoothstep(.19,.64,abs(stroke.y));
        outgoingLight*=1.+inner*(rimFold*.059-(.099+.165*pad)*pit);
        outgoingLight+=vec3(.026,.011,.004)*rimFold*inner;
      }else if(stroke.z> -1.94&&stroke.z< -1.78){
        // Pigment is bound to the open hand. Palm folds, nail beds
        // and the tendons on the reverse survive the handover.
        vec2 q=stroke.xy;
        float line=abs(q.x-18.7-.19*q.y+.028*q.y*q.y);
        float crease=abs(q.x-13.64+.24*q.y+.021*q.y*q.y);
        float thenar=abs(q.y+3.5-.049*(q.x-6.3)*(q.x-6.3));
        float heel=(1.-smoothstep(16.,20.2,q.x))*smoothstep(1.,6.,q.x);
        float palm=smoothstep(-1.909,-1.834,stroke.z);
        float across=q.y/(.69+.0168*clamp(q.x,0.,24.));
        float bend=across*1.12+.46+.033*q.x+.31*sin(.138*q.x+q.y*.2);
        float furrows=smoothstep(-.43,.83,cos(bend));
        float bridge=1.-smoothstep(4.,11.,abs(q.x-15.));
        float folds=1.-smoothstep(.02,.31,min(line,crease));
        folds+=heel*(1.-smoothstep(.02,.43,thenar));
        #ifdef FIRST_GRIP
          // The wrist fills the foreground. Soften the shadow into the
          // palm and fade it at the sides as the thumb turns over.
          float wrist=.24*(1.-smoothstep(.03,1.73,abs(q.x-2.04-.22*q.y)))
            *(1.-smoothstep(2.5,5.8,abs(q.y)));
          folds*=1.-smoothstep(4.3,7.9,abs(q.y));
        #else
          float wrist=1.-smoothstep(.07,.44,abs(q.x-2.04-.22*q.y));
        #endif
        outgoingLight*=1.-palm*(.123*folds+.135*wrist);
        float bones=pow(abs(furrows-.5)*2.,2.);
        float reverse=(1.-palm)*bridge;
        outgoingLight*=1.+reverse*(.106*(furrows-.51));
        outgoingLight+=vec3(.014,.013,.01)*bones*furrows*reverse;
      }
      outgoingLight*=vec3(.875,.835,.807);
      vec3 returnKey=pigment*vec3(.137,.131,.098);
      float exposure=1.-smoothstep(.033,.311,outgoingLight.g);
      float arc=smoothstep(-.22,.87,n.y+.31*n.z);
      outgoingLight+=returnKey*exposure*(.52+.55*arc);
      outgoingLight+=vec3(.048,.032,.014)*arc*arc*exposure;
      // A broad soft source gives bare arms the same shaped
      // highlights as the cheekbone. Preserve the pigment of the hand.
      float turn=max(0.,dot(n,normalize(vec3(-.66,.34,.62))));
      outgoingLight+=vec3(.027,.032,.035)*pow(turn,14.)*(.45+.55*cont);
      outgoingLight+=diffuseColor.rgb*(.075*pow(1.-cont,3.));
      outgoingLight+=vec3(.046,.036,.028)*pow(max(.0,dot(n,normalize(vec3(-.31,.54,.88)))),23.)*(.79+.16*(tooth-.5)*detail);
    }
    if(stroke.z> -1.5 && stroke.z< -.5){
      // Bevels reflect the long bar light and the dark room below it.
      vec3 r=reflect(-normalize(vViewPosition),n);
      float bar=smoothstep(.78,.83,cos(r.y*6.8+.46*r.x+1.1));
      float line=pow(max(.0,cos(9.4*r.x-r.z*.44)),8.);
      vec3 gold=diffuseColor.rgb*(.39+1.06*max(0.,n.y+.15))*(.919+.076*weave);
      gold+=vec3(.68,.36,.18)*bar+vec3(.64,.48,.22)*line*bar;
      gold+=vec3(2.53,1.83,1.24)*pow(max(0.,dot(r,normalize(vec3(-.6,.43,1.)))),21.);
      outgoingLight=mix(outgoingLight,gold,.76);
    }
    if(stroke.z>19.5){
      ${tailoringFinish}
    }else if(stroke.z>7.5&&stroke.z<9.5){
      ${shirtFinish}
    }else if(stroke.z>3.5){
      if(stroke.z<4.5||stroke.z>7.5)outgoingLight*=strokeLight;

      // Cloth and embroidered edge, or the illustrated sleeve of ink.
      float a=stroke.x,t=stroke.y;
      float grain=fract(sin(dot(floor(objectPt*2.8),vec3(19.67,23.61,41.62)))*1628.139);
      outgoingLight*=.989+.09*(grain-.5)*detail;
      if(stroke.z>10.5){
        vec2 ply=vec2(a*214.,t*92.);
        float rib=.5+.5*cos(ply.x*6.283);
        float knit=cos((ply.y+.28*abs(fract(ply.x)-.5))*6.283);
        outgoingLight*=.96+.17*knit-.23*rib;
        outgoingLight+=vec3(.064,.064,.069)*rib;
      }else if(stroke.z>10.2){
        // Reflected stage lamps travel across the glass with the wrist.
        // The inset holds only the player, on a transparent background.
        vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),n),viewMatrix);
        vec3 room=mix(vec3(.084,.036,.064),vec3(.069,.153,.261),smoothstep(-.29,.21,ray.y));
        float bar=abs(ray.y+.26*ray.x-.221);
        room+=vec3(.21,.54,.69)*(1.-smoothstep(.004,.029,bar));
        room+=vec3(.12,.28,.36)*(1.-smoothstep(.001,.012,abs(bar-.027)));
        room+=vec3(.54,.28,.091)*(1.-smoothstep(.007,.039,abs(ray.z-.31*ray.y+.57)));
        float bevel=smoothstep(.85,1.,length(stroke.xy));
        outgoingLight=mix(room,diffuseColor.rgb*vec3(.86,.94,.99),diffuseColor.a);
        outgoingLight+=vec3(.16,.24,.32)*(.03+.29*rim+bevel);
      }else if(stroke.z>9.5&&second<0.){
        outgoingLight=diffuseColor.rgb*(.7+max(n.z,0.)*.41);
      }else if(stroke.z>9.5){
        // Warm porcelain under a slightly domed crystal. Only the
        // reflection moves over the printed face when the dial swings.
        vec2 pos=stroke.xy;
        float r2=dot(pos,pos);
        vec2 sub=pos+vec2(0.,78./256.);
        vec2 dir=vec2(sin(second),cos(second));
        vec2 tick=vec2(dot(sub,dir),dot(sub,dir.yx*vec2(1.,-1.)));
        float aa=min(.014,fwidth(tick.y)*.62);
        float needle=1.-smoothstep(.009-aa,.009+aa,abs(tick.y));
        needle*=step(-.059,tick.x)*step(tick.x,.151);
        float axis=1.-smoothstep(.017,.026,length(sub));
        vec3 face=mix(diffuseColor.rgb,vec3(.38,.015,.012),max(axis,needle));
        vec2 reflection=n.xy*.91+pos*.16+normalize(vViewPosition).xy*.28;
        float catchLight=dot(reflection,vec2(.55,-.835));
        float glint=1.-smoothstep(.009,.056,abs(catchLight+.172));
        glint+=.78*(1.-smoothstep(.002,.012,abs(catchLight+.244)));
        float falloff=.98-.23*smoothstep(.74,1.,r2);
        outgoingLight=face*(.7+max(n.z,0.)*.43)*falloff+
          vec3(.77,.91,1.)*(glint*.094+.19*smoothstep(.7,1.,r2)*max(.0,pos.y));
      }else if(stroke.z>6.5){
        float flash=pow(max(.0,grain),12.);
        outgoingLight+=flash*vec3(.87,.51,.12)*(.25+.75*n.y);
      }else if(stroke.z>5.6){
        #ifdef USE_MAP
        // The flowers wrap the arm across the seam. The spare cloth UV
        // stores a unit circle here so interpolation never crosses zero.
        if(t>39.5&&t<129.){
          float angle=atan(vMapUv.y,vMapUv.x);
          float width=clamp(footprint,.16,1.06);
          float end=t-120.+3.8*sin(3.*angle+.51)+2.1*sin(5.*angle-.7);
          float fade=smoothstep(39.6,41.,t)*(1.-smoothstep(-.5,.5,end));

          // Break the outline with skin-coloured channels and two
          // offset swells of indigo and teal.
          float swell=3.*angle+.24*t+.8*sin(2.*angle+.082*t)+.61*cos(5.*angle-.173*t);
          float crest=sin(swell);
          float border=smoothstep(-.92,-.72,crest);
          float backwash=sin(-3.*angle+.151*t-.93*cos(2.*angle+.17*t));
          vec3 pigment=mix(vec3(.016,.028,.047),vec3(.027,.181,.19),smoothstep(-.44,.62,crest));
          pigment*=.82+.17*backwash+.11*sin(5.*swell)*detail;
          pigment=mix(pigment,vec3(.17,.45,.376),.67*smoothstep(.86,.96,crest));
          pigment=mix(pigment,vec3(.025,.043,.057),.8*smoothstep(.32,.5,backwash));
          float channel=1.-smoothstep(.049,.38,abs(backwash-.3));
          border*=1.-.61*channel;

          // Staggered hibiscus flowers. Each carries a dark outline,
          // graduated petals, veins and a curved golden stamen.
          float row=min(3.,floor((t-42.)/21.));
          float sector=(angle-1.53)*.47746483+.37*(row-2.);
          float seed=sin(2.0943951*floor(sector+.5)+1.64*row);
          vec2 q=vec2((fract(sector+.5)-.5)*26.,t-52.-21.*row);
          q.x+=q.y*.163*seed;
          q*=.115+.012*seed;
          float h=length(q),phi=atan(q.y,q.x)+.47*seed+.82*row;
          float da=.103*width;
          float lobe=cos(5.*phi+.85*h);
          float dist=h-.816-.156*lobe+.031*cos(10.*phi+1.7*h)+.025*sin(24.*phi);
          float ring=1.-smoothstep(.044-da,.069+da,dist);
          float petal=1.-smoothstep(-.021-da,.011+da,dist);
          float veil=.5+.5*cos(20.*phi+3.*h+2.1*sin(5.*phi));
          float rays=smoothstep(.65,.94,veil)*smoothstep(.11,.43,h)*(1.-smoothstep(.54,.91,h));
          vec3 bloom=mix(vec3(.112,.008,.035),vec3(.708,.035,.124),smoothstep(.11,.72,h));
          bloom=mix(bloom,vec3(.931,.265,.24),smoothstep(.48,.955,h)*.73+.34*rays*detail);
          bloom*=.73+.27*smoothstep(-.99,-.24,lobe);
          vec2 stem=h*vec2(cos(phi),sin(phi));
          float style=abs(stem.x-.17*stem.y-.48*stem.y*stem.y);
          float thread=(1.-smoothstep(.019,.059+da,style))*step(0.,stem.y)*step(stem.y,.56);
          float pollen=length((stem-vec2(.232,.53))*vec2(.82,1.13));
          float cap=1.-smoothstep(.077-da,.113+da,pollen+.03*sin(54.*stem.x));
          bloom=mix(bloom,vec3(.91,.415,.081),max(thread,cap));
          pigment=mix(pigment,mix(vec3(.035,.014,.03),bloom,petal),ring);

          vec3 skin=outgoingLight;
          float exposure=clamp(.112+.85*skin.r+.57*skin.g,.17,1.38);
          outgoingLight=mix(skin,pigment*exposure,.903*max(fade*border,ring*(1.-smoothstep(126.,129.,t))));
        }
        #endif
      }else if(stroke.z<4.5){
        outgoingLight*=.98+.034*sin(t*14.)*sin(a*160.);
      }
    }else if(stroke.z>.5){
      ${hairFinish}
      // Curls and plaits reflect the key along their raised crowns.
      float veil=smoothstep(.296,.84,dot(n,vec3(-.47,.64,.618)));
      outgoingLight*=.811+.381*veil;
      outgoingLight+=vec3(.092,.052,.026)*veil*veil*max(.0,.8-.51*cont);
    }
    #include <opaque_fragment>
  `);
  // The shirt and collar finish like cloth even though they share
  // a material and a draw call with the zip, buttons and jewellery.
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
    #include <roughnessmap_fragment>
    if((stroke.z>7.5&&stroke.z<8.5)||stroke.z>25.5)roughnessFactor=.86;
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
    if(stroke.z>7.5&&stroke.z<11.5){
      #include <map_fragment>
    }
  `);
}
const metals=new Set([gold,'#ffc24d','#fcc756','#ffb838','#fee792','#fef18a','#d88f2c','#cf730e','#ffbf56']);
function sculpt(parent,x,y,z,build,map=null){
  const pos=[],rgb=[],normal=[],idx=[],finish=[],uv=[];
  function part(g,color,a=0,b=0,c=0,rx=0,ry=0,rz=0){
    const t=new T.Color(color);
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(a,b,c);
    const n=pos.length/3,attr=g.attributes;
    pos.push(...attr.position.array);
    normal.push(...attr.normal.array);
    for(let i=0;i<attr.position.count;i++){
      // A little painted ambient occlusion under curls, cuffs and collars.
      const shade=(.97+.19*attr.normal.getY(i))*(attr.shade?attr.shade.getX(i):1);
      if(map)uv.push(attr.uv?.getX(i)||0,attr.uv?.getY(i)||0);
      rgb.push(t.r*shade,t.g*shade,t.b*shade);
      if(attr.finish)finish.push(attr.finish.getX(i),attr.finish.getY(i),attr.finish.getZ(i));
      else finish.push(0,0,metals.has(color)?-1:0);
    }
    if(g.index)for(const i of g.index.array)idx.push(n+i);
    else for(let i=0;i<attr.position.count;i++)idx.push(n+i);
    g.dispose();
    return n;
  }
  function oval(t,a,b,c,w,h,d,rz=0,ry=0,rx=0){
    const size=Math.max(w,h,d),n=size<5?8:size<10?12:18;
    part(new T.SphereGeometry(1,n,Math.ceil(n*.69)).scale(w,h,d),t,a,b,c,rx,ry,rz);
  }
  function line(t,r,...points){
    const path=new T.CatmullRomCurve3(points.map(p=>v(...p)));
    part(new T.TubeGeometry(path,Math.max(4,points.length*3),r,r<1?5:7),t);
  }
  function loop(t,a,b,c,r,tube,ry=0,rx=0){
    part(new T.TorusGeometry(r,tube,7,28),t,a,b,c,rx,ry);
  }
  // [height, forward centre, side centre, front radius, side radius]
  function loft(t,rows,rz=0,x=0,y=0,z=0){
    const vertices=[],faces=[],count=24;
    for(const [i,[h,cx,cz,r,s]] of rows.entries())for(let j=0;j<count;j++){
      const a=j*2*pi/count;
      vertices.push(cx+r*Math.cos(a),h,cz+s*Math.sin(a));
      if(i){
        const k=i*count+j,l=i*count+(j+1)%count;
        faces.push(k-count,k,l-count,l-count,k,l);
      }
    }
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    shape.setIndex(faces);shape.computeVertexNormals();part(shape,t,x,y,z,0,0,rz);
  }
  const box=(t,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>part(new T.BoxGeometry(w,h,d),t,x,y,z,rx,ry,rz);
  build({part,oval,loft,line,loop,box});
  const geo=new T.BufferGeometry();
  for(const [name,data] of [['position',pos],['color',rgb],['normal',normal],['finish',finish]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
  if(typeof map==='function')map=map();
  if(map)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,map,roughness:map?.68:.55,metalness:.038}));
  mesh.material.onBeforeCompile=finishShader;
  mesh.position.set(x,y,z);parent.add(mesh);
  return mesh;
}

// Silhouette, cloth, sleeve, trouser, hair, accessory, width and pace.
// Identity is carried by cut, posture and timing even with the sound off.
const looks={
  clock:['#075363','#eadacc','#112332','#c1b0ae','#fbb349',1.124,1.17],
  crown:['#cc7016','#d38b22','#15152c','#edb664','#ffe098',1.27,1],
  curl:['#0f574f','#6f1230','#18192f','#211627','#e5b235',.92,.9],
  bolt:['#b6161a','#cc1d1d','#11182a','#b82a15','#ffcd1e',.97,.72],
  plume:['#61226e','#552173','#161729','#141427','#00d7df',.98,.82],
  ice:['#143299','#1543b5','#171632','#1b152a','#7adbec',1,.95],
  level:['#18387c','#efe6d2','#191d45','#b44c22','#ffc029',.94,1.02],
  hat:['#b41522','#c21620','#211d2b','#301525','#ffd037',1.3,.88],
  cap:['#1e3553','#173655','#32232b','#593421','#f6e8c5',1.46,1.15],
  glasses:['#436382','#f3e8d7','#2b2933','#b47b33','#e2cf9f',1.07,1.06],
  nervous:['#c98023','#c6812c','#182535','#9c4319','#253551',.89,.91],
  beard:['#0c4a31','#faedd6','#212635','#87827b','#dcaf68',1.21,1.11],
  tail:['#622036','#661937','#15182b','#171521','#cfccd3',1,1.02]
};
function wardrobe(palette){
  const [skin,jersey,contrast,mane,style,,,pace,,edge,size,badges]=palette;
  if(badges){
    const tags=new Set(badges.split(' ')),has=k=>tags.has(k);
    const female=has('female');
    return {guest:true,skin,style,cloth:jersey,sleeve:has('split')?contrast:jersey,pants:'#161727',
      trim:edge,hair:mane,width:size,speed:.78+.51*pace,has,female,specs:has('specs'),full:size>1.19,
      lip:female?'#9a193b':tint(skin,.38),shade:tint(skin,.6),contrast};
  }
  const [cloth,sleeve,pants,hair,trim,width,speed]=looks[style];
  const female=['tail','clock','ice','crown'].includes(style);
  return {skin,cloth,sleeve,pants,hair,trim,width,speed,style,female,has:()=>false,
    lip:female?'#911139':tint(skin,.37),shade:tint(skin,.58),
    specs:['clock','level','glasses'].includes(style),full:width>1.2};
}

function jacket(parent,p){
  p.print=printShirt(p);
  return sculpt(parent,0,110,0,parts=>tailored(p,parts),p.print);
}

function face(body,p){
  const head=group(body,p.female?1.17:.18,p.fit.chin,0);
  const rig=modelFace(head,p);
  const hair=sculpt(head,0,0,0,parts=>groom(p,parts,rig));
  if(['sal','chip','rory','flash','kit','zap','sid'].includes(p.id))hair.material.defines.PORTRAIT_HAIR=1;
  p.sway=hair.material.userData.tailSway=v(0,0,0);
  hair.material.userData.beardDrop=rig.beard;
  rig.drape?.(head,hair);
  hair.geometry.computeBoundingBox();
  // Sid's bare crown sits above his glasses and beard.
  if(p.id==='sid')rig.face.geometry.computeBoundingBox();
  return {head,rig,crest:(p.id==='sid'?rig.face:hair).geometry.boundingBox.max.y};
}

// Support first, then throwing hand. Leave unadorned skin free to
// flex. Dot and Lex also carry separate pocket watches on their walk.
const wrists={
  dot:['dial','stack'],flash:['timer'],steady_eddie:['dial'],pip:['dial'],dino:['dial'],monty:['dial'],
  sal:['stack','stack'],ice:['stack','stack'],marge:['stack','stack'],nora:['stack','stack'],
  riff:['leather'],ida:['gold'],ivy:['tile'],zap:['arcade'],vera:['gold','blue'],
  rhea:[null,'black'],mo:[null,'gold'],gus:[null,'gold'],pat:[null,'dial'],
  remy:['steel','beads']
};
function makeArm(body,p,side,flight,visit=1){
  const {trim}=p;
  const upper=group(body,0,-1,side*p.fit.shoulder);
  const fore=group(upper,77,0,0);
  const {mesh:hand,take,act,offer,bend,joints,fromRelease}=fingers(fore,p,side,finishShader);
  const axis=v(1,0,0);
  const piece=wrists[p.id]?.[side===1?1:0];
  const surface=armSurface(upper,fore,hand,p,side,finishShader,!!piece);
  // Sal wears a low-set ruby on her ring finger. Anchor the setting to
  // the first phalanx so the dorsal face follows the bend on pickup.
  let flex=surface;
  if(p.id==='sal'){
    const jewel=sculpt(hand,0,0,0,({part,oval,loop})=>{
      for(const x of [-.64,0,.64])loop(gold,x,0,0,2.12,.43,pi/2);
      oval('#af721b',0,0,2.23*side,1.93,1.83,.76);
      oval(gold,0,0,2.57*side,1.74,1.62,.53);
      part(new T.OctahedronGeometry(1,1).scale(1.34,1.31,.82),'#a31234',0,0,side*2.99);
      oval('#fff2dc',.36,.09,side*3.69,.34,.51,.13);
    });
    const [base,knuckle]=joints[2],along=v(0,0,0);
    flex=()=>{
      surface();
      along.subVectors(knuckle,base);
      along.z*=side;
      jewel.position.set(base.x,base.y,base.z*side).addScaledVector(along,.554);
      jewel.quaternion.setFromUnitVectors(axis,along.normalize());
    };
  }
  // Overlapping working buttons follow the sleeve below the elbow.
  // Their shanks seat inside the wool and turn with the wrist.
  if(p.id==='des')sculpt(fore,0,0,0,({line,oval,loop})=>{
    const tod=side*2.56,c=Math.cos(tod),s=Math.sin(tod);
    function centre(x,r=0,d=0){
      const rad=13.15+.088*(39-x)+r;
      return [x,c*rad-s*d,s*rad+c*d];
    }
    line('#131320',.32,...[21,26,30,34,39,43].map(x=>centre(x,-.29,1.83)));
    for(let j=0;j<4;j++){
      const x=28.03+j*3.17;
      const at=(r,d)=>centre(x,r,d);
      oval('#170f16',...at(-.21,0),1.57,1.21,1.58,0,0,tod);
      oval('#8b5b30',...at(.44,0),1.42,.53,1.42,0,0,tod);
      loop('#d88f2c',...at(.78,0),1.29,.19,0,tod-pi*.5);
      for(const k of [-1,1])oval('#140f14',...at(.91,k*.48),.29,.22,.29,0,0,tod);
    }
    oval('#ffc24d',46.23,c*10.64,s*10.64,1.18,.63,1.23,0,0,tod);
  });
  if(piece)sculpt(fore,0,0,0,({oval,loft,loop,part,box})=>{
    // Keep rigid jewellery on the taper of the forearm. The skin starts
    // bending into the wrist beyond the final link, at 124 - 77 = 47.
    function band(x,lift){
      const build=1+(p.fit.arm-1)*(61-x)/28;
      return [x,0,0,(12.6-.235*(x-34))*build+lift,(11.6-.185*(x-34))*build+lift];
    }
    function rim(x,colour,size,height){
      const [,,,y,z]=band(x,height);
      const ring=new T.TorusGeometry(y,size,9,48).scale(z/y,1,1);
      part(ring,colour,x,0,0,0,pi/2);
    }
    if(piece==='leather'){
      const hide='#261b22';
      loft(hide,[band(30.9,-.61),band(31.1,.89),band(31.43,1.11),
        band(37,1.18),band(43.67,1.08),band(44,.92),band(44.09,-.56)],-pi/2);
      for(const x of [31.71,43.25])rim(x,'#563638',.26,1.064);
    }else if(p.id==='sal'){
      for(let j=0;j<3;j++){
        const x=34.64+4.75*j;
        loft('#af6116',[band(x-1.89,-.69),band(x-1.83,1.38),band(x+1.83,1.38),band(x+1.86,-.69)],-pi/2);
        for(const k of [-1,1])rim(x+1.36*k,gold,.61,1.41);
        const [,,,r,h]=band(x,1.41);
        for(let k=0;k<18;k++){
          const a=(k+.27*j)*pi/9;
          oval(k%3===0?'#ffdc8b':gold,x,r*Math.cos(a),h*Math.sin(a),1.19,1.22,1.24);
        }
      }
    }else if(piece==='tile'||piece==='blue'||piece==='black'){
      const tile=piece==='tile';
      const base=tile?'#12574f':piece==='blue'?'#243274':'#241c28';
      loft(base,[band(32,-.7),band(32.2,.82),band(32.9,1.19),
        band(43.4,1.16),band(44,.82),band(44.2,-.78)],-pi/2);
      if(tile){
        // A run of raised enamel diamonds on Ivy’s tapered bangle.
        for(const x of [32.93,43.39])rim(x,gold,.49,1.11);
        const [,,,r,h]=band(38.1,1.24);
        for(let i=0;i<10;i++){
          const a=i*pi/5;
          const stone=new T.BoxGeometry(5.08,1.14,5.08).rotateY(pi/4).rotateZ(-.21);
          part(stone,i%2?'#fff1cd':'#f34e35',38.1,r*Math.cos(a),h*Math.sin(a),a);
        }
      }
      if(piece==='blue'){
        // Vera signs the card with her sapphire bracelet on that wrist.
        const [,,,r,h]=band(38,1.18);
        for(let i=0;i<9;i++){
          const a=i*2*pi/9,y=r*Math.cos(a),z=h*Math.sin(a);
          oval(gold,38,y,z,4.64,1.82,4.03,0,0,a);
          oval('#2750b2',38,y*1.08,z*1.08,3.9,2.17,3.34,0,0,a);
        }
      }
    }else if(piece==='beads'){
      for(const x of [36,41]){
        const [,,,r,h]=band(x,1.14);
        for(let i=0;i<19;i++){
          const a=i*2*pi/19;
          oval(x===36?gold:'#342134',x,r*Math.cos(a),h*Math.sin(a),2.24,2.17,2.35);
        }
      }
    }else if(piece==='arcade'||piece==='steel'){
      const colours=piece==='arcade'?['#fe3372','#ffba35','#b0f632']:['#a5b9c6','#d9ecf7','#a5b9c6'];
      colours.forEach((c,i)=>rim(35.4+3.9*i,c,1.79,.77));
    }else if(piece==='stack')for(let i=0;i<3;i++){
      const x=37.3+3.32*i;
      rim(x,i%2?gold:trim,.92,.55);
      rim(x-.46,'#ffe2a7',.19,1.31);
    }else if(piece==='dial'||piece==='timer'){
      const x=41.6;
      const antique=p.id==='dot'||p.id==='pat';
      const strap=antique?'#8a4c19':p.id==='dino'?'#793f22':ink;
      const z=band(x,.44)[4];
      loft(strap,[band(x-4.48,-1),band(x-4.46,.84),band(x-3.84,1.13),
        band(x+3.84,1.13),band(x+4.46,.84),band(x+4.48,-1)],-pi/2);
      for(const side of [-1,1])rim(x+3.87*side,antique?gold:trim,.5,1.14);
      if(antique){
        // Three columns of staggered gold links follow the conical band.
        for(let j=0;j<26;j++)for(const col of [-1,0,1]){
          const a=(j+(col===0?.5:0))*pi/13;
          const u=x+col*2.27;
          const [,,,r,h]=band(u,1.44);
          box(col===0?'#fee792':gold,u,r*Math.cos(a),h*Math.sin(a),2.14,.83,2.61,a,0,-.21);
        }
      }
      if(p.id==='flash'){
        // Mick's stopwatch is read from the side of his raised wrist.
        // Recess the display in a stepped rubber case with two pushers.
        const face=-z-3.88;
        part(new T.CylinderGeometry(8.82,8.68,3.53,16),ink,x,0,-z-1.18,pi*.5);
        part(new T.CylinderGeometry(7.83,7.64,.93,24),gold,x,0,face+.62,pi*.5);
        part(new T.CircleGeometry(6.83,32),'#111325',x,0,face,0,pi);
        loop('#fcda77',x,0,face,7.49,.47);
        for(const k of [-1,1]){
          box('#412336',x+3.22*k,-8.06,face+1.9,2.7,1.41,2.4);
          box('#fe3534',x+3.22*k,-8.73,face+1.9,2.06,.89,1.73);
          box(gold,x+4*k,0,face-.09,.53,5.6,.17);
        }
        // Three seven-segment figures. The maximum is his personal best.
        for(const [j,digit] of [1,8,0].entries()){
          const y=3.47*(j-1)-.57;
          for(const s of [-1,1]){
            if(digit!==1)box('#fffa91',x+s*2.47,y,face-.19,.73,2.62,.26);
            for(const k of [-1,1])if(digit!==1||k>0)
              box('#fffa91',x+s*1.26,y+k*1.12,face-.19,2.13,.69,.26);
          }
          if(digit===8)box('#fffa91',x,y,face-.19,.73,2.62,.26);
        }
        return;
      }
      const bezel=side*(z+2.71);
      const face=new T.CircleGeometry(5.47,48);
      const coords=[],pos=face.getAttribute('position');
      for(let i=0;i<pos.count;i++)coords.push(pos.getX(i)/5.47,pos.getY(i)/5.47,-10);
      face.setAttribute('finish',new T.Float32BufferAttribute(coords,3));
      part(new T.CylinderGeometry(6.21,6.13,2.57,48),gold,x,0,bezel,pi*.5);
      loop(gold,x,0,bezel+side*1.31,5.86,.52);
      loop('#70340b',x,0,bezel+side*1.41,5.48,.19);
      part(face,cream,x,0,bezel+side*1.46,0,side<0?pi:0);
      oval(gold,x,-6.45,bezel,1.11,.91,.94);
    }else{
      rim(40.2,gold,1.41,.64);
      if(p.id==='ida')rim(36.54,gold,1.17,.67);
    }
  });
  const set=side===1?visitDart(p.id,visit,p.id==='sid'&&p.has('left')):null;
  const setFlight=set?.setFlight;
  let dart=null;
  if(set){
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.038});
    material.defines.RIVAL_DART=1;
    material.onBeforeCompile=finishShader;
    dart=new T.Mesh(set.geometry,material);
    dart.position.set(30,8.63,-3.73);
    hand.add(dart);
  }else if(side===1){
    dart=sculpt(hand,30,8.63,-3.73,parts=>matchDart(parts,flight));
  }
  if(dart){dart.rotation.z=pitch;dart.scale.setScalar(steel);}
  // Turn the elbow out on the first stride to clear the side seam.
  // Keep the shoulder and the wrist on their original paths.
  const [trail,out]={
    brock:[1,.44],raf:[1,.36],steady_eddie:[1,.37],treble_hunter:[.08,1.05]
  }[p.id]||[1,.22];
  const swing=v(-trail,-.24,side*out),loose=v(-1,-.24,side*.22);
  function reach(x,y,z,bend=0,palm=null,alignment=.59,walking=0){
    const goal=v(x,y,z);
    const length=Math.min(138.9,Math.max(15.1,goal.length()));
    const straight=(77*77-62*62+length*length)/(2*length);
    const unit=goal.clone().normalize();
    // When the wrist crosses the sternum, carry the elbow forward
    // around the ribcage. Larger builds need a wider arc.
    const across=smooth((-z*side-23)/42);
    const cradled=p.id==='dot'&&side===1?.76*smooth((y+27)/46):0;
    const hint=v(-.16+cradled+1.29*across*p.width,-1,side*(.08+bend));
    // For a held weight the elbow leads the direction of the palm.
    // Still preserve the preferred elbow plane at either reach limit.
    // Walk with the elbow trailing the shoulder. As the wrist rises,
    // turn out the elbow and rotate the palm into the signature pose.
    if(walking){
      // Let the elbow trail again once the hand has swung clear of the hip.
      const ease=smooth((Math.abs(z)-20)/37);
      hint.lerp(swing.clone().lerp(loose,ease),walking);
    }
    if(palm)hint.normalize().lerp(v(-1,0,0).applyQuaternion(palm),alignment);
    hint.addScaledVector(unit,-hint.dot(unit)).normalize();
    const elbow=unit.clone().multiplyScalar(straight).addScaledVector(hint,Math.sqrt(Math.max(0,77*77-straight*straight)));
    upper.quaternion.setFromUnitVectors(axis,elbow.clone().normalize());
    const arm=unit.multiplyScalar(length).sub(elbow).normalize();
    fore.quaternion.copy(upper.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(axis,arm));
    hand.rotation.set(0,side*(.15-.11*walking),.15-.11*walking);
  }
  // Stan's doubled cuff needs room beside the knitted vest. Open
  // the supporting elbow without moving either end of the reach.
  const carryBend=p.id==='stan'?.37:.16;
  return {upper,fore,hand,dart,reach,act,take,offer,flex,side,setFlight,bend,carryBend,fromRelease};
}

// The broadcast booth uses the same skin, tailoring and arm rig as
// the players. It owns its own stage and lighting.
export {group,sculpt,makeArm,jacket,face,wardrobe};

// Counter the folding forearm while the point comes level. The thumb
// turns the barrel around its own axis. Both adjustments are finished
// before full draw, leaving the whole release to the delivery.
export function prepareGrip({upper,fore,hand,dart},ritual,clock,held){
  upper.rotateZ(-rad*ritual.lower);
  upper.rotateY(-rad*ritual.side);
  fore.rotateZ(rad*ritual.fold);
  hand.rotateZ(rad*(.61*(ritual.lower-ritual.fold)+ritual.tip));
  hand.rotateX(ritual.roll*rad);
  if(ritual.barrel)dart.rotateX(rad*ritual.barrel);
  if(held)relaxWrist(hand,clock);
}

function actorRig(scene,palette,flight,id,name,visit){
  const p=wardrobe(palette);p.id=id;p.name=name;p.tempo=palette[7];p.draw=palette[5];p.lean=palette[6];
  p.fit=fitFor(p);
  const frame=group(scene),spine=group(frame,0,-110,0);
  const body=jacket(spine,p),{head,rig,crest}=face(body,p);
  const nape=rig.nape;
  p.fit.collar=[];
  // A nod can come after the throwing pose. Fit the upper collar
  // to the same final head turn as the jaw and neck.
  rig.nape=()=>{
    nape();
    for(const settle of p.fit.collar)settle(head.quaternion);
  };
  const lead=makeArm(body,p,1,flight,visit),free=makeArm(body,p,-1,flight);
  // Both spares share the thrown dart's geometry and paint. A flight
  // change at the interval therefore updates the whole set together.
  const rack=[lead.dart.clone(),lead.dart.clone()];
  free.hand.add(...rack);
  const airborne=lead.dart.clone();
  frame.add(airborne);
  airborne.visible=false;
  const props=stageKit(body,p,sculpt);
  if(props.inset){
    body.traverse(part=>{
      if(part.isMesh&&part.material.map!==props.inset.texture)part.layers.enable(1);
    });
  }
  p.trinket=attachKeepsake(body,p,sculpt);
  // This light only belongs to the side camera. Keep the board and
  // throwing lane independent. Only the torso, head and arms cast.
  for(const part of [body,head,lead,free]){
    if(part===head)for(const layer of head.children){layer.castShadow=!layer.material.transparent;layer.receiveShadow=true;}
    else if(part===body){body.castShadow=true;body.receiveShadow=true;}
    else{
      for(const obj of part.upper.children)if(obj.isMesh){obj.castShadow=true;obj.receiveShadow=true;}
      part.hand.castShadow=true;
      part.hand.receiveShadow=true;
    }
  }
  const style=actionFor(id);
  p.carryHeight=style.spares;
  const balance=posture(frame,spine,body,head,p,sculpt,style);
  // Mirror the entire local skeleton rather than just moving one hand.
  // This keeps the planted foot, throwing hip and elbow on the same side.
  frame.scale.z=p.has('left')?-1:1;
  // Dot settles over the front foot before she sights. Hinge along her
  // turned torso, leaving the neck free to hold her usual eye line.
  // A direct seek into flight must use the same shoulder position.
  const readyLean=(style.lean+style.hinge)*rad;
  const atRelease=v(0,id==='rory'?6:-1,p.fit.shoulder);
  const launchPosture=new T.Quaternion().setFromEuler(new T.Euler(
    id==='rory'?.16:0,style.shoulder*rad,-readyLean,'YXZ'));
  // Keep the board contact at the machined tip, independent of the
  // grip's local offset and the scale of the dart carried by this rig.
  lead.dart.geometry.computeBoundingBox();
  const trajectory=releasePlan({
    shoulder:atRelease,rotation:launchPosture,level:balance.launchLevel,
    floor:p.fit.floor,hand:frame.scale.z,style,draw:p.draw,
    duration:rivalLaunch(id,p.tempo).delivery.duration,
    pointLength:lead.dart.geometry.boundingBox.max.x*lead.dart.scale.x
  });
  // A high brow and upturned lip need more travel to look composed.
  // Keep the long measuring squint distinct from a quick throw.
  const {smile,brow,open,tilt:eyeTilt}=rig.r;
  const quick=style.type==='fast'||style.type==='kick';
  // Only the first dart comes from rest. A quick arm starts folded,
  // a looping one carries the barrel low, a push comes up point first.
  // Angles at rest, relative to the normal address, in degrees.
  const [drop,fold,tip,openSide]={
    fast:[12,27,7,4], hold:[15,15,11,1], check:[31,20,-4,2],
    lob:[35,11,-13,5], dip:[29,6,-8,7], kick:[24,12,6,8], push:[22,9,8,3]
  }[style.type];
  const stance=stanceFor(id),readScore=stance.eyes==='score';
  const checkGrip=stance.eyes==='dart'||stance.eyes==='hand';
  const checkFeet=stance.eyes==='foot';
  // Mick holds a grin at address, then sets his jaw at the cheek.
  const press=.034+.31*Math.max(0,smile)+(id==='flash'?.37:0);
  const narrow=(style.type==='check'?.153:id==='flash'?.148:quick?.107:.13)+.041*(eyeTilt-.5);
  const focusTime=quick?.367:style.type==='check'?.278:.318;
  const glancePhase=Array.from(id).reduce((n,c)=>(n*31+c.charCodeAt(0))%307,0)/307;
  function blink(t,rest=0,glance=0,down=0,lift=0,squint=0,opening=0,corners=0,smirk=0,ready=0){
    const phase=t+.42+glancePhase*.62;
    const b=phase%(3.82+glancePhase*.96);
    const shut=(1-ready)*smooth(1-Math.abs(b-1.72)/.091);
    // Tiny, intermittent eye corrections. Leave the aim steady at release.
    const beat=(phase%2.45)-.42;
    const refocus=smooth(beat/.11)*(1-smooth((beat-.23)/.12))*.071;
    rig.animate(squint+(1-squint)*shut,lift,rest,glance+refocus,down,opening,corners,smirk);

  }
  function enter(t,reduced){
    airborne.visible=false;
    spine.position.y=-110;
    lead.upper.position.y=free.upper.position.y=-1;
    for(const dart of rack)dart.visible=false;
    const beat=reduced?3.24:Math.min(3.24,t/(.46*p.speed));
    const pace=Math.cos(beat*pi),speed=1-smooth((beat-2.23)/.77);
    const stance=smooth((beat-2.21)/.79);
    const idle=reduced?0:Math.sin(t*2.42),twist=idle*.027;
    const settle=reduced?0:Math.max(0,t-1.09*p.speed);
    const rebound=f=>Math.sin(settle*f)*Math.exp(-3.13*settle);
    const gait=walkOn(id,style.type);
    const stride=pace*speed;
    const approach=1-smooth((beat-1.09)/1.37);
    const first=Math.sin(pi*smooth(beat/1.86))*approach;
    // Rory catches the near bank as he passes. Marge keeps the oche
    // in sight until the weight comes off her first step.
    const aside=id==='rory'?-.45*first:id==='marge'?.63*first:0;
    const turn=Math.cos(pi*(beat+2*gait.timing))*speed;
    p.sway.set(4*idle+rebound(9)*13,2.19*idle+Math.abs(stride)*8,
      5*idle+14*stride*gait.rock-17*rebound(6.44));
    spine.rotation.set(.013*stride*gait.rock,.139*turn*gait.turn+.19*stance+twist+.43*aside,
      -.056*speed+.01*idle-gait.lean*approach,'XYZ');
    const arm=(side,A,target,g,bend=.84)=>{
      const [carry,swing,reach,width=0]=side===1?gait.lead:gait.free;
      // A flexed elbow brings the forearm forward and clears the side
      // seam. Keep the swing opposite the foot and let the wrist trail.
      const lag=(136-reach)*.004*Math.sin(pi*beat)*speed;
      const x=carry+side*((30+(swing-30)*approach)*stride+swing*lag);
      const lane=Math.max(14,p.fit.seat-p.fit.shoulder+15)+.18*(136-reach)+width;
      const y=-Math.sqrt(Math.max(0,reach*reach-x*x-lane*lane));
      const point=[x+(target[0]-x)*g,y+(target[1]-y)*g,side*lane+(target[2]-side*lane)*g];
      const lift=smooth((-point[1]-41)/57);
      // Clear the hip before moving across the chest. Both offsets
      // vanish at the endpoint so held props keep their exact grip.
      const arc=Math.sin(pi*g);
      const cross=smooth((-target[2]*side-28)/45);
      point[2]+=side*arc*lift*(22+9*cross);
      if(id==='sal'&&side===1){
        point[0]-=21*arc;
        point[2]+=32*arc;
      }
      point[0]+=arc*(16+22*cross);
      const walk=1-smooth((g-.1)/.56);
      A.reach(...point,.29+g*(bend-.29),null,.59,walk);
    };
    // Catch the crowd's eye on the first step. The signature gesture
    // takes over both the gaze and expression before the feet settle.
    const smile=gait.smile*approach;
    const look=(t,rest,x,y,lift,squint,mouth,corners,smirk)=>
      blink(t,rest-.18*smile,x-.54*(gait.gaze*approach+aside),y+.41*gait.chin*approach,
        lift+.66*smile,squint+.34*Math.abs(smile),mouth+.31*Math.max(0,smile),corners+smile,smirk);
    introduction({p,body,lead,free,head,spine,blink:look,props,arm,t,reduced,idle,pace,speed,stance});
    if(id==='rhea'&&approach){
      entranceGrip(lead,.64*approach,.98-.64*approach);
      entranceGrip(free,.42*approach,.98-.42*approach);
    }else if(id==='rory'&&first)free.act(.42+.41*first,.07);
    head.rotation.y+=gait.gaze*approach+aside;
    head.rotation.z+=gait.chin*approach;
    rig.emote?.('walk',reduced?4:t);
    balance.walk(beat,idle,settle,reduced,false,true);
    lead.flex();free.flex();
  }
  // Two close draws pass beside the cheek. Keep that extra cant for the
  // whole visit so the flight clears without a last-second head movement.
  const cant=id==='ivy'||id==='pearl'?.98:.26;
  // Leave the pupil visible on the lowest and highest doubles.
  const levelChin=({reg:-3.5,sal:-3.25,pearl:-2.25,joy:-2,eli:-1.5,
    ivy:-1.25,remy:-1,flo:-1,rhea:3.25,zap:1.5,flash:1}[id]||0)*rad;
  const level=new T.Euler(0,0,0,'YXZ'),counter=new T.Quaternion();
  // Both hands share a meeting point just beyond the front of the
  // jersey. Make room for the fabric and the lower ribs at collection.
  const ribs=p.fit.sections(-65)[0];
  const clearance=Math.min(1.86,Math.max(0,(ribs-39)/16,
    (p.fit.sections(-85)[0]-35)/20,(p.fit.belt-40)/19));
  function throwPose({wide=false,lean,pull,tilt,follow,a,shoulder,held,now,reduced,elapsed=-1,snap=0,reset=0,waiting=0,showboat=0,spares:count=2,motion,setup=0,focus=0,fetch,across=0,high=0,releaseRates,outgoing,expression,age,read,lens,sight},save=false){
    p.trinket?.hide();
    if(fetch!=null)reset=fetch;
    const clock=motion??(held?-.604+.379*pull:Math.max(elapsed,0));
    props.hide();

    const t=now/1000,wave=reduced?0:Math.sin(t*3)*smooth((Math.abs(clock)-.02)/.16);
    const {turn,elbow,type,spares}=style;
    // The gaze returns to the bed ahead of the chin and wrist. Fast
    // players and players who dip already lean into their normal draw.
    const ritual=reduced?null:preparation(id,clock,setup,reset,held,count,read,high,across);
    // A shorter lift creates a longer still address. The first and last
    // frames retain zero velocity, even when the clock is scrubbed.
    const rise=setup+3*(stance.lift-1)*setup*(1-setup);
    const lift=smooth(rise/(checkGrip?.91:readScore?.96:1));
    const relax=smooth((setup-.12)/.71);
    const settle=quick||type==='dip'?0:(type==='hold'?.004:.011)*relax;
    // The toe check finishes before the lifted hand reaches the eye.
    const look=smooth((setup-(checkFeet?.61:.47))/.315);
    const turnHead=checkFeet?smooth((setup-.47)/.52):smooth((setup-.26)/.62);
    // As the arm comes back up, the player exhales. Clear the face
    // and shoulders before the final draw so the delivery is unchanged.
    const inhale=reduced?0:smooth((3.35-focus)/.74)*smooth((focus-.89)/1.36);
    // The finish camera is selected from the score already on show.
    // Take a breath on the first address and let it out before the draw.
    const address=lens==='finish'&&!reduced&&!read&&clock<0?
      smooth((-clock-.231)/.317)*(1-.67*relax):0;
    const blinkAtRest=reduced?0:smooth(1-Math.abs(focus-2.36)/.113);
    const chest=stance.breath*smooth((setup-.076)/.734)+1.75*inhale+(ritual?.breath||0);
    // Let each player's pace show in the recovery. An early finish
    // keeps the remaining darts secured in the supporting hand.
    const finish=count===0?waiting+Math.max(0,waiting-.103)*(.152-.26*p.tempo):0;
    const exit=smooth((finish-.22)/.49);
    const posture=1-smooth((waiting-.287)/.36);
    const draw=pull*(1-snap);
    const depth=type==='dip'?Math.sin(pull*pi)*.093*(1-snap):0;
    const drive=type==='kick'?.099*follow:0;
    const leanOut=.068*exit+posture*(readyLean+depth+drive+.021*draw);
    const turnIn=style.shoulder*rad*(.8+.2*posture-.48*exit);
    const chin=posture*(style.lean*rad*.6+.008*(turn-10));
    p.sway.set(-3*pull+6*follow,wave,-4*follow+1.54*wave);
    frame.position.set(0,0,style.offset||0);frame.rotation.set(0,0,0);
    spine.rotation.set(-.046*draw+rad*(ritual?.weight||0),turnIn,
      -leanOut+.023*tilt+settle-rad*(ritual?.lean||0),'YXZ');
    spine.position.y=-110+wave*.62+chest;
    const watch=!finish&&id==='dot'&&waiting>.47?smooth((waiting-.47)/.38):0;
    // Carry the same sight picture through the exchange. The neck keeps
    // most of its set until the last dart, with a little give on the draw.
    const brace=reduced?draw:cant*posture+.12*draw;
    const incline=reduced?leanOut:posture*(readyLean+.021*brace+.12*(depth+drive));
    head.rotation.set(.002*(elbow-turn)-.06*brace,-turnIn-.024+.12*tilt+watch*.5,
      incline-chin-(lean*brace*.35-tilt*13)*rad+.039+.005*wave-watch*.52,'YXZ');
    const mark=across*frame.scale.z;
    // Give the player a beat to read the point. A quick action comes
    // out of its set earlier, a measured one keeps studying the wire.
    const beat=read?(read.seconds-.077)/(quick?.86:type==='check'?1.1:1):0;
    const result=read?.result||0;
    const turnAway=result?smooth((beat-.078)/.34)*(1-watch):0;
    const nod=turnAway*(1-smooth((beat-.37)/.29));
    const sting=result<0?smooth((beat-.027)/.147):0;
    // Only react to a call already made at the board. An ordinary
    // grouping dart and a scorer's withheld total keep their usual read.
    const miss=read?.missed&&expression==='miss';
    // A single can still complete a hundred. Acknowledge the actual
    // call on the final dart even when the intended treble was missed.
    const last=waiting>0;
    const cheer=read&&expression==='hit'&&(!read.missed||last);
    const publicDart=!reduced&&!result&&(miss||cheer);
    const rue=read?.missed&&!result&&!publicDart?smooth(beat/.129)*(1-smooth((beat-.24)/.21)):0;
    const elapsedRead=publicDart?read.seconds:0;
    // The motion clock changes sign as the two hands meet. Leave
    // the reaction at full weight across this handover, even on a retry.
    const backOnLine=clock<0?smooth((clock+.604)/.377):0;
    const answer=smooth((elapsedRead-.058)/.184)*(1-backOnLine)*
      (1-smooth((elapsedRead-(last?.72:.481))/(last?.47:.351)));
    const headBeat=answer*smooth((elapsedRead-.131)/.202);
    const recoil=headBeat*(1-smooth((elapsedRead-.41)/.37));
    // After the last missed bed Faye checks the slate to one side.
    // Let the eyes lead, then tighten one corner as the chin follows.
    const aside=id==='ice'&&last&&read?.missed&&!result&&!cheer?
      smooth((read.seconds-.361)/.102)*(1-.27*smooth((read.seconds-.663)/.219)):0;
    const tighten=aside?smooth((read.seconds-.425)/.183)*aside:0;
    if(!reduced){
      head.rotation.y-=.022*(sight?.chin.x??across)*frame.scale.z;
      head.rotation.z+=.019*(sight?.chin.y??high)-.028*inhale+.034*address+ritual.chin*rad;
      if(turnHead){
        head.rotation.y-=turnHead*(readScore?.19*frame.scale.z:checkGrip?.13:0);
        head.rotation.z-=turnHead*(readScore?.066:checkGrip?.237:checkFeet?.29:0);
      }
      head.rotation.y+=.236*tighten;
      head.rotation.z-=.102*tighten;
      if(result>0){
        head.rotation.y+=(quick?.385:type==='hold'?.14:.27)*turnAway;
        head.rotation.z+=(type==='lob'?.093:.036)*turnAway-(quick?.188:.114)*nod;
        head.rotation.x+=.064*nod;
        if(id==='ida'){
          // On a confirmed checkout, let the medals catch the light.
          // The shoulder opens before she lifts her chin to the crowd.
          spine.rotation.y+=.21*turnAway;
          spine.rotation.z+=.083*turnAway;
          head.rotation.z+=.165*smooth((beat-.21)/.34);
        }
      }else if(result<0){
        head.rotation.y+=.14*turnAway-(quick?.118:.069)*nod*Math.sin(beat*14);
        head.rotation.z-=.172*turnAway+.051*nod;
        head.rotation.x-=.065*nod;
      }else if(miss&&publicDart){
        const side=readScore||quick&&!checkGrip?1:-1;
        const hold=type==='hold'||type==='check';
        const shake=quick?Math.sin((elapsedRead-.195)*13.8):.22;
        const chinLift=answer*(1-smooth((elapsedRead-.269)/.276));
        head.rotation.z+=.034*chinLift-(hold?.029:.048)*headBeat;
        head.rotation.x+=side*(hold?.067:.048)*headBeat;
        head.rotation.y+=side*(.031*headBeat+.043*shake*recoil);
      }else{
        head.rotation.z-=.041*rue;
        if(cheer)head.rotation.z+=(last?.11:.05)*(.58*headBeat-recoil);
      }
    }
    // The spare hand can start down before contact. Keep the lid,
    // brow and jaw set through flight, then let the jaw go as the
    // player reads the dart. A new draw takes priority on fast visits.
    // A held poster and the waiting player have no live sight line.
    const active=!reduced&&motion!=null&&sight!==null;
    const inFlight=outgoing||!held&&elapsed>=0;
    const seen=active?(sight?.seconds??read?.seconds??(inFlight?-1:Infinity)):Infinity;
    const hold=1-smooth((seen-.038)/(quick?.187:.224));
    const collect=reset*(1-hold);
    const addressSet=smooth((clock+.604)/focusTime)*(1-smooth((clock-.08)/.12));
    const set=Math.max(addressSet,hold)*(1-showboat);
    const strain=Math.max(pull,hold);
    const intent=(.57+.43*strain)*(1-.61*follow*(1-set));
    // Retain each player's asymmetry but close Joy's snarl a little
    // further as she lines up.
    const character=intent*(1-(id==='joy'?.84:.705)*set);
    // Ease the exhale out as the palms meet. The delivery clock
    // rewinds here to prepare the next throw.
    const exhale=read?1-smooth((reset-.79)/.21):1;
    const breath=.04*open*set*smooth((clock+.07)/.14)*exhale;
    if(reduced)rig.animate(.11,-.19,.91,0,0);
    else{
      const wince=sting*smooth(1-Math.abs(beat-.345)/.104);
      const corners=(sting+1.26*rue)*(.68+1.22*Math.max(0,smile));
      blink(t,.92+.08*strain-.75*showboat,-.33+.25*showboat,.07-.23*watch-.39*sting,
        -.53*intent+relax*.25+showboat*.51-(.306+.248*brow)*set+.27*sting+.46*address+.226*tighten,
        Math.min(1,.066+.147*intent+.11*(checkGrip?look:0)+narrow*set+.78*wince+.19*rue+.88*blinkAtRest+.127*tighten),
        .058*follow*(1-set)+breath+.038*chest+.246*address,
        -.07-.12*intent+.44*showboat+.38*tilt-press*set-corners-.28*tighten,
        .08*draw*(1-set)+.21*showboat-1.1*tighten,result?1:Math.max(posture*(1-reset),1-smooth((seen-.194)/.14)));
    }
    // Only an impact that's already visible on the board is allowed
    // to interrupt concentration. A new draw takes the face back.
    if(result){
      if(hold)rig.emote?.('think',t,hold*character,set,collect);
      rig.emote?.(result>0?'win':'lose',Math.max(0,beat),result>0?.94:.51,hold);
    }else if(publicDart){
      // Start and end on this player's set face. The wrist can still
      // be transferring the next dart when the reaction is at its peak.
      rig.emote?.('think',t,character,set,collect);
      if(answer>0){
        const cue=last?(miss?'left':read.missed?'call':'score'):(miss?'wire':'bed');
        rig.emote?.(cue,elapsedRead,answer*(last?1:miss?.74:.212));
      }
    }else if(read){
      // A high single can be a small disappointment. Keep the same
      // brow and cheek under that response while the next dart rises.
      rig.emote?.('think',t,character,set,collect);
      const cue=expression||(read.missed?'miss':null);
      const strength=smooth(beat/.15)*(1-smooth((beat-.214)/.261));
      if(cue&&strength>0)rig.emote?.(cue==='miss'?'single':'bed',read.seconds,
        strength*(1-.9*Math.max(draw,set))*(cue==='miss'?.49:.36));
    }else if(expression&&!reduced&&age>=0&&age<.85){
      // A fast follow-up can start while the last hit is still playing.
      // The draw falls away on the forward stroke but the eyes stay set.
      const aiming=Math.max(draw,set);
      rig.emote?.(expression,age,(1-smooth((age-.53)/.32))*(1-.84*aiming));
    }else{
      rig.emote?.('think',reduced?0:t,reduced?.66:character,reduced?.5:set,collect);
      if(sight?.cue){
        const respond=smooth((seen-.079)/.178)*(1-smooth((seen-.376)/.322));
        rig.emote?.(sight.cue,seen,(sight.cue==='score'?.41:.52)*respond*(1-set));
      }
    }
    const {upper,fore,hand,dart}=lead;
    upper.position.y=free.upper.position.y=-1;
    if(!reduced){
      if(p.id==='rory'){
        const flick=.16*pull-.25*follow;
        spine.rotation.x+=flick;
        upper.position.y=6*pull-5*follow;
      }
      if(id==='vito'&&showboat){
        // Vito turns across his body towards camera two. Leave the
        // throwing arm on line and give way to a checkout reaction.
        const turn=showboat*(1-turnAway);
        head.rotation.y+=.84*turn;
        head.rotation.z-=.071*turn;
        head.rotation.x+=.057*turn;
      }
      if(p.id==='len')head.rotation.z+=(.16-.128*posture)*follow;
      // Counter the shoulders in the neck, never in the throwing chain.
      const roll=.12*spine.rotation.x-.046*cant*posture;
      level.set(roll,turnIn,-incline+.023*tilt);
      head.quaternion.premultiply(counter.setFromEuler(level));
      head.quaternion.premultiply(counter.copy(spine.quaternion).invert());
    }
    dart.visible=held&&tilt<.4&&waiting<.12;
    delivery(spine,lead,{...style,across:mark,high},p.draw,ritual?.time??clock,()=>trajectory({x:across,y:high,releaseRates}));
    if(lift){
      // The elbow leads, the point settles last. Rotate the whole grip
      // with the wrist before the thumb rolls the steel in the pads.
      const down=drop-.34*style.elbow+stance.lower;
      const bend=fold+.16*style.roll+stance.fold;
      const wrist=smooth(rise/(checkGrip?.83:quick?.92:.8));
      upper.rotateZ(-rad*down*lift);
      upper.rotateY(-rad*(openSide+stance.side)*smooth((rise-.12)/.71));
      fore.rotateZ(rad*bend*smooth(rise/(checkGrip?.88:.93)));
      hand.rotateZ(rad*(drop-.34*style.elbow-fold-.16*style.roll+tip+.46*(stance.lower-stance.fold))*wrist);
      hand.rotateX(-rad*style.roll*.69*wrist);
    }
    if(ritual)prepareGrip(lead,ritual,clock,held);
    airborne.visible=!!outgoing&&!reduced;
    const raised=id==='dot'&&!reduced&&reset>0;
    exchange(lead,free,rack,{type,carrier:id,raised,height:spares+(type==='kick'?7*pull:0),count,willTake:held,wave,reset,watch,waiting,finish,build:p.width,hip:p.fit.seat,clearance,offerHeight:ritual?.offer,
      liftArc:ritual&&held&&reset?liftArcFor(id,high):null});
    const curl=Math.min(1,(style.set-6)/17+.18*draw+(type==='push'?-.32:type==='check'?.22:0));
    releaseHand(lead,clock,reset,curl,held,ritual,id==='riff',raised);
    const footing=balance.throwWeight(wave,draw,wide,finish,save);
    if(airborne.visible){
      trajectory(outgoing).pose(airborne,outgoing.age);
      airborne.position.y-=frame.position.y;
      // The arc lives in the lane, the mesh in the player's frame.
      airborne.position.z-=frame.position.z;
    }
    // Keep both eyes on the called bed until the arm comes down.
    // The head absorbs the larger turn and the pupils finish the look.
    const point=sight||read;
    const aim=active?v(boardFace,bullHeight-p.fit.floor+boardUnit*(point?.y??high),boardUnit*(point?.x??across)):
      v(572,384-p.fit.floor+22.2*(read?.y??high),22.2*(read?.x??across));
    // A little less chin up or down on the most tilted addresses.
    // Keep the trim steady through extension and the next draw.
    if(active&&levelChin)head.rotateZ(levelChin*posture*(1-turnHead)*(1-turnAway));
    if(inhale)aim.y-=14*inhale;
    if(aside)aim.lerp(v(572,320-p.fit.floor,-247*frame.scale.z),aside);
    if(look&&readScore)aim.lerp(v(572,320-p.fit.floor,247),look);
    if(id==='vito'&&showboat){
      // The eyes lead both ways. Camera two sits below his board
      // sight, across the lane from the throwing shoulder.
      const glance=showboat/.8;
      aim.lerp(v(815,-70,-600*frame.scale.z),waiting>.37?glance*glance:glance*(2-glance));
    }
    eyeLine(aim,(1-watch)*(active?1:.97)*(1-turnAway),active);
    if(look&&checkGrip){
      const glance=stance.eyes==='hand'?free.hand:dart;
      eyeLine(glance.localToWorld(v(0,0,0)),look*.87);
    }
    if(look&&checkFeet)eyeLine(v(95,-p.fit.floor,13),look*.82);
    if(read&&watch)eyeLine(free.fore.localToWorld(v(41.6,0,0)),.89*watch);
    if(save)return footing;
    lead.flex();free.flex();
  }
  // One step back from the mat. Keep all three darts with the
  // waiting player, eyes on the board until the double has landed.
  function watchThrow(time,acknowledge,ready=0,incoming){
    throwPose({wide:true,lean:p.lean*ready,pull:0,tilt:0,follow:0,a:-70*ready,shoulder:0,held:true,
      now:1000*(time+ready*(1.12-(incoming?.lead??0)-time)),setup:1,spares:2,waiting:.62*(1-ready),
      across:ready*(incoming?.sight.x??0),high:.4+((incoming?.sight.y??.4)-.4)*ready});
    // Rest the throwing wrist in the same separated position used
    // after a visit, this time retaining the dart between the pads.
    lead.dart.visible=true;
    const turn=smooth((acknowledge-.13)/.58);
    const nod=smooth((acknowledge-.19)/.33)*(1-smooth((acknowledge-.52)/.48));
    head.rotation.z+=.02*Math.sin(time*3.7)*(1-ready)-.21*nod+.052*turn;
    head.rotation.y+=.27*turn*frame.scale.z;
    // He watches the bed with lips pressed. Release that tension
    // before the nod, then meet the winner's eye.
    if(acknowledge>=0&&id==='stan'){
      // Catch the finish, let out a breath, then give the winner his due.
      const surprise=Math.sin(pi*smooth(acknowledge/.52));
      const respect=smooth((acknowledge-.37)/.49);
      const shut=smooth(1-Math.abs(acknowledge-.407)/.094);
      head.rotation.y-=.045*respect;
      head.rotation.z-=.023*respect;
      rig.animate(.124+.87*shut+.009*respect,.02+.22*surprise+.13*respect,
        .95-.43*surprise-.025*respect,.016*respect,-.042*nod,
        .022+.124*surprise,-.37+.047*surprise+.64*respect,.09+.176*respect,
        {arch:-.13-.18*surprise,inner:.19+.36*respect,hold:.39*turn});
    }else{
      blink(time,.94,-.01,.04,-.56+.51*turn,.19-.12*turn,.022+.051*nod,-.68+.4*turn,-.25);
      if(acknowledge>=0)rig.emote?.('lose',acknowledge,.64);
    }
  }
  function collectAtBoard(t,darts,tops=false){
    airborne.visible=lead.dart.visible=false;
    for(const d of rack)d.visible=false;
    props.hide();
    p.trinket?.hide();
    const phase=exchangeEnds({frame,p,spine,lead,free,head,blink,balance},t,darts,tops);
    const row=tops?15:-44;
    if(t<3.25)eyeLine(v(572,384-p.fit.floor+22+row*smooth((t-2.26)/.31),-6),.89*(1-smooth((t-2.85)/.3)));
    rig.emote?.('walk',t);
    return phase;
  }
  function stepIn(t,incoming,live=false){
    // Transfer the weight and lift the arm before the next chapter.
    // Continue into the first draw without resetting the wrist.
    const untilSet=Math.max(0,5.43-t);
    // exchange() already eases the wrist as the elbow comes up.
    if(!live)watchThrow(t,-1,Math.max(0,1-untilSet/.69),incoming);
    // Wait with both feet down. Accelerate out of the wait, keeping
    // heel strikes on the same 435 ms beats as the recorded steps.
    const step=3-untilSet/.435;
    const beat=step<-.72?-.87+Math.max(0,step+1.02)**2/.6:step;
    const moving=smooth((beat+.87)/.43)*(1-smooth((beat-2.3)/.7));
    const side=99*(1-smooth((t-3.78)/1.46)),yaw=.33*(1-smooth((t-4.59)/.55));
    balance.walk(beat,.44*Math.sin(t*3.3),0,false,{side,yaw});
    spine.rotation.y+=.084*Math.cos(beat*pi)*moving;
    head.rotation.y-=yaw;
    const down=1-smooth((t-4.01)/.43);
    head.rotation.z-=.06*moving*Math.sin(beat*pi)+.31*down;
    // Carry all three darts at the belt, with a little opposite swing.
    // Preserve the grip and orientation as the hands rise to the set.
    const carry=1-smooth((t-4.68)/.48);
    if(carry)for(const arm of [lead,free]){
      const {upper,fore,hand}=arm;
      const from=upper.quaternion.clone(),bend=fore.quaternion.clone();
      // Stan carries the lead dart upright. Lift the wrist with the
      // forearm to keep its natural bend while the elbow swings.
      const wrist=live&&arm===lead?hand.quaternion.clone():null;
      const palm=from.clone().multiply(bend).multiply(hand.quaternion);
      const swing=arm.side*moving*Math.cos(beat*pi);
      if(wrist)arm.reach(61+5*swing,-92+3*swing,7,.4,palm,.44);
      else arm.reach(56+5*swing,-99+3*swing,-10*arm.side,.4,palm,.44);
      upper.quaternion.slerp(from,1-carry);
      fore.quaternion.slerp(bend,1-carry);
      if(wrist)hand.quaternion.copy(wrist);
      else hand.quaternion.copy(upper.quaternion).multiply(fore.quaternion).invert().multiply(palm);
    }
    // His eyes catch the outgoing player a fraction before his chin
    // turns. Breathe out on the pass and settle back on the bed.
    const glance=smooth((t-4.17)/.20)*(1-smooth((t-4.77)/.23));
    const nod=smooth((t-4.24)/.34)*(1-smooth((t-4.75)/.38));
    const inhale=Math.sin(pi*smooth((t-3.56)/1.84));
    const halfSmile=smooth((t-4.18)/.41)*(1-smooth((t-4.95)/.43));

    head.rotation.y+=.27*nod;
    head.rotation.z+=.038*inhale-.083*halfSmile;
    head.rotation.x+=.044*nod;
    // In the shorter 121 handover his actual first draw is already
    // running beneath the walk. Retain that expression into the plant.
    if(live){lead.flex();free.flex();return glance;}
    const shut=smooth(1-Math.abs(t-5.14)/.092);
    // Lower the brows into the same concentration as the first draw.
    const focus=smooth((t-5.16)/.27);
    rig.animate(.085+.036*halfSmile+.885*shut+.065*focus,-.097+.33*nod-.16*halfSmile+.045*focus,
      .93-.28*inhale-.01*focus,.07,-.07,.021+.058*inhale-.011*focus,-.14+.362*halfSmile,
      .041*(1-focus)+.12*halfSmile,{arch:-.135*nod,inner:.41*(1-focus)+.19*nod});
    if(focus)rig.emote?.('think',1.12-(incoming?.lead??0),.57*focus);
    lead.flex();free.flex();
    return glance;
  }
  // Mick meets Stan's glance, lays the open glove across his heart
  // and returns one nod. Start relaxing the fists during the cutaway
  // so the same action also plays continuously on the fixed cameras.
  function acknowledge({t,weight}){
    const turn=smooth((t+.12)/.43),settle=smooth((t-.81)/.58);
    const touch=smooth((t+.04)/.52),arc=Math.sin(pi*touch);
    const dip=smooth((t-.32)/.28)*(1-smooth((t-.62)/.43));
    const breath=Math.sin(3.5*t+.85);
    // During the cutaway, blend from the actual held pose sampled at
    // this instant. Seeking straight into the nod needs no prior frame.
    const from=weight<1?[spine,head,lead.upper,lead.fore,lead.hand,free.upper,free.fore,free.hand]
      .map(joint=>[joint,joint.quaternion.clone()]):[];
    lead.dart.visible=false;
    for(const dart of rack)dart.visible=false;
    lead.upper.position.y=free.upper.position.y=-1;
    frame.position.set(0,(1-weight)*frame.position.y+weight*(1.2*breath-3.1*dip),0);
    frame.rotation.set(0,-.09,0);
    spine.rotation.set(.014*breath-.037*turn,.32+.13*turn,-.027-.091*dip,'XYZ');
    head.rotation.set(.051*turn-.029*dip,-.27+.09*weight+.29*turn-.06*settle,
      .04+.044*turn-.29*dip-.038*settle,'YXZ');
    p.sway.lerp(v(3*breath+5*arc,-5*dip,3*breath+6*arc),weight);
    // Clear the placket on the arc. The heel of the hand and the
    // finger pads come to rest together on the curve of the jersey.
    const chest=p.fit.sections(-23)[0]+11.35;
    lead.reach(61+(chest-61)*touch+9*arc,-49+28*touch+6*arc,8-39*touch,.85);
    palmAt(lead,-.15,.74+1.04*touch,.48-.13*touch);
    lead.act((.41+.2*touch)*weight,1-weight);
    free.reach(34,-84-2*settle,-13,.97);
    palmAt(free,.42,-1.17,-.41);
    free.act(.31*weight,1-.87*weight);
    for(const [joint,pose] of from)joint.quaternion.slerp(pose,1-weight);
    lead.flex();free.flex();
    // Briefly lower his eyes with the nod. Let the smile return
    // as the chin rises to meet the other player.
    const close=smooth((t-.449)/.133)*(1-smooth((t-.635)/.131));
    const smile=smooth((t-.69)/.51);
    rig.animate(.097+.88*close,.39-.18*dip+.086*smile,
      .42+.54*dip-.17*smile,-.12,-.154*dip,
      .085-.069*dip+.037*smile,.44-.196*dip+.24*smile,-.027,
      {arch:.081-.152*smile,inner:.79-.15*smile});
  }
  // Mick has followed the last throw to the front foot. Let that
  // shoulder sink as he winces, then catch the dart again with his
  // eyes a fraction before lifting his chin.
  function rue(t,sight){
    const sting=smooth((t+.06)/.23)*(1-smooth((t-.24)/.31));
    const sigh=smooth((t-.04)/.5),back=smooth((t-.66)/.38);
    const away=sigh-back,peek=smooth((t-.53)/.17);
    spine.rotation.x+=.07*sigh;
    spine.rotation.z-=.084*sigh-.032*back;
    spine.rotation.y+=.16*sigh;
    lead.upper.position.y-=2.6*sigh;
    head.rotation.set(.065+.146*sting+.059*away,-spine.rotation.y-.051+.37*away,
      .074-.085*sting-.24*away+.028*back,'YXZ');
    rig.animate(.18+.62*sting,-.27-.25*sting+.11*back,.95,
      -.22*away,-.43*away,.067+.19*sting-.036*back,-.91-.22*sting,-.21-.41*sting,
      {arch:.17+.62*sting,inner:.37+.27*sigh});
    eyeLine(v(572,384-p.fit.floor+22.2*sight.y,22.2*sight.x),.88*(1-sigh+peek));
    lead.flex();
  }
  // The ordinary review cuts from a fifth-speed replay to the
  // player's celebration. Evaluate that last pose once per performer,
  // even on a direct seek. A live result or a bespoke film has its own
  // earlier shot and never uses this pose.
  let lastShot;
  function carryRelease(delivery){
    const feet=throwPose(delivery(),true);
    function arm(A){
      const bones=[A.upper,A.fore,A.hand],rot=bones.map(n=>n.quaternion.clone());
      const y=A.upper.position.y,curl=A.fromRelease();
      return (weight,fingers)=>{
        A.upper.position.y+=weight*(y-A.upper.position.y);
        bones.forEach((n,i)=>n.quaternion.slerp(rot[i],weight));
        if(fingers)curl(fingers);
      };
    }
    return {feet,lead:arm(lead),free:arm(free),face:rig.fromRelease(),
      shoulder:spine.quaternion.clone(),chin:head.quaternion.clone(),hair:p.sway.clone()};
  }
  function endPose(data){
    const time=data.seconds/(quick?.89:style.type==='check'?1.09:1);
    const from=data.follow&&time<.37&&(lastShot??=carryRelease(data.follow));
    const settleArms=from?()=>{
      const close=1-smooth((time-.026)/.184);
      // Carry some speed out of the replay. The elbow rounds
      // the low point while the hand curls into the gesture.
      const u=clamp(time/.283),take=(1-u)*(1-u);
      // The clock needs a closed pinch from the first frame.
      from.lead(take*(1+1.59*u),p.trinket?0:close);
      if(take)p.trinket?.follow(lead);
      from.free(1-smooth(time/.212),close);
    }:null;
    airborne.visible=false;
    p.trinket?.hide();
    props.hide();
    const {answer}=data;
    const turn=answer?.weight===1?1:reaction({p,frame,spine,lead,free,head,blink,
      rack,pocket:style.spares,clearance,settleArms,...data});
    if(answer)acknowledge(answer);
    // Let the celebration give way to the acknowledgement during
    // the cutaway. A fixed-camera replay sees the whole transition.
    const weight=answer?.weight||0;
    const win=id==='riff'&&data.encore?'turnUp':'win';
    if(weight<1)rig.emote?.(data.rivalWon?win:'lose',data.seconds,(data.big?1:.82)*(1-weight));
    if(data.notice)turnToMick({lead,free,spine,head,rig,p},data.seconds,data.notice);
    if(from){
      spine.quaternion.slerp(from.shoulder,1-smooth(time/.34));
      head.quaternion.slerp(from.chin,1-smooth((time-.046)/.247));
      p.sway.lerp(from.hair,1-smooth(time/.31));
      from.face(1-smooth((time-.009)/.168),1-smooth((time-.049)/.12));
    }
    balance.celebrate(turn,!!data.wide,from?.feet,time);
    if(from){
      // Catch the near seats with the eyes before turning to
      // them. The chin and the raising hand follow the glance.
      const glance=smooth((time-.061)/.073)*(1-smooth((time-.143)/.122));
      if(glance)eyeLine(v(470,49,160*frame.scale.z),.84*glance);
    }
    return turn;
  }
  function eyeLine(camera,weight,lane=false){
    const eye=head.worldToLocal(camera.clone()).sub(v(lane?18.66:29,rig.eyeY,0));
    const distance=eye.length();
    eye.divideScalar(distance||1);
    rig.track(eye,weight,lane?distance:0);
  }
  // Use the eye opposite the dart. The entire rig, including the eye
  // socket, already mirrors across the lane for a left-hander.
  const playerEye=()=>head.localToWorld(v(26,rig.eyeY,-rig.eyeZ));
  return {frame,enter,trajectory,pair:{spine,rig,balance,lead,free,rack},watchThrow,collectAtBoard,stepIn,playerEye,reach:style.reach+.82*style.hinge,crest,endPose,rue,throwPose,airborne,nape:rig.nape,p,support:free.hand,stance:balance.suit,setFlight:lead.setFlight,eyeLine,props,head,fingers:lead.hand};
}

// Blocking in camera coordinates (horizontal, extra distance, height, arc).
const walkMarks={
  sid:[-16,33,-28,.62],
  dot:[14,12,7,.6],sal:[0,24,-3,.63],silk:[10],gauge:[-21,53,2,.22],
  kit:[13,-17,1,.15],nora:[15,22,1,.22],flash:[-24,3,3,.2],chip:[-8,40],
  ice:[0,-21,5,.16],len:[17,-13,3,.12],big_dave:[13,33],treble_hunter:[14],
  nervy_nigel:[7,-7,3,.2],steady_eddie:[17,-19,3,.19],pub_shark:[13,-26,1,.08],
  pearl:[21,17,10,.22],zap:[-14,34,1,.15],ida:[0,9,12],marge:[22,31,9],
  nell:[21,6,4],brock:[-33,19],pip:[-20,12],basil:[-12,67],reg:[3,28],vera:[-8,6,3],
  dino:[19,8,7],frank:[-27,18],gus:[-22,38,7],ada:[-21,14],rhea:[-7,31],rory:[0,12],
  stan:[9,32],raf:[-1,31],ivy:[16,12],pat:[-28,33],flo:[0,-17,6],alf:[17,10],
  lex:[-24,11,5,.22],tess:[-13,32],remy:[-9,103,0,.29],eli:[-22,48,12,.28],joy:[-9,19,5],vito:[19,62,0,.33]
};
const eyeContact={sid:.31,dot:.55,sal:.38,nervy_nigel:.14,gauge:0,chip:.57,silk:.55,
  vera:.32,pip:.09,brock:0,stan:0,lex:.31,flo:.05,reg:.31,frank:.24,ida:.27,alf:.18};
export function playerCamera(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.5,2800);
  const insetCamera=new T.PerspectiveCamera();
  const gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  const canvas=gl.domElement;
  canvas.className='player-camera';canvas.setAttribute('aria-hidden','true');
  gl.toneMapping=T.ACESFilmicToneMapping;
  gl.toneMappingExposure=1.02;
  gl.shadowMap.enabled=true;
  gl.shadowMap.type=T.PCFSoftShadowMap;
  gl.info.autoReset=false;
  scene.add(new T.HemisphereLight(0xfff6f0,0xb1a5a2,.56));
  function light(hex,i,x,y,z){
    const l=new T.DirectionalLight(hex,i);
    l.position.set(x,y,z);scene.add(l);return l;
  }
  const keyLight=light(0xfff1eb,4.78,431,383,284);
  keyLight.castShadow=true;
  Object.assign(keyLight.shadow.camera,{left:-178,right:178,top:181,bottom:-181,near:170,far:1040});
  keyLight.shadow.camera.updateProjectionMatrix();
  keyLight.shadow.mapSize.set(1024,1024);
  keyLight.shadow.bias=-.00041;
  keyLight.shadow.normalBias=.46;
  const rim=light(0x78daff,3.61,-3.52,1,-3);
  const top=light(0xffbc82,2.63,-2.4,3.45,.21);
  const edge=light(0xffc88b,2.93,-3.21,1,2);
  const fill=light(0xe3e3ff,.66,3,1,-3);
  const footlight=light(0xffc499,.21,2,-2,2);
  const air=beam(scene),deck=runway(scene);
  let actor,key,arena,room,reflect;
  const portrait=new T.PerspectiveCamera();
  portrait.layers.set(1);
  for(const node of scene.children)if(node.isLight)node.layers.enable(1);
  function reflectGlass(){
    const {inset,mirror}=actor.props;
    if(!inset||!mirror(camera,portrait))return false;
    const target=gl.getRenderTarget();
    gl.setRenderTarget(inset);
    try{gl.render(scene,portrait);}
    finally{gl.setRenderTarget(target);}
    return true;
  }
  // A film can alternate two throwers. Keep one rig off camera while
  // its opponent plays. Both share the renderer, scenery and light rig.
  let spare;
  function releaseRigResources(rig){
    const resources=new Set();
    rig.frame.traverse(mesh=>{
      if(mesh.isMesh){resources.add(mesh.geometry);resources.add(mesh.material);}
    });
    for(const resource of resources)resource.dispose();
    rig.props.dispose();
    rig.p.print.dispose();
    rig.p.paint?.dispose();
    rig.p.trinket?.dispose();
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    canvas.classList.add('unavailable');
    // Detach the old context's disposal callbacks while it is lost.
    // Keep both posed rigs and their CPU data for the first restored
    // frame. The stage, baize and lighting belong to the camera.
    if(actor)releaseRigResources(actor);
    if(spare)releaseRigResources(spare);
  });
  canvas.addEventListener('webglcontextrestored',()=>canvas.classList.remove('unavailable'));
  function releaseSpare(){
    if(spare){releaseRigResources(spare);spare=null;}
  }
  function select(host,rv,palette,venue=document.body.dataset.venueMood,house,pair=false){
    const id=rv.id;
    if(!pair)releaseSpare();
    room?.hide(id!==key);
    if(id!==key){
      const found=spare?.p.id===id?spare:null;
      if(!found)releaseSpare();
      if(actor){
        scene.remove(actor.frame);
        if(pair)spare=actor;
        else releaseRigResources(actor);
      }
      if(found){actor=found;scene.add(actor.frame);}
      else actor=actorRig(scene,palette,rv.flightHex,rv.id,rv.name,rv.visitNumber);
      key=id;
    }
    actor.setFlight?.(rv.visitNumber);
    arena=venue==='ally_pally';
    const hand=actor.frame.scale.z;
    keyLight.position.z=196*hand;
    keyLight.color.set(arena?'#fffbf7':'#fff2de');
    rim.position.z=-3*hand;edge.position.z=2*hand;
    const lights=houseLights[house]||(arena?houseLights.arena:houseLights.pub);
    // Keep the venue colour on the silhouette with a neutral
    // component where the same source catches the inside of the hand.
    rim.color.set(lights[0]).lerp(new T.Color(0xfff6ef),.41);
    top.color.set(lights[1]);
    edge.color.set(lights[2]);
    rim.intensity=arena?6.88:5.35;
    edge.intensity=arena?3.44:2.9;
    const winter=house==='palace';
    gl.toneMappingExposure=winter?1.1:1.02;
    keyLight.intensity=winter?3.35:4.78;
    top.intensity=winter?2.2:2.63;
    if(winter){
      rim.intensity=3.2;
      edge.intensity=.46;
      keyLight.color.set(0xfff3e0);
      top.color.set(0xfaba74);
      rim.color.set(0x8adee6);
    }
    fill.intensity=winter?1.2:.66;
    footlight.intensity=winter?.06:.21;
    host.prepend(canvas);
    const green=deck.venue(house);
    reflect??=reflectedBaize(deck.reflectance);
    reflect(actor,-actor.p.fit.floor);
    air.venue?.(host,house,lights,green,hand,-actor.p.fit.floor);
    return actor.p.paint?.ready;
  }
  function frame(w,h,x,y,z,tx,ty,tz,fov=30,entrance=false,near=.5,pull=0){
    const resize=w!==canvas.width||h!==canvas.height;
    if(resize)gl.setSize(w,h,false);
    if(resize||camera.fov!==fov||camera.near!==near){
      camera.near=near;camera.far=near>1?8100:2800;
      camera.aspect=w/h;camera.fov=fov;camera.updateProjectionMatrix();
    }
    camera.position.set(x,y,z);
    camera.lookAt(tx,ty,tz);
    gl.info.reset();
    actor.nape();
    const reflected=entrance&&reflectGlass();
    air.frame?.(gl,camera,deck.floor);
    // Both views see the same shadow casters under a fixed stage key.
    // If the glass already drew that map, reuse it for this frame only.
    const update=gl.shadowMap.autoUpdate;
    if(reflected)gl.shadowMap.autoUpdate=false;
    try{
      if(pull)return room.follow(gl,camera,pull);
      gl.render(scene,camera);
    }finally{gl.shadowMap.autoUpdate=update;}
  }
  // A rolled grip can hide the flight behind the knuckles. Ada and
  // Flo draw under their hair. Keep a clear line through thick frames
  // to the far pupil. These marks never follow the hand or the score.
  const gripRoom=id=>id==='ada'||id==='flo'?1:smooth((actionFor(id).roll-5)/11);
  // Space for broad curls, hats and a moving ponytail at full draw.
  const hairRoom={riff:.72,basil:1,flo:1,rhea:1.18,chip:.47,marge:1,ice:.47,sal:.47,nell:.47,pearl:.47};
  const eyeRoom={gauge:.562,vera:.64,dino:.71,stan:.68};
  // Account for a wide back shoulder and the near elbow on the
  // most side-on stances. Keep the centre steady through all three darts.
  // Framing offsets for the narrow, single-player cut. Balance the
  // free elbow at full draw against the fingertips 80 ms after release.
  const elbowRoom={sid:9,len:8,stan:8,treble_hunter:5,alf:5,remy:5,gus:2};
  const laneMarks={brock:49,len:56,rhea:43,treble_hunter:57,alf:57,ada:58,ezra:60,nora:62,pub_shark:62,pat:65,ice:68,vera:67,steady_eddie:66};
  // The deepest draws pass the cheek. Give them a little more room
  // behind the elbow without hiding the eyes on the shorter strokes.
  const reverseMarks={
    brock:1.37,ada:1.48,len:1.5,treble_hunter:1.5,ice:1.51,ida:1.52,nora:1.53,
    steady_eddie:1.52,remy:1.56,flo:1.59,pat:1.61,tess:1.62,flash:1.62,ezra:1.65,alf:1.68,
    gauge:1.83,rhea:1.9,ivy:1.88,pearl:1.88,dot:1.89,rory:1.9,raf:1.92,kit:1.92,nervy_nigel:1.93,
    chip:1.94,eli:1.98,vera:1.98,vito:1.98,sal:2,basil:2.02,big_dave:2.02,joy:2.12,marge:2.18,nell:2.18
  };
  function pose(data){
    deck(null);
    air(data.reduced?null:data.now/1000,arena);
    // The belt can enter shot during a handover on either layout.
    actor.throwPose({...data,wide:true});
    const hand=actor.frame.scale.z;
    // The score used to sit below the thrower on short and stacked cuts.
    // Keep that optical frame for the hands, opening the lower edge down
    // to the screen behind the score. The live canvas still tops out at 900.
    const extend=data.compact?(data.stacked?100/93:97/83):1;
    const aspect=Math.max(.61,Math.min(2.4,(data.aspect||600/406)*extend));
    const h=Math.round(Math.min(900,1120/aspect)),w=Math.round(h*aspect/extend);
    function shoot(...shot){
      if(extend===1)return frame(w,h,...shot);
      camera.setViewOffset(w,h,w*(1-extend)/2,0,w*extend,h*extend);
      try{frame(w,h,...shot);}finally{camera.clearViewOffset();}
    }
    // Stay wide through impact. Once the deciding dart has counted,
    // cut to the player's face, leaving the other half on the wire.
    const recover=data.read?.recover;
    if((recover&&data.read.seconds>.096)||(data.read?.result&&data.read.seconds>.158)){
      const head=actor.head.localToWorld(v(0,31,0));
      const crown=Math.max(42,(actor.crest-31)*actor.head.scale.y);
      // On an early finish Dot checks her watch with the spare darts in hand.
      const check=actor.p.id==='dot'&&data.spares&&!recover;
      const medals=actor.p.id==='ida'&&data.read.result>0&&!recover;
      const height=medals?Math.max(222,157/aspect):check?Math.max(234,214/aspect):
        recover?Math.max(data.compact?216:204,2.29*crown+45,188/aspect):Math.max(174,2.32*crown+36,152/aspect);
      const pan=(medals?.054:check?.04:recover?.164:.11)*aspect*height;
      const tilt=medals?crown-height*.445:check?crown-height*.336:recover&&data.compact?
        crown-height*.372:Math.max(crown-height*.323,-height*.085);
      const yaw=check?.292:recover?.718:.544,c=Math.cos(yaw),s=Math.sin(yaw);
      const x=head.x+s*pan,y=head.y+tilt,z=head.z+c*pan*hand;
      const length=524;
      shoot(x+c*length,y-10,z-s*length*hand,
        x,y,z,2*Math.atan(.5*height/length)/rad);
      return;
    }
    if(data.lens||data.stacked!==undefined){
      // Keep the change of hands in shot. Measure the player from
      // crown to belt, so the tripod stays still through the draw.
      const tight=data.lens==='last';
      const rail=!tight&&(!data.lens||data.lens==='rail'||data.stacked&&aspect>1.32);
      const id=actor.p.id,finish=data.lens==='finish';
      const curls=id==='ada'||id==='flo',edge=id==='sal'?.36:gripRoom(id);
      const mark=rail?.71+.088*edge:tight?.573+.132*edge:finish?.592+.14*edge:.648+.132*edge;
      const yaw=id==='ada'?.8:id==='flo'?.864:Math.min(mark,eyeRoom[id]||1);
      const c=Math.cos(yaw),s=Math.sin(yaw),length=rail?655:tight?978:780;
      const build=Math.max(0,actor.p.width-1);
      const crown=Math.max(42,(actor.crest-31)*actor.head.scale.y);
      // Ronnie stands to the right and reaches across the board.
      // Keep his fingertips on screen at the narrowest aspect.
      const side=actor.frame.position.z;
      const sweep=tight?(hairRoom[id]||0):0;
      const span=(rail?264:tight?234:254)+side+(tight?17:25)*edge+
        (id==='ice'?16:0)+(tight&&curls?16:0)+9*sweep;
      // Make room for the two-line score caption on short phones and
      // the palm carrying spares near the belt. Keep the tripod fixed
      // through the visit, including the handover between the two palms.
      const short=data.compact&&!data.stacked;
      const narrow=short&&aspect<1.04;
      const low=.5*Math.max(0,-55-actor.p.carryHeight);
      const room=narrow?.588:data.compact?.65:data.stacked?.71:.695;
      const close=Math.max(205+55*build,narrow?248:data.compact?231:0);
      const height=Math.max((span+44*build)/aspect,tight?close:(crown+154+low)/room);
      // Leave the outer puff clear of the edge in the narrow reverse.
      const puff=id==='ice'?8*(1-smooth((aspect-.94)/.31)):0;
      const pan=(rail?64:tight||finish?53:58)+(tight?13:10)*edge+5*build+(rail?.43:.78)*side-puff-3*sweep;
      const level=Math.max(crown-height*(data.stacked?.435:short?.404:.355),
        -height*(data.compact?.25:.22));
      const x=12+actor.reach+s*pan,y=actor.p.fit.chin+25+level,z=(c*pan-17)*hand;
      shoot(x+c*length,y+(rail?5:tight?-85:finish?-38:-14),z-s*length*hand,
        x,y,z,2*Math.atan(.5*height/length)/rad);
      return;
    }
    const height=['marge','ice','rory','pip','ida','dot','eli','tess','vito'].includes(actor.p.id)?16:7;
    // Show the whole span from the supporting elbow to the extended
    // hand at release. Portrait panels need less perspective bias.
    const span=Math.max(.982,1.223/aspect);
    const width=actor.p.width-1;
    const easeIn=Math.min(.1,aspect-1.22);
    const narrow=1-smooth((aspect-1.245)/.155);
    const distance=(403+.72*height+Math.max(0,Math.min(56,156*width)))*(1+.062*easeIn)*span*(1+.022*narrow);
    const a=.716,c=Math.cos(a),s=Math.sin(a);
    const centre=56-26*width+18*easeIn-narrow*(elbowRoom[actor.p.id]||0);
    const shift=centre-56*s-10*c+.72*actor.frame.position.z;
    const cx=56+s*shift+actor.reach,cz=(10+c*shift)*hand;
    shoot(cx+c*distance,33+height,cz-s*distance*hand,
      cx,16+height,cz,30.9);
  }
  function walk({t,reduced,aspect,approach=false,pixelHeight=1050}){
    const a=Math.max(.38,Math.min(3,aspect||.8));
    const h=Math.round(Math.min(1050,1180/a,Math.max(1,pixelHeight)));
    deck(null);
    air(reduced?null:t,arena,'walk',t);
    actor.enter(t,reduced);
    if(approach&&!reduced&&t<actor.p.speed*1.39+.22){
      deck(actor,t,arena);
      const push=smooth(t/(actor.p.speed*1.73)),centre=actor.frame.position.x*.89;
      const yaw=(actor.p.id==='dot'?.85-.97*smooth(t/1.398):.91-1.11*push)*actor.frame.scale.z;
      const dist=(actor.p.fit.floor+169)*2.13*Math.max(1,.665/a);
      const level=(107-actor.p.fit.floor)*.5-22;
      frame(Math.round(h*a),h,centre+dist*Math.cos(yaw),-35+27*push,Math.sin(yaw)*dist,centre,level,0,30,true);
      return true;
    }
    const k=reduced?1:smooth((t-.84)/1.56);
    const push=reduced?1:smooth((t-.48)/2.22);
    const id=actor.p.id;
    // Waist-up portrait with extra space on the side of a prop or salute.
    const [zBias=0,extra=0,height=0,arc=.12]=walkMarks[id]||[];
    const dist=(701-push*(221-extra)+(id==='rhea'?28*(1-push):0))*Math.max(1,1.009/a);
    const yaw=(.48-arc*k)*actor.frame.scale.z;
    const x=Math.cos(yaw)*dist,y=-8+push*52,z=Math.sin(yaw)*dist;
    const lens=eyeContact[id]??.72;
    if(!reduced)actor.eyeLine(v(x,y,z),lens*smooth((t-1.39)/.87));
    frame(Math.round(h*a),h,x,y,z,2,-29+push*(42+height),zBias*push,30,true);
  }
  function result({seconds,rivalWon,big,aspect,spares=0,encore=false}){
    const a=Math.min(2,Math.max(.72,aspect||1.12));
    const h=Math.round(Math.min(806,1080/a));
    deck(null);
    air(seconds+1.2,arena,'result',seconds);
    const turn=actor.endPose({seconds,rivalWon,big,wide:true,spares,encore});
    const push=smooth(seconds/2.13);
    const angle=(actor.p.id==='dot'?.17-.28*turn:.47-.21*turn)*actor.frame.scale.z;
    const wide=['sid','raf','nell','ada','marge','gus','remy','zap','pearl','dino','rhea','basil','joy','reg','flash','nervy_nigel'].includes(actor.p.id);
    const tall=['dot','ida','rory','lex','marge','ice','joy','frank','ivy','vito','tess','pip'].includes(actor.p.id);
    const large=['big_dave','treble_hunter','brock','alf','chip','rory','vera','flo','pat','sal','ezra'].includes(actor.p.id);
    const dist=(tall?538:488)-23*push;
    // Flo opens both hands wide in defeat. Mick draws his arms
    // close as he turns away. Keep his face in the light.
    const close=!rivalWon&&actor.p.id==='flash',palmsOut=!rivalWon&&actor.p.id==='flo';
    const reach=Math.max(dist,(close?468:palmsOut?626:large?612:wide?591:actor.p.id==='dot'?540:513)/a);
    const x=reach*Math.cos(angle),z=reach*Math.sin(angle),y=36+18*turn;
    actor.eyeLine(v(x,y,z),(actor.p.id==='dot'?smooth((seconds-1.8)/.46):turn)*.59);
    frame(Math.round(h*a),h,x,y,z,4,(tall?29:18)+6*push,0,30);
  }
  // The player on the rail looks from the other player to
  // the board. After the outside wire, look across once and come
  // back to the double. Leave the acknowledgement to watchThrow.
  function observe(plan,waiting){
    const {throws,travel,landed}=plan;
    const last=throws[landed-1],age=last?last.t-travel:-1;
    const board=v(boardFace,bullHeight-actor.p.fit.floor,0);
    if(last){
      const prior=throws[landed-2]?.sight;
      const read=smooth((age-.057)/.097);
      board.y+=boardUnit*((prior?.y??0)*(1-read)+read*last.sight.y);
      board.z+=boardUnit*((prior?.x??0)*(1-read)+read*last.sight.x);
    }
    const t=waiting?age-2.37:throws[0].t;
    const eyes=waiting?smooth((t-.109)/.147)*(1-smooth((t-.674)/.126)):
      1-smooth((t+.62)/.134);
    const chin=waiting?smooth((t-.147)/.272)*(1-smooth((t-.715)/.333)):
      1-smooth((t+.55)/.31);
    const {head,pair:{rig}}=spare;
    // Turn the head part way toward the point and let the eyes lead.
    // Keep both bearings at equal distance while interpolating.
    const origin=head.localToWorld(v(18.66,rig.eyeY,0));
    const other=actor.playerEye().sub(origin).setLength(origin.distanceTo(board)).add(origin);
    const target=head.worldToLocal(board.clone().lerp(other,chin)).sub(v(18.66,rig.eyeY,0));
    head.rotateY(-.65*Math.atan2(target.z,target.x));
    head.rotateZ(.58*Math.atan2(target.y,target.x));
    const release=waiting?smooth((t-.13)/.23)*(1-smooth((t-.634)/.34)):0;
    const shut=waiting?smooth(1-Math.abs(t-.729)/.086):0;
    const press=waiting?smooth((t-.82)/.32):smooth((t+.56)/.36);
    const calm=spare.p.id==='stan';
    rig.animate(.178+.104*press-.052*release+.849*shut,
      -.35-.17*press+.23*release,.973-.16*release,0,0,
      .014+.078*release,(calm?-.55:-.33)-.147*press+.112*release,-.14+.154*release,
      {arch:-.089-.32*release,inner:.16+.31*release});
    spare.eyeLine(board.lerp(other,eyes),1,true);
  }
  // Only the director includes the second player. Keep both on the
  // same floor, outside one another's action, using the shared lights.
  function twoShot(plan,width,h,reaction,waiting,still){
    const {elapsed,segment}=plan,hand=actor.frame.scale.z;
    const witness=segment===3||waiting,ratio=width/h;
    const narrow=1-smooth((ratio-.61)/.71);
    const progress=waiting?smooth(elapsed/6):witness?smooth(reaction/plan.reply):smooth((elapsed+plan.lead)/1.07);
    const time=segment===3?plan.end+reaction:plan.start+plan.lead+elapsed;
    const lane=-hand*(211-63*narrow);
    spare.watchThrow(time,witness?reaction:-1);
    const anchor=spare.frame;
    anchor.position.set(-272,spare.p.fit.floor-actor.p.fit.floor,lane);
    anchor.rotation.y=Math.atan2(lane,840);
    scene.add(anchor);
    if(!still&&(!witness||waiting))observe(plan,waiting);
    else{
      const aim=v(572,384-actor.p.fit.floor,0);
      if(witness)aim.lerp(v(28,34,0),smooth((reaction-.37)/.23));
      spare.eyeLine(aim,.85);
    }
    spare.nape();
    room?.hide();
    deck(null);
    actor.frame.visible=!witness;
    const dist=witness?324-24*progress:552-46*progress;
    let target,eye,lens;
    if(witness){
      target=spare.head.localToWorld(v(9,22,0));
      target.y-=14;
      eye=target.clone().add(v(dist,4,-.41*dist*hand));
      lens=27+8*narrow;
    }else{
      target=v(14,28-20*narrow,lane*.32);
      eye=v(dist,55,hand*(44-32*narrow));
      lens=29+17*narrow;
    }
    try{
      frame(width,h,eye.x,eye.y,eye.z,target.x,target.y,target.z,lens);
    }finally{
      scene.remove(anchor);actor.frame.visible=true;
    }
    return {angle:Math.atan2(eye.z-target.z,eye.x-target.x),dist};
  }
  // Stay over Stan's shoulder for the answer. The two nods have
  // physical eye targets, even if the viewer scrubs straight here.
  function returnGlance(plan,width,h,since){
    const hand=actor.frame.scale.z;
    const ratio=width/h,narrow=1-smooth((ratio-.65)/.81),hold=smooth(since/1.5);
    const anchor=spare.frame;
    spare.watchThrow(plan.end+plan.cheer+plan.reply+since,plan.reply+since);
    anchor.position.set(-272,spare.p.fit.floor-actor.p.fit.floor,-211*hand);
    anchor.rotation.y=-.88*hand;
    scene.add(anchor);
    actor.frame.rotation.y+=2.12*hand;
    spare.eyeLine(actor.playerEye(),.86);
    const dip=smooth((since-.29)/.2)*(1-smooth((since-.795)/.189));
    actor.eyeLine(spare.playerEye(),.9-.54*dip);
    spare.nape();
    room?.hide();deck(null);
    // Rise over the shoulder on tall screens. Mick's hand has to clear
    // the blue cuff on his chest, including the dip of the nod.
    const x=-518+19*hold-98*narrow,z=(-214+8*hold-44*narrow)*hand;
    const target=v(-64+28*narrow,16-9*narrow,(-61+9*narrow)*hand);
    try{
      frame(width,h,x,51+66*narrow,z,target.x,target.y,target.z,23+8*narrow,false,4);
    }finally{scene.remove(anchor);}
    return {angle:Math.atan2(z-target.z,x-target.x),dist:Math.hypot(x-target.x,z-target.z)};
  }
  function changeEnds(plan,width,h,seeking,board){
    const next=plan.arrival,tops=plan.back;
    const out=next?spare:actor,incoming=next?actor:spare;
    const old=next?reviewClock(next.visit+next.end-next.start,next.tempo,next.id,next):plan;
    const t=next?plan.start+plan.lead+plan.elapsed-next.impacts[2]:plan.throws[2].t-plan.travel;
    room??=decider(scene);
    room.show(out,old);
    // On a paused seek the outgoing rig may have no previous pose.
    // Fit its shoulders to the preceding film step, then put the
    // scored darts back for the visible handover.
    if(next&&seeking){
      out.collectAtBoard(t-1/60,room.darts(),tops);
      room.show(out,old);
    }
    const phase=out.collectAtBoard(t,room.darts(),tops);
    if(phase>.71)room.clearMarks();
    const anchor=spare.frame,second=tops?!!next:t>=REVERSE_TO_MICK;
    if(second){
      let glance=next?0:incoming.stepIn(t,plan.incoming);
      if(tops&&t<4.27){
        // Shortening steps land on the two recorded strikes, then
        // Stan plants his front foot at 6.464 s on his own throw clock.
        const dt=t-3.947;
        const beat=2+dt*(2.96+.43*dt);
        glance=incoming.stepIn(5.43+.435*(beat-3),null,true);
      }
      // The reverse angle holds the incoming player's floor from the
      // first step. Changing stage height at the score swap jolts the stand.
      const offset=out.p.fit.floor-incoming.p.fit.floor;
      out.frame.position.y+=offset;
      for(const dart of room.darts())dart.position.y+=offset;
      scene.add(anchor);
      const floorLook=1-smooth((t-3.97)/.43);
      if(!tops)incoming.eyeLine(v(572*(1-floorLook),384*(1-floorLook)-incoming.p.fit.floor,0),.97);
      if(glance)incoming.eyeLine(out.playerEye(),.89*glance);
      spare.nape();
    }
    const {eye,target,fov}=changeLens(t,out,incoming,width,h,tops,board);
    const y=second||tops?0:incoming.p.fit.floor-out.p.fit.floor;
    eye[1]+=y;target[1]+=y;
    room.mask(eye[0]);
    deck(second?incoming:out,t,arena,true);
    try{
      frame(width,h,...eye,...target,fov,false,4);
    }finally{
      if(second)scene.remove(anchor);
    }
    return {angle:Math.atan2(eye[2]-target[2],eye[0]-target[0]),dist:Math.hypot(...eye.map((x,i)=>x-target[i]))};
  }
  // The second feed shares the clock, geometry and GL context. Only
  // the scissored part clears. The board cannot show a future hit.
  function targetInset(plan,width,h,opening){
    const left=opening?.x??Math.round(.61*width),y=opening?.y||0;
    const w=opening?.w||width-left,height=opening?.height||h;
    room??=decider(scene);
    room.show(actor,plan);
    const shot=filmAngle(opening?'board':'target',plan,actor,w/height,0);
    const view=insetCamera;
    view.position.copy(shot.pos);
    view.lookAt(shot.target);
    view.aspect=w/height;
    view.fov=shot.filmLens;view.near=shot.near;view.far=8100;
    // Lift the number ring above the arithmetic on landscape.
    if(opening&&opening.y===0){
      const size=.604-opening.header;
      view.fov=2*Math.atan(Math.tan(view.fov*rad*.5)*Math.max(1,.79*Math.min(1,w/height)/size))/rad;
      view.setViewOffset(w,height,0,height*(.5-opening.header-.5*size),w,height);
    }
    view.updateProjectionMatrix();
    room.mask(shot.pos.x);
    actor.frame.visible=false;
    try{
      gl.setViewport(left,y,w,height);
      gl.setScissor(left,y,w,height);
      gl.setScissorTest(true);
      gl.render(scene,view);
    }finally{
      if(opening)view.clearViewOffset();
      gl.setScissorTest(false);
      gl.setViewport(0,0,width,h);
      gl.setScissor(0,0,width,h);
      actor.frame.visible=true;
      room.hide();
    }
  }
  // A scout film has its own camera, with the same skeleton, clock and
  // delivery used in competition. It is deterministic when scrubbing.
  const extraHeight={rhea:10,reg:5,ice:5,pearl:5};
  function scout(seconds,aspect=16/9,resolution=1440,side='director',orbit=0,insets,still=false,story,seeking=false,stands){
    const width=Math.round(resolution),h=Math.round(width/aspect);
    const {id,tempo,draw,lean}=actor.p;
    const hand=actor.frame.scale.z,clock=id==='dot';
    const plan=reviewClock(seconds,tempo,id,story);
    const {throws,age,elapsed,segment,visit,replay,reaction,detailEnd}=plan;
    const inLane=segment===1||segment===2;
    const wall=inLane||side==='oche'||side==='player'||side==='board';
    if(!wall)room?.hide();
    const stage=side==='full'||(side==='director'&&seconds<actor.p.speed*1.39+.22);
    const vertical=smooth((1.05-aspect)/.57);
    const close=!stage&&!inLane;
    // Sid carries his order bag out wide. On Ronnie's 141 the
    // invitation reaches further towards the side and reverse lenses.
    const encore=segment===3&&id==='riff'&&!still&&plan.from===141;
    const span=encore?(['front','side','reverse'].includes(side)?1.38:1.1):
      segment===0&&id==='sid'?1.13:.927;
    const reach=stage?Math.max(1,.709/aspect):Math.max(1,(close?span:1.37)/aspect);
    let angle,dist,target,high,track=0,filmLens=30;
    const manual=side==='side'||side==='front'||side==='reverse';
    const holdLens=segment===3&&manual&&!story&&!still;
    // In the fifth-speed replay the room is lit on its own clock.
    // Keep the same spectators and beams moving through the change of speed.
    const filmClock=holdLens?4.5+(reaction-plan.separation)/5+seconds-reaction:
      story&&inLane?plan.start+plan.lead+plan.elapsed:seconds;
    air(filmClock,arena,segment===0?'walk':segment===3?'result':segment===2?'replay':'visit',
      segment===3?seconds-reaction:segment===2?age:seconds,stands);
    function poseAt(clock){
      const cycle=throwCycle(clock.throws,draw,lean,tempo,actionFor(id).type==='check',false);
      return {...cycle,sight:still?null:filmSight(clock),setup:still?0:cycle.setup,wide:true,
        lean,tilt:0,now:(clock.elapsed+1.12)*1e3,reduced:false};
    }
    const focus=laneMarks[id]??72;
    // Share the slow-motion tripod with the first frame of the
    // celebration. The review can start at either end of this cut.
    function replayLens(at,scale,slow=true){
      if(side==='reverse'){
        // Open up the throwing arm as the flight leaves the cheek.
        const mark=reverseMarks[id]??1.75;
        return {angle:mark-Math.min(.52,mark-1.28)*smooth((at+.184)/.43),
          target:v(78,26,14*hand),dist:Math.max(390,610/(scale*aspect)),high:id==='nell'?-88:46};
      }
      if(side==='front')return {angle:-.18,target:v(focus-25,18,14*hand),dist:438,high:4};
      // Keep the far marker's sleeve outside the side shot.
      const span=Math.min(640,500+100*aspect)/(scale*aspect);
      return {angle:-1.27+Math.min(.24,.41*Math.max(0,aspect-1.94)),
        target:v(slow?Math.min(84,focus+30):72,slow?31:10,14*hand),dist:slow?Math.max(395,span):511,high:4};
    }
    const cycle=inLane?poseAt(plan):null;
    if(cycle)actor.throwPose(cycle);
    if(story&&spare&&side==='respect'){
      scene.add(spare.frame);
      try{
        const {eye,target,fov,angle,dist}=respect(actor,spare,seconds-reaction,width/h,insets);
        deck(aspect<.91?actor:null,seconds,arena,true);
        spare.nape();
        frame(width,h,...eye,...target,fov,false,4);
        return {angle,dist};
      }finally{
        if(spare.pair.shade)spare.pair.shade.visible=false;
        scene.remove(spare.frame);
      }
    }
    if(story&&spare&&(side==='change'||side==='duel'&&plan.arrival))return changeEnds(plan,width,h,seeking,insets?.board);
    if(story&&spare&&side==='waiting')return twoShot(plan,width,h,-1,true,still);
    if(story&&side==='rue'){
      const regret=elapsed-plan.at.at(-1)-plan.travel-1.21;
      room?.hide();
      deck(null);
      actor.rue(regret,plan.sights.at(-1));
      const dist=388+116*vertical;
      frame(width,h,dist,42,dist*.13*hand,5,36,0,31);
      return {angle:.13,dist};
    }
    if(story&&spare&&(side==='duel'||side==='witness')){
      return twoShot(plan,width,h,seconds-reaction-(plan.cheer||0),false,still);
    }
    if(story&&(side==='close'||side==='split')&&inLane){
      room?.hide();
      deck(null);
      const zoom=smooth((throws[plan.featured].t+2.4)/2.5);
      // In portrait, see past the open palm to the aiming eye. Turn
      // the other way in landscape so the follow-through points into
      // the board inset or passes to the right of the score panel.
      const split=side==='split',wide=split||aspect>1.38;
      const dist=419-14*zoom;
      const sight=actor.head.localToWorld(v(15,25,0));
      const angle=(wide?1.5-.03*zoom:-.89+.04*zoom)*hand;
      const aim=sight.clone().add(split?v(63,-10,10*hand):wide?v(-5,-31,10*hand):v(77,-30,7*hand));
      const at=aim.clone().add(v(dist*Math.cos(angle),27,dist*Math.sin(angle)));
      if(split)camera.setViewOffset(width,h,.199*width,.027*h,width,h);
      try{
        // Keep the full reach inside the shot through the wrist snap.
        const span=split?Math.max(216/aspect,106):wide?Math.max(230/aspect,120):Math.max(112/aspect,108);
        const fov=2*Math.atan(span/dist)/rad;
        frame(width,h,at.x,at.y,at.z,aim.x,aim.y,aim.z,fov);
      }finally{
        if(split)camera.clearViewOffset();
      }
      if(split)targetInset(plan,width,h);
      return {angle,dist};
    }
    // Hold both hands and the first hit together. The second dart
    // takes the full board on the existing cut. Leave story films alone.
    const showFirst=!story&&side==='director'&&segment===1&&elapsed<plan.at[1]+plan.travel-.098;
    const stack=showFirst&&aspect<1.09;
    const panel=stack?.331:.387,header=Math.min(.23,Math.max(.143,(insets?.top||0)+.02));
    const viewWidth=stack?width:Math.round(panel*width);
    const viewHeight=stack?Math.round(panel*h):h;
    const opening=showFirst?{x:stack||hand>0?0:width-viewWidth,y:h-viewHeight,w:viewWidth,height:viewHeight,header}:null;
    if(opening)room?.hide();
    else if(wall){
      room??=decider(scene);
      room.show(actor,plan);
      const cut=filmAngle(side,plan,actor,aspect,orbit,insets);
      if(cut){
        const {pos:p,target:q,angle,dist,filmLens,near}=cut;
        room.mask(p.x);
        deck(inLane?actor:null,seconds,arena,true);
        actor.frame.visible=inLane;
        const {shift}=cut;
        try{
          if(shift){
            actor.head.visible=false;
            camera.setViewOffset(width,h,width*shift.x,h*shift.y,width,h);
          }
          frame(width,h,p.x,p.y,p.z,q.x,q.y,q.z,filmLens,false,near,cut.pull);
        }finally{
          actor.frame.visible=true;
          if(shift){
            actor.head.visible=true;
            camera.clearViewOffset();
          }
        }
        return {angle,dist};
      }
    }
    if(segment===0){
      const [z=0,extra=0,y=0,arc=.24]=walkMarks[id]||[];
      const t=seconds;
      actor.enter(t,false);
      if(clock){
        const p=actor.head.localToWorld(v(3,29,0));
        const q=actor.p.trinket.hinge();
        if(side==='detail'&&seconds<1.58){
          const w=smooth(seconds/1.76);
          target=q.lerp(p,.034+.16*w);
          target.y-=26-12*w;
          angle=.19-.19*w;dist=157+59*w;high=-23+18*w;
        }else{
          const w=smooth((seconds-1.51)/2.15);
          target=p.lerp(q,.44-.17*w);
          target.y-=6.8+2*w;
          angle=-.028-.139*w;dist=294-33*w;high=-14+19*w;
        }
      }else{
        const w=smooth(seconds/3.73);
        target=v(-44*(1-w),-17+(31+y)*w,z*w);
        angle=.47-arc*w;dist=676-(252-extra)*w;high=-35+38*w;
      }
      track=(eyeContact[id]??.72)*smooth((t-1.6)/.95);
    }else if(segment===1||segment===2){
      const k=smooth((seconds-visit)/(replay-visit));
      // Frame the standing player once. Keep the spare hand at the belt
      // clear of the transport, even when it fades in during a delivery.
      const rail=Math.min(.28,Math.max(.14,insets?.bottom||0));
      const top=Math.max(103,actor.p.fit.chin+35+(actor.crest-31)*actor.head.scale.y);
      // Allow the whole forearm to straighten even in a narrow frame.
      const span=Math.min(640,500+100*aspect)/(reach*aspect);
      if(side==='director'&&(segment===1||seconds<replay+1.48)){
        // Compose in camera space. Height and width are measured at
        // the head, with the throwing side mirrored for a left-hander.
        const head=actor.head.localToWorld(v(0,31,0));
        const crown=Math.max(39,(actor.crest-31)*actor.head.matrixWorld.elements[5])+(extraHeight[id]||0);
        const sweep=hairRoom[id]||0,edge=gripRoom(id);
        const wide=smooth((aspect-.84)/.8),tall=1-smooth((aspect-.64)/.58);
        let yaw,pitch,height,minWidth,bias,level,lens;
        if(segment===1){
          // A steady waist-up three quarter. A narrower angle keeps both
          // hands inside the frame during the exchange on upright phones.
          const settle=smooth((cycle.waiting-.12)/.35);
          const upright=Math.min(.654+.042*k+.086*edge,eyeRoom[id]||1);
          yaw=upright*(1-wide)+(.772+.253*k)*wide;
          pitch=-.043+.015*k;
          height=(top+126)/(.9-rail)-6*k+47*settle;
          minWidth=267+24*k;
          bias=49+10*wide+6*k;
          level=.269-.022*settle-.033*smooth((aspect-.8)/.35);
          if(opening){
            if(stack){
              height=(top+116)/(.95-rail-panel);
              level=panel+.31*(1-rail-panel);
            }else{
              minWidth=312/(1-panel);
              yaw=.98;
              bias=51;
              height=(top+116)/(1-rail-header);
              level=header+.22*(1-rail-header);
            }
          }
          lens=706;
          head.lerp(v(12+actor.reach,56,-17*hand),.46);
        }else{
          const t=seconds-replay;
          // Look across the grip at address. Catch two short pickups
          // while the last dart is still coming up from the other hand.
          const w=smooth(t/1.48);
          const lift=id==='rhea'?1-w:id==='eli'?1-smooth(t/.67):0;
          yaw=.535+.034*wide+.074*w+.13*edge-(id==='rhea'?.057:0);
          if(eyeRoom[id])yaw=Math.min(yaw,eyeRoom[id]-.034);
          pitch=.035+.044*w;
          height=Math.max(123-12*w,2.08*crown+14)+(id==='rhea'?199:90)*lift;
          minWidth=222-30*w+29*sweep+lift*19;
          bias=48-19*w-4*sweep+lift*9+(id==='rhea'?15:0);
          level=.386-.071*tall-(.173-.041*tall)*lift;
          lens=id==='rhea'?477:397;
        }
        height=Math.max(height,minWidth/aspect);
        const tilt=Math.max(crown+10-height*.5,height*(level-.5));
        const pan=bias+wide*height*.026;
        const c=Math.cos(yaw),s=Math.sin(yaw),rise=Math.sin(pitch),flat=Math.cos(pitch);
        target=head.add(v(pan*s-tilt*c*rise,tilt*flat,(pan*c+tilt*s*rise)*hand));
        angle=-yaw;dist=flat*lens/reach;high=rise*lens;
        filmLens=2*Math.atan(height*.5/lens)/rad;
      }else if(segment===1&&side==='detail'&&age<detailEnd){
        // Follow the support palm, then cut to the last throw. Let the
        // camera drift a little less than the hand during either lift.
        const w=smooth((age+.5)/(detailEnd+.5));
        target=actor.support.localToWorld(v(34,1,5));
        target.lerp(v(68+actor.reach,-80,0),.23);
        // Come around the off hand so the two flights separate on
        // screen before the thumb and first finger take the barrel.
        target.x+=3;target.y+=1;
        angle=-.76+.212*w;dist=135-12*w;high=35+19*w;
      }else if(segment===1){
        target=v(71,4,10*hand);
        angle=-.67-.38*k;dist=494-20*k;high=-8+21*k;
      }else{
        const w=smooth((seconds-replay-1.48)/2.56);
        // Leave the face and grip close at full draw, then follow the
        // hand into the free space down the lane.
        const open=smooth((age+.24)/.30);
        target=v(focus-12+19*w+(83-focus)*open,58-40*w,12*hand);
        angle=-.86-.33*w;dist=282+111*w;high=-3+18*w;
        dist+=Math.max(0,span-360)*open;
      }
      if(segment===2&&side==='director'&&seconds>=replay+1.48&&seconds<replay+3.1){
        // Move across the image plane to keep the grip and face in shot,
        // then let the hand lead the cut out into the lane.
        const t=seconds-replay;
        const long=id==='flo'||id==='basil'||id==='pearl';
        const drift=long?24*(1-smooth((t-1.48)/1.62)):(id==='rhea'?3:13)*(1-smooth((t-1.48)/.85));
        const pan=drift*smooth((2.19-aspect)/.83);
        // At 30 degrees an eye line 40% down the frame sits 0.054
        // times the camera distance above centre. Leave room for hair.
        const eye=actor.head.localToWorld(v(26,31,0));
        const crest=({sal:10,dino:10,marge:10,ida:9,pearl:8,vera:3,reg:1,lex:0,
          nervy_nigel:0,pip:-1,ice:-1,chip:-1,nell:-1,eli:-1,rory:-2})[id]??-6;
        const limit=Math.max(crest-18,-21);
        const y=Math.max(eye.y-target.y-.054*dist,limit)-.054*dist*(reach-1);
        const lift=y*(1-smooth((t-1.7)/.98)),forward=lift*high/(dist*reach);
        target.x+=pan*Math.sin(angle)-forward*Math.cos(angle);
        target.y+=lift;
        target.z-=(pan*Math.cos(angle)+forward*Math.sin(angle))*hand;
      }
      if(side!=='director'&&side!=='detail'){
        const slow=segment===2;
        const cover=side==='cover';
        if(!slow&&(manual||cover)){
          // On upright phones fit the full reach. Short screens need
          // clear space at the sides for the score and playback buttons.
          const front=side==='front',reverse=side==='reverse';
          const belt=side==='side'?126:121;
          const height=Math.max((top+belt)/(.9-rail),(front?230:cover?277:318)/aspect);
          const short=smooth(((insets?.top||0)-.126)/.04);
          const lead=72+8*(1-smooth((aspect-.68)/.63));
          const level=(top-belt-rail*height)*.5;
          if(reverse){
            // Look under the elbow, preserving the angle that separates
            // the flight from the cheek. Keep the far marker off camera.
            const trim=hand<0?77*smooth((aspect-1.36)/.74):36*short;
            angle=reverseMarks[id]??1.75;
            target=v(lead-trim,level,14*hand);
            filmLens=hand<0?12:22;
          }else if(cover){
            // Direct the story from the throwing side. Keep the viewer's
            // manual front lens straight down the line.
            angle=-.72;
            target=v(54,level,21*hand+short*(hand<0?53:-16));
          }else if(front){
            angle=-.18;
            target=v(focus-25,level,14*hand+short*(hand<0?53:-16));
          }else{
            angle=-1.27+Math.min(.305,.41*Math.max(0,aspect-1.73));
            target=v(lead-24*short,level,14*hand);
          }
          dist=height/(2*Math.tan(filmLens*rad*.5)*reach);
          high=reverse?-.212*dist*reach:4;
        }else ({angle,target,dist,high}=replayLens(age,reach,slow));
      }
      if(side!=='director'&&!(segment===1&&side==='detail'&&age<detailEnd))
        target.x+=actor.reach;
      // Give the lowering arm a little space while the wide lens
      // stays locked to the oche for the first step.
      if(segment===1&&side!=='full'&&side!=='director'){
        const settle=smooth((cycle.waiting-.17)/.43);
        target.y-=12*settle;
        target.x-=5*settle;
        dist+=32*settle;
      }
    }else{
      const t=seconds-reaction;
      // Story time is relative to the finish. A separate edit can cue
      // the return shot directly at plan.reaction with 'acknowledge'.
      let answer;
      if(story&&id==='flash'){
        if(side==='acknowledge')answer={t,weight:1};
        else if(plan.cheer>=0&&plan.reply>0){
          const since=t-(plan.cheer+plan.reply),blend=Math.min(.4,plan.reply);
          if(since>-blend)answer={t:since,weight:smooth(1+since/blend)};
        }
      }
      const notice=side==='victor'&&story?.back&&id==='stan'?smooth((t-.84)/.35):0;
      const follow=story||still?null:()=>poseAt(reviewClock(reaction-1e-8,tempo,id,plan));
      const turn=actor.endPose({seconds:t,follow,rivalWon:true,big:true,wide:true,notice,answer,spares:3-plan.darts.length,encore});
      if(side==='victor'&&spare&&answer&&answer.t>=-.00051)
        return returnGlance(plan,width,h,Math.max(0,answer.t));
      const w=Math.max(smooth(t/2.75),answer?.weight||0);
      target=v(6,21+7*w,0);
      angle=clock?.09-.26*w:.45-.29*w;dist=520-105*w;high=8+16*w;
      track=(clock?smooth((t-1.8)/.46):turn)*.59*(1-notice);
      if(notice){
        // Lead his gaze left, opening up the frame for a descending palm.
        const pan=smooth((t-.905)/.61),tight=1-smooth((aspect-.62)/.9);
        // A wide ledger and a second control row leave a narrow gap on
        // short landscape screens. Frame the shot inside both margins.
        const {board,rail=0}=insets||{};
        const ledger=board&&!board.portrait?15.6*board.em/board.w:0;
        const room=notice*smooth((ledger-.303)/.055),rows=room*smooth((rail-.196)/.113);
        const slide=notice*Math.min(88,1280*Math.max(0,ledger-.303))+42*rows;
        target.z=(55-9*tight)*pan+slide;
        target.y-=(22+38*tight)*pan-8*room+31*rows;
        dist+=(69+106*tight)*pan+80*room+202*rows;
        high+=(15+74*tight)*pan;
        angle-=(.254*tight-.011)*pan+.93*slide/dist-.014*rows;
      }
      if(answer){
        // Leave room for the hand above the transport, and let his
        // eyes stay on Stan when the viewer changes camera.
        const {weight}=answer,push=smooth(answer.t/1.38);
        const {top=0,bottom=0,rail=0}=insets||{};
        const short=smooth((top-.12)/.06),caption=smooth((bottom-.18)/.07);
        let height=19+3*push-4*short-16*caption;
        let centre=-8+4*vertical+7*short,distance=424-14*push+43*short;
        if(rail>bottom+.01){
          // Two rows of controls. Fit hair through wrist between
          // the rows and leave the score clear on screen left.
          const span=173/Math.max(.35,1-top-rail);
          height=34+(top-rail)*span*.5;
          centre=36+31*smooth((1.45-aspect)/.32);
          distance=span/(2*Math.tan(filmLens*rad*.5))+23-11*push;
        }
        target.y+=weight*(height-target.y);
        target.z=weight*centre*hand;
        dist+=weight*(distance-dist);
        track*=1-weight;
      }
    }
    if(close){
      if(side==='front')angle=-.09;
      if(side==='side')angle=-1.21;
      if(side==='reverse')angle=1.49;
    }
    if(close&&vertical>0){
      // Match the eye line between the establishing shot and the close-up
      // even when the transport takes the bottom quarter of the phone.
      const eye=actor.head.localToWorld(v(8,31,0));
      const height=2*Math.tan(filmLens*rad*.5)*dist*reach;
      const y=eye.y-.183*height;
      target.y+=(y-target.y)*vertical;
    }
    if(holdLens&&seconds-reaction<.46){
      // Follow the turn off the board. Keep the established lens
      // width when the margin for a portrait phone changes.
      const scale=Math.max(1,1.37/aspect);
      const last=replayLens((reaction-plan.separation)/5,scale);
      const keep=1-smooth((seconds-reaction)/.46);
      last.target.x+=actor.reach;
      target.lerp(last.target,keep);
      high+=keep*(last.high-high);
      angle+=keep*(last.angle-angle);
      dist+=keep*(last.dist*scale/reach-dist);
    }
    // The three fixed cameras can still see the lamps overhead
    // and, in portrait, both shoes and their contact with the stage.
    deck(stage||inLane||holdLens?actor:null,seconds,arena,inLane);
    if(stage){
      const walk=segment===0,replay=segment===2;
      const advance=smooth(seconds/2.16);
      const k=actor.frame.position.x;
      const centre=walk?-29+advance*29:segment===3?0:41;
      dist=(actor.p.fit.floor+145)*2.06;
      // A low lens lets the feet stay in the same plane as the oche
      // during the approach. The orbit is additive when paused.
      target=v(centre+k*.74,(-actor.p.fit.floor+97)*.5,0);
      const entry=clock?.91-1.06*smooth(seconds/1.386):.93-1.091*smooth(seconds/(actor.p.speed*1.39+.22));
      const celebration=clock?-.136:encore?.25:.46;
      angle=orbit+(walk?entry:segment===3?celebration:replay?-1.34:-.81);
      high=62+23*advance;
    }
    const pos=v(Math.cos(angle)*dist*reach,high,Math.sin(angle)*dist*reach*hand).add(target);
    if(inLane&&!opening)room.mask(pos.x);
    if(track)actor.eyeLine(pos,track);
    if(opening&&!stack)camera.setViewOffset(width,h,-hand*viewWidth/2,0,width,h);
    try{frame(width,h,pos.x,pos.y,pos.z,target.x,target.y,target.z,filmLens,true,inLane?12:.5);}
    finally{if(opening&&!stack)camera.clearViewOffset();}
    if(opening)targetInset(plan,width,h,opening);
    return {angle:angle*hand,dist,returnView:opening?(stack?"top":hand>0?"left":"right"):""};
  }
  function product(view,lens,target){
    if(canvas.classList.contains('unavailable'))return false;
    const {width:w,height:h}=target;
    const ctx=target.getContext('2d');
    if(!ctx)return false;
    if(canvas.width!==w||canvas.height!==h)gl.setSize(w,h,false);
    gl.info.reset();
    gl.render(view,lens);
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(canvas,0,0);
    return true;
  }
  return {select,pose,walk,result,scout,product,releaseSpare,get left(){return actor?.frame.scale.z<0;},get stride(){return actor?.p.speed||1;},get stats(){return gl.info.render;}};
}
