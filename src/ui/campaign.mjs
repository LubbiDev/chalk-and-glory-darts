import {headshot} from './portraits.mjs?v=183';
import {routeStrip,diary,playedMatches,tourFinishes} from './diary.mjs?v=183';
import {worldPanel,worldAction} from './world-ranking.mjs?v=183';
import {tourDrill,exampleOut} from '../game/academy.mjs?v=183';
import {programme,acts,divisionNames,pointsPerWin} from '../game/programme.mjs?v=183';
import {cast,divisionTable,pools,roundLabel,knockoutName,seriesState} from '../game/draws.mjs?v=183';
import {raceList,weeklyTable,pointsList,byPurse,movement,invites,slamRoutes,nextCut,titleColumn} from '../game/race.mjs?v=183';
import {canSelect,newProCampaign,nextCampaign,canUpgrade,longerMatches,selectSide,withdraw} from '../game/campaign.mjs?v=183';
import {position,tourOrder,setTourForm,tourState,eventFor,fixtureGame,groupTable,pairsFor,queueScores,newTour,calendar as shortDates,acts as shortActs} from '../game/season.mjs?v=183';
import {rivalNotes} from '../game/rivalry.mjs?v=183';
import {rivalById} from '../game/circuit.mjs?v=183';
import {DIFFICULTY_PROFILES} from '../game/config.mjs?v=183';
import {scoutStats} from '../game/scouts.mjs?v=183';
import {partnerDouble,dateResult,entryStatus,qualification,consequences,tableBrief,poolPrize,matchScore,prizeText as money,shortName as short} from './bulletin.mjs?v=183';

const btn=(action,label,cls='',pressed,disabled=false)=>`<button type="button" class="${cls}" data-world="${action}"${pressed!=null?' aria-pressed="'+pressed+'"':''}${disabled?' disabled':''}>${label}</button>`;
const go=(id,label,disabled)=>btn(id,label+' <b>›</b>','wt-go',null,disabled);
const link=(id,label)=>btn(id,label,'cg-link');
const name=id=>id==='you'?'You':rivalById(id)?.name||'To be decided';
const art=id=>id==='you'?'<i class="cg-you">You</i>':headshot(rivalById(id));
const familiar=id=>short(id).slice(0,1)+short(id).slice(1).toLowerCase();
const formNames={local:'Local',league:'League',county:'County',masters:'Masters',world:'World'};
const options=(value,items)=>Object.entries(items).map(([k,title])=>`<option value="${k}" ${k===String(value)?'selected':''}>${title}</option>`).join('');
// The mean of all published estimates. Players may be drawn in
// different proportions within a particular season.
const estimates=Object.values(scoutStats);
export const formLabels=Object.fromEntries(Object.entries(formNames).map(([level,name])=>{
  const mean=estimates.reduce((sum,row)=>sum+row[level][0],0)/estimates.length;
  return [level,name+' · '+Math.round(mean)+' avg'];
}));
const pick=(value,locked=false)=>`<label class="cg-level">Rival form <select id="wt-form" ${locked?'disabled title="Continue to change difficulty on match day"':'title="Estimated three-dart average across all '+estimates.length+' opponents"'}>${options(value,formLabels)}</select></label>`;
const tag=text=>`<span class="wt-tag">${text}</span>`;
const iconDate=e=>!e.date?`<time>${e.month.slice(0,3)}</time>`:`<time>${e.date.split(' ').join(' <small>')}</small></time>`;
const cover=(scene,html,cls='')=>`<section class="cg-cover ${cls}" data-place="${scene}">${html}</section>`;
const title=(e,head='h1')=>`<${head} class="cg-title ${e.title.length>23?'long':e.title.length<15?'short':''}">${e.title}</${head}>`;
const variants={masters:'masters',l1:'pub',pub:'pub',queue:'pub',matchplay:'blackpool',women:'blackpool',
  seaside:'blackpool',world:'palace',final:'palace',gp:'masters',slam:'arena',lake:'entrance',
  fish:'coast',open:'coast',skills:'coast',clash:'tokyo',salzburg:'europe',cup:'europe',dortmund:'europe',
  duos:'podium',cricket:'vegas',playin:'masters',club:'entrance'};
export function venueScene(e){
  return variants[e.code]||(e.track==='weekly'?(e.number%3===0?'arena':e.number%2===1?'masters':'podium'):
    e.kind==='games'?'tokyo':e.kind==='block'?'entrance':e.kind==='pairs'?'club':e.kind==='euro'?'europe':'arena');
}
const badge=e=>e.date+' &nbsp; / &nbsp; '+e.venue;
function entryLine(s,e){
  if(e.kind==='block')return s?divisionNames[s.division]+' · '+pointsPerWin[s.division]+' world '+(s.division<3?'point':'points')+' per win':'18 matches a year · Two table points per win';
  if(e.kind==='euro')return 'One European point per win · '+e.points+' world points for the title';
  if(e.track==='pairs')return e.number?'World Pairs · Separate standings':'World title · Non-ranking';
  if(slamRoutes.includes(e.code))return (e.points?e.points+' world points':'No world points')+' · Winner qualifies for the Grand Slam';
  if(e.kind==='night')return e.number<10?'Top eight make the knockouts':'Knockout · One match tonight';
  if(e.kind==='playoffs')return 'Winner takes the higher division';
  if(e.code==='world')return 'World title · 250 pts including the final';
  if(e.code==='final')return 'World title · 100 more points for the winner';
  if(e.points)return e.points+' world points for the winner';
  if(e.track==='qualifier')return 'Qualification · No world points';
  return 'Prize money · No world points';
}
function choice(form,edition,difficulty){
  const full=edition===3;
  const schedule=full?programme(1,1).length+' dates':shortDates.length+' events';
  return `<section class="cg-opening">
    ${tag((full?'Career':'Club Nights')+' &nbsp; / &nbsp; Timing · '+(DIFFICULTY_PROFILES[difficulty]?.short||'Adaptive'))}
    <h1>${full?'World <i>Tour</i>':'Pub <i>Challenge</i>'}</h1>
    <p class="cg-pitch">${full?'Open at the World Masters. League matches are first to 6 legs. Qualify for Alexandra Palace and play for the world title.':
      'One pub event a month. Play quick knockouts, the Big Fish Classic and The Queue for a place in the December final.'}</p>
    <div class="cg-start">${pick(form)}${go(full?'begin':'short','Start year 1')}</div>
    ${link('calendar','See all '+schedule+' &nbsp; ›')}
    <small class="cg-pitch">Leave between legs. Return through ${full?'World Tour':'Pub Challenge'} to continue.</small>
    </section>`;
}
function distance(q){
  const r=q.rule;
  if(r.sets>1)return 'First to '+r.sets+' sets · '+r.legs+' legs per set';
  if(r.legs===1)return '';
  const unit=r.multi||q.special?'games':'legs';
  return 'First to '+r.legs+' '+unit+(r.clear?' · Two clear':'');
}
// Only completed, played singles count. A team captain, a walkover and
// the individual legs of a set are not extra meetings with a rival.
function meetings(s){
  const {rival}=s.next;
  let wins=0,losses=0,last='';
  for(const d of [...s.months,s.active]){
    const e=d.event||shortDates[d.index];
    if(d.sides?.you||e.kind==='pairs')continue;
    for(const round of d.rounds){
      const g=round.find(g=>!g.walkover&&g.players.includes('you')&&g.players.includes(rival));
      if(!g)continue;
      const won=g.players[g.won]==='you';
      if(won)wins++;else losses++;
      const score=g.sets||g.count;
      const result=score?(g.players[0]==='you'?score:score.slice().reverse()).join('–'):'';
      last=e.title+' · '+(won?'You won':'You lost')+(result?' '+result:'');
    }
  }
  return wins+losses?{wins,losses,last}:null;
}
function honoursAtStake(s,e){
  if(!s.campaign&&e.kind==='world'){
    const seed=s.active.entries.indexOf('you')+1;
    const byes=seed<=2?'Two byes':seed<=4?'One bye':'No byes';
    return 'Seed #'+seed+' · '+byes+' · '+e.merit+' pts for the title';
  }
  if(!s.campaign)return e.merit?e.merit+' ranking points for the winner':'Prize money only · No ranking points';
  if(e.kind==='world'){
    const seed=s.book.last.seeds.indexOf('you')+1,left=4-s.active.rounds.length;
    return (seed?'Seed '+seed:'Last Chance qualifier')+' · '+left+(left===1?' win':' wins')+' from the 3 January final';
  }
  if(e.code==='final')return 'Win to add 100 world points to December’s 150.';
  if(e.code==='pub')return 'Win the event to reach the World Grand Prix.';
  if(e.kind==='euro'||e.kind==='pairs'&&e.number){
    const pairs=e.kind==='pairs',wins=s.stats.you[pairs?'pairs':'euro']+
      s.active.rounds.filter(games=>games.some(g=>g.players[g.won]==='you')).length;
    const key=pairs?'pairs':'euro',cut=pairs?4:8;
    const line=wins+(pairs?' pairs':' European')+(wins===1?' win':' wins');
    const goal=pairs?'Top four go to Rotterdam':'Top eight go to Dortmund';
    if(e.number===1)return line+' · '+goal;
    const before=raceList(s,key)[cut-1][key];
    return line+' · #'+cut+' began on '+before+' · '+goal;
  }
  if(slamRoutes.includes(e.code)){
    const inSlam=slamRoutes.some(key=>s.book[key]?.win);
    const points=e.points?e.points+' world pts':'';
    if(inSlam)return 'Grand Slam place secured'+(points?' · '+points+' for the title':'');
    return points?'Winner · '+points+' and a Grand Slam place':'The winner qualifies for the Grand Slam.';
  }
  return entryLine(s,e);
}
// Show the next opponent only when the bracket guarantees the meeting.
// No simulations or speculative draws are made while browsing a save.
function pathThrough(s){
  const a=s.active,e=a.event,n=a.rounds.length;
  const {kind,code}=e;
  if(kind==='block'||kind==='night'&&e.number<=9){
    const {route,prize}=tableBrief(s,kind==='night');
    return [route,prize];
  }
  if(kind==='playoffs'){
    const upper=Math.max(s.division,s.leagues.findIndex(d=>d.includes(s.next.rival)));
    return ['Win to play in '+divisionNames[upper], 'Defeat means '+divisionNames[upper-1]+' next year.'];
  }
  if(kind==='playin'){
    const targets={playin:'Premier League',seaside:'World Matchplay',last:'World Championship'};
    const next={playin:'Nine nights from 18 Feb. Defeat rules out all 12 Thursdays.',
      seaside:'Lose and your next date is the guest spot on 25 July.',
      last:'Win to play at Alexandra Palace. Defeat ends your season.'};
    return ['Win to reach the '+targets[code],next[code]];
  }
  const prize=honoursAtStake(s,e);
  if(kind==='queue'){
    const next=a.entries[n+2];
    const slot='Drawn '+(a.entries.indexOf('you')+1)+' of '+a.entries.length;
    return [next?'Win to face '+name(next)+' from '+queueScores[n+1]:'One leg for the pot',slot+(s.campaign?' · No world points':' · Prize money only')];
  }
  if(['group','groups','swiss'].includes(kind)&&n<3){
    const swiss=kind==='swiss',index=swiss?0:Math.floor(a.entries.indexOf('you')/4);
    const rows=s.campaign?pools(a)[index]:groupTable(a,swiss?a.entries:a.entries.slice(index*4,index*4+4));
    const place=rows.findIndex(r=>r.id==='you');
    const stage=swiss?'Swiss table':'Group '+'ABCD'[index];
    const progress=n?' · #'+(place+1)+' with '+rows[place].won+(rows[place].won===1?' win':' wins'):' · Three matches';
    return [stage+progress,poolPrize(s)||(swiss&&s.campaign?'Top four':'Top two')+' reach the '+(swiss&&!s.campaign?'final.':kind==='groups'?'quarter-finals.':'semi-finals.')];
  }
  const pairs=s.campaign?a.pairs:pairsFor(a);
  const i=pairs.findIndex(p=>p.includes('you'));
  if(!s.campaign&&kind==='world'&&n<2){
    // Two byes for the top seeds and one for players ranked 3–4.
    const player=a.entries[n===0?3-i:i];
    return [(n===0?'Quarter-final':'Semi-final')+' against '+name(player)+' if you win',prize];
  }
  if(pairs.length===1){
    if(!s.campaign&&!e.merit)return ['Your ranking stays at #'+position(s),prize];
    if(code==='pub')return ['One win from Leicester',prize];
    return [code==='final'||!s.campaign&&kind==='world'?'For the world title':'For the trophy',prize];
  }
  const stage=knockoutName(pairs.length);
  if((kind==='redraw'||kind==='draw')&&pairs.length>2)return ['Fresh draw for the '+stage.toLowerCase()+(pairs.length<=8?'s':''),prize];
  const others=pairs[i^1],team=!!a.sides?.you;
  const opponent=id=>team?familiar(id)+'’s '+(a.sides.you.length===2?'pair':'team'):name(id);
  return [stage+' if you win · '+others.map(opponent).join(' or '),prize];
}

export function matchBrief(s){
  const {next:q,active:a}=s;
  const [route,prize]=pathThrough(s);
  const record=a.sides?.you||q.partner?null:meetings(s);
  let pressure='';
  if(a.live.length){
    const [you,them]=[0,1].map(won=>seriesState([...a.live,{won}],q.rule).won!==null);
    const unit=q.rule.multi||q.special?'game':'leg';
    pressure=you&&them?'Deciding '+unit:you?'One '+unit+' from victory':them?'Must win this '+unit:'';
  }
  return {route,prize,pressure,record};
}
// Offer a short recovery drill at the next match, never a compulsory rest
// day. The saved checkout is the player's opportunity, not the opponent's out.
export function tourPractice(t,s,selected){
  if(!s?.campaign)return null;
  const d=selected?s.book[selected.code]:s.months.findLast(x=>x.entered);
  if(!selected&&s.active&&(s.active.live.length||s.active.rounds.length))return null;
  const place=qualification(s,d)||(selected&&entryStatus(s,selected));
  const missed=place&&!place.booked?place.source:d?.event.kind==='playoffs'&&d.entered&&!d.through?d:null;
  if(!missed||missed.skip)return null;
  const last=t.log.findLast(r=>r.event===missed.index&&r.won===1&&r.box?.finish);
  if(last)return last.box.finish.slice();
  // Weymouth starts on 170. Elsewhere use the two-dart 61 lesson.
  return missed.event.code==='playin'?[170,3]:[61,2];
}
const warmUp=(checkout,plan=false)=>checkout?btn('practice',(plan?'Plan ':'Practise ')+checkout[0]):'';
export function matchDay(s,paused,checkout){
  const {next:q,active:a}=s,e=a.event,r=rivalById(q.rival);
  const {route,prize,pressure,record}=matchBrief(s);
  const own=s.campaign?canSelect(s):q.partner?1:0;
  const side=a.sides?.you;
  const team=side||q.partner;
  const select=own&&!paused?btn('partner',own===3?'Pick squad':s.campaign?'Pick partner':'Choose partner'):'';
  // The booking lists the throwers for this game. The registered squad
  // can include a partner who sits out the captains’ singles.
  const singles=side&&q.team.length===1;
  const people=side?q.team.map(familiar).join(' + ')+' &nbsp; v &nbsp; '+q.opponents.map(familiar).join(' + '):
    q.partner?'You + '+familiar(q.partner)+' &nbsp; v &nbsp; '+familiar(q.rival)+' + '+familiar(q.other):'';
  const subject=team&&!singles?r.short+'’s '+(q.team?.length>2?'team':'pair'):r.name;
  const rank=tourOrder(s).indexOf(q.rival)+1;
  const savedForm=paused?.match?.form;
  const difficultyNote=paused?'Saved '+(q.rule.multi||q.special?'game':'leg')+' stays on '+formNames[savedForm||q.form]+'.':
    rank?'Higher ranks throw tighter groups.':'Unranked guest · standard form';
  let prior=team?'Opposing captain':'Your rival';
  if(record){
    const {wins,losses}=record;
    prior=(wins===losses?'Level ':wins>losses?'You lead ':r.short+' leads ')+Math.max(wins,losses)+'–'+Math.min(wins,losses)+' this year';
  }
  if(rank)prior=(s.campaign?'World #':'Rank #')+rank+(record||team?' · '+prior:'');
  const note=record?.last||people||(!q.special&&rivalNotes(q.rival)?.love)||
    (s.campaign?r.strategy||r.tagline||e.venue:e.story);
  const game=q.rule.multi||q.special;
  const cue=paused?(game?'Game':'Leg')+' in progress':q.first?'You throw first':r.short+' throws first';
  const score=matchScore(q);
  const details=s.campaign?badge(e):'Pub Challenge · '+e.month;
  const race=e.distances&&distance(q);
  const hint=q.rule.deciding?'Deciding set by two. Sudden death at 5–5.':
    q.rule.clear?'Sudden death at '+(q.rule.limit-1)+'–'+(q.rule.limit-1)+'.':
    q.game.endsWith('di')?'Double or bull to open and finish.':
    q.special?'Close 20 to 15 and bull, level or ahead.':
    q.partner?'Alternate visits. You lead.':'Double out.';
  const classic=s.campaign&&!q.tourFormat?s.dates.at(-1).tourFormat?
    'Classic event · Longer matches follow. ':link('lengths','Classic calendar · Use longer matches ›'):'';
  return `<main class="md-fixture"><section>
    ${tag(details)}${title(e)}
    <strong>${q.round} &nbsp; / &nbsp; ${fixtureGame(q)}</strong>
    <p>${race?'<b>'+race+'</b> · '+hint:classic+e.rules}</p>
    <div class="md-score">${score?'<b>'+score+'</b>':''}<span>${cue}</span>${pressure?'<em>'+pressure+'</em>':''}</div>
    <div class="md-stakes"><b>${route}</b><span>${prize}</span></div>
    <div class="md-level">
      <label for="wt-difficulty">${paused?'Next '+(game?'game':'leg')+' difficulty':'Rival difficulty'}</label>
      <select id="wt-difficulty" aria-describedby="wt-adjust">${options(q.form,formNames)}</select>
      <span id="wt-adjust" aria-live="polite">${difficultyNote}<b id="wt-unsaved" hidden> This tab only.</b></span>
    </div>
    <div class="cg-start">${go('play',(paused?'Resume ':'Play ')+(game?'game':'leg'))}${select}${s.campaign||!q.partner?btn('draw',s.campaign?'Draw':'Event draw'):''}${warmUp(checkout)}${s.campaign?link('rest','Withdraw'):''}</div>
  </section>
  <aside><img alt="" src="${r.portrait}">
    <button type="button" data-world="opponent" aria-label="View ${r.name.replaceAll('"','')} in Players’ lounge" aria-describedby="md-prior md-note">
      <span id="md-prior">${prior}</span><b>${subject} <i aria-hidden="true">›</i></b><span id="md-note"${team?' class="md-lineup"':''}>${note}</span>
    </button>
  </aside></main>`;
}
function throwAgain(c,compact=false){
  const [score,darts]=c.q;
  const what=c.out?score+' checkout':score+' left · '+darts+(darts===1?' dart':' darts');
  const label=c.event.date+' · v '+familiar(c.rival);
  return btn('throw-'+c.i,compact?'Throw '+score+' ›':
    `${art(c.rival)}<span><small>${label}</small><b>${what}</b></span><i aria-hidden="true">›</i>`,
    compact?'yr-retry':'yr-visit');
}
function wrapUp(t,s,checkout,visits,form){
  const change=movement(s,'you'),r=s.stats.you,champ=s.book.final;
  const upgrade=!t.tourFormat&&canUpgrade(t,s);
  const line=change===t.division?'Staying in ':change>t.division?'Promoted to ':'Relegated to ';
  const rank=divisionTable(s,t.division).findIndex(row=>row.id==='you')+1;
  const league='Finished #'+rank+' in the '+divisionNames[t.division];
  const next=invites(s).includes('you')?'Premier League invite':'Premier League play-in';
  const matches=playedMatches(s),last=matches.at(-1),day=s.months.findLast(d=>d.entered);
  const total=matches.length+(matches.length===1?' match':' matches');
  const final=champ.entered&&!champ.skip;
  const title=champ.win?'World <i>champion</i>':final?'World <i>finalist</i>':
    change>t.division?'Going <i>up</i>':'Season <i>complete</i>';
  const result=day.skip?'Withdrew':(last.win?'Won ':'Lost ')+last.score+' v '+last.who;
  const round=!day.skip&&day.event.code==='world'?' · '+dateResult(s,day):'';
  const holder=champ.win?'You lifted the trophy at Alexandra Palace.':name(champ.champion)+' is world champion.';
  return `<section class="yr-review">
    <div class="yr-copy">${tag('Year '+t.year+' · '+total+' · '+r.titles+(r.titles===1?' title':' titles'))}
      <h1>${title}</h1>
      <div class="yr-last"><strong>${result}</strong><small>${day.event.date} · ${day.event.title}${round}</small></div>
      <p>${holder}</p>
      <small>${league}</small>
      <strong>${line+divisionNames[change]} · ${next}</strong>
    </div>
    ${visits.length?`<aside><strong>Throw it again</strong>
      <small>Practice only. Results stand.</small>${visits.map(v=>throwAgain(v)).join('')}</aside>`:''}
    <div class="yr-actions">${pick(form)}${go('again',(upgrade?'Start 51-date year ':'Start year ')+(t.year+1))}
      ${upgrade?link('classic','Keep classic lengths'):''}
      ${warmUp(checkout,true)}${link('diary','Tour diary ›')}</div>
    <small class="yr-note">${upgrade?'New season · Longer matches, no Big Fish or Queue. ':''}Points and honours carry over.${visits.length?' Try these throws before starting Year '+(t.year+1)+'.':''}</small>
  </section>`;
}
function reviewLengths(s,plan){
  const {error,first,removed,held,next}=plan;
  const change=error?'':held?'Finish '+s.next.title+' under its current rules. New lengths start on '+first.date+' at '+first.title+'.':
    next?'Next up on '+eventFor(next).date+' · '+next.title+' · '+(distance(next)||next.subtitle)+'.':
    'New lengths start on '+first.date+' at '+first.title+'.';
  const retired=!error&&removed.length?' You’ll skip '+removed.map(e=>e.title).join(' and ')+'.':'';
  return `<section class="cg-opening cg-warning">${tag('Year '+s.year+' · Classic calendar')}<h2>Longer matches?</h2>
    ${error?'<p role="alert">'+error+'</p>':`<p><b>${change}</b>${retired}</p>
    <p>Your results and honours stay.${held?' Any saved leg stays too.':''} Future draws may change. League ties still count every leg. This switch is permanent.</p>`}
    <div class="cg-start">${go('keep-lengths','Keep classic')}${error?'':btn('apply-lengths','Switch lengths')}</div></section>`;
}
function rest(s,paused){
  const e=s.active.event;
  const cost=e.kind==='block'?'You’ll concede the remaining matches this weekend. They count as losses in the league.':
    e.code==='n9'?'You’ll concede the last league match. Finish in the top eight and you still go to Rotterdam.':
    e.kind==='night'&&e.number<9?'You’ll concede this match. Your next league date stays in the diary.':
    e.kind==='playoffs'?'You’ll concede the play-off and play in the lower division next year.':
    'You’ll concede the rest of this event. Any qualifying place you still need to win here goes to another player.';
  return `<section class="cg-opening cg-warning">${tag(badge(e))}<h2>Withdraw from<br>${e.title}?</h2>
    <p>${cost} ${paused?'This ends your saved leg. ':''}Completed results stand. You can’t undo this.</p>
    <div class="cg-start">${go('home','Keep playing')}${btn('withdraw','Withdraw')}</div></section>`;
}


const stageMonths=['Jan — Feb','Mar — May','Jun — Aug','Sep — Jan'];
const shortPlaces={ko:'pub',sprint:'coast',draw:'club',group:'arena',swiss:'coast',pairs:'podium',
  cricket:'blackpool',quad:'vegas',double:'masters',queue:'pub',mix:'entrance',world:'palace'};
function calendar(s,all,i,checkout,visit){
  const monthly=all===shortDates;
  const e=all[i],d=s?.months[i],active=s?.next?.month===i;
  const buttons=(monthly?shortActs:acts).map((title,j)=>btn('act-'+j,`<small>${monthly&&j===3?'Sep — Dec':stageMonths[j]}</small>${title}`,'',j===e.act)).join('');
  const days=all.filter(x=>x.act===e.act).map(item=>{
    const row=s?.months[item.index],now=item.index===s?.next?.month;
    const gate=entryStatus(s,item);
    const state=now?'Now':row?.win?'★':row?.entered?row.skip?'–':'✓':
      gate?gate.booked?'In':'Out':row?.event.code==='playin'?'Invite':
      row?.seeds.includes('you')?'Seed':row?'–':'›';
    return btn('month-'+item.index,`${iconDate(item)}<span>${item.title}<small>${item.venue||item.format}</small></span><b>${state}</b>`,
      now?'cg-live':row?.win?'cg-win':state==='Out'?'cg-missed':'',item.index===i);
  }).join('');
  const award=d?.awards.you;
  const result=award?money(award.purse)+(award.points?' · +'+award.points+(award.points===1?' world pt':' world pts'):''):'';
  const winner=d?.champion&&!d.win?(d.team.length>1?'Winners · '+d.team.map(familiar).join(' + '):'Champion · '+name(d.champion)):'';
  // The Bristol and Singapore dates share a single slot in the two-year programme.
  const alternate=e.code==='august'&&programme(e.kind==='atlantic'?2:1,e.tourFormat,e.proFrom)[i];
  const gate=entryStatus(s,e),change=consequences(s,d);
  let status=gate?(gate.booked?'Qualified':'Not in draw')+' · '+gate.why:'';
  if(gate?.source.event.code==='playin')status=gate.booked?gate.source.entered?'Won the Cardiff play-in':'Invited to the Premier League':
    gate.source.skip?'Withdrew from the Cardiff play-in':'Lost the Cardiff play-in';
  let label;
  if(active)label='Now playing';
  else if(d?.win)label=d.team.length>1?'Your team won':'You won';
  else if(d?.entered)label='You · '+dateResult(s,d);
  else label=status||(d&&!change?dateResult(s,d):!d?e.gate:'');
  const detail=monthly?(e.merit?e.merit+' ranking points for the winner':'Non-ranking · Prize money only'):
    [label,change||(active||e.code==='slam'&&d?.entered)&&status,d?result:gate&&!gate.booked?'':alternate?'Prize money · No world points':entryLine(s,e)].filter(Boolean).join(' · ');
  const main=active?go('home','Match day'):d?go('draw','Results'):s?btn('home','Back to '+(s.next?'match':'season')):go('back','Back to start');
  const ref=e.kind==='euro'||e.code==='dortmund'?'euro':e.kind==='pairs'?'pairs':e.track==='league'?'league':e.kind==='night'?'weekly':'world';
  return `<div class="cg-planner">
    <nav class="cg-periods" aria-label="Part of season">${buttons}</nav>
    <div class="cg-agenda${monthly?' cg-monthly':''}"><div class="cg-days" aria-label="Dates">${days}</div>
    ${cover(monthly?shortPlaces[e.kind]:venueScene(e),`<div class="cg-blurb">
      ${tag(monthly?e.month+' &nbsp; / &nbsp; Pub Challenge':badge(e))}
      ${title(e,'h2')}
      <strong>${e.format}</strong>
      <p>${e.rules}</p>
      <small>${[detail,winner].filter(Boolean).join(' &nbsp; / &nbsp; ')}${alternate?'<br>Next August · '+alternate.title+', '+alternate.venue:''}</small>
      <div class="cg-start">${main}${active?btn('draw','Draw'):''}${visit?throwAgain(visit,true):''}${warmUp(checkout,!!visit)}${s?link('rank-'+ref,'Standings ›'):''}</div>
    </div>`,'cg-detail')}</div></div>`;
}
const tabs={league:'League',world:'World',weekly:'Premier League',euro:'Europe',pairs:'Pairs',cash:'Prize money'};
function standings(t,s,tab,tier){
  const isLeague=tab==='league',league=isLeague||tab==='weekly',world=tab==='world',cash=tab==='cash';
  const data=isLeague?divisionTable(s,tier):league?weeklyTable(s):world?pointsList(s):cash?byPurse(s):raceList(s,tab);
  const selector=isLeague?`<label><span>Division</span><select aria-label="Division" id="cg-tier">${options(tier,divisionNames)}</select></label>`:'';
  const where=data.findIndex(r=>r.id==='you');
  const heading=isLeague?divisionNames[tier]:{world:'World rankings',weekly:'Premier League',pairs:'World Pairs',euro:'European Tour',cash:'Prize money'}[tab];
  const gate=world&&nextCut(s);
  const panel=world&&worldPanel(t,s,data);
  const cut=isLeague?-1:tab==='weekly'||tab==='euro'?8:tab==='pairs'?4:gate?gate.cut:-1;
  const rows=data.map((r,j)=>{
    const nameLine=tab==='pairs'?s.pairs[r.id].map(short).join(' + '):name(r.id);
    const change=s.league.length===18&&s.book.playoffs&&isLeague?movement(s,r.id)-tier:0;
    const cells=league?[r.played,r.won,(r.diff>0?'+':'')+r.diff,r.points]:world?[r[titleColumn(s)],r.earned,r.points]:
      cash?[r.titles,money(r.cash)]:[r[tab]];
    const zone=isLeague?tier!==4&&j<2?'up':tier!==0&&j>=data.length-2?'down':
      tier!==4&&j===2||tier!==0&&j===data.length-3?'edge':'':j<cut?'up':'';
    const face=world&&r.id==='you'?'<i class="wr-pin" aria-hidden="true"></i>':art(r.id);
    return `<tr class="${r.id==='you'?'mine ':''}${zone}"><td>${j+1}</td><td><span>${face}${nameLine}${change>0?' ↑':change<0?' ↓':''}</span></td>
      ${cells.map(k=>'<td>'+k+'</td>').join('')}</tr>`;
  }).join('');
  const labels=league?['P','W','+/−','Pts']:world?[s.rankingRule===1?'Ranked titles':'Titles','Yr pts','Total']:cash?['Titles','Prize money']:['Wins'];
  const rules={
    league:'Two points a win. Ties go to leg difference, legs won, then draw order.'+(tier<2?' After match 14 the top and bottom four split.':''),
    pairs:'One point a win across four Friday opens. The best four pairs go to Rotterdam. Ties go to the opening seed.',
    euro:'Six stops. A point for each win. Top eight through to Dortmund. Ties go to the opening seed.',
    weekly:'Each win earns two points. Leg difference, then legs won, then entry order split ties. Bottom two go out after night nine.',
    cash:'Prize money across all events, including each player’s team share. Payouts have no effect on seeds or promotion.'
  };
  const summary={league:(tier<4?'Top two go up. ':'Top six earn Premier League invites. ')+(tier>0?'Bottom two drop down. ':'')+
    'Gold marks the play-offs.',
    pairs:'A separate table. No singles points.',euro:'Green marks the places in the European finals.',
    weekly:'The final eight play off for the title.',cash:'League win bonuses pay each weekend. Position bonuses arrive in November.'};
  const place=where<0?'':`<b class="cg-place">You &nbsp; #${where+1}</b>`;
  return `<section class="cg-book">
    <nav aria-label="Competition">${Object.entries(tabs).map(([id,label])=>btn('rank-'+id,label,'',tab===id)).join('')}</nav>
    <div class="cg-analysis${world?' wr-analysis':''}">${world?panel.intro:`<section>${tag('Year '+s.year+' &nbsp; / &nbsp; Standings')}
      <h2>${heading}</h2>
      ${selector}${place}<p>${rules[tab]}</p><small>${summary[tab]}</small>
    </section>`}
    ${world?panel.book:''}
    <div class="cg-grid-scroll" ${world?'id="wr-table"':''} tabindex="0" role="region" aria-label="${heading}">
      ${rows?`<table><thead><tr><th>#</th><th>${tab==='pairs'?'Pair':'Player'}</th>${labels.map(k=>'<th>'+k+'</th>').join('')}</tr></thead>
        <tbody>${rows}</tbody></table>`:'<p>First night in Belfast on 18 February. Eight invited players join two play-in winners.</p>'}
    </div></div>
  </section>`;
}
function poolTable(a){
  return `<div class="cg-pools">${pools(a).map((g,i)=>`<table><thead><tr><th>${g.length===8?'Swiss':'Group '+'ABCD'[i]}</th><th>P</th><th>W</th>${g.length===8?'<th>Opp. wins</th>':''}</tr></thead>
    <tbody>${g.map(r=>`<tr class="${r.id==='you'?'mine':''}"><td>${short(r.id)}</td><td>${r.played}</td><td>${r.won}</td>${g.length===8?'<td>'+r.opposition+'</td>':''}</tr>`).join('')}</tbody></table>`).join('')}</div>`;
}
function draw(s,i){
  const past=s.months[i],a=past?{...past,entries:past.field}:s.active,e=a.event;
  const games=a.rounds.slice();
  if(!past)games.push(a.pairs.map(players=>({players})));
  const showScore=g=>g.sets||g.count;
  const relevant=id=>e.kind!=='block'||s.leagues[s.division].includes(id);
  const names=id=>a.sides[id]?.map(short).join(' + ')||name(id);
  const board=games.map((round,j)=>{
    const pairs=round.filter(g=>relevant(g.players[0]));
    return `<section><h3>${roundLabel(e,j,round.length)}</h3>${pairs.map(g=>{
      const yours=g.players.includes('you'),score=showScore(g);
      return `<div class="cg-game ${yours?'mine':''}">${g.players.map((id,k)=>{
        const number=score?score[k]:yours?(s.next.rule.sets>1?s.next.sets:s.next.legs)[id==='you'?0:1]:'';
        const face=art(id);
        return `<div class="${g.won===k?'won':''}">${face}<span>${names(id)}</span><b>${number}</b></div>`;
      }).join('')}${g.walkover?'<small>Walkover</small>':''}</div>`;
    }).join('')}</section>`;
  }).reverse().join('');
  const single=games.length===1;
  const groups=['swiss','groups'].includes(e.kind)?poolTable(a):'';
  const top=past?past.champion?(past.team.length>1?'Winners':'Winner')+' · '+past.team.map(name).join(' &amp; '):dateResult(s,past):s.next.round;
  const queue=e.kind==='queue'?`<p>${a.entries.map(short).join(' → ')}</p>`:'';
  return `<section class="cg-draw">
    <div class="cg-heading"><div>${tag(badge(e))}${title(e,'h2')}
      <small>${top} &nbsp; / &nbsp; ${e.sets>1?'Sets':e.kind==='block'?divisionNames[s.division]:e.format}</small></div>
      ${btn(past?'calendar':'home',past?'Calendar':'Match day')}</div>
    <div class="cg-rounds" tabindex="0" role="region" aria-label="Draw and scores">${queue}<div class="cg-boards${single?' cg-solo':''}">${board}</div>${groups}</div>
  </section>`;
}


function teamPage(s,t,chosen){
  const cap=canSelect(s),squad=cap===3;
  const order=Array.from({length:cap},(_,i)=>!squad?short(chosen[i]):chosen[i]?
    btn('remove-'+i,(i+2)+' · '+short(chosen[i])+' ×','cg-member'):'<span>'+(i+2)+' · —</span>').join(' ');
  const field=cast.filter(id=>s.stats[id]).sort((x,y)=>name(x).localeCompare(name(y))).map(id=>{
    const i=chosen.indexOf(id);
    const [avg,,dbl]=scoutStats[id][t.playForm||t.form];
    const full=squad&&chosen.length===cap&&i<0;
    return btn('select-'+id,`${art(id)}<span>${name(id)}<small>${avg} avg · ${dbl}% doubles<em>Likes ${partnerDouble(id)}</em></small></span><b>${i>=0?(squad?i+2:'✓'):'+'}</b>`,'',i>=0,full);
  }).join('');
  return `<section class="cg-draw"><div class="cg-heading"><div>
    ${tag(squad?'World Cup &amp; Super Counties':'Four Fridays &amp; the finals')}
    <h2>${squad?'Pick your squad':'Choose a partner'}</h2>
    <p>${squad?'No. 2 joins you for pairs. Add No. 3 for triples and No. 4 for 1001. The first game locks the order.':'You lead. Share a score on pairs nights. The first leg locks in your partner.'}</p>
    <strong class="cg-places" aria-live="polite">You${squad?'':' →'} ${order}</strong>
    </div><div class="cg-confirm">${go('confirm','Confirm',chosen.length!==cap)}${squad?btn('empty','Clear team','cg-link'):''}</div></div>
    <div class="cg-squad">${field}</div></section>`;
}
function honours(t,s){
  const won=s.months.filter(m=>m.win);
  const list=won.map(m=>btn('month-'+m.index,`${iconDate(m.event)}<span>${m.event.title}</span><b>★</b>`)).join('');
  const archive=t.history.map(row=>{
    const record=programme(row.year).filter(e=>row.cups.includes(e.code));
    return `<details><summary>Year ${row.year} &nbsp; / &nbsp; #${row.rank} · ${row.titles} titles</summary>
      <p>World champion · ${name(row.champion)}<br>${row.points} pts · ${money(row.cash)}<br>${record.map(e=>e.title).join(' · ')}</p></details>`;
  }).join('');
  return `<section class="cg-book cg-archive"><div class="cg-analysis"><section>${tag('Year '+t.year+' &nbsp; / &nbsp; Your record')}
    <h2>Honours</h2><strong>${s.stats.you.titles} titles &nbsp; / &nbsp; ${money(s.stats.you.cash)}</strong>
    <p>${s.stats.you.won} singles wins from ${s.stats.you.played} matches. ${s.stats.you.earned} world points earned this year.</p>
    </section>
    <div class="cg-prizes">${list||'<p>Lift a trophy to add it here. Your table finishes and qualifying results are in the calendar.</p>'}${archive}</div>
  </div></section>`;
}
function top(t,s,page,back){
  const setup=page==='choose'||!s;
  const nav=setup?'':`<nav aria-label="Career">${Object.entries({home:s.next?'Match day':'Year end',calendar:'Calendar',table:'Standings',archive:'Honours',players:'Players'}).map(([id,item])=>btn(id,item,'',page===id)).join('')}</nav>`;
  const rank=s?position(s):0,points=s?.stats.you.points;
  return `<header>${btn('back','‹ &nbsp; '+(back?'Back':'Home'))} ${page==='home'&&s?.next?btn('journal','Diary ›','td-mini'):''}${nav}${setup?btn('commentary','Commentary','cg-mic')+btn('players',cast.length+' players ›'):
    `<div class="wt-position"><b>${s.months.length||t.trail.length?'#'+rank:'–'}</b><div>Year ${t.year} · <span data-tour-form>${t.playForm||t.form}</span><small>${points} ${points===1?'pt':'pts'} · ${money(s.stats.you.cash)}</small></div></div>`}</header>`;
}

export function createCalendar({screen,mastery,audio,launch,players,practice,drill,tryVisit,refresh,leave,shortTour,saved,resume,clearSave}){
  let page,edition,form,tier,tab,selected,chosen,previewDates,hasBack,pending,viaDiary,fromDate;
  let review;
  function begin(section='home',back=false,version=3){
    const t=mastery.data.tour?.v===version?mastery.data.tour:null;
    hasBack=back;viaDiary=false;fromDate=null;
    edition=version;form=t?.playForm||t?.form||mastery.data.rivalForm;
    page=t?section:'choose';tab='league';tier=t?.division||0;previewDates=null;
    selected=t?Math.min(tourState(t).months.length,programme(t.year,t.tourFormat,t.proFrom).length-1):0;
    paint();
  }
  function visits(t,s){
    if(!tryVisit||!s||saved?.())return [];
    if(page!=='calendar'&&(page!=='home'||s.next))return [];
    return tourFinishes(t,s,page==='calendar'?s.dates[selected]:null);
  }
  function paint(focus,keepScroll=false){
    const t=mastery.data.tour,active=edition===3&&t?.v===3&&!previewDates;
    const s=active?tourState(t):null;
    const dates=previewDates||s?.dates;
    const i=selected,e=s?.active?.event;
    pending=s?.next&&saved?.();
    const paused=!!pending;
    const checkout=practice&&!paused&&tourPractice(t,s,page==='calendar'?dates[i]:null);
    const old=keepScroll?screen.querySelector('.cg-squad,.cg-days')?.scrollTop:0;
    const stage=page==='choose'?'tour':page==='home'||page==='diary'||page==='rest'||page==='lengths'?e?venueScene(e):s?.book.final.win?'trophy':'palace':page==='archive'?'trophy':'grandstand';
    screen.dataset.section=page;
    screen.dataset.scene='world';
    screen.dataset.place=stage;
    const root=page==='home'||page==='choose';
    let body;
    if(page==='choose')body=choice(form,edition,mastery.data.difficulty);
    else if(page==='diary')body=diary(t,s,drill&&!paused?tourDrill(s):null);
    else if(page==='calendar')body=calendar(s,dates,i,checkout,visits(t,s)[0]);
    else if(page==='table')body=standings(t,s,tab,tier);
    else if(page==='archive')body=honours(t,s);
    else if(page==='partner')body=teamPage(s,t,chosen);
    else if(page==='lengths')body=reviewLengths(s,review);
    else if(page==='rest')body=rest(s,paused);
    else if(page==='draw')body=draw(s,i);
    else if(s.next)body=matchDay(s,pending,checkout)+routeStrip(t,s);
    else body=wrapUp(t,s,checkout,visits(t,s),form);
    screen.innerHTML=top(t,s,page,!root||hasBack)+body;
    if(page==='table'&&tab==='world')worldAction(screen,'locate-mine');
    if(!keepScroll)screen.scrollTop=0;
    else if(page==='choose')screen.querySelector('.cg-opening').style.animation='none';
    // A seeded player can be on the sixteenth board. Open the draw on
    // their live tie, leaving the original bracket order intact.
    if(page==='draw'&&s.next&&i===s.next.month){
      const boards=screen.querySelector('.cg-rounds'),mine=boards.querySelector('.cg-game.mine');
      if(mine){
        const rect=mine.getBoundingClientRect(),box=boards.getBoundingClientRect();
        if(rect.bottom>box.bottom)boards.scrollTop+=rect.top-box.top-(box.height-rect.height)/2;
      }
    }
    const list=screen.querySelector('.cg-days,.cg-squad');
    if(list&&keepScroll)list.scrollTop=old||0;
    const current=focus&&screen.querySelector('[data-world="'+focus+'"]');
    (current||screen.querySelector('.wt-go')||screen.querySelector('nav [aria-pressed=true]')||screen.querySelector('button'))?.focus({preventScroll:true});
    if(list&&page==='calendar'){
      const item=list.querySelector('[aria-pressed=true]');
      if(item){
        const rect=item.getBoundingClientRect(),box=list.getBoundingClientRect();
        if(rect.top<box.top||rect.bottom>box.bottom)list.scrollTop+=rect.top-box.top-list.clientHeight*.35;
      }
    }
  }
  function setTour(next){
    if(!next)return;
    const data=mastery.data;
    if(data.tour&&data.tour.v!==next.v)data.secondTour=data.tour;
    data.tour=next;
    mastery.save();refresh();audio.playJukeboxCoinClack();
    if(next.v===2)shortTour();
    else begin('home',hasBack);
  }
  function handle(action){
    if(page==='table'&&tab==='world'&&worldAction(screen,action))return;
    const t=mastery.data.tour,s=edition===3&&t?.v===3&&!previewDates?tourState(t):null;
    const all=previewDates||s?.dates;
    let focus;
    if(action==='players'||action==='opponent')return players(s?.next?.rival||'rory',t?.playForm||t?.form);
    if(previewDates&&action!=='back'&&!/^(act|month)-\d+$/.test(action))return;
    // Standings and results opened from a calendar card return to that
    // card, even if the player changed tables or arrived via the diary.
    const datePanels=()=>[screen,...screen.querySelectorAll('.cg-days,.cg-detail')];
    if(fromDate&&(action==='back'||action==='calendar')){
      const {focus,scroll}=fromDate;
      fromDate=null;page='calendar';paint(focus);
      datePanels().forEach((el,i)=>el.scrollTop=scroll[i]);
      return;
    }
    if(page==='calendar'&&(action==='draw'||action.startsWith('rank-'))){
      fromDate={focus:action,scroll:datePanels().map(el=>el.scrollTop)};
    }else if(!action.startsWith('rank-')&&action!=='table')fromDate=null;
    if(action.startsWith('throw-')){
      const c=visits(t,s).find(row=>'throw-'+row.i===action);
      if(!c)return;
      const route=exampleOut(...c.q);
      if(!route.length)return;
      const anchor=screen.querySelector('[data-world="'+action+'"]');
      const els=[screen,...screen.querySelectorAll('.cg-days,.cg-detail')];
      const offsets=els.map(el=>el.scrollTop);
      screen.close();
      tryVisit({event:c.event,tour:short(c.rival),q:c.q,route,home:'season',back(){
        if(!screen.isConnected||screen.open)return;
        screen.showModal();
        els.forEach((el,i)=>el.scrollTop=offsets[i]);
        anchor?.focus({preventScroll:true});
      }});
      return;
    }
    if(action==='drill'&&page==='diary'&&s?.next&&drill&&!saved?.()){
      const card=tourDrill(s);
      if(card){
        page='home';selected=s.months.length;
        paint('play');drill(card);
      }
      return;
    }
    if(page==='diary'&&(action.startsWith('month-')||action==='rank-world'||action==='archive'))viaDiary=true;
    if(action==='lengths'&&page==='home'&&s?.next&&!t.tourFormat){
      review=longerMatches(t,!!saved?.());
      page='lengths';
      return paint();
    }
    if(action==='apply-lengths'&&page==='lengths'&&review?.candidate){
      // Check the interval again. A newly paused leg protects this entire
      // event, so the player must see that new boundary before consenting.
      const plan=longerMatches(t,!!saved?.());
      if(!plan)return begin('home',hasBack);
      if(JSON.stringify(plan)!==JSON.stringify(review)){review=plan;return paint();}
      mastery.data.tour=plan.candidate;
      if(!mastery.save()){
        mastery.data.tour=t;
        review={error:'Could not save the switch. Your calendar is unchanged.'};
        return paint();
      }
      refresh();
      return begin('home',hasBack);
    }
    if(action==='back'||action==='keep-lengths'){
      if(page==='lengths')focus='lengths';
      if(page==='home'||page==='choose')return leave();
      if(viaDiary&&['calendar','table','archive'].includes(page)){page='diary';viaDiary=false;}
      else if(page==='draw'&&selected!==s?.months.length)page='calendar';
      else if(previewDates){page='choose';previewDates=null;focus='calendar';}
      else page='home';
    }else if((action==='diary'||action==='journal')&&s)page='diary';
    else if(action==='begin'&&page==='choose'&&edition===3)return setTour(newProCampaign(form));
    else if(action==='short'&&page==='choose'&&edition===2)return setTour(newTour(form));
    else if(action==='again'||action==='classic')return setTour(nextCampaign(t,form,action==='again'));
    else if(action==='play'&&s?.next){
      if(!pending&&saved?.())return paint();
      screen.close();
      if(pending)return resume(pending);
      return launch(s.next);
    }else if(action==='practice'&&practice&&!saved?.()){
      const checkout=tourPractice(t,s,page==='calendar'?all[selected]:null);
      if(checkout)practice(checkout);
      return;
    }else if(action==='withdraw'&&page==='rest'){
      if(withdraw(t,s.next)){clearSave();mastery.save();refresh();}
      page='home';
    }else if(action==='confirm'&&page==='partner'&&!saved?.()){
      if(selectSide(t,chosen)){mastery.save();refresh();page='home';}
    }else if(action==='partner'&&!saved?.()&&canSelect(s)){
      chosen=canSelect(s)===1?[t.partner]:t.squad.slice();page='partner';
    }else if(action==='empty'&&page==='partner'){chosen=[];
    }else if(action.startsWith('remove-')&&page==='partner'){
      chosen.splice(Number(action.slice(7)),1);
    }else if(action.startsWith('select-')){
      const id=action.slice(7);
      if(canSelect(s)===1)chosen=[id];
      else if(chosen.includes(id))chosen=chosen.filter(x=>x!==id);
      else if(chosen.length<3)chosen.push(id);

    }else if(action.startsWith('month-')){selected=Number(action.slice(6));page='calendar';}
    else if(action.startsWith('act-'))selected=all.find(e=>e.act===Number(action.slice(4))).index;
    else if(action.startsWith('rank-')){tab=action.slice(5);page='table';}
    else if(['home','calendar','archive','table','draw','rest'].includes(action)){
      if(page==='choose'&&action==='calendar'){
        previewDates=edition===2?shortDates:programme(1,1);
        selected=0;focus='act-0';
      }
      if(page==='home'&&action==='draw')selected=s.months.length;
      page=action;
    }
    if(page==='home'){viaDiary=false;selected=Math.min(s.months.length,all.length-1);}
    const hold=action==='empty'||/^(month|remove|select|rank|edition|act)-/.test(action);
    paint(hold?action:focus,hold);
  }
  // A summary at the foot of the rankings can open entirely below the
  // visible book on small screens. Native details toggles do not bubble.
  screen.addEventListener('toggle',ev=>{
    const entry=ev.target;
    if(entry.open&&entry.matches('#wr-book .wr-draw')){
      entry.scrollIntoView({block:entry.offsetHeight>entry.closest('#wr-book').clientHeight?'start':'nearest'});
    }
  },true);
  // Escape is one step back through the diary. Browsers can force a
  // native dialog close after repeated cancel events on the same modal.
  screen.addEventListener('keydown',ev=>{
    if(screen.dataset.scene!=='world'||(!viaDiary&&!fromDate&&page!=='diary'&&page!=='lengths'&&!screen.querySelector('#wr-book:not([hidden])')))return;
    if(ev.key!=='Escape'||ev.target.matches('select'))return;
    ev.preventDefault();
    if(!ev.repeat)handle('back');
  });
  screen.addEventListener('change',ev=>{
    // Both editions share the match-day selector. Keep the focused control
    // in place so arrow keys can move through all five choices.
    if(ev.target.id==='wt-difficulty'&&setTourForm(mastery.data.tour,ev.target.value)){
      form=ev.target.value;
      screen.querySelector('[data-tour-form]').textContent=form;
      // A full or unavailable store still permits play in this tab.
      screen.querySelector('#wt-unsaved').hidden=mastery.save();
      refresh();
      return;
    }
    if(screen.dataset.scene!=='world')return;
    if(ev.target.id==='wt-form')form=ev.target.value;
    if(ev.target.id==='cg-tier'){
      tier=Number(ev.target.value);paint();screen.querySelector('#cg-tier')?.focus({preventScroll:true});
    }
  });
  return {begin,handle};
}
