import { prepareTable, playBackRows, atLine, boardRoom, boardReturn, playVisitCrowd, playFilmCrowd, filmFoley, homeBoard, sisal, impactBuffer, playContact, play, foley, walkScore, playTheme } from './room.mjs?v=183';
/* ============================================================================
   3. MULTI-BUS WEB AUDIO: 4-VENUE DIFFUSED PUB AMBIENCE, WORLDIZED JUKEBOX & FOLEY
   ============================================================================ */
import { playerKey } from '../game/config.mjs?v=183';
export const AUDIO_MIX_KEY = playerKey('oche_light_audio_v1');
// Keep the master switch independent of volume, jukebox and cast choices.
const MUTE_KEY = playerKey('oche_light_muted_v1');

export const JUKEBOX_TRACKS = Object.freeze([
  { id: 'a1_east_end_rhodes',   code: 'A1', title: 'East End Rhodes',     bpm: 84,  vibe: 'Lo-Fi Rhodes & Bass',     venues: ['boozer', 'sunday'],               file: './assets/music/a1_east_end_rhodes.mp3?v=183' },
  { id: 'a2_velvet_b3_soul',    code: 'A2', title: 'Velvet B3 Soul',      bpm: 92,  vibe: 'Hammond Soul Pocket',     venues: ['boozer', 'league'],               file: './assets/music/a2_velvet_b3_soul.mp3?v=183' },
  { id: 'b1_sunday_acoustic',   code: 'B1', title: 'Sunday Acoustic',     bpm: 78,  vibe: 'Acoustic Guitar & Cello', venues: ['sunday'],                         file: './assets/music/b1_sunday_acoustic.mp3?v=183' },
  { id: 'b2_mile_end_twotone',  code: 'B2', title: 'Mile End Two-Tone',   bpm: 104, vibe: 'East End Ska Organ',      venues: ['boozer', 'league'],               file: './assets/music/b2_mile_end_twotone.mp3?v=183' },
  { id: 'c1_velvet_80s_juke',   code: 'C1', title: 'Velvet 80s Juke',     bpm: 104, vibe: 'Retro 80s Juno Keys',     venues: ['boozer', 'league', 'ally_pally'], file: './assets/music/c1_velvet_80s_juke.mp3?v=183' },
  { id: 'c2_ally_pally_walkon', code: 'C2', title: 'Finals Night Groove', bpm: 116, vibe: 'Finals Brass & Claps',    venues: ['league', 'ally_pally'],           file: './assets/music/c2_ally_pally_walkon.mp3?v=183' },
]);

export const VENUE_AMBIENCE_LOOPS = Object.freeze({
  boozer:     './assets/music/ambience/pub_boozer.mp3?v=183',
  sunday:     './assets/music/ambience/pub_sunday.mp3?v=183',
  league:     './assets/music/ambience/pub_league.mp3?v=183',
  ally_pally: './assets/music/ambience/pub_ally_pally.mp3?v=183',
});

export const AMBIENCE_LEVELS = Object.freeze({ off: 0, quiet: 0.24, cozy: 0.52, lively: 0.82 });
export const JUKEBOX_LEVELS  = Object.freeze({ off: 0, whisper: 0.16, cozy: 0.36, loud: 0.62 });

function loadSavedAudioMix() {
  const defaults = {
    focusMode: false,
    ambienceLevel: 'cozy',
    jukeboxLevel: 'cozy',
    jukeboxMode: 'auto', // 'auto' | 'shuffle' | 'manual'
    jukeboxPlaying: true,
    selectedTrackId: null,
  };
  try {
    if (typeof localStorage === 'undefined') return defaults;
    const raw = localStorage.getItem(AUDIO_MIX_KEY);
    if (!raw) return defaults;
    const p = JSON.parse(raw);
    return {
      focusMode: Boolean(p.focusMode),
      ambienceLevel: p.ambienceLevel in AMBIENCE_LEVELS ? p.ambienceLevel : defaults.ambienceLevel,
      jukeboxLevel: p.jukeboxLevel in JUKEBOX_LEVELS ? p.jukeboxLevel : defaults.jukeboxLevel,
      jukeboxMode: ['auto', 'shuffle', 'manual'].includes(p.jukeboxMode) ? p.jukeboxMode : defaults.jukeboxMode,
      jukeboxPlaying: p.jukeboxPlaying !== false,
      selectedTrackId: JUKEBOX_TRACKS.some(t => t.id === p.selectedTrackId) ? p.selectedTrackId : null,
    };
  } catch (_) {
    return defaults;
  }
}

export class PubAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.muted = false;
    try { this.muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (_) {}
    this.ambientMaster = null;
    this.ambienceBus = null;
    this.jukeboxBus = null;
    this.jukeboxCabinetIn = null;
    this.roomConvolver = null;
    this.sfxBus = null;
    this.chatterTimer = null;
    this.jukeGapTimer = null;
    this.ducked = false;
    this.tensionHush = false;
    this.voiceSrc = null;
    this.voiceBus = null;
    this.homePractice = false;
    this.venueMood = 'boozer';
    this.matchView='room';
    this.mix = loadSavedAudioMix();
    this._ambBuffers = new Map();
    this._ambFetching = new Set();
    this._ambCurrent = null;
    this._jukeBuffers = new Map();
    this._jukeFetching = new Set();
    this._jukeSrc = null;
    this._jukeLoadSeq = 0;
    this._jukeCyclesLeft = 0;
    this._pinkBuf = null;
    this.currentTrackId = this.mix.selectedTrackId || JUKEBOX_TRACKS[0].id;
    this.jukeboxStatus = 'idle'; // 'idle' | 'loading' | 'playing' | 'breathing' | 'paused'
    this._onJukeboxListeners = new Set();
  }
  saveMix() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(AUDIO_MIX_KEY, JSON.stringify(this.mix));
      }
    } catch (_) {}
  }
  onJukeboxChange(fn) {
    if (typeof fn === 'function') this._onJukeboxListeners.add(fn);
    return () => this._onJukeboxListeners.delete(fn);
  }
  _emitJukeboxChange() {
    this._onJukeboxListeners.forEach(fn => { try { fn(this.getJukeboxState()); } catch (_) {} });
  }
  getJukeboxState() {
    const track = JUKEBOX_TRACKS.find(t => t.id === this.currentTrackId) || JUKEBOX_TRACKS[0];
    return {
      enabled: this.enabled,
      focusMode: this.mix.focusMode,
      ambienceLevel: this.mix.ambienceLevel,
      jukeboxLevel: this.mix.jukeboxLevel,
      jukeboxMode: this.mix.jukeboxMode,
      jukeboxPlaying: this.mix.jukeboxPlaying,
      venueMood: this.venueMood,
      status: this.jukeboxStatus,
      track,
    };
  }
  // The home speaker represents the player's next visit before a browser
  // gesture unlocks Web Audio. Muting here must never start a sound.
  get soundQueued() { return !this.ctx && !this.muted; }
  _rememberMute(muted) {
    if (this.muted === muted) return;
    this.muted = muted;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (_) {}
  }
  unlock({ unmute = false } = {}) {
    if (this.muted && !unmute) return false;
    if (!this.ctx) {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return false;
      this.ctx = new AC();
      this.startAmbience();
    }
    if (this.venueBus && !this.homePractice && !this.terrace) this.loadCrowd();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (unmute) this._rememberMute(false);
    this.enabled = true;
    this.updateAmbientLevel();
    this._syncAmbienceTrack();
    this._ensureJukeboxRunning();
    return true;
  }
  ensureResumed() {
    if (this.enabled && this.ctx && this.ctx.state === 'suspended') {
      try { this.ctx.resume(); } catch (_) {}
    }
  }
  toggle({ beforePlay = false } = {}) {
    if (this.enabled || (beforePlay && this.soundQueued)) {
      this._rememberMute(true);
      this.enabled = false;
      this.updateAmbientLevel();
    } else {
      this.unlock({ unmute: true });
    }
    this._emitJukeboxChange();
    return this.enabled;
  }
  duckAmbience(on) {
    this.ducked = Boolean(on);
    this.updateAmbientLevel();
  }
  setTensionHush(on) {
    const next = Boolean(on);
    if (this.tensionHush === next) return;
    this.tensionHush = next;
    this.updateAmbientLevel();
  }
  // The practice board has no public address, crowd, record or pub reverb.
  // Gate them together below the master so late decodes cannot leak in.
  // Never change saved mix settings or unlock audio on a scene change.
  setHomePractice(on) {
    on = Boolean(on);
    if (this.homePractice === on) return;
    this.homePractice = on;
    this.pinned = 0;
    if (!this.venueBus) return;
    this.venueBus.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, on ? .008 : .061);
    if (on) {
      this.stopEntrance();
      this._fadeCheer(.025);
      this._linePerspective('');
      this.practiceBoard = homeBoard(this.ctx, this.ambientMaster);
    } else {
      this.practiceBoard.close();
      this.practiceBoard = null;
      if (!this.enabled) return;
      if (!this.terrace) this.loadCrowd();
      this._syncAmbienceTrack();
      if (!this._jukeFetching.size) this._ensureJukeboxRunning();
    }
  }
  setVenueMood(moodId) {
    if (this.homePractice) return;
    const next = VENUE_AMBIENCE_LOOPS[moodId] ? moodId : 'boozer';
    if (this.venueMood === next && this._ambCurrent?.mood===this._roomMood()) return;
    this.venueMood = next;
    this._focusRoom();
    if (this.ctx && this.enabled) {
      this._syncAmbienceTrack();
      if (this.mix.jukeboxMode === 'auto' && this.mix.jukeboxPlaying && !this.mix.focusMode && this.mix.jukeboxLevel !== 'off') {
        const cur = JUKEBOX_TRACKS.find(t => t.id === this.currentTrackId);
        if (!cur || !cur.venues.includes(next)) {
          const picked = this._pickTrackForVenue(next, this.currentTrackId);
          if (picked) this.selectJukeboxTrack(picked.id, { playCoin: false, forcePlay: true });
        }
      }
    }
    this._emitJukeboxChange();
  }
  // The walk-on keeps its score and the venue keeps its room sound.
  // Leave the user's record and volume intact for the return to the club.
  setTourBoard(on) {
    if(!!this.tourBoard===!!on)return;
    this.tourBoard=!!on;
    this.updateAmbientLevel();
  }
  setFocusMode(on) {
    this.mix.focusMode = Boolean(on);
    this.saveMix();
    this.updateAmbientLevel();
    if (!this.mix.focusMode && this.enabled && this.ctx) {
      this._ensureJukeboxRunning();
    }
    this._emitJukeboxChange();
  }
  setAmbienceLevel(level) {
    if (!(level in AMBIENCE_LEVELS)) return;
    this.mix.ambienceLevel = level;
    if (level !== 'off' && this.mix.focusMode) this.mix.focusMode = false;
    this.saveMix();
    if (this.ctx && this.enabled) this._syncAmbienceTrack();
    this.updateAmbientLevel();
    this._emitJukeboxChange();
  }
  setJukeboxLevel(level) {
    if (!(level in JUKEBOX_LEVELS)) return;
    this.mix.jukeboxLevel = level;
    if (level !== 'off' && this.mix.focusMode) this.mix.focusMode = false;
    this.saveMix();
    this.updateAmbientLevel();
    if (level !== 'off' && this.ctx && this.enabled && this.mix.jukeboxPlaying) {
      this._ensureJukeboxRunning();
    }
    this._emitJukeboxChange();
  }
  setJukeboxMode(mode) {
    if (!['auto', 'shuffle', 'manual'].includes(mode)) return;
    this.mix.jukeboxMode = mode;
    this.saveMix();
    this._emitJukeboxChange();
  }
  toggleJukeboxPlay() {
    if (!this.ctx || !this.enabled) {
      this.mix.jukeboxPlaying = true;
      if (this.mix.focusMode) this.mix.focusMode = false;
      if (this.mix.jukeboxLevel === 'off') this.mix.jukeboxLevel = 'cozy';
      this.saveMix();
      this.unlock({ unmute: true });
      if (this.enabled) this.playJukeboxCoinClack();
      this._emitJukeboxChange();
      return true;
    }
    this.mix.jukeboxPlaying = !this.mix.jukeboxPlaying;
    if (this.mix.jukeboxPlaying) {
      if (this.mix.focusMode) this.mix.focusMode = false;
      if (this.mix.jukeboxLevel === 'off') this.mix.jukeboxLevel = 'cozy';
      this.saveMix();
      this.updateAmbientLevel();
      this.selectJukeboxTrack(this.currentTrackId, { playCoin: true, forcePlay: true });
    } else {
      this.saveMix();
      this._stopJukeboxSource();
      this.jukeboxStatus = 'paused';
      this._emitJukeboxChange();
    }
    return this.mix.jukeboxPlaying;
  }
  nextJukeboxTrack({ playCoin = true } = {}) {
    if (this.mix.focusMode) this.mix.focusMode = false;
    if (this.mix.jukeboxLevel === 'off') this.mix.jukeboxLevel = 'cozy';
    this.mix.jukeboxPlaying = true;
    let next;
    if (this.mix.jukeboxMode === 'shuffle') {
      const pool = JUKEBOX_TRACKS.filter(t => t.id !== this.currentTrackId);
      next = pool[Math.floor(Math.random() * pool.length)] || JUKEBOX_TRACKS[0];
    } else {
      const idx = JUKEBOX_TRACKS.findIndex(t => t.id === this.currentTrackId);
      next = JUKEBOX_TRACKS[(idx + 1) % JUKEBOX_TRACKS.length];
    }
    this.selectJukeboxTrack(next.id, { playCoin, forcePlay: true });
  }
  selectJukeboxTrack(trackId, { playCoin = true, forcePlay = true } = {}) {
    const tr = JUKEBOX_TRACKS.find(t => t.id === trackId) || JUKEBOX_TRACKS[0];
    this.currentTrackId = tr.id;
    this.mix.selectedTrackId = tr.id;
    if (forcePlay) {
      this.mix.jukeboxPlaying = true;
      if (this.mix.focusMode) this.mix.focusMode = false;
      if (this.mix.jukeboxLevel === 'off') this.mix.jukeboxLevel = 'cozy';
    }
    this.saveMix();
    if (!this.ctx) {
      this.unlock({ unmute: forcePlay });
      if (playCoin && this.enabled) this.playJukeboxCoinClack();
      this._emitJukeboxChange();
      return;
    }
    if (forcePlay && !this.enabled) {
      this._rememberMute(false);
      this.enabled = true;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this._syncAmbienceTrack();
    }
    this.updateAmbientLevel();
    if (playCoin && this.enabled) this.playJukeboxCoinClack();
    this._loadAndPlayJukebox(tr, playCoin ? 0.24 : 0.06);
  }
  updateAmbientLevel() {
    if (!this.ctx || !this.ambientMaster) return;
    const t = this.ctx.currentTime;
    const masterTarget = this.enabled ? 1.0 : 0.0;
    this.ambientMaster.gain.setTargetAtTime(masterTarget,t,this.enabled ? .055 : .012);
    if(this.sfxBus)this.sfxBus.gain.setTargetAtTime(this.ducked?.57:.88,t,.035);
    this._mixStands();
    if (this.ambienceBus) {
      let ambGain=(AMBIENCE_LEVELS[this.mix.ambienceLevel]??.52)*.67;
      if (this.mix.focusMode) ambGain *= 0.18;
      if (this.ducked) ambGain *= .40;
      if (this.tensionHush) ambGain *= 0.24;
      this.ambienceBus.gain.setTargetAtTime(this.enabled ? ambGain : 0.0, t, this.ducked || this.tensionHush ? 0.15 : 0.34);
    }
    if (this.jukeboxBus) {
      let jukeGain = (this.mix.focusMode || !this.mix.jukeboxPlaying) ? 0.0 : (JUKEBOX_LEVELS[this.mix.jukeboxLevel] ?? 0.36);
      if (this.ducked) jukeGain *= 0.28;
      if (this.tensionHush) jukeGain *= 0.18;
      const fade=this.ducked?.04:this.tensionHush?.14:.36;
      const target=this.enabled?jukeGain:0;
      // The walk-on has its own music. Keep the bar record spinning off-air.
      const record=this.tourBoard||this.filmRoom?0:this.entranceActive?target*.26:target;
      this.jukeboxBus.gain.setTargetAtTime(record,t,this.tourBoard||this.filmRoom||this.entranceActive?.055:fade);
      this.recordSend?.gain.setTargetAtTime(record*.44,t,this.tourBoard||this.filmRoom||this.entranceActive?.055:fade);
      this.themeBus?.gain.setTargetAtTime(Math.min(.96,target*2.5),t,.044);
    }
  }
  _mixStands(){
    if(!this.reactionBus)return;
    if(!this.enabled||this.mix.focusMode||this.mix.ambienceLevel==='off'){
      this._fadeCheer(.023);
      this._fadeFilmFoley();
      this._linePerspective('');
    }
    const volume=this.mix.focusMode?0:Math.min(1,(AMBIENCE_LEVELS[this.mix.ambienceLevel]??.52)*1.62);
    // Keep the room under the caller at a finish. The dry commentary
    // itself never enters the room or shares this gain envelope.
    const air=this.filmRoom&&this.lastCheer?.encore;
    const finish=this.lastCheer?.finish;
    const underVoice=air?.49:finish?.45:this.lastCheer?.chance?.38:.25;
    const fade=this.ducked?(air?.08:.025):air||finish?.33:.18;
    this.reactionBus.gain.setTargetAtTime(volume*(this.ducked?underVoice:1),this.ctx.currentTime,fade);
  }
  _createSmallPubIR(durSec = 1.35, decay = 3.3) {
    const ctx = this.ctx;
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * durSec);
    const ir = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const u = i / len;
        const env = Math.pow(1 - u, decay);
        const n = (Math.random() * 2 - 1) * env;
        lp = lp * 0.68 + n * 0.32;
        d[i] = lp * (i < sr * 0.03 ? 0.9 : 0.46);
      }
      [0.014, 0.027, 0.043].forEach((sec, k) => {
        const idx = Math.floor((sec + ch * 0.002) * sr);
        if (idx < len) d[idx] += (0.44 - k * 0.11) * (k % 2 ? -1 : 1);
      });
    }
    return ir;
  }
  startAmbience() {
    const ctx = this.ctx;
    this.ambientMaster = ctx.createGain();
    this.ambientMaster.connect(ctx.destination);
    const master = this.venueBus = ctx.createGain();
    master.gain.value = this.homePractice ? 0 : 1;
    master.connect(this.ambientMaster);
    if (this.homePractice) this.practiceBoard = homeBoard(ctx, this.ambientMaster);
    this.sfxBus=ctx.createGain();this.sfxBus.gain.value=.88;this.sfxBus.connect(master);
    this.reactionBus=ctx.createGain();this.reactionBus.connect(master);
    this.themeBus=ctx.createGain();this.themeBus.connect(master);

    // Shared lightweight 1.35s small-pub room ConvolverNode
    const conv = ctx.createConvolver();
    conv.buffer = this._createSmallPubIR(1.35, 3.3);
    const convGain = ctx.createGain();
    convGain.gain.value = 0.32;
    conv.connect(convGain).connect(master);
    this.roomConvolver = conv;

    // 1. Pub Ambience Bus (4-Venue Real-Voice Diffused Walla + Sparse Spatialized Pub Foley)
    const ambBus = ctx.createGain();
    ambBus.gain.value = 0.0;
    this.roomPerspective=ctx.createGain();
    ambBus.connect(this.roomPerspective).connect(master);
    this.ambienceBus = ambBus;
    // A separate pickup of the same spectators, ahead of the general
    // hush. No second loop, no bar effects and no music on this feed.
    this.rail=ctx.createGain();this.rail.gain.value=0;
    const seats=ctx.createBiquadFilter();
    seats.type='peaking';seats.frequency.value=835;seats.Q.value=.92;seats.gain.value=4.2;
    this.rail.connect(seats).connect(this.reactionBus);

    // Warm pink-noise buffer for subtle spatialized cask-pump / pour foley
    const len = ctx.sampleRate * 3;
    const noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      nd[i] = (b0 + b1 + b2 + w * 0.018) * 1.1;
    }
    this._pinkBuf = noiseBuf;

    // Sparse spatialized British pub foley (cask ale hand-pump pull, mahogany coaster knock, rare brass bar till)
    const schedulePubFoley = () => {
      const waitMs = 6800 + Math.random() * 8200;
      this.chatterTimer = setTimeout(() => {
        if (!this.homePractice && this.enabled && this.ctx && this.ctx.state === 'running'
          && !this.mix.focusMode && !this.tensionHush
          && this.mix.ambienceLevel !== 'off' && !this.tourBoard && this._roomMood() !== 'ally_pally') {
          this._playSparsePubFoley();
        }
        schedulePubFoley();
      }, waitMs);
    };
    schedulePubFoley();

    // 2. Worldized Corner Jukebox Bus (Cabinet EQ + 2.75kHz Cast-Voice Clarity Pocket + Corner Pan + Room IR!)
    const jukeBus = ctx.createGain();
    jukeBus.gain.value = 0.0;
    jukeBus.connect(master);
    this.jukeboxBus = jukeBus;

    const cabIn = ctx.createGain();
    cabIn.gain.value = 1.0;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 145;
    const body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 240; body.Q.value = 0.9; body.gain.value = 2.2;
    const voicePocket = ctx.createBiquadFilter(); voicePocket.type = 'peaking'; voicePocket.frequency.value = 2750; voicePocket.Q.value = 1.1; voicePocket.gain.value = -4.5;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; lp.Q.value = 0.7;
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) pan.pan.value = -0.42; // tucked into the cozy left pub corner!
    const roomSend = ctx.createGain(); roomSend.gain.value=0;this.recordSend=roomSend;

    this.recordPerspective=ctx.createGain();
    cabIn.connect(this.recordPerspective).connect(hp).connect(body).connect(voicePocket).connect(lp);
    if (pan) {
      lp.connect(pan);
      pan.connect(jukeBus);
      pan.connect(roomSend).connect(conv);
    } else {
      lp.connect(jukeBus);
      lp.connect(roomSend).connect(conv);
    }
    this.jukeboxCabinetIn = cabIn;
    this._focusRoom();

    this.updateAmbientLevel();
  }
  _playSparsePubFoley() {
    if (!this.ctx || !this.ambienceBus) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const dest = pan || this.ambienceBus;
    if (pan) { pan.pan.value = (Math.random() * 1.2) - 0.6; pan.connect(this.ambienceBus); }
    const r = Math.random();
    if (r < 0.48) {
      // Cask ale hand-pump pull (wood clunk + creamy pour hiss)
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(124, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.05);
      og.gain.setValueAtTime(0.05, t); og.gain.exponentialRampToValueAtTime(0.0005, t + 0.06);
      o.connect(og).connect(dest); o.start(t); o.stop(t + 0.07);
      if (this._pinkBuf) {
        const s = ctx.createBufferSource(); s.buffer = this._pinkBuf;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1420; bp.Q.value = 1.4;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.0004, t + 0.04);
        sg.gain.linearRampToValueAtTime(0.032, t + 0.16);
        sg.gain.exponentialRampToValueAtTime(0.0004, t + 0.62);
        s.connect(bp).connect(sg).connect(dest); s.start(t + 0.04, Math.random() * 1.6, 0.64);
      }
    } else if (r < 0.82) {
      // Tight thick UK pint-tumbler tap
      [2520, 3910].forEach((f, idx) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f * (0.95 + Math.random() * 0.1);
        g.gain.setValueAtTime(0.018 / (idx + 1), t);
        g.gain.exponentialRampToValueAtTime(0.0002, t + 0.055 - idx * 0.015);
        o.connect(g).connect(dest); o.start(t); o.stop(t + 0.065);
      });
    } else {
      // Distant antique brass bar till bell (rare!)
      [1860, 3720].forEach((f, idx) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.011 / (idx + 1), t);
        g.gain.exponentialRampToValueAtTime(0.00015, t + 0.42);
        o.connect(g).connect(dest); o.start(t); o.stop(t + 0.45);
      });
    }
  }
  playJukeboxCoinClack() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // 20p coin drop metallic chink + selector button mechanical clack
    [3180, 4820].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.042 / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0003, t + 0.13);
      o.connect(g).connect(this.sfxBus); o.start(t); o.stop(t + 0.15);
    });
    const cl = ctx.createOscillator(), clg = ctx.createGain();
    cl.type = 'triangle';
    cl.frequency.setValueAtTime(285, t + 0.15);
    cl.frequency.exponentialRampToValueAtTime(92, t + 0.19);
    clg.gain.setValueAtTime(0.08, t + 0.15);
    clg.gain.exponentialRampToValueAtTime(0.0005, t + 0.21);
    cl.connect(clg).connect(this.sfxBus);
    cl.start(t + 0.15); cl.stop(t + 0.22);
  }
  _roomMood(){
    return this.filmRoom?'ally_pally':VENUE_AMBIENCE_LOOPS[this.venueMood]?this.venueMood:'boozer';
  }
  async _syncAmbienceTrack() {
    if (this.homePractice || !this.ctx || !this.enabled || !this.ambienceBus || this.mix.ambienceLevel === 'off') return;
    const mood = this._roomMood();
    if (this._ambCurrent && this._ambCurrent.mood === mood) return;
    let buf = this._ambBuffers.get(mood);
    if (!buf) {
      if (this._ambFetching.has(mood)) return;
      this._ambFetching.add(mood);
      try {
        const resp = await fetch(VENUE_AMBIENCE_LOOPS[mood]);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        buf = await this.ctx.decodeAudioData(await resp.arrayBuffer());
        this._ambBuffers.set(mood, buf);
      } catch (_) {
        this._ambFetching.delete(mood);
        return;
      }
      this._ambFetching.delete(mood);
    }
    // A film can close while its hall is still downloading. Use the latest
    // room, including when a second request shares an in-flight decode.
    if (mood!==this._roomMood() || this._ambCurrent?.mood===mood ||
        !this.ctx || !this.enabled || !this.ambienceBus || this.mix.ambienceLevel==='off') return;
    const prev = this._ambCurrent;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const fadeG = this.ctx.createGain();
    fadeG.gain.setValueAtTime(0.001, this.ctx.currentTime);
    fadeG.gain.linearRampToValueAtTime(1.0, this.ctx.currentTime + 0.55);
    src.connect(fadeG).connect(this.ambienceBus);
    if(this.rail)fadeG.connect(this.rail);
    src.start(0);
    this._ambCurrent = { mood, src, gain: fadeG };
    if (prev) {
      try {
        prev.gain.gain.setTargetAtTime(0.0005, this.ctx.currentTime, 0.18);
        setTimeout(() => { try { prev.src.stop(); prev.src.disconnect(); } catch (_) {} }, 750);
      } catch (_) {}
    }
  }
  _pickTrackForVenue(moodId, avoidId = null) {
    const matches = JUKEBOX_TRACKS.filter(t => t.venues.includes(moodId) && t.id !== avoidId);
    if (matches.length) return matches[Math.floor(Math.random() * matches.length)];
    const fallback = JUKEBOX_TRACKS.filter(t => t.venues.includes(moodId));
    return fallback[0] || JUKEBOX_TRACKS[0];
  }
  _pickNextTrack(curId) {
    if (this.mix.jukeboxMode === 'shuffle') {
      const pool = JUKEBOX_TRACKS.filter(t => t.id !== curId);
      return pool[Math.floor(Math.random() * pool.length)] || JUKEBOX_TRACKS[0];
    }
    if (this.mix.jukeboxMode === 'auto') {
      return this._pickTrackForVenue(this.venueMood, curId);
    }
    const idx = JUKEBOX_TRACKS.findIndex(t => t.id === curId);
    return JUKEBOX_TRACKS[(idx + 1) % JUKEBOX_TRACKS.length];
  }
  _stopJukeboxSource() {
    if (this.jukeGapTimer) { clearTimeout(this.jukeGapTimer); this.jukeGapTimer = null; }
    if (this._jukeSrc) {
      try {
        this._jukeSrc.onended = null;
        this._jukeSrc.stop();
        this._jukeSrc.disconnect();
      } catch (_) {}
      this._jukeSrc = null;
    }
  }
  _ensureJukeboxRunning() {
    if (this.homePractice || !this.ctx || !this.enabled || !this.mix.jukeboxPlaying || this.mix.focusMode || this.mix.jukeboxLevel === 'off') return;
    if (this._jukeSrc || this.jukeGapTimer) return;
    const tr = this.mix.jukeboxMode === 'auto' && !this.mix.selectedTrackId
      ? this._pickTrackForVenue(this.venueMood)
      : (JUKEBOX_TRACKS.find(t => t.id === this.currentTrackId) || JUKEBOX_TRACKS[0]);
    this.currentTrackId = tr.id;
    this._loadAndPlayJukebox(tr, 0.12);
  }
  async _loadAndPlayJukebox(track, startDelaySec = 0.12) {
    if (this.homePractice || !this.ctx || !this.jukeboxCabinetIn) return;
    const seq = ++this._jukeLoadSeq;
    this._stopJukeboxSource();
    this.jukeboxStatus = 'loading';
    this._emitJukeboxChange();
    let buf = this._jukeBuffers.get(track.id);
    if (!buf) {
      if (this._jukeFetching.has(track.id)) return;
      this._jukeFetching.add(track.id);
      try {
        const resp = await fetch(track.file);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        buf = await this.ctx.decodeAudioData(await resp.arrayBuffer());
        this._jukeBuffers.set(track.id, buf);
      } catch (_) {
        this._jukeFetching.delete(track.id);
        this.jukeboxStatus = 'idle';
        this._emitJukeboxChange();
        return;
      }
      this._jukeFetching.delete(track.id);
    }
    if (seq !== this._jukeLoadSeq || !this.ctx || !this.mix.jukeboxPlaying) return;
    // Play 2 seamless passes (~70–95s per record), then breathe 4.5–6.5s of cozy pub room before dropping the next vinyl!
    this._jukeCyclesLeft = 2;
    this._startJukeboxPass(track, buf, startDelaySec, seq);
  }
  _startJukeboxPass(track, buf, delaySec, seq) {
    if (seq !== this._jukeLoadSeq || !this.ctx || !this.jukeboxCabinetIn || !this.mix.jukeboxPlaying) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = false;
    src.connect(this.jukeboxCabinetIn);
    this._jukeSrc = src;
    this.jukeboxStatus = 'playing';
    this._emitJukeboxChange();
    src.onended = () => {
      if (this._jukeSrc !== src || seq !== this._jukeLoadSeq) return;
      this._jukeSrc = null;
      if (!this.mix.jukeboxPlaying) {
        this.jukeboxStatus = 'paused';
        this._emitJukeboxChange();
        return;
      }
      this._jukeCyclesLeft -= 1;
      if (this._jukeCyclesLeft > 0) {
        this._startJukeboxPass(track, buf, 0.0, seq);
      } else {
        // 4.5–6.5s inter-track pub breathing space (lets the room & fireplace breathe between vinyl records!)
        this.jukeboxStatus = 'breathing';
        this._emitJukeboxChange();
        const pauseMs = 4500 + Math.random() * 2000;
        this.jukeGapTimer = setTimeout(() => {
          this.jukeGapTimer = null;
          if (this.homePractice || !this.enabled || !this.mix.jukeboxPlaying || this.mix.focusMode || this.mix.jukeboxLevel === 'off') return;
          const next = this._pickNextTrack(track.id);
          this.currentTrackId = next.id;
          this._loadAndPlayJukebox(next, 0.14);
        }, pauseMs);
      }
    };
    const when = Math.max(this.ctx.currentTime + delaySec, this.ctx.currentTime + 0.02);
    src.start(when);
  }
  // Move from the bar to the line, then to the isolated board feed on
  // replay. The controls and speech ducking remain downstream of this.
  setFilmRoom(on){
    if(on&&!this.filmRoom)this._fadeCheer(.05);
    if(on)this._linePerspective('');
    this.filmRoom=on;
    this.filmTake=0;
    if(!on)this.stopFilmCrowd();
    this._syncAmbienceTrack();
    this.updateAmbientLevel();
    this._focusRoom();
  }
  stopFilmCrowd(){
    if(this.lastCheer?.film)this._fadeCheer(.045);
    this._fadeFilmFoley();
  }
  _fadeFilmFoley(){
    if(this.filmFoleyBus){
      this.filmFoleyBus.gain.setTargetAtTime(0,this.ctx.currentTime,.014);
      this.filmFoleyBus=null;
    }
  }
  playFilmFoley(kind,level,rate=1,pan=0){
    if(!this.filmRoom||!this.sfxBus||!this._canHearStands())return;
    const ctx=this.ctx;
    if(!this.filmFoleyBus){
      this.filmFoleyBus=ctx.createGain();
      this.filmFoleyBus.connect(this.sfxBus);
      if(ctx.createConvolver)this.filmFoleyBus.connect(boardReturn(ctx,this.sfxBus,boardRoom('palace')));
    }
    const sample=filmFoley(ctx,kind,rate);
    const gain=level*(this.mix.ambienceLevel==='quiet'?.56:1);
    play(ctx,sample,this.filmFoleyBus,{level:gain,rate,pan});
  }
  playFilmReaction(cue){
    if(!this.filmRoom||!this._canHearStands())return;
    if(cue==='nine'&&this.react(1.44,true,true))return;
    const win=cue==='win'||cue==='nine';
    // The seventh and eighth dart form one swell. Share the return so
    // pausing or reaching the final breath silences both together.
    const carry=cue==='eight'&&this.lastCheer?.seventh;
    const bus=carry||this._response({win,encore:win,chance:!win});
    if(cue==='seven')this.lastCheer.seventh=bus;
    playFilmCrowd(this.ctx,bus,this.terrace,this.crowd,cue);
  }
  _linePerspective(stance){
    const was=this.stance;
    if(was===stance)return;
    this.stance=stance;
    if(!this.rail)return;
    const t=this.ctx.currentTime,g=this.rail.gain;
    const [kit,,decay]=boardRoom(globalThis.document?.body?.dataset?.ground,this.venueMood);
    if(!was&&stance)prepareTable(this.ctx,kit);
    const depth=Math.min(1,decay/670);
    const back=stance==='back',draw=stance==='draw';
    // Let the spectator noise settle during a long hold. A step back
    // releases the hush. Pulling back briefly isolates the board again.
    const level=back?.215:stance==='waiting'?.153:stance==='aim'?.106:draw?.042:0;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(level*depth,t,!stance?.023:back?.38:draw?.095:level?.26:.104);
    if(stance==='aim'||draw)g.setTargetAtTime((draw?.111:.145)*depth,t+1.58,1.3);
    // A short shift from the near seats, never a cheer. No delayed
    // response can survive a release, retarget or turn change.
    if(this.nearSeats){
      this.nearSeats.gain.setTargetAtTime(0,t,stance?.072:.015);
      this.nearSeats=null;
    }
    if(!this._canHearStands()||draw||(!back&&stance!=='aim'))return;
    const returning=was==='back';
    if(!returning&&!back&&t-(this.lastShift??-5)<2.4)return;
    this.lastShift=t;
    const group=this.shiftTake=((this.shiftTake||0)+1)%7;
    const seats=this.nearSeats=this.ctx.createGain();
    seats.connect(this.reactionBus);
    if(back||returning){
      const side=back?-.13:.09;
      play(this.ctx,filmFoley(this.ctx,'step',side+1),seats,{rate:side+1,pan:side,level:back?.27:.18});
      if(back)play(this.ctx,filmFoley(this.ctx,'step',1.02),seats,{time:.235,rate:1.05,pan:.1,level:.14});
    }
    if(kit==='stage')play(this.ctx,this.terrace,seats,{
      start:14.4+.055*(group%3),length:1.24,time:back?.18:1.14+.21*(group%4),
      rate:.81+.046*(group%5),pan:group%2?-.43:.42,level:depth*(back?.123:.078),attack:.42,fade:.71
    });
  }
  _pullPoints(count) {
    // The board clears as the players change places. Only lift points
    // that seated. A wire bounce never goes into the hand.
    const ctx=this.ctx,n=this.impactIndex%5;
    const {input,trim,kit}=this._boardPickup(0,true);
    const rate=[1,.92,1.1,.96,1.04][n];
    const level=trim*(kit==='stage'?.54:.73)*(this.mix.ambienceLevel==='quiet'?.63:1);
    const split=count===3;
    if(split)play(ctx,filmFoley(ctx,'one'),input,{level:level*.74,rate:1/rate});
    const time=split?.112+.018*n:0;
    play(ctx,filmFoley(ctx,count>1?'pair':'one'),input,{time,rate,level});
    if(count>1)play(ctx,this.terrace,input,{
      time:time+.078+.016*((n+2)%4),rate:rate*.86,level:level*(n%2?.14:.095),
      start:n%2?1.8:2.1,length:.209,attack:.016,fade:.051
    });
  }
  setMatchView(view,stance='') {
    if(this.matchView!==view){
      const switching=(this.matchView==='oche'&&this.stance&&view==='rival')||
        (this.matchView==='rival'&&view==='oche'&&stance);
      if(switching&&this.pinned&&!this.filmRoom&&this._canHearStands())this._pullPoints(this.pinned);
      this.pinned=0;
    }
    this._linePerspective(view==='oche'&&stance&&!this.filmRoom&&this._canHearStands()?stance:'');
    if(this.matchView===view)return;
    const previous=this.matchView;
    this.matchView=view;
    if(view==='replay'&&this.lastCheer)this._fadeCheer(.16);
    if(this.lastCheer?.encore&&(view==='oche'||view==='rival'))this._fadeCheer(.13);
    this._focusRoom();
    const change=view==='rival'||view==='oche'&&previous==='rival';
    if(change&&previous!=='replay'&&!this.filmRoom&&this._canHearStands()&&this.terrace&&this.ambienceBus){
      const t=this.ctx.currentTime;
      if(t-(this.lastHandover??-10)<2.1)return;
      this.lastHandover=t;
      const index=this.handoverNumber=(this.handoverNumber||0)+1;
      this._hearVisit(this.ambienceBus,'handover',index);
    }
  }
  _focusRoom() {
    if(!this.ctx||!this.recordPerspective)return;
    const t=this.ctx.currentTime;
    const replay=this.matchView==='replay',atBoard=this.matchView==='oche'||this.matchView==='rival';
    const hall=this.filmRoom||this.venueMood==='ally_pally';
    const atLine=hall?.19:this.venueMood==='league'?.42:.49;
    const finish=this.lastCheer?.finish&&t-this.lastCheer.time<1.5;
    this.recordPerspective.gain.setTargetAtTime(replay?(hall?.23:.37):atBoard?atLine:1,t,atBoard||replay?.115:finish?.92:.42);
    this.roomPerspective.gain.setTargetAtTime(replay?.61:atBoard?(hall?.96:.79):1,t,replay?.08:.21);
  }
  _boardPickup(x,glance=false) {
    const ctx=this.ctx,live=this._liveVisit(),slow=this.matchView==='replay';
    const ground=this.filmRoom?'palace':globalThis.document?.body?.dataset?.ground;
    const room=boardRoom(ground,this.venueMood),kit=room[0];
    const stage=kit==='stage',pub=kit==='pub'||kit==='local';
    const effects=!this.mix.focusMode&&this.mix.ambienceLevel!=='off';
    // At a pub board you're listening past the next thrower. The stage
    // feed stays on a fixed close mic whoever is at the line.
    const away=effects&&live&&!stage&&this.matchView==='rival';
    const pan=ctx.createStereoPanner?.()||ctx.createGain();
    const side=pan.pan?Math.min(.15,Math.max(-.15,x*.1)):0;
    if(pan.pan)pan.pan.value=side;
    // Keep the near channel below peak as stereo crossfeed rises.
    const trim=(this.ducked?.76:.94)/(1+Math.sin(Math.abs(side)*Math.PI/2));
    let input=pan;
    if(live&&ctx.createBiquadFilter){
      input=ctx.createBiquadFilter();
      input.type='highshelf';
      input.frequency.value=away?2250:3530;
      input.gain.value=(glance?-.86:stage?-2.3:pub?-6.1:-4.7)-(away?(pub?3.8:2):0);
      input.connect(pan);
    }
    if(away){
      const direct=ctx.createGain();
      direct.gain.value=pub?.78:.86;
      pan.connect(direct).connect(this.sfxBus);
    }else pan.connect(this.sfxBus);
    if(effects&&ctx.createConvolver){
      const send=ctx.createGain();
      const walls=live&&!stage?(pub?1.81:1.28):1;
      send.gain.value=walls*(slow?.81:this.tensionHush?.52:1)*(this.mix.ambienceLevel==='quiet'?.63:1);
      pan.connect(send).connect(boardReturn(ctx,this.sfxBus,room));
    }
    return {input,kit,trim,live,stereo:!!pan.pan};
  }
  playThud(_kind='S',x=0) {
    if(!this.enabled||!this.ctx)return;
    if(this.practiceBoard)return this.practiceBoard.strike(x);
    const ctx=this.ctx,slow=this.matchView==='replay';
    const {input,kit,trim,stereo,live}=this._boardPickup(x);
    // A short flight for sound back to the line also leaves room
    // for glances just before the stop. Films have a separate clock.
    const delay=live?.0065:0;
    if(live)this.pinned=Math.min(3,(this.pinned||0)+1);
    // Select by sequence alone. The same landing must sound identical
    // in a hidden-score drill whether the dart is a single, double or bull.
    this.impactIndex=((this.impactIndex||0)+1)%30;
    const n=this.impactIndex+(this.filmTake||0);
    const rate=[1.017,.968,1.034,.991,1.006][n%5]*(slow?.77:1);
    const recording=this.terrace,face=[1,3,4,0,5,2][n%6];
    const strike=sisal(ctx,kit,n%5);
    const press=[1.045,.91,1.075,.82,1.09][n%5];
    // Trade recorded grain for fibre pressure. A soft backing keeps
    // more of the field recording's individual grain in smaller rooms.
    const blend=!live||!recording?1:kit==='stage'?.89:kit==='county'?.75:.63;
    if(recording){
      const grain=[.97,1.031,.994,.954,1.048,1.012][n%6];
      const colour=kit==='pub'?.942:kit==='local'?.992:kit==='stage'?1.028:1;
      play(ctx,recording,input,{time:delay,start:.3*face,length:.163,fade:.049,rate:rate*colour*grain,
        level:trim*(1.71-press+.58*(1-blend))*[.61,.60,.56,.62,.56,.69][face]});
    }
    // The six recording cuts have slightly different leading silence.
    play(ctx,strike,input,{time:delay+(recording?[.004,.0026,0,.0036,.001,.002][face]:0),
      level:trim*blend*press*(stereo?1:Math.SQRT1_2)*(recording?1.11:1.18),rate});
  }
  playEntrance(id,beat=.46,stride=1){
    if(this.homePractice)return;
    this.stopEntrance();
    // Start a filmed walk-on on a different trio, even with the music
    // turned down. Don't advance either counter or alter timing cues.
    const theme=walkScore(id,beat,stride);
    if(this.filmRoom)this.filmTake=3*theme.phrase;
    if(!this.enabled||!this.ctx||!this.themeBus||this.mix.focusMode||!this.mix.jukeboxPlaying||this.mix.jukeboxLevel==='off')return;
    const prior=this.lastCheer;
    this.playStands(this.filmRoom||this.venueMood==='ally_pally'?.82:.56);
    this.entranceClap=this.lastCheer!==prior?this.lastCheer:null;
    this.entranceActive=true;
    this.updateAmbientLevel();
    this.entranceTimer=setTimeout(()=>this.stopEntrance(),2840);
    this.cutTheme=playTheme(this.ctx,this.themeBus,theme);
  }
  stopEntrance(){
    if(!this.entranceActive)return;
    clearTimeout(this.entranceTimer);this.entranceActive=false;
    if(this.entranceClap&&this.lastCheer===this.entranceClap){
      this.lastCheer.volume.cancelScheduledValues(this.ctx.currentTime);
      this.lastCheer.volume.setTargetAtTime(0,this.ctx.currentTime,.035);
      this.lastCheer=null;
    }
    this.entranceClap=null;
    this.cutTheme?.();this.cutTheme=null;this.updateAmbientLevel();
  }
  playWireTink(withFloorClatter=false) {
    if(!this.enabled||!this.ctx)return;
    if(this.practiceBoard)return this.practiceBoard.wire(withFloorClatter);
    const ctx=this.ctx;
    const wire=foley(ctx,'wire');
    // Vary the rebound and the floor taps only for an actual bounce.
    // The short wire cue also serves the scoring keys.
    const slip=withFloorClatter?[.92,.96,.885,1.017,.948][(this.releaseIndex||0)%5]:1.1;
    play(ctx,wire,this.sfxBus,{level:withFloorClatter?.95:.68,rate:slip});
    if(!withFloorClatter)return;
    // The wire bends, the point skates off the face, then the shaft
    // rattles twice against the floor with much less energy.
    play(ctx,impactBuffer(ctx,'D'),this.sfxBus,{time:.003,level:.56,rate:slip*1.2});
    if(this.terrace)play(ctx,this.terrace,this.sfxBus,{start:2.1,length:.249,time:.009,level:.108,rate:.84});
    for(const [i,time] of [.36,.36+.131*slip].entries()){
      play(ctx,impactBuffer(ctx,'MISS'),this.sfxBus,{time,level:i?.21:.43,rate:slip*(i?1.24:1.49),pan:.18});
      play(ctx,wire,this.sfxBus,{time:time+.004,level:i?.22:.36,rate:slip*(i?.82:.78),pan:.18});
    }
  }
  playChalk() {
    if(!this.enabled||!this.ctx)return;
    this.chalkIndex=((this.chalkIndex||0)+1)%4;
    play(this.ctx,foley(this.ctx,'chalk'),this.sfxBus,{pan:-.19,level:1.38,rate:[.97,1.18,1.07,.89][this.chalkIndex]});
  }
  playBell(tone='ok') {
    if(!this.enabled||!this.ctx)return;
    play(this.ctx,foley(this.ctx,'bell'),this.sfxBus,{level:tone==='ok'?1.07:.82,rate:tone==='ok'?1:tone==='timeout'?.59:.75});
  }
  async loadCrowd(){
    if(this.loadingCrowd||!this.ctx)return;
    this.loadingCrowd=true;
    const load=async(key,url)=>{
      if(this[key])return;
      try {
        const res=await fetch(url);
        if(res.ok)this[key]=await this.ctx.decodeAudioData(await res.arrayBuffer());
      }catch{/* Cached procedural cues work independently of both recordings. */}
    };
    await Promise.all([
      load('crowd','./assets/music/ambience/crowd.mp3?v=183'),
      load('terrace','./assets/matchroom/terrace.mp3?v=183')
    ]);
    this.loadingCrowd=false;
  }
  _canHearStands(){
    return !this.homePractice&&this.enabled&&this.ctx&&this.reactionBus&&!this.mix.focusMode&&this.mix.ambienceLevel!=='off'&&this.matchView!=='replay';
  }
  _fadeCheer(time=.085){
    if(!this.lastCheer)return;
    const volume=this.lastCheer.volume,t=this.ctx.currentTime;
    volume.cancelScheduledValues(t);
    volume.setTargetAtTime(0,t,time);
    this.lastCheer=null;
  }
  _liveVisit(){
    return !this.filmRoom&&(this.matchView==='oche'||this.matchView==='rival');
  }
  _response(options){
    const ctx=this.ctx,t=ctx.currentTime;
    // An impact and its result can arrive in the same animation frame.
    // Close that first send before its delayed crowd samples begin.
    if(this.lastCheer)this._fadeCheer(t-this.lastCheer.time<.05?.007:.12);
    const bus=ctx.createGain();
    bus.connect(this.reactionBus);
    this.lastCheer={time:t,volume:bus.gain,film:this.filmRoom,...options};
    if(this.ducked)this._mixStands();
    return bus;
  }
  _hearVisit(bus,cue,index){
    const room=boardRoom(globalThis.document?.body?.dataset?.ground,this.venueMood);
    const atTable=Boolean(this.stance||this.matchView==='rival');
    playVisitCrowd(this.ctx,bus,room,this.terrace,this.crowd,cue,index,atTable);
    if(this.stance&&(cue==='chance'||cue==='finish'&&this.lastCheer?.power>1))
      playBackRows(this.ctx,bus,room,this.terrace,this.crowd,cue,index);
  }
  react(power,win=false,encore=false){
    if(!this._canHearStands())return false;
    const live=this._liveVisit(),missing=!this.crowd&&!this.terrace;
    if(missing&&!live)return false;
    const ctx=this.ctx,t=ctx.currentTime;
    const weight=Math.max(.12,Math.min(1.6,power));
    // One response per landing. Let successive trebles build into the
    // checkout, but never play two separate wins on top of each other.
    const prev=this.lastCheer;
    // The same public checkout is confirmed by the result callback.
    // Keep the first wave on the board clock, including on slow frames.
    if(win&&prev?.finish&&!prev.win&&!encore&&weight<1.35&&t-prev.time<.32){
      prev.win=true;
      return true;
    }
    if(prev&&t-prev.time<(prev.win?1.4:.56)){
      if(prev.win||!win&&prev.power>=weight)return true;
    }

    const hall=this.filmRoom||this.venueMood==='ally_pally',county=this.venueMood==='league';
    const scale=hall?1:county?.77:this.venueMood==='sunday'?.38:.5;
    this.cheerNumber=(this.cheerNumber||0)+1;
    // Rotate the claps between walk-ons. A multiple of three keeps
    // the larger response on the same beat as before.
    const index=this.cheerNumber+(this.filmTake||0);
    const rate=[.986,1.031,.954,1.017][index%4];
    const finish=live&&weight>=1&&(!win||encore||weight>=1.35);
    const chance=live&&!win&&weight>=.7&&weight<=.72;
    const bus=this._response({power:weight,win,encore,finish,chance,rival:live&&this.matchView==='rival'});
    // These are the public reactions sent by the match camera. The
    // stronger visit cue is anticipation when a maximum is still on.
    // A public maximum in a small room starts at the table.
    if(live&&this.stance&&!encore&&weight>=1.35&&
        boardRoom(globalThis.document?.body?.dataset?.ground,this.venueMood)[0]!=='stage'){
      this._hearVisit(bus,'maximum',index);
      return true;
    }
    if(live&&(missing||!encore&&weight<1.35&&(win||weight>=1||weight<=.72))){
      const cue=finish?'finish':chance?'chance':weight>=.64?'visit':'single';
      this.lastCheer.waiting=cue==='chance'||cue==='single';
      this._hearVisit(bus,cue,index);
      return true;
    }
    const big=win||weight>=1;
    // Leave the full stand and longest tail for a maximum or title.
    // Rotate independent crowd takes on ordinary wins and high visits.
    const peak=weight>=1.35;
    const large=peak||big&&weight>=1.12&&index%3===0;
    const energy=peak?.66:big?.63:1;
    const length=big?Math.min(4.05,1.23+scale*weight*(large?1.48:1.07)):.57+(.69+scale*.74)*weight;
    // Wide beds of people lift first. Smaller claps stay close in the
    // pub, slightly late and off-centre. Keep the tail through collection.
    if(this.terrace&&(big||weight>=.28)){
      const anticipation=!big&&weight<.64;
      const start=anticipation?14.3+Math.max(0,2.68-length):large?10:7;
      const span=anticipation?Math.min(2.65,length):Math.min(large?4.26:2.97,length+.29);
      const level=anticipation?.29*scale*Math.sqrt(weight):(big?.35+.41*scale:.12+.19*scale)*Math.sqrt(weight);
      const speed=rate*(large?.975:big?1.039:1);
      play(ctx,this.terrace,bus,{start,length:span,time:big?.064:.09,rate:speed,level:level*energy,
        attack:.1,fade:span*(large?.44:big?.57:.41),pan:large?-.074:.089});
      // A second bank stands up behind the caller. Leave the first
      // syllable and the board sound alone. Fade on the next throw,
      // or let the roar carry the reply on a title or a nine-darter.
      if(hall&&win&&encore){
        play(ctx,this.terrace,bus,{start:7.06,length:2.81,time:.96,rate:1.006,
          level:.235,attack:.86,fade:1.24,pan:.31});
        play(ctx,this.terrace,bus,{start:10.46,length:3.72,time:1.89,rate:.89,
          level:.47,attack:1.29,fade:1.41,pan:-.27});
      }
    }
    if(this.crowd){
      const cuts=large?[.15,1.13,6.73,8.69]:big?[3.52,10.22,5.61,11.27]:[15.3,12.1,13.7,16.2];
      const level=(big?.48:.32)*Math.sqrt(weight)*(hall?.83:county?.97:1);
      play(ctx,this.crowd,bus,{start:cuts[index%4],length,time:large?.224:.15,rate,level:level*energy,attack:.17,fade:length*.5,pan:index%2?.15:-.18});
      // Applause carries the cameras back from the box to both players.
      // Keep it on this visit's bus so pause, seek and exit also fade it.
      if(this.filmRoom&&win&&encore){
        play(ctx,this.crowd,bus,{start:5.12,length:4.76,time:3.24,rate:.968,
          level:.39,attack:1.07,fade:1.94,pan:.21});
      }
    }
    return true;
  }
  playApplause() {
    this.playStands(.85);
  }
  playSweetSpot() {
    if(!this.enabled||!this.ctx)return;
    // A two-note glint after impact leaves the short strike clear.
    const b=foley(this.ctx,'bell');
    play(this.ctx,b,this.sfxBus,{time:.061,level:.61,rate:1.189});
    play(this.ctx,b,this.sfxBus,{time:.122,level:.46,rate:1.782});
  }
  playStands(power) {
    if(!this._canHearStands()||this.react(power))return;
    // First-run fallback while either recording is still arriving.
    const ctx=this.ctx;
    for(let i=0;i<Math.min(12,Math.round(10*power));i++){
      play(ctx,foley(ctx,'tick'),this.reactionBus,{time:.09+i*.061+.033*Math.sin(i*4.1),pan:.64*Math.sin(i*7.42),
        level:.19+.076*Math.sin(i*1.21),rate:.58+.12*Math.cos(i*2.8)});
    }
  }
  playCrowdRoar(intensity=1,encore=false) {
    if(!this.react(intensity,true,encore))this.playStands(intensity);
  }
  _nearMiss(gasp) {
    if(!this._canHearStands())return;
    const ctx=this.ctx,t=ctx.currentTime;
    // A rival's public checkout already brought the room up on impact.
    // The result slate arrives a beat later. Let its applause carry on.
    const prev=this.lastCheer;
    if(!gasp&&prev?.rival&&prev.finish&&!prev.win&&t-prev.time<1.65)return;
    const since=t-(this.lastGroan??-10);
    if(since<.79)return;
    this.lastGroan=t;
    const bus=this._response({power:0,waiting:true});
    if(this._liveVisit()){
      // A missing groan should leave space for the miss. Keep the
      // synthetic air effect for non-match feedback only.
      if(!this.terrace)return;
      const index=this.missNumber=(this.missNumber||0)+1;
      this._hearVisit(bus,gasp?(since<3.5?'retry':'miss'):'bust',index);
      return;
    }
    const scale=this.venueMood==='ally_pally'?1:this.venueMood==='league'?.7:.45;
    const length=(gasp?.72:1.14)+scale*.97;
    if(this.terrace){
      play(ctx,this.terrace,bus,{start:gasp?2.4:4.7,length,rate:gasp?1.05:.964,
        time:.12,level:(gasp?.38:.47)*scale,attack:.13,fade:length*.48});
    }else if(this._pinkBuf){
      const lp=ctx.createBiquadFilter();
      lp.type='bandpass';lp.Q.value=2.1;lp.frequency.setValueAtTime(gasp?783:647,t+.12);
      lp.frequency.exponentialRampToValueAtTime(343,t+.79);
      lp.connect(bus);
      play(ctx,this._pinkBuf,lp,{time:.12,length:.83,level:.47,attack:.17,fade:.49});
    }
  }
  playPubGroan(){this._nearMiss(false);}
  playPubGasp(){this._nearMiss(true);}
  playHeartbeat() {
    if(!this.enabled||!this.ctx)return;
    const t=this.ctx.currentTime;
    if(t-(this.lastPulse??-1)<.42)return;
    this.lastPulse=t;
    play(this.ctx,foley(this.ctx,'pulse'),this.sfxBus,{level:1.19});
  }
  playBeatLock(zone = 'green', beatStep = 1) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const stepMult = beatStep === 3 ? 1.38 : beatStep === 2 ? 1.18 : 1.0;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = zone === 'green' ? 'triangle' : zone === 'amber' ? 'sine' : 'sawtooth';
    const baseF = zone === 'green' ? 560 : zone === 'amber' ? 400 : 210;
    const f = baseF * stepMult;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(zone === 'green' ? f * 1.16 : f * 0.84, t + 0.07);
    g.gain.setValueAtTime(zone === 'red' ? 0.08 : 0.095, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.082);
    o.connect(g).connect(this.sfxBus);
    o.start(t); o.stop(t + 0.088);
  }
  _throwSide(){
    return globalThis.document?.body?.classList?.contains('left-handed')?-.16:.16;
  }
  playSideStep(delta) {
    if(!this.enabled||!this.ctx||!delta)return;
    const t=this.ctx.currentTime;
    if(t-(this.lastSideStep??-1)<.15)return;
    this.lastSideStep=t;
    const right=delta>0,rate=right?1.045:.96;
    play(this.ctx,filmFoley(this.ctx,'step',rate),this.practiceBoard?.bus||this.sfxBus,{
      level:this.homePractice?.24:.36,rate,pan:right?.22:-.22
    });
  }
  playOchePause(rhythmStreak=0) {
    if(!this.enabled||!this.ctx)return;
    if(this.practiceBoard)return this.practiceBoard.hold(this._throwSide());
    const hand=this._throwSide(),n=(this.releaseIndex||0)%3;
    play(this.ctx,atLine(this.ctx,'lock',n),this.sfxBus,{rate:rhythmStreak>=2?1.24:rhythmStreak===1?1.13:1,level:.93,pan:hand});
    if(this.terrace)play(this.ctx,this.terrace,this.sfxBus,{start:n%2?1.80:2.10,length:.132,rate:.89+n*.07,
      level:.046,attack:.012,fade:.067,pan:hand});
  }
  playOcheTick(isSweet=false,overheld=false) {
    if(!this.enabled||!this.ctx)return;
    if(this.practiceBoard)return this.practiceBoard.tick(this._throwSide(),isSweet,overheld);
    play(this.ctx,atLine(this.ctx,'tick'),this.sfxBus,{rate:overheld?.37:isSweet?1:.54,level:isSweet?.90:.58,pan:this._throwSide()*.61});
  }
  _release(zone,streak,x,rival) {
    if(!this.enabled||!this.ctx)return;
    const ctx=this.ctx,slow=this.matchView==='replay';
    if(this.lastCheer?.waiting&&!this.filmRoom)this._fadeCheer(.068);
    const n=this.releaseIndex=((this.releaseIndex||0)+1)%42;
    const rate=[1,.96,1.05,.92,1.09,.99][n%6]*(slow?.51:rival?.95:1);
    const player=!rival&&!slow&&!this.filmRoom;
    const pan=rival?Math.max(-.44,Math.min(.44,x*.26)):player?this._throwSide():.06;
    const colour=zone==='green'?1.08:zone==='amber'?.96:.89;
    // Seven textures over six playback rates. The three-beat
    // timing cues on the oche keep their own cycle.
    const take=(n+(this.filmTake||0))%7;
    // Fingers open softly. Keep the cloth movement, leaving the only hard
    // attack for the board a fraction of a second later.
    play(ctx,foley(ctx,'release',take),this.sfxBus,{rate:rate*colour,level:rival?(this._liveVisit()?.205:.31):player?.43:.46,attack:.012,pan:player?pan*.34:pan});
    if(this.terrace&&n%3!==2){
      play(ctx,this.terrace,this.sfxBus,{start:n%2?1.8:2.1,length:.234,level:rival?.0038:.0048,attack:.021,fade:.052,pan,rate:rate*.9});
    }
    if(rival)return;
    const lift=Math.pow(2,Math.min(4,streak*2)/12);
    const pitch=zone==='green'?1.41:zone==='amber'?.97:.55;
    if(player)play(ctx,atLine(ctx,'lift',n%3),this.sfxBus,{rate:Math.max(.94,Math.sqrt(pitch*lift)),level:zone==='green'?.61:.52,pan:pan*.27});
    else play(ctx,foley(ctx,'grip'),this.sfxBus,{rate:pitch*lift,level:zone==='green'?.092:.060,attack:.006,pan});
  }
  playOcheRelease(zone='green',rhythmStreak=0) {
    if(this.practiceBoard&&this.enabled)return this.practiceBoard.release(this._throwSide());
    this._release(zone,rhythmStreak,0,false);
  }
  playRivalRelease(x=0) {
    this._release('amber',0,x,true);
  }
  playFlightClack(kind='barrel',x=0) {
    if(!this.enabled||!this.ctx)return;
    if(this.practiceBoard)return this.practiceBoard.graze(kind,x);
    const pickup=this._liveVisit()?this._boardPickup(x,true):null;
    playContact(this.ctx,this.sfxBus,kind,x,(this.impactIndex||0)%5-2,pickup);
  }
  playDeepBreath() {
    if (!this.enabled || !this.ctx) return;
    if(!this.filmRoom&&this.matchView!=='replay'){
      const n=(this.releaseIndex||0)%3;
      play(this.ctx,atLine(this.ctx,'breath',n),this.sfxBus,{level:.92,rate:[1,.95,1.045][n]});
      return;
    }
    const ctx = this.ctx, t = ctx.currentTime;
    // Calming 0.72s oche exhale sigh + soft warm composure chord!
    const nLen = Math.floor(ctx.sampleRate * 0.75);
    const buf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      const u = i / nLen;
      const env = Math.sin(Math.min(1, u * 4.0) * (Math.PI / 2)) * Math.pow(1 - u, 1.35);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(920, t);
    bp.frequency.exponentialRampToValueAtTime(420, t + 0.7); bp.Q.value = 1.6;
    const g = ctx.createGain(); g.gain.value = 0.14;
    src.connect(bp).connect(g).connect(this.sfxBus);
    src.start(t);
    [293.66, 440.0].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t + 0.08);
      og.gain.setValueAtTime(0.001, t + 0.08);
      og.gain.linearRampToValueAtTime(0.032 / (idx + 1), t + 0.26);
      og.gain.exponentialRampToValueAtTime(0.0005, t + 0.72);
      o.connect(og).connect(this.sfxBus);
      o.start(t + 0.08); o.stop(t + 0.76);
    });
  }
  playGolden44Chime() {
    if (!this.enabled || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - (this._lastG44ChimeAt || 0) < 1800) return;
    this._lastG44ChimeAt = nowMs;
    const ctx = this.ctx, t = ctx.currentTime;
    // Signature gilded harp/celesta sparkle whenever "Golden 44" is mentioned!
    [659.25, 830.61, 987.77, 1318.51].forEach((freq, idx) => {
      const start = t + idx * 0.058;
      const o = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(freq, start);
      o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, start);
      const g2 = ctx.createGain(); g2.gain.value = 0.22;
      g.gain.setValueAtTime(0.0005, start);
      g.gain.linearRampToValueAtTime(0.088 - idx * 0.008, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, start + 0.48);
      o.connect(g);
      o2.connect(g2).connect(g);
      g.connect(this.sfxBus);
      o.start(start); o2.start(start);
      o.stop(start + 0.50); o2.stop(start + 0.50);
    });
  }
  playStreakChime(streak = 1) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Warm subtle brass/bell confirmation stepping up a C-major pentatonic scale (clamped 1..6)
    const pentatonic = [0, 2, 4, 7, 9, 12];
    const stepIdx = Math.max(1, Math.min(6, Math.floor(Number(streak) || 1))) - 1;
    const freq = 523.25 * Math.pow(2, pentatonic[stepIdx] / 12);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, t);
    lp.Q.value = 0.7;
    lp.connect(this.sfxBus);

    // Warm bell fundamental
    const body = ctx.createOscillator();
    const bg = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(freq, t);
    bg.gain.setValueAtTime(0.0005, t);
    bg.gain.linearRampToValueAtTime(0.044, t + 0.014);
    bg.gain.exponentialRampToValueAtTime(0.0005, t + 0.27);
    body.connect(bg).connect(lp);
    body.start(t); body.stop(t + 0.29);

    // Subtle brass harmonic overtone
    const brass = ctx.createOscillator();
    const brg = ctx.createGain();
    brass.type = 'triangle';
    brass.frequency.setValueAtTime(freq * 2, t);
    brg.gain.setValueAtTime(0.0005, t);
    brg.gain.linearRampToValueAtTime(0.014, t + 0.012);
    brg.gain.exponentialRampToValueAtTime(0.0005, t + 0.15);
    brass.connect(brg).connect(lp);
    brass.start(t); brass.stop(t + 0.17);

    // Faint pub-bell shimmer partial
    const ping = ctx.createOscillator();
    const pg = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(freq * 3, t);
    pg.gain.setValueAtTime(0.0005, t);
    pg.gain.linearRampToValueAtTime(0.0055, t + 0.008);
    pg.gain.exponentialRampToValueAtTime(0.0004, t + 0.085);
    ping.connect(pg).connect(lp);
    ping.start(t); ping.stop(t + 0.095);
  }
  playFlowTierUp(tier = 'sharp') {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const isInFlow = tier === 'in_flow' || tier === 'flow';

    const busLP = ctx.createBiquadFilter();
    busLP.type = 'lowpass';
    busLP.Q.value = 0.85;
    busLP.connect(this.sfxBus);

    if (!isInFlow) {
      // 55% DIALLED IN ('sharp'): warm harmonic brass swell (G4 -> C5 perfect fourth/fifth bloom)
      busLP.frequency.setValueAtTime(620, t);
      busLP.frequency.exponentialRampToValueAtTime(1650, t + 0.18);
      busLP.frequency.exponentialRampToValueAtTime(860, t + 0.56);

      [392.0, 523.25].forEach((freq, idx) => {
        const st = t + idx * 0.045;
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const g = ctx.createGain();
        const g2 = ctx.createGain();
        o1.type = 'triangle';
        o1.frequency.setValueAtTime(freq, st);
        o2.type = 'sawtooth';
        o2.frequency.setValueAtTime(freq * 1.003, st); // warm brass chorus detune
        g2.gain.value = 0.28;
        g.gain.setValueAtTime(0.0005, st);
        g.gain.linearRampToValueAtTime(0.046 - idx * 0.004, st + 0.12);
        g.gain.exponentialRampToValueAtTime(0.0005, st + 0.54);
        o1.connect(g);
        o2.connect(g2).connect(g);
        g.connect(busLP);
        o1.start(st); o2.start(st);
        o1.stop(st + 0.57); o2.stop(st + 0.57);
      });
      return;
    }

    // 85% IN THE ZONE ('in_flow'): rich 3-note golden pub chord (C5 - E5 - G5) with warm brass + bell glow
    busLP.frequency.setValueAtTime(900, t);
    busLP.frequency.exponentialRampToValueAtTime(2400, t + 0.22);
    busLP.frequency.exponentialRampToValueAtTime(1150, t + 0.82);

    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const st = t + idx * 0.055;
      const body = ctx.createOscillator();
      const brass = ctx.createOscillator();
      const bell = ctx.createOscillator();
      const g = ctx.createGain();
      const gBrass = ctx.createGain();
      const gBell = ctx.createGain();

      body.type = 'triangle';
      body.frequency.setValueAtTime(freq, st);
      brass.type = 'sawtooth';
      brass.frequency.setValueAtTime(freq * 0.5 * 1.002, st); // subtle warm octave-below brass foundation
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq * 2, st);

      gBrass.gain.value = 0.22;
      gBell.gain.value = 0.18;

      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(0.048 - idx * 0.004, st + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0005, st + 0.72);

      body.connect(g);
      brass.connect(gBrass).connect(g);
      bell.connect(gBell).connect(g);
      g.connect(busLP);

      body.start(st); brass.start(st); bell.start(st);
      body.stop(st + 0.76); brass.stop(st + 0.76); bell.stop(st + 0.76);
    });
  }
  playClutchSave() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Quick uplifting 2-note rescue chime (G5 -> C6) for Flow recovery
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, t);
    lp.Q.value = 0.7;
    lp.connect(this.sfxBus);

    [
      { freq: 783.99, off: 0.0, peak: 0.048, dur: 0.20 },
      { freq: 1046.5, off: 0.082, peak: 0.058, dur: 0.34 },
    ].forEach((n) => {
      const st = t + n.off;
      const o = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g = ctx.createGain();
      const g2 = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(n.freq, st);
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(n.freq * 2, st);
      g2.gain.value = 0.18;

      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(n.peak, st + 0.011);
      g.gain.exponentialRampToValueAtTime(0.0005, st + n.dur);

      o.connect(g);
      o2.connect(g2).connect(g);
      g.connect(lp);
      o.start(st); o2.start(st);
      o.stop(st + n.dur + 0.02); o2.stop(st + n.dur + 0.02);
    });
  }
  playZoneSurge() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Whole-room Zone Surge: warm pub brass chord swell + celebratory pint-glass clinks!
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, t);
    lp.Q.value = 0.7;
    lp.connect(this.sfxBus);
    [261.63, 329.63, 392.0, 523.25].forEach((freq, idx) => {
      const st = t + idx * 0.045;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = idx === 3 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(0.038 - idx * 0.004, st + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0004, st + 0.68);
      o.connect(g).connect(lp);
      o.start(st); o.stop(st + 0.72);
    });
    // Twin celebratory pint-glass clinks
    [0.09, 0.21].forEach((off, k) => {
      const ct = t + off;
      [2340, 3890].forEach((f, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * (1 + k * 0.06), ct);
        g.gain.setValueAtTime(0.018 / (idx + 1), ct);
        g.gain.exponentialRampToValueAtTime(0.0002, ct + 0.16);
        o.connect(g).connect(this.sfxBus);
        o.start(ct); o.stop(ct + 0.18);
      });
    });
  }
  playStumperConquered() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Crisp 3-note triumph fanfare when conquering a previously missed bed/sum!
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(2800, t); lp.Q.value = 0.6;
    lp.connect(this.sfxBus);
    [
      { freq: 523.25, off: 0.0,  dur: 0.16 },
      { freq: 659.25, off: 0.09, dur: 0.16 },
      { freq: 783.99, off: 0.18, dur: 0.34 },
    ].forEach((n) => {
      const st = t + n.off;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(n.freq, st);
      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(0.052, st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, st + n.dur);
      o.connect(g).connect(lp);
      o.start(st); o.stop(st + n.dur + 0.02);
    });
  }
  ensureVoiceBus() {
    if (!this.ctx) return null;
    if (this.voiceBus) return this.voiceBus;
    const ctx = this.ctx;
    // Clean, intimate studio vocal bus for the pub cast (Trev, Bev & Kev) — zero boxy slapback/comb-filter!
    const input = ctx.createGain();
    input.gain.value = 1.04;
    const warm = ctx.createBiquadFilter();
    warm.type = 'peaking'; warm.frequency.value = 210; warm.Q.value = 0.9; warm.gain.value = 0.8;
    const pres = ctx.createBiquadFilter();
    pres.type = 'peaking'; pres.frequency.value = 3000; pres.Q.value = 1.1; pres.gain.value = 1.4;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 11200;
    const out = ctx.createGain(); out.gain.value = 0.98;

    input.connect(warm).connect(pres).connect(lp).connect(out).connect(this.venueBus||this.ambientMaster||ctx.destination);
    this.voiceBus = input;
    return input;
  }
  stopVoice() {
    if (this.voiceSrc) {
      try {
        this.voiceSrc.onended = null;
        this.voiceSrc.stop();
        this.voiceSrc.disconnect();
      } catch (_) {}
      this.voiceSrc = null;
    }
    this.duckAmbience(false);
  }
  playVoiceBuffer(audioBuffer, { rate = 1.0, offset = 0, onStart = null, onEnd = null, canStart = null } = {}) {
    if (!this.enabled || !this.ctx || !audioBuffer) {
      if (onEnd) onEnd();
      return false;
    }
    this._voicePlaySeq = (this._voicePlaySeq || 0) + 1;
    const mySeq = this._voicePlaySeq;
    const startPlayback = () => {
      if (mySeq !== this._voicePlaySeq || (canStart && !canStart())) return;
      if (!this.enabled || !this.ctx) {
        if (onEnd) onEnd();
        return;
      }
      this.stopVoice();
      const bus = this.ensureVoiceBus();
      const src = this.ctx.createBufferSource();
      src.buffer = audioBuffer;
      src.playbackRate.value = rate;
      src.connect(bus);
      this.voiceSrc = src;
      this.duckAmbience(true);
      if (onStart) onStart();
      src.onended = () => {
        if (this.voiceSrc === src) {
          this.voiceSrc = null;
          this.duckAmbience(false);
        }
        if (onEnd) onEnd();
      };
      // Schedule 18ms ahead so freshly resumed WebAudio contexts never glitch/double-attack syllable #1
      const when = Math.max(this.ctx.currentTime + 0.018, 0.018);
      if (offset > 0) src.start(when, offset);
      else src.start(when);
    };
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(startPlayback).catch(() => { if (mySeq === this._voicePlaySeq && onEnd) onEnd(); });
      return true;
    }
    startPlayback();
    return true;
  }
}
export const audio = new PubAudio();

// Highlight every mention of "Golden 44" / "The Golden 44" with a shimmering gold badge + signature sparkle chime!
export const GOLDEN_44_RE = /\b(?:The\s+)?Golden\s+44\b/gi;
export function formatRichPubText(rawText, { playChime = false } = {}) {
  const s = String(rawText ?? '');
  const escaped = s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  let matched = false;
  const html = escaped.replace(GOLDEN_44_RE, (m) => {
    matched = true;
    return `<span class="golden-44-glint">✦ ${m} ✦</span>`;
  });
  if (matched && playChime && audio && audio.ctx) {
    audio.playGolden44Chime();
  }
  return html;
}
