/* ============================================================================
   OCHE LIGHT — Interactive Pub Chalkboard Discovery ("Fill the Slate")
   & Stamp flash cards (src/ui/pub-modes.mjs)
   ============================================================================ */
import {
  bedValue, dealSlate, isPossible3DartCheckout, leavePrompt, neighbourPrompt,
  buildExtendedCoasterFlashDeck,
  ALL_STAMP_BY_ID,
} from '../engine.mjs?v=183';
import { audio } from '../audio/mix.mjs?v=183';

let _elBackdrop = null;
let _elTitle = null;
let _elBody = null;
let _elClose = null;
let _bound = false;
let _activeMode = null; // 'slate' | 'flash' | null
let _ctx = null;

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function ensureDom() {
  if (!_elBackdrop) {
    _elBackdrop = document.getElementById('pub-mode-backdrop');
    _elTitle = document.getElementById('pub-mode-title');
    _elBody = document.getElementById('pub-mode-body');
    _elClose = document.getElementById('pub-mode-close');
  }
  if (_elBackdrop && !_bound) {
    _bound = true;
    const close = () => closePubModeModal();
    if (_elClose) _elClose.addEventListener('click', close);
    _elBackdrop.addEventListener('click', (e) => {
      if (e.target === _elBackdrop) close();
    });
  }
}

export function isPubModeModalOpen() {
  ensureDom();
  return Boolean(_elBackdrop && _elBackdrop.classList.contains('open'));
}

export function closePubModeModal({ silent = false } = {}) {
  ensureDom();
  if (_elBackdrop) _elBackdrop.classList.remove('open');
  const prevCtx = _ctx;
  _activeMode = null;
  _ctx = null;
  if (!silent && prevCtx && typeof prevCtx.onClose === 'function') {
    prevCtx.onClose();
  }
}

export function handlePubModeKeydown(e) {
  if (!isPubModeModalOpen() || !_ctx) return false;
  if (e.key === 'Escape') {
    e.preventDefault();
    closePubModeModal();
    return true;
  }
  if (_ctx.mode === 'flash' || _ctx.mode === 'hub' || _ctx.mode === 'slate') {
    // A held answer key must never advance or answer the next card.
    if (e.repeat && /^[1-4]$|^Enter$|^ $/.test(e.key)) {
      e.preventDefault();
      return true;
    }
    if (document.activeElement?.id === 'pm-flash-call') {
      if (e.key === 'Tab') return true;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        _elBody.querySelector('.pm-coaster-btn')?.focus();
        return true;
      }
    }
    if (e.key === 'Tab') {
      if (document.activeElement?.id === 'pm-hub-guide') return true;
      const buttons = Array.from(_elBackdrop.querySelectorAll('button:not(:disabled), summary')).filter(b => b.getClientRects().length);
      const here = buttons.indexOf(document.activeElement);
      if (here < 0 || here === (e.shiftKey ? 0 : buttons.length - 1)) {
        e.preventDefault();
        buttons[e.shiftKey ? buttons.length - 1 : 0]?.focus();
      }
      return true;
    }
    // Let focused buttons handle these keys, including Skip and Close.
    if ((e.key === 'Enter' || e.key === ' ') && (_ctx.mode !== 'slate' || _elBackdrop.contains(document.activeElement))) return true;
  }
  if ((e.key === 'Enter' || e.key === ' ') && _ctx.mode==='slate' && _ctx.locked) {
    e.preventDefault();
    if(!e.repeat)_elBody.querySelector('#pm-next')?.click();
    return true;
  }
  if ((e.key === 'Enter' || e.key === ' ') && _ctx.finished) {
    e.preventDefault();
    const btn = _elBody && _elBody.querySelector('#pm-continue-btn');
    if (btn) btn.click();
    return true;
  }
  if (/^[1-4]$/.test(e.key) && !_ctx.locked && !_ctx.finished) {
    const idx = parseInt(e.key, 10) - 1;
    const btns = _elBody ? _elBody.querySelectorAll('.pm-choice-btn, .pm-coaster-btn') : [];
    if (btns[idx]) {
      e.preventDefault();
      btns[idx].click();
      return true;
    }
  }
  return false;
}

/* ----------------------------------------------------------------------------
   MODE 1: FILL THE SLATE (20–30s Interactive Welsh Chalkboard Rule Discovery)
   ---------------------------------------------------------------------------- */
export function openFillSlateModal({
  stampId = 's1_greens',
  flashDone = false,
  onSolved = null,
  onComplete = null,
  onSkip = null,
  onClose = null,
} = {}) {
  ensureDom();
  if (!_elBackdrop || !_elBody) return;

  const puzzle = dealSlate(stampId);
  const stamp = ALL_STAMP_BY_ID[stampId] || ALL_STAMP_BY_ID.s1_greens;
  const st = {
    mode: 'slate',
    stampId,
    puzzle,
    stamp,
    idx: 0,
    solved: [],
    wrongChoice: null,
    fbText: 'Choose the missing number or bed.',
    fbKind: 'cue',
    locked: false,
    finished: false,
    onComplete,
    onSkip,
    onClose,
  };
  _activeMode = 'slate';
  _ctx = st;

  if (_elTitle) _elTitle.textContent = stampId === 'l2_trebles'
    ? `Fill the slate  /  ${stamp.short}`
    : `Fill the slate  /  Stamp ${stamp.index + 1}`;

  // Remember a deliberate choice for this slate, never for the next one.
  let reference;
  const render = () => {
    const p = st.puzzle;
    const openRef = reference?.open ?? (window.innerWidth > 780 && window.innerHeight > 555);
    const curBlank = p.blanks[st.idx] || null;

    const stripHtml = p.strip.map(cell => {
      const isActive = curBlank && curBlank.score === cell.score;
      const isSolved = st.solved.some(s => s.score === cell.score);
      // A three-dart finish tag gives no clue to the two-dart total before bull.
      const isFutureBlank = !isSolved && p.blanks.some(b => !b.beforeBull && b.score === cell.score);
      const holeCls = cell.hole ? ' is-hole' : '';
      const actCls = isActive ? ' is-active' : (isSolved ? ' is-done' : '');
      const displayTag = (isFutureBlank && !(isActive && st.locked))
        ? (isActive ? '???' : (cell.hole ? (cell.tag === 'OUTLAW' ? 'OUTLAW' : cell.tag === 'TWIN' ? 'TWIN' : 'Rule ?') : 'Rule ?'))
        : cell.tag;
      return `
        <div class="pm-strip-cell cls-${cell.cls}${holeCls}${actCls}">
          <span class="pm-sc-num">${cell.score}</span>
          <span class="pm-sc-tag">${esc(displayTag)}</span>
        </div>
      `;
    }).join('');

    const solvedHtml = st.finished && st.solved.length
      ? `<div class="pm-solved-row">${st.solved.map(s => `<span class="pm-solved-chip">✓ ${esc(s.line)}</span>`).join('')}</div>`
      : '';

    let mainHtml = '';
    if (st.finished) {
      const nextLabel = st.stamp.hasFlash && !flashDone
        ? 'Practise with the flash cards →'
        : 'Play on the board →';
      mainHtml = `
        <div class="pm-done-card">
          <div class="pm-done-badge">✓ Slate complete${st.reward ? ` · +${st.reward} XP` : ''}</div>
          ${p.summary ? `<div class="pm-done-copy">${esc(p.summary)}</div>` : ''}
          ${solvedHtml}
          <div class="pm-done-acts">
            <button type="button" id="pm-continue-btn" class="g44-cta primary">${nextLabel}</button>
          </div>
        </div>
      `;
    } else if (curBlank) {
      const blankDisplay = st.locked
        ? `<span class="pm-blank-slot filled">${esc(curBlank.answer)} ✓</span>`
        : `<span class="pm-blank-slot">?</span>`;
      // The worked equation replaces the secondary question on a solved pair.
      const suffix = st.locked && curBlank.suffix?.includes('?') ? '' : curBlank.suffix;
      const choicesHtml = curBlank.choices.map((ch, ci) => {
        const isRight = st.locked && ch === curBlank.answer;
        const isWrong = st.wrongChoice === ch;
        return `
          <button type="button" class="pm-choice-btn${isRight ? ' ok' : ''}${isWrong ? ' bad' : ''}" data-pm-choice="${esc(ch)}" ${st.locked ? 'disabled' : ''}>
            <span class="pm-k-num">${ci + 1}</span>
            <span class="pm-k-val">${esc(ch)}</span>
          </button>
        `;
      }).join('');
      mainHtml = `
        <div class="pm-blank-card">
          <div class="pm-blank-meta">
            <span>FILL THE GAP · ${st.idx + 1} / ${p.blanks.length}</span>
            <span class="pm-blank-dots">${p.blanks.map((_, i) => `<span class="pm-dot ${i < st.idx ? 'done' : i === st.idx ? 'cur' : ''}"></span>`).join('')}</span>
          </div>
          <div class="pm-blank-eq">
            <span>${esc(curBlank.prefix)}</span>
            ${blankDisplay}
            ${suffix ? `<span class="pm-eq-suf">${esc(suffix)}</span>` : ''}
          </div>
          ${st.locked?'':'<div class="pm-choices-grid">'+choicesHtml+'</div>'}
          <div class="pm-fb kind-${st.fbKind}" role="status">${esc(st.fbText)}</div>
          ${st.locked?'<button type="button" id="pm-next" class="g44-cta primary">'+(st.idx+1<p.blanks.length?'Next question':'Finish the slate')+' ›</button>':''}
        </div>
      `;
    }

    _elBody.innerHTML = `
      <div class="pm-wrap pm-slate">
        <div class="pm-method">
          <h3 class="pm-title">${esc(p.title)}</h3>
          <div class="pm-mantra">${esc(curBlank?.method || p.mantra)}</div>
          <details class="pm-reference" ${openRef?'open':''}>
            <summary class="pm-strip-label">See the pattern</summary>
            <p>${esc(p.stripLabel)}</p>
            <div class="pm-strip${stampId === 'l8_s3_bogey' ? ' pm-bogeys' : ''}">${stripHtml}</div>
          </details>
        </div>
        <div class="pm-problem">${mainHtml}</div>
        ${st.finished ? '' : `
          <div class="pm-foot">
            <button type="button" id="pm-skip-btn" class="g44-cta ghost">Skip to board →</button>
          </div>
        `}
      </div>
    `;

    reference = _elBody.querySelector('.pm-reference');
    reference.addEventListener('toggle', ({currentTarget: ref}) => {
      const panel = ref.parentElement;
      if (!ref.open) panel.scrollTop = 0;
      else if (ref.matches(':focus-within')) panel.scrollTop = ref.offsetTop - panel.offsetTop;
    });
    _elBody.querySelector('#pm-next')?.addEventListener('click',()=>{
      if(!st.locked)return;
      st.locked=false;
      st.idx++;
      if(st.idx===p.blanks.length){
        st.finished=true;
        st.reward=onSolved?.() || 0;
        audio.playFlowTierUp('sharp');
      }else{
        st.fbText='Choose the missing number or bed.';
        st.fbKind='cue';
      }
      render();
      _elBody.querySelector('.pm-choice-btn,#pm-continue-btn')?.focus({preventScroll:true});
    });
    _elBody.querySelectorAll('.pm-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (st.locked || st.finished || !curBlank) return;
        const val = btn.dataset.pmChoice;
        if (val === curBlank.answer) {
          st.locked = true;
          st.wrongChoice = null;
          st.fbText = `✓ ${curBlank.tip}`;
          st.fbKind = 'ok';
          const line = curBlank.hit ? `${curBlank.from} − ${curBlank.hit} = ${val}`
            : stampId === 'l2_trebles' ? `T${curBlank.score} = ${val}` : `${curBlank.score} · ${val}`;
          st.solved.push({ score: curBlank.score, line });
          audio.playChalk();
          audio.playStreakChime(st.idx + 1);
          render();
          _elBody.querySelector('#pm-next')?.focus({preventScroll:true});
        } else {
          if (stampId === 'l8_s2_audit') {
            st.fbText = st.wrongChoice ? `${curBlank.answer}. ${curBlank.tip}` : neighbourPrompt(curBlank, val);
          } else if(curBlank.from&&curBlank.hit){
            st.fbText=st.wrongChoice?curBlank.tip:leavePrompt(curBlank,val);
          } else if(curBlank.targetD&&!st.wrongChoice){
            const left=curBlank.score-bedValue(val),need=bedValue(curBlank.targetD);
            st.fbText=`${val} leaves ${left}. ${curBlank.targetD} needs ${need}. Score ${Math.abs(left-need)} ${left>need?'more':'less'}.`;
          } else if (curBlank.targetLeave) {
            const left = curBlank.score - (curBlank.beforeBull ? Number(val) : bedValue(val));
            if (st.wrongChoice === val) st.fbText = curBlank.tip;
            else if (curBlank.beforeBull) st.fbText = `${val} leaves ${left}. Leave 50 for the bull.`;
            else {
              const result = left > 170 ? 'too high' : isPossible3DartCheckout(left) ? 'also a finish' : 'a bogey';
              st.fbText = `${val} leaves ${left}, ${result}. Try for ${curBlank.targetLeave}.`;
            }
          } else st.fbText = curBlank.targetD ? curBlank.tip : `Not ${val} — hint: ${curBlank.tip}`;
          st.wrongChoice = val;
          st.fbKind = 'warn';
          audio.playWireTink(false);
          render();
          _elBody.querySelector('.pm-choice-btn.bad')?.focus({preventScroll:true});
        }
      });
    });

    const bSkip = document.getElementById('pm-skip-btn');
    if (bSkip) {
      bSkip.addEventListener('click', () => {
        const fn = st.onSkip || st.onComplete;
        closePubModeModal({ silent: true });
        if (typeof fn === 'function') fn({ skipped: true, stampId });
      });
    }
    const bCont = document.getElementById('pm-continue-btn');
    if (bCont) {
      bCont.addEventListener('click', () => {
        const fn = st.onComplete;
        closePubModeModal({ silent: true });
        if (typeof fn === 'function') fn({ skipped: false, stampId });
      });
    }
  };

  render();
  _elBackdrop.classList.add('open');
  _elBody.querySelector('.pm-choice-btn')?.focus({preventScroll:true});
}

/* ----------------------------------------------------------------------------
   MODE 2: STAMP FLASH CARDS
   ---------------------------------------------------------------------------- */
function flashMiss(card, pick) {
  // Name what their dart actually leaves, even if another finish is still on.
  const darts = card.choices ? pick.split('/') : /^t[0-9]+$/.test(pick) ? [pick.toUpperCase()] : [];
  if (!darts.length) return `We’ll revisit ${card.score}`;
  return darts.map(dart => `${dart} leaves ${card.score - bedValue(dart)}`).join('. ') + '.';
}

export function openCoasterFlashModal({
  stampId = 's3_r30',
  onSolved = null,
  onComplete = null,
  onSkip = null,
  onClose = null,
} = {}) {
  ensureDom();
  if (!_elBackdrop || !_elBody) return;

  const deck = buildExtendedCoasterFlashDeck(stampId);
  const queue = deck.cards.slice();
  const total = queue.length;
  const missed = [];
  const st = { mode: 'flash', locked: false, finished: false, onClose };
  let idx = 0, streak = 0, firstTryHits = 0, reward = 0;
  _activeMode = 'flash';
  _ctx = st;
  if (_elTitle) _elTitle.innerHTML = `<span>Flash cards</span> ${esc(deck.title)}`;
  _elBackdrop.classList.add('open');

  const leave = skipped => {
    if (_ctx !== st) return;
    closePubModeModal({ silent: true });
    if (skipped) (onSkip || onComplete)?.({ skipped: true, stampId, spotless: false });
    else onComplete?.({ skipped: false, stampId, spotless: !missed.length, firstTryHits });
  };

  const render = (picked = null) => {
    const cur = queue[idx];
    const review = idx >= total;
    const number = review ? idx - total : idx;
    const count = review ? missed.length : total;
    const options = cur.choices || deck.buckets;
    const answer = cur.answer || cur.bucket;
    const right = picked === answer;
    const correct = options.find(option => option.id === answer);
    const progress = Array.from({ length: count }, (_, i) => {
      const seen = i < number || (i === number && st.locked);
      const retry = review ? i === number && !right : missed.includes(queue[i].score);
      return `<i class="${seen ? (retry ? 'miss' : 'hit') : i === number ? 'now' : ''}"></i>`;
    }).join('');
    const choices = options.map(({ id, label }, i) => `
      <button type="button" class="pm-coaster-btn" data-pm-bucket="${esc(id)}" aria-keyshortcuts="${i + 1}">
        <span class="pm-k-num" aria-hidden="true">${i + 1}</span>${esc(label)}
      </button>`).join('');
    const recap = !st.locked ? '' : st.finished
      ? `${firstTryHits} of ${total} right first time${reward ? ` · +${reward} XP` : ''}`
      : !right ? (review ? 'Try that one again' : flashMiss(cur, picked))
      : streak > 1 ? `${streak} in a row` : 'Correct';
    const next = !right && review ? 'Try again' : idx + 1 === total && missed.length ? 'Review misses' : 'Next card';
    _elBody.innerHTML = `
      <div class="pm-flash">
        <div class="pm-flash-meta">
          <span>${st.finished ? 'Set complete' : `${review ? 'Review' : 'Card'} ${number + 1} of ${count}`}</span>
          <span class="pm-progress" aria-hidden="true">${progress}</span>
          ${st.finished ? '' : '<button id="pm-skip-btn" type="button">Skip to board ›</button>'}
        </div>
        <div class="pm-flash-stage">
          <div class="pm-flash-call" id="pm-flash-call" tabindex="-1" role="group" aria-label="${cur.score} left. ${esc(cur.goal || deck.prompt)}">
            <div class="pm-coaster-score"><span class="pm-flash-num">${cur.score}</span><small>left</small></div>
            <h3>${esc(cur.goal || deck.prompt)}</h3>
          </div>
          ${st.locked ? `
            <div class="pm-flash-proof${right ? '' : ' retry'}" role="status" id="pm-flash-proof">
              <span>${esc(recap)}</span>
              <strong>${esc(correct.label)}</strong>
              <div class="pm-flash-route">${esc(cur.route)}</div>
              <p>${esc(cur.explain)}</p>
            </div>`
          : `<div class="pm-coaster-grid" role="group" aria-labelledby="pm-flash-call">${choices}</div>`}
        </div>
        ${st.locked ? `<button type="button" class="pm-flash-next" id="${st.finished ? 'pm-continue-btn' : 'pm-next'}"
          aria-describedby="pm-flash-proof">${st.finished ? 'Play on the board' : next} ›</button>` : ''}
      </div>`;

    _elBody.querySelector('#pm-skip-btn')?.addEventListener('click', () => leave(true));
    _elBody.querySelector('#pm-continue-btn')?.addEventListener('click', () => leave(false));
    _elBody.querySelector('#pm-next')?.addEventListener('click', () => {
      if (_ctx !== st || !st.locked || st.finished || queue[idx] !== cur) return;
      // A miss goes to the back once. Keep its review open until solved.
      if (right || !review) idx++;
      st.locked = false;
      render();
    });
    _elBody.querySelectorAll('.pm-coaster-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (_ctx !== st || st.locked || st.finished || queue[idx] !== cur) return;
        st.locked = true;
        const pick = btn.dataset.pmBucket;
        if (pick === answer) {
          if (!review) firstTryHits++;
          audio.playStreakChime(++streak);
          if (idx + 1 === queue.length) {
            st.finished = true;
            reward = onSolved?.() || 0;
            audio.playFlowTierUp(!missed.length ? 'in_flow' : 'sharp');
          }
        } else {
          streak = 0;
          if (!review) {
            missed.push(cur.score);
            queue.push(cur);
          }
          audio.playWireTink(false);
        }
        render(pick);
      });
    });
    // Announce the question without making the first call look like a hint.
    const focus = st.locked ? '.pm-flash-next' : document.body.classList.contains('using-pad') ? '.pm-coaster-btn' : '#pm-flash-call';
    _elBody.querySelector(focus)?.focus({ preventScroll: true });
  };

  render();
}

/* ----------------------------------------------------------------------------
   MODE 3: PUB STAMPS (Levels 5, 7 & 8)
   ---------------------------------------------------------------------------- */
// One example per topic. Keep the board's short labels and lesson text separate.
const stampTips = {
  l5_s1_fav: ['Find the single', 'On 41, leave 32 for D16. 41 − 32 = 9, so aim for S9.'],
  l5_s2_wedges: ['Two ways out', 'On 46, S10 leaves D18. Next door, S6 leaves tops.'],
  l5_s3_all: ['Mixed doubles', 'On 31, leave 16 for D8. Count up from 16 to 31 for S15.'],
  l7_s1_r40: ['Start on T20', 'After T20, add 40 to the last two digits. On 124, 24 + 40 = 64.'],
  l7_s2_miss: ['Singles and bull', 'On 116, S19 leaves 97. Take off 20, then add 1 back.'],
  l7_s3_r43: ['Start on T19', 'After T19, add 43 to the last two digits. On 126, 26 + 43 = 69.'],
  l7_s4_two19: ['T19 or T18', 'Two T19s score 114. From 146 that leaves 32 for D16.'],
  l8_s1_sods: ['Last dart', 'On 62, T10 leaves D16 for your next visit. S10 leaves 52.'],
  l8_s2_audit: ['Safe neighbours', 'On 104, try T19. Next door, S3 leaves 101 and S7 leaves 97.'],
  l8_s3_bogey: ['Avoid bogeys', 'On 189, S19 leaves 170. S20 leaves 169, a bogey.'],
};

export function openStageStampsHubModal({
  stageId = 'LEVEL_5',
  stageTitle = 'Pub Stamps',
  progress = null,
  activeStampId = null,
  onSelectStamp = null,
  onLaunchSlate = null,
  onLaunchFlash = null,
  onClose = null,
} = {}) {
  ensureDom();
  if (!_elBackdrop || !_elBody || !progress || !progress.stamps) return;

  _activeMode = 'hub';
  _ctx = { mode: 'hub', stageId, finished: false, locked: false,
    onClose: onClose || (() => document.getElementById('g44-chart-pill')?.focus({ preventScroll: true })) };
  const level = stageTitle === 'Pub Stamps' ? stageId.replace('_', ' ') : stageTitle.split(' · ')[0];
  const count = progress.stampsEarned + '/' + progress.totalStamps;
  const goal = count + (progress.trialUnlocked ? ' · Trial open' : ' · Trial locked');
  if (_elTitle) {
    _elTitle.innerHTML = `<span>${esc(level)}</span> Stamps <small>${esc(goal)}</small>`;
  }

  const rowsHtml = progress.stamps.map((sp, i) => {
    const isCur = sp.id === activeStampId && !progress.trialUnlocked;
    const [name, tip] = stampTips[sp.id] || [sp.title, sp.mantra];
    const status = sp.stamped ? 'Earned' : `${sp.doneReps}/${sp.targetReps}`;
    const action = (kind, label, done = false) => `
      <button type="button" class="pm-hub-btn" data-pm-hub-${kind}="${esc(sp.id)}"
        aria-label="${done ? 'Replay ' : ''}${label} · ${esc(name)}">${label}${done ? '<span aria-hidden="true"> ✓</span>' : ''}</button>`;
    return `
      <section class="pm-hub-row${sp.stamped ? ' stamped' : ''}" ${isCur ? 'aria-current="step"' : ''}>
        <div class="pm-hub-topic">
          <div class="pm-hub-line">
            <b>${i+1}</b>
            <h3>${esc(name)}</h3>
            <span aria-label="${sp.stamped ? 'Stamp earned' : `${sp.doneReps} of ${sp.targetReps} on the board`}">${status}</span>
            <button type="button" class="pm-hub-tip" aria-controls="pm-selected-tip" aria-label="Tip · ${esc(name)}" aria-expanded="false">Tip</button>
          </div>
          <p id="pm-tip-${i}">${esc(tip)}</p>
        </div>
        <div class="pm-hub-acts">
          ${action('slate', 'Fill the slate', sp.slateDone)}
          ${sp.hasFlash ? action('flash', 'Flash cards', sp.flashDone) : ''}
          ${action('drill', 'On the board')}
        </div>
      </section>`;
  }).join('');

  _elBody.innerHTML = `
    <div class="pm-hub">
      <div id="pm-hub-guide" tabindex="-1">
        <p>Fill the gaps on the slate. Test yourself with six flash cards.
          <strong>Earn stamps on the board. Get it right first time without hints.</strong></p>
        <p id="pm-selected-tip" role="status"></p>
      </div>
      <div class="pm-hub-list">${rowsHtml}</div>
    </div>`;

  const tips = _elBody.querySelectorAll('.pm-hub-tip');
  tips.forEach(btn => btn.addEventListener('click', () => {
    const show = btn.getAttribute('aria-expanded') === 'false';
    tips.forEach(other => other.setAttribute('aria-expanded', String(other === btn && show)));
    const row = btn.closest('.pm-hub-topic');
    _elBody.querySelector('#pm-selected-tip').innerHTML = show
      ? `<strong>Tip · ${esc(row.querySelector('h3').textContent)}</strong>${esc(row.querySelector('p').textContent)}` : '';
  }));

  _elBody.querySelectorAll('[data-pm-hub-slate]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.pmHubSlate;
      closePubModeModal({ silent: true });
      if (typeof onLaunchSlate === 'function') onLaunchSlate(sid);
    });
  });
  _elBody.querySelectorAll('[data-pm-hub-flash]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.pmHubFlash;
      closePubModeModal({ silent: true });
      if (typeof onLaunchFlash === 'function') onLaunchFlash(sid);
    });
  });
  _elBody.querySelectorAll('[data-pm-hub-drill]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.pmHubDrill;
      closePubModeModal({ silent: true });
      if (typeof onSelectStamp === 'function') onSelectStamp(sid);
    });
  });

  _elBackdrop.classList.add('open');
  const focus = document.body.classList.contains('using-pad') ? '.pm-hub-btn' : '#pm-hub-guide';
  _elBody.querySelector(focus)?.focus({ preventScroll: true });
}
