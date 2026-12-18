import { addTempo, tempoReport } from './tempo.mjs?v=180';
import { missDistance } from './nearest.mjs?v=180';

// Each round is local to the board. Scoring depends only on actual
// arrivals. The optional input readout cannot change the result.
export const chaseBeds=Object.freeze([...['S','T','D'].flatMap(r=>
  Array.from({length:20},(_,i)=>r+(20-i))),'25','BULL']);
const valid=new Set(chaseBeds);

export function startChase(target='S20'){
  if(!valid.has(target))throw new RangeError('Choose a bed on the board');
  return {target,darts:[]};
}

export function landChase(round,shot,reading=null){
  if(!round||round.darts.length>=6||!shot||shot.model||shot.bot||shot.cancelled||
      !(shot.hit==='MISS'||valid.has(shot.hit)))return round;
  const hit=shot.hit===round.target;
  const gap=hit?null:missDistance(round.target,shot.impact);
  const previous=round.darts.map(d=>d.reading).filter(Boolean);
  const samples=addTempo(previous,reading);
  // Use the same tenth of a millimetre as the phone. Equal readouts
  // really are a tie. A missing impact is never a zero-distance miss.
  const point=Number.isFinite(shot.impact?.x)&&Number.isFinite(shot.impact?.y)?
    {x:shot.impact.x,y:shot.impact.y}:null;
  const dart={bed:shot.hit,hit,point,mm:gap==null?null:Math.round(gap*10)/10,
    reading:samples===previous?null:samples.at(-1)};
  return {...round,darts:[...round.darts,dart]};
}

function score(throws){
  const best=throws.reduce((n,d,i)=>d.mm!==null&&(n<0||throws[n].mm>d.mm)?i:n,-1);
  const hits=throws.filter(t=>t.hit).length;
  const readings=throws.map(t=>t.reading).filter(Boolean);
  const timing=tempoReport(readings);
  return {throws,hits,best,nearest:throws[best]?.mm??null,
    pace:timing.count===3?{...timing,key:readings[0].key}:null};
}

export function chaseResult({target,darts}){
  const count=darts.length;
  const first=score(darts.slice(0,3)),second=score(darts.slice(3));
  const total=first.hits+second.hits;
  const sameInput=!!first.pace&&first.pace.key===second.pace?.key;
  const deltaMs=sameInput?second.pace.ms-first.pace.ms:null;
  let result=null;
  if(count===6){
    if(total===6)result='perfect';
    else if(first.hits!==second.hits)result=second.hits>first.hits?'more':'fewer';
    else if(first.nearest==null||second.nearest==null||first.nearest===second.nearest)result='tie';
    else result=second.nearest<first.nearest?'closer':'further';
  }
  const goal=Math.min(3,first.hits+1);
  const need=goal-second.hits,left=6-count;
  return {count,target,first,second,total,goal,need,left,deltaMs,result};
}

// A target stays possible until its final dart. After an early win,
// or when the lead is out of reach, every hit still counts towards six.
export function chaseAim({count,first,second,need,left,result}){
  if(result){
    const margin=Math.abs(first.nearest-second.nearest).toFixed(1);
    return ({perfect:'Perfect six!',more:'Chase wins '+second.hits+'–'+first.hits,
      fewer:'First wins '+first.hits+'–'+second.hits,closer:'Chase wins by '+margin+' mm',
      further:'First wins by '+margin+' mm',tie:'Level after six'})[result];
  }
  if(count<3)return count===0?'Set your mark in three darts.':'Each hit adds to your mark.';
  if(first.hits===3)return need>left?'Add to your total.':'Match three for a perfect six.';
  if(need<=0)return 'Ahead! Add to your total.';
  if(need>left){
    if(need===left+1)return 'Draw level. Closest miss wins.';
    return 'Make the last dart count.';
  }
  return need===1?'One more hit wins.':need+' hits to win.';
}
