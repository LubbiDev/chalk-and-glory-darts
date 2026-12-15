// Use both layouts in one mark. Mirroring the wide screen also mirrors
// the side of the board on which the left-handed player finds the pad.
export const phonePair=`<svg class="view-pair" width="78" height="35" viewBox="0 0 78 35" fill="none" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
  <g stroke="#e3f6ec"><rect x="1.3" y="2" width="19.8" height="31" rx="3"/>
    <circle cx="11.2" cy="14" r="7"/><circle cx="11.2" cy="14" r="3.5" stroke-width=".9"/>
    <path d="M10 14h2M6 26h10" stroke="#81ffcf" stroke-width="3.6"/></g>
  <path class="view-turn" stroke="#ffda88" d="M26 20q1-11 14-8l-3.4-4m3.4 4-4 3.6" stroke-width="2"/>
  <g class="view-side" stroke="#fdf4d9"><rect x="45" y="7" width="31.6" height="20" rx="3"/>
    <circle cx="56.8" cy="17" r="7.1"/><circle cx="56.8" cy="17" r="3.5" stroke-width=".9"/>
    <path d="M56 17h1.6M70 12v10" stroke="#81ffcf" stroke-width="3.6"/></g>
</svg>`;

export function phoneHint(place){
  return `<span class="view-hint view-${place}">${phonePair}
    <span class="view-portrait">Rotate for controls on the side</span>
    <span class="view-wide">Turn upright for controls below</span></span>`;
}
