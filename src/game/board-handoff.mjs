import {isPossible3DartVisit,canVisitBust} from '../engine.mjs?v=160';
import {canFinish} from './academy.mjs?v=160';
import {judgeVisit} from './trophies.mjs?v=160';
import {physicalStats} from './physical.mjs?v=160';

// Read the Real Oche scorer at the instant the player opens the room. Undo
// changes this ledger. The practice pad, drafts and unanswered sums stay out.
function committed(s){
  if(!s||s.open===false||s.tab&&s.tab!=='live'||s.practice||s.pendingSub||s.entryBuf||
    !['visit','dart'].includes(s.inputMode)||!Array.isArray(s.visitDarts)||s.visitDarts.length||
    !Array.isArray(s.visits)||!Number.isInteger(s.startScore)||s.startScore<2||s.startScore>1001)return false;
  let left=s.startScore,darts=0;
  for(let i=s.visits.length-1;i>=0;i--){
    const v=s.visits[i];
    if(!v||left<2||v.before!==left||![1,2,3].includes(v.dartsCount)||typeof v.bust!=='boolean'||
      !isPossible3DartVisit(v.scored)||v.after!==left-v.scored||v.after<0||v.after===1)return false;
    if(v.bust){
      if(v.scored||v.codes||left>60*v.dartsCount+1)return false;
    }else if(v.after? v.dartsCount!==3 : !canFinish(left,v.dartsCount))return false;
    if(v.codes&&(v.codes.length!==v.dartsCount||
      !judgeVisit({base:left,score:v.scored,finish:v.after===0,codes:v.codes})))return false;
    left=v.after;darts+=v.dartsCount;
  }
  return s.score===left&&s.legWon===(left===0)&&s.dartsThrown===darts&&s.totalScored===s.startScore-left;
}
const replay=(score,evidence,source='leg')=>({
  source,focus:'checkouts',score,minimum:null,title:'Three tries from '+score,evidence,
  task:'Call your last double or red bull before dart one. Count how many you take out.'
});
export function boardHandoff(s){
  if(!committed(s))return null;
  const [v,prior]=s.visits;
  if(!v){
    const {legs,darts,points,best}=physicalStats(s.stats);
    if(!legs||points<best+2*(legs-1)||points>Math.min(darts*60,legs*1001)||
      !canFinish(best,Math.min(3,darts-legs+1)))return null;
    return replay(best,'Your best saved real-board checkout is '+best+'.','saved');
  }
  if(!v.after)return replay(v.before,'You took out '+v.before+' in '+v.dartsCount+(v.dartsCount===1?' dart.':' darts.'));
  if(v.bust)return canFinish(v.before,3)?replay(v.before,'Your last visit went bust from '+v.before+'.'):null;
  const left='You started on '+v.before+' and left '+v.after+'.';
  if(canFinish(v.after,3))return replay(v.after,left);
  if(canFinish(v.before,3))return replay(v.before,left);

  // Near a finish, the keypad can record a bust as 0. Use only full
  // visits from outside bust range as benchmarks. No target is inferred.
  if(canVisitBust(v.before))return null;
  const pair=prior&&!canVisitBust(prior.before);
  if(!pair&&!v.scored)return null;
  const low=pair?Math.min(prior.scored,v.scored):v.scored;
  const aim=!low?'Score points':pair&&low<180?'Beat '+low:'Reach '+low;
  return {source:'leg',focus:'scoring',score:null,minimum:pair?nextTotal(low):low,title:'Two more scoring visits',
    evidence:pair?'You scored '+prior.scored+' then '+v.scored+'.':'Your last visit scored '+v.scored+'.',
    task:'Pick one target. '+aim+' in both visits.'};
}

// A pick from the scorer is one complete challenge. Advancing it is
// optional and leaves both the original leg and a normal card untouched.
const nextTotal=low=>{
  for(let n=low+1;n<180;n++)if(isPossible3DartVisit(n))return n;
  return 180;
};
export function challengeResult(pick,set){
  if(!pick||!set?.complete)return null;
  const {v1,v2,v3}=set.values;
  if(pick.focus==='checkouts'){
    if(![v1,v2,v3].every(n=>[0,1,2].includes(n)))return null;
    const made=[v1,v2,v3].filter(Boolean).length,named=v1+v2+v3-made;
    const title=made?made+' of 3 out · '+named+' as called':'Three tries complete';
    const line=!made?'Say the route out loud before dart one.':
      named<made?'You finished. Try to land the double you called.':
      made===3?'All three on the bed you called.':'Try to finish one more as called.';
    return {title,line,again:'Three more from '+pick.score,next:pick};
  }
  if(pick.focus!=='scoring'||![v1,v2].every(n=>Number.isInteger(n)&&isPossible3DartVisit(n)))return null;
  const low=Math.min(v1,v2),met=low>=pick.minimum;
  const line='You scored '+v1+' and '+v2+'. '+(met?'Both visits reached the target.':
    Math.max(v1,v2)>=pick.minimum?'One visit reached the target.':'Neither visit reached the target.');
  const minimum=met?nextTotal(low):pick.minimum;
  const task=minimum===180?'Reach 180 in both visits.':'Score '+minimum+' or more in both visits.';
  return {title:met?'Goal reached':'Two visits complete',line,
    again:(met?'Try for ':'Retry · ')+minimum+(minimum===180?'':'+')+' twice',
    next:{...pick,minimum,evidence:'Last pair · '+v1+' and '+v2+'.',task}};
}
