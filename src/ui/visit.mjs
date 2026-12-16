import {openers,permittedOpener,planTargets,readPlan,rehearse,visitHeader,visitTurn} from '../game/routine.mjs?v=160';

const name=bed=>bed==='BULL'?'Bull':bed==='MISS'?'Outside':bed;

// Keep the scorecard live. A maximum belongs to this set of darts, never
// the opponent's first throw or a later question, even after a rapid call.
export function visitCallActive(call,state,now){
  const ch=state.challenge;
  if(!ch||ch!==call.owner||now>=call.until||state.ghostMode||ch.onOche)return false;
  if(ch.kind==='match501'&&state.match501?.finished)return false;
  if(call.pair)return ch.phase==='throw'&&ch.darts.length===2;
  if(call.automatic)return ch.phase==='throw';
  return ch.phase==='chalk_rem'&&!ch.replySaved&&!state.busy;
}

function createVisitCall(state){
  const score=document.getElementById('tv-score');
  const output=document.createElement('output');
  output.className='visit-call';
  output.setAttribute('aria-hidden','true');
  output.innerHTML='<strong></strong><span></span><span></span>';
  const [number,label,marks]=output.children;
  let call=null;
  function clear(){
    call=null;
    output.remove();
    score.removeAttribute('data-pair');
  }
  function announce(value,text){
    const ch=state.challenge;
    clear();
    if(!ch||!['countdown301','match501'].includes(ch.kind))return;
    const pair=value==='pair',automatic=ch.phase==='throw'&&!pair;
    const time=pair?1300:automatic?780:value===180?1440:1080;
    call={owner:ch,pair,automatic,until:performance.now()+time};
    if(pair)return;
    number.textContent=String(value);
    label.textContent=text;
    marks.textContent=(ch.scoringDarts||ch.darts).map(name).join(' · ');
    output.dataset.tone=value===180?'maximum':value===26?'breakfast':'score';
    output.style.setProperty('--call-time',time+'ms');
  }
  function frame(allowed){
    if(!call)return;
    if(!visitCallActive(call,state,performance.now())){clear();return;}
    if(!allowed)return;
    if(call.pair){
      if(!score.hasAttribute('data-pair'))score.setAttribute('data-pair','');
    }else if(!output.isConnected){
      // The broadcaster replaces its tray when the phase changes.
      score.querySelector('.tv-centre')?.append(output);
    }
  }
  return {announce,frame,get active(){return call&&!call.pair;}};
}

// Describe the existing subtraction step without completing the last sum.
// Not every visit needs rounding, and a step to zero would expose the answer.
export function visitSubtraction(chunk){
  const {hopChunk,hopMid,adjustVal}=chunk;
  if(!hopChunk)return {badge:'No score',next:'Check the starting score.'};
  if(chunk.canHop&&hopMid<=0){
    return {badge:'Count up from '+(hopChunk-adjustVal)+' to '+(hopChunk+hopMid),next:'Call the gap.'};
  }
  if(!chunk.canHop){
    const badge=hopChunk===100?'Take off a hundred':hopChunk%10===0?'Count back in tens':'Count back';
    return {badge,next:'Call what’s left.'};
  }
  const n=Math.abs(adjustVal);
  const next=adjustVal>0?'Add back '+n:'Take off '+n;
  return {
    badge:'Take off '+hopChunk+(adjustVal>0?', add back ':', then ')+n,
    next,canHop:true,
    worked:(hopMid+hopChunk)+' − '+hopChunk+' = '+hopMid+'. '+next+' now.'
  };
}

// A scratchpad for the next visit. It never owns the shot, stops the
// match clock, chooses a route, or completes a marking question.
export function createVisitDesk(state,arm,feet) {
  const highlight=createVisitCall(state);
  const trigger=document.createElement('button'),card=document.createElement('aside');
  trigger.id='visit-plan';
  trigger.className='hud-btn';
  trigger.setAttribute('aria-controls','visit-card');
  trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-keyshortcuts','P');
  trigger.hidden=card.hidden=true;
  document.getElementById('controls-row').prepend(trigger);
  card.id='visit-card';
  card.setAttribute('aria-label','Plan your visit');
  card.innerHTML=`
    <header><div><small>YOUR VISIT</small><strong></strong></div>
      <span></span><button type="button" aria-label="Close plan">×</button></header>
    <label for="visit-bed">First dart</label>
    <div class="visit-quick"></div>
    <select id="visit-bed"></select>
    <label class="visit-position">Stand
      <select aria-label="Position on the oche"><option value="-1">Left at the oche</option>
        <option value="0" selected>Centre at the oche</option><option value="1">Right at the oche</option>
      </select>
    </label>
    <div class="visit-outcomes" aria-live="polite"><p></p><div class="visit-lines" hidden></div></div>
    <footer><button type="button" class="visit-calc">Check leaves</button>
      <button type="button" class="visit-action"></button></footer>`;
  document.body.append(card);
  const get=s=>card.querySelector(s);
  const score=get('strong'),rival=get('header span'),quick=get('.visit-quick'),
        menu=get('#visit-bed'),foot=get('.visit-position select'),note=get('p'),calc=get('.visit-calc'),go=get('.visit-action');
  const lines=get('.visit-lines'),tag=get('header small'),label=get('label');
  let plannedSide=feet.home?.()??0;
  let owner=null,key='',pick='',saved='',revealed=false,view='',enabled=false;
  function close(returnFocus=false){
    card.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    if(returnFocus&&!trigger.hidden)trigger.focus({preventScroll:true});
    else if(card.contains(document.activeElement))document.activeElement.blur();
  }
  function choose(bed){
    pick=bed;
    revealed=false;
    view='';
    paint();
  }
  function clear(){
    saved=pick=view='';plannedSide=feet.home?.()??0;
    revealed=false;
    close();
  }
  function renderChoices(h){
    const {needsDouble}=h;
    const popular=planTargets(h);
    quick.style.gridTemplateColumns='repeat('+popular.length+',1fr)';
    quick.innerHTML=popular.map(b=>`<button type="button" data-first="${b}">${name(b)}</button>`).join('');
    const list=openers.filter(code=>permittedOpener(code,needsDouble));
    menu.innerHTML='<option value="">Choose a bed…</option>'+list.map(b=>{
      const ring={T:'Treble ',D:'Double ',S:'Single '}[b[0]];
      return `<option value="${b}">${ring?ring+b.slice(1):b==='25'?'Outer bull · 25':'Bull · 50'}</option>`;
    }).join('');
    label.textContent=needsDouble?'Double in · Pick a double or bull':
      h.darts===3?'Your first dart':h.darts===2?'Two darts left':'Last dart';
  }
  function paint(){
    const h=enabled&&visitHeader(state);
    if(!h)return;
    const stamp=[pick,saved,revealed,card.hidden,h.waiting,h.counting,h.score,h.away,h.needsDouble,h.guided,h.study,h.darts,h.from,h.fav].join('|');
    if(stamp===view)return;
    view=stamp;
    const ready=saved&&!h.waiting;
    get('.visit-position').hidden=state.aimMode!=='oche';
    trigger.textContent=card.hidden&&saved?name(saved):'Plan';
    trigger.title=(ready?'Aim at '+name(saved):h.darts===3?'Plan your visit':'Plan your next dart')+' (P)';
    trigger.setAttribute('aria-label',trigger.title);
    trigger.classList.toggle('at-line',!!ready&&card.hidden);
    if(card.hidden)return;
    const targets=[h.needsDouble,h.darts,h.guided,h.score,h.fav].join('|');
    if(menu.dataset.targets!==targets){
      menu.dataset.targets=targets;
      renderChoices(h);
    }
    tag.textContent=h.from?'VISIT FROM':h.waiting?'NEXT VISIT':h.darts===3?'YOUR VISIT':'LEFT';
    card.classList.toggle('waiting',h.waiting);
    score.textContent=h.score;
    rival.textContent=(h.counting?'Rival began on ':'Rival ')+(h.away??'–');
    for(const b of quick.children)b.setAttribute('aria-pressed',String(b.dataset.first===pick));
    menu.value=pick;
    const pair=rehearse(h,pick);
    go.disabled=!pair;
    go.textContent=(h.waiting?'Save':'Aim')+(pair?' '+name(pick):h.darts===3?' opener':' dart');
    calc.hidden=!h.study||!pair;
    calc.textContent=revealed?'Hide':h.guided?'Check leaves':'Check route';
    const rows=revealed&&pair&&readPlan(h,pick);
    lines.hidden=!rows;
    note.hidden=!!rows;
    lines.replaceChildren();
    if(rows){
      for(const {code,points,detail,kind} of rows){
        const row=document.createElement('div');
        row.dataset.play=kind;
        const bed=document.createElement('b'),after=document.createElement('span');
        bed.textContent=name(code);
        after.textContent=detail;
        row.append(bed);
        if(points!==null){
          const result=document.createElement('em');
          result.textContent=kind==='bust'?detail+' '+points:points+' left';
          if(kind==='bust'){after.textContent=result.textContent;}
          else row.append(result);
        }
        row.append(after);
        lines.append(row);
      }
    }
    note.textContent=rows?'':!pair?(h.waiting?'Pick a target while they throw. You can change it.':
      h.darts===3?'Choose an opener or tap the board to aim.':'Pick a bed. Can you still finish this visit?'):
      h.from?'Count down from '+h.score+' first. What would '+name(pick)+' leave?':
      `What does ${name(pair[0].code)} leave? What if it’s ${name(pair[1].code)}?`;
  }
  function frame(allowed){
    highlight.frame(allowed);
    if(!enabled&&!allowed&&!owner)return;
    const turn=allowed&&visitTurn(state);
    const m=state.match501;
    const count=state.challenge?.onOche?0:state.challenge?.darts?.length||0;
    const id=m&&[m.visitNum,m.legNum,m.playerScore,m.playerIsIn,count].join('.');
    if(owner!==m||id!==key||m?.finished&&saved||(!state.challenge?.onOche&&state.challenge?.darts?.length&&saved)){
      owner=m;key=id;clear();
    }
    if(turn==='ready'&&state.aimMode==='oche'){
      if(!card.hidden)feet.set(Number(foot.value));
      else if(saved)feet.set(plannedSide);
    }
    enabled=!!turn;
    if(trigger.hidden===enabled)trigger.hidden=!enabled;
    if(!enabled){
      if(!card.hidden)close();
      view='';
      return;
    }
    paint();
  }
  function step(bed){
    const h=enabled&&visitHeader(state);
    if(!h||h.waiting||!permittedOpener(bed,h.needsDouble))return;
    if(state.aimMode==='oche')feet.set(card.hidden?plannedSide:Number(foot.value));
    clear();
    trigger.blur();
    arm(bed);
  }
  function toggle(){
    if(!enabled||!visitTurn(state))return;
    if(!card.hidden){close(true);paint();return;}
    if(saved&&visitTurn(state)==='ready'){step(saved);return;}
    foot.value=String(saved?plannedSide:visitTurn(state)==='ready'?feet.side():feet.home?.()??0);
    pick=saved;revealed=false;
    card.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    paint();
    quick.firstElementChild?.focus({preventScroll:true});
  }
  trigger.onclick=toggle;
  get('header button').onclick=()=>{close(true);paint();};
  quick.onclick=e=>{if(e.target.dataset.first)choose(e.target.dataset.first);};
  menu.onchange=()=>choose(menu.value);
  foot.onchange=()=>{if(enabled&&visitTurn(state)==='ready')feet.set(Number(foot.value));};
  calc.onclick=()=>{revealed=!revealed;paint();};
  go.onclick=()=>{
    const h=enabled&&visitHeader(state);
    if(!h||!permittedOpener(pick,h.needsDouble))return;
    if(h.waiting){plannedSide=Number(foot.value);saved=pick;close();paint();}
    else step(pick);
  };
  document.addEventListener('pointerdown',e=>{
    if(!card.hidden&&!card.contains(e.target)&&!trigger.contains(e.target)){
      close();paint();
    }
  },true);
  function keydown(e){
    if(!enabled||e.altKey||e.metaKey||e.ctrlKey)return false;
    if(e.key.toLowerCase()==='p'&&e.target!==menu&&e.target!==foot){
      e.preventDefault();
      if(!e.repeat)toggle();
      return true;
    }
    if(!card.hidden&&e.key==='Escape'){
      e.preventDefault();close(true);paint();return true;
    }
    return !card.hidden||e.target===trigger&&[' ','Enter'].includes(e.key);
  }
  return {frame,keydown,clear,highlight,get planning(){return !card.hidden;},get takingPosition(){
    return enabled&&!!(saved||!card.hidden)&&visitTurn(state)==='ready';
  }};
}
