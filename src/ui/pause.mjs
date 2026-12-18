import {callInstructions} from './scorer.mjs?v=183';
import {CAST,rivalCount} from '../game/exhibition.mjs?v=183';
import {matchView} from './club.mjs?v=183';

// The same navigation set is used on both sides of the mobile breakpoint.
// Menus never derive an answer from a live dart. Only committed scores appear.
export function confirmAction({title,detail,action,accept,safe='Cancel',danger=false,mode='At the oche'}){
  if(document.getElementById('club-question'))return;
  const dialog=document.createElement('dialog');
  dialog.id='club-question';
  dialog.setAttribute('aria-labelledby','club-question-title');
  dialog.setAttribute('aria-describedby','club-question-detail');
  dialog.innerHTML=`<form method="dialog">
    <small></small><h2 id="club-question-title"></h2>
    <p id="club-question-detail"></p>
    <div><button value="no" autofocus data-pause="stay"></button>
    <button value="yes" data-pause="leave"></button></div>
  </form>`;
  dialog.toggleAttribute('data-danger',danger);
  dialog.querySelector('small').textContent=mode;
  dialog.querySelector('h2').textContent=title;
  dialog.querySelector('p').textContent=detail;
  dialog.querySelector('[value=no]').textContent=safe;
  dialog.querySelector('[value=yes]').textContent=action;
  dialog.addEventListener('close',()=>{
    dialog.remove();
    if(dialog.returnValue==='yes')accept();
  },{once:true});
  document.body.append(dialog);
  dialog.showModal();
}

const blocked=state=>state.stage==='LEVEL_9'||state.stage==='CALIBRATION'||state.stage==='LEVEL_4'&&state.challenge?.darts?.length
  ||state.g44Exam?.active||state.challenge?.isG44Exam||state.inTrial||state.dailyRun||state.chalkerMatch||state.extraChallenge||state.spectator.active;
export function canSkip(state){
  return !blocked(state)&&!state.busy;
}

const input='button:not(:disabled),a[href],input:not(:disabled),select,[tabindex="0"],summary';
const byId=id=>document.getElementById(id);
const displayed=el=>!el.hidden&&el.getClientRects().length;
const card='.stage-card[data-stage],.rival-wall-card[data-rival],.arcade-card[data-arcade],.stage-card[data-careerchalk]';

export function createPause(){
  const el=byId('drawer-backdrop'),list=byId('drawer-body'),scene=byId('pause-scene');
  const buttons=[...el.querySelectorAll('.dm-tab')];
  let opener;
  let returnPoint=null;
  const restore=byId('drawer-close');

  function open({state,stage,rival,testing,gettingStarted,saved}){
    opener=document.activeElement;
    const m=state.match501,duel=state.stage==='LEVEL_9'&&!state.spectator.active&&!state.chalkerMatch&&m&&!m.finished;
    const label=duel?m.event?.title||(rival.signature?'Showtime':'Match Night'):state.extraChallenge?.meta?.title||(
      state.dailyRun?'Daily challenge':state.chalkerMatch?'Chalker shift':state.spectator.active?'Spectator':gettingStarted?'Skill check':'Darts Academy');
    const heading=duel?'You v '+rival.short:stage?.[1]||label;
    const sub=duel?m.festival?'Points on the board':m.doubleIn?'Double in · Double out':state.matchFormat==='bo3'?'Best of three · Leg '+m.legNum:'Double out':
      state.inTrial?'Pub Trial':testing?'Test in progress':stage?.[2]||'Pick up where you left off.';
    scene.classList.toggle('is-match',!!duel);
    scene.querySelector('.pause-mode').textContent=label;
    scene.querySelector('h2').textContent=heading;
    scene.querySelector('.pause-rule').textContent=sub;
    const score=scene.querySelector('.pause-points');
    score.hidden=!duel;
    const strip=byId('pause-strip');
    strip.hidden=!duel;
    strip.textContent='';
    if(duel){
      // The bot's visit is simulated before it throws. Use exactly
      // the numbers already visible on TV, even on the first flight.
      const ch=state.challenge;
      const view=ch?.kind==='match501'?matchView(ch,m,rival,state.matchFormat):null;
      score.firstElementChild.textContent=view?.home??m.playerScore;
      score.lastElementChild.textContent=view?.awayScore??m.rivalScore;
      strip.textContent='You '+score.firstElementChild.textContent+'  ·  '+rival.short+' '+score.lastElementChild.textContent;
      scene.querySelector('img').src=rival.portrait;
    }else scene.querySelector('img').removeAttribute('src');
    scene.querySelector('.pause-saved').textContent=duel&&saved?'Leg saved on this device':'';
    byId('drawer-next-btn').hidden=!canSkip(state);
    byId('drawer-rules-btn').hidden=!!testing;
    byId('drawer-pace-btn').hidden=!!testing;
    restore.focus({preventScroll:true});
  }

  function close(){
    if(opener?.isConnected&&opener!==document.body&&displayed(opener))opener.focus({preventScroll:true});
    opener=null;
  }

  function sync(tab){
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mhub===tab));
    byId('drawer-howto-btn').setAttribute('aria-pressed',String(tab==='howto'));
    list.dataset.panel=tab;
  }

  // Preserve controller focus if a settings change replaces a whole row.
  list.addEventListener('focusin',e=>{
    const b=e.target.closest('button,select,[role=button],summary');
    returnPoint=b?{panel:list.dataset.panel,index:[...list.querySelectorAll(input)].indexOf(b)}:null;
  });
  el.addEventListener('focusin',e=>{if(!list.contains(e.target))returnPoint=null;});
  function content(){
    for(const node of list.querySelectorAll(card)){
      if(node.tagName==='BUTTON')continue;
      node.tabIndex=0;
      node.setAttribute('role','button');
    }
    if(!returnPoint||!el.classList.contains('open'))return;
    const point=returnPoint;
    returnPoint=null;
    if(point.panel===list.dataset.panel&&document.activeElement===document.body)
      list.querySelectorAll(input)[point.index]?.focus({preventScroll:true});
  }
  el.addEventListener('keydown',e=>{
    const act=e.target.closest('[role=button]');
    if(act&&[' ','Enter'].includes(e.key)){
      e.preventDefault();if(!e.repeat)act.click();return;
    }
    if(e.key==='Tab'){
      const set=[...el.querySelectorAll(input)].filter(displayed);
      const at=set.indexOf(document.activeElement);
      if(e.shiftKey?at<=0:at===set.length-1||at<0){
        e.preventDefault();set[e.shiftKey?set.length-1:0]?.focus();
      }
    }
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      const row=e.target.matches('[data-settings-group]')?[...list.querySelectorAll('[data-settings-group]')]:buttons;
      const at=row.indexOf(e.target);
      if(at<0)return;
      e.preventDefault();
      row[(at+row.length+(e.key==='ArrowLeft'?-1:1))%row.length].focus();
    }
  });
  return {open,close,sync,content};
}

// Teaching copy describes the live controls, including flick release,
// rather than sending every player through an instruction manual.
export function throwTip(mode,touch,flick){
  const pick=touch?'Tap a bed. ':'Click a bed. ';
  if(mode==='scatter')return (touch?'Tap':'Click')+' a bed to throw instantly. The dart can drift either side of the wire.';
  if(mode==='2beat'||mode==='3beat'){
    const order=mode==='2beat'?'line, then height':'focus, then line, then height';
    return pick+(touch?'Tap':'Click or press Space')+' on green for '+order+'.';
  }
  if(flick)return pick+'Pull down on the pad, flick straight up and lift at your starting height.';
  return pick+(touch?'On the pad, pull to Pause. Lift on green.':'Pull down to Pause or hold Space. Release on green.');
}

export function controls(state,{touch,example,stars,pace,live,shot,family=true}){
  const tab=(name,line)=>`<details name="game-help"><summary>${name}</summary>${line}</details>`;
  const select=touch?'Press and slide across the board to check the bed. Lift to select it. Slide off to cancel.':
    'Move the pointer over a bed to check it. Click to select it.';
  const keys=`<dl>${[
    ...(state.aimMode==='oche'?[
      ['Space','Hold for a timed throw, even with Flick on. Release on green.'],
      ['← →','Steer while holding Space.'],
      ['Q / E','Move left or right while aiming, before the draw.']
    ]:state.aimMode==='scatter'?[]:[['Space','Stop each marker on green.']]),
    ...(state.useAimGauge?[['P','Plan the first dart in a match. Press again to use a saved plan on your turn.']]:[]),
    ['Esc','Cancel aim, close a panel or open the game menu.'],
    ...(live?.auto?[]:[
      ['Enter','Call the number you typed.'],
      ['Tab','Use the pair or subtraction helper when offered.']
    ]),
    ['S','Take a breath when your hand shakes.'],
    ...(family?[['V','Call Bev when a banked visit is available.']]:[]),
    ['H / R','Use a cue or see the rules.'],
    ['L / N','Open the ledger or skip an eligible practice question.']
  ].map(([key,action])=>`<dt>${key}</dt><dd>${action}</dd>`).join('')}</dl>`;
  const call=live?.auto?'':callInstructions({...state,isTouch:touch});
  return `<section class="pause-help">
    <article class="pause-fixture">
      <small>${touch?'Touch controls':'Mouse &amp; keyboard'}</small>
      <h3>${live?live.title+' · '+live.series:'At the board'}</h3>
      <p>${live?live.goal:select+' Some lessons just ask you to find a bed.'}</p>
      <p><b>Throw</b> ${shot}</p>
      <p><b>${live?.marking||'Call'}</b> ${live?.call||''} ${call}</p>
      <button class="seg-btn" id="ht-controls" type="button" aria-haspopup="dialog">Touch, keys &amp; controller ›</button>
      ${example?'<button class="seg-btn" id="pause-example">Show me a worked example ›</button>':''}
    </article>
    ${live?.special?tab(live.title+' scoring',live.steps.map(([,title,line])=>`<p><b>${title}</b> ${line}</p>`).join('')):`
    ${tab('Count the visit and what’s left',`<p>A visit is up to three darts. S means single, D double and T treble. The outer bull scores 25 and the centre scores 50.</p>
      <p>Once scoring, T19, S3 and S20 make 80. Add 57 and 3, then 20. Starting on 120, that leaves 40.</p>
      ${!live||live.doubleIn?'<p>In Double In, scoring starts with the first double or bull. That dart counts. Any earlier singles or trebles score zero.</p>':''}`)}
    ${tab('Win a leg and spot a bust',`<p>Reach exactly zero on a double or the centre bull. From 68, T20 leaves D4. If you hit a single 20, try S16 then D16.</p>
      <p>Going below zero, leaving one or reaching zero on a single or treble ends the visit. Score zero for the visit and put the score back to where it started.</p>`)}`}
    ${tab('Set up a throw',`${live?`<p>${select}</p>`:''}
      ${state.useAimGauge?`<p>Use <b>Plan</b> before your first dart in a match. Choose an opener and think through the single. You can save it while your rival throws. A marking question always comes first.</p>`:''}
      ${state.aimMode==='oche'?`<p>If a flight hides your target, use <b>Move</b> before you draw. Try a step left or right and look for daylight. You can also switch beds or <b>Step back</b> and start again with the same dart.</p>`:''}
      <p>Float buys you time but spreads the group. Drive gives you a tighter group with a shorter release window. Classic is in between.</p>
      <p>Use Throw Lab from Home to try all three without starting a match. You can change throwing hand and release in the player locker.</p>`)}
    ${tab('Academy stars and trials',`<p>Collect the stamps or fill the eight pips shown for your current level. The trial tests you without hints. Open the Academy map to see its requirements.</p>
      <p>Relaxed earns one star, League two, Pro three. Auto uses your current pace. Two chalker shifts count too, with ${stars} stars across the Academy. Your current pace is worth ${pace}.</p>
      <p>Already play darts? Take the skill check. Free Roam in Options opens the whole Academy without changing the stars you earned.</p>`)}
    ${tab(family?'Flow and Bev in the Bank':'Flow',`<p>Clean, quick calls build Flow. As Flow rises, the green window gets more forgiving. A mistake can cost you some Flow.</p>
      ${family?'<p>Reach 100% to bank a hand from Bev. Hold up to three. When Call Bev appears on a pressure double, use one for steadier aim.</p>':''}`)}
    ${tab('Choose a competition',`<p><b>Match Night</b> has five pub regulars. Beat them in the Academy to unlock their dart sets. Use All ${rivalCount} players to book a friendly against the whole field.</p>
      <p><b>Club Nights</b> has deciding legs, a knockout and a league. <b>Showtime</b> has the eight-player Cup and ${CAST.length} pressure legs. Watch a finish on the poster or choose a rival from <b>All ${rivalCount} players</b>. Tap the score in the film to study each landing, then play from that score. Any legal route counts.</p>
      <p>Choose <b>World Tour</b> to play a season. Each event explains its scoring before you throw. Choose <b>Last Orders</b> for quick two-dart finishes.</p>`)}
    ${touch?'':tab('Keyboard shortcuts',keys)}
  </section>`;
}
