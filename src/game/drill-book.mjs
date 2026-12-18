// Personal bests and favourites belong to this browser. The active game
// belongs to one tab, independent of the 301 / Blacks & Whites checkpoint.
import {playerKey} from './config.mjs?v=165';
import {game,settings,localDay} from './drill-library.mjs?v=165';
import {encodeLog,decodeLog} from './drill-save.mjs?v=165';

const prefix=playerKey('chalk_glory_practice_1.');
const store=tab=>globalThis[tab?'sessionStorage':'localStorage'];
// A previous points or legs total cannot tell us how many darts won the race.
function scoreKey(card,option,day){
  const id=card.id+(card.winDarts?'.win-darts':'');
  return 'best.'+id+'.'+option+(option==='today'?'.'+(day%(card.id==='waiting-room'?7:20)):'');
}
const clean=ids=>Array.isArray(ids)?[...new Set(ids)].filter(id=>game(id)):[];
function browser(){
  return {
    get:(name,tab)=>store(tab).getItem(prefix+name),
    save:(name,value,tab)=>store(tab).setItem(prefix+name,value),
    remove:(name,tab)=>store(tab).removeItem(prefix+name)
  };
}

export function practiceBook(opponents,storage=browser()){
  const memory=new Map();
  let checkpoint=null,working=true,storable=true;
  function readSaved(key,tab=false){
    try{
      if(!memory.has(key)){
        const value=storage.get(key,tab);
        if(value?.length<=500000)return value;
      }
    }catch{}
    return memory.get(key)??null;
  }
  function save(key,value,tab=false){
    try{
      if(value===null)storage.remove(key,tab);
      else storage.save(key,value,tab);
      memory.delete(key);
      return true;
    }catch{
      memory.set(key,value);
      return false;
    }
  }
  function getList(key){
    try{return clean(JSON.parse(readSaved(key)||'[]'))}catch{return []}
  }
  const stars=()=>getList('stars');
  const recent=()=>getList('recent');
  function star(card){
    const ids=stars(),fave=!ids.includes(card.id);
    working=save('stars',JSON.stringify(fave?[card.id,...ids]:ids.filter(id=>id!==card.id)));
    return fave;
  }
  function started(card,variant){
    working=save('recent',JSON.stringify([card.id,...recent().filter(id=>id!==card.id)].slice(0,8)));
    working=save('option.'+card.id,variant)&&working;
  }
  function option(card){
    const list=settings(card),stored=readSaved('option.'+card.id);
    return list.find(([id])=>id===stored)?.[0]??list[0][0];
  }
  function best(card,variant,day=localDay()){
    const n=readSaved(scoreKey(card,variant,day));
    return typeof n==='string'&&n!==''&&Number.isFinite(+n)&&String(+n)===n?+n:null;
  }
  function finish(s){
    const {card,view,ctx:{variant}}=s;
    if(!view.outcome||card.partner||!Number.isFinite(view.record))return null;
    const score=view.record,prior=best(card,variant,s.ctx.day);
    const improved=prior===null||(card.lower?score<prior:score>prior);
    if(improved)working=save(scoreKey(card,variant,s.ctx.day),String(score));
    return {score,improved,prior};
  }
  function clear(){
    checkpoint=null;
    storable=save('game',null,true);
  }
  function read(){
    if(!checkpoint)checkpoint=decodeLog(readSaved('game',true),game,opponents);
    return checkpoint;
  }
  function keep(session,log,pausedMs){
    if(session.view.outcome){clear();return}
    const text=encodeLog(log,pausedMs);
    checkpoint={session,log,pausedMs,opponent:log.opponent};
    const wrote=save('game',text||null,true);
    storable=!!text&&wrote;
  }
  return {star,stars,recent,started,option,best,finish,clear,read,keep,
    get checkpoint(){return checkpoint},get storable(){return storable},get working(){return working}};
}
