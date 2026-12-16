// Relative time only, measured from the start of this draw. Pausing between
// two recorded samples shows the latest actual reading, never an invented
// sweep or a hand movement inferred from a score.
import {rateRoutine} from './throw-coach.mjs?v=160';
const finite=Number.isFinite;
const clamp=(x,hi)=>Math.min(hi,Math.max(0,x));

export function throwTape(shot){
  const controls=shot?.controls;
  if(!controls||![controls.u,controls.v,controls.hSweet,controls.vSweet].every(finite)||
    controls.hSweet<=0||controls.vSweet<=0)return null;
  const free=shot.input==='Flick'||shot.input==='Stick';
  const samples=[];
  for(const p of shot.path||[]){
    if(!Array.isArray(p)||p.length!==5||!p.every(finite)||p[0]<0||p[0]<=(samples.at(-1)?.ms??-1))continue;
    samples.push({ms:p[0],depth:p[2],u:p[3],v:p[4]});
  }
  const release=finite(controls.releaseMs)?Math.max(0,controls.releaseMs):samples.at(-1)?.ms||0;
  while(samples.length&&samples.at(-1).ms>=release)samples.pop();
  const end=release+(finite(shot.flight?.duration)?Math.max(0,Math.round(shot.flight.duration*1000)):0);
  const bottom=samples.reduce((a,b)=>a&&a.depth>=b.depth?a:b,null);
  const line=clamp(controls.lineMs||0,release);
  const start=free?0:line;
  const gate=free?bottom?.ms:controls.lockMs;
  const pause=finite(gate)&&gate>start&&gate<release?gate:null;
  const stages=[[0,free?'Draw':'Line']];
  if(pause!==null)stages.push([pause,free?'Turn':'Lock']);
  stages.push([release,free&&shot.input==='Stick'?'Push':'Release'],[end,'Impact']);
  samples.push({ms:release,u:controls.u,v:controls.v});
  const seek=ms=>{
    const t=clamp(finite(ms)?ms:0,end);
    let i=samples.length-1;
    while(i>=0&&samples[i].ms>t)i--;
    const sample=samples[i]||null;
    const stage=stages.reduce((a,[when,name])=>when<=t?name:a,'Draw');
    const held=!free&&controls.arc>2.02&&t>=release;
    return {stage,t,release:t>=release,landed:t===end,held,
      line:sample?.u??null,height:sample?.v??null,
      lineOK:!!sample&&!held&&Math.abs(sample.u)<=controls.hSweet,
      heightOK:!!sample&&!held&&Math.abs(sample.v)<=controls.vSweet,
      heightActive:t>=release||(!free&&pause!==null&&t>=pause)};
  };
  return {release,end,stages,seek,free,pause,samples};
}

export const methodLabel=r=>r.input==='Button'?'A / ×':r.input==='Space'?'Space':
  r.input==='Stick'?'Right stick':(r.touch??r.controls?.touch?'Touch':'Pointer')+' · '+
    (r.input==='Flick'?r.direct?'Board flick':'Pad flick':r.direct?'Board pull':'Throw pad');

export function goalLabel(r){
  return {line:'Line',lift:['Stick','Flick'].includes(r.input)?'Level':'Release',
    clean:'Both controls',hit:r.target+' hits',close:'Within '+r.goal.mm+' mm'}[r.goal.metric];
}

// Score new darts against the *original* cue, even if the best cue changes
// afterwards. Never grade a different control style or another player's turn.
export function guidedPractice(review,shots){
  const eligible=shots.filter(s=>rateRoutine(review,[s])?.count).slice(-6);
  const marked=eligible.at(-1);
  if(!marked)return null;
  const baseline=rateRoutine({...review,darts:6},eligible);
  const progress=[];
  let score=rateRoutine(review,[]),ignored=0,wrong=false,reason='';
  return {
    review,seed:marked,original:eligible,mark:marked.aimedXY,side:marked.spot,baseline,progress,
    get score(){return {...score,skipped:ignored};},
    get wrong(){return wrong;},get reason(){return reason;},
    add(shot){
      if(score.complete)return;
      const next=rateRoutine(review,[...progress,shot]);
      wrong=next.count===score.count;
      if(wrong){
        ignored++;
        reason=shot.controls?.interrupted?'Draw reset. Try a clean pull.':
          shot.delivery!==review.delivery?'Switch back to '+review.delivery+'.':
          !!shot.noSpread!==review.noSpread?'In Setup, turn spread '+(review.noSpread?'off.':'on.'):
          shot.spot!==review.spot?'Move back to the '+(review.spot<0?'left.':review.spot>0?'right.':'centre.'):
          shot.hand!==review.hand?'Return to the '+review.hand+' hand in Setup.':
          methodLabel({...shot,...shot.controls})!==methodLabel(review)?'Use '+methodLabel(review)+'.':
          'Match your original setup or end practice in Review.';
        return;
      }
      progress.push(shot);
      score=next;
    }
  };
}
