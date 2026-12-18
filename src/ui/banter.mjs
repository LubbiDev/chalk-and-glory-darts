import {pubBook,sceneFor} from '../game/lingo.mjs?v=183';
import {trevClips,clipEdits,bevRecording} from '../audio/voices.mjs?v=183';
// Independent of the coaching bubble. The commentary can never close an
// exercise, move a button or consume the player's next throw.
export function createBanter({mastery,cast,audio,coach}){
  const root=document.getElementById('pub-call');
  const menu=document.getElementById('bar-book');
  const title=key=>cast[key].alt.split(' (')[0];
  let serial=0, timer, current, currentLine=null, browserVoice=null, running=false;
  let key='breakfast', take=0, silentThrough=0;
  // A brief reaction belongs to one landing. A visit story can carry
  // into the next camera, but must never start after the next score.
  let dart=0, visit=0, source=null;
  // A story can start over the chalk keys and finish in the rival's
  // camera. Follow the actual cut rather than the first line's layout.
  const plate=document.getElementById('tv-score')?.parentElement;
  const camera=document.getElementById('stage-cam');
  function positionCaption(){
    if(root.hidden)return;
    root.style.setProperty('--talk-top',(plate?.getBoundingClientRect().bottom||140)+'px');
    if(camera)root.style.setProperty('--talk-stage',camera.getBoundingClientRect().top+'px');
  }
  const layout=typeof ResizeObserver==='function'?new ResizeObserver(positionCaption):null;
  function cancelVoice(){
    if(browserVoice){
      browserVoice.onend=browserVoice.onerror=null;
      window.speechSynthesis?.cancel();
      browserVoice=null;
      audio.duckAmbience(false);
    }
  }
  function silence(){
    silentThrough=serial;
    cancelVoice();
  }
  function stop(){
    ++serial;
    clearTimeout(timer);
    if(running && currentLine?.clipId===trevClips.lastPlayedId) audio.stopVoice();
    if(running)trevClips.cancelPending();
    running=false;
    currentLine=null;
    source=null;
    cancelVoice();
    root.hidden=true;
    layout?.disconnect();
  }
  function card(line){
    return `<img alt="" src="${cast[line.who].img(line.who==='kev'?'proud':'tease')}"><div><b>${title(line.who)}</b> <span>${line.txt}</span></div>`;
  }
  function read(line,done){
    if(line.who==='bev'||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
    const u=coach.browserLine(line.txt,line.who);
    browserVoice=u;
    u.onstart=()=>{if(browserVoice===u)audio.duckAmbience(true);};
    u.onend=u.onerror=()=>{if(browserVoice===u){browserVoice=null;audio.duckAmbience(false);done();}};
    window.speechSynthesis.speak(u);
  }
  function speaking(){
    return audio.enabled&&coach.voiceOn&&(audio.voiceSrc||browserVoice||coach.browserSpeaking);
  }
  function afterSpeech(ticket,delay,task){
    clearTimeout(timer);
    const advance=()=>{
      if(ticket!==serial)return;
      if(speaking()){timer=setTimeout(advance,80);return;}
      task();
    };
    timer=setTimeout(advance,delay);
  }
  // Keep the current sentence intact. A later score replaces only the
  // waiting reaction. Menus, replays and stage changes can still stop it.
  function deferWhileSpeaking(task){
    if(coach.onDuty===false)return false;
    if(!speaking())return false;
    running=true;
    const ticket=++serial;
    afterSpeech(ticket,80,()=>{stop();if(ticket>silentThrough)task();});
    return true;
  }
  function landed(endVisit=false){
    dart++;
    if(endVisit)visit++;
    if(!source||source.live())return;
    // Cancel a pending decode, or retire a silent subtitle immediately.
    // Only a sentence already on the speaker gets to finish. Identify its
    // original dart until the last syllable, then drop any further reply.
    if(!speaking()){
      // The voice may have just ended with another visit already
      // waiting on it. Don't invalidate the newer ticket.
      if(serial===source.ticket)stop();
      return;
    }
    const name=root.querySelector?.('b');
    if(name&&source.label)name.textContent=title(currentLine.who)+' · '+source.label;
    if(serial===source.ticket)afterSpeech(++serial,0,stop);
  }
  function play(id,{sample=false,allowInGhost=false,checkout=false,current=null,rival=false,reaction=null,bed='',liveVisit=false}={}){
    if(coach.onDuty===false)return false;
    if((!reaction&&!(id in pubBook))||(!sample && (mastery.data.quietBar||(!allowInGhost&&document.body.classList.contains('in-lobby')))))return false;
    // In a live leg, give the score before the opponent steps up.
    // Bev's reply only follows the full line about the roof.
    const scoreOnly=liveVisit&&!sample&&id==='maximum';
    const quick=!!reaction||id==='lipstick'||scoreOnly;
    if(quick&&!sample&&source?.story&&source.live())return false;
    const number=quick?dart:visit;
    const live=()=>number===(quick?dart:visit)&&(!current||current());
    if(!sample&&!live())return false;
    if(!sample&&deferWhileSpeaking(()=>{
      if(live())play(id,{allowInGhost,checkout,current,rival,reaction,bed,liveVisit});
    }))return true;
    stop();
    const seq=serial;
    const credit=bed||(id==='lipstick'?'T20':scoreOnly?'180':'');
    if(!sample&&!checkout)source={ticket:seq,live,story:!quick,
      label:quick?(credit&&'Earlier '+credit):'Last visit'};
    const response=rival&&id==='breakfast'&&coach.pickFresh('rival_26');
    const lines=scoreOnly?[{who:'trev',clipId:'trev_spec_180',txt:clipEdits.trev_spec_180.caption}]
      : reaction?[reaction]:response ? [{who:'trev',txt:response.txt,clipId:response.cid}]
      : sceneFor(id,sample?take:mastery.data.sayings[id],{checkout});
    // Keep the next player quip in reserve when a different scene plays.
    if(!sample&&!response&&!checkout&&!reaction){
      mastery.data.sayings[id]++;
      mastery.save();
    }
    running=true;
    const show=i=>{
      if(seq!==serial)return;
      clearTimeout(timer);
      if(i>=lines.length||(!sample&&!live())){stop();return;}
      cancelVoice();
      const line=currentLine=lines[i];
      const hold=Math.max(1650,Math.min(5900,900+line.txt.length*47));
      const start=performance.now();
      if(sample){
        for(const el of menu.querySelectorAll('[data-quote]'))el.toggleAttribute('data-current',el.dataset.quote===String(i));
      }else{
        if(root.hidden){
          root.hidden=false;
          if(plate)layout?.observe(plate);
          if(camera)layout?.observe(camera);
        }
        positionCaption();
        root.innerHTML=card(line);
        root.dataset.family=line.who;
      }
      const next=(ms=hold)=>{
        if(seq!==serial||currentLine!==line)return;
        // Decode and browser speech can outlast a caption estimate.
        afterSpeech(seq,Math.max(160,ms-(performance.now()-start)),()=>show(i+1));
      };
      next();
      if(!audio.enabled||!coach.voiceOn)silentThrough=seq;
      if(seq<=silentThrough)return;
      // Device narration is optional. Bev always stays with her studio
      // recordings, with captions for jokes that have no matching take.
      if((line.who==='bev')!==bevRecording(line.clipId))return;
      if(line.clipId && (coach.voiceMode==='cockney'||line.who==='bev')){
        trevClips.play(line.clipId,{forceReplay:sample,live:!!reaction||scoreOnly,onAudioMeta:d=>next(Math.max(hold,d*1000+320)),
          onFallback:()=>next(),onEnd:()=>next(Math.max(hold*.8,performance.now()-start+260))});
      }else if(mastery.data.readExtras || coach.voiceMode!=='cockney'){
        next(hold*1.45);
        read(line,()=>next(Math.max(hold*.82,performance.now()-start+240)));
      }
    };
    // In a quick leg the opponent can finish before this story's
    // silent lead-in ends. Start Trev's own recording with the score.
    const voicedStart=liveVisit&&!sample&&id==='breakfast'&&lines[1]?.clipId==='trev_weymouth_1'&&
      audio.enabled&&coach.voiceOn&&coach.voiceMode==='cockney'&&!mastery.data.readExtras;
    show(voicedStart?1:0);
    return true;
  }
  function render(){
    const entry=pubBook[key], lines=sceneFor(key,take);
    const before=document.activeElement?.dataset.bar;
    const sources=entry.scenes.length;
    const recorded=lines.some(l=>l.clipId||l.who!=='bev'&&(mastery.data.readExtras||coach.voiceMode==='browser'));
    const sound=audio.enabled&&coach.voiceOn;
    menu.innerHTML=`<section class="bar-inner">
      <header><span class="cl-caption">East End Darts Club &nbsp; / &nbsp; Pub lingo</span><button type="button" data-bar="close">Close &nbsp; ×</button></header>
      <nav aria-label="Darts sayings">${Object.entries(pubBook).map(([id,entry])=>`<button type="button" data-bar="key-${id}" aria-pressed="${id===key}"><b>${entry.mark}</b>${entry.title}</button>`).join('')}</nav>
      <article><div class="bar-fact"><h2>${entry.title}</h2><strong>${entry.example}</strong></div>
      <p>${entry.note}</p>
      <section class="bar-transcript" aria-live="polite">${lines.map((line,i)=>`<div data-quote="${i}" data-family="${line.who}">${card(line)}</div>`).join('')}</section>
      <footer><button type="button" data-bar="listen">▶ &nbsp; ${sound&&recorded?'Listen':'Play captions'}</button>
      ${sources>1?`<button type="button" data-bar="next">Next &nbsp; ${take+1}/${sources} &nbsp; ›</button>`:''}</footer>
      <aside><button type="button" data-bar="calls" aria-pressed="${!mastery.data.quietBar}">Match banter · ${mastery.data.quietBar?'Off':'On'}</button>
      ${window.speechSynthesis?`<button type="button" data-bar="voice" aria-pressed="${!!mastery.data.readExtras}">Read extra lines · ${mastery.data.readExtras?'On':'Off'}</button>`:''}
      </aside><small>${sound?'Bev uses her recordings and captions. Your device can read extra lines for Trev and Kev.':'Sound or voices are off. You can still follow every line here.'}</small></article></section>`;
    (menu.querySelector('[data-bar="'+before+'"]')||menu.querySelector('[data-bar="key-'+key+'"]'))?.focus({preventScroll:true});
    const pick=menu.querySelector('[aria-pressed="true"]');
    if(pick?.parentElement.tagName==='NAV')pick.parentElement.scrollLeft=Math.max(0,pick.offsetLeft-menu.clientWidth/2+pick.clientWidth/2);
  }
  menu.addEventListener('click',e=>{
    const opt=e.target.closest('[data-bar]')?.dataset.bar;
    if(!opt)return;
    if(opt==='close'){menu.close();return;}
    if(opt==='listen'){if(audio.enabled)audio.unlock();play(key,{sample:true});return;}
    stop();
    if(opt.startsWith('key-')){key=opt.slice(4);take=0;}
    if(opt==='next')take=(take+1)%pubBook[key].scenes.length;
    if(opt==='calls'||opt==='voice'){
      const prop=opt==='calls'?'quietBar':'readExtras';
      mastery.data[prop]=!mastery.data[prop];mastery.save();
    }
    render();
  });
  menu.addEventListener('close',()=>{stop();current?.focus({preventScroll:true});});
  return {
    play, stop, silence, deferWhileSpeaking, landed,
    reaction:(bed,line)=>play(null,{reaction:line,bed}),
    get active(){return running;},
    open(){stop();current=document.activeElement;render();menu.showModal();menu.scrollTop=0;},
  };
}
