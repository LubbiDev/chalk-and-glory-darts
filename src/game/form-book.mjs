// Local samples from real, completed singles legs. No guessed positions
// for old saves and no game RNG. The per-dart coordinates stay in Replay.
import {canVisitBust,isPossible3DartVisit,resolveMatchDart,isCheckoutable1Dart,isCheckoutable3Dart,bedToXY,BOARD_MM,xyToBed} from '../engine.mjs?v=152';
import {placement,measuredRelease} from './placement.mjs?v=152';

const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=99999;
const number=n=>n===25||Number.isInteger(n)&&n>=1&&n<=20;
const target=/^(BULL|25|[SDT]([1-9]|1[0-9]|20))$/;
const bool=v=>typeof v==='boolean';
const limit=24;
export const doubleBed=n=>n===25?'BULL':'D'+n;
export const forLeg=s=>!s.opening&&isCheckoutable1Dart(s.from)&&doubleBed(s.from/2)===s.aim;
const waiting=s=>!s.rivalOutside&&isCheckoutable3Dart(s.rival);

// Eight combinations of hits in a visit, in dart order. Keep only the
// frequencies and three common miss destinations. 101 means the first
// and last darts hit T20. A switch to 19 is not a failed third dart.
export function twentyVisits(shots){
  const cells=Array(11).fill(0);
  for(let i=0;i+2<shots.length;i++){
    if(shots[i].left!==3)continue;
    const group=shots.slice(i,i+3);
    if(!group.every((s,j)=>s.left===3-j&&s.aim==='T20'&&!s.opening&&typeof s.hit==='string'))continue;
    let code=0;
    for(const {hit} of group){
      code=(code<<1)|Number(hit==='T20');
      if(hit==='S20')cells[8]++;
      if(/^[SDT]5$/.test(hit))cells[9]++;
      if(/^[SDT]1$/.test(hit))cells[10]++;
    }
    cells[code]++;
    i+=2;
  }
  return cells;
}

const sum=list=>list.reduce((n,x)=>n+x,0);
function recorded(cells,darts){
  if(!Array.isArray(cells)||cells.length!==11||!cells.every(count))return;
  const [zero,c,b,bc,a,ac,ab,all,single,five,one]=cells;
  if(3*(zero+c+b+bc+a+ac+ab+all)>darts||single+five+one>3*zero+2*(a+b+c)+bc+ac+ab)return;
  return cells.slice();
}
export function twentyReport(rows){
  const cells=Array(11).fill(0);
  let legs=0;
  for(const row of rows){
    const visit=recorded(row.twenties,row.darts);
    if(!visit)continue;
    legs++;
    visit.forEach((n,i)=>{cells[i]+=n;});
  }
  const [zero,c,b,bc,a,ac,ab,all,single,five,one]=cells;
  const order=[a+ac+ab+all,b+bc+ab+all,c+bc+ac+all],visits=sum(cells.slice(0,8));
  const hits=sum(order),misses=visits*3-hits;
  return {legs,visits,order,hits,all,misses,single,five,one,other:misses-single-five-one,
    both:ab+all,recovered:c+b+bc,firstMiss:zero+c+b+bc};
}

// Keep one short entry per double used, not a second copy of the match.
// Count the attempts actually aimed at a winning bed. A fortuitous double
// ends the leg and is credited on the scorecard, but isn't aimed accuracy.
function validLeg(row){
  if(!row||!count(row.darts)||!row.darts||!bool(row.won)||!bool(row.lucky)||
     !Array.isArray(row.beds)||row.beds.length>21)return;
  let attempts=0,hits=0;
  const seen=new Set(),beds=[];
  for(const bed of row.beds){
    if(!Array.isArray(bed)||bed.length!==5||!bed.every(count))return;
    const [n,a,h,p,t]=bed;
    if(!number(n)||seen.has(n)||!a||h>a||p>a||t>p||t>h||h-t>a-p)return;
    seen.add(n);beds.push(bed.slice());attempts+=a;hits+=h;
  }
  // Even four maximum darts leave 61 from 301. A rival could win
  // in six before we take our second turn.
  if(row.darts<3||attempts+Number(row.lucky)>Math.max(0,row.darts-5)||hits+Number(row.lucky)!==Number(row.won))return;
  // Older legs can have reliable finishing data without this breakdown.
  const twenties=recorded(row.twenties,row.darts);
  return {darts:row.darts,won:row.won,lucky:row.lucky,beds,...(twenties?{twenties}:{})};
}
export const readForm=raw=>Array.isArray(raw)?raw.slice(-limit).map(validLeg).filter(Boolean):[];

// A resumed card may have a replay that disagrees with the slate.
// Do not infer pressure from a rival score that was never on the board.
function rivalSlate(m){
  const rows=m.rivalRows;
  if(!Array.isArray(rows)||rows[0]?.rem!==m.startScore||rows[0].scored!==null)return false;
  let from=m.startScore;
  for(let i=1;i<rows.length;i++){
    const {rem,scored}=rows[i]||{};
    if(from<2||!count(rem)||rem===1)return false;
    // Reverse a scoring double-in visit and it ends on a legal double.
    if(scored==='BUST'){
      if(!canVisitBust(from)||rem!==from)return false;
    }else if(!isPossible3DartVisit(scored)||rem!==from-scored||!rem&&!isCheckoutable3Dart(from)||
      m.doubleIn&&from===m.startScore&&scored!==0&&!isCheckoutable3Dart(scored))return false;
    from=rem;
  }
  return from===m.rivalScore;
}

function result(m){
  const e=m?.event;
  if(!m?.finished||m.festival||m.partnerDarts||e?.partner||e?.other||e?.special||e?.filmLeg||e?.situation||
    e?.rule?.multi||e?.rule?.headcount>1||[e?.team,e?.opponents].some(side=>side!=null&&(!Array.isArray(side)||side.length!==1))||
    e?.from!=null&&e.from!==m.startScore||e?.away!=null&&e.away!==m.startScore||
    ![301,501].includes(m.startScore)||!Array.isArray(m.playerRows)||m.startScore!==m.playerRows[0]?.rem||
    m.playerRows[0].scored!==null||!count(m.playerScore)||!count(m.rivalScore)||!rivalSlate(m)||
    (m.playerScore===0)===(m.rivalScore===0)||!Array.isArray(m.review)||
    m.review.length!==m.dartsThrown||!m.review.length||!count(m.dartsThrown))return;
  const log=m.review,won=m.playerScore===0,rows=new Map();
  // The winner threw last. In a best of three, the original booking
  // need not name the starter of this leg.
  const starts=m.playerRows.length-m.rivalRows.length+Number(!won);
  if(starts!==0&&starts!==1)return;
  let from=m.startScore,base=from,left=3,inside=!m.doubleIn,attempts=0,lucky=false,visit=1;
  for(const [i,s] of log.entries()){
    if(!measuredRelease(s)||s.ordinal!==i+1||s.from!==from||s.left!==left||
      s.inVisit!=null&&s.inVisit!==3-left||s.opening!==!inside||!target.test(s.aim)||!count(s.rival)||s.rival<2||
      s.rival!==m.rivalRows[visit-starts]?.rem||s.rivalOutside&&(!m.doubleIn||s.rival!==m.startScore)||
      !target.test(s.hit)&&s.hit!=='MISS')return;
    const r=resolveMatchDart(from,s.hit,{doubleIn:!!m.doubleIn,isIn:inside,visitStartScore:base});
    if(s.bust!==r.bust||s.won!==r.doubledOut||r.newScore!==s.after||s.won&&i!==log.length-1)return;
    if(forLeg(s)){
      const n=from/2,bed=rows.get(n)||[n,0,0,0,0];
      attempts++;bed[1]++;bed[2]+=Number(s.won);
      if(waiting(s)){bed[3]++;bed[4]+=Number(s.won);}
      rows.set(n,bed);
    }else if(s.won)lucky=true;
    inside=inside||r.doubledIn;
    from=s.after;
    if(--left===0||s.bust||s.won){
      const row=m.playerRows[visit++];
      if(row?.rem!==from||row.scored!==(s.bust?'BUST':base-from))return;
      base=from;left=3;
    }
  }
  if(left!==3||visit!==m.playerRows.length||from!==m.playerScore||won!==log.at(-1).won||attempts+Number(lucky)!==m.doubleAttempts||
     Number(won)!==m.doubleHits)return;
  return validLeg({darts:log.length,won,lucky,beds:[...rows.values()],twenties:twentyVisits(log)});
}

export function noteForm(book,m){
  const sample=result(m);
  if(!sample||!book?.finish||m.example)return false;
  book.finish.form=[...readForm(book.finish.form),sample].slice(-limit);
  return true;
}
function totals(rows){
  const results=new Map();
  let attempts=0,hits=0,lucky=0;
  for(const row of rows){
    if(row.lucky)lucky++;
    for(const [n,a,h,p,t] of row.beds){
      const bed=results.get(n)||{n,a:0,h:0,p:0,t:0};
      bed.a+=a;bed.h+=h;bed.p+=p;bed.t+=t;attempts+=a;hits+=h;
      results.set(n,bed);
    }
  }
  const beds=[...results.values()].sort((a,b)=>b.a-a.a||b.n-a.n);
  return {legs:rows.length,attempts,hits,lucky,beds};
}
export function formBook(book){
  const all=readForm(book?.finish?.form);
  return {...totals(all),twenties:twentyReport(all),recent:totals(all.slice(-6)),earlier:totals(all.slice(0,-6))};
}

export function groupShots(shots,filter='all'){
  const points=[];
  for(const shot of shots||[]){
    const p=placement(shot);
    if(!p||filter==='finishes'&&!forLeg(shot)||filter==='trebles'&&shot.aim[0]!=='T')continue;
    points.push({...p,shot,hit:shot.aim===shot.hit});
  }
  const n=points.length;
  if(!n)return {points};
  const ordered=points.map(p=>p.mm).sort((a,b)=>a-b);
  const median=(ordered[(n-1)>>1]+ordered[n>>1])/2;
  return {points,median,hits:points.filter(p=>p.hit).length,
    firstMiss:points.find(p=>!p.hit),lastFinish:points.findLast(p=>forLeg(p.shot))};
}

// A read-only worked example. Resolve the actual contacts rather than
// pairing a fabricated accuracy figure with the scoreboard. The two
// single twenties in the second visit are deliberately very different.
export function workedLeg(){
  const sample={example:true,finished:true,event:{title:'The practice board',kind:'friendly',game:'501',from:501,away:501,first:true},
    startScore:501,playerScore:501,rivalScore:501,playerRows:[{scored:null,rem:501}],rivalRows:[{scored:null,rem:501}],
    dartsThrown:0,awayDarts:0,review:[],doubleIn:false,doubleHits:0,doubleAttempts:0,totalScored:0};
  const aimCodes=[...Array(9).fill('T20'),'T19','D12','D6'];
  const offsets=[[1.5,-2.1],[-5.5,1.3],[7.8,2.1],[-2,-.6],[.5,5.3],[-1.5,22],
    [3.4,-1.2],[-7.2,2.6],[2.1,-9.9],[-2,-1.2],[0,-5.8],[0,5.2]];
  const opponent=[['T20','T20','S20'],['T20','T20','S20'],['S20','S20','S20'],['T20','T17','BULL']];
  for(let i=0;i<4;i++){
    const base=sample.playerScore,away=sample.rivalScore;
    for(let j=0;j<3;j++){
      const index=3*i+j,aim=aimCodes[index],aimPoint=bedToXY(aim,{rng:()=>.5});
      const [right,up]=offsets[index],rad=Math.hypot(aimPoint.x,aimPoint.y);
      const dx=aim[0]==='D'?up*aimPoint.x/rad:right;
      const dy=aim[0]==='D'?up*aimPoint.y/rad:up;
      const end={x:aimPoint.x+BOARD_MM*dx,y:aimPoint.y+BOARD_MM*dy};
      const hit=xyToBed(end.x,end.y)?.code||'MISS',from=sample.playerScore;
      const r=resolveMatchDart(from,hit,{visitStartScore:base});
      const shot={aim,hit,from,after:r.newScore,bust:r.bust,won:r.doubledOut,opening:false,delivery:'classic',
        left:3-j,ordinal:index+1,inVisit:j,rival:away,rivalOutside:false,aimPoint,
        // A worked example. Give the two preceding darts explicit lies
        // so the player can see the same sight line in Throw Lab.
        flight:{end,embedded:true,entryPitch:[-.21,-.15,-.11][j],entryYaw:[.06,-.04,.02][j],entryRoll:[.35,.68,.27][j]}};
      sample.review.push(shot);
      sample.playerScore=r.newScore;sample.dartsThrown++;
      if(forLeg(shot))sample.doubleAttempts++;
    }
    sample.playerRows.push({rem:sample.playerScore,scored:base-sample.playerScore});
    for(const hit of opponent[i]){
      sample.rivalScore=resolveMatchDart(sample.rivalScore,hit,{visitStartScore:away}).newScore;
      sample.awayDarts++;
    }
    sample.rivalRows.push({rem:sample.rivalScore,scored:away-sample.rivalScore});
  }
  sample.totalScored=501-sample.playerScore;
  return sample;
}
