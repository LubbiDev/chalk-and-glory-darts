import { BOARD_MM, xyToBed } from '../engine.mjs?v=120';

// Instant can award a bed before positioning a dart. Only a human release
// with a recorded target can tell us how far the actual contact missed by.
const measured = new Set(['2beat','3beat','classic','float','drive',
  'Flick · classic','Flick · float','Flick · drive']);
export const measuredRelease=shot=>!!shot&&!shot.lab&&!shot.model&&!shot.special&&measured.has(shot.delivery);
const point = p => Number.isFinite(p?.x) && Number.isFinite(p?.y);

// Original board positions in world units. Signed errors in millimetres,
// right and up as the thrower sees them, regardless of camera or handedness.
export function placement(shot) {
  if (!measuredRelease(shot)) return null;
  const a=shot.aimPoint, b=shot.flight?.end;
  if (!point(a) || !point(b)) return null;
  const target=xyToBed(a.x,a.y);
  if (!target || target.code!==shot.aim || (xyToBed(b.x,b.y)?.code ?? 'MISS')!==shot.hit) return null;
  const dx=(b.x-a.x)/BOARD_MM, dy=(b.y-a.y)/BOARD_MM;
  const mm=Math.hypot(dx,dy);
  // Real misses can pass the number ring. The largest current full-scale
  // release is under 95 mm, plus at most 32 mm of grouping.
  if (mm>130) return null;
  return {mm,dx,dy,aim:{x:a.x,y:a.y},landed:{x:b.x,y:b.y}};
}
