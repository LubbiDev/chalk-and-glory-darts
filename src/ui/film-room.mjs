import {createExample} from './film-example.mjs?v=176';
import {createThrowFilm,formatFilmTime} from './throw-film.mjs?v=176';
import {createFilmMarks} from './film-marks.mjs?v=176';
import {createBoardCard} from './board-card.mjs?v=176';
import {castPortraitUrl} from './trev-portrait.mjs?v=176';

const button=(id,label,extra='')=>`<button type="button" data-film="${id}" ${extra}>${label}</button>`;
const primary='class="tf-primary"';
const format=ms=>formatFilmTime(ms);
const keyName=key=>key.toUpperCase();
const ready=c=>c.status==='ready';
const present=c=>ready(c)||c.status==='loading';
const clipTime=c=>c.displayMs??c.timeMs;
const set=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
const toggle=(el,on)=>el.setAttribute('aria-pressed',String(on));
const keys=['a','b'];

function panel(key){
  const name=keyName(key);
  return `<section class="tf-pane" data-slot="${key}">
    <div class="tf-pane-bar">
      ${button('select-'+key,'Clip '+name,'aria-label="Select clip '+name+'"')}
      <span data-time="${key}"></span>
      ${button('replace-'+key,'Replace','aria-label="Replace clip '+name+'"')}
      ${button('remove-'+key,'×','aria-label="Remove clip '+name+'"')}
    </div>
    <div class="tf-frame">
      <video data-clip="${key}" aria-label="Your throw · ${name}" muted playsinline preload="auto" disablepictureinpicture></video>
      <canvas data-mark="${key}" width="1" height="1"></canvas>
      <div class="tf-example-mark" hidden></div>
      <span class="tf-loading">Reading video…</span>
    </div><p data-release="${key}"></p></section>`;
}
function shape(){
  return `<header><div><small>Kev’s coaching room</small><h1>My throw</h1></div>
    <nav aria-label="Coach view">${button('review','Film room') }${button('practice','Practice card')}</nav>
    ${button('close','Close ×','aria-label="Close and clear clips and practice cards"')}</header>
    ${keys.map(k=>`<input data-file="${k}" type="file" accept="video/*,.mov,.mp4,.webm" hidden>`).join('')}
    <p class="tf-error" role="alert" hidden></p>
    <div class="tf-layout">
      <section class="tf-entry"><img alt="" src="${castPortraitUrl('kev','neutral')}">
        <div><small>At your own board</small><h2>Start with a good throw.</h2>
          <p>Keep the camera still and side on. Get your head, hand and feet in the picture. Film a whole visit so you can compare two throws from the same angle.</p>
          <div class="tf-buttons">${button('file-a','Choose a video',primary)}${button('skip','Just practise')}</div>
          ${button('example','Try a sample visit · 3 darts','class="tf-watch"')}
          <p class="tf-soft">Choose a clip you have permission to use. It plays muted on this device. Nothing is uploaded or saved by the game.</p>
        </div></section>
      <section class="tf-player" hidden>
        <div class="tf-pair">${panel('a') }${panel('b')}</div>
        <div class="tf-buttons tf-chapters" hidden></div>
        <div class="tf-timeline"><input data-scrub type="range" min="0" max="1" step="1" value="0" aria-label="Seek in selected video">
          <i class="tf-flag" aria-hidden="true"></i></div>
        <div class="tf-buttons tf-transport">
          ${button('play','Play',primary)}
          ${button('minus','−20 ms','aria-label="Skip back 20 milliseconds"')}
          ${button('plus','+20 ms','aria-label="Skip ahead 20 milliseconds"')}
          ${button('speed','¼×','title="Playback speed"')}
          ${button('loop','Loop','title="Loop half a second either side of release"')}
        </div>
        <div class="tf-buttons tf-main">${button('mark','Mark release A',primary)}
          ${button('jump','To release') }${button('sync','Sync clips')}</div>
        <div class="tf-buttons tf-clock" hidden>${button('stamp','Stamp release 1',primary)}${button('results','Visit card')}</div>
        <p class="tf-clock-note" role="status" hidden></p><p class="tf-offset"></p>
        <div class="tf-buttons tf-add">
          ${button('restore-a','Choose clip A') }${button('duplicate','Same video · throw B')}
          ${button('file-b','Another video')}</div>
        <p class="tf-stage-tip" role="status"></p>
      </section>
      <section class="tf-guide">
        <small>Side by side</small><h2>Follow the release</h2>
        <ol><li>Pause on the first frame where the dart leaves your fingers. Mark release A.</li>
          <li>Choose another throw in the same video or open a second clip. Mark B.</li>
          <li>Sync to compare both throws at the same point in time.</li></ol>
        <p class="tf-soft">A short step can stay on the same frame. If you filmed in slow motion, the clock follows the saved video.</p>
      </section>
      <section class="tf-example" hidden aria-live="polite"></section>
      <section class="tf-tools" hidden>
        <small>Compare a still</small><h2>What changed?</h2>
        <div class="tf-buttons">${button('point','Elbow')}${button('head','Head')}${button('angle','Angle')}${button('off','Hide')}</div>
        <p class="tf-mark-action"></p><p class="tf-reading" role="status" hidden></p>
        <div class="tf-buttons">${button('undo','Undo')}${button('clear','Clear marks')}</div>
        <p class="tf-soft">For angles, mark shoulder, elbow, then wrist. Compare with your own good throw from the same view. A turn towards the camera can change the angle on screen.</p>
        <p class="tf-soft">Look for a difference that repeats. A clip alone can’t tell you grip pressure or what caused a miss.</p>
        <p class="tf-coach-line" hidden></p>
        ${button('ask','Choose a practice routine',primary)}
      </section>
      <section class="tf-card" hidden></section>
    </div>
    <footer>Private to this device · Closing clears clips, marks and unsaved scores.</footer>`;
}

export function openFilmRoom({trigger,related,sample=false,suggestion=null}={}){
  if(document.getElementById('throw-film'))return;
  const root=document.createElement('dialog');
  root.id='throw-film';root.setAttribute('aria-label','My throw · private video and practice');
  root.setAttribute('data-pad-sequence','');
  root.innerHTML=shape();
  document.body.append(root);
  const find=q=>root.querySelector(q);
  const b=k=>find('[data-film="'+k+'"]');
  const field=k=>find('input[data-file="'+k+'"]');
  const slider=find('[data-scrub]'),issue=find('.tf-error');
  let view=suggestion&&!sample?'practice':'review',closed=false,film,marks,card,example,clockInfo;
  const tokens={a:null,b:null};
  const showError=message=>{
    issue.hidden=!message;set(issue,message||'');
    if(message)reveal(issue);
  };
  function close(returnFocus=true){
    if(closed)return;
    closed=true;
    example?.close();marks?.close();film?.close();card?.clear();
    for(const k of keys){field(k).value='';tokens[k]=null;}
    if(root.open)root.close();
    root.remove();
    if(returnFocus&&trigger?.isConnected)trigger.focus({preventScroll:true});
  }
  function source(){
    const state=film.state,k=state.selected,c=state[k];
    if(!ready(c)||c.seeking||state.playing)return null;
    return {ms:Math.round(clipTime(c)),clip:tokens[k],duration:Math.round(c.durationMs)};
  }
  function report(r){
    if(!r||closed)return;
    for(const k of ['point','head','angle','off'])toggle(b(k),r.tool===k);
    b('undo').disabled=!r.canUndo;b('clear').disabled=!r.canClear;
    set(find('.tf-mark-action'),r.action);
    const result=find('.tf-reading');
    result.hidden=!r.summary;set(result,r.summary);
    const pair=r.pair&&film.state.synced;
    const head=r.tool==='head',note=find('.tf-coach-line');
    note.hidden=!pair;
    set(note,head?'Compare the same ear with a fixed edge behind you. Does the shift repeat on hits too?':'Test the timing over three throws. See if the same movement repeats on the hits.');
    set(b('ask'),pair?(head?'Check your head position':'Test your elbow timing'):'Choose a practice routine');
  }
  // Leave the whole frame, scrubber and active controls on screen when
  // someone starts playback from a scrolled, short phone view.
  function reveal(el){
    const header=find('header'),box=root.getBoundingClientRect();
    const top=box.top+(getComputedStyle(header).position==='sticky'?header.offsetHeight:0)+4;
    const pos=el.getBoundingClientRect();
    if(pos.top<top||pos.top>top+14)root.scrollTop+=pos.top-top;
  }
  function seeFrame(){
    const frame=find('.tf-pane:not([hidden]) .tf-frame');
    if(!frame)return;
    const header=find('header'),rect=root.getBoundingClientRect(),pic=frame.getBoundingClientRect();
    const top=rect.top+(getComputedStyle(header).position==='sticky'?header.offsetHeight:0);
    const row=example?.active?find('.tf-transport'):find('.tf-clock').hidden?find('.tf-main'):find('.tf-clock');
    if(pic.top<top-1||row.getBoundingClientRect().bottom>rect.bottom+1)reveal(frame);
  }
  const visit=()=>{if(matchMedia('(max-width:710px), (max-height:445px)').matches)reveal(find('.tf-card'));};
  function timing(info,message=''){
    const on=!!info&&view==='practice',row=find('.tf-clock'),tip=find('.tf-clock-note');
    clockInfo=on?info:null;
    root.classList.toggle('tf-timing',on);
    row.hidden=tip.hidden=!on;
    find('.tf-main').hidden=on;
    find('.tf-stage-tip').hidden=on;
    b('loop').hidden=on;
    if(!on){readout(film.state);return;}
    // A visit needs its full original timeline, independent of any A/B marks.
    if(film.state.synced)film.sync(false);
    if(film.state.loopMs)film.loop(0);
    const {times,label}=info,count=times.length;
    set(b('stamp'),count===3?label+' · Three marked':label+' · Stamp release '+(count+1));
    b('stamp').dataset.full=String(count===3);
    b('stamp').disabled=!source()||count===3;
    const done=info.hits===null?'How many hit '+info.target+'? Open Visit card.':info.hits+' of 3 on '+info.target+'. See the visit card.';
    set(tip,message||(count===3?done:count?'Play to dart '+(count+1)+', then pause at release.':
      'Pause at the first release. Stamp all three in one video.'));
    readout(film.state);
    tip.classList.toggle('tf-issue',!!message);
    if(message)tip.scrollIntoView({block:'nearest'});
  }
  function readout(state){
    const c=state[state.selected];
    for(const k of keys)if(ready(state[k]))set(find('[data-time="'+k+'"]'),format(clipTime(state[k])));
    slider.value=String(Math.round(state.timeMs));
    slider.setAttribute('aria-valuetext',format(state.timeMs));
    const diff=c.markMs==null?null:clipTime(c)-c.markMs;
    const timingLabel=clockInfo?clockInfo.label+' · '+clockInfo.times.length+' of 3 marked · Clip '+keyName(state.selected):null;
    set(find('.tf-offset'),timingLabel||(ready(c)?(Number.isFinite(diff)?
      Math.abs(diff)<.5?'At release':Math.round(Math.abs(diff))+' ms '+(diff<0?'before':'after')+' release':
      format(state.timeMs)+' / '+format(c.durationMs))+(state.synced?' · A + B':' · Clip '+keyName(state.selected)):'Reading clip…'));
    b('mark').disabled=!ready(c)||c.seeking;
    if(!find('.tf-clock').hidden)b('stamp').disabled=!ready(c)||c.seeking||state.playing||b('stamp').dataset.full==='true';
    example?.paint(state);
    report(marks?.paint());
  }
  function refresh(state,event){
    if(closed)return;
    if(event==='close'){close(false);return;}
    if(event==='frame'||event==='seek'){
      if(event==='seek')set(b('play'),'Play');
      readout(state);return;
    }
    const k=state.selected,c=state[k],title=keyName(k),a=present(state.a),d=present(state.b);
    const any=a||d,has=ready(c),marked=c.markMs!==null;
    const both=keys.every(key=>ready(state[key])&&state[key].markMs!==null);
    const lesson=view==='practice';
    root.dataset.view=view;
    root.classList.toggle('tf-loaded',any);
    root.classList.toggle('tf-two',a&&d);
    toggle(b('review'),!lesson);toggle(b('practice'),lesson);
    find('.tf-entry').hidden=any||lesson;
    find('.tf-player').hidden=!any;
    find('.tf-guide').hidden=any||lesson;
    find('.tf-tools').hidden=!any||lesson;
    find('.tf-card').hidden=!lesson;
    for(const key of keys){
      const clip=state[key],slot=find('[data-slot="'+key+'"]');
      slot.hidden=!present(clip);
      slot.classList.toggle('tf-current',k===key);
      slot.querySelector('.tf-loading').hidden=ready(clip);
      toggle(b('select-'+key),k===key);
      b('select-'+key).disabled=!ready(clip);
      set(find('[data-release="'+key+'"]'),clip.markMs==null?'Release '+keyName(key)+' unmarked':
        'Release '+keyName(key)+' · '+format(clip.markMs));
      if(!ready(clip))set(find('[data-time="'+key+'"]'),'');
    }
    b('restore-a').hidden=a;
    b('duplicate').hidden=!ready(state.a)||d;
    b('file-b').hidden=!a||d;
    find('.tf-add').hidden=a&&d;
    const duplicate=both&&tokens.a===tokens.b;
    const gap=duplicate?Math.round(Math.abs(state.a.markMs-state.b.markMs)):0;
    b('sync').disabled=!both||duplicate&&!gap;toggle(b('sync'),state.synced);
    set(b('sync'),state.synced?'Unlink':'Sync clips');
    for(const id of ['play','minus','plus','speed','point','head','angle'])b(id).disabled=!has;
    slider.disabled=!has;
    b('loop').disabled=b('jump').disabled=!has||!marked;
    toggle(b('loop'),!!state.loopMs);
    set(b('loop'),state.loopMs?'Loop on':'Loop');
    set(b('speed'),state.rate===1?'1×':state.rate===.5?'½×':'¼×');
    b('speed').setAttribute('aria-label','Speed '+state.rate+' times. Change playback speed.');
    set(b('play'),state.playing?'Pause':'Play');
    set(b('mark'),(marked?'Re-mark ':'Mark release ')+title);
    const low=Math.round(state.fromMs),hi=Math.round(state.toMs);
    slider.min=String(low);slider.max=String(hi);
    const flag=find('.tf-flag');flag.hidden=!marked||hi<=low;
    if(!flag.hidden)flag.style.left=100*(c.markMs-state.fromMs)/(state.toMs-state.fromMs)+'%';
    const cue=!has?'Opening the video on this device…':
      !marked?'Pause when the dart leaves your fingers. Mark release '+title+'.':
      !both?a&&d?'Select the other clip and mark its release.':'Pick another throw from this clip, or a second video.':
      duplicate&&!gap?'These marks are on the same throw. Move B to the next release.':
      state.synced?'Aligned at release. Step through both throws together.':'Select Sync clips to line up the two releases.';
    set(find('.tf-stage-tip'),cue+(gap?' Releases are '+gap+' ms apart in this video.':''));
    if(event==='view'||event==='load'||event==='ready'||event==='remove')timing(card?.timing());
    // Entering rhythm can unlock the timelines and emit a newer state.
    readout(film.state);
    if(['play','sync','select','ready'].includes(event)&&has)seeFrame();
  }
  film=createThrowFilm({a:find('[data-clip=a]'),b:find('[data-clip=b]'),onChange:refresh,
    onError:message=>showError(message)});
  marks=createFilmMarks({a:find('[data-mark=a]'),b:find('[data-mark=b]'),read:()=>film.state,onChange:report});
  let savedTool='off';
  function show(next){
    if(view==='review'&&next==='practice')savedTool=marks.report?.tool||'off';
    if(next!==view)marks.setTool(next==='practice'?'off':savedTool);
    view=next;film.pause();refresh(film.state,'view');root.scrollTop=0;
    if(next==='practice'&&root.classList.contains('tf-loaded'))visit();
  }
  card=createBoardCard({root:find('.tf-card'),suggestion,source,focusCard:visit,pause:()=>film.pause(),showTiming:timing,stamp:seeFrame,
    back:()=>{
      if(!keys.some(k=>present(film.state[k])))field('a').click();
      else{film.pause();seeFrame();}
    },
    related:related?plan=>{close(false);related(plan);}:null});
  example=createExample({root,film,show,fail:showError,practice(){show('practice');card.choose('rhythm');}});
  root.addEventListener('cancel',e=>{e.preventDefault();close();});
  root.addEventListener('close',()=>close());
  root.addEventListener('input',e=>{if(e.target===slider)film.seek(Number(slider.value));});
  root.addEventListener('change',e=>{
    const el=e.target,key=el.dataset.file;
    if(!keys.includes(key))return;
    const file=el.files?.[0];el.value='';
    if(!file)return;
    showError('');marks.clear(key);tokens[key]=Symbol();
    film.load(key,file);
  });
  root.addEventListener('click',e=>{
    const hit=e.target.closest('[data-film]');
    if(!hit||hit.disabled)return;
    const id=hit.dataset.film,state=film.state,k=state.selected,c=state[k];
    if(id==='close'){close();return;}
    if(id==='example'){marks.setTool('off');savedTool='off';}
    if(example.act(id)){
      // Each chapter rebuilds Next and scrolls to the film. On a phone
      // the keyboard focus would otherwise land below the visible area.
      if(id==='advance'&&!e.detail)b('advance')?.scrollIntoView({block:'nearest'});
      return;
    }
    if(id==='ask'&&marks.report.pair&&state.synced){
      const focus=marks.report.tool==='head'?'head':'elbow';
      show('practice');card.choose(focus);return;
    }
    if(id==='review'||id==='practice'||id==='ask'||id==='skip'){
      show(id==='review'?'review':'practice');
      if(!e.detail&&(id==='ask'||id==='skip'))find('.tf-card :is([data-card=focus],[data-card=suggest],select)')?.focus();
      return;
    }
    if(id==='file-a'||id==='restore-a'||id==='file-b'||id.startsWith('replace-')){
      film.pause();field(id.at(-1)).click();return;
    }
    if(id.startsWith('remove-')){
      const key=id.at(-1);tokens[key]=null;
      marks.clear(key);film.remove(key);showError('');return;
    }
    if(id.startsWith('select-')){film.select(id.at(-1));return;}
    if(id==='duplicate'){tokens.b=tokens.a;marks.clear('b');showError('');film.duplicate();return;}
    if(id==='play'){if(state.playing)film.pause();else film.play();return;}
    if(id==='speed'){if(!film.rate(state.rate===.25?.5:state.rate===.5?1:.25))showError('This browser can’t change speed.');return;}
    if(id==='stamp'){
      card.mark(undefined,true);
      if(hit.disabled)b('results').focus({preventScroll:true});
      return;
    }
    if(id==='results'){
      film.pause();reveal(find('.tf-card'));
      if(!e.detail){
        const target=clockInfo?.times.length===3
          ? '[data-field=hits][data-value="'+(clockInfo.hits??0)+'"]'
          : '[data-card=set][aria-pressed=true]';
        find('.tf-card '+target)?.focus();
      }
      return;
    }
    if(id==='minus'||id==='plus'){film.step(id==='minus'?-20:20);seeFrame();return;}
    if(id==='mark'){film.mark();return;}
    if(id==='jump'){film.seek(c.markMs);seeFrame();return;}
    if(id==='loop'){film.loop(state.loopMs?0:500);return;}
    if(id==='sync'){
      if(!film.sync(!state.synced))showError('Choose two releases with some footage in common on either side.');
      else showError('');
      return;
    }
    if(['off','point','head','angle'].includes(id)){film.pause();marks.setTool(id);return;}
    if(id==='clear'){marks.clear();return;}
    if(id==='undo'){marks.undo();return;}
  });
  root.showModal();film.rate(.25);refresh(film.state,'open');
  if(sample)example.act('example');
  return {close};
}
