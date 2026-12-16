import * as THREE from '../../vendor/three/three.module.min.mjs?v=148';
import {SECTORS,R_NUM_RING} from '../engine.mjs?v=148';
import {mergeStaticGeometries} from './geometry.mjs?v=148';

// A condensed, open-corner number set for the removable score ring. The
// lesson cards and close board camera use the same outlines as the castings.
// 56 × 100 design grid, two numbers joined by their steel mounting strip.
const numerals=[
  ['28 0 Q56 0 56 28 56 72 Q56 100 28 100 Q0 100 0 72 0 28 Q0 0 28 0',
   '28 17 Q18 17 18 29 18 71 Q18 83 28 83 Q38 83 38 71 38 29 Q38 17 28 17'],
  ['1 16 20 2 36 2 36 82 51 82 51 98 3 98 3 82 18 82 18 24 1 35'],
  ['0 28 Q0 0 28 0 Q55 0 55 26 Q55 39 39 56 18 82 55 82 55 98 0 98 0 78 29 44 Q38 33 38 26 Q38 16 28 16 Q18 16 18 28 18 33 0 33'],
  ['1 2 54 2 54 19 34 43 Q56 44 56 69 Q56 100 27 100 Q0 100 0 73 0 69 18 69 18 73 Q18 84 27 84 Q38 84 38 71 Q38 55 24 55 15 55 15 41 34 18 1 18'],
  ['27 2 48 2 48 62 56 62 56 78 48 78 48 98 31 98 31 78 0 78 0 61','14 62 31 62 31 24'],
  ['2 2 53 2 53 18 18 18 17 42 Q22 37 32 37 Q56 37 56 65 56 71 Q56 100 27 100 Q0 100 0 73 0 69 18 69 18 73 Q18 84 27 84 Q38 84 38 71 38 65 Q38 53 28 53 Q21 53 17 59 0 59'],
  ['48 2 29 38 Q56 37 56 66 56 72 Q56 100 28 100 Q0 100 0 72 0 65 Q0 50 10 31 26 2',
   '28 53 Q18 53 18 66 18 72 Q18 84 28 84 Q38 84 38 72 38 66 Q38 53 28 53'],
  ['0 2 55 2 55 19 29 98 9 98 37 18 0 18'],
  ['28 0 Q55 0 55 26 Q55 42 44 48 Q56 55 56 72 Q56 100 28 100 Q0 100 0 72 Q0 56 12 48 Q1 42 1 26 Q1 0 28 0',
   '28 16 Q18 16 18 28 Q18 40 28 40 Q38 40 38 28 Q38 16 28 16',
   '28 56 Q17 56 17 70 Q17 84 28 84 Q39 84 39 70 Q39 56 28 56'],
  ['8 98 27 62 Q0 63 0 34 0 28 Q0 0 28 0 Q56 0 56 28 56 35 Q56 50 46 69 30 98',
   '28 47 Q38 47 38 34 38 28 Q38 16 28 16 Q18 16 18 28 18 34 Q18 47 28 47']
];

function trace(p,line){
  const args=line.split(' ');
  p.moveTo(+args[0]-28,50-args[1]);
  for(let i=2;i<args.length;){
    const token=args[i++];
    if(token[0]==='Q')p.quadraticCurveTo(+token.slice(1)-28,50-args[i++],+args[i++]-28,50-args[i++]);
    else p.lineTo(+token-28,50-args[i++]);
  }
  p.closePath();
  return p;
}
const scale=.00191;
function around(draw){
  for(const [i,n] of SECTORS.entries()){
    const turn=i*Math.PI/10;
    const rot=i>=7&&i<=13 ? Math.PI-turn : -turn;
    const digits=String(n);
    for(let j=0;j<digits.length;j++){
      const dx=(j-(digits.length-1)/2)*66*scale;
      draw(+digits[j],R_NUM_RING*Math.sin(turn)+dx*Math.cos(rot),
        R_NUM_RING*Math.cos(turn)+dx*Math.sin(rot),rot,turn);
    }
  }
}
export function paintNumbers(ctx,centre,unit){
  ctx.save();
  ctx.translate(centre,centre);
  ctx.scale(unit,-unit);
  ctx.fillStyle='#fffaf0';
  around((n,x,y,rotation)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(scale,scale);
    ctx.beginPath();
    for(const contour of numerals[n])trace(ctx,contour);
    ctx.fill('evenodd');
    ctx.restore();
  });
  ctx.restore();
}
export function numberRing(fittings){
  const cuts=numerals.map(([line,...holes])=>{
    const path=trace(new THREE.Shape(),line);
    for(const h of holes)path.holes.push(trace(new THREE.Path(),h));
    const g=new THREE.ExtrudeGeometry(path,{
      depth:8,bevelThickness:2.06,bevelSize:2.13,bevelSegments:2,curveSegments:7
    });
    return g.scale(scale,scale,scale);
  });
  // Matte pressed band behind the detachable figures. Leave the printed
  // figures on the shared 2D canvas for the close-up sight and lessons.
  const band=new THREE.RingGeometry(1.953,2.237,240,1).translate(0,0,.002);
  const digits=[band],pressed=[band];
  const inset=new THREE.Vector3(.915,.905,1);
  const stem=new THREE.BoxGeometry(.018,.098,.014);
  around((n,x,y,rot,theta)=>{
    const matrix=new THREE.Matrix4().makeRotationZ(rot).setPosition(x,y,.033);
    // The county's pressed numbers are a little taller than the low
    // profile tournament ring. Both are fixed at the same centres.
    pressed.push({geometry:cuts[n],matrix});
    digits.push({geometry:cuts[n],matrix:matrix.clone().scale(inset)});
    fittings.push({geometry:stem,matrix:new THREE.Matrix4().makeRotationZ(-theta)
      .setPosition(x+.084*Math.sin(theta),y+.084*Math.cos(theta),.023)});
  });
  const geometry=mergeStaticGeometries(digits),leagueRing=mergeStaticGeometries(pressed);
  band.dispose();
  for(const g of cuts)g.dispose();
  const enamel=new THREE.MeshStandardMaterial({
    color:0xe5dfd2,emissive:0xfff2d9,emissiveIntensity:.724,
    metalness:.43,roughness:.39,envMapIntensity:.36,fog:false
  });
  // Keep front faces readable in all four houses. Use only reflected
  // light on the bevels and the sides of the steel.
  enamel.onBeforeCompile=shader=>{
    const varying='varying vec3 rimPoint;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n rimPoint=position;');
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 p=rimPoint.xy;
      float r=length(p);
      if(rimPoint.z<.01){
        float lift=sin(p.x*4.+p.y*3.5)+.6*cos(26.*p.x+p.y*11.);
        vec2 q=floor(p*369.);
        float grain=fract(52.982*fract(dot(q,vec2(.06711,.00584))))-.5;
        float felt=.046+.003*lift+.012*grain;
        float hem=1.-smoothstep(.009,.035,abs(r-2.212));
        outgoingLight=vec3(1.04,.94,.79)*felt*(1.-.36*hem);
      }else{
        vec3 axis=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz);
        float face=smoothstep(.74,.992,dot(normal,axis));
        float gloss=.5+.5*dot(normal,normalize(vec3(-.4,.85,.17)));
        vec3 steel=max(vec3(0.),outgoingLight-totalEmissiveRadiance);
        vec3 side=vec3(.078,.072,.068)+vec3(.48,.45,.35)*pow(gloss,4.)+steel*.5;
        float dome=.5+.5*cos((r-2.1)*24.);
        vec3 front=totalEmissiveRadiance*(1.41+.28*dome)+min(steel,vec3(1.))* .18;
        outgoingLight=mix(side,front,face);
      }
      #include <opaque_fragment>
    `);
  };
  const ring=new THREE.Mesh(geometry,enamel);
  ring.userData.pressed=leagueRing;
  ring.castShadow=false;
  ring.receiveShadow=false;
  ring.name='Fired enamel numbers';
  return ring;
}

// Older cabinets have a detachable ring of bent, enamelled rod. Trace
// open centre lines so the leg of a 4 and the return on a 9 are actual
// lengths of wire. The newer printed 2D teaching figures are unchanged.
export function bentFigures(){
  const strokes=[
    [[25,2],[7,8],[1,29],[1,72],[7,92],[24,98],[44,92],[50,72],[50,27],[44,8],[25,2]],
    [[6,23],[26,2],[26,97]],
    [[0,25],[4,10],[21,2],[42,5],[51,19],[48,36],[1,96],[52,96]],
    [[0,4],[47,4],[24,41],[43,45],[53,60],[50,84],[36,96],[15,97],[0,86]],
    [[34,1],[0,61],[0,64],[57,64],null,[42,35],[42,97]],
    [[48,4],[4,4],[2,46],[25,41],[44,46],[51,62],[50,83],[39,95],[19,98],[2,90]],
    [[44,2],[24,7],[7,26],[0,59],[2,83],[17,96],[36,97],[50,85],[51,64],[44,52],[29,47],[12,50],[1,63]],
    [[0,4],[51,4],[13,97]],
    [[25,49],[6,35],[2,19],[12,5],[29,2],[45,7],[50,22],[44,38],[25,49],[5,61],[0,77],[8,92],[25,98],[44,93],[52,77],[46,61],[25,49]],
    [[7,98],[26,92],[43,71],[50,43],[49,18],[35,4],[17,2],[3,12],[0,29],[6,44],[19,51],[37,49],[49,38]]
  ];
  const bend=(a,b,c)=>a.clone().lerp(c,1-b);
  function tube(list){
    const ps=list.map(([x,y])=>new THREE.Vector3((x-25)*.00196,(50-y)*.002,.036));
    const path=new THREE.CurvePath();
    let prev=ps[0];
    for(let i=1;i<ps.length-1;i++){
      const pre=bend(ps[i],.81,ps[i-1]),post=bend(ps[i],.81,ps[i+1]);
      path.add(new THREE.LineCurve3(prev,pre));
      path.add(new THREE.QuadraticBezierCurve3(pre,ps[i],post));
      prev=post;
    }
    path.add(new THREE.LineCurve3(prev,ps.at(-1)));
    return new THREE.TubeGeometry(path,Math.max(12,ps.length*4),.0144,8,false);
  }
  const cuts=strokes.map(s=>{
    const split=s.indexOf(null);
    return split===-1?[tube(s)]:[tube(s.slice(0,split)),tube(s.slice(split+1))];
  });
  const band=new THREE.RingGeometry(1.953,2.237,240,1).translate(0,0,.002);
  const digits=[band];
  around((n,x,y,rot)=>{
    const tilt=.013*Math.sin(x*57+y*26);
    const matrix=new THREE.Matrix4().makeRotationZ(rot+tilt).setPosition(x,y,.0007);
    for(const geometry of cuts[n])digits.push({geometry,matrix});
  });
  const geo=mergeStaticGeometries(digits);
  for(const g of cuts.flat())g.dispose();
  band.dispose();
  return geo;
}
