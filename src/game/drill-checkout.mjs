// Each exercise decides how many darts or lives are available. The same
// double-out arithmetic and visit rollback apply to every exercise.
import { resolveMatchDart } from '../engine.mjs?v=175';

export function leg(score, {doubleIn=false, required=null}={}){
  if(!Number.isSafeInteger(score)||score<2)throw new RangeError('Choose a score of 2 or more.');
  if(required!==null&&(typeof required!=='string'||!/^(?:D(?:[1-9]|1\d|20)|BULL)$/.test(required)))
    throw new RangeError('Choose an opening double or the bull.');
  return {start:score,from:score,left:score,open:!doubleIn&&!required,required,darts:0,visits:0,done:false};
}

export function dart(state,hit,ctx){
  if(state.done||!Number.isSafeInteger(state.left)||state.left<2)throw new RangeError('The leg is over.');
  const from=ctx.left===3?state.left:state.from;
  const blocked=!state.open&&state.required&&hit!==state.required;
  const r=blocked?{newScore:state.left,bust:false,doubledIn:false,doubledOut:false,ignoredNotIn:true,scoredValue:0}:
    resolveMatchDart(state.left,hit,{doubleIn:!state.open,isIn:state.open,visitStartScore:from});
  const won=r.doubledOut,bust=r.bust,end=bust||won||ctx.left===1;
  const next={...state,from:end?r.newScore:from,left:r.newScore,open:state.open||r.doubledIn,
    darts:state.darts+1,visits:state.visits+Number(end),done:won};
  return {leg:next,won,bust,end,scored:r.scoredValue,ignored:r.ignoredNotIn};
}
