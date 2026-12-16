// Optional counts for completed, straight-in singles legs only. No inferred
// darts at double for an opponent whose targets haven't been recorded.
import {canVisitBust,isPossible3DartVisit,isCheckoutable1Dart,isCheckoutable2Dart,
  isCheckoutable3Dart,resolveMatchDart} from '../engine.mjs?v=148';

const keys=['legs','starts','holds','breaks','opportunities','awayOpportunities',
  'firstNinePoints','firstNineDarts','awayFirstNinePoints','awayFirstNineDarts'];
const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=99999;
const bed=s=>typeof s==='string'&&/^(MISS|BULL|25|[SDT]([1-9]|1[0-9]|20))$/.test(s);

const finishDarts=n=>isCheckoutable1Dart(n)?1:isCheckoutable2Dart(n)?2:3;

function visits(rows,darts,left){
  if(!count(darts)||!Array.isArray(rows)||rows[0]?.scored!==null||rows[0].rem!==501||
    rows.length<3||rows.length>darts+1||darts>3*(rows.length-1))return;
  let from=501,minimum=0,opportunities=0;
  for(let i=1;i<rows.length;i++){
    const {scored,rem}=rows[i]||{};
    if(from<2||!count(rem)||rem===1)return;
    // One opportunity per turn, whether they set up, missed or went bust.
    if(isCheckoutable3Dart(from))opportunities++;
    if(scored==='BUST'){
      if(!canVisitBust(from)||rem!==from)return;
      minimum+=Math.ceil((from-1)/60);
    }else{
      if(!isPossible3DartVisit(scored)||rem!==from-scored||!rem&&!isCheckoutable3Dart(from))return;
      minimum+=rem?3:finishDarts(from);
    }
    from=rem;
  }
  if(from!==left||minimum>darts)return;
  // Eight darts can score at most 480. No leg or visit can end early
  // before dart nine. A ninth-dart bust scores zero for that entire visit.
  return {opportunities,points:darts>=9?501-rows[3].rem:0,darts:darts>=9?9:0};
}

function reviewed(m,starts,won){
  const shots=m.review;
  if(!Array.isArray(shots)||shots.length!==m.dartsThrown)return false;
  let from=501,left=3,visit=1,attempts=0;
  for(let i=0;i<shots.length;i++){
    const s=shots[i],row=m.playerRows[visit];
    if(!row||!s||s.special||s.lab||s.opening||s.ignoredNotIn||!bed(s.hit)||!bed(s.aim)||
      s.from!==from||s.left!==left||s.ordinal!==i+1||s.inVisit!==3-left||
      s.rival!==m.rivalRows[visit-starts]?.rem||s.rivalOutside)return false;
    const hit=resolveMatchDart(from,s.hit,{visitStartScore:m.playerRows[visit-1].rem});
    if(s.after!==hit.newScore||s.bust!==hit.bust||s.won!==hit.doubledOut)return false;
    // Match main's denominator. A successful checkout always counts,
    // even if the player picked a different target and got lucky.
    if(s.won||s.aim===(from===50?'BULL':'D'+from/2))attempts++;
    from=s.after;
    if(--left===0||s.bust||s.won){
      if(row.rem!==from||s.bust!==(row.scored==='BUST'))return false;
      visit++;left=3;
    }
  }
  return left===3&&visit===m.playerRows.length&&m.doubleHits===Number(won)&&attempts===m.doubleAttempts;
}

export function legSplits(m,won){
  const e=m?.event;
  if(m?.startScore!==501||m.doubleIn!==false||m.finished===false||m.festival||m.specialResult||m.partnerDarts||
      e&&(e.game!=='501'||e.from!==501||e.away!==501||e.partner||e.other||e.special||
        e.situation||e.filmLeg||e.rule?.multi||e.rule?.headcount>1||e.rule?.game&&e.rule.game!=='501'||
        [e.team,e.opponents].some(side=>side!=null&&(!Array.isArray(side)||side.length!==1)))||
      won!==(m.playerScore===0)||won===(m.rivalScore===0)||m.totalScored!==501-m.playerScore)return;
  const home=visits(m.playerRows,m.dartsThrown,m.playerScore);
  const away=visits(m.rivalRows,m.awayDarts,m.rivalScore);
  if(!home||!away)return;
  // The winner took the last turn. Equal visit counts mean a break.
  // Tour tickets carry the actual opener across set boundaries. In a pub
  // best of three the first booking is reused when leg two changes hands.
  const starts=m.playerRows.length-m.rivalRows.length+Number(!won);
  const first=m.legNum>1&&e?.kind!=='tour'?m.legNum===3:e?.first;
  if(![0,1].includes(starts)||first!==undefined&&first!==!!starts||!reviewed(m,starts,won))return;
  return {legs:1,starts,holds:won?starts:0,breaks:won?1-starts:0,
    opportunities:home.opportunities,awayOpportunities:away.opportunities,
    firstNinePoints:home.points,firstNineDarts:home.darts,
    awayFirstNinePoints:away.points,awayFirstNineDarts:away.darts};
}

function validSide(pts,n,chances,score,darts,out){
  if(!count(score)||!count(darts)||score>60*darts||score>499&&!out||out&&score!==501)return false;
  if(darts===6)return !n&&!pts&&!chances;
  if(darts<9||n!==9||pts>score||chances>darts-8||out&&!chances||chances&&score<331)return false;
  if(darts===9)return pts===score;
  // Before the checkout, only full turns can add to the opening nine.
  const turns=Math.floor((darts-9-(out?finishDarts(out):0))/3);
  const extra=score-pts-out;
  return extra>=0&&extra<=180*turns&&(chances>0||!isCheckoutable3Dart(501-pts));
}

// Only trust counts compatible with this leg's result and dart totals.
// Never add missing counters to an old scorecard.
export function readSplits(row,box){
  const s=box.splits,won=row.won===0;
  if(!s||![0,1].includes(row.won)||!keys.every(k=>count(s[k]))||s.legs!==1||s.starts>1||
      s.holds!==(won?s.starts:0)||s.breaks!==(won?1-s.starts:0)||
      box.start!==501||row.game!=null&&row.game!=='501'||row.darts!==box.dartsThrown||
      row.score!==box.totalScored||box.doubleHits!==Number(won)||box.doubleAttempts>s.opportunities*3||
      !isCheckoutable3Dart(won?box.out:box.awayOut)||
      !validSide(s.firstNinePoints,s.firstNineDarts,s.opportunities,row.score,row.darts,box.out)||
      !validSide(s.awayFirstNinePoints,s.awayFirstNineDarts,s.awayOpportunities,row.other,row.awayDarts,box.awayOut))return;
  const lead=s.starts-row.won;
  const maxVisits=darts=>darts===6?2:darts-6;
  if(Math.max(Math.ceil(row.darts/3),s.opportunities+2)>maxVisits(row.awayDarts)+lead||
     Math.max(Math.ceil(row.awayDarts/3),s.awayOpportunities+2)>maxVisits(row.darts)-lead)return;
  return Object.fromEntries(keys.map(k=>[k,s[k]]));
}

export function matchSplits(cards){
  const splits=cards.map(c=>c.box.splits);
  if(splits.some((s,i)=>!s||s.starts===splits[i-1]?.starts))return;
  return Object.fromEntries(keys.map(k=>[k,splits.reduce((sum,s)=>sum+s[k],0)]));
}
