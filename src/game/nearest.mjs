import {
  BOARD_MM, SECTORS, SECTOR_INDEX, R_INNER_BULL, R_OUTER_BULL,
  R_TREBLE_IN, R_TREBLE_OUT, R_DOUBLE_IN, R_DOUBLE_OUT,
} from '../engine.mjs?v=183';

const half = Math.PI / SECTORS.length;
const sin = Math.sin(half), cos = Math.cos(half);
const gap = (r, lo, hi) => Math.max(0, lo - r, r - hi);

// Shortest distance in mm from a board point to the closed scoring bed.
// A shared wire is at zero distance from both beds. Scoring decides hits.
export function missDistance(code, point) {
  const x = point?.x, y = point?.y;
  if (!Number.isFinite(x) || !Number.isFinite(y) || typeof code !== 'string') return null;

  let r = Math.hypot(x, y), across = 0, radial;
  if (code === 'BULL') radial = Math.max(0, r - R_INNER_BULL);
  else if (code === '25') radial = gap(r, R_INNER_BULL, R_OUTER_BULL);
  else {
    if (!/^[SDT](?:[1-9]|1[0-9]|20)$/.test(code)) return null;
    const angle = SECTOR_INDEX[code.slice(1)] * 2 * half;
    const s = Math.sin(angle), c = Math.cos(angle);
    // Fold about the sector centre. Outside the wedge the closest
    // direction is its nearer side. Project onto that ray before
    // clamping the radius, even if the dart lies behind the bull.
    const forward = x * s + y * c, side = Math.abs(x * c - y * s);
    across = Math.max(0, side * cos - forward * sin);
    if (across > 0) r = forward * cos + side * sin;
    radial = code[0] === 'D' ? gap(r, R_DOUBLE_IN, R_DOUBLE_OUT)
      : code[0] === 'T' ? gap(r, R_TREBLE_IN, R_TREBLE_OUT)
      : Math.min(gap(r, R_OUTER_BULL, R_TREBLE_IN), gap(r, R_TREBLE_OUT, R_DOUBLE_IN));
  }
  const distance = Math.hypot(across, radial);
  // Trig at a shared corner can leave a few floating-point ulps.
  return distance <= 8 * Number.EPSILON * R_DOUBLE_OUT ? 0 : distance / BOARD_MM;
}
