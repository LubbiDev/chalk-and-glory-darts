// Summer invitationals deliberately use a separate scorecard. A quadruple
// is never a legal target in a normal leg or an Academy checkout exercise.
import { SECTOR_INDEX, xyToBed, parseBedCode } from '../engine.mjs?v=160';
import { throwBotDart } from '../bots.mjs?v=160';
export const QUAD_IN=.49;
export const QUAD_OUT=.65;
export const numbers=[20,19,18,17,16,15,25];
export const cricketMark=code=>code==='BULL'?2:code==='25'?1:/^[SDT](1[5-9]|20)$/.test(code)?code[0]==='T'?3:code[0]==='D'?2:1:0;
// Each hit has three mutually exclusive uses. Fill the blank spaces first,
// score any surplus while the opponent is open, and discard the rest.
function fillTarget(row,i,code){
  const raw=cricketMark(code);
  const marks=Math.min(raw,3-row[i]);
  row[i]+=marks;
  return {marks,spare:raw-marks};
}
// Older scorecards kept the unadjusted ring value in the replay. The
// sequence of our hits and actual points fully determines the split.
export function restoreCricketMarks(match){
  if(match.festival?.kind!=='cricket'||!match.review?.some(d=>d.blocked===undefined))return;
  const row=Array(7).fill(0);
  for(const shot of match.review){
    const {sector}=parseBedCode(shot.hit),i=numbers.indexOf(sector);
    const {marks,spare}=i<0?{marks:0,spare:0}:fillTarget(row,i,shot.hit);
    const extra=shot.points?spare:0;
    Object.assign(shot,{marks,extra,blocked:spare-extra});
  }
  const {side,visit}=match.festival;
  if(side===0&&visit?.length){
    const current=match.review.slice(-visit.length);
    visit.forEach((hit,i)=>{
      const shot=current[i];
      if(shot?.hit===hit.code)Object.assign(hit,{marks:shot.marks,extra:shot.extra,blocked:shot.blocked});
    });
  }
}
export function festivalBed(kind,pt,bed){
  const target=bed||xyToBed(pt.x,pt.y)||parseBedCode('MISS');
  if(kind!=='quad'||target.ring!=='S')return target;
  const r=Math.hypot(pt.x,pt.y);
  return r>=QUAD_IN-1e-9&&r<=QUAD_OUT+1e-9?{...target,sub:'Q',ring:'Q',code:'Q'+target.sector,value:target.sector*4}:target;
}
export function festivalPoint(sector){
  const a=SECTOR_INDEX[sector]*Math.PI/10,r=(QUAD_IN+QUAD_OUT)/2;
  return {x:r*Math.sin(a),y:r*Math.cos(a)};
}
const blank=()=>({marks:Array(7).fill(0),score:0,turns:0,darts:0});
export const startFestival=(kind,first=true)=>({kind,side:first?0:1,sides:[blank(),blank()],won:null,visit:[],history:[]});
export function addHit(state,bed){
  if(state.won!==null||state.visit.length===3||!bed)return false;
  const {sides,visit,kind,side}=state,player=sides[side],rival=sides[1-side];
  let points=0,marks=0,extra=0,blocked=0;
  if(kind==='quad')points=bed.value;
  else {
    const i=numbers.indexOf(bed.sector);
    if(i!==-1){
      const credit=fillTarget(player.marks,i,bed.code);
      marks=credit.marks;
      if(rival.marks[i]<3)extra=credit.spare;
      else blocked=credit.spare;
      points=extra*bed.sector;
    }
  }
  player.darts++;
  player.score+=points;
  visit.push({code:bed.code,points,marks,extra,blocked});
  if(kind==='cricket'&&player.score>=rival.score&&player.marks.every(n=>n===3))state.won=side;
  if(visit.length===3||state.won!==null){
    player.turns++;
    if(kind==='quad'&&player.turns>=3&&player.turns===rival.turns&&player.score!==rival.score){
      state.won=player.score>rival.score?side:1-side;
    }
  }
  return true;
}
export const visitPoints=state=>state.visit.reduce((n,d)=>n+d.points,0);
export function nextSide(state){
  if(state.won!==null||state.visit.length!==3)return false;
  state.history.push({side:state.side,hits:state.visit,points:visitPoints(state)});
  state.visit=[];
  state.side=1-state.side;
  return true;
}
// Check for a winning dart before choosing whether to score or defend.
// Marks close the bed first. Only the surplus can erase a points deficit.
function cricketOut(s){
  if(s.won!==null||s.visit.length>=3)return;
  const me=s.sides[s.side],them=s.sides[1-s.side];
  const gap=Math.max(0,them.score-me.score);
  const last=me.marks.findIndex(n=>n<3);
  if(me.marks.some((n,i)=>n<3&&i!==last))return;
  let best;
  for(let i=0;i<numbers.length;i++){
    if(last!==-1&&last!==i||gap&&them.marks[i]===3)continue;
    const bed=numbers[i],close=3-me.marks[i],extra=Math.ceil(gap/bed);
    const marks=close+extra;
    if(!marks||marks>(bed===25?2:3)||best&&marks>=best.marks)continue;
    const code=bed===25?(marks===1?'25':'BULL'):'SDT'[marks-1]+bed;
    best={code,marks,close,extra};
  }
  return best;
}
export function cricketTarget(s,style='',finishFirst=true){
  if(s.won!==null||s.visit.length>=3)return null;
  const out=finishFirst&&cricketOut(s);
  if(out)return out.code;
  const self=s.sides[s.side],other=s.sides[1-s.side];
  const open=i=>self.marks[i]<3, gap=other.score-self.score;
  const live=numbers.findIndex((_,i)=>!open(i)&&other.marks[i]!==3);
  const need=numbers.filter((_,i)=>open(i));
  const ahead=gap<=0;
  const attack=live!==-1 && (!need.length||(!ahead&&(gap>=40||need.length===1))||(['flash','gauge'].includes(style)&&gap>-25));
  const block=numbers.find((_,i)=>open(i)&&other.marks[i]===3);
  const target=attack?numbers[live]:block||need[0]||20;
  if(target===25)return 'BULL';
  const i=numbers.indexOf(target);
  return (self.marks[i]===2&&other.marks[i]===3?'S':'T')+target;
}
// Use exactly the same motor scatter and flow as a scoring visit. Bot
// decisions use only the revealed marks and points before the dart.
export function festivalTurn(state,bot,rng=Math.random,finishFirst=true){
  const throws=[];
  while(state.visit.length<3 && state.won===null){
    const quad=state.kind==='quad';
    const chase=state.sides[state.side].score<state.sides[1-state.side].score;
    const goForFour=quad&&(chase||rng()<.67);
    const number=bot.firstBed==='T19'?19:20;
    const aim=quad?(goForFour?'S':'T')+number:cricketTarget(state,bot.signature,finishFirst);
    const shot=throwBotDart(bot,{rem:501,rivalScore:501,dartsLeft:3-state.visit.length,
      aimOverride:aim,aimPoint:goForFour?festivalPoint(number):null,rng});
    const landed=festivalBed(state.kind,shot,shot.landed);
    addHit(state,landed);
    throws.push({...shot,landed,isWin:state.won===state.side});
  }
  return throws;
}
export function festivalHint(s){
  if(s.kind==='quad')return 'The blue and gold ring scores four times the number. Q20 is worth 80. Three visits each, then extra visits if tied.';
  if(s.won!==null)return s.won===0?'All seven closed and at least level on points. You win.':'They closed all seven and matched or beat your points.';
  if(s.side!==0)return 'Watch their marks. They can score where you’re still open.';
  if(s.visit.length>=3)return 'Visit over. Call only the extra points.';
  const [me,them]=s.sides,out=cricketOut(s);
  if(out){
    const bed=out.code==='25'?'Outer bull':out.code==='BULL'?'Centre bull':out.code;
    const why=!out.close?'All closed. Extra marks score.':out.extra?
      out.close+' to close, '+out.extra+' to score.':out.close+(out.close===1?' mark':' marks')+' to close.';
    return bed+' wins. '+why;
  }
  const code=cricketTarget(s);
  if(me.marks.every(n=>n===3))return 'All closed. Score extra points on a number they still have open. Try '+code+'.';
  if(them.score>me.score)return 'You trail by '+(them.score-me.score)+'. Extra hits score until both sides close a number. Try '+code+'.';
  return 'Close 20 to 15 and bull in any order. A treble makes three marks. The bull rings count one and two. Try '+code+'.';
}
