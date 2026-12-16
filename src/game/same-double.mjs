// Last two visits of a deciding leg. The thrower's eyes are on the
// same double. The tips actually land on opposite sides of the wire.
import {call} from './calls.mjs?v=152';
import {seriesState} from './draws.mjs?v=152';
import {reviewPlan,reviewVisit} from './film.mjs?v=152';
import {xyToBed,parseBedCode,resolveMatchDart,layoutVisitDartCoords} from '../engine.mjs?v=152';

const opening=[
  ['T20','T20','S20'],['S20','T20','S20'],
  ['T20','S20','S20'],['T20','S20','T20'],
  ['S20','S20','T20'],['T20','T20','S20'],
  ['S20','S20','S17'],['S20','T19','S12']
];
const tip=[[-1.3664664780663933,-1.0330238933929972],[-1.3398917033381348,-.9491334064954364]];
const firstToTwo={sets:1,legs:2};
const cue=(id,frame,samples,turn,dart)=>{
  const start=frame/30,span=samples/48000;
  return {...call(id),start,span,end:start+span,turn,dart};
};

export function sameDouble(pace){
  const players=['flash','stan'].map(id=>reviewVisit(id).bot);
  const openingLegs=[{won:0},{won:1}],score=seriesState(openingLegs,firstToTwo);
  const remain=[501,501];
  for(const [n,beds] of opening.entries()){
    const who=n%2,from=remain[who];
    for(const code of beds){
      const out=resolveMatchDart(remain[who],parseBedCode(code),{visitStartScore:from});
      if(out.bust||out.doubledOut)throw Error('Invalid lead-in to Same double');
      remain[who]=out.newScore;
    }
  }
  const plans=players.map((bot,who)=>{
    const id=bot.id,from=remain[who],away=remain[1-who];
    const tempo=pace(bot),plan=reviewPlan(tempo,id);
    const aims=who?['D16']:['T20','S12','D16'];
    const sights=layoutVisitDartCoords(aims,{rng:()=>.5,jitter:0});
    const darts=sights.map((s,i)=>{
      if(aims[i]==='D16')[s.x,s.y]=tip[who];
      const aimed=parseBedCode(aims[i]),bed=xyToBed(s.x,s.y)||parseBedCode('MISS'),before=remain[who];
      const out=resolveMatchDart(before,bed,{visitStartScore:from});
      if(out.bust||out.doubledOut!==!!who)throw Error('Invalid match dart');
      s.code=bed.code;
      remain[who]=out.newScore;
      return {aimed,bed,before,left:out.newScore,isMatchDart:aimed.value===before};
    });
    const impacts=(who?[315]:[33,71,146]).map(n=>n/30);
    const release=impacts.map(t=>t-plan.travel);
    const start=who?release[0]-1.52:0,lead=release[0]-start;
    const end=who?impacts[0]+.55:0;
    const at=release.map(t=>t-release[0]),gaps=at.map((t,i)=>i?t-at[i-1]:lead);
    const replay=plan.visit+12;
    return {...plan,bot,who,id,idx:who,start,end,from,away,tempo,setup:0,at,lead,gaps,
      replay,reaction:replay+1,featured:darts.length-1,impacts,release,darts,sights,
      opponent:players[1-who].short,legs:score.legs,eventName:'MATCH NIGHT',
      setLine:'DECIDER    •    FIRST TO 2',winningLine:'GAME SHOT    •    2–1',
      cheer:1.95,reply:0,wire:true};
  });
  const [finish,shot]=plans;
  finish.end=shot.start;
  if(finish.from!==104||finish.away!==32||finish.darts[2].bed.code!=='MISS'||shot.from!==32||
    shot.away!==32||shot.darts[0].bed.code!=='D16')throw Error('Invalid double sixteen film');
  finish.studyLabel='Match dart';
  finish.note='Single 12 leaves double 16. Miss outside and you stay on 32. A miss into single 16 leaves double 8.';
  const result=seriesState([...openingLegs,{won:shot.who}],firstToTwo);
  const calls=[cue('wireAim',77,88402,0,1),cue('wireClose',152,84404,0,2),
    cue('wireBoth',207,51606,0,2),cue('wireSame',254,72208,0,2),cue('wireWin',320,43706,1,0)];
  const questions=[
    {time:finish.release[0]-.2,question:'Mick needs 104. What does treble 20 leave?',
      answers:['84','64','44','24'],correct:String(finish.darts[0].left),turn:0,shot:0,ordinal:1,
      explain:'Treble 20 scores 60. Take six tens off 104 to leave 44.'},
    {time:finish.release[1]-.25,question:'From 44, which single leaves double 16?',
      answers:['S16','S8','S12','S20'],correct:finish.darts[1].bed.code,turn:0,shot:1,ordinal:2,
      explain:'Double 16 is worth 32. Count back from 44 to 32. The gap is 12.'},
    {time:finish.impacts[1]+.094,question:'If this dart lands just outside double 16, what does Mick have left?',
      answers:['16','32','8','Bust'],correct:String(finish.darts[2].left),turn:0,shot:2,ordinal:3,
      explain:'Outside the double scores zero. He stays on 32. A single 16 inside the wire would leave 16.'}
  ];
  return {wire:true,players,score,result,plans,finish,shot,calls,questions,
    chapters:[['Mick · 104',0],['Stan · 32',shot.start]],duration:387/30};
}
