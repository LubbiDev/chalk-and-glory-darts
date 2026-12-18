import {boardCard,cycleBoard} from './venues.mjs?v=183';
import {houseFor} from '../game/houses.mjs?v=183';
import {maximumFileBytes} from '../game/locker.mjs?v=183';
import {delivery} from '../game/delivery.mjs?v=183';
import {readHold,stanceName} from '../game/hold.mjs?v=183';
import {entryOptions,entryChoice} from '../game/entry.mjs?v=183';
import {positionName} from '../game/footwork.mjs?v=183';
import {boothModes} from '../game/commentary.mjs?v=183';

const copy={
  local:'Saved here. To move your player, choose Export save here, then Import save in the new app or browser.',
  recovered:'Your last save was damaged. We recovered the previous copy. Export it now to keep it safe.',
  unavailable:'This browser couldn’t save your progress. Export a copy before you leave.',
  conflict:'A different save is on this device. Export this session, then reload before playing on.',
  incomplete:'This Tour record is incomplete. Your last save is safe. Reload before playing on.',
  damaged:'We couldn’t read either save. Autosave is paused. Import a good copy to recover your player. Export only saves this session.'
};
const flag={
  recovered:'Recovered previous save',unavailable:'Unable to save',conflict:'Different save found',damaged:'Autosave paused',incomplete:'Check Tour save'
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
  grip:['grip','Hand view',[['off','Dart only'],['one','Light'],['two','Warm'],['three','Tan'],['four','Brown'],['five','Deep']]],
  mode:['aimMode','Throw controls',[['oche','Oche'],['2beat','2-beat'],['3beat','3-beat'],['scatter','Instant']]],
  release:['flick','Oche release',[[false,'Timed lift'],[true,'Flick']]],
  line:['delivery','Flight',[['float','Float'],['classic','Classic'],['drive','Drive']]],
  favourite:['favDouble','Preferred finish',[['D20','Tops'],['D16','D16'],['D18','D18']]],
  pace:['difficulty','Your timing',[['adaptive','Adaptive'],['relaxed','Relaxed'],['league','League'],['pro','Pro']]],
  camera:['stillCamera','Camera',[[false,'Broadcast'],[true,'Still']]],
  guide:['sight','Aim indicator',[[true,'On board'],[false,'Pad only']]],
  calls:['commentary','Booth captions',Object.entries(boothModes)],
  bar:['quietBar','Pub banter',[[false,'On'],[true,'Off']]],
  room:['venueMood','Venue',[['auto','Auto'],['boozer','Pub'],['sunday','Sunday'],['league','County'],['ally_pally','Arena']]]
};

export function createLocker({mastery, change, board, afterRestore, darts, commentary, form, tryBoard, setFeet, setGrip, controls, angles, addBetaDetails}) {
  const el=document.createElement('dialog');
  el.id='recovery-dialog';
  el.setAttribute('aria-labelledby','locker-name');
  document.body.append(el);
  const trigger=document.querySelector('[data-room="locker"]');
  const badge=document.getElementById('storage-state');
  let preview='pub';
  let page='throw', upload=null, busy=false, serial=0;
  let pack=location.protocol==='file:'?'Game and cast included in this file.':'Checking offline availability…';
  let hasPack=false,fetching=false,repair=false;
  function paintPack(){
    const line=el.querySelector('#offline-copy'),download=el.querySelector('[data-safe=voices]');
    if(line)line.textContent=pack;
    if(download){
      download.hidden=hasPack||location.protocol==='file:'||!navigator.serviceWorker;
      download.textContent=repair?'Repair offline game':'Keep voices offline · 16 MB';
      download.disabled=fetching;
    }
  }
  async function offline(keep=false){
    if(fetching||location.protocol==='file:')return;
    if(!navigator.serviceWorker){pack='Offline install needs a secure browser connection.';paintPack();return;}
    fetching=true;
    const request=keep?(repair?'repair-game':'keep-voices'):'voice-status';
    pack=!keep?'Checking offline availability…':repair?'Restoring missing game files…':'Saving the cast…';paintPack();
    let channel,timer;
    try{
      const timeout=new Promise((_,reject)=>{timer=setTimeout(reject,keep?180000:16000);});
      const reg=await Promise.race([navigator.serviceWorker.ready,timeout]);
      if(!reg?.active||reg.scope!==new URL('./',location.href).href)throw Error();
      channel=new window.MessageChannel();
      const complete=new Promise((resolve,reject)=>{
        channel.port1.onmessage=({data})=>{
          if(data.state==='unavailable'){reject();return;}
          repair=data.state==='incomplete';
          if(repair){
            hasPack=false;pack='Some game files are missing. Connect to the internet to restore them.';
            resolve();return;
          }
          hasPack=data.total>0&&data.saved===data.total;
          pack=data.state==='progress'?'Saving voices · '+data.saved+' / '+data.total:
            hasPack?'Game and all '+data.saved+' cast clips ready offline.':
            'Game ready. '+data.saved+' of '+data.total+' voice clips saved here. '+(request==='keep-voices'?'Reconnect and retry to finish.':'Keep the rest to hear the whole cast offline.');
          paintPack();
          if(data.state==='ready')resolve();
        };
        reg.active.postMessage(request,[channel.port2]);
      });
      await Promise.race([complete,timeout]);
    }catch{pack='Offline copy unavailable. Check your connection and browser storage, then try again.';}
    finally{clearTimeout(timer);channel?.port1.close();fetching=false;paintPack();}
  }
  const action=(name,text,s='')=>`<button data-safe="${name}" class="${s}">${text}</button>`;
  const edit=(id,label)=>action(id,`<span>${label}</span><strong></strong><i aria-hidden="true">›</i>`,'locker-setup');
  function syncSetup(){
    const d=mastery.data,g=readHold(d.hold);
    const summary={
      stance:stanceName(d.stance)+' · '+positionName(d.ocheSide),
      angles:entryOptions[entryChoice(d.entryStyle)],
      hold:g.fingers+' fingers · '+g.position
    };
    for(const [name,value] of Object.entries(summary)){
      const row=el.querySelector('[data-safe="'+name+'"] strong');
      if(row)row.textContent=value;
    }
    const badge=el.querySelector('[data-gear-state]');
    if(badge){
      const status=mastery.journal.status;
      badge.textContent=status==='local'?'Saved on this device':flag[status]||'Check your save';
      badge.classList.toggle('warning',status!=='local');
    }
  }
  function sync(){
    const state=mastery.journal.status;
    trigger.classList.toggle('warning',state!=='local');
    badge.hidden=state==='local';
    badge.textContent=flag[state]||'';
    if(el.open && page==='save' && !upload)render();
    else if(el.open)syncSetup();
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
  const statusLine='<p role="status" aria-live="polite"></p>';
  function notice(message){
    const line=el.querySelector('[role=status]');
    if(!line)return;
    line.textContent=message;
    line.scrollIntoView({block:'nearest'});
  }
  function render(){
    const d=mastery.data;
    const phrase={
      oche:d.flick?'Pull to TURN, flick straight up and lift where you started. Space still uses timing.':'Press the pad on green to set left or right. Pull past PAUSE. Lift on either green pass for height.',
      '2beat':'Aim, then stop each marker on green. Line sets left or right. Height sets high or low.',
      '3beat':'Stop Focus on green to slow the next two markers. Then lock Line and Height on green.',
      scatter:'Pick a bed to throw at once. Random spread depends on the game and score.'
    };
    let content;
    if(page==='throw')content=`
      <section class="locker-fit">
        <div class="gear-state"><h3>My setup</h3><span role="status" data-gear-state></span></div>
        ${edit('stance','Set your feet')}
        ${edit('angles','Dart angles')}
        ${edit('hold','My grip')}
      </section>
      ${field('hand')}${field('mode')}
      <p>${phrase[d.aimMode]||phrase.oche}</p>
      ${d.aimMode==='oche'?field('release')+field('line')+'<p>'+delivery(d.delivery).help+'</p>':''}
      ${d.aimMode!=='oche'?'<p>Your stance and hand view apply to Oche throws.</p>':''}
      ${action('devices','Touch, keys &amp; controller &nbsp; ›')}
      ${field('favourite')}${field('pace')}
      <p>Adjusts aiming and the Academy timer. Set opponent skill separately with Rival form.</p>
      ${action('form','My stats &nbsp; ›')}`;
    if(page==='room')content=`
      ${field('room')}
      ${d.venueMood==='auto'||!d.venueMood?
        '<p>Auto follows your Academy level or fixture. Preview the boards below without changing your matches.</p>'+boardCard(preview,true):
        boardCard(houseFor(d.venueMood,false),false)}
      ${field('camera')}${field('guide')}${field('grip')}
      <p>Oche shows your hand when there’s room below the board. Still shortens walk-ons.</p>
      ${field('bar')}${field('calls')}
      <p>Des and Monty call matches in writing. Text only hides the live camera on Tour and Club Nights.</p>
      ${action('box','Visit the commentary box &nbsp; ›')}
      <aside class="locker-board"><b>At a real board?</b><p>Keep score and practise the subtraction on your own throws.</p>
      ${action('board','Use my board &nbsp; ›')}</aside>`;
    if(page==='save'){
      const paused=mastery.journal.status==='damaged';
      const actions=paused
        ? action('pick','Import save','primary')+action('export','Export this session &nbsp; ↓')
        : action('export','Export save &nbsp; ↓','primary')+action('pick','Import save');
      content=`<div class="locker-numbers">${stats(d)}</div><p>${copy[mastery.journal.status]}</p>
      ${actions}${statusLine}
      <input type="file" accept="application/json,.json" hidden>
      ${mastery.journal.undo()?action('undo','Previous restore point'):''}
      <p>Includes Academy, match records, trophies, Tour results and controls. The file excludes unfinished legs.</p>
      <aside class="locker-board"><b>Offline play</b><p id="offline-copy"></p>
      ${action('voices','')}</aside>`;
    }
    if(upload)content=`<h3>Current player</h3><div class="locker-numbers">${stats(d)}</div>
      <h3>Saved ${dates(upload.saved)}</h3><div class="locker-numbers imported">${stats(upload.player)}</div>
      <p>Restoring replaces this player and clears unfinished legs here. Undo restores progress and settings only.</p>
      ${action('restore','Restore &amp; reload','primary')}${action('cancel','Keep current player')}${statusLine}`;
    el.innerHTML=`<header><div><small>East End Darts Club</small><h2 id="locker-name">Player locker</h2></div>
      <button aria-label="Close locker" data-safe="close">×</button></header>
      <nav aria-label="Locker sections">${[['throw','Throw'],['darts','Darts'],['room','Room'],['save','Saves']].map(([id,label])=>
        `<button data-safe="${id}" aria-pressed="${id===page}">${label}</button>`).join('')}</nav>
      <article>${content}</article>`;
    if(page==='save'&&!upload)addBetaDetails?.(el.querySelector('.locker-board'));
    paintPack();
    syncSetup();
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
    } catch(err){notice(err.message);}
  }
  el.addEventListener('change',async e=>{
    const file=e.target.files?.[0];
    if(!file)return;
    e.target.value='';
    if(file.size>maximumFileBytes){notice('Choose a player save up to 5 MB.');return;}
    const token=++serial;
    let raw;
    try { raw=await file.text(); } catch { if(serial===token)notice('Couldn’t read that file.');return; }
    if(token===serial && el.open && page==='save')inspect(raw);
  });
  function download(report=notice){
    let file;
    try {file=mastery.exportRecord();}
    catch { report('Couldn’t verify your record. Your existing save has not changed.');return; }
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([file],{type:'application/json'}));
    a.download='Chalk-and-Glory-'+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    report('Keep the downloaded JSON file somewhere safe.');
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
      // Keep controls under the pointer and keep controller focus. Only
      // these choices change which explanatory rows the tab needs.
      if(!['mode','release','line','room'].includes(option)){
        for(const b of el.querySelectorAll('[data-option="'+option+'"]'))
          b.setAttribute('aria-pressed',String(b===target));
        syncSetup();
        return;
      }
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
    if(safe==='angles'){angles(target,()=>{el.close();tryBoard();})?.addEventListener('close',syncSetup,{once:true});return;}
    if(safe==='devices'){controls();return;}
    if(safe==='stance'){setFeet(target)?.addEventListener('close',syncSetup,{once:true});return;}
    if(safe==='hold'){
      const top=el.querySelector('article').scrollTop;
      setGrip(target,()=>{
        if(!el.open)return;
        render();
        el.querySelector('article').scrollTop=top;
        el.querySelector('[data-safe=hold]')?.focus({preventScroll:true});
      });
      return;
    }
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
      notice('Couldn’t restore. '+copy[mastery.journal.status]);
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
  return {open,download,get visible(){return el.open;}};
}
