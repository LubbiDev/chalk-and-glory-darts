// Trev's opening target at clinic pace. This is a dry run with no scatter,
// no score and no access to the live challenge or its random stream.
import {
  R_BOARD_EDGE,R_DOUBLE_OUT,parseBedCode,bedToXY,xyToBed,multiAxisConfigForDifficulty,applyMathFlowToConfig,applyBedAimProfile,
  ocheConfigForDifficulty,sampleOcheSway,sampleOcheReleaseV,evaluateOchePause,getEffectiveCorridorBounds,
  computeMultiAxisDrop,computeOcheThumbSteer,computeOcheDrawTempoMult
} from '../engine.mjs?v=176';
import {drawSpan,openingPhase,rememberGaugeFrame,lastGaugeFrame,releaseFrame,FLICK_TURN,delivery,drawCrossing,returnStroke,strokeReport,sweepAt,inReleaseWindow,throwReport,heldLine,inputTime,keyTrim} from '../game/delivery.mjs?v=176';

const bed=parseBedCode('T20'),target=bedToXY(bed.code,{rng:()=>.5});
const cfg=applyBedAimProfile(applyMathFlowToConfig(multiAxisConfigForDifficulty('relaxed','practice')),bed,target);
const pace=ocheConfigForDifficulty(cfg);
const signed=x=>Math.max(-1,Math.min(1,x));
const stamp=e=>inputTime(e.timeStamp,performance.now(),performance.timeOrigin);

// All inputs are in CSS pixels and milliseconds, just like the live pad.
export function practice(style,flick,audio){
  let arm,hand,last,frames;
  function painted(s){
    if(!hand&&!last)rememberGaugeFrame(frames,{u:s.u});
    if(hand&&s.locked&&!hand.flick)rememberGaugeFrame(hand.sweep??=[],{arc:s.arc,lock:hand.lock});
  }
  const line=now=>sampleOcheSway((now-arm)*.001*style.sway,pace,1,openingPhase());
  function reset(now=performance.now()){
    arm=now;hand=last=null;frames=[];
  }
  function lock(t,mult){
    hand.lock=t;
    hand.period=Math.max(.36,pace.releaseArcSec*mult*style.arc);
    audio.playOchePause(0);
  }
  function press(e,key,now=stamp(e)){
    if(hand)return;
    if(last){reset(now);return;}
    const u=lastGaugeFrame(frames,now)?.u??line(now);
    frames=[];
    const touch=e.pointerType==='touch';
    hand={id:key?'key':e.pointerId,key,at:now,x:e.clientX,y:e.clientY,touch,span:drawSpan(touch,flick&&!key),
      prev:{x:0,y:0,t:now},u,press:u,trim:0,trimAt:now,keySteerDir:0,pull:0,tick:-1,stroke:null,flick:flick&&!key};
  }
  function move(e,t=stamp(e)){
    const h=hand,dy=e.clientY-h.y,dx=e.clientX-h.x;
    if(h.flick){
      const s=h.stroke=returnStroke(h.stroke,dx,dy,t,h.span);
      h.pull=s.pull;
      h.u=s.u;
      if(s.ready&&h.lock==null)lock(t,1);
      return;
    }
    const prev=h.prev,point=h.prev={x:dx,y:Math.max(0,dy),t};
    h.pull=Math.max(0,Math.min(1,dy/h.span));
    if(h.lock==null){
      if(h.press==null&&h.pull>=.08&&dy>prev.y)h.press=line(drawCrossing(prev,point,h.span*.08).t);
      const stop=h.pull>=pace.pauseThreshold?drawCrossing(prev,point,h.span*pace.pauseThreshold):null;
      h.u=h.press==null?line(t):signed(h.press+computeOcheThumbSteer(stop?stop.x:dx,pace.steerGain,h.touch?18:10));
      if(h.press!=null&&h.move==null&&h.pull>=.12)h.move=drawCrossing(prev,point,h.span*.12).t;
      if(h.pull<.08)h.move=null;
      if(stop)lock(stop.t,computeOcheDrawTempoMult(stop.t-(h.move??h.at)));
    }else if(h.pull<pace.cancelThreshold){
      arm=drawCrossing(prev,point,h.span*pace.cancelThreshold).t;
      h.sweep=null;h.lock=h.move=h.press=null;h.tick=-1;h.u=line(t);h.restarted=true;
    }
  }
  function sample(now,lift=false){
    if(last)return last;
    const h=hand;
    if(h?.key&&h.lock==null){
      h.pull=Math.min(.78,.14+Math.max(0,now-h.at)/160);
      const at=h.at+(pace.pauseThreshold-.14)*160;
      if(now>=at)lock(at,1);
    }
    const locked=h?.lock!=null,stroke=h?.stroke;
    const elapsed=locked?(stroke ? .5 : sweepAt(now,h.lock,h.period)):0;
    const arc=lift&&locked&&!stroke?(releaseFrame(h.sweep,now,h.lock,elapsed)?.arc??elapsed):elapsed;
    const u=signed(h ? h.u+(h.key?keyTrim(h,now):0)+heldLine(now-arm,h.period,arc) : line(now));
    const v=locked?(stroke?.v??sampleOcheReleaseV(arc)):h?Math.min(.92,h.pull/pace.pauseThreshold*.92):0;
    const focus=evaluateOchePause(pace.pauseThreshold,locked?arc:.5);
    const limits=getEffectiveCorridorBounds(cfg,focus);
    const drop=computeMultiAxisDrop(bed,target,focus,u,v,cfg,true);
    const green=locked?inReleaseWindow(true,arc,v,limits.vSweet):Math.abs(u)<=limits.hSweet;
    if(locked&&!stroke){
      const i=arc>=2.02?3:arc>=1.5?2:arc>=1?1:arc>=.48?0:-1;
      if(i>h.tick){h.tick=i;audio.playOcheTick(i===0||i===2,i===3);}
    }
    return {u,v,arc,locked,limits,drop,green};
  }
  function lift(t){
    const s=sample(t,true),h=hand;
    if(!s.locked||t<h.lock||h.flick&&!h.stroke?.raised||!h.key&&h.pull<pace.cancelThreshold){
      reset(t);
      return h.restarted?'Reset. Start again on green.':h.flick?'Draw to TURN, then flick back up.':h.key?'Hold Space until the marker drops.':'Same dart. Pull past PAUSE first.';
    }
    const hit=xyToBed(s.drop.x,s.drop.y)||{code:'Miss',value:0};
    const report=h.flick?strokeReport(s.u,s.v,s.limits):throwReport(s.u,s.arc,h.period,s.locked,s.limits.hSweet,s.green);
    last={...s,hit,report};
    hand=null;
    return '';
  }
  function steer(dir,t){
    hand.trim=keyTrim(hand,t);
    hand.trimAt=t;hand.keySteerDir=dir;
  }
  reset();
  return {press,move,sample,lift,reset,steer,painted,get hand(){return hand;},get finished(){return !!last;}};
}

const panel=`
  <div class="rh-run">
    <div class="rh-face" aria-hidden="true">
      <canvas></canvas><div class="rh-target"></div><div class="rh-pin">
        <svg class="rh-dart" viewBox="0 0 110 34">
          <path d="M0 17L22 15.5H28V18.5H22Z" fill="#dbddd8" stroke="#091318" stroke-width=".7"/>
          <path d="M21 17L26 13H52L58 15H97V19H58L52 21H26Z" fill="#705b3a" stroke="#18120f" stroke-width="1.2"/>
          <path d="M24 16L27 14H51L55 16Z" fill="#ffe0a2"/>
          <path d="M28 13V21M31 13V21M34 13V21M41 13V21M44 13V21M47 13V21M50 13V21" stroke="#2d2015" stroke-width="1.15"/>
          <path d="M57 16H85" stroke="#c3d1db" stroke-width="1.5"/>
          <path d="M73 17L84 2H101L109 17L101 32H84Z" fill="#951d21" stroke="#251011"/>
          <path d="M73 17L84 2H101L109 17Z" fill="#c3352e"/>
          <path d="M82 17L94 2M90 17L102 4M82 17L94 32M90 17L102 30M74 17H108" stroke="#e9b65f" fill="none"/>
        </svg>
      </div>
      <div class="rh-label">Treble 20</div>
    </div>
    <div class="rh-coach">
      <div class="rh-head"><span>01 Line</span><span>02 Pull</span><span>03 Lift</span></div>
      <div class="rh-cue" role="status" aria-atomic="true"><strong></strong><span></span></div>
      <button class="rh-pad" type="button" aria-keyshortcuts="Space Enter Escape">
        <span class="rh-strip" aria-hidden="true"><i>5</i><i>1</i></span>
        <span class="rh-grip" aria-hidden="true">↓</span>
        <span class="rh-depth" aria-hidden="true"></span>
        <span class="rh-height" aria-hidden="true"><i></i></span>
      </button>
      <div class="rh-foot"><button class="rh-show" type="button">Show me</button><span></span><button type="button" class="rh-reset">Reset</button></div>
    </div>
  </div>`;

// Crop the game's sisal texture around the very same bed. The marker
// follows the engine's point on the board, including neighbouring beds.
function chart(face,texture,labels=true){
  const canvas=face.querySelector('canvas'),c=canvas.getContext('2d');
  const w=face.clientWidth,h=face.clientHeight;
  const k=Math.min(h/1.37,w/1.3);
  const r=texture.width/(2*R_BOARD_EDGE);
  canvas.width=w*2;canvas.height=h*2;
  c.scale(2,2);c.translate(w/2,h/2);
  c.beginPath();c.arc(0,target.y*k,(R_DOUBLE_OUT+.035)*k,0,2*Math.PI);c.clip();
  c.drawImage(texture,texture.width/2-r*w/(2*k),texture.height/2-r*(target.y+h/(2*k)),
    w*r/k,h*r/k,-w/2,-h/2,w,h);
  if(!labels)return k;
  c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.lineJoin='round';
  c.font='700 '+Math.min(30,h*.14)+'px '+getComputedStyle(face).fontFamily;
  for(const [x,n] of [[-1,5],[0,20],[1,1]]){
    const dx=x*k*.46,dy=-k*.414;
    c.strokeStyle='#060f11';c.strokeText(n,dx,dy);
    c.fillStyle=x?'#fff7de':'#ffda82';c.fillText(n,dx,dy);
  }
  return k;
}

// Phrase starts from the original recording. Always slice the actual script,
// including punctuation. Read all also works without a selected voice.
export function trevPhrases(quote,flick){
  const cues=flick?[[0,'Draw straight'],[2.8,'Try it here'],[5.5,'20, 19']]:
    [[0,'Hold on mate'],[2.8,'let me show'],[4.34,'Watch the line'],[6.4,'pull down past'],
     [8.73,'then lift'],[9.98,"Let's take"],[11.74,'20, 19']];
  const at=cues.map(([,start])=>quote.indexOf(start));
  if(at.some((n,i)=>n<0||i&&n<=at[i-1]))return [[0,quote]];
  return cues.map(([time],i)=>[time,quote.slice(at[i],at[i+1]).trim()]);
}

// One optional example at half speed. Feed the same pointer path through
// the same practice engine, including the measured pause and flick return.
// Frame drops cannot change the crossings or the release time.
export function showThrow(game,style,flick,touch,start){
  const span=drawSpan(touch,flick),depth=span*.78;
  const press=start+(Math.PI-openingPhase())*1000/(pace.swayFreq*style.sway);
  const bottom=press+520,turn=bottom+depth/.55;
  const point=clientY=>({pointerType:touch?'touch':'mouse',pointerId:'example',clientX:0,clientY});
  game.reset(start);
  let next=press,release=Infinity;
  return now=>{
    const time=start+(now-start)*.55;
    if(time>=press&&!game.hand&&!game.finished)game.press(point(0),false,press);
    while(next<=time&&next<=bottom){
      game.move(point(depth*(next-press)/520),next);next+=10;
    }
    if(game.hand?.lock!=null){
      release=flick?turn:game.hand.lock+game.hand.period*500;
      if(flick&&time>=bottom)game.move(point(Math.max(0,depth-(time-bottom)*.55)),Math.min(turn,time));
      // Hold the picture on the green crossing. The practice clock and
      // hand still release at the crossing, never late on a slow frame.
      if(time>=release+375)game.lift(release);
    }
    return {time:Math.min(time,release),elapsed:Math.min(press,time)-start,done:time>=release+1125};
  };
}

export function rehearseThrow(theater,texture,{flick,style,audio,quote,host,setFeet}){
  const paceStyle=delivery(style),game=practice(paceStyle,flick,audio);
  const controller=new AbortController();
  const on=(node,type,fn,capture=false)=>node.addEventListener(type,fn,{capture,signal:controller.signal});
  const fine=matchMedia('(pointer:fine)');
  const q=s=>theater.querySelector(s);
  const deck=q('#theater-deck'),tag=q('#theater-tag'),replay=q('#theater-replay');
  const play=q('#theater-skip'),practise=q('#theater-go'),actions=q('.theater-foot');
  const oldReplay=replay.textContent,oldTitle=replay.title;
  q('#theater-m-foot').replaceChildren();q('#theater-pager').replaceChildren();
  tag.innerHTML='<span class="rh-avatar"><img alt=""></span><b>Coach Trev</b><span class="rh-caption"></span>';
  q('.rh-avatar img').src=host.img();
  const read=document.createElement('button');
  read.type='button';read.className='rh-read';read.textContent='Read all';
  read.setAttribute('aria-controls','rh-transcript');read.setAttribute('aria-expanded','false');
  replay.before(read);replay.hidden=false;replay.textContent='Replay';replay.title='Replay Trev’s introduction';
  actions.append(play);play.textContent='Play now ›';practise.textContent='Practise 4 darts';
  deck.innerHTML=panel+'<section id="rh-transcript" hidden><blockquote></blockquote><button type="button">Try your throw</button></section>';
  const root=q('.rh-run'),pad=q('.rh-pad'),face=q('.rh-face'),pin=q('.rh-pin'),steps=root.querySelectorAll('.rh-head span');
  const title=q('.rh-cue strong'),copy=q('.rh-cue span'),foot=q('.rh-foot span'),resetButton=q('.rh-reset');
  const transcript=q('#rh-transcript'),caption=q('.rh-caption'),show=q('.rh-show');
  pad.setAttribute('aria-label','Practice pad. '+(flick?'Draw down to TURN, flick straight up and lift where you started. ':
    'Press on green to set left or right. Pull past PAUSE and lift on either green pass for height. ')+
    'Hold Space on green for line and release on green for height. Or press Enter for each. Escape resets.');
  let stanceButton,demo;
  if(setFeet){
    stanceButton=document.createElement('button');
    stanceButton.type='button';
    stanceButton.className='rh-stance';
    stanceButton.textContent='Set your feet';
    stanceButton.setAttribute('aria-haspopup','dialog');
    foot.after(stanceButton);
    on(stanceButton,'click',()=>{
      if(!game.hand&&!demo)setFeet(stanceButton);
    });
  }
  const phrases=trevPhrases(quote,flick);
  const words=q('#rh-transcript blockquote');
  const lines=phrases.map(([,phrase],i)=>{
    const line=document.createElement('span');
    line.textContent=phrase;
    if(i)words.append(' ');
    words.append(line);
    return line;
  });
  let frame,scale=1,note='',labels,offset=0,clock,spoken=-1;
  function text(node,s){if(node.textContent!==s)node.textContent=s;}
  function speak(studio=false){
    const start=studio?audio.ctx.currentTime+.018:performance.now()/1000;
    clock=studio?()=>audio.ctx.currentTime-start:()=>performance.now()/1000-start;
    spoken=-1;updateCaption();
  }
  function full(open){
    if(open&&(demo||game.hand))reset();
    transcript.hidden=!open;root.inert=open;root.hidden=open;
    read.setAttribute('aria-expanded',String(open));read.textContent=open?'Pad':'Read all';
    spoken=-1;updateCaption();
    if(!open)pad.focus({preventScroll:true});
  }
  function reset(msg=''){
    demo=null;game.reset();note=msg;paint();
  }
  function takeOver(e){
    if(demo){demo=null;game.reset(stamp(e)-offset);}
  }
  function paint(now=performance.now()){
    if(root.hidden)return;
    if(demo){
      const phase=demo(now);
      offset=phase.elapsed;
      if(phase.done){demo=null;game.reset(now);}
      else now=phase.time;
    }
    const s=game.sample(now),h=game.hand,key=h?.key;
    const stroke=h?h.flick:flick;
    const result=!!s.hit,step=result?3:s.locked?2:h?1:0;
    const print=!h&&s.drop.y<target.y+.22;
    if(labels!==print){
      labels=print;scale=chart(face,texture,labels);
    }
    const aligned=s.drop.horizZone==='green';
    const line=aligned?'On line':s.u<0?'Line left':'Line right';
    const where=s.v>0?'High':'Low';
    const height=s.green?'Good height':where+(s.arc>1?' · Rising':' · Falling');
    let cue,why;
    if(result){
      cue=(s.hit.ring?({S:'Single',T:'Treble',D:'Double'}[s.hit.ring]+' '+s.hit.sector):'Miss')+
        ' · '+s.hit.value+(s.hit.value===1?' point':' points');
      why=demo?'On line · Good height. Your turn.':s.green&&!aligned?line+' · Good height':s.report;
    }else if(!h){
      cue=stroke?'Draw straight down':fine.matches?'Pad or Space on green':'Press on green';
      why=note||(stroke?'Flick up and lift where you started.':'Press for left/right. Lift for height.');
    }else if(!s.locked){
      cue=stroke?'Draw down':key?'Hold Space':'Pull past PAUSE';
      why=stroke?'Draw to the turn line.':line+(key?' · Release sets height.':' · Lift sets height.');
    }else if(stroke){
      cue=!s.green?s.v>0?'Ease back down':'Flick back up':aligned?'Lift now':s.u<0?'Move right':'Move left';
      why=line+' · Lift at your starting height.';
    }else if(!s.green&&s.arc>1.5){
      cue='Window closed';why=key?'Press Esc to reset.':'Slide up to reset.';
    }else if(!aligned){
      // The green band measures height alone. Keep a wide line visible.
      cue=line;why=height+(key?' · Trim with ← →.':' · Lift sets height only.');
    }else{
      cue=s.green?demo?'Lift here':key?'Release now':'Lift now':key?'Release on green':'Lift on green';
      why=line+' · '+height;
    }
    text(title,cue);text(copy,why);
    text(foot,demo?s.locked&&s.green&&!result?'Watch the green':'Slow motion':result?'No score kept':key?'Esc to reset':stroke?
      fine.matches?'Space uses timing':'Flick mode':h?'Slide up to reset':'No score kept');
    if(stanceButton){
      const showSpot=!demo&&!h;
      if(foot.hidden!==showSpot)foot.hidden=showSpot;
      if(stanceButton.hidden===showSpot)stanceButton.hidden=!showSpot;
    }
    text(show,demo?'My turn':'Show me');text(resetButton,result?'Again':'Reset');
    const set=(key,value)=>{if(root.dataset[key]!==value)root.dataset[key]=value;};
    set('stage',result?'result':s.locked?'lift':h?'pull':'line');
    set('demo',String(!!demo));set('good',String(result?s.hit.code===bed.code:s.green&&aligned));set('stroke',String(stroke));
    const names=stroke?['1 Draw','2 Turn','3 Flick']:['1 Line','2 Pull','3 Height'];
    for(const [i,el] of steps.entries()){el.classList.toggle('active',i===step);text(el,names[i]);}
    root.style.setProperty('--u',(50+42*s.u)+'%');
    root.style.setProperty('--v',(50-42*s.v)+'%');
    root.style.setProperty('--window',42*s.limits.vSweet+'%');
    root.style.setProperty('--sweet',42*s.limits.hSweet+'%');
    const span=h?.span??drawSpan(!fine.matches,stroke);
    pad.style.setProperty('--draw',span*(stroke?FLICK_TURN:pace.pauseThreshold)+'px');
    root.style.setProperty('--pull',(h?Math.min(1,h.pull)*span:0)+'px');
    if(!demo&&!result)game.painted(s);
    pin.style.transform='translate('+s.drop.x*scale+'px,'+(target.y-s.drop.y)*scale+'px)';
    if(result){
      root.style.setProperty('--side',s.drop.x<.06?1:-1);
      root.style.setProperty('--lean',s.drop.y>target.y+.25?'12deg':'-23deg');
    }
    if(pad.getAttribute('aria-pressed')!==String(!!h&&!demo))pad.setAttribute('aria-pressed',String(!!h&&!demo));
  }
  function updateCaption(){
    const t=clock();
    let i=0;
    while(i+1<phrases.length&&phrases[i+1][0]<=t)i++;
    if(spoken===i)return;
    spoken=i;
    text(caption,transcript.hidden?phrases[i][1]:flick?'How to flick':'How to throw');
    lines.forEach((line,j)=>line.classList.toggle('active',i===j));
  }
  function animate(){
    if(!game.finished||demo)paint();
    updateCaption();
    frame=requestAnimationFrame(animate);
  }
  const resize=new ResizeObserver(()=>{
    if(!root.hidden&&face.clientWidth){scale=chart(face,texture,labels);paint();}
  });
  resize.observe(face);
  on(read,'click',()=>full(transcript.hidden));
  on(q('#rh-transcript button'),'click',()=>full(false));
  on(show,'click',()=>{
    if(demo)reset();
    else{
      note='';demo=showThrow(game,paceStyle,flick,!fine.matches,performance.now());
      paint();
    }
    pad.focus({preventScroll:true});
  });
  on(resetButton,'click',()=>{reset();pad.focus({preventScroll:true});});
  // Two activations give switch controls the same timed draw as Space.
  on(pad,'click',e=>{
    if(e.detail!==0)return;
    takeOver(e);
    if(game.hand?.key)note=game.lift(stamp(e));
    else if(!game.hand){note='';game.press(e,true);}
    paint();
  });
  on(pad,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    takeOver(e);
    if(game.hand)return;
    e.preventDefault();pad.focus({preventScroll:true});
    pad.setPointerCapture(e.pointerId);
    note='';game.press(e,false);paint();
  });
  on(pad,'pointermove',e=>{
    if(game.hand?.id!==e.pointerId)return;
    const batch=e.getCoalescedEvents?.();
    if(batch?.length)for(const row of batch)game.move(row);
    else game.move(e);
  });
  on(pad,'pointerup',e=>{
    if(game.hand?.id!==e.pointerId)return;
    game.move(e);note=game.lift(stamp(e));paint();
  });
  for(const type of ['pointercancel','lostpointercapture']){
    on(pad,type,e=>{if(game.hand?.id===e.pointerId)reset();});
  }
  function key(e){
    if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('dialog[open]'))return;
    const down=e.type==='keydown';
    if(e.key==='Tab'&&down){
      const buttons=[...theater.querySelectorAll('button')].filter(b=>b.offsetWidth&&!b.disabled&&!b.closest('[inert]'));
      const i=buttons.indexOf(document.activeElement);
      if(i<0||e.shiftKey&&!i||!e.shiftKey&&i===buttons.length-1){
        e.preventDefault();buttons[e.shiftKey?buttons.length-1:0].focus();
      }
      return;
    }
    if(e.key==='Escape'&&!transcript.hidden){if(down)full(false);}
    else if(e.key==='Escape'&&(game.hand||demo)){if(down)reset();}
    else{
      if(root.hidden||e.target.closest?.('#trev-theater button')&&e.target!==pad&&!game.hand?.key)return;
      if(e.key===' '){
        if(down&&!e.repeat)takeOver(e);
        if(down&&!e.repeat&&!game.hand){note='';game.press(e,true);}
        if(!down&&game.hand?.key)note=game.lift(stamp(e));
      }else if(game.hand?.key&&['ArrowLeft','ArrowRight'].includes(e.key)){
        game.steer(down?(e.key==='ArrowLeft'?-1:1):0,stamp(e));
      }else return;
    }
    e.preventDefault();e.stopPropagation();paint();
  }
  on(window,'keydown',key,true);on(window,'keyup',key,true);
  on(window,'blur',()=>{if(demo||game.hand)reset();});
  speak();animate();pad.focus({preventScroll:true});
  return {
    audioStart(){if(!controller.signal.aborted&&audio.ctx)speak(true);},
    replay(){full(false);speak();},
    stop(){controller.abort();resize.disconnect();cancelAnimationFrame(frame);},
    destroy(){
      actions.prepend(play);deck.replaceChildren();read.remove();
      replay.textContent=oldReplay;replay.title=oldTitle;
    }
  };
}
