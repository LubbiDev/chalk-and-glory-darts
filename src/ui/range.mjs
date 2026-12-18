import {paceNow} from '../game/pace-trial.mjs?v=183';
import {setupLabels} from '../game/setup-trial.mjs?v=183';
import {openFilmRoom} from './film-room.mjs?v=183';
import {createCoachRoom} from './coach-room.mjs?v=183';
import { createHomeBoard } from './home-board.mjs?v=183';
import { phoneButton } from './practice-phone.mjs?v=183';
import {warmTargets,warmCue,lessonDart} from '../game/first-visit.mjs?v=183';
import {firstVisitCard} from './first-visit.mjs?v=183';
import {boardCard,cycleBoard,rooms} from './venues.mjs?v=183';
import { finishVisit } from '../game/academy.mjs?v=183';
import { bedValue,BOGEY_NUMBERS } from '../engine.mjs?v=183';
import { showTwentyResult } from './twenty.mjs?v=183';
import { plotVisit } from './group.mjs?v=183';
import { rangeReview, rangeStats, rangeExport, withoutSpread, livePracticeCue, practiceReplayCue } from '../game/range.mjs?v=183';

const byId=id=>document.getElementById(id);
const button=(id,label,alt='')=>`<button type="button" data-lab="${id}" ${alt}>${label}</button>`;
const beds=['T20','T19','D20','D16','BULL','25',...['S','D','T'].flatMap(r=>Array.from({length:20},(_,i)=>r+(20-i)))];
const clamp=(n,l,h)=>Math.max(l,Math.min(n,h));
const points=n=>n+' '+(n===1?'pt':'pts');
const fmt=v=>v.toFixed(1)+' mm';

// A trace lives in this visit. Keeping multiple visits and downloading a
// session are both explicit actions. Nothing leaves this browser.
export function createRange({boardLayout,aim,exit,again,replay,guard,change,slates,flick,venue,touch,stance,setGrip,sight,texture,testAtBoard,controls,angles,launchBot,matchDrill,readSetup}) {
  const root=byId('throw-lab'),panel=byId('lab-detail');
  const find=(q)=>root.querySelector(q);
  let ground='pub',visiting=false;
  let summary=null,plan=null,cancelled=false,visit=null,out=null;
  let warm=false,slow=false,beginLeg=null,academyBack=null;
  let rounds=[],shots=[],index=0,log=[],logging=false,spread=true,current='T20',landed=true;
  const targets=[...new Set(beds)].map(b=>`<option value="${b}">${b}</option>`).join('');
  root.innerHTML=`<div class="lab-menu">
    ${button('exit','‹ Home')}<div><small>East End · practice</small><strong>Throw Lab</strong></div>
    <label><span>Target</span><select data-lab="aim" aria-label="Practise a bed">${targets}</select></label>
    ${button('spread','Spread on','aria-pressed="true"') }
    ${button('help','How to','aria-haspopup="dialog" hidden')}
    ${button('settings','Setup')}
  </div>
  <div class="lab-board">
    <div class="lab-live" role="status"><span></span><b></b></div>
    <div class="lab-acts">${button('stance','Set feet','aria-haspopup="dialog" hidden')}${button('trace','Trace','disabled')}${button('warm','Warm-up','hidden')}${button('replay','Replay','disabled')}${button('free','Free aim','hidden')}${button('pace','½ speed','aria-pressed="false" hidden')}${button('again','Re-aim','class="lab-go"')}</div>
  </div>`;
  const moveSlot=find('.lab-acts');
  let coachLog=[],phone,coach,backToResult=null,pace=null;
  function film(trigger,sample=false){
    if(root.hidden||!landed||!guard())return;
    openFilmRoom({trigger,sample,related:ground==='home'&&phone.canCoach?plan=>{
      if(panel.open)panel.close();
      coach.close();phone.exercise(plan);
    }:null});
  }
  coach=createCoachRoom({texture,replay,film,matchDrill,practice:guide=>{
    spread=!guide.review.noSpread;
    document.body.classList.toggle('lab-precise',!spread);
    phone.guide(guide);
  },exercise:plan=>phone.exercise(plan),free:code=>phone.free(code)});
  function practiceCue(spot){
    if(!phone.guided)return null;
    const player=readSetup?.();
    return phone.guided.cue(player&&{controls:{hold:player.hold,stance:player.stance},
      hand:player.leftHanded?'left':'right',spot:spot??sight().position,delivery:player.delivery,flick:player.flick,noSpread:!spread});
  }
  function showCoach(run=null,warning=''){
    if(root.hidden||!landed||!guard()||coach.active)return;
    if(panel.open)panel.close();
    const history=run?(run.progress.length?run.progress:run.original):coachLog;
    coach.open({history,run,home:ground==='home',warning:practiceCue()?.detail||warning});
  }
  phone=createHomeBoard({
    root,panel,guard,controls,texture,sight,render:label,launch:launchBot,currentAim:()=>current,
    hasCoach:()=>coachLog.some(shot=>!shot.controls.interrupted),onCoach:showCoach,clearCoach:()=>{coachLog=[];},
    prepare(bed,xy,player){
      shots=[];index=0;summary=null;plan=null;cancelled=false;landed=true;
      again();
      if(player)aim(bed,xy);
    }
  });
  const slip=document.createElement('aside');
  slip.id='lab-slip';slip.hidden=true;
  slip.innerHTML=`<canvas width="420" height="420" role="img"></canvas>
    <div><small>Next three</small><strong></strong>${button('quick','Try drill')}</div>`;
  const tally=document.createElement('section');
  slip.append(tally);
  document.body.append(slip);
  const nextLabel=()=>rounds.length===5?'Results':'Next visit';
  const visitLabel=()=>'Visit '+(rounds.length+Number(!summary))+' / 5';
  function nextRound(){
    reset();again();aim('T20');
  }
  function results(){
    showTwentyResult(find('[data-lab=again]'),rounds,()=>{
      if(!visit?.series)return;
      rounds=[];nextRound();
    });
  }
  function summarySlip(){
    slip.hidden=!summary;
    if(!summary)return;
    const {next,dots,span,mean}=summary;
    const canvas=slip.querySelector('canvas'),ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,420,420);
    ctx.save();ctx.translate(210,210);
    const radius=plotVisit(ctx,dots,false,24);ctx.restore();
    canvas.setAttribute('aria-label',shots.map((s,i)=>'Dart '+(i+1)+' hit '+s.hit).join('. ')+
      '. '+(span==null?'Mean error ':'Widest gap ')+fmt(span??mean)+'. Outer ring '+radius+' mm.');
    slip.querySelector('small').textContent=visit?.series?'Running total':'Next three';
    slip.querySelector('strong').textContent=visit?.series?rounds.flat().filter(Boolean).length+' / '+(3*rounds.length)+' on T20':next.title;
    slip.querySelector('button').textContent=visit?.series?nextLabel():'Try '+next.route.join(' → ');
  }
  panel.addEventListener('close',()=>{if(!replay.open)document.activeElement?.blur();});
  const dartNo=i=>i+1+(visit?.previous?.length||0);
  function finishSlip(){
    let from=visit.q[0];
    const rows=shots.map(({hit},i)=>{
      const score=bedValue(hit),left=from-score;
      const line=from+' − '+score+' = '+String(left).replace('-','−');
      from=left;
      return button('shot-'+i,'<b>'+hit+'</b><span>'+line+'</span><i>›</i>',
        'aria-label="Dart '+dartNo(i)+', '+hit+'. '+line+'. Show release trace"');
    });
    tally.innerHTML='<small>Review a dart</small>'+rows.join('');
    slip.hidden=false;
  }
  function finishLabel(last){
    const {rem,left,route,setup,won,bust,done}=out;
    const run=shots.map(s=>s.hit).join(' → ');
    const first=route?.[0];
    if(visit.setup){
      const code=visit.route[0],target=visit.q[0]-bedValue(code);
      find('.lab-menu small').textContent='Setup  /  '+(!done?'Last dart':setup?'Try again':'Finish on');
      find('.lab-menu strong').textContent=rem+' left';
      find('.lab-live span').textContent=done?last.hit+'  ·  '+visit.q[0]+' − '+bedValue(last.hit)+' = '+rem:'Leave a three-dart finish';
      find('.lab-live b').textContent=!landed?'In flight…':!done?code+' leaves '+target+'.':
        !setup?'Next visit  ·  '+route.join(' → '):
        (BOGEY_NUMBERS.has(rem)?'Bogey. ':'Above 170. ')+ 'Try '+code+' for '+target+'.';
      return;
    }
    const count=left===1?'Last dart':left+' darts';
    const result=won?'Game shot':bust?'Bust':done?'Visit over':count;
    const fault=out.raw===0?'Double needed.':out.raw===1?'One left.':'Too many.';
    find('.lab-menu small').textContent='Practice  /  '+result;
    find('.lab-menu strong').textContent=won?(visit.visitStart??visit.q[0])+' out':rem+' left';
    find('.lab-live span').textContent=done?(visit.previous?[...visit.previous,run].join(' → '):run):last?
      last.hit+'  ·  '+(rem+bedValue(last.hit))+' − '+bedValue(last.hit)+' = '+rem:
      visit.previous?visit.previous.join(' → ')+'  ·  Aim '+first:
      visit.setupBed?visit.from+' − '+bedValue(visit.setupBed)+' = '+rem+'  ·  Aim '+first:
      (visit.tour?'v '+visit.tour:'Your route')+'  ·  '+route.join(' → ');
    find('.lab-live b').textContent=!landed?'In flight…':
      won&&visit.previous?left?'Game shot. One dart to spare.':'Game shot on the last dart.':
      won?'Checked out in '+shots.length+(shots.length===1?' dart.':' darts.'):
      bust&&visit.previous?fault+' Back to '+rem+'. Retry from '+visit.q[0]+'.':
      bust?fault+' Back to '+rem+'. Try '+visit.route.join(' → ')+'.':
      done?'Next visit  ·  '+route.join(' → ')+(setup?' leaves '+(rem-route.reduce((n,c)=>n+bedValue(c),0)):'.'):
      setup?'No out. '+first+' leaves '+(rem-bedValue(first))+'.':
      last?'For the out  ·  '+route.join(' → '):
      visit.scoreOnly?'Previous angles unknown. Clear board.':
      flick()?'Pull down. Flick up and lift at the start.':'Pull to pause. Lift on green.';
  }
  function label() {
    if(ground==='home'){
      pace=phone.trial?paceNow(phone.trial):null;
      document.body.classList.toggle('lab-precise',!!pace||!spread);
      if(root.classList.contains('home-board')){
        const {pad,position}=sight();
        phone.update({current,cancelled,flick:flick(),touch:touch(),pad,landed,cue:practiceCue(position)});
      }
      return;
    }
    const last=shots.at(-1);
    if(warm){
      const cue=warmCue({shots,aim:current,...sight(),touch:touch()||window.innerWidth<600,flick:flick(),landed});
      if(flick())slow=false;
      find('.lab-live span').textContent=slow&&!summary?'½×  ·  '+cue.tag:cue.tag;
      find('.lab-live b').textContent=cue.text;
    }else if(visit?.series){
      find('.lab-live span').textContent=visitLabel()+' · T20 · '+(summary?summary.hits+' of 3 hit':'Dart '+(shots.length+1)+' / 3');
      find('.lab-live b').textContent=summary?shots.map(s=>s.hit).join(' + ')+' = '+summary.total:
        !landed?'In flight…':last?'Hit '+last.hit+'. Use Move to check your view of T20.':
        flick()?'Pull down. Flick up and lift where you started.':
        touch()?'Pull down, then lift on green.':'Pull down or hold Space. Lift on green.';
    }else if(out)finishLabel(last);
    else if(summary){
      const {total,hits,mean,span}=summary;
      find('.lab-live span').textContent=`${shots.map(s=>s.hit).join('  +  ')}  =  ${total}  ·  ${hits}/3 on target`;
      find('.lab-live b').textContent=summary.verdict+' · '+fmt(span??mean)+(span==null?' average error':' widest gap');
    }else if(landed&&plan){
      find('.lab-live span').textContent=plan.title+'  ·  '+plan.route.join(' → ');
      find('.lab-live b').textContent='Dart '+(shots.length+1)+' of 3. Aim for '+current+'.'+(last?' Last hit '+last.hit+'.':'');
    }else if(last && landed){
      find('.lab-live span').textContent=`${shots.length}/3  ·  Aim ${last.aim}  /  Line ${last.centre}  /  Hit ${last.hit}`;
      find('.lab-live b').textContent=livePracticeCue(last);
    }else{
      find('.lab-live span').textContent=`Dart ${Math.min(3,shots.length+1)} / 3  ·  ${current}  ·  ${spread?'Match spread':'No spread'}`;
      find('.lab-live b').textContent=!landed?'In flight…':flick()
        ?'Pull down. Flick up and lift where you started.'
        :touch()?'Hold to zoom. Press on green, pull ↓, lift on green.'
        :'Pick a bed. Pull down or hold Space. Lift on green.';
    }
    if(cancelled&&landed&&!summary){
      find('.lab-live b').textContent=touch()?'Aim cancelled. Pick a bed or tap Re-aim.':'Aim cancelled. Pick a bed or press Enter to re-aim.';
    }
    if(landed&&!summary&&!out&&sight().pad&&(!warm||cancelled)){
      find('.lab-live b').textContent=cancelled?'Aim with the left stick or D-pad.':'Hold A / × on green or use the right stick ↓ ↑.';
    }
    const canStand=!!stance&&!last&&!visit;
    const offer=canStand&&!warm;
    find('[data-lab=warm]').hidden=!offer;
    find('[data-lab=replay]').hidden=offer;
    if(warm&&canStand)find('[data-lab=replay]').hidden=true;
    find('[data-lab=spread]').hidden=warm;
    find('[data-lab=free]').hidden=!warm||!canStand;
    find('[data-lab=help]').hidden=!warm;
    find('[data-lab=stance]').hidden=!canStand;
    find('[data-lab=trace]').hidden=canStand;
    find('[data-lab=trace]').textContent=summary?'Review':'Trace';
    const canSlow=warm&&!cancelled&&!summary&&!flick();
    find('[data-lab=pace]').hidden=!canSlow;
    find('[data-lab=pace]').setAttribute('aria-pressed',String(slow));
    find('[data-lab=pace]').title=slow?'Return the markers to full speed':'Slow the moving markers in this warm-up';
    find('[data-lab=again]').hidden=canSlow;
    find('[data-lab=again]').textContent=visit?.series&&summary?nextLabel():out?.done?'Retry '+visit.q[0]:shots.length===3?'New visit':'Re-aim';
    find('[data-lab=aim]').value=current;
    find('.lab-menu label').hidden=!!out?.done||!!visit?.series;
    document.body.classList.toggle('lab-precise',!spread);
    const spreadButton=find('[data-lab=spread]');
    spreadButton.setAttribute('aria-pressed',String(spread));
    spreadButton.textContent=spread?'Spread on':'Spread off';
    for(const el of root.querySelectorAll('[data-lab]')) el.disabled=el.dataset.lab!=='exit'&&(!landed||(!last&&['trace','replay'].includes(el.dataset.lab)));
  }
  function reset() {
    shots=[];summary=null;plan=null;index=0;landed=true;cancelled=false;
    out=visit&&!visit.series?finishVisit(visit.q,visit.route,[],visit.visitStart):null;
    if(warm)current=warmTargets[0];
    else if(visit?.series)current='T20';
    if(out){current=out.route[0];tally.replaceChildren();}
    summarySlip();label();
  }
  function roomLabel(){
    find('.lab-menu small').textContent=ground==='home'?'Practice at home':rooms[ground][0];
    find('.lab-menu strong').textContent=ground==='home'?'Free Throw':warm?'Warm-up':visit?.series?'Treble 20':'Throw Lab';
    root.classList.toggle('lab-warm',warm);
    find('[data-lab=exit]').classList.toggle('lab-go',!!beginLeg);
    find('[data-lab=exit]').textContent=academyBack?'‹ Academy':backToResult?'‹ Result':beginLeg?'Start leg':visit?.fromCalls?'‹ Calls':visit?.analysis?'‹ Analysis':visit?.booth?'‹ Booth':visit?.tour?'‹ Tour':visit?'‹ Route':visiting?'‹ Room':'‹ Home';
  }
  function open(id='pub',fromLocker=false,exercise=null){
    backToResult=null;
    academyBack=exercise?.academyBack||null;
    slow=false;visiting=fromLocker;warm=!!exercise?.warm;beginLeg=exercise?.beginLeg||null;
    visit=warm?null:exercise;rounds=[];
    const finish=!!visit&&!visit.series;
    root.classList.toggle('lab-finish',finish);
    slip.classList.toggle('lab-card',finish);
    slip.setAttribute('aria-label',visit?.series?'Treble 20 group and running total':visit?.setup?'Release trace for this setup':visit?'Release traces for this finish':'Your group and next drill');
    ground=id==='home'||Object.hasOwn(rooms,id)?id:'pub';
    coachLog=[];
    if(ground==='home')phone.open();
    roomLabel();
    log=[];logging=false;current='T20';spread=true;reset();
    root.hidden=false;
    document.body.classList.add('in-lab');
  }
  function close(){
    coach.close();coachLog=[];pace=null;
    if(ground==='home')phone.stop();
    if(panel.open)panel.close();
    slip.hidden=root.hidden=true;document.body.classList.remove('in-lab','lab-precise');
    rounds=[];log=[];shots=[];summary=null;plan=null;logging=false;
    const back=academyBack||backToResult||visit?.back,home=ground==='home'?'free':visit?.home;
    backToResult=null;
    visit=out=null;tally.replaceChildren();
    const launch=beginLeg;
    beginLeg=null;academyBack=null;warm=false;
    exit(visiting,back,home,launch);
  }
  function back(){
    if(!beginLeg)return close();
    // A second Escape must never start a match behind the player's back.
    find('[data-lab=exit]').focus({preventScroll:true});
    find('.lab-live b').textContent='Choose Start leg to play or Re-aim to practise.';
  }
  function select(bed) {
    if(plan&&plan.route[shots.length]!==bed)plan=null;
    current=bed;cancelled=false;
    label();
  }
  function arrival(shot,reading,controls){
    landed=true;
    // Only an actual solo arrival is evidence. Never export the private
    // coach buffer, or include an opponent, clinic, rehearsal or replay.
    const coaching=controls&&!warm&&!visit&&(ground!=='home'||phone.canCoach);
    const observed=coaching?{...shot,controls,press:controls.press}:shot;
    if(coaching){
      coachLog.push(observed);
      if(coachLog.length>12)coachLog.shift();
    }
    if(visit&&shot.aim===shot.centre&&shot.hit===shot.aim)shot={...shot,note:'On target. Keep that release.'};
    shots.push(shot);
    if(logging){
      log.push(shot);
      if(log.length>150)log.shift();
    }
    index=shots.length-1;
    if(ground==='home'){
      // A changed target has a new sight line. Keep the chosen point
      // within a bed when grouping or repeating a double.
      return phone.land(phone.trial?{...shot,controls}:phone.guided?observed:shot,false,shots.length===3?rangeReview(shots):null,reading);
    }
    if(visit&&!visit.series){
      out=finishVisit(visit.q,visit.route,shots.map(s=>s.hit),visit.visitStart);
      if(out.done)finishSlip();else current=out.route[0];
      label();
      return out.done?null:current;
    }
    summary=rangeReview(shots);
    if(summary&&visit?.series)rounds.push(shots.map(s=>s.hit==='T20'));
    if(warm){
      if(!summary)current=warmTargets[shots.length];
      label();
      if(summary){redraw();report();}
      return summary?null:current;
    }
    summarySlip();
    if(plan&&!summary)current=plan.route[shots.length];
    redraw();label();
    if(rounds.length===5)results();
    return plan?.route[shots.length];
  }
  function redraw(){if(summary)slates(shots,summary);}
  function tabs(active){
    const tab=(key,label)=>button(key,label,'aria-pressed="'+(key===active)+'"');
    return `<div class="lab-switch">${summary?tab('visit','Visit'):''}${shots.map((s,i)=>tab('shot-'+i,'Dart '+dartNo(i))).join('')}</div>`;
  }
  function report(){
    if(warm){
      firstVisitCard(panel,texture,shots,!!beginLeg,flick()?null:slow);
      show();return;
    }
    const {next,hits,total,verdict,span,mean}=summary;
    const compared=shots.some(s=>!s.noSpread);
    const gap=span==null?'Mean error':'Widest gap';
    const row=(s,i)=>`<li><span>${i+1}</span><b>${s.hit}</b><small>${points(s.points)}</small></li>`;
    panel.innerHTML=`<div class="lab-x"><small>Visit review · ${hits}/3</small>${button('angles','Angles','aria-haspopup="dialog"')}${button('close','Close ×')}</div>
      <h2>${verdict}</h2>
      ${tabs('visit')}
      <div class="lab-summary" aria-live="polite"><ol>${shots.map(row).join('')}</ol><strong>${total}</strong></div>
      <div class="lab-plot">
        <canvas width="504" height="480" role="img"></canvas>
        <div><small>${gap}</small><strong>${fmt(span??mean)}</strong>
        <p>${span==null?'Each aim point is centred.':'Furthest two tips apart.'}</p>
        <p class="lab-scale"></p>
        ${compared?button('compare','Before spread','aria-pressed="false"'):'<small>Spread off</small>'}</div>
      </div>
      <p class="trace-tip"></p>
      ${coachLog.length&&!visit?button('coach','Watch my throw · Kev','aria-haspopup="dialog"'):''}
      <div class="lab-next">
        <small>Next three · ${next.title}</small>
        <p>${next.tip}</p>
        ${button('drill','Try '+next.route.join(' → '),'class="lab-go"')}
      </div>`;
    if(visit?.series)panel.querySelector('.lab-next').innerHTML='<small>'+visitLabel()+'</small>'+
      '<p>'+(rounds.length===5?'See all five visits side by side.':'Keep all three darts on treble 20.')+'</p>'+
      button('drill',nextLabel(),'class="lab-go"');
    chart(false);
    show();
  }
  function chart(model){
    const canvas=panel.querySelector('.lab-plot canvas'),ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();ctx.translate(252,240);ctx.scale(1.21,1.21);
    const radius=plotVisit(ctx,summary.dots,model);ctx.restore();
    const set=model?shots.map(withoutSpread):shots;
    const total=set.reduce((sum,s)=>sum+s.points,0);
    const sides=(n,a,b)=>n===0?'centred':fmt(Math.abs(n))+' '+(n>0?a:b);
    canvas.setAttribute('aria-label',(model?'Before spread. ':'Landed. ')+summary.dots.map((d,i)=>{
      const p=model?d.line:d.hit;
      return 'Dart '+(i+1)+', '+sides(p.x,'right','left')+', '+sides(p.y,'high','low');
    }).join('. '));
    const compare=panel.querySelector('[data-lab=compare]');
    if(compare){
      compare.setAttribute('aria-pressed',String(model));
      compare.textContent=model?'Show hits':'Before spread';
    }
    const gap=panel.querySelector('.lab-plot strong');
    const stats=model?rangeReview(set):summary;
    gap.textContent=fmt(stats.span??stats.mean);
    const info=model?'Before spread':'Landed';
    panel.querySelector('.lab-x small').textContent=(model?'Projected':'Visit review')+' · '+stats.hits+' of 3 on target';
    panel.querySelector('h2').textContent=model?'Without spread':summary.verdict;
    panel.querySelector('.trace-tip').textContent=model
      ?'Same release, no random spread. Your score stays at '+summary.total+'.'
      :summary.line+'/3 on target before spread. '+(summary.span==null?'You changed aim points.':'Average error '+fmt(summary.mean)+'.');
    panel.querySelector('.lab-scale').textContent=info+' · Outer ring '+radius+' mm';
    panel.querySelector('.lab-summary strong').textContent=total;
    panel.querySelectorAll('.lab-summary li').forEach((el,i)=>{
      el.querySelector('b').textContent=set[i].hit;
      el.querySelector('small').textContent=points(set[i].points);
    });
  }
  function trace(){
    const shot=shots[index],stats=rangeStats(shots);
    const time=shot.path.at(-1)?.[0]||1;
    function line(i){
      return shot.path.map(p=>[8+394*p[0]/Math.max(1,time),66-56*p[i]].join(',')).join(' ');
    }
    const name=shot.input==='Stick'?'Right stick · '+shot.execution.pushMs+' ms':shot.input==='Button'?'Button':shot.input==='Space'?'Key hold':shot.input==='Flick'?'Flick':'Timed draw';
    const guide=shot.path.length>1?`<svg viewBox="0 0 410 132" aria-label="Horizontal and vertical release over time" role="img">
      <rect x="8" y="60" width="394" height="12" fill="#a9f6be15"/>
      <path d="M8 10H402M8 66H402M8 122H402" fill="none" stroke="#fff2cd40" stroke-dasharray="3 3"/>
      <polyline points="${line(3)}" fill="none" stroke="#63ebca" stroke-width="2.6"/>
      <polyline points="${line(4)}" fill="none" stroke="#ffd075" stroke-width="2.6" stroke-dasharray="6 3"/>
      </svg><div class="trace-key"><b>━ Line</b><b>┅ Height</b><span>${time} ms</span></div>`:'<p>Choose the Oche pad for a full release trace.</p>';
    const statsRow=[['Target',shot.aim],['No spread',shot.centre],['Landed',shot.hit],['Off aim',fmt(shot.deviation)]];
    const {fact,next}=practiceReplayCue(shot,warm&&shot.press?lessonDart(shot).tip:shot.note);
    panel.innerHTML=`<div class="lab-x"><small>${name} / ${shot.delivery} · ${shot.hand} hand</small>${button('angle','Angles','aria-haspopup="dialog"')}${button('close','Close ×')}</div>
      <h2>Release trace</h2>
      ${tabs('shot-'+index)}
      <dl>${statsRow.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="trace-chart">${guide}</div>
      <p><strong>${fact}</strong> ${shot.noSpread?'Spread was off.':'Grouping moved the point '+fmt(shot.spread)+'.'}${next?'<br><strong>Next throw</strong> · '+next:''}</p>
      <p class="trace-tip">The centre stripe is neutral. Above it means right or high. Below means left or low.</p>
      <div class="lab-buttons">${button('watch','Replay hit','class="lab-go"')}${!shot.noSpread?button('model','Play without spread'):''}</div>
      ${coachLog.length&&!visit&&!warm?button('coach','Watch my throw · Kev','aria-haspopup="dialog"'):''}
      <footer>${stats.hits}/${stats.n} on target · ${stats.line}/${stats.n} before spread · ${fmt(stats.mean)} average error</footer>`;
    show();
  }
  function showSetup(){
    const labels=setupLabels(readSetup?.());
    const hint=panel.querySelector('[data-comparison]');
    if(hint){
      const setup=practiceCue()?.setup;
      hint.hidden=!setup;
      hint.textContent=setup?'For this set · '+setup:'';
      label();
    }
    for(const item of panel.querySelectorAll('[data-fit-label]'))item.textContent=labels[item.dataset.fitLabel];
  }
  function settings(){
    if(ground==='home'&&phone.trial){phone.stats();return;}
    const pad=ground==='home'&&sight().pad;
    const help=pad&&find('[data-home=assist-line]:enabled:not([hidden])');
    const chase=ground==='home'&&phone.canChase?
      phoneButton('pick-chase','Chase your three','aria-haspopup="dialog"'):'';
    const actions=pad?phoneButton('games','Games','autofocus')+phoneButton('scores','Scores')+
      (help?button('pad-help',help.textContent):''):'';
    const mode=(key,name)=>button(key,name,'aria-pressed="'+((key==='flick')===flick())+'"');
    panel.innerHTML=`<div class="lab-x"><small>${warm?'Warm-up · three darts':visit?.series?'Practice · 5 visits at T20':'Practice · unlimited visits'}</small>${button('close','Close ×')}</div>
      <h2>${ground==='home'?'Free Throw settings':warm?'Warm-up settings':'Throw Lab'}</h2>
      ${pad?'<div class="lab-buttons">'+actions+'</div>':''}
      ${ground==='home'?phone.canCoach?'<div class="lab-buttons lab-pair">'+button('coach',coachLog.length?'Watch my throw · Kev':'Meet your coach · Kev','aria-haspopup="dialog"')+phoneButton('pick-pace','Compare paces · 12 darts','aria-haspopup="dialog"')+'</div>':'':coachLog.length&&!visit&&!warm?button('coach','Watch my throw · Kev','aria-haspopup="dialog"'):''}
      ${boardLayout?.control||''}
      ${ground==='home'?'':boardCard(ground,true,ground)}
      ${ground==='home'?'<div class="lab-buttons">'+button('practice-spread',spread?'Match spread on':'Spread off','aria-pressed="'+spread+'"')+chase+'</div>':'<p>Try another room with the same darts. Your match venue and scores stay as they are.</p>'}
      <p>${pad?'Use the D-pad to move and ← → to change a rival or standard. A / × selects. B / ○ goes back. Press Menu or Options to reopen a score.':ground==='home'?'Choose any bed on the board or use the target list. Each visit is collected automatically. Pick Games for a drill or an opponent. Tap Scores to mark your own throws.':warm?'Take one dart at each target. Aim for single 20, treble 20 and double 16. Review all three before playing again.':visit?.series?'Throw all 15 darts at treble 20. Use Move to compare views of the red. Open Trace to inspect a dart or Review to see a whole visit. After five visits, compare hits by dart position.':'Choose a bed on the board or use the target list. Throw three darts. Open Trace after a dart or Review after three. Try the suggested targets or choose your own.'}</p>
      <h3>My setup · <span data-fit-label="hand"></span></h3>
      ${ground==='home'&&phone.guided?'<p data-comparison role="status" hidden></p>':''}
      <div class="lab-buttons lab-pair">${button('footwork','Set your feet<span data-fit-label="feet"></span>','aria-haspopup="dialog"')}${button('grip','My grip<span data-fit-label="grip"></span>','aria-haspopup="dialog"')}</div>
      <p>Use <strong>Move</strong> or Q and E to see past a flight. Grip changes how the hand holds the dart on screen. Foot angle is a reminder. Neither gives an accuracy bonus.</p>
      <div class="lab-buttons">${button('lie','Dart angles &amp; markers','aria-haspopup="dialog"')}</div>
      <h3>With your real board</h3>
      <div class="lab-buttons lab-pair">${button('real','Test my setup · 18 darts','aria-haspopup="dialog"')}${ground==='home'&&phone.canCoach?button('film','Analyse my footage','aria-haspopup="dialog"'):''}</div>
      <h3>Two ways to throw</h3>
      <div class="lab-buttons">${button('devices','Touch, keys &amp; controller','aria-haspopup="dialog"')}</div>
      <p><strong>Aim</strong> · The thin inner ring is treble. The outer ring is double. Tap a bed or select it by name. The throw is the same for both.</p>
      <p><strong>Timed</strong> · Press as the arrow reaches green to set left or right. Pull straight down past PAUSE. Lift on either green pass to set height. A tick means both were on target. Off line? Slide back up to reset.</p>
      <p>On a keyboard, hold Space on green, trim with ← → and release on green.</p>
      <p><strong>Flick</strong> · Switch on Flick. Pull down, return straight up, then lift at your starting height. Space always uses timing.</p>
      <p>Float gives more time and a wider group. Drive is quicker and tighter. Spread adds a little random variation. Turn it off to see just your release.</p>
      <div class="lab-buttons">${button('hand',change('read')?'Left hand':'Right hand')}${mode('timed','Timed')}${mode('flick','Flick')}</div>
      <h3>Local session log</h3>
      <p class="trace-tip">When on, keep up to 150 darts for this session. Includes relative movement, target, projected and actual hit. Leaving the lab clears it. No upload or ranking.</p>
      <div class="lab-buttons">${button('log',logging?'Stop log':'Start log','aria-pressed="'+logging+'"')}${button('export','Export ('+log.length+')',log.length?'':'disabled')}${button('clear','Clear',log.length?'':'disabled')}</div>`;
    showSetup();
    boardLayout?.sync();
    show();
  }
  function show(){
    if(!panel.open)panel.showModal();
    else panel.querySelector('.lab-switch [aria-pressed=true]')?.focus({preventScroll:true});
    panel.scrollTop=0;
  }
  function save(){
    const url=URL.createObjectURL(new Blob([rangeExport(log)],{type:'application/json'}));
    const a=document.createElement('a');
    a.href=url;a.download='chalk-glory-throws.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  panel.addEventListener('change',e=>{
    if(e.target.matches('[data-grounds]'))cycleBoard(e.target,ground);
  });
  function restart(asWarm,half=slow){
    if(visit||!landed||!guard())return;
    if(panel.open)panel.close();
    warm=asWarm;slow=warm&&half&&!flick();
    if(warm)spread=true;
    roomLabel();reset();again();aim(current);
  }
  function how(){
    panel.innerHTML=`<div class="lab-x"><small>Warm-up · No match score</small>${button('close','Close ×')}</div>
      <h2>Take three darts</h2>
      <p>Start with the wide single 20. Move to the thin treble 20, then try double 16. You can always choose a different target.</p>
      <h3>${flick()?'Flick':'Press, pull, lift'}</h3>
      <p>${flick()?'Pull down to TURN. Come straight back up. Lift where you started.':'The first press sets left or right. Press the pad as the arrow enters green. Pull straight down past PAUSE. Your lift sets height. Lift on green, on the way down or back up. A tick means both were on target.'}</p>
      ${touch()?'':'<p>On a keyboard, hold Space on green and release on green. Press Esc to lower the dart.</p>'}
      <div class="lab-buttons">${button('devices','Touch, keys &amp; controller','aria-haspopup="dialog"')}</div>
      ${flick()?'':'<h3>More time to practise</h3><p>Choose <b>½ speed</b> to slow both markers. Follow the dot as it approaches. Press as it enters green. Pull down, then lift as the bar crosses green. You can use either pass. Choose <b>½ speed</b> again for full speed. Only this timed warm-up changes.</p>'}
      <h3>Keep your view clear</h3>
      <p><b>Set feet</b> remembers your foot angle and starting spot. Moving changes what you can see past a flight. Your foot angle is a reminder for your own board. <b>Move</b> lasts one visit.</p>
      <p><b>My grip</b> fits your hand to the dart. Your throw still sets the line and height. Try <b>Test my setup</b> at your own board to compare foot angles, barrel positions or finger contact.</p>
      <p>Look for the gold ring you aimed at and the white tip where you landed. Choose any dart for a slow replay.</p>
      ${button('close','Back to the board ›','class="lab-go"')}`;
    show();
  }
  function action(e) {
    const pick=e.target.closest('button[data-card]');
    if(pick){
      if(!landed||!guard())return;
      if(pick.dataset.card==='play'){
        ground=pick.closest('.board-guide').dataset.view;
        roomLabel();venue();panel.close();
      }else cycleBoard(pick,ground);
      return;
    }
    const b=e.target.closest('button[data-lab]');if(!b)return;
    const id=b.dataset.lab;
    b.blur();
    if(id==='exit'){close();return;}
    if(id==='close'){panel.close();return;}
    if(!landed||!guard())return;
    if(id==='film'){film(b);return;}
    if(id==='coach'){if(ground==='home')phone.watch();else showCoach();return;}
    if(id==='stance'){stance(b,warm?null:()=>restart(true));return;}
    if(id==='devices'){b.focus({preventScroll:true});controls();return;}
    if(id==='angle'||id==='angles'||id==='lie'){
      const guide=angles({trigger:b,shots:id==='lie'?[]:shots,index:id==='angle'?index:undefined});
      if(id==='lie')guide?.addEventListener('close',showSetup,{once:true});
      return;
    }
    if(id==='footwork'){
      const guide=stance(b);
      guide?.addEventListener('close',showSetup,{once:true});
      return;
    }
    if(id==='grip'){
      setGrip(b,()=>{
        showSetup();
        const hand=panel.querySelector('[data-lab=hand]');
        if(hand)hand.textContent=change('read')?'Left hand':'Right hand';
      });
      return;
    }
    if(id==='real'){testAtBoard(b);return;}
    if(id==='warm'){restart(true);return;}
    if(id==='help'){how();return;}
    if(id==='pace'&&warm&&!summary&&!flick()){slow=!slow;label();return;}
    if(id==='repeat-pace'&&warm&&summary&&!flick()){restart(true,!slow);return;}
    if(id==='continue'){if(beginLeg)close();else restart(false);return;}
    if(id==='free'){restart(false);return;}
    if(id==='again'&&summary&&warm){restart(true);return;}
    if(id==='pad-help'&&ground==='home'){
      // Rules can reuse this dialog. Finish closing Setup before opening them.
      panel.addEventListener('close',()=>{
        if(!root.hidden&&ground==='home')find('[data-home=assist-line]:enabled:not([hidden])')?.click();
      },{once:true});
      panel.close();return;
    }
    if(id==='practice-spread'&&ground==='home'){
      spread=!spread;document.body.classList.toggle('lab-precise',!spread);
      settings();return;
    }
    if(id==='spread'){spread=!spread;label();return;}
    if(visit?.series&&summary&&['again','quick','drill'].includes(id)){
      if(panel.open)panel.close();
      if(rounds.length===5)results();else nextRound();
      return;
    }
    if(id==='again'){
      if(out?.done||shots.length===3){reset();again();aim(current,visit?.firstMark);}
      else aim(current);
      return;
    }
    if(id==='compare'&&summary){chart(b.getAttribute('aria-pressed')!=='true');b.focus({preventScroll:true});return;}
    if((id==='drill'||id==='quick')&&summary){
      const next=summary.next;
      if(panel.open)panel.close();
      reset();plan=next;again();aim(plan.route[0]);
      return;
    }
    if((id==='trace'||id==='visit')&&summary){report();return;}
    if(id==='trace'){index=shots.length-1;trace();return;}
    if(id.startsWith('shot-')){index=clamp(+id.slice(5),0,shots.length-1);trace();return;}
    if(id==='settings'){settings();return;}
    if(id==='hand'||id==='timed'||id==='flick'){change(id);panel.close();label();return;}
    if(id==='log'){logging=!logging;settings();return;}
    if(id==='export'){save();return;}
    if(id==='clear'){log=[];logging=false;settings();return;}
    if(['watch','model','replay'].includes(id)&&shots.length){
      if(panel.open)panel.close();
      if(id==='replay'){replay.show(shots);return;}
      replay.show(shots.map(s=>id==='model'?withoutSpread(s):s),index);
    }
  }
  panel.addEventListener('click',action);
  root.addEventListener('click',action);
  slip.addEventListener('click',action);
  find('select').onchange=e=>{
    if(!visit?.series&&guard()&&landed&&(ground!=='home'||phone.ready&&!phone.chaseTarget)){
      const code=e.target.value;
      if(shots.length===3){warm=false;roomLabel();reset();again();}
      aim(code);
    }
    e.target.blur();
  };
  return {open,close,back,select,arrival,redraw,reset,refresh:label,moveSlot,
    film(sample=false){if(ground==='home'&&!root.hidden)film(find('[data-lab=settings]'),sample);},
    coach(onReturn){
      if(ground!=='home'||root.hidden)return;
      if(typeof onReturn==='function'){backToResult=onReturn;roomLabel();}
      phone.watch();
    },
    chase(){if(ground==='home'&&!root.hidden)phone.challenge();},
    comparePaces(){if(ground==='home'&&!root.hidden)phone.comparePaces();},
    get chaseTarget(){return ground==='home'?phone.chaseTarget:null;},
    browse(id){if(ground==='home'&&!root.hidden)phone.browse(id)},get inspecting(){return panel.open||coach.active||!!byId('throw-film')?.open;},get completed(){return !!summary;},get ground(){return ground;},
    pause(){
      // Setup is disabled while a visit still needs its score.
      const pending=ground==='home'&&root.dataset.phonePhase==='entry';
      find(pending?'[data-home=scores]':'[data-lab=settings]').click();
    },
    cancel(){cancelled=true;label();},fly(){if(ground==='home')phone.released();landed=false;label();},
    get slow(){return warm&&slow&&!flick();},get warm(){return warm;},get series(){return !!visit?.series;},get active(){return !root.hidden;},get pace(){return pace;},get spread(){return spread&&!phone.trial;},get limit(){return ground==='home'?phone.limit:visit?.q[1]||3;},
    get pins(){return visit?.pins||[];},
    get coachAim(){return ground==='home'?phone.trial?.aim||phone.guided?.mark:null;},
    get startingSide(){return ground==='home'?phone.spot??phone.guided?.side:visit?.startingSide;},
    // A resumed home visit keeps the dart number even without saved impact pixels.
    get priorCount(){return ground==='home'&&phone.limit?3-phone.limit:visit?.previous?.length||0;},
    get aiming(){return landed&&(ground==='home'?phone.ready:!out?.done&&shots.length<3);}};
}
