import {phonePair} from './view-tip.mjs?v=180';
import {stickThrow} from '../game/pad-input.mjs?v=180';

const pages={
  touch:{name:'Touch',title:'Press for line, lift for height',instructions:[
    ['Aim','Tap a bed. Hold to zoom, then slide and lift to aim. The thin inner ring is treble, the thin outer ring double.'],
    ['Line','Your first press on the pad sets left or right. Press on green and pull straight down past PAUSE.'],
    ['Height','Lift as the bar crosses green, down or back up. If your line is off, slide up to reset.'],
    ['Flick','Pull to TURN, flick straight up and lift where you started. The return sets both line and height.'],
    ['Settle','Use Move to see past a flight. Step back to start again. A breath can settle a pressure dart.']
  ]},
  keys:{name:'Mouse & keys',title:'Press for line, release for height',instructions:[
    ['Aim','Click a bed. The thin inner ring is treble, the thin outer ring double. Q and E move you along the oche.'],
    ['Space','Press on green to set left or right. Hold through the draw. Release on either green pass for height.'],
    ['Trim','Hold Space and use ← or → to adjust the line. Esc lowers the dart. S steadies a pressure dart.'],
    ['Mouse','Press the pad on green for line, pull past PAUSE and release on green for height. On the board, your first downward move sets the line.'],
    ['Flick','Pull to TURN, flick straight up and release where you started. Space always uses timing.']
  ]},
  pad:{name:'Controller',title:'Draw back, push through',instructions:[
    ['Aim','Point the left stick at a number. Use ← → on the D-pad to step round the board, ↑ for one ring out and ↓ for one ring in.'],
    ['Right stick','Pull down until PUSH. You can pause there. Push straight up through centre. Faster goes higher.'],
    ['A / ×','Press on green to set left or right. Hold and trim with ← → if needed. Release on either green pass for height. B / ○ resets.'],
    ['Options','LB / RB to move. LT / RT to change flight. X / □ to breathe under pressure. Y / △ for this guide.'],
    ['Free Throw','Press Menu or Options for Games, Scores and help, or to finish marking a visit. Use the D-pad to move, A / × to select and B / ○ to go back.']
  ]}
};
const legends={touch:'Portrait or landscape',keys:'Oche throw',pad:'Try the right stick here'};
const key=(x,y,w,label)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="55" y="5" rx="8" fill="#021512"/>
  <rect width="${w}" height="55" rx="8" stroke="#78c5a2" fill="url(#desk-key)"/>
  <text x="${w/2}" y="36" text-anchor="middle" fill="#fff1cc" font-size="23">${label}</text></g>`;
const svg=content=>`<svg viewBox="0 0 390 216" class="desk-art" aria-hidden="true">
  <defs>
    <linearGradient id="desk-key" x2="0" y2="1"><stop stop-color="#346052"/><stop offset="1" stop-color="#102b23"/></linearGradient>
    <radialGradient id="desk-shot" cx="40%" cy="30%" r="70%"><stop stop-color="#ffffec"/><stop offset="1" stop-color="#d6a751"/></radialGradient>
  </defs>${content}</svg>`;
const keys=()=>svg(`${key(29,35,62,'Q')}${key(99,35,62,'E')}${key(225,35,62,'←')}${key(295,35,62,'→')}
  ${key(29,119,328,'SPACE')}<rect x="175" y="115" width="40" height="5" rx="2.5" fill="#83ffce"/>`);
const pad=()=>svg(`<g fill="#123d33" stroke="#ccaf6f" stroke-width="1.8">
  <path d="M70 48Q71 21 88 20h43q12 1 14 15M245 35q2-14 14-15h43q17 1 18 28"/>
  <path d="M169 152h52c34 0 37-18 49-17s31 39 50 55q37 24 36-18l-18-92q-9-51-53-51c-18 0-36 8-49 12h-82c-13-4-31-12-49-12q-44 0-53 51l-18 92q-1 42 36 18c19-16 38-54 50-55s16 17 49 17z" fill="url(#desk-key)"/></g>
  <g fill="#041c18" stroke="#558e7f">
    <path d="M86 49h19v18h18v19h-18v18H86V86H68V67h18z"/>
    ${[[149,114,'left'],[241,114,'right']].map(([x,y,side])=>`<g transform="translate(${x} ${y})">
      <circle r="29"/><circle r="22" fill="#0a211c"/>
      <circle data-stick="${side}" r="14" fill="${side==='right'?'url(#desk-shot)':'#74c7aa'}" stroke="#c8f4da" stroke-width="1.5"/></g>`).join('')}
  </g>
  <g fill="#a8c7b4"><rect x="160" y="64" width="14" height="6" rx="3"/><rect x="216" y="64" width="14" height="6" rx="3"/></g>
  <path d="M195 53l10 5v13l-10 8-10-8V58z" fill="none" stroke="#d6b074" stroke-width="2"/>
  ${['A','B','X','Y'].map((letter,i)=>`<g data-pad-key="${i}" transform="translate(${[295,317,273,295][i]} ${[99,77,77,55][i]})">
    <circle r="13" stroke="#96b8a1" fill="#06231e"/><text y="6" text-anchor="middle" fill="#ffedc6" font-size="17">${letter}</text></g>`).join('')}
  <path d="M241 81V57m-8 9 8-9 8 9m-8 80v26m-8-9 8 9 8-9" stroke="#ffe099" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g text-anchor="middle" font-size="16" fill="#fbe3ab"><text x="149" y="171">AIM</text><text x="241" y="192">THROW</text></g>`);

// A rehearsal has no access to a dart. Run the real crossing calculation
// so neutral return, interrupted motion and tempo have the same meaning.
export function createInputDesk({touch,active,canWarm,warm}){
  const el=document.createElement('dialog');
  el.id='input-desk';
  el.setAttribute('aria-labelledby','input-heading');
  document.body.append(el);
  let method,origin,practice,stick=null,prior=null,rest=true;
  const q=s=>el.querySelector(s);
  const note=s=>{const n=q('.desk-note');if(n&&n.textContent!==s)n.textContent=s;};
  const status=s=>{const n=q('.desk-status');if(n&&n.textContent!==s)n.textContent=s;};
  function show(tab){
    method=tab;stick=null;prior=null;rest=true;
    const v=pages[tab];
    for(const b of el.querySelectorAll('[data-method]'))b.setAttribute('aria-pressed',String(b.dataset.method===tab));
    const art=tab==='touch'?phonePair:tab==='keys'?keys():pad();
    const text=tab==='touch'?'Turn sideways to move the pad beside the board. Turn it upright to put the pad below.':
      tab==='keys'?'For an easier first visit, choose Float for a longer release window. Drive has a tighter group and a quicker release.':
      'Connect a standard controller and press a button. The browser needs to recognise the layout.';
    q('.desk-page').innerHTML=`<div class="desk-picture"><small>${legends[tab]}</small>${art}
      <strong class="desk-status">${v.title}</strong><p class="desk-note" role="status">${text}</p></div>
      <dl>${v.instructions.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
    el.scrollTop=0;
  }
  function open(method){
    if(el.open)return;
    origin=document.activeElement;
    const available=canWarm();
    el.innerHTML=`<header><div><small>Chalk &amp; Glory Darts</small><h2 id="input-heading">Throw controls</h2></div>
      <button type="button" data-desk="close">Close ×</button></header>
      <nav aria-label="Control method">${Object.entries(pages).map(([k,v])=>`<button type="button" data-method="${k}">${v.name}</button>`).join('')}</nav>
      <section class="desk-page"></section><footer><span>For Oche mode · Switch in the player locker</span>
      ${available?'<button type="button" data-desk="warm">Warm up · 3 darts ›</button>':''}</footer>`;
    show(method|| (active()?'pad':touch()?'touch':'keys'));
    el.showModal();q('[aria-pressed=true]').focus({preventScroll:true});
  }
  function meter(sample,now=performance.now()){
    if(!el.open||method!=='pad')return;
    if(!sample&&!prior)return;
    const {x,y,rx,ry,buttons}=sample||{x:0,y:0,rx:0,ry:0,buttons:[]};
    if(!prior||prior.x!==x||prior.y!==y)q('[data-stick=left]').setAttribute('transform','translate('+x*14+' '+y*14+')');
    if(!prior||prior.rx!==rx||prior.ry!==ry)q('[data-stick=right]').setAttribute('transform','translate('+rx*14+' '+ry*14+')');
    for(let i=0;i<4;i++)if(!prior||prior.buttons[i]!==buttons[i])q('[data-pad-key="'+i+'"]').classList.toggle('pressed',!!buttons[i]);
    if(!sample){
      stick=null;prior=null;rest=true;status('Controller disconnected');note('Reconnect and press a button to try again.');return;
    }
    if(!prior){status('Controller ready');note('Try a throw here. Pull the right stick down to the stop. No score.');}
    prior=sample;
    if(rest){if(Math.hypot(rx,ry)<.30)rest=false;return;}
    stick=stickThrow(stick,rx,ry,now);
    if(!stick)return;
    if(stick.cancel){
      status('Dart kept');note('You centred the stick without pushing through. Draw again when ready.');
    }else if(stick.release){
      const ms=Math.round(stick.ms),side=stick.stroke.u;
      status('Forward stroke · '+ms+' ms');
      note(Math.abs(side)>.13?'Finish a little further '+(side<0?'right.':'left.'):
        ms<45?'Fast. Ease the push a little.':ms>200?'Slow. Push through quicker.':'Smooth and straight. Try repeating it.');
    }else{
      status(stick.stroke.ready?'Push through ↑':'Keep drawing ↓');
      note(stick.stroke.ready?'One straight push past centre. Or return to centre to keep the dart.':'Pull down until you see PUSH.');return;
    }
    rest=true;stick=null;
  }
  el.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.method)show(b.dataset.method);
    if(b.dataset.desk){practice=b.dataset.desk==='warm';el.close();}
  });
  el.addEventListener('close',()=>{
    if(origin?.isConnected)origin.focus({preventScroll:true});
    origin=null;
    if(practice){practice=false;if(canWarm())warm();}
  });
  return {open,meter,get opened(){return el.open;}};
}
