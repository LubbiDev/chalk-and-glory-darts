import {headshot} from './portraits.mjs?v=122';
import { practiceQueue, nextTreble } from '../game/practice-book.mjs?v=122';
import { DIFFICULTY_PROFILES } from '../game/config.mjs?v=122';
import { academyScout, scoutStats } from '../game/scouts.mjs?v=122';
import { shortName, sideName, nextPartner } from './bulletin.mjs?v=122';
import { scoringVisit } from './scorer.mjs?v=122';
import { cricketPanel } from './festival.mjs?v=122';
import {phoneHint} from './view-tip.mjs?v=122';
import { eventPage, eventWalk, scoreOptions } from './events.mjs?v=122';
import { nights, newSeason, fixture, decider, suggestForm, callback } from '../game/circuit.mjs?v=122';
import { reviewVisit } from '../game/film.mjs?v=122';
import { openForm } from './form-book.mjs?v=122';
import { average,percent } from '../game/scorecard.mjs?v=122';
import { legReport } from '../game/review.mjs?v=122';
import { BILL, rivalCount, performer, nextAct, cupRecord, scalps } from '../game/exhibition.mjs?v=122';
// A single route through the same ladder, trial and rival selections used by
// the pause menu. Stage locks and progress always come from the save engine.
import { BOT_PROFILES, FORM } from '../bots.mjs?v=122';
import {
  MATCH_CIRCUIT_UNLOCKS, STAGE_STAMPS, bedValue, BOARD_MM, SECTORS, SECTOR_INDEX,
  matchTask, resolveMatchDart, isCheckoutable1Dart, isCheckoutable2Dart, isCheckoutable3Dart, getRealOcheAdvice, isBogeyWatchScore, getBogeyCoverInfo,
  R_INNER_BULL, getNeighborSectors, xyToSectorNumber, R_OUTER_BULL, R_TREBLE_IN, R_TREBLE_OUT, R_DOUBLE_IN, R_DOUBLE_OUT
} from '../engine.mjs?v=122';

export const stations = [
  ['LEVEL_0','Meet the board','Find the numbers, read the rings and finish on a double.'],
  ['LEVEL_1','Doubles','Call the value, pick the double and learn the escape if you hit a single.'],
  ['LEVEL_2','Trebles','Learn one treble, then call two and three in the same bed. Build the total first, then try it from memory.'],
  ['LEVEL_3','Counting','Spot the first pair and add the third dart. Call the visit before the clock runs out.'],
  ['LEVEL_4','301 countdown','Throw three darts, call the total and subtract it from your score.'],
  ['CHALKER_301','First shift','Mark a leg of 301 between Big Dave and Steady Eddie. Call the scores and catch every bust.'],
  ['LEVEL_5','Under 60','Set up a favourite double. Practise the tricky choices on 46, 48 and 50.'],
  ['LEVEL_6','The Golden 44','Build your two-dart finishes in five sets, then recall the routes without a hint.'],
  ['LEVEL_7','High finishes','Find a route from 101 to 170 and recover when a treble slips into the single.'],
  ['LEVEL_8','Board management','Count your darts, avoid impossible finishes and plan for a miss either side of the wire.'],
  ['CHALKER_501','League shift','Mark the Guv’nor against Razor Rita. Call the finish and spot the seven bogey numbers.'],
  ['LEVEL_9','Match Night','Play a friendly at any level. Win Academy matches against the five regulars to earn stars.'],
];
// Keep the invitation with its station. A clean visit can be a checkout or
// a good set-up after a miss. The book has a lifetime count, not a streak.
const practiceCues={
  LEVEL_0:'Check where the point enters the board.',
  LEVEL_1:'Miss inside D16. Now try it on D5.',
  LEVEL_2:'Build up to three trebles in one bed.',
  LEVEL_3:'Call the first pair, then add dart three.',
  LEVEL_4:'Near a ton? Take off 100, then adjust.',
  CHALKER_301:'Mark 301. Spot the busts as you go.',
  LEVEL_5:'On 48, find two safe singles next door.',
  LEVEL_6:'Choose a double. What would leave it?',
  LEVEL_7:'Can 121 still go if you hit the single?',
  LEVEL_8:'On 103, try missing either side.',
  CHALKER_501:'Mark 501. Which scores can’t go in three?',
  LEVEL_9:'Which darts count on a double start?'
};
export function stationPractice(book,id,locked,now=Date.now()){
  const round=book?.rounds?.[id];
  const ready=practiceQueue(book,id,now);
  if(!locked&&!round?.total&&!ready.length)return null;
  let result='Open for practice', cue=practiceCues[id];
  if(round?.total){
    const {n,total,correct,perfect}=round;
    if(['LEVEL_1','LEVEL_5','LEVEL_7','LEVEL_8'].includes(id)){
      if(!perfect)result=n+(n===1?' visit played':' visits played');
      else result=n===1?'Clean visit, no hints':perfect+'/'+n+' clean visits';
    }else{
      const first=['LEVEL_2','LEVEL_3','LEVEL_6'].includes(id);
      result=correct+'/'+total+(first?' unaided first calls':' correct last round');
      if(correct===total&&perfect>1)result=correct+'/'+total+' · '+perfect+' clean rounds';
    }
  }
  if(id==='LEVEL_2'){
    if(ready.length)cue=ready.length===1?'Three T'+ready[0]+'s again. What’s the total?':
      ready.length+' to revisit. Start with three T'+ready[0]+'s.';
    else if(round?.total){
      const {target,cold}=nextTreble(book,now);
      cue=cold?'Try calling a whole visit from memory.':'Next, build a visit from T'+target+'.';
    }
  }
  if(id==='LEVEL_6'&&ready.length){
    cue=ready.length===1?ready[0]+' again. Can you finish it in two?':
      ready.length>5?ready.length+' to revisit. Play five with Kev.':
      ready.length+' finishes to revisit in Kev’s round.';
  }
  return {result,cue};
}

const groups = ['Board basics','On the chalk','Finishing','League nights'];
const games = {'301':'301','301di':'301 Double In','501':'501'};
const btn = (id, text, cls='', active=null) => '<button type="button" data-club="'+id+'" class="'+cls+'"'+(active===null?'':' aria-pressed="'+active+'"')+'>'+text+'</button>';
const level = id => id.startsWith('LEVEL_') ? 'Level '+id.slice(-1) : id === 'CHALKER_301' ? 'Chalker I' : 'Chalker II';
const shield = '<svg viewBox="0 0 56 50" fill="currentColor" aria-hidden="true"><path d="M28 3 50 10V23Q48 37 28 47Q8 37 6 23V10Z" stroke="currentColor" fill="none" stroke-width="1.5"/><use href="#club-dart"/><use href="#club-dart" transform="translate(56) scale(-1 1)"/></svg>';
const lock = '<svg class="cl-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-label="Locked"><rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></svg>';
const seriesLabel = fmt => fmt === 'bo3' ? 'Best of 3' : 'Single leg';
const mark = n => '<span class="cl-stars" aria-label="'+n+' of 3 stars">'+('★'.repeat(n))+'<i>'+('★'.repeat(3-n))+'</i></span>';
const portraits = Object.values(BOT_PROFILES).sort((a,b)=>a.ladderOrder-b.ladderOrder);
const ground = (g,r) => r === 'pub_shark' ? 'Ally Pally' : (g === '301di' || ['nervy_nigel','treble_hunter'].includes(r)) ? 'County League' : 'East End';
export const rooms={career:'Darts Academy',match:'Match Night',season:'World Tour',events:'Club Nights',show:'Showtime',play:'Last Orders'};
function head(mode,mastery) {
  const xp=Number(mastery.data.xp)||0;
  const home=document.body.classList.contains('in-lobby');
  const tabs=Object.entries(rooms);
  const label=home?'Home':'Back';
  const menu=home?`<nav aria-label="Choose a game">${tabs.map(([id,name])=>btn(id==='play'?'lastOrders':id,name,'',mode===id)).join('')}</nav>
    <label class="cl-switch">${rooms[mode]} <b>⌄</b>
      <select id="cl-games" aria-label="Choose a game">${tabs.map(([id,name])=>`<option value="${id}" ${mode===id?'selected':''}>${name}</option>`).join('')}</select></label>`:`<span class="cl-here">${rooms[mode]}</span>`;
  return `<header class="cl-top">${btn('back','‹ <span>'+label+'</span>','cl-back')}${menu}
    <div class="cl-profile">${shield}<div><small>${xp.toLocaleString('en-GB')} XP · ${mastery.totalStars()} ★</small><strong>${mastery.getRank().cur.title}</strong></div></div></header>`;
}
// Keep a local choice across a trip back to Home. A shared link, the
// Academy and a saved scorecard keep their own opponents.
const locals=new WeakMap();
export const homeRival=mastery=>locals.get(mastery)||BOT_PROFILES.big_dave;

export function createClub({mastery,audio,academy,guide,launch,entrance,players,startNew,miniGame}) {
  const screen = document.getElementById('club-screen');
  let category='night', night=nights[0].id, details;
  let page, index, guest, rival, game, format, scoring, preferStars, begin, venue, free, returnTo;
  const choose = (at) => {
    index = (at+stations.length)%stations.length;
    render();
  };
  function render() {
    const focus = document.activeElement?.dataset.club;
    const changed=!screen.open||page!==screen.dataset.page;
    screen.toggleAttribute('data-arriving',changed);
    screen.dataset.page = page;
    screen.dataset.competition=category;
    screen.dataset.house=details?.arena?'arena':'pub';
    screen.toggleAttribute('data-special',page==='show'||(page==='walk'&&!!performer(rival)));
    screen.innerHTML = page==='walk' ? walk() :
      head(page,mastery) + (page==='career'?career():page==='show'?showtime():page==='events'?eventPage(mastery.data,category,night):match());
    if (!screen.open) screen.showModal();
    if(page==='walk'){
      screen.querySelector('.walk-poster .cl-act').insertAdjacentHTML('afterend',phoneHint('walk'));
      if(details.offer){
        const row=screen.querySelector('.walk-poster .cl-act');
        row.classList.add('walk-lesson');
        row.querySelector('[data-club=cancelEvent]').insertAdjacentHTML('beforebegin',
          btn('warmup','How to throw','cl-outline'));
        if(details.offer==='oche'){
          const back=row.querySelector('[data-club=cancelEvent]');
          const visit=btn('visit','Warm up · 3 darts','cl-outline');
          row.classList.add('walk-ready');
          row.querySelector('[data-club=throw]').insertAdjacentHTML('afterend',visit);
          if(row.querySelector('[data-club=rules]')){
            // Match Night has a separate match guide. Keep navigation
            // outside the play controls so all four choices stay visible.
            back.className='walk-back';
            back.textContent='Back ×';
            screen.append(back);
          }
        }
      }
      const rv=performer(rival)||BOT_PROFILES[rival];
      screen.insertAdjacentHTML('afterbegin','<figure class="walk-on" aria-hidden="true"><img alt="" src="'+rv.portrait+'"><figcaption><b></b><span></span></figcaption></figure>');
      entrance?.(screen.querySelector('.walk-on'),rv);
    }
    if (changed)screen.scrollTop=0;
    const same = focus && screen.querySelector('[data-club="'+focus+'"]');
    (same || screen.querySelector('.cl-go'))?.focus({preventScroll:true});
  }
  function career() {
    const [id,name,desc] = stations[index], chapter = Math.floor(index/3);
    const stars = mastery.getStars(id), locked = !mastery.isStageUnlocked(id);
    const task = mastery.getStageLockInfo(id);
    const stamps = STAGE_STAMPS[id];
    const pips = mastery.getPips(id);
    const progress = mastery.isStagePlaced(id) ? 'Placed' : stars ? 'Cleared' : id.startsWith('CHALKER') ? 'One leg' : id==='LEVEL_9'?'Five rivals':
      stamps ? mastery.getStageStampProgress(id).stampsEarned+' / '+stamps.length+' stamps' : pips===8?'Trial ready':pips+' / 8 pips';
    const matchIntro=locked&&id==='LEVEL_9';
    const gameLabel=miniGame?.label(id);
    const practice=gameLabel&&stationPractice(mastery.data.practiceBook,id,locked);
    const hasPro=chapter===3&&mastery.isChallengeUnlocked('pro_ev');
    const other=hasPro?['masterclass','Pro EV drill']:['test','Skill check'];
    const helper=gameLabel?btn(other[0],other[1]+' ›','cl-guide cl-secondary'):'';
    const warm=gameLabel?'<button type="button" data-club="mini" class="cl-outline cl-mini"'+
      (practice?' aria-describedby="cl-result cl-cue"':'')+'>'+gameLabel+'</button>':btn(...other,'cl-outline');
    const label = matchIntro ? 'Play friendly' : locked ? 'View '+level(task.prereqStageId) : id==='LEVEL_9' ? 'Choose rival' :
      id.startsWith('CHALKER')?'Start shift':(stars?'Play again':pips?'Continue':'Play '+level(id));
    return '<section class="cl-hero"><div class="cl-caption">Chapter 0'+(chapter+1)+' &nbsp; / &nbsp; '+groups[chapter]+'</div>'+
      '<h1>'+name+'</h1>'+(practice?
        '<p class="cl-practice"><strong>'+gameLabel+' · <span id="cl-result">'+practice.result+'</span></strong> '+
        '<span id="cl-cue">'+practice.cue+'</span></p>':'<p>'+desc+'</p>')+
      '<div class="cl-detail'+(gameLabel?' has-mini':'')+'">'+(matchIntro ? btn('prerequisite','★ Stars from Level 4 ›','cl-requirement'):locked ? lock+' '+task.reason:mark(stars)+' <span>'+progress+'</span>')+'<span class="cl-helps">'+btn('guide','How to play ›','cl-guide')+helper+'</span></div>'+
      '<div class="cl-act">'+btn('start',label+' <b>›</b>','cl-go')+warm+btn('practice','My practice','cl-outline')+'</div></section>'+
      '<section class="cl-ladder"><div class="cl-rail">'+groups.map((name,i)=>btn('chapter'+i,'<em>0'+(i+1)+'</em> '+name,'',chapter===i)).join('')+'</div>'+
      '<div class="cl-pass">'+stations.slice(chapter*3,chapter*3+3).map(([sid,n],i)=>{
        const open = mastery.isStageUnlocked(sid);
        return btn('station'+(chapter*3+i),'<small>'+level(sid)+'</small><strong>'+n+'</strong>'+(open?mark(mastery.getStars(sid)):sid==='LEVEL_9'?'<span class="cl-open">Friendly</span>':lock),'',index===chapter*3+i);
      }).join('')+'</div></section>';
  }
  function restricted() {
    return !mastery.isMatchGameUnlocked(game) || !mastery.isRivalUnlocked(rival) || !mastery.isStageUnlocked('LEVEL_9');
  }
  function match() {
    const r = BOT_PROFILES[rival], gated=restricted(), stars=preferStars&&!gated;
    if(document.body.classList.contains('in-lobby'))locals.set(mastery,r);
    const stats=stars?mastery.getRivalStats(rival):mastery.data.ledger.records[rival]||{};
    const unlock = Math.max(+MATCH_CIRCUIT_UNLOCKS.games[game].unlockStage.slice(-1),+MATCH_CIRCUIT_UNLOCKS.rivals[rival].unlockStage.slice(-1));
    const form=mastery.data.rivalForm;
    const [avg]=stars?academyScout(rival,form):scoutStats[rival][form];
    const options=Object.keys(FORM).map(id=>'<option value="'+id+'"'+(id===form?' selected':'')+'>'+id[0].toUpperCase()+id.slice(1)+'</option>').join('');
    const advice=suggestForm(mastery.data.ledger,form);
    const notice = gated ? 'Play now. Pass Level '+unlock+' to earn Academy stars.' :
      free ? btn('reset','Turn off Free Roam','cl-requirement') : stars?'Call your visit and subtract your score.':'Counts towards your head-to-head record.';
    const scoringField=stars?'<b class="cl-count">★ &nbsp; Academy scoring</b>':
      '<label>Scoring <select id="friendly-scoring">'+scoreOptions(scoring)+'</select></label>';
    return '<section class="cl-bill"><div class="cl-poster"><div class="cl-slash"></div><img src="'+r.portrait+'" alt="" /><span>'+r.short+'</span></div>'+
      '<div class="cl-config"><div class="cl-caption">'+r.archetype+' &nbsp; / &nbsp; '+(avg+' est. avg')+' &nbsp; / &nbsp; '+(Number(stats.wins)||0)+'W &nbsp; '+(Number(stats.losses)||0)+'L</div><h1>'+r.name.replaceAll('"','')+'</h1>'+
      '<div class="cl-form"><label>Rival form <select id="rival-form" aria-label="Rival form, easiest to hardest">'+options+'</select></label>'+scoringField+'</div>'+
      '<div class="cl-choices" role="group" aria-label="Game">'+['301','301di','501'].map(g=>btn('game'+g,games[g],'',game===g)).join('')+'</div>'+
      '<div class="cl-choices" role="group" aria-label="Length">'+['single','bo3'].map(f=>btn('legs'+f,seriesLabel(f),'',format===f)).join('')+'</div>'+
      '<p class="cl-note"><span>'+(advice?`Try ${advice.form} form. `:'')+notice+'</span>'+(gated?'':btn('switchMode',stars?'Switch to friendly':'Play for stars','cl-guide'))+'</p>'+
      '<div class="cl-act">'+btn('play', (stars?'Play for stars':'Play friendly')+' <b>›</b>','cl-go')+btn('directory','All '+rivalCount+' players','cl-outline')+'</div></div></section>'+
      '<nav aria-label="Rivals" class="cl-roster">'+portraits.map(x=>btn('rival'+x.id,headshot(x)+' <strong>'+x.short+'</strong>'+(mastery.isRivalUnlocked(x.id)?'<i aria-label="Academy unlocked">★</i>':''),'',x.id===rival)).join('')+'</nav>';
  }
  function showtime(){
    const data=mastery.data, r=performer(guest), scores=cupRecord(data,r.id), count=scalps(data);
    screen.style.setProperty('--billing',r.colour);
    const out=reviewVisit(r.id).from;
    const film=btn('watchFinish','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5 19 12 8 19Z"/></svg> <span>Watch film <small>'+out+' finish</small></span>','act-film');
    const nine=btn('watchNine','<strong>9</strong> <span>Perfect leg<small>Watch &amp; play</small></span>','act-film act-nine');
    const wire=btn('watchWire','<strong>16</strong> <span>Same double<small>Watch &amp; play</small></span>','act-film act-wire');
    return '<section class="billboard"><div class="act-print"><img src="'+r.portrait+'" alt=""><div class="act-films" role="group" aria-label="Watch a film">'+nine+wire+film+'</div></div>'+
      '<div class="act-copy"><div class="cl-caption">Showtime &nbsp; / &nbsp; '+(count===8?'Cup champion':'Exhibition Cup · '+count+' of 8 beaten')+'</div>'+
      '<h1>'+r.name+'</h1><div class="act-id">'+r.tier+' &nbsp; / &nbsp; '+scores.wins+'W · '+scores.losses+'L'+(scores.best?' &nbsp; / &nbsp; Best '+scores.best+' darts':'')+'</div>'+
      '<blockquote>“'+(callback(data.ledger,r.id)||r.quote)+'”</blockquote><p>'+r.strategy+'</p>'+
      '<div class="cl-act">'+btn('exhibit','Cup<span> leg</span> · 301 <b>›</b>','cl-go')+btn('pressure','Pressure legs','cl-outline')+btn('directory','All '+rivalCount+' players','cl-outline')+'</div></div></section>'+
      '<nav class="bill-list" aria-label="Choose exhibition opponent">'+BILL.map(x=>btn('guest'+x.id,
      headshot(x)+'<b>'+x.short+'</b>'+(cupRecord(data,x.id).wins?'<i aria-label="Beaten">★</i>':''),'',guest===x.id)).join('')+'</nav>';
  }
  function walk() {
    const r = performer(rival)||BOT_PROFILES[rival];
    if(details.event)return eventWalk(details.event,r,mastery.data.ledger,venue,DIFFICULTY_PROFILES[mastery.data.difficulty]?.short||'Adaptive',mastery.data.tourCalls);
    const mode=r.signature?'Showtime &nbsp; / &nbsp; Exhibition Cup &nbsp; / &nbsp; Act 0'+r.number:
      'Match Night &nbsp; / &nbsp; '+(venue||ground(game,rival));
    const match=r.signature?'301 &nbsp; / &nbsp; One leg':games[game]+' &nbsp; / &nbsp; '+seriesLabel(format);
    return '<section class="walk-poster"><div class="cl-caption">'+mode+'</div>'+
      '<h2>You <i>v</i> '+r.name+'</h2><strong>'+match+' &nbsp; / &nbsp; Double out</strong>'+
      '<p>'+(game==='301di'?'Open on a double or bull. ':'')+'Call your visit, then subtract it. Finish on a double or bull. Watch '+r.short+'’s darts in case you’re asked to mark.</p>'+
      '<div class="cl-act">'+btn('throw','Throw first <b>›</b>','cl-go')+btn('rules','Match guide','cl-outline')+btn('cancelEvent','Back','cl-outline')+'</div>'+
      '<small>Timing · '+(DIFFICULTY_PROFILES[mastery.data.difficulty]?.short||'Adaptive')+' &nbsp; / &nbsp; '+(r.signature?'Cup form':mastery.data.rivalForm+' form')+' &nbsp; / &nbsp; Favourite double · '+(r.favDouble||'D20')+'</small></section>';
  }
  function act(id) {
    if (page === 'walk') {
      audio.stopEntrance?.();
      if(id==='cancelEvent'){
        screen.close();begin=null;
        launch(null,{back:details.event||{kind:performer(rival)?'show':'match',rival,game,format}});
        return;
      }
      if (id!=='throw' && id!=='rules' && !(id==='warmup'&&details.offer) && !(id==='visit'&&details.offer==='oche')) return;
      startNew(details.event,performer(rival)?.id,()=>{
        if(!begin||page!=='walk')return;
        // Back leaves the last completed selection alone.
        const drills=screen.querySelectorAll('[data-tour-call]');
        if(drills.length){
          for(const el of drills)mastery.data.tourCalls[el.dataset.tourCall]=el.checked;
          mastery.save();
        }
        screen.close();
        const fn = begin;
        begin = null;
        fn(id==='rules',id==='warmup',id==='visit');
      });
      return;
    }
    if (id==='back') { screen.close(); returnTo?.(); return; }
    if (id!=='play'&&(Object.hasOwn(rooms,id)||id==='lastOrders')){
      if(id==='lastOrders')id='play';
      if(id===page)return;
      screen.close();
      document.querySelector('.tour-tiles [data-room="'+id+'"]').click();
      return;
    }
    if(id.startsWith('competition-')) category=id.slice(12);
    if(id.startsWith('night-')) night=id.slice(6);
    if (id==='newSeason' && ['cup','league'].includes(category) && !fixture(mastery.data.ledger[category])) {
      mastery.data.ledger[category]=newSeason(category,mastery.data.rivalForm);
      mastery.save();
    }
    if (id==='playNight' || id==='playRound'){
      const event=id==='playNight'?decider(night):fixture(mastery.data.ledger[category]);
      if(event){screen.close();launch('LEVEL_9',{event});}
      return;
    }
    if(id==='pressure'){
      players(null,mastery.data.rivalForm,{pressureBoard:true});
      return;
    }
    if(id==='watchNine'||id==='watchWire'){
      players('flash',mastery.data.rivalForm,{watchFinish:id==='watchNine'?'nine':'wire',scoring});
      return;
    }
    if(id==='watchFinish'){
      players(guest,mastery.data.rivalForm,{watchFinish:true,scoring});
      return;
    }
    if(id==='directory'){
      if(page==='match')players(rival,mastery.data.rivalForm,{game,scoring});
      else players(guest);
      return;
    }
    if (id.startsWith('guest')) guest=id.slice(5);
    if(id==='exhibit'){screen.close();launch('LEVEL_9',{show:guest});return;}
    if (id.startsWith('chapter')) index=Number(id.slice(7))*3;
    if (id.startsWith('station')) index=Number(id.slice(7));
    if (id.startsWith('game')) game=id.slice(4);
    if (id.startsWith('legs')) format=id.slice(4);
    if (id.startsWith('rival')) rival=id.slice(5);
    if (id==='switchMode') preferStars=!preferStars;
    if (id==='reset') { mastery.setCareerMode('progressive'); free=false; }
    if (id==='guide') return guide.show(stations[index][0]);
    if (id==='start'||id==='prerequisite') {
      const sid=stations[index][0], info=mastery.getStageLockInfo(sid);
      if (info.locked&&(sid!=='LEVEL_9'||id==='prerequisite')) return choose(stations.findIndex(s=>s[0]===info.prereqStageId));
      if (sid==='LEVEL_9') {page='match';preferStars=!info.locked;}
      else { screen.close(); launch(sid); return; }
    }
    if (id==='masterclass' && mastery.isChallengeUnlocked('pro_ev')) {
      screen.close();
      launch(null,{masterclass:true});
      return;
    }
    if (id==='mini') {
      const stage=stations[index][0];
      // Go straight to the question before the chart can give it away.
      const due=stage==='LEVEL_6'&&practiceQueue(mastery.data.practiceBook,stage).length;
      return miniGame?.open(stage,()=>{
        if(!screen.open||page!=='career'||stations[index][0]!==stage)return;
        render();screen.querySelector('[data-club="mini"]')?.focus({preventScroll:true});
      },due?{view:'play'}:{});
    }
    if (id==='practice') {
      const focus=Object.values(mastery.data.notebook).some(row=>row.missed || row.due?.at<=Date.now());
      academy.show(focus?undefined:index<4?'visit':index<6?'leave':index<11?'finish':undefined);
      return;
    }
    if (id==='test') { screen.close(); launch('CALIBRATION'); return; }
    if (id==='play') {
      screen.close();
      launch('LEVEL_9',{game,rival,format,scoring,friendly:!preferStars||restricted()});
      return;
    }
    render();
  }
  screen.addEventListener('change',e=>{
    if(e.target.id==='cl-games'){act(e.target.value==='play'?'lastOrders':e.target.value);return;}
    if(e.target.id==='friendly-scoring'){scoring=e.target.value;preferStars=false;return;}
    if(e.target.id!=='rival-form'||!Object.hasOwn(FORM,e.target.value))return;
    mastery.data.rivalForm=e.target.value;
    mastery.save();render();
    screen.querySelector('#rival-form').focus({preventScroll:true});
  });
  screen.addEventListener('click',e=>{const b=e.target.closest('[data-club]');if (b) act(b.dataset.club);});
  screen.addEventListener('cancel',e=>{e.preventDefault();act(page==='walk'?'cancelEvent':'back');});
  screen.addEventListener('keydown',e=>{
    if (e.target.tagName==='SELECT'||!['ArrowRight','ArrowLeft'].includes(e.key)) return;
    const row=e.target.closest('.cl-act,.cl-top nav,.cl-choices,.cl-rail,.ev-tabs');
    if(row){
      e.preventDefault();
      const buttons=[...row.querySelectorAll('button')];
      const at=buttons.indexOf(e.target);
      buttons[(at+buttons.length+(e.key==='ArrowRight'?1:-1))%buttons.length]?.focus();
      return;
    }
    if(page==='walk')return;
    e.preventDefault();
    const step = e.key==='ArrowRight'?1:-1;
    if(page==='career') choose(index+step);
    else if(page==='events'){
      if(category==='night')night=nights[(nights.findIndex(n=>n.id===night)+nights.length+step)%nights.length].id;
      else category=category==='cup'?'league':'cup';
      render();
    }
    else if(page==='show'){guest=BILL[(BILL.findIndex(p=>p.id===guest)+BILL.length+step)%BILL.length].id;render();}
    else { rival=portraits[(portraits.findIndex(r=>r.id===rival)+5+step)%5].id; render(); }
    const choice=screen.querySelector('.cl-pass button[aria-pressed=true],.ev-picks button[aria-pressed=true],.bill-list button[aria-pressed=true],.cl-roster button[aria-pressed=true]');
    (choice||screen.querySelector('.cl-go'))?.focus({preventScroll:true});
  });
  return {
    get open(){return screen.open;},
    // A shared link is a spectator entrance. Existing matches, settings
    // and standings stay intact. Close the film to return to its playbill.
    pressure(id){
      if(!performer(id)||screen.open)return;
      this.show('show',mastery.data.lastStage);
      screen.querySelector('[data-club=pressure]')?.focus({preventScroll:true});
      players(id,mastery.data.rivalForm,{pressureBoard:true,scoring});
    },
    watch(id){
      const feature=id==='nine'||id==='wire'?id:null;
      if(feature)id='flash';
      if(!reviewVisit(id)||screen.open)return;
      const onBill=BILL.some(r=>r.id===id);
      this.show('show',mastery.data.lastStage,onBill?{act:id}:undefined);
      const door=screen.querySelector(feature==='nine'?'[data-club=watchNine]':feature==='wire'?'[data-club=watchWire]':onBill?'[data-club=watchFinish]':'[data-club=directory]');
      door?.focus({preventScroll:true});
      players(id,mastery.data.rivalForm,{watchFinish:feature||true,scoring});
    },
    show(mode, current, config) {
      page=mode;
      category=config?.event?.kind||'night';
      if(category==='night')night=config?.event?.id||nights[0].id;
      guest=config?.act || nextAct(mastery.data)?.id || BILL[0].id;
      returnTo=config?.onBack;
      free=mastery.isFreeRoam();
      index=Math.max(0,stations.findIndex(s=>s[0]===current && (config?.preview||mastery.isStageUnlocked(s[0]))));
      game=config?.game || '301';
      rival=config?.rival || (mode==='match'?homeRival(mastery).id:'big_dave');
      format=config?.format || 'single';
      scoring=config?.scoring||'self';
      preferStars=!config?.friendly&&!restricted();
      render();
    },
    intro(config,fn) {
      page='walk';details=config;
      ({rival,game,format,venue}=config);
      begin=fn;
      audio.playJukeboxCoinClack();
      render();
    }
  };
}

const outBed=n=>n===50?'the bull':'D'+n/2;

const selectable=/^(?:[SDT](?:[1-9]|1[0-9]|20)|25|BULL)$/;

// This is a prediction about the player's *chosen bed*. Keep the score
// numeric as well as naming the resulting double. An ordinary zero and
// a leave of one both lose the visit.
function chosenOut(score,darts,bed,prize){
  const {newScore:left,bust,doubledOut}=resolveMatchDart(score,bed);
  const prefix=darts===1?'Last dart. ':darts===2?'Two darts. ':'Three darts. ';
  const name=bed==='BULL'?'Bull':bed;
  if(doubledOut)return prefix+name+' wins the '+prize+'.';
  if(bust){
    const n=score-bedValue(bed);
    const why=n===1?'Leaves 1.':n===0?'Finish on a double.':
      isCheckoutable1Dart(score)?outBed(score)+' wins the '+prize+'.':'Too many points.';
    return name+' busts. '+why;
  }
  const stays=isCheckoutable1Dart(left);
  const line=prefix+name+' leaves '+left+(stays?' ('+outBed(left)+')':'');
  if(darts===1)return line+' next visit.';
  if(stays)return line+' for the '+prize+'.';
  if(darts===2||!isCheckoutable2Dart(left))return line+'. No finish this visit.';
  return line+'. Two darts to finish.';
}

// The prompt is about the dart still in hand. Only offer an example
// on a public score. The bridge and the marking pad own their own tasks.
export function throwPrompt(score,darts,opened,auto,fav,recovery=false,prize='leg',screened=null){
  const choice=screened?.selected;
  if(opened && fav && score>=2 && score<=110 && [1,2,3].includes(darts) && selectable.test(choice)){
    return chosenOut(score,darts,choice,prize);
  }
  if(opened&&fav&&score===50&&prize!=='leg'){
    return darts===1?'Last dart. The bull wins the '+prize+'.':'Bull wins the '+prize+'. Or set up a double.';
  }
  if(opened&&fav&&score>=2&&score<=189&&score!==50){
    if(isCheckoutable1Dart(score))
      return (darts===1?'Last dart. ':darts+' darts left. ')+outBed(score)+' wins the '+prize+'.';
    // If the player has chosen a different setup, teach that decision.
    // Above 110 neither one nor two darts can win. All examples are
    // conditional on a hit, with no chalk answers or early landings.
    const selected=screened?.selected;
    if(score>110 && (darts===1||darts===2) && selectable.test(selected) &&
        !(selected==='T20' && screened.twenty)){
      const other=selected==='BULL'?'25':selected==='25'?'BULL':
        selected.startsWith('S')?'T'+selected.slice(1):'S'+selected.slice(1);
      const leave=score-bedValue(selected),fallback=score-bedValue(other);
      const warning=n=>darts===1 && n<=170 && !isCheckoutable3Dart(n)?' (bogey)':'';
      const start=darts===1?'Last dart. ':'Two darts. ';
      return start+selected+' leaves '+leave+warning(leave)+'. '+other+' leaves '+fallback+warning(fallback)+'.';
    }
    if(darts===1&&isBogeyWatchScore(score)){
      const {single,targetLeave,bogeyIfS20}=getBogeyCoverInfo(score);
      return 'Last dart. '+single+' leaves '+targetLeave+'. Avoid S20, which leaves '+bogeyIfS20+'.';
    }
    if((score>110&&darts===1)||(darts===2&&!isCheckoutable2Dart(score))){
      const [bed]=getRealOcheAdvice(score,darts,fav).route;
      if(bed?.startsWith('T')){
        // Do not recommend the very bed the player's current stance
        // cannot see. Preserve the setup if switching would cost a dart.
        if(bed==='T20'&&screened?.twenty){
          const n=darts===1?'Last dart. ':'Two darts. ';
          if(screened.cover)return n+'T19 leaves '+(score-57)+'. S19 leaves '+(score-19)+'.';
          return n+'Move for T20 to leave '+(score-60)+'.';
        }
        const single='S'+bed.slice(1);
        return (darts===1?'Last dart. ':'Two darts. No finish. ')+bed+' leaves '+(score-bedValue(bed))+
          '. '+single+' leaves '+(score-bedValue(single))+'.';
      }
    }
    if(recovery&&darts===2&&isCheckoutable2Dart(score)){
      const [bed]=getRealOcheAdvice(score,2,fav).route;
      const after=score-bedValue(bed);
      if(isCheckoutable1Dart(after))return 'Two darts. '+bed+' leaves '+outBed(after)+' for the '+prize+'.';
    }
    if(darts===1){
      const [bed]=getRealOcheAdvice(score,1,fav).route;
      const after=score-bedValue(bed);
      return 'Last dart. '+bed+' leaves '+(isCheckoutable1Dart(after)?outBed(after):after)+' next visit.';
    }
  }
  return matchTask(score,darts,opened,auto);
}

// Kev is reviewing a choice that has already happened. The landing,
// including a lucky escape, belongs to the score strip.
export function routeReview(note,shot,fav){
  if(!shot||note?.grade!=='bad')return note;
  const {from,aim,left}=shot;
  const intended=from-bedValue(aim);
  const why=intended<0?aim+' is '+(-intended)+' too many':
    intended===0?aim+' hits zero without a double':intended===1?aim+' leaves one':aim+' leaves '+intended;
  const escape=intended<2&&!shot.bust&&!shot.won&&shot.hit!==aim;
  const start=(escape?'Lucky miss! ':'')+'On '+from+', '+why+'. ';
  if(isCheckoutable1Dart(from))
    return {...note,msg:start+(from===50?'The bull':outBed(from))+' would’ve won.'};
  if(left===1&&isBogeyWatchScore(from)){
    const {single,targetLeave}=getBogeyCoverInfo(from);
    if(aim!==single)return {...note,msg:start+single+' would’ve left '+targetLeave+'.'};
  }
  if(from<=170){
    const {route,category}=getRealOcheAdvice(from,left,fav);
    if(category.startsWith('checkout'))return {...note,msg:start+route.join(' → ')+' was on.'};
    const leave=from-bedValue(route[0]);
    if(isCheckoutable1Dart(leave))return {...note,msg:start+route[0]+' would’ve left '+outBed(leave)+'.'};
  }
  return note;
}

// Automatic friendlies count every dart. In a teaching leg only reveal a
// live finish when the prompt would show it. Never solve a chalk call.
export function matchView(ch, m, rival, format) {
  const auto=m.event?.kind==='friendly'&&m.event.scoring==='auto';
  const turn = !!ch.onOche && !['oche_prep','mark_rival'].includes(ch.phase);
  const marking = !auto&&ch.phase==='mark_rival';
  const away = (turn&&!ch.teamMate) || marking;
  const visible=auto?Number.isFinite(ch.liveRem):!ch.noPeekFdi&&ch.liveRem<=189&&ch.darts.length<3;
  const score = ch.phase==='throw' && !away && visible && !ch.bust
    ? ch.liveRem : m.playerScore;
  // A recovery question starts immediately before the miss. Keep the
  // answer off the score strip until the player has supplied it.
  const recovery=ch.phase==='miss_check'&&Number.isInteger(ch.missPromptFrom);
  const home = m.finished ? m.playerScore : recovery ? ch.missPromptFrom : score;
  const pending = turn && ch.onOche.length < ch.rivalCount && !m.finished;
  // Two honest captions for the same public tray. If you count the
  // visit, the old number is where it started. Otherwise the current
  // remainder advances on impact, including misses before doubling in.
  const counting=!m.finished&&((!ch.rivalMarked&&marking)||
    (turn&&!ch.teamMate&&ch.countAway&&ch.onOche.length>0));
  const awayScore=counting?ch.rivalFrom:pending?(ch.awayLive??ch.rivalFrom):m.rivalScore;
  const shots = marking ? ch.rivalVisitDarts : turn ? ch.onOche : ch.darts;
  const leg = (m.event?.kind!=='friendly'&&m.event?.round) || (format==='bo3' ? 'Leg '+m.legNum+' · '+m.legsYou+'–'+m.legsRival : 'Single leg');
  const ask = { chalk_visit:'Call your visit',chalk_rem:'Call what’s left',mark_rival:'Mark '+rival.short,miss_check:'Recalculate',oche_prep:'Your next visit' };
  // The saved reply keeps the previous question alive until the next visit.
  // As soon as the rival steps up, the tray belongs to that thrower.
  const status = m.finished ? 'Leg complete' : turn ? (ch.actor||rival.short)+' throws' :
    marking ? (ch.rivalMarked ? 'Visit marked' : ask.mark_rival) :
    ch.replySaved&&ch.phase==='chalk_rem' ? 'Visit marked' : ch.phase==='oche_prep' ? 'Plan your visit' : ch.bust ? 'Bust' :
    ch.replySaved&&ch.phase==='throw' ? 'Visit complete' : (!auto&&ask[ch.phase]) ||
    (!auto&&ch.noPeekFdi?'No peek':m.doubleIn&&!m.playerIsIn?'Double in':home===50 || (home<=40 && home%2===0) ? 'Double out' : 'Visit '+m.visitNum);
  if(m.festival){
    const label=m.festival.kind==='quad'?'Quadruples':'Cricket';
    const action=m.finished?'Complete':turn?status:ch.phase==='festival_count'?'Call points':'Visit '+m.visitNum;
    return {home:m.playerScore,awayScore,shots,leg:label,status:action,away};
  }
  return { home, awayScore, shots, leg, status, away, counting:!!counting };
}
// Keep the context for the whole match when the points reset. In a
// multi-format tie the second column is games, even during Cricket.
export function seriesScore(match,format){
  const q=match.event;
  const rule=q?.rule;
  const sets=rule?.sets>1;
  const legs=rule?.legs>1||format==='bo3';
  const columns=[];
  if(sets)columns.push({title:'Sets',score:q.sets});
  if(legs)columns.push({title:rule?.multi?'Games':'Legs',score:q?.legs||[match.legsYou,match.legsRival]});
  const goal=rule?.clear?'First to 3 · Two clear':sets?'First to '+rule.sets+' sets':
    legs?'First to '+(rule?.legs||2)+(rule?.multi?' games':' legs'):
    match.festival?.kind==='quad'?'Three visits':match.festival?'Close all · At least level':
    match.doubleIn?'Double in & out':'Double out';
  return {columns,goal};
}
const scorePanel = globalThis.document?.getElementById('tv-score');
const report = globalThis.document?.getElementById('tv-results');
let lastFrame = '';
export function updateBroadcast(state, rival) {
  const ch = state.challenge;
  // Festival shots are recorded at launch. Keep the old marks and score
  // on the TV panel until the dart actually reaches the board.
  if(ch?.festivalInFlight)return;
  const visible = ch && !state.spectator.active && !state.kevDemoActive && !state.clinicActive && !state.tutorialActive && !state.chalkerMatch;
  const kind = visible && ch.kind==='match501' ? 'match' : visible && ch.kind==='countdown301' ? 'countdown' : '';
  if (!kind && !lastFrame) return;
  const m=state.match501;
  const frame = kind && [kind, m.event?.index,m.event?.scoring, ch.actor, m.festival?.kind,m.festival?.visit.length,ch.bust, ch.banter, m.visitNum, state.matchFormat,state.matchGame,rival.id, ch.phase, ch.darts?.join(),ch.onOche?.join(),ch.countAway,ch.awayLive,ch.rivalVisitDarts?.join(),ch.startScore,ch.liveRem,ch.missPromptFrom,ch.replySaved,ch.rivalMarked,ch.noPeekFdi?.sum,m.playerScore,m.rivalScore,m.legNum,m.finished,m.playerIsIn,m.rivalIsIn,m.rivalFlow,m.legsYou,m.legsRival,state.leg301.visitsDone].join('|');
  if (frame===lastFrame) return;
  lastFrame=frame;
  const quip=document.getElementById('tv-quip');
  quip.textContent=kind==='match' && rival.signature && ch.banter && !m.finished && !['mark_rival','oche_prep'].includes(ch.phase) ? rival.short+'   “'+ch.banter+'”' : '';
  const summer=kind==='match' && m.festival;
  const pair=kind==='match' && m.event?.partner;
  const squad=pair && m.event?.team?.length>2;
  const next=pair&&!quip.textContent&&nextPartner(m,ch);
  if(next)quip.innerHTML=`<span class="tv-next">Next for us <b>${next.name} likes ${next.bed}</b></span>`;
  if(summer?.kind==='cricket'&&!m.finished)quip.innerHTML=cricketPanel(summer,rival.short);
  if (kind && rival.signature) document.body.style.setProperty('--show-colour','#'+(ch.flight||rival.flightHex).toString(16).padStart(6,'0'));
  document.body.dataset.cast=kind;
  document.body.removeAttribute('data-tv-throw');
  if(!kind) { scorePanel.replaceChildren(); return; }
  const duel=kind==='match';
  const {home,awayScore,shots,leg,status,away,counting}=duel ? matchView(ch,m,rival,state.matchFormat) :
    { home:ch.startScore, awayScore:3-(ch.darts?.length||0), shots:ch.darts,leg:'Visit '+(state.leg301.visitsDone+1),status:ch.phase==='throw'?'Countdown':ch.phase==='chalk_visit'?'Call the visit':'Subtract' };
  const turn=ch.onOche && !['mark_rival','oche_prep'].includes(ch.phase);
  if (turn) document.body.dataset.tvThrow='rival';
  else if (ch.phase==='throw' && !ch.noPeekFdi) document.body.dataset.tvThrow='player';
  const tray = [0,1,2].map(i=>'<i class="'+(shots?.[i]?'hit':'')+'">'+(shots?.[i]||'–')+'</i>').join('');
  const {columns,goal}=duel?seriesScore(m,state.matchFormat):{columns:[],goal:'Countdown'};
  const who=(pair&&ch.teamMate?ch.actor:duel?'You':'From');
  const name=duel?(ch.actor&&!ch.teamMate?ch.actor:rival.short):'Darts';
  const tag=summer?'Points':pair?squad?'Away':'Other pair':duel&&rival.signature&&turn?rival.tier:duel?m.doubleIn&&!m.rivalIsIn?'Double in':Math.round(m.rivalFlow)+'% flow':'in hand';
  // On a maths visit a number still waiting to be chalked is the start,
  // not the live total. Only label it pending while the player is throwing.
  const unmarked=ch.phase==='throw' && !turn && !ch.noPeekFdi && !ch.bust && !!shots?.length &&
    (!duel || (!summer && !m.finished && m.playerIsIn &&
      !(m.event?.kind==='friendly' && m.event.scoring==='auto') && home===ch.startScore &&
      (ch.liveRem>189 || shots.length===3)));
  const showingStart=unmarked || ch.phase==='miss_check' || ((ch.phase==='chalk_visit'||ch.phase==='chalk_rem') && home===ch.startScore);
  const first=showingStart&&duel?'From':summer?'Points':pair?squad?'Home':'Our pair':duel?m.doubleIn&&!m.playerIsIn?'Double in':'To go':'Chalk';
  const caption=duel&&scoringVisit(state)
    ?leg.replace(/(Set|Leg) (\d+)/g,'$1&nbsp;$2')+' &nbsp; / &nbsp; Visit&nbsp;'+(ch.phase==='mark_rival'?m.rivalRows?.length||1:m.visitNum)
    :counting&&turn?'From '+awayScore+' &nbsp; / &nbsp; Count '+name:unmarked ? (duel?'Visit '+m.visitNum:leg)+' &nbsp; / &nbsp; Pending' : leg+' &nbsp; / &nbsp; '+status;
  const span=(name,label,i)=>{
    const brief=columns.map(c=>c.title+' '+c.score[i]).join('  ');
    return `<span>${name}<small>${brief||label}</small></span>`;
  };
  const cell=i=>columns.map(c=>`<em>${c.score[i]}</em>`).join('');
  const title=`<div class="tv-target"><u>${goal}</u>${columns.map(c=>`<em>${c.title}</em>`).join('')}<em>${summer?'Pts':showingStart||counting?'From':duel?'Left':'Chalk'}</em></div>`;
  scorePanel.innerHTML=title+
    `<div class="tv-home">${span(who,first,0)}${cell(0)}<b${showingStart?' aria-label="'+(ch.phase==='miss_check'?'Before this dart, ':'Visit started on ')+home+', score pending"':''}>${home}</b></div>`+
    `<div class="tv-centre"><small>${caption}</small><div>${tray}</div></div>`+
    `<div class="tv-away"><b${counting?' aria-label="Visit started on '+awayScore+', score pending"':''}>${awayScore}</b>${cell(1)}${span(name,tag,1)}</div>`;
  scorePanel.toggleAttribute('data-pending',unmarked);
  // The tray refreshes on impact, even while the turn clock is paused.
  // Keep the space reserved until a new throw or question owns the clock.
  scorePanel.toggleAttribute('data-handover',!!(duel && !summer && (turn || m.finished ||
    ch.phase==='throw' && (ch.bust || ch.replySaved || ch.liveRem===0 || shots?.length===3))));
  scorePanel.toggleAttribute('data-marked',!!(duel && !turn &&
    (ch.phase==='chalk_rem'&&ch.replySaved || ch.phase==='mark_rival'&&ch.rivalMarked)));
  scorePanel.toggleAttribute('data-four',!!pair&&(home>=1000||awayScore>=1000));
  scorePanel.dataset.columns=String(columns.length);
  scorePanel.dataset.side=away?'away':'home';
}
export function finishLine(m,ch,won) {
  if(m.festival){
    const [us,them]=m.festival.sides;
    const level=m.festival.kind==='cricket'&&us.score===them.score;
    const who=won?'You':m.event?.rival?shortName(m.event.rival):'Rival';
    const beds=level?[who+' closed all 7']:[];
    return {total:us.score+' – '+them.score,beds,label:m.festival.kind==='quad'?'Quad':'Cricket'};
  }
  const visit=won&&!ch.teamMate?ch.darts:ch.onOche||ch.rivalVisitDarts;
  if(!visit?.length)return null;
  const beds=visit.filter(Boolean).slice(-3);
  const sum=beds.reduce((a,b)=>a+bedValue(b),0);
  const total=won?(ch.teamMate?ch.startScore:m.checkout):ch.rivalFrom;
  // Credit the visit's score, not every bed thrown before doubling in.
  return {total:total>0&&total<=170?total:sum,beds,label:'out'};
}
export function presentResult(el, opts, state) {
  const m = state.match501;
  const match=opts.rival && m.finished && state.challenge?.kind==='match501';
  const assisted=match&&m.festival&&Number.isInteger(m.chalkAssisted)?m.chalkAssisted:0;
  const style=match?'match':opts.award?'award':'note';
  el.dataset.style=style;
  el.classList.remove('report-open');
  el.querySelector('.act-last')?.remove();
  el.querySelector('.leg-insight')?.remove();
  report.replaceChildren();
  if(style==='note') return;
  const r=opts.rival;
  let heading, strap, stats;
  if (match) {
    const cup = state.matchFormat==='bo3';
    const done = !cup || Math.max(m.legsYou,m.legsRival)===2;
    const won = opts.won;
    heading=won ? done?'You win':'Leg to you' : r.short+(done?' wins':' takes the leg');
    strap=games[state.matchGame]+' &nbsp; / &nbsp; '+(cup? 'Leg '+m.legNum+' &nbsp; / &nbsp; '+m.legsYou+' – '+m.legsRival:'Single leg');
    const line=finishLine(m,state.challenge,won);
    if(r.signature){
      strap='Showtime &nbsp; / &nbsp; '+(opts.total||0)+' of 8 beaten';
      if(opts.complete) heading='Cup champion';
    }
    if(m.event){
      strap=m.event.title+' &nbsp; / &nbsp; '+m.event.round;
      heading=opts.headline||heading;
    }
    const tour=m.event?.kind==='tour';
    if(tour){
      const e=m.event;
      const side=sideName(e.opponents||[e.rival,e.other].filter(Boolean));
      const title=e.round.startsWith('Final · ')?e.title.replace(/ Final$/,''):e.title;
      strap='<span>'+title+' &nbsp; / &nbsp; </span>'+e.round+' v '+side;
    }
    if(m.event?.partner && won && state.challenge.teamMate)strap+=' &nbsp; / &nbsp; '+r.short+' finishes';
    const finish=document.getElementById('leg-out');
    finish.innerHTML=(tour?'<small class="tour-round">':'<small>')+strap+'</small><div><strong>'+heading+
      (opts.scoreline?'<span class="match-total">'+opts.scoreline+'</span>':'')+'</strong>'+
      (line?'<div class="out-route"><b>'+line.total+' '+line.label+'</b>'+
        (line.beds.length?'<span>'+line.beds.join(' · ')+'</span>':'')+'</div>':'')+'</div>';
    el.dataset.winner=won?'player':'opponent';
    const pct=percent;
    const t=m.scorecard?.totals||m;
    const label=m.scorecard?'Darts · '+m.scorecard.cards.length+' legs':
      m.event?.rule?.multi?'Game darts':m.event?.rule?.legs>1?'Leg darts':'Your darts';
    stats=[[label,t.dartsThrown],['3-dart avg',average(t.totalScored,t.dartsThrown)],['Doubles',t.doubleHits+'/'+t.doubleAttempts],['Chalk',pct(t.chalkOk,t.chalkAttempts)],['Routes',pct(t.auditGood,t.auditTotal)]];
    if(m.festival){
      const [me,them]=m.festival.sides;
      const closed=side=>side.marks.filter(n=>n===3).length;
      const quad=m.festival.kind==='quad';
      stats=[['Your points',me.score],[r.short,them.score],quad?['Visits',me.turns]:['Closed',closed(me)+'/7'],
        [quad?'Quads':'Marks',quad?m.review?.filter(d=>d.hit.startsWith('Q')).length||0:me.marks.reduce((a,b)=>a+b,0)],
        assisted?['First try',(m.chalkOk+assisted)+'/'+m.chalkAttempts]:['Chalk',pct(m.chalkOk,m.chalkAttempts)]];
    }
  } else {
    ({heading,strap,stats}=opts.award);
  }
  report.innerHTML=(match?'':'<div class="tv-head">'+shield+'<div><small>'+strap+'</small><strong>'+heading+'</strong></div></div>')+'<div class="tv-stats">'+
    stats.map(([key,value])=>'<div><small>'+key+'</small><b>'+value+'</b></div>').join('')+'</div>'+
    (match && m.review?.length ? '<button class="tv-replay" type="button">▶ Replay</button>':'')+
    (match && (m.review?.length||m.missedCalls) ? '<button class="tv-practice tv-more-link" type="button">Practise</button>':'')+
    '<button class="tv-more" aria-expanded="false" type="button">Details ＋</button>';
  el.querySelector('.act-last')?.remove();
  if(match && m.review?.length){
    const summary=legReport(m.review,m.chalkAttempts,m.chalkOk,assisted);
    const note=document.createElement('aside');
    note.className='leg-insight';
    note.innerHTML='<b>'+(m.scorecard?'Last leg · ':'')+summary.hits+' / '+m.review.length+' on target</b><span>'+summary.focus+'</span>';
    report.after(note);
  }
  if(opts.news){
    const q=document.createElement('div');q.className='act-last';
    if(m.event?.kind==='tour'&&opts.news.includes(' / ')){
      q.classList.add('tour-news');
      for(const item of opts.news.split(' / ')){
        const part=document.createElement('span');
        part.textContent=item;
        if(item.startsWith('You · '))part.className='your-prize';
        q.append(part,' ');
      }
    }else q.textContent=opts.news;
    report.after(q);
  }
  const more=report.querySelector('.tv-more');
  if(match){
    const tools=document.createElement('nav');
    tools.className='leg-tools';
    tools.setAttribute('aria-label','Review this leg');
    tools.append(...report.querySelectorAll('button'));
    report.append(tools);
  }
  if(match&&(m.scorecard||m.review?.length&&m.playerRows?.length&&m.rivalRows?.length&&
      !m.festival&&!m.partnerDarts&&!m.event?.partner&&!m.event?.other&&!m.event?.special&&!m.specialResult)){
    more.textContent=m.scorecard?'Scorecard':'Analysis';
    more.removeAttribute('aria-expanded');
    more.setAttribute('aria-haspopup','dialog');
    more.onclick=()=>openForm({el,m,rival:r,trigger:more,...opts.analysis,page:m.scorecard?'match':'leg'});
    return;
  }
  more.onclick=()=>{
    const open=el.classList.toggle('report-open');
    more.setAttribute('aria-expanded',String(open));
    more.textContent=open?'Less −':'Details ＋';
  };
}

// Small, optional recall checks in the lesson itself. Deliberately independent
// of the timed practice queue, hints, earned stars and difficulty adjustment.
export const recall = [
  ['Which ring doubles 16?', ['Inner thin','Outer thin'],1,'The outside ring doubles 16 to 32.'],
  ['One dart for 36?', ['D18','D16'],0,'Half of 36 is 18. Double 18 wins.'],
  ['How much is treble 19?', ['47','57'],1,'Three twenties less three gives 57.'],
  ['T20 + S19 + S1?', ['79','80'],1,'Pair 19 and 1 for 20. Add 60.'],
  ['301 less a visit of 96?', ['205','215'],0,'Take off 100, then put 4 back.'],
  ['On 48, S16 leaves which double?', ['D16','D12'],0,'48 less 16 is 32. Double 16 wins.'],
  ['On 68, T20 leaves which double?', ['D8','D4'],1,'60 off 68 leaves 8. Go for D4.'],
  ['On 121, T17 leaves how many points?', ['70','60'],0,'Treble 17 scores 51. Take 50 off, then 1.'],
  ['Which is a three-dart out?', ['169','170'],1,'Two treble 20s and the bull make 170.'],
  ['40 left. S20 leaves…', ['D10','D20'],0,'Single 20 leaves 20, so switch to double 10.'],
];
// Close-up of the lower left of the live board, one SVG unit per mm.
// The labels and the actual beds share the same two keyboard controls.
function ringQuestion(question) {
  const sector=SECTOR_INDEX[16];
  const at=(i,r)=>{
    const angle=i*2*Math.PI/SECTORS.length;
    return [(199+Math.sin(angle)*r/BOARD_MM).toFixed(1),(-29-Math.cos(angle)*r/BOARD_MM).toFixed(1)];
  };
  const radii=[R_OUTER_BULL,R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT];
  const wedges=SECTORS.map((n,i)=>{
    if (Math.abs(i-sector)>3) return '';
    const beds=radii.slice(1).map((r,k)=>{
      const inner=radii[k], outerArc=r/BOARD_MM, innerArc=inner/BOARD_MM;
      const fill=k%2 ? i%2?'#128344':'#c72522' : i%2?'#edd7b2':'#181615';
      return `<path fill="${fill}" d="M${at(i-.5,r)} A${outerArc} ${outerArc} 0 0 1 ${at(i+.5,r)}
        L${at(i+.5,inner)} A${innerArc} ${innerArc} 0 0 0 ${at(i-.5,inner)}Z"/>`;
    }).join('');
    const [x,y]=at(i,(n===16?200:195)*BOARD_MM);
    return `<g opacity="${n===16?1:.69}">${beds}<text x="${x}" y="${y}" fill="#fff3cc">${n}</text></g>`;
  }).join('');
  const points=[at(sector,(R_TREBLE_IN+R_TREBLE_OUT)/2),at(sector,(R_DOUBLE_IN+R_DOUBLE_OUT)/2)];
  const buttons=points.map(([x,y],i)=>`
    <button type="button" data-answer="${i}" style="--x:${100*x/304}%;--y:${100*y/144}%">
      ${i?'Outer':'Inner'} ring
      <span class="tv-ring-hit" aria-hidden="true"><b>${bedValue(i?'D16':'T16')}</b></span>
    </button>`).join('');
  return `<div class="tv-recall tv-rings" data-recall="0">
    <strong>${question}</strong>
    <figure aria-label="16 sits below 8 and above 7. Both thin rings are green.">
      <svg viewBox="0 0 304 144" aria-hidden="true">
        <g stroke="#f6e6c7" stroke-width=".94">${wedges}</g>
        <path d="M${points[0]} H159 L166 36 H204 M${points[1]} H93 L133 108 H204" fill="none"/>
      </svg>
      ${buttons}
    </figure>
    <p role="status" aria-live="polite">Outer ring doubles. Inner ring trebles.</p>
  </div>`;
}
export function recallCard(id) {
  if (!/^LEVEL_[0-9]$/.test(id)) return '';
  const n=Number(id.slice(-1)), [question,choices]=recall[n];
  if (n===0) return ringQuestion(question);
  return '<div class="tv-recall" data-recall="'+n+'"><small>Quick call &nbsp; / &nbsp; Level '+n+'</small><strong>'+question+'</strong><div>'+
    choices.map((a,i)=>'<button type="button" data-answer="'+i+'">'+a+'</button>').join('')+
    '</div><p role="status" aria-live="polite">Pick an answer to check.</p></div>';
}
export function answerRecall(button, audio) {
  const root=button.closest('[data-recall]'), [,choices,correct,explanation]=recall[root.dataset.recall];
  const right=Number(button.dataset.answer)===correct;
  const rings=root.dataset.recall==='0';
  // A practice card can give a method for a retry without choosing
  // the other answer for the player. Never award points here.
  const retry=!right&&root.dataset.retry;
  const line=retry ? retry : rings ? (right?'Double 16 = 32. Spot on!':'Treble 16 = 48. Try the outer ring.') :
    right?'Spot on. '+explanation:'It’s '+choices[correct]+'. '+explanation;
  for (const card of document.querySelectorAll('[data-recall="'+root.dataset.recall+'"]')) {
    for (const b of card.querySelectorAll('[data-answer]')) {
      const selected=b.dataset.answer===button.dataset.answer;
      if ((rings||retry) && !selected) delete b.dataset.grade;
      else b.dataset.grade=Number(b.dataset.answer)===correct?'correct':right?'':'wrong';
      if (rings && b===button) {
        for (const flash of b.querySelector('.tv-ring-hit b').getAnimations()) flash.currentTime=0;
      }
    }
    card.querySelector('p').textContent=line;
  }
  if(right) audio.playChalk();
  else audio.playWireTink(false);
}

// A miniature of the playing surface, in mm. The lesson uses the same wire
// radii, number order and bed values as play, without taking a practice turn.
function rulePoint(i,r) {
  const a=i*2*Math.PI/SECTORS.length;
  return [+(Math.sin(a)*r).toFixed(2),+(-Math.cos(a)*r).toFixed(2)];
}
function ruleBed(i,inner,outer) {
  return `M${rulePoint(i-.5,outer)}A${outer} ${outer} 0 0 1 ${rulePoint(i+.5,outer)}
    L${rulePoint(i+.5,inner)}A${inner} ${inner} 0 0 0 ${rulePoint(i-.5,inner)}Z`;
}
function ruleBoard({framed,selected,neighbours=[],beds=[],labels=SECTORS,study}) {
  const radii=[R_OUTER_BULL,R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT].map(r=>r/BOARD_MM);
  const rim=framed?`<circle r="224" fill="#101617" stroke="#c28d41" stroke-width="3"/>
    <circle r="217" fill="none" stroke="#f4cc78" stroke-width="1.5"/>`:'';
  const slices=SECTORS.map((n,i)=>{
    const focus=selected===n, near=neighbours.includes(n), numbered=labels.includes(n);
    const parts=['S','T','S','D'].map((prefix,j)=>{
      const fill=j%2 ? i%2?'#128344':'#c72522' : i%2?'#edd7b2':'#181615';
      const hit=beds.includes(prefix+n);
      const pick=n===study?` data-bed="${"SDT".indexOf(prefix)}"`:'';
      return `<path${pick} d="${ruleBed(i,radii[j],radii[j+1])}" fill="${fill}" opacity="${hit||focus ? 1 : near||n===study ? .82 : .53}"${hit?' class="tr-lit"':''}/>`;
    }).join('');
    const [x,y]=rulePoint(i,194);
    const outline=focus||near?`<path d="${ruleBed(i,radii[0],radii[4])}" stroke="${focus?'#ffe6a9':'#f6c57599'}" stroke-width="${focus?3.4:1.6}" fill="none"/>`:'';
    return `<g>${parts}${outline}${numbered?`
      ${focus?`<circle cx="${x}" cy="${y}" r="21" fill="#ffda8d" stroke="#fff1ca" stroke-width="2"/>`:''}
      <text x="${x}" y="${y}" fill="${focus?'#18211c':near?'#ffda8d':'#ebe7dc'}" class="tr-number">${n}</text>`:''}</g>`;
  }).join('');
  return `${rim}<g stroke="#f8e7c4" stroke-width="1.25">${slices}
    <circle r="${radii[0]}" fill="#138744"/><circle r="${R_INNER_BULL/BOARD_MM}" fill="#c72522"/></g>`;
}
function rulePin([x,y]) {
  return `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#060c0b" stroke-width="5"/>
    <circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#fff4cd" stroke-width="2.2"/>`;
}
const singleRadius=(R_TREBLE_OUT+R_DOUBLE_IN)/2;
function ringStudy(k) {
  const code=['S12','D12','T12'][k], r=[singleRadius,(R_DOUBLE_IN+R_DOUBLE_OUT)/2,(R_TREBLE_IN+R_TREBLE_OUT)/2][k];
  const point=rulePoint(SECTOR_INDEX[12],r/BOARD_MM);
  const label=['Wide beds','Outer ring','Inner ring'][k];
  const value='12 × '+(k+1)+' = '+bedValue(code);
  return `<svg role="img" aria-label="${label}. ${value}. The green outer bull scores 25 and the red bull scores 50." viewBox="-183 -215 288 241">
    ${ruleBoard({beds:[code],labels:[9,12,5],study:12})}
    <path class="tr-line" d="M${point} H-38 L-19 -99 H4 M-12 0 H-48 M0 0 H41"/>
    ${rulePin(point)}
    <g transform="translate(39 -99)">
      <rect x="-60" y="-33" width="120" height="66" rx="3" fill="#09271f" stroke="#efc97d"/>
      <text class="tr-tag" y="-15">${label}</text><text class="tr-total" y="11">${value}</text>
    </g>
    <text class="tr-score" x="-65">25</text><text class="tr-score" x="62">50</text>
  </svg>`;
}
function mapStudy(n) {
  const [left,right]=getNeighborSectors(n);
  return `<svg role="img" aria-label="${n} sits between ${left} and ${right}." viewBox="-230 -230 460 460">
    ${ruleBoard({framed:true,selected:n,neighbours:[left,right]})}
  </svg>`;
}
function finishStudy(k) {
  const first=k?'S16':'S5', left=17-bedValue(first);
  const a=rulePoint(SECTOR_INDEX[k?16:5],singleRadius/BOARD_MM);
  const b=rulePoint(SECTOR_INDEX[6],(R_DOUBLE_IN+R_DOUBLE_OUT)/2/BOARD_MM);
  const sum='17 − '+bedValue(first)+' = '+left;
  const result=k?'Bust!':'Double '+left/2+' wins';
  return `<svg role="img" aria-label="${sum}. ${result}" viewBox="${k?'-230 -74 323 270':'-95 -218 323 270'}">
    ${ruleBoard({beds:k?[first]:[first,'D6'],labels:k?[8,16,7]:[5,20,1,6]})}
    ${k?'':`<path class="tr-line" d="M${a} Q130 -155 160 -14 M151 -20 L160 -12 L165 -24"/>${rulePin(b)}`}
    ${rulePin(a)}
    <g transform="translate(${k?'-5 140':'-5 -2'})">
      <rect x="-80" y="-38" width="160" height="76" rx="3" fill="#09271f" stroke="#efc97d"/>
      <text class="tr-total" y="-13">${sum}</text><text class="tr-result" fill="${k?'#ffb6a3':'#abf3cf'}" y="17">${result}</text>
    </g>
  </svg>`;
}

// Both views share local selections, including when a player rotates the phone.
// No state, hints or progress from the assessed board enter these examples.
export function illustrateBoardRules(theater,cards) {
  const views=['.theater-slide-card','.t-card'].map(selector=>theater.querySelectorAll(selector));
  const data=[
    {key:'rings',choices:['Single','Double','Treble'],start:1,
      copy:'Wide beds score once. The thin outer ring doubles the number. The inner one trebles it.', draw:ringStudy},
    {key:'map',start:13,
      copy:'Use 20 at the top as your guide. Pick a wedge to see its neighbours.', draw:mapStudy},
    {key:'out',choices:['Single 5','Single 16'],start:0, draw:finishStudy,
      copy:'From 17, hit a smaller odd single. Halve the rest to find your double.',
      bust:'No double scores one. The visit ends and you go back to 17.'}
  ];
  data.forEach((rule,i)=>{
    const pair=views.map(v=>v[i]);
    const buttons=rule.choices?
      rule.choices.map((label,j)=>`<button type="button" data-pick="${j}">${label}</button>`).join(''):
      `<button type="button" data-step="-1" aria-label="Move anticlockwise">‹</button><b aria-hidden="true"></b><button type="button" data-step="1" aria-label="Move clockwise">›</button>`;
    let chosen=rule.start;
    const paint=n=>{
      chosen=n;
      const art=rule.draw(chosen);
      for(const el of pair){
        el.querySelector('figure').innerHTML=art;
        el.querySelector('p').textContent=chosen&&rule.bust?rule.bust:rule.copy;
        for(const b of el.querySelectorAll('[data-pick]'))b.setAttribute('aria-pressed',String(Number(b.dataset.pick)===chosen));
        if(!rule.choices){
          const [l,r]=getNeighborSectors(chosen);
          el.querySelector('b').innerHTML=`${l} <em>${chosen}</em> ${r}`;
        }
      }
    };
    for(const el of pair){
      el.innerHTML=`<div class="tv-rule" data-rule="${rule.key}">
        <h3><small>0${i+1}</small> ${cards[i].title}</h3><p></p>
        <figure aria-live="polite" aria-atomic="true"></figure><div class="tr-buttons">${buttons}</div>
      </div>`;
      el.addEventListener('click',e=>{
        const b=e.target.closest('button');
        if(e.target.hasAttribute('data-bed'))return paint(Number(e.target.dataset.bed));
        if(b?.hasAttribute('data-pick'))paint(Number(b.dataset.pick));
        else if(b?.hasAttribute('data-step'))paint(SECTORS[(SECTOR_INDEX[chosen]+Number(b.dataset.step)+SECTORS.length)%SECTORS.length]);
        else if(!rule.choices){
          const svg=e.target.closest('svg');
          if(!svg)return;
          const pointer=svg.createSVGPoint();
          pointer.x=e.clientX;pointer.y=e.clientY;
          const p=pointer.matrixTransform(svg.getScreenCTM().inverse());
          const sector=xyToSectorNumber(p.x*BOARD_MM,-p.y*BOARD_MM);
          if(sector)paint(sector);
        }
      });
    }
    paint(chosen);
  });
}
