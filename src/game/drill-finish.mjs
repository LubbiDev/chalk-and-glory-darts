// Short double-out games share the same scoring plane and visit rollback.
// A bust spends the rest of the visit, even if the first dart went over.
import {canLeaveFinish} from '../engine.mjs?v=165';
import {canFinish} from './academy.mjs?v=165';
import {leg,dart} from './drill-checkout.mjs?v=165';

const bustRule='Go over, leave 1 or hit zero any other way and you bust, losing the visit and its spare darts.';
const many=(n,what)=>n+' '+what+(n===1?'':'s');
const count=n=>many(n,'dart');
const lives=n=>n+(n===1?' life':' lives');
const at=(score,fields={})=>({...fields,leg:leg(score)});
const again=(s,score,notice)=>({data:at(score,s),notice});
const done=(s,outcome,result,notice=result)=>({data:{...s,outcome,result},notice});
const sixNine=[['six','6 darts'],['nine','9 darts']];
const allowance=v=>v==='nine'?9:6;
const reached=(s,total)=>Math.min(s.played+1,total)+'/'+total;
const maximumLive=(s,ctx)=>s.leg.from===180&&ctx.visit.every(h=>h==='T20');
// Above three darts the highest impossible scores repeat every 60.
const reachable=(score,left)=>left<=3?canFinish(score,left):canFinish(Math.max(2,score-60*(left-3)),3);

// A choice of three or six darts has a different set of unreachable scores.
// Step over those scores in the direction of travel. Both bounds are live.
function rung(n,delta,limit=3){
  const top=limit===3?170:350;
  let next=Math.min(top,Math.max(2,n+delta));
  while(!canLeaveFinish(next,limit-3))next+=Math.sign(delta);
  return next;
}

function exercise({open,cap=3,close,panel,maximum=false,rules,...meta}){
  const limit=s=>typeof cap==='function'?cap(s):cap;
  return {
    ...meta,group:'finish',
    rules:v=>[...(typeof rules==='function'?rules(v):rules),
      (maximum?'Except for a maximum, finish':'Finish')+' on a double or bull. '+bustRule],
    start:v=>({played:0,hits:0,high:0,outcome:null,result:'',...open(v)}),
    land(s,hit,ctx){
      const n=s.leg.start,spent=s.leg.visits*3+ctx.visit.length+1;
      const step=dart(s.leg,hit,ctx);
      if(!step.end)return {data:{...s,leg:step.leg},end:false,notice:''};

      // The maximum is a bonus only on a fresh 180, never from a smaller
      // balance. All ordinary zeros on a treble still bust.
      const max=maximum&&maximumLive(s,ctx)&&hit==='T20'&&ctx.visit.length===2;
      const won=max||step.won,bust=!max&&step.bust;
      const next=max?{...step.leg,from:0,left:0,done:true}:step.leg;
      const left=limit(s)-next.visits*3;
      if(!won&&left>0){
        const notice=(bust?'Bust · back to '+next.left:next.left+' left')+' · '+count(left);
        return {data:{...s,leg:next},end:true,notice,bust,won:false};
      }
      const data={...s,leg:next,played:s.played+1,hits:s.hits+Number(won),
        high:won&&!max?Math.max(n,s.high):s.high};
      const result=close(data,{n,won,max,spent,thrown:ctx.attempts+1,miss:bust?'Bust':'Miss'});
      return {...result,end:true,bust,won};
    },
    view(s,ctx){
      const left=limit(s)-s.leg.visits*3-ctx.visit.length;
      const score=s.leg.left,over=!!s.outcome;
      const {stats,rows=[],cue,record}=panel(s,ctx,left);
      let instruction=cue;
      if(!over&&!(maximum&&maximumLive(s,ctx))&&!canFinish(score,ctx.left)){
        // Distinguish a setup from an impossible attempt without giving
        // the route away.
        if(!reachable(score,left))instruction='No out left. Use the rest to practise.';
        else if(!meta.partner)instruction=canLeaveFinish(score,ctx.left)?
          'Set up a checkout for your next visit.':'Score now. Build a finish over several visits.';
      }
      const details=meta.partner?rows:[...rows,['Attempts',s.played],['Checkouts',s.hits-(s.maxima||0)],['Best out',s.high||'–']];
      return {
        lead:over?'Session over':score+' left · '+count(left),
        cue:over?s.result:instruction,
        stats,rows:details.filter(([name])=>!stats.some(([label])=>name===label)),
        target:null,outcome:s.outcome,result:s.result,
        ...(over?{}:{remaining:score}),
        ...(!over&&!(maximum&&maximumLive(s,ctx))&&!reachable(score,left)?{noSetup:true}:{}),
        ...(!over&&maximum&&maximumLive(s,ctx)?{bonusHint:Array(ctx.left).fill('T20')}:{}),
        ...(meta.partner?{player:s.player}:{}),
        ...(record==null?{}:{record})
      };
    }
  };
}

const upSettings=[['ten','Start on 10'],['forty','Start on 40'],['sixty','Start on 60'],
  ['long','Start on 121'],['six','Start on 201'],['five','5 up from 10']];
const starts={ten:10,forty:40,sixty:60,long:121,six:201,five:10};
function climb(gauntlet){
  const spec=gauntlet?{
    id:'finish-gauntlet',title:'Finishing Gauntlet',house:true,
    summary:'Six darts from 8. Every dart you save makes the next finish harder.',
    rules:['Start on 8 with five lives and six darts per score.',
      'Climb 1 plus each unused dart. Finish with two spare and you climb 3.',
      'A miss costs a life and drops you 1. Skip impossible scores. Clear 350 before you run out of lives.']
  }:{
    id:'ten-up',title:'10 Up, 1 Down',variants:upSettings,house:true,
    summary:'Ten lives. Take out the score to climb, or drop a point and a life.',
    rules:v=>['Start on '+(starts[v]||10)+' with ten lives. Use '+(v==='six'?'six':'three')+' darts per score.',
      'An out takes you up '+(v==='five'?5:10)+'. A miss costs a life and drops you 1, no lower than 2.',
      'Skip impossible scores. The last stop is '+(v==='six'?350:170)+'. Clear it or play until your lives run out.']
  };
  return exercise({...spec,
    open:v=>at(gauntlet?8:starts[v]||10,{lives:gauntlet?5:10,limit:gauntlet||v==='six'?6:3,step:v==='five'?5:10}),
    cap:s=>s.limit,
    close(s,{n,won,spent,miss}){
      if(won&&n===(s.limit===6?350:170))return done(s,'win',n+' out · top finish cleared');
      const gain=gauntlet?1+s.limit-spent:s.step;
      const next=rung(n,won?gain:-1,s.limit);
      if(won)return again(s,next,n+' out · up to '+next);
      const left=s.lives-1,data={...s,lives:left};
      if(!left)return done(data,'loss','Out of lives · '+(s.high?'best out '+s.high:'no checkouts'));
      return again(data,next,miss+' · '+lives(left)+' left · try '+next);
    },
    panel:s=>({
      stats:[['Lives',s.lives],['Best out',s.high||'–']],
      cue:s.leg.start===(s.limit===6?350:170)?'Clear the top finish to win.':
        gauntlet?'Climb 1 plus every dart you save.':'An out adds '+s.step+'. A miss costs a life.',
      record:s.high
    })
  });
}

const fifteen=exercise({
  id:'fifteen-points',lower:true,winDarts:true,title:'15-Point Challenge',
  summary:'Climb from 41. Turn five points into fifteen before you go below zero.',
  rules:['Start with 5 points. Take one visit at 41, then 42 and so on. Skip impossible scores and loop after 170.',
    'Out in one or two earns 2 points. In three, earn 1. Miss and lose 1.',
    'Reach 15 to win. Below zero loses, so you can play on zero.',
    'Your best is the fewest darts you throw in a win.'],
  open:()=>at(41,{points:5,peak:5}),
  close(s,{n,won,spent,miss,thrown}){
    const change=won?(spent<=2?2:1):-1,points=s.points+change;
    const data={...s,points,peak:Math.max(s.peak,points)};
    if(points>=15)return done(data,'win',points+' points · '+s.hits+' finishes · '+count(thrown));
    if(points<0)return done(data,'loss','Below zero · peaked at '+s.peak+' points');
    return again(data,n===170?41:rung(n,1),(won?n+' out · +'+change:miss+' · −1')+' · '+many(points,'point'));
  },
  panel:(s,ctx)=>({stats:[['Points',s.points],['Goal',15]],
    cue:canFinish(s.leg.left,ctx.left-1)?'Out by dart two for 2 points. Dart three earns 1.':
      'Finish this visit for 1 point.',record:s.outcome==='win'?ctx.attempts:null})
});

const from180=exercise({
  id:'from-180',title:'180 Challenge',maximum:true,cap:12,
  summary:'Ten legs from 180. A maximum beats a quick checkout.',
  rules:['Play ten legs from 180. Three treble 20s in one visit from 180 win 20 points.',
    'Otherwise finish in up to 6 darts for 10 points, 7–9 for 7, or 10–12 for 3.',
    'Miss in 12 and that leg scores zero.'],
  open:()=>at(180,{points:0,maxima:0}),
  close(s,{max,won,spent,miss}){
    const gain=max?20:!won?0:spent<=6?10:spent<=9?7:3;
    const data={...s,points:s.points+gain,maxima:s.maxima+Number(max)};
    const note=(max?'Maximum':won?'Out in '+spent:miss)+' · '+gain+' points';
    return s.played===10?done(data,'complete',data.points+'/200 points · '+many(data.maxima,'maximum'),note):again(data,180,note);
  },
  panel:(s,ctx,left)=>({
    stats:[['Leg',reached(s,10)],['Points',s.points]],rows:[['Maximums',s.maxima]],
    cue:maximumLive(s,ctx)?(left<=3?'Only a maximum can still score.':'A maximum scores 20. Or set up a finish.'):
      'Double out by dart '+(left>6?'6 for 10':left>3?'9 for 7':'12 for 3')+' points.',
    record:s.points
  })
});

const ladder=exercise({
  id:'01-ladder',title:'101 to 501 Ladder',lower:true,
  summary:'Clear five legs in a row. One miss sends you back to 101.',
  rules:['Take out 101 in six darts, 201 in nine, 301 in twelve, 401 in fifteen and 501 in eighteen.',
    'Miss a limit and restart at 101. Win all five in a row. Count every dart thrown, including restarts. Fewer is better.'],
  open:()=>at(101,{rung:1,resets:0}),
  cap:s=>3*(s.rung+1),
  close(s,{n,won,miss,thrown}){
    if(!won)return again({...s,rung:1,resets:s.resets+1},101,miss+' · back to 101');
    if(s.rung===5)return done(s,'win','All five in '+count(thrown)+' · '+many(s.resets,'restart'));
    return again({...s,rung:s.rung+1},n+100,n+' out · '+(n+100)+' in '+count((s.rung+2)*3));
  },
  panel:(s,ctx)=>({stats:[['Rung',s.rung+'/5'],['Restarts',s.resets]],
    rows:[['Thrown',ctx.attempts]],cue:'Clear '+s.leg.start+' to keep your run alive.',
    record:s.outcome?ctx.attempts:null})
});

function boardRun(setup){
  const total=setup?13:11;
  return exercise({
    id:setup?'setup-run':'steps-to-201',title:setup?'101 to 221 Setup':'Steps to 201',
    summary:setup?'Set up the next visit and beat the board over thirteen legs.':
      'One attempt at 101, 111 and on to 201. Can you win six legs?',
    variants:sixNine,house:setup,
    rules:v=>['Play '+total+' legs from 101, adding 10 each time. Use up to '+count(allowance(v))+' per leg.',
      'A checkout wins you the leg. Otherwise the board takes it. Play every leg and win at least '+(setup?7:6)+'.'],
    open:v=>at(101,{limit:allowance(v)}),cap:s=>s.limit,
    close(s,{n,won,miss}){
      const note=won?n+' out · your leg':miss+' · leg to the board';
      if(s.played<total)return again(s,n+10,note);
      const win=s.hits>total/2;
      return done(s,win?'win':'loss','You '+s.hits+'–'+(total-s.hits)+' Board',note);
    },
    panel:(s,ctx,left)=>({
      stats:[['You',s.hits],['Board',s.played-s.hits]],
      cue:'Leg '+reached(s,total)+' · '+(left>ctx.left?'Set up or take out '+s.leg.left+'.':'Finish this visit to win it.'),
      record:s.hits
    })
  });
}

const survival=exercise({
  id:'101-survival',title:'101 to 301 Survival',cap:9,
  summary:'Five lives per level. Survive nine scores from 101 to 301.',
  rules:['Start on 101. You have nine darts per attempt and five lives per level.',
    'Miss and lose a life. Retry the same score. Five misses at one level end the game.',
    'Check out to go up 25 and refill your five lives. Clear 301 to win.'],
  open:()=>at(101,{lives:5}),
  close(s,{n,won,miss}){
    if(won){
      if(n===301)return done(s,'win','All nine levels cleared · '+s.played+' attempts');
      return again({...s,lives:5},n+25,n+' out · five lives on '+(n+25));
    }
    const data={...s,lives:s.lives-1};
    if(!data.lives)return done(data,'loss','Out of lives on '+n+' · '+s.hits+'/9 cleared');
    return again(data,n,miss+' · '+lives(data.lives)+' left on '+n);
  },
  panel:s=>({stats:[['Level',Math.min(9,s.hits+1)+'/9'],['Lives',s.lives]],
    cue:'A checkout refills all five lives.',record:s.hits})
});

function duelCue(s,left){
  if(s.first===null)return 'Set the pace on '+s.leg.start+'.';
  if(s.first===0)return 'Any checkout wins.';
  const toTie=s.first-(s.limit-left);
  if(reachable(s.leg.left,toTie-1))return toTie===2?'Take it out now to win.':'Win in '+count(toTie-1)+' or fewer.';
  if(reachable(s.leg.left,toTie))return 'Finish in '+count(toTie)+' to tie.';
  return 'Leg lost. Practise your finish.';
}
const duel=exercise({
  id:'201-duel',title:'Steps to 201 Duel',partner:true,house:true,variants:sixNine,
  summary:'Take turns at the same eleven scores. Win each leg in fewer darts.',
  rules:v=>['Alternate who starts. Both get '+count(allowance(v))+' per leg, from 101 to 201 in tens.',
    'A lone checkout or one in fewer darts wins a point. A busted visit counts as three darts. Equal darts or two misses score nothing.',
    'Most points after eleven legs wins. Level scores draw.'],
  open:v=>at(101,{limit:allowance(v),player:0,first:null,points:[0,0],round:1}),
  cap:s=>s.limit,
  close(s,{n,won,spent,miss}){
    const used=won?spent:0;
    if(s.first===null){
      return again({...s,player:1-s.player,first:used},n,
        (won?'Out in '+count(used):miss)+' · other player tries '+n);
    }
    const winner=used===s.first?null:used&&(!s.first||used<s.first)?s.player:1-s.player;
    const points=s.points.map((value,i)=>value+Number(winner===i));
    const note=winner===null?'Leg tied · no point':'Leg to P'+(winner+1)+' · '+points.join('–');
    const data={...s,points,first:null};
    if(s.round<11)return again({...data,round:s.round+1},n+10,note);
    const result=points[0]===points[1]?'draw':points[0]>points[1]?'p1':'p2';
    return done(data,result,(result==='draw'?'Draw':result.toUpperCase()+' wins')+' · '+points.join('–'),note);
  },
  panel:(s,ctx,left)=>({
    stats:[['P1',s.points[0]],['P2',s.points[1]]],
    cue:'Leg '+s.round+'/11 · '+duelCue(s,left),
    rows:[['Leg',s.round+'/11'],['Level',s.leg.start],
      ['Tied legs',s.round-1+Number(!!s.outcome)-s.points[0]-s.points[1]],
      ...(s.first===null?[]:[['First try',s.first?count(s.first):'Missed']])]
  })
});

const catch40=exercise({
  id:'catch-40',title:'Catch 40',cap:6,variants:[['standard','61 to 100'],['easy','41 to 80']],
  summary:'Try forty finishes in order. Quicker checkouts score more.',
  rules:v=>['Go from '+(v==='easy'?'41 to 80':'61 to 100')+' in order. Give each finish six darts. Move on even if you miss.',
    'Finish in one or two darts for 3 points, in three for 2, or in four to six for 1. A miss scores zero.'],
  open:v=>at(v==='easy'?41:61,{points:0,quick:0}),
  close(s,{n,won,spent,miss}){
    const add=!won?0:spent<=2?3:spent===3?2:1;
    const data={...s,points:s.points+add,quick:s.quick+Number(add===3)};
    const note=won?'Out in '+count(spent)+' · +'+add:miss+' · no points';
    return s.played===40?done(data,'complete',many(data.points,'point')+' · '+s.hits+'/40 checked out',note):again(data,n+1,note);
  },
  panel:(s,ctx,left)=>({
    stats:[['Finish',reached(s,40)],['Points',s.points]],rows:[['Top awards',s.quick]],
    cue:left>=5&&canFinish(s.leg.left,left-4)?'Out by dart two for 3 points.':
      left>3&&canFinish(s.leg.left,ctx.left)?'Finish this visit for 2 points.':'Out by dart six for 1 point.',
    record:s.points
  })
});

const fortySixty=exercise({
  id:'forty-sixty',title:'40 to 60',cap:6,
  summary:'Start on 50. Win the climb to 60 without slipping below 40.',
  rules:['Give each score six darts. Start on 50.',
    'Finish on the first visit to go up 2. On the second, go up 1. Miss both and drop 1.',
    'Reach or pass 60 to win. You can still play on 40. Below 40 loses.'],
  open:()=>at(50,{peak:50}),
  close(s,{n,won,spent,miss}){
    const step=won?(spent<=3?2:1):-1,next=n+step;
    const data={...s,peak:Math.min(60,Math.max(s.peak,next))};
    if(next>=60)return done(data,'win','Reached 60 · '+s.played+' attempts');
    if(next<40)return done(data,'loss','Dropped below 40 · peaked at '+s.peak);
    return again(data,next,(won?n+' out · +'+step:miss+' · −1')+' · now '+next);
  },
  panel:s=>({stats:[[s.outcome?'Last start':'Level',s.leg.start],['Peak',s.peak]],
    cue:s.leg.visits?'Take it out to go up 1.':'Finish this visit to go up 2.',record:s.peak})
});

const to170=exercise({
  id:'climb-to-170',title:'Climb to 170',variants:sixNine,lower:true,
  summary:'Start on 100. A checkout lifts you four, a miss drops you one.',
  rules:v=>['Allow '+count(allowance(v))+' per attempt. Start on 100.',
    'Go up 4 on a checkout or down 1 on a miss. Stop at 2 on the way down and 170 on the way up.',
    'Take out 170 to win. Try to do it in as few attempts as you can.'],
  open:v=>at(100,{limit:allowance(v)}),cap:s=>s.limit,
  close(s,{n,won,miss}){
    if(won&&n===170)return done(s,'win','170 cleared · '+s.played+' attempts');
    const next=Math.max(2,Math.min(170,n+(won?4:-1)));
    return again(s,next,(won?n+' out':miss)+' · try '+next);
  },
  panel:s=>({stats:[['Level',s.leg.start],['Attempts',s.played]],
    cue:s.leg.start===170?'Finish 170 to win.':'Finish for +4. Miss and drop 1.',record:s.outcome?s.played:null})
});

const oneVisit=exercise({
  id:'one-visit',title:'One Visit Each',variants:[['short','41 to 60'],['long','32 to 61']],
  summary:'One visit at each number. How many checkouts can you find?',
  rules:v=>['Start on '+(v==='long'?'32 and finish at 61':'41 and finish at 60')+'. Give each number one visit.',
    'A checkout earns 1 point. A miss earns zero. Go up 1 after every attempt.'],
  open:v=>at(v==='long'?32:41,{total:v==='long'?30:20}),
  close(s,{n,won,miss}){
    const note=(won?n+' out · +1':miss+' · no point');
    return s.played===s.total?done(s,'complete',s.hits+'/'+s.total+' checked out',note):again(s,n+1,note);
  },
  panel:s=>({stats:[['Finish',reached(s,s.total)],['Points',s.hits]],
    cue:'One visit only. Take it out for a point.',record:s.hits})
});

function timesUp(s){
  const result=s.high?'Time · highest out '+s.high+' · '+s.hits+' cleared':'Time · no checkouts yet';
  return {...s,outcome:'complete',result};
}
function summit(s){
  return done(s,'win','170 out · '+s.hits+' finishes before time');
}

const timer=exercise({
  id:'timed-40',title:'40 Against the Clock',
  summary:'Start on 40. Beat the clock with one visit at a time.',
  variants:[['20','20 minutes'],['25','25 minutes'],['30','30 minutes']],
  seconds:v=>Number(v||20)*60,expire:timesUp,
  rules:v=>['You have '+(v||20)+' minutes. Start on 40. Take one visit at the score.',
    'A finish moves you up 3. Skip impossible scores. Miss and try the same number again.',
    'Clear 170 to win, or see how high you can finish before time runs out.'],
  open:()=>at(40),
  close(s,{n,won,miss}){
    if(won&&n===170)return summit(s);
    const next=won?rung(n,3):n;
    return again(s,next,won?n+' out · up to '+next:miss+' · retry '+n);
  },
  panel:s=>({stats:[['Best out',s.high||'–'],['Checkouts',s.hits]],
    cue:s.leg.start===170?'Take out 170 to win.':'An out adds 3. A miss means a retry.',record:s.high})
});

const checkpoint=exercise({
  id:'checkpoint-80',title:'80 Checkpoint',house:true,cap:6,seconds:1200,expire:timesUp,
  summary:'Bank a finish in one visit. Lose three lives and return to your bank.',
  rules:['Start on 80, your first bank. Aim for your highest finish in 20 minutes. Clear 170 to win.',
    'Out within six darts moves you up 1 with three fresh lives. Out within three also banks that finish.',
    'A miss costs a life. Lose all three on one score and restart at your bank with fresh lives.'],
  open:()=>at(80,{lives:3,bank:80,returns:0}),
  close(s,{n,won,spent,miss}){
    if(won){
      const save=spent<=3;
      const data={...s,bank:save?n:s.bank,lives:3};
      if(n===170)return summit(data);
      return again(data,n+1,n+(save?' banked':' out')+' · up to '+(n+1));
    }
    if(s.lives>1)return again({...s,lives:s.lives-1},n,miss+' · '+lives(s.lives-1)+' left on '+n);
    return again({...s,lives:3,returns:s.returns+1},s.bank,miss+' · back to '+s.bank+' with 3 lives');
  },
  panel:s=>({stats:[['Lives',s.lives],['Bank',s.bank]],rows:[['Returns',s.returns]],
    cue:s.leg.start===170?'Take out 170 to win.':
      s.leg.visits?'Finish to climb 1 and refill your lives.':'Finish this visit to bank '+s.leg.start+'.',record:s.high})
});

export const cards=[climb(false),climb(true),fifteen,from180,ladder,boardRun(true),survival,
  boardRun(false),duel,catch40,fortySixty,to170,oneVisit,timer,checkpoint];
