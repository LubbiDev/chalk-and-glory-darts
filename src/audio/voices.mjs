import { audio } from './mix.mjs?v=124';

// Edit points, in seconds, against the unpadded studio recording.
// Sentence numbers are zero-based in the voice manifest.
export const clipEdits=Object.freeze({
  // Short live reads are complete clauses in the existing recordings.
  // Keep these captions next to the edit points, including any level
  // trim measured on just that phrase. Longer lessons use the full take.
  bev_voice_match_call:Object.freeze({liveOnly:true,start:0,duration:2.39,length:7.5655,db:0,caption:"Right, move aside Trevor, I've got this!"}),
  bev_voice_inside_halve:Object.freeze({liveOnly:true,start:1.007,duration:1.66,length:6.7727,db:0,caption:"No drama at all, sweetheart!"}),
  bev_voice_miss_honest:Object.freeze({liveOnly:true,start:5.063,duration:1.817,length:6.9008,db:0,caption:"Shake it off, next one's yours!"}),
  bev_voice_wire_dart3:Object.freeze({liveOnly:true,start:0,duration:1.31,length:6.402,db:-1.2,caption:"Right on the wire, love."}),
  bev_voice_rival_miss:Object.freeze({liveOnly:true,start:4.52,duration:1.8,length:6.338,db:0,caption:"Go put them out of their misery!"}),
  bev_voice_nerves:Object.freeze({liveOnly:true,start:0,duration:1.016,length:5.7283,db:-0.4,caption:"Deep breath, darling!"}),
  wire_pull_1:Object.freeze({liveOnly:true,start:0,duration:1.71,length:4.4,db:-2,caption:"Snuck into the wrong bedroom there, mate!"}),
  wire_pull_2:Object.freeze({liveOnly:true,start:0,duration:1.63,length:4.5512,db:-0.8,caption:"Bit of a pull across the wire, pal."}),
  wire_miss_1:Object.freeze({liveOnly:true,start:0,duration:2.91,length:4.64,db:-0.4,caption:"Bit wide there, pal. Nearly took the landlord's crisp rack out!"}),
  wire_miss_2:Object.freeze({liveOnly:true,start:0,duration:1.8,length:3.84,db:-0.5,caption:"Whoops, hit the black stuff for zero, mate!"}),
  wire_miss_4:Object.freeze({liveOnly:true,start:0,duration:2.24,length:4.4062,db:-0.9,caption:"Giving the surround a bit of wear and tear there, mate!"}),
  nerve_breathe:Object.freeze({liveOnly:true,start:0,duration:3.55,length:6.3669,db:-0.4,caption:"Shhh, whole boozer's gone quiet, mate. Match dart!"}),
  rival_bust_2:Object.freeze({liveOnly:true,start:0,duration:1.357,length:2.64,db:-0.7,caption:"Oh, they've bottled it and busted!"}),
  rival_miss_dbl_2:Object.freeze({liveOnly:true,start:0,duration:1.39,length:2.9378,db:-0.8,caption:"They've left the double begging, mate!"}),
  bev_bust:Object.freeze({liveOnly:true,start:0,duration:4.26,length:6.3182,db:0,caption:"Ooh, bust! Got greedy, mate. Like me telling Bev I'm only popping out for one swift half."}),
  bev_voice_marbella_gt:Object.freeze({liveOnly:true,start:0,duration:2.704,length:9.5408,db:0,caption:"Move over Trevor, you're giving them palpitations!"}),
  bev_reply_straw:Object.freeze({liveOnly:true,start:3.996,duration:2.37,length:6.378,db:0,caption:"Breathe out, nice and steady. Let's pin this double."}),
  intro_menu_tour:Object.freeze({start:1.678,duration:2.858,sentence:1}),
  // Both takes have a clean breath before the longer pep talk. The
  // third dart can be on its way by then. Keep the entire opening call.
  two_in_t20_1:Object.freeze({db:-3.6,start:0,duration:1.06,sentence:0}),
  two_in_t20_2:Object.freeze({db:-2.2,start:0,duration:1.115,sentence:0}),
  // End at the pause before the next instruction. The chalk call or
  // the next dart can arrive almost immediately after these reactions.
  slip_big_single:Object.freeze({db:-2.9,start:0,duration:.848,sentence:0}),
  trev_downstairs_t19:Object.freeze({db:-1.4,start:0,duration:1.789,sentence:0}),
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
        const resp = await fetch(`assets/trev_voice/${clipId}.mp3?v=124`);
        if (!resp.ok) return null;
        const ab = await resp.arrayBuffer();
        let buf = await audio.ctx.decodeAudioData(ab.slice(0));
        // Use the approved phrases without changing the source MP3s.
        if(edit){
          if(buf.duration<edit.start+edit.duration)return null;
          const rate=buf.sampleRate;
          // Some decoders include the 1105-sample MP3 encoder delay.
          const padded=edit.length?buf.duration-edit.length>.033:buf.duration>12.91;
          const start=edit.start+(padded?1105/24000:0);
          if(start+edit.duration>buf.duration+.001)return null;
          const gain=10**((edit.db||0)/20);
          const take=audio.ctx.createBuffer(buf.numberOfChannels,Math.round(edit.duration*rate),rate);
          const first=Math.round(start*rate);
          for(let ch=0;ch<take.numberOfChannels;ch++){
            const data=take.getChannelData(ch);
            data.set(buf.getChannelData(ch).subarray(first,first+data.length));
            if(gain!==1)for(let i=0;i<data.length;i++)data[i]*=gain;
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
