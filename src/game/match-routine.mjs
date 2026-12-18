// One optional Free Throw drill from the same recorded singles legs as My stats.
// Only the winning bed explicitly aimed for counts. Each validated leg has at
// most one row per bed, so a long run of misses in one leg cannot qualify.
import {readForm,doubleBed} from './form-book.mjs?v=183';
import {coachRoutine} from './coach-routines.mjs?v=183';

export function matchRoutine(book){
  const legs=readForm(book?.finish?.form).slice(-6);
  const beds=new Map();
  for(const [i,leg] of legs.entries()){
    for(const [n,attempts,hits] of leg.beds){
      const row=beds.get(n)||{n,attempts:0,misses:0,legsMissed:0,lastMiss:-1};
      row.attempts+=attempts;
      row.misses+=attempts-hits;
      if(attempts>hits){row.legsMissed++;row.lastMiss=i;}
      beds.set(n,row);
    }
  }
  const best=[...beds.values()].filter(b=>b.attempts>=3&&b.legsMissed>=2)
    .sort((a,b)=>b.misses-a.misses||b.attempts-a.attempts||b.lastMiss-a.lastMiss||a.n-b.n)[0];
  if(!best)return null;
  const target=doubleBed(best.n),name=target==='BULL'?'Red bull':target;
  const hits=best.attempts-best.misses;
  const reason=name+' to win · '+hits+' hit'+(hits===1?'':'s')+' from '+best.attempts+
    ' darts. Misses in '+best.legsMissed+' of your last '+legs.length+' recorded legs.';
  return {reason,target,plan:coachRoutine({tag:'doubles',target})};
}
