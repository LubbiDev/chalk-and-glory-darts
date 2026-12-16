/* ============================================================================
   1. 10-LEVEL PUB CAREER & CURRICULUM STAGES (Geometry & Data live in src/engine.mjs)
   ============================================================================ */
export const STAGES = [
  { id: 'CALIBRATION', chapter: 'diagnostic', short: '60s Placement', title: 'Oche Warm-Up (60s Placement Check)', tag: 'Diagnostic',
    desc: '6–10 smart shots across Levels 0–8 to pinpoint your ideal starting level and queue slow beds for spaced review.' },
  { id: 'LEVEL_0', chapter: 'basics', short: 'Level 0 · Meet the Board', title: 'Level 0 · Meet the Board (Pure Beginner)', tag: 'Skippable',
    desc: 'Learn the 4 rings (Double/Treble/25/Bull), clock-face number map & wire neighbors, plus Odd→Even Double-Out basics!' },
  { id: 'LEVEL_1', chapter: 'basics', short: 'Level 1 · Doubles', title: 'Level 1 · Doubles by Heart', tag: '1.4× Weighted',
    desc: 'Two-way Doubles recall (Hit Double ↔ Call Value) + Halving Escapes. 20–15 & neighbors appear 1.4× more often!' },
  { id: 'LEVEL_2', chapter: 'basics', short: 'Level 2 · Trebles', title: 'Level 2 · Trebles by Heart', tag: '10 Essential + All',
    desc: 'Two-way Trebles recall — 10 Essential Trebles (T10, T12–T20) first, then wire neighbors & full clock T1–T20!' },
  { id: 'LEVEL_3', chapter: 'counting', short: 'Level 3 · Croupier Adding', title: 'Level 3 · Croupier 3-Dart Adding & Mini-Chalk', tag: 'Croupier Chalk',
    desc: '2-dart anchors → 3-dart visits, cover switches & Act 3 Pub Mini-Chalk calls for Big Dave & Steady Eddie!' },
  { id: 'LEVEL_4', chapter: 'counting', short: 'Level 4 · 301 Countdown', title: 'Level 4 · 301 Bridge-to-100 & Column Chalk', tag: 'Round-Hop Flow',
    desc: 'Throw 3 darts, chalk the visit, subtract with Bridge-to-100 hops & preview live rival-column marking!' },
  { id: 'LEVEL_5', chapter: 'checkouts', short: 'Level 5 · Below-60 Setups', title: 'Level 5 · Below-60 Double Smiths (3 Pub Stamps)', tag: '3 Stamps · Single→Dbl',
    desc: 'Collect 3 Pub Stamps with Fill-the-Slate discovery: Core Formulas (D20/D16/D18) → 50 Playbook & 46/48 Safe Wedges (+ Coaster Flash) → All Doubles Cold!' },
  { id: 'LEVEL_6', chapter: 'checkouts', short: 'Level 6 · Golden 44 & FDIs', title: 'Level 6 · The Golden 44 (5 Pub Stamps & 25/30/35 FDIs)', tag: '5 Stamps · 44 Wall',
    desc: 'Earn five stamps on the board. The slate and Flash teach chart routes. Every legal two-dart checkout counts.' },
  { id: 'LEVEL_7', chapter: 'checkouts', short: 'Level 7 · 101–170 & Miss −20', title: 'Level 7 · 101–170 Bridges & Miss Rule (4 Pub Stamps)', tag: '4 Stamps · +40/+43/−20',
    desc: 'One Stamp per shortcut with Fill-the-Slate discovery: Rule 40 (+40) → Single-Miss (−20) & 90–95 → Rule 43 (+43) → Two-T19 (−14) & T18 (+ Coaster Flash)!' },
  { id: 'LEVEL_8', chapter: 'checkouts', short: 'Level 8 · Board Management', title: 'Level 8 · Board Management & 7 Bogeys (3 Pub Stamps)', tag: '3 Stamps · Bogey Blitz',
    desc: '3 Tactical Pub Stamps: Darts-in-Hand (T10 Hub) → 5-Treble Splash Audits (101–129) → 7 Bogeys 159–170 Slate + Finish-vs-Bogey Coaster Flash!' },
  { id: 'LEVEL_9', chapter: 'match', short: 'Level 9 · Match Night', title: 'Level 9 · Championship Match Night (301 / 301 DI / 501)', tag: '5 Rivals · Bo3',
    desc: 'Play 301, 301 Double In, or Championship 501 (Single Leg or Best of 3) against the 5-Rival Pub Ladder — or watch Bot vs Bot live in 3D!' },
];

export const CAREER_CHALKER_SHIFTS = Object.freeze({
  CHALKER_301: {
    id: 'CHALKER_301',
    chapter: 'counting',
    short: 'Chalker Shift I · 301',
    title: '📝 Chalker Shift I · Pub Marker Duty (301)',
    tag: '1 Leg · L1–L4 Rules',
    prereqStage: 'LEVEL_4',
    unlocksStage: 'LEVEL_5',
    game: 301,
    formatId: 'single',
    rivalAId: 'big_dave',
    rivalBId: 'steady_eddie',
    enforceFinishCalls: false,
    desc: 'Hold the chalk for 1 live 301 leg (Big Dave vs Steady Eddie)! Add visits, subtract columns & spot Busts — zero bogey penalties yet (Trev previews finishes)! Earns 1–3★ & unlocks Level 5.',
  },
  CHALKER_501: {
    id: 'CHALKER_501',
    chapter: 'checkouts',
    short: 'Chalker Shift II · 501',
    title: '📝 Chalker Shift II · League Head Marker (501)',
    tag: '1 Leg · Finishes & Bogeys',
    prereqStage: 'LEVEL_8',
    unlocksStage: 'LEVEL_9',
    game: 501,
    formatId: 'single',
    rivalAId: 'treble_hunter',
    rivalBId: 'pub_shark',
    enforceFinishCalls: true,
    desc: 'Mark 1 full League 501 leg (The Guv\'nor vs "Razor" Rita)! Full pub-league marker rules: add, subtract, Busts, 📣 CALL + FINISH! (2–170) & 7 Bogey discipline! Earns 1–3★ Head Marker badge.',
  },
});
export const CAREER_CHALKER_IDS = Object.freeze(['CHALKER_301', 'CHALKER_501']);

export const LEVEL_FLOW_ORDER = ['LEVEL_0', 'LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'];
export const PRACTICE_PIPS_NEEDED = 8;

export const LEVEL_TRIAL_TARGETS = {
  LEVEL_0: 5, // 5 board-anatomy & odd->even basics
  LEVEL_1: 5, // 5 rapid mixed doubles + halving
  LEVEL_2: 5, // 5 rapid trebles
  LEVEL_3: 5, // Beat the Caller: 5 rapid 3-dart visits
  LEVEL_4: 3, // Chalk & subtract 3 clean visits down from ~260
  LEVEL_5: 6, // 6 below-60 setups spanning all 3 Pub Stamps (core, 50/wedges & all doubles)
  LEVEL_6: 10, // 10 cold Golden 44 & 25/30/35 FDI shots spanning all 5 Pub Stamps!
  LEVEL_7: 6, // 6 Miss Rule (-20) + Ton-Plus (+40/+43/Two-T19/T18) shots spanning all 4 Pub Stamps!
  LEVEL_8: 6, // 6 Board Management (Sod's Law, Splash Audits & 7 Bogeys) shots spanning all 3 Pub Stamps!
  LEVEL_9: 1, // Complete 1 full Championship 501 leg!
};

/* ============================================================================
   2. SPACED REPETITION, DIFFICULTY PACE, PUB RANKS & MASTERY ENGINE
   ============================================================================ */
// A project site can share its origin with the original game. Give this
// edition its own save, backup, match cards and settings on that host.
// Exports remain portable. Offline and existing standalone saves keep their keys.
const projectSite = /^\/chalk-and-glory(?:-darts)?(?:-beta)?\//i.test(globalThis.location?.pathname || '');
export const playerKey = key => projectSite ? 'chalk_glory_darts.' + key : key;
export const STORAGE_KEY = playerKey('oche_light_mastery_v1');

export const DIFFICULTY_PROFILES = {
  adaptive: {
    id: 'adaptive', label: 'Adaptive (Auto)', short: 'Adaptive',
    timerMult: 1.35, hintPauseMs: 3600, masteryMult: 1.08, ghostStepSec: 1.55,
    desc: 'Fair auto-scaling clock — tightens ~6% after 3 fast clean calls, eases +15% after 2 misses',
  },
  relaxed: {
    id: 'relaxed', label: 'Relaxed', short: 'Relaxed',
    timerMult: 2.1, hintPauseMs: 5200, masteryMult: 1.45, ghostStepSec: 2.25,
    desc: '2.1× slower countdown — plenty of time to read cues & learn formulas',
  },
  league: {
    id: 'league', label: 'Pub League', short: 'League',
    timerMult: 1.25, hintPauseMs: 3400, masteryMult: 1.0, ghostStepSec: 1.55,
    desc: 'Balanced Academy training clock — builds smooth oche rhythm',
  },
  pro: {
    id: 'pro', label: 'Pro Oche', short: 'Pro',
    timerMult: 0.72, hintPauseMs: 2000, masteryMult: 0.85, ghostStepSec: 1.15,
    desc: 'Fast brass-bell match countdown — trains instant sub-2s recall',
  },
};
export const DIFFICULTY_ORDER = ['adaptive', 'relaxed', 'league', 'pro'];

export const DART_SETS = [
  // 4 Career Star Unlocks (0★ / 3★ / 9★ / 18★)
  {
    // Historic save ID. The house dart now matches the club's title artwork.
    id: 'pub_brass', name: 'Club Tungsten', starsNeeded: 0,
    desc: 'Silver tungsten with a straight ring grip and oxblood flights',
    barrelHex: 0xa2adb9, stemHex: 0x101317, flightHex: 0x7c0b1a, trimHex: 0xebbd6e, pattern: 'club',
  },
  {
    id: 'oxblood_gold', name: 'East End Gold', starsNeeded: 3,
    desc: 'Gilded championship barrels with deep burgundy-gold vanes',
    barrelHex: 0xd4aa52, stemHex: 0x2a1412, flightHex: 0x6b141a, trimHex: 0xffe494, pattern: 'stripe',
  },
  {
    id: 'black_tungsten', name: 'Alley-Cat Black Tungsten', starsNeeded: 9,
    desc: 'Black tungsten with emerald chevrons',
    barrelHex: 0x26292e, stemHex: 0x101315, flightHex: 0x196b3d, trimHex: 0xa8f0c0, pattern: 'chevron',
  },
  {
    id: 'bev_leopard', name: "Bev's Leopard-Print", starsNeeded: 18,
    desc: "Rose brass with leopard flights pinched off Bev’s best cardigan",
    barrelHex: 0xb88664, stemHex: 0x281814, flightHex: 0xd8a24a, trimHex: 0x3b2212, pattern: 'leopard',
  },
  // 5 Match Night Rival Wall Unlocks
  {
    id: 'dave_bombers', name: "Dave's Brass Bombers", unlockRivalId: 'big_dave', unlockLabel: 'Beat Big Dave',
    desc: 'Weighty brass with navy flights and gold hoops',
    barrelHex: 0xc2984b, stemHex: 0x1d2633, flightHex: 0x265685, trimHex: 0xf2cf7e, pattern: 'stripe',
  },
  {
    id: 'eddie_metro', name: "Eddie's Metro Steel", unlockRivalId: 'steady_eddie', unlockLabel: 'Beat Steady Eddie',
    desc: 'Brushed chrome with cobalt and steel chevrons',
    barrelHex: 0xb6c2cf, stemHex: 0x162235, flightHex: 0x2b6cb0, trimHex: 0xdbeeff, pattern: 'chevron',
  },
  {
    id: 'nigel_spark', name: "Nigel's Emerald Spark", unlockRivalId: 'nervy_nigel', unlockLabel: 'Beat Nervy Nigel',
    desc: 'Copper grips with emerald and amber chevrons',
    barrelHex: 0xb8763c, stemHex: 0x1e1810, flightHex: 0x1c7a52, trimHex: 0xf5c04a, pattern: 'chevron',
  },
  {
    id: 'guvnor_obsidian', name: "Guv'nor's Gilded Obsidian", unlockRivalId: 'treble_hunter', unlockLabel: "Beat The Guv'nor",
    desc: "Black tungsten in racing green and gold",
    barrelHex: 0x1f2428, stemHex: 0x121716, flightHex: 0x1b5e46, trimHex: 0xe6be5c, pattern: 'stripe',
  },
  {
    id: 'rita_pearls', name: "Rita's Razor Pearls", unlockRivalId: 'pub_shark', unlockLabel: 'Beat "Razor" Rita',
    desc: 'Pearl silver with plum and gold flights',
    barrelHex: 0xd9dce3, stemHex: 0x26142b, flightHex: 0x6b2e75, trimHex: 0xf7d788, pattern: 'chevron',
  },
];
export function getDartSetSpec(id = 'pub_brass') {
  return DART_SETS.find(s => s.id === id) || DART_SETS[0];
}

export const EXTRA_CHALLENGES = [
  {
    id: 'bobs27',
    title: "Bob's 27",
    name: "Bob's 27",
    icon: '🎯',
    subtitle: 'Doubles Survival',
    unlockStage: 'LEVEL_1',
    unlockStars: 1,
    unlockHint: 'Earn 1★ on Level 1 (Doubles) to unlock',
    desc: 'Start on 27 pts; 3 darts each at D1 → D20 → Bull. Hits add the double value, 3 misses subtract it; bust at ≤ 0.',
    unit: 'pts',
  },
  {
    id: 'catch40',
    title: 'Catch 40',
    name: 'Catch 40',
    icon: '🎯',
    subtitle: '61–100 Checkouts',
    unlockStage: 'LEVEL_6',
    unlockStars: 1,
    unlockHint: 'Earn 1★ on Level 6 (Golden 44) to unlock',
    desc: 'Check out 61 → 100 (10-target Pub Sprint) in up to 6 darts each: 3 pts (2d), 2 pts (3d), 1 pt (4–6d).',
    unit: 'pts',
  },
  {
    id: 'climb121',
    title: '121 Climb',
    name: '121 Climb',
    icon: '🔥',
    subtitle: 'Up to nine darts',
    unlockStage: 'LEVEL_7',
    unlockStars: 1,
    unlockHint: 'Earn 1★ on Level 7 (101–170 Bridges) to unlock',
    desc: 'Check out 121 in nine darts or fewer. Win to climb one point. Miss and drop one, down to 121.',
    unit: 'highest',
  },
  {
    id: 'pro_ev',
    title: 'Pro EV Masterclass',
    name: 'Pro EV Masterclass',
    icon: '📊',
    subtitle: 'Compare checkout routes',
    unlockStage: 'LEVEL_8',
    unlockStars: 1,
    unlockHint: 'Earn one star at Level 8 or 15 stars in total',
    desc: 'Pick a better opening target. Compare the estimated chances of finishing at Pub, County and Pro level.',
    unit: 'pts',
  },
];

export const PUB_RANKS = [
  { xp: 0,    title: 'Oche Rookie' },
  { xp: 100,  title: 'Chalk Apprentice' },
  // XP records time spent practising. Specialist titles also need a real pass.
  { xp: 260,  stage: 'LEVEL_0', title: 'Board Reader' },
  { xp: 520,  stage: 'LEVEL_1', title: 'Double Smith' },
  { xp: 900,  stage: 'LEVEL_2', title: 'Treble Caller' },
  { xp: 1400, stage: 'LEVEL_3', title: 'Visit Caller' },
  { xp: 2050, stage: 'LEVEL_4', title: '301 Marker' },
  { xp: 2800, stage: 'LEVEL_5', title: 'Setup Specialist' },
  { xp: 2800, stage: 'LEVEL_6', title: 'Golden 44 Caller' },
  { xp: 2800, stage: 'LEVEL_7', title: 'Ton-Plus Planner' },
  { xp: 2800, stage: 'LEVEL_8', title: 'Board Manager' },
  { xp: 2800, stage: 'LEVEL_9', title: 'Oche Legend' },
];

export const STAGE_FLOW_ORDER = LEVEL_FLOW_ORDER;

export const STAGE_BRIEFS = {
  CALIBRATION: '60s Skill Check: 6–10 smart shots across Levels 0–8 to pinpoint your true starting level.',
  LEVEL_0: 'Wide beds count once. Thin rings score double or treble.',
  LEVEL_1: 'Halve the points to find the double.',
  LEVEL_2: 'Divide the points by three to find the treble.',
  LEVEL_3: 'Count a treble three times and a single once.',
  LEVEL_4: 'Pair two darts first, then add the third.',
  LEVEL_5: 'Subtract the points you want left for the double.',
  LEVEL_6: 'Work back from a double or the centre bull.',
  LEVEL_7: 'Drop the first 1. Add 40 for T20 or 43 for T19.',
  LEVEL_8: 'Check what a miss into the single would leave.',
  LEVEL_9: 'Level 9 (Championship 501): Full Double-Out leg vs. Big Dave! Chalk & subtract every visit while Kev grades every board-management choice!',
};

export const STAGE_BRIEFING_CARDS = {
  CALIBRATION: {
    tag: 'CHALK & GLORY  /  PLACEMENT', title: '60s Skill Check',
    goal: 'Throw 6–10 darts to find your starting level.',
    html: `Throw at your usual pace. We’ll bring tricky shots back for practice.`,
  },
  LEVEL_0: {
    tag: 'LEVEL 0 · PURE BEGINNER (SKIPPABLE)', title: 'Meet the Board (Rings, Clock & Double-Out)',
    goal: 'Get comfortable with dartboard rings, where every number sits, and how a small odd single can set up a double.',
    html: `<strong>3 Beginner Acts:</strong><br/>
      &bull; <strong>Act 1 (Rings):</strong> Outer thin ring = <code>Double (2×)</code> · Inner thin ring = <code>Treble (3×)</code> · Green = <code>25</code> · Red Bull = <code>50</code>.<br/>
      &bull; <strong>Act 2 (Clock Map):</strong> Learn where <code>20, 19, 18, 16, 11 ("Quarter To"), 6 ("Quarter Past")</code> and wire neighbors live.<br/>
      &bull; <strong>Act 3 (Double-Out):</strong> Leaving <code>1</code> busts because <code>D1 (2)</code> is the smallest double — turn odd scores even first!`,
  },
  LEVEL_1: {
    tag: 'LEVEL 1 · 1.4× MATCH-WEIGHTED', title: 'Doubles Mastery (Values ↔ Board)',
    goal: 'Wire instant two-way recall for every double (D1–D20 & Bull = 50), plus inside-miss Halving Escapes.',
    html: `<strong>Game styles mixed in Level 1:</strong><br/>
      &bull; <strong>Hit the Double:</strong> Score called (e.g., <code>36</code>) &rarr; click/tap <strong>D18</strong> on the 3D board.<br/>
      &bull; <strong>Call the Value:</strong> A double lights up (e.g., <strong>D14</strong>) &rarr; call <code>28</code> on the slate.<br/>
      &bull; <strong>Halving Escape:</strong> Halve an even leave. Inside <code>D16</code>, S16 leaves D8. Inside D5, S5 leaves 5 so take S1 for D2. Inside D1, S1 busts.<br/>
      &bull; <strong>Real-Pub Odds:</strong> <code>20–15</code> &amp; their wire neighbors (<code>5, 1, 4, 10, 2, 3, 7, 8</code>) appear <strong>1.4&times;</strong> more often!<br/>
      &bull; <strong>Level Up:</strong> Fill <strong>8 Practice Pips</strong>, then pass Trev's 5-shot <strong>Pub Trial</strong> (hints off) for 1–3 Brass Stars!`,
  },
  LEVEL_2: {
    tag: 'LEVEL 2 · 1.4× MATCH-WEIGHTED', title: 'Trebles Mastery (T1–T20)',
    goal: 'Build fast (<2s) two-way recall for every treble — especially 20–15 and their stray-wire neighbors!',
    html: `<strong>High-priority trebles to lock in cold:</strong>
      <div class="briefing-grid">
        <div class="b-chip"><b>T20</b> = 60</div><div class="b-chip"><b>T19</b> = 57</div>
        <div class="b-chip"><b>T18</b> = 54</div><div class="b-chip"><b>T17</b> = 51</div>
        <div class="b-chip"><b>T16</b> = 48</div><div class="b-chip"><b>T15</b> = 45</div>
        <div class="b-chip"><b>T14</b> = 42</div><div class="b-chip"><b>T13</b> = 39</div>
        <div class="b-chip"><b>T12</b> = 36</div><div class="b-chip"><b>T10</b> = 30</div>
      </div>
      <div style="margin-top:6px"><strong>Real-Pub Odds:</strong> <code>20–15</code> plus wire neighbors (<code>T5=15, T1=3, T7=21, T3=9, T4=12, T8=24</code>) appear <strong>1.4&times;</strong> more often. Fill <strong>8 Pips</strong> &rarr; pass the 5-shot Trial!</div>`,
  },
  LEVEL_3: {
    tag: 'LEVEL 3 · CROUPIER MARKING IN 3 PARTS', title: '3-Dart Adding: Lock the Anchor Pair First, Then Count On',
    goal: 'Stop adding dart 1 + dart 2 + dart 3! First master the 2-dart Treble+Single anchors (only 2 darts), then practise 2-step Anchor → +3rd dart, then full 3-dart pub visits!',
    html: `<strong>3 Clear Parts (Zero 2-Dart vs 3-Dart Guesswork!):</strong><br/>
      &bull; <strong>Part 1 (2-Dart Anchors Only):</strong> Lock in <code>T20+S20 = 80</code> · <code>T19+S19 = 76</code> · <code>T18+S18 = 72</code> · <code>T17+S17 = 68</code> + 2&times;T pairs (<code>117 / 114 / 108 / 102</code>).<br/>
      &bull; <strong>Part 2 (Anchor &rarr; +3rd Dart):</strong> All 3 darts land — call the gold anchor pair first (<code>76</code>), then count on with dart 3 (<code>76 + S7 = 83</code>)!<br/>
      &bull; <strong>Part 3 (Full 3-Dart Visits):</strong> Single-call 3-dart totals with strays, Bull (50), 25 &amp; clear <code>MISS (0)</code> labels!`,
  },
  LEVEL_4: {
    tag: 'LEVEL 4 · 3-PART CHALKBOARD SUBTRACTION', title: '301 / 260 Bridge-to-100 Countdown',
    goal: 'Never borrow digits in your head! Learn the 3-Part Bridge-to-100 method tested step-by-step on the chalkboard, then throw & chalk at full flow speed.',
    html: `<strong>The 3-Part Chalkboard Method (Example: <code>217 &minus; 63</code>):</strong><br/>
      &bull; <strong>Part 1 (Carry-Over to 100):</strong> You scored <code>63</code> &rarr; how much is left to make <code>100</code>? <code>100 &minus; 63 = 37</code>!<br/>
      &bull; <strong>Part 2 (Drop 100 Straight Off):</strong> Start on <code>217</code> &rarr; drop <code>100</code> to get <code>117</code>!<br/>
      &bull; <strong>Part 3 (Add Carry-Over Back):</strong> Add your <code>+37</code> onto <code>117</code> &rarr; <code>117 + 37 = 154</code>! (Reverse check: <code>154 + 63 = 217</code>!)<br/>
      &bull; <strong>Scaffolded Flow:</strong> Act 1 tests each part on the Welsh chalkboard before Acts 2&ndash;3 fade to full-speed throws &amp; 1-call hops!`,
  },
  LEVEL_5: {
    tag: 'LEVEL 5 · BELOW-60 DOUBLE SMITHS', title: 'Below-60 Setups, 50 Playbook & Safe Wedges',
    goal: 'Work back from the double, check the single and practise the safe wedges on 46 and 48.',
    html: `<strong>Acts 1–2 (Setup singles &amp; safe wedges):</strong><br/>
      &bull; Subtract the value of the target double. For <code>D16</code> take off 32, for <code>D18</code> take off 36 and for <code>D20</code> take off 40. Check the single scores 1–20.<br/>
      &bull; <strong>50 Playbook &amp; Safe Wedges:</strong> <code>50 (2-3d) &rarr; T10 D10</code> · <code>46 &rarr; 10/6</code> · <code>48 &rarr; 16/8</code> · On <code>41/45/49</code>, aiming for <code>25</code> risks a bust if you hit bull.<br/>
      <strong>Act 3 (All Below-60 Cold):</strong> Full unguided Below-60 mix across every pub double (D20, D16, D18, D14, D12, D10, D8 &amp; D4) before your Pub Trial!`,
  },
  LEVEL_6: {
    tag: 'LEVEL 6 · 5 COLLECTIBLE PUB STAMPS', title: 'The Golden 44: Shrink the List → Decade Rules → 5 Red Outlaws',
    goal: 'Earn five stamps by answering without help. The slate and Flash are optional. Every legal two-dart checkout counts.',
    html: `<strong>Learn the chart routes, then try the 10-question Trial.</strong>
      <div class="briefing-grid" style="grid-template-columns:1fr">
        <div class="b-chip" style="text-align:left"><b>1 · Green quick wins and bulls</b><br>On 60 start at S20. On 80 and 100 start at T20. The chart takes <code>95, 101, 104, 107, 110</code> to bull.</div>
        <div class="b-chip" style="text-align:left"><b>2 · Rule of 25</b><br>On <code>61–69</code> put 1 before the last digit. On 70 start at T20. The rim numbers add to 25. A single in the same wedge leaves 50.</div>
        <div class="b-chip" style="text-align:left"><b>3 · Rule of 30</b><br>Pair to 30 on <code>72, 74, 75, 76, 78, 79</code>. On <code>71, 73, 77</code> the chart picks an even double.</div>
        <div class="b-chip" style="text-align:left"><b>4 · Rule of 35</b><br>Pair to 35 on <code>85, 87, 89, 90</code>. For 90 use T20 and D15. A single 20 leaves 70.</div>
        <div class="b-chip" style="text-align:left"><b>5 · Red Outlaws</b><br>Get six right, including <code>73, 81, 83, 86, 93</code>. You can also earn all five stamps by scoring <b>13/15 in Quick 15</b> or <b>38/44 in Full 44</b>.</div>
      </div>`,
  },
  LEVEL_7: {
    tag: 'LEVEL 7 · 101–170 BRIDGES & MISS RULE (−20)', title: '3-Digit Bridges (+40 / +43 / −14) & Live Single-Miss Add-Back',
    goal: 'Choose an opener that leaves a two-dart finish. If you hit the single, subtract what landed and check again.',
    html: `<strong>Act 1 (Rule of 40 + Single-Miss −20 + 90–95):</strong> Drop the 1 &amp; add <code>+40</code> for T20 (<code>147&rarr;87</code>, <code>124&rarr;64</code>), <code>−20 + add-back</code> when T19–T15 slips into the single, and on <code>90–95</code> the bull leaves 40–45 while outer 25 leaves 65–70.<br/>
      <strong>Act 2 (Rule of 43 &amp; Two-T19):</strong> T19 start? Drop the 1 &amp; add <code>+40, +3</code> (<code>126&rarr;69</code>, <code>129&rarr;72</code>)! Two T19s = <code>114</code> &rarr; subtract <code>14</code> from last two digits for your double!<br/>
      <strong>Act 3 (Full 101–170 Cold Mix):</strong> T18 starts (<code>122, 128, 108</code>) + mixed 101–170 bridges &amp; live miss-rule curveballs!`,
  },
  LEVEL_8: {
    tag: 'LEVEL 8 · BOARD MANAGEMENT & BOGEYS', title: 'Darts-in-Hand, 5-Treble Splash Audits & Bogey Warfare',
    goal: 'Make pro tactical calls BEFORE Championship 501 — track darts in hand, check the neighbours of five trebles on 101–109, and dodge all 7 bogey numbers!',
    html: `<strong>3 Tactical Matchcraft Pillars:</strong><br/>
      &bull; <strong>Darts-in-Hand (Sod's Law):</strong> With <code>1 dart</code> on <code>62, 66 or 70</code>, T10 sets up D16, D18 or D20. Drop <code>&lt;70</code> safely + bottom-wire <code>76/64</code>.<br/>
      &bull; <strong>Splash Audits (101–109):</strong> <code>107/103 &rarr; T19</code> · <code>108 &rarr; T18/T16</code> · <code>104</code> (3d) <code>&rarr; T19/T16</code> · <code>101</code> (3d) <code>&rarr; T20</code>.<br/>
      &bull; <strong>7 Bogeys (147 Snooker Break):</strong> <code>161/164/167</code> are sweet; dodge <code>159/162/163/165/166/168/169</code> via Teen Cover <code>S(10+d)</code> (<strong>On 188, 25 leaves 163. S18 leaves 170.</strong>).`,
  },
  LEVEL_9: {
    tag: 'FINAL LEVEL 9 · CHAMPIONSHIP 501', title: 'Full 501 Match + Board-Management Auditor',
    goal: 'Beat pub rival "Big Dave" from 501 to 0 (Double Out)! Throw from the oche, chalk every visit onto the 2-column pub scoreboard, and nail every live checkout route!',
    html: `<strong>How Kev Grades Your 501 Match IQ:</strong><br/>
      &bull; <strong>Live 2-Column Pub Chalkboard:</strong> Every visit gets chalked under <code>SCORED | TO GO</code> with classic chalk strike-throughs — take your time on the generous maths clock!<br/>
      &bull; <strong>Live No-Peek 25 / 30 / 35 FDIs:</strong> Nail the FDI treble on <code>61–90</code> and the score holds without peeking — solve <code>rim number + ? = 25/30/35</code> for <strong>+25 XP</strong>!<br/>
      &bull; <strong>Sod's Law Miss-Rule Checks:</strong> Slip off a checkout treble into its single? Call the remaining score live (<code>+15 XP</code>) before your next dart!<br/>
      &bull; <strong>≤189 Board-Management Audit:</strong> Kev grades Bogey Teen Covers, Splash Trap dodges (<code>129, 128, 126, 104, 101</code>), 1-dart FDI switches (<code>62–70</code>), and Double-Out finishes!`,
  },
};
