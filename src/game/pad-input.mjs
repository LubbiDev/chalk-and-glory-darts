// Standard browser layout only. Hardware identifiers and input history
// aren't needed to play, and never enter a scorecard or a save.
import {SECTORS,SECTOR_INDEX,R_TREBLE_IN,bedToXY,xyToBed} from '../engine.mjs?v=152';
import {QUAD_IN,QUAD_OUT,festivalBed,festivalPoint} from './festival.mjs?v=152';
import {returnStroke,drawSpan,FLICK_TURN} from './delivery.mjs?v=152';

const bands=['BULL','25','IS','T','OS','D'];
const quad=['BULL','25','IS','Q','QS','T','OS','D'];
const step=Math.PI/10;
const turn=x=>(x%20+20)%20;
const clamp=x=>Math.max(-1,Math.min(1,x));
export function padTarget(bed,point,bearing=0,festival){
  const slot=SECTOR_INDEX[bed?.sector]??bearing;
  const r=point?Math.hypot(point.x,point.y):Infinity;
  const band=bed?.ring==='S'?(r>=R_TREBLE_IN?'OS':festival==='quad'&&r>QUAD_OUT?'QS':'IS'):bed?.ring;
  return {slot,band:(festival==='quad'?quad:bands).includes(band)?band:'T'};
}
export function selectPadTarget({slot,band},action,festival){
  const rings=festival==='quad'?quad:bands;
  if(typeof action==='number')slot=turn(action);
  else if(action==='left'||action==='right')slot=turn(slot+(action==='left'?-1:1));
  else if(action==='up'||action==='down'){
    band=rings[Math.max(0,Math.min(rings.length-1,rings.indexOf(band)+(action==='up'?1:-1)))];
  }
  const angle=slot*step,sector=SECTORS[slot];
  const code=['25','BULL'].includes(band)?band:(band.endsWith('S')?'S':band)+sector;
  let point=bedToXY(code,{angle,inner:band==='IS',jitter:0,rng:()=>.5});
  if(festival==='quad'){
    if(band==='Q')point=festivalPoint(sector);
    if(band==='IS'||band==='QS'){
      const r=band==='IS'?QUAD_IN*.70:(QUAD_OUT+R_TREBLE_IN)*.5;
      point={x:r*Math.sin(angle),y:r*Math.cos(angle)};
    }
  }
  return {slot,band,bed:festivalBed(festival,point,xyToBed(point.x,point.y)),point};
}

// Without a little hysteresis, the slightest change near a wire would
// restart the aim every frame. D-pad steps stay exact.
export function stickSector(x,y,held=null){
  const amount=Math.hypot(x,y);
  if(amount<.34)return null;
  if(amount<.61)return held;
  const pos=Math.atan2(x,-y)/step;
  if(held!==null&&Math.abs(turn(pos-held+10)-10)<.64)return held;
  return turn(Math.round(pos));
}
export function readPad(pad){
  if(!pad||pad.mapping!=='standard'||!pad.connected||!(pad.axes?.length>=4)||!(pad.buttons?.length>=16))return null;
  const axes=Array.from(pad.axes).slice(0,4);
  if(axes.some(x=>!Number.isFinite(x)))return null;
  const buttons=Array.from(pad.buttons).slice(0,16).map(b=>!!b?.pressed||b?.value>.54);
  const [x,y,rx,ry]=axes.map(clamp);
  return {x,y,rx,ry,buttons,idle:!buttons.includes(true)&&Math.hypot(x,y)<.30&&Math.hypot(rx,ry)<.30};
}
export function padDirection({buttons,x,y},menu){
  if(buttons[12])return 'up';
  if(buttons[13])return 'down';
  if(buttons[14])return 'left';
  if(buttons[15])return 'right';
  if(!menu||Math.max(Math.abs(x),Math.abs(y))<.56)return null;
  return Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');
}

export const STICK_START=.36,STICK_PUSH=.55;
const centre=.16;
// Measure only the forward stroke between equal distances either side
// of centre. A pause at the back of the draw costs nothing. A harder
// push carries higher, a slow one drops. These are *game* settings.
export const stickHeight=ms=>Math.max(-.32,Math.min(.26,(110-ms)/(ms<110?490:680)));
function crossing(a,b,y){
  const u=(y-a.y)/(b.y-a.y);
  return {x:a.x+(b.x-a.x)*u,time:a.time+(b.time-a.time)*u};
}
export function stickThrow(prev,x,y,time){
  if(!prev&&(y<STICK_START||Math.abs(x)>y))return null;
  if(prev&&(time-prev.time>240||time<prev.time))return {cancel:true};
  if(prev&&y<.30&&!prev.stroke.ready)return {cancel:true};
  const next={x,y,time};
  const mark=y>=FLICK_TURN?null:prev?.y>=FLICK_TURN?crossing(prev,next,FLICK_TURN):prev?.mark;
  const waiting=y>=centre?null:prev?.y>=centre?crossing(prev,next,centre).time:prev?.waiting;
  const ready=!!prev?.stroke.ready||y>=FLICK_TURN;
  const release=!!mark&&y<=-STICK_PUSH;
  const end=release?crossing(prev,next,-STICK_PUSH):next;
  // A controller's spring always drags the thumb back towards zero.
  // It must cross the far line deliberately, without resting in neutral.
  if((waiting!=null&&end.time-waiting>205)||(mark&&end.time-mark.time>320))return {cancel:true};
  const span=drawSpan(false,true);
  const dx=end.x*span;
  const dy=release?0:ready&&y<FLICK_TURN?(y+STICK_PUSH)*FLICK_TURN*span/(FLICK_TURN+STICK_PUSH):y*span;
  const stroke=returnStroke(prev?.stroke,dx,dy,end.time,span);
  const ms=mark?end.time-mark.time:0;
  // Correct from the point where the forward motion began. Extra depth
  // and a noisy sample at the peak cannot make the same push less accurate.
  if(mark)stroke.u=clamp((end.x-.65*mark.x)/.82);
  if(release)stroke.v=stickHeight(ms);
  return {stroke,x:end.x,y:release?-STICK_PUSH:y,time:end.time,mark,waiting,dx,dy,ms,release};
}
