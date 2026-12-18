import {medals,tiers,places,byId,shelves,award} from '../game/trophies.mjs?v=175';
const medal=id=>{
  const index=byId[id].art, col=index%4,row=(index%16)>>2;
  const x=index<16?[12.6,37.4,62.1,86.75]:[13.35,37.36,61.45,85.8];
  const y=index<16?[13.1,37.25,61.75,85.93]:[13.1,37.25,61.25,85.4];
  return `<span class="medal-art ${index<16?'enamel':'enamel alt'}" aria-hidden="true" style="--mx:${x[col]}%;--my:${y[row]}%;--ms:${index<16?439:447}%"></span>`;
};
const button=(action,text,attr='')=>`<button type="button" data-pin="${action}" ${attr}>${text}</button>`;
const date=at=>at?new Date(at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
const byDate=records=>Object.entries(records||{}).sort((a,b)=>a[1].at-b[1].at);

export function createCabinet({mastery,audio,train,holdingResult=()=>false}){
  const dialog=document.getElementById('trophy-case');
  const toast=document.getElementById('trophy-pop');
  const home=document.querySelector('[data-room=trophies]');
  const buttonBadge=document.getElementById('club-enamel');
  let current='breakfast',timer=null,returnTo=null,queue=[],animating=false;
  function refresh(){
    const book=mastery.data.cabinet, n=Object.keys(book.earned).length;
    home.querySelector('small').textContent=n+' / '+medals.length;
    home.setAttribute('aria-label',`Trophy Cabinet, ${n} of ${medals.length} unlocked`);
    buttonBadge.innerHTML=book.pinned?medal(book.pinned):'';
    const hud=document.querySelector('#brand-plate .medal-display');
    if(hud)hud.innerHTML=buttonBadge.innerHTML;
    const pin=document.querySelector('#trophy-watch'), m=byId[book.selected];
    pin.hidden=!m;
    if(m)pin.innerHTML=`${medal(m.id)} <span>Tracking<b>${m.name}${m.goal>1?' · '+(book.progress[m.id]||0)+'/'+m.goal:''}</b></span>`;
  }
  function dismiss(){
    clearTimeout(timer);timer=null;
    animating=false;toast.hidden=true;
    if(toast.hasAttribute('data-lesson')){
      delete toast.dataset.lesson;
      document.body.append(toast);
    }
  }
  // A marked Academy question has a natural break before the next darts.
  // Take only its confirmed pins. A pending match pin still belongs to the match.
  function takePins(lesson=false){
    const entries=queue.filter(e=>!lesson||e.where==='academy');
    queue=lesson?queue.filter(e=>e.where!=='academy'):[];
    const ids=entries.map(e=>e.id).sort((a,b)=>byId[b].tier-byId[a].tier);
    if(ids.length)current=ids[0];
    return ids;
  }
  function lesson(rank,host){
    const ids=takePins(true),m=byId[ids[0]];
    if(!rank&&!m)return false;
    dismiss();
    const more=ids.length>1?' · +'+(ids.length-1)+' more':'';
    const label=rank?'Rank up · '+Number(mastery.data.xp)+' XP':
      host&&m.id==='stamp'?'Academy pin'+more:tiers[m.tier]+' unlocked'+more;
    const detail=rank&&m?'<span>'+m.name+more+'</span>':'';
    toast.dataset.lesson='';
    toast.dataset.tier=m?.tier??2;
    toast.innerHTML=(m?medal(m.id):'')+'<div><small>'+label+'</small><b>'+(rank||m.name)+'</b>'+detail+'</div>';
    toast.hidden=false;animating=true;
    if(rank)audio.playApplause();
    else if(!document.querySelector('#pub-call:not([hidden])'))audio.playStreakChime(m.tier+1);
    timer=setTimeout(()=>{dismiss();showNext();},3400);
    if(host)dockLesson(host);
    return true;
  }
  function dockLesson(host){
    if(!toast.hasAttribute('data-lesson'))return;
    if(host && toast.parentElement===document.body){
      host.prepend(toast);
      // Trial buttons must stay put while the player reads the result.
      if(host.id==='levelup-banner')clearTimeout(timer);
    }else {dismiss();showNext();}
  }
  function occupied(){
    const body=document.body;
    // Let the entire conversation and the rival's delivery play out.
    // Desktop has an empty controls column before the player takes aim.
    // In the compact view wait for the result, even on a wide phone.
    if(!document.querySelector('#levelup-banner.show')){
      if(body.dataset.cast==='match'){
        if(window.innerWidth<=800||!body.matches('.match-desk[data-tv-throw=player]')||
          document.querySelector('#tv-score .tv-centre i.hit'))return true;
      }else if(body.dataset.tvThrow==='player')return true;
    }
    const box=window.innerWidth<1.18*window.innerHeight&&(holdingResult()||body.classList.contains('hold-finish'));
    return box||document.hidden||body.matches('.aim-open,.oche-pulling,.aiming,.gauge-active,.in-lobby')||
      document.querySelector('dialog[open],#numpad-panel.visible,#drawer-backdrop.open,#trev-theater.show,#pub-call:not([hidden])');
  }
  function showNext(){
    if(animating||!queue.length)return;
    if(occupied()){timer=setTimeout(showNext,550);return;}
    const ids=takePins();
    const id=ids[0],m=byId[id];
    toast.innerHTML=`${medal(id)}<div><small>${tiers[m.tier]}<span class="pin-earned"> unlocked</span>${ids.length>1?' · +'+(ids.length-1)+' more':''}</small><b>${m.name}</b></div>`;
    toast.dataset.tier=m.tier;
    toast.hidden=false;animating=true;
    audio.playStreakChime(m.tier+1);
    const done=()=>{dismiss();showNext();};
    const result=document.querySelector('#levelup-banner.show[data-style=match]');
    // A Golden 44 trial can begin while a deferred medal is still on screen.
    const sharedCoachSpace=document.body.dataset.level==='LEVEL_6'&&window.innerWidth<1.18*window.innerHeight;
    if(!result&&document.body.dataset.cast!=='match'&&!sharedCoachSpace){
      timer=setTimeout(done,3400);return;
    }
    // Both the next aim and a late call from the commentary box can
    // interrupt a pin. Resume it without awarding or chiming a second time.
    let left=3400;
    function hold(){
      if(left<=0){done();return;}
      const paused=!!occupied();
      if(toast.hidden!==paused)toast.hidden=paused;
      if(!paused)left-=200;
      timer=setTimeout(hold,paused?550:200);
    }
    hold();
  }
  function report(event){
    const unlocked=award(mastery.data.cabinet,event);
    if(!unlocked.length&&!['visit','leg','math','academy'].includes(event.type))return;
    mastery.save();
    if(unlocked.length||mastery.data.cabinet.selected)refresh();
    if(unlocked.length){
      queue.push(...unlocked.map(id=>({id,where:event.where})));
      if(!timer)timer=setTimeout(showNext,650);
    }
  }
  const training={
    breakfast:['Practise 301','LEVEL_4'],nein:['Play 301','LEVEL_4'],nails:['Play 301','LEVEL_4'],holiday:['Play 301','LEVEL_4'],
    champagne:['Play 301','LEVEL_4'],shanghai:['Play 301','LEVEL_4'],maximum:['Play 301','LEVEL_4'],ton:['Play 301','LEVEL_4'],
    fish:['Try 170','ice'],dough:['Try a finish','clock'],bull:['Try 170','ice'],madhouse:['Play double one','needle'],fight:['Face Dot','clock'],
    tops:['Match Night','match'],tonout:['Try 170','ice'],perfect:['Match Night','match'],first:['Match Night','match'],
    chalk:['Practise totals','LEVEL_3'],sub:['Play 301','LEVEL_4'],recovery:['Face Dot','clock'],shift:['Try a shift','CHALKER_301'],
    transfer:['My practice','check'],night:['Last Orders','orders'],league:['Pub league','league'],open:['East End Open','cup'],show:['Showtime','show'],
    pair:['Career','season'],debut:['Career','season'],queue:['Career','season'],world:['Career','season']
  };
  function render(){
    const book=mastery.data.cabinet, m=byId[current];
    const count=Object.keys(book.earned).length;
    const records=byDate(book.earned[m.id]),owned=records.length>0;
    const shelf=medals.filter(a=>a.shelf===m.shelf);
    const proof=records.map(([where,r])=>`<div><strong>${places[where]}</strong>${r.beds.length?'<b>'+r.beds.join(' · ')+'</b>':''}<time>${date(r.at)}</time></div>`).join('');
    const progress=book.progress[m.id]||0;
    const focus=document.activeElement?.dataset.pin;
    const action=owned?(book.pinned===current?'Remove pin':'Wear pin'):(book.selected===current?'Stop tracking':'Track this');
    const showcase=`<div class="tc-focus" data-tier="${m.tier}" data-owned="${owned}">
      <div class="tc-art">${medal(m.id)}</div><div class="tc-title">
      <span>${tiers[m.tier]} &nbsp; / &nbsp; ${owned?'Earned':m.goal>1?progress+' of '+m.goal:'Locked'}</span>
      <h2>${m.name}</h2></div>
      <div class="tc-detail"><p>${m.task}</p>
      ${m.goal>1?`<progress max="${m.goal}" value="${progress}" aria-label="Progress"></progress>`:''}
      ${owned?`<q>${m.flavour}</q><section class="tc-dates" aria-label="First earned in each mode">${proof}</section>`:''}
      <footer>${button(owned?'wear':'track',action,'class="tc-main"')}${!owned?button('go',training[m.id]?.[0]||'Go to Academy'):''}</footer>
      </div></div>`;
    dialog.innerHTML=`<header class="tc-head">${button('close','‹ &nbsp; Back')}<h1>Trophy Cabinet</h1><span>${count} / ${medals.length}</span></header>
      <nav aria-label="Trophy shelves">${shelves.map((name,i)=>button('shelf-'+i,name+' <b>'+medals.filter(v=>v.shelf===i&&book.earned[v.id]).length+'/8</b>',`aria-pressed="${m.shelf===i}"`)).join('')}</nav>
      <div class="tc-body">${showcase}<div class="tc-pins" aria-label="${shelves[m.shelf]}">${shelf.map(pin=>{
        const got=!!book.earned[pin.id];
        const status=book.pinned===pin.id?'Wearing':book.selected===pin.id?'Tracked':got?'Earned':pin.goal>1?(book.progress[pin.id]||0)+'/'+pin.goal:'Locked';
        return button('pin-'+pin.id,`${medal(pin.id)}<span>${pin.name}</span><small>${tiers[pin.tier]} · ${status}</small>`,`data-owned="${got}" data-tier="${pin.tier}" aria-pressed="${current===pin.id}"`);
      }).join('')}</div></div>
      <p class="tc-line">Play in the Academy, matches and Career. Only your own visits count. Hints never count towards unaided calls.</p>`;
    (dialog.querySelector('[data-pin="'+focus+'"]')||dialog.querySelector('[data-pin="pin-'+m.id+'"]'))?.focus({preventScroll:true});
  }
  function open(){
    dismiss();returnTo=document.activeElement;
    const book=mastery.data.cabinet;
    if(queue.length)current=queue[0].id;
    else if(!book.earned[current])current=book.selected||book.pinned||Object.keys(book.earned).at(-1)||current;
    queue=[];dialog.showModal();render();dialog.scrollTop=0;
  }
  dialog.addEventListener('keydown',e=>{
    const n=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);
    if(n<0||!e.target.dataset.pin?.startsWith('pin-'))return;
    e.preventDefault();
    const rowSize=getComputedStyle(dialog.querySelector('.tc-pins')).gridTemplateColumns.split(' ').length;
    const index=medals.indexOf(byId[current]);
    current=medals[(index+[-1,1,-rowSize,rowSize][n]+medals.length)%medals.length].id;
    render();dialog.querySelector('[data-pin="pin-'+current+'"]').focus();
  });
  dialog.addEventListener('click',e=>{
    const action=e.target.closest('button')?.dataset.pin;
    if(!action)return;
    const book=mastery.data.cabinet;
    if(action==='close'){dialog.close();return;}
    if(action==='go'){returnTo=null;dialog.close();train(training[current]?.[1]||'career');return;}
    if(action.startsWith('shelf-'))current=medals[Number(action.at(-1))*8].id;
    if(action.startsWith('pin-'))current=action.slice(4);
    if(action==='wear'||action==='track'){
      const prop=action==='wear'?'pinned':'selected';
      book[prop]=book[prop]===current?null:current;
      mastery.save();refresh();
      audio.playBell('ok');
    }
    render();
  });
  dialog.addEventListener('close',()=>returnTo?.focus({preventScroll:true}));
  refresh();
  return {open,report,refresh,lesson,dockLesson};
}
