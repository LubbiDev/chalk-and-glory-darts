import { confirmAction } from './pause.mjs?v=183';
import { rooms,roomFor } from '../game/interval.mjs?v=183';
import { rivalById } from '../game/circuit.mjs?v=183';

const names={match:'Match Night',show:'Showtime',events:'Club nights',season:'World Tour',pub:'Pub Challenge'};
const phase={
  miss_check:'Call what’s left after the miss.',
  chalk_visit:'Call the points scored this visit.',
  chalk_rem:'Subtract the visit and call what’s left.',
  festival_count:'Call this visit’s points.'
};
// A paused leg can still be waiting for a calculation. Name only the
// beds the player saw and the next action. Never derive a running score.
function inHand(v){
  const beds=v?.darts||[],left=3-beds.length;
  const placed=beds.length?beds.join(', ')+' down · ':'';
  return placed+left+(left===1?' dart':' darts')+' left';
}
export function savedVisit(c,rv){
  const m=c.match,v=c.visit,visit='Visit '+m.visitNum+' · ';
  if(c.turn==='away')return (m.event?.team?.length>1?'Away side':rv.short)+' to throw · Visit restarts';
  if(v?.phase==='chalk_visit')return visit+'Call the visit total';
  if(v?.phase==='chalk_rem'||v?.phase==='miss_check')return visit+'Call what’s left';
  if(v?.phase==='festival_count')return visit+'Call this visit’s points';
  return visit+inHand(v);
}
function prompt(c,rv){
  if(c.turn==='away')return savedVisit(c,rv);
  const v=c.visit;
  if(phase[v?.phase])return phase[v.phase];
  return v?.darts?.length?inHand(v):'Your throw. Three darts in hand.';
}
export function createInterval({cards,resume,browse}) {
  const el=document.createElement('dialog');
  el.id='interval';
  el.setAttribute('aria-labelledby','interval-name');
  document.body.append(el);
  const originals=new Map();
  for(const room of rooms){
    const button=document.querySelector(`#foyer [data-room="${room}"]`);
    const tag=button.querySelector('.tile-tag');
    const line=room==='match'?button.querySelector('small'):null;
    const img=button.querySelector('img');
    originals.set(room,{button,tag,copy:tag?.textContent,line,detail:line?.textContent,img,src:img?.getAttribute('src')});
  }
  const last=document.getElementById('last-leg');
  let recent;
  // Two physical competition tiles, three independent local scorecards.
  // A paused league/cup remains the first choice on Club Nights. The
  // Pub Challenge remains accessible through its own calendar there.
  const edition=mode=>mode==='season'?3:mode==='pub'?2:undefined;
  const get=mode=>edition(mode)?cards.get('season',edition(mode)):cards.get(mode);
  const clear=mode=>edition(mode)?cards.clear('season',edition(mode)):cards.clear(mode);
  const route=(mode,card)=>mode==='season'&&card?.match.event?.edition!==3?'pub':mode;
  const tileCard=mode=>get(mode)||(mode==='events'?get('pub'):null);
  function consider(mode,card){
    if(card&&(!recent||card.saved>recent.card.saved))recent={mode,card};
  }
  function refresh(){
    recent=null;
    consider('pub',get('pub'));
    for(const [mode,tile] of originals){
      const {button,tag,copy,line,detail,src}=tile;
      const current=tileCard(mode);
      const slot=mode==='events'&&current?.match.event?.kind==='tour'?'pub':mode;
      button.toggleAttribute('data-in-play',!!current);
      const rv=current&&rivalById(current.rival);
      if(tag)tag.textContent=rv?'Saved · '+rv.short:copy;
      if(line)line.textContent=rv?'Match options':detail;
      if(rv&&!tile.img){
        tile.img=document.createElement('img');
        tile.img.alt='';
        button.prepend(tile.img);
      }
      if(tile.img){
        if(rv||src){
          const url=rv?.portrait||src;
          if(tile.img.getAttribute('src')!==url)tile.img.src=url;
        }else{tile.img.remove();tile.img=null;}
      }
      consider(slot,current);
      if(current)button.title='Resume '+names[slot]+' against '+rv.name+' or browse '+names[mode];
      else button.removeAttribute('title');
    }
    last.dispatchEvent(new Event('fixture'));
  }
  // Resume what the player saw. If another tab changed this scorecard,
  // show the new choice instead of resuming or ending a different leg.
  function same(a,b){
    return !!a&&!!b&&a.saved===b.saved&&JSON.stringify(a)===JSON.stringify(b);
  }
  function proceed(mode,shown,action='resume'){
    mode=route(mode,shown);
    const current=get(mode);
    if(!same(current,shown)){refresh();if(current)offer(mode);return;}
    if(action==='end'){clear(mode);refresh();return;}
    // Direct Resume leg may come from the other calendar. Only change
    // slots after confirming the full card still matches what was shown.
    if(edition(mode)&&!cards.activateTour(edition(mode))){
      refresh();
      confirmAction({mode:names[mode],title:'Can’t switch saves',
        detail:'The save changed or could not be updated. Reload the game before resuming.',
        action:'Close',safe:'Back',accept(){}});
      return;
    }
    resume(current);
  }
  function latest(){if(recent)proceed(recent.mode,recent.card);else refresh();}
  function startNew(event,show,begin){
    const mode=route(roomFor(event,show),{match:{event}});
    const c=get(mode);
    if(!c)return begin();
    const rv=rivalById(c.rival).short;
    const saved=c.format==='bo3'?`Leg ${c.match.legNum} of three. `:'';
    confirmAction({mode:names[mode],title:'Replace saved leg?',
      detail:saved+`You ${c.match.playerScore} – ${c.match.rivalScore} ${rv}. Starting a new match replaces this save. Completed results stay on your record.`,
      action:'Start new match',safe:'Keep leg',danger:true,accept(){
        if(!same(get(mode),c))return startNew(event,show,begin);
        clear(mode);refresh();begin();
      }
    });
  }
  function offer(mode){
    if(!rooms.includes(mode)&&mode!=='pub')return false;
    if(mode==='events'&&!get('events'))mode='pub';
    const c=get(mode);
    if(!c)return false;
    const m=c.match,rv=rivalById(c.rival),title=m.event?.title||names[mode];
    const normal=m.event?.kind==='friendly'&&!m.event.situation&&!m.event.filmLeg;
    const info=(normal?(c.format==='bo3'?null:'Friendly'):m.event?.round)||(c.format==='bo3'?'Leg '+m.legNum+' · '+m.legsYou+'–'+m.legsRival:'Single leg');
    const game=m.event?.kind==='night'||m.event?.situation||m.event?.filmLeg?'Double out':{'301di':'301 Double In','501di':'501 Double In','cricket':'Cricket','quad':'Quadruples'}[c.game]||c.game;
    const you=m.playerScore;
    const them=m.rivalScore;
    // Use the start of the visit. Never reveal a pending answer.
    el.innerHTML=`<header><small>${names[mode]} &nbsp; / &nbsp; Saved here</small>
      <button data-leg="return" aria-label="Close">×</button></header>
      <article><img alt="" src="${rv.portrait}"><h2 id="interval-name"></h2><p></p>
      <section class="interval-score"><div>You <b>${you}</b></div><div>${rv.short} <b>${them}</b></div></section>
      <small>${m.festival?'Points before visit':'Visit '+m.visitNum+' · Starting scores'}</small></article>
      <footer><p>${prompt(c,rv)}</p><button data-leg="resume">Resume leg &nbsp; ›</button>
      <div><button data-leg="browse">${mode==='pub'?names.events:names[mode]} &nbsp; ›</button><button data-leg="discard">End leg</button></div></footer>`;
    el.querySelector('h2').textContent=title;
    el.querySelector('article p').textContent=game+' · '+info;
    el.onclick=e=>{
      const id=e.target.closest('button')?.dataset.leg;
      if(!id)return;
      if(id==='discard'){
        el.querySelector('footer p').textContent='End this leg without a result? Your completed legs stay saved.';
        el.querySelector('footer div').innerHTML='<button data-leg="stay">Keep leg</button><button data-leg="end">Yes, end leg</button>';
        el.querySelector('[data-leg=stay]').focus();
        return;
      }
      if(id==='stay'){el.close();offer(mode);return;}
      el.close();
      if(id==='resume'||id==='end')proceed(mode,c,id);
      if(id==='browse')browse(mode==='pub'?'events':mode);
    };
    el.showModal();
    el.querySelector('[data-leg=resume]').focus({preventScroll:true});
    return true;
  }
  refresh();
  window.addEventListener('storage',refresh);
  return {refresh,offer,latest,proceed,startNew,get recent(){return recent;},get:tileCard};
}
