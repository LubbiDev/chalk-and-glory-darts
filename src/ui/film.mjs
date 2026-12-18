import {playsFor} from '../game/exhibition.mjs?v=180';
import {filmBox} from './call-film.mjs?v=180';
import {finalBroadcast} from './perfect.mjs?v=180';
import {refreshSpeakers} from './speaker.mjs?v=180';
import {finishSheet} from './film-study.mjs?v=180';
import {reviewPlan,reviewClock,followThrough} from '../game/film.mjs?v=180';

const names=['Director','Full','Oche','Player','Board','Detail','Front','Side','Reverse'];
const button=(key,label,content=label)=>`<button type="button" data-cut="${key}" aria-label="${label}">${content}</button>`;
const icon=d=>`<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const play=icon('M5 2L20 11L5 20Z'),pause=icon('M4 3H9V19H4ZM13 3H18V19H13Z');
const next='M3 3L15 11L3 19ZM16 3H19V19H16Z';

export function openReview(rival,tempo,audio,film,still,texture,playFrom,story){
  const plan=story?.finish||reviewPlan(tempo,rival.id);
  const {duration,chapters}=story||plan;
  const {grip,lead,visit,replay,separation,reaction,at,travel,from,darts,sights,featured}=plan;
  const clamp=t=>Math.min(duration,Math.max(0,t));
  const el=document.createElement('dialog');
  const name=rival.name.replaceAll('"','');
  const nation=playsFor(rival.id);
  const billing=nation?rival.archetype+'    ·    '+nation.country:rival.archetype;
  el.className='pl-review';
  el.setAttribute('aria-label',name+' · Throw analysis');
  const phases=['Walk-on','At the oche','Slow motion','Celebration'];
  el.innerHTML=`<div class="pr-screen">
      <div class="pr-scene"></div>
      <div class="pr-copy"><span></span><b>${name}</b><small></small></div>
      <div class="pr-orbit">
        ${button('spin-left','Turn camera left','‹')}
        ${button('reset','Reset full body camera','Reset view')}
        ${button('spin-right','Turn camera right','›')}
      </div>
      <div class="pr-wait" role="status">Taking to the stage…</div>
    </div>
      <div class="pr-bug"><strong>C<span>&amp;</span>G</strong><span></span>
        ${button('study','Study and play the '+from+' finish','Try '+from+' ›')}
      </div>
    ${button('sound','Enable sound','')}
    ${button('rate','Playback speed 1×. Change to 0.5×','1×')}
    ${button('back','Close film','<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 2L16 16M16 2L2 16"/></svg>')}
    <div class="pr-controls">
      <div class="pr-tools">
        ${button('toggle','Play',play)}
        ${button('prev','Previous frame',icon(next))}
        ${button('next','Next frame',icon(next))}
        <input type="range" min="0" max="${duration}" value="0" step=".001" aria-label="Film position">
        <output>0.00</output>
        <select aria-label="Throw camera">${names.map(c=>`<option value="${c.toLowerCase()}">${c==='Full'?'Full body':c}</option>`).join('')}</select>
      </div>
      <nav aria-label="Film chapters">${chapters.map(([title],i)=>button(i,title)+(!story&&i===1?button('grip','Grip in slow motion','Grip'):'')).join('')}</nav>
    </div>`;
  const find=s=>el.querySelector(s);
  const screen=find('.pr-screen'),scene=find('.pr-scene'),title=find('.pr-copy');
  const timeline=find('input'),cam=find('select'),toggle=find('[data-cut=toggle]');
  const reduced=still||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abort=new AbortController(),opt={signal:abort.signal};
  let rate=1,insert,feed,playing=false,handle,start=0,seconds=0,wake,mark='',lastTime=-1,renderSize,insets,orbit=0;
  const broadcast=story?finalBroadcast(el,story,audio,{run,seek,reduced}):null;
  const box=story?filmBox(el,story,audio,reduced):null;
  const analysis=finishSheet(el,rival,plan,texture);
  const previousView=audio.matchView;
  audio.setFilmRoom(true);
  let resumeFilm=false,taking=false,warmed=false;
  function leaveCard(){
    analysis.toggle(false);
    find('[data-cut=study]').focus({preventScroll:true});
    if(resumeFilm)run();
  }
  el.addEventListener('cancel',e=>{
    if(analysis.active){e.preventDefault();leaveCard();}
  });
  const strike=i=>{
    audio.playThud(darts[i].bed.ring,sights[i].x);
    if(audio.matchView==='replay')return;
    // Use the public hit. The house catches on after a pair of
    // trebles, and hesitates when a favourite double is missed.
    if(i===featured)audio.playCrowdRoar(1.18);
    else if(darts[i].isMatchDart)audio.playPubGasp();
    else if(darts[i].bed.ring==='T'||darts[i].bed.code==='BULL')audio.playStands(i===0?.31:.49);
  };
  const cues=broadcast?.cues||[
    [.02,()=>rate===1&&audio.playEntrance(rival.id,tempo,feed.stride)],
    [3.48,()=>audio.stopEntrance()],
    ...[0,1,2].flatMap(j=>{
      const t=visit+lead+at[j];
      return [[t,()=>audio.playOcheRelease('green')],[t+travel,()=>strike(j)]];
    }),
    [replay+.18,()=>audio.playDeepBreath()],
    [replay+1.43,()=>audio.playHeartbeat()],
    [separation,()=>audio.playOcheRelease('green')],
    [separation+travel*5,()=>strike(featured)],
    [reaction,()=>audio.playCrowdRoar(1.26)]
  ];
  function reveal(){
    clearTimeout(wake);
    el.classList.remove('quiet');
    if(playing)wake=setTimeout(()=>el.classList.add('quiet'),1600);
  }
  function resize(){
    const w=screen.clientWidth,h=screen.clientHeight;
    renderSize=[w/Math.max(1,h),Math.max(1,Math.min(1920,Math.round(w*(window.devicePixelRatio||1)),Math.round(1260*w/Math.max(1,h))))];
    // The Oche camera must remain fixed as the transport fades. Measure
    // its occupied rows on resize, never during a delivery or a seek.
    // Portrait already has a header and transport outside the frame.
    // Leave its caption below the shoes. Wide shots have clear corners.
    const bounds=screen.getBoundingClientRect();
    const top=Math.max(find('.pr-bug').getBoundingClientRect().bottom,find('[data-cut=sound]').getBoundingClientRect().bottom);
    const bottom=find('.pr-tools').getBoundingClientRect().top;
    const rail=Math.min(bottom,find('.pr-controls nav').getBoundingClientRect().top);
    const portrait=matchMedia('(orientation:portrait)').matches;
    const compact=Math.min(1,Math.max(0,(1120-w)/250,(1.75-w/h)*5));
    insets=portrait?{top:0,bottom:.05+78/h,rail:0}:
      {top:compact*Math.max(0,top-bounds.top)/h,bottom:Math.max(0,bounds.bottom-bottom)/h,rail:Math.max(0,bounds.bottom-rail)/h};
    if(story)insets.board={portrait,w,h,em:parseFloat(getComputedStyle(find('.pr-ledger')).fontSize)};
    if(feed&&story&&!warmed){
      // Warm the shooting camera behind the walk-on. First-use shader
      // compilation mid-cut can otherwise hide the start of the draw.
      warmed=true;
      const first=story.plans[0];
      feed.scout(first.visit+.06,...renderSize,'oche',0,insets,reduced,first);
    }
    if(feed)paint();
  }
  function paint(){
    const frame=broadcast?.frame(seconds);
    const {segment,age,landed,detailEnd}=frame||reviewClock(seconds,tempo,rival.id);
    const local=frame?.local??seconds;
    // While the viewer counts, keep the previous hits in view. The
    // chosen camera returns as the throw resumes.
    let lens=broadcast?.asking?(frame.landed?'bed':'front'):
      frame&&cam.value==='director'?frame.lens:cam.value;
    if(lens==='front'&&cam.value==='director'&&!broadcast?.asking)lens='cover';
    // The match camera has room for the release and the double
    // together in landscape. Portrait keeps the full-width cut.
    const finalWire=(story?.wire||story?.back)&&lens==='bed'&&frame.bed===frame.p.featured&&cam.value==='director';
    if((lens==='close'||finalWire)&&renderSize[0]>=1.46&&screen.clientWidth>=700)lens='split';
    el.classList.toggle('pr-split',lens==='split');
    if(frame)feed.cut(frame.p.bot);
    el.classList.toggle('wide',lens==='full');
    el.classList.toggle('approach',lens==='director'&&local<feed.stride*1.39+.22);
    el.classList.toggle('oche-right',lens==='oche'&&!feed.left&&(segment===1||segment===2));
    const player=lens==='player'&&(segment===1||segment===2);
    el.classList.toggle('player-eye',player);
    const cutaway=box?.paint(seconds,playing&&rate===1,cam.value==='director',renderSize[1]);
    // Carry the previous public visit across the cut to the next player.
    const stands=frame&&{seconds,frame,previous:story.plans[frame.index-1]};
    const clock=lens==='respect'?frame.p.reaction+Math.min(seconds-story.respect,2.5):local;
    const {angle,dist,returnView}=cutaway?{angle:0,dist:550}:feed.scout(clock,...renderSize,lens,orbit,insets,reduced,frame?.p,!playing,stands);
    el.classList.toggle('player-left',returnView==='right'||player&&feed.left);
    if((screen.dataset.returnView||'')!==(returnView||'')){
      if(returnView)screen.dataset.returnView=returnView;
      else delete screen.dataset.returnView;
    }
    const s=scene.style;
    s.setProperty('--shift',(Math.sin(angle)*11).toFixed(2)+'%');
    s.setProperty('--dolly',(1+Math.max(0,1-dist/550)*.34).toFixed(4));
    // Keep the current number on the throw through the flight.
    // The next dart takes over on the same beat as the board sound.
    const step=segment===1?Math.min(3,1+landed):segment===2?age<-.32?0:age<-.043?1:age<.045?2:
      landed===3?5:age>=followThrough&&['director','board','oche','player'].includes(cam.value)?4:3:0;
    const hands=cam.value==='detail'&&segment===1&&age<detailEnd;
    const stamp=segment+'/'+step+'/'+landed+'/'+hands+'/'+rate+'/'+!!insert;
    if(frame){
      broadcast.show(frame);
      if(segment!==mark){audio.setMatchView(segment===1?'rival':previousView);mark=segment;}
    }else if(mark!==stamp){
      mark=stamp;
      el.dataset.chapter=String(segment);
      audio.setMatchView(segment===2?'replay':segment===1?'rival':previousView);
      const last=darts[landed-1];
      const out=last?last.left:from;
      const equation=last?last.bed.code+'    ·    '+last.before+' − '+last.bed.value+' = '+last.left:'';
      find('.pr-bug>span').textContent=segment===2?'Replay  × '+(rate*.2).toFixed(rate===.25?2:1):
        (hands?'Grip':phases[segment])+(rate===1?'':'  × '+rate);
      title.querySelector('span').textContent=segment===0?billing:segment===1?'Dart  '+step+'  /  3':segment===2?'Dart '+(featured+1)+'   ·   '+20*rate+'% speed':'Signature celebration';
      title.querySelector('b').textContent=segment===2?['Address','Draw back','Release','Follow through','In flight','Game shot'][step]:
        segment===1&&!hands?(out?out+' left':'Game shot'):name;
      title.querySelector('small').textContent=hands?'How the spare darts change hands':
        segment===0?from+' to finish    ·    Favourite double   '+plan.bot.favDouble:
        segment===3?from+' out    ·    '+sights.map(d=>d.code).join('   '):
        segment===2&&landed<3?out+' left    ·    Last dart':equation||
        (feed.left?'Left':'Right')+'-handed    ·    '+(tempo<.35?'Quick':tempo>.5?'Measured':'Steady')+' rhythm';
      const active=insert?'grip':String(segment);
      el.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(active===b.dataset.cut)));
    }
    timeline.value=seconds;
    timeline.style.setProperty('--play',seconds/duration*100+'%');
    find('output').textContent=seconds.toFixed(2);
    timeline.setAttribute('aria-valuetext',(frame?chapters[frame.index][0]:hands?'Grip':phases[segment])+', '+seconds.toFixed(2)+' seconds');
  }
  function speed(value){
    rate=value;
    const control=find('[data-cut=rate]');
    control.textContent=rate+'×';
    control.setAttribute('aria-label','Playback speed '+rate+'×. Change to '+(rate===1?.5:rate===.5?.25:1)+'×');
  }
  // A single slow insert, like a live sports cutaway. Return to the
  // camera and speed the viewer chose as soon as the hands part.
  function restore(){
    if(!insert)return;
    cam.value=insert.camera;
    speed(insert.rate);
    insert=null;
    reveal();
    if(playing)start=performance.now()-seconds*1000/rate;
  }
  function setTime(t){
    seconds=clamp(t);
    if(seconds<grip.start||seconds>=grip.end)restore();
    // The new picture selects the acoustic perspective before its cue.
    // In particular, the replay gate must lift before the winning cheer.
    paint();
    if(playing)for(const [at,fn] of cues)if(lastTime<at&&seconds>=at&&seconds-at<.45)fn();
    lastTime=seconds;
  }
  function step(now){
    if(!playing||!el.open)return;
    // The first frame can have an earlier timestamp than the tap.
    const t=Math.max(seconds,(now-start)*.001*rate);
    const pauseAt=broadcast?.between(seconds,t);
    if(pauseAt){
      setTime(pauseAt.time);stop();
      broadcast.offer(pauseAt);
      return;
    }
    setTime(t);
    if(seconds>=duration)stop();
    else handle=requestAnimationFrame(step);
  }
  function stop(){
    box?.stop();
    if(playing){audio.stopEntrance();audio.stopFilmCrowd();}
    playing=false;
    cancelAnimationFrame(handle);
    toggle.innerHTML=play;
    toggle.setAttribute('aria-label',seconds>=duration?'Replay':'Play');
    reveal();
  }
  function run(){
    if(!feed)return;
    if(playing)return stop();
    box?.dismiss();
    if(seconds>=duration){seconds=0;lastTime=-1;broadcast?.restart();}
    start=performance.now()-seconds*1000/rate;
    playing=true;
    toggle.innerHTML=pause;
    toggle.setAttribute('aria-label','Pause');
    reveal();
    handle=requestAnimationFrame(step);
  }
  function seek(t,resume=false){
    if(!feed)return;
    stop();
    box?.dismiss();
    setTime(t);
    // A chapter button starts at the first beat, including a cue exactly
    // on its cut. Dragging the playhead must stay silent.
    if(resume){lastTime=seconds-.0001;run();}
  }
  function nudge(delta){seek((Math.round(seconds*60)+delta)/60);}
  let drag,justMoved=false;
  function spin(a){
    if(!feed)return;
    orbit=a;
    reveal();
    if(!playing)paint();
  }
  screen.addEventListener('pointerdown',e=>{
    if(!feed||cam.value!=='full'||!e.isPrimary||e.target.closest('button'))return;
    justMoved=false;
    drag={x:e.clientX,id:e.pointerId,from:orbit};
    screen.setPointerCapture(drag.id);
  });
  screen.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>5)justMoved=true;
    if(justMoved)spin(drag.from+dx*5.55/screen.clientWidth);
  });
  screen.addEventListener('lostpointercapture',()=>{drag=null;});
  el.addEventListener('keydown',e=>{
    reveal();
    if(broadcast?.asking||e.target===cam)return;
    // Direct links can open the poster and player on the same gesture.
    // Handle only the top layer, even if the browser groups their dialogs.
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation();
      if(!e.repeat){if(analysis.active)leaveCard();else el.close();}
      return;
    }
    if(analysis.active)return;
    if(cam.value==='full'&&e.shiftKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();spin(orbit+(e.key==='ArrowRight'?1:-1)*Math.PI/10);return;
    }
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();nudge(e.key==='ArrowLeft'?-1:1);}
    if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)run();}
    if(e.key==='Home'||e.key==='End'){e.preventDefault();seek(e.key==='Home'?0:duration);}
  });
  el.addEventListener('pointermove',reveal);
  el.addEventListener('focusin',reveal);
  el.addEventListener('click',e=>{
    const tag=e.target.closest('button')?.dataset.cut;
    if(analysis.active){
      if(tag==='return')leaveCard();
      if(tag==='take'){taking=true;el.close();}
      return;
    }
    if(tag==='back'){el.close();return;}
    if(tag==='sound'){
      const on=audio.toggle();
      box?.dismiss();
      if(!on){box?.stop();audio.stopEntrance();audio.stopFilmCrowd();}
      else if(!story&&playing&&feed&&rate===1&&seconds<.45)audio.playEntrance(rival.id,tempo,feed.stride);
      refreshSpeakers(audio);
      reveal();
      return;
    }
    if(!feed)return;
    if(tag==='quiz'){broadcast?.toggle();return;}
    if(tag==='study'){
      resumeFilm=playing;
      stop();
      const state=broadcast?.frame(seconds);
      analysis.toggle(true,state?(state.p===plan?state.landed:state.index>plan.idx?plan.darts.length:0):reviewClock(seconds,tempo,rival.id).landed);
      return;
    }
    const hidden=el.classList.contains('quiet');
    reveal();
    if(tag==='rate'){
      const resume=playing;
      stop();
      speed(rate===1?.5:rate===.5?.25:1);
      if(insert)insert.rate=rate;
      paint();
      if(resume)run();
      return;
    }
    if(tag==='grip'){
      if(!insert)insert={camera:cam.value,rate};
      cam.value='detail';
      speed(.25);
      seek(grip.start,true);
      return;
    }
    if(tag==='spin-left'||tag==='spin-right')spin(orbit+(tag==='spin-right'?1:-1)*Math.PI/8);
    else if(tag==='reset')spin(0);
    else if(justMoved&&!tag){justMoved=false;return;}
    else if(tag==='toggle'||!hidden&&screen.contains(e.target))run();
    else if(tag==='prev'||tag==='next')nudge(tag==='prev'?-1:1);
    else if(chapters[tag])seek(chapters[tag][1],true);
  });
  timeline.addEventListener('input',()=>seek(Number(timeline.value)));
  cam.addEventListener('change',()=>{
    if(!feed)return;
    if(insert){
      insert.camera=cam.value;
      restore();
    }
    // Keep the exact frame and result when changing lenses, including
    // the walk-on and the end of a paused or completed film.
    orbit=0;
    paint();
  });
  const observer=new ResizeObserver(resize);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();},opt);
  el.addEventListener('close',()=>{
    stop();
    box?.dispose();
    feed?.release?.();
    observer.disconnect();
    abort.abort();
    audio.setFilmRoom(false);
    audio.setMatchView(previousView);
    clearTimeout(wake);
    el.remove();
    if(taking)playFrom(plan);
  },{once:true});
  document.body.append(el);
  refreshSpeakers(audio);
  el.showModal();
  observer.observe(screen);
  toggle.focus({preventScroll:true});
  (async()=>{
    const source=await film(scene,story?.players[0]||plan.bot,story?.players[1]);
    if(!el.open){source?.release?.();return;}
    if(!source)throw Error('No preview');
    await box?.prepare();
    if(!el.open){source.release?.();return;}
    feed=source;
    find('.pr-wait').hidden=true;
    el.classList.add('ready');
    resize();
    const waiting=box?.invite(()=>{
      toggle.focus({preventScroll:true});
      run();
    });
    if(!waiting&&!reduced&&!document.hidden)run();
  })().catch(()=>{
    if(!el.open)return;
    find('.pr-wait').textContent='3D replay unavailable. You can still play this rival.';
    find('.pr-controls').hidden=true;
  });
  return el;
}
