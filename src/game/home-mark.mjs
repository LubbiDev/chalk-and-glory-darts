// Home board. A throw owns its bed, the marker owns only a typed total.
import { bedValue, resolveMatchDart } from '../engine.mjs?v=165';

const bed = code => typeof code === 'string' && /^(?:MISS|25|BULL|[SDT](?:[1-9]|1[0-9]|20))$/.test(code);
const score = n => Number.isInteger(n) && n >= 2 && n <= 301;
const pair = a => Array.isArray(a) && a.length === 2;
const freeze = Object.freeze;

// Replaying the beds also catches a fourth dart, or a dart after an
// early bust or checkout. Never take a bed value or bust flag from a keypad.
function tally(hits, from) {
  if (!Array.isArray(hits) || hits.length < 1 || hits.length > 3) return null;
  let remaining = from, raw = 0, bust = false, won = false;
  for (let i = 0; i < hits.length; i++) {
    const code = hits[i];
    if (!Object.hasOwn(hits, i) || !bed(code) || bust || won) return null;
    raw += bedValue(code);
    if (from !== null) {
      const dart = resolveMatchDart(remaining, code, { visitStartScore: from });
      remaining = dart.newScore;
      bust = dart.bust;
      won = dart.doubledOut;
    }
  }
  return { remaining, raw, total: bust ? 0 : raw, bust, won, ended: bust || won || hits.length === 3 };
}

export function startHomeMatch(start = 301) {
  if (start !== 301) throw new RangeError('Home matches start at 301.');
  return freeze({
    player: 0, scores: freeze([start, start]), left: 3, visit: freeze([]),
    visits: freeze([0, 0]), attempts: freeze([0, 0]), winner: null, last: null,
  });
}

// Scores update immediately. Each player counts completed visits and
// actual darts thrown, including misses and darts on a busted visit.
export function landHomeMatch(session, hit) {
  const { player, scores, visit, visits, attempts, winner, left } = session ?? {};
  if ((player !== 0 && player !== 1) || !pair(scores) || !pair(visits) || !pair(attempts) ||
      !Array.isArray(visit) || visit.length > 2 || (winner !== null && winner !== player)) {
    throw new TypeError('Invalid home match.');
  }
  for (const p of [0, 1]) {
    const used = attempts[p] - (p === player ? visit.length : 0);
    if (!(p === winner ? scores[p] === 0 : score(scores[p])) ||
        !Number.isSafeInteger(visits[p]) || visits[p] < 0 || !Number.isSafeInteger(attempts[p]) ||
        used < visits[p] || used > 3 * visits[p] || 301 - scores[p] > 60 * attempts[p]) {
      throw new RangeError('Invalid home score.');
    }
  }
  if (winner !== null) {
    if (left || visit.length || visits[0] - visits[1] !== 1 - player) throw new RangeError('Invalid finish.');
    return session;
  }
  if (left !== 3 - visit.length || visits[0] - visits[1] !== player ||
      attempts[player] === Number.MAX_SAFE_INTEGER) throw new RangeError('Invalid turn.');
  if (!bed(hit)) throw new RangeError('Choose a board bed or a miss.');

  const prior = visit.length ? tally(visit, null)?.raw : 0;
  const from = scores[player] + prior;
  const hits = freeze([...visit, hit]);
  const turn = score(from) && (visits[player] || from === 301) && tally(hits, from);
  if (!turn) throw new RangeError('Invalid visit.');
  const { remaining, ended, won } = turn;
  const nextPlayer = won ? null : ended ? 1 - player : player;
  const update = (pair, n) => freeze(player === 0 ? [n, pair[1]] : [pair[0], n]);
  return freeze({
    player: nextPlayer ?? player, scores: update(scores, remaining),
    visit: ended ? freeze([]) : hits, left: won ? 0 : ended ? 3 : left - 1,
    visits: update(visits, visits[player] + (ended ? 1 : 0)),
    attempts: update(attempts, attempts[player] + 1), winner: won ? player : null,
    last: freeze({ player, visit: hits, hit, points: bedValue(hit), from, ...turn, nextPlayer }),
  });
}

function explain(hits) {
  let running = 0;
  return hits.map((code, i) => {
    const value = bedValue(code);
    const label = code === 'MISS' ? 'Miss' : code === 'BULL' ? 'Bull' : code === '25' ? 'Outer bull' : code;
    const multiplier = code[0] === 'T' ? 3 : code[0] === 'D' ? 2 : 1;
    const work = multiplier > 1 ? multiplier + ' × ' + code.slice(1) + ' = ' : '';
    const add = i ? ' · ' + running + ' + ' + value + ' = ' + (running + value) : '';
    running += value;
    return label + ' = ' + work + value + add;
  });
}

const bustReason = (from,raw) => raw>from ? raw+' is over '+from+'.' : raw===from ?
  'Finish on a double or the bull.' : from+' − '+raw+' leaves one.';

// In a checkout drill the next attempt starts at a fresh score. Only a
// leg really returns the thrower to the same remaining score after a bust.
export function markPractice(mode,last,entry,assisted=false){
  const from=mode==='301'?last.from:last.score;
  const grade=scoreEntry(last.visit,assisted?last.total:entry,from==null?{}:{from});
  if(grade.expected===null)return grade;
  if(grade.bust&&mode==='ladder'){
    grade.text='Bust. '+bustReason(from,grade.raw)+' Mark 0. Next target '+last.nextScore+'.';
  }else if(assisted&&grade.ok&&!grade.bust){
    const sum=last.visit.map(bedValue).join(' + ');
    grade.text=(last.visit.length>1?sum+' = ':'Counted ')+grade.expected+'.'+
      (from==null?'':' '+from+' − '+grade.expected+' = '+grade.remaining+'.');
  }
  return grade;
}

// Supply the opening score for X01. Omit it to practise adding up to
// three darts. No caller-provided total, allowance or checkout can override it.
export function scoreEntry(hits, typed, options = {}) {
  const reject = text => ({ ok: false, expected: null, raw: null, remaining: null, bust: false, won: false, steps: [], text });
  if (!options || typeof options !== 'object' || Array.isArray(options) ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(options)) ||
      Reflect.ownKeys(options).some(key => key !== 'from') ||
      (Object.hasOwn(options, 'from') && !score(options.from))) return reject('Check the score at the start of the visit.');
  const from = Object.hasOwn(options, 'from') ? options.from : null;
  const turn = tally(hits, from);
  if (!turn) return reject('Check the darts. Stop on a bust or a finish.');
  if (from !== null && !turn.ended) return reject('Finish the visit before marking it.');
  const { total: expected, raw, bust, won, remaining } = turn;
  const entry = typeof typed === 'string' && /^(?:0|[1-9][0-9]{0,2})$/.test(typed) ? Number(typed) : typed;
  const valid = Number.isInteger(entry) && entry >= 0 && entry <= 180 && !Object.is(entry, -0);
  const ok = valid && entry === expected;
  let text;
  if (!valid) text = 'Enter a whole number from 0 to 180 without leading zeroes.';
  else if (bust) {
    text = 'Bust. ' + bustReason(from,raw) + ' Mark 0 and stay on ' + from + '.';
  } else {
    const mark = ok ? 'Spot on!' : 'Mark ' + expected + '.';
    const sum = hits.length > 1 ? hits.map(bedValue).join(' + ') + ' = ' + raw + '. ' : '';
    text = from === null ? sum + mark : mark + ' ' + from + ' − ' + raw + ' = ' + remaining + '.' + (won ? ' Game shot!' : '');
  }
  return { ok, expected, raw, remaining, bust, won, steps: explain(hits), text };
}
