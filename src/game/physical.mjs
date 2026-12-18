import { judgeVisit } from './trophies.mjs?v=180';
import { isPossible3DartVisit, isCheckoutable1Dart, isCheckoutable2Dart, isCheckoutable3Dart } from '../engine.mjs?v=180';

const integer=(n,cap=1e9)=>Number.isSafeInteger(n)&&n>0&&n<=cap?n:0;
export function physicalStats(saved){
  return {legs:integer(saved?.legs),points:integer(saved?.points),darts:integer(saved?.darts),
    best:integer(saved?.best,170),calls:integer(saved?.calls),clean:Math.min(integer(saved?.calls),integer(saved?.clean))};
}
export function physicalResults(state) {
  if(!state?.legWon||state.score!==0||!integer(state.startScore,1001)||!state.visits?.length||state.pendingSub)return null;
  const legs=[],calls=[];
  let before=state.startScore,darts=0,best=0;
  for(const v of [...state.visits].reverse()){
    if(before<2 || v.before!==before || !integer(v.dartsCount,3))return null;
    darts+=v.dartsCount;
    if(v.bust){
      if(v.after!==before||v.scored!==0)return null;
      continue;
    }
    if(!Number.isInteger(v.scored)||!isPossible3DartVisit(v.scored)||v.scored<0||v.after!==before-v.scored||v.after<0||v.after===1)return null;
    const finish=v.after===0;
    if(finish){
      if(![null,isCheckoutable1Dart,isCheckoutable2Dart,isCheckoutable3Dart][v.dartsCount](before))return null;
      best=before;
    }else if(v.dartsCount!==3)return null;
    // A visit total usually cannot prove a bed. These two uniquely identify
    // the route, even if a scorer used the totals keypad.
    const codes=v.codes||(v.scored===180?['T20','T20','T20']:finish&&v.scored===170?['T20','T20','BULL']:null);
    if(codes){
      const visit={type:'visit',where:'board',base:before,score:v.scored,finish,codes};
      if(codes.length!==v.dartsCount||!judgeVisit(visit))return null;
      legs.push(visit);
    }else{
      legs.push({type:'boardTotal',where:'board',score:v.scored,finish,base:before,count:v.dartsCount});
    }
    if(typeof v.clean==='boolean'&&!finish)calls.push({before,used:v.scored,clean:v.clean});
    before=v.after;
  }
  if(before!==0||darts!==state.dartsThrown||state.totalScored!==state.startScore)return null;
  return {events:legs,calls,best,darts,points:state.startScore};
}
export function addPhysicalLeg(saved,result){
  return {legs:saved.legs+1,points:saved.points+result.points,darts:saved.darts+result.darts,
    best:Math.max(saved.best,result.best),calls:saved.calls+result.calls.length,
    clean:saved.clean+result.calls.filter(c=>c.clean).length};
}
