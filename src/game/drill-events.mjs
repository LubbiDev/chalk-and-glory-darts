// Solo events. Each new leg starts with a fresh visit.
import {bedValue} from '../engine.mjs?v=175';
import {leg, dart} from './drill-checkout.mjs?v=175';
import {canFinish} from './academy.mjs?v=175';

const finishRule = 'Finish exactly on a double or red bull. Going past zero, leaving one or reaching zero any other way busts the visit.';
const doubleRule = 'Open on any double or red bull. It scores. Earlier darts count as throws but score nothing.';
const bustRule = 'A bust restores the visit’s starting score and costs the rest of that visit. You stay open.';
const gate = n => n === 21 ? 'BULL' : 'D'+n;
const bedName = code => code === 'BULL' ? 'red bull' : code;
const plural = (n,word) => n+' '+word+(n===1?'':'s');
const options = (...limits) => limits.map(n => [String(n), n===3?'One visit':n+' darts']);

// In a limited leg, a bust spends the rest of that visit. The uncapped
// courses measure actual throws, including every dart that missed the opener.
const used = (l,ctx) => l.visits*3+(3-ctx.left);
const openers = [...Array.from({length:20},(_,i)=>2*(i+1)),50];

// Beyond three darts, each extra dart lifts the maximum and its high
// bogeys by 60. Check the opening double separately when it is still due.
function reachable(score,left){
  return left>3 ? canFinish(Math.max(2,score-60*(left-3)),3) : canFinish(score,left);
}
function live(l,left){
  if(l.open)return reachable(l.left,left);
  if(l.required)return reachable(l.left-bedValue(l.required),left-1);
  return openers.some(value=>reachable(l.left-value,left-1));
}

function take(s, hit, ctx, limit, settle){
  const shot = dart(s.leg,hit,ctx);
  const data = {...s,leg:shot.leg};
  const ended = shot.won || (limit>0 && shot.leg.visits*3>=limit);
  if(ended){
    const {data:next,notice} = settle(data,shot.won,used(s.leg,ctx)+1);
    return {data:next,end:true,won:shot.won,bust:shot.bust,notice:shot.bust?'Bust. '+notice:notice};
  }
  const l = shot.leg;
  const spare = limit-(shot.end?l.visits*3:used(s.leg,ctx)+1);
  const notice = limit&&!live(l,spare) ? (shot.bust?'Bust. ':'')+'No finish left. Practise the rest.'
    : shot.bust ? 'Bust. Back to '+l.left+'.'
    : shot.ignored ? 'No score. Open on '+(l.required?bedName(l.required):'a double or red bull')+'.'
    : !s.leg.open ? 'In on '+bedName(hit)+'. '+l.left+' left.'
    : shot.end ? l.left+' left. New visit.' : '';
  return {data,end:shot.end,notice,bust:shot.bust};
}

function board(s, label, stats, rows, result, record){
  const outcome = s.outcome || null;
  const lead = {complete:'Event complete',win:'You win',loss:'Event over'}[outcome] || label;
  return {lead,cue:outcome?result:'',stats,rows,target:null,
    outcome,result:outcome?result:'',...(record==null?{}:{record})};
}

function score(s, ctx, label, limit, stats, rows, result, record){
  const l = s.leg;
  const v = board(s,label,stats,[...rows,['Leg darts',l.darts]],result,record);
  if(v.outcome)return v;
  v.lead = l.left+' left · '+label;
  const left = limit-used(l,ctx);
  if(limit&&!live(l,left)){
    v.cue = 'No finish left. Practise with '+plural(left,'dart')+'.';
    return v;
  }
  if(l.open){
    v.remaining = l.left;
    v.cue = canFinish(l.left,ctx.left)?'Finish on a double or red bull.':'Set up your next visit.';
  }else{
    v.target = l.required;
    v.cue = 'Open on '+(l.required?bedName(l.required):'a double or red bull')+'.';
  }
  if(limit)v.cue += ' '+plural(left,'dart')+' left.';
  return v;
}

const circuit = {
  id:'gate-101', title:'101 Opening Circuit', group:'events', house:true,
  summary:'Open each 101 on a different double. Quick finishes earn more points.',
  rules:[
    'Play 21 legs of 101. Start on D1, then D2 in leg two, up to D20. Open the last leg on red bull.',
    'Only the named opener starts scoring. It counts towards 101. You have 12 darts per leg.',
    finishRule,bustRule,
    'Earn 1 point for each finish and 1 per spare dart. If you miss the finish, move on with no points for that leg.'
  ],
  start:()=>({n:1,points:0,closed:0,leg:leg(101,{required:'D1'})}),
  land:(s,hit,ctx)=>take(s,hit,ctx,12,(d,won,spent)=>{
    const points = won ? 13-spent : 0;
    const bank = {...d,points:d.points+points,closed:d.closed+Number(won)};
    const data = d.n===21 ? {...bank,outcome:'complete'}
      : {...bank,n:d.n+1,leg:leg(101,{required:gate(d.n+1)})};
    return {data,notice:won?'101 out. '+plural(points,'point')+' earned.':'No finish. No points this leg.'};
  }),
  view:(s,ctx)=>score(s,ctx,'Leg '+s.n+'/21',12,[['Points',s.points],['Finishes',s.closed]],
    [['Opener',bedName(gate(s.n))]],s.points+' points · '+s.closed+'/21 finished',s.points)
};

const stages = [101,151,201,251,301];
const cup = {
  id:'double-in-cup', title:'Double-In Cup', group:'events', house:true,
  summary:'Survive five longer legs, from 101 to 301. Twelve darts in each.',
  rules:[
    'Play 101, 151, 201, 251 and 301 in order. Finish each within 12 darts to stay in the cup.',
    doubleRule,finishRule,bustRule,
    'Fail to finish any leg and you’re out. Close 301 to win the cup.'
  ],
  start:()=>({passed:0,leg:leg(101,{doubleIn:true})}),
  land:(s,hit,ctx)=>take(s,hit,ctx,12,(d,won)=>{
    const passed = d.passed+Number(won);
    const data = !won ? {...d,outcome:'loss'} : passed===stages.length ? {...d,passed,outcome:'win'}
      : {passed,leg:leg(stages[passed],{doubleIn:true})};
    return {data,notice:won?d.leg.start+' out in '+plural(d.leg.darts,'dart')+'.':'Four visits gone. Cup run over.'};
  }),
  view:(s,ctx)=>score(s,ctx,'Round '+Math.min(5,s.passed+1)+'/5',12,
    [['Closed',s.passed+'/5'],['Started',s.leg.start]],[],
    s.outcome==='win'?'Cup won · 5/5 finished':s.passed+'/5 finished · out on '+s.leg.start,s.passed)
};

const gateRun = {
  id:'gate-301', title:'301 Opening Run', group:'events', house:true, lower:true,
  summary:'Open 301 on each named double. Finish the course in as few darts as you can.',
  variants:[['all','All 20 doubles'],['1','D1 to D5'],['6','D6 to D10'],['11','D11 to D15'],['16','D16 to D20']],
  rules:[
    'Play 301 once per double, in order. Take all twenty from D1 to D20 or choose five.',
    'Only the named double opens that leg. It scores. Missed openers still count as throws.',
    finishRule,'A bust restores the visit’s starting score. You stay open. Keep trying until you finish.',
    'Count every throw across the course. Try to beat your lowest total.'
  ],
  start:variant=>{
    const first = variant==='all'?1:Number(variant);
    return {first,count:variant==='all'?20:5,closed:0,leg:leg(301,{required:gate(first)})};
  },
  land:(s,hit,ctx)=>take(s,hit,ctx,0,d=>{
    const closed = d.closed+1;
    const data = closed===d.count ? {...d,closed,outcome:'complete'}
      : {...d,closed,leg:leg(301,{required:gate(d.first+closed)})};
    return {data,notice:'301 out in '+plural(d.leg.darts,'dart')+'.'};
  }),
  view:(s,ctx)=>score(s,ctx,'Leg '+Math.min(s.closed+1,s.count)+'/'+s.count,0,
    [['Darts',ctx.attempts],['Finished',s.closed]], [['Opener',s.leg.required]],
    s.closed+' legs · '+ctx.attempts+' darts',ctx.attempts)
};

const average = {
  id:'average-booster', title:'Average Booster', group:'events', house:true,
  summary:'Open and close ten legs on doubles. Build your three-dart average.',
  variants:[['101','101 to 110'],['111','111 to 120'],['121','121 to 130'],['all','All three stages']],
  rules:[
    'Play each score in your band once, going up by one per leg. All three stages take 30 legs from 101 to 130.',
    doubleRule,finishRule,'On a bust, the visit scores nothing. You stay open. Keep throwing until you finish.',
    'Your three-dart average is three times the points scored divided by all darts thrown. Count misses and busts too.'
  ],
  start:variant=>{
    const first = variant==='all'?101:Number(variant);
    return {count:variant==='all'?30:10,closed:0,bank:0,leg:leg(first,{doubleIn:true})};
  },
  land:(s,hit,ctx)=>take(s,hit,ctx,0,d=>{
    const closed = d.closed+1,bank = d.bank+d.leg.start;
    const data = closed===d.count ? {...d,closed,bank,outcome:'complete'}
      : {...d,closed,bank,leg:leg(d.leg.start+1,{doubleIn:true})};
    return {data,notice:d.leg.start+' finished in '+plural(d.leg.darts,'dart')+'.'};
  }),
  view:(s,ctx)=>{
    const total = s.bank+(s.leg.done?0:s.leg.start-s.leg.left);
    const avg = (ctx.attempts?3*total/ctx.attempts:0).toFixed(2);
    return score(s,ctx,'Leg '+Math.min(s.count,s.closed+1)+'/'+s.count,0,
      [['3-dart avg',avg],['Finished',s.closed]], [['Scored',total],['Darts',ctx.attempts]],
      s.closed+' legs · '+avg+' three-dart average',Number(avg));
  }
};

// A series ends as soon as either side has enough legs and the required lead.
// The house takes each missed finish. It never throws or gets a reply.
function series({goals, margin=1, makeLeg}){
  return {
    start:()=>({round:0,you:0,house:0,leg:makeLeg(0,0)}),
    land:(s,hit,ctx)=>take(s,hit,ctx,Number(ctx.variant),(d,won)=>{
      const you = d.you+Number(won),house = d.house+Number(!won);
      const clinched = Math.max(you,house)>=goals[d.round] && Math.abs(you-house)>=margin;
      const tally = you+'–'+house;
      const next = d.round+1;
      if(clinched && (!won || next===goals.length)){
        return {data:{...d,you,house,outcome:won?'win':'loss'},
          notice:(won?'You win ':'House wins ')+tally+'.'};
      }
      if(clinched)return {
        data:{round:next,you:0,house:0,leg:makeLeg(next,0)},
        notice:'Round '+next+' won '+tally+'. Scores reset.'
      };
      return {
        data:{...d,you,house,leg:makeLeg(d.round,you+house)},
        notice:(won?'Your leg. ':'House takes the leg. ')+tally+'.'
      };
    }),
    view:(s,ctx)=>{
      const goal = goals[s.round],round = s.round+1;
      const extra = margin===2 && Math.min(s.you,s.house)>=goal-1;
      const label = (goals.length>1?'R'+round+' · ':'')+(extra?'Lead by two':'First to '+goal);
      const tally = s.you+'–'+s.house;
      const won = s.outcome==='win',race = goals.length===1;
      const result = (won?'Won ':'Lost ')+tally+(race?' · '+plural(ctx.attempts,'dart'):won?' in the final':' in round '+round);
      const record = race?(won?ctx.attempts:null):s.round+Number(won);
      return score(s,ctx,label,Number(ctx.variant),[['You',s.you],['House',s.house]],
        [['Round',round+'/'+goals.length],['Leg starts',s.leg.start]],result,record);
    }
  };
}

const six = {
  id:'six-at-201', lower:true, winDarts:true, title:'First to Six · 201', group:'events', house:true,
  summary:'Double in, double out on 201. Race the house to six legs.',
  variants:options(9,12,15),
  rules:v=>[
    'Take 201 out in '+v+' darts or fewer to win a leg. Otherwise the house takes it. First to six wins.',
    doubleRule,finishRule,bustRule,
    'Your best is the fewest darts you throw in a win.'
  ],
  ...series({goals:[6],makeLeg:()=>leg(201,{doubleIn:true})})
};

const bigCatch = {
  id:'catch-170', title:'170 Cup', group:'events', house:true,
  summary:'Chase 170 through five knockout rounds. Beat the house to the cup.',
  variants:options(9,12),
  rules:v=>[
    'Start each leg on 170. Score straight away. Finish in '+v+' darts or fewer to win the leg. Otherwise it goes to the house.',
    'Best of 5, 7, 9, 11 then 13 legs. Win 3, 4, 5, 6 then 7 to take the cup. Lose a round and you’re out.',
    finishRule,'A bust wipes that visit’s score and costs the rest of the visit.'
  ],
  ...series({goals:[3,4,5,6,7],makeLeg:()=>leg(170)})
};

// Five original sets of deciding finishes. Each extra leg cycles the same set.
const finishes = [
  [24,32,40,52,48],
  [41,56,64,60,70,76],
  [60,82,68,87,72,90,96],
  [81,102,84,107,88,110,94,100],
  [100,121,104,130,120,132,140,161,170],
];
const crown = {
  id:'finish-crown', title:'The Finish Crown', group:'events', house:true,
  summary:'Five rounds of championship finishes. Win each by two clear legs.',
  variants:options(6,3),
  rules:v=>[
    'Play our five sets of finishes, from 24 up to 170. Each round repeats its list when needed.',
    'Score straight away. '+(v==='3'?'Take out the score in one visit. A bust loses the leg.':
      'Finish in two visits. A bust wipes the score for that visit and costs its remaining darts.'),
    finishRule,'Take the finish to win the leg or the house gets it. Race to 5, 6, 7, 8 then 9 legs.',
    'Win by two. At 4–4 in the first round, for example, play until one side leads by two. Lose a round and you’re out.'
  ],
  ...series({goals:finishes.map(list=>list.length),margin:2,
    makeLeg:(r,n)=>leg(finishes[r][n%finishes[r].length])})
};

const stops = [
  {name:'Group 1',total:40},
  {name:'Group 2',ring:'D'},
  {name:'Last 16',total:60},
  {name:'Quarter-final',checkout:48},
  {name:'Semi-final',ring:'T'},
  {name:'Final',checkout:72},
];
function stopState(n){
  const from = stops[n].checkout;
  return {n,leg:from?leg(from):null};
}
function advanceStop(s,won){
  const next = s.n+1;
  if(!won)return {data:{...s,outcome:'loss'},notice:'Out in '+stops[s.n].name+'.'};
  if(next===stops.length)return {data:{...s,outcome:'win'},notice:'All six stages cleared.'};
  return {data:stopState(next),notice:stops[s.n].name+' cleared.'};
}
const passport = {
  id:'passport-cup',title:'Passport Cup',group:'events',house:true,
  summary:'Six stages in order. Clear each in one visit to stay in the cup.',
  rules:[
    'In the groups, score 40 or more, then hit any double or red bull. Score 60 or more in the last 16.',
    'Finish 48 in the quarter-final, hit any treble in the semi-final and finish 72 to lift the cup.',
    'Each stage starts a new visit. You have up to three darts. A failed visit or a bust knocks you out.',
    'On the two finishes, start scoring straight away. '+finishRule
  ],
  start:()=>stopState(0),
  land:(s,hit,ctx)=>{
    if(s.leg)return take(s,hit,ctx,3,advanceStop);
    const {total,ring} = stops[s.n];
    const won = total ? [...ctx.visit,hit].reduce((sum,h)=>sum+bedValue(h),0)>=total
      : hit[0]===ring || (ring==='D' && hit==='BULL');
    if(won||ctx.left===1)return {...advanceStop(s,won),end:true,won};
    return {data:s,end:false,notice:''};
  },
  view:(s,ctx)=>{
    const step = stops[s.n],closed = s.n+Number(s.outcome==='win');
    const stats = [['Stage',s.n+1],['Cleared',closed+'/6']];
    const result = s.outcome==='win'?'Cup won · 6/6 cleared':closed+'/6 cleared · out in '+step.name;
    if(s.leg)return score(s,ctx,step.name,3,stats,[],result,closed);
    const v = board(s,step.name,stats,[],result,closed);
    if(v.outcome)return v;
    if(step.total){
      const points = ctx.visit.reduce((sum,h)=>sum+bedValue(h),0);
      v.lead += ' · '+points+' scored';
      v.cue = 'Score '+step.total+' or more in this visit.';
    }else v.cue = step.ring==='D'?'Hit any double or red bull.':'Hit any treble.';
    return v;
  }
};

const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const week = ['S20','S19','S18','D16','D8','T20','BULL'];
const waiting = {
  id:'waiting-room',title:'Waiting Room',group:'events',house:true,
  summary:'One target on Monday. Add a new bed each day until Sunday’s full set.',
  variants:[['today','Today'],...days.map((day,i)=>[String(i+1),day+' · '+(i+1)])],
  rules:[
    'Play today’s set or choose a day. Monday starts with S20. Add S19, S18, D16, D8, T20 and finally red bull on Sunday.',
    'Start from S20 each time. Each target gets a fresh visit. Hit the named bed in up to three darts for one point.',
    'Either single area counts for a single. Hit or miss, move on. Your best is the percentage of targets hit.'
  ],
  start:(variant,ctx)=>{
    // Day zero is Thursday. Take the weekday once, so a late session keeps its set.
    const count = variant==='today'?((ctx.day%7+10)%7)+1:Number(variant);
    return {count,n:0,hits:0};
  },
  land:(s,hit,ctx)=>{
    const won = hit===week[s.n];
    if(!won&&ctx.left>1)return {data:s,end:false,notice:''};
    const n = s.n+1,hits = s.hits+Number(won);
    const data = n===s.count?{...s,n,hits,outcome:'complete'}:{...s,n,hits};
    return {data,end:true,won,notice:bedName(week[s.n])+(won?' hit. One point.':' missed. No point.')};
  },
  view:s=>{
    const day = days[s.count-1],rate = Math.round(100*s.hits/s.count);
    const v = board(s,day+' · '+Math.min(s.n+1,s.count)+'/'+s.count,
      [['Hits',s.hits],['Targets',s.count]],[],day+' · '+s.hits+'/'+s.count+' hit · '+rate+'%',rate);
    if(!v.outcome){
      v.target = week[s.n];
      v.cue = 'Hit '+bedName(v.target)+' in this visit.';
    }
    return v;
  }
};

export const cards = [circuit,cup,gateRun,six,average,bigCatch,crown,passport,waiting];
