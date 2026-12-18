import {voices,replyHold,createCallSheet} from '../game/calls.mjs?v=183';
import {postedVisits} from '../game/visit-memory.mjs?v=183';
import {boothModes,tourOpening,boothBoard,boothOpening,boothDart,majorPressure,boothOutside,boothFinish,rivalCue,atOche,cueStamp,currentCue,visitCall,bustCall,introduction,onAir,studioExamples,studioVisit,targets,whatIf,reviewMoments} from '../game/commentary.mjs?v=183';
import {createCommentarySound,articulation,readTime,recordedCalls} from '../audio/broadcast.mjs?v=183';
import {resultFrame} from './cabinet.mjs?v=183';
import {createBooth} from '../render/booth.mjs?v=183';


const modeText={
  stadium:'World Tour and Club Nights. The booth camera appears when there’s room.',
  all:'Add friendlies to the coverage. The booth camera appears when there’s room.',
  captions:'World Tour and Club Nights with the live camera off.',
  off:'No live commentary. Replay analysis stays available.'
};
const stopFor=new Set(['miss_check','mark_rival','oche_prep','festival_count']);
const scoreFor=new Set(['chalk_visit','chalk_rem']);
const hide=(node,value)=>{if(node.hidden!==value)node.hidden=value;};
const find=(parent,selector)=>parent.querySelector(selector);
const title=(node,selector,value)=>{find(node,selector).textContent=value||'';};
const align=(panel,head)=>{panel.dataset.mic=head.speaker;title(panel,'.air-name',voices[head.speaker]);};
function text(panel,cue){
  align(panel,cue);
  title(panel,'q',cue.line);
}
const strip=(badge='')=>`<div class="air-strip">${badge}<b class="air-name"></b><q></q></div>`;
const settings=`<div class="air-settings"><label>Live commentary
  <select aria-label="Live commentary" data-air-mode>${Object.entries(boothModes).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('')}</select></label>
  <button type="button" data-air="sound"></button></div>`;
const studio=`<header><div><small>Chalk &amp; Glory Darts</small><h2 id="air-heading">The commentary box</h2></div>
  <button type="button" data-air="close" aria-label="Close commentary">Close ×</button></header>
  <div class="air-stage">
    <div class="air-screen">
      <div class="air-frame" aria-label="Des Ledger and Monty Mullins in the commentary box">
        <div class="air-picture" aria-hidden="true"></div>
        <div class="air-tags"><span>Des Ledger</span><span>Monty Mullins</span></div>
      </div>
      <div class="air-speech" role="status" aria-live="polite" aria-atomic="true">${strip('<small class="air-ident"></small>')}</div>
      <div class="air-timer"><i></i></div>
      <div class="air-transport">
        <button type="button" data-air="prev" aria-label="Previous moment">‹</button>
        <button type="button" data-air="play">Play again</button>
        <span data-air-index></span>
        <button type="button" data-air="next" aria-label="Next moment">›</button>
      </div>
    </div>
    <aside class="air-tactics">
      <small data-air-label></small><h3></h3>
      <div class="air-facts"><b data-air-aim></b><span>→</span><b data-air-hit></b></div>
      <p class="air-detail"></p>
      <div class="air-test">
        <div class="air-try"><h4>What if you hit…</h4><button type="button" data-air="throw" hidden></button></div>
        <div class="air-choices" role="group" aria-label="Try another bed"></div>
        <div class="air-answer" aria-live="polite"><strong></strong><p></p></div>
      </div>
    </aside>
  </div>
  <nav class="air-picks" aria-label="Choose a moment"></nav>
  <footer>${settings}<p class="air-note"></p></footer>`;

// One stage, one sound source and one clock for both the live cutaways
// and the analyst's desk. Never create a WebGL context per visit.
export function createCommentary({mastery,audio,coach,reducedMotion,tryVisit,onLine}){
  const dialog=document.createElement('dialog');
  dialog.id='air-desk';dialog.setAttribute('aria-labelledby','air-heading');
  dialog.innerHTML=studio;
  const card=document.createElement('aside');
  card.id='air-live';card.hidden=true;
  card.setAttribute('role','status');card.setAttribute('aria-live','polite');card.setAttribute('aria-atomic','true');
  card.innerHTML=`<div class="air-picture" aria-hidden="true"></div><div class="air-report">${strip()}<p></p></div>`;
  document.body.append(card,dialog);
  const get=q=>find(dialog,q);
  const play=get('[data-air=play]'),meter=get('.air-timer i'),soundButton=get('[data-air=sound]');
  const rail=document.getElementById('throw-rail'),score=document.getElementById('tv-score');
  const options=get('select'),videos=new Map([[dialog,get('.air-picture')],[card,find(card,'.air-picture')]]);
  const mode=()=>mastery.data.commentary||'stadium';
  const sound=createCommentarySound(audio,()=>coach.voiceOn&&(dialog.open||mode()!=='captions'));
  const live=m=>!!m&&onAir(m.event,mode());
  let renderer,ready=false,failed=false,warming=null,sequence=0,scene=null,raf=0;
  let moments=[],index=0,returnFocus=null,returnDart=null,prior=null,match=null,lastKey='';
  const chooseLine=createCallSheet(),results=new WeakMap();
  let lastEnd=-1e5,lastCue=null,region='',underReview=false,ending=null;
  const remembered=new Map(),visits=postedVisits(boothBoard);
  let unseenSix=null;
  let visible=false,firstLook=null,openingDue=true;
  function notify(cue){
    if(!cue&&!visible)return;
    visible=!!cue;
    try{onLine?.(cue)}catch{/* Optional sound must never interrupt scoring. */}
  }
  const now=()=>performance.now();
  const still=()=>reducedMotion.matches||mastery.data.stillCamera;
  const small=()=>window.innerWidth<600||window.innerHeight<450;
  const unmount=()=>{if(renderer?.canvas.parentNode)renderer.canvas.remove();};
  function warm(){
    if(warming||failed)return warming;
    warming=(async()=>{
      try{
        renderer=createBooth();
        renderer.canvas.className='air-camera';
        renderer.canvas.addEventListener('webglcontextlost',event=>{
          event.preventDefault();ready=false;
          if(scene)scene.lastDraw=-1;
        });
        renderer.canvas.addEventListener('webglcontextrestored',()=>{ready=true;});
        ready=await renderer.ready;
        if(ready)renderer.frame({width:320,height:180,reduced:true});
        return ready;
      }catch{
        ready=false;failed=true;return false;
      }
    })();
    return warming;
  }
  // There is time for shader compilation in the tournament lobby. Never
  // pay the first-use cost while a release is in progress.
  function prepare(){
    if(warming||failed||mode()==='off'||mode()==='captions')return;
    if('requestIdleCallback' in window)window.requestIdleCallback(()=>{
      if(!document.hidden&&document.querySelector('#tour-calendar[open],#players-lounge[open],#club-screen[open]'))warm();
    });
  }
  function stop(){
    sequence++;
    cancelAnimationFrame(raf);raf=0;
    if(document.hidden)firstLook=null;
    if(scene?.panel===card&&scene.everShown)lastEnd=now();
    notify(null);
    sound.stop();scene=null;region='';
    unmount();
    card.hidden=true;
    document.body.removeAttribute('data-on-air');
  }
  function draw(t,at,hold=false){
    const a=scene;
    if(!a||!ready||a.panel===card&&(card.hidden||card.dataset.picture==='no'))return;
    const reduced=still(),slot=videos.get(a.panel);
    if(renderer.canvas.parentNode!==slot){
      slot.append(renderer.canvas);
      a.lastDraw=-1;
    }
    if(a.lastDraw>=0&&at-a.lastDraw<(reduced?220:a.panel===card?39:15)&&!hold)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    if(!a.width||a.size!==window.innerWidth+'x'+window.innerHeight||a.lastDraw<0){
      a.width=Math.min(1600,Math.max(224,Math.round(slot.clientWidth*dpr)));
      // The live picture shares a row with its caption on phones.
      // Render the whole pair for its actual aspect, even on long lines.
      const ratio=a.panel===card&&slot.clientWidth?slot.clientHeight/slot.clientWidth:9/16;
      a.height=Math.round(a.width*Math.max(9/16,Math.min(1,ratio)));
      a.size=window.innerWidth+'x'+window.innerHeight;
    }
    const duration=a.talk,wordClock=Math.min(t,duration),cue=a.cue;
    const sample=a.take?.mouth;
    const mouth=t>=duration||hold||reduced?0:sample?sample[Math.floor(wordClock*60)]||0:
      articulation(cue.line,wordClock,duration);
    try{
      renderer.frame({voiced:!!sample,width:a.width,height:a.height,duration,
        time:cue.beat==='reply'?Math.min(t,duration+replyHold):wordClock,id:cue.id,line:cue.line,speaker:cue.speaker,beat:cue.beat,reduced,mouth,continuing:a.i>0});
      a.lastDraw=at;
    }catch{failed=true;ready=false;unmount();}
  }
  async function line(a,i){
    const token=++sequence;
    if(a.panel===card){
      notify(null);
      card.hidden=true;document.body.removeAttribute('data-on-air');
    }
    a.cue=a.list[i];a.i=i;a.shown=false;
    const cue=a.cue;
    a.start=null;a.take=null;a.lastDraw=-1;a.paused=false;
    const take=sound.load(cue.id);
    if(i+1<a.list.length)sound.load(a.list[i+1].id);
    if(a.panel===card&&mode()!=='captions'&&!warming&&!failed)warm();
    if(a.panel===dialog){
      play.textContent='Pause';play.disabled=true;
      await warm();
    }
    // A missing or very late clip must never stall the game.
    const limit=a.panel===dialog?2600:450;
    const data=take?await Promise.race([take,new Promise(resolve=>setTimeout(()=>resolve(null),limit))]):null;
    if(token!==sequence||scene!==a)return;
    if(a.panel===card&&coach.bar?.active){stop();return;}
    a.talk=readTime(cue.line);
    if(a.panel===card)a.data=data;
    else if(data&&sound.start(data)){a.take=data;a.talk=data.clip.duration;}
    a.duration=a.talk+(i+1<a.list.length?.11:a.panel===dialog?.25:Math.max(.42,Math.min(2.3,(cue.detail||'').length*.041)));
    if(cue.beat==='reply'&&!still())a.duration=Math.max(a.duration,a.talk+replyHold);
    a.start=now();
    text(a.panel,cue);
    if(a.panel===dialog){
      play.disabled=false;
      if(document.hidden)pause();
      else tick(a.start);
    }else{
      title(card,'p',cue.detail);
      region='';
    }
  }
  function tick(at){
    const a=scene;
    if(!a||a.start==null||a.done||a.paused||document.hidden)return;
    const elapsed=(at-a.start)/1000;
    const clock=a.take?sound.clock():null;
    if(a.take&&clock===null&&a.panel===card){stop();return;}
    let t=Math.max(0,clock??elapsed);
    if(a.take&&elapsed>t+1.8)t=elapsed;
    draw(t,at);
    if(a.panel===dialog)meter.style.transform='scaleX('+Math.min(1,(a.i+Math.min(1,t/a.duration))/a.list.length)+')';
    if(t>=a.duration){
      sound.stop();
      if(a.i+1<a.list.length){line(a,a.i+1);return;}
      if(a.panel===dialog){
        a.done=true;draw(a.duration,at,true);play.textContent='Play again';
      }else stop();
      return;
    }
    if(a.panel===dialog)raf=requestAnimationFrame(tick);
  }
  function start(panel,list){
    stop();
    scene={panel,list,done:false};
    line(scene,0);
  }
  function updateSound(){
    options.value=mode();
    const takes=recordedCalls.size>0;
    const enabled=audio.enabled&&coach.voiceOn;
    hide(soundButton,!takes);
    soundButton.textContent=enabled?'Mute voices':'Enable voices';
    title(dialog,'.air-note',modeText[mode()]+(!takes?' No recorded commentary voices.':!enabled?' Voices muted.':''));
  }
  let host=null,exercise=null,selectedBed=null;
  function answer(code,inspect=false){
    const shot=moments[index].shot;
    const result=whatIf(shot.from,shot.left,code,moments[index]);
    const area=get('.air-answer');
    title(area,'strong',result.chain);title(area,'p',result.text);
    area.dataset.good=String(result.good);
    selectedBed=code;
    exercise=!underReview&&tryVisit?studioVisit(moments[index],code):null;
    const launch=get('[data-air=throw]');
    hide(launch,!exercise);
    if(exercise)launch.textContent=(exercise.setup?'Set up with ':'Throw ')+exercise.route.join(' → ');
    if(inspect){
      // Keep the chosen bed and the working together on short screens.
      const overflow=area.getBoundingClientRect().bottom-dialog.getBoundingClientRect().bottom+12;
      if(overflow>0)dialog.scrollTop+=Math.ceil(overflow);
    }
    for(const button of get('.air-choices').children)button.setAttribute('aria-pressed',String(code===button.textContent));
  }
  function choose(n,move=false){
    index=(n+moments.length)%moments.length;
    const beat=moments[index],shot=beat.shot;
    title(dialog,'h3',beat.title);
    title(dialog,'[data-air-label]',[beat.label,shot.left+' dart'+(shot.left===1?'':'s')+' in hand'].join('   /   '));
    title(dialog,'[data-air-index]',(index+1)+'  /  '+moments.length);
    title(dialog,'.air-detail',beat.detail);
    title(dialog,'[data-air-aim]','Aimed '+shot.aim);
    title(dialog,'[data-air-hit]','Hit '+shot.hit);
    hide(get('.air-facts'),!underReview);
    const choices=get('.air-choices');
    const trying=choices.contains(document.activeElement);
    hide(get('.air-test'),!!shot.opening);
    exercise=null;selectedBed=null;
    choices.replaceChildren();
    if(!shot.opening){
      for(const code of targets(shot.from,shot.left,shot.aim,shot.hit,beat)){
        const option=document.createElement('button');
        option.type='button';option.textContent=code;option.onclick=()=>answer(code,true);
        choices.append(option);
      }
      const start=underReview||!beat.recovery?shot.aim:shot.hit;
      answer(start,trying);
    }
    const nav=get('nav');
    hide(nav,moments.length<2);
    get('[data-air=prev]').disabled=get('[data-air=next]').disabled=moments.length<2;
    Array.from(nav.children).forEach((node,i)=>node.setAttribute('aria-current',String(i===index)));
    const current=nav.children[index];
    if(trying)(choices.firstElementChild||current||play).focus({preventScroll:true});
    if(current)nav.scrollLeft=current.offsetLeft-(nav.clientWidth-current.offsetWidth)/2;
    if(move&&(small()||dialog.scrollHeight>dialog.clientHeight+1))dialog.scrollTop=0;
    updateSound();
    start(dialog,beat.lines);
  }
  function open(m,selected,onReturn,fromDialog=null){
    host=fromDialog;
    moments=m?reviewMoments(m,results.get(m)):studioExamples();
    if(!moments.length)return;
    underReview=!!m;
    returnDart=underReview?onReturn:null;
    dialog.dataset.mode=m?'review':'examples';
    returnFocus=document.activeElement;
    stop();
    coach.bar?.stop();
    title(dialog,'#air-heading',underReview?'The leg in review':'The commentary box');
    title(dialog,'.air-ident',underReview?'Replay':'In the box');
    const nav=get('nav');
    nav.replaceChildren();
    for(const [i,entry] of moments.entries()){
      const b=document.createElement('button');b.type='button';
      b.textContent=underReview?'Dart '+entry.ordinal+'  ·  '+entry.shot.from:entry.title;
      b.onclick=()=>choose(i,true);nav.append(b);
    }
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    choose(Math.max(0,moments.findIndex(q=>(m?q.ordinal:q.id)===selected)));
    return dialog;
  }
  function pause(){
    const a=scene;
    if(!a||a.panel!==dialog||a.done||a.start==null||a.paused)return;
    cancelAnimationFrame(raf);
    a.offset=Math.min(a.duration,Math.max(0,sound.clock()??(now()-a.start)/1000));
    sound.stop();a.paused=true;
    play.textContent='Resume';
  }
  function resume(){
    const a=scene;
    if(!a?.paused||a.panel!==dialog)return;
    a.paused=false;
    if(a.take&&a.offset<a.talk)sound.start(a.take,a.offset);
    a.start=now()-1000*a.offset;
    play.textContent='Pause';
    tick(now());
  }
  function close(){
    stop();dialog.close();
    returnDart?.(moments[index]?.ordinal);
    returnDart=null;
    if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
    returnFocus=null;moments=[];host=null;exercise=null;selectedBed=null;
  }
  function takeTurn(beat,bed,visit,origin=null){
    const focus=returnFocus,offset=origin?.scrollTop,top=dialog.scrollTop;
    if(dialog.open)close();
    if(origin?.open)origin.close();
    tryVisit({...visit,booth:true,home:origin?.id==='tour-calendar'?'season':origin?'locker':'career',
      back(){
        if(origin?.isConnected&&!origin.open){
          origin.showModal();
          origin.scrollTop=offset;
          if(focus?.isConnected)focus.focus({preventScroll:true});
        }
        open(null,beat.id,null,origin);
        if(bed)answer(bed);
        dialog.scrollTop=top;
        get('[data-air=throw]').focus({preventScroll:true});
      }});
  }
  function throwExample(id){
    const beat=studioExamples().find(b=>b.id===id),visit=studioVisit(beat,beat?.route?.[0]);
    if(visit&&tryVisit)takeTurn(beat,visit.route[0],visit);
  }
  options.onchange=()=>{
    mastery.data.commentary=options.value;mastery.save();updateSound();
  };
  dialog.addEventListener('click',e=>{
    const key=e.target.closest('button')?.dataset.air;
    if(key==='close'){close();return;}
    if(key==='throw'&&exercise&&!underReview){takeTurn(moments[index],selectedBed,exercise,host);return;}
    if(key==='next'||key==='prev'){choose(index+(key==='next'?1:-1),true);return;}
    if(key==='play'){
      if(!scene||scene.done){choose(index);return;}
      if(scene.paused){resume();return;}
      pause();
    }
    if(key==='sound'){
      if(!audio.enabled||!coach.voiceOn){
        if(!audio.enabled)audio.toggle();
        if(!coach.voiceOn)coach.toggleVoice(false);
      }else coach.toggleVoice(false);
      updateSound();choose(index);
    }
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.target.tagName==='SELECT')return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();choose(index+(e.key==='ArrowRight'?1:-1));
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dialog.open)pause();else stop();}});
  window.addEventListener('pagehide',e=>{
    stop();
    if(!e.persisted)renderer?.dispose();
  });
  function slot(m,aim,opponent){
    const w=window.innerWidth,h=window.innerHeight;
    const pos=m.finished?'end':opponent?'reply':'turn';
    const lane=document.body.classList.contains('throw-lane');
    const layout=m.finished?resultFrame(w,h):null;
    const key=[pos,w,h,aim,lane,ready,layout?.contactY,document.body.dataset.booth,document.body.classList.contains('left-handed'),score.clientHeight].join(':');
    if(region===key)return;
    region=key;
    const portrait=m.finished||opponent?w/h<1.18:lane||w/h<1.18,compact=w<600||h<440;
    let left=0,top=0,width=0,room=0,horizontal=false;
    if(m.finished){
      ({left,top,width,room}=layout);
      horizontal=true;
      card.style.setProperty('--booth-picture',Math.round(Math.min(.415*width,(room-6)*16/9))+'px');
    }else if(opponent){
      // Use the spare rail beside the opponent. Leave the board, throwing
      // hand and the score readable throughout the opponent's visit.
      const stage=document.getElementById('stage-cam').getBoundingClientRect();
      if(portrait){
        left=10;top=stage.top+12;width=w*.42-6;room=stage.height-24;
      }else if(h<=540){
        // The short split layout puts the scores below the throwing arm.
        // Use the vacated name strip above the player, in either stance.
        const r=score.getBoundingClientRect();
        left=r.left;top=Math.max(4,h-r.bottom);width=r.width;room=Math.min(80,r.top-top-4);
      }else{
        width=Math.min(366,w*.362);left=document.body.dataset.booth==='left'?12:w-width-12;
        top=h-Math.min(103,.19*h);room=h-top-6;
      }
    }else if(portrait){
      const r=rail?.getBoundingClientRect();
      if(!r||r.height<4||aim){
        card.hidden=true;document.body.removeAttribute('data-on-air');
        if(!aim)region='';
        return;
      }
      left=r.left;top=r.bottom+6;width=r.width;
      room=h-top-46;horizontal=true;
    }else{
      const r=score.closest('.prompt-plate')?.getBoundingClientRect()||score.getBoundingClientRect();
      left=r.left;top=r.bottom+12;width=r.width;
      room=h-top-(compact?53:60);
      if(aim){
        const cam=document.querySelector('#board-cam, #sight, #aim-sight')?.getBoundingClientRect();
        room=Math.min(room,(cam?.height?cam.top:h*.626)-top-5);
      }
    }
    const showImage=mode()!=='captions'&&ready&&(m.finished?room>=94&&width>340:
      room>=145&&!aim&&!opponent&&(horizontal?width>341:room>=width*9/16+102));
    card.dataset.position=pos;
    card.dataset.shape=horizontal?'row':'column';
    card.dataset.picture=showImage?'yes':'no';
    card.dataset.tight=width<220||room<100?'yes':'no';
    card.dataset.detail=(!m.finished||scene?.cue?.priority>=8)&&room>=(showImage&&!horizontal?width*9/16:0)+136?'yes':'no';
    card.style.left=Math.round(left)+'px';
    card.style.top=Math.round(top)+'px';
    card.style.width=Math.round(width)+'px';
    card.style.maxHeight=Math.round(Math.max(0,room))+'px';
    card.hidden=room<50||width<125;
    if(!card.hidden&&showImage&&horizontal){
      const shot=videos.get(card);
      if(shot.clientHeight>shot.clientWidth)card.dataset.detail='no';
      if(shot.clientHeight>shot.clientWidth)card.dataset.picture='no';
    }
    if(!card.hidden&&card.scrollHeight>room+1){
      card.dataset.detail='no';
      if(card.scrollHeight>room+1)card.dataset.picture='no';
      if(card.scrollHeight>room+1)card.hidden=true;
    }
    if(!card.hidden)document.body.dataset.onAir=pos;
    else document.body.removeAttribute('data-on-air');
    if(scene)scene.lastDraw=-1;
  }
  function deliver(m,cue,context='action',turn,stamp){
    if(!cue||dialog.open||!live(m)||document.hidden)return false;
    const perfect=['perfect','eight','setup','nine','race','awayNine','waitingNine'].includes(cue.id);
    if(coach.bar?.active&&!perfect)return false;
    const t=now(),finish=context==='end',pressure=cue.priority>=6;
    if(!finish&&context!=='tour'){
      if(lastCue===cue.id&&t-lastEnd<12000)return false;
      if(!pressure&&(scene||t-lastEnd<3200))return false;
      if((remembered.get(cue.id)||0)>t)return false;
    }
    if(scene?.panel===card&&scene.list[0]?.priority>cue.priority&&!finish)return false;
    const active=sound.clock()!==null;
    if(perfect){
      // A routine quip must never talk over the deciding double. Leave the
      // player's preferences intact for the next visit.
      coach.bar?.stop();
      coach.cancelExchange?.();
      if(!active&&audio.voiceSrc)audio.stopVoice();
    }else if(!active&&audio.voiceSrc&&coach.voiceOn&&audio.enabled&&!finish)return false;
    prior=cueStamp(m,turn,context);
    const lead=chooseLine(cue,finish,false);
    start(card,lead.reply?[lead,lead.reply]:[lead]);
    if(scene)scene.ticket={cue,finish,stamp};
    return !!scene;
  }
  function publish(a){
    if(a.shown)return;
    a.shown=true;a.everShown=true;a.start=now();
    if(a.i===0){
      const {cue,finish,stamp}=a.ticket;
      chooseLine(cue,finish);
      lastCue=cue.id;
      if(cue.id==='perfect')unseenSix=null;
      remembered.set(cue.id,a.start+(cue.priority>=6?5500:23000));
      if(stamp)lastKey=stamp;
      if(prior.context==='tour')openingDue=false;
      if(finish)results.set(prior.m,a.cue);
    }
    if(a.data&&sound.start(a.data)){
      a.take=a.data;
      a.duration+=a.take.clip.duration-a.talk;
      a.talk=a.take.clip.duration;
    }
    const {id,speaker,line,beat,detail,priority}=a.cue;
    notify({id,speaker,line,beat,detail,priority,context:prior.context,duration:a.duration,
      audible:!!a.take});
  }
  function begin(m,options){
    if(m!==match){
      if(ending?.m!==m)ending=null;
      match=m;lastKey='';firstLook=null;openingDue=true;
      if(scene?.panel===card&&prior?.m!==m)stop();
    }
    return visits.begin(m,options);
  }
  function reset(){
    if(scene?.panel===card)stop();
    ending=null;prior=null;match=null;lastKey='';lastCue=null;lastEnd=-1e5;
    remembered.clear();visits.reset();firstLook=null;unseenSix=null;
  }
  function frame(m,ch,blocked,aim,flying){
    if(firstLook&&(blocked||dialog.open||document.hidden||!live(m)||ch?.noPeekFdi))firstLook=null;
    if(!live(m))openingDue=true;
    if(unseenSix&&(unseenSix.m!==m||!live(m)||m.dartsThrown!==6||m.finished))unseenSix=null;
    if(dialog.open)return;
    if(!live(m)||blocked||!ch||ch.kind!=='match501'||document.hidden){
      ending=null;
      if(scene)stop();
      return;
    }
    if(m!==match)begin(m);
    const rival=!!ch.onOche||!!ch.actor;
    if(scene&&!currentCue(prior,m,ch))stop();
    const marked=scene&&prior.context==='marked';
    const handover=rival&&ch.phase==='chalk_rem'&&ch.replySaved;
    if(!m.finished&&(stopFor.has(ch.phase)||scoreFor.has(ch.phase)&&!marked&&!handover||ch.noPeekFdi)){
      if(scene)stop();
      return;
    }
    // Reserve one visible introduction per fixture or switch-on, including
    // an away start with manual marking. No numbers from unmarked darts.
    if(openingDue&&!scene&&!m.finished&&!aim&&!flying&&!ch.inFlight&&!ch.skipping&&!ch.visitHold&&
       ch.phase==='throw'&&!ch.onOche?.length&&!ch.bust&&(rival||!ch.replySaved)){
      const welcome=tourOpening(m,visits.board(m));
      if(!welcome)openingDue=false;
      else deliver(m,welcome,'tour',ch,[rival?'r':'p',m.visitNum,m.dartsThrown,m.awayDarts,ch.darts?.length||0].join('/'));
    }
    if(m.finished){
      if(ending&&now()-ending.showAt>4000)ending=null;
      const banner=document.getElementById('levelup-banner').classList.contains('show');
      if(!banner||document.body.classList.contains('hold-finish')){if(scene)stop();return;}
      if(ending?.m===m&&now()>=ending.showAt&&deliver(m,ending.cue,'end'))ending=null;
    }else if(!flying&&!ch.inFlight&&!ch.skipping&&!ch.actor&&!ch.teamMate&&!ch.visitHold&&
             (ch.phase==='throw'||handover)&&(rival?!ch.countAway:!ch.replySaved&&!ch.bust)){
      const count=(rival?ch.onOche:ch.darts)?.length;
      const board=visits.board(m);
      // Observe only the uninterrupted space before the player's first
      // aim. Never hold play or look at a future release to fit a line.
      if(!rival&&count===0&&majorPressure(board)){
        if(firstLook?.turn!==ch||firstLook.visit!==m.visitNum)
          firstLook={turn:ch,visit:m.visitNum,start:now(),ms:0};
        if(aim)firstLook.closed=true;
        if(!firstLook.closed)firstLook.ms=now()-firstLook.start;
      }
      const stamp=[rival?'r':'p',m.visitNum,m.dartsThrown,m.awayDarts,count].join('/');
      if(count<3&&stamp!==lastKey&&scene?.ticket?.stamp!==stamp){
        const opening=!count&&!m.dartsThrown&&!m.awayDarts;
        const first=opening&&m.event?.edition!==3&&(board?boothOpening(m,board,visits.firstFinal(m)):!rival&&introduction(m));
        const missed=board&&!count&&m.doubleIn&&boothOutside(visits.read(m));
        let cue=rival?(board&&rivalCue(m,ch)):atOche(m,ch);
        // Portrait marking can leave no space for the six-dart call.
        // Use the next clear oche only if it has never reached the screen.
        if(!cue&&!rival&&!count&&unseenSix&&ch.liveRem===unseenSix.score&&m.playerScore===ch.liveRem)
          cue=unseenSix.cue;
        if(board&&cue)cue=boothDart(m,board,rival?1:0,rival?ch.awayLive:ch.liveRem,cue,count);
        if(cue?.checkPace&&(firstLook?.turn!==ch||firstLook.visit!==m.visitNum||
           firstLook.ms<1000*readTime(cue.line)))cue=null;
        const take=missed||(first&&(!cue||first.priority>=cue.priority)?first:cue);
        if(take)deliver(m,take,rival?'rival':'action',ch,stamp);
        else lastKey=stamp;
      }
    }
    if(!scene)return;
    if(coach.bar?.active||m!==prior?.m||m.finished&&prior.context!=='end'||rival&&prior.context==='action'){
      stop();return;
    }
    if(scene.start==null)return;
    slot(m,aim&&!m.finished,rival);
    if(card.hidden){
      if(scene.shown||m.finished)stop();
      return;
    }
    if(card.getClientRects?.().length===0)return;
    publish(scene);
    tick(now());
  }
  return {
    prepare,open,live,frame,stop,throwExample,begin,post:visits.post,reset,
    // Include the clean landing shot and audio preparation in the same
    // reservation as the call. No one-frame gap for a portrait trophy.
    get holdingResult(){return !!ending||scene?.panel===card&&prior?.context==='end';},
    get showing(){return dialog.open;},
    scored(m,ch){
      const cue=visitCall(m,ch);
      if(majorPressure(visits.board(m))&&['setMiss','matchMiss','high'].includes(cue?.id))return false;
      const delivered=deliver(m,cue,'marked',ch);
      if(delivered&&cue.id==='perfect')unseenSix={m,cue,score:m.playerScore};
      return delivered;
    },
    bust(m){
      if(majorPressure(visits.board(m)))return false;
      return deliver(m,bustCall(m),'marked');
    },
    result(m,won,partner,visit){
      // Let the winning dart settle on screen before starting the
      // reaction so that the first half-second is visible and audible.
      stop();
      const board=visits.board(m)??boothBoard(m);
      const cue=boothFinish(m,won,partner,visit,board,visits.read(m));
      ending={m,cue,showAt:now()+(won&&!still()?840:0)};
    }
  };
}
