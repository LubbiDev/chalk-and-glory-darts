// Twelve live throws at one fixed mark. Slots are private to this run.
// Separate changes to the centre of a group from changes within the group.
import {bedToXY,BOARD_MM,xyToBed} from '../engine.mjs?v=183';
import {chaseBeds} from './chase.mjs?v=183';

export const pacePairs=[['float','classic'],['classic','drive'],['float','drive']];
const slots=[0,1,1,0];
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const difference=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

export function startPaces(target,pair,reverse=false,side=0){
  if(!chaseBeds.includes(target)||!pacePairs[pair]||!Number.isInteger(pair)||![-1,0,1].includes(side))
    throw new RangeError('Choose a bed, two deliveries and one spot');
  const styles=pacePairs[pair].slice();
  if(reverse)styles.reverse();
  return {target,pair,reverse,styles,side,aim:bedToXY(target,{angle:0,rng:()=>.5}),darts:[],reason:''};
}
export function paceNow(run){
  const count=run.darts.length,index=Math.floor(count/3),slot=slots[index];
  return {count,done:count===12,visit:index+1,dart:count%3+1,slot,
    label:['A','B'][slot],style:run.styles[slot]};
}
function method(shot,c){
  if(shot.input==='Space')return 'Space';
  if(shot.input==='Button')return 'A / ×';
  if(shot.input==='Timed')return (c.touch?'touch':'mouse')+(c.direct?' on board':' on pad');
  return '';
}
export function recordPace(run,shot,c){
  const now=paceNow(run);
  if(now.done||!shot?.lab||shot.model||shot.replay||shot.bot||shot.cpu||shot.cancelled||shot.fixture)return run;
  const retry=reason=>({...run,reason});
  if(!c||c.blocked||c.interrupted||!valid(shot.impact)||!valid(shot.mark)||
    !(shot.hit==='MISS'||chaseBeds.includes(shot.hit))||shot.noSpread!==true||shot.halfSpeed||
    shot.delivery!==now.style||shot.spot!==run.side||shot.aim!==run.target||
    xyToBed(shot.mark.x,shot.mark.y)?.code!==run.target||
    run.mark&&difference(shot.mark,run.mark)>BOARD_MM*.01||
    run.hand&&shot.hand!==run.hand)return retry('Try again on a clear board.');
  const input=method(shot,c);
  if(!input||run.input&&input!==run.input)return retry(run.input?'Use '+run.input+' again.':'Use a timed throw.');
  // Misses are real observations too. Keep neither the path nor any times.
  const point=p=>({x:p.x,y:p.y});
  return {...run,input,hand:shot.hand,mark:point(run.mark||shot.mark),reason:'',
    darts:[...run.darts,{hit:shot.hit,point:point(shot.impact),slot:now.slot}]};
}
export function paceGroups(run){
  if(run.darts.length!==12)return null;
  return run.styles.map((style,index)=>{
    const darts=run.darts.filter(d=>d.slot===index);
    const mean=f=>darts.reduce((n,d)=>n+f(d.point),0)/darts.length;
    const centre={x:mean(p=>p.x),y:mean(p=>p.y)};
    return {style,darts,centre,hits:darts.filter(d=>d.hit===run.target).length,
      offset:difference(centre,run.mark)/BOARD_MM,
      spread:mean(p=>difference(p,centre))/BOARD_MM};
  });
}
