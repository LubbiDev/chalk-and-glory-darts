// Join the decider two darts into Mick's visit. The camera comes in
// late, but the score, board and hands all have the same history.
import {call} from './calls.mjs?v=160';
import {seriesState} from './draws.mjs?v=160';
import {reviewPlan,reviewVisit} from './film.mjs?v=160';
import {xyToBed,parseBedCode,resolveMatchDart} from '../engine.mjs?v=160';

const opening=[
  ['T20','S20','S20'],['T20','T20','S20'],
  ['S20','T20','S20'],['T20','S20','S20'],
  ['S20','S20','T20'],['T20','S1','S20'],
  ['T20','S20','S1'],['S20','S20','S19']
];
const actions=[
  // Target, tip, time the point reaches the sisal.
  [['T20',.031,1.03,-1.87],['S20',-.02,1.584,-.59],['D20',-.035,1.723,2.194]],
  [['T20',-.039,1.015,7.416],['T11',-1.14,-.019,8.6936],['BULL',.016,-.022,10.879]]
];
// At the top of the board the last two flights come within a
// fingertip. Keep the actual tips and rotate the fins clear.
const rates=[[-71,-192,-119],[13,-237,245],[-73,241,-249]];
const format={sets:1,legs:2},prior=[{won:0},{won:1}];
const cue=(id,start,end,turn,dart)=>({...call(id),start,span:end-start,end,turn,dart});

export function comeback(pace){
  const players=['flash','stan'].map(id=>reviewVisit(id).bot);
  const score=seriesState(prior,format),remain=[501,501];
  for(const [i,beds] of opening.entries()){
    const who=i%2,visitStartScore=remain[who];
    for(const code of beds){
      const d=resolveMatchDart(remain[who],parseBedCode(code),{visitStartScore});
      if(d.bust||d.doubledOut)throw Error('Invalid opening to He’ll be back');
      remain[who]=d.newScore;
    }
  }
  const plans=players.map((bot,who)=>{
    const from=remain[who],away=remain[1-who],id=bot.id;
    const tempo=pace(bot),plan=reviewPlan(tempo,id);
    const sights=[],impacts=[];
    const darts=actions[who].map(([target,x,y,t],i)=>{
      const aimed=parseBedCode(target),bed=xyToBed(x,y)||parseBedCode('MISS');
      const before=remain[who],out=resolveMatchDart(before,bed,{visitStartScore:from});
      if(out.bust||out.doubledOut!==(who===1&&i===2))throw Error('Invalid deciding visit');
      remain[who]=out.newScore;
      impacts.push(t);
      sights.push({x,y,code:bed.code,...(!who&&{releaseRates:rates[i]})});
      return {aimed,bed,before,left:out.newScore,isMatchDart:aimed.value===before};
    });
    const release=impacts.map(t=>t-plan.travel),lead=who?1.49:plan.lead;
    const at=release.map(t=>t-release[0]),gaps=at.map((t,i)=>i?t-at[i-1]:lead);
    const start=release[0]-lead,end=impacts[2]+.55,replay=plan.visit+12;
    return {...plan,bot,who,id,idx:who,start,end,from,away,tempo,setup:0,at,lead,gaps,
      replay,reaction:replay+1,featured:2,impacts,release,darts,sights,
      opponent:players[1-who].short,legs:score.legs,eventName:'MATCH NIGHT',
      setLine:'DECIDER    •    FIRST TO 2',winningLine:'GAME SHOT    •    2–1',
      cheer:2.5,reply:0,back:true};
  });
  const [miss,finish]=plans;
  miss.end=finish.start;
  finish.arrival=miss;
  miss.incoming={lead:finish.lead,sight:finish.sights[0]};
  if(miss.from!==120||miss.away!==121||finish.from!==121||finish.away!==40||
    miss.sights.map(s=>s.code).join()!=='T20,S20,MISS'||
    finish.sights.map(s=>s.code).join()!=='T20,S11,BULL')throw Error('Invalid 121 film');
  finish.note='From 61, treble 11 leaves double 14. Stan catches single 11 instead and still gets a shot at the bull.';
  const calls=[cue('backTops',.107,1.827,0,1),cue('backSure',2.431,3.451,0,2),
    cue('backAsk',7.603,8.283,1,0),cue('backMatch',8.894,10.299,1,1),
    cue('backBull',11.076,12.456,1,2),cue('backTold',14.073,15.848,1,2),
    cue('backHands',16.053,17.013,1,2)];
  const questions=[
    {time:finish.release[0]-.38,question:'Stan needs 121. What would treble 20 leave?',
      answers:['101','81','61','41'],correct:String(finish.darts[0].left),turn:1,shot:0,ordinal:1,
      explain:'Treble 20 scores 60. Take six tens off 121 to leave 61.'},
    {time:finish.impacts[0]+.099,question:'Which treble leaves a double, with the single leaving bull?',
      answers:['T11','T15','T17','T19'],correct:finish.darts[1].aimed.code,turn:1,shot:1,ordinal:2,
      explain:'Count back from the bull. 61 − 50 = 11. Treble 11 leaves 28 for double 14.'},
    {time:finish.impacts[1]+.099,question:'What will Stan have left if he hits the outer bull?',
      answers:['0','Bust','50','25'],correct:String(finish.darts[1].left-parseBedCode('25').value),
      turn:1,shot:2,ordinal:3,explain:'The outer bull scores 25, leaving 25. Only the centre bull scores all 50 and wins the match.'}
  ];
  return {back:true,players,score,result:seriesState([...prior,{won:1}],format),plans,finish,calls,questions,
    chapters:[['Mick · 40',0],['Stan · 121',finish.start]],respect:12.885,booth:14.648,duration:17.616};
}
