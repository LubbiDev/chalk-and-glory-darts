// Last Orders. Each deal starts after a missed treble. The player has two
// darts and can use ANY legal out, including a bull or two doubles.
import { bedValue, isCheckoutable1Dart, parseBedCode, resolve501Dart, getRealOcheAdvice } from '../engine.mjs?v=122';

const rounds = [
  [[64,16], [60,20], [72,16], [68,20], [52,12]],
  [[76,20], [70,18], [62,12], [74,14], [65,15]],
  [[84,20], [81,19], [90,20], [82,18], [86,18]],
  [[97,19], [100,20], [91,17], [92,20], [95,19]],
  [[116,20], [121,20], [110,20], [120,20], [117,19]],
];

export const ORDER_DEALS = rounds.map(group => group.map(([start, single]) =>
  ({ start, hit: 'S' + single, left: start - single })));

export function dealOrders(first, rng = Math.random) {
  return ORDER_DEALS.map((group, i) => group[first && i === 0 ? 0 : Math.floor(rng() * group.length)]);
}

export function startOrder(deal) {
  return { deal, phase:'count', rem:deal.left, route:[], attempts:0, helped:false, outcome:null };
}

export function callOrder(visit, guess) {
  if (visit.phase !== 'count' || !Number.isInteger(guess)) return visit;
  const right = guess === visit.rem;
  return { ...visit, attempts:visit.attempts + 1, phase:right ? 'target' : 'count' };
}

export function playOrder(visit, code) {
  if (visit.phase !== 'target' || !/^(?:[SDT](?:[1-9]|1[0-9]|20)|BULL|25)$/.test(code)) return visit;
  const { isWin, isBust, newRem, rawRem } = resolve501Dart(visit.rem, visit.deal.start, parseBedCode(code));
  const route = [...visit.route, code];
  const outcome = isWin ? 'win' : isBust ? 'bust' : route.length === 2 ? 'left' :
    !isCheckoutable1Dart(newRem) ? 'blocked' : null;
  return { ...visit, route, rem:newRem, rawRem, outcome, phase:outcome ? 'result' : 'target' };
}

export function orderHint(rem, favourite) {
  if (isCheckoutable1Dart(rem)) return [rem === 50 ? 'BULL' : 'D'+(rem/2)];
  return getRealOcheAdvice(rem, 2, favourite).route;
}

export function orderReview(visit, favourite) {
  const { outcome, route, rawRem, rem, deal } = visit;
  if (outcome === 'win') {
    const last = route[route.length - 1];
    return route.length === 1 ? 'Straight out on ' + last + '.' :
      route[0] + ' left ' + bedValue(last) + '. ' + last + ' closed it out.';
  }
  const fix = route.length === 2 ? orderHint(deal.left - bedValue(route[0]), favourite) : orderHint(deal.left, favourite);
  const reason = outcome === 'bust'
    ? (rawRem === 0 ? 'Zero needs a double or bull.' : rawRem === 1 ? 'One is a bust.' : 'You went over.') + ' Back to ' + rem + '.'
    : outcome === 'blocked' ? rem + ' can’t go in one dart.' : rem + ' left. No darts in hand.';
  return reason + ' Try ' + fix.join(' → ') + (route.length === 2 ? ' for the last dart.' : '.');
}
