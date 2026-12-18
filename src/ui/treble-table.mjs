import {scoreEditor} from '../game/score-entry.mjs?v=183';
import { createCoverLens } from './cover-view.mjs?v=183';
import { createVisitLens } from './visit-lens.mjs?v=183';
import { openPlayMiss } from './play-miss.mjs?v=183';
import { bedValue } from '../engine.mjs?v=183';
import { tableNumbers, callsPerRound, beginTable, currentCall, recordCall, tableReport,
  coverTargets, chooseCover, showPair, pairTotal, leaveCall,
  answerFor, calculation, correction, method, ladder, threeTrebles } from '../game/treble-table.mjs?v=183';

const button=(key,text,extra='')=>`<button type="button" data-tt="${key}" ${extra}>${text}</button>`;
const visit=q=>q.beds.reduce((sum,b)=>sum+bedValue(b),0);
const rim=q=>q.kind==='reverse';
const chalk=q=>q.kind==='build';
const badge=`<svg viewBox="0 0 32 38" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5">
  <rect x="9" y="2" width="14" height="23" rx="7"/><path d="M4 14v4a12 12 0 0 0 24 0v-4M16 30v6M9 36h14M9 9h5m-5 5h5m-5 5h5M18 9h5m-5 5h5m-5 5h5"/></svg>`;
function prompt(q){
  if(q.mode==='cover'){
    if(q.kind==='pair'){
      if(q.retry||!q.scored)return ['Call the pair','Add the two darts on the board.'];
      const line=q.action==='move'?'You moved for T20.':q.action==='stay'?'You stayed on T20.':'You switched to '+q.aim+'.';
      return ['Call the pair',line+' Count what landed.'];
    }
    if(showPair(q))return ['Add dart three',pairTotal(q)+' + '+q.beds[2]+' = ?'];
    return ['Call the visit','Think of the first pair. Add the last dart.'];
  }
  const n=q.number,k=q.beds.length;
  if(chalk(q)){
    const [one,two]=ladder(n);
    return [
      ['Call the first dart',n+' × 3 = ?'],
      ['Add the second T'+n,one+' + '+one+' = ?'],
      ['One more T'+n,two+' + '+one+' = ?']
    ][k-1];
  }
  if(rim(q))return ['Which rim number?','Three darts in the same treble scored '+visit(q)+'.'];
  if(q.kind==='mixed')return ['Call the visit','Mind the single. It only counts once.'];
  if(k===1)return ['Call one treble','What’s a T'+n+' worth?'];
  if(k===2)return ['Call both darts','Two in the same treble.'];
  return ['Call the visit',q.retry?'Back to the same bed. Have another go.':'All three in the same treble.'];
}
function banter(q,index){
  if(q.retry)return 'Knew you had it in you.';
  if(q.mode==='cover'){
    if(q.kind==='pair')return q.scored?'Hang on to that pair.':'Quick as the chalk.';
    return ['Just beat Kev to it.','The marker owes you one.','Trev’s still counting.','Give that chalk a rest!'][q.visit-1];
  }
  if(rim(q))return 'Kev checked your sums. Twice.';
  if(q.kind==='mixed')return 'That single didn’t fool you.';
  if(q.beds.length===1)return 'Keep that one in your head.';
  if(q.beds.length===2)return 'Same again. Mind the flights!';
  if(q.number===20)return 'Go on, give it some welly!';
  if(q.number===18)return 'Who needs the twenties?';
  return ['Chalk that up.','The marker’s nodding.','Three in a bed. Cosy.'][index%3];
}
function strip(q,solved){
  const sums=ladder(q.number);
  return [0,1,2].map(i=>{
    const bed=q.beds[i],count=i+1,past=i<q.beds.length-1;
    const label=chalk(q)?count+(i?' darts':' dart'):'Dart '+count;
    const mark=!bed?'—':chalk(q)?(past||solved?sums[i]:'?'):rim(q)&&!solved?'T?':bed;
    const style=!bed?'pending':solved||chalk(q)&&past?'landed':bed.startsWith('S')?'single':'';
    return `<div class="${style}"><small>${label}</small><b>${mark}</b></div>`;
  }).join('');
}
function boardText(q,solved){
  if(rim(q)&&!solved)return ['Visit',visit(q)];
  if(q.kind==='mixed')return ['One','Single'];
  return ['Treble',q.number];
}
const showThird=q=>q.kind==='visit'&&q.scored;
const status=row=>row.clean?'clean':row.first===row.answer?'assist':'miss';
const pad=[1,2,3,4,5,6,7,8,9,'erase',0,'call'].map(v=>v==='erase'?
  button(v,'⌫','aria-label="Delete last digit"'):v==='call'?button(v,'Call','class="tt-gold" disabled'):button(v,v)).join('');

// One modal owns one round at a time. The host alone decides whether to
// persist the report. Leaving an unfinished round never sends a result.
export function openTrebleTable({trigger=document.activeElement,target=18,cold=false,mode,onClose,onFinish,reduced=false,studio={}}={}){
  const existing=document.getElementById('treble-table');
  if(existing)return existing;
  const root=document.createElement('dialog');
  const cover=mode==='cover',name=cover?'Blocked!':'Call the Trebles';
  root.id='treble-table';
  if(cover)root.dataset.mode='cover';
  root.setAttribute('aria-labelledby','tt-title');
  root.toggleAttribute('data-reduced',!!reduced);
  root.innerHTML=`<header><h2 id="tt-title">${badge}${name}</h2>
    ${cover?'<small class="tt-counter"></small>':button('pick','Pick a bed')}${button('close','×','aria-label="Close '+name+'"')}</header>
    <div class="tt-track" aria-hidden="true"></div>
    <div class="tt-game">
      <section class="tt-view">
        <div class="tt-art" aria-hidden="true"><canvas width="1080" height="528"></canvas><canvas width="1080" height="528"></canvas>
          <div class="tt-wedges"></div><div class="tt-emblem"><small></small><strong></strong></div>
        </div>
        <div class="tt-rail"></div>
        <div class="tt-task">
          <small id="tt-turn"></small>
          <h3 id="tt-prompt" tabindex="-1" aria-describedby="tt-turn tt-beds tt-detail"></h3>
          <span class="tt-sr" id="tt-beds"></span>
          <p id="tt-detail"></p>
        </div>
      </section>
      <section class="tt-panel"></section>
    </div>
    <section class="tt-picker" hidden></section>`;
  const get=s=>root.querySelector(s),key=name=>get('[data-tt="'+name+'"]');
  const game=get('.tt-game'),picker=get('.tt-picker'),panel=get('.tt-panel'),title=get('#tt-prompt');
  const detail=get('#tt-detail'),lens=cover?createCoverLens({reduced}):createVisitLens({...studio,reduced});
  const score=scoreEditor();
  let variant=0,round,q,solved=false,entry='',first,helped=false,wrong=false,result=null,modeCold=false;
  function draw(q,reveal=false){
    const masked=rim(q)&&!reveal;
    const [base,overlay]=get('.tt-art').querySelectorAll('canvas');
    lens.draw(base,overlay,q,{masked,reveal});
    if(!cover){
      const [label,headline]=boardText(q,reveal);
      get('.tt-emblem small').textContent=label;
      get('.tt-emblem strong').textContent=headline;
      get('.tt-art').classList.toggle('tt-mixed',q.kind==='mixed');
    }
    get('.tt-rail').innerHTML=strip(q,reveal);
    get('#tt-beds').textContent=masked?'':q.beds.map(b=>(b[0]==='T'?'Treble ':'Single ')+b.slice(1)).join(', ');
  }
  function track(){
    const calls=round.answers.filter(a=>a.scored);
    get('.tt-track').innerHTML=Array.from({length:callsPerRound},(_,i)=>{
      const mode=calls[i]?status(calls[i]):i===calls.length&&q?.scored?'now':'';
      return '<i class="'+mode+'"></i>';
    }).join('');
    if(cover)get('.tt-counter').textContent=!q?'Scorecard':q.retry?'Replay · Visit '+q.visit:
      q.visit?'Visit '+q.visit+' of 4':'Extra pair';
    get('#tt-turn').textContent=q?.scored?'Call '+(calls.length+(solved?0:1))+' of '+callsPerRound:
      q?.retry?'Second chance':'Extra call';
  }
  function chooseLine(){
    root.dataset.state='choice';
    draw(q);track();
    get('#tt-turn').textContent='First dart · '+(q.opening==='S20'?'Single 20':'Treble 20');
    get('.tt-task').className='tt-task';
    title.textContent=q.blocked?'The dart blocks T20':'There’s room on T20';
    detail.removeAttribute('role');
    detail.textContent=q.blocked?'Step along the oche for a gap, or switch trebles.':'Stay if the bed looks clear. Switching is fine too.';
    panel.innerHTML=`<small id="tt-choice">Dart two · Pick your line</small>
      <div class="tt-lines" role="group" aria-labelledby="tt-choice">
        ${coverTargets.map(n=>button('aim'+n,'<b>T'+n+'</b><span>'+(n===20?q.blocked?'Step across':'Stay here':'Switch')+'</span>')).join('')}
      </div><p>Example throws. Only your sums count.</p>`;
    title.focus({preventScroll:true});
  }
  function next(leave=false){
    q=leave?leaveCall():currentCall(round);
    if(!q)return summary();
    score.clear();first=undefined;entry='';solved=wrong=helped=false;
    if(q.kind==='choose')return chooseLine();
    root.dataset.state='call';
    const [task,desc]=leave?['You were on '+q.prior,'What’s left after these three darts?']:prompt(q);
    title.textContent=task;
    detail.removeAttribute('role');detail.textContent=desc;
    get('.tt-task').className='tt-task'+(chalk(q)||showPair(q)?' tt-arithmetic':'');
    panel.innerHTML=`<div class="tt-readout"><div><label for="tt-input">${leave?'Score left':rim(q)?'Rim number':'Your call'}</label>
      <output id="tt-input" tabindex="-1" aria-live="polite">—</output></div>
      ${button('hint','Hint','aria-describedby="tt-help"')}<span class="tt-sr" id="tt-help">${leave?'Your round is complete.':'Using a hint counts as help.'}</span></div>
      <div class="tt-keys" role="group" aria-label="Number pad">${pad}</div>`;
    draw(q);track();
    if(leave){
      key('pick').textContent='Results';
      get('#tt-turn').textContent='Finish the leg';
    }
    title.focus({preventScroll:true});
  }
  function start(n,skip){
    round=beginTable({mode,target:n,cold:skip,variant:variant++});
    result=null;
    picker.hidden=true;picker.replaceChildren();game.hidden=false;
    if(!cover)key('pick').textContent='Pick a bed';
    next();
  }
  const bounds=()=>rim(q)?[null,3,20]:[q.prior??null,q.beds.length];
  function edit(keypress){
    if(keypress===''){score.clear();entry='';}
    else entry=score.edit(entry,keypress,...bounds());
    wrong=false;
    get('#tt-input').textContent=entry||'—';
    key('call').disabled=!entry||!!score.warning;
    track();
    if(score.warning||q.kind==='leave')get('#tt-turn').textContent=score.warning||'Finish the leg';
    get('.tt-readout').classList.remove('tt-error');
  }
  function assist(text){
    const task=get('.tt-task');
    task.classList.remove('tt-arithmetic');task.classList.add('tt-coach');
    get('#tt-turn').textContent+=wrong?' · Try again':' · With help';
    detail.textContent=text;
    key('hint').textContent='Show answer';
    detail.setAttribute('role','status');
    title.focus({preventScroll:true});
  }
  function finishCall(reveal){
    solved=true;
    if(q.kind==='leave')return playLeave(reveal);
    round=recordCall(round,{first:first??null,helped:helped||reveal});
    const last=round.answers.at(-1);
    result=tableReport(round);
    const another=currentCall(round);
    const clean=last.clean,mark=clean?'Spot on':reveal?'Working shown':last.helped?'With help':'Corrected';
    const label=!another?'See results':another.kind==='choose'?'Next visit':
      showThird(another)?'See dart three':chalk(another)?'Next dart':'Next call';
    const line=clean?banter(q,round.answers.length-1):q.scored?'We’ll try that one again in a moment.':'Keep this one for another go.';
    // Show the shortcut once as the ladder completes, or after a slip.
    // Never print the total during a cold call or a masked reverse prompt.
    const firstVisit=chalk(q)||round.cold&&round.answers.length===1;
    const trick=(firstVisit||q.kind==='triple'&&!clean)&&threeTrebles(q.beds);
    root.dataset.state='feedback';
    get('.tt-task').className='tt-task tt-arithmetic';
    title.textContent=cover?(q.kind==='pair'?'First two':'Pair plus last dart'):rim(q)?'Treble '+q.number:trick?trick.title:'The working';
    detail.textContent=calculation(q);
    draw(q,true);track();
    if(trick&&q.scored&&!clean)get('#tt-turn').textContent+=' · Back after two calls';
    panel.innerHTML=`<div class="tt-reply" aria-live="polite" id="tt-reply">
      <small>${clean?'✓ ':''}${mark}</small><strong>${rim(q)?'T':''}${last.answer}</strong>
      ${trick?`<p>Ten lots, take one back!</p><b class="tt-shortcut">${trick.working}</b>`:`<p>${line}</p>`}
      </div>${button('next',label+' ›','class="tt-gold" aria-describedby="tt-reply tt-prompt tt-detail"')}`;
    key('next').focus({preventScroll:true});
    if(result)onFinish?.({...result,answers:result.answers.map(a=>({...a,beds:a.beds.slice()}))});
  }
  function playLeave(show=false){
    if(show){
      root.dataset.state='feedback';
      get('.tt-task').className='tt-task tt-arithmetic';
      get('#tt-turn').textContent='The working';
      title.textContent='What’s left';
      detail.textContent=calculation(q);
      panel.innerHTML=`<div class="tt-reply"><small>Next visit</small><strong>${answerFor(q)}</strong><p>Three fresh darts.</p></div>
        ${button('play','Step up ›','class="tt-gold" aria-describedby="tt-detail"')}`;
      return key('play').focus({preventScroll:true});
    }
    openPlayMiss({stage:'LEVEL_2',board:studio.board,studio,onClose:()=>summary(true)});
  }
  function call(){
    if(!entry||solved)return;
    if(!score.ready(entry,...bounds())){get('#tt-turn').textContent=score.warning;return;}
    const guess=Number(entry);
    if(guess===answerFor(q)){first??=guess;finishCall(false);return;}
    if(first!==undefined){finishCall(true);return;}
    first=guess;entry='';wrong=true;
    key('call').disabled=true;
    get('.tt-readout').classList.add('tt-error');
    assist(correction(q,guess));
  }
  function summary(back=false){
    const {target:n,clean,assisted,errors,recalled,answers}=result;
    const misses=answers.filter(a=>a.retry&&!a.clean);
    const focus=misses[0]?.number||n;
    root.dataset.state='finish';
    q=null;track();
    if(!cover)key('pick').textContent='Pick a bed';
    get('.tt-task').className='tt-task';
    let note='',again=misses.length?'Rebuild T'+focus+' ›':round.cold?'New mix ›':'Straight to the call ›';
    if(cover){
      const calls=answers.filter(a=>a.scored);
      const missed=misses[0]||calls.find(a=>!a.clean);
      const example=calls.find(a=>a.visit===(missed?.visit||1)&&a.kind==='visit');
      draw(example,true);
      get('#tt-turn').textContent='Visit '+example.visit+' · The count';
      title.textContent=calculation({...example,kind:'pair',beds:example.beds.slice(0,2)});
      detail.textContent=calculation(example);
      const hits=k=>calls.filter(a=>a.kind===k&&a.clean).length;
      note='Pairs '+hits('pair')+'/4 · Visits '+hits('visit')+'/4';
      again='Four more visits ›';
    }else{
      get('#tt-turn').textContent='Visit totals';
      draw({number:n,kind:'build',beds:Array(3).fill('T'+n)},true);
      title.textContent='Three in T'+n;
      detail.textContent=Array(3).fill(ladder(n)[0]).join(' + ')+' = '+ladder(n)[2];
      if(misses.length)note='Try T'+focus+' again. '+calculation(misses[0])+'.';
    }
    panel.innerHTML=`<div class="tt-report"><small>Clean first calls</small><strong>${clean} / ${callsPerRound}</strong>
      <p>${clean===callsPerRound?'Eight straight. The marker can put his feet up.':
        assisted+' with help · '+errors+' missed<br>Recovered '+recalled+' of '+(assisted+errors)}</p>
      ${note?'<p>'+note+'</p>':''}</div>
      ${button('again',again,'class="tt-gold" aria-describedby="tt-score"')}
      ${!cover&&n===18?`<div class="tt-leave">${button('leave','Finish the leg ›')}${button('done','Done')}</div>`:button('done','Done')}`;
    get('.tt-report').id='tt-score';
    key(back?'leave':'again').focus({preventScroll:true});
    key('again').onclick=()=>start(focus,!cover&&!misses.length);
  }
  function togglePicker(){
    if(!picker.hidden){
      picker.hidden=true;picker.replaceChildren();game.hidden=false;
      key('pick').textContent='Pick a bed';key('pick').focus({preventScroll:true});return;
    }
    game.hidden=true;picker.hidden=false;
    modeCold=round.cold;
    key('pick').textContent='Back';
    picker.innerHTML=`<h3>Pick your treble</h3><p>Choosing a number starts a fresh round.</p>
      <div class="tt-modes">${button('learn','Build first')}${button('cold','Straight to the call')}</div>
      <div class="tt-numbers">${tableNumbers.map(n=>button('bed'+n,'T'+n,'aria-label="Treble '+n+'"')).join('')}</div>`;
    updateMode();
    key(modeCold?'cold':'learn').focus({preventScroll:true});
  }
  function updateMode(){
    key('cold').setAttribute('aria-pressed',String(modeCold));
    key('learn').setAttribute('aria-pressed',String(!modeCold));
  }
  function press(id){
    if(id==='close'||id==='done')return root.close();
    if(id==='leave')return next(true);
    if(q?.kind==='leave'){
      if(id==='pick')return summary(true);
      if(id==='play')return playLeave();
    }
    if(id==='pick'&&!cover)return togglePicker();
    if(q?.kind==='choose'){
      const n=Number(id.slice(3));
      if(id.startsWith('aim')&&coverTargets.includes(n)){
        round=chooseCover(round,n);next();
      }
      return;
    }
    if(!picker.hidden){
      if(id==='learn'||id==='cold'){modeCold=id==='cold';updateMode();}
      if(id.startsWith('bed'))start(Number(id.slice(3)),modeCold);
      return;
    }
    if(id==='next'&&solved&&q)return next();
    if(!q||solved)return;
    if(id==='call')return call();
    if(id==='hint'){
      if(helped||first!==undefined)return finishCall(true);
      helped=true;assist(method(q));return;
    }
    if(id==='erase')return edit('⌫');
    if(/^\d$/.test(id))edit(id);
  }
  root.addEventListener('click',e=>{
    e.stopPropagation();
    const id=e.target.closest('[data-tt]')?.dataset.tt;
    if(id)press(id);
  });
  for(const type of ['pointerdown','pointerup','keyup'])root.addEventListener(type,e=>e.stopPropagation());
  root.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
    if(e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();return;}
    if(!picker.hidden||!q||solved)return;
    if(q.kind==='choose'){
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[e.key];
      if(delta){
        e.preventDefault();
        const i=coverTargets.findIndex(n=>key('aim'+n)===e.target);
        key('aim'+coverTargets[i<0?0:(i+delta+4)%4]).focus();
      }
      return;
    }
    if(/^\d$/.test(e.key)||['Delete','Backspace'].includes(e.key)){
      e.preventDefault();
      if(e.key==='Delete')edit('');
      else press(e.key==='Backspace'?'erase':e.key);
      get('#tt-input').focus({preventScroll:true});
    }else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){
      e.preventDefault();call();
    }
  });
  root.addEventListener('cancel',e=>{
    if(q?.kind==='leave'){e.preventDefault();summary(true);}
    else if(!picker.hidden){e.preventDefault();togglePicker();}
  });
  root.addEventListener('close',()=>{
    lens.dispose();root.remove();
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
    onClose?.();
  },{once:true});
  document.body.append(root);
  root.showModal();
  start(target,cold);
  return root;
}
