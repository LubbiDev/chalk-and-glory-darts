// Coordinates the practice clock, score phone, resumable game and last
// result. The range still owns aiming, release, flight and the board.
import {R_TREBLE_OUT} from '../engine.mjs?v=176';
import {HOME_FORMS} from '../game/home-bot.mjs?v=176';
import {begin,toss,timeout,chooseSquare} from '../game/drill-session.mjs?v=176';
import {freshLog,addChoice,addHit} from '../game/drill-save.mjs?v=176';
import {game,localDay,settings} from '../game/drill-library.mjs?v=176';
import {practiceBook} from '../game/drill-book.mjs?v=176';
import {clockText,activeClock} from '../game/drill-clock.mjs?v=176';
import {opponents} from './practice-phone.mjs?v=176';
import {shelves,results,startSheet,preview,portal,details,rulesSheet} from './drill-phone.mjs?v=176';

const opponentKey=c=>c.two?'local':c.id+':'+c.form;
const opponentIds=['local',...opponents.flatMap(o=>HOME_FORMS.map(f=>o.id+':'+f))];
const wrap=s=>({...s,player:s.view.player??0,visit:s.ctx.visit,left:s.ctx.left,
  target:s.view.target??null,remaining:s.view.remaining??null,
  winner:s.view.outcome==='p1'?0:s.view.outcome==='p2'?1:null});
const fullSingle=shot=>{
  const p=shot.impact??shot;
  return shot.hit[0]==='S'&&Math.hypot(p.x,p.y)>R_TREBLE_OUT;
};
export function createDrillDesk({root,panel,show,screen,current,setup,start,square,expired,playerName}){
  const book=practiceBook(opponentIds);
  const watch=activeClock(()=>performance.now());
  let filter='picks',query='',choice=null,draft=null,previous=0,selected='',returnToScore=false;
  let lastHuman=null,log=null,record=null,timer=0,flight=false,ready=false,timed=false;
  const here=()=>current();
  const timeLeft=s=>Math.max(0,s.limit-s.ctx.elapsed-watch.ms);
  function keep(){
    const s=here();
    if(s&&!s.view.outcome&&log)book.keep(s,log,watch.ms);
  }
  function block(){
    return flight||!ready||document.hidden||document.querySelector('dialog[open]')!==null;
  }
  function tick(){
    clearTimeout(timer);
    const s=here();
    if(!timed||!s||s.view.outcome)return;
    if(block()){
      if(watch.active){watch.pause();keep()}
      return;
    }
    watch.resume();
    const left=timeLeft(s);
    if(!left){
      watch.pause();
      ready=false;
      const ended=wrap(timeout(s));
      finish(ended);expired(ended);return;
    }
    const next=clockText(left);
    const el=root.querySelector('[data-db-clock]');
    if(el&&el.textContent!==next)el.textContent=next;
    timer=setTimeout(tick,Math.min(1000,(left-1)%1000+1));
  }
  const observer=new MutationObserver(tick);
  function watchDialogs(s){
    observer.disconnect();
    timed=!!s.limit;
    if(!timed)return;
    observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  }
  function pause(){if(timed)watch.pause();clearTimeout(timer);keep()}
  document.addEventListener('visibilitychange',()=>document.hidden?pause():tick());
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',tick);
  function leave(){
    pause();observer.disconnect();timed=ready=flight=false;
    log=record=lastHuman=null;watch.reset();
  }
  function finish(s){
    observer.disconnect();clearTimeout(timer);watch.pause();
    book.clear();record=book.finish(s);
  }
  function onReadout(isReady){
    if(!here())return;
    ready=isReady;
    if(timed&&(!watch.active||!isReady))tick();
  }
  function released(){
    if(!here())return;
    flight=true;
    if(timed){watch.pause();clearTimeout(timer)}
  }
  function land(s,shot){
    const wide=fullSingle(shot),ms=watch.take();
    flight=false;ready=false;
    const next=wrap(toss(s,shot.hit,ms,wide));
    if(next.view.outcome)finish(next);
    else {
      addHit(log,shot.hit,ms,wide);
      book.keep(next,log,0);
    }
    return next;
  }
  function play(s,cfg,restored=null){
    leave();
    log=restored?.log||freshLog(s,opponentKey(cfg));
    watch.reset(restored?.pausedMs||0);
    book.started(s.card,s.ctx.variant);
    book.keep(s,log,watch.ms);
    watchDialogs(s);
    start(wrap(s),{...cfg,mark:false,two:!!s.card.partner&&cfg.two});
  }
  function resume(){
    const save=book.read();
    if(!save)return;
    const {session,opponent}=save;
    const cfg={...setup(),two:opponent==='local'};
    if(session.card.partner&&!cfg.two)[cfg.id,cfg.form]=opponent.split(':');
    play(session,cfg,save);
  }
  function enter(){
    book.read();filter='picks';query='';selected='';previous=0;
  }
  function focus(el){el?.focus({preventScroll:true})}
  function list(back=false){
    show('db-list',shelves(filter,query,book));
    if(back){
      panel.scrollTop=previous;
      const last=panel.querySelector('[data-home="db-game-'+selected+'"]');
      if(last){focus(last);last.scrollIntoView({block:'nearest'})}
    }else focus(panel.querySelector('.db-filters [aria-pressed="true"]'));
  }
  function search(){
    const input=panel.querySelector('.db-find input');
    query=input.value.slice(0,48);
    panel.querySelector('.db-results').innerHTML=results(filter,query,book);
    panel.querySelector('[data-home=db-clear]').hidden=!query;
    if(panel.scrollTop>input.offsetTop)panel.scrollTop=Math.max(0,input.offsetTop-4);
  }
  function options(restore=false){
    const el=panel.ownerDocument.activeElement;
    const active=el?.dataset.pref||el?.dataset.home,top=panel.scrollTop;
    show('db-options',startSheet(choice,draft,book));
    if(!restore)return;
    panel.scrollTop=top;
    if(active)focus(panel.querySelector('[data-pref="'+active+'"],[data-home="'+active+'"]'));
  }
  function browse(id,variant){
    const c=game(id);
    if(c)pick(c,variant&&settings(c).some(([v])=>v===variant)?variant:undefined);
    else list();
  }
  function pick(c,variant=book.option(c),fromScore=false){
    selected=c.id;
    returnToScore=fromScore;
    draft={...setup(),mark:false};
    choice=begin(c,variant,localDay());
    options();
  }
  function scores(lastShot=lastHuman){
    lastHuman=lastShot;
    const s=here();if(s)show('db-scores',details(s,book,record,timeLeft(s),playerName,lastShot));
  }
  function rules(){if(here())show('db-rules',rulesSheet(here()))}
  panel.addEventListener('input',e=>{
    if(screen()==='db-list'&&e.target.matches('.db-find input'))search();
  });
  panel.addEventListener('keydown',e=>{
    if(screen()!=='db-list'||!e.target.matches('.db-find input'))return;
    if(e.key==='Enter'){
      e.preventDefault();e.stopPropagation();
      panel.querySelector('.db-results button')?.focus();
    }
  },true);
  panel.addEventListener('change',e=>{
    if(screen()!=='db-options')return;
    const k=e.target.dataset.pref,v=e.target.value;
    if(k==='variant'&&settings(choice.card).some(([id])=>id===v)){
      choice=begin(choice.card,v,localDay());options(true);
    }
    if(k==='form'&&HOME_FORMS.includes(v)||k==='id'&&opponents.some(o=>o.id===v))draft[k]=v;
  });
  function tap(id,b){
    const view=screen(),s=here();
    if(id==='db-library'){list();return true}
    if(id==='db-resume'){resume();return true}
    if(id==='db-options'){
      if(view==='db-preview')options();
      else if(s)pick(s.card,s.ctx.variant,true);
      return true;
    }
    if(id==='db-star'){
      const c=view==='db-options'?choice?.card:s?.card;
      if(c){
        const on=book.star(c);b.textContent=on?'★':'☆';
        b.setAttribute('aria-pressed',String(on));focus(b);
      }
      return true;
    }
    if(view==='db-list'){
      if(id.startsWith('db-filter-')){filter=id.slice(10);query='';list()}
      if(id==='db-all'){filter='all';query='';list()}
      if(id==='db-clear'){const input=panel.querySelector('.db-find input');input.value='';search();input.focus()}
      if(id==='db-top'){panel.scrollTop=0;focus(panel.querySelector('.db-filters [aria-pressed="true"]'))}
      if(id.startsWith('db-game-')){
        const c=game(id.slice(8));
        if(c){previous=panel.scrollTop;pick(c)}
      }
      return true;
    }
    if(view==='db-options'){
      if(id==='db-play')play(choice,draft);
      if(id==='db-preview')show('db-preview',preview(choice));
      if(id==='db-back'){
        if(returnToScore&&s)scores();
        else list(true);
      }
      if(id==='bot'||id==='two'){
        draft.two=id==='two';options(true);
        focus(panel.querySelector('[data-home="'+id+'"]'));
      }
      return true;
    }
    if(s&&view==='db-scores'){
      if(id==='db-again'&&s.view.outcome)play(begin(s.card,s.ctx.variant,localDay()),setup());
      if(id==='db-rules')rules();
      if(id.startsWith('db-cell-')&&s.view.grid&&!s.ctx.visit.length&&!s.view.outcome){
        const n=Number(id.slice(8)),next=chooseSquare(s,n);
        if(next!==s){addChoice(log,n);book.keep(next,log,0)}
        square(wrap(next));
      }
      return true;
    }
    return false;
  }
  return {enter,browse,leave,land,released,onReadout,scores,rules,tap,
    portal:()=>portal(here(),book),clock:s=>clockText(timeLeft(s))};
}
