import { audio } from './mix.mjs?v=120';

// Edit points, in seconds, against the unpadded studio recording.
// Sentence numbers are zero-based in the voice manifest.
export const clipEdits=Object.freeze({
  intro_menu_tour:Object.freeze({start:1.678,duration:2.858,sentence:1}),
  // Both takes have a clean breath before the longer pep talk. The
  // third dart can be on its way by then. Keep the entire opening call.
  two_in_t20_1:Object.freeze({start:0,duration:1.06,sentence:0}),
  two_in_t20_2:Object.freeze({start:0,duration:1.115,sentence:0}),
  // End at the pause before the next instruction. The chalk call or
  // the next dart can arrive almost immediately after these reactions.
  slip_big_single:Object.freeze({start:0,duration:.848,sentence:0}),
  trev_downstairs_t19:Object.freeze({start:0,duration:1.789,sentence:0}),
  trev_audit_good:Object.freeze({start:0,duration:.97,sentence:0}),
  // Keep the full explanation outside Match Night.
  bev_voice_banked:Object.freeze({start:0,duration:2.676,sentence:0,liveOnly:true}),
  flow_hot_1:Object.freeze({start:0,duration:2.52,sentence:0}),
  flow_hot_2:Object.freeze({start:0,duration:2.03,sentence:0})
});

export class StudioClipEngine {
  constructor() {
    this.cache = new Map(); // clipId -> AudioBuffer
    this.inFlight = new Map(); // clipId -> Promise<AudioBuffer|null>
    this.latestReqId = 0;
    this.lastPlayedId = null;
    this.lastPlayedAt = 0;
  }
  cancelPending() {
    this.latestReqId++;
  }
  async loadClip(clipId, live=false) {
    if (!clipId) return null;
    const cue=Object.hasOwn(clipEdits,clipId)?clipEdits[clipId]:null;
    const edit=cue?.liveOnly&&!live?null:cue;
    const key=edit?.liveOnly?clipId+':live':clipId;
    if (this.cache.has(key)) return this.cache.get(key);
    if (this.inFlight.has(key)) return this.inFlight.get(key);
    const p = (async () => {
      try {
        if (!audio.ctx && audio.enabled) audio.unlock();
        if (!audio.ctx) return null;
        const resp = await fetch(`assets/trev_voice/${clipId}.mp3?v=120`);
        if (!resp.ok) return null;
        const ab = await resp.arrayBuffer();
        let buf = await audio.ctx.decodeAudioData(ab.slice(0));
        // Use the approved phrases without changing the source MP3s.
        if(edit){
          if(buf.duration<edit.start+edit.duration)return null;
          const rate=buf.sampleRate;
          // Some decoders include the 1105-sample MP3 encoder delay.
          const start=edit.start+(buf.duration>12.91?1105/24000:0);
          const take=audio.ctx.createBuffer(buf.numberOfChannels,Math.round(edit.duration*rate),rate);
          const first=Math.round(start*rate);
          for(let ch=0;ch<take.numberOfChannels;ch++){
            const data=take.getChannelData(ch);
            data.set(buf.getChannelData(ch).subarray(first,first+data.length));
            for(let i=0;i<rate*.015;i++)data[i]*=i/(rate*.015);
            for(let i=0;i<rate*.025;i++)data[data.length-1-i]*=i/(rate*.025);
          }
          buf=take;
        }
        this.cache.set(key, buf);
        return buf;
      } catch (_) {
        return null;
      } finally {
        this.inFlight.delete(key);
      }
    })();
    this.inFlight.set(key, p);
    return p;
  }
  preload(ids = []) {
    ids.forEach(id => { this.loadClip(id); });
  }
  async play(clipId, { onStart, onEnd, onFallback, onAudioMeta, forceReplay = false, live = false } = {}) {
    if (!clipId) { if (onFallback) onFallback(); return false; }
    // Guard against rapid duplicate triggers of the exact same clip (which would chop word #1 and restart from 0ms)
    const now = performance.now();
    if (!forceReplay && audio.voiceSrc && this.lastPlayedId === clipId && (now - this.lastPlayedAt) < 900) {
      return true;
    }
    const reqId = ++this.latestReqId;
    const buf = await this.loadClip(clipId,live);
    if (reqId !== this.latestReqId) return true; // superseded by newer callout
    if (!buf) {
      if (onFallback) onFallback();
      return false;
    }
    if (onAudioMeta) { try { onAudioMeta(buf.duration); } catch (_) {} }
    this.lastPlayedId = clipId;
    this.lastPlayedAt = performance.now();
    audio.playVoiceBuffer(buf, { rate: 1.0, onStart, onEnd });
    return true;
  }
}
export const trevClips = new StudioClipEngine();
