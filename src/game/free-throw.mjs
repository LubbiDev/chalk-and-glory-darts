// One local session. No clock, profile, opponent or automatic bed selection.
// The UI can keep last.visit on the board until the next throw is ready.
import {bedValue,parseBedCode,resolve501Dart,getRealOcheAdvice,isCheckoutable3Dart} from '../engine.mjs?v=152';
import {canFinish,exampleOut} from './academy.mjs?v=152';

const modes=['free','clock','finish','ladder'];
const codeOf=bed=>{
  const c=typeof bed==='string'?bed:bed?.code;
  return typeof c==='string'&&/^(?:MISS|BULL|25|[SDT](?:[1-9]|1\d|20))$/.test(c)?c:null;
};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function requested(value){
  const n=typeof value==='string'&&value.trim()?Number(value):value;
  return Number.isFinite(n)?clamp(Math.round(n),2,170):40;
}

// A step passes over the seven bogeys. The end rungs stay in play.
export function nextFinish(score,direction=1){
  if(direction===0)return normaliseFinish(score);
  const step=direction<0?-1:1;
  let n=requested(score);
  do n=clamp(n+step,2,170);while(!isCheckoutable3Dart(n));
  return n;
}

// For a typed bogey take the nearest legal checkout. On a tie go up.
export function normaliseFinish(score){
  const n=requested(score);
  if(isCheckoutable3Dart(n))return n;
  const low=nextFinish(n,-1),high=nextFinish(n);
  return n-low<high-n?low:high;
}

const empty=Object.freeze([]);
export function startFreeThrow(mode='free',options={}){
  if(!modes.includes(mode))mode='free';
  const finish=mode==='finish'||mode==='ladder';
  const score=finish?normaliseFinish(options?.score):null;
  const limit=finish?170:mode==='clock'?20:180;
  const saved=options?.best;
  const best=Number.isInteger(saved)&&saved>0&&saved<=limit&&(!finish||isCheckoutable3Dart(saved))?saved:0;
  return Object.freeze({
    mode,score,remaining:score,target:mode==='clock'?'D1':null,canFinish:finish,
    left:3,visit:empty,total:0,visits:0,attempts:0,aims:0,hits:0,progress:0,wins:0,best,last:null
  });
}

export function landFreeThrow(session,hit,aim){
  hit=codeOf(hit);
  // Only a recorded landing counts. An actual miss is the explicit MISS bed.
  if(!hit)return session;
  const {mode,score,remaining:from,target}=session;
  const finish=mode==='finish'||mode==='ladder',clock=mode==='clock';
  const bed=parseBedCode(hit),points=bed.value;
  const chosen=clock?target:codeOf(aim);
  const goal=chosen==='MISS'?null:chosen;
  const accurate=goal?goal===hit:null;
  const visit=Object.freeze([...session.visit,hit]);
  const result=finish?resolve501Dart(from,score,bed):null;
  const bust=!!result?.isBust,remaining=result?.newRem??null;
  const count=session.progress+Number(clock&&accurate);
  const won=clock?count===20:!!result?.isWin;
  const ended=bust||won||session.left===1;
  const progress=clock&&won?0:count;
  const nextTarget=clock?'D'+(progress+1):null;
  const nextScore=mode==='ladder'&&ended?nextFinish(score,won?1:-1):score;
  const advanced=clock?accurate:mode==='ladder'&&nextScore>score;
  const total=bust?0:session.total+points;
  const best=Math.max(session.best,clock?count:finish?(won?score:0):ended?total:0);
  const left=ended?3:session.left-1;
  const balance=ended?nextScore:remaining;
  const last=Object.freeze({
    turn:session.visits+1,score,target,hit,aim:goal,points,accurate,visit,total,
    from,rawRemaining:result?.rawRem??null,remaining,ended,bust,won,advanced,nextScore,nextTarget
  });
  return Object.freeze({
    mode,score:nextScore,remaining:balance,target:nextTarget,canFinish:finish&&canFinish(balance,left),
    left,visit:ended?empty:visit,total:ended?0:total,visits:session.visits+Number(ended),
    attempts:session.attempts+1,aims:session.aims+Number(!!goal),hits:session.hits+Number(accurate),
    progress,wins:session.wins+Number(won),best,last
  });
}

const openers=['T','S','D'].flatMap(r=>Array.from({length:20},(_,i)=>r+(20-i))).concat('25','BULL');
// Prefer another opening bed. A forced first dart can still allow a
// different second dart. Never pad a short checkout with misses.
function otherOut(score,left,route){
  // A wide single with room to halve the double beats leaving D1.
  if(left>1&&score<=60){
    for(const d of [16,20,8,12,18,10,4,6,14,2,5,9,15,13,7,3,11,17,19,1]){
      const n=score-2*d;
      if(n>=1&&n<=20&&'S'+n!==route[0])return ['S'+n,'D'+d];
    }
  }
  for(let size=2;size<=left;size++){
    const bed=openers.find(c=>c!==route[0]&&canFinish(score-bedValue(c),size-1));
    if(bed)return [bed,...exampleOut(score-bedValue(bed),size-1)];
  }
  if(route.length>1){
    const rest=otherOut(score-bedValue(route[0]),left-1,route.slice(1));
    if(rest.length)return [route[0],...rest];
  }
  return [];
}

export function freeThrowHint(session){
  const {target,remaining,left}=session;
  if(!session.canFinish)return {route:target?[target]:[],alternate:[]};
  const advice=getRealOcheAdvice(remaining,left);
  // In a short checkout drill the bull wins immediately even when the
  // match advice prefers a single and a more comfortable double.
  const route=remaining===50?['BULL']:advice.route.slice();
  const alt=[advice.route,...advice.alts].find(r=>r[0]!==route[0]);
  return {route,alternate:alt?alt.slice():otherOut(remaining,left,route)};
}
