// Keep the memory map independent of the match referee and of star grades.
import {bedValue} from '../engine.mjs?v=160';
import {lessons,lessonPair,rimPairs,adjacentPairs} from './rim-lessons.mjs?v=160';
import {doubleFor,legalPairs} from './route-book.mjs?v=160';
import {buildFrom,tryOpening} from './treble-bridges.mjs?v=160';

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
export function recallDeck(status,opener,mode,n,random=Math.random){
  const review=reviewFor(status,opener);
  const fresh=score=>!remembered(status,score,opener)||review.includes(score);
  const mix=list=>{
    const deck=[...list];
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
    }
    return deck;
  };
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
export function checkPair(n,pair){
  if(!lessonPair(n)||!Array.isArray(pair)||pair.length!==2||!Object.hasOwn(pair,0)||!Object.hasOwn(pair,1))return false;
  return legalPairs(n).some(([a,b])=>a===pair[0]&&b===pair[1]);
}
export function diagnose(n,pair){
  if(checkPair(n,pair))return 'Game shot.';
  if(!lessonPair(n)||!Array.isArray(pair)||pair.length!==2||
    !Object.hasOwn(pair,0)||!Object.hasOwn(pair,1)||
    !pair.every(c=>typeof c==='string'&&/^(?:MISS|25|BULL|[SDT](?:[1-9]|1\d|20))$/.test(c)))return 'Call two beds. Finish on a double or red bull.';
  const [a,b]=pair,one=bedValue(a),two=bedValue(b);
  if(one===n)return 'Bust. You took all '+n+' on the first dart without a double.';
  if(one>=n-1)return 'Bust. '+a+' '+(one>n?'scores too many.':'leaves one.');
  const left=n-one,finish=doubleFor(left);
  if(!finish)return a+' leaves '+left+'. You can’t take that out in one dart.';
  if(two===left)return b+' takes the last '+left+' without a double. That’s a bust. Try '+(finish==='BULL'?'the red bull':finish)+'.';
  const fault=two>left?' Bust.':two===left-1?' One left is a bust.':'';
  return a+' leaves '+left+'. '+b+' scores '+two+'.'+fault+' You needed '+(finish==='BULL'?'the red bull':finish)+'.';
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
