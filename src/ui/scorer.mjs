import { buildCroupierSnap } from '../engine.mjs?v=183';

// In the second shift the marker has to distinguish a checkout from a
// bogey. Keep the entire range through 179 manual, including near misses.
// The public prompt must never disclose a bust or the hidden remainder.
export function finishChoice(state){
  const ch=state.challenge;
  return ch?.kind==='chalker'&&ch.phase==='chalk_rem'&&state.chalkerMatch?.enforceFinishCalls!==false;
}
export function canAutoCall(state){
  if(!state.autoCall||state.ghostMode)return false;
  const ch=state.challenge;
  if(ch?.kind!=='chalker')return true;
  if(ch.phase==='chalk_visit')return !ch.busted;
  return ch.phase==='chalk_rem'&&(!finishChoice(state)||ch.expectedRem>179);
}
export function acceptsEntry(state,expected){
  return canAutoCall(state)&&Number.isInteger(expected)&&state.numInput===String(expected);
}

// Base this on entered digits and public pad width alone. The marker
// has a separate bust and finish contract. Never hint at an answer.
export function entryGuide(state,columns){
  if(!state.challenge||state.challenge.kind==='chalker'||state.ghostMode||state.numDeltaText)
    return {note:'',call:'CALL',edit:'⌫'};
  if(state.numIssue)return {note:'',call:'Edit score',edit:'⌫ Edit'};
  const text=state.numInput||'';
  if(!text)return {note:state.autoCall?'Correct answers go straight in':'',call:'CALL',edit:'⌫'};
  const note=text.length>=columns?'Full · Edit or Call':'Edit or Call to submit';
  return {note,call:'Call '+text,edit:'⌫ Edit'};
}

export function createEntryGuide(panel){
  const words=panel.querySelector('#np-guide');
  const edit=panel.querySelector('[data-k="BACK"]');
  const call=panel.querySelectorAll('[data-k="ENTER"],#cp-call-btn');
  return (state,columns,equation)=>{
    const {note,call:label,edit:back}=entryGuide(state,columns);
    const help=equation||panel.classList.contains('chalkpad-active')?'':note;
    if(words.textContent!==help)words.textContent=help;
    if(edit.textContent!==back)edit.textContent=back;
    for(const button of call)if(button.textContent!==label)button.textContent=label;
    panel.toggleAttribute('data-entry',back!=='⌫');
    return !!help;
  };
}

// Only the final submission instruction changes. Keep the raw question
// for a change of pad or input mode, including its original punctuation.
export function scorePrompt(state,raw){
  if(!canAutoCall(state)||state.challenge?.kind==='chalker')return raw;
  return raw.replace(/(?: &| and|, then|\.) (?:press )?call(?=[.!]?$)/i,'');
}
export function callInstructions(state){
  const desk=state.challenge?.kind==='chalker';
  const manual=state.isTouch?'Tap Call':'Press Call or Enter';
  if(desk&&finishChoice(state)){
    const finish=state.chalkPadMode?'Circle a finish or use Call + Finish.':'Use Call + Finish for a checkout.';
    return (state.autoCall?'Auto pauses at 179 or less. ':manual+' for a normal score. ')+finish;
  }
  if(!state.autoCall)return manual+' to submit.';
  return desk&&state.challenge.phase==='chalk_visit'?'Correct totals go in automatically. Call a bust yourself.':
    'Correct entries go in automatically. You can edit the rest.';
}

// In the arena the scorer owns the maths. The TV strip keeps the match
// context until the number is accepted and the next player steps up.
export function onTour(state){
  return state.challenge?.kind==='match501' && state.match501?.event?.kind==='tour' &&
    !state.tutorialActive && !state.kevDemoActive && !state.clinicActive && !state.spectator?.active;
}
export function scoringVisit(state){
  if(!onTour(state)||state.match501.finished)return false;
  const ch=state.challenge;
  if(state.match501.festival)return ch.phase==='festival_count'&&!ch.onOche&&!ch.replySaved;
  if(ch.phase==='mark_rival')return !ch.rivalMarked;
  if(ch.phase==='oche_prep')return true;
  return !ch.onOche && !ch.replySaved && ['chalk_visit','chalk_rem','miss_check'].includes(ch.phase);
}

function visitDarts(ch){
  return ch.phase==='mark_rival'?ch.rivalVisitDarts:ch.scoringDarts||ch.darts;
}
export function scoreCall(ch,equation,rival,festival){
  if(ch.phase==='festival_count'&&festival){
    // The tray still shows the hits. A Cricket treble could close a bed,
    // score some spare marks or add nothing at all. Use the actual credit.
    const title=festival.kind==='cricket'?'Extra points':'Visit total';
    return {title,equation:festival.visit.map(h=>h.points).join(' + ')+' ='};
  }
  const title={chalk_visit:'Your visit',chalk_rem:'Points left',mark_rival:'Mark '+rival,
    oche_prep:'Next visit',miss_check:'After miss'}[ch.phase];
  if(ch.phase!=='chalk_visit'&&ch.phase!=='mark_rival')return {title,equation};
  const darts=visitDarts(ch);
  if(!darts?.length)return {title,equation};
  if(ch.snappedPair&&darts.length===3){
    // The old label chained two different totals with an equals sign.
    // Keep the pair on the method key and ask for just the final addition.
    const pair=buildCroupierSnap(darts);
    return {title,equation:pair.pairSum+' + '+pair.oddVal+' ='};
  }
  return {title,equation:darts.join(' + ')+' ='};
}

export function scoreAssist(state,spec){
  if(spec.mode!=='snap'||!scoringVisit(state))return spec.btnLabel;
  if(!spec.used)return 'Snap pair [Tab]';
  const darts=visitDarts(state.challenge);
  return '✓ '+spec.snap.groupIdx.map(i=>darts[i]).join(' + ')+' = '+spec.snap.pairSum;
}

export function renderScoreCall(state,equation,currentRival){
  const body=document.body;
  if(!body.classList.contains('numpad-open')||!scoringVisit(state)){
    if(body.dataset.scorer)delete body.dataset.scorer;
    return equation;
  }
  const ch=state.challenge;
  const call=scoreCall(ch,equation,ch.phase==='mark_rival'?currentRival().short:'',state.match501.festival);
  if(body.dataset.scorer!==ch.phase){
    body.dataset.scorer=ch.phase;
    document.getElementById('scorer-note').textContent='';
  }
  const display=document.getElementById('numpad-display');
  display.classList.toggle('long-call',call.equation.length>17);
  document.getElementById('scoring-for').textContent=call.title;
  document.getElementById('np-title-lbl').textContent='Match scorer';
  return call.equation;
}

// In portrait the normal feedback strip is hidden under the keypad.
// Keep requested cues and corrections inside the measured scoring panel.
export function scoreNote(state,feedback){
  if(!document.body.dataset.scorer)return;
  const show=feedback.classList.contains('warn')||
    (feedback.classList.contains('cue')&&state.hintShown);
  document.getElementById('scorer-note').textContent=show?feedback.textContent:'';
}
