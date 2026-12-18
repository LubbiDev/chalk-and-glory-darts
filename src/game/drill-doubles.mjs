import {bedValue, isPossible3DartCheckout, SECTORS} from '../engine.mjs?v=176';
import {leg, dart} from './drill-checkout.mjs?v=176';
import {fivePoints} from './board-five.mjs?v=176';
import {canFinish} from './academy.mjs?v=176';

const numbers=Array.from({length:20},(_,i)=>'D'+(i+1));
const round=[...numbers,'BULL'];
const trios=[
  ['D20','D10','D5'], ['D18','D9','BULL'], ['D16','D8','D4'],
  ['D14','D7','D19'], ['D12','D6','D3'], ['D17','D15','D13'], ['D11','D2','D1']
];
const name=bed=>bed==='BULL'?'Bull':bed;
const count=(visit,bed)=>visit.filter(hit=>hit===bed).length;
const matched=(visit,targets)=>visit.filter((hit,i)=>hit===targets[i]).length;
const line=targets=>targets.map(name).join(' → ');
const plural=(n,word)=>`${n} ${word}${n===1?'':'s'}`;
const turnSize=({left})=>plural(left,'dart');
const bullRule='Only the inner bull counts on a bull target.';

function play(target,lead,cue,stats,rows=[]){
  return {target,lead,cue,stats,rows,outcome:null,result:''};
}
function finish(outcome,result,stats,record,rows=[]){
  const head={win:'You win',loss:'Game over',draw:'Level scores',complete:'Round complete'};
  return {...play(null,head[outcome],result,stats,rows),outcome,result,
    ...(Number.isFinite(record)?{record}:{})};
}

// The throw number sets the next bed, even after a miss. The Ghost posts
// one point only after a completed visit, never in the middle of a turn.
function singlePass(order,ghost=false){
  return {
    start:()=>({hits:0}),
    land({hits},hit,ctx){
      const scored=order[ctx.attempts]===hit;
      const data={hits:hits+Number(scored)};
      if(ctx.left>1)return {data};
      const hitsHere=matched([...ctx.visit,hit],order.slice(ctx.attempts-2));
      const score=ghost?`You ${data.hits} · Ghost ${ctx.turn}`:plural(data.hits,'point');
      return {data,notice:`${hitsHere} of 3 · ${score}`};
    },
    view({hits},ctx){
      const n=ctx.attempts,i=Math.floor(n/3);
      const stats=ghost?[['You',hits],['Ghost',i]]:[['Hits',hits],['Left',21-n]];
      if(n===order.length){
        if(!ghost)return finish('complete',`${plural(hits,'hit')} from 21 darts`,stats,hits);
        return finish(hits>7?'win':hits<7?'loss':'draw',`You ${hits} · Ghost 7`,stats,hits);
      }
      const beds=order.slice(i*3,i*3+3);
      return play(order[n],`${name(order[n])} · dart ${n+1} of 21`,
        `One dart each · ${line(beds)}`,stats,[['Visit',`${i+1}/7`],['Hits this visit',matched(ctx.visit,beds)]]);
    }
  };
}

const threes={
  id:'doubles-in-threes',title:'Doubles in Threes',house:true,
  summary:'Follow seven routes. One dart at each double, one point for each hit.',
  rules:['Throw once at each target in the order shown. Start with D20, D10 and D5.',
    'Hit or miss, move on. Try for 21 points in seven visits.',bullRule],
  ...singlePass(trios.flat())
};

const seven={
  id:'beat-seven',title:'Beat Seven',house:true,
  summary:'Can you beat the Ghost over one lap of the doubles?',
  rules:['Throw one dart at each double from D1 to D20, then one at the inner bull.',
    'You get a point per hit. The Ghost gets one point per visit. Beat 7 in 21 darts to win. A tie is a draw.'],
  ...singlePass(round,true)
};

const two={
  id:'two-in-the-bed',title:'Two in the Same Double',lower:true,
  summary:'Land two darts in the same double to move on. Finish at the bull.',
  rules:['Play D1 to D20, then the inner bull. Throw all three darts at the same target.',
    'Two hits clear the target. Otherwise repeat it. Try to finish in as few visits as possible.'],
  start:()=>({cleared:0}),
  land({cleared},hit,ctx){
    if(ctx.left>1)return {data:{cleared}};
    const bed=round[cleared],hits=count([...ctx.visit,hit],bed),won=hits>=2;
    return {data:{cleared:cleared+Number(won)},won,
      notice:won?`${name(bed)} clear · ${hits} of 3`:`${hits} of 3 · try ${name(bed)} again`};
  },
  view({cleared},ctx){
    const bed=round[cleared],hits=count(ctx.visit,bed);
    const stats=[['Cleared',`${cleared}/21`],['Visits',ctx.turn-1]];
    if(!bed)return finish('win',`21 targets in ${ctx.turn-1} visits`,stats,ctx.turn-1);
    const cue=hits===2?'Safe. Try for three in the same bed.':
      !hits&&ctx.left===1?'One practice dart before you try again.':
      `Need ${plural(2-hits,'hit')} in ${turnSize(ctx)}.`;
    return play(bed,`${name(bed)} · ${hits} of 2 hits`,cue,stats);
  }
};

const toPar=n=>n===0?'Par':n>0?'+'+n:String(n);
const golf={
  id:'doubles-golf',title:'Doubles Golf',lower:true,
  summary:'One hit makes par. Put all three in the double to save two strokes.',
  rules:['Play one visit at each double from D1 to D20, then the inner bull.',
    'Miss all three and add a stroke. One hit is par, two save a stroke and three save two. Try to finish under par.'],
  start:()=>({score:0}),
  land({score},hit,ctx){
    if(ctx.left>1)return {data:{score}};
    const bed=round[ctx.turn-1],delta=1-count([...ctx.visit,hit],bed);
    return {data:{score:score+delta},notice:`${name(bed)} · ${toPar(delta)} this hole`};
  },
  view({score},ctx){
    const bed=round[ctx.turn-1],stats=[['Score',toPar(score)],['Played',`${ctx.turn-1}/21`]];
    if(!bed)return finish('complete',`${toPar(score)} over 21 holes`,stats,score);
    const hits=count(ctx.visit,bed);
    return play(bed,`Hole ${ctx.turn} · ${name(bed)}`,
      ['One hit for par. Each extra hit saves one.','Par secured. Hit again for one under.','One under. Go for two under.'][hits],
      stats,[['Hits this hole',hits]]);
  }
};

// A visit stays closed until the actual double lands. Only the spare-dart
// games pay for a different bed after that point. A blank costs once.
function bank({initial,spares=false,flat=false}){
  const course=flat?numbers:round;
  return {
    start:()=>({points:initial,gain:0,opened:0}),
    land(state,hit,ctx){
      const bed=course[ctx.turn-1],value=bedValue(bed);
      const free=spares&&state.gain>0;
      const add=free?bedValue(hit):hit===bed?value:0;
      const gain=state.gain+add,end=ctx.left===1;
      const penalty=end&&!gain?(flat?2:value):0;
      const points=state.points+add-penalty;
      const data={points,gain:end?0:gain,opened:state.opened+Number(!state.gain&&gain>0)};
      if(!end)return {data,notice:spares&&!free&&add?`${name(bed)} adds ${add} · score anywhere now`:''};
      const change=penalty?`Missed ${name(bed)} · lost ${penalty}`:`${name(bed)} · gained ${gain}`;
      return {data,won:gain>0,notice:`${change} · ${plural(points,'point')}`};
    },
    view({points,gain,opened},ctx){
      const bed=course[ctx.turn-1],starter=ctx.variant==='starter';
      const stats=[['Points',points],['Played',`${ctx.turn-1}/${course.length}`]];
      const rows=[['Targets hit',opened]];
      if(!bed||(!starter&&points<=0)){
        const result=points<=0&&!starter?`Out on ${name(course[ctx.turn-2])} · ${points} points`:
          `${plural(points,'point')} · ${opened} of ${course.length} targets hit`;
        return finish(flat?'complete':points>0?'win':'loss',result,stats,points,rows);
      }
      const open=spares&&gain>0;
      const cue=open?'Score anywhere for the rest of this visit.':
        gain?`Another ${name(bed)} adds ${bedValue(bed)} more.`:
        `Hit ${name(bed)} for ${bedValue(bed)}. Three misses cost ${flat?2:bedValue(bed)}.`;
      return play(open?null:bed,`${open?'Free choice':name(bed)} · ${turnSize(ctx)} left`,
        cue,stats,[...rows,['This visit',gain]]);
    }
  };
}

const twentySeven={
  id:'twenty-seven',title:'Twenty-Seven',house:true,
  summary:'Start on 27. Add the double for each hit or lose it once for a blank.',
  variants:[['classic','Classic'],['starter','Starter · play all 21']],
  rules:variant=>['Start on 27. Throw three at each double from D1 to D20, then the inner bull.',
    'Each hit adds the target value. Miss all three and lose that value once.',
    variant==='starter'?'Keep playing even below zero. Recover to a positive score after the bull to win.':
      'At zero or below you’re out. Stay above zero through the bull to win.'],
  ...bank({initial:27})
};

const survival={
  id:'survival-100',title:'Doubles Survival',
  summary:'Hit the double, then score anywhere. Can your 100 points last 63 darts?',
  rules:['Start on 100. Play one visit each at D1 to D20, then the inner bull.',
    'Only the target scores until you hit it. Add its value, then score every spare dart as usual.',
    'Three misses cost the target value. At zero or below you’re out. Survive all 21 visits to win.'],
  ...bank({initial:100,spares:true})
};

const spares={
  id:'doubles-and-spares',title:'Doubles and Spares',house:true,
  summary:'Get in on the double, then score freely. A blank costs just two points.',
  rules:['Start on 100. Take one visit at each double from D1 to D20.',
    'Hit the target to add its value. Only darts after that hit can score anywhere.',
    'Three misses cost two points. Build your biggest total in 20 visits.'],
  ...bank({initial:100,spares:true,flat:true})
};

const need=variant=>variant==='clean'?3:2;
const lives={
  id:'three-bed-lives',title:'Five Lives, Seven Routes',house:true,
  summary:'Throw once at each of three targets. Miss the cut and spend a life.',
  variants:[['two','Two out of three'],['clean','All three']],
  rules:variant=>['Take five lives. Throw one dart at each of three targets in order, starting D20, D10, D5.',
    `Hit ${need(variant)===3?'all three':'at least two'} to advance. Otherwise lose a life and retry the same route.`,
    'Clear all seven routes before you run out of lives. Only the inner bull counts for bull.'],
  start:()=>({cleared:0,lives:5}),
  land(state,hit,ctx){
    if(ctx.left>1)return {data:{...state}};
    const hits=matched([...ctx.visit,hit],trios[state.cleared]),won=hits>=need(ctx.variant);
    const data={cleared:state.cleared+Number(won),lives:state.lives-Number(!won)};
    return {data,won,notice:`${hits} of 3 · ${won?'route clear':'one life lost'}`};
  },
  view({cleared,lives},ctx){
    const stats=[['Lives',lives],['Routes',`${cleared}/7`]];
    if(!lives||cleared===7)return finish(lives?'win':'loss',
      `${plural(cleared,'route')} clear · ${lives} ${lives===1?'life':'lives'} left`,stats,cleared);
    const route=trios[cleared],target=route[ctx.visit.length],hits=matched(ctx.visit,route);
    const left=need(ctx.variant)-hits;
    const cue=left===0?'Safe. Finish the route':left>ctx.left?'Route missed. Practise the rest':`Need ${plural(left,'hit')}`;
    return play(target,`${name(target)} · route ${cleared+1} of 7`,
      `${cue} · ${line(route)}`,stats,[['Hits this route',hits]]);
  }
};

const inside={
  id:'inside-to-bull',title:'Inside to Bull',house:true,
  summary:'Work clockwise from tops. Slip into the single and switch to bull.',
  rules:['Play three darts at each double, clockwise from D20. Score one per target hit.',
    'A single in that same wedge sends all remaining darts this visit to the inner bull. Each bull scores one.',
    'All other misses leave the target in place. Try for 60 hits in 20 visits.'],
  start:()=>({hits:0,bulls:0}),
  land(state,hit,ctx){
    const n=SECTORS[ctx.turn-1],inside=ctx.visit.includes('S'+n);
    const scored=hit===(inside?'BULL':'D'+n);
    const data={hits:state.hits+Number(scored),bulls:state.bulls+Number(inside&&scored)};
    if(ctx.left===1)return {data,notice:`Visit ${ctx.turn} · ${plural(data.hits,'hit')} so far`};
    return {data,notice:!inside&&hit==='S'+n?'Inside the double · switch to bull':''};
  },
  view({hits,bulls},ctx){
    const stats=[['Hits',hits],['Bulls',bulls]],rows=[['Doubles hit',hits-bulls]];
    if(ctx.turn>20)return finish('complete',`${plural(hits,'hit')} in 60 darts · ${plural(bulls,'bull')}`,stats,hits,rows);
    const n=SECTORS[ctx.turn-1],target=ctx.visit.includes('S'+n)?'BULL':'D'+n;
    return play(target,`${name(target)} · visit ${ctx.turn} of 20`,
      target==='BULL'?'Stay on the inner bull until the visit ends.':`Single ${n} sends the rest to bull.`,stats,rows);
  }
};

// Keep halving while the next double is available. A third-dart miss
// carries the same target into the following visit.
const chain=['D20','D10','D5','D16','D8','D4','D2','D1','D18','D9','D14','D7',
  'D12','D6','D3','D19','D17','D15','D13','D11','BULL'];
const change={
  id:'double-switch',title:'Double Switch',house:true,lower:true,
  summary:'Hit a double and switch straight away. How few darts for the full lap?',
  rules:['Start at D20. Hit the named target to switch immediately, even in the middle of a visit.',
    'Miss and stay there until you land it. Cover all 20 doubles and the inner bull in as few darts as possible.'],
  start:()=>({cleared:0}),
  land({cleared},hit,ctx){
    const scored=hit===chain[cleared];
    const data={cleared:cleared+Number(scored)};
    const next=chain[data.cleared];
    return {data,won:data.cleared===chain.length,
      notice:scored?next?`Switch to ${name(next)}`:'Lap complete':ctx.left===1?`Stay on ${name(next)}`:''};
  },
  view({cleared},ctx){
    const target=chain[cleared],next=chain[cleared+1];
    const stats=[['Cleared',`${cleared}/21`],['Darts',ctx.attempts]];
    if(!target)return finish('win',`Lap complete in ${ctx.attempts} darts`,stats,ctx.attempts);
    return play(target,`${name(target)} · target ${cleared+1} of 21`,
      next?`Hit ${name(target)}, then switch to ${name(next)}.`:'Land the inner bull to finish the lap.',stats);
  }
};

function nextFinish(from,won){
  let target=Math.max(2,Math.min(170,from+(won?5:-1)));
  while(!isPossible3DartCheckout(target))target+=won?1:-1;
  return target;
}
const climb={
  id:'twenty-minute-climb',title:'Twenty-Minute Climb',seconds:1200,house:true,
  summary:'Start on 20. Make a checkout to go up five, miss to drop one.',
  rules:['Start on 20. Take one visit per finish. Check out on a double or inner bull. Overshoot, leave one or finish any other way and you bust.',
    'A checkout raises your next start by 5. A bust or miss drops it by 1. Skip impossible finishes in that direction, from 2 to 170.',
    'Your best checkout in 20 minutes counts. An unfinished visit earns nothing.'],
  start:()=>({leg:leg(20),best:0,cleared:0,done:false}),
  land(state,hit,ctx){
    const r=dart(state.leg,hit,ctx);
    if(!r.end)return {data:{...state,leg:r.leg}};
    const from=state.leg.start,next=nextFinish(from,r.won);
    const data={leg:leg(next),best:r.won?Math.max(state.best,from):state.best,
      cleared:state.cleared+Number(r.won),done:false};
    const note=r.won?`${from} checked out`:r.bust?'Bust':'Visit missed';
    return {data,end:true,won:r.won,bust:r.bust,notice:`${note} · start on ${next}`};
  },
  expire:state=>({...state,done:true}),
  view({leg:current,best,cleared,done},ctx){
    const stats=[['Best out',best],['Finishes',cleared]];
    if(done)return finish('complete',best?`Best finish ${best} · ${cleared} checked out`:'No checkouts in 20 minutes',stats,best);
    const possible=canFinish(current.left,ctx.left);
    const cue=possible?'Finish on a double or the inner bull.':'No finish left. Practise a setup dart.';
    const rows=[['Started from',current.start],['Next if missed',nextFinish(current.start,false)]];
    if(possible)rows.push(['Next if made',nextFinish(current.start,true)]);
    const view=play(null,`${current.left} left · ${turnSize(ctx)}`,cue,stats,rows);
    return possible?{...view,remaining:current.left}:view;
  }
};

const newRaceLeg=()=>leg(101,{doubleIn:true});
const race={
  id:'double-in-race',lower:true,winDarts:true,title:'101 Against the Ghost',house:true,
  summary:'Double in and double out before the Ghost gets the leg. First to ten.',
  variants:[['three','3 visits'],['four','4 visits'],['two','2 visits']],
  rules:variant=>[`Start each leg on 101. Take up to ${raceLimit(variant)} visits to finish. Otherwise the Ghost wins that leg. First to ten legs wins.`,
    'Try D20 or pick any double or inner bull. It opens and scores. Earlier darts use up throws but score nothing.',
    'Check out on a double or inner bull. Overshoot, leave one or finish any other way and the visit scores zero. Once open, you stay open.',
    'Your best is the fewest darts you throw in a win.'],
  start:()=>({leg:newRaceLeg(),you:0,ghost:0}),
  land(state,hit,ctx){
    const r=dart(state.leg,hit,ctx);
    if(r.won||r.leg.visits>=raceLimit(ctx.variant)){
      const you=state.you+Number(r.won),ghost=state.ghost+Number(!r.won);
      const data={you,ghost,leg:newRaceLeg()};
      const note=r.won?'Your leg':r.bust?'Bust · Ghost wins the leg':'Ghost wins the leg';
      return {data,end:true,won:r.won,bust:r.bust,notice:`${note} · ${you}–${ghost}`};
    }
    const notice=r.bust?`Bust · back to ${r.leg.left}`:r.ignored?'Still outside · open with a double':
      !state.leg.open?`You’re in · ${r.leg.left} left`:r.end?`${r.leg.left} left`:'';
    return {data:{...state,leg:r.leg},end:r.end,bust:r.bust,notice};
  },
  view({leg:current,you,ghost},ctx){
    const stats=[['You',you],['Ghost',ghost]];
    if(you===10||ghost===10)return finish(you===10?'win':'loss',
      `You ${you} · Ghost ${ghost} · ${ctx.attempts} darts`,stats,you===10?ctx.attempts:null);
    const limit=raceLimit(ctx.variant),visit=current.visits+1;
    // A closed 101 needs at least three darts, one to open and one to finish.
    const possible=current.open?canFinish(current.left,ctx.left):ctx.left===3;
    const lostChance=!possible&&visit===limit;
    const cue=!current.open?(lostChance?'No finish left. Practise any double.':'Open on any double or the inner bull.'):
      lostChance?'No finish left. Play out the visit.':
      !possible?'Set up a finish for your next visit.':
      visit===limit?'Finish this visit or the Ghost takes it.':'Finish on a double or the inner bull.';
    const view=play(current.open?null:'D20',`${current.left} left · visit ${visit} of ${limit}`,cue,stats,
      [['Leg',you+ghost+1],['Darts this visit',ctx.left],['Double in',current.open?'Open':'Needed']]);
    return current.open&&!lostChance?{...view,remaining:current.left}:view;
  }
};
function raceLimit(variant){
  return variant==='two'?2:variant==='four'?4:3;
}

const pairs=SECTORS.slice(0,10).map((n,i)=>['D'+n,'D'+SECTORS[i+10]]);
const opposite={
  id:'opposite-doubles',title:'Opposite Doubles',house:true,lower:true,
  summary:'Cross the board. Hit both doubles in one visit, starting with D20 and D3.',
  rules:['Play ten opposite pairs. Land one dart in each double in the same visit, in either order.',
    'Clear both and start the next pair with three fresh darts. Otherwise repeat the pair. Use as few darts as possible.'],
  start:()=>({cleared:0}),
  land({cleared},hit,ctx){
    const pair=pairs[cleared];
    const won=pair.every(bed=>ctx.visit.includes(bed)||bed===hit);
    const data={cleared:cleared+Number(won)};
    const note=won?`${pair.join(' and ')} clear`:ctx.left===1?'Pair incomplete · try both again':'';
    return {data,end:won,won,notice:note};
  },
  view({cleared},ctx){
    const pair=pairs[cleared],stats=[['Pairs',`${cleared}/10`],['Darts',ctx.attempts]];
    if(!pair)return finish('win',`All ten pairs in ${ctx.attempts} darts`,stats,ctx.attempts);
    const left=pair.filter(bed=>!ctx.visit.includes(bed));
    const cue=left.length===1?`Hit ${left[0]} to complete the pair.`:ctx.left===1?
      'One practice dart before you retry the pair.':'Hit both in this visit. Either order counts.';
    return play(left[0],`Pair ${cleared+1} · ${pair.join(' and ')}`,cue,stats);
  }
};

function hitsFor(visit,variant){
  return variant==='any'?visit.filter(code=>round.includes(code)).length:count(visit,variant);
}
const ten={
  id:'five-to-ten',title:'Five to Ten',house:true,lower:true,
  summary:'Protect five points. Reach ten on the doubles before you fall to zero.',
  variants:[['any','Any double'],...numbers.slice().reverse().map(bed=>[bed,'Double '+bed.slice(1)]),['BULL','Inner bull']],
  rules:variant=>[variant==='any'?'Start on 5 points. Try D20 or switch. Any double or the inner bull counts, in any combination.':
      `Start on 5 points. Only ${variant==='BULL'?'the inner bull':variant} counts for this game.`,
    'Throw all three. One hit earns 1 point, two earn 3 and three earn 5. No hits cost 1.',
    'Reach 10 to win in as few visits as possible. Fall to zero and you lose.'],
  start:()=>({points:5}),
  land({points},hit,ctx){
    if(ctx.left>1)return {data:{points}};
    const hits=hitsFor([...ctx.visit,hit],ctx.variant);
    const next=fivePoints(points,hits);
    return {data:{points:next},won:next===10,notice:`${plural(hits,'hit')} · ${plural(next,'point')} now`};
  },
  view({points},ctx){
    const target=ctx.variant==='any'?null:ctx.variant;
    const stats=[['Points',points],['Goal',10]];
    if(!points||points===10)return finish(points?'win':'loss',`${points} points in ${plural(ctx.turn-1,'visit')}`,
      stats,points?ctx.turn-1:null);
    const hits=hitsFor(ctx.visit,ctx.variant);
    const cue=['One hit earns 1. A blank costs 1.','One hit earns 1. A second earns 3 total.','Two hits earn 3. A third earns 5 total.'][hits];
    return play(target||'D20',`${target?name(target):'Any double'} · ${plural(hits,'hit')}`,cue,stats);
  }
};

const circuit=[
  'T20','D20','BULL','T19','D16','BULL','T18','D18','BULL',
  'T17','D12','BULL','T16','D8','BULL','T15','D10','BULL'
];
const rings={
  id:'rings-circuit',title:'Treble, Double, Bull',house:true,
  summary:'Three darts at each target. Keep switching rings for six circuits.',
  rules:['Take a full visit at each treble, then double, then inner bull. Each hit scores one.',
    'The six pairs before bull are T20/D20, T19/D16, T18/D18, T17/D12, T16/D8 and T15/D10.',
    'Aim for 54 hits across the 18 visits.'],
  start:()=>({hits:0,trebles:0,doubles:0}),
  land(state,hit,ctx){
    const bed=circuit[ctx.turn-1],made=hit===bed;
    const data={hits:state.hits+Number(made),trebles:state.trebles+Number(made&&hit[0]==='T'),
      doubles:state.doubles+Number(made&&hit[0]==='D')};
    const notice=ctx.left===1?`${name(bed)} · ${count(ctx.visit,bed)+Number(made)} of 3`:'';
    return {data,notice};
  },
  view({hits,trebles,doubles},ctx){
    const bed=circuit[ctx.turn-1],next=circuit[ctx.turn];
    const stats=[['Hits',hits],['Played',`${ctx.turn-1}/18`]];
    const rows=[['Trebles',trebles],['Doubles',doubles],['Inner bulls',hits-trebles-doubles]];
    if(!bed)return finish('complete',`${plural(hits,'hit')} from 54 darts`,stats,hits,rows);
    const cue=next?`Stay on ${name(bed)}. Next visit goes to ${name(next)}.`:'Last visit. Only the inner bull counts.';
    return play(bed,`${name(bed)} · circuit ${Math.ceil(ctx.turn/3)} of 6`,cue,stats,rows);
  }
};

export const cards=[threes,seven,two,golf,twentySeven,survival,spares,lives,inside,
  change,climb,race,opposite,ten,rings].map(card=>({...card,group:'doubles'}));
