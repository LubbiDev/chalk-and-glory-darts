import {headshot} from './portraits.mjs?v=183';
import {partnerDouble} from './bulletin.mjs?v=183';
import {createCalendar,formLabels,matchDay} from './campaign.mjs?v=183';
import {queueScores,calendar,divisions,nextYear,position,rankings,promotion,groupTable,pairsFor,shortRule,tourState,choosePartner} from '../game/season.mjs?v=183';
import {rivalCount} from '../game/exhibition.mjs?v=183';
import {rivalById} from '../game/circuit.mjs?v=183';
import {FORM} from '../bots.mjs?v=183';
const name=id=>id==='you'?'You':rivalById(id)?.name||'To be decided';
const short=id=>id==='you'?'You':rivalById(id)?.short||'–';
const money=n=>'£'+n.toLocaleString('en-GB');
const icon=id=>id==='you'?'<span class="wt-you">You</span>':headshot(rivalById(id));
const button=(act,label,cls='',active)=>`<button type="button" class="${cls}" data-world="${act}" ${active!==undefined?'aria-pressed="'+active+'"':''}>${label}</button>`;
const go=(act,label)=>button(act,label+' <b>›</b>','wt-go');
const pick=form=>`<label class="wt-select">Rival form <select id="wt-form">${Object.keys(FORM).map(id=>`<option value="${id}" ${form===id?'selected':''}>${formLabels[id]}</option>`).join('')}</select></label>`;
const flag=(s,i)=>i<s.months.length?s.months[i].win?'Winner':'Complete':i===s.months.length?'Now playing':calendar[i].format;
const streak=s=>calendar.map((e,i)=>button('month-'+i,`<span>${e.month.slice(0,3)}</span><b>${i<s.months.length?s.months[i].win?'★':'✓':String(i+1).padStart(2,'0')}</b>`,'wt-tick'+(s.months[i]?.win?' gold':''),i===s.months.length)).join('');
function tourRules(m){
  return `<p>${m.rules}</p><small>${m.merit?'Winner earns '+m.merit+' ranking points and a purse.':'Non-ranking · prize money only'}</small>`;
}
function overview(t,s){
  const next=promotion(s,t.division), rank=position(s),champ=s.months.at(-1);
  const change=next===t.division?'Stay on the '+divisions[next]:next>t.division?'Promoted to the '+divisions[next]:'Return to the '+divisions[next];
  return `<section class="wt-hero"><span class="wt-tag">Pub Challenge · Year ${t.year} complete &nbsp; / &nbsp; Ranked #${rank}</span>
    <h1>${champ.win?'World<br><i>champion</i>':'That’s<br><i>a wrap</i>'}</h1>
    <p>${name(champ.champion)} ${champ.win?'lift':'lifts'} the world trophy. ${change}.</p>
    <p class="wt-hint">${s.stats.you.points} points · ${money(s.stats.you.cash)} prize money · ${s.months.filter(m=>m.win).length} event wins</p>
    <div class="wt-action">${pick(t.playForm||t.form)}${go('again','Start year '+(t.year+1))}</div><small>Keep your honours and start a new draw.</small></section>`;
}
function months(s,i){
  const m=calendar[i],past=s.months[i],active=i===s.months.length;
  const message=past?past.win?'You won · '+money(past.awards.you.purse):'Winner · '+name(past.champion):active?'Up next':'Later this season';
  return `<section class="wt-schedule"><div class="wt-months">${calendar.map((item,j)=>button('month-'+j,
    `<span>${item.month.slice(0,3)} <i>${s.months[j]?.win?'★':''}</i></span><b>${item.title}</b><small>${flag(s,j)}</small>`,'wt-card',i===j)).join('')}</div>
    <article><span class="wt-tag">${m.month} &nbsp; / &nbsp; ${m.format}</span><h2>${m.title}</h2>
    <strong>${message}</strong>${tourRules(m)}
    <div class="wt-action">${active?go('home','Next match'):past?button('draw','See results'):button('home','Back to current event')}</div></article></section>`;
}
function standings(t,s){
  return `<section class="wt-table"><article><span class="wt-tag">${divisions[t.division]} &nbsp; / &nbsp; Year ${t.year}</span><h2>Order of merit</h2>
    <p>Ranking points decide your December seed. Ties go to ranking titles, then match wins, then the original draw.</p>
    <p>The top two move up and the bottom two drop a division where possible. Higher divisions pay bigger purses. The sprint, summer events and The Queue pay money only.</p>
    <strong>${s.months.length} of 12 events played</strong></article>
    <table><thead><tr><th>#</th><th>Player</th><th>Wins</th><th>Titles</th><th>Purse</th><th>Pts</th></tr></thead><tbody>
    ${rankings(s).map((row,i)=>`<tr class="${row.id==='you'?'mine':''}"><td>${i+1}</td><td>${name(row.id)}</td><td>${row.won}</td><td>${row.titles}</td><td>${money(row.cash)}</td><td>${row.points}</td></tr>`).join('')}
    </tbody></table></section>`;
}
function history(t,s){
  const rows=t.history.map(h=>`<tr><td>${h.year}</td><td>${name(h.champion)}</td><td>${h.wins}</td><td>${h.rank}</td><td>${h.points}</td><td>${money(h.cash)}</td></tr>`).join('');
  return `<section class="wt-table"><article><span class="wt-tag">Pub Challenge</span><h2>Honours</h2><p>Your most recent 20 completed seasons. Each new year gets a fresh field and a fresh draw.</p>
    <strong>Year ${t.year} · ${s.months.filter(m=>m.win).length} event wins</strong><p>${s.months.filter(m=>m.win).map(m=>calendar[m.index].title).join(' · ')||'Win an event to put your name on the honours board.'}</p></article>
    ${rows?`<table><thead><tr><th>Yr</th><th>Champion</th><th>Events won</th><th>Rank</th><th>Pts</th><th>Purse</th></tr></thead><tbody>${rows}</tbody></table>`:`<div class="wt-empty">${button('calendar','See this season')}</div>`}</section>`;
}
function partnerPage(s){
  const a=s.active;
  return `<section class="wt-pick"><span class="wt-tag">Doubles &nbsp; / &nbsp; 701</span><h2>Pick your partner</h2><p>You take the first visit for your side. Your partner takes the second. Both sides share one score per pair.</p>
    <div class="wt-choices">${a.others.map(id=>button('mate-'+id,icon(id)+'<b>'+short(id)+'</b>','',id===a.partner)).join('')}</div>
    <p>${name(a.partner)} likes ${partnerDouble(a.partner)} &nbsp; / &nbsp; ${rivalById(a.partner).tagline||rivalById(a.partner).avgLabel}</p>
    <div class="wt-action">${go('home','Confirm pair')}</div></section>`;
}
function drawPage(s,index){
  const past=s.months[index];
  const a=past?{rounds:past.rounds,entries:past.field,event:calendar[index]}:s.active;
  const {kind,title}=a.event;
  const tables=kind==='group'?[a.entries.slice(0,4),a.entries.slice(4)]:kind==='swiss'?[a.entries]:[];
  const cards=a.rounds.map((round,i)=>{
    const rule=shortRule(a.event,i);
    const label=kind==='queue'?'From '+queueScores[i]:rule.title+(rule.sets>1?' · Sets':'');
    return `<section><b>${label}</b>${round.map(g=>{
      const score=rule.sets>1?rule.sets+'–'+past.finalSets[1-g.won]:
        rule.legs>1?rule.legs+'–'+(g.legs-rule.legs):'beat';
      return `<p class="${g.players.includes('you')?'mine':''}"><strong>${short(g.players[g.won])}</strong> ${score} ${short(g.players[1-g.won])}</p>`;
    }).join('')}</section>`;
  });
  const next=!past?s.next:null;
  const queue=kind==='queue'?`<div class="wt-order">${a.entries.map((id,i)=>`<div class="${id==='you'?'mine':''} ${a.rounds.some(row=>row[0].players[1-row[0].won]===id)?'out':''}"><span>${i+1}</span>${icon(id)}<b>${short(id)}</b><small>${queueScores[Math.max(0,i-1)]} in</small></div>`).join('')}</div>`:'';
  return `<section class="wt-draw"><span class="wt-tag">${a.event.month} &nbsp; / &nbsp; ${a.event.format}</span><h2>${title}</h2>
    ${tables.length?`<div class="wt-group">${tables.map((group,i)=>`<table><thead><tr><th>${kind==='swiss'?'Swiss':'Group '+(i?'B':'A')}</th><th>P</th><th>W</th>${kind==='swiss'?'<th>Opp.</th>':''}<th>Avg</th></tr></thead>
      <tbody>${groupTable(a,group).map(r=>`<tr class="${r.id==='you'?'mine':''}"><td>${short(r.id)}</td><td>${r.played}</td><td>${r.won}</td>${kind==='swiss'?'<td>'+r.opposition+'</td>':''}<td>${r.avg.toFixed(1)}</td></tr>`).join('')}</tbody></table>`).join('')}</div>`:''}
    ${queue}<div class="wt-rounds">${cards.join('')}
    ${next?`<section><b>${next.round}</b>${pairsFor(a).map(p=>`<p class="${p.includes('you')?'mine':''}">${p.map(short).join(' v ')}</p>`).join('')}</section>`:''}</div>
    <p>${past?'Winner · '+past.team.map(name).join(' & ')+' &nbsp; / &nbsp; You earned '+past.awards.you.points+' points and '+money(past.awards.you.purse):a.event.rules}</p>
    <div class="wt-action">${go(past?'calendar':'home',past?'Calendar':'Back to event')}</div></section>`;
}


export function createTour({mastery,audio,launch,players,practice,drill,tryVisit,commentary,saved,resume,clearSave,onChange}){
  const screen=document.getElementById('tour-calendar');
  let page='home',selected=0,back,pending;
  const full=createCalendar({screen,mastery,audio,launch,players,practice,drill,tryVisit,refresh,leave,saved,resume,clearSave,
    shortTour(){open(back);}
  });
  const slot=v=>[mastery.data.tour,mastery.data.secondTour].find(t=>t?.v===v);
  function refresh(){
    for(const [id,v,empty] of [['tour-save',3,'51 dates · 5 divisions'],['pub-challenge-save',2,'12 monthly events']]){
      const target=document.getElementById(id),t=slot(v);
      if(!target)continue;
      const month=tourState(t)?.active?.event;
      target.textContent=t?'Year '+t.year+' · '+(month?.date||month?.month||'Complete'):empty;
    }
    onChange?.(tourState(mastery.data.tour)?.next);
  }
  function render(){
    const t=mastery.data.tour,s=tourState(t);
    const focus=document.activeElement?.dataset.world;
    const front=!s.next&&page==='home';
    pending=s?.next&&saved?.();
    delete screen.dataset.place;
    screen.dataset.section=page;
    screen.dataset.scene=front?'poster':s.next?.mood||'league';
    screen.innerHTML=`<header>${button('back',page==='home'&&!back?'‹ &nbsp; Home':'‹ &nbsp; Back')}
    ${t?`<nav aria-label="Career">${Object.entries({home:s.next?'Next up':'Year end',calendar:'Calendar',table:'Standings',archive:'Honours',players:'Players'}).map(([id,label])=>button(id,label,'',page===id)).join('')}</nav>
    <div class="wt-position"><b>${s.months.length?'#'+position(s):'–'}</b><div>Year ${t.year} · <span data-tour-form>${t.playForm||t.form}</span><small>${s.stats.you.points} pts · ${money(s.stats.you.cash)}</small></div></div>`:button('players','Meet the '+rivalCount+' players ›')}</header>
    ${page==='partner'?partnerPage(s):page==='calendar'?months(s,selected):page==='table'?standings(t,s):page==='archive'?history(t,s):page==='draw'?drawPage(s,selected):s.next?matchDay(s,pending):overview(t,s)}
    ${page==='home'&&!front?`<footer aria-label="Season calendar">${streak(s)}</footer>`:''}`;
    const current=focus&&screen.querySelector('[data-world="'+focus+'"]');
    (current||screen.querySelector('.wt-go')||screen.querySelector('button'))?.focus({preventScroll:true});
  }
  function open(onBack,tab='home'){
    back=onBack;page=tab;
    selected=Math.min(11,tourState(mastery.data.tour)?.months.length||0);
    if(!screen.open)screen.showModal();
    if(mastery.data.tour?.v!==2)return full.begin(page,!!back);
    render();screen.scrollTop=0;
  }
  // A menu entry chooses its own edition. Returning from the oche keeps
  // the active slot instead. Both editions have separate interval cards.
  function enter(v,onBack,tab){
    const data=mastery.data;
    if(data.tour?.v===v)return open(onBack,tab);
    if(data.secondTour?.v===v){
      [data.tour,data.secondTour]=[data.secondTour,data.tour];
      mastery.save();refresh();
      return open(onBack,tab);
    }
    back=onBack;
    if(!screen.open)screen.showModal();
    full.begin('choose',!!back,v);
  }
  function leave(){
    screen.close();
    const fn=back;back=null;fn?.();
  }
  screen.addEventListener('cancel',e=>{e.preventDefault();if(screen.dataset.scene==='world')return full.handle('back');if(page==='home')leave();else{page='home';render();}});
  screen.addEventListener('click',e=>{
    const action=e.target.closest('button')?.dataset.world;
    if(!action)return;
    if(action==='commentary')return commentary(screen);
    if(screen.dataset.scene==='world')return full.handle(action);
    const t=mastery.data.tour;
    const s=tourState(t);
    if(action==='players'||action==='opponent'){
      players(s?.next?.rival||'rory',t?.playForm||t?.form);
      return;
    }
    if(action==='back'){
      if(page==='home')return leave();
      page='home';
    }
    if(action==='again'){
      const form=document.getElementById('wt-form').value;
      const next=nextYear(t,form);
      if(!next)return;
      mastery.data.tour=next;
      mastery.save();refresh();audio.playJukeboxCoinClack();
      page='home';selected=0;
    }
    if(action==='play'){
      if(!pending&&saved?.())return render();
      screen.close();back=null;
      if(pending)return resume(pending);
      launch(s.next);
      return;
    }
    if(action.startsWith('month-')){selected=Number(action.slice(6));page='calendar';}
    if((action==='partner'||action.startsWith('mate-'))&&saved?.())return;
    if(action.startsWith('mate-')){choosePartner(t,action.slice(5));mastery.save();}
    if(action==='draw'&&page==='home')selected=s.months.length;
    if(['home','table','calendar','archive','draw','partner'].includes(action))page=action;
    if(page==='home'&&s?.next)selected=s.next.month;
    render();
    if(!action.includes('-'))screen.scrollTop=0;
  });
  refresh();
  return {open,openWorld:(...args)=>enter(3,...args),openPub:(...args)=>enter(2,...args),refresh,get visible(){return screen.open;}};
}
