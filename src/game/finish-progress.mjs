// Independent lesson recall only. Neither stamps nor games seed this record.
import {lessons} from './rim-lessons.mjs?v=160';
import {builds as examples} from './treble-bridges.mjs?v=160';
import {legalPairs} from './route-book.mjs?v=160';

// For a given leave and first bed, at most one double or bull finishes.
// Store that first bed from a clean answer and validate it again on load.
const scores=lessons.flatMap(l=>l.scores).sort((a,b)=>a-b);
const deck=new Set(scores);
const routes=new Map(scores.map(n=>[n,new Map(legalPairs(n))]));
const tracks=new Map(['T20','T19','T18'].map(opener=>[
  opener,new Set(examples.filter(b=>b.opener===opener).map(b=>b.leave))
]));

const blank=()=>({answers:{},review:[]});
const complete=stage=>Object.keys(stage.answers).length===scores.length;
const learned=stage=>stage?scores.filter(n=>Object.hasOwn(stage.answers,n)):[];
const own=(value,key)=>value==null?undefined:Object.getOwnPropertyDescriptor(value,key)?.value;
function asRecord(value){
  if(!value||typeof value!=='object'||Array.isArray(value))return null;
  const proto=Object.getPrototypeOf(value);
  return proto===null||proto===Object.prototype?value:null;
}

function option(options,key,fallback){
  const field=Object.getOwnPropertyDescriptor(options,key);
  if(!field||('value' in field&&field.value===undefined))return fallback;
  return field.value;
}

// Read only the fixed curriculum keys and at most one deck of review slots.
function readStage(raw,allowed){
  const stage=blank(),source=asRecord(raw);
  const answers=asRecord(own(source,'answers')),queue=own(source,'review');
  if(answers)for(const n of allowed){
    const first=own(answers,n);
    if(routes.get(n).has(first))stage.answers[n]=first;
  }
  if(Array.isArray(queue)){
    const seen=new Set();
    for(let i=0;i<Math.min(queue.length,allowed.size);i++){
      const n=own(queue,i);
      if(allowed.has(n)&&!seen.has(n)){
        stage.review.push(n);
        seen.add(n);
      }
    }
  }
  return stage;
}

export function sanitiseProgress(value){
  const source=own(asRecord(value),'v')===1?value:null;
  const out={v:1,two:readStage(own(source,'two'),deck)};
  if(complete(out.two))for(const [opener,leaves] of tracks){
    const stage=readStage(own(source,opener),leaves);
    if(stage.review.length||Object.keys(stage.answers).length)out[opener]=stage;
  }
  return out;
}

// With a treble selected, score is the leave and pair is the final two
// darts. Build mistakes and recoveries stay in that one treble's queue.
export function recordRecall(progress,score,pair,options={}){
  const out=sanitiseProgress(progress);
  if(!deck.has(score)||!asRecord(options))return out;
  const assisted=option(options,'assisted',false),opener=option(options,'opener',null);
  if(typeof assisted!=='boolean')return out;
  if(opener!==null&&(!complete(out.two)||!tracks.get(opener)?.has(score)))return out;
  const stage=opener===null?out.two:(out[opener]??=blank());
  const full=Array.isArray(pair)&&pair.length===2;
  const first=full&&own(pair,0),last=full&&own(pair,1);
  const pairs=routes.get(score);
  stage.review=stage.review.filter(n=>n!==score);
  if(!assisted&&pairs.has(first)&&pairs.get(first)===last)stage.answers[score]=first;
  else stage.review.push(score);
  return out;
}

export function finishStatus(progress){
  const state=sanitiseProgress(progress);
  const builds={},buildReview={};
  for(const opener of tracks.keys()){
    builds[opener]=learned(state[opener]);
    buildReview[opener]=state[opener]?.review??[];
  }
  return {learned:learned(state.two),review:state.two.review,
    unlocked:complete(state.two),builds,buildReview};
}
