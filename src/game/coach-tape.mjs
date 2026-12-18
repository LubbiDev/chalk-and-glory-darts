// Relative time only, measured from the start of this draw. Pausing between
// two recorded samples shows the latest actual reading, never an invented
// sweep or a hand movement inferred from a score.
import {rateRoutine} from './throw-coach.mjs?v=183';
import {contacts,gripPositions,stances,stanceName} from './hold.mjs?v=183';
import {positionName} from './footwork.mjs?v=183';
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

// A reminder for the next dart. Only the recorded throw can decide
// eligibility. Read the live spot, which may differ from the saved one.
function setupChange(seed,now){
  const {hold,stance}=seed.controls||{},grip=now.controls?.hold;
  const title=key=>key[0].toUpperCase()+key.slice(1);
  const changed=[],original=[],fix=[];
  if(['left','right'].includes(seed.hand)&&seed.hand!==now.hand)
    original.push(seed.hand==='left'?'Left hand':'Right hand');
  if(gripPositions.includes(hold?.position)&&contacts.includes(hold.fingers)){
    if(hold.position!==grip?.position)original.push(title(hold.position)+' grip');
    if(hold.fingers!==grip?.fingers)original.push(hold.fingers+' contacts');
  }
  if(original.length)fix.push('My grip · '+original.join(' · '));
  if(stances.includes(stance)&&stance!==now.controls?.stance){
    original.push(stanceName(stance)+' stance');
    fix.push('Set your feet · '+stanceName(stance));
  }
  if(typeof seed.noSpread==='boolean'&&seed.noSpread!==now.noSpread){
    const spread=seed.noSpread?'Spread off':'Match spread on';
    original.push(spread);
    fix.push(spread);
  }
  // Flick only changes pointer throws. Space, A and the stick still
  // have their own inputs, regardless of the saved pointer preference.
  const mode=typeof now.flick==='boolean'?(now.flick?'Flick':'Timed'):now.input;
  if(['Timed','Flick'].includes(seed.input)&&['Timed','Flick'].includes(mode)&&seed.input!==mode){
    original.push(seed.input);
    fix.push(seed.input);
  }
  const setup=original.join(' · ');
  if(setup)changed.push('Setup → '+setup);
  if([-1,0,1].includes(seed.spot)&&seed.spot!==now.spot)
    changed.push('Move · '+positionName(seed.spot)+' spot');
  if(['float','classic','drive'].includes(seed.delivery)&&seed.delivery!==now.delivery)
    changed.push('Pace · '+title(seed.delivery));
  if(!changed.length)return null;
  const line=changed.join(' · ');
  if(setup)changed[0]='Setup → '+fix.join('. ');
  // Keep the board visible on short phones after several changes.
  return {line:line.length>60?'Review shows the settings to match.':line,setup,
    detail:changed.join('. ')+'. End practice to try the change in Free Throw.'};
}

// Score new darts against the *original* cue, even if the best cue changes
// afterwards. Never grade a different control style or another player's turn.
export function guidedPractice(review,shots){
  const eligible=shots.filter(s=>rateRoutine(review,[s])?.count).slice(-6);
  const marked=eligible.at(-1);
  if(!marked)return null;
  const baseline=rateRoutine({...review,darts:6},eligible);
  const progress=[];
  let score=rateRoutine(review,[]),ignored=0,wrong=false,reason='',aside=null;
  return {
    review,seed:marked,original:eligible,mark:marked.aimedXY,side:marked.spot,baseline,progress,
    get score(){return {...score,skipped:ignored};},
    get wrong(){return wrong;},get reason(){return reason;},
    cue(now){
      if(score.complete)return null;
      const change=now?setupChange(marked,now):aside;
      if(change)return {...change,skipped:change.detail===aside?.detail};
      // A repaired setup is ready immediately. Keep method or redraw
      // advice until a new throw can tell us whether that changed too.
      return wrong&&!aside?{line:reason,detail:reason,skipped:true}:null;
    },
    add(shot){
      if(score.complete)return;
      const next=rateRoutine(review,[...progress,shot]);
      wrong=next.count===score.count;
      aside=null;
      if(wrong){
        ignored++;
        if(!shot.controls?.interrupted)aside=setupChange(marked,shot);
        reason=shot.controls?.interrupted?'Draw reset. Try a clean pull.':aside?aside.detail:
          methodLabel({...shot,...shot.controls})!==methodLabel(review)?'Use '+methodLabel(review)+'.':
          'Match your original setup or end practice in Review.';
        return;
      }
      progress.push(shot);
      score=next;
    }
  };
}
