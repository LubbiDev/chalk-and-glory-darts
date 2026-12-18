// Local units match the side camera. +X is the direction of play, x=21
// seats the point. Keep each part in this frame for the equipment viewer.
import * as T from '../../vendor/three/three.module.min.mjs?v=180';

const roles=['point','barrel','stem','flight'];
const {sin,cos,PI,hypot,abs}=Math;
const tau=PI*2;

function surface(role,colour,finish){
  const positions=[],normals=[],tex=[],paint=[],faces=[];
  function vertex(x,y,z,nx,ny,nz,u,v,local=y){
    positions.push(x,y,z);normals.push(nx,ny,nz);tex.push(u,v);
    paint.push(x,local,finish);
    return positions.length/3-1;
  }
  function emit(part){
    if(!faces.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    geo.setAttribute('finish',new T.Float32BufferAttribute(paint,3));
    geo.setIndex(faces);
    geo.name=role;
    geo.userData.role=role;
    part(geo,colour,role,finish);
  }
  return {vertex,faces,emit};
}

// Split the actual turned surface at the enamel boundaries. Even on a
// taper the colour cannot float over the steel or bury itself in a cut.
function turned(stock,role,n,sheet,tag=role==='stem'?-8:-7){
  const {profile,bands,colour}=stock;
  const stop=role==='stem';
  const breaks=bands.flatMap(([lo,hi])=>[lo,hi]);
  if(stop)breaks.push(-17.43,-17.09);
  breaks.sort((a,b)=>a-b);
  const rings=[profile[0]];
  for(let i=1;i<profile.length;i++){
    const [x,r]=profile[i-1],[end,last]=profile[i];
    for(const t of breaks)if(t>x+.00001&&t<end-.00001&&t>rings.at(-1)[0]+.00001){
      rings.push([t,r+(last-r)*(t-x)/(end-x)]);
    }
    rings.push(profile[i]);
  }
  // The stem collar is also the stop for the spare hand.
  if(stop)for(let i=0;i<rings.length;i++){
    const [x]=rings[i];
    if(x===-17.43||x===-17.09)rings[i]=[x,.845];
  }
  // Each turned part stays closed when viewed separately.
  if(rings[0][1])rings.unshift([rings[0][0],0]);
  if(rings.at(-1)[1])rings.push([rings.at(-1)[0],0]);
  const slopes=rings.slice(1).map(([x,r],i)=>Math.atan2(r-rings[i][1],x-rings[i][0]));
  function ring(skin,[x,r],tilt){
    const radial=cos(tilt),first=skin.vertex(x,r,0,-sin(tilt),radial,0,0,(x+33)/54);
    for(let j=1;j<=n;j++){
      const theta=j===n?0:tau*j/n,c=cos(theta),s=sin(theta);
      skin.vertex(x,r*c,r*s,-sin(tilt),radial*c,radial*s,j/n,(x+33)/54);
    }
    return first;
  }
  let prior,end;
  for(let i=0;i<slopes.length;i++){
    const a=rings[i],b=rings[i+1],mid=(a[0]+b[0])*.5;
    const band=bands.find(([lo,hi])=>mid>lo&&mid<hi);
    const skin=sheet(role,band?.[2]||colour,tag);
    const tilt=slopes[i],smooth=abs(tilt-slopes[i-1])<.78;
    // A stepped cut has a crisp edge. Only blend normals on the
    // continuous curves of the nose, shoulders and point.
    const first=prior===skin&&smooth?end:ring(skin,a,smooth?(tilt+slopes[i-1])*.5:tilt);
    end=ring(skin,b,abs(tilt-slopes[i+1])<.78?(tilt+slopes[i+1])*.5:tilt);
    for(let j=0;j<n;j++){
      if(a[1])skin.faces.push(first+j,first+j+1,end+j+1);
      if(b[1])skin.faces.push(first+j,end+j+1,end+j);
    }
    prior=skin;
  }
}

// Tessellate the ink directly into the flight. Slice the silhouette and
// its artwork at each corner and crossing. Inside each interval the
// vertical order is fixed, so the topmost ink owns one flat trapezium.
// This also clips the design to a concave outline, on both sides, with
// no transparent layers and no fighting at long camera distances.
function printFace(border,art,fill){
  const edges=[],cuts=new Set();
  [border,...art.map(a=>a.points)].forEach((row,layer)=>{
    for(let i=0;i<row.length;i++){
      let [x,y]=row[i],[u,v]=row[(i+1)%row.length];
      cuts.add(x);
      if(u===x)continue;
      if(u<x){[u,x]=[x,u];[v,y]=[y,v];}
      const m=(v-y)/(u-x),b=y-m*x;
      for(const e of edges){
        const cross=(e.b-b)/(m-e.m);
        if(cross>x&&cross<u&&cross>e.x&&cross<e.u)cuts.add(cross);
      }
      edges.push({x,u,m,b,layer,at:t=>m*t+b});
    }
  });
  const xs=[...cuts].sort((a,b)=>a-b),runs=new Map(),cells=[];
  for(let i=1;i<xs.length;i++){
    const lo=xs[i-1],hi=xs[i],mid=(lo+hi)*.5;
    if(hi-lo<.00001)continue;
    const lines=edges.filter(e=>mid>e.x&&mid<e.u).sort((a,b)=>a.at(mid)-b.at(mid));
    const open=new Set();
    let prior=-1,bottom;
    for(const edge of lines){
      if(open.has(edge.layer))open.delete(edge.layer);else open.add(edge.layer);
      const layer=open.has(0)?Math.max(...open):-1;
      if(layer===prior)continue;
      if(prior>=0){
        // A corner in the artwork need not subdivide the plain field.
        const run=runs.get(bottom);
        if(run&&run.hi===lo&&run.top===edge&&run.ink===prior)run.hi=hi;
        else{
          const cell={bottom,top:edge,lo,hi,ink:prior};
          runs.set(bottom,cell);
          cells.push(cell);
        }
      }
      prior=layer;bottom=edge;
    }
  }
  for(const {bottom,top,lo,hi,ink} of cells){
    fill(ink,[lo,bottom.at(lo)],[hi,bottom.at(hi)],[hi,top.at(hi)],[lo,top.at(lo)]);
  }
}

function flights({outline,colour,art},socket,sheet,reversePrint){
  // The four vanes meet on a narrow spine behind the stem socket.
  const tail=outline.at(-1)[0];
  if(tail<socket)turned({colour,bands:[],profile:[[tail,0],[tail,.194],[socket,.194]]},
    'flight',12,sheet,-9.375);
  const panel=sheet('flight',colour,-9);
  const inks=art.map(layer=>sheet('flight',layer.colour,-9.25));
  const edge=sheet('flight',colour,-9.375);
  // Keep the rim inside the cut outline and roll it onto each face.
  const unit=(x,y)=>{const r=hypot(x,y);return [x/r,y/r];};
  const n=outline.length;
  const sides=outline.map(([x,y],j)=>{
    const [u,v]=outline[(j+1)%n];
    return unit(v-y,x-u);
  });
  const inset=outline.map(([x,y],j)=>{
    const [a,b]=sides[(j+n-1)%n],[c,d]=sides[j];
    const f=.064/Math.max(.26,1+a*c+b*d);
    return [x-(a+c)*f,y-(b+d)*f];
  });
  const turns=[0,1,2,3].map(j=>[cos((j+.35)*PI*.5),sin((j+.35)*PI*.5)]);
  function vertex(skin,[c,s],[x,y],z,nx,ny,nz){
    return skin.vertex(x,y*c-z*s,y*s+z*c,nx,ny*c-nz*s,ny*s+nz*c,(x+33)/15.6,y/6.14,y);
  }
  // Print the reverse upright too. Seen side-on, the opposite vane
  // turns the drawing upside down, which can change 12 into 15.
  const ys=art.flatMap(layer=>layer.points.map(p=>p[1]));
  const mirror=Math.min(...ys)+Math.max(...ys);
  // A mirrored throwing rig swaps the visible faces. Exchange just the
  // transfers so a numbered ticket stays legible without rolling the grip.
  const front=reversePrint?-1:1;
  for(const sign of [1,-1]){
    const artwork=sign===front?art:art.map(layer=>({
      points:layer.points.map(([x,y])=>[x,mirror-y])
    }));
    printFace(inset,artwork,(k,a,b,c,d)=>{
      const skin=k?inks[k-1]:panel;
      for(const turn of turns){
        const at=p=>vertex(skin,turn,p,.066*sign,0,0,sign);
        const i=at(a),j=at(b),l=at(c),m=at(d);
        if(c[1]-b[1]>.00001)skin.faces.push(i,sign>0?j:l,sign>0?l:j);
        if(d[1]-a[1]>.00001)skin.faces.push(i,sign>0?l:m,sign>0?m:l);
      }
    });
  }
  for(let j=0;j<n;j++){
    const k=(j+1)%n,[x,y]=sides[j];
    for(const turn of turns){
      function rim(a,b,h0,h1,r,z){
        const point=(p,h)=>vertex(edge,turn,p,h,x*r,y*r,z);
        const i=point(a[j],h0),l=point(a[k],h0),m=point(b[k],h1),o=point(b[j],h1);
        edge.faces.push(i,l,m,i,m,o);
      }
      const length=hypot(.042,.064);
      rim(inset,outline,-.066,-.024,.042/length,-.064/length);
      rim(outline,outline,-.024,.024,1,0);
      rim(outline,inset,.024,.066,.042/length,.064/length);
    }
  }
}

// The callback owns each returned BufferGeometry. All surfaces are
// indexed, with UVs and an unrotated local finish coordinate.
export function rivalDart(kit,part,{detail='match',reversePrint=false}={}){
  const parts=new Map();
  function sheet(role,colour,tag){
    const key=role+colour+tag;
    if(!parts.has(key))parts.set(key,surface(role,colour,tag));
    return parts.get(key);
  }
  const hero=detail==='hero';
  turned(kit.point,'point',hero?64:24,sheet);
  turned(kit.barrel,'barrel',hero?80:20,sheet);
  turned(kit.stem,'stem',hero?64:20,sheet);
  flights(kit.flight,kit.stem.profile[0][0],sheet,reversePrint);
  for(const stock of parts.values())stock.emit(part);
}

// One draw per dart. The scalar section also selects parts for the
// inspection light without relying on triangle order or colour.
export function rivalDartGeometry(kit,options){
  const pieces=[];
  let vertices=0,indices=0;
  rivalDart(kit,(geo,hex,role)=>{
    pieces.push({geo,hex,role});
    vertices+=geo.attributes.position.count;
    indices+=geo.index.count;
  },options);
  const result=new T.BufferGeometry();
  const faces=vertices>65535?new Uint32Array(indices):new Uint16Array(indices);
  result.setIndex(new T.BufferAttribute(faces,1));
  for(const name of ['position','normal','uv','finish','color','section']){
    const n=name==='section'?1:name==='uv'?2:3;
    result.setAttribute(name,new T.BufferAttribute(new Float32Array(vertices*n),n));
  }
  const attr=result.attributes,tint=new T.Color();
  let base=0,offset=0;
  for(const {geo,hex,role} of pieces){
    const n=geo.attributes.position.count;
    for(const [key,data] of Object.entries(geo.attributes))attr[key].array.set(data.array,base*data.itemSize);
    attr.section.array.fill(roles.indexOf(role),base,base+n);
    tint.set(hex);
    for(let i=base;i<base+n;i++)attr.color.setXYZ(i,tint.r,tint.g,tint.b);
    for(const i of geo.index.array)faces[offset++]=base+i;
    base+=n;
    geo.dispose();
  }
  result.name=kit.name;
  return result;
}
