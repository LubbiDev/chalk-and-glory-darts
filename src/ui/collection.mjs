import {DART_SETS,getDartSetSpec} from '../game/config.mjs?v=176';
import {BOT_PROFILES} from '../bots.mjs?v=176';
import {displayDart} from '../render/showcase.mjs?v=176';

const hex=n=>'#'+n.toString(16).padStart(6,'0');
const text=(spec,owned,on)=>on?'Equipped':owned?'Unlocked':spec.unlockLabel||spec.starsNeeded+' stars';
const arrow=(way,mark,label)=>`<button data-case="${way}" aria-label="${label}">${mark}</button>`;
const swatch=s=>`style="--flight:${hex(s.flightHex)};--trim:${hex(s.trimHex)};--barrel:${hex(s.barrelHex)};--stem:${hex(s.stemHex)}"`;
const icon=spec=>`<svg viewBox="0 0 60 47" width="64" height="49" aria-hidden="true" ${swatch(spec)}>
  <g transform="rotate(-31 30 24)">
    <path d="M2 24 27 24" stroke="var(--barrel)" stroke-width="3"/>
    <path d="M19 24h35" stroke="var(--stem)" stroke-width="3"/>
    <path d="M29 24 38 10 54 10 58 24 54 38 38 38Z" fill="var(--flight)" stroke="var(--trim)"/>
    ${spec.pattern==='leopard'?'<path d="M39 16h2m3 4h2m2-6h3m2 5h2m-15 9h3m2 5h2m1-4h2" stroke-width="3" stroke="#452010"/>':
      `<path d="${spec.pattern==='chevron'?'M42 11 38 24 42 37M51 11 47 24 51 37':'M36 14 45 24 36 34 M41 10 53 24 41 38'}" stroke="var(--trim)" stroke-width="1.7" fill="none"/>`}
    <path d="M29 24h29l-4 14H38Z" fill="#04061054"/>
    <path d="M25 24h33" stroke="#fffbda80"/>
    <path d="M3 22h15l4 2-4 2H3Z" fill="var(--barrel)"/>
  </g></svg>`;

export function collectionLink(data){
  const spec=getDartSetSpec(data.dartSet);
  return `<button id="open-case" class="case-button" type="button">${icon(spec)}
    <span><small>Dart case</small>${spec.name}</span><b>View sets &nbsp; ›</b></button>`;
}

export function createCollection({mastery,equip,mesh,paint,reduce,audio}){
  const dialog=document.createElement('dialog');
  dialog.id='dart-case';
  dialog.setAttribute('aria-labelledby','case-name');
  document.body.append(dialog);
  const studio=displayDart(mesh,paint,reduce);
  dialog.innerHTML=`<header><button data-case="back">‹ &nbsp; Back</button><h2 id="case-name">Dart case</h2><b></b></header>
    <article>
      <figure aria-label="Inspect this set">
        <canvas width="1432" height="716" aria-label="Drag to turn the dart, or use the arrow keys" tabindex="0"></canvas>
        <div class="preview-flat" aria-hidden="true"></div>
        <figcaption><span>Drag to turn</span><button data-part="all" aria-pressed="true">Dart</button>
          <button data-part="barrel" aria-pressed="false">Grip</button><button data-part="flight" aria-pressed="false">Flight</button></figcaption>
      </figure>
      <div class="case-detail" aria-live="polite">
        <div class="case-switch">${arrow('previous','‹','Previous dart set')}<small></small>${arrow('next','›','Next dart set')}</div>
        <h3></h3><p></p><strong></strong><button data-case="equip">Equip</button>
      </div>
    </article>
    <nav aria-label="Available dart sets">${DART_SETS.map(s=>`<button aria-label="${s.name}" data-rack="${s.id}">${icon(s)}<span></span></button>`).join('')}</nav>`;
  const q=sel=>dialog.querySelector(sel);
  const canvas=q('canvas');
  const rack=[...dialog.querySelectorAll('[data-rack]')];
  const tabs=[...dialog.querySelectorAll('[data-part]')];
  const equipBtn=q('[data-case=equip]');
  const total=DART_SETS.length;
  let index=0,drag,origin;
  function focus(part){
    tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.part===part)));
    studio.focus(part);
  }
  function present(replace=true){
    const spec=DART_SETS[index];
    const count=DART_SETS.filter(s=>mastery.isDartSetUnlocked(s)).length;
    q('header b').innerHTML='<small>Owned</small> '+count+' / '+total;
    rack.forEach((card,i)=>{
      const s=DART_SETS[i],owned=mastery.isDartSetUnlocked(s),on=s.id===mastery.data.dartSet;
      card.setAttribute('aria-pressed',String(index===i));
      card.toggleAttribute('data-locked',!owned);
      card.querySelector('span').textContent=on?'In use':owned?'Owned':s.unlockRivalId?BOT_PROFILES[s.unlockRivalId].short:'★ '+s.starsNeeded;
      const label=s.name+', '+text(s,owned,on);
      card.title=label;
      card.setAttribute('aria-label',label);
    });
    q('.case-detail h3').textContent=spec.name;
    q('.case-detail p').textContent=spec.desc+'.';
    q('.case-switch small').textContent='Set '+String(index+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');
    const owns=mastery.isDartSetUnlocked(spec),using=spec.id===mastery.data.dartSet;
    q('.case-detail strong').textContent=owns?(using?'Your current match set':'Ready to play'):
      spec.unlockRivalId?spec.unlockLabel+' in Match Night for stars.':
      mastery.totalStars()+' / '+spec.starsNeeded+' stars · Earn stars in the Academy.';
    equipBtn.disabled=!owns;
    equipBtn.textContent=using?'Done':owns?'Use this set':'Locked';
    if(replace){
      q('.preview-flat').innerHTML=icon(spec);
      studio.show(canvas,spec.id);
      focus('all');
    }
  }
  function step(n){
    index=(index+n+total)%total;
    present();
    rack[index].focus({preventScroll:true});
  }
  function open(id){
    origin=document.activeElement;
    index=DART_SETS.indexOf(getDartSetSpec(id||mastery.data.dartSet));
    dialog.showModal();
    present();
    dialog.scrollTop=0;
    q('[data-case=back]').focus({preventScroll:true});
  }
  dialog.addEventListener('close',()=>{
    studio.stop();
    drag=null;
    if(origin?.isConnected)origin.focus({preventScroll:true});
    else document.getElementById('open-case')?.focus({preventScroll:true});
    origin=null;
  });
  dialog.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.rack){index=rack.indexOf(b);present();return;}
    if(b.dataset.part){focus(b.dataset.part);return;}
    const action=b.dataset.case;
    if(action==='back')dialog.close();
    if(action==='previous')step(-1);
    if(action==='next')step(1);
    if(action==='equip'){
      const s=DART_SETS[index];
      if(mastery.data.dartSet===s.id){dialog.close();return;}
      if(mastery.isDartSetUnlocked(s)){
        equip(s.id);
        audio.playJukeboxCoinClack();
        present(false);
      }
    }
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    studio.turn((e.clientY-drag.y)*.022,(e.clientX-drag.x)*.006);
    drag={x:e.clientX,y:e.clientY};
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  dialog.addEventListener('keydown',e=>{
    const key=e.key,dir=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
    if(!['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].includes(key))return;
    e.preventDefault();
    if(e.target===canvas)studio.turn(dir*.19,0);
    else step(dir);
  });
  return {open};
}
