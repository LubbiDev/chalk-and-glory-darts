// A shared control cage is bent into an individual player before a single
// subdivision step. Creases for eyes, lips and cuffs remain open boundaries.
const cache=new WeakMap();
function shorts(packed){
  const data=atob(packed);
  return Int16Array.from({length:data.length/2},(_,i)=>data.charCodeAt(2*i)|(data.charCodeAt(2*i+1)<<8));
}
export function unpack(raw){
  if(!cache.has(raw)){
    const a=shorts(raw.a),b=raw.b?shorts(raw.b):null,faces=shorts(raw.faces);
    const edges=[],links=[],quads=[],touch=Array.from({length:a.length/3},()=>[]),unique=new Map();
    for(let i=0;i<faces.length;i+=4){
      const q=Array.from(faces.subarray(i,i+4));
      const l=q.map((s,j)=>{
        const e=q[(j+1)%4],key=Math.min(s,e)*8192+Math.max(s,e);
        if(!unique.has(key)){
          const index=edges.length;
          touch[s].push(index);touch[e].push(index);
          unique.set(key,index);edges.push([s,e]);
        }
        const index=unique.get(key);
        edges[index].push(i/4);
        return index;
      });
      quads.push(q);links.push(l);
    }
    cache.set(raw,{a,b,faces,edges,touch,quads,links});
  }
  return cache.get(raw);
}
export function subdivide(cage,points){
  const {edges,touch,quads,links}=cage;
  const rows=points.length, e0=rows+quads.length,faces=[];
  const mid=(a,b,c,d)=>a.map((v,i)=>.25*(v+b[i]+c[i]+d[i]));
  for(const [a,b,c,d] of quads)points.push(mid(points[a],points[b],points[c],points[d]));
  for(const [a,b,c,d] of edges){
    if(d==null)points.push(points[a].map((v,i)=>(v+points[b][i])/2));
    else points.push(mid(points[a],points[b],points[rows+c],points[rows+d]));
  }
  for(let i=0;i<rows;i++){
    const list=touch[i];
    if(!list.length || list.some(k=>edges[k].length<4))continue;
    const n=list.length,w=4/(n*n),r=points[i],base=1-n*w;
    for(let j=0;j<r.length;j++){
      let sum=0;
      for(const k of list)sum+=points[e0+k][j];
      r[j]=base*r[j]+w*sum;
    }
  }
  for(let j=0;j<quads.length;j++){
    const q=quads[j],l=links[j];
    for(let k=0;k<4;k++){
      const a=q[k],b=e0+l[k],c=rows+j,d=e0+l[(k+3)%4];
      faces.push(a,b,c,c,d,a);
    }
  }
  return faces;
}
export const sat=x=>Math.max(0,Math.min(1,x));
export const falloff=(x,y=0,z=0)=>Math.exp(-(x*x+y*y+z*z));
export const mix=(a,b,t)=>a+(b-a)*t;


// Trace horizontal slices of the subdivided head. Using the first
// intersection from inside the cranium keeps the ears outside the cut.
// A small cyclic lookup is enough to place the roots of an entire groom.
export function headRadius(pts,tris) {
  const cols=128,base=7,top=68,step=2*Math.PI/cols;
  const grid=new Float32Array((top+1)*cols).fill(80);
  const nx=Float64Array.from({length:cols},(_,i)=>Math.cos(i*step));
  const nz=Float64Array.from({length:cols},(_,i)=>Math.sin(i*step));
  let y,ax,az,bx,bz;
  function crossing(p,q){
    const u=(y-p[1])/(q[1]-p[1]);
    bx=mix(p[0],q[0],u)+1.6;
    bz=mix(p[2],q[2],u);
  }
  for(let i=0;i<tris.length;i+=3){
    let p=pts[tris[i]],q=pts[tris[i+1]],r=pts[tris[i+2]];
    if(p[1]>q[1]){const t=q;q=p;p=t;}
    if(q[1]>r[1]){const t=q;q=r;r=t;}
    if(p[1]>q[1]){const t=q;q=p;p=t;}
    for(y=Math.max(base,Math.ceil(p[1]));y<r[1]&&y<=top;y++){
      crossing(p,r);ax=bx;az=bz;
      if(y<q[1])crossing(p,q);else crossing(q,r);
      let a=Math.atan2(az,ax)/step,b=Math.atan2(bz,bx)/step;
      if(a-b>cols/2)b+=cols;
      if(b-a>cols/2)a+=cols;
      const cross=ax*bz-az*bx;
      for(let k=Math.ceil(Math.min(a,b));k<=Math.max(a,b);k++){
        const j=(k+cols)%cols,off=y*cols+j;
        const d=cross/(nx[j]*(bz-az)-nz[j]*(bx-ax));
        if(d>0&&grid[off]>d)grid[off]=d;
      }
    }
  }
  return (a,h)=>{
    const u=(a/step+cols*3)%cols,i=Math.floor(u),j=(i+1)%cols;
    const v=Math.max(base,Math.min(top-.001,h)),y=Math.floor(v);
    const at=y=>mix(grid[cols*y+i],grid[cols*y+j],u-i);
    return mix(at(y),at(y+1),v-y);
  };
}

// The moving sleeves, hands and trouser legs all use indexed triangles
// and packed XYZ Float32 attributes. Keep the same area weighting and
// accumulation order as BufferGeometry.computeVertexNormals.
export function poseNormals(geometry){
  const {position,normal}=geometry.attributes;
  if(!normal||!geometry.index)return geometry.computeVertexNormals();
  const p=position.array,n=normal.array,index=geometry.index.array;
  n.fill(0);
  for(let i=0;i<index.length;i+=3){
    const a=3*index[i],b=3*index[i+1],c=3*index[i+2];
    const ux=p[c]-p[b],uy=p[c+1]-p[b+1],uz=p[c+2]-p[b+2];
    const vx=p[a]-p[b],vy=p[a+1]-p[b+1],vz=p[a+2]-p[b+2];
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    n[a]+=x;n[a+1]+=y;n[a+2]+=z;
    n[b]+=x;n[b+1]+=y;n[b+2]+=z;
    n[c]+=x;n[c+1]+=y;n[c+2]+=z;
  }
  for(let i=0;i<n.length;i+=3){
    const x=n[i],y=n[i+1],z=n[i+2];
    const scale=1/(Math.sqrt(x*x+y*y+z*z)||1);
    n[i]=x*scale;n[i+1]=y*scale;n[i+2]=z*scale;
  }
  normal.needsUpdate=true;
}
