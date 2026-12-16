// Private practice clips. The two <video> elements belong to this instance
// until close(). All public times are milliseconds on the selected clip.
const keys=['a','b'];
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const localError='Choose a video saved on this device.';
const decodeError='This clip could not play. Try an MP4 or WebM saved on this device.';

export function formatFilmTime(ms){
  if(!Number.isFinite(ms))return '—';
  const n=Math.round(Math.abs(ms));
  return (ms<0&&n?'−':'')+Math.floor(n/60000)+':'+String(Math.floor(n/1000)%60).padStart(2,'0')+
    '.'+String(n%1000).padStart(3,'0');
}

// Only pass local media containers to a decoder. A playlist can reference
// remote segments even when the file itself lives on the device.
async function localClip(file){
  if(!(file instanceof File)||!file.size||/mpegurl|dash\+xml|playlist/i.test(file.type))return false;
  const bytes=new Uint8Array(await file.slice(0,16).arrayBuffer());
  const magic=String.fromCharCode(...bytes);
  return /^(ftyp|moov|mdat|free|wide|skip)/.test(magic.slice(4))||
    magic.startsWith('\x1a\x45\xdf\xa3')||magic.startsWith('OggS')||
    magic.startsWith('RIFF')&&magic.slice(8,12)==='AVI '||magic.startsWith('\0\0\x01\xba');
}

function mute(video){
  video.autoplay=false;
  video.controls=false;
  video.loop=false;
  video.preload='auto';
  video.playsInline=true;
  video.disableRemotePlayback=true;
  video.disablePictureInPicture=true;
  video.defaultMuted=true;
  video.muted=true;
  video.setAttribute('x-webkit-airplay','deny');
  // Some mobile platforms leave volume under hardware control.
  try{video.volume=0;}catch{}
}

export function createThrowFilm({a,b,onChange=()=>{},onError=()=>{}}){
  if(a===b||![a,b].every(v=>v&&typeof v.play==='function'&&!v.srcObject&&
    !v.getAttribute('src')&&!v.querySelector('source,track')))
    throw new TypeError('Provide two empty video elements.');
  mute(a);mute(b);
  const videos={a,b},slots={a:null,b:null},host=a.ownerDocument?.defaultView||globalThis;
  let selected='a',synced=false,rate=1,loopMs=0,closed=false,run=null;
  const other=key=>key==='a'?'b':'a';
  const ready=key=>slots[key]?.status==='ready';
  const active=()=>synced?keys:[selected];
  const current=s=>!closed&&slots[s.key]===s;
  const clock=s=>clamp(s.target??(s.video.currentTime*1000||0),0,s.duration);
  function clip(key){
    const s=slots[key],ok=ready(key);
    return {status:s?.status||'empty',durationMs:ok?s.duration:0,timeMs:ok?clock(s):0,
      displayMs:ok?s.shown:null,markMs:s?.mark??null,seeking:ok&&(s.target!=null||s.video.seeking),
      width:ok?s.video.videoWidth:0,height:ok?s.video.videoHeight:0};
  }
  function bounds(key=selected){
    if(!ready(key))return [0,0];
    const s=slots[key],peer=slots[other(key)];
    let lo=0,hi=s.duration;
    if(synced){
      lo=Math.max(0,s.mark-peer.mark);
      hi=Math.min(hi,s.mark+(peer.duration-peer.mark));
    }
    if(loopMs&&s.mark!=null){
      lo=Math.max(lo,s.mark-loopMs);
      hi=Math.min(hi,s.mark+loopMs);
    }
    return [lo,hi];
  }
  function state(){
    const [fromMs,toMs]=bounds(),out={a:clip('a'),b:clip('b')};
    const {timeMs,markMs}=out[selected];
    return {...out,selected,playing:!!run,rate,synced,loopMs,fromMs,toMs,timeMs,
      offsetMs:markMs==null?null:timeMs-markMs,closed};
  }
  const emit=(event,key=selected)=>onChange(state(),event,key);

  function stop(){
    if(run){
      const r=run;run=null;
      if(r.raf!=null)host.cancelAnimationFrame(r.raf);
      r.finish(false);
    }
    for(const key of keys){
      const v=videos[key],s=slots[key];
      if(!v.paused)v.pause();
      // The final pause can fall after the last animation tick. Only use
      // the stopped clock when the decoder cannot report presented frames.
      if(ready(key)&&!s.frames&&!v.seeking&&s.target==null)s.shown=clock(s);
    }
  }
  function pause(){
    if(closed)return false;
    const wasPlaying=!!run;
    stop();
    if(wasPlaying&&synced&&!position(clock(slots[selected])))return false;
    if(wasPlaying)emit('pause');
    return true;
  }
  function release(key){
    const s=slots[key];
    if(!s)return;
    slots[key]=null;
    if(s.status==='error')return;
    clearTimeout(s.timeout);
    s.finish(false);
    for(const [name,listener] of s.listeners)s.video.removeEventListener(name,listener);
    if(s.frame!=null)s.video.cancelVideoFrameCallback?.(s.frame);
    if(s.url){
      s.video.removeAttribute('src');
      try{s.video.load();}catch{}
      URL.revokeObjectURL(s.url);
    }
    s.file=null;
  }
  function fail(s,message=decodeError){
    if(!current(s))return;
    stop();synced=false;loopMs=0;
    release(s.key);
    slots[s.key]={status:'error'};
    if(selected===s.key&&ready(other(selected)))selected=other(selected);
    emit('error',s.key);
    onError(message,s.key);
  }
  function remove(key){
    if(closed||!keys.includes(key)||!slots[key])return false;
    stop();synced=false;loopMs=0;
    release(key);
    if(selected===key)selected=other(key);
    if(!slots[selected])selected='a';
    emit('remove',key);
    return true;
  }

  // A seek moves the cursor immediately. Presentation time follows the
  // decoder and can differ from that cursor by a frame on variable-rate film.
  function move(s,ms){
    const t=clamp(ms,0,s.duration);
    if(Math.abs(clock(s)-t)<.01)return true;
    s.target=t;s.shown=null;s.requestedAt=performance.now();
    try{s.video.currentTime=t/1000;}
    catch{fail(s);return false;}
    if(!s.video.seeking){s.target=null;s.shown=clock(s);}
    return true;
  }
  function position(ms){
    const lead=slots[selected],target=clamp(ms,...bounds());
    if(!move(lead,target))return false;
    if(!synced)return true;
    const peer=slots[other(selected)];
    return move(peer,peer.mark+(target-lead.mark));
  }
  function select(key){
    if(!ready(key))return false;
    if(!synced&&selected!==key)loopMs=0;
    stop();selected=key;
    if(synced&&!position(clock(slots[selected])))return false;
    emit('select');
    return true;
  }
  function seek(ms,key=selected){
    if(!ready(key)||!Number.isFinite(ms))return false;
    stop();selected=key;
    if(slots[key].mark==null)loopMs=0;
    if(!position(ms))return false;
    emit('seek');
    return true;
  }
  function step(deltaMs){
    return ready(selected)&&Number.isFinite(deltaMs)&&seek(clock(slots[selected])+deltaMs);
  }
  function mark(key=selected,ms){
    if(!ready(key)||(ms!=null&&!Number.isFinite(ms)))return false;
    stop();selected=key;synced=false;loopMs=0;
    const s=slots[key];
    s.mark=ms===null?null:clamp(ms??s.target??s.shown??clock(s),0,s.duration);
    emit('mark');
    return true;
  }
  function sync(enabled){
    if(closed||typeof enabled!=='boolean')return false;
    if(enabled){
      if(!keys.every(k=>ready(k)&&slots[k].mark!=null))return false;
      const x=slots.a,y=slots.b;
      if(Math.min(x.mark,y.mark)+Math.min(x.duration-x.mark,y.duration-y.mark)<1)return false;
    }
    stop();synced=enabled;
    if(enabled&&!position(slots[selected].mark))return false;
    emit('sync');
    return true;
  }
  function loop(ms){
    if(!Number.isFinite(ms)||ms<0||(ms>0&&ms<1)||!ready(selected)||(ms&&slots[selected].mark==null))return false;
    loopMs=ms;
    const [lo,hi]=bounds(),t=clock(slots[selected]);
    if(ms&&(t<lo||t>=hi)&&!position(lo))return false;
    emit('loop');
    return true;
  }
  function speed(value){
    if(closed||![.25,.5,1].includes(value))return false;
    try{for(const key of keys)videos[key].playbackRate=value;}
    catch{
      for(const key of keys)try{videos[key].playbackRate=rate;}catch{}
      return false;
    }
    rate=value;emit('rate');return true;
  }

  // Both decoders run natively. Use the selected clock for common bounds
  // and correct the companion only when it has slipped by a visible amount.
  function end(){
    if(!run)return;
    const [lo,hi]=bounds();
    stop();
    if(!position(loopMs?lo:hi))return;
    if(loopMs)start(false);
    else emit('end');
  }
  function watch(job){
    if(run!==job)return;
    const s=slots[selected],t=clock(s);
    if(t>=bounds()[1]-.01){end();return;}
    if(synced){
      const peer=slots[other(selected)],target=peer.mark+(t-s.mark);
      if(!s.video.seeking&&!peer.video.seeking&&Math.abs(clock(peer)-target)>35&&!move(peer,target))return;
    }
    let changed=false;
    for(const key of active()){
      const m=slots[key];
      if(!m.frames&&!m.video.seeking&&m.shown!==clock(m)){m.shown=clock(m);changed=true;}
    }
    if(changed)emit('frame');
    if(run===job)job.raf=host.requestAnimationFrame(()=>watch(job));
  }
  function start(announce){
    if(!ready(selected))return Promise.resolve(false);
    if(run)return run.promise;
    const lead=slots[selected],t=clock(lead),[lo,hi]=bounds();
    if(!position(t<lo||t>=hi-.01?lo:t))return Promise.resolve(false);
    const job={};
    job.promise=new Promise(resolve=>{job.finish=resolve;});
    run=job;
    // Start both videos within the user activation. Always observe both
    // promises, including a late AbortError after replacement or close.
    const attempts=active().map(async key=>{
      if(run!==job)return;
      const s=slots[key];
      try{s.video.muted=true;await s.video.play();}
      catch{if(run===job)fail(s,'The clip could not start. Choose a supported local video.');}
    });
    Promise.all(attempts).then(()=>{
      if(run!==job)return;
      job.finish(true);
      job.raf=host.requestAnimationFrame(()=>watch(job));
    });
    if(announce&&run===job)emit('play');
    return job.promise;
  }

  function frames(s){
    if(!s.frames||!current(s))return;
    s.frame=s.video.requestVideoFrameCallback((_,data)=>{
      if(!current(s))return;
      s.frame=null;
      // A decoded frame can reach the compositor before seeked fires.
      // Ignore a delayed callback for a frame submitted before the scrub.
      const old=Number.isFinite(data.presentationTime)&&data.presentationTime+1<s.requestedAt;
      if(Number.isFinite(data.mediaTime)&&!old){
        s.shown=1000*data.mediaTime;
        if(s.status==='ready')emit('frame',s.key);
      }
      frames(s);
    });
  }
  function loaded(s){
    const v=s.video;
    if(s.status!=='loading'||v.readyState<1)return;
    if(v.duration===Infinity&&!s.probed){
      // Some locally recorded WebMs acquire a duration on their first seek.
      s.probed=true;
      try{v.currentTime=1e9;}catch{fail(s);}
      return;
    }
    if(!Number.isFinite(v.duration)||v.duration<=0)return;
    if(v.readyState<2)return;
    if(!v.videoWidth||!v.videoHeight){fail(s);return;}
    clearTimeout(s.timeout);
    s.status='ready';s.duration=v.duration*1000;
    if(!ready(selected)&&slots[selected]?.status!=='loading')selected=s.key;
    try{v.playbackRate=rate;}catch{fail(s);return;}
    if(!move(s,s.initial))return;
    s.shown??=s.target==null?clock(s):null;
    s.finish(true);
    emit('ready',s.key);
  }
  async function open(s){
    try{
      const accepted=await localClip(s.file);
      if(!current(s))return;
      if(!accepted){fail(s,localError);return;}
      const v=s.video;
      s.url=URL.createObjectURL(s.file);
      const listen=(name,fn)=>{
        const listener=()=>{
          if(current(s)&&(!v.currentSrc||v.currentSrc===s.url))fn();
        };
        v.addEventListener(name,listener);
        s.listeners.push([name,listener]);
      };
      for(const event of ['loadedmetadata','durationchange','loadeddata','canplay'])listen(event,()=>loaded(s));
      listen('error',()=>fail(s));
      listen('volumechange',()=>{if(!v.muted)v.muted=true;});
      listen('seeked',()=>{
        if(v.seeking)return;
        if(s.status==='loading'){loaded(s);return;}
        s.target=null;
        s.shown??=clock(s);
        emit('frame',s.key);
      });
      listen('pause',()=>{if(run&&v.paused&&!v.ended&&active().includes(s.key))pause();});
      listen('ended',()=>{if(v.ended&&active().includes(s.key))end();});
      v.src=s.url;
      v.load();
      frames(s);
    }catch{if(current(s))fail(s);}
  }
  function load(key,file,initial=0){
    if(closed||!keys.includes(key))return Promise.resolve(false);
    stop();synced=false;loopMs=0;
    release(key);selected=key;
    const s=slots[key]={key,file,initial,video:videos[key],status:'loading',mark:null,
      shown:null,target:null,requestedAt:-Infinity,listeners:[],frames:typeof videos[key].requestVideoFrameCallback==='function'};
    const promise=new Promise(resolve=>{s.finish=resolve;});
    s.timeout=setTimeout(()=>fail(s),20000);
    emit('load');
    if(current(s))open(s);
    return promise;
  }
  function duplicate(){
    return ready('a')?load('b',slots.a.file,clock(slots.a)):Promise.resolve(false);
  }
  function close(){
    if(closed)return false;
    closed=true;stop();
    for(const key of keys)release(key);
    synced=false;loopMs=0;selected='a';
    host.removeEventListener('pagehide',close);
    a.ownerDocument?.removeEventListener('visibilitychange',visibility);
    emit('close');
    return true;
  }
  function visibility(){if(a.ownerDocument.hidden)pause();}
  host.addEventListener('pagehide',close);
  a.ownerDocument?.addEventListener('visibilitychange',visibility);
  return {get state(){return state();},load:(key,file)=>load(key,file),duplicate,select,seek,step,
    mark,sync,rate:speed,loop,play:()=>start(true),pause,remove,close};
}
