// Keep the memory map independent of the match referee and of star grades.
import {bedValue,getRealOcheAdvice} from '../engine.mjs?v=183';
import {lessons,lessonPair,rimPairs,adjacentPairs} from './rim-lessons.mjs?v=183';
import {doubleFor,legalPairs} from './route-book.mjs?v=183';
import {buildFrom,tryOpening} from './treble-bridges.mjs?v=183';

export const chart=lessons.flatMap(l=>l.scores).sort((a,b)=>a-b);
export const openers=['T20','T19','T18'];
export const topic=n=>lessons.find(l=>l.scores.includes(n));
export const shape=n=>n===99?'gap':n===95?'bull':topic(n)?.group||'';
export const title=n=>!shape(n)?'':({easy:'Quick win',hard:'Tricky five',gap:'Three darts',bull:'Red bull'})[shape(n)]||'Rule of '+shape(n);
export const startOf=(n,opener)=>n+(opener?bedValue(opener):0);
export const listFor=(status,opener)=>opener?status.builds[opener]:status.learned;
export const reviewFor=(status,opener)=>opener?status.buildReview[opener]:status.review;
export const remembered=(status,n,opener)=>listFor(status,opener).includes(n);
export function nextScore(status,opener){
  const review=reviewFor(status,opener);
  // Finish the current run of related numbers before revisiting slips.
  for(const {scores} of lessons){
    const untouched=scores.find(n=>!remembered(status,n,opener)&&!review.includes(n));
    if(untouched)return untouched;
    const missed=review.find(n=>scores.includes(n));
    if(missed)return missed;
  }
  return null;
}
export function comparePairs(n){
  if(!lessonPair(n))return [];
  const unique=new Map();
  for(const pair of [lessonPair(n),...adjacentPairs(n),...rimPairs(n).map(r=>r.pair)])
    if(pair)unique.set(pair[0],pair);
  return [...unique.values()];
}
function shuffled(list,random){
  const deck=[...list];
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
}
export function recallDeck(status,opener,mode,n,random=Math.random){
  const review=reviewFor(status,opener);
  const fresh=score=>!remembered(status,score,opener)||review.includes(score);
  const mix=list=>shuffled(list,random);
  if(mode==='review')return review.slice(0,5);
  if(mode==='all')return mix(chart);
  if(mode==='mixed'){
    // If they already know some scores, let familiar ones space out
    // new numbers and misses. An untouched map is a short placement test.
    const unseen=mix(chart.filter(fresh));
    const done=mix(chart.filter(s=>!fresh(s)));
    return mix([...unseen.slice(0,4),...done,...unseen.slice(4)].slice(0,5));
  }
  const cards=topic(n)?.scores||[];
  return mode==='gaps'?mix(cards.filter(fresh)):mix(cards);
}

// Spot the leave. T20 is the worked example. Leave room between the two
// independent tries and ask for one finish from each rim rule in between.
// A cold run skips the example and changes both the order and the openers.
export function leaveDeck(score,cold=false,random=Math.random,retry=null){
  if(!topic(score))return [];
  const order=cold?shuffled(openers,random):['T19','T20','T18'];
  // Revisit the actual miss plus the same leave from a different treble.
  if(cold&&retry===order[2])[order[0],order[2]]=[order[2],order[0]];
  const [a,b,c]=order;
  const turns=cold?[a,b,c,b,a]:[a,b,c,a,c];
  const positions=cold?(random()<.5?[0,3]:[1,4]):[0,4];
  const groups=shuffled(cold?['easy','25','30','35','hard','bull'].filter(g=>g!==shape(score)):['25','30','35'],random);
  return turns.map((opener,i)=>{
    if(positions.includes(i))return buildFrom(score,opener);
    const group=groups.pop(),pool=chart.filter(n=>n!==score&&shape(n)===group);
    return buildFrom(pool[Math.floor(random()*pool.length)],opener);
  });
}

// On the return day the first call is the only cold check. Rotate
// T20 → T19 → T18 → T20. Save the original opener for the end of the five.
export function returnDeck(visit,random=Math.random){
  if(visit?.ready!==true||!buildFrom(visit.leave,visit.opener))return [];
  const {leave,opener}=visit,index=openers.indexOf(opener);
  const next=openers[(index+1)%3],other=openers[(index+2)%3];
  const mix=leaveDeck(leave,true,random).filter(c=>c.leave!==leave);
  return [buildFrom(leave,next),buildFrom(mix[0].leave,other),buildFrom(mix[1].leave,opener),
    buildFrom(mix[2].leave,next),buildFrom(leave,opener)];
}

// Someone who asked for a hint and then made an error on a different
// visit should see the error first. Recap data lives only in this round.
export function revisit(results,random=Math.random){
  const weak=results.find(r=>!r.rightLeave)||results.find(r=>!r.rightPair)||results.find(r=>!r.clean);
  const shot=weak||results.at(-1);
  const {leave,opener}=shot.card;
  const unseen=chart.filter(n=>!results.some(r=>r.card.leave===n));
  const next=weak?leave:unseen[Math.floor(random()*unseen.length)];
  const tips={
    T20:'Take off 60. The last digit stays the same.',
    T19:'Take off 60, then add 3 back.',
    T18:'Take off 50, then take off 4.'
  };
  const [first,last]=shot.pair;
  const tip=!weak?'Five clean visits. Try a new finish.':
    !shot.rightLeave?opener+' scores '+bedValue(opener)+'. '+tips[opener]:
    !shot.rightPair?'On '+leave+', '+first+' leaves '+bedValue(last)+' for '+(last==='BULL'?'bull':last)+'.':
    'Call '+leave+' again without the hint.';
  return {shot,next,tip,retry:weak?opener:null};
}

// Grade the subtraction separately. Asking for a route later cannot take
// away a good subtraction. A corrected total can never earn a clean visit.
export function gradeVisit(card,answer){
  const build=buildFrom(card?.leave,card?.opener);
  if(!build||build.start!==card.start||!answer||typeof answer!=='object')return null;
  const {leave,pair,choices=false,help=false}=answer;
  if(typeof choices!=='boolean'||typeof help!=='boolean')return null;
  const rightLeave=leave===build.leave;
  const rightPair=checkPair(build.leave,pair);
  const unaidedLeave=rightLeave&&!choices;
  const clean=unaidedLeave&&rightPair&&!help;
  return {rightLeave,rightPair,unaidedLeave,clean};
}

// A rim rule describes a particular pair, not every route from that score.
// Show it for the player's own choice, or clearly as an alternative.
export function leaveTip(n,pair){
  if(!checkPair(n,pair))return '';
  const rules=rimPairs(n);
  const used=rules.find(r=>r.pair[0]===pair[0]);
  const rule=used||rules.find(r=>String(r.sum)===shape(n));
  if(!rule)return '';
  const {sum,pair:[a,b]}=rule;
  if(!used)return 'Another way is the rule of '+sum+'. Try '+a+' → '+b+'.';
  return 'Rule of '+sum+'. '+a.slice(1)+' + '+b.slice(1)+' on the rim. '+n+' − '+(2*sum)+' = '+a.slice(1)+' for '+a+'.';
}
export function checkPair(n,pair){
  if(!lessonPair(n)||!Array.isArray(pair)||pair.length!==2||!Object.hasOwn(pair,0)||!Object.hasOwn(pair,1))return false;
  return legalPairs(n).some(([a,b])=>a===pair[0]&&b===pair[1]);
}
// The first bed of the pair leaves ONE dart even when a treble preceded it.
// A bust resets the whole visit. A lost finish can still set up next time.
// This is feedback only. Declaring no finish never creates a scoring bed.
export function finishDecision(n,first,opener=null){
  if(!lessonPair(n)||typeof first!=='string'||!/^(?:25|BULL|[SDT](?:[1-9]|1\d|20))$/.test(first)||
    opener!==null&&!openers.includes(opener))return null;
  const left=n-bedValue(first);
  if(left<2)return {kind:'bust',left,reset:startOf(n,opener)};
  const out=doubleFor(left);
  if(out)return {kind:'live',left,out};
  // Prefer the ordinary set-up, but don't miss a direct double (95) or
  // bull (101, 104, 107) just to score 60. Some leaves, e.g. 99, have neither.
  let [setup]=getRealOcheAdvice(left,1).route;
  if(!doubleFor(left-bedValue(setup))&&lessonPair(left))
    setup=(legalPairs(left).find(([,b])=>b!=='BULL')||lessonPair(left))[0];
  const next=left-bedValue(setup),target=doubleFor(next);
  const withTwo=target?(lessonPair(left)||[setup,target]):null;
  return {kind:'closed',left,setup,next,target,withTwo};
}
export function diagnose(n,pair,opener=null){
  if(checkPair(n,pair))return 'Game shot.';
  if(!lessonPair(n)||!Array.isArray(pair)||pair.length!==2||
    !Object.hasOwn(pair,0)||!Object.hasOwn(pair,1)||
    !pair.every(c=>typeof c==='string'&&/^(?:MISS|25|BULL|[SDT](?:[1-9]|1\d|20))$/.test(c)))return 'Call two beds. Finish on a double or red bull.';
  const [a,b]=pair,one=bedValue(a),two=bedValue(b);
  const reset=' Back to '+startOf(n,opener)+'.';
  if(one===n)return 'Bust. You took all '+n+' without a double.'+reset;
  if(one>=n-1)return 'Bust. '+a+' '+(one>n?'scores too many.':'leaves one.')+reset;
  const left=n-one,finish=doubleFor(left);
  const lead=a+' leaves '+left+'. '+(finish?'':'No finish in one dart. ')+b;
  const need=finish?' You needed '+(finish==='BULL'?'the red bull':finish)+'.':'';
  if(two>left)return lead+' scores '+two+'. Bust.'+reset+need;
  if(two===left)return lead+' takes it without a double. Bust.'+reset+need;
  if(two===left-1)return lead+' leaves one. Bust.'+reset+need;
  return lead+' leaves '+(left-two)+' for next visit.'+need;
}
// Avoid leaking a double before the player has chosen both beds. The
// arithmetic in the three-dart game must be correct for a clean recall.
export function splitChoices(n,opener,random=Math.random){
  const b=buildFrom(n,opener);
  if(!b)return [];
  const options=[n];
  const pool=[3,-3,6,-6,9,-9,10,-10,12,-12]
    .map(d=>n+d).filter(s=>s>=54&&s<=116);
  while(options.length<3)options.push(pool.splice(Math.floor(random()*pool.length),1)[0]);
  for(let i=2;i>0;i--){
    const j=Math.floor(random()*(i+1));[options[i],options[j]]=[options[j],options[i]];
  }
  return options;
}
export function singleSlip(n,opener){
  const b=buildFrom(n,opener);
  return b?tryOpening(b.start,'S'+opener.slice(1)):null;
}
