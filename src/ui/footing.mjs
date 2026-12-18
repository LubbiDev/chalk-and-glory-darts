import {drawLie,inLieWindow} from './optic.mjs?v=183';
import {positionName,lineOfSight,fixedInBoard} from '../game/footwork.mjs?v=183';

// Start each new set of darts on the player's saved mark. Temporary
// steps belong to these darts even if a challenge object is reused.
export function visitPositions(start=()=>0){
  const spots=new WeakMap();
  const mark=()=>{const x=start();return x===1||x===-1?x:0;};
  const key=visit=>visit?.darts||visit;
  return {mark,
    side:visit=>visit&&!visit.onOche&&!visit.isIntroDemo?(spots.get(key(visit))??mark()):0,
    set:(visit,x)=>{if(visit&&!visit.onOche&&[-1,0,1].includes(x))spots.set(key(visit),x);}
  };
}
export function footing(state,gauge,canMove,moved,darts,board,edge,start){
  const positions=visitPositions(start),steps=[-1,0,1];
  const trigger=document.createElement('button'),card=document.createElement('aside');
  trigger.id='move-line';trigger.type='button';trigger.className='hud-btn';
  trigger.title='Move along the oche (Q or E)';
  trigger.setAttribute('aria-keyshortcuts','Q E');
  trigger.setAttribute('aria-controls','move-card');
  trigger.setAttribute('aria-expanded','false');
  trigger.hidden=card.hidden=true;
  const home=document.getElementById('controls-row');
  home.prepend(trigger);
  trigger.textContent='Move';
  card.id='move-card';card.setAttribute('aria-label','Move along the oche');
  card.innerHTML=`
    <b>Along the oche</b>
    <div>${steps.map(x=>`<button data-side="${x}" type="button"><canvas width="176" height="176" aria-hidden="true"></canvas>${positionName(x)}<small></small></button>`).join('')}</div>
    <span></span>`;
  const title=card.firstElementChild,help=card.lastElementChild;
  const buttons=Array.from(card.querySelectorAll('button'));
  const sightNames={open:'Clear',tight:'Tight',blocked:'Hidden'};
  function showLines(){
    const aim=gauge.aimXY,name=gauge.aimedBed.code;
    // Darts well away from the bed produce three identical views. Only
    // lay out the cutaways when a barrel or a flight can be in the frame.
    const close=darts.filter(d=>fixedInBoard(d)&&inLieWindow(d,aim));
    const marked=close.length>0;
    card.classList.toggle('compare',marked);
    title.textContent=marked?'Sight of '+name:'Along the oche';
    const lines=steps.map(x=>lineOfSight(close,aim,x));
    for(const [index,button] of buttons.entries()){
      const canvas=button.firstElementChild;
      const label=button.lastElementChild;
      const line=lines[index];
      button.dataset.sight=marked?line:'';
      label.textContent=marked?sightNames[line]:'';
      if(marked)drawLie(canvas,board,edge,aim,close,steps[index]);
    }
    help.textContent=!marked?'Set your feet. Aim stays on '+name+'.'
      :lines.every(line=>line==='open')?'All three give you a clear view.'
      :lines.includes('open')?'Pick a clear view of the gold dot.'
      :lines.includes('tight')?'Pick a tight gap to see '+name+'.'
      :'Dot hidden. You can still throw at '+name+'.';
  }
  document.body.append(card);
  function side(visit=state.challenge){
    return positions.side(visit);
  }
  function choose(x){
    if(!state.challenge||!steps.includes(x)||state.challenge.onOche||side()===x)return;
    const delta=x-side();
    positions.set(state.challenge,x);
    moved(x,delta);
  }
  function close(){
    card.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    if(card.contains(document.activeElement)||trigger===document.activeElement)document.activeElement.blur();
  }
  let enabled=false,previous='';
  function frame(available,practice){
    // Keep a single keyboard and pointer target. During practice its slot
    // stays reserved so Trace and Replay never jump as a dart lands.
    const slot=practice||home;
    if(trigger.parentNode!==slot){
      close();
      trigger.className=practice?'':'hud-btn';
      previous='';
      slot.prepend(trigger);
    }
    const show=available&&canMove();
    if(trigger.disabled===show)trigger.disabled=!show;
    if(!show){
      if(enabled)close();
      if(trigger.hidden!==!practice)trigger.hidden=!practice;
      enabled=false;return;
    }
    if(trigger.hidden)trigger.hidden=false;
    enabled=true;
    const pos=side(),blocked=gauge.bedLie?.lie==='blocked',stamp=pos+'/'+blocked;
    if(stamp===previous)return;
    previous=stamp;
    trigger.dataset.position=String(pos);
    trigger.classList.toggle('in-cover',blocked);
    trigger.setAttribute('aria-label',`Move along the oche. Now ${positionName(pos)}.`);
    for(const b of card.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.side===pos));
  }
  trigger.onclick=()=>{
    if(!enabled||!canMove())return;
    if(!card.hidden){close();return;}
    showLines();
    card.hidden=false;trigger.setAttribute('aria-expanded','true');
    card.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  };
  card.onclick=e=>{
    const item=e.target.closest('button[data-side]');
    if(!item)return;
    if(enabled&&canMove())choose(+item.dataset.side);
    close();
  };
  document.addEventListener('pointerdown',e=>{
    if(!card.hidden&&!card.contains(e.target)&&!trigger.contains(e.target))close();
  },true);
  document.addEventListener('focusin',e=>{
    if(!card.hidden&&!card.contains(e.target)&&e.target!==trigger)close();
  });
  function keydown(e){
    if(!enabled||e.altKey||e.metaKey||e.ctrlKey||!canMove())return false;
    if(e.key==='Escape'&&!card.hidden){
      e.preventDefault();close();trigger.focus({preventScroll:true});return true;
    }
    if(!card.hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      const dx=e.key==='ArrowLeft'?-1:1;
      const target=Math.max(-1,Math.min(1,Number(e.target.dataset.side||0)+dx));
      card.querySelector('[data-side="'+target+'"]').focus({preventScroll:true});
      return true;
    }
    if(['q','e'].includes(e.key.toLowerCase())){
      e.preventDefault();
      if(!e.repeat){
        const direction=e.key.toLowerCase()==='q'?-1:1;
        choose(Math.max(-1,Math.min(1,side()+direction)));
        close();
      }
      return true;
    }
    return !card.hidden||e.target===trigger&&[' ','Enter'].includes(e.key);
  }
  // Restoring a visit is silent. No movement, scoring or save callbacks.
  return {frame,keydown,side,set:choose,restore:positions.set,home:positions.mark};
}
