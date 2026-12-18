// One tab, one unfinished game. A card holds setup and actual landed beds
// only. Scores, turns and steals always come from the rules.
import { BOT_PROFILES } from '../bots.mjs?v=183';
import { HOME_FORMS } from './home-bot.mjs?v=183';
import { isCheckoutable3Dart } from '../engine.mjs?v=183';
import { CAST } from './exhibition.mjs?v=183';
import { playerKey } from './config.mjs?v=183';
import { checksum } from './locker.mjs?v=183';
import { startPairs, landPairs } from './black-white.mjs?v=183';
import { startHomeMatch, landHomeMatch } from './home-mark.mjs?v=183';

const key = playerKey('chalk_glory_home_v1');
const rivals = new Set([...Object.keys(BOT_PROFILES), ...CAST.map(p => p.id)]);
const maxDarts = 3072, maxLength = 4096;
// Stable v1 encoding, one character for each of 63 outcomes.
const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_';
const beds = ['MISS', '25', 'BULL', ...['S', 'D', 'T'].flatMap(r =>
  Array.from({ length: 20 }, (_, i) => r + (i + 1)))];
const tokens = new Map(beds.map((bed, i) => [bed, alphabet[i]]));

function setup(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      !['id','form','two','colour','mark','score'].every(k => Object.hasOwn(value, k))) return null;
  const { id, form, two, colour, mark, score } = value;
  if (!rivals.has(id) || typeof form !== 'string' || !HOME_FORMS.includes(form) ||
      typeof two !== 'boolean' || typeof mark !== 'boolean' ||
      !['black', 'white'].includes(colour) || !isCheckoutable3Dart(score)) return null;
  return { id, form, two, colour, mark, score };
}

function replay(mode, config, tape) {
  if (!config || !['pairs','301'].includes(mode) ||
      typeof tape !== 'string' || !tape.length || tape.length > maxDarts) return null;
  const land = mode === 'pairs' ? landPairs : landHomeMatch;
  let session = mode === 'pairs' ? startPairs(config.colour) : startHomeMatch();
  const hits = [];
  for (const token of tape) {
    const hit = beds[alphabet.indexOf(token)];
    if (!hit) return null;
    session = land(session, hit);
    if (session.winner !== null) return null;
    hits.push(hit);
  }
  if (!session.last?.ended || session.visit.length) return null;
  return { mode, config, session, hits };
}

// A dropped bot dart or a stale board must not overwrite a good checkpoint.
// Traverse only the finite keys of the state we rebuilt.
function agrees(expected, live) {
  if (expected === live) return true;
  if (!expected || typeof expected !== 'object' || !live || typeof live !== 'object' ||
      Array.isArray(expected) !== Array.isArray(live) ||
      (Array.isArray(expected) && expected.length !== live.length)) return false;
  return Object.keys(expected).every(k => Object.hasOwn(live, k) && agrees(expected[k], live[k]));
}

function payload(mode, config, tape) {
  return JSON.stringify({ mode, config, tape });
}

export function readHomeGame(storage) {
  try {
    if (storage === undefined) storage = globalThis.sessionStorage;
    const raw = storage.getItem(key);
    if (typeof raw !== 'string' || raw.length > maxLength) return null;
    const text = raw.slice(8);
    if (checksum(text) !== raw.slice(0, 8)) return null;
    const card = JSON.parse(text);
    const config = setup(card?.config);
    // Reject extra fields or alternate representations, even if rechecksummed.
    if (!config || typeof card.tape !== 'string' || typeof card.mode !== 'string' ||
        payload(card.mode, config, card.tape) !== text) return null;
    return replay(card.mode, config, card.tape);
  } catch { return null; }
}

export function writeHomeGame(game, storage) {
  try {
    const { mode, config, hits, session } = game;
    const clean = setup(config);
    if (!clean || !Array.isArray(hits) || !hits.length || hits.length > maxDarts) return false;
    let tape = '';
    for (let i = 0; i < hits.length; i++) {
      const token = Object.hasOwn(hits, i) && tokens.get(hits[i]);
      if (!token) return false;
      tape += token;
    }
    const rebuilt = replay(mode, clean, tape);
    if (!rebuilt || !agrees(rebuilt.session, session)) return false;
    const text = payload(mode, clean, tape);
    const raw = checksum(text) + text;
    if (raw.length > maxLength) return false;
    if (storage === undefined) storage = globalThis.sessionStorage;
    storage.setItem(key, raw);
    return storage.getItem(key) === raw;
  } catch { return false; }
}

export function clearHomeGame(storage) {
  try {
    if (storage === undefined) storage = globalThis.sessionStorage;
    storage.removeItem(key);
  } catch { /* Tab storage can be blocked or unavailable. */ }
}
