import { bedValue, SECTORS } from '../engine.mjs?v=175';
import { canFinish } from './academy.mjs?v=175';
import { leg, dart } from './drill-checkout.mjs?v=175';

const partner=card=>({group:'partner',partner:true,house:true,...card});
const game=(extra={})=>({player:0,scores:[0,0],outcome:null,...extra});
const win=p=>'p'+(p+1);
const put=([a,b],p,n)=>p===0?[n,b]:[a,n];
const darts=n=>n+(n===1?' dart':' darts');
const total=visit=>visit.reduce((sum,bed)=>sum+bedValue(bed),0);
const doubleOut='Reach exactly zero on a double or red bull. Go below zero, leave one or finish on another bed and you bust. A bust ends the visit and restores its starting score.';

function panel(s,unit,lead,cue,extra={}){
  const {player,scores,outcome}=s;
  const stats=[['P1',scores[0]],['P2',scores[1]]];
  if(outcome){
    const result=scores.join('–')+' · '+unit;
    return {player,stats,outcome,result,lead:result,cue:'Game over.',target:null};
  }
  return {player,stats,outcome,result:'',lead,cue,target:null,...extra};
}

// Both players carry their own opening status and visit rollback score.
const bullLeg=()=>leg(501,{required:'BULL'});
const bullIn=partner({
  id:'bull-in-501',title:'Bull-in 501',
  summary:'Unlock your own 501 with a red bull, then race to double out.',
  rules:[
    'Take turns of three darts. Each player must hit red bull once to start scoring. It takes 50 off immediately. Green bull only counts after you open.',
    doubleOut,'First to finish wins.'
  ],
  start:()=>game({legs:[bullLeg(),bullLeg()],scores:[501,501]}),
  land(s,hit,ctx){
    const p=s.player,before=s.legs[p],r=dart(before,hit,ctx);
    const legs=put(s.legs,p,r.leg),scores=put(s.scores,p,r.leg.left);
    const data={legs,scores,player:r.end&&!r.won?1-p:p,outcome:r.won?win(p):null};
    const notice=r.won?'Game shot!':r.ignored?'Still closed. Red bull opens.':
      !before.open?'Red bull! Open on 451.':r.bust?'Bust. Back to '+r.leg.left+'.':'';
    return {data,end:r.end,won:r.won,bust:r.bust,notice};
  },
  view(s,ctx){
    const {open,left}=s.legs[s.player];
    const cue=!open?'Hit red bull to open. It scores 50.':
      canFinish(left,ctx.left)?'Finish on a double or red bull.':'Score now. Leave a double for later.';
    return panel(s,'left in 501',left+' left · '+darts(ctx.left),cue,open?{remaining:left}:{target:'BULL'});
  }
});

// Short races bank each valid hit immediately. The two ton games below
// wait for the whole visit, even when the first two darts make a ton.
function bank(s,ctx,points,goal,notice=''){
  const p=s.player,n=s.scores[p]+points,scores=put(s.scores,p,n);
  const won=n>=goal,end=won||ctx.left===1;
  const data={...s,player:end&&!won?1-p:p,scores,outcome:won?win(p):null};
  return {data,won,end,notice:won?'Race won!':notice};
}

const tonRules='A ton means 100 or more in one three-dart visit. Less than 100 scores nothing.';
function tonDart(s,hit,ctx,race){
  if(ctx.left>1)return {data:s};
  const sum=total(ctx.visit)+bedValue(hit);
  const earned=sum>=100?(race?sum:1):0;
  const notice=earned?sum+' · '+(race?'all banked.':'one ton!'):sum+' · short of a ton.';
  return bank(s,ctx,earned,race?501:7,notice);
}

function tonView(s,ctx,race){
  const points=total(ctx.visit),score=s.scores[s.player];
  const pairs=race&&ctx.variant==='pairs';
  const seat=pairs?(Math.floor((ctx.turn-1)/2)%2?'B · ':'A · '):'';
  const lead=seat+score+'/'+(race?501:7)+' · '+points+' this visit';
  const cue=points>=100?(race?'Ton secured. Add to it.':'Ton secured. One spare dart.'):
    points+60*ctx.left<100?'Ton out of reach. Practise the last dart.':
    (100-points)+' more for a ton · '+darts(ctx.left);
  return panel(s,race?'points banked':'tons',lead,cue,{target:'T20'});
}

const warmRules={
  bulls:['Take turns of three darts. Green bull scores 25 and red bull scores 50. Nothing else counts. First to 100 or more wins.'],
  singles:['Race from 1 to 20 in order. Hit either single bed to advance straight away. Doubles and trebles miss. Swap after three darts. First through single 20 wins.'],
  tons:[tonRules,'Bank one point per ton, even for 180. Alternate visits. First to seven points wins.'],
  outs:['Start on 41 each. Take turns of up to three darts. A finish moves you up one. Miss or bust and retry that score next turn. First through 45 wins.',doubleOut]
};

const warm=partner({
  id:'warm-up-races',title:'Warm-up races',
  summary:'Choose a sprint on the bulls, singles, tons or five short finishes.',
  variants:[['bulls','Bull race to 100'],['singles','Singles 1 to 20'],['tons','First to seven tons'],['outs','Finish 41 to 45']],
  rules:variant=>warmRules[variant],
  start:variant=>game(variant==='outs'?{attempt:leg(41)}:{}),
  land(s,hit,ctx){
    if(ctx.variant==='tons')return tonDart(s,hit,ctx,false);
    const p=s.player;
    if(ctx.variant==='singles')return bank(s,ctx,Number(hit==='S'+(s.scores[p]+1)),20);
    if(ctx.variant==='bulls')return bank(s,ctx,hit==='25'||hit==='BULL'?bedValue(hit):0,100);
    const r=dart(s.attempt,hit,ctx);
    if(!r.end)return {data:{...s,attempt:r.leg}};
    const scores=put(s.scores,p,s.scores[p]+Number(r.won));
    const won=scores[p]===5,player=won?p:1-p;
    const data={scores,player,attempt:won?r.leg:leg(41+scores[player]),outcome:won?win(p):null};
    const notice=r.won?s.attempt.start+' out!':(r.bust?'Bust. ':'')+'Retry '+s.attempt.start+' next turn.';
    return {data,end:true,won:r.won,bust:r.bust,notice};
  },
  view(s,ctx){
    const score=s.scores[s.player];
    if(ctx.variant==='tons')return tonView(s,ctx,false);
    if(ctx.variant==='singles'){
      const n=Math.min(score+1,20);
      return panel(s,'singles',score+'/20 · '+darts(ctx.left),'Hit single '+n+'. Either single bed counts.',{target:'S'+n});
    }
    if(ctx.variant==='bulls')return panel(s,'bull points',score+'/100 · '+darts(ctx.left),'Green scores 25. Red scores 50.',{target:'BULL'});
    const {start,left}=s.attempt;
    const cue=canFinish(left,ctx.left)?'Finish on a double or red bull.':'No finish. Practise, then retry next turn.';
    return panel(s,'finishes','From '+start+' · '+left+' left · '+darts(ctx.left),cue,{remaining:left,noSetup:!canFinish(left,ctx.left)});
  }
});

// A hold protects the score. It never earns a point, even if the starter
// checks out in the minimum number of darts.
const breakLegs=()=>[leg(201),leg(201)];
const breaks=partner({
  id:'break-201',title:'201 break race',
  summary:'Score only on your rival’s throw. Lead by three breaks to win.',
  rules:[
    'Play legs of 201, three darts per visit. P1 opens the first leg. Swap starters each leg.',
    doubleOut,
    'Win your own start to hold for no points. Win your rival’s start to break for one point. Lead by three points to win. Close matches can run long.'
  ],
  start:()=>game({starter:0,legs:breakLegs()}),
  land(s,hit,ctx){
    const p=s.player,r=dart(s.legs[p],hit,ctx);
    const legs=put(s.legs,p,r.leg);
    if(!r.won){
      const notice=r.bust?'Bust. Back to '+r.leg.left+'.':'';
      return {data:{...s,legs,player:r.end?1-p:p},end:r.end,bust:r.bust,notice};
    }
    const broken=p!==s.starter;
    const scores=put(s.scores,p,s.scores[p]+Number(broken));
    const won=scores[p]-scores[1-p]>=3,starter=1-s.starter;
    const data={player:won?p:starter,starter,legs:won?legs:breakLegs(),scores,outcome:won?win(p):null};
    return {data,end:true,won:true,notice:won?'Three clear!':broken?'Break! One point.':'Held throw. No point.'};
  },
  view(s,ctx){
    const p=s.player,remaining=s.legs[p].left,hold=p===s.starter;
    const cue=hold?'Win to deny a point. Double or red bull out.':'Win for a point. Double or red bull out.';
    return panel(s,'breaks',(hold?'Hold':'Break')+' · '+remaining+' left · '+darts(ctx.left),cue,
      {remaining,rows:[['P1 left',s.legs[0].left],['P2 left',s.legs[1].left]]});
  }
});

function compare(a,b,strict){
  if(!a.left&&!b.left)return a.darts-b.darts;
  if(strict&&a.left&&b.left)return 0;
  return a.left-b.left;
}
const markText=mark=>mark.left?mark.left+' left':'out in '+mark.darts;
// A normal setup dart has no value on the very last visit of a
// closest-to-zero round. Find the smallest live leave in the darts left.
const byPoints=new Map();
for(const code of [...SECTORS.flatMap(n=>['S'+n,'D'+n,'T'+n]),'25','BULL']){
  const value=bedValue(code);
  if(!byPoints.has(value)||code.startsWith('S'))byPoints.set(value,code);
}
const scores=[...byPoints.keys()].sort((a,b)=>b-a);
function nearest(score,darts){
  const cache=new Map();
  function best(n,left){
    const key=n*4+left;
    if(cache.has(key))return cache.get(key);
    let hit={leave:n,route:[]};
    for(const k of scores){
      if(k>n-2)continue;
      const play=left>1?best(n-k,left-1):{leave:n-k,route:[]};
      if(play.leave<hit.leave)hit={leave:play.leave,route:[byPoints.get(k),...play.route]};
      if(hit.leave===2)break;
    }
    cache.set(key,hit);
    return hit;
  }
  return best(score,darts);
}
function proCue({attempt,mark},ctx){
  const {left,visits}=attempt;
  if(mark&&!mark.left){
    const budget=mark.darts-attempt.darts;
    if(budget<=3&&!canFinish(left,budget))return 'Point lost. Use the rest for practice.';
    return budget>4||canFinish(left,budget-1)?'Beat '+mark.darts+' darts. Double or red bull out.':
      'Match '+mark.darts+' darts to draw the round.';
  }
  const strict=ctx.variant==='strict';
  if(visits&&!canFinish(left,ctx.left)){
    if(strict)return 'No out. Practise the rest of the visit.';
    return (mark?'Rival left '+mark.left+'. ':'No out. ')+'Get close without busting.';
  }
  if(!mark)return 'Set the mark. Double or red bull out.';
  return strict?'Rival missed. Check out for a point.':'Rival left '+mark.left+'. Get closer or check out.';
}
const pro=partner({
  id:'six-dart-170',title:'Six-dart 170',
  summary:'Two visits each to finish 170. Beat the other effort for a point.',
  variants:[['closest','Closest if both miss'],['strict','Pro · Checkouts only']],
  rules:variant=>[
    'Play from 170 in two visits of up to three darts each. A bust costs the rest of that visit. Then your rival tries from 170. Swap starters each round.',
    doubleOut,
    'A checkout beats a miss. If both finish, fewer darts wins the point.',
    (variant==='strict'?'Two misses score nothing. This can be a long match.':'If both miss, closer to zero wins the point.')+' Ties score nothing. First to ten points wins.'
  ],
  start:()=>game({attempt:leg(170),mark:null,round:1}),
  land(s,hit,ctx){
    const p=s.player,r=dart(s.attempt,hit,ctx),attempt=r.leg;
    if(!r.won&&attempt.visits<2){
      const notice=r.bust?'Bust. Three more from '+attempt.left+'.':
        r.end?attempt.left+' left. Three more darts.':'';
      return {data:{...s,attempt},end:r.end,bust:r.bust,notice};
    }
    const mark={left:attempt.left,darts:attempt.darts};
    const step={end:true,won:r.won,bust:r.bust};
    if(!s.mark){
      const data={...s,player:1-p,attempt:leg(170),mark};
      return {...step,data,notice:(r.bust?'Bust. ':'')+'P'+(p+1)+' sets the mark · '+markText(mark)};
    }
    const diff=compare(s.mark,mark,ctx.variant==='strict');
    const better=diff<0?1-p:p;
    const scores=diff?put(s.scores,better,s.scores[better]+1):s.scores;
    const won=scores[better]===10;
    // The responder starts the next round.
    const data={scores,player:won?better:p,attempt:leg(170),mark:null,round:s.round+Number(!won),outcome:won?win(better):null};
    const point=diff?'Point to P'+(better+1):'No point this round';
    return {...step,data,notice:(r.bust?'Bust. ':'')+point+' · '+scores.join('–')};
  },
  view(s,ctx){
    const {left,visits}=s.attempt,mark=s.mark;
    const lead=left+' left · visit '+(visits+1)+'/2 · '+darts(ctx.left);
    const stuck=visits>0&&!canFinish(left,ctx.left);
    const spent=mark?.left===0&&mark.darts-s.attempt.darts<=3&&!canFinish(left,mark.darts-s.attempt.darts);
    const close=stuck&&!spent&&ctx.variant!=='strict'?nearest(left,ctx.left):null;
    return panel(s,'points',lead,proCue(s,ctx),{remaining:left,noSetup:!!(spent||stuck&&!close),
      ...(close?{close}:{}),rows:[['Round',s.round],['First try',mark?markText(mark):'In play']]});
  }
});

const ton=partner({
  id:'ton-race',title:'Ton race to 501',
  summary:'Race to 501 or more, one on one or in pairs. Only 100+ visits count.',
  variants:[['duel','One against one'],['pairs','Two against two']],
  rules:variant=>[
    tonRules,'Bank the whole visit. First side to 501 or more wins. No double needed.',
    variant==='pairs'?'Each side shares a total. Throw in order P1 A, P2 A, P1 B, P2 B. A bot throws for both seats on its side.':'Alternate three-dart visits.'
  ],
  start:()=>game(),
  land:(s,hit,ctx)=>tonDart(s,hit,ctx,true),
  view:(s,ctx)=>tonView(s,ctx,true)
});

const gate=partner({
  id:'twenty-gate',title:'20s race to 500',
  summary:'Open with red bull. Race your rival to 500 using only the 20 segment.',
  rules:[
    'Each player hits red bull once to unlock the 20s. The bull itself scores nothing. Use any spare darts straight away.',
    'Only single, double and treble 20 count. They score 20, 40 and 60. Swap after three darts. First to 500 or more wins.'
  ],
  start:()=>game({open:[false,false]}),
  land(s,hit,ctx){
    const p=s.player;
    if(!s.open[p]&&hit==='BULL')return bank({...s,open:put(s.open,p,true)},ctx,0,500,'Open! Only 20s count now.');
    const points=s.open[p]&&/^[SDT]20$/.test(hit)?bedValue(hit):0;
    return bank(s,ctx,points,500);
  },
  view(s,ctx){
    const open=s.open[s.player],n=s.scores[s.player];
    const target=open?(n>=480?'S20':'T20'):'BULL';
    const cue=open?'Only 20s count. Reach 500 or more.':'Red bull opens. Then score on the 20s.';
    return panel(s,'on the 20s',n+'/500 · '+darts(ctx.left),cue,{target});
  }
});

// One turn may span several visits. The second player always gets the
// corresponding turn, including any earned visits, before a result.
const nextDouble=(p,count)=>'D'+SECTORS[(SECTORS.indexOf(p?3:20)+count)%20];
const doubles=partner({
  id:'doubles-race',title:'Doubles race',
  summary:'Race clockwise on doubles. Hit all three in order to keep throwing.',
  rules:[
    'P1 starts on D20, then D1, D18 and so on clockwise. P2 starts on D3, then D19, D7 and so on clockwise. Each player needs all 20 doubles.',
    'Only the called double advances you. Stay on it until you hit. Swap after three darts unless all three hit their targets in order. Then take another visit.',
    'If P1 finishes, P2 gets a last turn including any extra visits. Both through in the same round is a draw. Otherwise the first through wins.'
  ],
  start:()=>game({run:0}),
  land(s,hit,ctx){
    const p=s.player,correct=hit===nextDouble(p,s.scores[p]);
    const n=s.scores[p]+Number(correct),scores=put(s.scores,p,n);
    const run=s.run+Number(correct),through=n===20;
    const end=through||ctx.left===1,extra=run===3&&!through;
    const reply=scores[0]===20;
    let outcome=null;
    if(p===1&&through)outcome=reply?'draw':'p2';
    else if(p===1&&reply&&end&&!extra)outcome='p1';
    const player=end&&!extra&&!outcome?1-p:p;
    const data={scores,player,run:end?0:run,outcome};
    const notice=outcome==='draw'?'All 20 apiece!':outcome?'Race over.':extra?'Three straight! Throw again.':
      through?'All 20! Last turn for P2.':'';
    return {data,end,won:through,notice};
  },
  view(s,ctx){
    const p=s.player,n=s.scores[p],target=nextDouble(p,n);
    const lead=target+' · '+n+'/20 · '+darts(ctx.left);
    let cue='Hit '+target+'. Next is '+nextDouble(p,n+1)+' clockwise.';
    if(n===19)cue='Hit '+target+' to finish the circuit.';
    else if(s.run===2)cue='Hit '+target+' to keep the throw.';
    else if(s.scores[0]===20)cue=s.run+ctx.left<3&&n+ctx.left<20?
      'Draw out of reach. Finish the visit.':'Last reply. Hit '+target+' to move clockwise.';
    return panel(s,'doubles',lead,cue,{target});
  }
});

export const cards=[bullIn,warm,breaks,pro,ton,gate,doubles];
