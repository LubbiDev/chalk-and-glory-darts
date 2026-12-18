import {headshot} from './portraits.mjs?v=165';
// The diary is a view of the existing ledger. No extra save, random draws
// or projected results. A place decided on the boards stays decided.
import {canFinish} from '../game/academy.mjs?v=165';
import {acts,divisionNames,pointsPerWin} from '../game/programme.mjs?v=165';
import {contenders,pointsList,weeklyTable} from '../game/race.mjs?v=165';
import {finalPlaces} from '../game/draws.mjs?v=165';
import {rivalById} from '../game/circuit.mjs?v=165';
import {entryStatus,qualification,shortName} from './bulletin.mjs?v=165';

const player=id=>id==='you'?'You':rivalById(id).name;
const small=id=>shortName(id).slice(0,1)+shortName(id).slice(1).toLowerCase();
const picture=id=>headshot(rivalById(id));
const stamp=e=>'<time>'+e.date.split(' ').join('<small>')+'</small></time>';
const button=(key,body,cls='')=>'<button type="button" data-world="'+key+'" class="'+cls+'">'+body+'</button>';
const sign=(top,main)=>'<span><small>'+top+'</small><b>'+main+'</b></span>';

// Completed matches, oldest first. A five-leg set tie counts once.
// Other boards and walkovers can decide a table but are never personal form.
export function playedMatches(s){
  const matches=[];
  for(const d of s.active?[...s.months,s.active]:s.months){
    for(const round of d.rounds)for(const g of round){
      if(!g.mine||g.walkover)continue;
      const i=g.players.indexOf('you'),scores=g.sets||g.count;
      if(i<0)continue;
      const rival=g.players[1-i],size=d.sides.you?.length||1;
      const score=[scores[i],scores[1-i]].join('–')+(g.sets?' sets':'');
      const who=size===1?player(rival):small(rival)+(size===2?'’s pair':'’s team');
      matches.push({event:d.event,win:g.won===i,rival,who,score});
    }
  }
  return matches;
}

// By the last league weekend these are the only points left before the
// December cut. Allow each rival every remaining win and both seasons'
// anniversary deductions. Leave ties open until the actual draw.
function decemberRoute(t,s){
  if(!['l6','playoffs'].includes(s.active.event.code))return;
  const pending=s.book.l6?['playoffs']:['l6','playoffs'];
  const rounds=s.book.l6?[]:s.active.rounds;
  const left=s.book.l6?0:3-rounds.length;
  const ranges=Object.values(s.stats).map(({id,points})=>{
    const rate=pointsPerWin[s.leagues.findIndex(row=>row.includes(id))]||0;
    for(const season of t.trail)for(const code of pending)points-=(season[code]?.[id]||0)*.5;
    for(const round of rounds)if(round.some(g=>g.players[g.won]===id))points+=rate;
    return {id,low:points,high:points+rate*left};
  });
  const you=ranges.find(row=>row.id==='you'),rivals=ranges.filter(row=>row!==you);
  if(rivals.filter(row=>row.high>=you.low).length<24)return 'seed';
  if(rivals.filter(row=>row.low>you.high).length>=24)return 'qualifier';
}
// Only remove dates the player definitely cannot enter, or for which
// they already have a bye. An undecided invitation needs its own label.
export function nextDates(t,s){
  if(!s.next)return [];
  const rows=[];
  const final=['l6','n9'].includes(s.active.event.code)&&finalPlaces(s)?.flatMap(line=>line.places);
  const december=decemberRoute(t,s);
  for(const e of s.dates.slice(s.next.month+1)){
    const gate=entryStatus(s,e),invited=t.invited.includes('you');
    if(gate&&!gate.booked||e.code==='playin'&&invited)continue;
    let when='';
    if(!gate){
      if(e.kind==='night'&&(e.number>9||!invited))when=e.number===10?'Top eight':'If through';
      if(e.kind==='night'&&final){
        if(final.every(rank=>rank>8))continue;
        if(e.number===10&&final.every(rank=>rank<=8))when='Place secured';
      }
      if(['pub','seaside','last'].includes(e.code))when='If needed';
      if(e.code==='last'&&december==='seed')continue;
      if(e.code==='last'&&december==='qualifier')when='Must qualify';
      if(e.kind==='playoffs'){
        if(final){
          const edge=rank=>s.division<4&&rank===3||s.division>0&&rank===s.leagues[s.division].length-2;
          if(!final.some(edge))continue;
          when=final.every(edge)?'Place secured':'If needed';
        }else if(s.league.length<18)when='If needed';
        else if(!contenders(s).includes('you'))continue;
      }
      if(['matchplay','gp','world'].includes(e.code))when='If qualified';
      if(e.code==='world'&&december)when=december==='seed'?'Place secured':'Win in Barnsley';
      if(e.code==='final')when='Win a semi';
      if(e.code==='duos')when='Top four pairs';
      if(e.code==='dortmund')when='Top eight in Europe';
      if(e.code==='slam')when='If qualified';
    }
    rows.push({e,when});
    if(rows.length===3)break;
  }
  return rows;
}

// One chance from each recorded singles leg. No simulated games, partner
// finishes, double starts or mixed ties. The ledger can predate scorecards.
// For a win, replay the whole checkout visit. In a loss the saved attempt
// (which may have begun partway through the visit) has its own dart limit.
export function tourFinishes(t,s,date){
  if(!s?.campaign||!date&&s.next)return [];
  const choices=[];
  for(const [i,row] of t.log.entries()){
    const d=s.months[row.event],b=row.box;
    if(!b||row.skip||!d?.entered||d.skip||date&&date.index!==d.index||
        row.game!=='501'||d.event.game!=='501'||d.sides.you||
        ['games','mix','atlantic','squad'].includes(d.event.kind)||
        b.start!==501||b.dartsThrown!==row.darts)continue;
    const out=row.won===0;
    const q=out&&b.doubleHits===1?[b.out,3]:!out?b.finish:null;
    if(!q||!canFinish(...q))continue;
    choices.push({i,q:q.slice(),out,event:d.event,rival:row.rival});
  }
  if(!choices.length)return [];
  const last=choices.at(-1);
  if(date)return [last];
  // Prefer a different stop with a big checkout. Don't duplicate a
  // question or pretend an earlier leg was the deciding dart.
  const best=choices.filter(c=>c.out&&c.event!==last.event&&c.q[0]!==last.q[0])
    .sort((a,b)=>b.q[0]-a.q[0])[0];
  return best?[last,best]:[last];
}

function seasonStart(t){
  const prior=t.history[0];
  const move=t.division>prior.division?'Promoted to ':t.division<prior.division?'Down to ':'';
  const invite=t.invited.includes('you')?'Premier League invite':'Premier League play-in';
  return {league:move+divisionNames[t.division],invite};
}

function lastGame(s,matches){
  const d=s.months.findLast(d=>d.entered),m=matches.at(-1);
  if(d?.skip&&(!m||m.event.index<=d.index))return {e:d.event,head:'Withdrew',text:d.event.title};
  if(!m)return null;
  return {e:m.event,head:'Last match · '+m.event.date,text:(m.win?'Won ':'Lost ')+m.score+' v '+m.who,id:m.rival};
}
function formBar(matches){
  const form=matches.slice(-5);
  if(!form.length)return '';
  return '<span class="td-form" aria-label="Recent matches, oldest first">'+form.map(m=>
    '<i class="'+(m.win?'win':'loss')+'" aria-label="'+(m.win?'Won ':'Lost ')+m.score+' against '+m.who+'">'+(m.win?'W':'L')+'</i>').join('')+'</span>';
}
export function routeStrip(t,s){
  const matches=playedMatches(s),last=lastGame(s,matches),e=s.active.event;
  const [next]=nextDates(t,s),history=t.history[0];
  const chapter=acts[e.act];
  const start=!last&&history?seasonStart(t):null;
  const badge=sign('Diary · '+(e.index+1)+' / '+s.dates.length,(start?divisionNames[t.division]:chapter)+' ›');
  const form=formBar(matches);
  const recent=last?button('month-'+last.e.index,(last.id?picture(last.id):stamp(last.e))+sign(last.head,last.text),'td-last'):
    history?button('archive',sign('Year '+history.year+' · World #'+history.rank,start.invite),'td-last'):
    button('calendar',stamp(e)+sign('Year '+t.year+' begins',e.venue),'td-last');
  const ahead=next?button('month-'+next.e.index,stamp(next.e)+sign(next.when||'Next stop',next.e.title),'td-ahead'):
    button('calendar',stamp(e)+sign('End of tour','Last date this year'),'td-ahead');
  return '<footer class="td-route" aria-label="Your season">'+button('diary',badge+form,'td-open')+recent+ahead+'</footer>';
}

// What happened while you were off the stage? The weekly table stops at
// Judgement Night. After that point, report actual knockout winners.
function elsewhere(s,last){
  const missed=s.months.slice(last?last.index+1:0);
  const latest=missed.at(-1);
  if(latest?.event.kind==='night'&&latest.event.number<=9){
    const leader=weeklyTable(s)[0];
    return {e:latest.event,head:'Premier League · after '+latest.event.number+(latest.event.number===1?' night':' nights'),
      text:player(leader.id)+' leads on '+leader.points+' pts',id:leader.id};
  }
  if(latest?.event.kind==='night'&&!latest.champion){
    return {e:latest.event,head:latest.event.title,text:player(latest.winners[0])+' goes through',id:latest.winners[0]};
  }
  if(latest?.seeds.includes('you')){
    const seat=qualification(s,latest);
    return {e:latest.event,head:seat.why,text:'Straight into the '+seat.target};
  }
  // Give the opponent a season too. A captain's result in a team
  // contest is not an individual win, so stick to completed singles.
  const id=s.next?.rival;
  if(id&&!s.active.sides.you){
    for(let i=s.months.length-1;i>=0;i--){
      const d=s.months[i];
      if(d.sides[id])continue;
      const g=d.rounds.flat().findLast(g=>g.players.includes(id)&&!g.walkover&&!g.mine);
      if(!g)continue;
      const [winner,loser]=[g.players[g.won],g.players[1-g.won]];
      return {e:d.event,head:d.event.title,text:small(winner)+' beat '+small(loser),id};
    }
  }
  const cup=s.months.findLast(d=>d.champion&&!d.win&&d!==last);
  if(cup){
    const side=cup.team.length===2?'’s pair':cup.team.length>2?'’s squad':'';
    return {e:cup.event,head:cup.event.title,text:small(cup.champion)+side+' took the title',id:cup.champion};
  }
  return null;
}
// Once play starts at a qualifier the seeds are already locked. Both
// the standings and the diary now look at the next live ranking cut.
const cuts=[['seaside',8,'Blackpool'],['pub',7,'Leicester'],['last',24,'Alexandra Palace']];
export function nextCut(s){
  const gate=cuts.find(([code])=>!s.book[code]&&s.active?.event.code!==code);
  if(!gate)return null;
  const [code,cut,venue]=gate;
  return {cut,venue,date:s.dates.find(e=>e.code===code).date};
}
function ranking(s){
  const rows=pointsList(s),rank=rows.findIndex(r=>r.id==='you')+1;
  const gate=nextCut(s);
  if(!gate)return sign('World #'+rank,'Your year · '+s.stats.you.earned+' pts earned');
  const {cut,venue,date}=gate;
  const delta=s.stats.you.points-rows[rank<=cut?cut:cut-1].points;
  const margin=Math.abs(delta)+(Math.abs(delta)===1?' pt':' pts');
  const cue=delta===0?'Level on points at the cut':margin+(delta>0?' clear of #'+(cut+1):' behind #'+cut);
  return sign(venue+' · Top '+cut+' on '+date,s.months.length||s.year>1?cue:'Top '+cut+' skip the play-in');
}
function storyRow(e,head,text,id){
  return button('month-'+e.index,(id?picture(id):stamp(e))+sign(head,text)+'<i aria-hidden="true">›</i>');
}
export function diary(t,s,lesson){
  const e=s.active?.event||s.dates.at(-1),latest=s.months.findLast(d=>d.entered);
  const matches=playedMatches(s),last=lastGame(s,matches),prior=t.history[0],other=elsewhere(s,latest);
  const next=nextDates(t,s),champ=s.book.final;
  const tag='Year '+t.year+' &nbsp; / &nbsp; '+(s.next?'Date '+(e.index+1)+' of '+s.dates.length:'Complete');
  const note=s.next?'<q>'+e.story+'</q><small>Trev · '+e.venue+'</small>':
    (champ.win?'You won the world title.':player(champ.champion)+' won the world title.');
  const start=!last&&prior?seasonStart(t):null;
  const previous=last?storyRow(last.e,last.id?last.e.title:last.head,last.text,last.id):
    prior?button('archive',sign('Year '+prior.year+' · World #'+prior.rank,start.league+' · '+start.invite)):
    storyRow(e,'Opening day',e.title);
  const rank=button('rank-world',ranking(s)+'<i aria-hidden="true">›</i>','td-cut');
  const history=other?storyRow(other.e,other.head,other.text,other.id):'';
  const recent=matches.slice(-5),won=recent.filter(g=>g.win).length;
  const heading=recent.length>1?'Won '+won+' of your last '+recent.length:
    recent.length?(won?'Opening match won':'Opening match lost'):'First match ahead';
  const nextRows=next.slice(0,2).map(({e,when})=>storyRow(e,when||e.venue,e.title)).join('');
  return '<main class="td-page"><section><small class="wt-tag">'+tag+'</small><h2>'+acts[e.act]+'</h2>'+
    '<div class="td-formline">'+formBar(matches)+'<b>'+heading+'</b></div><p>'+note+'</p>'+
    '<div class="cg-start">'+button('home',s.next?'Match day ›':'Year end ›','wt-go')+
    (lesson?button('drill',lesson.button,'td-drill'):'')+'</div></section>'+
    '<aside><strong>Tour diary</strong>'+previous+history+rank+
    (nextRows?'<strong>Coming up</strong>'+nextRows:'')+'</aside></main>';
}
