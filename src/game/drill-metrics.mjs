// Records can count a whole course, a single checkout or a tally of checkouts.
// Keep the label with its game rather than guessing from the winning score.
const groups = {
  dart:'01-ladder repeat-finish five-straight climb-by-five daily-double earn-a-finish checkout-cricket '+
    'checkout-grid double-switch opposite-doubles twenty-one-straight two-oh-one three-reds full-board-run gate-301',
  visit:'two-in-the-bed five-to-ten scoring-streaks two-in-three',
  attempt:'climb-to-170',
  point:'from-180 catch-40 checkout-tour twenty-seven survival-100 doubles-and-spares straight-points '+
    'treble-sweep thousand-in-ten halve-it hundred-switch gate-101',
  out:'ten-up finish-gauntlet timed-40 checkpoint-80 boxing-day twenty-minute-climb',
  checkout:'one-visit',
  hit:'doubles-in-threes beat-seven inside-to-bull rings-circuit',
  leg:'setup-run steps-to-201 five-round-cup nine-to-close',
  round:'double-in-cup catch-170 finish-crown',
  par:'checkout-par doubles-golf'
};
const units = new Map(Object.entries(groups).flatMap(([unit,ids])=>ids.split(' ').map(id=>[id,unit])));
const signed = n=>n>0?'+'+n:n<0?'−'+(-n):'par';

export function metric(card,variant,n){
  if(!card||card.partner||!Number.isFinite(n))return '';
  const number = n<0?'−'+(-n):String(n);
  const count = (unit,suffix='')=>number+' '+unit+(Math.abs(n)===1?'':'s')+suffix;
  if(card.winDarts)return count('dart',' to win');
  switch(card.id){
    case 'leave-a-double':return number+(n===1?' life left':' lives left');
    case 'forty-sixty':return 'Level '+n;
    case 'finish-lives':
    case '101-survival':return count('level',' cleared');
    case 'three-bed-lives':return count('route',' cleared');
    case 'passport-cup':return count('stage',' cleared');
    case 'twenties-switch':return count('clean visit');
    case 'ton-staircase':return n?n+' cleared':'0 steps cleared';
    case 'average-booster':return '3-dart avg '+n.toFixed(2);
    case 'waiting-room':return n+'% of targets';
    case 'checkout-golf':{
      // This course records strokes. The other two par games store the difference.
      const par = variant==='front'||variant==='back'?36:72;
      return count('stroke')+' · '+signed(n-par);
    }
  }
  const unit = card.id==='boxing-day'&&variant==='bull'?'point':units.get(card.id);
  if(unit==='out')return n?'Highest out '+n:'0 checkouts';
  if(unit==='par')return n?signed(n)+' to par':'Level par';
  if(unit==='leg'||unit==='round')return count(unit,' won');
  return unit?count(unit):'';
}
