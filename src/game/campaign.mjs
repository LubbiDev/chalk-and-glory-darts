// A save has the tables on opening day + a compact list of results. All
// draws, including other boards and events you miss, are replayable.
import {withNumbers} from './scorecard.mjs?v=183';
import {FORM} from '../bots.mjs?v=183';
import {leagueSizes,programme,pointsPerWin} from './programme.mjs?v=183';
import {cast,player,leagueCast,seasonCast,random,mix,balancedOpener,drawRound,eventRule,seriesState,cardsFor,otherBoard,sideFor} from './draws.mjs?v=183';
import {makeRace,fieldFor,freezeCut,worldPosition,settle,startingTables,invites,movement,nextTables} from './race.mjs?v=183';

const tierOf=leagues=>leagues.findIndex(div=>div.includes(player));
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const cleanForm=form=>Object.hasOwn(FORM,form)?form:'league';
const validSeed=n=>valid(n)&&n<=4294967295;
const max=4294967296;
const cache=new WeakMap();
const signature=t=>[t.seed,t.year,t.form,t.fieldVersion,t.castSize,t.throwOrder,t.rankingRule,t.tourFormat,t.proFrom,t.log.length,t.partner,...t.squad].join('/');

export function newCampaign(form='league',rng=Math.random){
  const seed=Math.floor(rng()*max)>>>0;
  const level=cleanForm(form),leagues=startingTables(seed,level);
  const squad=mix(cast,seed+30).slice(0,3);
  return {v:3,fieldVersion:2,castSize:cast.length,throwOrder:1,rankingRule:1,seed,form:level,year:1,division:0,partner:squad[0],squad,
    leagues,invited:leagues[4].slice(0,8),log:[],history:[],trail:[]};
}
// A new professional save opts in. Existing unmarked saves replay their
// whole year, even if it was paused at the opening fixture.
export function newProCampaign(form,rng){
  return {...newCampaign(form,rng),tourFormat:1};
}
function startDate(t,s){
  const event=s.dates[s.months.length];
  const seed=(s.seed+Math.imul(61981,event.index+1))>>>0;
  const a={event,seed,rounds:[],sides:{},live:[],seeds:freezeCut(s,event),skip:false};
  a.entries=fieldFor(t,s,a);
  s.active=a;
  return a;
}
function playRound(t,s,played){
  const a=s.active;
  const games=a.pairs.map((pair,i)=>{
    if(!played||!pair.includes(player))return otherBoard(a,pair,i,t.form,t.fieldVersion);
    const personal=pair.indexOf(player);
    const games=a.live.map(row=>({won:personal^row.won}));
    return {...cardsFor(a,pair,games),mine:true};
  });
  a.rounds.push(games);
  if(a.event.kind==='block')s.league.push(games);
  if(a.event.kind==='night'&&a.event.number<=9)s.nights.push(...games);
  a.live=[];
}
function openingThrow(t,a,pair){
  const e=a.event,n=a.rounds.length;
  if(e.kind==='queue'||e.kind==='block')return pair[0]===player;
  if(!e.index&&!n)return true;
  if(t.throwOrder===1){
    // The round robin already rotates home and away. Draw each knockout
    // separately instead of letting the calendar's odd/even dates decide.
    if(e.kind==='night')return e.number<=9?pair[0]===player:random(a.seed+3157)()<.5;
    if(e.kind==='euro')return balancedOpener([1,2,3,4,5,6],e.number,t.seed+3181,n);
    if(e.track==='qualifier')return balancedOpener(['playin','seaside','pub','last'],e.code,t.seed+3191,n);
  }
  return (a.seed+n)%2===0;
}
function ticket(t,s,pair){
  const a=s.active;
  const {event:e,live}=a;
  const rule=eventRule(a,live.length),rival=pair.find(id=>id!==player);
  const {sets,legs}=seriesState(live,rule);
  if(rule.deciding)rule.clear=sets.every(n=>n===rule.sets-1);
  const {game,start,headcount}=rule;
  const team=sideFor(a,player,headcount),opponents=sideFor(a,rival,headcount);
  const opener=openingThrow(t,a,pair);
  const unit=rule.multi||game==='cricket'?'Game':'Leg';
  const round=[rule.title,rule.sets>1?'Set '+(sets[0]+sets[1]+1):null,
    rule.legs>1?unit+' '+(legs[0]+legs[1]+1):null].filter(Boolean).join(' · ');
  const order=e.tourFormat&&rule.sets>1?sets[0]+sets[1]+legs[0]+legs[1]:live.length;
  return {kind:'tour',edition:3,...(e.tourFormat?{tourFormat:1}:{}),...(e.proFrom?{proFrom:e.proFrom}:{}),
    month:e.index,id:t.seed,year:t.year,index:s.index,
    rival,first:order%2?!opener:opener,game,mood:e.mood,form:t.playForm||t.form,from:start,away:start,
    title:e.title,partner:team[1]||null,other:opponents[1]||null,team,opponents,sets,legs,
    round,rule,subtitle:e.format,special:['quad','cricket'].includes(game)?game:null};
}
function advance(t,s){
  // Consume whole rounds, including the rest of an event after a loss.
  // The next stop is always a playable leg, or the end of the season.
  while(s.months.length<s.dates.length){
    const a=s.active||startDate(t,s);
    a.pairs=drawRound(s,a);
    if(!a.pairs.length){settle(t,s,a);continue;}
    const pair=a.pairs.find(p=>p.includes(player));
    if(pair&&!a.skip){s.next=ticket(t,s,pair);return;}
    playRound(t,s,false);
  }
  s.next=null;
}
function append(t,s,row){
  const a=s.active;
  s.index++;
  if(row.skip)a.skip=true;
  else{
    a.live.push(row);
    if(seriesState(a.live,eventRule(a,0)).won===null){
      s.next=ticket(t,s,a.pairs.find(p=>p.includes(player)));
      return;
    }
    playRound(t,s,true);
  }
  advance(t,s);
}
function keep(t,s){cache.set(t,{key:signature(t),s});return s;}
export function campaignState(t){
  if(!t)return null;
  const prev=cache.get(t);
  if(prev?.key===signature(t))return prev.s;
  const s=makeRace(t);
  advance(t,s);
  for(const row of t.log)append(t,s,row);
  return keep(t,s);
}
export function canSelect(s){
  const a=s?.active;
  if(!a||a.live.length||a.rounds.length)return 0;
  return a.event.code==='p1'?1:a.event.code==='cup'?3:0;
}
export function selectSide(t,ids){
  const size=canSelect(campaignState(t)),eligible=seasonCast(t);
  if(!size||!Array.isArray(ids)||ids.length!==size||new Set(ids).size!==size||!ids.every(id=>eligible.includes(id)))return false;
  if(size===1)t.partner=ids[0];
  else t.squad=ids.slice();
  return true;
}
const keys=['won','score','other','darts','awayDarts'];
function legRow(row,q){
  if(!q||!row||row.event!==q.month||row.rival!==q.rival||row.game!==q.game)return null;
  const clean={event:q.month,rival:q.rival,game:q.game};
  if(row.skip===true)return {...clean,skip:true};
  if(![0,1].includes(row.won)||!keys.every(k=>valid(row[k])&&row[k]<=99999))return null;
  const {won,score,other,darts,awayDarts}=row;
  const scored=[score,other],thrown=[darts,awayDarts];
  if(q.special){
    if(!darts||!awayDarts||scored[won]<scored[1-won])return null;
    if(q.special==='quad'&&(score===other||darts<9||darts!==awayDarts||darts%3))return null;
    if(scored.some((sum,i)=>sum>thrown[i]*(q.special==='quad'?80:60)))return null;
  }else if(scored[won]!==q.from||scored[1-won]>=q.from-1||scored.some((sum,i)=>sum>60*thrown[i]))return null;
  return withNumbers({...clean,won,score,other,darts,awayDarts},row.box);
}
function commit(t,booking,data){
  if(t?.v!==3)return null;
  const s=campaignState(t),q=s.next;
  if(!q||['edition','tourFormat','proFrom','kind','month','id','year','index','rival','game','partner'].some(k=>q[k]!==booking?.[k])||
     ['team','opponents'].some(k=>q[k].join('/')!==booking[k]?.join('/')))return null;
  const clean=legRow({...data,event:q.month,rival:q.rival,game:q.game},q);
  if(!clean)return null;
  const oldRound=s.active.rounds.length;
  append(t,s,clean);
  t.log.push(clean);
  keep(t,s);
  const completed=s.months[q.month]||null;
  return {completed,next:s.next,finished:!s.next,newRound:!!completed||oldRound!==s.active?.rounds.length};
}
export function recordCampaignLeg(t,booking,win,stats){
  return commit(t,booking,{won:win?0:1,score:stats.score,other:stats.other,darts:stats.darts,awayDarts:stats.awayDarts,box:stats.box});
}
export function withdraw(t,booking){
  return commit(t,booking,{skip:true});
}
// The World Championship pays its 250 across two dates. A league weekend
// has three matches. Old ledgers do not store the player's former division.
function awardLimit(e){
  if(e.kind==='block')return 3*Math.max(...pointsPerWin);
  if(e.code==='world')return 150;
  if(e.code==='final')return 100;
  return e.points||0;
}
export function rankingOnRenewal(t,s){
  // A permissive old import may have credited a non-ranking event. Don't
  // erase its score or create a season the stricter reader cannot reopen.
  return t.rankingRule===1||!t.trail[0]||s.dates.every(e=>
    Object.values(t.trail[0][e.code]||{}).every(n=>n<=awardLimit(e)));
}
export function canUpgrade(t,s){
  return ![s.earned,t.trail[0]].some(row=>row&&retiredPoints(row));
}
// Offer a one-way change only after replaying a separate candidate. Neither
// the existing profile nor the device's interval card is edited here.
export function longerMatches(t,paused=false){
  if(t?.v!==3||t.tourFormat)return null;
  const s=campaignState(t);
  if(!s.next)return null;
  // The Queue can simulate several boards before your first turn.
  const held=!!paused||t.log.at(-1)?.event===s.months.length;
  const completed=s.months.length,from=completed+Number(held);
  if(from===s.dates.length)return {error:'Finish this event first. You can choose longer matches at year end.'};
  if(t.trail.some(retiredPoints))return {error:'Your rankings still include points from a retired event. Keep this calendar until they expire.'};
  const requested={...t,tourFormat:1,...(from?{proFrom:from}:{})};
  const candidate=readCampaign(requested);
  const replay=campaignState(candidate);
  // The reader canonicalises the order of fields in a year-end record.
  const same=(a,b)=>a===b||a&&b&&typeof a==='object'&&typeof b==='object'&&
    Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&
    Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
  if(!candidate||!same(candidate,requested)||
     !same(replay.months.slice(0,completed),s.months)||held&&(!same(s.next,replay.next)||!same(s.active,replay.active))){
    return {error:'Could not verify your results. Your calendar is unchanged.'};
  }
  const removed=s.dates.slice(from).filter(e=>e.code==='fish'||e.code==='queue');
  return {candidate,held,removed,first:replay.dates[from],next:held?null:replay.next};
}
export function nextCampaign(t,form,professional=t?.tourFormat===1){
  const s=campaignState(t);
  if(!s||s.next)return null;
  const r=s.stats.you,up=movement(s,player);
  const record={year:t.year,champion:s.book.final.champion,rank:worldPosition(s),division:t.division,
    wins:r.won,cash:r.cash,points:r.points,titles:r.titles,places:up,
    cups:s.months.filter(m=>m.win).map(m=>m.event.code)};
  const next={...newCampaign(form,random(t.seed+1931)),year:t.year+1,division:up,leagues:nextTables(s),
    invited:invites(s),trail:[s.earned,...t.trail].slice(0,2),partner:t.partner,squad:t.squad.slice(),
    history:[record,...t.history].slice(0,20)};
  // Unusual old imports can carry points on the two retired dates. Let
  // those points expire on their original anniversary before switching.
  if(professional&&canUpgrade(t,s))next.tourFormat=1;
  if(!rankingOnRenewal(t,s))delete next.rankingRule;
  return next;
}


// Imports may come from a newer save or a damaged local journal. Validate
// before touching the live game. A truncated log fails the locker check.
const listOf=(list,size,allowed)=>Array.isArray(list)&&list.length===size&&new Set(list).size===size&&list.every(id=>allowed.includes(id));
const retiredPoints=year=>['fish','queue'].some(code=>Object.values(year[code]||{}).some(Boolean));
export function readCampaign(raw){
  const eligible=seasonCast(raw);
  if(!eligible)return null;
  const roster=[player,...eligible],league=[player,...leagueCast];
  if(!raw||raw.v!==3||!validSeed(raw.seed)||!valid(raw.year)||!raw.year||raw.year>999999||
     !Object.hasOwn(FORM,raw.form)||!listOf(raw.invited,8,roster)||!listOf(raw.squad,3,eligible)||
     !eligible.includes(raw.partner)||!Array.isArray(raw.log)||raw.log.length>(raw.tourFormat===1?3000:1200)||
     !Array.isArray(raw.leagues)||raw.leagues.length!==leagueSizes.length||
     !raw.leagues.every((d,i)=>listOf(d,leagueSizes[i],league))||!listOf(raw.leagues.flat(),league.length,league)||
     raw.division!==tierOf(raw.leagues)||!Array.isArray(raw.trail)||raw.trail.length!==Math.min(2,raw.year-1))return null;
  const t={v:3,year:raw.year,seed:raw.seed,division:raw.division,form:raw.form,
    partner:raw.partner,squad:raw.squad.slice(),leagues:raw.leagues.map(row=>row.slice()),invited:raw.invited.slice(),log:[],history:[],trail:[]};
  if(typeof raw.playForm==='string'&&Object.hasOwn(FORM,raw.playForm))t.playForm=raw.playForm;
  // Older saves omit this key. Keep their draw model for the whole year.
  if(raw.fieldVersion===2)t.fieldVersion=2;
  if(raw.throwOrder===1)t.throwOrder=1;
  if(raw.rankingRule!==undefined){
    if(raw.rankingRule!==1)return null;
    t.rankingRule=1;
  }
  if(raw.tourFormat!==undefined){
    if(raw.tourFormat!==1)return null;
    t.tourFormat=1;
  }
  if(raw.proFrom!==undefined){
    if(!t.tourFormat||!valid(raw.proFrom)||!raw.proFrom||raw.proFrom>=programme(t.year).length)return null;
    t.proFrom=raw.proFrom;
  }
  if(raw.castSize!==undefined)t.castSize=raw.castSize;
  // Historical titles may include both retired dates.
  const dates=programme(t.year),codes=dates.map(e=>e.code);
  for(const recent of raw.trail){
    if(!recent||typeof recent!=='object'||Array.isArray(recent))return null;
    const year={};
    for(const [code,row] of Object.entries(recent)){
      if(!codes.includes(code)||!row||typeof row!=='object'||Array.isArray(row))return null;
      const cap=t.rankingRule===1?awardLimit(dates[codes.indexOf(code)]):250;
      const clean={};
      for(const [id,n] of Object.entries(row)){
        if(!roster.includes(id)||!valid(n)||n>cap)return null;
        clean[id]=n;
      }
      year[code]=clean;
    }
    if(t.tourFormat&&retiredPoints(year))return null;
    t.trail.push(year);
  }
  for(const h of (Array.isArray(raw.history)?raw.history:[]).slice(0,20)){
    if(!h||![h.year,h.rank,h.wins,h.cash,h.points*2,h.titles,h.division,h.places].every(valid)||
      !roster.includes(h.champion)||!h.year||h.year>=t.year||!h.rank||h.rank>roster.length||
      h.division>4||h.places>4||!Number.isFinite(h.points)||!listOf(h.cups,h.titles,codes))continue;
    const {year,champion,rank,wins,cash,points,titles,division,places}=h;
    t.history.push({year,champion,rank,wins,cash,points,titles,division,places,cups:h.cups.slice()});
  }
  const s=makeRace(t);advance(t,s);
  for(const row of raw.log){
    const clean=legRow(row,s.next);
    if(!clean)break;
    append(t,s,clean);
    t.log.push(clean);
  }
  // A protected interval can be one date ahead of the last result.
  if(t.proFrom>s.months.length+1)return null;
  keep(t,s);
  return t;
}
