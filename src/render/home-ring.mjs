import * as T from '../../vendor/three/three.module.min.mjs?v=160';

// 100 mm per unit. The sisal face is z=0, the mounting wall z=-.40.
// All relief is modelled. Two static opaque batches share the same grain map.
const tau = Math.PI * 2;
const {cos, sin, hypot} = Math;

function batch() {
  const points = [], finish = [], indices = [];
  function grid(w, h, wrapX, wrapY, point, centre=false) {
    const offset = points.length / 3;
    for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) {
      const [a,b,c,tone=1,light=0] = point(x,y);
      points.push(a,b,c);
      finish.push(tone,light);
      if((!wrapX && x === w-1) || (!wrapY && y === h-1)) continue;
      const i = offset + y*w, j = offset + ((y+1)%h)*w, k = (x+1)%w;
      if(!centre || x) indices.push(i+x,i+k,j+x);
      indices.push(j+x,i+k,j+k);
    }
  }
  function turn(rows, segments, x=0, y=0, angle=0) {
    grid(rows.length,segments,true,true,(i,j) => {
      const [r,z,t,l] = rows[i], a = angle + tau*j/segments;
      return [x+r*cos(a), y+r*sin(a), z,t,l];
    });
  }
  function mesh(name,material) {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('finish',new T.Float32BufferAttribute(finish,2));
    g.setIndex(indices);
    g.computeVertexNormals();
    const m = new T.Mesh(g,material);
    m.name = name;
    return m;
  }
  return {grid,turn,mesh};
}

// Store the concentric irradiance on the foam profile. Integrate an annular
// source with an inward-canted opal cover and an outer beam cut-off.
function irradiance(r,z) {
  let flux = 0;
  for(let i=0; i<64; i++) {
    const c = cos(tau*i/64), h = 1.255-z;
    const d2 = h*h + r*r + 3.15*3.15 - 2*r*3.15*c;
    const emission = (.73*(3.15-r*c) + .68*h) / Math.sqrt(d2);
    flux += Math.max(0,emission) * h * T.MathUtils.smoothstep(emission,.40,.96) / (d2*Math.sqrt(d2));
  }
  return flux/64;
}

function surround(b) {
  // Soft rolled edge, mould split on the side, tight compression fit on the board.
  const rows = [
    [2.27,-.117],[2.282,-.078],[2.297,-.060],[2.33,-.047],[2.375,-.044],
    [2.54,-.043],[2.7,-.044],[2.85,-.044],[3.0,-.046],
    [3.14,-.048],[3.24,-.051],[3.289,-.059],[3.33,-.075],[3.36,-.097],
    [3.383,-.127],[3.40,-.189],[3.40,-.25],
    [3.394,-.26],[3.4,-.271],[3.399,-.327],[3.392,-.363],
    [3.372,-.384],[3.337,-.39],[2.3,-.39],[2.27,-.364]
  ];
  b.turn(rows.map(([r,z]) => [r,z,irradiance(r,z)]),120);
}

function lamp(b) {
  // Clockwise through the lens, inner lip, rolled face, shadow line and lip
  // return. The luminous surface is behind the front edge of the housing.
  b.turn([
    [3.198,1.173,.55],[3.181,1.178,.79],[3.177,1.188,.43],
    [3.158,1.198,.55,.22],[3.111,1.25,.60,.97],[3.09,1.278,.63,1],
    [3.082,1.293,.66,.89],[3.086,1.301,.70,.68],[3.101,1.305,.86,.34],
    [3.113,1.306,.71,.18],[3.113,1.319,.96],[3.115,1.343,1.04],
    [3.12,1.355,1.18],[3.13,1.366,1.14],[3.146,1.371,.98],
    [3.162,1.371,.9],[3.175,1.37,.6],[3.181,1.368,.44],[3.189,1.37,.88],
    [3.25,1.37,.93],[3.275,1.365,1.07],[3.292,1.35,1.14],[3.30,1.33,.85],
    [3.30,1.296,.85],[3.291,1.289,.32],[3.291,1.279,.28],[3.30,1.272,.64],
    [3.3,1.206,.78],[3.295,1.186,.77],[3.278,1.173,.74]
  ],160);
}

// The struts sit between number clips. A narrow pressed rib stiffens the
// middle, with wider tendons at both magnetic foot and channel socket.
function bracket(b,a,feed) {
  const u = cos(a), v = sin(a);
  function local(x,r,z,t) {
    return [x*u+r*v,r*u-x*v,z,t];
  }
  function socket(r,z,w,d,h) {
    const arc = .036;
    const depth = Math.abs(h), sign = Math.sign(h);
    const contour = [
      [-1,depth,.73],[.032,depth,.76],[.016,depth,.98],[.005,depth-.005,1.03],
      [0,depth-.016,.92],[0,.015,.75],[.003,0,.49]
    ];
    b.grid(contour.length,16,false,true,(i,j) => {
      const [s,k,t] = contour[i];
      if(s<0) return local(0,r,z+k*sign,t);
      const turn = Math.floor(j/4), angle = turn*Math.PI/2 + j%4*Math.PI/6;
      const fillet = Math.max(.001,arc-s);
      const x = (turn===0||turn===3 ? 1:-1) * (w-s-fillet) + fillet*cos(angle);
      const y = (turn<2 ? 1:-1) * (d-s-fillet) + fillet*sin(angle);
      return local(sign*x,r+y,z+k*sign,t);
    },true);
  }
  // Magnetic foot pressed into the foam, and a socket under the LED rail.
  socket(2.438,-.066,.18,.149,.15);
  socket(3.237,1.186,.143,.062,-.111);
  for(const side of [-1,1]) {
    const [x,y] = local(.136*side,2.381,0);
    b.turn([[.011,.093,.24],[.015,.097,1.5],[.022,.097,1.46],[.027,.094,1.82],
      [.029,.086,.65],[.035,.084,.31],[.034,.079,.3],[.011,.078,.19]],10,x,y,a);
    b.grid(4,6,false,true,(i,j) => {
      const [r,z,t] = [[0,.088,.21],[.011,.088,.18],[.012,.097,.50],[.016,.096,1.26]][i];
      return [x+r*cos(a+j*tau/6),y+r*sin(a+j*tau/6),z,t];
    },true);
  }
  // Sweep the moulding section along the curved arm. +Z faces the thrower.
  const path = [
    [2.374,.058,.108,.051],[2.378,.135,.108,.050],[2.389,.19,.108,.049],
    [2.421,.236,.110,.047],[2.478,.281,.105,.043],[2.693,.43,.096,.041],
    [2.93,.602,.089,.040],[3.114,.759,.090,.041],[3.171,.823,.096,.043],
    [3.208,.888,.104,.046],[3.227,.951,.111,.05],[3.232,1.036,.119,.052],
    [3.232,1.123,.124,.053]
  ];
  function sweep(profile,dx=0) {
    b.grid(profile.length,path.length,true,false,(i,j) => {
      const [r,z,w,d] = path[j], [px,py,t] = profile[i];
      const p = path[Math.max(j-1,0)], q = path[Math.min(j+1,path.length-1)];
      const dr = q[0]-p[0], dz = q[1]-p[1], l = hypot(dr,dz);
      return local(w*px+dx,r-dz/l*d*py,z+dr/l*d*py,t);
    });
  }
  sweep([[-1,.5,.78],[-.95,.86,1.05],[-.78,1,1.23],[-.59,1,1],
    [-.47,.83,.70],[-.37,.79,.62],[.37,.79,.62],[.47,.83,.70],
    [.59,1,1],[.78,1,1.23],[.95,.86,1.05],[1,.5,.78],
    [1,-.66,.72],[.86,-1,.66],[-.86,-1,.66],[-1,-.66,.72]]);
  // A flexible lead returns through the channel behind the lower right arm.
  if(feed) sweep(Array.from({length:8},(_,i) => {
    const k = tau*i/8;
    return [.188*sin(k),-.97+.402*cos(k),.49];
  }),.052);
}

function grain() {
  let n = 7741;
  const data = new Uint8Array(128*128);
  for(let i=0; i<data.length; i++) {
    n = (Math.imul(n,1664525)+1013904223)>>>0;
    data[i] = n>>>24;
  }
  const tex = new T.DataTexture(data,128,128,T.RedFormat);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function material(texture,foam) {
  return new T.ShaderMaterial({
    name:foam ? 'Moulded graphite' : 'Powder coat and opal',
    defines:foam ? {FOAM:1} : {},
    uniforms:{grain:{value:texture}},
    vertexShader:`
      attribute vec2 finish;
      varying vec3 p, n, eye;
      varying vec2 coat;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position,1.);
        n = normal;
        p = position;
        eye = -mv.xyz * mat3(modelViewMatrix);
        coat = finish;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader:`
      uniform sampler2D grain;
      uniform bool mounted;
      varying vec3 p, n, eye;
      varying vec2 coat;
      void main() {
        vec3 N=normalize(n), V=normalize(eye);
        vec3 K=normalize(vec3(-.65,.73,.59));
        float r=length(p.xy), facing=max(0.,dot(N,V));
        float side=dot(K.xy,p.xy)/r;
        float key=max(0.,dot(N,K));
        vec2 st=p.xy+p.z*vec2(.61,.78);
        float noise=texture2D(grain,st*.84).r-.50;
        // Project a local, depth-tested glow around the lens without a
        // transparent shell, scene copy or full-screen blur.
        vec2 aperture=p.xy+V.xy*((1.293-p.z)/max(V.z,.17));
        float offset=length(aperture)-3.087;
        float veil=.125*exp(-offset*offset*1450.)+.18*exp(-offset*offset*245.)+.023*exp(-offset*offset*27.);
        veil*=1.-smoothstep(.12,.48,dot(V.xy,p.xy)/r);
        vec3 col;
        #ifdef FOAM
          float grain2=texture2D(grain,mat2(.83,-.56,.56,.83)*st*.267).r-.5;
          vec2 d=vec2(abs(p.x)+abs(p.y),abs(abs(p.x)-abs(p.y)))*.707107;
          float foot=length((d-vec2(2.41,0.))*vec2(4.7,5.1));
          float ao=mix(.31,1.,smoothstep(2.28,2.392,r));
          if(mounted){
            ao*=mix(.27,1.,smoothstep(.39,1.43,foot));
            ao*=1.-.25*exp(-d.y*d.y*9.)*(1.-smoothstep(2.48,3.31,r));
          }else veil=0.;
          float beam=coat.x*max(.0,N.z)*1.55;
          float room=.021+.024*key+.013*side;
          float roll=1.-smoothstep(3.20,3.46,r);
          col=vec3(1.13,1.,.83)*(room+beam*(.58+.42*roll))*ao;
          col*=1.+.29*noise+.115*grain2;
        #else
          vec3 R=reflect(-V,N);
          float edge=pow(max(0.,1.-facing),3.);
          float glint=pow(max(0.,dot(R,K)),10.);
          float top=pow(max(0.,dot(R,normalize(vec3(.47,.77,.43)))),18.);
          float bounce=pow(max(0.,dot(R,normalize(vec3(.12,-.9,.36)))),12.);
          float inner=max(0.,dot(N.xy,-p.xy/r));
          float lamp=inner*smoothstep(1.26,1.33,p.z);
          float light=.037+.044*key+.013*side+.036*edge+.015*inner;
          col=vec3(1.11,1.,.86)*(light+.22*glint+.084*top+.058*bounce);
          col+=vec3(.97,1.,1.02)*(.36*lamp+.34*pow(lamp,6.));
          col+=vec3(1.03,.97,.91)*.24*exp(-max(0.,r-3.106)*39.)*smoothstep(1.32,1.363,p.z);
          col*=coat.x*(1.+.12*noise);
          float phase=atan(p.y,p.x)*120.;
          float dots=pow(max(.0,.5+.5*cos(phase)),5.);
          vec2 uv=p.xy/r;
          float span=120.*max(length(dFdx(uv)),length(dFdy(uv)));
          dots=mix(dots,.245,smoothstep(.75,2.6,span));
          // Keep the diffuser within the headroom of the board sharpening pass.
          float led=min(4.0,max(0.,coat.y)*(2.94+6.1*dots));
          col+=vec3(1.18,1.,.83)*led;
        #endif
        gl_FragColor=vec4(col+vec3(1.05,1.,.95)*veil,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}

export function homeRing() {
  const g = new T.Group(), foam = batch(), light = batch(), texture = grain();
  g.name = 'Practice surround and light';
  surround(foam);
  lamp(light);
  for(let i=0;i<4;i++) bracket(light,(i+.5)*tau/4,i===1);
  const rim=foam.mesh('Graphite surround',material(texture,true));
  const rig=light.mesh('Practice luminaire',material(texture,false));
  // Only the contact shadows and lens glare travel with the camera cutaway.
  rim.material.uniforms.mounted={get value(){return rig.visible;}};
  g.add(rim,rig);
  return g;
}
