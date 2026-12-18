import {validBed} from './drill-session.mjs?v=175';

// Shared with Free Throw after it has counted the three actual darts.
const rewards=[-1,1,3,5];
const valid=n=>Number.isInteger(n)&&n>=0&&n<=3;
export function fivePoints(points,hits){
  return Number.isInteger(points)&&points>0&&points<10&&valid(hits)?
    Math.min(10,points+rewards[hits]):points;
}

// Keep adding and undoing a visit constant time, including a capped win.
// Only reading the history needs an array. Each entry is one hit count.
const previous=Symbol();
function tally(target,points,hits,prior=null){
  const state={target,points,get visits(){
    const rows=[];
    for(let s=this;s[previous];s=s[previous])rows.push(s.hits-s[previous].hits);
    return rows.reverse();
  },hits,done:!points||points===10,won:points===10};
  Object.defineProperty(state,previous,{value:prior});
  return Object.freeze(state);
}
export function startFive(target){
  return validBed(target)&&(target[0]==='D'||target==='BULL')?tally(target,5,0):null;
}
const append=(s,n)=>tally(s.target,fivePoints(s.points,n),s.hits+n,s);

// A plain copy must replay to the same result before it can continue.
function read(state){
  if(!state||Object.hasOwn(state,previous))return state;
  let s=startFive(state.target);
  if(!s||!Array.isArray(state.visits))return null;
  for(const hits of state.visits){
    if(s.done||!valid(hits))return null;
    s=append(s,hits);
  }
  return ['points','hits','done','won'].every(key=>s[key]===state[key])?s:null;
}
export function scoreFive(state,hits){
  if(!valid(hits)||state?.done)return state;
  const s=read(state);
  return s?append(s,hits):state;
}
export function undoFive(state){
  return read(state)?.[previous]||state;
}
