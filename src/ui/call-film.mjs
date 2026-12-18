// The film owns its own playhead. A cue can only speak while its
// picture is playing in real time. Scrubbing still shows the caption
// and the matching mouth shape without starting a voice.
import {articulation,createCommentarySound,recordedCalls} from '../audio/broadcast.mjs?v=175';
import {createBooth} from '../render/booth.mjs?v=175';
import {refreshSpeakers} from './speaker.mjs?v=175';

export function filmBox(root,film,audio,reduced){
  if(film.commentary==='off')return null;
  const screen=root.querySelector('.pr-screen');
  const {calls,finish}=film;
  const boothAllowed=film.commentary!=='captions';
  const recorded=boothAllowed&&film.voiceOn&&!audio.mix?.focusMode&&calls.some(c=>recordedCalls.has(c.id));
  const sound=createCommentarySound(audio,()=>recorded);
  const takes=new Map();
  const caption=document.createElement('div');
  caption.className='pr-call';
  caption.hidden=true;
  caption.innerHTML='<b></b><span></span>';
  screen.append(caption);
  let studio,ready=false,loaded=false,live=null,lastLine='',startButton;
  const strike=finish.impacts[2],press=finish.impacts[1];
  function warm(){
    if(!recorded||loaded||!sound.active())return;
    loaded=true;
    for(const c of calls)sound.load(c.id)?.then(take=>{if(take)takes.set(c.id,take);});
  }
  // A direct link has no prior user gesture. Let the viewer start
  // with sound deliberately, or use the usual silent transport.
  function invite(run){
    if(!recorded||audio.enabled)return false;
    const b=startButton=document.createElement('button');
    b.type='button';b.className='pr-listen';b.textContent='▶  Play with voices';
    b.addEventListener('click',e=>{
      e.stopPropagation();
      audio.unlock({ unmute: true });
      refreshSpeakers(audio);
      run();
    });
    screen.appendChild(b);
    b.focus({preventScroll:true});
    return true;
  }
  function dismiss(){if(startButton){startButton.remove();startButton=null;}}
  function stop(){
    live=null;
    sound.stop();
  }
  function dispose(){
    stop();
    studio?.dispose();
    studio=null;
  }
  function prepare(){
    if(!boothAllowed||reduced||film.wire)return;
    // Compile the second camera before playback. A device without
    // another WebGL context can still watch every dart and caption.
    try{
      studio=createBooth();
      const view=studio.canvas;
      view.className='pr-desk';view.hidden=true;view.setAttribute('aria-hidden','true');
      screen.prepend(view);
      return studio.ready.then(ok=>{
        if(ok&&studio){
          studio.frame({width:320,height:180});
          ready=true;
        }
      }).catch(dispose);
    }catch{dispose();}
  }
  function words(c,t){
    if(!c||t>=c.span+.23)return '';
    // Let the cry land before the joke, even with the sound off.
    if(c.id==='legNine'){
      const cut=c.line.indexOf('I’m');
      return t<1.72?c.line.slice(0,cut).trim():c.line.slice(cut);
    }
    if(c.id==='legCall'){
      const cut=c.line.indexOf('…')+1;
      return t<1.19?c.line.slice(0,cut):c.line.slice(cut).trim();
    }
    return c.line;
  }
  function say(c,t,playing){
    warm();
    if(live&&(!playing||!sound.active()||live!==c))stop();
    const take=takes.get(c?.id);
    if(!live&&take&&playing&&t<take.clip.duration-.045&&sound.active()){
      const offset=t<.055?0:t+.018;
      if(sound.start(take,offset))live=c;
    }
    // A brief silence separates the last cry from the dry reply.
    // All captions, including the double, follow the physical hit.
    const line=words(c,t);
    if(line!==lastLine){
      lastLine=line;
      caption.hidden=!line;
      if(line){
        caption.dataset.speaker=c.speaker;
        caption.firstChild.textContent=c.speaker==='des'?'Des':'Monty';
        caption.lastChild.textContent=line;
      }
    }
    return take;
  }
  function paint(seconds,playing,director,width){
    const c=calls.findLast(item=>seconds>=item.start);
    const t=c?seconds-c.start:0;
    const take=say(c,t,playing);
    const inBox=ready&&director&&c&&(film.back?seconds>=film.booth:
      (seconds>=press+.55&&seconds<press+1.37)||(seconds>=strike+1.55&&seconds<finish.end+finish.cheer));
    let visible=false;
    if(inBox){
      const clock=live===c?sound.clock():null;
      const pos=clock!==null&&Math.abs(t-clock)<.095?clock:t;
      const w=Math.min(width,1536);
      const id=film.back?c.id:c.id==='legNine'?'nine':c.id==='reply'?'reply':'setup';
      // Silent cuts follow the script. A recorded pause stays a pause, even on a seek.
      const mouth=take?(take.mouth[Math.floor(pos*60)]||0):articulation(c.line,pos,c.span);
      visible=!!studio.frame({width:w,height:Math.round(w*9/16),speaker:c.speaker,beat:c.beat,
        id,line:c.line,time:pos,duration:c.span,riseAt:id==='nine'?1.24:0,continuing:id!=='setup',voiced:!!take,mouth});
    }
    if(studio)studio.canvas.hidden=!visible;
    root.classList.toggle('in-box',visible);
    return visible;
  }
  return {prepare,paint,invite,stop,dismiss,dispose};
}
