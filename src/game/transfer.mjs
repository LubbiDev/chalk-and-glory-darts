import { bedValue, parseBedCode, resolve501Dart } from '../engine.mjs?v=183';
import { canFinish, exampleOut, tryBed } from './academy.mjs?v=183';

export const day=86400000;
export const areas=['Ring values','Visit totals','Subtraction','Bust calls','Miss recovery','Checkouts'];
export const practiceFor=['LEVEL_2','LEVEL_3','LEVEL_4','CHALKER_301','LEVEL_7','LEVEL_6'];
export const stations=['LEVEL_0','LEVEL_1','LEVEL_2','LEVEL_3','LEVEL_4','CHALKER_301','LEVEL_5','LEVEL_6','LEVEL_7','LEVEL_8','CHALKER_501','LEVEL_9'];
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const start=n=>Math.min(8e15,count(n));
const bits=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>typeof x==='boolean');
const result=r=>bits(r?.results,6)?{results:[...r.results],at:start(r.at)}:null;
export function readChecks(raw){
  const base=result(raw?.base);
  const answers=Array.isArray(raw?.answers)&&raw.answers.length<6&&bits(raw.answers,raw.answers.length)?raw.answers.slice():[];
  return {
    base,latest:result(raw?.latest),tomorrow:result(raw?.tomorrow),week:result(raw?.week),
    rounds:Math.min(count(raw?.rounds),1e7),answers,startedAt:answers.length?start(raw?.startedAt):0,
    practice:stations.map((_,i)=>count(raw?.practice?.[i])),
    stationResults:stations.map((_,i)=>typeof raw?.stationResults?.[i]==='boolean'?raw.stationResults[i]:null)
  };
}
export function recallPhase(c,now=Date.now()){
  if(!c.base)return {key:'base',label:'Starting check',ready:true};
  const key=!c.tomorrow?'tomorrow':!c.week?'week':'latest';
  const at=key==='tomorrow'?c.base.at+day:key==='week'?Math.max(c.tomorrow.at+day,c.base.at+7*day):0;
  return {key,label:key==='tomorrow'?'One-day recall':key==='week'?'One-week recall':'Fresh check',ready:now>=at,at};
}
export const total=r=>r?.results.filter(Boolean).length||0;
const n=(i,k=20)=>1+((i%k)+k)%k;
const value=code=>bedValue(code);
const choose=(a,i)=>a[i%a.length];
const list=a=>a.join(' + ');
const scores=a=>list(a.map(value))+' = '+a.reduce((s,c)=>s+value(c),0);
const visit=i=>['T'+n(18-3*i),'S'+n(6+7*i),'D'+n(7+5*i)];
const number=(title,text,request,expected,explain,from=null,darts=3)=>({title,text,request,type:'number',expected,explain,from,darts});
const out=(start,left,title='Checkouts')=>({
  title,text:start+' left',request:'Choose a route in '+left+' darts or fewer. Finish on a double or bull.',
  type:'route',start,left,explain:'One way is '+exampleOut(start,left).join(' → ')+'.'
});
function ring(code){
  const label=({D:'Double',T:'Treble',S:'Single'})[code[0]],score=value(code);
  return number(areas[0],code,'How many points does this bed score?',score,label+' '+code.slice(1)+' scores '+score+'.',null,1);
}
function add(i){
  const codes=visit(i);
  return number(areas[1],list(codes),'Call the visit total.',codes.reduce((s,c)=>s+value(c),0),scores(codes)+'.');
}
function subtract(i){
  const before=241+(i*59)%238;
  const used=visit(i).reduce((s,c)=>s+value(c),0);
  return number(areas[2],before+' − '+used,'What score is left?',before-used,before+' − '+used+' = '+(before-used)+'.',before);
}
function judge(i){
  // The final bed alternates a non-double zero, a score, leaving one, a
  // double-out, and an overshoot. Never show a dart after a dead visit.
  const a=20-i%14,b=20-(i*3)%13;
  const [start,codes]=choose([
    [a+b,['S'+a,'S'+b]], [a+b+14,['S'+a,'S'+b]],
    [a+b+1,['S'+a,'S'+b]], [a+2*b,['S'+a,'D'+b]],
    [a+b-1,['S'+a,'S'+b]]
  ],i);
  let rem=start,res;
  for(const code of codes){res=resolve501Dart(rem,start,parseBedCode(code));rem=res.newRem;}
  const reason=res.isBust?(res.rawRem===0?'Zero on a single':res.rawRem===1?'One left':'Over the score')+'. Bust. Restore '+start+'.':
    res.isWin?'A double took the score to zero. Game shot.':start+' − '+codes.map(value).join(' − ')+' = '+rem+'.';
  return number(areas[3],'On '+start+' · '+codes.join(' → '),'What goes on the slate now? Enter the score left, the starting score for a bust, or 0 for a win.',rem,reason,start,codes.length);
}
function recovery(i){
  const hit=16-(i*3)%15,rem=choose([56,62,60,64,52,70,58,76,54,68,63,66,57,74,65,72,59],i);
  return number(areas[4],'On '+(rem+hit)+' · S'+hit,'You missed the treble. What is left with two darts in hand?',rem,
    (rem+hit)+' − '+hit+' = '+rem+'. You could play '+exampleOut(rem,2).join(' → ')+'.',rem+hit,1);
}
function possible(i,left){
  const pool=left===3?[166,167,168,164,162,163,159,170,165,161,169,160]:[105,107,102,103,109,110,99,100,108,104,106,98];
  const start=choose(pool,i),yes=canFinish(start,left);
  return {title:'Possible finish',text:start+' left · '+left+' darts',type:'choose',options:['Yes','No'],
    request:'Can you go out on a double or bull in this visit?',expected:yes?0:1,
    explain:yes?exampleOut(start,left).join(' → ')+' checks out '+start+'.':start+' cannot be finished in '+left+' darts. Aim to leave a double next visit.'};
}
function doubleIn(i){
  const a='T'+n(15+3*i),b='D'+n(16-i),c='S'+n(4+7*i);
  return number('Double In',[a,b,c].join(' → '),'You have yet to open. How many points count?',value(b)+value(c),
    'Only the opening double and what follows count. '+scores([b,c])+'.',null,2);
}
export function roundQuestions(i){
  const score=choose([64,71,76,69,83,70,61,84,78,63,77,73,88,87,79,82,81,89,66,85],i);
  return [ring((i%2?'D':'T')+n(15+7*i)),add(i),subtract(i),judge(i),recovery(i),out(score,2)];
}
export function stationQuestion(id,i){
  const index=stations.indexOf(id);
  const seed=i+7;
  switch(index){
    case 0: return ring(choose(['D','T','S'],i)+n(10+7*i));
    case 1: return ring('D'+n(12-3*i));
    case 2: {
      // The lesson builds a treble into a pair and a whole visit.
      const rim=n(16+i),beds=Array(1+i%3).fill('T'+rim);
      if(beds.length===1)return ring(beds[0]);
      const full=beds.length===3;
      return number('Treble totals',list(beds),full?'Call the whole visit.':'How much for both darts?',
        beds.length*3*rim,scores(beds)+'. '+(full?'Three trebles score nine':'Two trebles score six')+' lots of '+rim+'.',null,beds.length);
    }
    case 3: return add(seed);
    case 4: return subtract(seed);
    case 5: return judge(seed);
    case 6: return out(choose([57,49,55,43,54,45,58,51,41,47],i),2,'Under 60');
    case 7: return out(choose([74,66,82,67,72,65,90,96,81,86],i),2,'Two-dart finishes');
    case 8: return out(choose([121,116,124,134,141,130,104,118,136,153,160],i),3,'High finishes');
    case 9: return possible(i,2);
    case 10:return possible(i+3,3);
    case 11:return doubleIn(i);
    default: return null;
  }
}

export function assess(q,response) {
  if(q.type==='route'){
    if(!Array.isArray(response)||!response.length||response.length>q.left)return null;
    let rem=q.start;
    for(const [idx,c] of response.entries()){
      if(!/^(?:[DST](?:[1-9]|1[0-9]|20)|BULL|25)$/.test(c))return null;
      const res=resolve501Dart(rem,q.start,parseBedCode(c));
      if((res.isWin||res.isBust)&&idx!==response.length-1)return null;
      rem=res.newRem;
    }
    const step=tryBed([q.start,q.left],response);
    return step.done ? {ok:step.ok,explain:step.text} : {more:true,rem:step.rem,left:step.left};
  }
  if(!Number.isSafeInteger(response)||response<0||response>999||q.type==='choose'&&response>1)return null;
  return {ok:q.expected===response,explain:q.explain};
}
export function recordAnswer(c,ok,now=Date.now()){
  if(typeof ok!=='boolean')return null;
  // Finishing an extra round after the deadline cannot make its earlier
  // answers delayed recall. Keep the first answer time across a resume.
  if(!c.answers.length)c.startedAt=now;
  c.answers.push(ok);
  if(c.answers.length<6)return null;
  const phase=recallPhase(c,Math.min(now,c.startedAt));
  const r={results:c.answers,at:now};
  c.answers=[];c.startedAt=0;c.rounds++;c.latest=r;
  if(phase.ready)c[phase.key]=r;
  return {...r,label:phase.ready?phase.label:'Extra check'};
}
