import {tourSlot} from '../game/interval.mjs?v=183';
import {rivalById} from '../game/circuit.mjs?v=183';
import {nextAct,scalps} from '../game/exhibition.mjs?v=183';
import {eventFor,fixtureGame,tourState} from '../game/season.mjs?v=183';
import {stations,rooms,homeRival} from './club.mjs?v=183';
import {savedVisit} from './interval.mjs?v=183';
import {venueScene} from './campaign.mjs?v=183';

const leagueName=(q,e)=>q.edition===3?[e.date||e.month,e.venue||'World Tour'].join('  /  '):'Pub Challenge  /  '+e.month;
const rivalName=r=>r.name.replaceAll('"','');
function opponent(q,r){
  return q?.team?.length>1?'Your side v '+r.short+'’s side':'You v '+rivalName(r);
}
function fixture(q,c){
  const rv=rivalById(q.rival),e=eventFor(q);
  return {
    place:q.edition===3?venueScene(e):'arena',rv,arena:q.mood==='ally_pally',
    key:leagueName(q,e),title:q.title.split(' · ')[0],
    score:c?intervalScore(c,rv):opponent(q,rv),
    copy:q.round+'  /  '+fixtureGame(q)+(c?'\n'+savedVisit(c,rv):'')
  };
}
function intervalScore(c,r){
  // These are the scores on the chalk at the start of a visit. No
  // running total or hidden answer should escape while a leg is paused.
  const m=c.match;
  return (m.event?.team?.length>1?'Home ':'You ')+m.playerScore+'   –   '+m.rivalScore+' '+(m.event?.team?.length>1?'Away':r.short);
}
function interrupted(mode,c){
  const m=c.match,q=m.event,rv=rivalById(c.rival);
  if(q?.kind==='tour')return fixture(q,c);
  const event=q?.kind==='night'||q?.filmLeg||q?.situation;
  const format=c.format==='bo3'?'  /  Leg '+m.legNum:'';
  return {
    place:{show:'podium',match:'entrance',events:'pub'}[mode],arena:mode==='show',rv,
    key:rooms[mode]+'  /  '+(event?q.title:fixtureGame(c))+format,
    title:opponent(q,rv),score:intervalScore(c,rv),
    copy:savedVisit(c,rv)
  };
}
function classroom(mastery){
  return stations.find(([id])=>id===mastery.data.lastStage&&mastery.isStageUnlocked(id))||stations[0];
}
function feature(mode,mastery){
  const data=mastery.data;
  if(mode==='career'){
    const [id,title,copy]=classroom(mastery);
    const n=stations.findIndex(s=>s[0]===id)+1;
    return {place:'club',key:'Darts Academy  /  Lesson '+n+' of 12',title,score:'Mental maths · Real board skills',copy};
  }
  if(mode==='season'){
    const q=tourState(tourSlot(data,3))?.next;
    if(q)return fixture(q);
    return {place:'tour',key:'Pro season  /  World Tour',title:'Road to the Palace',score:'51 dates  ·  5 divisions',
      copy:'Start with a tour card. Win league matches and qualify for the majors.'};
  }
  if(mode==='free'){
    return {place:'home',key:'Free Throw  /  Home board',title:'At your own pace',score:'Solo  ·  Against a bot  ·  Two players',
      copy:'Throw freely, practise doubles and finishes, or take on a rival in Blacks & Whites.'};
  }
  if(mode==='board'){
    return {place:'pub',key:'Real Board  /  Scorekeeper',title:'Bring your own darts',score:'You throw  ·  We count',
      copy:'Play on your physical board. Mark one dart at a time or enter a whole visit.'};
  }
  if(mode==='events'){
    const q=tourState(tourSlot(data,2))?.next;
    if(q)return fixture(q);
    return {place:'entrance',rv:rivalById('dot'),key:'Club Nights  /  Deciders',title:'Against the clock',
      score:'You 68   –   32 Dot',copy:'Dot’s waiting on double 16. Try five deciders, a league or a cup.'};
  }
  if(mode==='show'){
    const rv=nextAct(data)||rivalById('kit');
    return {place:'podium',arena:true,rv,key:'Showtime  /  '+(scalps(data)===8?'Cup complete':scalps(data)+' of 8 beaten'),title:rivalName(rv),
      score:rv.archetype,copy:'“'+rv.quote+'”'};
  }
  if(mode==='play'){
    return {place:'pub',rv:rivalById('big_dave'),key:'Checkout challenge  /  First to three',title:'Last Orders',
      score:'Two darts to beat Big Dave',copy:'Your first dart is in. Call what’s left, pick a route and take it out.'};
  }
  const rv=homeRival(mastery);
  return {place:'grandstand',rv,key:'Match Night  /  Friendlies',title:'You v '+rivalName(rv),
    score:'301  ·  501  ·  Double In',copy:'Start at 301 or pick another game. Mark your own score or let us count.'};
}

// Reuse the same controls on rotation so the open book can return
// keyboard focus to its original row.
function arrangeHelp(lobby){
  const trigger=lobby.querySelector('#help-trigger'),guide=lobby.querySelector('#club-guide');
  const tools=[...lobby.querySelectorAll('.cl-help button[data-room]')];
  const links=tools.filter(b=>b.matches('[data-room=tour],[data-room=lingo],[data-room=test]'));
  const compact=matchMedia('(max-width:700px), (max-height:520px) and (orientation:landscape)');
  function arrange(){
    if(trigger.hidden!==compact.matches)return;
    const active=document.activeElement;
    const above=active.closest('dialog[open]:not(#club-guide)');
    if(above){above.addEventListener('close',arrange,{once:true});return;}
    const fromGuide=guide.contains(active)||active===trigger;
    if(guide.open)guide.close();
    trigger.hidden=!compact.matches;
    lobby.toggleAttribute('data-compact',compact.matches);
    if(compact.matches)guide.append(...links);
    else guide.after(...tools);
    const restore=compact.matches&&links.includes(active)?trigger:tools.includes(active)?active:fromGuide?links[0]:null;
    restore?.focus({preventScroll:true});
  }
  trigger.addEventListener('click',()=>{trigger.focus({preventScroll:true});guide.showModal();});
  guide.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(button?.dataset.room==='lingo')button.focus({preventScroll:true});
    else if(button)guide.close();
  });
  compact.addEventListener('change',arrange);
  arrange();
}

export function createFoyer({lobby,mastery,intervals,portrait,reduce}){
  const select=q=>lobby.querySelector(q);
  const next=select('#club-next'),venue=select('#club-venue'),lens=select('#club-lens');
  const nav=select('.tour-tiles'),call=select('#home-start'),last=select('#last-leg');
  const subtitle=select('#foyer-call>span'),logo=select('.glory-wordmark');
  const tiles=Array.from(nav.querySelectorAll('button'));
  arrangeHelp(lobby);
  const match=select('[data-room=match]');
  let opening,preview='',timer,player=0,job=0;
  const visible=()=>!lobby.hidden&&!document.hidden&&!document.querySelector('dialog[open]');
  function stop(){
    clearTimeout(timer);
    cancelAnimationFrame(player);
    job++;
  }
  async function cue(data){
    const ticket=job;
    const ownsLens=()=>ticket===job&&visible();
    if(!ownsLens())return;
    const host=document.createElement('div');
    lens.append(host);
    try{
      const frame=await portrait(host,data.rv,data.arena);
      if(!frame){host.remove();return;}
      if(!ownsLens())return;
      const start=performance.now();
      function roll(now){
        if(!ownsLens())return;
        const seconds=reduce.matches?3.18:Math.min(4.84,1.46+(now-start)*.00085);
        frame({t:seconds,aspect:host.clientWidth/Math.max(1,host.clientHeight),reduced:reduce.matches});
        host.classList.add('ready');
        if(!reduce.matches&&seconds<4.84)player=requestAnimationFrame(roll);
      }
      roll(start);
    }catch{/* Keep the illustrated player if WebGL is unavailable. */}
  }
  function paint(mode=''){
    stop();
    preview=mode;
    const recent=intervals.recent,card=mode?intervals.get(mode):recent?.card;
    const [stage,lesson]=classroom(mastery);
    const trained=mastery.totalStars()||mastery.getPips(stage)||stage!=='LEVEL_0';
    const q=tourState(mastery.data.tour)?.next||tourState(mastery.data.secondTour)?.next;
    const home=recent?.mode||(q?q.edition===3?'season':'pub':'career');
    const competition=home==='pub'?'Pub Challenge':rooms[home];
    const tab=mode||(home==='pub'?'events':home);
    const data=card?interrupted(tab,card):mode?feature(mode,mastery):q?fixture(q):null;
    const resume=!!recent;
    const first=!resume&&!q&&!trained;
    lobby.toggleAttribute('data-first',first);
    opening=resume?'resume':q?home:stage==='LEVEL_9'?'career':'lesson';
    lobby.toggleAttribute('data-feature',!!data);
    lobby.toggleAttribute('data-browse',!!mode);
    lobby.toggleAttribute('data-artist',!!data?.rv);
    lobby.dataset.pick=tab;
    if(!match.hasAttribute('data-in-play')){
      const image=match.querySelector('img'),rv=homeRival(mastery);
      if(image.getAttribute('src')!==rv.portrait)image.src=rv.portrait;
    }
    const tile=tiles.find(b=>b.dataset.room===tab);
    for(const b of tiles)b.toggleAttribute('data-current',b===tile&&(!first||!!mode));
    lobby.style.setProperty('--pick',getComputedStyle(tile).getPropertyValue('--tile'));
    logo.hidden=!!data;next.hidden=!data;
    call.hidden=resume||!!mode;
    last.hidden=!resume||!!mode;
    last.textContent='Resume leg';
    if(resume)last.setAttribute('aria-label','Resume '+competition+' against '+rivalById(recent.card.rival).name);
    call.textContent=q?'Match day':stage==='LEVEL_9'?'Open Academy':trained?'Continue lesson':'First lesson';
    subtitle.textContent=mode?'':resume?'Saved here  ·  '+competition:q?competition+'  ·  Year '+q.year:lesson;
    lens.replaceChildren();
    if(!data)return;
    venue.dataset.place=data.place;
    const [label,title,score,copy]=next.children;
    label.textContent=data.key;title.textContent=data.title;
    score.textContent=data.score;copy.textContent=data.copy;
    title.toggleAttribute('data-long',data.title.length>15);
    title.toggleAttribute('data-wide',data.title.length>22);
    if(data.rv){
      const poster=document.createElement('img');
      poster.alt='';poster.src=data.rv.portrait;lens.append(poster);
      if(visible())timer=setTimeout(()=>cue(data),mode?125:90);
    }
  }
  // A gamepad can take over after a click without matching :focus-visible.
  const onKey=()=>document.activeElement?.closest('.tour-tiles button:focus-visible,.using-pad .tour-tiles button')?.dataset.room||'';
  nav.addEventListener('pointerover',e=>{
    const tab=e.target.closest('button')?.dataset.room;
    if(tab&&tab!==preview&&e.pointerType==='mouse'&&visible())paint(tab);
  });
  nav.addEventListener('pointerleave',()=>{if(preview)paint(onKey());});
  nav.addEventListener('focusin',()=>{const tab=onKey();if(tab&&visible())paint(tab);});
  nav.addEventListener('focusout',e=>{if(preview&&!nav.contains(e.relatedTarget))paint();});
  function refresh(){if(visible())paint(onKey());else stop();}
  // A dialog may borrow the stage camera. Always give it the entire
  // renderer until it closes, including during a pending texture read.
  const changes=new MutationObserver(refresh);
  changes.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',refresh);
  last.addEventListener('fixture',refresh);
  window.addEventListener('resize',refresh);
  paint();
  return {defaultAction:()=>opening};
}
