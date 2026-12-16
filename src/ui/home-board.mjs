import { canFinish } from '../game/academy.mjs?v=152';
import { headshot } from './portraits.mjs?v=152';
import { plotVisit } from './group.mjs?v=152';
import { bedValue, getRealOcheAdvice } from '../engine.mjs?v=152';
import { startFreeThrow, landFreeThrow, freeThrowHint, normaliseFinish, nextFinish } from '../game/free-throw.mjs?v=152';
import { startPairs, landPairs, pairRoutes } from '../game/black-white.mjs?v=152';
import { startHomeMatch, landHomeMatch, markPractice } from '../game/home-mark.mjs?v=152';
import { homeBotDart } from '../game/home-bot.mjs?v=152';
import { readHomeGame, writeHomeGame, clearHomeGame } from '../game/home-save.mjs?v=152';
import { shell, library, instructions, rules, gameName, phoneButton as button, opponents, bedName, marking, keyScreen } from './practice-phone.mjs?v=152';

const race = id => id==='pairs';
const duel = id => race(id)||id==='301';
const checkout = id => id==='finish'||id==='ladder';
function initial(mode,config){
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
const modeLabel = (mode,s) => mode==='finish'?'Finish '+s.score:mode==='ladder'?'Ladder '+s.score:gameName(mode);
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
export function createHomeBoard({root,panel,guard,launch,prepare,render,controls}){
  let mode='free',s=null,phase='off',timer=0,epoch=0,screen='',chosen='',entry='',hint='',review=null;
  let config={id:'steady_eddie',form:'starter',two:false,colour:'black',score:40,mark:false};
  let draft,prior=[],hits=[],d1Attempts=0,lastShot=null,turnLimit=3,marks=0,correct=0,errors=0,checkpoint=null;
  let ledger='',savedOK=true;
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
  function showRival(){
    const live=phase==='bot',last=s.last;
    const recap=(phase==='pause'||phase==='result')&&last?.player===1;
    card.hidden=!duel(mode)||config.two||!(live||recap);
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
    card.querySelector('small').textContent=live?'Throwing':last.bust?'Bust':last.won?'Won':last.stolen?'Stolen':
      race(mode)?last.pair||last.spare?'Pair':'Visit':'Visit '+last.total;
    card.querySelectorAll('b').forEach((slot,i)=>{
      slot.textContent=visit[i]||(live?'':'–');
      slot.toggleAttribute('data-next',live&&visit.length===i);
    });
  }
  const playerName = id => config.two?'Player '+(id+1):id===0?'You':opponents.find(rv=>rv.id===config.id)?.short||'Rival';
  const opponent = () => duel(mode)&&!config.two&&s.player===1&&s.winner==null;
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
  function update({current,cancelled,flick,touch,pad,landed}){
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
    const who=duel(mode)?playerName(throwing):'';
    for(const btn of move.querySelectorAll('[data-lab]'))btn.hidden=true;
    const againButton=find('[data-lab=again]');
    againButton.hidden=!cancelled||!ready;
    againButton.disabled=busy;
    againButton.textContent='Re-aim';
    const aim=find('[data-lab=aim]');
    aim.value=current;aim.disabled=!ready;
    find('.lab-menu label').hidden=false;
    find('.lab-menu strong').textContent=label;
    find('.lab-menu small').textContent=phase==='result'?'Game shot':race(mode)?
      'Round '+(handover?last.round:s.round)+' · '+s.colours[throwing]:
      duel(mode)?who+(handover?' · visit':' to throw'):'Home board';
    find('[data-lab=settings]').disabled=busy||pending;
    find('[data-lab=spread]').hidden=true;
    find('[data-lab=help]').hidden=true;
    set('games',false,!duel(mode)&&checkpoint?'Resume…':'Games');
    set('scores',false,pending?'Enter score':phase==='result'?'Result':'Scores');
    set('assist-line',!ready||cancelled,race(mode)?'Rules':checkout(mode)||mode==='301'?
      hint?hint.more?'More':'Hide':'Hint':'How to');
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
  function screenOf(view,content){
    screen=view;
    panel.classList.add('practice-phone');
    panel.setAttribute('aria-label','Practice phone · '+(view==='choose'?gameName(chosen):view==='games'?'Practice games':view==='rules'?'Blacks & Whites':gameName(mode)));
    panel.innerHTML=content;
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
    s=null;phase='off';screen='';hint='';review=null;
    card.hidden=true;
    header.hidden=true;
    for(const b of root.querySelectorAll('[data-home]'))b.hidden=true;
    delete root.dataset.phonePhase;
    root.classList.remove('home-board','with-rival','chalk-own');
    root.setAttribute('aria-label','Throw Lab');
    if(panel.classList.contains('practice-phone'))hide();
  }
  function open(){
    ++epoch;
    // Keep the last good turn in memory if the browser refused storage.
    if(savedOK)checkpoint=readHomeGame();
    mode='free';config={...config,mark:false};
    s=initial(mode,config);phase='ready';hint='';
    prior=[];hits=[];marks=correct=errors=d1Attempts=0;lastShot=review=null;turnLimit=3;
    root.classList.add('home-board');
    root.setAttribute('aria-label','Free Throw');
    header.hidden=false;
  }
  function resetTurn(){
    prior=[];hint='';turnLimit=s.left;
    phase=opponent()?'bot':'ready';
    const bed=s.target||lastShot?.aim||'T20';
    prepare(bed,duel(mode)||lastShot?.aim!==bed?null:lastShot?.aimedXY,!opponent());
    render();
    if(opponent())bot();
  }
  function start(next,cfg,saved=null){
    ++epoch;clearTimeout(timer);
    hide();
    mode=next;config={...cfg};s=saved?.session||initial(mode,config);
    if(duel(mode)&&!saved){clearHomeGame();checkpoint=null;savedOK=true;}
    prior=[];hits=saved?.hits||[];marks=correct=errors=d1Attempts=0;lastShot=review=null;
    resetTurn();
  }
  function bot(){
    if(!s||!opponent())return;
    const shot=homeBotDart({id:config.id,form:config.form,target:s.target||null,
      remaining:s.scores?.[1]??301,rivalScore:s.scores?.[0]??301,left:s.left,visit:race(mode)?s.round+s.steals[1]:s.visits[1]+1,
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
  function land(shot,cpu=false,group=null){
    if(!s||!(cpu?phase==='bot':phase==='ready'))return;
    hint='';
    const before=s.target;
    if(!cpu)lastShot=shot;
    if(group&&mode==='free')review=group;
    if(duel(mode))hits.push(shot.hit);
    if(mode==='pairs')s=landPairs(s,shot.hit);
    else if(mode==='301')s=landHomeMatch(s,shot.hit);
    else s=landFreeThrow(s,shot.hit,shot.aim);
    if(s.last.ended){
      if(!cpu&&config.mark&&!race(mode)){
        phase='entry';entry='';errors=0;render();later(590,markVisit);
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
    screenOf('entry',keyScreen(s.last.visit,mode==='301'?playerName(s.last.player):gameName(mode),opening,'',false));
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
    }else if(key==='delete')entry=entry.slice(0,-1);
    else if(/^\d$/.test(key)&&entry.length<3)entry=(entry==='0'?'':entry)+key;
    output.textContent=entry||'–';
  }
  function games(){
    if(phase==='entry'){markVisit();return;}
    const saved=!duel(mode)&&checkpoint;
    const go=saved?button('resume','Resume '+gameName(saved.mode)+' ›','class="hp-resume"'):'';
    const active=!!s.last&&phase!=='result';
    const body=library(mode,active);
    screenOf('games',go?body.replace('</header>','</header>'+go):body);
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
      const tip=mode==='free'||lastShot.hit!==lastShot.aim?lastShot.note:'';
      text+='<p><b>'+owner+'</b> · '+bedName(lastShot.aim)+' → '+bedName(lastShot.hit)+
        (tip?'<br>'+tip:'')+'</p>';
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
    if(id==='games'){games();return;}
    if(id==='scores'){stats();return;}
    if(id==='resume'&&checkpoint){start(checkpoint.mode,checkpoint.config,checkpoint);return;}
    if(id==='rematch'){start(mode,config);return;}
    if(id.startsWith('pick-')){choose(id==='pick-colours'?'pairs':id.slice(5));return;}
    if(id==='rules'||id==='assist-line'&&race(mode)){
      const back=screen==='choose'?'choose':screen==='stats'?'scores':'close';
      const setup=back==='choose';
      screenOf('rules',rules(setup?draft.colour:config.colour,back,setup?null:s.progress));return;
    }
    if(id==='assist-line'&&!native){
      if(mode==='301'||checkout(mode)){
        if(hint)hint=hint.more?{text:hint.more}:'';
        else{
          const score=mode==='301'?s.scores[s.player]:s.remaining;
          const possible=canFinish(score,s.left);
          const advice=mode==='301'||!possible?getRealOcheAdvice(score,s.left):freeThrowHint(s);
          const routeText=r=>{
            if(!r?.length)return '';
            if(!possible){
              const leave=score-r.reduce((sum,c)=>sum+bedValue(c),0);
              return (mode==='301'?'Set up · ':'Practise · ')+r.map(bedName).join(' → ')+' leaves '+leave;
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
  panel.addEventListener('change',e=>{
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
  return {open,stop,land,update,get ready(){return phase==='ready';},get limit(){return turnLimit;}};
}
