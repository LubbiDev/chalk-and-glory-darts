import {castPortraitUrl} from './trev-portrait.mjs?v=180';
import {openFive} from './five-board.mjs?v=180';
import {coachBoard} from './coach-board.mjs?v=180';
import {reviewThrows,routineResult} from '../game/throw-coach.mjs?v=180';
import {throwTape,methodLabel,goalLabel,guidedPractice} from '../game/coach-tape.mjs?v=180';
import {coachRoutine} from '../game/coach-routines.mjs?v=180';
import {game} from '../game/drill-library.mjs?v=180';
import {targetName} from './chase-phone.mjs?v=180';

const btn=(id,text,attrs='')=>`<button type="button" data-kev="${id}" ${attrs}>${text}</button>`;
const tally=(name,n,total)=>`<div><b>${n}<small> / ${total}</small></b><span>${name}</span></div>`;
const main='class="kc-go"';
const portrait=pose=>`<img src="${castPortraitUrl('kev',pose)}" alt="" draggable="false">`;
const live=shot=>!!shot?.controls&&!!shot?.flight&&!shot.controls.interrupted;
const label=code=>code==='MISS'?'Miss':code;
const drillFor=target=>{
  const tag=target.startsWith('D')||target==='BULL'?'doubles':
    target.startsWith('T')?'scoring':target==='S20'?'beginner':'consistency';
  const plan=coachRoutine({tag,target});
  return plan.id?plan:null;
};
function numbers(r){
  return `<div class="kc-stats">${tally('On line',r.onLine,r.count)}
    ${tally(['Stick','Flick'].includes(r.input)?'Level':'On time',r.onTime,r.count)}
    ${tally('Hit '+r.target,r.hits,r.count)}</div>`;
}
function comparison(run){
  const {review:r,baseline:before,score}=run;
  const title=score.complete?score.met?'Goal reached':'Still working on it':'Practice in progress';
  return `<div class="kc-result"><small>${title} · ${goalLabel(r)}</small>
    <div>${tally('Before',before.achieved,before.count)}
    ${tally('Practice',score.achieved,score.count)}
    ${tally('Goal',r.goal.need,r.darts)}</div>
    ${score.skipped?'<p>Different setup or controls · '+score.skipped+' left out.</p>':''}</div>`;
}
function lesson(r,run,actionable,warning){
  const completed=run?.score.complete;
  const busy=run&&!completed;
  const plan=drillFor(r.target);
  const positive=completed?run.score.met:!busy&&r.pattern==='clean';
  const advice=busy?run.review:r;
  const result=routineResult(run,r);
  const {title,evidence}=result||advice;
  const retry=completed&&!run.score.met;
  const next=retry?run.review:r;
  const task=goalLabel(next);
  const verb=retry?'Retry':completed&&next.goal.metric===run.review.goal.metric?'Repeat':'Practise';
  const changed=completed&&(r.darts!==run.review.darts||r.goal.metric!==run.review.goal.metric||
    r.goal.mm!==run.review.goal.mm);
  const cue=busy?'Original cue':completed?'Next cue':'Try this';
  const group=(busy?'Before practice':r.count===1?'First look':'Last '+r.count+' throws')+' · '+advice.target;
  const card=plan?game(plan.id):null;
  return `<div class="kc-verdict">
      ${portrait(positive?'proud':'neutral')}
      <div><small>${group}</small><h2>${title}</h2>
      <p>${evidence}</p></div>
    </div>
    ${run?comparison(run):numbers(r)}
    <div class="kc-tip"><small>${retry?'For the retry':cue}</small>
      <p>${retry?result.retryTip:advice.tip}</p></div>
    ${actionable?busy?
      `<p class="kc-goal"><b>Goal</b> · ${run.review.goal.text} Use ${methodLabel(run.review)}.</p>
      ${run.wrong?'<p class="kc-warning">'+run.reason+'</p>':''}
      ${btn('close','Back to practice',main)}${btn('free','End practice')}`:
      `<p class="kc-goal"><b>${retry?'Same goal':completed?'Next goal':'Goal'}</b> · ${next.goal.text} <span>${methodLabel(next)} · Aim ${next.target}</span></p>
        ${warning?'<p class="kc-warning">'+warning+'</p>':''}
        ${btn(retry?'again':'start',verb+' '+task+' · '+next.darts+' darts',main)}
        ${completed?'<div class="kc-row">'+(changed?(retry?btn('start','Try '+goalLabel(r)+' · '+r.darts):btn('again','Retake · '+goalLabel(run.review))):'')+btn('free','Free Throw')+'</div>':''}
        ${card?`<details class="kc-extra"><summary>Play a drill · ${card.title}</summary>
          <p>${plan.task} ${plan.measure}</p><p>${plan.retest}</p>${btn('drill','Open '+card.title)}</details>`:''}`:
      `<p class="kc-goal"><b>${r.darts} more at ${targetName(r.target).toLowerCase()}.</b> ${r.goal.text}</p>${btn('close','Back to the lab',main)}`}`;
}
function screen(shot,tape){
  const rail=(id,name)=>`<div data-kc-meter="${id}"><span>${name}</span><div><i></i></div><b></b></div>`;
  const option=(id,name)=>btn('model',name,'data-kc-model="'+id+'"');
  return `<div class="kc-screen"><canvas width="960" height="536" role="img"></canvas>
      <span class="kc-bed"></span><span class="kc-hit"></span><span class="kc-read"></span></div>
    <div class="kc-rails">${rail('line','Line')}${rail('height','Height')}</div>
    <div class="kc-player">${btn('run','Play','aria-label="Play in slow motion"')}
      <input class="kc-seek" aria-label="Scrub the throw" type="range" step="1" min="0" max="${tape.end}">
      ${btn('speed','¼×','aria-label="Change speed, quarter speed"')}</div>
    <div class="kc-row kc-chapters">${tape.stages.map(([when,name])=>btn('stage',name,'data-kc-when="'+when+'"')).join('')}</div>
    <div class="kc-row kc-options"><small>What if?</small>${option('real','Actual')}${!shot.noSpread?option('raw','No spread'):''}
      ${option('line','Fix line') }${option('height',tape.free?'Level':'Fix lift')}</div>
    <p class="kc-legend"></p>`;
}
export function createCoachRoom({texture,replay,practice,exercise,free,film,matchDrill}){
  const root=document.createElement('dialog');
  root.id='kev-room';root.setAttribute('aria-label','Kev’s throw review');
  root.setAttribute('data-pad-sequence','');
  document.body.append(root);
  const find=q=>root.querySelector(q);
  let session=null,selected=0,tape=null,draw=null,model='real',time=0,report=null;
  let animation=null,rate=.25,stamp=0,token=0;
  const watchDeck=typeof ResizeObserver==='function';
  const frame=()=>{
    if(!tape||!root.open)return;
    if(!draw){
      // The advice tab on a phone has no visible tape. Wait for the
      // actual deck before allocating its enlarged board texture.
      if(watchDeck&&!find('.kc-deck')?.getClientRects().length)return;
      draw=coachBoard(root,texture,session.rows[selected],tape);
    }
    draw(tape.seek(time),model);
  };
  const deckSize=watchDeck?new ResizeObserver(()=>{if(!draw&&root.open)frame();}):null;
  function pause(){
    if(animation!==null)cancelAnimationFrame(animation);
    animation=null;
    const key=find('[data-kev=run]');
    if(key){key.textContent='Play';key.setAttribute('aria-label','Play in slow motion');}
  }
  function move(t,choice='real'){
    pause();time=Math.min(Math.max(0,t),tape.end);model=choice;frame();
  }
  function step(now){
    if(!root.open||!tape){pause();return;}
    time=Math.min(tape.end,time+Math.max(0,now-stamp)*rate);stamp=now;
    frame();
    if(time>=tape.end)pause();
    else animation=requestAnimationFrame(step);
  }
  function run(){
    if(animation!==null){pause();return;}
    if(time>=tape.end)time=0;
    model='real';stamp=performance.now();frame();
    const key=find('[data-kev=run]');
    key.textContent='Pause';key.setAttribute('aria-label','Pause throw');
    animation=requestAnimationFrame(step);
  }
  function view(section){
    root.dataset.section=section;
    for(const b of root.querySelectorAll('.kc-choice button'))b.setAttribute('aria-pressed',String(b.dataset.kev===section));
    root.scrollTop=0;
    if(!draw)frame();
  }
  function render(){
    pause();deckSize?.disconnect();tape=draw=report=null;model='real';rate=.25;
    const {rows,run:attempt,home,warning,link}=session;
    const shot=rows[selected];
    report=reviewThrows(rows);
    const title=report?'Watch my throw':'Meet your coach';
    const intro=`<header><div><small>${home?'Free Throw':'Throw Lab'} &nbsp; / &nbsp; Coach</small>
      <h1>${title}</h1></div>${btn('film','My throw','aria-haspopup="dialog" title="Review footage or practise at your own board"') }${btn('close','Back ×','aria-label="Back to the board"')}</header>`;
    if(!report||!(tape=throwTape(shot))){
      root.innerHTML=intro+`<div class="kc-intro">
        ${portrait('proud')}<section>
        ${link?`<small>Kev’s pick · Recent games</small>
        <h2>Five to Ten · ${targetName(link.target)}</h2>
        <p>${link.reason}</p>
        <p>${link.plan.task} ${link.plan.measure}</p>
        <div class="kc-row kc-match">${btn('match','In game · '+(link.target==='BULL'?'Bull':link.target),main)}
          ${btn('physical','At my board','aria-haspopup="dialog"')}</div>
        <small>Or pick a target for a three-dart review</small>`:`<small>Kev’s notebook</small>
        <h2>Give me three at the same bed.</h2>
        <p>Choose a target. Throw three darts, then tap Coach for a routine. You can replay each dart along the way.</p>
        <p>I’ll look for a pattern, suggest one change and keep score while you try it.</p>`}
        ${home?`<div class="kc-row">${btn('aim','Single 20',(link?'':main)+' data-target="S20"')}
        ${btn('aim','Treble 20','data-target="T20"') }${btn('aim','Double 16','data-target="D16"')}</div>`:btn('close','Throw a dart',main)}
        <p class="kc-warning">Leave practice and your review clears.</p></section></div>`;
      return;
    }
    const recent=rows.slice(-6);
    const picks=recent.map((s,i)=>{
      const n=i+rows.length-recent.length;
      return btn('shot',label(s.hit),'data-kc-dart="'+n+'" aria-label="Throw '+(i+1)+' of '+recent.length+
        ', aimed at '+s.aim+', hit '+label(s.hit)+'" aria-pressed="'+(selected===n)+'"');
    }).join('');
    const note=reviewThrows([shot])?.last||'Reset draw.';
    const release=shot.execution?.release;
    const timing=release&&/^((Return )?\d+ms (early|late)|Held)$/.test(release)?' · '+release.replace('ms',' ms'):'';
    root.innerHTML=intro+`<nav class="kc-row kc-choice" aria-label="Review section">
        ${btn('cue','Kev’s advice')}${btn('slow','Slow motion')}</nav>
      <div class="kc-grid"><section class="kc-deck">
      <div class="kc-strip">${picks}${btn('flight','3D replay')}</div>
      ${screen(shot,tape)}
      <p class="kc-note"><b>This dart</b> · ${note}${timing}</p>
      </section><section class="kc-coach">${lesson(report,attempt,home,warning)}</section></div>`;
    deckSize?.observe(find('.kc-deck'));
    move(tape.end);view(root.dataset.section||'cue');
  }
  function present(){
    render();
    root.showModal();root.scrollTop=0;frame();
  }
  function open({history=[],run=null,home=false,warning='',index}={}){
    if(root.open)return;
    ++token;
    const rows=history.filter(live);
    const link=home&&!rows.length&&!run&&!warning?matchDrill?.():null;
    session={rows,run,home,warning,link};root.dataset.section='cue';
    selected=rows[index]?index:rows.length-1;
    present();
  }
  function close(){
    ++token;pause();deckSize?.disconnect();
    if(root.open)root.close();
    root.replaceChildren();report=draw=tape=session=null;
  }
  function play3D(){
    const ticket=token;
    pause();deckSize?.disconnect();root.close();
    const start=Math.max(0,session.rows.length-6);
    replay.show(session.rows.slice(start),selected-start,index=>{
      if(ticket!==token||!session)return;
      selected=start+index;
      present();find('[data-kev=flight]')?.focus({preventScroll:true});
    });
  }
  root.addEventListener('cancel',e=>{e.preventDefault();close();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  root.addEventListener('input',e=>{if(e.target.matches('.kc-seek'))move(+e.target.value);});
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-kev]');
    if(!b||!session)return;
    const k=b.dataset.kev;
    if(k==='film'){pause();film(b);return;}
    if(k==='close'){close();return;}
    if(k==='cue'||k==='slow'){pause();view(k);return;}
    if(k==='aim'||k==='free'){
      const bed=b.dataset.target||report?.target||'S20';
      close();free(bed);return;
    }
    if(k==='physical'&&session.link){pause();openFive(session.link.target,b);return;}
    if(k==='match'&&session.link){const {plan}=session.link;close();exercise(plan);return;}
    if(k==='drill'){
      const plan=drillFor(report.target);
      if(plan){close();exercise(plan);}
      return;
    }
    if(k==='start'||k==='again'){
      const {run,rows}=session;
      const result=routineResult(run,report);
      const retry=result?{...run.review,tip:result.retryTip}:run?.review;
      const next=k==='again'&&run?guidedPractice(retry,result?run.progress:run.original):guidedPractice(report,rows);
      if(!next)return;
      close();practice(next);return;
    }
    if(k==='shot'){
      const scroll=root.scrollTop;
      selected=+b.dataset.kcDart;render();
      find('[data-kc-dart="'+selected+'"]').focus({preventScroll:true});root.scrollTop=scroll;return;
    }
    if(k==='run'){run();return;}
    if(k==='stage'){move(+b.dataset.kcWhen);return;}
    if(k==='model'){move(tape.end,b.dataset.kcModel);return;}
    if(k==='flight'){play3D();return;}
    if(k==='speed'){
      rate=rate===.25?.5:rate===.5?1:.25;
      b.textContent=rate===.25?'¼×':rate===.5?'½×':'1×';
      b.setAttribute('aria-label','Change speed, '+rate+' times');
    }
  });
  return {open,close,get active(){return root.open;}};
}
