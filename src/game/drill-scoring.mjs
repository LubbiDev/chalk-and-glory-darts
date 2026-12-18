// Only landed beds count. The session owns the current three darts.
// These drills keep totals, the current objective and any unfinished leg.
import {bedValue, isCheckoutable1Dart, parseBedCode} from '../engine.mjs?v=176';
import {canFinish} from './academy.mjs?v=176';
import {leg, dart} from './drill-checkout.mjs?v=176';

const sector=hit=>parseBedCode(hit).sector;
const twenty=hit=>sector(hit)===20;
const wide=hit=>[1,5].includes(sector(hit));
const centre=hit=>hit==='25'||hit==='BULL';
const points=hits=>hits.reduce((n,hit)=>n+bedValue(hit),0);
const count=(hits,test)=>hits.filter(test).length;
const darts=n=>n+(n===1?' dart':' darts');
const visits=n=>n+(n===1?' visit':' visits');
const signed=n=>(n>0?'+':'')+n;
const scoring=card=>({group:'scoring',...card});
const live=(lead,cue,target,stats,rows=[])=>({lead,cue,target,stats,rows,outcome:null,result:''});
function done(outcome,result,record,stats,rows=[]){
  const lead=outcome==='win'?'Challenge won':outcome==='loss'?'Challenge over':'Score recorded';
  return {lead,cue:result,stats,rows,target:null,outcome,result,...(record==null?{}:{record})};
}
const end=(data,notice,won=false,bust=false)=>({data,notice,won,bust,end:true});
const bustRule='Go over, leave 1 or reach zero without a double or red bull and you bust. You lose the visit’s points and any spare darts in it.';
const outRule='Finish on a double or red bull. '+bustRule;
// A bust uses the rest of the visit. Keep the real dart counter intact.
function outView(current,budget,ctx,cue,stats,rows=[],setup=false){
  const left=budget-current.visits*3-ctx.visit.length;
  // Leaving a double is possible if one extra dart could take out the score.
  const budgetForOut=left+Number(setup);
  // On the longer ladder, each extra dart raises the maximum and
  // the high bogeys by 60. For example, 229 cannot go in four.
  const noOut=budgetForOut<=3?!canFinish(current.left,budgetForOut):
    !canFinish(Math.max(2,current.left-60*(budgetForOut-3)),3);
  const note=!noOut?cue:setup?'No setup possible. Use the rest to practise.':
    'No finish left. Use these darts to practise.';
  return {...live(current.left+' left · '+darts(left),note,null,stats,rows),
    ...(setup||noOut?{}:{remaining:current.left})};
}
function carry(s,r,budget){
  const left=budget-r.leg.visits*3;
  const notice=r.bust?'Bust · back to '+r.leg.left:r.end?r.leg.left+' left · '+darts(left):'';
  return {data:{...s,chase:r.leg},end:r.end,bust:r.bust,notice};
}

const straightPoints=scoring({
  id:'straight-points',title:'Straight Points',house:true,
  summary:'Build your best run on 20 in 30 darts. Watch the neighbours.',
  rules:[
    'Throw ten visits. A single 20 adds 1 point and a treble 20 adds 3.',
    'Double 20, any 1 or 5, a bounce-out or a dart off the board reset the run. Other beds leave your points alone.',
    'Carry your run between visits. Your best run at any point is your score.'
  ],
  start:()=>({run:0,best:0,resets:0}),
  land(s,hit,ctx){
    const reset=hit==='D20'||hit==='MISS'||wide(hit);
    const add=hit==='T20'?3:hit==='S20'?1:0;
    const run=reset?0:s.run+add;
    const data={run,best:Math.max(s.best,run),resets:s.resets+Number(reset)};
    return {data,notice:reset?'Run reset · best '+data.best:ctx.left===1?'Run '+run+' · best '+data.best:
      add?'Run '+run:'Run unchanged'};
  },
  view(s,ctx){
    const stats=[['Run',s.run],['Best',s.best]],rows=[['Resets',s.resets]];
    if(ctx.attempts===30)return done('complete','Best run in 30 darts · '+s.best,s.best,stats,rows);
    return live(darts(30-ctx.attempts)+' left · run '+s.run,'Single 20 adds 1. Treble 20 adds 3.','T20',stats,rows);
  }
});

const duel=scoring({
  id:'twenties-duel',lower:true,winDarts:true,title:'20s v the Board',house:true,
  summary:'Three darts in the 20 win a leg. A 1 or 5 gives the board the leg.',
  rules:[
    'Race the board to ten legs. Three hits in the 20 in one visit win you a leg. Every ring counts.',
    'Any 1 or 5 gives the board the leg immediately. If neither side wins, throw a fresh visit.',
    'Your best is the fewest darts you throw in a win.'
  ],
  start:()=>({you:0,board:0,blank:0}),
  land(s,hit,ctx){
    if(wide(hit))return end({...s,board:s.board+1},'Into the '+sector(hit)+' · leg to the board');
    if(ctx.left>1)return {data:s};
    if(twenty(hit)&&ctx.visit.every(twenty))return end({...s,you:s.you+1},'Three in the 20 · your leg',true);
    return end({...s,blank:s.blank+1},'No leg this visit');
  },
  view(s,ctx){
    const stats=[['You',s.you],['Board',s.board]],rows=[['Scoreless visits',s.blank]];
    if(Math.max(s.you,s.board)===10)return done(s.you===10?'win':'loss',
      'You '+s.you+' · board '+s.board+' · '+darts(ctx.attempts),s.you===10?ctx.attempts:null,stats,rows);
    return live('First to 10 · '+count(ctx.visit,twenty)+'/3 in the 20',
      ctx.visit.every(twenty)?'Hit the 20 three times. Keep clear of 1 and 5.':'Avoid 1 and 5 to hold the score.','S20',stats,rows);
  }
});

const staircase=scoring({
  id:'ton-staircase',title:'Ton Staircase',
  summary:'Score 100 in six darts. Each step adds 100 points and three darts.',
  rules:[
    'Score at least 100 in six darts. Every bed scores its usual value.',
    'Clear the target and start from zero on the next step. Try 200 in nine darts, 300 in twelve and so on.',
    'Fall short when your darts run out and the game ends. Beat your highest cleared target.'
  ],
  start:()=>({goal:100,score:0,left:6}),
  land(s,hit,ctx){
    const score=s.score+bedValue(hit),left=s.left-1;
    if(score>=s.goal)return end({goal:s.goal+100,score:0,left:6+3*s.goal/100},
      s.goal+' cleared · next target '+(s.goal+100),true);
    const data={...s,score,left};
    if(!left)return end(data,'Fell '+(s.goal-score)+' short of '+s.goal);
    return {data,notice:ctx.left===1?(s.goal-score)+' needed in '+darts(left):''};
  },
  view(s){
    const stats=[['Score',s.score],['Target',s.goal]],rows=[['Highest cleared',s.goal-100]];
    if(!s.left)return done('complete','Cleared '+(s.goal-100)+' · '+s.score+' of '+s.goal+' on the last step',
      s.goal-100,stats,rows);
    return live((s.goal-s.score)+' needed · '+darts(s.left),'Reach the target before you run out of darts.','T20',stats,rows);
  }
});

const trebleSweep=scoring({
  id:'treble-sweep',title:'Treble Sweep',house:true,
  summary:'Four visits from T20 to T17. Three in the same treble earn 30 points.',
  rules:[
    'Throw three darts at each treble from 20 down to 17. Only the named treble counts.',
    'One hit in a visit earns 5 points, two earn 10 and three earn 30. Aim for a perfect 120.'
  ],
  start:()=>({score:0,hits:0}),
  land(s,hit,ctx){
    if(ctx.left>1)return {data:s};
    const target='T'+(21-ctx.turn),hits=count([...ctx.visit,hit],c=>c===target);
    const add=[0,5,10,30][hits];
    return end({score:s.score+add,hits:s.hits+hits},target+' · '+hits+'/3 · '+signed(add),hits===3);
  },
  view(s,ctx){
    const stats=[['Points',s.score],['Trebles',s.hits]];
    if(ctx.turn>4)return done('complete',s.score+' of 120 points · '+s.hits+' trebles',s.score,stats);
    const target='T'+(21-ctx.turn);
    return live(target+' · '+count(ctx.visit,c=>c===target)+'/3 hits','One earns 5, two earn 10, three earn 30.',target,stats);
  }
});

const fiveHundred=scoring({
  id:'five-hundred',lower:true,winDarts:true,title:'500 on the 20s',
  summary:'Reach at least 500 on the 20s. One dart outside the 20 ends the run.',
  rules:[
    'Stay in the 20. Singles score 20, doubles 40 and trebles 60.',
    'Reach 500 or more to win. Anything outside the 20, including a miss, ends the game.',
    'Your best is the fewest darts you throw in a win.'
  ],
  start:()=>({score:0,miss:false}),
  land(s,hit,ctx){
    if(!twenty(hit))return end({...s,miss:true},'Outside 20 · run over');
    const score=s.score+bedValue(hit),data={...s,score};
    if(score>=500)return end(data,score+' on the 20s',true);
    return {data,notice:ctx.left===1?score+' scored · '+(500-score)+' to go':''};
  },
  view(s,ctx){
    const stats=[['Score',s.score],['Goal',500]];
    if(s.miss||s.score>=500)return done(s.miss?'loss':'win',
      s.score+' points · '+darts(ctx.attempts-Number(s.miss))+' in the 20',s.miss?null:ctx.attempts,stats);
    return live((500-s.score)+' to go · '+darts(ctx.left),'Stay in the 20. All three rings score.','T20',stats);
  }
});

const straightRun=scoring({
  id:'twenty-one-straight',title:'21 Straight',lower:true,
  summary:'Land 21 consecutive darts in the 20. A slip starts a fresh run.',
  rules:[
    'Any single, double or treble 20 adds one to your run. Carry it across visits.',
    'Anything else resets the count immediately. Land 21 in a row in as few darts as you can.'
  ],
  start:()=>({run:0,best:0,resets:0}),
  land(s,hit,ctx){
    const run=twenty(hit)?s.run+1:0;
    const data={run,best:Math.max(s.best,run),resets:s.resets+Number(!run)};
    if(run===21)return end(data,'All 21 in the 20',true);
    return {data,notice:!run?'Outside 20 · start again':ctx.left===1?run+' straight · '+(21-run)+' more':''};
  },
  view(s,ctx){
    const stats=[['Run',s.run],['Best',s.best]],rows=[['Resets',s.resets]];
    if(s.run===21)return done('win','21 straight in '+darts(ctx.attempts),ctx.attempts,stats,rows);
    return live((21-s.run)+' more in the 20','Any 20 counts. Anything else resets the run.','S20',stats,rows);
  }
});

const thousand=scoring({
  id:'thousand-in-ten',title:'1,000 in Ten',
  summary:'Ten visits, thirty darts. Can you average a ton per visit?',
  rules:['Every dart scores its normal value. Throw all ten visits and aim for 1,000 points or more.'],
  start:()=>({score:0,best:0,tons:0}),
  land(s,hit,ctx){
    const score=s.score+bedValue(hit);
    if(ctx.left>1)return {data:{...s,score}};
    const total=points(ctx.visit)+bedValue(hit);
    return end({score,best:Math.max(s.best,total),tons:s.tons+Number(total>=100)},
      total+' this visit · '+score+' total',total>=100);
  },
  view(s,ctx){
    const stats=[['Points',s.score],['Goal',1000]],rows=[['Best visit',s.best],['100+ visits',s.tons]];
    if(ctx.turn>10)return done(s.score>=1000?'win':'loss',s.score+' in ten visits · average '+(s.score/10).toFixed(1),s.score,stats,rows);
    return live('Visit '+ctx.turn+'/10 · '+points(ctx.visit)+' scored',
      s.score>=1000?'Goal reached. Keep adding to your score.':(1000-s.score)+' to go in '+darts(30-ctx.attempts)+'.','T20',stats,rows);
  }
});

const bullThousand=scoring({
  id:'bull-thousand',lower:true,winDarts:true,title:'Bull to 1,000',
  summary:'Stay alive with at least one bull per visit. Reach 1,000 to win.',
  rules:[
    'The outer bull scores 25 and the red bull scores 50. Other beds score nothing.',
    'Reach 1,000 or more to win. A whole visit without either bull ends the game.',
    'Your best is the fewest darts you throw in a win.'
  ],
  start:()=>({score:0,reds:0,outers:0,miss:false}),
  land(s,hit,ctx){
    const add=centre(hit)?bedValue(hit):0,score=s.score+add;
    const miss=ctx.left===1&&!add&&!ctx.visit.some(centre);
    const data={score,reds:s.reds+Number(hit==='BULL'),outers:s.outers+Number(hit==='25'),miss};
    if(miss)return end(data,'No bull in this visit · run over');
    if(score>=1000)return end(data,score+' points on the bull',true);
    return {data,notice:ctx.left===1?'Safe · '+score+' on the bull':''};
  },
  view(s,ctx){
    const stats=[['Points',s.score],['Goal',1000]],rows=[['Red bulls',s.reds],['Outer bulls',s.outers]];
    if(s.miss||s.score>=1000)return done(s.miss?'loss':'win',
      s.score+' on the bull in '+darts(ctx.attempts),s.miss?null:ctx.attempts,stats,rows);
    return live((1000-s.score)+' to go · '+darts(ctx.left),ctx.visit.some(centre)?
      'Safe this visit. Keep scoring on the bull.':'Hit either bull this visit to stay in.','BULL',stats,rows);
  }
});

// Each qualifying dart adds its face value except in the exact-total round.
function numberRound(n){
  return {name:'Any '+n,target:'T'+n,cue:'Singles, doubles and trebles of '+n+' count.',accept:hit=>sector(hit)===n};
}
const halves=[
  numberRound(20),numberRound(19),
  {name:'Any double',target:'D20',cue:'Hit a double or the red bull.',accept:h=>h[0]==='D'||h==='BULL'},
  numberRound(18),numberRound(17),
  {name:'Any treble',target:'T20',cue:'Hit any treble to keep your points.',accept:h=>h[0]==='T'},
  numberRound(16),numberRound(15),
  {name:'Exactly 41',target:null,exact:41},
  {name:'Either bull',target:'BULL',cue:'Outer bull scores 25 and red scores 50.',accept:centre}
];
function exactCue(need,left){
  if(need===0)return 'Exactly 41. Any more points will halve your score.';
  // The gap is at most 41. For the last dart allow any single, outer bull, double or treble.
  const possible=left>1||need<=20||need===25||need%2===0||need%3===0;
  if(need<0||!possible)return '41 is out of reach. Your score will halve.';
  return need+' to go. End the visit on exactly 41.';
}
const halveIt=scoring({
  id:'halve-it',title:'Halve It',house:true,
  summary:'Ten visits, ten targets. A blank visit halves your running score.',
  rules:[
    'Start at zero. Throw three darts at each target in order. Add the value of every qualifying hit.',
    'Go for 20, 19, any double, 18, 17, any treble, 16 and 15. Every ring counts on a named number. Red bull counts as a double.',
    'Visit nine must total exactly 41 across all three darts to add 41. Finish with a visit at either bull.',
    'Fail an objective and halve your score, rounding down. Keep as many points as you can.'
  ],
  start:()=>({score:0,cuts:0}),
  land(s,hit,ctx){
    if(ctx.left>1)return {data:s};
    const round=halves[ctx.turn-1],all=[...ctx.visit,hit];
    const add=round.exact?(points(all)===round.exact?round.exact:0):points(all.filter(round.accept));
    if(add)return end({...s,score:s.score+add},round.name+' · +'+add,true);
    const score=Math.floor(s.score/2);
    return end({score,cuts:s.cuts+1},round.name+' missed · halved to '+score);
  },
  view(s,ctx){
    const stats=[['Score',s.score],['Halved',s.cuts]],round=halves[ctx.turn-1];
    if(!round)return done('complete',s.score+' points · '+(10-s.cuts)+'/10 targets met',s.score,stats);
    const current=round.exact?points(ctx.visit):points(ctx.visit.filter(round.accept));
    const cue=round.exact?exactCue(round.exact-current,ctx.left):round.cue;
    return live(ctx.turn+'/10 · '+round.name+' · '+current+' so far',cue,round.target,stats);
  }
});

const scoringTotals=[60,100,140,180];
const switchHundred=scoring({
  id:'hundred-switch',title:'The 100 Switch',house:true,
  summary:'Start on 100. Alternate high scores with a race to the named double.',
  rules:[
    'Play ten pairs of visits. Start on 100 points. First, score with three darts. Then try one double, from D20 down to D11.',
    'On a scoring visit, add your total only if it is exactly 60, 100, 140 or 180. Subtract 10 per dart in any 1 or 5. Your score can go below zero.',
    'Hit the named double with dart one for 30 points, dart two for 20 or dart three for 10. The first hit ends that visit. Miss all three and lose 10.',
    'After 20 visits, your balance is your score.'
  ],
  start:()=>({score:100,doubles:0,penalties:0}),
  land(s,hit,ctx){
    if(ctx.turn%2){
      if(ctx.left>1)return {data:s};
      const all=[...ctx.visit,hit],total=points(all),cost=10*count(all,wide);
      const add=(scoringTotals.includes(total)?total:0)-cost;
      return end({...s,score:s.score+add,penalties:s.penalties+cost},
        total+' thrown · '+signed(add)+' points'+(cost?' after penalties':''));
    }
    const target='D'+(21-ctx.turn/2),hitDouble=hit===target;
    if(!hitDouble&&ctx.left>1)return {data:s};
    const add=hitDouble?ctx.left*10:-10;
    return end({...s,score:s.score+add,doubles:s.doubles+Number(hitDouble)},
      target+(hitDouble?' hit':' missed')+' · '+signed(add)+' points',hitDouble);
  },
  view(s,ctx){
    const stats=[['Balance',s.score],['Doubles',s.doubles+'/10']];
    const rows=[['Lost on 1s and 5s',s.penalties]];
    if(ctx.turn>20)return done('complete',s.score+' points · '+s.doubles+'/10 doubles',s.score,stats,rows);
    const lead='Visit '+ctx.turn+'/20 · ';
    if(ctx.turn%2)return live(lead+points(ctx.visit)+' thrown','Score 60, 100, 140 or 180. Each 1 or 5 costs 10.','T20',stats,rows);
    const target='D'+(21-ctx.turn/2);
    return live(lead+target+' for '+ctx.left*10,'Hit the named double. Three misses cost 10.',target,stats,rows);
  }
});

const nineToClose=scoring({
  id:'nine-to-close',title:'501 in 15 Minutes',house:true,seconds:900,
  summary:'Score on selected numbers, then take nine darts to close each 501.',
  variants:[['mixed','17 to 20'],['20','20s only'],['19','19s only'],['18','18s only'],['17','17s only']],
  rules:v=>[
    'Win as many legs of 501 as you can in 15 minutes. Only '+(v==='mixed'?'17, 18, 19 and 20':v+'s')+' score at first. All rings count.',
    'As soon as you reach 170 or less, start a fresh visit. Now every bed scores and you have nine darts to take it out.',
    outRule+' Win or run out of darts and you start again from 501.',
    'Only legs finished before time runs out count.'
  ],
  start:()=>({left:501,chase:null,wins:0,misses:0,expired:false}),
  expire:s=>({...s,expired:true}),
  land(s,hit,ctx){
    if(!s.chase){
      const n=sector(hit),valid=ctx.variant==='mixed'?n>=17&&n<=20:n===Number(ctx.variant);
      const left=s.left-(valid?bedValue(hit):0);
      if(left<=170)return end({...s,left,chase:leg(left)},left+' left · nine fresh darts');
      return {data:{...s,left},notice:valid?ctx.left===1?left+' left':'':'Outside the scoring numbers'};
    }
    const r=dart(s.chase,hit,ctx);
    if(r.won||r.leg.visits===3){
      return end({...s,left:501,chase:null,wins:s.wins+Number(r.won),misses:s.misses+Number(!r.won)},
        r.won?'Leg won · back to 501':r.bust?'Bust · back to 501':'Three visits used · back to 501',r.won,r.bust);
    }
    return carry(s,r,9);
  },
  view(s,ctx){
    const stats=[['Legs won',s.wins],['Missed',s.misses]];
    if(s.expired)return done('complete','Legs won in 15 minutes · '+s.wins,s.wins,stats);
    if(s.chase)return outView(s.chase,9,ctx,'Every bed scores now. Finish on a double.',stats);
    const mixed=ctx.variant==='mixed',target=mixed?'20':ctx.variant;
    return live(s.left+' left · scoring','Only '+(mixed?'17 to 20':target+'s')+' score. Reach 170 or less.','T'+target,stats);
  }
});

const setup201=v=>v.startsWith('setup');
const goal201=v=>v.endsWith('15')?15:10;
const twoOhOne=scoring({
  id:'two-oh-one',title:'201 Balance',house:true,lower:true,
  summary:'Take out 201 or set up a one-dart finish. Protect your five points.',
  variants:[['out10','Checkout to 10'],['out15','Checkout to 15'],['setup10','Set up to 10'],['setup15','Set up to 15']],
  rules:v=>[
    'Start with 5 points. Each attempt begins on 201. Success adds 1 and failure costs 1. Reach '+goal201(v)+' to win. At zero the game ends.',
    setup201(v)?'Use up to six darts. Stop as soon as you leave a double or the red bull for your next dart. You do not need to hit it.':
      'Use up to nine darts to finish 201.',
    (setup201(v)?bustRule:outRule)+' Win in as few darts as you can.'
  ],
  start:()=>({balance:5,chase:leg(201),wins:0,misses:0}),
  land(s,hit,ctx){
    const setup=setup201(ctx.variant),limit=setup?6:9;
    const r=dart(s.chase,hit,ctx);
    const win=r.won||(setup&&!r.bust&&isCheckoutable1Dart(r.leg.left));
    if(!win&&r.leg.visits*3<limit)return carry(s,r,limit);
    const data={balance:s.balance+(win?1:-1),chase:leg(201),wins:s.wins+Number(win),misses:s.misses+Number(!win)};
    const note=win?(setup?'Left '+r.leg.left:'201 out')+' · +1 point':r.bust?'Bust · −1 point':'Out of darts · −1 point';
    return end(data,note,win,r.bust);
  },
  view(s,ctx){
    const setup=setup201(ctx.variant),goal=goal201(ctx.variant);
    const stats=[['Points',s.balance],['Goal',goal]],rows=[['Successful attempts',s.wins],['Failed attempts',s.misses]];
    if(s.balance===goal)return done('win',goal+' points in '+darts(ctx.attempts),ctx.attempts,stats,rows);
    if(!s.balance)return done('loss','Out of points · '+s.wins+' successful attempts',null,stats,rows);
    return outView(s.chase,setup?6:9,ctx,setup?'Leave a one-dart finish to earn a point.':
      'Take out 201 to earn a point.',stats,rows,setup);
  }
});

const thresholds=[40,60,80,100,100];
const levelScore=(stage,hits)=>points(stage===4?hits.filter(centre):hits);
const streaks=scoring({
  id:'scoring-streaks',title:'Five on the Spin',house:true,lower:true,
  summary:'Beat five scoring levels with five good visits in a row on each.',
  rules:[
    'Score 40 or more in five consecutive three-dart visits. Do the same at 60, 80 and 100.',
    'Last, make five visits of 100 or more on the bull. Only the outer 25 and red 50 score on this level.',
    'A low visit resets the streak for this level only. Complete all five levels in as few visits as possible.'
  ],
  start:()=>({level:0,run:0,slips:0}),
  land(s,hit,ctx){
    if(ctx.left>1)return {data:s};
    const total=levelScore(s.level,[...ctx.visit,hit]);
    if(total<thresholds[s.level])return end({...s,run:0,slips:s.slips+1},total+' scored · streak reset');
    if(s.run===4)return end({...s,run:0,level:s.level+1},'Five straight · level '+(s.level+1)+' cleared',true);
    return end({...s,run:s.run+1},total+' scored · '+(s.run+1)+' in a row',true);
  },
  view(s,ctx){
    const complete=s.level===thresholds.length,bulls=s.level===4;
    const stats=[['Level',Math.min(s.level+1,5)+'/5'],['Streak',(complete?5:s.run)+'/5']];
    const rows=[['Low visits',s.slips]];
    if(complete)return done('win','All five levels in '+visits(ctx.attempts/3),ctx.attempts/3,stats,rows);
    const total=levelScore(s.level,ctx.visit),goal=thresholds[s.level];
    return live(goal+'+ · '+total+' this visit',bulls?'Only bulls count. Outer scores 25 and red 50.':
      'Meet the target five visits in a row.',bulls?'BULL':'T20',stats,rows);
  }
});

const doubleOrTreble=cleared=>cleared<6?'T'+(20-cleared):'D'+(26-cleared);
const twoInThree=scoring({
  id:'two-in-three',title:'Two in Three',lower:true,
  summary:'Hit two of three in each treble from 20 to 15, then every double.',
  rules:[
    'Start at T20 and work down to T15. Then play every numbered double from D20 down to D1.',
    'Throw all three darts at each target. Land at least two to move on. Otherwise repeat that target with a fresh visit.',
    'Clear all 26 targets in as few visits as possible.'
  ],
  start:()=>({cleared:0,retries:0}),
  land(s,hit,ctx){
    if(ctx.left>1)return {data:s};
    const target=doubleOrTreble(s.cleared);
    const hits=count([...ctx.visit,hit],c=>c===target);
    if(hits>=2)return end({...s,cleared:s.cleared+1},target+' · '+hits+'/3 · cleared',true);
    return end({...s,retries:s.retries+1},hits+'/3 · repeat '+target);
  },
  view(s,ctx){
    const stats=[['Cleared',s.cleared+'/26'],['Retries',s.retries]];
    if(s.cleared===26)return done('win','26 targets in '+visits(ctx.attempts/3),ctx.attempts/3,stats);
    const target=doubleOrTreble(s.cleared);
    const hits=count(ctx.visit,h=>h===target);
    const cue=hits===2?'Two in. Take your last dart at '+target+'.':
      hits+ctx.left<2?'Practise the last dart. Try again next visit.':
      hits===1?'One more '+target+' to move on.':'Hit '+target+' at least twice this visit.';
    return live(target+' · '+hits+'/3 hits',cue,target,stats);
  }
});

const threeReds=scoring({
  id:'three-reds',title:'Three Red Bulls',house:true,lower:true,
  summary:'Put all three in the red bull. After a miss, try a quick finish.',
  rules:[
    'Begin every visit at the red bull. Keep aiming there until you miss. Three red bulls in one visit win the game.',
    'After your first miss, use any remaining darts in that visit to take out a fresh 50. The missed dart does not count towards 50.',
    outRule+' A checkout earns a practice finish. Win it or miss it, start the next visit back at the bull.',
    'Aim to land your three red bulls in as few darts as possible.'
  ],
  start:()=>({chase:null,reds:0,finishes:0,tries:0}),
  land(s,hit,ctx){
    if(s.chase){
      const r=dart(s.chase,hit,ctx);
      if(r.end)return end({...s,chase:null,finishes:s.finishes+Number(r.won)},
        r.won?'50 out · back to the red bull':r.bust?'Bust · back to the red bull':'Back to the red bull',r.won,r.bust);
      return {data:{...s,chase:r.leg}};
    }
    if(hit==='BULL'){
      const reds=s.reds+1,data={...s,reds};
      return reds===3?end(data,'All three in the red bull',true):{data,notice:reds+' in the red'};
    }
    if(ctx.left===1)return end({...s,reds:0},'Third dart missed · start at bull again');
    return {data:{...s,chase:leg(50),reds:0,tries:s.tries+1},notice:'Missed red · try 50 with '+darts(ctx.left-1)};
  },
  view(s,ctx){
    const stats=[['Reds',s.reds+'/3'],['50 outs',s.finishes]],rows=[['Attempts at 50',s.tries]];
    if(s.reds===3)return done('win','Three red bulls together in '+darts(ctx.attempts),ctx.attempts,stats,rows);
    if(s.chase)return outView(s.chase,3,ctx,'Take out the rest on a double or red bull.',stats,rows);
    return live(s.reds+'/3 reds · '+darts(ctx.left),'Hit three red bulls in this visit.','BULL',stats,rows);
  }
});

const finishes=[40,50,60,70,80,90,100],ladderStart=finishes.length;
const course=[...finishes,101,201,301,401,501];
const limitAt=gate=>gate<ladderStart?3:6+3*(gate-ladderStart);
const fullBoard=scoring({
  id:'full-board-run',title:'The Full Board Run',house:true,lower:true,
  summary:'Big singles, seven finishes and the 101 to 501 ladder, all in one run.',
  rules:[
    'Hit the big singles in order from 1 to 20. Use the wide bed between the treble and double. Any miss sends the next dart back to 1.',
    'Then take out 40, 50, 60, 70, 80, 90 and 100. You get one visit per try. Repeat each finish until you make it.',
    'Now finish 101, 201, 301, 401 and 501 in order. You have 6, 9, 12, 15 and 18 darts respectively. Run out of darts and restart at 101.',
    outRule+' Start each checkout on a fresh visit. Aim to finish the course in as few darts as possible.'
  ],
  start:()=>({singles:0,resets:0,gate:0,chase:null,falls:0}),
  land(s,hit,ctx){
    if(s.singles<20){
      if(hit!=='S'+(s.singles+1)||!ctx.bigSingle)return {
        data:{...s,singles:0,resets:s.resets+1},notice:'Missed the big single · back to 1'};
      const singles=s.singles+1;
      if(singles===20)return end({...s,singles,chase:leg(course[0])},'Singles cleared · now finish 40',true);
      return {data:{...s,singles},notice:ctx.left===1?singles+' straight · next big '+(singles+1):''};
    }
    const r=dart(s.chase,hit,ctx),score=s.chase.start;
    if(r.won){
      const gate=s.gate+1;
      if(gate===course.length)return end({...s,gate,chase:null},'501 out · course complete',true);
      return end({...s,gate,chase:leg(course[gate])},score+' out · next '+course[gate],true);
    }
    if(s.gate<ladderStart&&r.end)return end({...s,chase:leg(score)},
      (r.bust?'Bust':'Visit over')+' · retry '+score,false,r.bust);
    const limit=limitAt(s.gate);
    if(r.leg.visits*3===limit)return end({...s,gate:ladderStart,chase:leg(101),falls:s.falls+1},
      (r.bust?'Bust':'Out of darts')+' · ladder restarts at 101',false,r.bust);
    return carry(s,r,limit);
  },
  view(s,ctx){
    const rows=[['Singles restarts',s.resets],['Ladder restarts',s.falls]];
    if(s.singles<20)return live('Big '+(s.singles+1)+' · '+s.singles+'/20 cleared',
      'Hit the wide single between treble and double.','S'+(s.singles+1),
      [['Singles',s.singles+'/20'],['Darts',ctx.attempts]],rows);
    if(s.gate===course.length)return done('win','Full board cleared in '+darts(ctx.attempts),
      ctx.attempts,[['Ladder','5/5'],['Darts',ctx.attempts]],rows);
    const ladder=s.gate>=ladderStart,limit=limitAt(s.gate);
    const stage=ladder?['Ladder',(s.gate-ladderStart)+'/5']:['Finishes',s.gate+'/7'];
    const cue=ladder?'Clear the '+s.chase.start+' leg or return to 101.':
      'Finish '+s.chase.start+' this visit or try it again.';
    return outView(s.chase,limit,ctx,cue,[stage,['Darts',ctx.attempts]],rows);
  }
});

export const cards=[
  straightPoints,duel,staircase,trebleSweep,fiveHundred,straightRun,thousand,bullThousand,
  halveIt,switchHundred,nineToClose,twoOhOne,streaks,twoInThree,threeReds,fullBoard
];
