import { markerMethod } from './chalker.mjs?v=183';
import { onTour, scoringVisit } from './scorer.mjs?v=183';
import { visitSaying } from '../game/lingo.mjs?v=183';
import { professional } from '../game/commentary.mjs?v=183';
import { bedValue, buildCroupierSnap, getFdiRule, getKevDemoForContext, GOLDEN_44_VISUAL_LINKS, KEV_BOARD_DEMOS, RED_OUTLAW_SCORES } from '../engine.mjs?v=183';
import { DIFFICULTY_PROFILES, playerKey } from '../game/config.mjs?v=183';
import { mastery } from '../game/mastery.mjs?v=183';
import { audio, formatRichPubText } from '../audio/mix.mjs?v=183';
import { trevClips, clipEdits, bevRecording } from '../audio/voices.mjs?v=183';
import { TREV_IMG_URI, castPortraitUrl } from './trev-portrait.mjs?v=183';

const _castDeps = {
  getState: () => ({}),
  getElSoundPill: () => document.getElementById('sound-pill'),
  syncSoundPillUI: () => {},
  getElDrawerBg: () => document.getElementById('drawer-backdrop'),
  renderDrawer: null,
  setFeedback: () => {},
  setDifficulty: () => {},
  currentProfile: () => DIFFICULTY_PROFILES.adaptive,
  claimPlayerControl: () => {},
  startKevBoardDemo: () => {},
  isAimActive: () => false,
  isLearningRep: () => false,
  inAssessment: () => false,
};
const _state = () => _castDeps.getState();

export function bindCastDeps(deps = {}) {
  Object.assign(_castDeps, deps);
}


const TREV_STAGE_QUOTES = {
  CALIBRATION: { clipId: 'stage_cal', text: "Six to ten quick arrows across the board so I can see where you're sharp and where you need a hand. Don't overthink it — just throw natural, mate!" },
  LEVEL_0: { clipId: 'stage_0', text: "Level 0, Meet the Board! Outer thin ring is Double, inner thin ring is Treble, green is 25, red bull is 50!" },
  LEVEL_1: { clipId: 'stage_1', text: "Level 1 — gotta know your doubles in your sleep, mate! Hit the double I call, or call what a glowing double's worth!" },
  LEVEL_2: { clipId: 'stage_2', text: "Level two — trebles all round the clock! Hit the treble or call the score fast. Twenty down to fifteen pop up most, and don't let treble fourteen being forty-two mug you off!" },
  LEVEL_3: { clipId: 'kev_demo_croupier_0', text: "Never add three darts one by one! First lock the 2-dart anchors: T20+S20 is 80, T19+S19 is 76, T18+S18 is 72!" },
  LEVEL_4: { clipId: 'kev_lesson_l4', text: "Never borrow digits in your head! For big subtractions, work out what's left to 100, drop 100 off your score, then add the carry-over back!" },
  LEVEL_5: { clipId: 'kev_below60_d20', text: "Want Tops from below 60? Just read how far above 40 you are! 57 is 17 above 40, so Single 17 then Tops. And when you need Single 20 on 52, 56, or 60, aim high above the treble wire so you can't bust!" },
  LEVEL_6: { clipId: 'kev_lesson_l6_g44', text: "Level 6 is the Golden 44: forty-four two-dart finishes from 60 to 110!" },
  LEVEL_7: { clipId: 'kev_demo_r4043_0', text: "Rule of 40 for Treble 20: drop the leading 1 and add 40! On 147: 47 plus 40 is 87 — straight to T17, D18!" },
  LEVEL_8: { clipId: 'kev_lesson_l8_tactics', text: "Boss prep before 501! Three pro habits: count your darts left in hand, dodge stray-wire traps on 101 to 109, and steer clear of the 7 bogeys!" },
  LEVEL_9: { clipId: 'stage_9', text: "Final Level nine, Championship five-oh-one! Chalk every visit, watch your Board IQ, and hit Deep Breath when the knees knock on a winning double!" },
};

export const TREV_PINT_LINE = "Blimey, mate, you are so accurate I'd let you have a go at knocking this off — except I don't want to part with a perfectly good pint!";
export const TREV_PINT_ALT  = "Five on the spin! I'd balance my pint on my head for ya — if it weren't over seven quid a pop in London! Tidy throwing, mate!";
export const TREV_SUB_TRICK_LINE = "Quick chalker's trick, mate: don't wrestle with big numbers in your head! Knock a clean hundred off first, then chuck the spare back on — hit Tab if you want me to hop the slate for ya.";
export const TREV_BEV_DARTS_LINE = "Wahey! You've unlocked Bev's leopard-print flights, mate — love her to bits, don't tell her I nicked the pattern off her cardigan!";

// No-repeat Cockney banter decks (each entry maps 1-to-1 to a recorded MP3 in assets/trev_voice/)
export const TREV_DECKS = {
  praise: [
    { cid: 'praise_02', txt: "Tidy arrow, pal — sweet as a nut!" },
    { cid: 'praise_03', txt: "Go on then! Making it look easy now." },
    { cid: 'praise_04', txt: "Spot on, mate — didn't even blink!" },
    { cid: 'praise_05', txt: "Look at that grouping — proper pub league darts, pal!" },
    { cid: 'praise_06', txt: "Even Big Dave's gone quiet over by the fruit machine!" },
    { cid: 'praise_07', txt: "Right on the button, mate — lovely stuff!" },
    { cid: 'praise_08', txt: "Who needs a warm-up when you're throwing like that?!" },
    { cid: 'praise_09', txt: "Clean as a whistle, pal — keep that arm nice and loose!" },
    { cid: 'praise_10', txt: "That dart had eyes on it, mate — class!" },
    { cid: 'praise_11', txt: "Boom! Straight in the paint, no messing about." },
    { cid: 'praise_12', txt: "Tell you what, mate, you've definitely had your Weetabix today!" },
    { cid: 'praise_13', txt: "Smooth as a fresh pint of bitter, pal!" },
    { cid: 'praise_14', txt: "Dead center, mate — the spider wire didn't even flinch!" },
    { cid: 'bev_praise_1', txt: "Lovely arrow, mate! Even my missus Bev would put the tea towel down to clap that one — love her to bits, she never claps mine!" },
    { cid: 'bev_praise_2', txt: "Proper class, pal! If I threw like that, Bev might actually let me keep the dartboard in the kitchen — bless her, not a chance!" },
    { cid: 'bev_praise_3', txt: "Bang on the money, mate! Wait till I tell Bev about that one — love her dearly, she'll still ask if I remembered the milk!" },
  ],
  miss: [
    { cid: 'miss_01', txt: "Clang! Kissed the spider wire, mate — shake it off and stick the next one in." },
    { cid: 'miss_02', txt: "Ooh, cheeky bounce-out, pal! Have a quick look and nail the next one." },
    { cid: 'miss_03', txt: "Unlucky, mate — that wire's thicker than a bus ticket today! Go again." },
    { cid: 'miss_04', txt: "Bit shy there, pal — don't worry, we'll pretend nobody at the bar saw that!" },
    { cid: 'miss_05', txt: "Ooh, close! Right idea, mate — tighten it up a touch and it's sorted." },
    { cid: 'miss_06', txt: "Haha, the dartboard's fighting back a bit! Brush it off, you've got the next one." },
    { cid: 'miss_07', txt: "Nearly had it, mate — even the pros clip the odd wire. Reset and go again!" },
    { cid: 'miss_08', txt: "Bit rusty on that one, pal — good job we're practising before Friday league night!" },
    { cid: 'miss_09', txt: "Not quite, mate — keep your head up, the rhythm's coming together nicely." },
    { cid: 'miss_10', txt: "Ooh, harsh bounce! Have a quick breather and pop the next one straight in." },
    { cid: 'bev_miss_1', txt: "Nearly took the crisp rack out, pal! Reminds me of when I put a hole in Bev's kitchen wallpaper — love her dearly, didn't speak to me till Tuesday!" },
    { cid: 'bev_miss_2', txt: "Unlucky off the wire, mate — still less grief than I got from Bev for turning up ten minutes late for Sunday roast! Shake it off." },
  ],
  streak3: [
    { cid: 'streak_3a', txt: "Three on the spin — hang on, who are you and what have you done with my student? Keep 'em flying!" },
    { cid: 'streak_3b', txt: "Three in a row, mate! Starting to make me look like a proper darts coach now!" },
  ],
  pint: [
    { cid: 'pint_classic', txt: TREV_PINT_LINE },
    { cid: 'pint_london', txt: TREV_PINT_ALT },
    { cid: 'pint_tab', txt: "Five clean shots in a row! Keep this up and I'm putting you on the pub team — first round's on the house, pal!" },
    { cid: 'bev_pint', txt: "Five on the spin! I'd buy you a pint, mate, except Bev's got me on a strict tenner a night — bless her, she knows me too well!" },
  ],
  streak8: [
    { cid: 'streak_8a', txt: "Leave it out, pal! You're making treble twenty look like a dinner plate — Ally Pally's gonna be ringing your mobile in a minute!" },
    { cid: 'streak_8b', txt: "Proper Bobby Dazzler, mate! Even the blokes by the fruit machine have stopped playing to watch you throw!" },
    { cid: 'streak_8c', txt: "Are you having a laugh?! Eight straight — someone check his arrows, they've got magnets in 'em!" },
  ],
  tonplus: [
    { cid: 'tonplus_1', txt: "Boom! Ton-plus checkout, clean as a whistle — I'm getting the next round in, mate!" },
    { cid: 'tonplus_2', txt: "Proper diamond finish, pal! Collapsed three digits without even breaking a sweat." },
    { cid: 'tonplus_3', txt: "Look at that checkout, mate — ice in your veins! Proper match-winner!" },
  ],
  tonbig: [
    { cid: 'ton_big_1', txt: "Lovely ton-plus visit, mate — you're throwing arrows like a machine!" },
    { cid: 'ton_big_2', txt: "Heavy scoring, pal! That'll make 'em sweat over by the bar!" },
  ],
  breakfast: [
    { cid: 'breakfast_1', txt: "Awright mate! Twenty-six — bed and breakfast! Toast is burnt an' all. Laugh it off, next visit's a ton." },
    { cid: 'breakfast_2', txt: "Full English twenty-six, pal — sausage, egg, and beans! Every pub player's favourite score. Shake it off!" },
    { cid: 'breakfast_3', txt: "Twenty-six! Classic five, twenty, and one — at least you're near the top of the board, mate!" },
    { cid: 'breakfast_4', txt: "Bed and breakfast served piping hot, pal! Leave it behind ya and bang a ton in next visit." },
    { cid: 'bev_breakfast', txt: "Twenty-six — bed and breakfast, mate! Still better than the burnt toast Bev makes me when I'm late back from the pub — love her to bits, though!" },
  ],
  wire_miss: [
    { cid: 'wire_miss_1', txt: "Bit wide there, pal — nearly took the landlord's crisp rack out! Deep breath, next arrow's right on it." },
    { cid: 'wire_miss_2', txt: "Whoops, hit the black stuff for zero, mate! Mind the wallpaper — steady up and go again." },
    { cid: 'wire_miss_3', txt: "Just outside the double wire, pal — right postcode, wrong door! Next one's in." },
    { cid: 'wire_miss_4', txt: "Giving the surround a bit of wear and tear there, mate! Deep breath, bring it inside the wire." },
  ],
  wire_pull: [
    { cid: 'wire_pull_1', txt: "Snuck into the wrong bedroom there, mate! Happens to the best of us — reset the wrist and go again." },
    { cid: 'wire_pull_2', txt: "Bit of a pull across the wire, pal — good news is you're still on the board. Adapt and carry on!" },
    { cid: 'wire_pull_3', txt: "Dragged that one into the neighbor's garden, mate! Loosen the grip and straighten it up." },
    { cid: 'wire_pull_4', txt: "Classic pub drift into the neighbor, pal — keep your elbow still and watch it fly straight!" },
    { cid: 'bev_wire_pull', txt: "Snuck into the wrong bedroom there, mate! Don't tell Bev I said that — bless her, she'd have my arrows in the wheelie bin!" },
  ],
  bust: [
    { cid: 'bust_1', txt: "Ooh, bust! Got a bit greedy there, didn't ya? Score goes right back — shake it off, leg's still wide open." },
    { cid: 'bust_2', txt: "Bust! Bit too much mustard on that dart, mate — no drama, you'll get another crack!" },
    { cid: 'bust_3', txt: "Overcooked it, pal — bust! Take a sip, clear the head, and nail it next visit." },
    { cid: 'bev_bust', txt: "Ooh, bust! Got greedy, mate — like me telling Bev I'm only popping out for one swift half. Bless her, she never buys it either!" },
  ],
  madhouse: [
    { cid: 'madhouse_1', txt: "Welcome to the Madhouse, mate — nobody wants to live on double one! Deep breath, stick it in the basement." },
    { cid: 'madhouse_2', txt: "Oh no, down in the Madhouse on double one! Don't panic, pal — nice soft throw, get yourself out of there!" },
    { cid: 'bev_madhouse', txt: "Welcome to the Madhouse, mate! Still less scary than walking through the front door with muddy boots on Bev's new carpet — bless her!" },
  ],
  bell: [
    { cid: 'bell_1', txt: "Bell beat ya, pal — even Big Dave's pint went flat waiting! No sweat, keep the next one smooth." },
    { cid: 'bell_2', txt: "Ding-ding, clock got ya, mate! Don't overthink it — trust your first instinct next go." },
    { cid: 'bell_3', txt: "Out of time, pal — the barman nearly called last orders! Shake it off, you'll get quicker every round." },
    { cid: 'bev_bell', txt: "Bell beat ya, pal! Faster than Bev ringing my mobile at ten past nine — she's got a sixth sense for last orders!" },
  ],
  flow_hot: [
    { cid: 'flow_hot_1', txt: "Lightning chalking, mate! You're right in the flow now." },
    { cid: 'flow_hot_2', txt: "Sharp as a tack on that slate, pal!" },
  ],
  two_t20: [
    { cid: 'two_in_t20_1', txt: "Two in the lipstick!" },
    { cid: 'two_in_t20_2', txt: "Two in treble twenty!" },
  ],
  marking_miss: [
    { cid: 'marking_miss_1', txt: "Don't count 'em one by one like it's primary school, mate! Snap the two amber darts together first, then slap the stray one on." },
    { cid: 'marking_miss_2', txt: "Easy on the fingers, pal! Pair up the two familiar darts first, then add the odd one on top." },
  ],
  rival_26: [
    { cid: 'rival_26_1', txt: "Haha, they just ordered bed and breakfast! Step up and put 'em out of their misery, mate!" },
    { cid: 'rival_26_2', txt: "Twenty-six from your rival! Even the barman's chuckling — go on, punish 'em now, pal!" },
  ],
  rival_bust: [
    { cid: 'rival_bust_1', txt: "Wahey, they've gone and busted! Door's wide open — step up and punish 'em!" },
    { cid: 'rival_bust_2', txt: "Oh, they've bottled it and busted! Step up and take the leg, mate!" },
  ],
  rival_miss_dbl: [
    { cid: 'rival_miss_dbl_1', txt: "Ooh, knees are knocking at double — step up right now and nick their pint money!" },
    { cid: 'rival_miss_dbl_2', txt: "They've left the double begging, mate! Stay cool and put this leg to bed!" },
    { cid: 'bev_rival_miss', txt: "Knees are knocking at double! Even Bev throws straighter than that when she's lobbing my slippers at me — love her to bits! Go nick the leg!" },
    { cid: 'bev_voice_rival_miss', who: 'bev', txt: "Ha! Look at your rival missing that double — door's wide open, sweetheart, go put them out of their misery!" },
  ],
  trev_stick_bev: [
    { cid: 'trev_stick_bev_1', who: 'trev', txt: "Oi, that one's not sticking yet, mate — miss one more and I'm sticking the missus on ya!" },
    { cid: 'trev_stick_bev_2', who: 'trev', txt: "Right, that's it! Bev, come over 'ere and sort this one out — they're bouncing off the wires!" },
    { cid: 'trev_stick_bev_3', who: 'trev', txt: "Blimey, still rattling the spider wire, pal — hold tight, I'm calling Bev over from the bar!" },
  ],
  bev_scold: [
    { cid: 'bev_voice_scold_1', who: 'bev', txt: "Dead right he will! Step aside, Trevor. Alright sweetheart, take a breath, stop rushing the sums, and stick the next arrow straight in!" },
    { cid: 'bev_voice_scold_2', who: 'bev', txt: "Trust your head, and show me husband how it's done!" },
  ],
  bev_praise: [
    { cid: 'bev_voice_breath_pin', who: 'bev', txt: "Yes! Look at that — cool as a cucumber!" },
    { cid: 'bev_voice_praise_2', who: 'bev', txt: "That's the way, sweetheart!" },
    { cid: 'bev_voice_tilt_seagull', who: 'bev', txt: "You're doing lovely, darling." },
  ],
  kev_praise: [
    { cid: 'kev_praise_2', who: 'kev', txt: "Bang on! Fast recall keeps your throw rhythm locked in! Dad, take notes!" },
  ],
  kev_g44: [
    { cid: 'kev_praise_1', who: 'kev', txt: "Textbook maths! Cleanest route on the board, I'm putting that one straight in my notebook!" },
    { cid: 'kev_praise_2', who: 'kev', txt: "Bang on! Fast recall keeps your throw rhythm locked in! Dad, take notes!" },
  ],
};


function moodToExpression(mood = '', who = 'trev', clipId = null) {
  const m = String(mood || '').toLowerCase();
  const cid = String(clipId || '').toLowerCase();
  // On Trev's iconic pint-on-head gag, use his clean arms-down grin so the wobbling pint sits squarely on his head!
  if (who === 'trev' && m === 'pint') return 'neutral';
  // Rich clip-matched poses for Bev & Kev so all 4 expressions shine naturally across banter, tips & cheers!
  if (who === 'bev' && cid) {
    if (/(banked|match_call|streak|cardigan|141_taxi)/.test(cid)) return 'hype';
    if (/(marbella|straw|frosties|kev_t14|roast_trev|scold|bust|seagull|rival_miss|madhouse_kettle|chalker_defend)/.test(cid)) return 'tease';
    if (/(praise|g44|jumper)/.test(cid)) return 'proud';
    if (/(tap|nerves|wire_dart3)/.test(cid)) return 'neutral';
  }
  if (who === 'kev' && cid) {
    if (/(_step_|g44_glint|trap_dodge|g44_greens)/.test(cid)) return 'hype';
    if (/(roast_dad|mum_regulars|red5|board_audit|bogey_stat|stats_memorise|praise_2|downstairs_roast|tops_stats)/.test(cid)) return 'tease';
    if (/(rule_25|rule_30|rule_35|rule40_43|two_t19|praise_1)/.test(cid)) return 'proud';
    if (/(board0|croupier|roundhop|below60|miss20|sods|safe_wedge|memorise_)/.test(cid)) return 'neutral';
  }
  if (m === 'pint' || m === 'crown' || m === 'hype' || m === 'zone') return 'hype';
  if (m === 'toast' || m === 'cheer' || m === 'proud') return 'proud';
  if (m === 'wince' || m === 'tease' || m === 'cheeky') return 'tease';
  return 'neutral';
}

export const FAMILY_CAST = {
  trev: { id: 'trev', name: 'TREV · COACH', badge: 'Coach Trev · East End Oche', img: (expr = 'neutral') => castPortraitUrl('trev', expr), cls: 'char-trev', alt: 'Coach Trev' },
  bev:  { id: 'bev',  name: 'BEV · MISSUS', badge: 'Bev · The Missus (Leopard Print)', img: (expr = 'neutral') => castPortraitUrl('bev', expr), cls: 'char-bev', alt: 'Bev (Trev\'s Wife)' },
  kev:  { id: 'kev',  name: 'KEV · BOFFIN', badge: 'Kev · Darts Boffin (Age 11)', img: (expr = 'neutral') => castPortraitUrl('kev', expr), cls: 'char-kev', alt: 'Kev (Darts Boffin)' },
};


export class CoachTrev {
  constructor() {
    this.elDock = document.getElementById('trev-dock');
    this.elSpeakerName = document.getElementById('trev-speaker-name');
    this.elStage = document.getElementById('trev-stage');
    this.elBubble = document.getElementById('trev-bubble');
    this.elText = document.getElementById('trev-text');
    this.elActs = document.getElementById('trev-acts');
    this.elHdBtn = document.getElementById('trev-hd-btn');
    this.elVoiceBtn = document.getElementById('trev-voice-btn');
    this.elMutedChip = document.getElementById('trev-muted-chip');
    this.elHideBtn = document.getElementById('trev-hide-btn');
    this.elImg = document.getElementById('trev-img');
    this.elBriefImg = document.getElementById('briefing-trev-img');
    this.elBriefQuote = document.getElementById('briefing-trev-quote');
    this.elTheaterImg = document.getElementById('theater-trev-img');
    this.famTabBtns = Array.from(document.querySelectorAll('.fam-tab'));

    this.speaker = 'trev';
    this.expression = 'neutral';
    this.exchangeTimer = null;
    this.exchangeSeq = 0;
    this.missStreak = 0;
    this.elImg.src = castPortraitUrl('trev', 'neutral');
    this.elBriefImg.src = castPortraitUrl('trev', 'proud');
    if (this.elTheaterImg) this.elTheaterImg.src = castPortraitUrl('trev', 'neutral');
    // Warm-preload all 12 tiny harmonized WebP cutouts on idle so expression swaps are instant!
    if (typeof window !== 'undefined') {
      const preloadCast = () => {
        for (const ch of ['trev', 'bev', 'kev']) {
          for (const ex of ['neutral', 'proud', 'tease', 'hype']) {
            const im = new Image();
            im.decoding = 'async';
            im.src = castPortraitUrl(ch, ex);
          }
        }
      };
      if ('requestIdleCallback' in window) window.requestIdleCallback(preloadCast, { timeout: 1500 });
      else setTimeout(preloadCast, 500);
    }

    this.voiceOn = true;
    try {
      if (localStorage.getItem(playerKey('oche_trev_voice_on')) === '0') this.voiceOn = false;
    } catch (_) {}
    // Only the bundled pub cast and the device voice are supported.
    this.voiceMode = 'cockney';
    try {
      if (localStorage.getItem(playerKey('oche_trev_voice_mode')) === 'browser') this.voiceMode = 'browser';
    } catch (_) {}
    this.bubbleHidden = false;
    this.moodTimer = null;
    this.talkTimer = null;
    this.browserStart = null;
    this.recent = []; // { ok, fast, bell }
    this.lastPaceTipAt = 0;
    this.clickCount = 0;

    // Prime the platform list. Some browsers populate it asynchronously.
    window.speechSynthesis?.getVoices();
    this.bindUI();
    this.updateHdButton();
    this.syncVoiceToggleUI();
  }
  syncVoiceToggleUI() {
    if (this.elVoiceBtn) {
      this.elVoiceBtn.textContent = this.voiceOn ? '🔊' : '🔇';
      this.elVoiceBtn.classList.toggle('on', this.voiceOn);
    }
    if (this.elMutedChip) {
      this.elMutedChip.classList.toggle('visible', !this.voiceOn);
    }
    const elVP = document.getElementById('voice-pill');
    if (elVP) {
      elVP.textContent = this.voiceOn ? 'Voices: On' : 'Voices: Off';
      elVP.classList.toggle('on', this.voiceOn);
    }
    const elDVP = document.getElementById('drawer-voice-btn');
    if (elDVP) {
      elDVP.textContent = this.voiceOn ? 'Voices on' : 'Voices off';
      elDVP.classList.toggle('on', this.voiceOn);
    }
  }
  mutePlayback() {
    // Keep the rest of an open conversation readable, even if sound is
    // restored before a pending line or reply was due to play.
    this.quietExchange?.();
    this.bar?.silence?.();
    trevClips.cancelPending();
    audio.stopVoice();
    this.stopReader();
    this._setTalking(false);
  }
  toggleVoice(announce = true) {
    if (!audio.ctx) { audio.unlock(); _castDeps.syncSoundPillUI(); }
    this.voiceOn = !this.voiceOn;
    try { localStorage.setItem(playerKey('oche_trev_voice_on'), this.voiceOn ? '1' : '0'); } catch (_) {}
    this.syncVoiceToggleUI();
    if (!this.voiceOn) {
      this.mutePlayback();
    } else if (announce && !_state().kevDemoActive && !_state().theaterOpen) {
      this.say("Alright mate, Trev's loud and clear — let's put some arrows in the board!", {
        mood: 'cheer', holdMs: 1500, speak: true, allowInGhost: true, clipId: 'voice_on',
      });
    }
  }
  updateHdButton() {
    if (!this.elHdBtn) return;
    this.elHdBtn.style.display = 'none';
  }
  setVoiceMode(mode, audition = false) {
    if (!['cockney', 'browser'].includes(mode)) return;
    if(mode!==this.voiceMode){
      trevClips.cancelPending();
      this.stopReader();
      audio.stopVoice();
      this._setTalking(false);
    }
    this.voiceMode = mode;
    try {
      localStorage.setItem(playerKey('oche_trev_voice_mode'), mode);
    } catch (_) {}
    if (mode === 'browser') {
      trevClips.cancelPending();
      this.updateHdButton();
      return;
    }
    if (!audio.ctx) { audio.unlock(); _castDeps.syncSoundPillUI(); }
    if (!audio.enabled) { audio.toggle(); _castDeps.syncSoundPillUI(); }
    this.voiceOn = true;
    this.syncVoiceToggleUI();

    if (mode === 'cockney') {
      this.updateHdButton();
      trevClips.preload(['welcome_pips', 'first_pip', 'praise_01', 'praise_02', 'miss_01', 'pint_classic']);
      if (audition) {
        this.say("Alright mate! Proper East End Trev on the mic now — grab your arrows and let's get some trebles in the lipstick!", {
          mood: 'cheer', holdMs: 2800, forceOpen: true, speak: true, allowInGhost: true, clipId: 'voice_cockney_demo',
        });
      }
      return;
    }
  }
  // The same member of the family can appear in a live caption, an
  // exchange or the coaching dock. Use one local voice for all three.
  browserLine(text,who) {
    if(who==='bev')return null;
    const u=new SpeechSynthesisUtterance(this.toSpokenText(text)
      .replaceAll('B&B','bed and breakfast').replaceAll('Nein','Nine').replaceAll('nein','nine'));
    const voices=window.speechSynthesis.getVoices().filter(v=>v.localService&&/^en[-_]GB/i.test(v.lang));
    const name=who==='trev'?/Daniel|George|Oliver|Arthur|Ryan|Malcolm/i:/Serena|Kate|Martha|Flo|Hazel/i;
    u.voice=voices.find(v=>name.test(v.name))||voices[0]||null;
    u.lang='en-GB';
    u.pitch=who==='kev'?1.2:.85;
    u.rate=who==='kev'?1.08:1;
    u.volume=.86;
    return u;
  }
  get browserSpeaking(){
    const synth=window.speechSynthesis;
    return this.voiceMode==='browser'&&!!(this.browserStart||synth?.speaking||synth?.pending);
  }
  toSpokenText(raw) {
    let s = String(raw || '')
      .replace(/->/g, ', leaves ')
      .replace(/\s*[·—|]\s*/g, ', ')
      .replace(/\bT(\d+)\b/g, 'treble $1')
      .replace(/\bD(\d+)\b/g, 'double $1')
      .replace(/\bS(\d+)\b/g, 'single $1')
      .replace(/\bFDI(s?)\b/g, 'first dart indicator$1')
      .replace(/\bWeymouth\b/gi, 'Way-muth')
      .replace(/\ban'\b/gi, 'and')
      .replace(/\bav'\b/gi, 'have')
      .replace(/'em\b/gi, 'them')
      .replace(/'specially\b/gi, 'especially')
      .replace(/\byer\b/gi, 'your');
    return s;
  }
  _setTalking(on) {
    if (!on && this.landingRead) {
      const { expired } = this.landingRead;
      this.landingRead = null;
      if (expired) this.clearRoutingNotice();
    }
    this.elStage.classList.toggle('talking', !!on);
    if (this.elTheaterImg) this.elTheaterImg.classList.toggle('talking', !!on);
    const deckImg = document.querySelector('#theater-deck .theater-slide-img');
    if (deckImg) deckImg.classList.toggle('talking', !!on);
  }
  speakBrowser(text,who,ended,started) {
    // Never let a system voice fill a gap in Bev's performance.
    if(who==='bev'||!window.speechSynthesis||!window.SpeechSynthesisUtterance){
      ended?.(false);return;
    }
    const synth=window.speechSynthesis;
    const wasActive=synth.speaking||synth.pending;
    const request=trevClips.latestReqId;
    const current=()=>this.voiceOn&&audio.enabled&&this.voiceMode==='browser'&&request===trevClips.latestReqId;
    const runSpeak=()=>{
      this.browserStart=null;
      if(!current())return;
      if(audio.voiceSrc){ended?.(false);return;}
      let u;
      const finish=ok=>{
        if(this._activeUtterance!==u)return;
        this._activeUtterance=null;
        audio.duckAmbience(false);this._setTalking(false);
        if(current())ended?.(ok);
      };
      try {
        if(synth.paused)synth.resume();
        u=this.browserLine(text,who);
        this._activeUtterance=u;
        u.onstart=()=>{
          if(this._activeUtterance!==u||!current())return;
          audio.duckAmbience(true);this.followVoice();started?.();
        };
        u.onend=()=>finish(true);
        u.onerror=()=>finish(false);
        synth.speak(u);
      }catch(_){if(u)finish(false);else ended?.(false);}
    };
    this.stopReader();
    // Chromium can swallow a replacement immediately after cancel.
    if(wasActive)this.browserStart=setTimeout(runSpeak,45);
    else runSpeak();
  }
  stopReader(){
    clearTimeout(this.browserStart);
    this.browserStart=null;
    const u=this._activeUtterance;
    if(u){
      u.onstart=u.onend=u.onerror=null;
      this._activeUtterance=null;
      audio.duckAmbience(false);this._setTalking(false);
    }
    try{window.speechSynthesis?.cancel();}catch{/* Device voice unavailable. */}
  }
  speakNow(text, clipId = null, onClipEnded = null, onAudioMeta = null, { forceReplay = false, speaker = null, live = false, onStart = null } = {}) {
    if(!this.onDuty)return;
    if (!this.voiceOn || !audio.enabled) return;
    const who=this.inferSpeaker(speaker,clipId);
    trevClips.cancelPending();
    if(this.voiceMode==='cockney'||who==='bev'||bevRecording(clipId)){
      this.stopReader();
      if((who==='bev')!==bevRecording(clipId)){
        onClipEnded?.(false);return;
      }
      // NEVER drop into robotic browser speechSynthesis when in Cockney Studio Voice mode!
      if (!clipId) {
        onClipEnded?.(false);
        return;
      }
      const source = clipEdits[clipId];
      const passage = source?.passages && Object.values(source.passages).find(p => p.caption === text);
      if (source?.passages && !passage && text !== source.full && !(source.liveOnly&&live)) { onClipEnded?.(false); return; }
      const cue = passage || source;
      // Both a first play and a replay must use the same words, including
      // when a lesson opens outside a match. Never substitute a full take.
      if (cue?.lesson && text !== cue.caption) { onClipEnded?.(false); return; }
      let started=false,isCurrent=null;
      if (_state().kevDemoActive || cue?.lesson || clipId === 'kev_praise_1' || clipId === 'kev_downstairs_roast') {
        const { theaterCtx, kevDemo, challenge } = _state();
        const beat = kevDemo?.lastBeatIdx;
        isCurrent = () => {
          const s = _state();
          return this.voiceOn && (this.voiceMode==='cockney'||who==='bev') && !s.theaterClosing &&
            s.theaterCtx === theaterCtx && s.kevDemo === kevDemo &&
            (kevDemo?.demo && !kevDemo.demo.perBeatAudio || s.kevDemo?.lastBeatIdx === beat) &&
            s.challenge === challenge && (!passage || !s.busy);
        };
      }
      trevClips.play(clipId, {
        forceReplay: forceReplay || !!cue?.lesson, live: live || !!cue?.lesson, isCurrent, passage,
        onAudioMeta,
        onStart: () => { started=true;this.voiceSource=audio.voiceSrc;this.followVoice();onStart?.(); },
        onEnd: () => { this._setTalking(false);onClipEnded?.(started); },
        onFallback: () => { this._setTalking(false);onClipEnded?.(false); },
      });
      return;
    }
    this.speakBrowser(text,who,onClipEnded,onStart);
  }
  bindUI() {
    if (this.elHdBtn) {
      this.elHdBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.voiceMode === 'cockney') {
          this.setVoiceMode('browser');
          this.say("Switched to browser voice, mate — tap UK anytime for Cockney Trev!", {
            mood: 'cheer', holdMs: 1800, speak: true, allowInGhost: true,
          });
        } else {
          this.setVoiceMode('cockney', true);
        }
      });
    }
    if (this.elVoiceBtn) {
      this.elVoiceBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleVoice(true);
      });
    }
    if (this.elMutedChip) {
      this.elMutedChip.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!audio.enabled) { audio.toggle(); _castDeps.syncSoundPillUI(); }
        this.toggleVoice(true);
      });
    }
    this.elHideBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.bubbleAutoTimer) { clearTimeout(this.bubbleAutoTimer); this.bubbleAutoTimer = null; }
      this.bubbleHidden = true;
      if(onTour(_state()))this.cancelExchange();
      this.dismissBubble();
    });
    const team=document.getElementById('desk-coaches');
    if(team){
      for(const img of team.querySelectorAll('img'))img.src=castPortraitUrl(img.dataset.who);
      team.addEventListener('click',e=>{
        e.stopPropagation();
        if(!this.elBubble.classList.contains('hidden')&&this.elBubble.offsetWidth){
          this.elHideBtn.click();
          return;
        }
        // Open a pending reaction first. Opening the coaching team
        // alone should not spend a method assist on a clean visit.
        if(this.readingLanding || compactCoach() && this.elStage.classList.contains('m-coach-unread'))this.elStage.click();
        else{
          if(compactCoach())document.body.classList.add('m-coach-peek');
          this.famTabBtns.find(tab=>tab.dataset.char==='trev').click();
        }
        if(e.detail===0)this.elBubble.querySelector('.fam-tab.active:not(.locked)')?.focus();
      });
      const keys=e=>{
        if(!document.body.dataset.scorer)return;
        if(e.key==='Escape'){
          e.stopPropagation();
          this.elHideBtn.click();
          team.focus();
        }else if(e.key==='Enter'||e.key===' '||e.key==='Tab'&&e.currentTarget!==team)e.stopPropagation();
        else if(e.key>='0'&&e.key<='9')e.target.blur();
      };
      team.addEventListener('keydown',keys);
      this.elBubble.addEventListener('keydown',keys);
    }
    this.bubbleHovered = false;
    if (this.elBubble) {
      this.elBubble.addEventListener('mouseenter', () => { this.bubbleHovered = true; });
      this.elBubble.addEventListener('mouseleave', () => { this.bubbleHovered = false; });
    }
    this.elStage.setAttribute('role','button');
    this.elStage.tabIndex=0;
    this.elStage.setAttribute('aria-label','Show or hide your coach');
    this.elStage.addEventListener('keydown',e=>{
      // Let Enter submit the call once the player has started typing again.
      if (e.key >= '0' && e.key <= '9' && document.body.classList.contains('numpad-open')) this.elStage.blur();
      if(e.key==='Enter'||e.key===' '){
        e.stopPropagation();e.preventDefault();this.elStage.click();
      }
    });
    this.elStage.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!audio.ctx) { audio.unlock(); _castDeps.syncSoundPillUI(); }
      this.elStage.classList.remove('m-coach-unread');
      const isCompactChip=compactCoach();
      if (isCompactChip) {
        const opening = !document.body.classList.contains('m-coach-peek');
        document.body.classList.toggle('m-coach-peek', opening);
        if (opening) {
          this.bubbleHidden = false;
          this.elBubble.classList.remove('hidden');
          if (_castDeps.inAssessment() || !this.elText.textContent.trim()) this.onTapped();
        } else {
          this.elBubble.classList.add('hidden');
        }
        return;
      }
      this.bubbleHidden = false;
      this.elBubble.classList.remove('hidden');
      // The chip becomes a full portrait when the pad closes. A tap
      // during that change still asks to read the line on the air.
      if (!this.readingLanding) this.onTapped();
    });
    this.famTabBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!audio.ctx) { audio.unlock(); _castDeps.syncSoundPillUI(); }
        this.bubbleHidden = false;
        this.elBubble.classList.remove('hidden');
        const who = btn.dataset.char || 'trev';
        if (who === 'kev') this.summonKevForStage();
        else if(scoringVisit(_state())){
          if(who==='bev')this.say("Alright sweetheart? Bev's keeping an eye on Trevor for you! Make sure you listen to Kev's maths tricks, he's cleverer than the pair of us!",{
            speaker:'bev',clipId:'bev_voice_tap',mood:'cheer',holdMs:4100,speak:true,allowInGhost:true,forceOpen:true,
          });
          else this.say('No rush, mate — lock it in nice and steady at your own pace.',{
            speaker:'trev',clipId:'pace_decline_fast',mood:'toast',holdMs:2800,speak:true,allowInGhost:true,forceOpen:true,
          });
        }
        else if (who === 'bev') this.summonBevBanter();
        else { this.setSpeaker('trev'); this.onTapped(); }
      });
    });
    this.bevBanterIdx = 0;
    this.syncCastDock();
  }
  get onDuty(){
    const booking=_state().booking;
    return !booking?.boardOnly && !booking?.throwOff && !professional(booking);
  }
  syncDuty(){
    const away=!this.onDuty;
    document.body.toggleAttribute('data-cast-away',away);
    this.elDock.inert=away;
    document.getElementById('desk-coaches').disabled=away;
    const voices=document.getElementById('drawer-voice-btn');
    if(voices)voices.hidden=away;
    const flow=document.querySelector('.flow-meter-wrap');
    if(flow){
      this.flowTitle??=flow.title;
      flow.title=away?'Quick, accurate calls build Flow and make the green zone more forgiving.':this.flowTitle;
    }
    if(!away)return;
    // Stop only family speech. Preserve the desk, effects and player settings.
    this.cancelExchange();
    this.bar?.stop();
    trevClips.cancelPending();
    if(this.voiceSource&&this.voiceSource===audio.voiceSrc)audio.stopVoice();
    this.voiceSource=null;
    if(this._activeUtterance||this.browserStart)this.stopReader();
    this._setTalking(false);
    clearTimeout(this.bubbleAutoTimer);
    this.clearRoutingNotice();
    this.dismissBubble();
    this.elStage.classList.remove('m-coach-unread');
    this.elText.replaceChildren();
    this.elActs.replaceChildren();
  }
  syncCastDock() {
    const metKev = Boolean(typeof mastery !== 'undefined' && mastery && mastery.data && mastery.data.metKev);
    const metBev = Boolean(typeof mastery !== 'undefined' && mastery && mastery.data && mastery.data.metBev);
    this.famTabBtns.forEach(b => {
      const ch = b.dataset.char;
      if (ch === 'kev') b.classList.toggle('locked', !metKev);
      else if (ch === 'bev') b.classList.toggle('locked', !metBev);
    });
  }
  unlockCast(who) {
    if(!this.onDuty)return false;
    if (typeof mastery === 'undefined' || !mastery || !mastery.data) return;
    let changed = false;
    if (who === 'kev' && !mastery.data.metKev) { mastery.data.metKev = true; changed = true; }
    if (who === 'bev' && !mastery.data.metBev) { mastery.data.metBev = true; changed = true; }
    if (changed) mastery.save();
    this.syncCastDock();
  }
  canUseKev() {
    if(!this.onDuty)return false;
    if (typeof mastery !== 'undefined' && mastery && mastery.data && mastery.data.metKev) return true;
    const st = _state();
    return Boolean(
      ['LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'].includes(st.stage)
      || st.chalkerMatch || st.extraChallenge
    );
  }
  canUseBev() {
    if(!this.onDuty)return false;
    if (typeof mastery !== 'undefined' && mastery && mastery.data && mastery.data.metBev) return true;
    const st = _state();
    return Boolean(
      ['LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'].includes(st.stage)
      || st.chalkerMatch
    );
  }
  _canFireRoutineChatter(cooldownMs = 7200) {
    const now = Date.now();
    if (now - (this._lastRoutineChatterAt || 0) < cooldownMs) return false;
    this._lastRoutineChatterAt = now;
    return true;
  }
  setSpeaker(who = 'trev', expr = null) {
    const spec = FAMILY_CAST[who] || FAMILY_CAST.trev;
    const changed = this.speaker !== spec.id;
    this.speaker = spec.id;
    if (expr) this.expression = expr;
    else if (changed) this.expression = 'neutral';
    if (this.elDock) {
      this.elDock.classList.remove('char-trev', 'char-bev', 'char-kev');
      this.elDock.classList.add(spec.cls);
    }
    if (this.elSpeakerName) this.elSpeakerName.textContent = spec.name;
    if (this.elImg) {
      const nextUrl = spec.img(this.expression);
      if (this.elImg.getAttribute('src') !== nextUrl) this.elImg.src = nextUrl;
      this.elImg.alt = spec.alt;
    }
    this.famTabBtns.forEach(b => b.classList.toggle('active', b.dataset.char === spec.id));
  }
  inferSpeaker(speaker, clipId) {
    if (speaker && FAMILY_CAST[speaker]) return speaker;
    if (clipId && clipId.startsWith('kev_')) return 'kev';
    if (bevRecording(clipId)) return 'bev';
    return 'trev';
  }
  cancelExchange() {
    this.quietExchange = null;
    this.exchangeSeq++;
    this._activeExchangeTag = null;
    this._altHandoverUntil = 0;
    if (this.exchangeTimer) { clearTimeout(this.exchangeTimer); this.exchangeTimer = null; }
  }
  isAltHandoverActive() {
    return this._activeExchangeTag === 'alt_handover' && Date.now() < (this._altHandoverUntil || 0);
  }
  sayExchange(steps = [], { allowInGhost = false, tag = null } = {}) {
    if (!this.onDuty || !steps || !steps.length) return;
    this.cancelExchange();
    const mySeq = this.exchangeSeq;
    let captionsOnly = !this.voiceOn || !audio.enabled;
    this._activeExchangeTag = tag;
    const runStep = (idx) => {
      if (mySeq !== this.exchangeSeq || idx >= steps.length) return;
      const st = steps[idx];
      const hasNext = idx + 1 < steps.length;
      const finishExchange = () => {
        if (mySeq !== this.exchangeSeq) return;
        this.quietExchange = null;
        this._activeExchangeTag = null;
        this._altHandoverUntil = 0;
      };
      const advance = () => {
        if (mySeq !== this.exchangeSeq || !hasNext) return;
        this.exchangeTimer = setTimeout(() => {
          this.exchangeTimer = null;
          runStep(idx + 1);
        }, st.pauseMs ?? 380);
      };
      const shownAt = performance.now();
      const scheduleCaption = () => {
        const waitMs = Math.max(2400, Math.min(4800, st.txt.length * 42));
        const next = () => {
          if (mySeq !== this.exchangeSeq) return;
          // The caption estimate can expire halfway through a device voice.
          if (this.voiceOn && audio.enabled && this.browserSpeaking) {
            this.exchangeTimer = setTimeout(next, 150);
            return;
          }
          this.exchangeTimer = null;
          if (hasNext) runStep(idx + 1);
          else finishExchange();
        };
        this.exchangeTimer = setTimeout(next, Math.max(0, waitMs - (performance.now() - shownAt)));
      };
      this.quietExchange = () => {
        captionsOnly = true;
        if (!this.exchangeTimer) scheduleCaption();
      };
      const willSpeak = !captionsOnly && this.voiceOn && audio.enabled && (!_state().ghostMode || allowInGhost) && st.speak!==false && !!st.clipId && (this.voiceMode==='cockney'||bevRecording(st.clipId));
      this.say(st.txt, {
        speaker: st.who || st.speaker,
        mood: st.mood || 'cheer',
        holdMs: st.holdMs || 2600,
        forceOpen: st.forceOpen ?? true,
        speak: !captionsOnly && st.speak !== false,
        allowInGhost,
        clipId: st.clipId || null,
        fromExchange: true,
        onClipEnded: willSpeak ? (hasNext ? advance : finishExchange) : null,
      });
      if (!willSpeak) scheduleCaption();
    };
    runStep(0);
  }
  getFdiRuleTip(fdi) {
    if (!fdi) return null;
    const start = fdi.tNum === 20 ? 'For a zero ending, use treble 20.' : 'Put 1 before the last digit to find the treble.';
    return {
      who: 'kev', demoId: `kev_rule_${fdi.sum}`,
      txt: `${start} For this route, pair the rim numbers to ${fdi.sum}.`,
    };
  }
  getKevMethodTipForChallenge(ch) {
    if (!ch) return null;
    // A later dart can follow a different legal opener from the chart.
    // Use the current leave. These tips are text only.
    const s = _state();
    if (ch === s.challenge && s.stepIndex > 0 && ['below60', 'g44', 'tonplus', 'sods'].includes(ch.kind)) {
      const left = s.remainingScore;
      const txt = ch.missPrompt ? `Take the single off ${ch.missPromptFrom ?? ch.item.score}.`
        : ch.recoveryMode === 'odd_setup' ? `${left} left. Use a single to leave an even score from 2 to 40.`
        : ch.kind === 'sods' ? `${left} left. Use a single or treble to leave an even score from 2 to 40.`
        : ch.tonLesson?.twin && ch.openedWith === 'T19' && s.stepIndex === 1 && !ch.recoveryMode
          ? `${left} left. Another T19 makes 114 in all. Take 14 off the last two digits of ${ch.item.score}.`
        : ch.kind === 'tonplus' && s.stepIndex === 1 && !ch.recoveryMode
          ? `${left} left. Finish now if you can, or leave 50 or an even score from 2 to 40.`
        : left === 50 ? '50 left. The red bull counts as a double.'
        : left >= 2 && left <= 40 && left % 2 === 0 ? `${left} left. Halve it to find the winning double.`
        : `${left} left. Set up a double or the bull.`;
      return { who: 'kev', txt };
    }
    // Keep score-specific help visual. The audio is for the matching worked example.
    if (ch.kind === 'board_basics') {
      const cue = ch.item?.mode === 'odd_even'
        ? `Pick an odd single below ${ch.item.score}. Leave at least 2 for a double.`
        : ch.item?.cue || 'The thin outer ring doubles the number and the thin inner ring trebles it.';
      return { who: 'kev', demoId: 'kev_tip_board0', txt: cue };
    }
    if (ch.kind === 'miss_rule') {
      const it = ch.item;
      const txt = it?.landed === 'BULL' ? 'The red bull scores 50. Keep the last digit.'
        : it?.landed === '25' ? 'From 90–95, take 25 off by adding the final digit to 65.'
        : it ? `Take 20 off ${it.score}, then add back ${20 - bedValue(it.landed)} for ${it.landed}.`
        : 'Take off 20 and add back the difference.';
      return { who: 'kev', demoId: 'kev_tip_miss20', txt };
    }
    if (ch.kind === 'fdi_pair') {
      const fdi = ch.fdi || getFdiRule(ch.score);
      if (!fdi) return null;
      const tip = this.getFdiRuleTip(fdi);
      if (ch.foundT || ch.variant === 'partner') tip.txt = `${fdi.tNum} + ? = ${fdi.sum}. Find the partner on the rim.`;
      return tip;
    }
    if (ch.kind === 'g44') {
      const score = ch.item?.score;
      const fdi = getFdiRule(score);
      if (fdi) return this.getFdiRuleTip(fdi);
      const outlaw = RED_OUTLAW_SCORES.includes(score);
      const txt = outlaw ? `${score} is one of the five Red Outlaws. Work back from a favourite double.`
        : ch.item?.route?.[1] === 'BULL' ? `On ${score}, set up the bull. Which treble takes you down to 50?`
        : `On ${score}, look for a first dart that leaves an even score between 2 and 40.`;
      return { who: 'kev', demoId: outlaw ? 'kev_tip_red5' : 'kev_tip_g44_greens', txt };
    }
    if (ch.kind === 'below60') {
      const { score, targetD } = ch.item || {};
      const demoId = getKevDemoForContext(ch, 'LEVEL_5', s.favDouble);
      const txt = targetD && targetD !== 'ANY'
        ? `To leave ${targetD}, take ${bedValue(targetD)} off ${score}. Find the single worth that much.`
        : score === 50 ? 'Try an even treble that leaves a double even if you land in the single.'
        : `On ${score}, look for neighbouring singles that both leave a double.`;
      return { who: 'kev', demoId, txt };
    }
    if (ch.kind === 'sods') {
      return {
        who: 'kev', demoId: 'kev_tip_sods',
        txt: ch.item?.darts === 1
          ? ch.item.score === 50 ? 'One dart. The red centre counts as a double.' : 'One dart. Set up a double for your next visit.'
          : 'Count the darts in your hand and check what a single miss leaves.',
      };
    }
    if (ch.kind === 'sector_combo') {
      const demoId = ch.isSwitch ? 'kev_switch_combos' : 'kev_tip_croupier';
      if (ch.phase === 'call' && Array.isArray(ch.darts) && ch.darts.length >= 2) {
        const snap = buildCroupierSnap(ch.darts);
        return { who: 'kev', demoId, txt: snap.oddVal === 0 ? `Count the scoring beds together. A miss scores zero.` : `Start with ${snap.snapPrompt}.` };
      }
      const txt = ch.isSwitch
        ? `Follow the gold ring (${ch.routeLabel || '20 → 19 → 18'}) — snap the 2 biggest darts first!`
        : `Watch the gold ${ch.targetSector}s ring — group 2 easy darts first, then add the 3rd!`;
      return { who: 'kev', demoId, txt };
    }
    if (ch.kind === 'marking') {
      const it = ch.item;
      const darts = (it && Array.isArray(it.darts)) ? it.darts : [];
      const hasTS = darts.some((d, i) => d && d[0] === 'T' && darts.some((d2, j) => i !== j && d2 && d2[0] === 'S' && d2.slice(1) === d.slice(1)));
      const demoId = (hasTS || ch.l3SubStage === '1a_ts' || ch.l3SubStage === '2_anchor3') ? 'kev_tip_croupier' : null;
      if (darts.length === 2) {
        const d0 = darts[0], d1 = darts[1];
        const v0 = bedValue(d0), v1 = bedValue(d1);
        const txt = hasTS
          ? `${d0} + ${d1} is a 4× anchor pair (${v0} + ${v1}) — lock it cold!`
          : `Snap ${d0} (${v0}) + ${d1} (${v1}) straight together!`;
        return { who: 'kev', demoId, txt };
      }
      if (darts.length === 3) {
        const snap = buildCroupierSnap(darts);
        const g0 = Array.isArray(it.groupIdx) ? it.groupIdx[0] : snap.groupIdx[0];
        const g1 = Array.isArray(it.groupIdx) ? it.groupIdx[1] : snap.groupIdx[1];
        const oddIdx = (typeof it.oddIdx === 'number' && it.oddIdx >= 0) ? it.oddIdx : snap.oddIdx;
        const dA = darts[g0], dB = darts[g1], dOdd = darts[oddIdx];
        const pairSum = bedValue(dA) + bedValue(dB);
        const txt = (ch.twoStep && ch.markingStep === 'pair')
          ? `Call the gold pair first: ${dA} (${bedValue(dA)}) + ${dB} (${bedValue(dB)})!`
          : dOdd === 'MISS'
            ? `Add ${dA} and ${dB}. The miss scores zero.`
            : `Pair ${dA} + ${dB} = ${pairSum} first, then add ${dOdd} (${bedValue(dOdd)})!`;
        return { who: 'kev', demoId, txt };
      }
      return { who: 'kev', demoId, txt: "Snap two familiar darts into one pair first, then add the 3rd!" };
    }
    if(ch.kind==='match501'&&ch.phase==='festival_count'&&s.match501?.festival){
      const {kind,visit}=s.match501.festival;
      if(kind==='cricket'){
        const extra=visit.filter(d=>d.extra).map(d=>d.extra+' × '+d.points/d.extra);
        return {who:'kev',txt:extra.length?'Only the extras score. Count '+extra.join(' + ')+'.':'Closing marks add no points.'};
      }
      const quad=visit.find(d=>d.code.startsWith('Q'));
      return {who:'kev',txt:(quad?quad.code+' is 4 × '+quad.code.slice(1)+'. ':'')+'Add this visit only. Leave the running score alone.'};
    }
    if(ch.kind==='match501'&&(ch.phase==='chalk_visit'||ch.phase==='mark_rival')){
      const away=ch.phase==='mark_rival';
      const thrown=away?ch.onOche:ch.darts;
      const beds=away?ch.rivalVisitDarts:ch.scoringDarts??ch.darts;
      const match=s.match501;
      const waiting=match?.doubleIn&&(away?match.rivalIsIn:match.playerIsIn)===false;
      if(waiting||!beds?.length)return {who:'kev',txt:waiting?
        'No opening double or bull. Nothing scores until one goes in.':'Only count scoring darts.'};
      if(beds.length<3){
        const opened=match?.doubleIn&&thrown?.length>beds.length&&
          (beds[0]==='BULL'||beds[0].startsWith('D'));
        const label=beds.length===1?'Count '+beds[0]+' only.':'Add '+beds[0]+' and '+beds[1]+'.';
        return {who:'kev',txt:(opened?'Ignore the darts before '+beds[0]+'. ':'')+label};
      }
      const snap=buildCroupierSnap(beds);
      const pair=snap.groupIdx.map(i=>beds[i]).join(' + ');
      return {who:'kev',txt:snap.oddVal===0?'A miss scores zero. Count the scoring beds together.':
        'Pair '+pair+' = '+snap.pairSum+' first, then add '+beds[snap.oddIdx]+' ('+snap.oddVal+').'};
    }
    if (ch.kind === 'chalker' && ['chalk_visit','chalk_rem'].includes(ch.phase)) {
      return { who: 'kev', demoId: null, txt: markerMethod(ch) };
    }
    if (ch.kind === 'countdown301' || (ch.kind === 'match501' && ch.phase === 'chalk_rem')) {
      if (ch.phase === 'chalk_visit' && Array.isArray(ch.darts) && ch.darts.length >= 2) {
        const snap = buildCroupierSnap(ch.darts);
        return { who: 'kev', demoId: null, txt: snap.oddVal === 0 ? `Count the scoring beds together. A miss scores zero.` : `Start with ${snap.snapPrompt}.` };
      }
      if (ch.phase === 'chalk_rem' && Number.isFinite(ch.startScore) && Number.isFinite(ch.visitTotal)) {
        const v = ch.visitTotal, s = ch.startScore;
        const txt = (v >= 40 && v < 100 && s >= 100)
          ? `How far is ${v} below 100? Take 100 off ${s}, then add the gap back.`
          : `Take ${v} off ${s}. Check by adding the visit back on.`;
        return { who: 'kev', demoId: 'kev_tip_roundhop', txt };
      }
      return { who: 'kev', demoId: 'kev_tip_roundhop', txt: "Count only the scoring darts. A bust cancels the whole visit." };
    }
    if (ch.kind === 'bogey') {
      const it = ch.item;
      return {
        who: 'kev', demoId: 'kev_bogey_stat',
        txt: it?.rem ? `${it.rem} left. Which single sets up ${it.targetLeave} next visit?` : 'Leave a score you can finish next visit.',
      };
    }
    if (ch.kind === 'board_audit') {
      const it = ch.item;
      return {
        who: 'kev', demoId: 'kev_tip_board_audit',
        txt: [106, 109].includes(it?.score)
          ? `On ${it.score} every treble here has some risk. Look for just one dangerous neighbour.`
          : 'Check both neighbouring singles. Would each leave a finish in two darts?',
      };
    }
    if (ch.phase === 'miss_check' && ['gauntlet170', 'match501'].includes(ch.kind)) {
      const from = ch.afterOpen?.rem1 ?? ch.missPromptFrom;
      const value = ch.afterOpen?.miss2Val ?? bedValue(ch.missSingle);
      const bed=ch.missSingle;
      if(bed==='25')return {who:'kev',txt:`Outer bull scores 25. From ${from}, take off 20, then 5.`};
      if(bed?.[0]==='T')return {who:'kev',txt:`${bed} scores 3 × ${bed.slice(1)} = ${value}. Take ${value} off ${from}.`};
      return { who: 'kev', demoId: 'kev_tip_miss20', txt: `From ${from}, take off the single worth ${value}.` };
    }
    if (ch.kind === 'tonplus' || ch.kind === 'gauntlet170') {
      const sc = ch.score || (ch.item && ch.item.score);
      if (ch.item && ch.item.twoT19) {
        return {
          who: 'kev', demoId: 'kev_tip_two_t19',
          txt: `Two T19s score 114. On ${sc}, take 14 off ${sc % 100} to find the points left.`,
        };
      }
      return {
        who: 'kev', demoId: 'kev_rule40_43',
        txt: ch.tonLesson?.method ?? (sc ? `On ${sc}, test the leave. Use the last two digits plus 40 for T20, 43 for T19 or 46 for T18.` : 'Subtract the treble and check for a two-dart finish.'),
      };
    }
    if (ch.kind === 'double_find' || ch.kind === 'double_val' || ch.kind === 'halving') {
      const txt = ch.kind === 'halving'
        ? 'The inside single scores half the double. Halve an even leave. An odd leave needs a setup, and 1 busts.'
        : ch.kind === 'double_find' ? 'Halve the score and find that number on the thin outer ring. The red bull scores 50.'
        : 'Double the wedge number. The red bull counts as double 25.';
      return { who: 'kev', demoId: 'kev_memorise_doubles_heart', txt };
    }
    if (ch.kind === 'treble_find' || ch.kind === 'treble_val') {
      return { who: 'kev', demoId: 'kev_memorise_trebles_heart', txt: ch.kind === 'treble_find'
        ? 'Divide the score by three and find the thin inner ring.'
        : 'Double the wedge number, then add one more lot of it.' };
    }
    return null;
  }
  explainFdiRule(fdi, { allowInGhost = false, withProudDad = false } = {}) {
    const tip = this.getFdiRuleTip(fdi);
    if (!tip) return;
    const demoId = tip.demoId || tip.clipId;
    if (!_state().ghostMode && !_state().theaterOpen && !_state().inTrial && !_state().spectator.active && KEV_BOARD_DEMOS[demoId]) {
      _castDeps.startKevBoardDemo(demoId);
      return;
    }
    this.say(tip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: !!tip.clipId, allowInGhost, clipId: tip.clipId, demoId });
  }
  summonKevForStage() {
    if (_castDeps.inAssessment()) return this.onTapped();
    const ch = _state().challenge;
    if (!_state().spectator.active && !_castDeps.isAimActive() && _state().stage !== 'LEVEL_9' && !_state().inTrial) {
      const demoId = getKevDemoForContext(ch, _state().stage, _state().favDouble);
      if (demoId && KEV_BOARD_DEMOS[demoId]) {
        _castDeps.claimPlayerControl();
        _castDeps.startKevBoardDemo(demoId);
        return;
      }
    }
    const activeTip = this.getKevMethodTipForChallenge(ch);
    if (activeTip) {
      ch.usedMethodAssist = true;
      this.say(activeTip.txt, { calculation: true, speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: !!activeTip.clipId, allowInGhost: true, clipId: activeTip.clipId, demoId: activeTip.demoId || null });
      return;
    }
    this.say("Check the chalkboard cue and tap Watch Kev whenever you want a live board walkthrough!", {
      speaker: 'kev', mood: 'cheer', holdMs: 3200, forceOpen: true, speak: false, allowInGhost: true,
    });
  }
  triggerBevFinishingHandover() {
    if(!this.onDuty)return;
    this.unlockCast('bev');
    if (typeof mastery !== 'undefined' && mastery && mastery.data) {
      mastery.data.bevFinishingIntroDone = true;
      mastery.save();
    }
    // In a live leg leave the next arrow to the player. Keep the full
    // family story for the Academy where they have time to hear it.
    const s=_state(),visit=s.challenge;
    if(['match501','countdown301'].includes(visit?.kind)){
      if(!audio.voiceSrc&&!this.bar?.active&&!this.browserSpeaking)
        this.quickRead(visit.darts?.length>=3||visit.bust?'bev_voice_miss_honest':'bev_voice_marbella_gt',
          {speaker:'bev',mood:'cheer'});
      return;
    }
    this.sayExchange([
      { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_handover_nervous', txt: "Right mate, you're on the finishing doubles now — whatever you do, don't twitch, don't drop your elbow, don't look at the wire!" },
      { who: 'bev',  mood: 'cheer', holdMs: 4400, clipId: 'bev_voice_marbella_gt', txt: "Move over Trevor, you're giving them palpitations! Finishing's all about breathing out and keeping steady — just like my G&T in a straight glass, not that Marbella goldfish bowl!" },
      { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_reply_sangria', txt: "Oi! That sangria pitcher in Marbella was for the whole table, Bev, and you know it!" },
      { who: 'bev',  mood: 'cheer', holdMs: 3600, clipId: 'bev_reply_straw', txt: "Was it, treacle? Funny, I didn't see anyone else holding a straw! Now come on love, breathe out, nice and steady — let's pin this double." },
    ], { allowInGhost: true });
  }
  summonBevBanter() {
    this.unlockCast('bev');
    const routines = [
      [
        { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_handover_nervous', txt: "Right mate, you're on the finishing doubles now — whatever you do, don't twitch, don't drop your elbow, don't look at the wire!" },
        { who: 'bev',  mood: 'tease', holdMs: 4400, clipId: 'bev_voice_marbella_gt', txt: "Move over Trevor, you're giving them palpitations! Finishing's all about breathing out and keeping steady — just like my G&T in a straight glass, not that Marbella goldfish bowl!" },
        { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_reply_sangria', txt: "Oi! That sangria pitcher in Marbella was for the whole table, Bev, and you know it!" },
        { who: 'bev',  mood: 'proud', holdMs: 3200, clipId: 'bev_reply_straw', txt: "Was it, treacle? Funny, I didn't see anyone else holding a straw! Now come on love, breathe out, nice and steady — let's pin this double." },
      ],
      [
        { who: 'bev',  mood: 'cheer', holdMs: 3000, clipId: 'bev_voice_scold_2', txt: "Trust your head, and show me husband how it's done!" },
      ],
      [
        { who: 'bev',  mood: 'proud', holdMs: 3200, clipId: 'bev_voice_kev_jumper', txt: "Go on Kev, darling, show 'em the clever bridge — and zip your jumper up, it's brass monkeys by that dartboard!" },
        { who: 'kev',  mood: 'tease', holdMs: 3000, clipId: 'kev_reply_mum_regulars', txt: "Muuuum, not in front of the regulars! I'm doing the maths demonstration! Right, back to the board!" },
      ],
      [
        { who: 'bev',  mood: 'tease', holdMs: 3800, clipId: 'bev_voice_kev_t14', txt: "Trevor tells half the pub he taught Kev everything he knows — truth is, Kev had to explain Treble 14 to his dad last Tuesday!" },
      ],
      [
        { who: 'bev',  mood: 'neutral', holdMs: 3200, clipId: 'bev_voice_tap', txt: "Alright sweetheart? Bev's keeping an eye on Trevor for you — make sure you listen to Kev's maths tricks, he's cleverer than the pair of us!" },
      ],
    ];
    // Bev tells this one on request at the bar. Trev's answer only
    // makes sense if we leave room for the whole story.
    routines.push([
      {who:'bev',mood:'tease',txt:"Forty-two. That's what Trevor bust on our anniversary. Still blames the flight."},
      {who:'trev',mood:'wince',clipId:'trev_reply_bev',txt:"Oi, watch it Bev! That forty-two bust on our anniversary was a dodgy dart flight and you know it!"},
    ]);
    const pick = routines[this.bevBanterIdx % routines.length];
    this.bevBanterIdx = (this.bevBanterIdx + 1) % routines.length;
    this.sayExchange(pick, { allowInGhost: true });
  }
  triggerBevCardiganUnlock() {
    this.unlockCast('bev');
    this.sayExchange([
      { who: 'trev', mood: 'hype', holdMs: 6500, clipId: 'bev_darts_unlock', txt: TREV_BEV_DARTS_LINE },
      { who: 'bev', mood: 'hype', holdMs: 4200, clipId: 'bev_voice_cardigan', txt: "OI TREVOR! I heard that from the bar! You nicked me favourite leopard-print cardigan for dart flights?! Lucky for you they look fabulous on the board!" },
    ], { allowInGhost: true });
  }
  setMood(mood = '', holdMs = 0, clipId = null) {
    if (this.moodTimer) { clearTimeout(this.moodTimer); this.moodTimer = null; }
    this.elStage.classList.remove('mood-pint', 'mood-toast', 'mood-crown', 'mood-cheer', 'mood-wince');
    // Only balance the wobbling pint glass on Trev's head for his exact "knocking this off" pint-on-head line (pint_classic)!
    const isPintHeadClip = clipId === 'pint_classic';
    const effectiveMood = (mood === 'pint' && !isPintHeadClip)
      ? ((clipId === 'pint_london' || clipId === 'bev_pint' || clipId === 'pint_tab') ? 'proud' : 'hype')
      : mood;
    const expr = moodToExpression(effectiveMood, this.speaker, clipId);
    this.expression = expr;
    const spec = FAMILY_CAST[this.speaker] || FAMILY_CAST.trev;
    if (this.elImg) {
      const nextUrl = spec.img(expr);
      if (this.elImg.getAttribute('src') !== nextUrl) this.elImg.src = nextUrl;
    }
    const cssMood = (effectiveMood === 'tease' || effectiveMood === 'cheeky') ? 'wince'
      : (effectiveMood === 'proud') ? 'cheer'
      : (effectiveMood === 'hype' || effectiveMood === 'zone') ? 'cheer'
      : effectiveMood;
    if (cssMood) {
      void this.elStage.offsetWidth; // restart keyframe animation cleanly
      this.elStage.classList.add('mood-' + cssMood);
    }
    if (holdMs > 0) {
      this.moodTimer = setTimeout(() => {
        if (cssMood) this.elStage.classList.remove('mood-' + cssMood);
        this.expression = 'neutral';
        const sp = FAMILY_CAST[this.speaker] || FAMILY_CAST.trev;
        if (this.elImg) {
          const idleUrl = sp.img('neutral');
          if (this.elImg.getAttribute('src') !== idleUrl) this.elImg.src = idleUrl;
        }
        this.moodTimer = null;
      }, holdMs);
    }
  }
  dismissBubble() {
    if (this.elBubble) this.elBubble.classList.add('hidden');
    document.body.classList.remove('m-coach-peek');
  }
  quickRead(id,opts={}){
    const edit=clipEdits[id];
    if(!edit?.caption)return;
    this.say(edit.caption,{holdMs:Math.max(2100,edit.duration*1000+320),...opts,clipId:id,shortRead:true});
  }
  say(text, { shortRead = false, calculation = false, speaker = null, mood = '', holdMs = 0, actions = [], speak = true, forceOpen = false, allowInGhost = false, clipId = null, demoId = null, fromExchange = false, onClipEnded = null, onAudioMeta = null } = {}) {
    if(!this.onDuty)return;
    const live=['match501','countdown301'].includes(_state().challenge?.kind);
    // The next speaker answers the whole line, even at the match board.
    const take=(shortRead||(live&&!fromExchange))&&clipId&&clipEdits[clipId]?.caption;
    if(take)text=take;
    // A throw never has to wait for speech. Incidental praise mustn't
    // cancel a studio line or replace its matching subtitle.
    if(live&&speak&&!forceOpen&&!fromExchange&&!actions?.length&&!demoId&&
      (this.bar?.active||audio.voiceSrc||this.browserSpeaking))return;
    // Two wide darts can prompt the same reassurance. Leave a visit
    // between repeats, even if Trev spoke in between. Check after the
    // busy guard so an unsaid line stays available. Call Bev is separate.
    if(shortRead&&!forceOpen&&_state().challenge?.kind==='match501'&&_state().match501&&
      ['bev_reply_straw','bev_voice_inside_halve','bev_voice_miss_honest'].includes(clipId)){
      const m=_state().match501;
      this.comfort??=new WeakMap();
      const lines=this.comfort.get(m)??{};
      const last=lines[clipId];
      if(last&&last.leg===m.legNum&&(m.visitNum===last.visit||m.visitNum===last.visit+1))return;
      lines[clipId]={leg:m.legNum,visit:m.visitNum};
      this.comfort.set(m,lines);
    }
    this.landingRead = null;
    // A sum belongs to one call. Give its spoken line the same protection
    // as a landing while a quick player moves to the next question.
    const sum = calculation && document.body.classList.contains('numpad-open');
    const landing = sum || (live && !fromExchange && !actions?.length && !demoId);
    this.elBubble?.removeAttribute('data-route-review');
    if(landing)this.elBubble?.setAttribute('data-landing',sum?'calculation':'');
    else this.elBubble?.removeAttribute('data-landing');
    if (!fromExchange) this.cancelExchange();
    const who = this.inferSpeaker(speaker, clipId);
    const willRead = speak && (!_state().ghostMode || allowInGhost);
    // Clear the previous coach as soon as the caption changes, even for
    // a silent tip or a slow recording. The score caller, lessons and pub
    // commentary share the audio bus but own their own reads.
    const previous = this.dockRead;
    if (previous && (previous.who !== who || previous.text !== text)) {
      this.dockRead = null;
      if (previous.source && previous.source === audio.voiceSrc) audio.stopVoice();
      if (previous.request === trevClips.latestReqId) {
        trevClips.cancelPending();
        if (!willRead && (this.browserStart || this._activeUtterance)) this.stopReader();
      }
    }
    // Kev can answer a recent line from his dad on this same question.
    if (who !== 'kev') this.dadLine = who === 'trev' && speak && !_state().ghostMode && _state().challenge
      ? { question: _state().challenge, until: performance.now() + 15000 } : null;
    this.setSpeaker(who);
    if (forceOpen) this.bubbleHidden = false;
    if (!this.bubbleHidden) this.elBubble.classList.remove('hidden');
    this.elText.innerHTML = formatRichPubText(text, { playChime: !_state().ghostMode || allowInGhost });
    const allActions = Array.isArray(actions) ? actions.slice() : [];
    const targetDemoId = (demoId && KEV_BOARD_DEMOS[demoId]) ? demoId : ((clipId && KEV_BOARD_DEMOS[clipId]) ? clipId : null);
    if (
      targetDemoId && !_castDeps.inAssessment()
      && !_state().kevDemoActive && !_state().theaterOpen && !_state().spectator.active
      && _state().stage !== 'LEVEL_9'
      && !allActions.some(a => a && a._isKevDemo)
    ) {
      allActions.push({
        label: '🎬 Watch & Try With Kev',
        ghost: true,
        _isKevDemo: true,
        onClick: () => { _castDeps.claimPlayerControl(); _castDeps.startKevBoardDemo(targetDemoId); },
      });
    }
    this.elActs.innerHTML = '';
    for (const act of allActions) {
      const b = document.createElement('button');
      b.className = 'chip-btn' + (act.ghost ? ' ghost' : '') + (act.cls ? ' ' + act.cls : '');
      b.textContent = act.label;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (act.onClick) act.onClick();
      });
      this.elActs.appendChild(b);
    }
    this.setMood(mood || '', holdMs || (clipId ? 3600 : 0), clipId);
    this.pulseTalk(Math.min(3400, Math.max(1100, text.length * 32)));

    const isMobileChipActive = typeof window !== 'undefined' && compactCoach();
    if (isMobileChipActive && this.elStage) {
      const counting = document.body.classList.contains('numpad-open');
      // Keep the landing visible during a score call. Trev still speaks
      // and the glowing avatar opens the full line, including the beds.
      const card = _state().challenge;
      const reaction = counting && !allActions.length && !fromExchange &&
        ((card?.kind === 'match501' && who === 'trev') || card?.treble);
      if (forceOpen && counting && !reaction) {
        document.body.classList.add('m-coach-peek');
        this.elStage.classList.remove('m-coach-unread');
      } else if (!document.body.classList.contains('m-coach-peek')) {
        this.elStage.classList.add('m-coach-unread');
        if (reaction) this.dismissBubble();
      }
    }

    if (this.bubbleAutoTimer) { clearTimeout(this.bubbleAutoTimer); this.bubbleAutoTimer = null; }
    const scheduleAutoTuck = (waitMs) => {
      if (this.bubbleAutoTimer) clearTimeout(this.bubbleAutoTimer);
      this.bubbleAutoTimer = setTimeout(() => {
        const st = _state();
        if (st.tutorialActive || st.kevDemoActive || st.theaterOpen || this.bubbleHovered ||
            (fromExchange && this.elStage.classList.contains('talking'))) {
          scheduleAutoTuck(2500);
          return;
        }
        this.dismissBubble();
        this.bubbleAutoTimer = null;
      }, waitMs);
    };
    if (!this.bubbleHidden && !this.elBubble.classList.contains('hidden') && !_state().tutorialActive && !_state().kevDemoActive) {
      const autoMs = isMobileChipActive
        ? Math.max(3800, clipEdits[clipId]?.passages || clipId === 'kev_downstairs_roast' ? holdMs : 0)
        : allActions.length > 0
          ? Math.max(11000, (holdMs || 4000) + 6000)
          : Math.max(6800, (holdMs || 3200) + 3400);
      scheduleAutoTuck(autoMs);
    }

    if (willRead) {
      if (this.bar?.active && !clipId && this.voiceMode==='cockney') return;
      if (this.bar?.active && !fromExchange && !forceOpen && !targetDemoId && !allActions.length) return;
      this.bar?.stop();
      const line = this.dockRead ??= { who, text };
      this.speakNow(text, clipId, onClipEnded, onAudioMeta, {
        speaker: who, live:!!take, onStart: () => { line.source = audio.voiceSrc; }
      });
      line.request = trevClips.latestReqId;
      if (landing && this.voiceOn && audio.enabled && (this.voiceMode==='browser'&&who!=='bev'?this.browserSpeaking:clipId))
        this.landingRead = { request: trevClips.latestReqId };
    }
  }
  followVoice(){
    // The text estimate is for silent captions and loading. Once
    // the sound starts, its real end owns the portrait.
    clearTimeout(this.talkTimer);
    this.talkTimer=null;
    this._setTalking(true);
  }
  pulseTalk(ms = 1400) {
    if (this.talkTimer) clearTimeout(this.talkTimer);
    this._setTalking(true);
    this.talkTimer = setTimeout(() => {
      this._setTalking(false);
      this.talkTimer = null;
    }, ms);
  }
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  pickFresh(deckKey) {
    // The pint gag can also celebrate a rank, a win, or a tap on Trev.
    // Separate the bags so a queued five/eight never survives its count.
    const streak=mastery.data.streak;
    if(deckKey==='pint'&&streak!==5)deckKey='toast';
    if(deckKey==='streak8'){
      const ch=_state().challenge;
      const twenty=ch?.kind==='treble_find'?ch.target==='T20':
        ch?.kind==='board_basics'&&ch.item?.mode==='exact'&&ch.item.target==='T20';
      if(streak!==8)deckKey='applause';
      else if(!twenty)deckKey='eight';
    }
    // A bed-selection exercise never bounces off a wire. Reuse lines
    // whose words still fit a dart sticking in a different bed.
    const match=['match501','countdown301'].includes(_state().challenge?.kind);
    const quick=match&&{
      rival_miss_dbl:['rival_miss_dbl_2','bev_voice_rival_miss'],
      rival_bust:['rival_bust_2'],
      wire_miss:['wire_miss_1','wire_miss_2','wire_miss_4'],
      wire_pull:['wire_pull_1','wire_pull_2'],
      bust:['bust_2','bev_bust'],
    }[deckKey];
    if(quick)deckKey='live_'+deckKey;
    const src = quick?TREV_DECKS[deckKey.slice(5)].filter(line=>quick.includes(line.cid)):
      deckKey==='toast'?[TREV_DECKS.pint[0],...TREV_DECKS.praise.filter(line=>
      ['praise_03','praise_06','praise_12','bev_praise_3'].includes(line.cid))]:
      deckKey==='applause'?[TREV_DECKS.streak8[1],...TREV_DECKS.praise.filter(line=>
        ['praise_04','praise_13','bev_praise_3'].includes(line.cid))]:
      deckKey==='eight'?TREV_DECKS.streak8.filter(line=>line.cid!=='streak_8a'):
      deckKey==='clean_treble'?TREV_DECKS.praise.filter(line=>
        ['praise_07','praise_10','praise_13'].includes(line.cid)):
      deckKey==='off_bed'?TREV_DECKS.wire_pull.filter(line=>
        ['wire_pull_1','wire_pull_2'].includes(line.cid)):
      deckKey==='locate' ? TREV_DECKS.miss.filter(line=>
      ['miss_04','miss_06','miss_08','miss_09'].includes(line.cid)) : TREV_DECKS[deckKey];
    if (!src || !src.length) return null;
    this._bags = this._bags || {};
    this._lastPick = this._lastPick || {};
    let bag = this._bags[deckKey];
    if (!bag || !bag.length) {
      bag = src.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      // Guarantee zero back-to-back repeats across reshuffles!
      if (bag.length > 1 && bag[bag.length - 1].cid === this._lastPick[deckKey]) {
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
      this._bags[deckKey] = bag;
    }
    const chosen = bag.pop();
    this._lastPick[deckKey] = chosen.cid;
    return chosen;
  }
  sayDeck(deckKey, { textOverride = null, ...opts } = {}) {
    if(!this.onDuty)return;
    const item = this.pickFresh(deckKey);
    if (!item || (item.cid === 'kev_praise_2' && this.elText?.textContent === item.txt)) return;
    this.say(textOverride || item.txt, { speaker: item.who || null, ...opts, clipId: item.cid });
  }

  onBigFish170(key = '') {
    if (!this.onDuty || _state().ghostMode) return false;
    const now = Date.now();
    if (key && this._lastFishKey === key && now - (this._lastFishAt || 0) < 9000) return false;
    if (now - (this._lastFishAt || 0) < 2500) return false;
    const match=_state().match501, turn=_state().challenge;
    const current=()=>{
      const st=_state();
      if(key.startsWith('load:'))return st.challenge===turn&&
        (turn?.kind!=='match501'||turn.liveRem===170);
      if(!match||!key.startsWith('m501_'))return true;
      if(st.match501!==match||match.finished)return false;
      if(key.startsWith('m501_rv:'))return match.rivalScore===170;
      return match.playerScore===170 && (st.challenge?.onOche||st.challenge?.liveRem===170);
    };
    if(!current())return false;
    this._lastFishKey = key || String(now);
    this._lastFishAt = now;
    this.unlockCast('bev');
    return this.bar?.play('fish',{current}) || false;
  }

  onBedAndBreakfast26({isRival=false,allowInGhost=false,checkout=false}={}) {
    if (_state().ghostMode && !allowInGhost) return false;
    // A marker or spectator isn't waiting to throw against the scorer.
    const rival=isRival&&!allowInGhost&&!checkout&&_state().challenge?.kind==='match501';
    const liveVisit=!allowInGhost&&['match501','countdown301'].includes(_state().challenge?.kind);
    return this.bar?.play('breakfast',{allowInGhost,checkout,rival,liveVisit}) || false;
  }

  onTreble(code) {
    if (!/^T([1-9]|1\d|20)$/.test(code) || this.bar?.active || !this._canFireLore('lipstick',26000)) return false;
    if(code==='T20')return this.bar?.play('lipstick') || false;
    const take=this.pickFresh('clean_treble');
    return !!take&&this.bar?.reaction(code,{who:'trev',txt:take.txt,clipId:take.cid});
  }

  rememberSlip(slip,line=''){
    if(!slip||!this.elStage||!compactCoach()||_state().ghostMode)return;
    // The bar owns the spoken line. The coach chip holds a quiet reminder
    // for this calculation, even after the quick caption has faded.
    const {aimedCode:aim,landedCode:hit,landedVal:points,remBefore:from}=slip;
    const lead=line?line+' ':'';
    this.say(`${lead}Aimed ${aim}, hit ${hit}. Take ${points} off ${from}.`,
      {speaker:'trev',mood:'toast',holdMs:1800,speak:false});
  }

  onSlip(aim,hit,kind){
    if(_state().ghostMode)return;
    const single=kind==='big_single'||kind==='fdi_single';
    const lines=single?[
      {txt:"Sod's Law, mate!",clipId:'slip_big_single'},
      {txt:'Single '+hit.value+'. Count what went in.'},
      {txt:'That’s '+hit.code+'. What’s left?'},
    ]:kind==='outer_bull'?[
      {txt:'Outer bull. Take off 25.'},
      {txt:'Green ring this time. What’s left?'},
    ]:[
      {txt:"Wrong bed, don't tell 'em!",clipId:'trev_wrong_bed'},
      {txt:aim.code+' to '+hit.code+'. Count the '+hit.value+'.'},
    ];
    const key=single?'single':kind==='outer_bull'?'bull':'stray';
    const turns=this._slipTurns??={};
    const i=turns[key]||0;
    const spoken=this.bar?.reaction(hit.code,{who:'trev',...lines[i]});
    if(spoken)turns[key]=(i+1)%lines.length;
    this.rememberSlip(_state().challenge?.slipInfo,spoken?lines[i].txt:'');
  }

  onVisit(total,codes=[],busted=false,{allowInGhost=false,checkout=false}={}) {
    if(!this.onDuty)return false;
    if (_state().ghostMode && !allowInGhost) return false;
    if(checkout&&!busted&&total===170&&codes.join('/')==='T20/T20/BULL')
      return this.bar?.play('fish',{allowInGhost,checkout:true}) || false;
    const id=visitSaying(total,codes,busted);
    if (id==='breakfast')return this.onBedAndBreakfast26({allowInGhost,checkout});
    return id ? this.bar?.play(id,{allowInGhost,checkout}):false;
  }

  onAltRouteHandover(tradeoff, { force = false } = {}) {
    if(!this.onDuty)return false;
    if (!tradeoff || _state().ghostMode) return false;
    const ch = _state().challenge;
    if(ch?.kind==='match501')
      return this.onKevRoutingInterjection({msg:tradeoff.kevLine},{allowDemo:false});
    // A saved leave can pass the drill without the player checking out.
    if (!ch?.finishedRoute || ch.recoveryDart || ch.checkoutSaying || !tradeoff.comparison) return false;
    const now = Date.now();
    const key = `${tradeoff.reasonKey}:${tradeoff.chosenLabel}:${tradeoff.proLabel}`;
    if (!force && this._lastAltKey === key && now - (this._lastAltAt || 0) < 8000) return false;
    if (!force && now - (this._lastAltAt || 0) < 2800) return false;
    this._lastAltKey = key;
    this._lastAltAt = now;
    this.unlockCast('kev');
    this.sayExchange([
      {
        who: 'trev',
        mood: 'toast',
        holdMs: 2400,
        clipId: 'trev_alt_handover',
        txt: clipEdits.trev_alt_handover.caption,
      },
    ], { tag: 'alt_handover' });
    this._altHandoverUntil = now + 2600;
    return true;
  }

  get readingLanding() {
    return !!this.landingRead && this.landingRead.request === trevClips.latestReqId && this.voiceOn && audio.enabled;
  }
  clearCalculation() {
    if (this.elBubble?.getAttribute('data-landing') === 'calculation') this.clearRoutingNotice();
  }
  clearRoutingNotice() {
    // A throw or a new visit can precede the last word. Keep its subtitle
    // and the compact coach button until this read finishes or is replaced.
    if (this.readingLanding) {
      this.landingRead.expired = true;
      return;
    }
    if(!this.elBubble?.hasAttribute('data-route-review')&&!this.elBubble?.hasAttribute('data-landing'))return;
    this.elBubble.removeAttribute('data-route-review');
    this.elBubble.removeAttribute('data-landing');
    this.elStage?.classList.remove('m-coach-unread');
    this.dismissBubble();
    this.elText.replaceChildren();
    this.elActs.replaceChildren();
  }

  onKevRoutingInterjection(audit, { allowDemo = true } = {}) {
    if(!this.onDuty)return false;
    if (!audit || _state().ghostMode) return false;
    this.unlockCast('kev');
    const demoId = (audit.demoId && KEV_BOARD_DEMOS[audit.demoId]) ? audit.demoId : null;
    const actions = [];
    if (allowDemo && demoId && !_state().inTrial && !_state().kevDemoActive && !_state().busy) {
      actions.push({
        label: '🎬 Kev Shows Why',
        ghost: true,
        _isKevDemo: true,
        onClick: () => { _castDeps.claimPlayerControl(); _castDeps.startKevBoardDemo(demoId); },
      });
    }
    // Keep custom exact score-specific Kev text visual (no mismatched generic voice clip!) with generous 5.4s read hold.
    this.say(audit.msg, {
      speaker: 'kev',
      mood: 'tease',
      holdMs: 5400,
      forceOpen: true,
      speak: false,
      demoId,
      actions,
    });
    this.elBubble?.setAttribute('data-route-review','');
    return true;
  }

  _canFireLore(key, cooldownMs = 7000) {
    if(!this.onDuty)return false;
    if (_state().ghostMode) return false;
    this._loreTimes = this._loreTimes || {};
    const now = Date.now();
    if (now - (this._loreTimes[key] || 0) < cooldownMs) return false;
    this._loreTimes[key] = now;
    return true;
  }

  onWrongBedNeighbour({ aimedCode = '', landedCode = '' } = {}) {
    if (!this._canFireLore('wrong_bed', 5500)) return false;
    if(['match501','countdown301'].includes(_state().challenge?.kind)){
      this.sayDeck('off_bed',{mood:'tease',holdMs:2200});
      return true;
    }
    this.say("Wrong bed, don't tell 'em!", {
      speaker: 'trev', mood: 'tease', holdMs: 2600, forceOpen: true, speak: true, clipId: 'trev_wrong_bed',
    });
    return true;
  }

  onMaximum() {
    if (!this._canFireLore('maximum', 12000)) return false;
    const liveVisit=['match501','countdown301'].includes(_state().challenge?.kind);
    return this.bar?.play('maximum',{liveVisit}) || false;
  }

  onCantSpake() {
    if (!this._canFireLore('cant_spake', 15000)) return false;
    this.say("I can't spake! I literally can't spake, mate! They left the door open a crack and you kicked it clean off the hinges!", {
      speaker: 'trev', mood: 'hype', holdMs: 4800, forceOpen: true, speak: true, clipId: 'trev_cant_spake',
    });
    return true;
  }

  onDoublesForDough() {
    if (!this._canFireLore('doubles_dough', 18000)) return false;
    return this.bar?.play('dough') || false;
  }

  onNineDarter141(key = '') {
    if (!this._canFireLore('141:' + key, 14000)) return false;
    this.unlockCast('bev');
    this.sayExchange([
      { who: 'trev', mood: 'hype', holdMs: 4200, clipId: 'trev_141_nine', txt: "141 — the nine-darter finish! Treble twenty, treble nineteen, double twelve… pin this and I'm ringing Sky Sports!" },
      { who: 'bev',  mood: 'hype', holdMs: 4200, clipId: 'bev_voice_141_taxi', txt: "Forget Sky Sports, Trevor — if they hit 141 you're ringing a cab, 'cos I'm having two large gins!" },
    ]);
    return true;
  }

  onNewDarts() {
    if (!this._canFireLore('new_darts', 90000)) return false;
    this.say('New darts, eh? Mine were twenty quid. The plasterer was eighty.', {
      speaker: 'trev', mood: 'tease', holdMs: 3600, forceOpen: true, speak: false,
    });
    return true;
  }

  onKebabFinish() {
    if (!this._canFireLore('kebab', 15000)) return false;
    this.say("Proper Ally Pally stuff, mate — straight down the kebab shop after that checkout, extra garlic sauce on Trev!", {
      speaker: 'trev', mood: 'toast', holdMs: 4400, forceOpen: true, speak: true, clipId: 'trev_kebab_finish',
    });
    return true;
  }

  onShanghai() {
    if (!this._canFireLore('shanghai', 12000)) return false;
    this.say("SHANGHAI! Single, double, treble — somebody ring the bell behind the bar!", {
      speaker: 'trev', mood: 'hype', holdMs: 3800, forceOpen: true, speak: true, clipId: 'trev_shanghai',
    });
    return true;
  }

  onMadhouseEscape() {
    if (!this._canFireLore('madhouse_out', 12000)) return false;
    this.unlockCast('bev');
    this.sayExchange([
      { who: 'trev', mood: 'hype', holdMs: 4400, clipId: 'trev_madhouse_out', txt: "OUT OF THE MADHOUSE! Double one pinned! Frame that dart, mate — I've seen grown men age ten years stuck on double one!" },
      { who: 'bev',  mood: 'tease', holdMs: 3600, clipId: 'bev_voice_madhouse_kettle', txt: "Thank goodness for that, love — I was about to put the kettle on while we waited!" },
    ]);
    return true;
  }

  onDownstairsCoverT19() {
    if (!this._canFireLore('downstairs_t19', 16000)) return false;
    return this.bar?.reaction('T19',{who:'trev',clipId:'trev_downstairs_t19',
      txt:'Straight downstairs to treble nineteen!'}) || false;
  }

  onTopsDebate() {
    if (!this._canFireLore('tops_debate', 20000)) return false;
    this.unlockCast('kev');
    this.sayExchange([
      { who: 'trev', mood: 'proud', holdMs: 3800, clipId: 'trev_tops_debate', txt: "Tops! Double twenty — proper dart player's double, none of this hiding down on double sixteen!" },
      { who: 'kev',  mood: 'tease', holdMs: 4600, clipId: 'kev_tops_stats', txt: "Statistically, Dad, double sixteen halves four times without hitting an odd number, whereas Tops breaks on double five." },
    ]);
    return true;
  }

  onThreeInABed() {
    if (!this._canFireLore('three_in_bed', 12000)) return false;
    this.say("Three in a bed! Proper tight grouping, mate — you could cover all three with a beer mat!", {
      speaker: 'trev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, clipId: 'trev_three_in_bed',
    });
    return true;
  }

  onNelson111(key = '') {
    if (!this._canFireLore('nelson:' + key, 14000)) return false;
    this.say("111 — Nelson! Lift your feet off the carpet, mate, don't jinx the leg!", {
      speaker: 'trev', mood: 'tease', holdMs: 3400, forceOpen: true, speak: true, clipId: 'trev_nelson_111',
    });
    return true;
  }

  onBevDefendChalker() {
    if (!this._canFireLore('bev_chalker_defend', 16000)) return false;
    this.unlockCast('bev');
    this.say("Give 'em a break, Dave — you couldn't add up your own bar tab last Friday!", {
      speaker: 'bev', mood: 'tease', holdMs: 3400, forceOpen: true, speak: true, clipId: 'bev_voice_chalker_defend',
    });
    return true;
  }

  onStageBriefing(stageId) {
    const isKevStage = ['LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8'].includes(stageId);
    const q = TREV_STAGE_QUOTES[stageId]?.text || "Right then, mate — have a look at the rules and toe the oche!";
    this.elBriefQuote.innerHTML = `<strong>${isKevStage ? 'Kev says:' : 'Trev says:'}</strong> "${q}"`;
    if (isKevStage) this.unlockCast('kev');
    this.say(q, { speaker: isKevStage ? 'kev' : 'trev', mood: 'cheer', holdMs: 1200, speak: true, clipId: TREV_STAGE_QUOTES[stageId]?.clipId || null });
  }

  onTapped() {
    if (_castDeps.inAssessment()) {
      this.say('Finish the test first. Then we can go over the route together.',{speak:false,holdMs:1700});
      return;
    }
    this.clickCount++;
    if (this.speaker === 'bev') {
      this.summonBevBanter();
      return;
    }
    if (this.speaker === 'kev') {
      const chLive = _state().challenge;
      const s = _state();
      if (s.kevDemoActive || s.theaterOpen) return;
      const liveTip = chLive ? this.getKevMethodTipForChallenge(chLive) : null;
      if (liveTip && this.clickCount % 2 === 1) {
        chLive.usedMethodAssist = true;
        this.say(liveTip.txt, { calculation: true, speaker: 'kev', mood: 'cheer', holdMs: 3200, forceOpen: true, speak: !!liveTip.clipId, allowInGhost: true, clipId: liveTip.clipId, demoId: liveTip.demoId || null });
        return;
      }
      // No extra voice over a turn, a caller, or a running countdown.
      if (s.busy || s.advanceTimerId || s.ghostMode || this.bar?.active || this.browserSpeaking ||
          audio.voiceSrc || _castDeps.isAimActive() || (!s.bellChimed && !_castDeps.isLearningRep())) return;
      if (this.clickCount % 4 === 0 && chLive && this.dadLine?.question === chLive &&
          performance.now() < this.dadLine.until) {
        this.dadLine = null;
        this.say("Dad, your first two darts are usually in single five and the surround.", {
          speaker: 'kev', mood: 'tease', holdMs: 4400, forceOpen: true, speak: true, clipId: 'kev_downstairs_roast',
        });
        return;
      }
      // A quiet tap must not praise an answer the player hasn't given.
      // Keep the longer reminder for the darts-in-hand exercise.
      const now = performance.now();
      if (!chLive || this.kevTap?.question === chLive || now < this.kevTap?.until ||
          chLive.kind === 'match501' || chLive.kind === 'countdown301') return;
      const count = chLive.kind === 'sods' && chLive.item?.darts > 0;
      const clipId = count ? 'kev_tip_sods' : 'kev_reply_mum_regulars';
      const cue = clipEdits[clipId].passages[count ? 'darts' : 'back'];
      this.kevTap = { question: chLive, until: now + 16000 };
      this.say(cue.caption, {
        speaker: 'kev', mood: 'neutral', holdMs: cue.duration * 1000 + 500, forceOpen: true, speak: true, clipId,
      });
      return;
    }
    const ch = _state().challenge;
    // If the player is already on a solid streak (4+) or taps for a laugh every 4th tap, show off the Pint gag!
    if (mastery.data.streak >= 4 || (this.clickCount % 4 === 0 && mastery.data.totalCorrect >= 2)) {
      this.sayDeck('pint', { speaker: 'trev', mood: 'pint', holdMs: 8500, forceOpen: true, speak: true, allowInGhost: true });
      return;
    }
    if (ch) {
      // Short, board-accurate Kev reminder only once Kev has joined the pub cast (Level 3+ or unlocked)!
      const kevTip = this.canUseKev() ? this.getKevMethodTipForChallenge(ch) : null;
      if (kevTip) {
        ch.usedMethodAssist = true;
        this.say(kevTip.txt, { calculation: true, speaker: 'kev', mood: 'cheer', holdMs: 3400, forceOpen: true, speak: false, allowInGhost: true, demoId: kevTip.demoId || null });
        return;
      }
      if (ch.kind === 'match501') {
        // The match controller also runs 301, Cricket, Quadro and Tour.
        // Its internal level name is no indication of the game in progress.
        const m=_state().match501;
        if(!m.event&&!_state().showId&&m.startScore===501){
          this.say(TREV_STAGE_QUOTES.LEVEL_9.text, { speaker: 'trev', mood: 'toast', holdMs: 2600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'stage_9' });
        }else{
          this.say("No rush, mate — lock it in nice and steady at your own pace.", { speaker:'trev',mood:'toast',holdMs:2800,forceOpen:true,speak:true,allowInGhost:true,clipId:'pace_decline_fast' });
        }
        return;
      }
      this.say("Have a good look at the board, mate, or hit the Cue button up top if you're blank!", { speaker: 'trev', mood: 'toast', holdMs: 2600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'trev_tap_generic' });
    }
  }

  onMistake(reason, ch) {
    if(!this.onDuty)return;
    if (_state().ghostMode) return;
    this.missStreak = (this.missStreak || 0) + 1;
    this.recent.push({ ok: false, fast: false, bell: false });
    if (this.recent.length > 6) this.recent.shift();

    // Check if we should gently recommend slowing down the countdown!
    if (this.maybeSuggestPace()) return;

    const single=['board_basics','double_find','treble_find','halving'].includes(ch?.kind);
    // On a 3-miss slump: Bev takes the player's side once unlocked (Level 5+ / Match Night); on Levels 0-4 Coach Trev stays warm & solo!
    if (!single && this.missStreak >= 3 && this.missStreak % 3 === 0) {
      if (!this.canUseBev()) {
        this.say("Steady up, mate — three clips off the wire happens to the best of us! Take a breath, glance at the yellow cue, and stick the next one in!", {
          speaker: 'trev', mood: 'toast', holdMs: 4200, forceOpen: true, speak: true, clipId: 'trev_slump_calm',
        });
        return;
      }
      this.unlockCast('bev');
      if (this.missStreak === 3) {
        this.sayExchange([
          { who: 'trev', mood: 'wince', holdMs: 2200, clipId: 'trev_call_bev_calm', txt: "Oi Bev! Come 'ave a word, love — they've clipped the wire three times on the trot!" },
          { who: 'bev',  mood: 'cheer', holdMs: 4200, clipId: 'bev_voice_tilt_seagull', txt: "Leave 'em alone, Trevor, you're hovering over their shoulder like a seagull over a chip shop! You're doing lovely, darling — forget the last dart, drop your shoulders, and let your arm swing through." },
          { who: 'trev', mood: 'wince', holdMs: 2400, clipId: 'trev_reply_back_bar', txt: "Fair play, alright — I'm going back to the bar to finish me pint!" },
        ]);
        return;
      }
      const bevLine = this.pickFresh('bev_scold');
      if (bevLine) {
        const trevSetup = bevLine.cid === 'bev_voice_scold_1'
          ? { who: 'trev', mood: 'wince', holdMs: 2200, clipId: 'trev_stick_bev_1', txt: "Oi, that one's not sticking yet, mate — miss one more and I'm sticking the missus on ya!" }
          : { who: 'trev', mood: 'wince', holdMs: 2100, clipId: 'trev_call_bev_calm', txt: "Oi Bev! Come 'ave a word, love — they've clipped the wire three times on the trot!" };
        this.sayExchange([
          trevSetup,
          { who: 'bev', mood: 'cheer', holdMs: 3600, clipId: bevLine.cid, txt: bevLine.txt },
        ]);
        return;
      }
    }

    const r = String(reason || '');
    if (ch?.kind === 'board_audit' && ch.item?.score === 104 && /T18|S1/.test(r)) {
      this.unlockCast('kev');
      this.say("Hold on — with three darts on 104, T18 risks a stray S1 leaving 103 (dead!). Switch to T19 or T16 so both wire neighbours still leave a 2-dart finish!", { speaker: 'kev', mood: 'tease', holdMs: 4200, forceOpen: true, speak: false, demoId: 'kev_tip_board_audit' });
      return;
    }
    if (ch?.kind === 'bogey' && ch.item?.rem === 188 && /163/.test(r)) {
      this.unlockCast('kev');
      this.say("Mind the 25 when you’re on 188. It leaves 163, a bogey. A single 18 leaves the Big Fish, 170!", { speaker: 'kev', mood: 'tease', holdMs: 4200, forceOpen: true, speak: false, demoId: 'kev_bogey_stat' });
      return;
    }
    if (/99/.test(r) && /T17|S2|S20/.test(r)) {
      this.unlockCast('kev');
      this.say("Careful — 99 is the ONLY two-digit score you can't finish in two darts! Dodge that trap wire so you keep a 2-dart out alive!", { speaker: 'kev', mood: 'tease', holdMs: 4200, forceOpen: true, speak: false, demoId: 'kev_tip_board_audit' });
      return;
    }

    // Short, board-accurate Kev reminder ONLY once Kev has joined (Level 3+ or unlocked); kept visual-silent so audio never mismatches custom formula text!
    const kevMethodTip = this.canUseKev() ? this.getKevMethodTipForChallenge(ch) : null;
    if (kevMethodTip) {
      const isCoreMethod = ch && ['miss_rule', 'fdi_pair', 'g44', 'below60', 'sods', 'marking', 'sector_combo', 'countdown301', 'board_audit', 'tonplus', 'gauntlet170', 'bogey'].includes(ch.kind);
      if (isCoreMethod || this.missStreak >= 2) {
        const demoId = (kevMethodTip.demoId && KEV_BOARD_DEMOS[kevMethodTip.demoId])
          ? kevMethodTip.demoId
          : null;
        const actions = [];
        if (this.missStreak >= 2 && demoId && KEV_BOARD_DEMOS[demoId] && !_state().inTrial && _state().stage !== 'LEVEL_9' && !_state().kevDemoActive) {
          if (KEV_BOARD_DEMOS[demoId].practice) {
            actions.push({
              label: '🎯 Try It With Kev',
              cls: 'try-chip',
              _isKevDemo: true,
              onClick: () => { _castDeps.claimPlayerControl(); _castDeps.startKevBoardDemo(demoId, { startInPractice: true }); },
            });
          }
          actions.push({
            label: '🎬 Watch First',
            ghost: true,
            _isKevDemo: true,
            onClick: () => { _castDeps.claimPlayerControl(); _castDeps.startKevBoardDemo(demoId); },
          });
        }
        this.say(kevMethodTip.txt, { calculation: true, speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: false, demoId, actions });
        return;
      }
    }

    const m = this.pickFresh(single?'locate':'miss');
    // The live score ribbon carries the explanation. Keep the bubble
    // faithful to the recorded line when both are on screen.
    const worked = ch?.visualHintShown && (ch.treble || ch.kind === 'double_val' || ch.kind === 'treble_val');
    const displayTxt = r&&!single&&!worked ? `${m.txt} (${r})` : m.txt;
    const speakNow = this._canFireRoutineChatter(6200);
    this.say(displayTxt, { calculation: worked, speaker: 'trev', mood: 'wince', holdMs: 1200, speak: speakNow, clipId: speakNow ? m.cid : null });
  }

  onBellTimeout() {
    if(!this.onDuty)return;
    if (_state().ghostMode || _castDeps.inAssessment()) return;
    this.missStreak = (this.missStreak || 0) + 1;
    this.recent.push({ ok: false, fast: false, bell: true });
    if (this.recent.length > 6) this.recent.shift();
    if (this.maybeSuggestPace()) return;
    // The Tour clock already explains overtime. Leave the stage to
    // the caller and keep the existing pace advice and Kev method help.
    const tour=onTour(_state());
    if(tour&&_state().challenge.phase==='mark_rival')return;
    const allowMethod = _state().hintMode !== 'blind';
    if (!tour && allowMethod && this.missStreak >= 3 && this.canUseBev()) {
      this.say("Alright sweetheart, take a breath.", { speaker:'bev', mood:'cheer', holdMs:2600, speak:true, clipId:'bev_voice_scold_1' });
      return;
    }
    // The bell costs the time bonus. Keep a blind answer independent.
    const kevTip = allowMethod && this.canUseKev()
      ? this.getKevMethodTipForChallenge(_state().challenge) : null;
    if (kevTip && Math.random() < 0.65) {
      _state().challenge.usedMethodAssist = true;
      this.say(kevTip.txt, { calculation: true, speaker: 'kev', mood: 'cheer', holdMs: 3400, forceOpen: true, speak: false, demoId: kevTip.demoId || null });
      return;
    }
    if(tour)return;
    const speakNow = this._canFireRoutineChatter(6200);
    this.sayDeck('bell', { speaker: 'trev', mood: 'wince', holdMs: 1200, speak: speakNow });
  }

  onCorrect(ms, ch, { rankedUp = null, stageCleared = false } = {}) {
    if(!this.onDuty)return;
    if (_state().ghostMode) return;
    this.missStreak = 0;
    const prof = _castDeps.currentProfile();
    const targetMs = (ch?.speedMs || 3200) * prof.timerMult;
    const fast = ms <= targetMs * 0.65 && !_state().usedHint;
    this.recent.push({ ok: true, fast, bell: false });
    if (this.recent.length > 6) this.recent.shift();
    // Keep the result in the pace history without cutting off a checkout.
    if (ch?.checkoutSaying) return;

    const streak = mastery.data.streak;

    // 1. ICONIC PINT-ON-HEAD CELEBRATION! (Streak 5, 10, 15... OR Stage Cleared OR Rank Up!)
    if ((stageCleared || rankedUp || (streak >= 5 && streak % 5 === 0)) && streak!==3 && streak!==8) {
      this.sayDeck('pint', { speaker: 'trev', mood: 'pint', holdMs: 9500, forceOpen: true, speak: true });
      return;
    }

    // 2. Crown Legend Celebration on Streak 8, 12, 16...
    if (streak >= 8 && streak % 4 === 0) {
      if (streak === 8 && this.canUseBev() && Math.random() < 0.5) {
        this.say("Look at you flying now! Even me gin's rattling on the table, keep that streak rolling, love!", {
          speaker:'bev',clipId:'bev_voice_streak',mood:'hype',holdMs:5200,forceOpen:true,speak:true,
        });
      } else {
        this.sayDeck('streak8', { speaker: 'trev', mood: 'crown', holdMs: 7500, forceOpen: true, speak: true });
      }
      return;
    }

    // 3. Smart Pace Recommendation Check (Speed up when flying!)
    if (this.maybeSuggestPace()) return;

    // 4. Streak 3 Cheeky Pub Toast / Family Banter (Trev boasts FIRST -> Kev cuts in -> Bev chimes in!)
    if (streak === 3) {
      if (this.canUseBev() && this.canUseKev() && Math.random() < 0.45) {
        this.sayExchange([
          { who: 'trev', mood: 'toast', holdMs: 2800, clipId: 'streak_3b', txt: "Three in a row, mate! Starting to make me look like a proper darts coach now!" },
          { who: 'kev',  mood: 'tease', holdMs: 3200, clipId: 'kev_roast_dad_1', txt: "Actually Dad, you missed double 8 three times on Tuesday because you forgot 64 splits into T16 and D8!" },
          { who: 'bev',  mood: 'cheer', holdMs: 3200, clipId: 'bev_voice_roast_trev_2', txt: "Leave your dad alone, Kevin! Although the boy's not wrong, Trevor — you still owe me a gin and tonic from Tuesday night!" },
        ]);
      } else {
        this.sayDeck('streak3', { speaker: 'trev', mood: 'toast', holdMs: 4200, speak: true });
      }
      return;
    }

    // 5. Kev & Bev contextual Golden 44 / FDI / Board Audit / Bogey / Ton-Plus praise (throttled so pub breathes!)
    if (ch && (ch.kind === 'g44' || ch.kind === 'fdi_pair') && (streak % 2 === 1 || fast)) {
      if (!this._canFireRoutineChatter(6500)) return;
      // A rim-number question or a saved leave need not be a Golden 44 checkout.
      const chart = ch.kind === 'g44' && ch.finishedRoute && ch.finishedRoute === ch.item?.route?.join(' ');
      if (Math.random() < 0.65 || !this.canUseBev()) {
        this.sayDeck(chart ? 'kev_g44' : 'kev_praise', { mood: 'cheer', holdMs: 2800, speak: true });
      } else if (!chart) {
        this.sayDeck('bev_praise', { mood: 'cheer', holdMs: 2600, speak: true });
      } else {
        this.say("Ooh, one of Kev's Golden 44 finishes! Listen to me little boffin, love — he's got more brains in his little finger than his dad's got in his whole head!", { speaker: 'bev', mood: 'cheer', holdMs: 3200, speak: true, clipId: 'bev_voice_g44' });
      }
      return;
    }
    if (ch && ch.kind === 'board_audit') {
      if (!this._canFireRoutineChatter(6500)) return;
      this.quickRead('kev_trap_dodge', { speaker: 'kev', mood: 'cheer', holdMs: 2800, speak: true });
      return;
    }
    if (ch && ch.kind === 'bogey') {
      if (!ch.chosenCover || ch.chosenCover !== ch.item?.cover || !this._canFireRoutineChatter(6500)) return;
      this.say("Textbook maths! Cleanest route on the board, I'm putting that one straight in my notebook!", { speaker: 'kev', mood: 'proud', holdMs: 5200, speak: true, clipId: 'kev_praise_1' });
      return;
    }
    if (ch && (ch.kind === 'tonplus' || ch.kind === 'gauntlet170')) {
      if (!this._canFireRoutineChatter(6500)) return;
      if (Math.random() < 0.50) {
        this.sayDeck('kev_praise', { mood: 'proud', holdMs: 2400, speak: true });
      } else {
        this.sayDeck('tonplus', { speaker: 'trev', mood: 'cheer', holdMs: 2200, speak: true });
      }
      return;
    }

    // 6. Routine praise — paced with 7.2s cooldown so comedy & milestones land with real punch!
    if ((streak <= 2 || streak % 3 === 0) && this._canFireRoutineChatter(7200)) {
      const roll = Math.random();
      if (this.canUseKev() && fast && roll < 0.30) {
        this.sayDeck('kev_praise', { mood: 'cheer', holdMs: 2200, speak: true });
      } else if (this.canUseBev() && roll < 0.48) {
        this.sayDeck('bev_praise', { mood: 'cheer', holdMs: 2200, speak: true });
      } else {
        this.sayDeck('praise', { speaker: 'trev', mood: 'cheer', holdMs: 1400, speak: true });
      }
    }
  }

  maybeSuggestPace() {
    if(!this.onDuty)return false;
    const now = performance.now();
    if (now - this.lastPaceTipAt < 32000) return false;
    const last4 = this.recent.slice(-4);
    if (last4.length < 3) return false;

    // Skip manual pace nudges when Adaptive (Auto) is already scaling the clock seamlessly!
    if (_state().difficulty === 'adaptive') return false;
    const misses = last4.filter(x => !x.ok).length;
    const bells = last4.filter(x => x.bell).length;
    const fastHits = last4.filter(x => x.ok && x.fast).length;

    // Recommend SLOWING DOWN if hitting bells or missing 3 of last 4 on Pro / League
    if ((bells >= 2 || misses >= 3) && _state().difficulty !== 'relaxed') {
      this.lastPaceTipAt = now;
      const slower = _state().difficulty === 'pro' ? 'league' : 'relaxed';
      const slowerName = DIFFICULTY_PROFILES[slower].label;
      this.say(
        `Easy tiger, mate — no shame easing the clock back while it beds in. Fancy dropping down to ${slowerName} for a bit?`,
        {
          mood: 'wince', holdMs: 1400, forceOpen: true, speak: true, clipId: 'trev_suggest_slower',
          actions: [
            { label: `Slow Down -> ${slowerName}`, onClick: () => { _castDeps.setDifficulty(slower, true); this.say(`Smart move, mate — ${slowerName} clock's on. Take your time and build that rhythm!`, { mood: 'cheer', holdMs: 1500, clipId: 'trev_pace_slow_done' }); } },
            { label: 'Nah, I Got This', ghost: true, onClick: () => this.say("Fair play, pal — love the bottle! Let's have it then!", { mood: 'toast', holdMs: 2000, clipId: 'pace_decline_slow' }) },
          ],
        }
      );
      return true;
    }

    // Recommend SPEEDING UP if smashing 4/4 fast & clean on Relaxed / League
    if (last4.length === 4 && fastHits >= 4 && _state().difficulty !== 'pro') {
      this.lastPaceTipAt = now;
      const faster = _state().difficulty === 'relaxed' ? 'league' : 'pro';
      const fasterName = DIFFICULTY_PROFILES[faster].label;
      this.say(
        `Blimey, you're flying through these, mate! Reckon it's time to crank the clock up to ${fasterName}?`,
        {
          mood: 'toast', holdMs: 3600, forceOpen: true, speak: true, clipId: 'trev_suggest_faster',
          actions: [
            { label: `Speed Up -> ${fasterName}`, onClick: () => { _castDeps.setDifficulty(faster, true); this.say(`Yes mate! Faster pace is live — show 'em what you're made of!`, { mood: 'cheer', holdMs: 1800, clipId: 'trev_pace_fast_done' }); } },
            { label: 'Stay Here For Now', ghost: true, onClick: () => this.say("No rush, mate — lock it in nice and steady at your own pace.", { mood: 'cheer', holdMs: 1200, clipId: 'pace_decline_fast' }) },
          ],
        }
      );
      return true;
    }
    return false;
  }
}


export const trev = new CoachTrev();

function compactCoach(){
  const ui=document.body.classList;
  if(ui.contains('phone-landscape'))return !ui.contains('tut-active')&&!ui.contains('kev-demo-active')&&!ui.contains('in-clinic');
  return window.innerWidth<=780&&(ui.contains('aim-open')||ui.contains('numpad-open'));
}
