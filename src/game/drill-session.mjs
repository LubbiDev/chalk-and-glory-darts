import { bedValue } from '../engine.mjs?v=180';

export const validBed=code=>typeof code==='string'&&/^(?:MISS|25|BULL|[SDT](?:[1-9]|1\d|20))$/.test(code);
const zero={left:3,turn:1,attempts:0,elapsed:0};
function msToPlay(card,variant){
  const n=typeof card.seconds==='function'?card.seconds(variant):card.seconds;
  return n?n*1000:0;
}
export function begin(card,variant='',day=20721){
  const choices=card.variants;
  if(variant==='')variant=choices?.[0]?.[0]||'';
  if(typeof variant!=='string'||(choices?!choices.some(([id])=>id===variant):!!variant))
    throw new RangeError('Unknown practice setting.');
  if(!Number.isSafeInteger(day))throw new RangeError('Invalid starting date.');
  const ctx={...zero,variant,day,visit:[]};
  const data=card.start(variant,ctx);
  return {card,data,ctx,view:card.view(data,ctx),last:null,limit:msToPlay(card,variant)};
}

// The grid is the only course with a choice of finish between visits.
// Do not let a player replace a target with a dart already on the board.
export function chooseSquare(s,index){
  if(!s.card.choose||s.view.outcome||s.ctx.visit.length||!Number.isInteger(index)||index<0||index>=9)return s;
  const data=s.card.choose(s.data,index,s.ctx);
  // Retain the hit, but the automatic “next” note no longer applies.
  return data===s.data?s:{...s,data,view:s.card.view(data,s.ctx),
    last:s.last?{...s.last,notice:''}:null};
}

export function timeout(s){
  if(!s.limit||s.view.outcome)return s;
  const ctx={...s.ctx,elapsed:s.limit};
  const data=s.card.expire(s.data,ctx);
  return {...s,data,ctx,view:s.card.view(data,ctx)};
}

export function toss(s,hit,ms=0,bigSingle=true){
  if(s.view.outcome||!validBed(hit)||!Number.isSafeInteger(ms)||ms<0)return s;
  const {ctx,card,limit}=s;
  const elapsed=ctx.elapsed+ms;
  if(!Number.isSafeInteger(elapsed))return s;
  if(limit&&elapsed>=limit)return timeout(s);
  const step=card.land(s.data,hit,{...ctx,elapsed,bigSingle:hit[0]==='S'&&!!bigSingle});
  const visit=[...ctx.visit,hit];
  let end=!!step.end||ctx.left===1;
  const advance=()=>({...ctx,elapsed,visit:end?[]:visit,left:end?3:ctx.left-1,
    turn:ctx.turn+Number(end),attempts:ctx.attempts+1});
  let after=advance(),view=card.view(step.data,after);
  if(view.outcome&&!end){
    end=true;after=advance();view=card.view(step.data,after);
  }
  const last={...step,end,ended:end,hit,visit,player:s.view.player??0,points:bedValue(hit),
    total:visit.reduce((sum,c)=>sum+bedValue(c),0),from:s.view.remaining??null};
  return {card,ctx:after,data:step.data,view,last,limit};
}
