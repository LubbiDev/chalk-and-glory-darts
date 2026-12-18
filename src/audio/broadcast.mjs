// Keep spoken assets independent of the pub family. Only mastered lines
// with a verified local take go on this list. Silent play uses the same
// script and waits long enough to read the call and its score evidence.
const recorded=new Set([]);
export const recordedCalls=recorded;
export function readTime(line){
  return Math.max(2.25,Math.min(6.6,1.03+line.length*.052));
}
export function envelope(buffer){
  const channel=buffer.getChannelData(0);
  const values=new Float32Array(Math.ceil(buffer.duration*60));
  let level=0;
  for(let frame=0;frame<values.length;frame++){
    const a=Math.round(buffer.sampleRate*frame/60),end=Math.min(channel.length,Math.round(buffer.sampleRate*(frame+1)/60));
    let total=0;
    for(let p=a;p<end;p++)total+=channel[p]*channel[p];
    const rms=Math.sqrt(total/Math.max(1,end-a));
    const mouth=Math.max(0,Math.min(1,(rms-.012)*5.1))**.77;
    level+=(mouth-level)*(mouth>level?.86:.41);
    values[frame]=level;
  }
  return values;
}
export function articulation(line,time,seconds){
  const k=time/seconds,part=k*line.length,index=Math.floor(part);
  const ch=line[index];
  if(!ch||/[\s,.?!…]/.test(ch)||k>.97)return 0;
  const alpha=/[aeiouy]/i.test(ch)?1:/[bmp]/i.test(ch)?.1:.43;
  return alpha*(.38+.51*Math.sin(Math.PI*(part-index)));
}

export function createCommentarySound(audio,wantsAudio){
  const cache=new Map();
  let playing=null,started=0,ended=false;
  function stop(){
    if(playing&&playing===audio.voiceSrc)audio.stopVoice();
    playing=null;
    ended=false;
  }
  const active=()=>!!(wantsAudio()&&audio.enabled&&audio.ctx?.state==='running'&&!audio.mix?.focusMode);
  function load(id){
    if(!recorded.has(id)||!active())return null;
    if(cache.has(id))return cache.get(id);
    const ctx=audio.ctx;
    // The last few exchanges account for most manual replays. Bound
    // decoded PCM to avoid keeping a season's voices resident on mobile.
    if(cache.size>=10)cache.delete(cache.keys().next().value);
    const task=(async()=>{
      const r=await fetch('./assets/commentary/'+id+'.mp3?v=183');
      if(!r.ok)throw Error('No recording');
      const clip=await ctx.decodeAudioData(await r.arrayBuffer());
      return {clip,mouth:envelope(clip)};
    })().catch(()=>{cache.delete(id);return null;});
    cache.set(id,task);
    return task;
  }
  function start(take,offset=0){
    if(!take||!active()||audio.voiceSrc||globalThis.speechSynthesis?.speaking)return false;
    let mine;
    const ok=audio.playVoiceBuffer(take.clip,{
      offset,
      onStart(){
        mine=playing=audio.voiceSrc;
        started=audio.ctx.currentTime+.018-offset;
        ended=false;
      },
      onEnd(){if(playing===mine)ended=true;}
    });
    return !!(ok&&mine);
  }
  function clock(){
    if(!playing)return null;
    if(!active()||!ended&&playing!==audio.voiceSrc){stop();return null;}
    return Math.max(0,audio.ctx.currentTime-started);
  }
  return {load,start,clock,stop,active};
}
