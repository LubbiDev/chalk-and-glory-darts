import {scoreEditor} from '../game/score-entry.mjs?v=183';
import {createFoyer} from './foyer.mjs?v=183';
import {recallPhase} from '../game/transfer.mjs?v=183';
import {scalps} from '../game/exhibition.mjs?v=183';
import { dealOrders, startOrder, callOrder, playOrder, orderHint, orderReview } from '../game/orders.mjs?v=183';
import { bedToXY, parseBedCode, bedValue } from '../engine.mjs?v=183';

const byId = id => document.getElementById(id);
const button = (action, text, style = '') => '<button class="'+style+'" data-room="'+action+'">'+text+'</button>';
const format = code => code === 'BULL' ? 'Bull' : code;

// The match and the career are mutually exclusive. No practice visit advances
// the ladder, runs down the career clock or overwrites a player's last level.
export function createMatchroom({ audio, mastery, intervals, portrait, reduce, startCareer, browse, reset, launch, paint, mark, soundChanged, report }) {
  const lobby = byId('foyer'), room = byId('orders'), score = byId('order-score'), deck = byId('order-deck');
  const announce = byId('order-announce'), boardWindow = byId('order-window');
  const photo = lobby.querySelector('[data-room=play] img');
  const cover=createFoyer({lobby,mastery,intervals,portrait,reduce});
  let mode = 'lobby', series, visit, input, sector, hint, busy, won, lost, review, history, ended;
  const scoreInput=scoreEditor();
  let keyTarget = '', previousFrame = null;
  function frame() {
    const r = boardWindow.getBoundingClientRect();
    previousFrame = { h:r.height, y:r.y + r.height/2, w:r.width, x:r.x + r.width/2 };
  }
  new ResizeObserver(frame).observe(boardWindow);
  const progress=byId('home-progress'),catalogue=progress.textContent;
  function record() {
    const stats = mastery.data.lastOrders || {};
    const stars=mastery.totalStars(), wins=scalps(mastery.data);
    const recalls=Object.values(mastery.data.notebook).filter(r=>r.due?.at<=Date.now()).length;
    const check=mastery.data.checks;
    const waiting=check.base&&!check.week&&recallPhase(check).ready;
    progress.textContent=recalls||waiting?'Recall ready':stars?stars+' ★ earned':catalogue;
    byId('home-cup').textContent=wins?wins+' / 8 in Cup':'Films & Cup';
    byId('club-record').textContent = stats.played ? stats.wins+(stats.wins === 1 ? ' win' : ' wins')+'  ·  '+stats.played+(stats.played === 1 ? ' match' : ' matches') : 'Two-dart finishes';
  }
  function show(where, focus='career') {
    mode = where;
    lobby.hidden = mode !== 'lobby';
    room.hidden = mode !== 'orders';
    document.body.classList.toggle('in-lobby', !lobby.hidden);
    document.body.classList.toggle('in-orders', !room.hidden);
    if (!lobby.hidden) { record(); intervals.refresh(); lobby.querySelector('[data-room='+focus+']')?.focus({preventScroll:true}); }
    if (!room.hidden) frame();
  }
  function exit() {
    reset();
    audio.setTensionHush(false);
    show('lobby','play');
  }
  function start(redo) {
    if (!audio.ctx) audio.unlock();
    soundChanged();
    audio.playJukeboxCoinClack();
    series = redo || dealOrders(!mastery.data.lastOrders?.played);
    review = Boolean(redo);
    won = lost = 0;
    history = [];
    ended = false;
    show('orders');
    next();
  }
  function next() {
    reset();
    scoreInput.clear();input = hint = keyTarget = '';
    sector = 0;
    busy = true;
    visit = startOrder(series[history.length]);
    render();
    fire(visit.deal.hit, true);
  }
  function fire(code, first) {
    const pt = bedToXY(code,{wireShift:first ? -.046 : .034, inner:!first && code === visit.deal.hit});
    const token = visit;
    launch(pt.x, pt.y, {
      kind:parseBedCode(code).ring, delay:first ? .27 : 0, stability:1,
      yawBias:first ? -.11 : .16, clutch:visit.outcome === 'win',
      ringHex:visit.outcome === 'win' ? 0x8ff8be : 0xffc668,
      onLand:() => {
        if (mode !== 'orders' || token !== visit) return;
        busy = false;
        if (visit.outcome) finish();
        render();
      },
    });
  }
  function finish() {
    const success = visit.outcome === 'win';
    if (success && !review) report({type:'visit',where:'orders',finish:true,codes:visit.route,base:visit.deal.left,score:visit.deal.left});
    if (success) { won++; audio.playCrowdRoar(.75); audio.playBell('ok'); }
    else { lost++; audio.playPubGroan(); }
    history.push(visit);
    ended = review ? history.length === series.length : Math.max(won,lost) === 3;
    if (ended && !review) {
      if(won===3 && !lost && history.every(v=>v.attempts===1&&!v.helped))report({type:'orders',where:'orders',clean:true});
      const last = mastery.data.lastOrders || { wins:0, played:0 };
      mastery.data.lastOrders = { played:last.played + 1, wins:last.wins + Number(won === 3) };
      mastery.save();
    }
  }
  function submit() {
    if(!scoreInput.ready(input,visit.deal.start,1)){
      if(scoreInput.warning)deck.querySelector('.order-instruction p').textContent=scoreInput.warning;
      return;
    }
    visit = callOrder(visit, Number(input));
    input = '';
    if (visit.phase === 'count') {
      const n = bedValue(visit.deal.hit);
      hint = visit.attempts === 1 ? 'Try taking 20 off, then add '+(20-n)+' back.' : visit.deal.start+' − '+n+' = '+visit.rem+'. Call it to play on.';
      if (n === 20 && visit.attempts === 1) hint = 'Take two tens off. The last digit stays the same.';
      audio.playPubGasp();
    } else { audio.playChalk(); hint = ''; }
    render();
  }
  function toss(code) {
    const updated = playOrder(visit,code);
    if (visit === updated) return;
    busy = true;
    visit = updated;
    hint = keyTarget = '';
    sector = 0;
    mark([]);
    audio.setTensionHush(false);
    deck.inert = true;
    fire(code,false);
  }
  function choose(n, keyboard = false) {
    if (busy || visit.phase !== 'target') return;
    sector = n;
    keyTarget = keyboard ? String(n) : '';
    hint = '';
    mark(n === 25 ? ['BULL','25'] : ['S'+n, 'D'+n, 'T'+n]);
    render();
  }
  function cue() {
    visit = { ...visit, helped:true };
    const path = orderHint(visit.rem, mastery.data.favDouble||'D20');
    hint = path.length === 2 ? path[0]+' leaves '+(visit.rem-bedValue(path[0]))+' for '+format(path[1])+'.' :
      'Go for '+format(path[0])+' to finish.';
    sector = 0;
    keyTarget = '';
    mark([path[0]]);
    render();
  }
  function slates() {
    paint(visit,photo,won,lost,review);
  }
  const missed = () => history.filter(v => v.outcome !== 'win' || v.helped || v.attempts > 1).map(v => v.deal);
  function render() {
    const favourite=mastery.data.favDouble||'D20';
    const { deal, phase, route, rem, outcome } = visit;
    const count = phase === 'count', aim = phase === 'target', success = outcome === 'win';
    const leg = Math.max(1, history.length + Number(!outcome));
    const label = review ? 'Practice  /  '+leg+' of '+series.length : 'Last Orders  /  First to 3';
    const chips = [deal.hit,...route];
    const darts = [0,1,2].map(i=>'<i class="'+(chips[i]?'hit':'')+'">'+(chips[i]||'–')+'</i>').join('');
    score.innerHTML = '<div class="order-team">You <b>'+won+'</b></div><div class="order-vs"><small>'+label+'</small><div>'+darts+'</div></div><div class="order-team rival"><b>'+lost+'</b>Dave</div>';
    room.dataset.phase = phase;
    deck.inert = busy;
    audio.setTensionHush(aim && route.length === 1);
    let kicker, headline, sub, actions, tone = '';
    if (count) {
      kicker = 'Visit '+leg+'  /  You hit single '+bedValue(deal.hit);
      headline = deal.start+' − '+bedValue(deal.hit)+' = <output id="mr-value">'+(input || '?')+'</output>';
      sub = hint || 'Call what’s left. Finish in two darts or Dave scores.';
      const keys = '789456123'.split('').map(n=>button(n,n)).join('');
      actions = '<div class="order-keys">'+keys+'<button data-room="delete" aria-label="Delete digit">⌫</button>'+button('0','0')+button('call','Call','gold')+'</div>';
    } else if (aim) {
      kicker = route.length ? 'Last dart  /  Double out' : 'Two darts  /  Double out';
      headline = rem+' left';
      sub = hint || (keyTarget ? (sector === 25 ? 'S for outer 25, B for bull.' : 'Press S for single, D for double or T for treble.') :
        sector ? 'Choose the ring to throw.' : 'Pick a number on the board, then choose a ring.');
      const rings = sector === 25 ? [['25','Outer 25'],['BULL','Bull']] :
        [['S'+sector,'Single'],['D'+sector,'Double'],['T'+sector,'Treble']];
      actions = '<div class="order-rings">'+(sector ? rings.map(([id,name])=>button('bed-'+id,name+(sector===25?'':' '+sector))).join('') :
        '<span class="order-pick">'+(keyTarget || 'Select a sector')+'</span>')+button('hint','Hint','ghost')+'</div>';
    } else {
      tone = success ? 'made' : 'lost';
      kicker = ended ? (review ? 'Practice complete' : 'Full time  /  '+won+' – '+lost) :
        (success ? 'You take the visit' : 'Dave takes the visit');
      headline = ended && !review ? (won === 3 ? 'You win' : 'Dave wins') :
        (success ? 'Game shot' : outcome === 'bust' ? 'Bust' : 'No finish');
      sub = orderReview(visit,favourite);
      if (ended) sub += '  '+(history.length-missed().length)+'/'+history.length+' clean.';
      actions = '<div class="order-rings">'+(ended ?
        (missed().length ? button('redo','Retry '+missed().length,'ghost') : '') + button('play',review?'New match':'Rematch','gold') :
        button('next','Next visit  ›','gold'))+'</div>';
      if (!success) {
        const from = route.length === 2 ? deal.left - bedValue(route[0]) : deal.left;
        mark([orderHint(from, favourite)[0]]);
      }
    }
    deck.innerHTML = '<div class="order-instruction '+tone+'"><small>'+kicker+'</small><h2>'+headline+'</h2><p>'+sub+'</p></div>'+actions;
    announce.textContent = deck.querySelector('.order-instruction').innerText;
    frame();
    slates();
  }
  function action(id) {
    if (id === 'sound') { audio.toggle({ beforePlay: mode === 'lobby' }); soundChanged(); return; }
    if (id === 'exit') { exit(); return; }
    if (mode === 'lobby') {
      if(id==='opening')id=cover.defaultAction();
      if(id==='locker'||id==='saves'||id==='board'||id==='stats'){browse(id);return;}
      if (id === 'play') { start(); return; }
      if (!audio.ctx) audio.unlock();
      soundChanged();
      if (id === 'test' || id === 'resume' || id === 'pub' || id === 'season' || id === 'trophies' || id === 'lingo' || id === 'career' || id === 'match' || id === 'show' || id === 'events') { browse(id); return; }
      show('career');
      startCareer(id);
      return;
    }
    if (busy || mode !== 'orders') return;
    if (visit.phase === 'result') {
      if (id === 'next' && !ended) next();
      if (id === 'play' && ended) start();
      if (id === 'redo' && ended && missed().length) start(missed());
    } else if (visit.phase === 'count') {
      if (id === 'call') { submit(); return; }
      if(id==='delete'||/^\d$/.test(id)){
        input=scoreInput.edit(input,id==='delete'?'⌫':id,visit.deal.start,1);
        deck.querySelector('.order-instruction p').textContent=scoreInput.warning||hint||'Call what’s left. Finish in two darts or Dave scores.';
      }
      byId('mr-value').textContent = input || '?';
      announce.textContent = input;
    } else if (id === 'hint') cue();
    else if (id.startsWith('bed-')) toss(id.slice(4));
  }
  for (const node of [lobby, room]) node.addEventListener('click',event=>{
    const el = event.target.closest('[data-room]');
    if (event.detail && el?.closest('.order-keys')) deck.querySelector('[data-room=call]').focus({preventScroll:true});
    if (el) action(el.dataset.room);
  });
  function key(e) {
    if (mode === 'career') return false;
    if (document.querySelector('#recovery-dialog[open]')) return true;
    if (e.altKey || e.ctrlKey || e.metaKey || e.key === 'Tab') return true;
    if ((busy || e.repeat) && mode === 'orders' && e.key === 'Enter') { e.preventDefault(); return true; }
    if (e.key === 'Escape' && mode === 'orders') { exit(); return true; }
    if (e.key === 'Enter' && e.target.tagName === 'BUTTON') return true;
    if (mode === 'lobby') {
      if (e.key === 'Enter' && !e.repeat && e.target.tagName!=='BUTTON') {e.preventDefault();action(cover.defaultAction());}
      if (['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){
        const modes=[...lobby.querySelectorAll('.tour-tiles button')];
        // Hover lifts a tile by 5px. Count the buttons crossing the first
        // tile’s midline so both rows stay aligned with a stationary mouse.
        const first=modes[0].getBoundingClientRect(),mid=first.top+first.height/2;
        const columns=modes.filter(b=>b.getBoundingClientRect().top<mid).length;
        const i=modes.indexOf(e.target), step=['ArrowDown','ArrowUp'].includes(e.key)&&columns<modes.length?columns:1;
        const j=i<0?0:(i+(['ArrowRight','ArrowDown'].includes(e.key)?step:-step)+modes.length)%modes.length;
        e.preventDefault();modes[j].focus();
      }
      return true;
    }
    if (busy || e.repeat) return true;
    if (e.key === 'Enter') e.preventDefault();
    const k = e.key.toUpperCase();
    if (visit.phase === 'count') {
      if (/^\d$|^BACKSPACE$/.test(k)) {
        e.preventDefault();
        deck.querySelector('[data-room=call]').focus({preventScroll:true});
        action(k === 'BACKSPACE' ? 'delete' : k);
      } else if (k === 'ENTER') action('call');
    } else if (visit.phase === 'target') {
      if (k === 'H') cue();
      else if (k === 'B') toss('BULL');
      else if (sector === 25 && k === 'S') toss('25');
      else if (sector && sector !== 25 && /^[SDT]$/.test(k)) toss(k+sector);
      else if (/^\d$/.test(k)) {
        keyTarget += k;
        if (+keyTarget > 20 && +keyTarget !== 25) keyTarget = k;
        const n = +keyTarget;
        if (n > 0 && (n <= 20 || n === 25)) choose(n, true);
      } else if (k === 'BACKSPACE') { e.preventDefault(); keyTarget = hint = ''; sector = 0; mark([]); render(); }
    } else if (k === 'ENTER') action(ended ? 'play' : 'next');
    return true;
  }
  for (const b of lobby.querySelectorAll('button')) b.disabled = false;
  byId('foyer-loading').hidden = true;

  photo.addEventListener('load',()=>{if(mode==='orders') slates();});
  document.fonts.ready.then(()=>{if(mode==='orders') slates();});
  record();
  soundChanged();
  return {
    enterCareer() { show('career'); },
    home(focus){show('lobby',focus);},
    get open() { return mode !== 'career'; },
    get playing() { return mode === 'orders'; },
    get choosing() { return mode === 'orders' && !busy && visit.phase === 'target'; },
    get window() { return previousFrame; },
    get winning() { return mode === 'orders' && !busy && visit?.outcome === 'win'; },
    get pressure() { return mode === 'orders' && visit?.phase === 'target' && visit.route.length === 1; },
    key, choose, slates,
  };
}

// Keep both doors live in world space. All essential details also appear in
// the HUD on portrait phones where the doors are outside the camera frustum.
export function drawOrderSlates(contexts, transform, backdrop, visit, photo, won, lost, review) {
  const { deal, phase, rem, route } = visit;
  contexts.forEach((ctx,i) => {
    ctx.save();
    transform(ctx);
    backdrop(ctx);
    const chalk = '#fff1d9', gold = '#efc271', green = '#84e9be';
    ctx.strokeStyle = '#ba995c';
    ctx.lineWidth = 2;
    ctx.strokeRect(23,22,466,724);
    ctx.textAlign='center';
    const line = y => { ctx.fillStyle='#bba375'; ctx.fillRect(56,y,400,2); };
    const text = (s,y,size,col=chalk,font='Barlow Condensed') => {
      ctx.font = '700 '+size+'px "'+font+'", sans-serif';
      ctx.fillStyle = col;
      ctx.fillText(s,256,y,409);
    };
    text(i ? 'THE OPPOSITION' : 'YOUR VISIT',103,48,gold);
    line(137);
    if (i) {
      if (photo.complete && photo.naturalWidth) ctx.drawImage(photo,92,166,328,278);
      text('BIG DAVE',527,76);
      text(review ? 'Practice' : 'First to three',619,54,gold,'Caveat');
      text('EAST END DARTS CLUB',710,32);
    } else {
      text(deal.start,325,184,chalk,'Caveat');
      text([deal.hit,...route].map(format).join('   ·   '),407,54,gold);
      line(447);
      text(phase === 'count' ? '?' : rem,615,172,green,'Caveat');
      text(phase === 'count' ? 'TO GO' : rem === 0 ? 'GAME SHOT' : 'REMAINING',710,35);
    }
    ctx.restore();
  });
}
