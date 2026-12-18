// Ordinary steel-tip visits only. A leave is a score on the board, so
// validate the change from the opening score, never the leave as a visit.
import {isPossible3DartVisit,isCheckoutable1Dart,isCheckoutable2Dart,isCheckoutable3Dart} from '../engine.mjs?v=183';

const one=new Set([0,25,50]);
for(let n=1;n<=20;n++)for(let ring=1;ring<=3;ring++)one.add(n*ring);
const two=new Set();
for(const a of one)for(const b of one)two.add(a+b);
const out=[null,isCheckoutable1Dart,isCheckoutable2Dart,isCheckoutable3Dart];

export function visitIssue(points,darts=3){
  if(![1,2,3].includes(darts))return 'Check the dart count';
  if(!Number.isSafeInteger(points)||points<0)return 'Use whole points';
  if(points>60*darts)return darts+' dart'+(darts===1?'':'s')+' · max '+60*darts;
  const possible=darts===3?isPossible3DartVisit(points):(darts===2?two:one).has(points);
  return possible?'':points+' needs more than '+darts+' dart'+(darts===1?'':'s');
}

export function leaveIssue(from,remaining,darts=3){
  if(!Number.isSafeInteger(from)||from<2)return 'Check starting score';
  if(!Number.isSafeInteger(remaining)||remaining<0)return 'Use whole points';
  if(remaining>from)return 'Cannot add points';
  const problem=visitIssue(from-remaining,darts);
  if(problem)return problem;
  if(remaining===1)return 'One left is a bust';
  if(remaining===0&&!out[darts](from))return 'No checkout from '+from;
  return '';
}

// A partial entry such as 4 or 44 can still become 441 from 501.
// This check never uses the expected answer or the actual hits.
export function entryPrefix(text,from=null,darts=3){
  if(typeof text!=='string'||!/^\d*$/.test(text)||![1,2,3].includes(darts))return false;
  if(from!==null&&(!Number.isSafeInteger(from)||from<2))return false;
  for(let n=0;n<=60*darts;n++){
    const value=from===null?n:from-n;
    if(String(value).startsWith(text)&&!(from===null?visitIssue(n,darts):leaveIssue(from,value,darts)))return true;
  }
  return false;
}

// Check on each edit and again on Call. A short leave may be a legal
// prefix but an impossible completed subtraction. Keep these separate.
export function entryIssue(text,from=null,darts=3,complete=false){
  if(!text||!complete&&entryPrefix(text,from,darts))return '';
  return from===null?visitIssue(Number(text),darts):leaveIssue(from,Number(text),darts);
}

// The board and the number of darts are public. Never use the answer to
// decide which keys the player can type. Bridges have arithmetic subtotals.
export function callIssue(ch,text,complete=false){
  const issue=(from=null,darts=3)=>entryIssue(text,from,darts,complete);
  if(!ch||!text)return '';
  if(ch.phase==='chalk_visit'||ch.phase==='chalk_rem'){
    if(ch.bridgeSteps?.[ch.subPart||0]?.part<3)return '';
    const count=ch.scoringDarts?.length||ch.darts?.length||3;
    return issue(ch.phase==='chalk_rem'?ch.startScore:null,count);
  }
  if(ch.phase==='mark_rival')return issue(null,ch.rivalVisitDarts?.length||3);
  if(ch.phase==='oche_prep'&&ch.ochePrep)return issue(ch.ochePrep.score,1);
  if(ch.phase==='miss_check')return issue(ch.afterOpen?.rem1??ch.missPromptFrom,1);
  if(ch.kind==='miss_rule'||ch.missPrompt)return issue(ch.item.score,1);
  if(ch.kind==='marking')return issue(null,ch.twoStep&&ch.markingStep==='pair'?2:ch.item.darts.length);
  if(ch.kind==='sector_combo'&&ch.phase==='call')return issue(null,ch.darts.length);
  if(ch.kind==='double_val'||ch.kind==='treble_val')return issue(null,1);
  return '';
}

// A refused key must not turn the preceding digits into a submitted answer.
export function scoreEditor(){
  let warning='';
  return {
    get warning(){return warning;},
    clear(){warning='';},
    edit(text,key,from=null,darts=3,max=null){
      if(key==='⌫'){warning='';return text.slice(0,-1);}
      const next=(text==='0'?'':text)+key;
      warning=max===null?entryIssue(next,from,darts):Number(next)>max?'Maximum '+max:'';
      return warning?text:next;
    },
    ready(text,from=null,darts=3,max=null){
      if(max===null)warning||=entryIssue(text,from,darts,true);
      return !!text&&!warning;
    }
  };
}
