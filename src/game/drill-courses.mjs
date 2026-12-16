import {canFinish} from './academy.mjs?v=160';
import {leg,dart} from './drill-checkout.mjs?v=160';

const checkout = 'Finish exactly on a double or red bull. Go past zero, leave one or reach zero any other way and the visit busts.';
const plural = (n,unit) => n+' '+unit+(n===1?'':'s');
const tally = list => list.reduce((total,value)=>total+value,0);
// All scores in these two courses are at most 170. Even a three-dart bogey
// is finishable with four darts. A single dart must still be a legal out.
const live = (score,left) => left>=4 || canFinish(score,left);

// Checkout Cricket. Every scoring mark retires a space on the card.
// Overmarks never earn a discount on the finishing score.
const numbers = [20,19,18,17,16,15,25];
const cricketGames = {
  learn:  {start:301,need:2,cover:36,finish:12},
  club:   {start:501,need:3,cover:30,finish:6},
  expert: {start:560,need:3,cover:18,finish:3}
};
const name = i => i===6?'Bull':String(numbers[i]);
const scoreLeft = (cfg,marks) => cfg.start-marks.reduce((total,n,i)=>total+n*numbers[i],0);
function markFor(hit){
  if(hit==='25'||hit==='BULL')return [6,hit==='25'?1:2];
  const i = numbers.indexOf(Number(hit.slice(1)));
  return [i,hit[0]==='T'?3:hit[0]==='D'?2:1];
}

function mark(s,hit,cfg){
  const [i,value] = markFor(hit);
  const added = i<0 ? 0 : Math.min(value,cfg.need-s.marks[i]);
  const marks = s.marks.map((n,j)=>j===i?n+added:n);
  const used = s.used+1;
  const complete = marks.every(n=>n===cfg.need);
  const failed = !complete && used===cfg.cover;
  const next = complete ? leg(scoreLeft(cfg,marks)) : null;
  const notice = complete ? 'All closed. Finish '+next.left+' in a fresh visit.'
    : failed ? 'Out of darts. Card unfinished.'
    : i<0 ? 'No mark. Pick an open number or bull.'
    : !added ? name(i)+' already closed. No score.'
    : name(i)+(marks[i]===cfg.need?' closed. ':'. ')+plural(added,'mark')+' · '+added*numbers[i]+' off.';
  return {data:{marks,used,leg:next,outcome:failed?'loss':null},notice,end:complete||failed,won:complete};
}
function closeCricket(s,hit,ctx,cfg){
  const shot = dart(s.leg,hit,ctx);
  const outcome = shot.won?'win':shot.leg.visits*3>=cfg.finish?'loss':null;
  const notice = shot.won ? 'Checkout. Card complete.'
    : outcome ? (shot.bust?'Bust. ':'')+'No checkout this time.'
    : shot.bust ? 'Bust. Back to '+shot.leg.left+'.'
    : shot.end ? shot.leg.left+' left for the next visit.' : '';
  return {data:{...s,leg:shot.leg,outcome},notice,end:shot.end,bust:shot.bust,won:shot.won};
}

const cricket = {
  id:'checkout-cricket',title:'Checkout Cricket',group:'finish',house:true,lower:true,
  summary:'Close 20 to 15 and bull. Each mark cuts the score you need to finish.',
  variants:[['learn','Learn · 301'],['club','Club · 501'],['expert','Expert · 560']],
  rules:variant=>{
    const g = cricketGames[variant];
    return [
      'Start on '+g.start+'. Take up to '+g.cover+' darts to mark 20 down to 15 and bull '+(g.need===2?'twice':'three times')+' each, in any order.',
      'Singles, doubles and trebles give 1, 2 and 3 marks. Outer bull gives 1 and red bull 2.',
      'Each new mark takes off the number, or 25 for bull. Spare marks and closed numbers score nothing.',
      'After closing all seven, start a fresh visit with up to '+g.finish+' darts to finish. Miss either limit and you lose.',
      checkout,
      'A bust wipes that visit and costs its spare darts. For a personal best, win in the fewest throws across both stages.'
    ];
  },
  start:()=>({marks:numbers.map(()=>0),used:0,leg:null,outcome:null}),
  land:(s,hit,ctx)=>s.leg ? closeCricket(s,hit,ctx,cricketGames[ctx.variant]) : mark(s,hit,cricketGames[ctx.variant]),
  view:(s,ctx)=>{
    const cfg = cricketGames[ctx.variant];
    const closed = s.marks.filter(n=>n===cfg.need).length;
    const balance = s.leg?s.leg.left:scoreLeft(cfg,s.marks);
    const left = s.leg?cfg.finish-s.leg.visits*3-ctx.visit.length:cfg.cover-s.used;
    const v = {
      lead:balance+' left · '+(s.leg?'Checkout':closed+'/7 closed'),cue:'',target:null,
      stats:[['Marks',tally(s.marks)+'/'+cfg.need*7],['Darts left',left]],
      rows:[['Start',cfg.start],['Mark darts',s.used],['Finish darts',s.leg?.darts||0]],
      cricket:s.marks.map((n,i)=>[name(i),n,cfg.need]),outcome:s.outcome,result:''
    };
    if(s.outcome){
      const won = s.outcome==='win';
      v.lead = won?'Cricket won':'Cricket over';
      v.stats = [['Closed',closed+'/7'],['Throws',ctx.attempts]];
      v.cue = v.result = won ? 'All closed and out in '+plural(ctx.attempts,'dart')
        : s.leg?'All closed · '+balance+' left at the finish':closed+'/7 closed · '+balance+' left';
      if(won)v.record=ctx.attempts;
    }else if(s.leg){
      if(!live(balance,left))v.cue='No out left. Use the rest to practise.';
      else{
        v.remaining=balance;
        v.cue=canFinish(balance,ctx.left)?'Finish on a double or red bull.':'Set up a finish for the next visit.';
      }
    }else{
      const i = s.marks.findIndex(n=>n<cfg.need),gap = cfg.need-s.marks[i];
      const minimum = 7-closed+Number(cfg.need-s.marks[6]===3);
      v.target = i===6 ? (gap===1?'25':'BULL') : ['','S','D','T'][gap]+numbers[i];
      v.cue = minimum>left ? 'Too few darts to close. Practise the open beds.'
        : i===6 ? plural(gap,'bull mark')+' left. Outer 1, red 2.'
        : plural(gap,'mark')+' on '+name(i)+'. Any open bed counts.';
    }
    return v;
  }
};

// Each nine has two short holes, five medium holes and two long holes.
// Hole numbers follow the full card even when playing only the back nine.
const course = [
  [40,3],[61,4],[52,4],[100,5],[32,3],[68,4],[75,4],[110,5],[80,4],
  [56,4],[64,4],[24,3],[104,5],[71,4],[50,3],[78,4],[90,4],[120,5]
];
const advanced = [
  [60,3],[82,4],[126,5],[90,4],[80,3],[96,4],[107,4],[141,5],[100,4],
  [84,4],[98,4],[76,3],[161,5],[110,4],[62,3],[108,4],[116,4],[170,5]
];
const layouts = {
  full:course,front:course.slice(0,9),back:course.slice(9),advanced
};
const holeNumber = (variant,i) => i+(variant==='back'?10:1);
const relative = n => n>0?'+'+n:n===0?'Even':String(n);
function holeResult(cost,par){
  if(cost===1)return 'Hole in one';
  return ({'-3':'Albatross','-2':'Eagle','-1':'Birdie','0':'Par','1':'Bogey','2':'Double bogey'})[cost-par];
}

const golf = {
  id:'checkout-golf',title:'Checkout Golf',group:'finish',house:true,lower:true,
  summary:'Finish one score per hole. Play nine or eighteen and try to beat par.',
  variants:[['full','18 holes'],['front','Front nine'],['back','Back nine'],['advanced','Advanced 18']],
  rules:variant=>[
    'Play '+(layouts[variant].length===18?'18 holes at par 72.':'nine holes at par 36.')+' Each hole starts a fresh visit. Every dart costs one stroke.',
    checkout,'A bust adds one penalty stroke and ends the visit. Go back to the score at the start of that visit.',
    'You can spend up to two strokes over par to finish a hole. If the remaining strokes cannot finish it, pick up and take three over par.',
    'Check your scores on the phone. Your score against par covers completed holes. Try to beat your lowest total.'
  ],
  start:variant=>({charges:[],penalties:0,leg:leg(layouts[variant][0][0]),outcome:null}),
  land:(s,hit,ctx)=>{
    const layout = layouts[ctx.variant],i = s.charges.length,par = layout[i][1];
    const shot = dart(s.leg,hit,ctx),penalties = s.penalties+Number(shot.bust);
    const spent = shot.leg.darts+penalties;
    const pickup = !shot.won && !live(shot.leg.left,par+2-spent);
    if(!shot.won&&!pickup){
      const notice = shot.bust ? 'Bust. Penalty stroke. Back to '+shot.leg.left+'.'
        : shot.end?shot.leg.left+' left on this hole.':'';
      return {data:{...s,leg:shot.leg,penalties},end:shot.end,bust:shot.bust,notice};
    }
    const cost = pickup ? par+3 : spent;
    const charges = [...s.charges,cost],done = charges.length===layout.length;
    const next = done?null:leg(layout[i+1][0]);
    const notice = (pickup?(shot.bust?'Bust. Pick up':'No out. Pick up'):holeResult(cost,par))+' · '+plural(cost,'stroke');
    return {data:{charges,leg:next,penalties:0,outcome:done?'complete':null},
      end:true,bust:shot.bust,won:shot.won,notice};
  },
  view:(s,ctx)=>{
    const layout = layouts[ctx.variant],n = s.charges.length;
    const golf = layout.map(([from,par],i)=>[holeNumber(ctx.variant,i),from,par,s.charges[i]??null]);
    const hole = holeNumber(ctx.variant,Math.min(n,layout.length-1));
    const total = tally(s.charges);
    const par = tally(layout.slice(0,n).map(pair=>pair[1]));
    const pickups = s.charges.filter((cost,i)=>cost===layout[i][1]+3).length;
    const v = {
      golf,hole,outcome:s.outcome,target:null,result:'',
      stats:[['Strokes',total],['To par',relative(total-par)]],
      rows:[['Completed',n+'/'+layout.length],['Booked par',par],['Pickups',pickups]]
    };
    if(!s.leg){
      v.lead='Course complete';
      v.cue=v.result=n+' holes · '+plural(total,'stroke')+' · '+(total===par?'level par':Math.abs(total-par)+(total<par?' under par':' over par'));
      v.record=total;
      return v;
    }
    const current = layout[n][1],spent = s.leg.darts+s.penalties;
    v.remaining=s.leg.left;
    v.lead=s.leg.left+' left · Hole '+hole+' · Par '+current;
    const left=current+2-spent;
    v.cue=plural(left,'stroke')+' left. '+(canFinish(s.leg.left,ctx.left)?'Double or red bull to finish.':'Set up your next visit.');
    v.stats[0]=['This hole',spent];
    v.rows.push(['Card total',total],['Penalties',s.penalties]);
    return v;
  }
};

export const cards=[cricket,golf];
