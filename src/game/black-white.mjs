import {bedValue,SECTORS} from '../engine.mjs?v=152';

// The single beds alternate clockwise from black 20. Rank each colour
// separately, then pair each single with the other colour's matching rank.
const singles=offset=>Object.freeze(SECTORS.filter((_,i)=>i%2===offset).sort((a,b)=>b-a));
const black=singles(0),white=singles(1);
export const blackWhiteNumbers=Object.freeze({black,white});
const empty=Object.freeze([]),zero=Object.freeze([0,0]);
const put=([a,b],player,value)=>Object.freeze(player===0?[value,b]:[a,value]);

// Standard Blacks & Whites. A single only belongs to the current visit.
// A third dart on a banked pair can steal the throw, never score another pair.
const combinations=(own,other)=>Object.freeze(own.flatMap((n,i)=>['S'+n,'D'+other[i]]));
export const pairRoutes=Object.freeze({black:combinations(black,white),white:combinations(white,black)});

export function startPairs(colour='black'){
  const colours=Object.freeze(colour==='white'?['white','black']:['black','white']);
  return Object.freeze({
    colours,player:0,round:1,visits:0,visit:empty,left:3,target:pairRoutes[colours[0]][0],
    progress:zero,steals:zero,attempts:zero,hits:zero,spare:false,winner:null,last:null
  });
}

export function landPairs(s,hit){
  if(typeof hit!=='string')hit=hit?.code;
  if(s.winner!==null||typeof hit!=='string'||!/^(?:MISS|BULL|25|[SDT](?:[1-9]|1\d|20))$/.test(hit))return s;
  const {player,colours,target,spare,round}=s;
  const visit=Object.freeze([...s.visit,hit]);
  const accurate=hit===target;
  // When the first two miss the single, dart three stays on the single
  // for practice. A hit is accurate but can't advance an incomplete pair.
  const practice=s.left===1&&target[0]==='S';
  const advanced=accurate&&!spare&&!practice;
  const pair=advanced&&target[0]==='D';
  const stolen=accurate&&spare;
  const index=s.progress[player]+Number(advanced);
  const won=pair&&index===pairRoutes[colours[player]].length;
  const ended=won||s.left===1;
  const reset=ended&&index%2===1;
  const progress=put(s.progress,player,index-Number(reset));
  const change=ended&&!stolen&&!won;
  const nextPlayer=change?1-player:player;
  const nextRound=round+Number(change&&player===1);
  const nextSpare=pair&&!ended;
  const nextTarget=won?null:nextSpare?target:pairRoutes[colours[nextPlayer]][progress[nextPlayer]];
  const winner=won?player:null;
  const last=Object.freeze({
    player,round,turn:s.visits+1,target,hit,points:bedValue(hit),accurate,visit,advanced,pair,
    reset,practice,spare,stolen,ended,won,winner,nextPlayer:won?null:nextPlayer,nextTarget,nextRound
  });
  return Object.freeze({
    colours,player:nextPlayer,round:nextRound,visits:s.visits+Number(ended),visit:ended?empty:visit,
    left:won?0:ended?3:s.left-1,target:nextTarget,progress,steals:put(s.steals,player,s.steals[player]+Number(stolen)),
    attempts:put(s.attempts,player,s.attempts[player]+1),
    hits:put(s.hits,player,s.hits[player]+Number(accurate)),
    spare:nextSpare,winner,last
  });
}
