// World-space walk-on floor. Foot contacts are projected from the live
// skeleton, including the heel lift and toe pivot. This lives exclusively
// in the player camera and never writes to the dartboard scene.
import * as T from '../../vendor/three/three.module.min.mjs?v=175';
import {boardFace,oche} from './lane-flight.mjs?v=175';
import {markerOffset,markerDepth} from './marker.mjs?v=175';

// Satin ebony toe board with a pale sight strip and rolled brass ends.
// The bevel stays dimensional when the analysis camera orbits the shoe.
function toeBoard(uniforms){
  const vertices=[],indices=[];
  const rings=[[0,0],[1,0],[6.2,.4],[7.1,.95],[7.74,1.8],[8,2.6]];
  const length=93,width=9,radius=5;
  const stride=20;
  for(const [j,[y,offset]] of rings.entries()){
    for(let k=0;k<4;k++)for(let n=0;n<5;n++){
      const a=(k+n*.25)*Math.PI/2;
      const x=k===0||k===3?width-radius:radius-width;
      const z=k<2?length-radius:radius-length;
      vertices.push(x+(radius-offset)*Math.cos(a),y,z+(radius-offset)*Math.sin(a));
      if(!j)continue;
      const i=j*stride+k*5+n,b=j*stride+(k*5+n+1)%stride;
      indices.push(i-stride,i,b,b,b-stride,i-stride);
      if(j===rings.length-1&&k*5+n>0&&k*5+n<stride-1)indices.push(j*stride,b,i);
    }
  }
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  shape.setIndex(indices);
  const finish=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      varying vec3 p;
      uniform float line;
      uniform vec3 steps[8];
      void main(){
        float end=abs(p.z),y=p.y;
        float top=smoothstep(6.8,8.,y);
        float brush=.95+.05*sin(.67*p.z+.48*y);
        float lamp=.76+.24*cos(.026*p.z+.31);
        float polish=.61+.38*pow(.5+.5*cos(.084*p.z+.32*y),6.);
        float roll=1.-smoothstep(.18,.79,abs(y-7.12));
        vec3 brass=vec3(1.,.67,.26)*polish*brush;
        brass+=vec3(.69,.52,.34)*roll;
        vec3 c=mix(vec3(.037,.046,.068),vec3(.18,.21,.24),top);
        c+=roll*vec3(.23,.28,.29);
        float cap=max(smoothstep(81.,82.,end),1.-smoothstep(.61,1.44,abs(end-78.)));
        c=mix(c,brass,cap);
        float band=1.-smoothstep(4.6,5.9,abs(p.x));
        c=mix(c,vec3(.99,.925,.78)*(.91+.09*lamp),band*top*(1.-cap));
        float groove=1.-smoothstep(.0,1.12,abs(y-2.51));
        c*=.59+.41*smoothstep(.2,2.5,y)-.26*groove;
        float bolt=length(vec2(p.x,end-86.));
        c=mix(c,vec3(.083,.058,.041),1.-smoothstep(2.6,3.22,bolt));
        c=mix(c,brass+.2,1.-smoothstep(1.77,2.24,bolt));
        float ao=0.;
        for(int i=0;i<8;i++){
          vec2 d=p.xz+vec2(line+9.,0.)-steps[i].xz;
          ao=max(ao,exp(-dot(d,d)/359.-.04*max(0.,steps[i].y)));
        }
        gl_FragColor=vec4(c*(1.-.61*ao),1.);
      }
    `
  });
  return new T.Mesh(shape,finish);
}

// Tileable yarn and varnish variation. Mip levels settle the fibres at
// grazing angles, including on a high-density portrait screen.
function grain(){
  const size=256,bytes=new Uint8Array(size*size*4);
  let state=885;
  for(let i=0;i<bytes.length;i++){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    bytes[i]=state>>>24;
  }
  const map=new T.DataTexture(bytes,size,size,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  return map;
}

export function runway(scene){
  const points=Array.from({length:8},()=>new T.Vector3());
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const joints=Array.from({length:13},()=>new T.Vector3());
  const uniforms={
    baizeReflectance:{value:new T.Color(0xa91729)},baize:{value:0},arenaTint:{value:0},time:{value:0},
    markerFeet:{value:new T.Vector2(boardFace-markerDepth,markerOffset)},
    stage:{value:0},line:{value:0},spotX:{value:0},grain:{value:grain()},
    steps:{value:points},joints:{value:joints}
  };
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 world;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:`
      varying vec3 world;
      uniform vec3 steps[8];
      uniform vec2 markerFeet;
      uniform float stage,time,arenaTint,line,spotX,baize;
      uniform vec3 baizeReflectance;
      uniform vec3 joints[13];
      uniform sampler2D grain;
      float perimeter(float a){return 868.+43.*sin(3.*a+.11)+54.*cos(2.*a);}
      float sq(float x){return x*x;}
      float soft(float x,float w){return exp(-sq(x/w));}
      float edge(float x){
        float aa=clamp(.52*fwidth(x),.31,5.);
        return smoothstep(-aa,aa,x);
      }
      float pin(float x,float w){
        float aa=clamp(.54*fwidth(x),.32,6.);
        return (1.-smoothstep(w-aa,w+aa,abs(x)))*min(1.,1.35*w/aa);
      }
      // The key follows the throwing side. The penumbra widens as the
      // body rises, with a second tight occlusion at the actual sole.
      float shade(vec2 p,vec3 a,vec3 b){
        vec2 d=b.xy-a.xy;
        float f=clamp(dot(p-a.xy,d)/max(.01,dot(d,d)),0.,1.);
        vec3 q=mix(a,b,f);
        vec2 v=(p-q.xy)/q.z;
        return exp(-dot(v,v));
      }
      float contact(vec2 p,vec3 a,vec3 b,float r){
        vec2 d=b.xz-a.xz;
        float f=clamp(dot(p-a.xz,d)/max(.01,dot(d,d)),0.,1.);
        vec3 q=mix(a,b,f);
        float h=max(0.,q.y);
        float l=length(p-q.xz);
        float sole=1.-smoothstep(r-3.,r+5.+.19*h,l);
        return (.69*sole+.46*soft(l,23.+h*.33))*exp(-.084*h);
      }
      void main(){
        vec2 p=world.xz;
        float side=abs(p.y),border=side-148.;
        vec3 cool=mix(vec3(.18,.78,.82),vec3(.34,.62,1.),arenaTint);
        vec3 warm=mix(vec3(1.,.61,.24),vec3(1.,.38,.49),arenaTint);
        vec3 gold=vec3(1.,.762,.383);
        vec2 nap=texture2D(grain,p/134.).rg-.5;
        vec2 wood=texture2D(grain,p*vec2(.00082,.0097)).rg-.5;
        float light=soft(p.x-spotX,239.)*soft(p.y,179.);
        float white=soft(p.x+302.,262.)*soft(p.y-18.,156.);
        float lamp=soft(p.x-30.+.48*p.y,164.);
        float key=.91*light+.36*white+.071*lamp;
        float fill=.29+.71*soft(p.x+55.,464.);
        // The same reflectance illuminates the undersides of the kit.
        float power=(.39+.83*key)*fill;
        vec3 fromCarpet=baizeReflectance*power*power;
        vec3 carpet=max(vec3(0.),1.055*pow(fromCarpet,vec3(1./2.4))-.055);
        carpet+=.01*vec3(.81,.85,1.);
        carpet+=.022*wood.y+.077*nap.x+.037*nap.y;
        float fold=soft(p.x+212.,206.);
        carpet+=.05*cool*soft(p.y-133.+p.x*.1,79.)*fold;
        carpet+=.061*warm*soft(p.y+130.-.26*p.x,101.)*lamp;
        // Grosgrain edge with a narrow gold rule and linked lozenges.
        float seam=edge(border+24.);
        vec3 band=mix(vec3(.139,.029,.063),vec3(.018,.089,.107),baize)*(.67+.47*fill)+.04*nap.y;
        carpet=mix(carpet,band,seam);
        float tile=abs(mod(p.x+32.,64.)-32.);
        float motif=tile*.344+abs(border+12.)-7.7;
        float stitch=.69*pin(border+25.,1.34)+.64*pin(border+1.6,1.42)
          +.19*pin(motif,.91)+.24*pin(tile*.75+abs(border+12.),2.8);
        carpet=mix(carpet,gold*(.72+.26*light+.16*nap.x),stitch);
        // The outside deck catches the warm footlights in perspective.
        // Trace the reflected sightline out to the circular stage lip.
        vec2 v=p-cameraPosition.xz;
        vec2 d=normalize(v);
        float u=dot(p,d);
        float dist=sqrt(max(0.,sq(868.)+sq(u)-dot(p,p)))-u;
        vec2 hit=p+d*dist;
        float a=atan(hit.y,hit.x);
        float radius=perimeter(a);
        dist=sqrt(max(0.,sq(radius)+sq(u)-dot(p,p)))-u;
        hit=p+d*dist;
        a=atan(hit.y,hit.x);
        float height=dist*(cameraPosition.y-world.y)/length(v);
        float b=cos(a*20.)+.034*wood.x;
        float apron=.64+.36*soft(side-293.,192.);
        float panel=floor(p.y/36.);
        float row=mod(p.y+18.,36.)-18.;
        float joint=mod(p.x+187.*panel+187.,374.)-187.;
        float score=max(pin(row,.61),pin(joint,.74));
        vec3 deck=vec3(.154,.089,.074)*(.72+.16*sin(panel*18.2)+.14*lamp);
        deck+=wood.x*.042+.021*nap.x;
        float sheen=(.9+.39*wood.x+.18*nap.y)*apron;
        float stripe=soft(b,.21)+.46*soft(b,.52);
        if(hit.x<0.)stripe*=smoothstep(139.,214.,abs(hit.y));
        vec3 hue=mix(cool,warm,smoothstep(-.45,.49,sin(4.*a+.3)));
        deck+=hue*(.087+.066*stripe)*soft(height-137.,151.)*sheen;
        deck+=gold*.43*stripe*sheen*soft(height-8.,52.);
        deck+=gold*.18*stripe*sheen*soft(height-8.,17.);
        deck+=.29*hue*(.51+.49*sin(a*9.-.21+.083*sin(time*.87)))*soft(height-296.,152.)*sheen;
        deck+=gold*.14*soft(border-7.,5.)*lamp;
        deck*=1.-.31*score;
        vec3 col=mix(carpet,deck,edge(border));
        col*=1.-.31*soft(border-1.8,3.);
        // A hard charcoal mat between the raised oche and the flats.
        // Diffusers sit in the recessed brass strips, outside the walk.
        if(stage>.5){
          float rim=side-118.;
          float matEdge=max(max(line+16.-p.x,rim),p.x-572.);
          vec3 mat=vec3(.116,.119,.146)*(.72+.42*soft(p.x-332.,240.));
          mat+=.039*nap.x+.021*nap.y+.006*wood.x;
          float shine=soft(p.x-386.,204.);
          mat+=vec3(.036,.041,.052)*shine*(1.-.55*soft(rim,23.));
          float bezel=length(vec2(p.x-311.,side-73.));
          mat*=1.-.78*pin(bezel-11.6,2.4);
          mat+=vec3(.45,.38,.33)*pin(bezel-11.,1.1);
          mat+=vec3(.67,.45,.24)*soft(bezel,7.);
          col=mix(col,mat,1.-edge(matEdge));
          col*=1.-.42*pin(matEdge-1.,4.8);
          col+=gold*pin(matEdge,3.8)*.51;
          col+=vec3(.92,.96,1.)*pin(matEdge,1.94)*.97;
          col+=vec3(.41,.24,.14)*soft(matEdge,8.);
          vec2 shoes=p-markerFeet;
          col*=1.-.52*exp(-sq(shoes.x/38.)-sq((abs(shoes.y)-27.)/18.));
        }
        // Ambient occlusion at the toe board and light spill along its lip.
        float base=length(max(abs(p-vec2(line+9.,0.))-vec2(8.,91.),0.));
        col*=1.-.52*soft(base,6.)-.15*soft(base,14.);
        col+=gold*.046*soft(base,4.)*edge(p.x-line-14.);
        float ao=0.;
        for(int k=0;k<2;k++){
          int j=k*4;
          ao=max(ao,contact(p,steps[j],steps[j+1],10.2));
          ao=max(ao,contact(p,steps[j+1],steps[j+2],11.3));
          ao=max(ao,contact(p,steps[j+2],steps[j+3],10.6));
        }
        vec3 waist=.5*(joints[2]+joints[5]);
        vec3 collar=.5*(joints[6]+joints[9]);
        waist.z=51.;collar.z=67.;
        float shadow=max(.54*shade(p,waist,collar),.46*shade(p,collar,joints[12]));
        for(int k=0;k<2;k++){
          int i=k*3;
          shadow=max(shadow,.76*shade(p,joints[i],joints[i+1]));
          shadow=max(shadow,.66*shade(p,joints[i+1],joints[i+2]));
          shadow=max(shadow,.42*shade(p,joints[i+6],joints[i+7]));
          shadow=max(shadow,.37*shade(p,joints[i+7],joints[i+8]));
        }
        col*=mix(vec3(1.),vec3(.18,.26,.51),shadow);
        col=mix(col,vec3(.019,.013,.029),min(.95,ao));
        float depth=length(p);
        float outer=perimeter(atan(p.y,p.x));
        float opacity=1.-smoothstep(outer-121.,outer+24.,depth);
        opacity=mix(opacity,1.-smoothstep(583.,808.,depth),1.-edge(border));
        gl_FragColor=vec4(col,opacity);
      }
    `
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(2020,1910),material);
  mesh.rotation.x=-Math.PI/2;mesh.visible=false;mesh.renderOrder=-5;
  const rail=toeBoard(uniforms);
  rail.visible=false;
  scene.add(mesh,rail);
  function venue(house){
    const green=['local','county','ballroom','pavilion','forum','tower'].includes(house);
    uniforms.baize.value=green?1:0;
    uniforms.baizeReflectance.value.set(green?0x076354:0xa91729);
    return uniforms.baize.value;
  }
  function place(actor,seconds,arena,throwing=false){
    mesh.visible=rail.visible=!!actor;
    place.floor=actor?-actor.p.fit.floor:null;
    if(!actor)return;
    // A player acknowledges the room a half-step back from the mark.
    const line=throwing?oche:79;
    uniforms.stage.value=throwing?1:0;
    uniforms.line.value=line;uniforms.spotX.value=actor.frame.position.x;
    rail.position.set(line+9,place.floor,0);
    mesh.position.y=place.floor;
    uniforms.time.value=reduced.matches?0:seconds;
    // Downstage key light follows the player's throwing side.
    const hand=actor.frame.scale.z;
    function project(i,node,offset,radius){
      const point=joints[i];
      if(offset)point.copy(offset);
      else point.set(0,0,0);
      node.localToWorld(point);
      const lift=Math.max(0,point.y-mesh.position.y);
      point.set(point.x-lift*.694,point.z-lift*.52*hand,radius+lift*.044);
    }
    project(12,actor.head,null,36);
    uniforms.arenaTint.value=arena?1:0;
    for(const [i,leg] of actor.stance.feet.entries()){
      const j=3*i;
      project(j,leg.foot,null,18);
      project(j+1,actor.frame,leg.joint,25);
      project(j+2,actor.frame,leg.start,32);
      const wrist=i?actor.support:actor.fingers;
      project(j+6,wrist.parent.parent,null,26);
      project(j+7,wrist.parent,null,18);
      project(j+8,wrist,null,16);
      for(const [j,k] of [-10,3,26,39].entries()){
        const point=points[4*i+j];
        point.set(k,k===39?-19.55:-21,0).applyMatrix4(leg.foot.matrixWorld);
        point.y-=mesh.position.y;
      }
    }
  }
  return Object.assign(place,{venue,reflectance:uniforms.baizeReflectance});
}
