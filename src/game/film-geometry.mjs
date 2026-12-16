// Marks are fractions of the visible film, measured from its top left.
// Keep them in film space when the player resizes or turns the screen.
const size=(w,h)=>Number.isFinite(w)&&Number.isFinite(h)&&w>0&&h>0;
const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y);
const mark=p=>point(p)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1;
const validBox=b=>point(b)&&size(b.w,b.h)&&Number.isFinite(b.x+b.w)&&Number.isFinite(b.y+b.h);

// Centred object-fit: contain. View dimensions and pointer offsets must
// use the same CSS content box. Zero video dimensions mean metadata is pending.
export function contentBox(viewW,viewH,videoW,videoH){
  if(!size(viewW,viewH)||!size(videoW,videoH))return null;
  const sx=viewW/videoW,sy=viewH/videoH;
  const w=sx<=sy?viewW:Math.min(viewW,videoW*sy);
  const h=sy<=sx?viewH:Math.min(viewH,videoH*sx);
  return size(w,h)?{x:(viewW-w)/2,y:(viewH-h)/2,w,h}:null;
}

export function normalPoint(box,p){
  if(!validBox(box)||!point(p))return null;
  const {x,y,w,h}=box;
  if(p.x<x||p.x>x+w||p.y<y||p.y>y+h)return null;
  // Dividing a rounded edge coordinate can overshoot one by an ulp.
  return {x:p.x===x+w?1:(p.x-x)/w,y:p.y===y+h?1:(p.y-y)/h};
}

export function viewPoint(box,p){
  if(!validBox(box)||!mark(p))return null;
  return {x:box.x+p.x*box.w,y:box.y+p.y*box.h};
}

// The angle between BA and BC in the picture. Correct for aspect before
// comparing the rays. Very short lines make a tap too sensitive to position.
export function angleAt(a,b,c,videoW,videoH){
  if(!size(videoW,videoH)||!mark(a)||!mark(b)||!mark(c))return null;
  const scale=Math.max(videoW,videoH),w=videoW/scale,h=videoH/scale;
  const ax=(a.x-b.x)*w,ay=(a.y-b.y)*h,cx=(c.x-b.x)*w,cy=(c.y-b.y)*h;
  const tiny=.01*Math.min(w,h)+Number.EPSILON;
  if(Math.hypot(ax,ay)<=tiny||Math.hypot(cx,cy)<=tiny)return null;
  return Math.atan2(Math.abs(ax*cy-ay*cx),ax*cx+ay*cy)*180/Math.PI;
}

// Change from A to B, in percent of picture width and height. Positive
// means right and down. Only compare matching views from a fixed camera.
export function comparePoints(a,b,videoW,videoH){
  if(!size(videoW,videoH)||!mark(a)||!mark(b))return null;
  return {dx:100*(b.x-a.x),dy:100*(b.y-a.y)};
}
