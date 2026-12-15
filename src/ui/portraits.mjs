// Face centre and head-and-shoulders width as percentages of each painting.
// Leave space for hats and quiffs. The full paintings stay on the posters.
const frames={
  big_dave:[55,49],nervy_nigel:[50,53],pub_shark:[52,47],steady_eddie:[53,45],treble_hunter:[48,52],
  ada:[43,45],alf:[56,46],basil:[40,54],brock:[37,46],chip:[51,53],dino:[51,49],dot:[60,48],
  eli:[39,51],ezra:[44,52],flash:[40,46],flo:[48,55],frank:[47,48],gauge:[31,43],gus:[39,55],
  ice:[52,54],ida:[45,54],ivy:[55,48],joy:[56,52],kit:[53,49],len:[42,53],lex:[36,46],
  marge:[62,57],mo:[49,53],nell:[43,49],nora:[56,46],pat:[42,49],pearl:[60,53],pip:[35,52],
  raf:[42,49],reg:[53,49],remy:[51,47],rhea:[56,55],rory:[48,53],sal:[55,56],silk:[48,54],
  stan:[63,52],tess:[47,44],vera:[48,53],vito:[45,51],zap:[52,53],sid:[48,47],riff:[48,42]
};
const cache=new Map();
export function portraitAttrs({id,portrait}){
  return `data-head="${id}" src="${cache.get(id)||portrait}"`;
}
export function headshot(rival){
  return `<img alt="" ${portraitAttrs(rival)}>`;
}

// Shrinking a 768px WebP straight into a 26px button can alias badly.
// Let the original load normally. Make one smooth thumbnail per rival
// on first use, shared by every small view for the lifetime of the page.
function frame({target:img}){
  const id=img.dataset?.head;
  if(!Object.hasOwn(frames,id)||cache.has(id))return;
  cache.set(id,null);
  const [centre,width]=frames[id],size=144;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.imageSmoothingQuality='high';
  const unit=img.naturalWidth/100,side=width*unit;
  ctx.drawImage(img,(centre-width/2)*unit,0,side,side,0,4,size,size);
  // Feather the two sides where a prop or shoulder enters the crop.
  const shade=ctx.createLinearGradient(0,0,size,0);
  shade.addColorStop(0,'#0000');shade.addColorStop(.12,'#000');shade.addColorStop(.88,'#000');shade.addColorStop(1,'#0000');
  ctx.globalCompositeOperation='destination-in';
  ctx.fillStyle=shade;ctx.fillRect(0,0,size,size);
  canvas.toBlob(blob=>{
    if(!blob)return;
    const src=URL.createObjectURL(blob);
    cache.set(id,src);
    for(const tile of document.querySelectorAll('img[data-head="'+id+'"]'))tile.src=src;
  });
}
if(typeof document!=='undefined')document.addEventListener('load',frame,true);
