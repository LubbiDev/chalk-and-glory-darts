import { GOLDEN_44_FAMILIES, G44_BY_SCORE, bedValue, isCheckoutable1Dart, getFdiRule, getRealOcheAdvice } from '../engine.mjs?v=180';
import { dueFirst, markFact, markRound, practiceStatus } from './practice-book.mjs?v=180';

export const chapters={
  green:['Quick wins','Start with 60. Then see which scores let you take 60 away.'],
  bull:['On the bull','Take 50 off the finish. Can you score the rest with one treble?'],
  r25:['Pair to 25','The two rim numbers add to 25. Land in the single and 50 stays on.'],
  r30:['Pair to 30','Add the two rim numbers to make 30. The single leaves 60.'],
  r35:['Pair to 35','The two rim numbers make 35. A single leaves 70.'],
  red:['The red five','Two end on D16. The other three share the same opener.']
};
const deck=GOLDEN_44_FAMILIES.flatMap(f=>f.scores);
const spaces=Array.from({length:20},(_,i)=>20-i);
const openers=[...['T','S','D'].flatMap(p=>spaces.map(n=>p+n)), '25','BULL'];
export const doubleFor=value=>isCheckoutable1Dart(value)?(value===50?'BULL':'D'+value/2):null;
export const bedLabel=b=>b==='BULL'?'Bull':b;
export const singleOf=b=>b==='BULL'?'25':b==='25'||!b||b[0]==='S'?null:'S'+b.slice(1);

// The chart recommends a pattern. The referee independently checks all
// 62 first beds, including a pair of doubles or the outer bull.
const outs = new Map();
export function legalPairs(score){
  if(!G44_BY_SCORE[score])return [];
  if(!outs.has(score)){
    const favorite=G44_BY_SCORE[score].route;
    const order=[favorite[0],...G44_BY_SCORE[score].alts.map(pair=>pair[0]),...openers];
    const pairs=[];
    for(const a of new Set(order)){
      const b=doubleFor(score-bedValue(a));
      if(b)pairs.push(Object.freeze([a,b]));
    }
    outs.set(score,Object.freeze(pairs));
  }
  return outs.get(score);
}

export function helpfulPair(score,first,last){
  const pairs=legalPairs(score);
  return pairs.find(p=>p[0]===first)||pairs.find(p=>p[1]===last)||pairs[0];
}

// A first hint leaves the next bed for the player. For a rim pair,
// 3t + 2d = 2(t + d) + t. This also works at the 70 and 90 boundaries.
// Once a dart lands, use that route, even if it isn't the chart route.
export function routeNudge(score,first){
  const rule=getFdiRule(score);
  if(first){
    if(rule?.treble===first)return `On the rim, ${rule.tNum} + ? = ${rule.sum}. Which double fits?`;
    const points=bedValue(first);
    if(score-points===50)return `${score} − ${points} = ? Which finish scores more than tops?`;
    return `${bedLabel(first)} scores ${points}. Halve what’s left after ${score} − ${points}.`;
  }
  if(rule)return `Try ${score} − ${rule.miss} for the treble number. The rim numbers add to ${rule.sum}.`;
  if(score===60)return 'Leave 40 for tops. Which wide single scores 60 − 40?';
  const [a,b]=G44_BY_SCORE[score].route;
  if(b==='BULL')return `Leave 50 for the bull. Which treble scores ${score} − 50?`;
  if(a==='T20')return `Take 60 off ${score}. Halve what’s left to find the double.`;
  const end=bedValue(b);
  return `Try leaving ${end}. Which treble scores ${score} − ${end}?`;
}

export function pictureThis(score,[a,b]){
  const v=bedValue(a),need=score-v;
  const shortcut=getFdiRule(score);
  if(score===60&&a==='S20')return 'Big single, then tops in the same wedge. Treble 20 would bust.';
  if(a==='BULL'||a==='25')return `The ${a==='25'?'outer':'inner'} bull scores ${v}. That leaves ${need} for ${b}.`;
  if(a[0]==='D')return `Two doubles. The first scores ${v} and the second takes the last ${need}.`;
  if(b==='BULL')return `Take 50 off ${score}. You need ${v} from the first dart. That’s ${a}.`;
  if(shortcut?.treble===a)return `${shortcut.tNum} + ${shortcut.dNum} = ${shortcut.sum} on the rim. Double both for ${shortcut.miss}. The treble adds ${shortcut.tNum} more. S${shortcut.tNum} leaves ${shortcut.miss}.`;
  if(b==='D20')return `Take 40 off ${score}. Find ${v} with one dart to leave tops.`;
  if(a==='T20')return `Take a block of 60 away. Half the remaining ${need} gives you the double, ${need/2}.`;
  if([71,73,77].includes(score)&&b==='D16')return `Work back from 32. ${score} minus 32 is ${v}. That’s ${a}.`;
  if([81,93,73].includes(score)&&a==='T19')return `73, 81 and 93 all take ${a}. Subtract 57, then halve ${need}.`;
  if([83,86].includes(score)&&b==='D16')return 'Move up one treble from 83 to 86. Both finish on double 16.';
  return `${a} takes off ${v}. Half the last ${need} is ${need/2}, so aim at ${b}.`;
}

export function spill(score,route){
  const bed=singleOf(route[0]);
  if(!bed)return null;
  const left=score-bedValue(bed),end=doubleFor(left);
  if(end)return {bed,left,end,advice:'One dart left. Go for '+(end==='BULL'?'the bull':end)+'.'};
  const [aim]=getRealOcheAdvice(left,1).route;
  const next=doubleFor(left-bedValue(aim));
  return {bed,left,end,aim,next,advice:`One dart now. ${bedLabel(aim)} leaves ${bedLabel(next)} for next visit.`};
}

export function explainRoute(score,first,second){
  const pair=helpfulPair(score,first,second);
  if(!pair||!openers.includes(first))return null;
  const left=score-bedValue(first),double=doubleFor(left);
  const ok=!!double&&double===second;
  const alt=ok&&G44_BY_SCORE[score].route[0]!==first;
  let explanation='';
  if(ok)explanation=pictureThis(score,pair);
  else if(left===0)explanation=`${first} takes the lot, but the last dart must be a double. That’s a bust.`;
  else if(left===1)explanation=first+' leaves one. You can’t double out on one. That’s a bust.';
  else if(!double)explanation=`${bedLabel(first)} leaves ${left}. ${left>50?'One dart can only finish as high as 50.':'You can’t finish that with one dart.'}`;
  else{
    const remain=left-bedValue(second);
    const result=remain<2?'That’s a bust.':`${remain} still to go.`;
    explanation=`${bedLabel(first)} leaves ${left}. ${bedLabel(second)} scores ${bedValue(second)}. ${result} You needed ${double==='BULL'?'the bull':double}.`;
  }
  return {ok,alt,left,pair,explanation};
}

// Order the first five to make the contrast visible. On subsequent rounds
// select due facts first and mix across the six routes in the wall chart.
const firstRound=[60,80,100,92,77];
export function drawRound(book,{family,recent=[],now=Date.now(),rng=Math.random}={}){
  const chapter=GOLDEN_44_FAMILIES.find(f=>f.id===family);
  const pool=chapter?.scores||deck;
  let order=firstRound;
  if(chapter||pool.some(n=>book.facts['out'+n])){
    const shuffled=pool.slice();
    for(let i=shuffled.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
    }
    order=dueFirst(book,'out',shuffled,now,recent);
  }
  const picks=order.slice(0,5);
  // Give a displayed answer some space, even after five misses. In a
  // four- or five-score family every card may be on the previous report.
  const seen=n=>recent.includes(n);
  if(picks.every(seen)){
    const other=order.find(n=>!seen(n))??picks.find(n=>n!==recent[0]&&n!==recent.at(-1));
    return [other,...picks.filter(n=>n!==other)].slice(0,5);
  }
  return picks.sort((a,b)=>seen(a)-seen(b));
}

export function newRound(book,opts={}){
  const picks=drawRound(book,opts);
  return {picks,queue:picks.map(score=>({score,kind:'pair'})),results:[],practice:[],streak:0,
    best:0,first:0,assisted:0,returns:0,done:false,bridge:0};
}

export function currentCard(round){
  return round?.queue[0]||null;
}

// The unit of recall is a whole checkout. A miss returns after two other
// questions. An accurate retry is celebrated but never changes the first mark.
// Use real single-miss decisions as spacers, especially near the end.
export function settleRound(round,answer,book,now=Date.now()){
  const card=currentCard(round);
  if(!card||round.done)return null;
  const {score,kind}=card;
  const assisted=!!answer.helped;
  const route=G44_BY_SCORE[score].route;
  const slip=spill(score,route);
  const result=kind==='leave'&&slip?
    {ok:answer.leave===slip.left,pair:route,slip,explanation:`${score} − ${bedValue(slip.bed)} = ${slip.left}. ${slip.advice}`}:
    explainRoute(score,answer.first,answer.second);
  if(!result)return null;
  const clean=result.ok&&!assisted;
  const row={...card,...result,clean,assisted};
  round.queue.shift();
  if(kind==='pair'){
    round.results.push(row);
    markFact(book,'out'+score,clean,now);
    if(clean){
      round.first++;
      round.streak++;
      round.best=Math.max(round.best,round.streak);
    }else{
      round.streak=0;
      if(assisted)round.assisted++;
      while(round.queue.length<2){
        const fillers=[68,75,89,73,98,61,76,81];
        const other=fillers.find(n=>!round.picks.includes(n)&&!round.practice.some(c=>c.score===n)&&
          !round.queue.some(c=>c.score===n));
        round.queue.push({kind:'leave',score:other||fillers[round.bridge%fillers.length]});
        round.bridge++;
      }
      round.queue.splice(2,0,{kind:'return',score});
    }
  }else{
    if(kind==='return'&&clean)round.returns++;
    round.practice.push(row);
  }
  if(!round.queue.length){
    round.done=true;
    markRound(book,'LEVEL_6',round.first,round.picks.length,now);
  }
  return row;
}

export function scheduleSummary(book,now=Date.now()){
  let due=0,played=0,retained=0;
  for(const score of deck){
    const id='out'+score,st=practiceStatus(book,id,now);
    if(st==='due'||st==='miss')due++;
    if(st!=='new')played++;
    if(book.facts[id]?.step>=2)retained++;
  }
  return {due,played,retained};
}
