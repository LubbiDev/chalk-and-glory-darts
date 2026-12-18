import { audio } from './mix.mjs?v=180';

// Edit points, in seconds, against the unpadded studio recording.
// Sentence numbers are zero-based in the voice manifest.
export const clipEdits=Object.freeze({
  // These lesson captions select the rehearsed phrases. Loading a clip
  // by ID alone still gives the full master for review.
  kev_demo_b60_0:Object.freeze({liveOnly:true,lesson:true,start:0,duration:2.52,length:5.0997083,db:0,caption:"Want Double 16 from below 60?"}),
  kev_below60_d18:Object.freeze({liveOnly:true,lesson:true,start:4.245,duration:8.35,length:12.9785,db:0,caption:"On 51, 1 plus 4 is 5, stick 1 in front for Single 15. Watch 42 in the lower half: 2 plus 4 is Single 6!"}),
  kev_lesson_l6_g44:Object.freeze({liveOnly:true,lesson:true,start:0,duration:5.555,length:10.56,db:0,sentence:0,caption:"Level 6 is the Golden 44: forty-four two-dart finishes from 60 to 110!"}),
  kev_l6_step_reds:Object.freeze({liveOnly:true,lesson:true,start:1.74,duration:5.235,length:10.4,db:0,caption:"Now meet the five Red Outlaws — 73, 81, 83, 86, and 93."}),
  kev_demo_miss20_2:Object.freeze({liveOnly:true,lesson:true,start:0,duration:5.708,length:11.4562917,db:0,caption:"On 90 to 95: Bull keeps the last digit, so 93 leaves 43."}),
  kev_try_ok:Object.freeze({liveOnly:true,lesson:true,start:0.16,duration:3.14,length:5.04,db:0,caption:"Bang on! See how fast that clicked on the board?"}),
  kev_trap_dodge:Object.freeze({liveOnly:true,lesson:true,start:0,duration:1.447,length:8.08,db:0,caption:"Brilliant board management!"}),
  trev_alt_handover:Object.freeze({liveOnly:true,lesson:true,start:0,duration:1.775,length:3.7219583,db:0,caption:"Fair play mate, still gets the job done."}),
  // Both of these masters still play in full elsewhere. Only the exact
  // caption below selects a passage, with a separate cache entry for each.
  kev_reply_mum_regulars:Object.freeze({full:"Muuuum, not in front of the regulars! I'm doing the maths demonstration! Right, back to the board!",passages:Object.freeze({
    back:Object.freeze({lesson:true,start:3.74,duration:1.16,length:4.9087083,db:0,caption:"Right, back to the board!"}),
    demo:Object.freeze({lesson:true,start:1.91,duration:2.99,length:4.9087083,db:0,caption:"I'm doing the maths demonstration! Right, back to the board!"}),
  })}),
  kev_tip_sods:Object.freeze({full:"Sod's Law check! Always count how many darts are left in your hand! Down to one dart on 62, 66, or 70? Bin the 2-dart route and throw Treble 10 to leave Double 16, Double 18, or Tops next visit!",passages:Object.freeze({
    darts:Object.freeze({lesson:true,start:0.0,duration:4.29,length:15.2247917,db:0,caption:"Sod's Law check! Always count how many darts are left in your hand!"}),
  })}),
  // Whole targets in the pauses between practice throws. The same
  // four beds and clock positions apply to both throwing techniques.
  trev_oche_t20:Object.freeze({liveOnly:true,start:0.91,duration:1.52,length:10.83704,db:0,caption:"12 o'clock, Treble 20!"}),
  trev_oche_t19:Object.freeze({liveOnly:true,start:2.025,duration:1.695,length:10.38725,db:0,caption:"Treble 19 at 7 o'clock!"}),
  trev_oche_t18:Object.freeze({liveOnly:true,start:2.874,duration:1.466,length:10.97646,db:0,caption:"Treble 18 at 1 o'clock"}),
  trev_oche_bull:Object.freeze({liveOnly:true,start:0,duration:1.45,length:9.57575,db:0,caption:"Last one — dead centre"}),
  // Short live reads are complete clauses in the existing recordings.
  // Keep these captions next to the edit points, including any level
  // trim measured on just that phrase. Longer lessons use the full take.
  // The number and the roof joke run together in this take. Keep
  // Trev's original onset and let the final vowel fall into the crowd.
  trev_spec_180:Object.freeze({liveOnly:true,start:0,duration:.786,length:1.84,db:0,taper:.046,caption:"One hundred and eighty!"}),
  bev_voice_match_call:Object.freeze({liveOnly:true,start:0,duration:2.39,length:7.5655,db:0,caption:"Right, move aside Trevor, I've got this!"}),
  bev_voice_inside_halve:Object.freeze({liveOnly:true,start:1.007,duration:1.66,length:6.7727,db:0,caption:"No drama at all, sweetheart!"}),
  bev_voice_miss_honest:Object.freeze({liveOnly:true,start:5.063,duration:1.817,length:6.9008,db:0,caption:"Shake it off, next one's yours!"}),
  bev_voice_wire_dart3:Object.freeze({liveOnly:true,start:0,duration:1.31,length:6.402,db:-1.2,caption:"Right on the wire, love."}),
  bev_voice_rival_miss:Object.freeze({liveOnly:true,start:4.52,duration:1.8,length:6.338,db:0,caption:"Go put them out of their misery!"}),
  bev_voice_chalker_warn:Object.freeze({liveOnly:true,start:3.505,duration:1.745,length:5.250125,db:0,caption:"Deep breath, sweetheart, you've got this!"}),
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
  // Keep each of Bev's everyday lines at her conversational register.
  // These are complete, continuous phrases. A longer story still gets
  // its complete dialogue only when the subtitle is an exact match.
  bev_voice_scold_1:Object.freeze({full:"Dead right he will! Step aside, Trevor. Alright sweetheart, take a breath, stop rushing the sums, and stick the next arrow straight in!",passages:Object.freeze({
    steady:Object.freeze({start:2.09,duration:2.13,length:7.827,db:0,caption:"Alright sweetheart, take a breath."}),
  })}),
  bev_voice_scold_2:Object.freeze({passages:Object.freeze({
    trust:Object.freeze({start:4.808,duration:2.308,length:7.12,db:0,caption:"Trust your head, and show me husband how it's done!"}),
  })}),
  bev_voice_praise_2:Object.freeze({passages:Object.freeze({
    way:Object.freeze({start:0,duration:1.3,length:4.42,db:0,caption:"That's the way, sweetheart!"}),
  })}),
  bev_voice_tilt_seagull:Object.freeze({full:"Leave 'em alone, Trevor, you're hovering over their shoulder like a seagull over a chip shop! You're doing lovely, darling — forget the last dart, drop your shoulders, and let your arm swing through.",passages:Object.freeze({
    lovely:Object.freeze({start:4.522,duration:1.194,length:9.05,db:0,caption:"You're doing lovely, darling."}),
  })}),
  bev_voice_breath_pin:Object.freeze({full:"Yes! Look at that — cool as a cucumber! See, Trevor? Calm and steady — not waving your arms about like a man directing traffic at Heathrow!",passages:Object.freeze({
    cool:Object.freeze({start:0,duration:2.410,length:8.123,db:0,caption:"Yes! Look at that — cool as a cucumber!"}),
  })}),
  bev_voice_kev_frosties:Object.freeze({passages:Object.freeze({
    brains:Object.freeze({start:4.232,duration:3.68,length:7.92,db:0,caption:"Gets his brains from my side. Trevor takes his shoes off to count past ten!"}),
  })}),
  bev_voice_banked:Object.freeze({liveOnly:true,start:1.637,duration:1.039,length:6.5059583,db:0,passages:Object.freeze({
    help:Object.freeze({start:2.668,duration:3.831,length:6.506,db:0,caption:"Call me over in Match Night or a Pub Trial whenever you want a steady hand on a big double!"}),
  })}),
  flow_hot_1:Object.freeze({start:0,duration:2.52,sentence:0}),
  flow_hot_2:Object.freeze({start:0,duration:2.03,sentence:0})
});

// A plain bev_ prefix usually means Trev is talking about her.
export function bevRecording(id){
  return typeof id==='string'&&(id.startsWith('bev_voice_')||id.startsWith('bev_reply_'));
}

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
  async loadClip(clipId, live=false, passage=null) {
    if (!clipId) return null;
    const source=Object.hasOwn(clipEdits,clipId)?clipEdits[clipId]:null;
    if(passage && !Object.values(source?.passages||{}).includes(passage))return null;
    const cue=passage||(!source?.passages||source?.liveOnly?source:null);
    const edit=cue?.liveOnly&&!live?null:cue;
    const key=passage?clipId+':'+passage.start:edit?.liveOnly?clipId+':live':clipId;
    if (this.cache.has(key)) return this.cache.get(key);
    if (this.inFlight.has(key)) return this.inFlight.get(key);
    const p = (async () => {
      try {
        if (!audio.ctx && audio.enabled) audio.unlock();
        if (!audio.ctx) return null;
        const resp = await fetch(`assets/trev_voice/${clipId}.mp3?v=180`);
        if (!resp.ok) return null;
        const ab = await resp.arrayBuffer();
        let buf = await audio.ctx.decodeAudioData(ab.slice(0));
        // Use the approved phrases without changing the source MP3s.
        if(edit){
          if(buf.duration<edit.start+edit.duration)return null;
          // A different or truncated take must not leak past a sentence.
          if(edit.lesson&&(buf.duration<edit.length-.002||buf.duration>edit.length+.097))return null;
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
            if(edit.lesson){
              // Shape only the quiet edges, as in the listening prints.
              const a=Math.round(rate*.010), b=Math.round(rate*.020);
              for(let i=0;i<a;i++)data[i]*=Math.sin(i*Math.PI/(2*(a-1)))**2;
              for(let i=0;i<b;i++)data[data.length-1-i]*=Math.sin(i*Math.PI/(2*(b-1)))**2;
            }else if(edit.taper){
              const n=Math.round(rate*edit.taper);
              for(let i=0;i<n;i++)data[data.length-1-i]*=Math.sin(i*Math.PI/(2*(n-1)))**2;
            }else{
              for(let i=0;i<rate*.015;i++)data[i]*=i/(rate*.015);
              for(let i=0;i<rate*.025;i++)data[data.length-1-i]*=i/(rate*.025);
            }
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
  async play(clipId, { onStart, onEnd, onFallback, onAudioMeta, forceReplay = false, live = false, isCurrent = null, passage = null } = {}) {
    if (!clipId) { if (onFallback) onFallback(); return false; }
    // Guard against rapid duplicate triggers of the exact same clip (which would chop word #1 and restart from 0ms)
    const now = performance.now();
    if (!forceReplay && audio.voiceSrc && this.lastPlayedId === clipId && (now - this.lastPlayedAt) < 900) {
      return true;
    }
    const reqId = ++this.latestReqId;
    const buf = await this.loadClip(clipId,live,passage);
    const canStart = () => reqId === this.latestReqId && (!isCurrent || isCurrent());
    if (!canStart()) return true; // superseded during fetch or decoding
    if (!buf) {
      if (onFallback) onFallback();
      return false;
    }
    if (onAudioMeta) { try { onAudioMeta(buf.duration); } catch (_) {} }
    this.lastPlayedId = clipId;
    this.lastPlayedAt = performance.now();
    audio.playVoiceBuffer(buf, { rate: 1.0, onStart, onEnd, canStart });
    return true;
  }
}
export const trevClips = new StudioClipEngine();
