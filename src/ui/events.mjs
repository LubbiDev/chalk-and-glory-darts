import {playsFor} from '../game/exhibition.mjs?v=183';
import {portraitAttrs} from './portraits.mjs?v=183';
// Menus display the same fixture objects the match engine consumes.
import {eventFor,fixtureGame,gameName} from '../game/season.mjs?v=183';
import {matchScore} from './bulletin.mjs?v=183';
import {nights, rivalById, pairings, champions, table, competitionName, roundName, fixture, callback} from '../game/circuit.mjs?v=183';
const name=id=>id==='you'?'You':rivalById(id)?.short||'To play';
const initials=id=>id==='you'?'<span class="ev-person">You</span>':`<img class="ev-person" ${portraitAttrs(rivalById(id))} alt="">`;
const button=(key,label,active=false,cls='')=>`<button type="button" data-club="${key}" class="${cls}" aria-pressed="${active}">${label}</button>`;
const play=(key,label)=>`<button type="button" data-club="${key}" class="cl-go">${label} <b>›</b></button>`;
const rule=(kind,season)=>kind==='cup'
  ?'Eight players. Win three straight legs to lift the cup. The first two rounds are 301, the final is 501.'
  :`Face all five regulars at ${season?.form||'your chosen'} form. One leg of 301 each. Two points for a win. Three-dart average breaks a tie.`;
const countText=(n,unit)=>n+' '+unit+(n===1?'':'s');

// The two friendly pickers share the same call sheet. Earlier saves have
// no scoring field and retain the original teaching prompts in the game.
const scoring = {auto:'Auto-score',self:'I’ll score',both:'Score both'};
export function scoreOptions(value){
  return Object.entries(scoring).map(([id,title])=>
    `<option value="${id}"${id===value?' selected':''}>${title}</option>`).join('');
}
export function friendlyRules(event){
  const call=event.scoring==='auto'?'We keep score for both players.':
    event.scoring==='both'?'Call your total and what’s left. Mark your rival’s score too.':
    'Call your total and what’s left.';
  return (event.game==='301di'?'Open with a double or bull. ':'')+call+' Finish on a double or bull.';
}

function deciders(id,ledger){
  const n=nights.find(o=>o.id===id)||nights[0], r=rivalById(n.rival), stats=ledger.duels[n.id];
  return `<section class="ev-stage" style="--rival:${r.colour}">
    <div class="ev-debut"><span class="cl-caption">Deciding leg &nbsp; / &nbsp; ${r.name}</span>
      <h1>${n.title}</h1>
      <div class="ev-scores"><b><small>You</small>${n.from}</b><i>vs</i><b>${n.away}<small>${r.short}</small></b></div>
      <p>${n.note} Finish on a double or bull.</p>
      <div class="cl-act">${play('playNight','Play decider')}<span>${stats.wins}W · ${stats.losses}L${stats.best?' &nbsp; / &nbsp; Best '+countText(stats.best,'dart'):' &nbsp; / &nbsp; You throw first'}</span></div>
    </div>
    <img class="ev-art" src="${r.portrait}" alt="">
  </section>
  <nav class="ev-picks" aria-label="Choose a deciding leg">${nights.map(o=>button('night-'+o.id,`${initials(o.rival)}<span>${name(o.rival)}<small>${o.from} v ${o.away}</small></span>${ledger.duels[o.id].wins?'<i aria-label="Won">★</i>':''}`,o.id===n.id)).join('')}</nav>`;
}
function bracket(s){
  const next=pairings(s);
  return `<div class="ev-bracket" aria-label="Knockout draw">${[0,1,2].map(i=>{
    const played=s.rounds[i];
    const pairs=played?played.map(g=>g.players):i===s.rounds.length?next:
      Array.from({length:4>>i},()=>[null,null]);
    return `<section><header>${roundName('cup',i)}</header><div>${pairs.map((pair,j)=>{
      const result=played?.[j];
      return `<div class="ev-pair ${pair.includes('you')?'ev-mine':''}">${pair.map((key,k)=>
        `<div class="${result?.won===k?'ev-winner':''}">${key?name(key):'—'}<b>${result?result.won===k?'1':'0':''}</b></div>`).join('')}</div>`;
    }).join('')}</div></section>`;
  }).join('')}</div>`;
}
function standings(s){
  const rank=table(s);
  const next=fixture(s)?.rival;
  return `<table class="ev-table" aria-label="League standings"><thead><tr><th>Pos</th><th>Player</th><th>Played</th><th>Won</th><th>Avg</th><th>Pts</th></tr></thead><tbody>${rank.map((r,i)=>`<tr class="${r.id==='you'?'ev-mine':''}"><td>${i+1}</td><th>${name(r.id)}${r.id===next?'<small>Next</small>':''}</th><td>${r.played}</td><td>${r.wins}</td><td>${r.played?r.avg.toFixed(1):'—'}</td><td>${r.points}</td></tr>`).join('')}</tbody></table>`;
}
export function eventPage(data,kind,night){
  const ledger=data.ledger, s=ledger[kind], cup=kind==='cup';
  const tabs=`<nav class="ev-tabs" aria-label="Club competitions">${Object.entries({night:'Deciders',cup:'East End Open',league:'Pub league'}).map(([k,label])=>button('competition-'+k,label,kind===k)).join('')}<button type="button" data-club="pubChallenge" title="Twelve monthly events including Big Fish and The Queue">Pub Challenge <b aria-hidden="true">›</b></button></nav>`;
  if(kind==='night')return tabs+deciders(night,ledger);
  const next=fixture(s), winners=s?champions(s):[], won=winners.includes('you');
  const title=competitionName[kind];
  const main=!s?title:next?'You <i>v</i> '+name(next.rival):won?'Champions':winners.map(name).join(' &amp; ')+' win'+(winners.length===1?'s':'');
  const note=!s?'Double out. Guests play the other legs. Progress saves after each result.':
    next?next.game+' · Single leg · '+(next.first?'You':name(next.rival))+' to throw first':
    cup?(won?'Three wins. The cup is yours.':'You went out in the '+roundName('cup',s.rounds.findIndex(games=>games.some(g=>g.players.includes('you')&&g.players[g.won]!=='you'))).toLowerCase()+'.'):
    `${table(s).find(row=>row.id==='you').wins} wins from 5. ${won?'You topped the league.':'Time for another season?'}`;
  return tabs+`<section class="ev-tournament ${s?'':'ev-launch'}">
    <div class="ev-entry"><span class="cl-caption">${next?next.round+' &nbsp; / &nbsp; '+title:!s?'Club nights &nbsp; / &nbsp; '+(cup?'Knockout':'Round robin'):'Final standings'}</span>
    <h1>${main}</h1><p>${rule(kind,s||{form:data.rivalForm})}</p><strong>${note}</strong>
    <div class="cl-act">${play(next?'playRound':'newSeason',next?'Play leg':cup?'Draw the cup':s?'New season':'Start season')}</div>
    <small>${countText(cup?ledger.cups:ledger.titles,cup?'cup win':'league title')}${!cup&&!next?' · Set rival form in Match Night before starting.':''}</small></div>
    ${s?cup?bracket(s):standings(s):''}
  </section>`;
}
export function eventWalk(event,r,ledger,venue,pace='Adaptive',tourCalls={}){
  const remembered=!event?.situation&&callback(ledger,r.id);
  const title=event?.title|| (r.signature?'Showtime':'Match Night');
  if(event.kind==='friendly'){
    return `<section class="walk-poster"><div class="cl-caption">${event.local?'Match Night':event.pressureBoard||event.filmLeg?'Showtime':'Players’ lounge'} &nbsp; / &nbsp; ${event.filmLeg?'Finish challenge':event.situation?'Pressure leg':'Friendly'}${event.format==='bo3'?' · Best of 3':''}</div>
      <h2>You <i>v</i> ${r.name}</h2><strong>${event.filmLeg||event.situation?event.round:gameName[event.game]} &nbsp; / &nbsp; Rival · ${event.form} &nbsp; / &nbsp; Pace · ${pace}</strong>
      <p>${event.first?'You start.':r.short+' starts.'} ${friendlyRules(event)}</p>
      ${remembered||r.quote||r.taunt?`<blockquote>“${remembered||r.quote||r.taunt}”</blockquote>`:''}
      <div class="cl-act">${play('throw','Start leg')}<button class="cl-outline" data-club="cancelEvent">Back</button></div>
      <small>${event.filmLeg||event.situation?event.subtitle:r.strategy||r.tagline||venue}</small></section>`;
  }
  if(event.kind==='tour'){
    const month=eventFor(event),{partner}=event;
    const squad=event.team?.length>2,score=matchScore(event);
    const country=!(squad||partner)&&playsFor(r.id)?.country;
    const pair=squad?'Your team <i>v</i> '+r.short+'’s team':partner?'You &amp; '+name(partner)+' <i>v</i> '+r.short+' &amp; '+name(event.other):'You <i>v</i> '+r.name;
    const tie=score?score+' &nbsp; / &nbsp; ':'';
    const order=squad?`<p class="ev-order">Throwing order<br>${event.team.map(name).join(' → ')}<br>${event.opponents.map(name).join(' → ')}</p>`:'';
    // The event brief may already teach double in or double out.
    const brief=squad||event.special?'':month.rules;
    const start=event.game.endsWith('di')&&!/open on a double|to start scoring/i.test(brief)?'Open on a double or the bull. ':'';
    const finish=/finish (?:each leg )?on a double|finish the same way|again to finish/i.test(brief)?'':' Finish on a double or the bull.';
    const how=event.special==='cricket'?'Close 20 to 15 and bull with three marks each. Be level or ahead on points. Call just the extra points.':
      event.special==='quad'?'Highest total after three visits wins. Call the visit only. Play extra visits if level.':
      start+'After three darts, call your total and what’s left.'+finish+(partner?' We mark the other players.':'');
    const check=(key,label,hint)=>`<label title="${hint}"><input type="checkbox" data-tour-call="${key}"${tourCalls[key]?' checked':''} aria-description="${hint}"><span>${label}</span></label>`;
    const drills=event.special?'':`<div class="walk-drills" role="group" aria-label="Extra scoring practice">
      ${partner?'':check('mark','Mark '+r.short,'Also call the score of each completed scoring visit by '+r.short+'.')}
      ${check('miss','Pause on a miss','Call what’s left after a missed treble or bull from 41 to 170. Once per visit.')}
    </div>`;
    return `<section class="walk-poster"><div class="cl-caption">${month.date||month.month} &nbsp; / &nbsp; ${title} &nbsp; / &nbsp; ${event.round}</div>
     <h2>${pair}</h2><strong>${fixtureGame(event)} &nbsp; / &nbsp; ${tie}${event.first?'You':r.short} to throw first</strong>
     ${order}<p>${brief?brief+' ':''}${how}</p>
     ${drills}
     ${!partner&&(remembered||r.quote)?`<blockquote>“${remembered||r.quote}”</blockquote>`:''}
     <div class="cl-act">${play('throw',event.rule?.multi?'Start game':event.special?'Play':'Start leg')}<button class="cl-outline" data-club="cancelEvent">Back</button></div>
     <small>${month.venue||venue} &nbsp; / &nbsp; ${event.form} form${country?' &nbsp; / &nbsp; '+r.short+' · '+country:''}</small></section>`;
  }
  return `<section class="walk-poster"><div class="cl-caption">${title} &nbsp; / &nbsp; ${event.round}</div>
    <h2>You <i>v</i> ${r.name}</h2>
    <strong>${event.kind==='night'?'You '+event.from+' &nbsp; / &nbsp; '+r.short+' '+event.away:event.game+' · Single leg'} &nbsp; / &nbsp; Double out</strong>
    <p>${event.first?'Your throw.':r.short+' throws first.'} Call your three darts and what’s left. Finish on a double or bull. ${event.kind==='night'?'A miss may need a quick calculation.':''}</p>
    ${remembered?`<blockquote>“${remembered}”</blockquote>`:''}
    <div class="cl-act">${play('throw','Start leg')}<button class="cl-outline" data-club="cancelEvent">Back</button></div>
    <small>${venue}</small></section>`;
}
