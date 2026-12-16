import {headshot} from './portraits.mjs?v=152';
import {FORM,BOT_PROFILES} from '../bots.mjs?v=152';
import {CAST,playsFor} from '../game/exhibition.mjs?v=152';
import {circuits,circuitIndex} from '../game/visitors.mjs?v=152';
import {scoutStats,scoutSamples} from '../game/scouts.mjs?v=152';
import {rivalNotes} from '../game/rivalry.mjs?v=152';
import {pressureField} from '../game/pressure.mjs?v=152';
import {callback} from '../game/circuit.mjs?v=152';
import {decidingLeg} from '../game/perfect.mjs?v=152';
import {comeback} from '../game/comeback.mjs?v=152';
import {sameDouble} from '../game/same-double.mjs?v=152';
import {reviewVisit} from '../game/film.mjs?v=152';
import {openReview} from './film.mjs?v=152';
import {tempo} from './stage.mjs?v=152';
import {partnerDouble} from './bulletin.mjs?v=152';
import {scoreOptions} from './events.mjs?v=152';

const names=[...circuits,'Pub locals'];
const people=[...CAST,...Object.values(BOT_PROFILES).sort((a,b)=>a.ladderOrder-b.ladderOrder)];
const reports=people.filter(r=>rivalNotes(r.id));
const groupAt=i=>i<CAST.length?circuitIndex(i):circuits.length;
const divisions=names.map((_,g)=>people.filter((_,i)=>groupAt(i)===g));
const firstIn=g=>people.indexOf(divisions[g][0]);
const count=n=>String(n).padStart(2,'0');
const btn=(act,text,cls='',on,aria='')=>`<button type="button" data-pro="${act}" class="${cls}"
  ${aria?'aria-label="'+aria.replaceAll('"','&quot;')+'"':''} ${on==null?'':'aria-pressed="'+on+'"'}>${text}</button>`;
const item=(value,label,on)=>`<option value="${value}" ${on?'selected':''}>${label}</option>`;
const games={'170':'170 Sprint','301':'301','301di':'301 Double In','501':'501'};
const dartIcon=`<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
  <g transform="rotate(-45 12 12)">
    <path d="M-2 12 3 11.4 4.4 10.3H11L12 11.3H24V12.7H12L11 13.7H4.4L3 12.6Z"/>
    <path d="M15 11.4 19 8.3H24.8L23.6 11.4ZM15 12.6 19 15.7H24.8L23.6 12.6Z"/>
  </g></svg>`;
const clipboard=`<svg viewBox="0 0 22 24" width="18" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
  <path d="M6 4H3v18h16V4h-3M7 2h8v5H7zM7 12h8M7 16h6"/></svg>`;
const shortName=r=>r.short[0]+r.short.slice(1).toLowerCase();
const tally=(record,first)=>record?.wins||record?.losses?record.wins+'W &nbsp; '+record.losses+'L':first;
const locals={
  big_dave:['There at opening time. Still there when they stack the chairs.','Keeps coming back to the 20s. Make him finish under pressure.'],
  steady_eddie:['Nothing exciting. I did wear different socks on Tuesday.','Steady pace, aiming to set up 32. Watch how he splits an awkward double.'],
  nervy_nigel:['My hands are fine. Could someone steady the floor?','Fast when scoring, loose at the double. One clean visit can put him under pressure.'],
  treble_hunter:['Three beds in a night. Don’t tell the landlord.','Watch the switch to 19 and the bull under pressure. Read every bed before calling the score.'],
  pub_shark:['Take your time. I’ve already seen the finish.','Plans around missed trebles. Look out for an unexpected switch when a single would ruin the route.']
};
export function friendly(r,form,game,scoring='self'){
  const from=game==='301di'?301:Number(game);
  return {kind:'friendly',id:r.id,rival:r.id,title:'Players’ lounge',round:games[game]+' · Friendly',
    subtitle:r.archetype,from,away:from,game,form,scoring,practice:true,first:true,mood:r.signature?'ally_pally':'boozer'};
}

// These are score ranges, independent of the opponent's form. The same
// scouting notes supply the poster, this picker and the actual fixture.
const heats=[['Up to 60','Doubles',60],['61–99','Finishes',99],['100–170','Ton outs',170],['171+','Set up',Infinity]];
const heat=r=>heats.findIndex(([,,limit])=>rivalNotes(r.id).score<=limit);
const fieldFor=group=>pressureField.filter(r=>heat(r)===group);
function nextLeg(field,progress){
  return field.find(r=>!progress[r.id]?.wins)||field[0];
}
const linkIcon=`<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round">
  <path d="M10 7l3.2-3.2a5 5 0 0 1 7 7L17 14M7 10l-3.2 3.2a5 5 0 0 0 7 7L14 17M8.5 15.5l7-7"/></svg>`;
async function copyLeg(button,r){
  // Copy only the public board and player. Never include local paths,
  // saved state, unrelated query parameters or a fragment.
  if(!/^https?:$/.test(location.protocol))return;
  const link=new URL(location.origin+location.pathname);
  link.searchParams.set('practice',r.id);
  let copied=false;
  try{await navigator.clipboard.writeText(link.href);copied=true;}catch{}
  if(!button.isConnected||!button.closest('dialog[open]'))return;
  const prompt=button.parentElement.querySelector('.press-notice');
  if(copied){
    const n=rivalNotes(r.id);
    const notice=document.createTextNode(`Link copied · You ${n.score} v ${r.name} ${n.rival}`);
    prompt.replaceChildren(notice);
    setTimeout(()=>notice.remove(),3000);
    return;
  }
  // Explicit selection also works when clipboard access is unavailable.
  prompt.replaceChildren();
  const sheet=document.createElement('dialog');
  sheet.className='press-copy-sheet';
  sheet.setAttribute('aria-labelledby','press-copy-title');
  sheet.innerHTML=`<h2 id="press-copy-title">Challenge a friend</h2>
    <p>Copy this link to open the same pressure leg. Each player chooses their own scoring and rival form.</p>
    <input readonly aria-label="Link to this pressure leg">
    <form method="dialog"><button type="submit">Done</button></form>`;
  const input=sheet.querySelector('input');
  input.value=link.href;input.addEventListener('click',()=>input.select());
  sheet.addEventListener('close',()=>{sheet.remove();button.focus({preventScroll:true});},{once:true});
  document.body.append(sheet);sheet.showModal();input.focus();input.select();
}
function pressurePage(r,book,form,scoring,hint){
  const notes=rivalNotes(r.id),record=book[r.id],group=heat(r);
  const won=reports.filter(p=>book[p.id]?.wins).length;
  const options=Object.keys(FORM).map(x=>item(x,x[0].toUpperCase()+x.slice(1),x===form)).join('');
  return `<header>
    ${btn('back','‹ &nbsp; Back')}
    <h1 tabindex="-1">Pressure legs</h1>
    <span class="press-wins"><b>${won}</b> / ${reports.length} won</span>
    ${/^https?:$/.test(location.protocol)?btn('copy-leg',linkIcon+'<span>Copy link</span>','press-link',null,'Copy link to the pressure leg against '+r.name):''}
    <span class="press-notice" role="status" aria-live="polite"></span>
  </header>
  <div class="press-stage" aria-live="polite" aria-atomic="true">
    <img alt="" src="${r.portrait}">
    <div class="press-score">
      <div>You <b>${notes.score}</b></div><div>${r.short} <b>${notes.rival}</b></div>
    </div>
    <div class="press-player">
      <span>${tally(record,'First attempt')}${record?.best?' &nbsp; / &nbsp; Best in '+record.best+(record.best===1?' dart':' darts'):''}</span>
      <h2>${r.name}</h2>
      <strong>${notes.guestFirst?shortName(r)+' throws first':'You throw first'} &nbsp; · &nbsp; Double out</strong>
    </div>
  </div>
  <section class="press-choices" aria-label="Choose a pressure leg">
    <div class="press-bands" role="group" aria-label="Your starting score">
      ${heats.map(([range,name],j)=>btn('heat-'+j,`<b>${range}</b><span>${name}</span>`,'',group===j)).join('')}
    </div>
    <div class="press-field" role="group" aria-label="Choose your opponent and starting score">
    ${fieldFor(group).map(p=>{
      const d=rivalNotes(p.id),win=book[p.id]?.wins;
      return btn('leg-'+p.id,`${headshot(p)}<span>${p.short}</span>${win?'<i aria-hidden="true">✓</i>':''}<b>${d.score}</b>`,
        'press-card',r===p,`You on ${d.score} against ${p.name} on ${d.rival}. ${d.guestFirst?shortName(p)+' throws first':'You throw first'}.${win?' Won.':''}`);
    }).join('')}
    </div>
  </section>
  <section class="press-call" aria-label="Play this leg">
    <div class="press-prompt">
      <p aria-live="polite">${hint?notes.hint:notes.task}</p>
      ${btn('read',hint?'Hide tip':'Route tip','',hint)}
    </div>
    <div class="press-play">
      <label>Rival form<select data-pro="form">${options}</select></label>
      <label>Scoring<select data-pro="scoring">${scoreOptions(scoring)}</select></label>
      ${btn('pressure','Play leg <i>›</i>','pl-go')}
    </div>
  </section>`;
}


function scoutingReport(r,record,notes){
  const number=count(reports.indexOf(r)+1);
  return `<header>
    ${btn('back','‹ &nbsp; Back','',null,'Back to Players’ lounge')}
    <h1>Scouting report</h1>
    <div class="pl-turn">
      ${btn('prev','‹','',null,'Previous report')}
      <span>${number} <i>/</i> ${count(reports.length)}</span>
      ${btn('next','›','',null,'Next report')}
    </div>
  </header>
  <article class="pl-report" aria-labelledby="pl-subject">
    <div class="pl-identity"><span>${r.archetype} &nbsp; · &nbsp; ${playsFor(r.id).country}</span>
      <h2 id="pl-subject" tabindex="-1">${r.name}</h2>
    </div>
    <div class="pl-picture"><i aria-hidden="true">${number}</i><img alt="" src="${r.portrait}"></div>
    <div class="pl-history"><span>Pressure legs</span> <b>${tally(record,'First attempt')}</b>
      ${record?.best?`<span>Best &nbsp; ${record.best} ${record.best===1?'dart':'darts'}</span>`:''}</div>
    <p class="pl-story">${notes.part}</p>
    <dl class="pl-reads">
      <dt>Strong suit</dt><dd>${notes.love}</dd>
      <dt>Weak spot</dt><dd>${notes.flaw}</dd>
    </dl>
  </article>
  <section class="pl-pressure" aria-label="Pressure leg">
    <div class="pl-tally">
      <div>You <b>${notes.score}</b> <i>v</i> <b>${notes.rival}</b> ${r.short}</div>
      <span>${notes.guestFirst?shortName(r)+' throws first':'You throw first'} · Double out</span>
    </div>
    <p class="pl-plan"><strong>Your move</strong> ${notes.hint}</p>
    ${btn('pressure','Play pressure leg <i>›</i>','pl-go')}
  </section>`;
}

// Load only the selected player. A tap on the artwork or a pause over
// Watch throw previews one gesture, then gives the cover back to the artist.
const spotIcon=`<svg width="42" height="42" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
  <path d="M9 14v-4h5m8 0h5v4m0 8v4h-5m-8 0H9v-4"/><path fill="currentColor" stroke="none" d="M15.5 12.7L23 18l-7.5 5.3Z"/></svg>`;
const shuffle=`<svg width="18" height="18" viewBox="0 0 22 22" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linejoin="round" aria-hidden="true">
  <path d="M2 5h1q4 0 7 6t7 6h3m-4-4 4 4-4 4M2 17h1q3 0 5-3m4-6q2-3 5-3h3m-4-4 4 4-4 4"/></svg>`;
function spotlight(el,portrait,reduce){
  let job=0,warm,cue,timer,anim;
  const ready=()=>el.open&&!document.hidden&&!reduce?.matches&&!document.querySelector('.pl-review');
  function stop(){
    clearTimeout(warm);
    clearTimeout(cue);
    clearTimeout(timer);
    cancelAnimationFrame(anim);
    el.querySelector('.pl-camera.ready')?.classList.remove('ready');
    job++;
  }
  function prepare(rival){
    const host=el.querySelector('.pl-camera'),btn=el.querySelector('.pl-spot'),film=el.querySelector('.pl-film');
    if(!host||!btn)return;
    const current=()=>ready()&&host.isConnected;
    let source;
    function load(){
      if(!current())return;
      if(!source||!host.querySelector('canvas')){
        source=portrait(host,rival,!!rival.signature).catch(()=>null);
        source.then(frame=>{if(!frame&&current())btn.hidden=true;});
      }
      return source;
    }
    async function show(){
      if(!current()||host.classList.contains('ready'))return;
      clearTimeout(cue);
      const request=++job,frame=await load();
      if(job!==request||!frame||!current())return;
      const lens=host.querySelector('canvas');
      const end=rival.id==='sal'?2.25:2.71;
      let start;
      function play(now){
        if(job!==request||!current()||lens?.parentNode!==host||lens.classList.contains('unavailable'))return;
        const progress=start?Math.max(0,Math.min(1,(now-start)/1280)):0;
        const height=Math.max(1,host.clientHeight);
        try{
          frame({t:1.35+(end-1.35)*progress,aspect:host.clientWidth/height,pixelHeight:Math.max(300,2*height),reduced:false});
        }catch{stop();return;}
        host.classList.add('ready');
        start??=performance.now();
        if(progress<1)anim=requestAnimationFrame(play);
        else timer=setTimeout(stop,740);
      }
      play(performance.now());
    }
    const hover=()=>{clearTimeout(cue);if(current())cue=setTimeout(show,145);};
    function cancel(){
      clearTimeout(cue);
      if(!host.classList.contains('ready'))job++;
    }
    btn.addEventListener('click',show);
    film.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover();});
    film.addEventListener('pointerleave',cancel);
    film.addEventListener('focus',()=>{if(film.matches(':focus-visible'))hover();});
    film.addEventListener('blur',cancel);
    warm=setTimeout(load,130);
  }
  el.addEventListener('webglcontextlost',stop,true);
  document.addEventListener('visibilitychange',stop);
  window.addEventListener('pagehide',stop);
  window.addEventListener('blur',stop);
  window.addEventListener('resize',stop);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',stop);
  el.addEventListener('close',()=>{if(!el.open)stop();});
  return {stop,prepare};
}

export function createLounge({mastery,audio,voiceOn,film,launch,portrait,reduce,texture,showDarts}){
  const el=document.getElementById('players-lounge');
  const camera=spotlight(el,portrait,reduce);
  let review,i=0,form='league',game='301',scoring='self',back,scouting=false,pressureBoard=false,hint=false;
  function selectPressure(p,key){
    i=people.indexOf(p);
    hint=false;
    render(key||'leg-'+p.id);
  }
  function render(key=document.activeElement?.dataset.pro){
    camera.stop();
    const rival=people[i],group=groupAt(i),field=divisions[group];
    const book=mastery.data.ledger,record=book.records[rival.id];
    const notes=rivalNotes(rival.id);
    el.style.setProperty('--player',rival.colour||'#'+rival.flightHex.toString(16).padStart(6,'0'));
    el.dataset.index=String(i);
    el.classList.toggle('pl-scouting',scouting);
    el.classList.toggle('press-screen',pressureBoard);
    el.setAttribute('aria-label',pressureBoard?'Pressure legs':scouting?'Scouting report':'Players’ lounge');
    if(pressureBoard){
      el.innerHTML=pressurePage(rival,book.situations,form,scoring,hint);
      const pick=key&&el.querySelector('[data-pro="'+key+'"]');
      (pick||el.querySelector('h1')).focus({preventScroll:true});
      return;
    }
    if(scouting){
      el.innerHTML=scoutingReport(rival,book.situations?.[rival.id],notes);
      el.scrollTop=0;
      const focus=key==='prev'||key==='next'?'[data-pro="'+key+'"]':'#pl-subject';
      el.querySelector(focus).focus({preventScroll:true});
      return;
    }
    const beat=people.filter(r=>book.records[r.id]?.wins).length;
    const [avg,open,checkout]=scoutStats[rival.id][form];
    const comment=callback(book,rival.id)||rival.quote||locals[rival.id][0];
    const advice=rival.strategy||locals[rival.id][1];
    const pace=tempo(rival),nation=playsFor(rival.id);
    const badge=nation?`<abbr title="${nation.country}" aria-label="${nation.country}">${nation.code}</abbr>`:'№ '+count(i+1);
    el.innerHTML=`<header>${btn('back','‹ &nbsp; Back')}<h1>Players’ lounge</h1>
      <select data-pro="group" aria-label="Player groups">${names.map((n,j)=>item(j,n,j===group)).join('')}</select>
      <span class="pl-total">${beat} <i>/</i> ${people.length} <small>beaten</small></span>${btn('draw',shuffle+' Surprise me','pl-random')}</header>
    <section class="pl-feature" aria-live="polite" aria-atomic="true">
      <div class="pl-bio"><span>${badge} &nbsp; / &nbsp; ${rival.archetype}</span>
        <h2>${rival.name.replaceAll('"','')}</h2>
        <b>${partnerDouble(rival.id)} &nbsp; · &nbsp; ${pace<.35?'Quick':pace>.5?'Measured':'Steady'} throw${rival.outfit?.details?.includes('left')?' &nbsp; · &nbsp; Left-handed':''}</b>
        <q>${comment}</q></div>
      <div class="pl-portrait"><i aria-hidden="true">${count(i+1)}</i><img alt="" src="${rival.portrait}"><div class="pl-camera" data-actor="${rival.id}" aria-hidden="true"></div>
        ${mastery.data.stillCamera||!portrait?'':btn('preview',spotIcon,'pl-spot',null,'Watch '+rival.name+' on stage')}
        ${btn('gear',dartIcon+'<span>Darts</span>','pl-gear',null,'Inspect '+rival.name+'’s darts')}</div>
      <div class="pl-advice"><p>${advice}</p>
        <div class="pl-stats">${[[avg,'3-dart avg'],[open,'First visit'],[checkout+'%','Checkouts']].map(([value,label])=>`<div><strong>${value}</strong><span>${label}</span></div>`).join('')}</div>
        <small>Form guide · ${scoutSamples} simulated legs of 501</small></div>
      <div class="pl-setup"><label>Rival form<select data-pro="form">${Object.keys(FORM).map(x=>item(x,x[0].toUpperCase()+x.slice(1),x===form)).join('')}</select></label>
      <label>Single leg<select data-pro="game">${Object.entries(games).map(([g,s])=>item(g,s,g===game)).join('')}</select></label>
      <label>Scoring<select data-pro="scoring">${scoreOptions(scoring)}</select></label>
      ${btn('play','Play friendly <i>›</i>','pl-go')}</div>
      <div class="pl-extras">
        ${btn('film','<svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path fill="currentColor" d="M1 1L13 8L1 15Z"/></svg> <span><span class="pl-film-verb">Watch </span>film · '+reviewVisit(rival.id).from+'</span>','pl-film')}
        ${notes?btn('scout',clipboard+' Scout &amp; play','pl-scout'):''}
      </div>
      <div class="pl-record"><span>Head to head</span> <b>${tally(record,'First meeting')}</b>${record?.checkout?'<span>Best out &nbsp; '+record.checkout+'</span>':''}</div>
    </section>
    <nav aria-label="Player groups">${names.map((n,j)=>btn('set-'+j,n,'',j===group)).join('')}</nav>
    <footer style="--count:${field.length}">${field.map(p=>btn(p.id,`${headshot(p)}<b>${p.short}</b>${book.records[p.id]?.wins?'<span aria-hidden="true">★</span>':''}`, 'pl-card',p.id===rival.id,p.name)).join('')}</footer>`;
    camera.prepare(rival);
    const focus=key&&el.querySelector('[data-pro="'+key+'"]');
    (focus||el.querySelector('.pl-card[aria-pressed="true"]'))?.focus({preventScroll:true});
  }
  function watchFilm(feature=false){
    camera.stop();
    const nine=feature==='nine',wire=feature==='wire',bull=feature==='121';
    const story=nine?decidingLeg(tempo):wire?sameDouble(tempo):bull?comeback(tempo):null;
    if(story){
      story.commentary=mastery.data.commentary||'stadium';
      story.voiceOn=voiceOn?.()!==false;
    }
    const rival=story?.finish.bot||people[i];
    review=openReview(rival,tempo(rival),audio,film,reduce?.matches,texture,({from,away})=>{
      back=null;
      if(el.open)el.close();
      const opponent=story?.players[1-story.finish.who]||rival;
      launch({...friendly(opponent,form,'301',scoring),friendlyGame:game,from,away,filmLeg:true,
        ...(nine?{decidingLeg:true}:wire?{sameDouble:true}:bull?{bullReply:true}:{}),
        round:`You ${from} · ${shortName(opponent)} ${away}`,title:'Finish challenge',
        subtitle:bull?'Take Stan’s place. Mick is waiting on tops. Practice only. Your record stays the same.':
          story?'Take Mick’s place. Finish before Stan. Practice only. Your match record stays the same.':
          'Find your own route. This practice leg leaves your head-to-head record unchanged.'});
    },story);
  }
  function open(id,options={}){
    pressureBoard=options.pressureBoard===true;
    hint=!!options.routeTip;
    if(pressureBoard&&!rivalNotes(id)){
      const book=mastery.data.ledger.situations;
      // The first visit is a familiar single to leave tops. Then offer
      // an unbeaten leg. A walk-on cancellation keeps the exact opponent.
      id=!book.chip?'chip':nextLeg(pressureField,book).id;
    }
    const index=people.findIndex(r=>r.id===id);
    if(index!==-1)i=index;
    form=options.form||mastery.data.rivalForm;
    // Pressure legs use their own start scores. Keep the friendly selector
    // independent, even after resuming a saved pressure leg in a fresh tab.
    const selected=options.situation||options.filmLeg?options.friendlyGame:options.game;
    game=typeof selected==='string'&&Object.hasOwn(games,selected)?selected:'301';
    scoring=options.scoring||'self';
    back=options.back;
    // Cancelling the walk-on returns to this exact report. “All players” from a result opens the roster.
    scouting=!!(!pressureBoard&&options.situation&&!back&&rivalNotes(people[i].id));
    if(options.watchFinish)return watchFilm(options.watchFinish);
    if(!el.open)el.showModal();
    render();
    el.scrollTop=0;
  }
  function leave(){
    if(scouting){scouting=false;render('scout');return;}
    el.close();const fn=back;back=null;fn?.();
  }
  function turnPage(delta){
    const at=(reports.indexOf(people[i])+delta+reports.length)%reports.length;
    i=people.indexOf(reports[at]);
    render();
  }
  el.addEventListener('cancel',e=>{e.preventDefault();leave();});
  el.addEventListener('click',e=>{
    const a=e.target.closest('button')?.dataset.pro;
    if(!a||a==='preview'||a===people[i].id)return;
    if(a==='back')return leave();
    if(a==='gear'){
      camera.stop();
      return showDarts(people[i].id,e.target.closest('button'));
    }
    if(pressureBoard){
      if(a==='copy-leg')return copyLeg(e.target.closest('button'),people[i]);
      if(a==='read'){hint=!hint;return render('read');}
      if(a.startsWith('leg-'))return selectPressure(reports.find(r=>r.id===a.slice(4)));
      if(a.startsWith('heat-')){
        const group=Number(a.slice(5));
        if(heat(people[i])!==group)selectPressure(nextLeg(fieldFor(group),mastery.data.ledger.situations),a);
        return;
      }
    }
    if(a==='scout'){scouting=true;return render();}
    if(a==='next'||a==='prev')return turnPage(a==='next'?1:-1);
    if(a==='film'){
      el.querySelector('.pl-film').focus({preventScroll:true});
      watchFilm();
      return;
    }
    if(a==='play'||a==='pressure'){
      const r=people[i],notes=rivalNotes(r.id);
      const booking=a==='play'?friendly(r,form,game,scoring):{
        ...friendly(r,form,'301',scoring),friendlyGame:game,from:notes.score,away:notes.rival,first:!notes.guestFirst,
        round:`You ${notes.score} · ${shortName(r)} ${notes.rival}`,title:'Pressure leg',situation:true,
        subtitle:pressureBoard&&!hint?notes.task:notes.hint,
        ...(pressureBoard?{pressureBoard:true,routeTip:hint}:{})
      };
      back=null;el.close();
      return launch(booking);
    }
    if(a==='draw'){
      const unplayed=people.filter((r,j)=>j!==i&&!mastery.data.ledger.records[r.id]?.wins);
      const pool=unplayed.length?unplayed:people.filter((r,j)=>j!==i);
      i=people.indexOf(pool[Math.floor(Math.random()*pool.length)]);
      audio.playJukeboxCoinClack();
    }else if(a.startsWith('set-'))i=firstIn(Number(a.slice(4)));
    else i=people.findIndex(r=>r.id===a);
    render();
  });
  el.addEventListener('change',e=>{
    const {dataset:{pro},value}=e.target;
    if(pro==='group'){i=firstIn(Number(value));render();}
    if(pro==='form'){
      form=value;
      if(pressureBoard)return;
      const [avg,open,checkout]=scoutStats[people[i].id][form];
      el.querySelectorAll('.pl-stats strong').forEach((n,j)=>n.textContent=[avg,open,checkout+'%'][j]);
    }
    if(pro==='game')game=value;
    if(pro==='scoring')scoring=value;
  });
  el.addEventListener('keydown',e=>{
    if(e.target.tagName==='SELECT')return;
    if(pressureBoard){
      const columns=getComputedStyle(el.querySelector('.press-field')).gridTemplateColumns.split(' ').length;
      const keys={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns,PageUp:-1,PageDown:1};
      if(!Object.hasOwn(keys,e.key))return;
      const band=e.target.dataset.pro?.startsWith('heat-');
      const card=e.target.classList.contains('press-card');
      if(!e.key.startsWith('Page')&&!band&&!card&&!e.target.matches('h1'))return;
      e.preventDefault();
      const group=heat(people[i]);
      if(e.key.startsWith('Page')||band){
        const next=(group+Math.sign(keys[e.key])+heats.length)%heats.length;
        return selectPressure(nextLeg(fieldFor(next),mastery.data.ledger.situations),band?'heat-'+next:null);
      }
      const field=fieldFor(group),here=card?field.findIndex(r=>r.id===e.target.dataset.pro.slice(4)):field.indexOf(people[i]);
      return selectPressure(field[(here+keys[e.key]+field.length)%field.length]);
    }
    if(!['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.key))return;
    e.preventDefault();
    const delta=e.key==='ArrowLeft'||e.key==='PageUp'?-1:1;
    const page=e.key.startsWith('Page');
    if(scouting){
      const next=firstIn((groupAt(i)+delta+circuits.length)%circuits.length);
      return turnPage(page?next-i:delta);
    }
    i=page?firstIn((groupAt(i)+delta+names.length)%names.length):(i+delta+people.length)%people.length;
    render();
    el.querySelector('.pl-card[aria-pressed="true"]')?.focus({preventScroll:true});
  });
  return {open,get reviewing(){return !!review?.open;}};
}
