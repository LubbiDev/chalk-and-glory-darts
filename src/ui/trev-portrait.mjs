// Literal paths let the standalone edition pack every expression, including
// those first shown after a wrong call. The web edition still loads on demand.
const portraits = {
  trev: {
    neutral: './assets/cast/trev_neutral.webp?v=160',
    proud: './assets/cast/trev_proud.webp?v=160',
    tease: './assets/cast/trev_tease.webp?v=160',
    hype: './assets/cast/trev_hype.webp?v=160',
  },
  bev: {
    neutral: './assets/cast/bev_neutral.webp?v=160',
    proud: './assets/cast/bev_proud.webp?v=160',
    tease: './assets/cast/bev_tease.webp?v=160',
    hype: './assets/cast/bev_hype.webp?v=160',
  },
  kev: {
    neutral: './assets/cast/kev_neutral.webp?v=160',
    proud: './assets/cast/kev_proud.webp?v=160',
    tease: './assets/cast/kev_tease.webp?v=160',
    hype: './assets/cast/kev_hype.webp?v=160',
  },
};
export const TREV_IMG_URI = portraits.trev.neutral;

export function castPortraitUrl(who, expr = 'neutral') {
  const actor = who === 'bev' || who === 'kev' ? portraits[who] : portraits.trev;
  return expr === 'proud' || expr === 'tease' || expr === 'hype' ? actor[expr] : actor.neutral;
}
