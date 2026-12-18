import { bedToXY, R_BOARD_EDGE, bedValue, STAGE_STAMPS } from '../engine.mjs?v=183';
import { LEVEL_TRIAL_TARGETS, PRACTICE_PIPS_NEEDED } from '../game/config.mjs?v=183';
import { festivalPoint } from '../game/festival.mjs?v=183';
import { lessons as academy, keys, festivalLessons } from '../game/lessons.mjs?v=183';

const lessons={...academy,...festivalLessons};
const kindLevel = {board_basics:0,double_val:1,double_find:1,halving:1,treble_val:2,treble_find:2,
  marking:3,sector_combo:3,countdown301:4,below60:5,g44:6,fdi_pair:6,miss_rule:7,tonplus:7,gauntlet170:7,
  sods:8,board_audit:8,bogey:8,match501:9};
export function guideFor(state){
  const kind=state.challenge?.kind;
  if(kind==='match501'&&state.match501?.event?.special)return state.match501.event.special;
  if(kind==='match501'&&state.match501?.event?.partner)return 'pairs';
  if(kind==='chalker')return 'CHALKER_'+state.chalkerMatch?.game;
  if(kind==='marking'&&state.challenge.treble)return 'LEVEL_2';
  if(kind in kindLevel) return 'LEVEL_'+kindLevel[kind];
  return null;
}

function series(rule,bo3,special){
  if(rule?.clear)return 'Win by two';
  if(rule?.sets>1)return 'First to '+Number(rule.sets)+' sets';
  if(rule?.legs>1)return 'First to '+Number(rule.legs)+(rule.multi?' games':' legs');
  return special?'One game':bo3?'Best of 3':'One leg';
}

// Only use the public fixture and opening rule. A lesson must never reveal
// the current darts, a hidden total or an unfinished call on the scorecard.
export function matchLesson({event,startScore,doubleIn,playerIsIn},{bo3,showtime,auto,away}){
  const rule=event?.rule;
  const room=event?.situation?'Pressure leg':
    ({friendly:'Friendly',night:'Decider',cup:'East End Open',league:'Pub league',tour:event?.edition===3?'World Tour':'Pub Challenge'})[event?.kind]
    ||(showtime?'Showtime':'Match Night');
  const special=event?.special;
  const fixture={room,series:series(rule,bo3,special)};
  if(special==='cricket'||special==='quad'){
    const cricket=special==='cricket';
    return {...festivalLessons[special],...fixture,special,title:cricket?'Cricket':'Quadruples',
      goal:cricket?'Close 15 to 20 and bull with three marks each. Close all seven and at least tie on points to win.':
        'Most points after three visits each wins. If tied, play another visit each until one side leads.',
      marking:cricket?'Extra points':'Visit total',
      call:cricket?'Call only extra points on targets your rival still has open.':'Call each visit’s total. No double finish.'};
  }
  const start=Number(startScore);
  const cap=(rule?.limit||6)-1;
  const target=rule?.clear?'Win at least '+rule.legs+' legs and lead by two. At '+cap+'–'+cap+' the next leg wins. ':
    rule?.sets>1?'Win '+Number(rule.legs)+' legs to take a set. ':'';
  if(event?.partner){
    const team=event.team?.length||2;
    return {...festivalLessons.pairs,...fixture,title:(team===4?'Team':team===3?'Triples':'Pairs')+' '+start,
      goal:'Share one score. You lead for your side, then rotate between teammates. Either side can win on a double or bull.',
      marking:'Team score',call:'Call your visit, then what’s left for your team.'};
  }
  const entry=doubleIn?'Double In':start<301?'Double Out':'Straight In';
  const opening=!doubleIn?'Every dart counts.':playerIsIn?'You’re in. Every hit counts now.':'Open on a double or centre bull. It counts too.';
  const game={...fixture,doubleIn,title:start+' '+entry,goal:target+opening+' Reach exactly zero on a double or the centre bull.',
    marking:auto?'Auto-score':away?'Score both':'I’ll score',auto,
    call:auto?'We keep score for both players.':'Call your total, then what’s left.'+(away?' Mark your rival when asked.':'')};
  if(doubleIn)return {...game,
    steps:[['S5','Example · Opening visit','Starting with single 5 scores nothing. You still need a double or the centre bull.','0 pts'],
      ['D16','Open on a double','Double 16 gets you in. Count its 32 points and every hit after it.'],
      ['T20','Add the treble','The treble adds 60. That’s 32 + 60 = 92 for the visit, leaving '+(start-92)+' from '+start+'.']],
    check:academy.LEVEL_9.check,answer:keys.LEVEL_9};
  return {...game,
    steps:[['S13','Example · 53 left','Single 13 counts straight away. Subtract 13 from 53 to leave 40 for double 20.'],
      ['S20','Just inside the double','Your dart lands in single 20. That makes 33 this visit and leaves 20 for your last dart.'],
      ['D10','Finish on a double','Double 10 scores 20 to win. Go below zero, leave 1 or reach zero without a double or bull and the whole visit is lost.']],
    check:['From 78, T18 leaves which double?','D6','D12','T18 scores 54. That leaves 24, so double 12 wins.'],answer:1};
}

export function createLessonGuide(texture,checks){
  const guide=document.getElementById('lesson-book');
  const button=document.getElementById('lesson-help');
  let page,step,checked,lesson;
  function paint(){
    const [code,title,line,points]=lesson.steps[step];
    const {x,y}=code[0]==='Q'?festivalPoint(Number(code.slice(1))):bedToXY(code);
    const canvas=guide.querySelector('canvas'),c=canvas.getContext('2d');
    const r=canvas.width/2;
    c.drawImage(texture,0,0,2*r,2*r);
    const spot=guide.querySelector('.lb-spot');
    spot.style.left=50*(1+x/R_BOARD_EDGE)+'%';
    spot.style.top=50*(1-y/R_BOARD_EDGE)+'%';
    const value=code[0]==='Q'?Number(code.slice(1))*4:bedValue(code);
    const label=page==='cricket'?['3 marks','40 extra','2 marks'][step]:points??value+' pts';
    canvas.setAttribute('aria-label',code+' · '+label);
    guide.querySelector('.lb-score').textContent=code+'  /  '+label;
    for(const b of guide.querySelectorAll('[data-beat]')) b.setAttribute('aria-pressed',String(Number(b.dataset.beat)===step));
    guide.querySelector('.lb-note').innerHTML=`<b>${title}</b> ${line}`;
    guide.querySelector('.lb-next').textContent=step===2?'Try it ↓':'Next step ›';
  }
  function show(id,{live,shot,autoCall}={}){
    if(!lessons[id] || guide.open)return;
    page=id;step=0;checked=false;
    lesson=live||lessons[page];
    const l=lesson, [q,a,b]=l.check;
    const station=l.pass?'World Tour':id.startsWith('LEVEL')?'Level '+id.slice(-1):'Chalker · '+id.slice(-3);
    const label=live?l.room+' · '+l.series:station+' &nbsp; / &nbsp; Practice board';
    const header=live?'How to play &nbsp; / &nbsp; '+l.marking:'Darts Academy &nbsp; / &nbsp; How to play';
    const calls=live?l.call+(autoCall&&!l.auto?' Auto-call submits correct entries.':''):'';
    const back=document.getElementById('club-screen').open?'Academy':
      document.getElementById('drawer-backdrop')?.classList.contains('open')?'the menu':'the game';
    const stamps=STAGE_STAMPS[id]?.length;
    const entry=stamps?'Collect all '+stamps+' pub stamps':'Earn '+PRACTICE_PIPS_NEEDED+' practice pips';
    const pass=live?shot:l.pass?l.pass:id==='LEVEL_9'?'Beat your rival to zero on a double or the bull.'
      : LEVEL_TRIAL_TARGETS[id]?`${entry}. Pass the ${LEVEL_TRIAL_TARGETS[id]}-question trial without hints.`
      : 'Mark both sides for a full leg. First answers count towards accuracy.';
    guide.innerHTML=`<div class="lb-art"><small>${label}</small>
      <div class="lb-face"><canvas width="768" height="768" role="img"></canvas><i class="lb-spot"></i></div>
      <strong class="lb-score"></strong><p class="lb-progress">${pass}</p></div>
      <section><header><small>${header}</small><button data-done aria-label="Close lesson">×</button></header>
      <h2 id="lb-title">${l.title}</h2><p>${l.goal}${calls?' '+calls:''}</p>
      <nav>${l.steps.map(([code],i)=>`<button data-beat="${i}">${i+1} · ${code}</button>`).join('')}<button class="lb-next">Next step ›</button></nav>
      <p class="lb-note" aria-live="polite"></p>
      <div class="lb-check"><small>Quick check &nbsp; / &nbsp; No score</small><b>${q}</b>
      <div><button data-pick="0">${a}</button><button data-pick="1">${b}</button></div>
      <p role="status"></p></div>
      ${!live&&!l.pass&&back==='Academy'?'<button class="lb-back" data-fresh>New problem ›</button>':''}
      <button class="lb-back" data-done>Back to ${back} ›</button></section>`;
    guide.showModal();
    guide.scrollTop=0;
    paint();
  }
  guide.onkeydown=e=>e.stopPropagation();
  guide.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-fresh'))return checks.openReview(page);
    if(b.hasAttribute('data-done'))return guide.close();
    if('beat' in b.dataset){step=Number(b.dataset.beat);paint();}
    if(b.classList.contains('lb-next')){
      if(step<2){step++;paint();}
      else guide.querySelector('[data-pick]').focus();
    }
    if('pick' in b.dataset && !checked){
      checked=Number(b.dataset.pick)===(lesson.answer??keys[page]);
      b.dataset.result=checked?'right':'wrong';
      guide.querySelector('[role=status]').textContent=(checked?'Correct. ':'Try again. ')+lesson.check[3];
      // Expose the result and the continuation together on shorter phones.
      const target=checked?guide.querySelector('.lb-back'):guide.querySelector('[role=status]');
      target.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  };
  function sync(state,busy){
    const ch=state.challenge;
    const locked=busy||!ch||state.ghostMode||state.spectator.active||state.inTrial||state.dailyRun||state.stage==='CALIBRATION'||ch.isG44Exam||
      state.g44Exam?.active||ch.onOche||!lessons[guideFor(state)];
    if(button.hidden!==!!locked)button.hidden=!!locked;
  }
  return {show,sync,get open(){return guide.open;}};
}
