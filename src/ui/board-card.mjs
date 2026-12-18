// The player chooses the observation. These cards never read a camera,
// classify a body movement or use a game result to grade a real throw.
import {openFive} from './five-board.mjs?v=165';
import {readFive,bedName} from '../game/five-note.mjs?v=165';
import {challengeResult} from '../game/board-handoff.mjs?v=165';
import {boardFocus,boardRoutine} from '../game/board-routines.mjs?v=165';
import {cueFor,suggestPractice} from '../game/board-advice.mjs?v=165';
import {boardTracker,logBoard,nextRound} from '../game/board-tracker.mjs?v=165';
import {isCheckoutable3Dart} from '../engine.mjs?v=165';
import {game} from '../game/drill-library.mjs?v=165';
import {targetName} from './chase-phone.mjs?v=165';
import {formatFilmTime} from './throw-film.mjs?v=165';

const button=(key,label,extra='')=>`<button type="button" data-card="${key}" ${extra}>${label}</button>`;
const doubles=Array.from({length:20},(_,i)=>'D'+(20-i)).concat('BULL');
const beds=[...['S','T'].flatMap(r=>Array.from({length:20},(_,i)=>r+(20-i))),...doubles,'25'];
const checkouts=Array.from({length:169},(_,i)=>i+2).filter(n=>isCheckoutable3Dart(n));
const options=(list,chosen)=>list.map(([n,text])=>`<option value="${n}"${n===chosen?' selected':''}>${text}</option>`).join('');
const initial=focus=>focus==='scoring'?'T20':focus==='doubles'?'D16':focus==='checkouts'?40:'S20';
const one=(el,k)=>el.querySelector(k);

function field(f,value,index){
  const key=f.key;
  const attrs='data-set="'+index+'" data-field="'+key+'"';
  const wipe=button('clear','Clear',attrs+' aria-label="Clear '+f.label+'"'+(value===null?' disabled':''));
  if(f.kind==='score')return `<div class="tf-field tf-number"><label>${f.label}
    <input enterkeyhint="done" aria-label="${f.label} total" inputmode="numeric" type="text" pattern="[0-9]*" autocomplete="off"
    value="${value??''}" ${attrs} placeholder="0–180"></label>
    ${button('enter','Enter',attrs)}${wipe}
    <div class="tf-buttons tf-score-pad" role="group" aria-label="${f.label} total">
      ${[0,50,10,1,-1].map(n=>button('score',n<0?'−1':n?'+'+n:'0',attrs+' data-add="'+n+'"')).join('')}
    </div></div>`;
  if(f.kind==='marks'){
    const times=value||[];
    return `<div class="tf-field"><p>${times.length?times.map(formatFilmTime).join(' · '):'Use one continuous clip for all three.'}</p>
      <div class="tf-buttons">${button('stamp',times.length===3?'Times marked':'Stamp release '+(times.length+1),attrs+(times.length===3?' disabled':''))}${wipe}</div></div>`;
  }
  return `<div class="tf-field" role="group" aria-label="${f.label}">
    <p>${f.label}${f.kind==='hits'?' · Tap every hit':''}</p>
    <div class="tf-buttons">${f.options.map(([n,label])=>{
      const active=f.kind==='hits'?!!value&&(n?value.includes(n):!value.length):value===n;
      return button('select',label,attrs+' data-value="'+n+'" aria-pressed="'+active+'"');
    }).join('')}</div></div>`;
}

export function createBoardCard({root,source,stamp,related,back,focusCard,showTiming,suggestion,pause}){
  const find=q=>one(root,q);
  const cards=new Map(),chosen=new Map(),history=new Map(),drafts=new Map();
  let focus='',state=null,index=0,plan=null,confirm=false,fromScorer=false;
  const picks=new Map();
  const short=()=>fromScorer&&focus===suggestion.focus&&(!suggestion.score||suggestion.score===chosen.get(focus));
  const key=()=>(short()?'scorer/':'')+focus+'/'+chosen.get(focus);
  function prepare(){
    if(!chosen.has(focus))chosen.set(focus,initial(focus));
    const target=chosen.get(focus),score=focus==='checkouts'?target:null;
    plan=boardRoutine({focus,score,target:score?'':target});
    state=cards.get(key())||boardTracker(focus);
    index=state.sets.findIndex(s=>!s.complete);
    if(index<0)index=state.sets.length-1;
    if(short())index=0;
    confirm=false;
  }
  function form(){
    const n=chosen.get(focus),out=focus==='checkouts';
    const list=out?checkouts.map(v=>[v,v]):(focus==='doubles'?doubles:beds).map(v=>[v,targetName(v)]);
    const select=(name,title,items,value)=>`<label>${title}<select data-card-choice="${name}">${options(items,value)}</select></label>`;
    return `<div class="tf-form">${select('focus',short()?'Practice':'What you noticed',boardFocus,focus)}
      ${select('target',out?'Finish':'Target',list,n)}</div>`;
  }
  function offer(){
    if(!suggestion)return '';
    const from=suggestion.source==='saved'?'Saved checkout':'This leg';
    const call=suggestion.score?'Practise '+suggestion.score:'Try two visits';
    return `<article class="tf-advice"><small>Kev’s pick · ${from}</small>
      <h3>${suggestion.title}</h3>
      <p>${suggestion.evidence} ${suggestion.task}</p>
      ${button('suggest',call,'class="tf-primary"')}</article>`;
  }
  function challenge(){
    const set=state.sets[0],pick=picks.get(key())||suggestion;
    const result=challengeResult(pick,set);
    const out=focus==='checkouts';
    return `${form()}<article class="tf-routine">
        <small>Real board · One challenge</small><h2>${pick.title}</h2>
        <p class="tf-goal">${pick.evidence} <b>${pick.task}</b></p>
        <blockquote>${out?cueFor(plan,pick.score,0):'Aim at '+chosen.get(focus)+' both times. Count every dart you score.'}</blockquote>
        <p>${out?plan.task+' '+plan.measure:'Take three darts per visit. Enter both totals below.'}</p>
        <p class="tf-soft">This practice won’t change your leg. Returning clears clips and cards.</p></article>
      <section class="tf-tracker">
        ${history.has(key())?button('undo','Undo new round'):''}
        ${state.fields.map(f=>field(f,set.values[f.key],0)).join('')}
        <p class="tf-issue" role="alert" ${state.error?'':'hidden'}>${state.error}</p>
        <p class="tf-tally" aria-live="polite">${set.summary||'Record each visit, including blanks.'}</p>
        ${result?`<div class="tf-advice" role="status"><h3>${result.title}</h3>
          <p>${result.line}</p>
          ${button('another',result.again)}</div>`:''}
        <button type="button" data-film="close" class="tf-primary">Back to scorer</button>
        <div class="tf-buttons">${button('change','All routines')}
          ${button('reset',confirm?'Clear this card?':'Reset card',!Object.values(set.values).some(v=>v!==null)?'disabled':'')}</div></section>`;
  }
  function advice(){
    const n=chosen.get(focus),hint=suggestPractice(state,n);
    if(!hint)return '';
    const open=related&&hint.game&&hint.game===plan.practice?.id;
    const again=focus==='neutral'?'Three more tries':'Repeat at my board';
    return `<section class="tf-advice"><small>Kev’s next drill</small>
      <h3>${hint.title}</h3><p>${hint.task}</p>
      ${hint.follow?button('follow','Go to '+boardRoutine({focus:hint.follow}).title,'class="tf-primary"'):''}
      ${button('repeat',again,hint.follow?'':'class="tf-primary"')}
      <p class="tf-soft">${focus==='neutral'?'Start three fresh tries.':'Your latest set becomes the one to beat.'} You can undo that step.</p>
      ${open?`<p class="tf-soft">Switching to the video game clears your clips and cards.</p>
        ${button('related','Play '+game(hint.game).title+' in Free Throw · '+(n==='BULL'?'Red bull':n))}`:''}</section>`;
  }
  function details(){
    const first=state.sets[index],final=index===state.sets.length-1;
    return `<section class="tf-tracker">
      <div class="tf-buttons">${state.sets.map((s,i)=>button('set',s.label+(s.complete?' ✓':''),
        'data-set="'+i+'" aria-pressed="'+(index===i)+'"'+(i>0&&!state.sets[i-1].complete&&!s.complete?' disabled':''))).join('')}</div>
      ${history.has(key())?button('undo','Undo new round'):''}
      ${state.fields.map(f=>field(f,first.values[f.key],index)).join('')}
      <p class="tf-issue" role="alert" ${state.error?'':'hidden'}>${state.error}</p>
      <div class="tf-score-row"><p class="tf-tally" aria-live="polite">${first.summary||'Record each result, including blanks.'}</p>
        ${state.complete?button('plan','See Kev’s plan','class="tf-primary"'):''}</div>
      ${!final?button('next',focus==='neutral'?'Next try':'Start the repeat','class="tf-primary"'+(first.complete?'':' disabled')):''}
      ${state.complete?`<div class="tf-end" role="status" tabindex="-1"><small>How it went</small>
      ${state.sets.map(s=>'<p><b>'+s.label+'</b> · '+s.summary+'</p>').join('')}
      <p>${state.comparison}</p></div>${advice()}`:''}
      <div class="tf-buttons">${button('change','All routines') }
        ${button('reset',confirm?'Clear this card?':'Reset card',!state.sets.some(s=>Object.values(s.values).some(v=>v!==null))?'disabled':'')}</div>
    </section>`;
  }
  function timing(){
    if(focus!=='rhythm'||!state)return null;
    const {values,label}=state.sets[index];
    const times=values.marks||[];
    return {label,times,target:targetName(chosen.get(focus)),hits:values.hits};
  }
  function savedDrill(){
    const saved=readFive();
    if(!saved)return '';
    return button('saved','Five to Ten · '+bedName(saved.target)+(saved.visits?' · Play again':' · Saved target'),'aria-haspopup="dialog"');
  }
  function draw(restore){
    showTiming?.(timing());
    if(!focus){
      root.innerHTML=`${offer()}<small>${suggestion?'Or choose a routine':'Choose one thing'}</small><h2>What do you want to work on?</h2>
        <p>Compare with your own good throw. If the same difference keeps showing up, try the matching drill. Unsure? Start with <b>Nothing stands out</b>.</p>
        <div class="tf-topics">${boardFocus.map(([k,name])=>button('focus',name,'data-focus="'+k+'"')).join('')}</div>
        ${savedDrill()}
        <p class="tf-soft">In Doubles, you can keep one Five to Ten target or result for next time.</p>`;
      return;
    }
    if(short())root.innerHTML=challenge();
    else{
      const relatedTitle=plan.practice?.id?game(plan.practice.id)?.title:plan.practice?.score?'Finish '+plan.practice.score:'Free Throw';
      const cue=cueFor(plan,chosen.get(focus),index);
      root.innerHTML=`${form()}<article class="tf-routine">
          <small>Real board · ${state.sets[index].label}</small><h2>${plan.title}</h2>
          <p>${plan.setup} ${plan.task}</p>
          <blockquote>${cue}</blockquote>
          <p>${plan.measure}${index===0?' '+plan.retest:''}</p></article>
        ${details()}
        ${focus==='doubles'?button('five','Play Five to Ten on my board · '+bedName(chosen.get(focus)),'aria-haspopup="dialog"'):''}
        ${related&&plan.practice&&!suggestPractice(state,chosen.get(focus))?.game?`<details><summary>In Free Throw · ${relatedTitle}</summary>
          <p>${plan.practice.task} ${plan.practice.measure}</p>
          <p class="tf-soft">This starts a separate game in Free Throw and clears the film and cards.</p>
          ${button('related','Close & open '+relatedTitle)}</details>`:''}`;
    }
    if(focus==='scoring')restoreDrafts();
    if(restore)find(restore)?.focus({preventScroll:true});
  }
  function draftKey(k){return key()+'/'+index+'/'+k;}
  function restoreDrafts(){
    let dirty=false;
    for(const el of root.querySelectorAll('input[data-field]')){
      const k=el.dataset.field,d=draftKey(k);
      if(!drafts.has(d))continue;
      el.value=drafts.get(d);dirty=true;
      find('[data-card=clear][data-field='+k+']').disabled=false;
    }
    if(!dirty)return;
    for(const action of ['next','plan','repeat','related','another']){
      const b=find('[data-card='+action+']');if(b)b.disabled=true;
    }
    for(const id of ['.tf-end','.tf-advice']){
      const el=find(id);if(el)el.hidden=true;
    }
    find('.tf-tally').textContent='Press Enter for each visit to use your new score.';
  }
  root.addEventListener('input',e=>{
    const el=e.target;
    if(!el.matches('input[data-field]'))return;
    drafts.set(draftKey(el.dataset.field),el.value);
    restoreDrafts();
  });
  function showIssue(message){
    const p=find('.tf-issue');if(!p)return;
    p.hidden=false;p.textContent=message;
  }
  function record(i,k,v,meta,restore){
    const next=logBoard(state,i,k,v,meta);
    if(next.error){showIssue(next.error);showTiming?.(timing(),next.error);return false;}
    if(focus==='scoring')drafts.delete(draftKey(k));
    cards.set(key(),next);state=next;confirm=false;
    draw(restore);
    // On a short phone the final entry can be at the bottom of the
    // screen. Bring the result and the way back into view together.
    if(short()&&state.sets[0].complete&&!drafts.has(draftKey('v1'))&&!drafts.has(draftKey('v2'))){
      find('[data-film=close]')?.scrollIntoView({block:'nearest'});
    }
    return true;
  }
  function mark(i=index,transport=false){
    if(focus!=='rhythm'||!state?.sets[i])return;
    const data=source();
    if(!data){showIssue('Choose a visit, then pause on the frame where the dart leaves your fingers.');back();return;}
    if(record(i,'marks',data.ms,{clip:data.clip,duration:data.duration},transport?null:'[data-card=stamp]'))stamp();
  }
  const edit=k=>(document.body.classList.contains('using-pad')?'[data-card=score]':'input')+'[data-field="'+k+'"]';
  function enter(k){
    const el=find('input[data-field="'+k+'"]');
    if(!el)return;
    const raw=el.value.trim();
    if(!/^\d{1,3}$/.test(raw)){showIssue('Enter the points you scored this visit.');find(edit(k))?.focus();return;}
    if(record(index,k,+raw,null,'[data-card=enter][data-field="'+k+'"]')&&!state.sets[index].complete){
      const empty=state.fields.find(f=>state.sets[index].values[f.key]===null);
      find(edit(empty.key))?.focus();
    }
  }
  function choose(id){
    if(!boardFocus.some(([k])=>k===id))return;
    focus=id;prepare();draw('[data-card-choice=focus]');
    focusCard?.();
  }
  function forgetDrafts(){
    for(const k of drafts.keys())if(k.startsWith(key()+'/'))drafts.delete(k);
  }
  root.addEventListener('change',e=>{
    const el=e.target;
    if(el.dataset.cardChoice==='focus'){fromScorer=false;choose(el.value);return;}
    if(el.dataset.cardChoice!=='target')return;
    const next=focus==='checkouts'?Number(el.value):el.value;
    if(!(focus==='checkouts'?checkouts:focus==='doubles'?doubles:beds).includes(next))return;
    if(focus==='checkouts'&&next!==suggestion?.score)fromScorer=false;
    chosen.set(focus,next);prepare();draw('[data-card-choice=target]');
  });
  root.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.target.matches('input[data-field]')){
      e.preventDefault();e.stopPropagation();enter(e.target.dataset.field);
    }
  });
  root.addEventListener('click',e=>{
    const el=e.target.closest('[data-card]');
    if(!el||el.disabled)return;
    const {card,field:k,value,focus:id,set}=el.dataset;
    if(card==='saved'||card==='five'){
      const target=card==='saved'?readFive()?.target:chosen.get('doubles');
      if(!target){draw();return;}
      pause?.();
      openFive(target,el,()=>{
        if(card==='saved'&&root.isConnected)draw(readFive()?'[data-card=saved]':'[data-focus=doubles]');
      });
      return;
    }
    if(card==='suggest'&&suggestion){
      fromScorer=true;
      if(suggestion.focus==='checkouts')chosen.set('checkouts',suggestion.score);
      choose(suggestion.focus);return;
    }
    if(card==='focus'){fromScorer=false;choose(id);return;}
    if(card==='change'){
      focus='';draw();focusCard?.();
      if(!e.detail)find('[data-card=focus]')?.focus();
      return;
    }
    if(card==='plan'){
      const report=find('.tf-end');report.focus({preventScroll:true});report.scrollIntoView({block:'start'});
      // A status paragraph is not a D-pad stop. Start at the recommendation
      // so the next press stays in the plan instead of returning to Film.
      if(document.body.classList.contains('using-pad'))find('.tf-advice button')?.focus();
      return;
    }
    if(card==='related'){if(plan.practice)related?.(plan.practice);return;}
    if(card==='follow'){
      const hint=suggestPractice(state,chosen.get(focus));
      if(!hint?.follow)return;
      chosen.set(hint.follow,hint.follow==='grouping'?chosen.get(focus):initial(hint.follow));
      choose(hint.follow);return;
    }
    if(card==='another'&&short()){
      const pick=picks.get(key())||suggestion;
      const result=challengeResult(pick,state.sets[0]);
      if(!result)return;
      history.set(key(),{state,pick});picks.set(key(),result.next);
      cards.set(key(),boardTracker(focus));prepare();draw('[data-card=undo]');focusCard?.();return;
    }
    if(card==='repeat'&&state.complete){
      history.set(key(),state);cards.set(key(),nextRound(state));prepare();draw('[data-card=undo]');focusCard?.();return;
    }
    if(card==='undo'&&history.has(key())){
      const prior=history.get(key());
      if(short())picks.set(key(),prior.pick);
      forgetDrafts();cards.set(key(),short()?prior.state:prior);history.delete(key());prepare();
      draw(!e.detail&&'[data-card-choice=focus]');focusCard?.();return;
    }
    if(card==='score'){
      // The controller edits the same draft. Only Enter validates and records it.
      const input=find('input[data-field="'+k+'"]'),step=+el.dataset.add;
      const total=step?Number(input.value)+step:0;
      if(!Number.isInteger(total)||total<0||total>180){showIssue('Choose a total from 0 to 180.');return;}
      find('.tf-issue').hidden=true;
      input.value=String(total);input.dispatchEvent(new Event('input',{bubbles:true}));return;
    }
    if(card==='enter'){enter(k);return;}
    if(card==='stamp'){mark(+set);return;}
    if(card==='clear'){
      record(index,k,null,null,k==='marks'?'[data-card=stamp]':edit(k));return;
    }
    if(card==='select'){
      const val=state.sets[index].values[k];
      const pick=val===+value?null:+value;
      record(index,k,pick,null,'[data-card=select][data-field="'+k+'"][data-value="'+value+'"]');
      return;
    }
    if(card==='reset'){
      if(!confirm){confirm=true;el.textContent='Clear this card?';return;}
      forgetDrafts();history.delete(key());picks.delete(key());cards.delete(key());prepare();
      draw(!e.detail&&'[data-card-choice=focus]');focusCard?.();return;
    }
    if(card==='next'||card==='set'){
      index=card==='set'?+set:index+1;confirm=false;
      draw('[data-card=set][data-set="'+index+'"]');
      if(card==='next')focusCard?.();
    }
  });
  draw();
  return {choose,mark,timing,clear(){cards.clear();picks.clear();history.clear();drafts.clear();state=null;plan=null;root.replaceChildren();}};
}
