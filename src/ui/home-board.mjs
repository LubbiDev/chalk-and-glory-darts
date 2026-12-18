import {scoreEditor} from '../game/score-entry.mjs?v=183';
import {startPaces,recordPace} from '../game/pace-trial.mjs?v=183';
import {paceSetup,paceCard,paceReadout,plotPaces} from './pace-trial.mjs?v=183';
import { canFinish } from '../game/academy.mjs?v=183';
import { headshot } from './portraits.mjs?v=183';
import { plotVisit } from './group.mjs?v=183';
import { bedValue, getRealOcheAdvice } from '../engine.mjs?v=183';
import { startFreeThrow, landFreeThrow, freeThrowHint, normaliseFinish, nextFinish } from '../game/free-throw.mjs?v=183';
import { goalLabel,methodLabel } from '../game/coach-tape.mjs?v=183';
import { addTempo } from '../game/tempo.mjs?v=183';
import { startChase, landChase, chaseResult, chaseAim, chaseBeds } from '../game/chase.mjs?v=183';
import { chaseSetup, chaseScores, tempoCard, illustrateChase, targetName } from './chase-phone.mjs?v=183';
import { soloNote, livePracticeCue, spreadMiss } from '../game/range.mjs?v=183';
import { startPairs, landPairs, pairRoutes } from '../game/black-white.mjs?v=183';
import { startHomeMatch, landHomeMatch, markPractice } from '../game/home-mark.mjs?v=183';
import { homeBotDart } from '../game/home-bot.mjs?v=183';
import { readHomeGame, writeHomeGame, clearHomeGame } from '../game/home-save.mjs?v=183';
import { shell, library, instructions, rules, gameName, phoneButton as button, opponents, bedName, marking, keyScreen } from './practice-phone.mjs?v=183';

import { createDrillDesk } from './drill-desk.mjs?v=183';
import { rivalCaption, verdict } from './drill-phone.mjs?v=183';

const race = id => id==='pairs';
const duel = id => race(id)||id==='301';
const checkout = id => id==='finish'||id==='ladder';
const sameControls=(shot,pad,flick)=>pad?
  ['Stick','Button'].includes(shot.input):flick?shot.input==='Flick':
  ['Space','Timed'].includes(shot.input);
function initial(mode,config){
  if(mode==='chase'||mode==='coach')return startFreeThrow('free');
  if(mode==='pairs')return startPairs(config.colour);
  if(mode==='301')return startHomeMatch();
  return startFreeThrow(mode,config);
}
function result(mode,s){
  const p=s.winner;
  if(p==null)return '';
  if(mode==='301')return 'Double out · '+s.attempts[p]+' darts';
  return 'All ten pairs · '+s.attempts[p]+' darts';
}
const modeLabel = (mode,s) => mode==='library'?s.card.title:mode==='finish'?'Finish '+s.score:mode==='ladder'?'Ladder '+s.score:gameName(mode);
function pairAim(s){
  if(s.spare)return s.target+' again to steal the throw';
  if(s.target[0]==='D')return 'Hit '+s.target+' to bank this pair';
  if(s.left===1)return 'Aim at '+s.target+' again · repeat pair next visit';
  return 'Hit '+s.target+', then '+pairRoutes[s.colours[s.player]][s.progress[s.player]+1];
}
const beds = visit => visit.map(bedName).join(' · ');
function recap(mode,last){
  if(!last)return '';
  if(mode==='pairs'){
    if(last.stolen)return 'Throw stolen! Next up · '+last.nextTarget;
    if(last.won)return 'Ten pairs! Game shot.';
    if(last.pair||last.spare)return 'Pair won · '+last.target;
    if(last.ended)return last.target[0]==='D'?'Double missed · repeat pair':'Repeat the pair next turn';
    return bedName(last.hit)+(last.accurate?' ✓':'');
  }
  if(mode==='clock')return last.won?'D20 · Clock complete!':
    bedName(last.hit)+(last.accurate?' ✓ · Next ':' · Try ')+last.nextTarget;
  if(last.bust)return 'Bust · '+(mode==='ladder'?'next up '+last.nextScore:'back to '+(last.score??last.from));
  if(last.won)return 'Game shot · '+(last.score??last.from);
  return last.ended?beds(last.visit)+' = '+last.total:bedName(last.hit)+' · '+last.points+' scored';
}

// Neither the phone nor a delayed bot owns the game's main loop. Only an
// actual board arrival advances the session. A reply is cancelled on exit.
export function createHomeBoard({root,panel,guard,launch,prepare,render,controls,currentAim,sight,texture,onCoach,clearCoach,hasCoach}){
  let mode='free',s=null,phase='off',timer=0,epoch=0,screen='',chosen='',entry='',hint='',review=null;
  let config={id:'steady_eddie',form:'starter',two:false,colour:'black',score:40,mark:false};
  let draft,prior=[],hits=[],d1Attempts=0,lastShot=null,turnLimit=3,marks=0,correct=0,errors=0,checkpoint=null;
  const scoreInput=scoreEditor();
  let ledger='',savedOK=true;
  let rhythm=[],chase=null,chaseBed='S20',guided=null,freeTarget='';
  let trial=null,pair=2,preference='',returnSpot=null;
  const canCoach=()=>['free','chase','coach'].includes(mode)&&!!s&&!['bot','entry','confirmed'].includes(phase);
  const seen=()=>canCoach()&&hasCoach();
  function watch(){
    if(!canCoach())return;
    hide();
    onCoach(guided,chase&&phase!=='result'?'Starting a new practice ends this chase.':'');
  }
  const canChase=()=>!!s&&!['entry','bot','confirmed'].includes(phase);
  const find=q=>root.querySelector(q);
  const move=find('.lab-acts');
  find('[data-lab=settings]').insertAdjacentHTML('beforebegin',button('games','Games','class="games-open" hidden aria-haspopup="dialog"'));
  move.insertAdjacentHTML('beforeend',button('assist-line','Hint','hidden')+button('scores','Scores','class="home-score" hidden aria-haspopup="dialog"'));
  const header=document.createElement('div');
  header.className='home-ledger';
  header.hidden=true;
  find('.lab-menu').after(header);
  // The existing phone announces the same visit, so this is a visual echo.
  const card=document.createElement('div');
  card.className='hp-rival';
  card.setAttribute('aria-hidden','true');
  card.hidden=true;
  document.body.append(card);
  const course=()=>mode==='library'&&s?s:null;
  const against=()=>duel(mode)||!!course()?.card.partner;
  function showRival(){
    const live=phase==='bot',last=s.last;
    const recap=(phase==='pause'||phase==='result')&&last?.player===1;
    card.hidden=!against()||config.two||!(live||recap);
    if(card.hidden)return;
    if(card.dataset.id!==config.id){
      const rv=opponents.find(p=>p.id===config.id);
      card.dataset.id=config.id;
      card.innerHTML=headshot(rv)+'<strong></strong><small></small><span><b></b><b></b><b></b></span>';
      card.querySelector('strong').textContent=rv.name;
    }
    // Only a board arrival can fill a slot. Keep dart three on the handover.
    const visit=live?s.visit:last.visit;
    card.toggleAttribute('data-live',live);
    card.querySelector('small').textContent=live?'Throwing':course()?rivalCaption(s):
      last.bust?'Bust':last.won?'Won':last.stolen?'Stolen':
      race(mode)?last.pair||last.spare?'Pair':'Visit':'Visit '+last.total;
    card.querySelectorAll('b').forEach((slot,i)=>{
      slot.textContent=visit[i]||(live?'':'–');
      slot.toggleAttribute('data-next',live&&visit.length===i);
    });
  }
  const playerName = id => config.two?'Player '+(id+1):id===0?'You':opponents.find(rv=>rv.id===config.id)?.short||'Rival';
  const opponent = () => against()&&!config.two&&s.player===1&&s.winner==null&&!s.view?.outcome;
  const desk=createDrillDesk({
    root,panel,show:screenOf,screen:()=>screen,current:course,setup:()=>config,playerName,
    start:(session,cfg)=>start('library',cfg,{session}),
    square:next=>{++epoch;clearTimeout(timer);s=next;hide();resetTurn()},
    expired:next=>{
      // Clear an unfinished pull. No dart should land after the buzzer.
      ++epoch;clearTimeout(timer);s=next;phase='result';turnLimit=0;
      prepare('T20',null,false);render();later(350,stats);
    }
  });
  const fresh = () => {
    if(s.winner!=null)return 'Game over';
    if(mode==='pairs')return pairAim(s);
    if(mode==='clock')return 'Hit '+s.target+' · '+s.progress+'/20 doubles';
    if(checkout(mode))return s.canFinish?'Finish on a double or red bull':
      'No finish. Practise the setup, then retry.';
    if(mode==='301')return canFinish(s.scores[s.player],s.left)?'Double or red bull to win':
      s.scores[s.player]>170?'Score to leave a finish.':'No out in hand. Set up the next visit.';
    return '';
  };
  function update({current,cancelled,flick,touch,pad,landed,cue}){
    if(!s)return;
    const lead=find('.lab-live span'),note=find('.lab-live b'),last=s.last;
    const ready=phase==='ready'&&landed,isTurn=phase==='pause',busy=!landed||phase==='bot'||phase==='confirmed';
    const pending=phase==='entry';
    const handover=last&&(isTurn||pending||phase==='confirmed');
    const label=handover&&mode==='ladder'?'Ladder '+last.score:modeLabel(mode,s);
    const throwing=handover?last.player:s.winner??s.player;
    const set=(id,hidden,text)=>{
      const b=find('[data-home="'+id+'"]');
      b.hidden=hidden;
      b.disabled=busy;
      if(text)b.textContent=text;
    };
    const who=against()?playerName(throwing):'';
    for(const btn of move.querySelectorAll('[data-lab]'))btn.hidden=true;
    const againButton=find('[data-lab=again]');
    againButton.hidden=!cancelled||!ready;
    againButton.disabled=busy;
    againButton.textContent='Re-aim';
    const aim=find('[data-lab=aim]');
    aim.value=current;aim.disabled=!ready||!!chase||!!guided||!!trial;
    find('.lab-menu label').hidden=false;
    find('.lab-menu strong').textContent=label;
    find('.lab-menu small').textContent=course()?phase==='result'?'Result':
      against()?who+(handover?' · visit':' to throw'):'Visit '+s.ctx.turn:
      phase==='result'?'Game shot':race(mode)?
      'Round '+(handover?last.round:s.round)+' · '+s.colours[throwing]:
      duel(mode)?who+(handover?' · visit':' to throw'):'Home board';
    find('[data-lab=settings]').disabled=busy||pending;
    find('[data-lab=spread]').hidden=true;
    find('[data-lab=help]').hidden=true;
    set('games',false,!course()&&!duel(mode)&&checkpoint?'Resume…':'Games');
    root.classList.toggle('with-drill',!!course());
    root.classList.toggle('with-coach',!!guided);
    root.classList.toggle('with-pace',!!trial);
    if(trial){
      const read=paceReadout(trial,{landed,cancelled,pad,phase});
      if(ledger!==read.ledger){ledger=read.ledger;header.innerHTML=ledger;}
      lead.textContent=read.title;note.textContent=read.note;
      set('scores',false,phase==='result'?'Results':'Pace card');
      set('assist-line',true);
      root.dataset.phonePhase=phase;
      root.classList.remove('with-rival','chalk-own');
      card.hidden=true;
      return;
    }
    if(guided){
      const {score,review:r}=guided;
      const done=score.complete;
      find('.lab-menu small').textContent=done?'Review ready':methodLabel(r)+' · '+r.target;
      const digits='<span>'+goalLabel(r)+' <b>'+score.achieved+'/'+r.goal.need+'</b></span><span>Thrown <b>'+score.count+'/'+r.darts+'</b></span>';
      if(ledger!==digits){ledger=digits;header.innerHTML=ledger;}
      lead.textContent=done?(score.met?'Goal reached':'Practice complete')+' · '+r.target:
        cue?(cue.skipped?'Dart set aside · '+r.target:r.target+' · To count in this set'):
        r.target+' · '+goalLabel(r)+' '+score.achieved+'/'+r.goal.need+' · Thrown '+score.count+'/'+r.darts;
      note.textContent=!landed?'In flight…':cancelled?'Dart kept. Re-aim when ready.':
        done?'Open Review to compare.':cue?cue.line:
        isTurn?'Collect your darts · '+score.remaining+' to go':
        r.tip;
      set('scores',false,'Review');
      set('assist-line',!ready||cancelled,'How to');
      root.dataset.phonePhase=phase;
      root.classList.remove('with-rival','chalk-own');
      card.hidden=true;
      return;
    }
    if(chase){
      const q=chaseResult(chase),first=q.count<3;
      const title=first?'Visit 1 of 2':isTurn?'Collect your darts':'Visit 2 of 2';
      find('.lab-menu small').textContent=q.result?'Result':title;
      const digits='<span>First <b>'+q.first.hits+'/3</b></span><span>Chase <b>'+(first?'Next':q.second.hits+'/3')+'</b></span>';
      if(ledger!==digits){ledger=digits;header.innerHTML=ledger;}
      const hitText=n=>n+(n===1?' hit':' hits');
      lead.textContent=q.result?targetName(q.target)+' · '+q.total+'/6 hits':
        first?'First visit · '+hitText(q.first.hits):
        isTurn?'First visit · '+hitText(q.first.hits):'Chase '+q.second.hits+' · First '+q.first.hits;
      const tip=lastShot?.coach&&sameControls(lastShot,pad,flick)?livePracticeCue(lastShot,lastShot.coach.tip):'';
      note.textContent=!landed?'In flight…':cancelled?(pad?'Dart kept. Press A / × to re-aim.':'Dart kept. Re-aim to continue.'):
        !q.count?'Hit '+targetName(q.target).toLowerCase()+' as often as you can.':
        isTurn&&q.first.nearest!==null?'Closest miss · '+q.first.nearest.toFixed(1)+' mm':
        ready&&tip&&q.count%3!==0?bedName(lastShot.hit)+' · '+tip:chaseAim(q);
      set('scores',false,q.result?'Result':'Scores');
      set('assist-line',!ready||cancelled,seen()?'Coach':'How to');
      root.dataset.phonePhase=phase;
      root.classList.remove('with-rival','chalk-own');
      card.hidden=true;
      return;
    }
    if(course()){
      readout({ready,isTurn,busy,landed,set,lead,note,cancelled,who});
      return;
    }
    set('scores',false,pending?'Enter score':phase==='result'?'Result':'Scores');
    set('assist-line',!ready||cancelled,race(mode)?'Rules':checkout(mode)||mode==='301'?
      hint?hint.more?'More':'Hide':'Hint':seen()?'Coach':'How to');
    const info=duel(mode)?[0,1].map(i=>{
      const active=i===throwing;
      const value=race(mode)?Math.floor(s.progress[i]/2)+'/10':pending&&i===last.player?last.from:s.scores[i];
      const extra=race(mode)?'<i class="hp-chip '+s.colours[i]+'"></i>':'';
      return '<span'+(active?' data-up':'')+'><span class="hp-seat">'+extra+playerName(i)+'</span><b>'+value+'</b></span>';
    }).join(''):'<span>Darts <b>'+s.attempts+'</b></span><span>'+(checkout(mode)?'Outs <b>'+s.wins:mode==='clock'?'Laps <b>'+s.wins:'Hits <b>'+s.hits)+'</b></span>';
    if(ledger!==info){ledger=info;header.innerHTML=info;}
    if(pending){
      lead.textContent='Mark the visit · '+beds(last.visit);
      note.textContent=pad?'Press Menu or Options to enter the score.':'Open Enter score to continue.';
    }else if(phase==='result'){
      lead.textContent=playerName(s.winner)+' won';
      note.textContent=result(mode,s);
    }else if(isTurn){
      lead.textContent=last.player!=null?playerName(last.player)+' · '+beds(last.visit):label;
      note.textContent=recap(mode,last);
      if(mode==='301'&&!last.bust)note.textContent=last.total+' scored · '+last.remaining+' left';
    }else if(opponent()){
      lead.textContent=who+' · '+(race(mode)?bedName(s.target):s.scores[1]+' left');
      note.textContent=s.spare&&mode==='pairs'?'One more to steal the throw':s.visit.length?beds(s.visit):'At the oche…';
    }else if(mode==='free'){
      lead.textContent='Free Throw · '+(s.visit.length+1)+'/3 · '+current;
      note.textContent=!landed?'In flight…':last&&last.ended?recap(mode,last):
        last?beds(last.visit)+(config.mark?'':' = '+last.total):
        flick?'Pull down, flick up and lift where you started.':pad?'Pull back, then push through.':touch?'Press on green. Pull ↓. Lift on green.':'Press on green, pull ↓, lift on green. Or use Space.';
      if(landed&&!cancelled&&last&&lastShot?.coach&&current===lastShot.aim&&sameControls(lastShot,pad,flick)){
        lead.textContent=bedName(lastShot.aim)+' → '+bedName(lastShot.hit)+(config.mark?'':' · '+last.total+' total');
        note.textContent=livePracticeCue(lastShot);
      }
    }else{
      const left=s.left===1?'1 dart':s.left+' darts';
      const score=mode==='301'?s.scores[s.player]:s.remaining;
      const previous=last&&!last.ended?bedName(last.hit):'';
      const details=score?[who,previous,score+' left',left]:
        [who||label,race(mode)?previous||s.colours[s.player]:'',left];
      lead.textContent=details.filter(Boolean).join(' · ');
      note.textContent=hint?hint.text:fresh();
      if(!hint&&last&&!last.ended&&mode==='clock')note.textContent=recap(mode,last);
      if(!hint&&last?.ended&&last.stolen)note.textContent='Stolen turn · '+fresh();
      if(!hint&&last?.ended&&mode==='clock'&&last.won)note.textContent='Clock complete! D1 starts a new lap.';
    }
    if(cancelled&&ready)note.textContent='Dart kept. Choose a bed or Re-aim.';
    showRival();
    root.dataset.phonePhase=phase;
    root.classList.toggle('with-rival',duel(mode));
    root.classList.toggle('chalk-own',config.mark&&!race(mode));
  }
  function readout({ready,isTurn,landed,set,lead,note,cancelled,who}){
    const {view,last,ctx}=s;
    const finished=!!view.outcome;
    const caption=view.grid?'Grid':view.golf?'Card':view.cricket?'Marks':'Scores';
    set('scores',false,finished?'Result':caption);
    set('assist-line',!ready||cancelled,view.remaining&&!view.noSetup?hint?hint.more?'More':'Hide':'Hint':'Rules');
    const stats=view.stats.map(([label,n],i)=>{
      const slot=label==='P1'||label==='P2';
      return '<span'+(slot&&i===view.player?' data-up':'')+'><span class="hp-seat">'+
        (slot?playerName(i):label)+'</span><b>'+n+'</b></span>';
    }).join('');
    const time=s.limit?'<span class="db-timer"><b data-db-clock>'+desk.clock(s)+'</b></span>':'';
    const info=stats+time;
    if(ledger!==info){ledger=info;header.innerHTML=info}
    const previous=last&&!last.ended?bedName(last.hit)+' · ':'';
    if(finished){
      lead.textContent=verdict(s,playerName);
      note.textContent=view.result;
    }else if(isTurn&&last){
      lead.textContent=(against()?playerName(last.player)+' · ':'')+beds(last.visit);
      note.textContent=last.notice||view.lead;
    }else{
      lead.textContent=(against()?who+' · ':previous)+view.lead;
      note.textContent=hint?hint.text:view.cue;
      if(cancelled&&ready)note.textContent='Dart kept. Choose a bed or Re-aim.';
      if(!landed)note.textContent='In flight…';
    }
    showRival();
    root.dataset.phonePhase=phase;
    root.classList.toggle('with-rival',against());
    root.classList.remove('chalk-own');
    desk.onReadout(ready);
  }
  function screenOf(view,content){
    screen=view;
    panel.classList.add('practice-phone');
    panel.setAttribute('aria-label','Practice phone · '+(view==='challenge'?'Chase your three':view==='choose'?gameName(chosen):view==='games'?'Practice games':view==='rules'?'Blacks & Whites':view.startsWith('db-')?'Practice library':modeLabel(mode,s)));
    panel.innerHTML=content;
    if(view.startsWith('db-')||view==='pace-setup')panel.setAttribute('aria-label','Practice phone · '+panel.querySelector('h2').textContent);
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
    const focus=panel.querySelector('.hp-resume,.hp-submit,.hp-go,[data-home^=pick-]');
    const visible=focus&&focus.getBoundingClientRect().bottom<=panel.getBoundingClientRect().bottom;
    const first=visible?focus:panel.querySelector('.hp-face button:not(header *)');
    first?.focus({preventScroll:true});
  }
  function hide(){
    screen='';
    panel.classList.remove('practice-phone');
    panel.setAttribute('aria-label','Throw Lab controls');
    if(panel.open)panel.close();
  }
  function later(ms,task){
    clearTimeout(timer);
    const ticket=epoch;
    const attempt=()=>{
      if(epoch!==ticket||!s)return;
      if(document.hidden||document.querySelector('dialog[open]')){
        timer=setTimeout(attempt,110);return;
      }
      task();
    };
    timer=setTimeout(attempt,ms);
  }
  function stop(){
    ++epoch;
    clearTimeout(timer);
    desk.leave();
    trial=returnSpot=null;preference='';
    s=null;phase='off';screen='';hint='';review=null;chase=guided=null;rhythm=[];freeTarget='';
    card.hidden=true;
    header.hidden=true;
    for(const b of root.querySelectorAll('[data-home]'))b.hidden=true;
    delete root.dataset.phonePhase;
    root.classList.remove('home-board','with-rival','with-drill','with-coach','with-pace','chalk-own');
    root.setAttribute('aria-label','Throw Lab');
    if(panel.classList.contains('practice-phone'))hide();
  }
  function open(){
    ++epoch;
    // Keep the last good turn in memory if the browser refused storage.
    if(savedOK)checkpoint=readHomeGame();
    desk.enter();
    mode='free';config={...config,mark:false};chase=guided=null;rhythm=[];freeTarget='';
    s=initial(mode,config);phase='ready';hint='';
    prior=[];hits=[];marks=correct=errors=d1Attempts=0;lastShot=review=null;turnLimit=3;
    root.classList.add('home-board');
    root.setAttribute('aria-label','Free Throw');
    header.hidden=false;
  }
  function resetTurn(){
    prior=course()?s.visit.map(hit=>({hit,aim:hit})):[];hint='';turnLimit=s.left;
    phase=opponent()?'bot':'ready';
    const bed=trial?.target||guided?.review.target||chase?.target||freeTarget||s.target||lastShot?.aim||'T20';
    freeTarget='';
    prepare(bed,trial?.aim||returnSpot?.mark||guided?.mark||(against()||lastShot?.aim!==bed?null:lastShot?.aimedXY),!opponent());
    returnSpot=null;
    render();
    if(opponent())bot();
  }
  function start(next,cfg,saved=null){
    ++epoch;clearTimeout(timer);
    hide();
    if(next!=='library')desk.leave();
    mode=next;config={...cfg};s=saved?.session||initial(mode,config);
    trial=next==='pace'?saved.trial:null;
    preference='';returnSpot=saved?.returnSpot||null;
    rhythm=[];chase=next==='chase'?startChase(chaseBed):null;
    clearCoach();guided=next==='coach'?saved.guide:null;
    freeTarget=next==='free'?saved?.aim:'';
    if(duel(mode)&&!saved){clearHomeGame();checkpoint=null;savedOK=true;}
    prior=[];hits=saved?.hits||[];marks=correct=errors=d1Attempts=0;lastShot=review=null;
    resetTurn();
  }
  function bot(){
    if(!s||!opponent())return;
    const shot=homeBotDart({id:config.id,form:config.form,target:s.target||s.view?.close?.route[0]||null,
      remaining:s.view?.remaining??s.scores?.[1]??301,rivalScore:s.scores?.[0]??301,left:s.left,visit:course()?s.ctx.turn:race(mode)?s.round+s.steals[1]:s.visits[1]+1,
      prior,d1Attempts});
    const ticket=epoch;
    later(shot.delayMs,()=>{
      if(mode==='301'&&s.scores[1]===2)d1Attempts++;
      prior.push(shot);
      launch(shot,config.id,()=>{
        if(ticket===epoch&&s&&opponent())land(shot,true);
      });
    });
  }
  function endTurn(){
    if(duel(mode)){
      if(s.winner!=null){
        clearHomeGame();checkpoint=null;savedOK=true;
        phase='result';render();later(800,stats);
        return;
      }
      checkpoint={mode,config:{...config},session:s,hits:[...hits]};
      savedOK=writeHomeGame(checkpoint);
    }
    phase='pause';render();
    // Give the player time to see the hit. The next three require no tap.
    later(duel(mode)||s.last.won?1560:1040,resetTurn);
  }
  function land(shot,cpu=false,group=null,reading=null){
    if(!s||!(cpu?phase==='bot':phase==='ready'))return;
    hint='';
    const before=s.target;
    if(trial){
      if(cpu)return;
      const count=trial.darts.length;
      trial=recordPace(trial,shot,shot.controls);
      if(trial.darts.length>count)s=landFreeThrow(s,shot.hit,trial.target);
      // Use the regular board reset for every dart, including misses.
      // Keep the visit ordinal and give the previous impact time to read.
      const done=trial.darts.length===12;
      phase=done?'result':'pause';render();
      later(done?780:trial.darts.length%3?450:900,done?stats:resetTurn);
      return;
    }
    if(guided){
      if(cpu)return;
      lastShot=shot;guided.add(shot);
      s=landFreeThrow(s,shot.hit,guided.review.target);
      if(guided.score.complete){phase='result';render();later(940,watch);}
      else if(s.last.ended)endTurn();
      else render();
      return null;
    }
    if(chase){
      if(cpu)return;
      const next=landChase(chase,shot,reading);
      if(next===chase)return;
      chase=next;
      lastShot=shot;
      s=landFreeThrow(s,shot.hit,chase.target);
      if(chase.darts.length===6){
        phase='result';render();later(900,stats);
      }else if(s.last.ended)endTurn();
      else render();
      return null;
    }
    if(!cpu)lastShot=shot;
    if(!cpu&&mode==='free')rhythm=addTempo(rhythm,reading);
    if(group&&mode==='free')review=group;
    if(course()){
      s=desk.land(s,shot);
      if(s.view.outcome){
        phase='result';render();later(800,stats);
      }else if(s.last?.ended){
        phase='pause';render();later(against()||s.last.won?1650:1300,resetTurn);
      }else{
        render();
        if(cpu)bot();
        if(!cpu&&s.target&&(s.target!==before||shot.aim!==s.target))return s.target;
      }
      return null;
    }
    if(duel(mode))hits.push(shot.hit);
    if(mode==='pairs')s=landPairs(s,shot.hit);
    else if(mode==='301')s=landHomeMatch(s,shot.hit);
    else s=landFreeThrow(s,shot.hit,shot.aim);
    if(s.last.ended){
      if(!cpu&&config.mark&&!race(mode)){
        phase='entry';entry='';scoreInput.clear();errors=0;render();later(590,markVisit);
      }else endTurn();
    }else{
      render();
      if(cpu)bot();
      if(!cpu&&s.target&&before!==s.target)return s.target;
    }
    return null;
  }
  function markVisit(){
    if(phase!=='entry')return;
    const opening=mode==='301'?s.last.from:checkout(mode)?s.last.score:null;
    screenOf('entry',keyScreen(s.last.visit,mode==='301'?playerName(s.last.player):gameName(mode),opening,scoreInput.warning,false));
    panel.querySelector('output').textContent=entry||'–';
  }
  function submit(key){
    if(phase!=='entry'||screen!=='entry')return;
    const last=s.last;
    const output=panel.querySelector('output'),message=panel.querySelector('.hp-tip');
    if(key==='reveal'){
      errors++;
      message.textContent=last.visit.map(c=>bedName(c)+' = '+bedValue(c)).join(' · ');
    }else if(key==='enter'||key==='assist'){
      if(!entry&&key!=='assist'){message.textContent='Enter the points you scored first.';return;}
      const assisted=key==='assist';
      if(!assisted&&!scoreInput.ready(entry,null,last.visit.length)){
        message.textContent=scoreInput.warning;return;
      }
      const check=markPractice(mode,last,entry,assisted);
      if(check.ok){
        if(!errors&&key!=='assist')correct++;
        marks++;
        entry='';phase='confirmed';render();
        message.textContent=check.text;
        output.textContent=check.expected;
        panel.querySelectorAll('.hp-keys button,.hp-links button').forEach(b=>b.disabled=true);
        find('[data-home=scores]').disabled=true;
        const ticket=epoch;
        clearTimeout(timer);
        timer=setTimeout(()=>{
          if(s&&ticket===epoch){hide();endTurn();}
        },assisted||check.bust?1650:780);
        return;
      }
      errors++;
      message.textContent=check.text+' Try again.';
      entry='';
    }else if(key==='delete'||/^\d$/.test(key)){
      entry=scoreInput.edit(entry,key==='delete'?'⌫':key,null,last.visit.length);
      message.textContent=scoreInput.warning;
    }
    output.textContent=entry||'–';
  }
  function games(){
    if(phase==='entry'){markVisit();return;}
    const saved=!duel(mode)&&checkpoint;
    const go=saved?button('resume','Resume '+gameName(saved.mode)+' ›','class="hp-resume"'):'';
    const active=!!s.last&&phase!=='result';
    const body=library(mode,active&&!course(),desk.portal());
    screenOf('games',go?body.replace('</header>','</header>'+go):body);
  }
  function challenge(bed){
    if(!canChase())return;
    const active=!!s.last&&phase!=='result';
    const warning=!active?'':duel(mode)&&checkpoint?'Your saved game stays available in Games.':
      'Starting a challenge replaces this session.';
    const aim=currentAim?.();
    chaseBed=chaseBeds.includes(bed)?bed:chase?.target||(
      mode==='free'&&s.last&&chaseBeds.includes(aim)?aim:'S20');
    screenOf('challenge',chaseSetup(chaseBed,warning,screen==='games'?'games':''));
  }
  function comparePaces(){
    const target=trial?.target||currentAim();
    const warning=s.last&&phase!=='result'?'Starting a trial replaces this practice.':'';
    screenOf('pace-setup',paceSetup(chaseBeds.includes(target)?target:'T20',pair,warning,screen==='games'?'games':''));
  }
  function choose(id){
    chosen=id;
    draft={...config,score:mode===id&&s.score?s.score:config.score,mark:mode===id?config.mark:id==='301'};
    describe();
  }
  function describe(){
    const losingSave=!!checkpoint&&duel(chosen);
    const startingOver=!!s.last&&phase!=='result'&&(!duel(mode)||!checkpoint);
    screenOf('choose',instructions(chosen,draft,losingSave||startingOver));
  }
  function stats(){
    if(trial){
      if(phase==='result')clearTimeout(timer);
      screenOf('pace-card',paceCard(trial,preference));
      plotPaces(panel,trial,texture);
      return;
    }
    if(guided){if(phase==='result')clearTimeout(timer);watch();return;}
    if(course()){desk.scores(lastShot);return;}
    if(chase){
      const q=chaseResult(chase);
      screenOf('chase',chaseScores(q,lastShot,seen()));
      illustrateChase(panel,texture,q);
      return;
    }
    const last=s.last;
    if(phase==='entry'){markVisit();return;}
    const finished=s.winner!=null;
    const by=last?.player!=null?playerName(last.player)+' · ':'';
    const recapText=last&&(race(mode)||mode==='clock'||last.bust||last.won?recap(mode,last):
      last.total+(last.total===1?' point':' points'));
    const visit=last?by+beds(last.visit)+'<br>'+recapText:'No darts yet';
    const line=(title,value)=>'<div class="hp-count"><span>'+title+'</span><b>'+value+'</b></div>';
    let text='';
    if(finished)text+='<div class="hp-winner"><strong>'+playerName(s.winner)+' won</strong><small>'+result(mode,s)+'</small></div>';
    if(duel(mode)){
      for(let i=0;i<2;i++){
        const tag=race(mode)?' · '+s.colours[i]:'';
        const pairs=race(mode)?Math.floor(s.progress[i]/2):0;
        const value=!race(mode)?s.scores[i]+' left':pairs+(pairs===1?' pair':' pairs')+' · '+
          s.steals[i]+(s.steals[i]===1?' steal':' steals');
        text+=line(playerName(i)+tag,value);
      }
      if(race(mode))text+=button('rules','Rules & all ten pairs','class="hp-wide"');
      if(!finished&&checkpoint)text+='<p>'+(savedOK?'After each visit we save your place. Resume from Free Throw in this tab.':
        'Storage unavailable. You can resume here until this page reloads.')+'</p>';
    }else{
      text+=line('Darts thrown',s.attempts)+line('Hits on target',s.hits+' / '+s.aims);
      if(mode==='free')text+=line('Best visit',s.best);
      if(mode==='clock')text+=line('Doubles hit',s.progress+' / 20')+line('Clocks completed',s.wins);
      if(checkout(mode))text+=line('Checkouts',s.wins+' / '+s.visits)+line('Highest out',s.best);
    }
    text+='<p class="hp-stamp">'+visit+'</p>';
    if(lastShot&&!finished){
      const owner=duel(mode)&&config.two?playerName(last.player):'Your last throw';
      const tip=livePracticeCue(lastShot,mode==='free'?soloNote(lastShot,last.visit):lastShot.hit!==lastShot.aim?lastShot.note:'');
      const next=spreadMiss(lastShot)&&lastShot.coach?.tip;
      text+='<p><b>'+owner+'</b> · '+bedName(lastShot.aim)+' → '+bedName(lastShot.hit)+
        (tip?'<br>'+tip:'')+(next?'<br><b>Next throw</b> · '+next:'')+'</p>';
    }
    if(review){
      const spread=review.span==null?'Mean error':'Widest gap';
      text+='<div class="hp-group"><canvas width="420" height="420" role="img"></canvas><div>'+
        '<strong>Last complete visit</strong><p>'+review.verdict+'<br>'+spread+' '+(review.span??review.mean).toFixed(1)+' mm</p>'+
        '<small></small></div></div><p><b>Next three</b> · '+review.next.route.join(' → ')+'<br>'+review.next.tip+'</p>';
    }
    if(!race(mode)){
      if(marks)text+=line('Right first time',correct+' / '+marks);
      if(!finished)text+=marking(config);
    }
    if(finished)text+=button('rematch','Play again','class="hp-go"');
    else text+=button('close','Back to the board','class="hp-go"');
    if(mode==='free')text+=button('coach',seen()?'Watch my throw':'Meet your coach','class="hp-wide"')+button('pick-chase','Chase your three','class="hp-wide"')+tempoCard(rhythm);
    text+=button('games','Practice games','class="hp-wide"');
    screenOf('stats',shell(gameName(mode),text));
    if(review){
      const canvas=panel.querySelector('.hp-group canvas');
      const ctx=canvas.getContext('2d');
      ctx.translate(210,210);
      const mm=plotVisit(ctx,review.dots,false,22);
      const guide='Centre = your aim · Edge = '+mm+' mm';
      panel.querySelector('.hp-group small').textContent=guide;
      canvas.setAttribute('aria-label',review.verdict+'. '+guide);
    }
  }
  function onPhone(e){
    const b=e.target.closest('button[data-home]');
    if(!b||b.disabled||!s)return;
    const id=b.dataset.home;
    if(phase==='bot'||phase==='confirmed'||!guard())return;
    const native=panel.open;
    // Blurring a phone key drops focus on the page behind this dialog.
    // Keep a keyboard or pad selection for repeated digits. After a tap,
    // Enter on a connected keyboard should confirm the displayed total.
    if(native&&phase==='entry'&&id!=='close'){
      if(e.detail>0||!panel.contains(document.activeElement))
        panel.querySelector('.hp-submit').focus({preventScroll:true});
    }else b.blur();
    if(id==='close'){hide();return;}
    if(phase==='entry'){
      if(id.startsWith('key-'))submit(id.slice(4));
      else if(id==='reveal'||id==='assist')submit(id);
      else markVisit();
      return;
    }
    if(id==='coach'||!guided&&id==='assist-line'&&seen()){watch();return;}
    if(id==='reset-tempo'&&mode==='free'){rhythm=[];stats();return;}
    if(id==='pick-pace'){comparePaces();return;}
    if(id.startsWith('pace-pair-')&&screen==='pace-setup'){
      pair=+id.slice(-1);
      for(const el of panel.querySelectorAll('[data-home^=pace-pair-]'))el.setAttribute('aria-pressed',String(el===b));
      b.focus({preventScroll:true});return;
    }
    if(id==='pace-start'&&screen==='pace-setup'||id==='pace-swap'&&trial&&preference){
      const swap=id==='pace-swap',view=sight();
      const target=swap?trial.target:panel.querySelector('[data-pace-target]').value;
      const round=startPaces(target,swap?trial.pair:pair,swap?!trial.reverse:Math.random()<.5,trial?.side??view.position);
      round.returnSpot=trial?.returnSpot||{aim:currentAim(),side:view.position,mark:view.mark};
      start('pace',{...config,mark:false},{trial:round});return;
    }
    if(id.startsWith('pace-feel-')&&trial&&phase==='result'){
      preference=id.slice(10);stats();return;
    }
    if(id==='pace-free'&&trial){
      start('free',{...config,mark:false},{aim:trial.returnSpot.aim,returnSpot:trial.returnSpot});
      return;
    }
    if(id==='pick-chase'){challenge();return;}
    if(id==='free-aim'&&chase){start('free',{...config,mark:false});return;}
    if(id.startsWith('at-')&&chaseBeds.includes(id.slice(3))){
      if(screen!=='challenge'){challenge(id.slice(3));return;}
      chaseBed=id.slice(3);panel.querySelector('[data-chase-aim]').value=chaseBed;
      syncTarget();return;
    }
    if(id==='chase-start'&&(screen==='challenge'||screen==='chase')){
      if(screen==='chase')chaseBed=chase.target;
      start('chase',{...config,mark:false});return;
    }
    if(id==='games'){games();return;}
    if(id==='scores'){stats();return;}
    if((id.startsWith('db-')||screen.startsWith('db-'))&&desk.tap(id,b))return;
    if(id==='resume'&&checkpoint){start(checkpoint.mode,checkpoint.config,checkpoint);return;}
    if(id==='rematch'){start(mode,config);return;}
    if(id.startsWith('pick-')){choose(id==='pick-colours'?'pairs':id.slice(5));return;}
    if(id==='rules'||id==='assist-line'&&race(mode)){
      const back=screen==='choose'?'choose':screen==='stats'?'scores':'close';
      const setup=back==='choose';
      screenOf('rules',rules(setup?draft.colour:config.colour,back,setup?null:s.progress));return;
    }
    if(id==='assist-line'&&!native){
      if(course()&&(!s.view.remaining||s.view.noSetup)){desk.rules();return;}
      if(mode==='301'||checkout(mode)||course()){
        if(hint)hint=hint.more?{text:hint.more}:'';
        else if(course()&&s.view.close)hint={text:s.view.close.route.join(' → ')+' leaves '+s.view.close.leave+'.'};
        else if(course()&&s.view.bonusHint)hint={text:s.view.bonusHint.join(' → ')+' for 20 points.'};
        else{
          const score=mode==='301'?s.scores[s.player]:s.remaining;
          const possible=canFinish(score,s.left);
          const advice=mode==='301'||course()||!possible?getRealOcheAdvice(score,s.left):freeThrowHint(s);
          const routeText=r=>{
            if(!r?.length)return '';
            if(!possible){
              const leave=score-r.reduce((sum,c)=>sum+bedValue(c),0);
              return (mode==='301'||course()?'Set up · ':'Practise · ')+r.map(bedName).join(' → ')+' leaves '+leave;
            }
            return 'Try '+r.map(bedName).join(' → ');
          };
          hint={text:routeText(advice.route)||'Set up a double.',
            more:routeText(advice.alternate??advice.alts?.[0])};
        }
        render();
      }else controls();
      return;
    }
    if(id==='choose'){describe();return;}
    if(id==='own'||id==='auto'){
      const markingNow=screen==='stats'?config:draft;
      markingNow.mark=id==='own';
      // Change this switch in place. Redrawing the setup loses an edited
      // starting score, keyboard focus and the scroll position on a phone.
      for(const option of b.parentElement.querySelectorAll('[aria-pressed]'))
        option.setAttribute('aria-pressed',String(option===b));
      if(screen==='stats')render();
      b.focus({preventScroll:true});
      return;
    }
    if(screen!=='choose')return;
    if(id==='black'||id==='white'){draft.colour=id;describe();return;}
    if(id==='bot'||id==='two'){draft.two=id==='two';describe();return;}
    const field=panel.querySelector('[data-start-score]');
    if(field&&(['minus','plus'].includes(id)||id.startsWith('score-'))){
      draft.score=id.startsWith('score-')?Number(id.slice(6)):nextFinish(Number(field.value),id==='minus'?-1:1);
      field.value=draft.score;
      panel.querySelector('#hp-score-check').textContent='Take out '+draft.score+' on a double or red bull.';
      return;
    }
    if(id==='begin'){
      if(field){
        const n=Number(field.value),good=normaliseFinish(n);
        if(!/^\d{1,3}$/.test(field.value)||n!==good){
          panel.querySelector('#hp-score-check').textContent='Choose a possible finish from 2 to 170. Try '+good+'.';
          field.focus();field.select();return;
        }
        draft.score=good;
      }
      start(chosen,draft);
    }
  }
  root.addEventListener('click',onPhone);
  panel.addEventListener('click',onPhone);
  function syncTarget(){
    for(const btn of panel.querySelectorAll('[data-home^=at-]'))
      btn.setAttribute('aria-pressed',String(btn.dataset.home==='at-'+chaseBed));
    panel.querySelector('[data-home=chase-start]').textContent='Throw at '+targetName(chaseBed).toLowerCase();
  }
  panel.addEventListener('change',e=>{
    if(screen==='challenge'&&e.target.hasAttribute('data-chase-aim')&&chaseBeds.includes(e.target.value)){
      chaseBed=e.target.value;syncTarget();return;
    }
    const key=e.target.dataset.pref;
    if(s&&screen==='choose'&&(key==='form'||key==='id'))draft[key]=e.target.value;
  });
  panel.addEventListener('cancel',e=>{
    if(s&&screen==='entry'&&phase==='confirmed')e.preventDefault();
  });
  panel.addEventListener('close',()=>{
    if(!panel.open&&panel.classList.contains('practice-phone'))hide();
  });
  panel.addEventListener('keydown',e=>{
    if(!s||!panel.open||screen!=='entry'||phase!=='entry'||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Enter'&&e.target.closest('button:not(.hp-submit)'))return;
    const key=e.key==='Enter'?'enter':e.key==='Backspace'?'delete':e.key;
    if(!/^\d$/.test(key)&&key!=='enter'&&key!=='delete')return;
    e.preventDefault();e.stopPropagation();
    if(e.repeat)return;
    // A number typed after Show values should make Enter mark the visit.
    if(key!=='enter')panel.querySelector('.hp-submit').focus({preventScroll:true});
    submit(key);
  },true);
  return {open,stop,land,update,challenge,watch,comparePaces,
    guide:guide=>start('coach',{...config,mark:false},{guide}),
    free:aim=>start('free',{...config,mark:false},{aim}),
    exercise(plan){
      if(plan.id)desk.browse(plan.id,plan.variant);
      else if(plan.score){choose('finish');draft.score=plan.score;describe();}
      else if(plan.target)start('free',{...config,mark:false},{aim:plan.target});
    },
    stats,get trial(){return trial;},get spot(){return trial?.side??returnSpot?.side;},
    get canCoach(){return canCoach();},get guided(){return guided;},
    get chaseTarget(){return trial?.target||guided?.review.target||chase?.target;},get canChase(){return canChase();},browse:desk.browse,released:desk.released,get ready(){return phase==='ready';},get limit(){return turnLimit;}};
}
