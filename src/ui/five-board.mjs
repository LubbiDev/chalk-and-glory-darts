import {scoreFive,startFive,undoFive} from '../game/board-five.mjs?v=175';
import {bedName,visits,readFive,keepFive,fiveAim,fiveComparison} from '../game/five-note.mjs?v=175';

const button=(key,text,more='')=>`<button type="button" data-five="${key}" ${more}>${text}</button>`;
const changes=['−1','+1','+3','+5'];
const count=n=>n+(n===1?' hit':' hits');
const mark=n=>button(n,`<b>${n}</b><span>${changes[n]} pt${n>1?'s':''}</span>`,
  `aria-label="${count(n)}, ${['lose one point','gain one point','gain three points','gain five points'][n]}"`);
const notes={clear:'Forget your saved target and result?',leave:'Leave this run and clear your visits?'};

// Real-board hits come from the player. Keep them separate from the match
// scorer, in-game achievements and film. Saving is optional, even on a win.
export function openFive(target,trigger,refresh){
  let state=startFive(target);
  if(!state||document.querySelector('#five-board'))return;
  const bed=bedName(target);
  const title=target==='BULL'?'Red bull':bed;
  const root=document.createElement('dialog');
  root.id='five-board';
  root.setAttribute('aria-labelledby','five-title');
  root.setAttribute('data-pad-sequence','');
  root.innerHTML=`<header><h2 id="five-title">Five to Ten</h2>${button('back','Back ×','aria-label="Back to practice"')}</header>
    <div class="ftb-play"></div><div class="ftb-note"></div><div class="ftb-live" role="status" aria-atomic="true"></div>`;
  const play=root.querySelector('.ftb-play'),note=root.querySelector('.ftb-note');
  const live=root.querySelector('.ftb-live');
  const focus=key=>root.querySelector('[data-five="'+key+'"]:enabled')?.focus({preventScroll:true});
  let saved=readFive(),base=saved?.target===target?saved:null;
  let asking='',kept=false;
  function entry(){
    return {target,visits:state.done?state.visits.length:0,won:state.won};
  }
  function foot(){
    play.inert=!!asking;
    if(asking){
      const msg=asking==='replace'?'Replace the saved '+bedName(saved.target)+(saved.visits?' result?':' target?'):notes[asking];
      note.innerHTML=`<p id="ftb-confirm">${msg}</p><div>${button('no','Cancel','data-safe="cancel" aria-describedby="ftb-confirm"')}
        ${button('yes',asking==='leave'?'Leave':asking==='clear'?'Forget':'Replace','aria-describedby="ftb-confirm"')}</div>`;
      focus('no');return;
    }
    const canKeep=state.done?!kept:saved?.target!==target;
    const info=kept?'Result kept on this device.':saved?'Saved here · '+bedName(saved.target)+
      (saved.visits?' · '+(saved.won?'Win':'Loss')+' in '+visits(saved.visits):' · Target only'):
      'You can keep one target or result on this device.';
    note.innerHTML=`<p>${info}</p><div>${canKeep?button('keep',state.done?'Keep result':'Keep target'):''}
        ${saved?button('clear','Forget saved'):''}</div>`;
  }
  function draw(key){
    const {points,hits,done,won}=state;
    const rows=state.visits,n=rows.length,last=rows[n-1];
    const message=done?fiveComparison(base,entry()):fiveAim(base);
    const capped=won&&undoFive(state).points+Number(changes[last])>10;
    const recent=n?`${count(last)} · ${changes[last]}${capped?' (10 max)':''}`:'Start on 5';
    play.innerHTML=`<section class="ftb-total"><div><small>My board</small><strong>${title}</strong></div>
        <div><small>Points</small><strong>${points}<em> / 10</em></strong></div>
        <div class="ftb-rail" aria-hidden="true">${Array.from({length:10},(_,i)=>i<points?'<i></i>':'<i class="off"></i>').join('')}</div>
        <p>${message}</p>
      </section>
      <section class="ftb-input">
        <p>${done?(won?'You made it!':'Back to the oche'):'Throw three at '+bed+'. How many hit?'}</p>
        <div class="ftb-keys">${done?button('again','Play again · '+title):[0,1,2,3].map(mark).join('')}</div>
        <div class="ftb-history"><div><small>${n?visits(n)+' · '+hits+' of '+3*n+' hit':'First visit'}</small>
          <span>${n?'Last · ':''}${recent}</span></div>
          ${button('undo','Undo',!n||kept?'disabled':'aria-label="Undo last visit"')}</div>
      </section>`;
    foot();
    live.textContent=`${title}. ${n?'Last visit, '+count(last)+'. ':''}${points} points. ${done?message:'Enter hits for visit '+(n+1)+'.'}`;
    focus(key);
  }
  function dismiss(){
    if(asking){cancel();return;}
    if(!state.done&&state.visits.length){asking='leave';foot();return;}
    root.close();
  }
  function cancel(){
    const key=asking==='clear'?'clear':asking==='leave'?'back':'keep';
    asking='';foot();focus(key);
  }
  function save(clear){
    asking='';
    const next=clear?null:entry();
    if(!keepFive(next)){
      foot();focus(clear?'clear':'keep');
      live.textContent='Storage unavailable.';
      note.querySelector('p').textContent='Storage unavailable. You can still play here.';return;
    }
    saved=next;
    kept=!!next&&state.done;
    if(clear)base=null;
    draw(clear?'keep':kept?'again':'clear');
    live.textContent=clear?'Saved practice forgotten.':kept?'Result kept.':'Target kept.';
  }
  root.addEventListener('click',event=>{
    const b=event.target.closest('[data-five]');
    if(!b||b.disabled)return;
    const k=b.dataset.five;
    if(k==='back'){dismiss();return;}
    if(asking){
      if(k==='yes'){
        if(asking==='leave')root.close();
        else save(asking==='clear');
      }else if(k==='no')cancel();
      return;
    }
    if(k==='keep'){
      if(saved&&(saved.target!==target||saved.visits)){asking='replace';foot();}
      else save(false);
    }else if(k==='clear'){asking='clear';foot();}
    else if(k==='again'){
      base=saved?.target===target?saved:null;
      kept=false;state=startFive(target);draw('0');root.scrollTop=0;
    }else if(k==='undo'&&!kept){
      state=undoFive(state);draw(state.visits.length?'undo':'0');
    }else if(/^[0-3]$/.test(k)&&!state.done){
      state=scoreFive(state,+k);draw(state.done?'again':k);
    }
  });
  root.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  root.addEventListener('keydown',e=>{
    if(!/^[0-3]$/.test(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
    e.preventDefault();e.stopPropagation();
    if(!asking&&!e.repeat)root.querySelector('[data-five="'+e.key+'"]')?.click();
  });
  root.addEventListener('close',()=>{
    root.remove();refresh?.();
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
  },{once:true});
  draw();document.body.append(root);root.showModal();focus('0');
}
