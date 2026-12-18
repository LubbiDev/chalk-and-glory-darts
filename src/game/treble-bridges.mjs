import {bedValue, BOGEY_NUMBERS, GOLDEN_44, isCheckoutable2Dart} from '../engine.mjs?v=180';
import {lessonPair} from './rim-lessons.mjs?v=180';

// Keep each familiar finish together. These are examples for the lesson,
// never a list of the only openers a player may throw.
const trebles=['T20','T19','T18'];
const scores=GOLDEN_44.map(item=>item.score).sort((a,b)=>a-b);
export const builds=Object.freeze(scores.flatMap(leave=>{
  const pair=lessonPair(leave);
  return trebles.map(opener=>Object.freeze({start:leave+bedValue(opener),opener,leave,pair}));
}));
export const bogeys=Object.freeze([...BOGEY_NUMBERS].sort((a,b)=>a-b));
export const shortStarts=Object.freeze(Array.from({length:13},(_,i)=>101+i));

export function buildsFor(start){
  return builds.filter(build=>build.start===start);
}

export function buildFrom(leave,opener){
  return builds.find(build=>build.leave===leave&&build.opener===opener)??null;
}

const label=bed=>bed==='BULL'?'the red bull':bed==='25'?'the outer bull':bed;
const line=pair=>pair.map(label).join(' then ');

function advice(left,pair){
  if(left===50)return 'Go straight for the red bull, or play S10 then D20.';
  if(pair)return `Try ${line(pair)}.`;
  if(left>110)return 'No out in two. T20 and bull only make 110.';
  // A numbered double scores at most 40. From 99 only tops or bull
  // could work. Above 100 only bull could work.
  if(left===99)return 'No out. You can’t score 59 for tops or 49 for bull.';
  return `No out in two. No dart scores ${left-50} to leave bull.`;
}

// From 101–170 a first dart always leaves at least 41. The short leaves
// 41–59 all have a single for tops. On 50 the direct bull is quicker.
function afterFirst(left){
  const taught=lessonPair(left);
  const finishable=isCheckoutable2Dart(left);
  const pair=!finishable?null:taught||(left===50?['BULL']:['S'+(left-40),'D20']);
  return {left,finishable,golden:!!taught,pair};
}

export function tryOpening(start,hit){
  const code=typeof hit==='string'?hit:hit?.code;
  if(!Number.isInteger(start)||start<101||start>170||typeof code!=='string'||
    !/^(?:MISS|25|BULL|[SDT](?:[1-9]|1\d|20))$/.test(code))return null;
  const out=afterFirst(start-bedValue(code));
  const bed=code==='BULL'?'Red bull':code==='25'?'Outer bull':code;
  const lead=code==='MISS'?`No score. ${out.left} left.`:`${bed} leaves ${out.left}.`;
  return {...out,cue:`${lead} ${advice(out.left,out.pair)}`};
}

export function explainBuild(build){
  const example=buildFrom(build?.leave,build?.opener);
  if(!example||example.start!==build.start)return null;
  const {start,opener,leave,pair}=example;
  const points=bedValue(opener),gap=60-points,single=points/3;
  const add=gap?`60 − ${gap}`:'60';
  const join=`${leave} + ${add} = ${start}. Open on ${opener} for ${points}. Now play ${line(pair)}.`;
  const split=`${start} − ${points} = ${leave}. Or drop the first 1 and add ${100-points} to ${start-100}.`;
  const out=afterFirst(start-single);
  const miss=`Single ${single} scores ${points-single} less. ${leave} + ${points-single} = ${out.left}. ${advice(out.left,out.pair)}`;
  return {join,split,miss};
}
