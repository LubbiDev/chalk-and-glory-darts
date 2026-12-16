// The five league tables decide movement between divisions. European
// wins and pairs wins each book a different final. Only world points
// confer a seed. Money has no influence on any of those four decisions.
import {secondField} from './field.mjs?v=152';
import {leagueSizes,pointsPerWin,programme} from './programme.mjs?v=152';
import {player,leagueCast,seasonCast,winner,random,mix,chunks,bracket,tableRows,divisionTable} from './draws.mjs?v=152';

export const women=['pub_shark','sal','ice','dot','mo','nell','marge','ida','vera','nora','pearl','rhea','ada','pat','ivy','flo','tess','joy','zap'];
export const slamRoutes=['masters','open','lake','n12','cricket','salzburg','matchplay','women','gp','dortmund','clash'];

export function startingTables(seed,form){
  const rng=random(seed);
  const formBook=leagueCast.map(id=>[id,secondField[id][form][0]+rng()*10]);
  const order=[player,...formBook.sort((a,b)=>a[1]-b[1]).map(([id])=>id)];
  return leagueSizes.map((n,i)=>mix(order.splice(0,n),seed+41*i));
}
const ids=rows=>rows.map(r=>r.id);
export function contest(s,code){return s.book[code];}
export function pointsList(s){
  return Object.values(s.stats).sort((a,b)=>b.points-a.points||b.earned-a.earned||
    b.titles-a.titles||a.seed-b.seed);
}
export const worldPosition=s=>pointsList(s).findIndex(r=>r.id===player)+1;
export function weeklyTable(s){return s.weekly?tableRows(s.weekly,s.nights):[];}
export function raceList(s,key){
  const field=key==='pairs'?Object.keys(s.pairs):s.entries;
  return field.map(id=>s.stats[id]).sort((a,b)=>b[key]-a[key]||a.seed-b.seed);
}
export function byPurse(s){
  return Object.values(s.stats).sort((a,b)=>b.cash-a.cash||a.seed-b.seed);
}
export function contenders(s){
  const out=[];
  for(let tier=0;tier<s.leagues.length-1;tier++){
    out.push(divisionTable(s,tier)[2].id,divisionTable(s,tier+1).at(-3).id);
  }
  return out;
}
export function movement(s,id){
  const tier=s.leagues.findIndex(d=>d.includes(id));
  if(tier<0||s.league.length!==18)return tier;
  const table=divisionTable(s,tier),n=ids(table).indexOf(id);
  const place=contest(s,'playoffs')?.rounds[0].find(g=>g.players.includes(id));
  if(place)return place.won===1?tier:place.players[0]===id?tier+1:tier-1;
  if(tier<4&&n<2)return tier+1;
  if(tier>0&&n>=table.length-2)return tier-1;
  return tier;
}
export function nextTables(s){
  const tables=s.leagues.map(()=>[]);
  const field=s.leagues.flatMap((_,i)=>ids(divisionTable(s,i))).reverse();
  for(const id of field)tables[movement(s,id)].unshift(id);
  return tables.map((table,i)=>mix(table,s.seed+121*i+13));
}
export function invites(s){
  const topSix=ids(divisionTable(s,4)).slice(0,6);
  return [...new Set([...topSix,s.book.final.champion,s.book.masters.champion,...ids(pointsList(s))])].slice(0,8);
}
function take(field,n){
  return field.includes(player)?[player,...field.filter(id=>id!==player).slice(0,n-1)]:field.slice(0,n);
}
function teamDraw(t,s,a,size){
  const members=size===2?[t.partner]:t.squad;
  const rest=mix(seasonCast(t).filter(id=>!members.includes(id)),a.seed+37);
  const field=[[player,...members],...chunks(rest,size).slice(0,a.event.size-1)];
  a.sides=Object.fromEntries(field.map(squad=>[squad[0],squad]));
  return mix(Object.keys(a.sides),a.seed);
}
// Build each entry list once at the start of the date. Results on other
// boards cannot alter this date's seeds, even in the middle of a weekend.
export function fieldFor(t,s,a){
  const {seed,event:e}=a,{code,kind,size}=e;
  const world=ids(pointsList(s));
  const through=key=>s.book[key].rounds.at(-1).map(winner);
  if(kind==='block')return s.leagues.flat();
  if(kind==='playoffs')return contenders(s);
  if(code==='playin')return mix(take(world.filter(id=>!t.invited.includes(id)),4),seed);
  if(kind==='night'){
    if(e.number===1)s.weekly=mix([...t.invited,...through('playin')],s.seed+27);
    if(e.number<=9)return s.weekly;
    if(e.number===10)return bracket(ids(weeklyTable(s)).slice(0,8));
    return through('n'+(e.number-1));
  }
  if(kind==='pairs'){
    a.sides=s.pairs;
    if(code==='duos')return bracket(ids(raceList(s,'pairs')).slice(0,4));
    return mix(Object.keys(s.pairs),seed);
  }
  if(kind==='squad'||kind==='club')return teamDraw(t,s,a,4);
  if(kind==='atlantic')return teamDraw(t,s,a,2);
  if(code==='women')return bracket([...world.filter(id=>women.includes(id)).slice(0,7),player]);
  if(kind==='euro'){
    // Eight tour cards (including yours), plus eight rotating places.
    // Everyone gets at least one stop. The top seven face the same six
    // chances you do to take a place in Dortmund.
    const tour=take(s.entries,8);
    const guests=mix(seasonCast(t).filter(id=>!tour.includes(id)),s.seed+409);
    const offset=(e.number-1)*8;
    const pool=[...tour,...guests.concat(guests).slice(offset,offset+8)];
    return bracket(world.filter(id=>pool.includes(id)));
  }
  if(code==='dortmund')return bracket(ids(raceList(s,'euro')).slice(0,8));
  if(code==='seaside'||code==='last'||code==='pub'){
    const cut=code==='seaside'?8:code==='pub'?7:24;
    return mix(take(world.slice(cut),size),seed);
  }
  if(code==='matchplay'||code==='world'||code==='gp'){
    const entry=code==='matchplay'?'seaside':code==='world'?'last':'pub';
    const qualified=through(entry);
    const auto=s.book[entry].seeds;
    return bracket([...auto,...world.filter(id=>qualified.includes(id))]);
  }
  if(code==='slam'){
    const winners=slamRoutes.map(key=>s.book[key].champion);
    const qualify=[...new Set([...winners,...world])].slice(0,16);
    // The last non-champion gets the final ranking place. Freeze that
    // cut here, before the group games or another points expiry.
    a.slamCut=world.indexOf(qualify.at(-1))+1;
    const names=world.filter(id=>qualify.includes(id));
    // Seed one from each pot into each pool.
    const pots=chunks(names,4).map((pot,i)=>mix(pot,seed+41*i));
    return [0,1,2,3].flatMap(i=>pots.map(pot=>pot[i]));
  }
  if(code==='final')return through('world');
  const draw=take(mix([player,...seasonCast(t)],seed+39),size);
  if(kind==='queue'||kind==='swiss'||kind==='redraw'||!e.points)return mix(draw,seed);
  return bracket(world.filter(id=>draw.includes(id)));
}
export function makeRace(t){
  const cast=seasonCast(t);
  const entries=t.leagues.slice().reverse().flat().concat(cast.slice(leagueCast.length));
  const stats=Object.fromEntries(entries.map((id,seed)=>[id,
    {id,seed,points:0,earned:0,cash:0,titles:0,won:0,played:0,euro:0,pairs:0}]));
  for(const [i,row] of t.trail.entries()){
    for(const ledger of Object.values(row))for(const [id,value] of Object.entries(ledger)){
      stats[id].points+=value*(i?.5:1);
    }
  }
  const rivals=mix(cast.filter(id=>id!==t.partner),t.seed+935);
  const pairs=Object.fromEntries([[player,t.partner],...chunks(rivals,2).slice(0,7)].map(p=>[p[0],p]));
  return {campaign:true,entries,stats,year:t.year,seed:t.seed,dates:programme(t.year),leagues:t.leagues,
    division:t.division,league:[],weekly:null,nights:[],pairs,book:{},months:[],index:0,active:null,next:null,earned:{}};
}


function merit(e,tier,won,top,runnerUp){
  if(e.kind==='block')return won*pointsPerWin[tier];
  if(e.code==='world')return [0,25,50,90,150][won];
  if(e.code==='final')return top?100:0;
  if(!e.points)return 0;
  return top?e.points:runnerUp?Math.round(.6*e.points):Math.round(Math.min(.45,won*.12)*e.points);
}
function payment(e,tier,won,top,runnerUp){
  if(e.kind==='block')return won*[60,200,500,900,1500][tier];
  if(e.kind==='playoffs')return 0;
  if(e.code==='world')return [7500,15000,25000,50000,100000][won];
  if(e.code==='final')return top?150000:0;
  const prize=e.points?e.points*500:e.track==='major'||e.code==='n12'||e.code==='duos'?15000:e.track==='weekly'?2500:1200;
  if(e.kind==='playin'||e.track==='weekly'&&!top)return won*500;
  return top?prize:runnerUp?Math.round(prize*.4):Math.min(prize*.2,won*200);
}
function trophyEvent(e){
  return !['playin','playoffs','block','world'].includes(e.kind)&&(e.kind!=='night'||e.number===12)&&e.track!=='qualifier';
}
export function settle(t,s,a){
  const {event:e,rounds,entries,sides,seed,seeds}=a,last=rounds.at(-1);
  const trophy=trophyEvent(e),final=last.length===1?last[0]:null;
  const champion=trophy?winner(final):null;
  const team=champion?sides[champion]||[champion]:[];
  const winners=last.map(winner);
  const games=rounds.flat(),all={},awards={};
  const before=worldPosition(s);
  // The same slot on the calendar is the anniversary of the old award.
  // A skipped event still advances that clock.
  for(const row of t.trail)for(const [id,pts] of Object.entries(row[e.code]||{})){
    s.stats[id].points-=pts*.5;
  }
  for(const id of entries){
    const played=games.filter(g=>g.players.includes(id));
    const won=played.filter(g=>winner(g)===id).length;
    const top=id===champion,runnerUp=final&&!top&&final.players.includes(id);
    const tier=s.leagues.findIndex(d=>d.includes(id));
    const points=merit(e,tier,won,top,runnerUp);
    const purse=payment(e,tier,won,top,runnerUp);
    if(points)all[id]=points;
    const members=sides[id]||[id];
    for(const member of members){
      const stats=s.stats[member];
      stats.cash+=purse;
      stats.titles+=Number(top);
      if(members.length===1){
        stats.won+=won;
        stats.played+=played.length;
        stats.points+=points;
        stats.earned+=points;
      }
      if(e.kind==='euro')stats.euro+=won;
      if(e.kind==='pairs'&&e.number)stats.pairs+=won;
      awards[member]={points,purse,won,played:played.length};
    }
  }
  if(e.code==='l6'){
    for(const [tier,div] of s.leagues.entries()){
      const pool=[100,500,25000,35000,45000][tier];
      for(const [i,{id}] of divisionTable(s,tier).entries()){
        const share=Math.round(pool*(1+(div.length-1-i)/div.length));
        s.stats[id].cash+=share;
        awards[id].purse+=share;
      }
    }
  }
  if(Object.keys(all).length)s.earned[e.code]=all;
  const win=team.includes(player),entered=entries.includes(player);
  const through=!trophy&&e.kind!=='block'&&winners.includes(player);
  const rank=worldPosition(s);
  const result={index:e.index,event:e,champion,team,through,win,trophy,entered,awards,rounds,field:entries,sides,
    seed,seeds,skip:a.skip,winners,rank,before};
  if(a.slamCut)result.slamCut=a.slamCut;
  s.book[e.code]=result;
  s.months.push(result);
  s.active=null;
}
