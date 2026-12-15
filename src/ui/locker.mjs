import {boardCard,cycleBoard} from './venues.mjs?v=124';
import {houseFor} from '../game/houses.mjs?v=124';
import {maximumFileBytes} from '../game/locker.mjs?v=124';
import {delivery} from '../game/delivery.mjs?v=124';

const copy={
  local:'Saved in this browser. Export a copy before you move to another file, browser or device.',
  recovered:'Your last save was damaged. We recovered the previous copy. Export it now to keep it safe.',
  unavailable:'This browser couldn’t save your progress. Export a copy before you leave.',
  conflict:'A newer save is open in another tab. Export this session, then reload here before playing on.',
  damaged:'We couldn’t read either local copy. Import a save to recover your progress.'
};
const flag={
  recovered:'Recovered previous save',unavailable:'Unable to save',conflict:'Save changed in another tab',damaged:'Unreadable save'
};
const stats=d=>[
  [d.xp.toLocaleString('en-GB'),'XP'],
  [Object.values(d.levelStars||{}).reduce((n,x)=>n+x,0),'Stars'],
  [Object.keys(d.cabinet?.earned||{}).length,'Trophies'],
  [d.tour?.year||'–','Tour year'],
  [d.physical?.legs||0,'Real legs']
].map(([n,label])=>`<span><b>${n}</b>${label}</span>`).join('');
const attr = v=>typeof v==='boolean'?String(v):v;
const dates=n=>new Date(n).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const settings = {
  hand:['leftHanded','Throwing hand',[[false,'Right'],[true,'Left']]],
  grip:['grip','Grip camera',[['off','Dart only'],['one','Light'],['two','Warm'],['three','Tan'],['four','Brown'],['five','Deep']]],
  mode:['aimMode','Throw controls',[['oche','Oche'],['2beat','2-beat'],['3beat','3-beat'],['scatter','Instant']]],
  release:['flick','Oche release',[[false,'Timed lift'],[true,'Flick']]],
  line:['delivery','Flight',[['float','Float'],['classic','Classic'],['drive','Drive']]],
  favourite:['favDouble','Preferred finish',[['D20','Tops'],['D16','D16'],['D18','D18']]],
  pace:['difficulty','Your timing',[['adaptive','Adaptive'],['relaxed','Relaxed'],['league','League'],['pro','Pro']]],
  camera:['stillCamera','Camera',[[false,'Broadcast'],[true,'Still']]],
  guide:['sight','Aim indicator',[[true,'On board'],[false,'Pad only']]],
  calls:['commentary','Live commentary',[['stadium','Tour & club'],['all','All matches'],['captions','Captions'],['off','Off']]],
  bar:['quietBar','Match banter',[[false,'On'],[true,'Off']]],
  room:['venueMood','Venue',[['auto','Auto'],['boozer','Pub'],['sunday','Sunday'],['league','County'],['ally_pally','Arena']]]
};

export function createLocker({mastery, change, board, afterRestore, darts, commentary, form, tryBoard, setFeet, controls, angles, addBetaDetails}) {
  const el=document.createElement('dialog');
  el.id='recovery-dialog';
  el.setAttribute('aria-labelledby','locker-name');
  document.body.append(el);
  const trigger=document.querySelector('[data-room="locker"]');
  const badge=document.getElementById('storage-state');
  let preview='pub';
  let page='throw', upload=null, busy=false, serial=0;
  let pack=location.protocol==='file:'?'Game and cast included in this file.':'Checking offline availability…';
  let hasPack=false,fetching=false;
  function paintPack(){
    const line=el.querySelector('#offline-copy'),download=el.querySelector('[data-safe=voices]');
    if(line)line.textContent=pack;
    if(download){download.hidden=hasPack||location.protocol==='file:'||!navigator.serviceWorker;download.disabled=fetching;}
  }
  async function offline(keep=false){
    if(fetching||location.protocol==='file:')return;
    if(!navigator.serviceWorker){pack='Offline install needs a secure browser connection.';paintPack();return;}
    fetching=true;
    pack=keep?'Saving the cast…':'Checking offline availability…';paintPack();
    let channel,timer;
    try{
      const timeout=new Promise((_,reject)=>{timer=setTimeout(reject,keep?180000:16000);});
      const reg=await Promise.race([navigator.serviceWorker.ready,timeout]);
      if(!reg?.active||reg.scope!==new URL('./',location.href).href)throw Error();
      channel=new window.MessageChannel();
      const complete=new Promise((resolve,reject)=>{
        channel.port1.onmessage=({data})=>{
          if(data.state==='unavailable'){reject();return;}
          hasPack=data.total>0&&data.saved===data.total;
          pack=data.state==='progress'?'Saving voices · '+data.saved+' / '+data.total:
            hasPack?'Game and all '+data.saved+' cast clips ready offline.':
            'Game ready. '+data.saved+' of '+data.total+' voice clips saved here. '+(keep?'Reconnect and retry to finish.':'Keep the rest to hear the whole cast offline.');
          paintPack();
          if(data.state==='ready')resolve();
        };
        reg.active.postMessage(keep?'keep-voices':'voice-status',[channel.port2]);
      });
      await Promise.race([complete,timeout]);
    }catch{pack='Offline copy unavailable. Check your connection and browser storage, then try again.';}
    finally{clearTimeout(timer);channel?.port1.close();fetching=false;paintPack();}
  }
  const action=(name,text,s='')=>`<button data-safe="${name}" class="${s}">${text}</button>`;
  function sync(){
    const state=mastery.journal.status;
    trigger.classList.toggle('warning',state!=='local');
    badge.hidden=state==='local';
    badge.textContent=flag[state]||'';
    if(el.open && page==='save' && !upload)render();
  }
  function syncCalls(){
    if(!el.open||page!=='room')return;
    const [key,,items]=settings.calls;
    const selected=mastery.data[key]??items[0][0];
    for(const b of el.querySelectorAll('[data-option="calls"]'))
      b.setAttribute('aria-pressed',String(items[b.dataset.index][0]===selected));
  }
  function field(id){
    const [prop,name,items]=settings[id];
    const current=attr(mastery.data[prop]??items[0][0]);
    return `<section class="gear-choice"><h3>${name}</h3><div role="group" aria-label="${name}">${items.map(([v,label],i)=>
      `<button data-option="${id}" data-index="${i}" aria-pressed="${current===attr(v)}">${label}</button>`).join('')}</div></section>`;
  }
  const notice=()=>el.querySelector('[role=status]');
  function render(){
    const d=mastery.data;
    const phrase={
      oche:d.flick?'Pick a target, pull down and flick up through the line.':'Pick a target, pull down to lock the line and lift on green.',
      '2beat':'Stop the horizontal marker, then set the height.',
      '3beat':'Set your focus first. Stop the horizontal line, then the height.',
      scatter:'Pick a bed to throw at once. Grouping still depends on your form.'
    };
    let content;
    if(page==='throw')content=`
      ${field('hand')}${field('mode')}
      <p>${phrase[d.aimMode]||phrase.oche}</p>
      ${d.aimMode==='oche'?field('release')+field('line')+'<p>'+delivery(d.delivery).help+'</p>':''}
      ${action('devices','Touch, keys &amp; controller &nbsp; ›')}
      ${d.aimMode==='oche'?action('stance','Set your feet &nbsp; ›'):''}
      ${action('angles','Dart angles &amp; markers &nbsp; ›')}
      ${field('favourite')}${field('pace')}
      <p>This sets your aim and the Academy timer. Adaptive adjusts as you play. Choose Rival form before a match to set your opponent’s skill.</p>
      ${action('form','My stats &nbsp; ›')}`;
    if(page==='room')content=`
      ${field('room')}
      ${d.venueMood==='auto'||!d.venueMood?
        '<p>Auto follows your Academy level or fixture. Preview the boards below without changing your matches.</p>'+boardCard(preview,true):
        boardCard(houseFor(d.venueMood,false),false)}
      ${field('camera')}${field('guide')}${field('grip')}
      <p>The grip appears in wide matches and Throw Lab with Oche controls and the Broadcast camera. Still steadies the board and shortens walk-ons.</p>
      ${field('bar')}${field('calls')}
      ${action('box','Visit the commentary box &nbsp; ›')}
      <aside class="locker-board"><b>At a real board?</b><p>Keep score and practise the subtraction on your own throws.</p>
      ${action('board','Use my board &nbsp; ›')}</aside>`;
    if(page==='save'){
      content=`<div class="locker-numbers">${stats(d)}</div><p>${copy[mastery.journal.status]}</p>
      ${action('export','Export save &nbsp; ↓','primary')}${action('pick','Import save')}
      <input type="file" accept="application/json,.json" hidden>
      ${mastery.journal.undo()?action('undo','Previous restore point'):''}
      <p>Includes Academy, match records, trophies, Tour results and controls. Unfinished legs stay on this device.</p>
      <aside class="locker-board"><b>Offline play</b><p id="offline-copy"></p>
      ${action('voices','Keep voices offline · 16 MB')}</aside>`;
    }
    if(upload)content=`<h3>Current player</h3><div class="locker-numbers">${stats(d)}</div>
      <h3>Saved ${dates(upload.saved)}</h3><div class="locker-numbers imported">${stats(upload.player)}</div>
      <p>This replaces your local player, including progress and preferences. You can undo the import from this screen.</p>
      ${action('restore','Restore &amp; reload','primary')}${action('cancel','Keep current player')}`;
    el.innerHTML=`<header><div><small>East End Darts Club</small><h2 id="locker-name">Player locker</h2></div>
      <button aria-label="Close locker" data-safe="close">×</button></header>
      <nav aria-label="Locker sections">${[['throw','Throw'],['darts','Darts'],['room','Room'],['save','Saves']].map(([id,label])=>
        `<button data-safe="${id}" aria-pressed="${id===page}">${label}</button>`).join('')}</nav>
      <article>${content}<p aria-live="polite" role="status"></p></article>`;
    if(page==='save'&&!upload)addBetaDetails?.(el.querySelector('.locker-board'));
    paintPack();
  }
  function open(next='throw'){
    upload=null;page=next;serial++;
    render();
    el.showModal();
    if(page==='save')offline();
  }
  function inspect(raw){
    try {
      upload={...mastery.preview(raw),raw};
      render();
      el.querySelector('[data-safe=cancel]').focus();
    } catch(err){notice().textContent=err.message;}
  }
  el.addEventListener('change',async e=>{
    const file=e.target.files?.[0];
    if(!file)return;
    e.target.value='';
    if(file.size>maximumFileBytes){notice().textContent='Choose a player save up to 5 MB.';return;}
    const token=++serial;
    let raw;
    try { raw=await file.text(); } catch { if(serial===token)notice().textContent='Couldn’t read that file.';return; }
    if(token===serial && el.open && page==='save')inspect(raw);
  });
  function download(){
    let file;
    try {file=mastery.exportRecord();}
    catch { notice().textContent='Couldn’t verify your record. Your existing save has not changed.';return; }
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([file],{type:'application/json'}));
    a.download='Chalk-and-Glory-'+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    notice().textContent='Keep the downloaded JSON file somewhere safe.';
  }
  el.addEventListener('change',e=>{
    if(e.target.matches('[data-grounds]'))preview=cycleBoard(e.target);
  });
  el.addEventListener('click',e=>{
    const target=e.target.closest('button');
    if(!target||busy)return;
    const {safe,option,index,card}=target.dataset;
    if(card){
      if(card==='play'){
        const ground=target.closest('.board-guide').dataset.view;
        el.close();
        tryBoard(ground);
      }else preview=cycleBoard(target);
      return;
    }
    if(option){
      const [key,,choices]=settings[option];
      const top=el.querySelector('article').scrollTop;
      const value=choices[index][0];
      mastery.data[key]=value;
      change(key,value);
      mastery.save();
      render();
      el.querySelector('article').scrollTop=top;
      el.querySelector(`[data-option="${option}"][data-index="${index}"]`)?.focus({preventScroll:true});
      return;
    }
    if(safe==='close'){el.close();return;}
    if(safe==='box'){
      // The shared desk updates mastery before the change bubbles.
      // Its close event can arrive after focus has returned here.
      commentary(el)?.addEventListener('change',syncCalls);
      return;
    }
    if(safe==='angles'){angles(target,()=>{el.close();tryBoard();});return;}
    if(safe==='devices'){controls();return;}
    if(safe==='stance'){setFeet(target);return;}
    if(safe==='form'){form(el,target);return;}
    if(safe==='voices'){offline(true);return;}
    if(safe==='darts'){darts();return;}
    if(safe==='board'){el.close();board(()=>open('room'));return;}
    if(safe==='export'){download();return;}
    if(safe==='pick'){el.querySelector('input').click();return;}
    if(safe==='undo'){inspect(mastery.journal.undo());return;}
    if(safe==='restore'&&upload){
      busy=true;
      if(mastery.restore(upload.raw)){ afterRestore(); return; }
      notice().textContent='Couldn’t restore. '+copy[mastery.journal.status];
      busy=false;
      return;
    }
    serial++;
    upload=null;
    page=safe==='cancel'?'save':safe;
    render();
    if(page==='save')offline();
    el.querySelector(`[data-safe="${page}"]`)?.focus({preventScroll:true});
  });
  window.addEventListener('player-storage',sync);
  sync();
  return {open, get visible(){return el.open;}};
}
