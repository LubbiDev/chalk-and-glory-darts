// The tour is a sequence of actual legs. A season seed and the player's
// results reconstruct the draw. Reopening a save cannot reroll a table.
import { withNumbers } from './scorecard.mjs?v=183';
import { atForm, BOT_IDS, FORM, simulateBotMatchVisit } from '../bots.mjs?v=183';
import { CAST, dressVisit } from './exhibition.mjs?v=183';
import { rivalById } from './circuit.mjs?v=183';

import {leagueCast,seasonCast,balancedOpener} from './draws.mjs?v=183';
import {programme} from './programme.mjs?v=183';
import {pointsList,movement} from './race.mjs?v=183';
import {campaignState,readCampaign,recordCampaignLeg,selectSide,nextCampaign} from './campaign.mjs?v=183';

// End-of-visit calls are always part of Tour x01. The two optional
// drills are deliberately independent of Academy and Match Night.
export function tourCalls(value){
  return {mark:value?.mark===true,miss:value?.miss===true};
}
export function eventFor(q){
  return q?.edition===3?programme(q.year,q.tourFormat,q.proFrom)[q.month]:calendar[q?.month];
}
export function fixtureGame(q){
  if(q.team?.length===1&&eventFor(q)?.track==='team')return 'Singles '+gameName[q.game];
  return q.game==='701'&&q.team?.length===3?'Triples 701':gameName[q.game];
}
export const calendar=[
  ['January','The Open Door','Straight knockout','ko','301','boozer',12,
   'Win three legs of 301, one against each opponent. Finish on a double or the bull.',
   'Trev has put your name on the list. In ink.'],
  ['February','Big Fish Classic','170 sprint','sprint','170','league',0,
   'Both start on 170. First to two legs wins. Keep playing after a miss. Finish each leg on a double or the bull.',
   'Trev’s brought a landing net. He’s warned us what happens if you hit two red ones.'],
  ['March','Luck of the Draw','Open draw','draw','301','sunday',16,
   'The draw is made again after every round. One leg of 301 per match, then a single leg of 501 in the final.',
   'Eight names in a pint pot. No protection for the big names.'],
  ['April','Judgement Night','League cut','group','301','league',12,
   'Play everyone in your group of four. The top two in each group reach the semi-finals. One leg per match. Wins, then three-dart average, then draw order.',
   'Kev’s brought a ruler, two pencils and a list of people who owe him a pencil.'],
  ['May','Road to the Coast','Swiss challenge','swiss','301','ally_pally',18,
   'Three rounds of 301. Face someone near your record, never the same rival twice in the Swiss rounds. Top two play a 501 final. Wins, then opponents’ wins, average and draw order.',
   'A loss won’t send you home. A lazy last dart might.'],
  ['June','Better Together','Doubles · 701','pairs','701','boozer',0,
   'One shared 701 score per pair. You and your partner take alternate visits for your team. Your opponents do the same. Double out. Exhibition purse only.',
   'Trev’s got a partner. Bev’s got the remote.'],
  ['July','Pier Pressure','Cricket','cricket','cricket','sunday',0,
   'Close 20 down to 15 and the bull in any order. Three marks close a number. Extra marks score until the other player closes it. Close everything and at least tie on points. Exhibition only.',
   'Bev’s running the seaside show. No whites required.'],
  ['August','The Fourth Ring','Quadruples','quad','quad','league',0,
   'The blue and gold ring between the bull and trebles scores four times the number. Three visits each. Add up each visit. Highest total wins, with extra visits if tied. Exhibition only.',
   'Four times twenty. Even Kev’s put his ice cream down.'],
  ['September','Double Doors','Double in, double out','double','301di','league',18,
   'Open on a double or bull before anything counts. That opening dart scores. Finish the same way. One leg per round, first to two in the final.',
   'You can spend the whole evening on 301. Trev has.'],
  ['October','The Queue','Winner stays on','queue','61','ally_pally',0,
   'Eight names in a hat. Each leg brings a new player and a bigger finish. Win to stay on. Lose and you’re out. Last leg starts on 170.',
   'Kev’s put seven coins on the side. Bev says it’s not a pool table.'],
  ['November','The Last Train','Mixed knockout','mix','301','league',22,
   'Three sudden-death matches. The quarter-final is 301. The semi-final is Double In. The final is 501. Points decide your December seed.',
   'Get in the top two and you can skip straight to the semis in December.'],
  ['December','The World Final','Seeded championship','world','501','ally_pally',32,
   'Top two start in the semis, third and fourth in the quarters. All early matches are one leg of 501. The final is first to two sets, two legs to a set.',
   'There’s one table at the front. Trev, Bev, Kev and an empty chair for the cup.'],
].map(([month,title,format,kind,game,mood,merit,rules,story],index)=>
  ({month,title,format,kind,game,mood,merit,rules,story,index,act:index<2?0:index<5?1:index<8?2:3}));
export const acts=['A name on the door','Spring roadshow','Summer festival','The run-in'];
export const divisions=['Pub circuit','County circuit','National circuit','World circuit'];
export const queueScores=[61,81,100,121,132,141,170];
export const gameName={...Object.fromEntries(queueScores.map(n=>[n,n+' double out'])),'301':'301','301di':'301 Double In','501':'501','501di':'501 Double In','701':'Pairs 701','1001':'Team 1001',cricket:'Cricket',quad:'Quadruples'};
const roster=[...BOT_IDS,...CAST.map(r=>r.id)];
const places=19;
const you='you';
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const winner=g=>g.players[g.won];
const rand=seed=>()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
};
function shuffle(field,seed){
  const a=field.slice(), pick=rand(seed);
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(pick()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function yearSeed(tour,offset){return (tour.seed+Math.imul(2371,tour.year)+Math.imul(64901,offset))>>>0;}
export function newTour(form='league',rng=Math.random){
  const seed=Math.floor(rng()*4294967296);
  return {v:2,fieldVersion:2,castSize:roster.length,throwOrder:1,castSeed:seed,form:Object.hasOwn(FORM,form)?form:'league',year:1,division:0,seed,log:[],history:[],partner:null};
}
// Other boards replay at the original form, even after a player changes
// their own opposition. Changing that seed input would rewrite the draw.
export function setTourForm(t,form){
  if(!t||typeof form!=='string'||!Object.hasOwn(FORM,form))return false;
  const s=tourState(t);
  if(!s.next)return false;
  if(form===t.form)delete t.playForm;
  else t.playForm=form;
  // The result screen also holds this booking for its Next leg shortcut.
  s.next.form=form;
  return true;
}
export function tourOrder(s){
  return rankings(s).map(row=>row.id);
}
export function tourBot(id,form,order){
  const bot=atForm(rivalById(id),form);
  const place=order?.indexOf(id)??-1;
  // First to last shifts grouping by ±10% around the chosen form.
  // Leave aim, nerve, finishing floor and unranked guests alone.
  if(place>=0&&order.length>1)bot.scatterScale*=.9+.2*place/(order.length-1);
  return bot;
}
// Stride round a fixed deck so all players get bookings within three
// seasons. The seven league places rotate independently of the event draw.
export function tourField(t){
  const eligible=seasonCast(t),oneCardSize=leagueCast.length+1;
  // Recreate the deck this career actually started with. The first open
  // card may have been in its shuffle, or added later to an older tour.
  const initial=t.openYear?leagueCast:t.secondOpenYear?eligible.slice(0,oneCardSize):eligible;
  const deck=shuffle(roster.filter(id=>initial.includes(id)),t.castSeed);
  let epoch=1;
  function expand(year,size){
    // Continue at the next unbooked rival. Keep both newcomers on the
    // first bill when an old career skips straight from 45 to 47.
    const first=(year-epoch)%deck.length*places%deck.length;
    deck.push(...deck.splice(0,first));
    const added=eligible.slice(deck.length,size);
    deck.splice(t.castSeed%(places-added.length+1),0,...added);
    epoch=year;
  }
  if(t.openYear)expand(t.openYear,t.secondOpenYear?oneCardSize:eligible.length);
  if(t.secondOpenYear)expand(t.secondOpenYear,eligible.length);
  const first=(t.year-epoch)%deck.length*places;
  return Array.from({length:places},(_,i)=>deck[(first+i)%deck.length]);
}
function newState(t){
  const field=tourField(t);
  const entries=shuffle([you,...field.slice(0,7)],yearSeed(t,8));
  const stats=Object.fromEntries(entries.map(id=>[id,{id,points:0,cash:0,titles:0,won:0,played:0}]));
  return {entries,stats,guests:field.slice(7),months:[],active:null,index:0};
}
export function rankings(s){
  if(s.campaign)return pointsList(s);
  return Object.values(s.stats).slice().sort((a,b)=>b.points-a.points||b.titles-a.titles||b.won-a.won||s.entries.indexOf(a.id)-s.entries.indexOf(b.id));
}
export function position(s){return rankings(s).findIndex(r=>r.id===you)+1;}
export function promotion(s,tier){
  if(s.campaign)return movement(s,you);
  return Math.min(divisions.length-1,Math.max(0,tier+(position(s)<=2?1:position(s)>=7?-1:0)));
}
function draw(t,s){
  const index=s.months.length, event=calendar[index];
  const seed=yearSeed(t,20+index);
  const {kind}=event,g=s.guests;
  const slots={sprint:[g[0]],pairs:[g[1],g[2]],cricket:[g[3]],quad:[g[4]],queue:g.slice(5)};
  const entries=kind==='world'?rankings(s).map(r=>r.id):shuffle(slots[kind]?[you,...slots[kind]]:s.entries,seed);
  const others=shuffle(s.entries.filter(p=>p!==you),seed);
  const partner=kind==='pairs'?(others.includes(t.partner)?t.partner:others[0]):null;
  const rival=kind==='pairs'?g[1]:entries.find(id=>id!==you);
  const a={event,entries,others,seed,rounds:[],live:[],partner,rival,other:partner?g[2]:null,place:null};
  s.active=a;
  return a;
}
export function groupTable(a,only){
  const ids=only||a.entries;
  const rows=ids.map(id=>({id,played:0,won:0,opposition:0,avg:0,darts:0,points:0,opp:[]}));
  for(const round of a.rounds.slice(0,3))for(const g of round){
    g.players.forEach((id,i)=>{
      const row=rows.find(r=>r.id===id);if(!row)return;
      row.played++;row.won+=Number(i===g.won);
      row.darts+=g.darts[i];row.points+=g.scored[i];
      row.opp.push(g.players[1-i]);row.avg=row.darts?row.points*3/row.darts:0;
    });
  }
  if(a.event.kind==='swiss')for(const row of rows){
    row.opposition=row.opp.reduce((n,id)=>n+rows.find(o=>o.id===id).won,0);
  }
  return rows.sort((a,b)=>b.won-a.won||b.opposition-a.opposition||b.avg-a.avg||ids.indexOf(a.id)-ids.indexOf(b.id));
}
// 105 possible pairings at most. Optimise across the whole field so a
// greedy pair at the top never leaves two previous opponents together.
function swissPairs(a){
  const rows=groupTable(a);
  let min=Infinity,best;
  function match(rem,pairs,cost){
    if(cost>=min)return;
    if(!rem.length){min=cost;best=pairs;return;}
    const [top,...rest]=rem;
    rest.forEach((opp,i)=>{
      if(top.opp.includes(opp.id))return;
      const delta=top.won-opp.won;
      match(rest.filter(r=>r!==opp),[...pairs,[top.id,opp.id]],cost+10*delta*delta+i);
    });
  }
  match(rows,[],0);
  return best;
}
export function pairsFor(a){
  const {event,rounds,entries:e}=a,n=rounds.length;
  if(event.kind==='queue'){
    if(n>=e.length-1)return [];
    return [[n?winner(rounds[n-1][0]):e[0],e[n+1]]];
  }
  if(!event.merit)return n?[]:[[you,a.rival]];
  const winners=n?rounds[n-1].map(winner):e;
  if(event.kind==='swiss'){
    if(n<3)return swissPairs(a);
    return n===3?[groupTable(a).slice(0,2).map(r=>r.id)]:[];
  }
  if(event.kind==='group'){
    const groups=[e.slice(0,4),e.slice(4)];
    if(n<3)return groups.flatMap(g=>[[g[0],g[n+1]],[g[(n+1)%3+1],g[(n+2)%3+1]]]);
    if(n===3){
      const [[u,v],[x,y]]=groups.map(g=>groupTable(a,g));
      return [[u.id,y.id],[x.id,v.id]];
    }
  }
  if(event.kind==='world'){
    if(!n)return [[e[4],e[7]],[e[5],e[6]]];
    if(n===1)return [[e[3],winners[0]],[e[2],winners[1]]];
    if(n===2)return [[e[0],winners[0]],[e[1],winners[1]]];
  }
  const alive=event.kind==='draw'?shuffle(winners,a.seed+n+71):winners;
  return alive.length<2?[]:Array.from({length:alive.length/2},(_,i)=>alive.slice(2*i,2*i+2));
}
export function shortRule(event,n){
  const {kind,game}=event,world=kind==='world';
  const last=world||kind==='swiss'?3:kind==='group'?4:2;
  const final=n===last;
  const sets=world&&final?2:1;
  const legs=kind==='sprint'||(kind==='double'||world)&&final?2:1;
  const mode=kind==='queue'?String(queueScores[n]):kind==='mix'?['301','301di','501'][n]:final&&(kind==='swiss'||kind==='draw'||kind==='group')?'501':game;
  const title=kind==='queue'?'Leg '+(n+1)+' of 7':
    !event.merit?kind==='sprint'?'First to two':'Invitational':
    (kind==='swiss'||kind==='group')&&n<3?(kind==='swiss'?'Swiss ':'Group ')+(n+1):
      ['Final','Semi-final','Quarter-final','Play-in'][last-n];
  return {title,sets,legs,game:mode,start:mode==='301di'?301:Number(mode)||0};
}
const rules=a=>shortRule(a.event,a.rounds.length);
export function series(live,rule){
  const sets=[0,0],legs=[0,0];let won=null;
  for(const row of live){
    if(++legs[row.won]===rule.legs){
      sets[row.won]++;
      if(sets[row.won]===rule.sets){won=row.won;break;}
      legs.fill(0);
    }
  }
  return {sets,legs,won};
}


function bots(players,rule,form,rng,fieldVersion){
  // Short Tour reconstructs the other boards dart by dart. Both published
  // draws predate the new setups. Live fixtures use the current routes.
  const profiles=players.map(id=>({...tourBot(id,form),classicSetup:true,classicScatter:true,originalBoard:fieldVersion!==2}));
  const start=rule.start,di=rule.game==='301di';
  const live=[],darts=[0,0],scored=[0,0];
  let result;
  do{
    const left=[start,start],inside=[!di,!di],flow=profiles.map(p=>p.flowStart),ones=[0,0];
    for(let i=0;i<1000;i++){
      const side=(i+live.length)%2;
      const turn=simulateBotMatchVisit(dressVisit(profiles[side],1+(i>>1)),{
        startScore:left[side],rivalScore:left[1-side],botFlow:flow[side],priorD1Darts:ones[side],
        doubleIn:di,isIn:inside[side],rng,rivalName:profiles[1-side].name,
      });
      darts[side]+=turn.dartsThrown;
      scored[side]+=left[side]-turn.endScore;
      left[side]=turn.endScore;flow[side]=turn.botFlowAfter;ones[side]+=turn.d1Darts;
      inside[side]=turn.isInAfter;
      if(turn.won){live.push({won:side});break;}
      if(i===999)throw new Error('Unfinished tour fixture');
    }
    result=series(live,rule);
  }while(result.won===null);
  return {game:{players,won:result.won,darts,scored,legs:live.length},sets:result.sets};
}
function advanceRound(t,s,personal){
  const a=s.active,rule=rules(a),rng=rand(a.seed+a.rounds.length*97+1);
  const games=pairsFor(a).map(players=>{
    // A six-leg world final can be 2–0 or 2–1 in sets. Keep the actual
    // result alongside the draw, without changing any archived game row.
    if(!players.includes(you)){
      const {game,sets}=bots(players,rule,t.form,rng,t.fieldVersion);
      if(rule.sets>1)a.finalSets=sets;
      return game;
    }
    const i=players.indexOf(you);
    const order=(one,two)=>i?[two,one]:[one,two];
    if(rule.sets>1)a.finalSets=order(...series(a.live,rule).sets);
    const total=k=>a.live.reduce((n,r)=>n+r[k],0);
    return {players,won:personal===0?i:1-i,darts:order(total('darts'),total('awayDarts')),
      scored:order(total('score'),total('other')),legs:a.live.length};
  });
  a.rounds.push(games);
  a.live=[];
}
function completeEvent(t,s){
  const a=s.active,{event}=a,champion=winner(a.rounds.at(-1)[0]);
  const win=champion===you;
  const key=event.kind,ranked=event.merit>0;
  const team=key==='pairs'?(win?[you,a.partner]:[a.rival,a.other]):[champion];
  const awards={},multipliers=[1,2,3,5];
  for(const id of new Set([...s.entries,...a.entries])){
    const matches=a.rounds.flat().filter(g=>g.players.includes(id));
    const won=matches.filter(g=>winner(g)===id).length;
    const top=team.includes(id),entered=matches.length||key==='pairs'&&[a.partner,a.other].includes(id);
    if(!entered)continue;
    const runnerUp=ranked && !top && a.rounds.at(-1)[0].players.includes(id);
    const max=event.merit;
    const points=top?max:runnerUp?Math.round(max*.6):Math.min(Math.round(max*.45),won*Math.round(max*.15));
    const purse=(top?ranked?max*70:440:runnerUp?max*35:ranked?60+won*65:110)*multipliers[t.division];
    const stat=s.stats[id];
    if(stat){
      stat.points+=points;stat.cash+=purse;stat.won+=ranked?won:0;
      stat.titles+=Number(top&&ranked);stat.played+=ranked?matches.length:0;
    }
    awards[id]={points,purse,won,played:matches.length};
  }
  const result={index:event.index,champion,team,win,awards,rounds:a.rounds,rank:position(s),field:a.entries};
  if(a.finalSets)result.finalSets=a.finalSets;
  s.months.push(result);
  s.active=null;
}
function ready(t,s){
  while(s.months.length<calendar.length){
    const a=s.active||draw(t,s);
    const pairs=pairsFor(a);
    if(!pairs.length){completeEvent(t,s);continue;}
    if(pairs.some(pair=>pair.includes(you)))return;
    // Eliminated or seeded into a later round. Play every other fixture.
    advanceRound(t,s,null);
  }
}
function openingThrow(t,a,pair){
  const {kind,index}=a.event,n=a.rounds.length;
  if(kind==='queue')return pair[0]===you;
  if(!index&&!n)return true;
  // Earlier years keep their fixture order right through December.
  if(t.throwOrder===1){
    const ranked=['draw','swiss','double','mix'],guest=['sprint','pairs','cricket','quad'];
    if(ranked.includes(kind))return balancedOpener(ranked,kind,t.seed+3203,n);
    if(guest.includes(kind))return balancedOpener(guest,kind,t.seed+3209,n);
  }
  return (a.seed+n)%2===0;
}
function ticket(t,s){
  const a=s.active;
  if(!a)return null;
  const {event,live,partner}=a;
  const pair=pairsFor(a).find(p=>p.includes(you));
  const rule=rules(a),rival=pair.find(id=>id!==you);
  const {sets,legs}=series(live,rule);
  const round=rule.title+(rule.legs===2?' · '+(rule.sets===2?'Set '+(sets[0]+sets[1]+1)+' · ':'')+'Leg '+(legs[0]+legs[1]+1):'');
  const opener=openingThrow(t,a,pair);
  return {kind:'tour',month:event.index,id:t.seed,year:t.year,index:s.index,
    rival,first:live.length%2?!opener:opener,game:rule.game,mood:event.mood,form:t.playForm||t.form,
    from:rule.start,away:rule.start,title:event.title,partner,other:a.other,sets,legs,
    round,rule,subtitle:event.format,special:['quad','cricket'].includes(event.kind)?event.kind:null};
}
function append(t,s,r){
  s.active.live.push(r);s.index++;
  const {won}=series(s.active.live,rules(s.active));
  if(won!==null){advanceRound(t,s,won);ready(t,s);}
}
const cache=new WeakMap();
const seasonKey=t=>[t.seed,t.castSeed,t.year,t.form,t.fieldVersion,t.castSize,t.throwOrder,t.openYear,t.secondOpenYear,t.log.length,t.partner,t.division].join('/');
export function tourState(t){
  if(t?.v===3)return campaignState(t);
  if(!t)return null;
  const key=seasonKey(t);
  const prev=cache.get(t);
  if(key===prev?.key)return prev.s;
  const s=newState(t);
  ready(t,s);
  for(const row of t.log)append(t,s,row);
  s.next=ticket(t,s);
  cache.set(t,{key,s});
  return s;
}
export function choosePartner(t,id){
  if(t?.v===3)return selectSide(t,[id]);
  const a=tourState(t)?.active;
  if(a?.event.kind!=='pairs'||!a.others.includes(id)||a.live.length)return false;
  t.partner=id;
  return true;
}
const keys=['won','score','other','darts','awayDarts'];
function validRow(r,fixture){
  if(!fixture||!r||![0,1].includes(r.won)||!keys.every(k=>whole(r[k])&&r[k]<=99999))return false;
  if(fixture.special)return r.darts>=1&&r.awayDarts>=0;
  const total=fixture.from;
  const sums=[r.score,r.other],darts=[r.darts,r.awayDarts];
  return sums[r.won]===total&&sums[1-r.won]<total-1&&
    darts[r.won]>=Math.ceil(total/60)&&
    sums.every((v,i)=>v<=60*darts[i]);
}
export function recordTourLeg(t,booking,win,stats){
  if(t?.v===3)return recordCampaignLeg(t,booking,win,stats);
  const s=tourState(t),booked=s?.next;
  if(!booked||['kind','month','id','year','index','rival','game','partner'].some(k=>booking?.[k]!==booked[k]))return null;
  const r=withNumbers({won:win?0:1,score:stats.score,other:stats.other,darts:stats.darts,awayDarts:stats.awayDarts},stats.box);
  if(!validRow(r,booked))return null;
  const before=s.months.length,oldRound=s.active.rounds.length;
  append(t,s,r);
  t.log.push(r);s.next=ticket(t,s);
  cache.set(t,{key:seasonKey(t),s});
  const completed=s.months.length!==before?s.months[before]:null;
  return {completed,next:s.next,finished:!s.next,newRound:!!completed||oldRound!==s.active?.rounds.length};
}
export function nextYear(t,form){
  if(t?.v===3)return nextCampaign(t,form);
  const s=tourState(t);
  if(!s||s.next)return null;
  const record={year:t.year,champion:s.months.at(-1).champion,rank:position(s),division:t.division,
    wins:s.months.filter(m=>m.win).length,cash:s.stats.you.cash,points:s.stats.you.points,titles:s.stats.you.titles};
  const next={...newTour(form,rand(yearSeed(t,1100))),castSeed:t.castSeed,year:t.year+1,division:promotion(s,t.division),history:[record,...t.history].slice(0,20)};
  if(t.openYear)next.openYear=t.openYear;
  if(t.secondOpenYear)next.secondOpenYear=t.secondOpenYear;
  const size=seasonCast(t).length;
  if(size<next.castSize)next[size===leagueCast.length?'openYear':'secondOpenYear']=next.year;
  return next;
}
export function readTour(raw){
  if(raw?.v===3)return readCampaign(raw);
  if(!raw||raw.v!==2||!whole(raw.castSeed)||raw.castSeed>4294967295||!whole(raw.seed)||raw.seed>4294967295||!whole(raw.year)||!raw.year||
    !Object.hasOwn(FORM,raw.form)||!whole(raw.division)||!divisions[raw.division]||!Array.isArray(raw.log))return null;
  const eligible=seasonCast(raw);
  if(!eligible)return null;
  const t={v:2,castSeed:raw.castSeed,seed:raw.seed,form:raw.form,year:raw.year,division:raw.division,log:[],history:[],partner:eligible.includes(raw.partner)?raw.partner:null};
  if(typeof raw.playForm==='string'&&Object.hasOwn(FORM,raw.playForm))t.playForm=raw.playForm;
  if(raw.fieldVersion===2)t.fieldVersion=2;
  if(raw.throwOrder===1)t.throwOrder=1;
  if(raw.castSize!==undefined)t.castSize=raw.castSize;
  if(raw.openYear!==undefined){
    if(!whole(raw.openYear)||raw.openYear<2||raw.openYear>t.year||eligible.length<=leagueCast.length)return null;
    t.openYear=raw.openYear;
  }
  if(raw.secondOpenYear!==undefined){
    const year=raw.secondOpenYear;
    if(!whole(year)||year<=(t.openYear||1)||year>t.year||eligible.length<=leagueCast.length+1)return null;
    t.secondOpenYear=year;
  }
  for(const h of (Array.isArray(raw.history)?raw.history:[]).slice(0,20)){
    if(h&&(h.champion===you||eligible.includes(h.champion))&&whole(h.wins)&&h.wins<=12&&[h.year,h.rank,h.points,h.cash,h.titles,h.division].every(whole)
      &&h.rank>0&&h.rank<=8&&h.division<=3&&h.year<t.year){
      const {year,rank,points,cash,titles,division,wins,champion}=h;
      t.history.push({year,rank,points,cash,titles,division,wins,champion});
    }
  }
  const s=newState(t);ready(t,s);
  for(const row of raw.log.slice(0,80)){
    if(!validRow(row,ticket(t,s)))break;
    const clean=withNumbers(Object.fromEntries(keys.map(k=>[k,row[k]])),row.box);
    append(t,s,clean);
    t.log.push(clean);
  }
  s.next=ticket(t,s);
  cache.set(t,{key:seasonKey(t),s});
  return t;
}


// One side visits once, then the other. After an opening visit from
// away the human always leads their side. The away captain may therefore
// take another turn before the human's next visit in a pairs or team leg.
export function nextMember(m,home){
  const e=m.event,ours=e.team||[you,e.partner],theirs=e.opponents||[e.rival,e.other];
  if(!home){
    if((m.lastSoloDarts||0)<m.dartsThrown)m.teammatesDue=ours.length-1;
    m.lastSoloDarts=m.dartsThrown;
    m.rivalVisitNum=(m.rivalVisitNum||0)+1;
  }
  const i=home?ours.length-m.teammatesDue:(m.rivalVisitNum-1)%theirs.length;
  if(home)m.teammatesDue--;
  return (home?ours:theirs)[i];
}
