// Keep only counts between legs. The match average uses points / darts,
// never an average of averages. The replay log belongs to the last leg.
import {legPractice,canFinish} from './academy.mjs?v=180';
import {legSplits,readSplits,matchSplits} from './splits.mjs?v=180';
import {seriesState} from './draws.mjs?v=180';
const keys=['doubleHits','doubleAttempts','chalkOk','chalkAttempts','auditGood','auditTotal',
  'maxima','awayMaxima','out','awayOut','totalScored','dartsThrown','start'];
const whole=n=>Number.isSafeInteger(n)&&n>=0&&n<=99999;
const count=(rows,n)=>Array.isArray(rows)?rows.filter(r=>r?.scored===n).length:0;
const last=rows=>Array.isArray(rows)?Number(rows.at(-1)?.scored)||0:0;

export function legNumbers(m,won){
  if(m.festival)return;
  const {playerRows:home,rivalRows:away}=m;
  const data={...m,start:m.startScore,maxima:count(home,180),awayMaxima:count(away,180),
    out:won?last(home):0,awayOut:won?0:last(away)};
  const box=Object.fromEntries(keys.map(k=>[k,data[k]??0]));
  // An actual opportunity from the visit, including a missed finish or
  // a bust. No targets or answers are stored in the results ledger.
  const review=!m.review||Array.isArray(m.review)&&m.review.every(Boolean);
  const attempt=review&&legPractice(m).find(q=>q.k==='finish');
  if(attempt)box.finish=attempt.q;
  const splits=legSplits(m,won);
  if(splits)box.splits=splits;
  return box;
}

// Old and imported saves may be missing the optional coaching figures.
// A rejected addition must never erase the actual result of a leg.
export function withNumbers(row,b){
  if(!b||typeof b!=='object'||!keys.every(k=>whole(b[k])))return row;
  if(b.start<2||b.start>9999||b.doubleHits>b.doubleAttempts||b.doubleHits>1||
    b.chalkOk>b.chalkAttempts||b.auditGood>b.auditTotal||
    b.dartsThrown>row.darts||b.totalScored>row.score||b.totalScored>60*b.dartsThrown||
    b.doubleAttempts>b.dartsThrown||b.maxima*180>row.score||b.awayMaxima*180>row.other||
    b.out>170||b.awayOut>170||b.out>row.score||b.awayOut>row.other||
    (row.won?b.out:b.awayOut)||b.start!==(row.won?row.other:row.score))return row;
  const box=Object.fromEntries(keys.map(k=>[k,b[k]]));
  if(Array.isArray(b.finish)&&b.finish.length===2&&b.finish[0]<=b.start&&
      b.finish[0]>=2&&b.finish[1]>=1&&b.finish[1]<=3&&canFinish(...b.finish))box.finish=b.finish.slice();
  const splits=readSplits(row,b);
  if(splits)box.splits=splits;
  return {...row,box};
}

export function pubRow(m,won){
  return withNumbers({won:won?0:1,score:m.startScore-m.playerScore,other:m.startScore-m.rivalScore,
    darts:m.dartsThrown,awayDarts:m.awayDarts},legNumbers(m,won));
}

export function average(scored,darts){
  return darts?(3*scored/darts).toFixed(1):'–';
}
export function percent(right,attempts){
  return attempts?Math.round(100*right/attempts)+'%':'–';
}
const pub={sets:1,legs:2};

export function matchNumbers(rows,rule=pub){
  if(!Array.isArray(rows)||rows.length<2||rows.length>120||!rule||rule.multi)return null;
  if(!rows.every(r=>r&&[0,1].includes(r.won)&&[r.score,r.other,r.darts,r.awayDarts].every(whole)))return null;
  const totals=Object.fromEntries(keys.map(k=>[k,0]));
  let conceded=0,awayDarts=0,forTeam=0,teamDarts=0,completed=false;
  const cards=[];
  for(const {won,score,other,darts,awayDarts:away,box,game} of rows){
    const r=withNumbers({won,score,other,darts,awayDarts:away},box);
    if(!r.box||completed)return null;
    if(rule.headcount>1||rule.game!=null&&rule.game!=='501'||game!=null&&game!=='501')delete r.box.splits;
    const prior=seriesState(cards,rule);
    for(const k of keys){
      totals[k]=k==='out'||k==='awayOut'?Math.max(totals[k],r.box[k]):totals[k]+r.box[k];
    }
    conceded+=r.other;awayDarts+=r.awayDarts;
    forTeam+=r.score;teamDarts+=r.darts;
    const set=prior.sets[0]+prior.sets[1]+1,leg=prior.legs[0]+prior.legs[1]+1;
    cards.push({...r,set,leg});
    const state=seriesState(cards,rule);
    completed=state.won!==null;
    cards.at(-1).endSet=prior.sets[r.won]!==state.sets[r.won];
  }
  delete totals.start;
  const splits=matchSplits(cards);
  if(splits)totals.splits=splits;
  const state=seriesState(cards,rule);
  return {cards,totals,sets:rule.sets>1,score:state,completed,conceded,awayDarts,forTeam,teamDarts};
}
