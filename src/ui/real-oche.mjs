import { boardHandoff } from '../game/board-handoff.mjs?v=183';
import { finishVisit, canFinish } from '../game/academy.mjs?v=183';
import { physicalResults } from '../game/physical.mjs?v=183';
import { modelPlan } from '../game/route-guide.mjs?v=183';
/* ============================================================================
   OCHE LIGHT — "At the Real Board" Live Oche Companion (src/ui/real-oche.mjs)
   Physical dartboard scorer, live per-dart route & miss-rule coach,
   optional mental subtraction quiz, and instant 2..189 checkout lookup.
   ============================================================================ */

import {
  FAV_DOUBLES,
  BOGEY_NUMBERS,
  IMPOSSIBLE_3D_VISITS,
  isPossible3DartVisit, isCheckoutable1Dart, isCheckoutable2Dart,
  isPossible3DartCheckout,
  bedValue, buildSubtractionChunk,
  parseBedCode,
  resolveMatchDart,
  getRealOcheAdvice,
} from '../engine.mjs?v=183';
import {
  SHORTCUT_EFFICIENCY_PCT,
  getProEvComparison,
} from '../pro-routes.mjs?v=183';

import {scoreEditor} from '../game/score-entry.mjs?v=183';

const visitKeys = scoreEditor();
const QUICK_VISITS = [26, 41, 45, 60, 81, 85, 100, 140];
const QUICK_LOOKUPS = [170, 129, 107, 99, 84, 74, 68, 50, 49, 32];
const DART_NUMS = [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

const comp = {
  open: false,
  practice: null, // Isolated one-visit exercise. Never enters the leg or its Undo stack.
  tab: 'live',          // 'live' | 'lookup'
  inputMode: 'visit',   // 'visit' | 'dart'
  startScore: 501,
  score: 501,
  visitStartScore: 501,
  visitDarts: [],       // [{ code, val }]
  dartsThrown: 0,
  totalScored: 0,
  visits: [],           // [{ before, scored, after, label, dartsCount, bust }]
  undoStack: [],        // full snapshots for clean 1-tap Undo
  ringMod: 'S',         // 'S' | 'T' | 'D'
  entryBuf: '',
  subQuizOn: false,
  pendingSub: null,     // { scored, before, expectedAfter, wrongTries }
  lookupScore: 129,
  lookupDarts: 3,
  lookupBuf: '',
  favDouble: 'D20',
  routingView: 'shortcuts', // 'shortcuts' | 'pro_ev'
  proTier: 'county',        // 'pub' | 'county' | 'pro'
  statusMsg: '',
  statusTone: 'cue',
  legWon: false,
  recorded:false,record:null,stats:null,advice:false,
  onFavDoubleChange: null,
  onClose: null,
};

let elBackdrop = null;
let elBody = null;
let elKeyBound = false;

export function snapshotRealOcheState(st) {
  return {
    // A partial visit needs the dart keypad. A pending subtraction needs
    // the totals keypad, even if the scorer switched modes before Undo.
    inputMode: st.inputMode,
    score: st.score,
    visitStartScore: st.visitStartScore,
    visitDarts: st.visitDarts.map(d => ({ ...d })),
    dartsThrown: st.dartsThrown,
    totalScored: st.totalScored,
    visits: st.visits.map(v => ({ ...v })),
    pendingSub: st.pendingSub ? { ...st.pendingSub } : null,
    legWon: st.legWon,
  };
}

export function restoreRealOcheState(st, snapshot) {
  return Object.assign(st, snapshot, { entryBuf: '' });
}

function pushUndo() {
  comp.undoStack.push(snapshotRealOcheState(comp));
  if (comp.undoStack.length > 60) comp.undoStack.shift();
}

function resetLeg(startScore = comp.startScore) {
  visitKeys.clear();
  const s = Math.max(2, Math.min(1001, Math.round(Number(startScore) || 501)));
  comp.startScore = s;
  comp.score = s;
  comp.visitStartScore = s;
  comp.visitDarts = [];
  comp.dartsThrown = 0;
  comp.totalScored = 0;
  comp.visits = [];
  comp.undoStack = [];
  comp.entryBuf = '';
  comp.pendingSub = null;
  comp.legWon = false;
  comp.recorded=false;
  comp.ringMod='S';
  comp.statusMsg = `Fresh ${s} leg chalked — step up to your real board!`;
  comp.statusTone = 'cue';
  renderCompanion();
}

function setStatus(msg, tone = 'cue') {
  comp.statusMsg = msg;
  comp.statusTone = tone;
}

function undoLastAction() {
  visitKeys.clear();
  if(comp.pendingSub){
    comp.pendingSub=null;comp.entryBuf='';
    setStatus('Visit cancelled. Enter the total again.','cue');renderCompanion();return;
  }
  if (!comp.undoStack.length) {
    setStatus('Nothing to undo yet.', 'cue');
    renderCompanion();
    return;
  }
  restoreRealOcheState(comp, comp.undoStack.pop());
  setStatus(`Undid last entry — back on ${comp.score}.`, 'ok');
  renderCompanion();
}

// Pure DOM-free Real Oche leg-state factory & reducers (tested directly in Node & used live by UI handlers!)
export function createRealOcheState(startScore = 501) {
  const s = Math.max(2, Math.min(1001, Math.round(Number(startScore) || 501)));
  return {
    startScore: s,
    score: s,
    visitStartScore: s,
    visitDarts: [],
    dartsThrown: 0,
    totalScored: 0,
    visits: [],
    inputMode: 'visit',
    entryBuf: '',
    subQuizOn: false,
    pendingSub: null,
    legWon: false,
    statusMsg: `Fresh ${s} leg chalked — step up to your real board!`,
    statusTone: 'cue',
  };
}

export function switchRealOcheInputMode(st, nextMode) {
  if (nextMode !== st.inputMode && st.visitDarts.length > 0) {
    const visitSum = st.visitDarts.reduce((s, d) => s + d.val, 0);
    st.visits.unshift({
      before: st.visitStartScore,
      scored: visitSum,
      after: st.score,
      label: st.visitDarts.map(d => d.code).join(' · '),
      dartsCount: st.visitDarts.length,
      bust: false,
    });
    st.visitStartScore = st.score;
    st.visitDarts = [];
  }
  st.inputMode = nextMode;
  st.pendingSub = null;
  st.entryBuf = '';
  return st;
}

export function finishCounts(score) {
  if (!Number.isInteger(score) || !isPossible3DartCheckout(score)) return [];
  // An earlier dart may have missed the board.
  return isCheckoutable1Dart(score) ? [1, 2, 3] : isCheckoutable2Dart(score) ? [2, 3] : [3];
}

export function stepRealOcheVisit(st, rawVal, { onBeforeMutate = null, dartsUsed = 3 } = {}) {
  if (st.legWon) {
    st.statusMsg = 'Leg finished! Tap New Leg to start another.';
    st.statusTone = 'ok';
    return { accepted: false, reason: 'leg_won' };
  }
  const val = Number.isInteger(rawVal) || (typeof rawVal === 'string' && /^[0-9]{1,3}$/.test(rawVal))
    ? Number(rawVal) : NaN;
  if (!isPossible3DartVisit(val)) {
    st.statusMsg = IMPOSSIBLE_3D_VISITS.has(val)
      ? `${val} is not a possible 3-dart visit total in darts (try 0–180 excluding 163, 166, 169, 172, 173, 175, 176, 178, 179).`
      : 'Enter a valid 3-dart visit score between 0 and 180.';
    st.statusTone = 'warn';
    return { accepted: false, reason: IMPOSSIBLE_3D_VISITS.has(val) ? 'impossible_visit' : 'out_of_range' };
  }
  const remAfter = st.score - val;
  if (remAfter === 0 && !isPossible3DartCheckout(st.score)) {
    st.statusMsg = st.score > 170
      ? `Cannot check out ${st.score} on a Double Out — the maximum 3-dart checkout is 170!`
      : `Cannot check out ${st.score} in 3 darts — ${st.score} is a Bogey Number (no Double-Out finish)!`;
    st.statusTone = 'warn';
    st.entryBuf = '';
    return { accepted: false, reason: 'impossible_checkout' };
  }
  if (dartsUsed !== 3 && (remAfter !== 0 || !finishCounts(st.score).includes(dartsUsed))) {
    return { accepted: false, reason: 'invalid_darts_used' };
  }
  if (remAfter < 0 || remAfter === 1) {
    if (onBeforeMutate) onBeforeMutate();
    st.dartsThrown += 3;
    st.visits.unshift({ before: st.score, scored: 0, after: st.score, label: `BUST (${val})`, dartsCount: 3, bust: true });
    st.entryBuf = '';
    st.statusMsg = `BUST! ${val} from ${st.score} — stays on ${st.score}.`;
    st.statusTone = 'warn';
    return { accepted: true, bust: true, won: false };
  }
  if (st.subQuizOn && remAfter > 0) {
    st.pendingSub = { scored: val, before: st.score, expectedAfter: remAfter, wrongTries: 0 };
    st.entryBuf = '';
    st.statusMsg = `Mental Chalk: ${st.score} − ${val} = ? Type what's left!`;
    st.statusTone = 'cue';
    return { accepted: true, pendingQuiz: true, bust: false, won: false };
  }
  if (onBeforeMutate) onBeforeMutate();
  const before = st.score;
  st.score = remAfter;
  st.visitStartScore = remAfter;
  st.visitDarts = [];
  st.dartsThrown += dartsUsed;
  st.totalScored += val;
  st.visits.unshift({ before, scored: val, after: remAfter, label: `${val}`, dartsCount: dartsUsed, bust: false });
  st.entryBuf = '';
  st.pendingSub = null;
  if (remAfter === 0) {
    st.legWon = true;
    st.statusMsg = `Game shot · ${before} in ${dartCount(dartsUsed)}.`;
    st.statusTone = 'ok';
    return { accepted: true, bust: false, won: true };
  }
  st.statusMsg = `Chalked ${val} → ${remAfter} left.`;
  st.statusTone = 'ok';
  return { accepted: true, bust: false, won: false };
}

export function stepRealOcheSingleDart(st, code, { onBeforeMutate = null } = {}) {
  if (st.legWon) {
    st.statusMsg = 'Leg finished! Tap New Leg to start another.';
    st.statusTone = 'ok';
    return { accepted: false, reason: 'leg_won' };
  }
  if (typeof code !== 'string' || !/^(?:MISS|BULL|25|[SDT](?:[1-9]|1[0-9]|20))$/.test(code)) {
    st.statusMsg = 'Choose a single, double, treble, outer 25, bull or miss.';
    st.statusTone = 'warn';
    return { accepted: false, reason: 'invalid_bed' };
  }
  if (onBeforeMutate) onBeforeMutate();
  const bed = parseBedCode(code);
  if (st.visitDarts.length === 0) {
    st.visitStartScore = st.score;
  }
  const beforeVisit = st.visitStartScore;
  const res = resolveMatchDart(st.score, bed, { doubleIn: false, isIn: true, visitStartScore: beforeVisit });
  st.dartsThrown += 1;

  if (res.bust) {
    const dartsUsed = st.visitDarts.length + 1;
    const priorVisitScored = st.visitDarts.reduce((s, d) => s + d.val, 0);
    st.totalScored = Math.max(0, st.totalScored - priorVisitScored);
    st.score = beforeVisit;
    st.visits.unshift({
      before: beforeVisit,
      scored: 0,
      after: beforeVisit,
      label: `${[...st.visitDarts.map(d => d.code), bed.code].join(' ')} BUST`,
      dartsCount: dartsUsed,
      bust: true,
    });
    st.visitDarts = [];
    st.statusMsg = `BUST on ${bed.code}! Score returns to ${beforeVisit}.`;
    st.statusTone = 'warn';
    return { accepted: true, bust: true, won: false };
  }

  st.score = res.newScore;
  st.totalScored += bed.value;
  st.visitDarts.push({ code: bed.code, val: bed.value });

  if (res.doubledOut) {
    const visitSum = st.visitDarts.reduce((s, d) => s + d.val, 0);
    st.visits.unshift({
      before: beforeVisit,
      scored: visitSum,
      after: 0,
      label: st.visitDarts.map(d => d.code).join(' · '),
      codes:st.visitDarts.map(d=>d.code),
      dartsCount: st.visitDarts.length,
      bust: false,
    });
    st.visitDarts = [];
    st.legWon = true;
    st.statusMsg = `Game shot on ${bed.code} · ${beforeVisit} in ${dartCount(st.visits[0].dartsCount)}.`;
    st.statusTone = 'ok';
    return { accepted: true, bust: false, won: true };
  }

  if (st.visitDarts.length >= 3) {
    const visitSum = st.visitDarts.reduce((s, d) => s + d.val, 0);
    st.visits.unshift({
      before: beforeVisit,
      scored: visitSum,
      after: st.score,
      label: `${st.visitDarts.map(d => d.code).join(' · ')} (${visitSum})`,
      codes:st.visitDarts.map(d=>d.code),
      dartsCount: 3,
      bust: false,
    });
    st.visitDarts = [];
    st.visitStartScore = st.score;
    st.statusMsg = `Visit complete: ${visitSum} → ${st.score} left!`;
    st.statusTone = 'ok';
  } else {
    const left = 3 - st.visitDarts.length;
    st.statusMsg = `${bed.code} (${bed.value}) → ${st.score} left · ${left} dart${left === 1 ? '' : 's'} in hand!`;
    st.statusTone = 'ok';
  }
  return { accepted: true, bust: false, won: false };
}

function applyVisitScore(rawVal, dartsUsed) {
  if (!dartsUsed && !comp.legWon && rawVal === comp.score && finishCounts(rawVal).length > 1) {
    const chooser = document.createElement('dialog');
    chooser.className = 'finish-count';
    chooser.setAttribute('aria-label', 'Darts used on the final visit');
    chooser.innerHTML = `<small>GAME SHOT · ${rawVal}</small><h2>How many darts this visit?</h2>
      <p>Count misses too. If the last dart wasn’t a double or bull, go back and enter 0 for a bust.</p>
      <form method="dialog">${finishCounts(rawVal).map(n => `<button value="${n}">${n} dart${n === 1 ? '' : 's'}</button>`).join('')}<button value="">Back</button></form>`;
    chooser.onclose = () => {
      chooser.remove();
      if (chooser.returnValue) applyVisitScore(rawVal, Number(chooser.returnValue));
    };
    document.body.append(chooser);
    chooser.showModal();
    return;
  }
  visitKeys.clear();
  stepRealOcheVisit(comp, rawVal, { onBeforeMutate: pushUndo, dartsUsed });
  renderCompanion();
}

function commitVisitTotal(val, remAfter) {
  pushUndo();
  const before = comp.score;
  comp.score = remAfter;
  comp.visitStartScore = remAfter;
  comp.visitDarts = [];
  comp.dartsThrown += 3;
  comp.totalScored += val;
  comp.visits.unshift({ before, scored: val, after: remAfter, label: `${val}`, dartsCount: 3, bust: false,clean:comp.pendingSub?.wrongTries===0 });
  comp.entryBuf = '';
  comp.pendingSub = null;
  if (remAfter === 0) {
    comp.legWon = true;
    const avg = comp.dartsThrown ? ((comp.totalScored / comp.dartsThrown) * 3).toFixed(1) : '0.0';
    setStatus(`🎯 GAME SHOT! Checked out ${before} in ${comp.dartsThrown} dart${comp.dartsThrown===1?'':'s'} (${avg} avg)!`, 'ok');
  } else {
    setStatus(`Chalked ${val} → ${remAfter} left.`, 'ok');
  }
  renderCompanion();
}

// Visit entry and the mental-chalk quiz share one keypad. A visit is capped
// at 180. In the quiz it is the *change* that is capped. Checkout lookup
// and custom starting scores have their own keypads and limits.
function showVisitEntry(){
  const bar=elBody.querySelector('.roc-entry-bar');
  if(!bar)return;
  const quiz=comp.pendingSub;
  const warning=visitKeys.warning;
  const lab=bar.querySelector('.roc-entry-lbl');
  lab.textContent=warning||(quiz?`WHAT’S LEFT (${quiz.before} − ${quiz.scored})?`:'VISIT SCORE · BUST = 0');
  bar.toggleAttribute('data-refused',!!warning);
  bar.querySelector('[data-rocsubmit]').disabled=!!warning;
  bar.querySelector('#roc-entry-num').textContent=comp.entryBuf||'0';
}
function typeVisitKey(k){
  if(k==='CLR'){visitKeys.clear();comp.entryBuf='';}
  else comp.entryBuf=visitKeys.edit(comp.entryBuf,k,comp.pendingSub?.before??null);
  showVisitEntry();
}
function chalkEntry(){
  // Never chalk the prefix of a rejected score, even via a hardware key.
  const text=comp.entryBuf||(comp.pendingSub?'':'0');
  if(!visitKeys.ready(text,comp.pendingSub?.before??null)){showVisitEntry();return;}
  if(comp.pendingSub)submitSubQuizAnswer();
  else applyVisitScore(Number(text));
}

function submitSubQuizAnswer() {
  if (!comp.pendingSub) return;
  const guess = parseInt(comp.entryBuf, 10);
  if (!Number.isFinite(guess)) return;
  if (guess === comp.pendingSub.expectedAfter) {
    const { scored, expectedAfter } = comp.pendingSub;
    commitVisitTotal(scored, expectedAfter);
    setStatus(`Spot on! ${comp.visits[0].before} − ${scored} = ${expectedAfter}!`, 'ok');
    renderCompanion();
  } else {
    const q = comp.pendingSub;
    q.wrongTries++;
    comp.entryBuf = '';
    const step = buildSubtractionChunk(q.before, q.scored);
    const hint = step.canHop && step.adjustVal
      ? `${q.before} − ${step.hopChunk} = ${step.hopMid}. Now ${step.adjustVal > 0 ? 'add' : 'subtract'} ${Math.abs(step.adjustVal)}.`
      : `Try again. What plus ${q.scored} makes ${q.before}?`;
    setStatus(q.wrongTries < 3 ? hint :
      `${q.before} − ${q.scored} = ${q.expectedAfter}. Enter ${q.expectedAfter} to carry on.`, 'warn');
    renderCompanion();
  }
}

function applySingleDart(code) {
  stepRealOcheSingleDart(comp, code, { onBeforeMutate: pushUndo });
  renderCompanion();
}

const dartCount = n => n + (n === 1 ? ' dart' : ' darts');
function bedName(bed){
  if (bed === 'BULL') return 'Inner bull';
  if (bed === '25') return 'Outer bull';
  return ({S:'Single ',D:'Double ',T:'Treble '})[bed[0]] + bed.slice(1);
}
function plainRoute(score, beds){
  const [first, second, last] = beds;
  const rem = score - bedValue(first);
  if (!rem) return `${bedName(first)} scores ${score} and wins the leg.`;
  if (!second) return `${bedName(first)} leaves ${rem}${canFinish(rem,1) ? ' for ' + (rem === 50 ? 'the bull' : 'D' + rem/2) : ''}.`;
  const after = rem - bedValue(second);
  if(last) {
    const leave=after-bedValue(last);
    return leave ? `${first} and ${second} leave ${after}. ${last} leaves ${leave}.` :
      `${bedName(first)} leaves ${rem}. ${second} leaves ${after}.`;
  }
  return `${bedName(first)} leaves ${rem}. ${bedName(second)} ${after ? 'leaves ' + after : 'finishes it'}.`;
}
function routePills(route){
  const pills=route.map(b=>`<span class="roc-bed-pill ${b.startsWith('D') || b === 'BULL' ? 'dbl' : b.startsWith('T') ? 'trp' : 'sng'}">${b}</span>`);
  return pills.join('<span class="roc-arrow">→</span>');
}

function renderAdviceCard(advice, { hideRoute = false } = {}) {
  if (hideRoute) {
    return `
      <div class="roc-advice-card quiz-masked">
        <div class="roc-adv-top">
          <span class="roc-badge">🧠 MENTAL SUBTRACTION QUIZ</span>
        </div>
        <div class="roc-adv-headline">${comp.pendingSub.before} − ${comp.pendingSub.scored} = ?</div>
        <div class="roc-adv-cue">Chalk the remaining score on the keypad below to reveal your pro route!</div>
      </div>
    `;
  }
  const ev = getProEvComparison(advice.score, advice.dartsLeft, comp.proTier, advice.route[0]);
  const plan = comp.routingView==='pro_ev' && ev?.isUpgrade && modelPlan(ev.upgradeCard);
  const route = plan ? plan.beds : advice.route;
  const pills = route.length ? routePills(route) : `<span class="roc-adv-headline">${advice.headline}</span>`;
  const altsHtml = advice.alts && advice.alts.length
    ? `<div class="roc-alts"><strong>Alt:</strong> ${advice.alts.slice(0, 2).map(a => a.join(' → ')).join(' &nbsp;·&nbsp; ')}</div>`
    : '';
  const fdiHtml = advice.fdiRule
    ? `<div class="roc-fdi-strip">🟡 <strong>${advice.fdiRule.decade} Rule of ${advice.fdiRule.sum}:</strong> ${advice.fdiRule.tNum} (T${advice.fdiRule.tNum}) + ${advice.fdiRule.dNum} (D${advice.fdiRule.dNum}) = ${advice.fdiRule.sum}</div>`
    : '';
  const missHtml = advice.missRecovery
    ? `<div class="roc-miss-strip"><strong>Miss Rule:</strong> ${advice.missRecovery}</div>`
    : '';
  const trapHtml = advice.trapWarning
    ? `<div class="roc-trap-strip">⚠️ ${advice.trapWarning}</div>`
    : '';

  // A model compares two routes. This is not a personal win probability.
  let evHtml = '';
  if (ev) {
    const eff = SHORTCUT_EFFICIENCY_PCT[ev.tier] || 96.5;
    const metricLbl = ev.metric === 'nextVisitOut' ? 'Next-Visit Out' : 'This-Visit Out';
    if (ev.isUpgrade && ev.upgradeCard) {
      const u = ev.upgradeCard;
      const showProHero = comp.routingView === 'pro_ev';
      evHtml = `
        <div class="roc-ev-strip${showProHero ? ' pro-active' : ''}">
          <div class="roc-ev-head">
            <span>📊 <strong>PRO EV (${ev.tierLabel})</strong> · ${u.principle}</span>
            <span class="roc-ev-delta">+${ev.gainPp.toFixed(1)} pp</span>
          </div>
          <div class="roc-ev-bars">
            <div><span class="roc-ev-lbl">⚡ Shortcut (${u.shortcutRoute}):</span> <strong>${ev.shortcutPct.toFixed(1)}%</strong></div>
            <div><span class="roc-ev-lbl">📊 Model pick (${u.proRoute}):</span> <strong class="ev-win">${ev.optimalPct.toFixed(1)}%</strong> <span class="roc-ev-sub">(${metricLbl})</span></div>
          </div>
          <div class="roc-ev-why"><b>Why the shortcut is simpler</b> ${u.whyShortcutEasier}</div>
          <div class="roc-ev-why"><b>Why the model prefers it</b> ${u.whyProHigherEv}</div>
        </div>
      `;
    } else {
      evHtml = `
        <div class="roc-ev-strip parity">
          <div class="roc-ev-head">
            <span>📊 <strong>${ev.tierLabel} Stats</strong> · ${metricLbl}: <strong>${ev.optimalPct.toFixed(1)}%</strong> · Avg Visits: <strong>${ev.vTurns.toFixed(2)}</strong></span>
            <span class="roc-ev-tag">Model estimate · shortcuts average ${eff}% of best</span>
          </div>
        </div>
      `;
    }
  }

  if (plan) {
    return `<div class="roc-advice-card cat-${advice.category}">
      <div class="roc-adv-top">
        <span class="roc-badge">Pro EV · ${ev.tierLabel}</span>
        <span class="roc-darts-tag">${ev.dartsLeft} darts</span>
      </div>
      <div class="roc-route-row">${pills}</div>
      <div class="roc-miss-strip">${plan.cover}</div>
      <div class="roc-ev-strip pro-active">
        <div class="roc-ev-head"><b>Estimated finish this visit</b><strong class="roc-ev-delta">+${ev.gainPp.toFixed(1)} pp</strong></div>
        <div class="roc-ev-bars"><div>Shortcut · ${ev.upgradeCard.shortcutBed} <strong>${ev.shortcutPct.toFixed(1)}%</strong></div>
        <div>Pro EV · ${ev.upgradeCard.proBed} <strong class="ev-win">${ev.optimalPct.toFixed(1)}%</strong></div></div>
        <div class="roc-ev-why">${ev.upgradeCard.whyProHigherEv}</div>
      </div>
    </div>`;
  }
  return `
    <div class="roc-advice-card cat-${advice.category}">
      <div class="roc-adv-top">
        <span class="roc-badge">${advice.badge}</span>
        <span class="roc-darts-tag">${advice.dartsLeft} dart${advice.dartsLeft === 1 ? '' : 's'} · Fav ${advice.favDouble}</span>
      </div>
      <div class="roc-route-row">${pills}</div>
      <div class="roc-adv-cue">${route.length ? plainRoute(advice.score, route) : advice.cue}</div>
      <details class="roc-notes"><summary>${missHtml ? 'If you miss · more routes' : 'Why this route?'}</summary>
        ${missHtml}
        ${altsHtml}
        <div class="roc-adv-cue">${advice.cue}</div>
        ${fdiHtml}
        ${trapHtml}
        ${evHtml}
      </details>
    </div>
  `;
}

function dartPad(ring, hits, count=3){
  return `
  <div class="roc-dart-visit-bar">
    <div class="seg-group">
      <button type="button" class="seg-btn ${ring === 'S' ? 'active' : ''}" data-rocring="S">Single (S)</button>
      <button type="button" class="seg-btn ${ring === 'T' ? 'active' : ''}" data-rocring="T">Treble (T)</button>
      <button type="button" class="seg-btn ${ring === 'D' ? 'active' : ''}" data-rocring="D">Double (D)</button>
    </div>
    <div class="roc-cur-darts">
      ${Array.from({length:count},(_,i) => {
        const d = hits[i];
        return `<span class="roc-dart-slot ${d ? 'filled' : ''}">${d ? `${d} (${bedValue(d)})` : `Dart ${i + 1}`}</span>`;
      }).join('')}
    </div>
  </div>
  <div class="roc-dart-grid">
    ${DART_NUMS.map(n => {
      const code = `${ring}${n}`;
      return `<button type="button" class="roc-dart-btn mod-${ring.toLowerCase()}" data-rocdart="${code}">${code}</button>`;
    }).join('')}
  </div>
  <div class="roc-bull-row">
    <button type="button" class="roc-dart-btn bull-25" data-rocdart="25">25 (Outer)</button>
    <button type="button" class="roc-dart-btn bull-50" data-rocdart="BULL">BULL (50)</button>
    <button type="button" class="roc-dart-btn miss-0" data-rocdart="MISS">MISS (0)</button>
  </div>
  `;
}

// A real-board attempt shares the Academy's visit and bust arithmetic.
// Once the player deviates, recompute advice from the actual score in hand.
export function boardPractice(start, count, hits, favDouble='D20', tier=null){
  function plan(score, darts){
    const advice=getRealOcheAdvice(score, darts, favDouble);
    const ev=tier && getProEvComparison(score, darts, tier, advice.route[0]);
    return (ev?.isUpgrade && modelPlan(ev.upgradeCard))?.beds || advice.route;
  }
  const opening=plan(start,count);
  const result=finishVisit([start,count],opening,hits);
  if(result.bust || result.won)return result;
  const onLine=hits.length<opening.length && hits.every((b,i)=>b===opening[i]);
  result.route=onLine ? opening.slice(hits.length) : plan(result.rem, result.left || 3);
  return result;
}

function startPractice(start, count){
  comp.practice={start,count,hits:[],ring:'S',attempt:1,wins:0,scroll:elBody.scrollTop};
  renderCompanion();
  elBody.scrollTop=0;
}
function leavePractice(){
  const {scroll}=comp.practice;
  comp.practice=null;
  renderCompanion();
  elBody.scrollTop=scroll;
  elBody.querySelector('[data-roctry]')?.focus({preventScroll:true});
}
function practiceView(){
  const {start,count,hits,ring,attempt,wins}=comp.practice;
  const v=boardPractice(start,count,hits,comp.favDouble,comp.routingView==='pro_ev'?comp.proTier:null);
  const last=hits.at(-1);
  const hit=last ? bedValue(last) : 0;
  const delta=last ? `${v.rem+hit} − ${hit} = ${v.rem}` : '';
  const reason=v.raw===0 ? 'Finish on a double or the inner bull.' : v.raw===1 ? 'You can’t finish on one.' : 'That went over.';
  const label=v.bust?'Bust':v.won?'Game shot':v.done?'Visit complete':dartCount(v.left)+' left';
  const cue=v.bust ? `${last} scored ${hit}. ${reason}` :
    v.won ? `${start} in ${dartCount(hits.length)}. ${bedName(last)} scores ${hit}.` :
    v.done ? `You scored ${start-v.rem}. ${v.rem} left.` :
    hits.length ? `${last} · ${delta}` : 'Throw, then tap where it landed.';
  const headline=v.done?'Next visit':v.setup?'Set up the next visit':'Route to finish';
  const result=v.won ? 'Finished in '+dartCount(hits.length) : v.bust ? 'Visit scores zero' :
    canFinish(v.rem,1) ? (v.rem===50?'Bull left':'Double ready') : v.rem+' left';
  return `<section class="roc-session roc-run">
    <div class="roc-run-head"><strong>Practice from ${start}<small>Separate from your leg</small></strong>
      <button class="dqa-btn" data-rocback>Back to ${comp.tab==='lookup'?'lookup':'leg'}</button></div>
    <div class="roc-slate-hero">
      <div><div class="roc-kicker">${label}</div><div class="roc-big-score">${v.rem}</div></div>
      <div class="roc-slate-stats">
        <div><span>Attempt</span><strong>${attempt}</strong></div>
        ${canFinish(start,count) ? `<div><span>Finishes</span><strong>${wins+(v.won?1:0)}</strong></div>` : ''}
        <div class="roc-slate-btns"><button class="dqa-btn" data-rocremove ${hits.length?'':'disabled'}>Undo</button></div>
      </div>
    </div>
    <div role="status" class="roc-status tone-${v.bust?'warn':v.won?'ok':'cue'}">${cue}</div>
    ${v.route ? `<div class="roc-advice-card">
      <div class="roc-kicker">${headline}</div>
      <div class="roc-route-row">${routePills(v.route)}</div>
      <div class="roc-adv-cue">${plainRoute(v.rem,v.route)}</div>
    </div>` : ''}
  </section>
  <section class="roc-input">${v.done ? `<div class="roc-final">
    <small>Your darts from ${start}</small>
    <div class="roc-route-row">${routePills(hits)}</div>
    <h2>${result}</h2>
    <div><button class="roc-submit-btn" data-rocretry="${v.won?1:0}">Try ${start} again</button></div>
  </div>` : dartPad(ring, hits, count)}</section>`;
}

function finalCard(){
  const s=comp.stats;
  const finish=comp.visits[0];
  const missed=comp.visits.slice(1).find(v=>canFinish(v.before,3));
  const calls=comp.visits.filter(v=>typeof v.clean==='boolean');
  const retry=calls.find(v=>!v.clean);
  const totals=s?.legs ? `<p class="roc-record">${s.legs} saved · ${(s.points*3/s.darts).toFixed(1)} average · ${s.best} best finish${s.calls?' · '+s.clean+'/'+s.calls+' clean calls':''}</p>`:'';
  return `<div class="roc-final">
    <small>${comp.startScore} double out · ${dartCount(comp.dartsThrown)}</small>
    <h2>${finish.before} checkout · ${dartCount(finish.dartsCount)}</h2>
    ${finish.codes ? `<div class="roc-route-row">${routePills(finish.codes)}</div>` : ''}
    ${calls.length ? `<p>First try · ${calls.filter(v=>v.clean).length}/${calls.length} calls${retry ? `<br>Corrected · ${retry.before} − ${retry.scored} = ${retry.after}` : ''}</p>` : ''}
    ${totals}
    ${comp.recorded?'<p>Leg saved. Any trophies are marked Real board.</p>':
      '<p>Check your visits before saving. Saving locks the leg. Bed-specific trophies need dart-by-dart entry.</p>'}
    <div>${comp.recorded||!comp.record?'':'<button data-rocsave class="roc-submit-btn">Save leg</button>'}
    <button class="dqa-btn" data-rocnext>New leg</button></div>
    <button class="dqa-btn roc-revisit" data-roctry="${(missed||finish).before}" data-count="${missed ? 3 : finish.dartsCount}">${missed ? 'Retry ' + missed.before + ' · 3 darts' : 'Practise ' + finish.before + ' · ' + dartCount(finish.dartsCount)}</button>
  </div>`;
}
function renderCompanion() {
  if (!elBody) return;
  const dartsLeftInVisit = comp.inputMode === 'dart' ? Math.max(1, 3 - comp.visitDarts.length) : 3;
  const avg3 = comp.dartsThrown > 0 ? ((comp.totalScored / comp.dartsThrown) * 3).toFixed(1) : '—';

  const favBtns = FAV_DOUBLES.map(d =>
    `<button type="button" class="seg-btn ${comp.favDouble === d ? 'active' : ''}" data-rocfav="${d}">${d}</button>`
  ).join('');
  const tierBtns = ['pub', 'county', 'pro'].map(tid =>
    `<button type="button" class="seg-btn ${comp.proTier === tid ? 'active' : ''}" data-rocprotier="${tid}">${tid === 'pub' ? 'Pub' : tid === 'county' ? 'County' : 'Pro'}</button>`
  ).join('');
  const routingBtns = `
    <div class="roc-ev-bar">
      <div class="seg-group">
        <button type="button" class="seg-btn ${comp.routingView === 'shortcuts' ? 'active' : ''}" data-rocrouting="shortcuts">⚡ Shortcuts</button>
        <button type="button" class="seg-btn ${comp.routingView === 'pro_ev' ? 'active' : ''}" data-rocrouting="pro_ev">📊 Pro EV</button>
      </div>
      <div class="seg-group" title="Estimated checkout chance by skill level">${tierBtns}</div>
    </div>
  `;

  if (comp.practice) {
    elBody.innerHTML=practiceView();
  } else if (comp.tab === 'lookup') {
    const score=Number(comp.lookupBuf || comp.lookupScore);
    const advice=score>=2 && score<=501 && getRealOcheAdvice(score, comp.lookupDarts, comp.favDouble);
    elBody.innerHTML = `
      <div class="roc-session roc-lookup">
      <div class="roc-controls-bar">
        <div class="seg-group">
          ${[3, 2, 1].map(n => `<button type="button" class="seg-btn ${comp.lookupDarts === n ? 'active' : ''}" data-rocldarts="${n}">${dartCount(n)}</button>`).join('')}
        </div>
        <div class="seg-group">${favBtns}</div>
      </div>
      <div class="roc-lookup-score-bar">
        <div>
          <div class="roc-kicker">ROUTE LOOKUP (2–501)</div>
          <div class="roc-big-score">${comp.lookupBuf || comp.lookupScore}</div>
        </div>
        ${advice ? `<button class="roc-submit-btn" data-roctry="${score}" data-count="${comp.lookupDarts}">Practise ${score} · ${dartCount(comp.lookupDarts)}</button>` :
          '<span role="status">Enter 2 to 501.</span>'}
      </div>
      ${advice ? renderAdviceCard(advice) : `<div class="roc-reading">
        <span class="roc-kicker">Reading a route</span>
        <strong>S = single · T = treble · D = double</strong>
        <span>Choose a score and your darts in hand. Finish on a double or the inner bull.</span>
      </div>`}
      </div>

      <div class="roc-input roc-lookup-pad">
      <div class="roc-quick-chips">
        ${QUICK_LOOKUPS.map(s => `<button type="button" class="roc-chip ${score === s ? 'active' : ''}" data-rocljump="${s}">${s}</button>`).join('')}
      </div>
      <div class="roc-numpad">
        ${['7','8','9','4','5','6','1','2','3','CLR','0','⌫'].map(k =>
          `<button type="button" class="roc-np-key ${k === 'CLR' || k === '⌫' ? 'util' : ''}" data-roclkey="${k}">${k}</button>`
        ).join('')}
      </div>
      ${routingBtns}
      </div>
    `;
  } else {
    const advice = getRealOcheAdvice(comp.score, dartsLeftInVisit, comp.favDouble);
    const recentHtml = comp.visits.slice(0, comp.legWon?comp.visits.length:4).map(v =>
      `<span class="roc-hist-pill ${v.bust ? 'bust' : ''}">${v.before} → ${v.after} <em>(${v.label})</em></span>`
    ).join('');

    const inputHtml = comp.inputMode === 'visit'
      ? `
        <div class="roc-entry-bar">
          <div class="roc-entry-val ${comp.pendingSub ? 'quiz' : ''}">
            <span class="roc-entry-lbl" role="status" aria-atomic="true"></span>
            <strong id="roc-entry-num">${comp.entryBuf || '0'}</strong>
          </div>
          <button type="button" class="roc-submit-btn" data-rocsubmit="1">${comp.pendingSub ? 'Check ✓' : 'Chalk ✓'}</button>
        </div>
        ${!comp.pendingSub ? `
          <div class="roc-presets">
            ${QUICK_VISITS.map(v => `<button type="button" class="roc-chip" data-rocpreset="${v}">${v}</button>`).join('')}
          </div>
        ` : ''}
        <div class="roc-numpad">
          ${['7','8','9','4','5','6','1','2','3','CLR','0','⌫'].map(k =>
            `<button type="button" class="roc-np-key ${k === 'CLR' || k === '⌫' ? 'util' : ''}" data-rockey="${k}">${k}</button>`
          ).join('')}
        </div>
      `
      : `
        ${dartPad(comp.ringMod, comp.visitDarts.map(d => d.code))}
      `;

    elBody.innerHTML = `
      <div class="roc-session">
      <div class="roc-controls-bar">
        <div class="seg-group" aria-label="New leg from score">
          ${[501, 301, 170].map(s => `<button type="button" class="seg-btn ${comp.startScore === s ? 'active' : ''}" data-rocstart="${s}">${s}</button>`).join('')}
          <button type="button" class="seg-btn" data-roccustom="1">Custom</button>
        </div>
        <div class="seg-group" aria-label="Preferred double">${favBtns}</div>
      </div>

      <div class="roc-slate-hero">
        <div class="roc-slate-left">
          <div class="roc-kicker">${comp.legWon ? 'GAME SHOT!' : `${comp.startScore} · TO GO`}</div>
          <div class="roc-big-score" id="roc-live-score">${comp.pendingSub ? '???' : comp.score}</div>
        </div>
        <div class="roc-slate-stats">
          <div><span>Darts</span><strong>${comp.dartsThrown}</strong></div>
          <div><span>3-dart avg</span><strong>${avg3}</strong></div>
          <div class="roc-slate-btns">
            <button type="button" class="dqa-btn" data-rocundo="1" ${comp.undoStack.length||comp.pendingSub ? '' : 'disabled'}>Undo</button>
            <button type="button" class="dqa-btn" data-rocreset="1">New</button>
          </div>
        </div>
      </div>

      ${comp.statusMsg ? `<div role="status" class="roc-status tone-${comp.statusTone}">${comp.statusMsg}</div>` : ''}
      ${comp.legWon||comp.pendingSub?'':`
        <details class="roc-coach" ${comp.advice?'open':''}>
          <summary>${dartsLeftInVisit} dart${dartsLeftInVisit===1?'':'s'} left · Route advice</summary>
          ${comp.score<=189 ? routingBtns : ''}
          ${renderAdviceCard(advice)}
        </details>`}
      ${recentHtml ? `<div class="roc-history">${recentHtml}</div>` : ''}
      </div>
      <div class="roc-input">
      ${comp.legWon?finalCard():`
      <div class="roc-mode-row">
        <div class="seg-group">
          <button type="button" class="seg-btn ${comp.inputMode === 'visit' ? 'active' : ''}" data-rocinput="visit">Visit</button>
          <button type="button" class="seg-btn ${comp.inputMode === 'dart' ? 'active' : ''}" data-rocinput="dart">Dart by dart</button>
        </div>
        ${comp.inputMode === 'visit' ? `
          <button type="button" class="dqa-btn ${comp.subQuizOn ? 'on' : ''}" data-rocsubquiz="1" title="Hide the new score until you subtract it mentally!">Mental chalk ${comp.subQuizOn ? 'on' : 'off'}</button>
        ` : ''}
      </div>

      ${inputHtml}`}
      </div>
    `;
  }

  elBody.classList.add('roc-live');
  // Sync top-level tab active state
  elBackdrop.querySelectorAll('[data-roctab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.roctab === comp.tab);
  });

  bindBodyHandlers();
  showVisitEntry();
}

function chooseOpeningScore(){
  const pad=document.createElement('dialog');
  pad.className='finish-count roc-start';
  pad.setAttribute('aria-labelledby','roc-start-title');
  pad.innerHTML=`<section>
    <small>Real board · Double out</small><h2 id="roc-start-title">Start score</h2>
    <output aria-label="Start score">—</output>
    <p role="status"></p>
    <button type="button" data-start="back">Cancel</button>
  </section>
  <div>${[7,8,9,4,5,6,1,2,3,'⌫',0,'Start'].map(key=>
    `<button type="button" data-start="${key}"${key==='⌫'?' aria-label="Delete last digit"':''}>${key}</button>`).join('')}</div>`;
  const go=pad.querySelector('[data-start=Start]');
  const dirty=!comp.recorded&&(comp.dartsThrown||comp.pendingSub||comp.entryBuf);
  let score='';
  function update(){
    const valid=Number(score)>=2&&Number(score)<=1001;
    pad.querySelector('output').textContent=score||'—';
    pad.querySelector('p').textContent=!score||!valid?'Choose 2 to 1001.':
      dirty?'Starting replaces the current leg.':'Finish on a double or bull.';
    go.disabled=!valid;
  }
  function action(key){
    if(key==='back')return pad.close();
    if(key==='Start'){
      if(!go.disabled)pad.close(score);
      return;
    }
    if(key==='⌫')score=score.slice(0,-1);
    else if(/^\d$/.test(key)&&score.length<4)score=String(Number(score+key));
    update();
  }
  pad.addEventListener('click',e=>{
    const key=e.target.closest('button')?.dataset.start;
    if(key&&e.detail)pad.focus({preventScroll:true});
    if(key)action(key);
  });
  pad.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const key=e.key;
    if(key==='Enter'&&e.target.matches('button:focus-visible')&&!e.repeat)return;
    if(!/^\d$|^Backspace$|^Enter$|^Escape$/.test(key))return;
    e.preventDefault();e.stopPropagation();
    if(e.repeat)return;
    pad.focus({preventScroll:true});
    action(key==='Enter'?'Start':key==='Escape'?'back':key==='Backspace'?'⌫':key);
  });
  pad.addEventListener('close',()=>{
    pad.remove();
    if(pad.returnValue&&comp.open){
      resetLeg(Number(pad.returnValue));
      elBody.querySelector('[data-roccustom]')?.focus({preventScroll:true});
    }
  },{once:true});
  update();document.body.append(pad);pad.showModal();pad.focus({preventScroll:true});
}

function bindBodyHandlers() {
  if (!elBody) return;
  const play=elBody.querySelector('[data-roctry]');
  if(play) play.onclick=()=>startPractice(Number(play.dataset.roctry), Number(play.dataset.count));
  if(comp.practice){
    const p=comp.practice;
    const update=(selector)=>{
      renderCompanion();
      elBody.querySelector(selector)?.focus({preventScroll:true});
    };
    elBody.querySelector('[data-rocback]').onclick=leavePractice;
    elBody.querySelector('[data-rocremove]').onclick=()=>{
      p.hits.pop();
      update('[data-rocring].active');
    };
    const retry=elBody.querySelector('[data-rocretry]');
    if(retry)retry.onclick=()=>{
      p.wins+=Number(retry.dataset.rocretry);
      p.attempt++;
      p.hits=[];
      p.ring='S';
      update('[data-rocring].active');
      elBody.scrollTop=0;
    };
    elBody.querySelectorAll('[data-rocring]').forEach(b=>b.onclick=()=>{
      p.ring=b.dataset.rocring;
      update('[data-rocring].active');
    });
    elBody.querySelectorAll('[data-rocdart]').forEach(b=>b.onclick=()=>{
      p.hits.push(b.dataset.rocdart);
      update('[data-rocdart="'+b.dataset.rocdart+'"],[data-rocretry]');
    });
    return;
  }
  const advice=elBody.querySelector('.roc-coach');
  if(advice)advice.ontoggle=()=>{if(advice.isConnected)comp.advice=advice.open;};
  elBody.querySelector('[data-rocnext]')?.addEventListener('click',()=>resetLeg());
  elBody.querySelector('[data-rocsave]')?.addEventListener('click',()=>{
    if(!comp.record||comp.recorded)return;
    const result=physicalResults(comp);
    if(!result){setStatus('Check the visits before you save.','warn');renderCompanion();return;}
    comp.stats=comp.record(result);
    comp.recorded=true;comp.undoStack=[];
    setStatus('Added to your real-board record.','ok');renderCompanion();
  });
  elBody.querySelectorAll('[data-rocfav]').forEach(b => b.addEventListener('click', () => {
    comp.favDouble = b.dataset.rocfav;
    if (typeof comp.onFavDoubleChange === 'function') comp.onFavDoubleChange(comp.favDouble);
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-rocrouting]').forEach(b => b.addEventListener('click', () => {
    comp.routingView = b.dataset.rocrouting === 'pro_ev' ? 'pro_ev' : 'shortcuts';
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-rocprotier]').forEach(b => b.addEventListener('click', () => {
    comp.proTier = ['pub', 'county', 'pro'].includes(b.dataset.rocprotier) ? b.dataset.rocprotier : 'county';
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-rocstart]').forEach(b => b.addEventListener('click', () => {
    resetLeg(parseInt(b.dataset.rocstart, 10));
  }));
  elBody.querySelector('[data-roccustom]')?.addEventListener('click',chooseOpeningScore);
  const undoBtn = elBody.querySelector('[data-rocundo]');
  if (undoBtn) undoBtn.addEventListener('click', undoLastAction);
  const resetBtn = elBody.querySelector('[data-rocreset]');
  if (resetBtn) resetBtn.addEventListener('click', () => resetLeg(comp.startScore));

  elBody.querySelectorAll('[data-rocinput]').forEach(b => b.addEventListener('click', () => {
    if(comp.inputMode===b.dataset.rocinput)return;
    if(comp.pendingSub||comp.visitDarts.length){
      setStatus('Finish or undo this visit before changing input.','warn');
      renderCompanion();return;
    }
    visitKeys.clear();
    switchRealOcheInputMode(comp, b.dataset.rocinput);
    renderCompanion();
  }));
  const sqBtn = elBody.querySelector('[data-rocsubquiz]');
  if (sqBtn) sqBtn.addEventListener('click', () => {
    if(comp.pendingSub){
      setStatus('Call what’s left or undo this visit first.','warn');
      renderCompanion();return;
    }
    comp.subQuizOn = !comp.subQuizOn;
    comp.pendingSub = null;
    setStatus(comp.subQuizOn ? 'Mental Subtraction Quiz ON — chalk what\'s left after each visit!' : 'Mental Subtraction Quiz OFF — auto-subtracting.', 'cue');
    renderCompanion();
  });
  elBody.querySelectorAll('[data-rocpreset]').forEach(b => b.addEventListener('click', () => {
    applyVisitScore(parseInt(b.dataset.rocpreset, 10));
  }));
  elBody.querySelector('[data-rocsubmit]')?.addEventListener('click',chalkEntry);
  elBody.querySelectorAll('[data-rockey]').forEach(b => b.addEventListener('click', e => {
    if (e.detail) elBackdrop.focus({preventScroll:true});
    typeVisitKey(b.dataset.rockey);
  }));
  elBody.querySelectorAll('[data-rocring]').forEach(b => b.addEventListener('click', () => {
    comp.ringMod = b.dataset.rocring;
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-rocdart]').forEach(b => b.addEventListener('click', () => {
    applySingleDart(b.dataset.rocdart);
  }));

  // Lookup tab controls
  elBody.querySelectorAll('[data-rocldarts]').forEach(b => b.addEventListener('click', () => {
    comp.lookupDarts = parseInt(b.dataset.rocldarts, 10);
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-rocljump]').forEach(b => b.addEventListener('click', () => {
    comp.lookupScore = parseInt(b.dataset.rocljump, 10);
    comp.lookupBuf = '';
    renderCompanion();
  }));
  elBody.querySelectorAll('[data-roclkey]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.roclkey;
    if (k === 'CLR') { comp.lookupBuf = ''; }
    else if (k === '⌫') { comp.lookupBuf = comp.lookupBuf.slice(0, -1); }
    else if (comp.lookupBuf.length < 3) { comp.lookupBuf += k; }
    const val = parseInt(comp.lookupBuf, 10);
    if (Number.isFinite(val) && val >= 2 && val <= 501) comp.lookupScore = val;
    renderCompanion();
  }));
}

function handleCompanionKey(e) {
  if (!comp.open || document.querySelector('.finish-count[open],#home-spot[open],#throw-film[open]')) return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Enter'&&e.repeat){e.preventDefault();return;}
  if(comp.practice){
    if(e.key==='Escape'){
      e.preventDefault();
      e.stopImmediatePropagation();
      leavePractice();
    }
    return;
  }
  if(e.key==='Enter'&&e.target.closest?.('button,summary'))return;
  if(comp.tab==='live'&&comp.legWon&&e.key!=='Escape')return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopImmediatePropagation();
    closeRealOcheCompanion();
    return;
  }
  if ((comp.tab==='lookup'||comp.inputMode==='visit') && /^\d$|^Backspace$/.test(e.key)) {
    elBackdrop.focus({preventScroll:true});
  }
  if (/^\d$/.test(e.key)) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (comp.tab === 'lookup') {
      if (comp.lookupBuf.length < 3) comp.lookupBuf += e.key;
      const val = parseInt(comp.lookupBuf, 10);
      if (Number.isFinite(val) && val >= 2 && val <= 501) comp.lookupScore = val;
      renderCompanion();
    } else if (comp.inputMode === 'visit') {
      typeVisitKey(e.key);
    }
    return;
  }
  if (e.key === 'Backspace') {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (comp.tab === 'lookup') {
      comp.lookupBuf = comp.lookupBuf.slice(0, -1);
      const val = parseInt(comp.lookupBuf, 10);
      if (Number.isFinite(val) && val >= 2 && val <= 501) comp.lookupScore = val;
      renderCompanion();
    } else if (comp.inputMode === 'visit') {
      typeVisitKey('⌫');
    }
    return;
  }
  if (e.key === 'Enter' && comp.tab === 'live' && comp.inputMode === 'visit') {
    e.preventDefault();
    e.stopImmediatePropagation();
    chalkEntry();
  }
}

function ensureDom() {
  if (elBackdrop) return true;
  elBackdrop = document.getElementById('real-oche-backdrop');
  elBody = document.getElementById('real-oche-body');
  if (!elBackdrop || !elBody) return false;
  elBackdrop.addEventListener('cancel',e=>{e.preventDefault();closeRealOcheCompanion();});
  const closeBtn = document.getElementById('real-oche-close');
  if (closeBtn) closeBtn.addEventListener('click', closeRealOcheCompanion);
  elBackdrop.addEventListener('click', (e) => {
    if (e.target === elBackdrop) closeRealOcheCompanion();
  });
  elBackdrop.querySelectorAll('[data-roctab]').forEach(btn => {
    btn.addEventListener('click', () => {
      comp.practice=null;
      comp.tab = btn.dataset.roctab;
      renderCompanion();
      elBody.scrollTop=0;
    });
  });
  if (!elKeyBound) {
    elKeyBound = true;
    window.addEventListener('keydown', handleCompanionKey, true);
  }
  return true;
}

export const scorerSuggestion=()=>boardHandoff(comp);

export function isRealOcheOpen() {
  return Boolean(comp.open);
}

export function openRealOcheCompanion({ favDouble = 'D20', tab = 'live', lookup=null, onFavDoubleChange = null, onClose = null, record=null,stats=null } = {}) {
  if (!ensureDom()) return false;
  comp.favDouble = FAV_DOUBLES.includes(favDouble) ? favDouble : 'D20';
  comp.tab = tab === 'lookup' ? 'lookup' : 'live';
  if(comp.tab==='lookup'&&Number.isInteger(lookup?.score)&&lookup.score>=2&&lookup.score<=501&&[1,2,3].includes(lookup.darts)){
    comp.lookupScore=lookup.score;
    comp.lookupDarts=lookup.darts;
    comp.lookupBuf='';
  }
  comp.onFavDoubleChange = onFavDoubleChange;
  comp.onClose = onClose;
  comp.record=record;comp.stats=stats;
  comp.open = true;
  if(!elBackdrop.open)elBackdrop.showModal();
  elBackdrop.classList.add('open');
  renderCompanion();
  return true;
}

export function closeRealOcheCompanion() {
  if (!comp.open) return;
  comp.practice=null;
  comp.open = false;
  if (elBackdrop) {elBackdrop.classList.remove('open');elBackdrop.close();}
  if (typeof comp.onClose === 'function') comp.onClose();
}
