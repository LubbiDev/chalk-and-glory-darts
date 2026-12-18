import { bedValue, resolve501Dart, parseBedCode, getRealOcheAdvice, isCheckoutable1Dart, isCheckoutable2Dart, isCheckoutable3Dart } from '../engine.mjs?v=175';

import { readForm } from './form-book.mjs?v=175';

const day=86400000;
export const skills=['visit','leave','finish'];
export const examples={
  visit:[['T20','S5','D12'],['S19','T19','S7'],['25','T17','D16'],['S20','T5','T18']],
  leave:[[301,83],[132,57],[94,38],[213,97]],
  finish:[[68,3],[56,2],[32,1],[101,3],[72,2],[170,3]]
};
const codeOK=code=>typeof code==='string' && /^(BULL|25|MISS|[SDT]([1-9]|1[0-9]|20))$/.test(code);
export const canFinish=(rem,left)=>Number.isSafeInteger(rem)&&Number.isSafeInteger(left)&&Boolean([null,isCheckoutable1Dart,isCheckoutable2Dart,isCheckoutable3Dart][left]?.(rem));
// The player can bring a real leave to practice. A bogey is a useful
// setup example, but must never become a checkout question.
export function finishSetup(score,darts){
  if(!Number.isInteger(score)||score<2||score>170||![1,2,3].includes(darts))
    return {ok:false,text:'Choose a score from 2 to 170 and 1 to 3 darts.'};
  if(canFinish(score,darts))return {ok:true,text:'Finish on a double or bull. You can use fewer darts.'};
  const minimum=[2,3].find(n=>canFinish(score,n));
  if(minimum)return {ok:false,text:score+' needs at least '+minimum+' darts. Change the dart count.'};
  const setup=getRealOcheAdvice(score,darts).route;
  const leave=score-setup.reduce((sum,code)=>sum+bedValue(code),0);
  return {ok:false,text:'No checkout. '+setup.join(' → ')+' leaves '+leave+' for next visit.'};
}

function valid(kind,q) {
  if(!Array.isArray(q)) return false;
  if(kind==='visit') return q.length>=1 && q.length<=3 && q.every(codeOK);
  if(q.length!==2 || !q.every(Number.isSafeInteger)) return false;
  return kind==='leave' ? q[0]<=1001 && q[1]>=0 && q[1]<=180 && q[0]-q[1]>=2 : canFinish(...q);
}
export function notebook(raw={}) {
  const book={};
  const count=n=>Number.isSafeInteger(n) && n>=0?n:0;
  for(const k of skills){
    const row=raw?.[k], due=row?.due;
    book[k]={
      total:count(row?.total),clean:Math.min(count(row?.total),count(row?.clean)),retained:count(row?.retained),
      history:Array.isArray(row?.history)?row.history.filter(x=>typeof x==='boolean').slice(-12):[],
      missed:valid(k,row?.missed)?row.missed:null,
      due:valid(k,due?.q)?{q:due.q,at:count(due.at)}:null
    };
  }
  book.finish.form=readForm(raw?.finish?.form);
  return book;
}
const mark=(row,ok)=>{
  row.history.push(ok);
  if(row.history.length>12) row.history.shift();
};
// Count the first answer only. Retrying the same chalk prompt should not
// make the player's accuracy either better or worse.
export function noteCall(book,ch,val) {
  let kind='visit',q;
  if(ch.phase==='mark_rival') q=ch.rivalVisitDarts;
  else if(ch.phase==='chalk_visit') q=ch.scoringDarts?.length ? ch.scoringDarts : ch.darts;
  else if(ch.phase==='chalk_rem') {kind='leave';q=[ch.startScore,ch.visitTotal];}
  else if(ch.phase==='oche_prep' && ch.ochePrep){kind='leave';q=[ch.ochePrep.score,bedValue(ch.ochePrep.openBed)];}
  else if(ch.phase==='miss_check'){kind='leave';q=[ch.missPromptFrom,bedValue(ch.missSingle)];}
  if(!valid(kind,q)) return;
  const id=ch.phase+'-'+q.join('.');
  if(ch.loggedCall===id) return;
  ch.loggedCall=id;
  const ok=answer(kind,q)===val;
  mark(book[kind],ok);
  if(!ok) book[kind].missed=q.slice();
  return {k:kind,q:q.slice(),ok,phase:ch.phase};
}
export function noteLeg(book,shots=[]) {
  // One decision per visit. Keep a missed position even when the player
  // later recovered on a different visit.
  let tried=false,open=null;
  for(const s of shots){
    if(s.left===3 || s.opening) {tried=false;open=null;}
    if(!tried && !s.opening && canFinish(s.from,s.left)){
      open=[s.from,s.left];tried=true;
    }
    if(open && (s.won || s.bust || s.left===1 || !canFinish(s.after,s.left-1))){
      mark(book.finish,!!s.won);
      if(!s.won) book.finish.missed=open;
      open=null;
    }
  }
}
export function answer(k,q){
  return k==='visit'?q.reduce((sum,code)=>sum+bedValue(code),0):q[0]-q[1];
}
export function task(book,k,now=Date.now()){
  const r=book[k];
  if(r.due && r.due.at<=now) return {k,q:r.due.q,source:'Recall'};
  if(r.missed) return {k,q:r.missed,source:'From your match'};
  return {k,q:examples[k][r.total%examples[k].length],source:'Practice'};
}
export function recommend(book,now=Date.now()){
  const weight=k=>{
    const r=book[k];
    return (r.due?.at<=now?100:0)+(r.missed?20:0)+r.history.filter(x=>!x).length;
  };
  return skills.slice().sort((a,b)=>weight(b)-weight(a))[0];
}
export function grade(book,{k,q,source},ok,now=Date.now()){
  const r=book[k];
  r.total++;
  if(ok) r.clean++;
  if(source==='Recall') {
    if(ok) { r.retained++; r.due=null; }
    else r.due={q,at:now+day};
  } else if(!r.due) r.due={q,at:now+day};
  if(ok && r.missed?.join('.')===q.join('.')) r.missed=null;
}
// A suggested route is only an example. The player can choose any legal out.
const options=['BULL','25',...['D','T','S'].flatMap(r=>Array.from({length:20},(_,i)=>r+(20-i)))];
export function exampleOut(rem,left) {
  if(!canFinish(rem,left))return [];
  const route=getRealOcheAdvice(rem,left).route || [];
  const out=[];
  while(rem>0 && left>0){
    const hit=[route[out.length],...options].find(code=>{
      if(!codeOK(code)) return false;
      const res=resolve501Dart(rem,rem,parseBedCode(code));
      return res.isWin || (!res.isBust && canFinish(res.newRem,left-1));
    });
    if(!hit) return [];
    out.push(hit); rem-=bedValue(hit);left--;
  }
  return out;
}
export function tryBed([start,left],beds) {
  if(!Array.isArray(beds)||!valid('finish',[start,left]))return {done:true,ok:false,text:'Check the score and number of darts.'};
  let rem=start;
  for(const [i,code] of beds.entries()){
    if(!codeOK(code))return {done:true,ok:false,text:'Choose a bed on the board.'};
    const result=resolve501Dart(rem,start,parseBedCode(code));
    if(result.isWin&&i<beds.length-1)return {done:true,ok:false,text:'The leg ended on '+code+'. Stop there.'};
    if(result.isWin) return {done:true,ok:true,text:beds.join(' → ')+' closes '+start+'. '+(code==='BULL'?'Bull counts as double 25.':'Double '+code.slice(1)+' scores '+rem+'.')};
    const n=left-i-1;
    if(result.isBust || !canFinish(result.newRem,n)){
      // Show what happened at the point the route failed. If a player
      // chose a legal alternative, keep their earlier darts in the example.
      const why=result.isBust ? result.rawRem===0?'A double or bull must finish the leg.':result.rawRem===1?'You can’t finish on one.':'That goes over.' :
        n===0?'No darts left.':result.newRem+' cannot go in '+n+' dart'+(n===1?'':'s')+'.';
      const sum=code+' scores '+bedValue(code)+'. '+rem+' − '+bedValue(code)+' = '+String(result.rawRem).replace('-','−')+'. ';
      const retry=exampleOut(rem,left-i).join(' → ');
      return {done:true,ok:false,text:sum+(result.isBust?'Bust. ':'')+why+' Try '+retry+' from '+rem+'.'};
    }
    rem=result.newRem;
  }
  return {done:false,rem,left:left-beds.length};
}

// One physical visit from a completed checkout question. A miss can rule
// out a finish, but any unused darts still count towards the next leave.
// In a part-played visit, a bust also takes the earlier darts off.
export function finishVisit([start,darts],route,hits,visitStart=start){
  let rem=start,left=darts;
  for(const code of hits){
    const bed=parseBedCode(code);
    const result=resolve501Dart(rem,visitStart,bed);
    rem=result.newRem;
    left--;
    if(result.isWin)return {rem,left,done:true,won:true};
    if(result.isBust)return {rem,left,done:true,bust:true,raw:result.rawRem};
    if(!left)break;
    if(route.length&&bed.value===bedValue(route[0]))route=route.slice(1);
    else if(bed.value||route.length>left)route=[];
  }
  // After an unexpected bed the original route may have gone. Choose a
  // legal recovery, or a setup for the next visit when none is possible.
  const count=left||3;
  const setup=!canFinish(rem,count);
  const next=setup?getRealOcheAdvice(rem,count).route:
    left&&route.length?route:exampleOut(rem,count);
  return {rem,left,done:!left,route:next,setup};
}

// Up to three small problems from this scorecard. Keep them separate from
// the global recommendation, which may have an older recall due today.
function visits(shots){
  const rows=[];
  for(const shot of shots){
    if(!rows.length||shot.inVisit===0||shot.left===3||rows.at(-1).length===3)rows.push([]);
    rows.at(-1).push(shot);
  }
  return rows;
}
const prompts={
  chalk_visit:'Recount your visit',
  chalk_rem:'Work out your leave',
  mark_rival:'Mark their darts',
  oche_prep:'Before your throw',
  miss_check:'After the miss'
};
function eventPractice(match){
  // The match engine has already decided which marks scored. Never count
  // closed numbers again or teach a quadruple as a standard checkout.
  const quiz=[];
  let end=0;
  for(const [i,row] of visits(match.review||[]).entries()){
    end+=row.length;
    const quad=match.festival.kind==='quad';
    const codes=row.map(d=>d.hit),points=row.map(d=>d.points);
    if(!codes.every(c=>codeOK(c)||quad&&/^Q([1-9]|1[0-9]|20)$/.test(c)))continue;
    if(!points.every(p=>Number.isInteger(p)&&p>=0&&p<=(quad?80:60)))continue;
    const total=points.reduce((a,n)=>a+n,0);
    if(!quad&&!total)continue;
    const factors=codes.map((code,j)=>{
      if(quad)return code;
      if(!points[j])return '0';
      const base=code==='BULL'||code==='25'?25:Number(code.slice(1));
      return (points[j]/base)+' × '+base;
    });
    quiz.push({k:'visit',q:codes,points,total,terms:factors,source:quad?'Quad':'Cricket',
      focus:end===match.eventSlip,visit:i+1,kind:match.festival.kind});
  }
  // If the player closed all seven but never needed a point, practise
  // reading the marks instead. A winning shutout can have a score of zero.
  if(!quiz.length&&match.festival.kind==='cricket'){
    for(const [i,row] of visits(match.review||[]).entries()){
      const points=row.map(s=>s.marks||0),codes=row.map(s=>s.hit);
      if(!codes.every(codeOK)||!points.every(n=>Number.isInteger(n)&&n>=0&&n<=3))continue;
      quiz.push({k:'visit',q:codes,points,total:points.reduce((n,v)=>n+v,0),terms:codes,
        blocked:row.map(s=>s.blocked||0),focus:row.some(s=>s.blocked>0),
        source:'Cricket',visit:i+1,kind:'marks'});
    }
  }
  return quiz.sort((a,b)=>Number(!!b.focus)-Number(!!a.focus)||b.total-a.total).slice(0,3);
}
export function legPractice(match){
  if(match.festival)return eventPractice(match);
  const choices=new Map();
  const add=(k,q,source,weight)=>{
    if(valid(k,q)&&(!choices.has(k)||choices.get(k).weight<weight)){
      choices.set(k,{k,q:q.slice(),source,weight});
    }
  };
  for(const k of ['visit','leave']){
    const s=match.missedCalls?.[k];
    if(s && Object.hasOwn(prompts,s.phase))add(k,s.q,prompts[s.phase],100);
  }
  for(const row of visits(match.review||[])){
    const first=row[0],last=row.at(-1);
    // No score is given for a dart outside the double-in. A bust wipes
    // out the whole visit, so its beds never become a scoring question.
    const counted=row.filter(d=>!d.opening||d.from!==d.after);
    const out=counted.find(d=>!d.opening && canFinish(d.from,d.left));
    if(out){
      add('finish',[out.from,out.left],last.won?'Repeat your finish':last.bust?'Avoid the bust':'Take another route',
        (last.won?32:last.bust?58:50)+out.from/200);
    }
    if(last.bust||!counted.length)continue;
    const codes=counted.map(d=>d.hit);
    if(!valid('visit',codes))continue;
    const total=answer('visit',codes);
    if(first.from-last.after!==total)continue;
    if(codes.length>1||!out)add('visit',codes,'Add your darts',10+codes.length+total/200);
    if(total>0)add('leave',[first.from,total],'Subtract your visit',5+total/200);
  }
  return [...choices.values()].sort((a,b)=>b.weight-a.weight);
}

// Keep one route per reachable running total. Higher beds go first, so
// each example starts with as many T20s as the chosen finish allows.
// Even a bull on dart nine can only add 50 to the first eight darts.
const ninePaths=[new Map([[0,[]]])];
const highBeds=options.slice().sort((a,b)=>bedValue(b)-bedValue(a));
for(let n=1;n<=8;n++){
  const paths=new Map();
  for(const [sum,path] of ninePaths[n-1]){
    for(const code of highBeds){
      const score=sum+bedValue(code);
      if(score+(8-n)*60+50<501)break;
      if(!paths.has(score))paths.set(score,[...path,code]);
    }
  }
  ninePaths.push(paths);
}

// This is a worked example only. It never supplies a match or trophy log.
export function nineProof(beds){
  if(!Array.isArray(beds)||beds.length<1||beds.length>3||![...beds].every(codeOK))return null;
  const last=beds.at(-1);
  if(last!=='BULL'&&last[0]!=='D')return null;
  const total=answer('visit',beds),required=501-total,prior=9-beds.length,ceiling=60*prior;
  const paths=ninePaths[prior],start=paths.get(required),possible=!!start;
  const sameDouble=ninePaths[8].get(501-bedValue(last));
  const sequence=possible?[...start,...beds]:sameDouble?[...sameDouble,last]:[...Array(7).fill('T20'),'T19','D12'];
  const count=['Six','Seven','Eight'][prior-6];
  let reason;
  if(possible){
    reason=count+' darts can score '+required+'. Your '+total+' takes it to 501.';
  }else if(required>ceiling){
    reason=prior+' × 60 + '+total+' = '+(ceiling+total)+'. Even '+count.toLowerCase()+' perfect trebles leave you '+(required-ceiling)+' short.';
  }else{
    const scores=[...paths.keys()];
    const low=Math.max(...scores.filter(s=>s<required)),high=Math.min(...scores.filter(s=>s>required));
    reason='You need '+required+' in '+prior+' darts. The nearest possible scores are '+low+' and '+high+'.';
  }
  return {possible,total,required,prior,ceiling,sequence,reason};
}

// One optional question for the game about to be played. It never changes a
// lesson, a match, an invitation or the player's recall schedule.
export function tourDrill(s){
  const q=s?.next,e=s?.active?.event;
  if(!s?.campaign||!q||!e)return null;
  const card={free:true,warmup:e.title,source:'Practice board'};
  function count(kind,codes,points,button){
    return {...card,k:'visit',q:codes,terms:codes,kind,points,button,
      total:points.reduce((sum,n)=>sum+n,0)};
  }
  if(q.game==='quad')return count('quad',['Q20','T19','S18'],[80,57,18],'Warm up · Add quads');
  if(q.game==='cricket')return {...count('marks',['T20','D19','S18'],[2,2,0],'Warm up · Count marks'),blocked:[1,0,1]};
  if(q.game.endsWith('di')){
    const codes=e.code==='gp'?['T19','D16','S20']:['S20','D20','T18'];
    return count('opening',codes,[0,...codes.slice(1).map(bedValue)],'Warm up · Double in');
  }
  if(q.rule.headcount>1){
    const take=[134,83,99,117][(e.number||q.rule.headcount)-1];
    return {...card,k:'leave',q:[q.from,take],button:'Warm up · Team leave'};
  }
  const routes=[61,82,96,68,74,56,86,100,110,121,132,141];
  const target=q.from<=170?q.from:routes[(e.index+s.active.rounds.length+s.year-1)%routes.length];
  return {...card,k:'finish',q:[target,canFinish(target,2)?2:3],button:'Warm up · Finish '+target};
}
