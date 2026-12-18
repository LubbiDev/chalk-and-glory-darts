// Short practice games never confer level stars or guess at a player's
// match ability. Only first decisions go in this personal practice record.
import { GOLDEN_44 } from '../engine.mjs?v=180';

const limit = (n, max=99999) => Number.isSafeInteger(n) && n>0 ? Math.min(max,n) : 0;
const stages = new Set([...Array.from({length:10},(_,i)=>'LEVEL_'+i),'CHALKER_301','CHALKER_501']);
const days=[0,1,3,7,14,30];
const factIds=new Set([
  ...GOLDEN_44.flatMap(g=>['out'+g.score,'last'+g.score]),
  ...Array.from({length:20},(_,i)=>'visit'+(i+1))
]);
const time = t=>limit(t,8640000000000000);
const day=86400000;
const own=(obj,key)=>obj&&Object.getOwnPropertyDescriptor(obj,key)?.value;

// One optional Spot the leave reminder. It is not a test result. Never
// import a suggested answer, a separate due date or an achievement flag.
function readSpot(value){
  if(!value||typeof value!=='object'||Array.isArray(value))return null;
  const leave=own(value,'leave'),opener=own(value,'opener'),at=own(value,'at');
  if(!GOLDEN_44.some(row=>row.score===leave)||!['T20','T19','T18'].includes(opener)||
    !Number.isSafeInteger(at)||at<1||at>8640000000000000-day)return null;
  return {leave,opener,at};
}

export function savedSpot(book,now=Date.now()){
  const card=readSpot(own(book,'spot'));
  if(!card)return null;
  const due=card.at+day;
  return {...card,due,ready:Number.isSafeInteger(now)&&now>=due};
}

// Share the existing player journal, including its protection against stale
// tabs. Keep the same book object for the rest of the Academy.
export function saveSpot(book,card,commit,now=Date.now()){
  const next=card===null?null:readSpot({leave:card?.leave,opener:card?.opener,at:now});
  if(!book||typeof commit!=='function'||(card!==null&&!next))return false;
  const previous=book.spot;
  if(next)book.spot=next;
  else delete book.spot;
  try{if(commit()===true)return true;}catch{/* Restore the previous reminder. */}
  if(previous)book.spot=previous;
  else delete book.spot;
  return false;
}

// Validate only fixed keys. Saves can come from untrusted files. Retain no
// question text, identity or replay trail. No unlimited per-throw log.
export function readPracticeBook(raw) {
  const facts={},rounds={};
  for(const id of factIds){
    const v=raw?.facts?.[id];
    if(!v||typeof v!=='object'||!limit(v.calls))continue;
    const last=time(v.last),calls=limit(v.calls),right=Math.min(calls,limit(v.right));
    const step=Math.min(right,limit(v.step,days.length-1));
    facts[id]={calls,right,step,last,due:time(last+days[step]*day)};
  }
  for(const level of stages){
    const v=raw?.rounds?.[level];
    if(!v||typeof v!=='object'||!limit(v.n))continue;
    const total=limit(v.total,100);
    rounds[level]={n:limit(v.n),correct:Math.min(total,limit(v.correct)),total,
      last:time(v.last),perfect:Math.min(limit(v.n),limit(v.perfect))};
  }
  const spot=readSpot(own(raw,'spot'));
  return spot?{facts,rounds,spot}:{facts,rounds};
}

export function markRound(book,level,correct,total,now=Date.now()){
  if(!stages.has(level)||!Number.isSafeInteger(total)||total<1||total>100||
    !Number.isSafeInteger(correct)||correct<0||correct>total)return;
  const previous=book.rounds[level]||{};
  book.rounds[level]={n:limit((previous.n||0)+1),correct,total,last:time(now),
    perfect:limit((previous.perfect||0)+(correct===total?1:0))};
}

// One clean recall a day is enough. Rehearsing an answer repeatedly during
// the same round must not move its next cold check further into the future.
// After a miss, leave it due until its next independent visit.
export function markFact(book,id,ok,now=Date.now()){
  if(!factIds.has(id)||typeof ok!=='boolean')return;
  const entry=book.facts[id]||{calls:0,right:0,step:0,due:0,last:0};
  now=time(now);
  const due=now>=entry.due||now<entry.last;
  if(!ok || due){
    entry.step=ok?Math.min(1+entry.step,days.length-1):0;
    entry.last=now;
    entry.due=time(now+days[entry.step]*day);
  }
  entry.calls=limit(entry.calls+1);
  entry.right=limit(entry.right+(ok?1:0));
  book.facts[id]=entry;
  return entry;
}

export function trebleResult(book,report,now=Date.now()) {
  const {calls,clean,target,answers=[]}=report;
  markRound(book,'LEVEL_2',clean,calls,now);
  if(!Number.isInteger(target)||target<1||target>20)return;
  const recall=answers.filter(a=>a.scored&&a.number===target&&!a.retry&&
    (a.kind==='triple'||a.kind==='reverse'));
  if(!recall.length)return;
  // A prompted ladder alone cannot move a fact up. A failure in either
  // direction needs another look before credit even if the other went well.
  const ok=recall.every(a=>a.unprompted&&a.clean);
  if(!ok||new Set(recall.map(a=>a.kind)).size===2)markFact(book,'visit'+target,ok,now);
}

export const trebleOrder=[18,19,20,17,16,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1];
export function practiceStatus(book,key,now=Date.now()){
  const f=book?.facts?.[key];
  if(!f)return 'new';
  if(!f.step)return 'miss';
  return now>=f.due||now<f.last?'due':'rest';
}

export function dueFirst(book,prefix,scores,now=Date.now(),recent=[]){
  const rank={miss:0,due:1,new:2,rest:3};
  return scores.slice().sort((a,b)=>{
    const k=prefix+a,l=prefix+b;
    const first=practiceStatus(book,k,now),second=practiceStatus(book,l,now);
    if(first!==second)return rank[first]-rank[second];
    // Rehearsal cannot move a cold check. A future due date would keep
    // dealing the same routes all day. Give a score seen just once a
    // second look, then let the shuffle win regardless of lifetime totals.
    if(first==='rest'&&(prefix==='out'||prefix==='last'))
      return recent.includes(a)-recent.includes(b)||(book.facts[l].calls===1)-(book.facts[k].calls===1);
    return (book?.facts?.[k]?.due||0)-(book?.facts?.[l]?.due||0);
  });
}

export function nextTreble(book,now=Date.now()){
  const target=dueFirst(book,'visit',trebleOrder,now)[0];
  return {target,cold:practiceStatus(book,'visit'+target,now)!=='new'};
}

// Return just the scores that will be revisited in this room. Start the
// treble table on the same number as nextTreble. Ties in Kev’s round are
// shuffled, so only promise a particular score when it is the only one due.
export function practiceQueue(book,level,now=Date.now()){
  const treble=level==='LEVEL_2';
  if(!treble&&level!=='LEVEL_6')return [];
  const prefix=treble?'visit':'out';
  const scores=treble?trebleOrder:GOLDEN_44.map(g=>g.score);
  const ready=scores.filter(n=>['miss','due'].includes(practiceStatus(book,prefix+n,now)));
  return treble?dueFirst(book,prefix,ready,now):ready;
}
