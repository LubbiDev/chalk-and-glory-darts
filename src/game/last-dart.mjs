// One dart left. In every position the player opened the visit with
// T20 and just missed a two-dart route. Keep the visit start for busts.
import {GOLDEN_44,bedValue} from '../engine.mjs?v=183';
import {legalPairs,spill,bedLabel,doubleFor} from './route-book.mjs?v=183';
import {markFact,dueFirst,practiceStatus} from './practice-book.mjs?v=183';

const scores=GOLDEN_44.map(q=>q.score);
const opening=[67,74,87];

// The same single 17 can leave bull or 70. Make both decisions visible.
// On 60 the usual S20 has no single miss. Try two doubles, D20 D10.
export function lastDart(score,first){
  if(!scores.includes(score))return null;
  const route=legalPairs(score).find(p=>p[0]===(first||(score===60?'D20':null)))||
    (!first&&legalPairs(score)[0]);
  const slip=route&&spill(score,route);
  if(!slip)return null;
  return {stage:'LEVEL_6',id:'last'+score,start:score+60,score,route,slip,aim:route[0],
    hits:['T20',slip.bed],rem:slip.left,left:1,forcedSetup:!slip.end,
    canGo:!!slip.end,outcome:'',excellent:false,helped:false};
}

export function returnsDue(book,now=Date.now()){
  return scores.filter(n=>['miss','due'].includes(practiceStatus(book,'last'+n,now))).length;
}

// Mix live finishes with setups. A revealed example is never the next
// question. Space out equivalent decisions when there is a choice.
export function lastDartDeck(book,{avoid,avoidLeave,recent=[],now=Date.now(),rng=Math.random}={}){
  const pool=scores.filter(n=>n!==avoid);
  // Two different slips can ask for exactly the same final dart. Keep a
  // different decision first, including when viewing an alternate route.
  const shown=new Set(recent.map(n=>lastDart(n)?.rem));
  if(avoid)shown.add(avoidLeave??lastDart(avoid)?.rem);
  const seen=c=>shown.has(c.rem);
  const space=cards=>cards.sort((a,b)=>seen(a)-seen(b));
  if(opening.every(n=>n!==avoid)&&pool.every(n=>!book.facts['last'+n])){
    const cards=opening.map(n=>lastDart(n));
    if(!cards.every(seen))return space(cards);
  }
  const mix=list=>{
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  };
  const list=dueFirst(book,'last',mix(pool),now,recent).map(n=>lastDart(n));
  const one=list[0],two=list.find(c=>c.canGo!==one.canGo);
  const others=list.filter(c=>c.rem!==one.rem&&c.rem!==two.rem);
  const three=seen(one)&&seen(two)?others.find(c=>!seen(c))||others[0]:others[0];
  return space(mix([one,two,three]));
}

const aimName=b=>b==='BULL'?'bull':b;
export function lastClue(v){
  const {bed}=v.slip;
  const gap=20-bedValue(bed);
  if(bed==='25')return 'Outer bull scores 25. Take 30 off, then add five back.';
  if(gap>0)return `${bed} scored ${20-gap}. Take 20 off ${v.score}, then add ${gap} back. Can one dart win?`;
  return `Take 20 off ${v.score}. Can one dart win?`;
}

// Call the intended result, not just the bed. A player choosing bull
// throughout must distinguish game shot, D5, D10 and every other leave.
// The same controls appear no matter what the right answer is.
export const callWords=Object.freeze({OUT:'Game shot',BULL:'Bull left',OPEN:'No double',BUST:'Bust'});
export const callLabel=code=>Object.hasOwn(callWords,code)?callWords[code]:
  /^D(?:[1-9]|1\d|20)$/.test(code)?code:'';

// A setup is a good answer only if the single ruled out winning now.
// Use the bed the player picked, even when the chart takes another route.
export function lastCall(v){
  const {slip,score,outcome,hits,rem,rawRem,start,excellent,helped}=v;
  if(!outcome||hits.length!==3)return null;
  const chosen=hits[2],want=slip.end||slip.aim;
  const next=outcome==='setup'?doubleFor(rem):null;
  const actual=outcome==='checkout'?'OUT':outcome==='bust'?'BUST':next||'OPEN';
  const called=callLabel(v.called)?v.called:null;
  const read=actual===called;
  const fix=slip.end?'Go for '+(slip.end==='BULL'?'the bull':slip.end)+'.':
    `${bedLabel(want)} leaves ${bedValue(slip.next)} for ${aimName(slip.next)}.`;
  const arithmetic=`${score} − ${bedValue(slip.bed)} = ${slip.left}`;
  let response,headline;
  if(outcome==='checkout'){
    headline='Game shot';
    response=chosen==='BULL'?'Only the bull could win it. Right in the middle.':
      `${chosen} takes out the last ${slip.left}. Game shot!`;
  }else if(excellent){
    headline=next==='BULL'?'Bull left':'Double left';
    response=`${bedLabel(chosen)} scores ${bedValue(chosen)}. You’ve left ${rem} for ${aimName(next)}`+
      (next==='D20'?'. That’s tops.':' next visit.');
  }else if(outcome==='bust'){
    headline='Bust';
    const why=rawRem===1?'One left.':rawRem===0?'You must finish on a double.':`${bedLabel(chosen)} is too much.`;
    const target=slip.end?`${bedLabel(want)} would win.`:`${bedLabel(want)} would leave ${aimName(slip.next)}.`;
    response=`${why} ${target} Back to ${start}.`;
  }else{
    headline=next?'Win was on':'Try again';
    response=next?`You left ${rem} for ${aimName(next)}. You could have won. ${fix}`:
      `${bedLabel(chosen)} leaves ${rem}. ${fix}`;
  }
  if(excellent&&!read&&called){
    headline='Check call';
    const claim=called[0]==='D'?called:callLabel(called).toLowerCase();
    response=next?`Good setup. ${bedLabel(chosen)} leaves ${rem} for ${aimName(next)}. You called ${claim}.`:
      `Right dart! ${bedLabel(chosen)} wins it. You called ${claim}. Call game shot.`;
  }else if(!excellent&&read){
    headline=outcome==='bust'?'Bust':next?'Win was on':'No double';
  }
  return {id:v.id,score,aim:v.aim,hit:slip.bed,chosen,slip,next,rem,arithmetic,headline,response,
    excellent,called,actual,read,helped,clean:excellent&&read&&!helped,outcome};
}

// On a live finish the player still has only the third dart. Once a
// setup has gone in, the board is cleared for a fresh visit. Honour
// sound alternatives even when the player called the result wrongly.
export function playLeave(row){
  const {slip}=row;
  if(slip.end)return {q:[slip.left,1],route:[slip.end],visitStart:row.score+60,
    previous:['T20',row.hit]};
  const target=row.excellent?row.next:slip.next;
  const setup=row.excellent?row.chosen:slip.aim;
  const left=slip.left-bedValue(setup);
  return {q:[left,3],route:[target],visitStart:left,from:slip.left,setupBed:setup};
}

export function markLastDart(book,row,now=Date.now()){
  if(row?.called&&row.id==='last'+row.score)markFact(book,row.id,row.clean,now);
}
