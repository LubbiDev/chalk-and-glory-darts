// Tournament primitives. Results on other boards use a seeded model fitted
// to the scouting reports. Every human fixture still runs dart by dart.
import { firstField, secondField } from './field.mjs?v=183';
import { scoutStats } from './scouts.mjs?v=183';
import { gateScores } from './programme.mjs?v=183';

export const player='you';
// Keep the original deck order even when a new scouting report is
// inserted before the pub regulars. League seats stay in those divisions.
// Later arrivals play on open cards, with their own ranking and prizes.
export const leagueCast=Object.freeze(Object.keys(firstField));
export const cast=Object.freeze([...leagueCast,...Object.keys(scoutStats).filter(id=>!Object.hasOwn(firstField,id))]);
export const roster=Object.freeze([player,...cast]);
// Earlier seasons stored the ratings model but no deck size. Never put
// a new entrant on a historic board or invent a rating for that model.
export function seasonCast(t){
  if(t?.castSize===undefined)return leagueCast;
  const n=t.castSize;
  if(t.fieldVersion!==2||!Number.isInteger(n)||n<leagueCast.length||n>cast.length)return null;
  return n===cast.length?cast:cast.slice(0,n);
}
export const winner=g=>g.players[g.won];
export function random(seed){
  let x=seed>>>0;
  return ()=>{
    x=(x+0x6D2B79F5)>>>0;
    let z=Math.imul(x^(x>>>15),x|1);
    z^=z+Math.imul(z^(z>>>7),z|61);
    return ((z^(z>>>14))>>>0)/4294967296;
  };
}
export function mix(ids,seed){
  const out=ids.slice(),rng=random(seed);
  for(let i=ids.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
// Draw half the opening throws for each side before the season. A bye
// or missed qualifier must never move the throw on another date.
export function balancedOpener(slots,slot,seed,round){
  const first=mix(slots,seed).indexOf(slot)<slots.length/2;
  return round%2?!first:first;
}
export function chunks(list,size=2){
  return Array.from({length:Math.ceil(list.length/size)},(_,i)=>list.slice(i*size,i*size+size));
}
// Spread the leading seeds evenly through each half of the bracket.
// The first two seeds cannot meet before the final.
export function bracket(ids){
  if(!ids.length)return [];
  let order=[1];
  while(order.length<ids.length){
    const sum=2*order.length+1;
    order=order.flatMap(n=>[n,sum-n]);
  }
  return order.map(i=>ids[i-1]);
}
export function rotation(ids,day){
  const [pivot,...field]=ids,n=field.length;
  const at=j=>field[(day+n+j)%n];
  const flip=Math.floor(day/n)%2;
  const pairs=[[pivot,at(0)]];
  for(let i=1;i<=n/2;i++)pairs.push([at(i),at(-i)]);
  return pairs.map(([a,b],i)=>((i===0?day%n:i)+flip)%2?[b,a]:[a,b]);
}
const tableOrder=(a,b,swiss=false)=>b.won-a.won||
  (swiss?b.opposition-a.opposition:b.diff-a.diff||b.for-a.for)||a.seed-b.seed;
export function tableRows(ids,games,swiss=false){
  const table=Object.fromEntries(ids.map((id,seed)=>[id,{id,seed,played:0,won:0,for:0,against:0,diff:0,opp:[],opposition:0,points:0}]));
  for(const g of games)for(let i=0;i<2;i++){
    const r=table[g.players[i]];
    if(!r)continue;
    r.played++;
    if(i===g.won){r.won++;r.points+=2;}
    r.for+=g.count[i];r.against+=g.count[1-i];r.diff=r.for-r.against;
    r.opp.push(g.players[1-i]);
  }
  if(swiss)for(const r of Object.values(table))r.opposition=r.opp.reduce((n,x)=>n+table[x].won,0);
  return Object.values(table).sort((a,b)=>tableOrder(a,b,swiss));
}
export function divisionTable(s,tier,until=s.league.length){
  const ids=s.leagues[tier],games=s.league.slice(0,until).flat();
  if(ids.length===10||until<=14)return tableRows(ids,games);
  // The top and bottom halves of an eight-player league split after the
  // return fixtures. Keep those pools fixed through placement day.
  const pools=chunks(divisionTable(s,tier,14).map(r=>r.id),4);
  return pools.flatMap(pool=>tableRows(pool,games));
}
function blockDraw(s){
  const day=s.league.length;
  return s.leagues.flatMap((ids,tier)=>{
    if(day<14||ids.length===10)return rotation(ids,day);
    if(day===17)return chunks(divisionTable(s,tier).map(r=>r.id));
    return chunks(divisionTable(s,tier,14).map(r=>r.id),4).flatMap(pool=>rotation(pool,day-14));
  });
}
export function pools(a){
  const swiss=a.event.kind==='swiss';
  const games=a.rounds.slice(0,3).flat();
  return chunks(a.entries,swiss?8:4).map(ids=>tableRows(ids,games,swiss));
}

// Every remaining player appears on one board. For a given score on
// ours, each other match can put zero, one or two more players above us.
// Combining those counts avoids replaying up to 1,024 complete tables.
function scorelines(target){
  const wins=Array.from({length:target},(_,i)=>[target,i]);
  return wins.concat(wins.slice().reverse().map(([a,b])=>[b,a]));
}
function leaguePlaces(s,weekly,group){
  const finishes=scorelines(s.next.rule.legs);
  const rows=group|| (weekly?tableRows(s.weekly,s.nights):divisionTable(s,s.division));
  const index=rows.findIndex(r=>r.id===player);
  const offset=rows.length===8&&index>=4?4:0;
  const pool=rows.length===8?rows.slice(offset,offset+4):rows;
  const table=new Map(pool.map(row=>[row.id,row]));
  const other=s.active.pairs.filter(pair=>!pair.includes(player)&&table.has(pair[0]));
  function after(id,scored,against){
    const r=table.get(id);
    return {seed:r.seed,won:r.won+Number(scored>against),diff:r.diff+scored-against,for:r.for+scored};
  }
  const [you,them]=s.next.legs;
  return finishes.filter(([a,b])=>a>=you&&b>=them).map(score=>{
    const [a,b]=score,own=after(player,a,b);
    const ahead=row=>Number(tableOrder(row,own)<0);
    let places=[offset+1+ahead(after(s.next.rival,b,a))];
    for(const [left,right] of other){
      const counts=finishes.map(([x,y])=>ahead(after(left,x,y))+ahead(after(right,y,x)));
      places=[...new Set(places.flatMap(rank=>counts.map(n=>rank+n)))];
    }
    return {score,places};
  });
}
// Swiss opponents' wins depend on every other board. There are just
// sixteen results to check here, or four in one Grand Slam group.
function poolPlaces(a){
  const swiss=a.event.kind==='swiss';
  const ids=swiss?a.entries:chunks(a.entries,4).find(g=>g.includes(player));
  const boards=a.pairs.filter(pair=>ids.includes(pair[0]));
  const played=a.rounds.flat();
  const outcomes=[{score:[1,0],places:[]},{score:[0,1],places:[]}];
  for(let bits=0;bits<2**boards.length;bits++){
    const results=boards.map((players,i)=>{
      const won=bits>>i&1;
      return {players,won,count:won?[0,1]:[1,0]};
    });
    const mine=results.find(g=>g.players.includes(player));
    const outcome=outcomes[Number(winner(mine)!==player)];
    const rank=tableRows(ids,played.concat(results),swiss).findIndex(r=>r.id===player)+1;
    outcome.places.push(rank);
    if(!swiss&&rank<=2)outcome.help=winner(results.find(g=>g!==mine));
  }
  return outcomes;
}
export function finalPlaces(s){
  if(!s?.campaign||!s.next)return null;
  const a=s.active,{kind,code}=a.event;
  if(code==='n9'||kind==='block'&&s.league.length===17)return leaguePlaces(s,code==='n9');
  if(a.rounds.length===2&&kind==='groups'&&a.event.tourFormat){
    const group=pools(a).find(rows=>rows.some(row=>row.id===player));
    return leaguePlaces(s,false,group);
  }
  if(a.rounds.length===2&&(kind==='groups'||kind==='swiss'))return poolPlaces(a);
  return null;
}
function swissDraw(rows){
  // Minimise the difference in records across the whole round, respecting
  // previous opponents. At most 105 complete draws for a field of eight.
  let best=null,min=Infinity;
  function solve(left,pairs,cost){
    if(cost>=min)return;
    if(!left.length){min=cost;best=pairs;return;}
    const [first,...rest]=left;
    rest.forEach((other,i)=>{
      if(first.opp.includes(other.id))return;
      const delta=first.won-other.won;
      solve(rest.filter(r=>r!==other),[...pairs,[first.id,other.id]],cost+10*delta*delta+i);
    });
  }
  solve(rows,[],0);
  return best;
}
export function drawRound(s,a){
  const {event:e,entries,rounds}=a,{kind}=e,n=rounds.length;
  if(kind==='block')return n<3?blockDraw(s):[];
  if(kind==='night')return n?[]:e.number<=9?rotation(entries,e.number-1):chunks(entries);
  if(kind==='playoffs'||kind==='playin')return n?[]:chunks(entries);
  if(kind==='queue')return n>=gateScores.length?[]:[[n?winner(rounds[n-1][0]):entries[0],entries[n+1]]];
  if(kind==='swiss'){
    if(n<3)return swissDraw(pools(a)[0]);
    if(n===3)return chunks(bracket(pools(a)[0].slice(0,4).map(r=>r.id)));
  }
  if(kind==='groups'){
    if(n<3)return chunks(entries,4).flatMap(g=>rotation(g,n));
    if(n===3){
      const [g,h,i,j]=pools(a).map(tbl=>tbl.map(r=>r.id));
      return [[g[0],h[1]],[i[0],j[1]],[h[0],g[1]],[j[0],i[1]]];
    }
  }
  const thru=n?rounds[n-1].map(winner):entries;
  if(thru.length<(kind==='world'?4:2))return [];
  return chunks(kind==='redraw'?mix(thru,a.seed+n+51):thru);
}
export const knockoutName=size=>({2:'Final',4:'Semi-final',8:'Quarter-final'}[size]||'Last '+size);
export function roundLabel(e,n,count){
  switch(e.kind){
    case 'queue':return 'Leg '+(n+1)+' of 7';
    case 'block':return 'Match '+((e.number-1)*3+n+1)+' of 18';
    case 'night':return e.number<=9?'Night '+e.number+' of 9':knockoutName(count*2);
    case 'swiss':if(n<3)return 'Swiss '+(n+1)+' of 3';break;
    case 'groups':if(n<3)return 'Group '+(n+1)+' of 3';break;
    case 'playin':return 'Qualification';
    case 'playoffs':return 'Play-off';
    case 'world':return knockoutName(count*2);
  }
  return knockoutName(count*2);
}
const varieties={
  squad:['501','701','701','1001','501'],
  atlantic:['701','501','170'],
  games:['501','cricket','quad'],
  mix:['501','cricket','170']
};
export function eventRule(a,gameNo){
  const {event:e,rounds,pairs}=a,n=rounds.length;
  const games=varieties[e.kind],final=pairs.length===1;
  const game=games?games[gameNo]:e.kind==='queue'?String(gateScores[n]):e.game;
  const headcount=e.kind==='squad'?[1,2,3,4,1][gameNo]:e.kind==='club'?4:
    e.kind==='pairs'||e.kind==='atlantic'&&gameNo===0?2:1;
  const target=e.distances?.[n];
  const sets=e.sets>1&&target?target:e.sets;
  const legs=target?(e.sets>1?e.legs:target):(e.kind==='groups'&&n>=3)||(['swiss','euro','redraw'].includes(e.kind)&&final)?2:e.legs;
  return {title:roundLabel(e,n,pairs.length),game,sets,legs,clear:e.kind==='clear',multi:!!games,
    ...(e.tourFormat&&e.kind==='clear'?{limit:legs+3}:{}),
    ...(e.tourFormat&&(e.code==='world'||e.code==='final')?{deciding:true,limit:6}:{}),
    headcount,start:parseInt(game,10)||0};
}
export function seriesState(live,rule){
  const sets=[0,0],legs=[0,0],count=[0,0];
  let won=null;
  for(const g of live){
    const i=g.won;
    count[i]++;
    // A booking exposes clear for the current set. A full scorecard
    // must reconstruct that condition separately for each earlier set.
    const margin=rule.deciding?sets.every(v=>v===rule.sets-1):rule.clear;
    if(++legs[i]>=rule.legs&&(!margin||legs[i]>=legs[1-i]+2||legs[i]===(rule.limit||6))){
      if(++sets[i]===rule.sets){won=i;break;}
      legs.fill(0);
    }
  }
  return {sets,legs,won,count};
}

export const sideFor=(a,id,n=4)=>(a.sides[id]||[id]).slice(0,n);
export function cardsFor(a,players,live){
  const rule=eventRule(a,0);
  const {won,count,sets}=seriesState(live,rule);
  return {players,count,won,sets:rule.sets>1?sets:null};
}
function strength(ids,rule,form,ratings){
  const dbl=rule.game.endsWith('di')?.68:rule.start<=170?.5:.25;
  const mark=rule.game==='quad'||rule.game==='cricket';
  return ids.reduce((sum,id)=>{
    const [avg,opening,check]=ratings[id][form];
    if(mark)return sum+.55*opening+.45*avg;
    return sum+(1-dbl)*avg+dbl*(check+35);
  },0)/ids.length;
}
export function otherBoard(a,pair,board,form,fieldVersion){
  const ratings=fieldVersion===2?secondField:firstField;
  const rng=random(a.seed+961*board+7919*a.rounds.length);
  const walkover=pair.includes(player);
  const live=walkover?a.live.map(row=>({won:pair.indexOf(player)^row.won})):[];
  const rule=eventRule(a,0);
  do{
    let won;
    if(walkover)won=1-pair.indexOf(player);
    else{
      const r=eventRule(a,live.length);
      const [left,right]=pair.map(id=>strength(sideFor(a,id,r.headcount),r,form,ratings));
      const score=a.event.tourFormat&&r.sets>1?seriesState(live,r):null;
      const order=score?score.sets[0]+score.sets[1]+score.legs[0]+score.legs[1]:live.length;
      const first=order%2?-1:1;
      const margin=(left-right)/(r.start>=301?13:18)+first*.18;
      won=Number(rng()>=1/(1+Math.exp(-margin)));
    }
    live.push({won});
  }while(seriesState(live,rule).won===null);
  return {...cardsFor(a,pair,live),walkover};
}
