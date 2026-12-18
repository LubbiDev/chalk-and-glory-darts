import { R_BOARD_EDGE, R_TREBLE_IN, R_TREBLE_OUT } from '../engine.mjs?v=183';
import { lineOfSight, positionName, SIDE_SLOPE } from '../game/footwork.mjs?v=183';
import { createLieReader } from './read-lie.mjs?v=183';
import { stances,readStance,stanceName } from '../game/hold.mjs?v=183';
import { drawLie } from './optic.mjs?v=183';
import { TREV_IMG_URI } from './trev-portrait.mjs?v=183';

// The low single from sim/routine-check. Move the eye, never the point
// or the dart. Both the verdict and the picture use the live Move model.
const mark={x:0,y:1.024};
const low=[{landed:true,entryPitch:-.103,entryYaw:0,entryRoll:0,end:{x:0,y:.923}}];
const neighbour=side=>({...low[0],end:{x:.185*side,y:.84}});
const five=neighbour(-1),one=neighbour(1);
// The examples all aim at exactly the same point. A different second
// dart can close one side, or make centre the only unobstructed view.
export const exampleLies=[
  [low,'One dart below treble 20. Find a clear view of the gold dot.'],
  [[low[0],five],'A second dart lands in the 5. Where can you still see treble 20?'],
  [[low[0],one],'This time the second dart lands in the 1. Compare both sides.'],
  [[five,one],'One in the 5 and one in the 1. Can you see treble 20 between them?']
];
const spots=[-1,0,1];
const labels={open:'Clear',tight:'Tight',blocked:'Hidden'};

// Only the top of the board is in frame. The three windows still use the
// real bed and wire coordinates while the full texture is unavailable.
function spareFace(){
  const c=document.createElement('canvas');
  c.width=c.height=1024;
  const g=c.getContext('2d'),u=512/R_BOARD_EDGE;
  g.translate(512,512);g.scale(u,u);
  for(let n=-2;n<=2;n++){
    const a=Math.PI*(n/10-.5),d=Math.PI/20;
    for(const [r,colour] of [[1.6,n%2?'#e4cfa3':'#1c1a17'],
      [R_TREBLE_OUT,n%2?'#147252':'#af3528'],[R_TREBLE_IN,n%2?'#e4cfa3':'#1c1a17']]){
      g.beginPath();g.moveTo(0,0);g.arc(0,0,r,a-d,a+d);g.fillStyle=colour;g.fill();
    }
  }
  return c;
}

// The right shoe is drawn toe up. Reflect it for the other foot, then
// reflect the pair together for a left-handed thrower. Angles illustrate
// comfortable alternatives. Foot angle is a remembered practice cue.
const angles=[
  {name:'Side-on',front:[98,-88],back:[229,-63],cue:foot=>'Set your '+foot+' foot along the line. Keep both feet steady.'},
  {name:'Angled',front:[124,-43],back:[228,-24],cue:foot=>'Lead with your '+foot+' foot. Balance on both feet.'},
  {name:'Square',front:[132,-6],back:[174,-10],cue:()=>'Face the board. Stay balanced through the follow-through.'}
];
const gradient=(name,light,mid,dark,down=false)=>`<linearGradient id="st-${name}" x2="${down?0:1}" y2="${down?1:0}">
  <stop stop-color="${light}"/><stop offset=".48" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;

function overhead(left,eye){
  const laces=[-20,-12,-4,4,12].map((y,i)=>`<g transform="translate(${-1+i*.45} ${y})">
    <circle cx="-12" r="2.8"/><circle cx="12" r="2.8"/>
    <path d="M-12 0L11 4M12 0L-11 4" fill="none" stroke="#edd9ac" stroke-width="2.5" stroke-linecap="round"/></g>`).join('');
  const turn=left?'translate(600 0) scale(-1 1)':'';
  const name=left?'Left':'Right';
  return `<svg viewBox="0 0 600 316" class="st-mat" role="img" aria-label="${name} foot by the oche, other foot behind for support. Look along the gold line to the board.">
    <defs>
      ${gradient('oak','#e9bd74','#946039','#462920',true)}
      ${gradient('leather','#655340','#14292a','#071918')}
      ${gradient('trim','#be8950','#f7e4af','#946332')}
      ${gradient('sole','#968673','#fff0ce','#baa581')}
      <radialGradient id="st-pool" cx=".48" cy=".35" r=".68">
        <stop stop-color="#266053"/><stop offset="1" stop-color="#0b2420"/>
      </radialGradient>
      <pattern id="st-weave" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 6L6 0M0 0L6 6" stroke="#ffeab6" opacity=".058"/>
      </pattern>
      <pattern id="st-ticks" width="50" height="15" patternUnits="userSpaceOnUse">
        <path d="M0 0v14m10-14v6m10-6v6m10-6v6m10-6v6" stroke="#efdfae" opacity=".4" stroke-width="2"/>
      </pattern>
      <path id="st-outline" d="M-11-62C2-65 25-50 26-28Q27-14 23 1C18 19 25 30 19 49Q15 62 2 62Q-15 62-18 48C-23 30-13 18-19-4C-26-26-30-55-11-62Z"/>
      <g id="st-shoe" stroke-linejoin="round">
        <use href="#st-outline" fill="#081c19" stroke="#091713" stroke-width="7"/>
        <use href="#st-outline" fill="url(#st-leather)" stroke="url(#st-sole)" stroke-width="4.5"/>
        <path fill="#31534c" d="M-20-34Q-22-57-9-58Q8-61 21-35L11-29Q-3-23-20-34"/>
        <path fill="none" stroke="#c4af87" stroke-dasharray="2.4 2" stroke-width="1.3" d="M-20-39Q-20-57-8-56Q8-57 19-38M-20-33Q1-23 21-35"/>
        <path fill="#101f1c" stroke="#487063" stroke-width="2" d="M-10-25L9-25Q16-3 11 20L-8 19Q-16-4-10-25Z"/>
        <path d="M-20-26L-13-7L-13 11L-16 2ZM21-25L15-6L14 9L18 1Z" fill="url(#st-trim)"/>
        <g fill="#0c1413" stroke="#caad76">${laces}</g>
        <path d="M-15 31Q-14 12 4 17Q20 12 17 43Q16 58 2 57Q-15 56-15 31" fill="#102420" stroke="#748578" stroke-width="2"/>
        <ellipse cy="37" cx="1" rx="13" ry="16" fill="#091515"/>
        <path d="M-10 39Q2 46 13 38L11 48Q1 55-8 47Z" fill="#2b3e3c"/>
        <path d="M-6 54L8 54" stroke="#d9b67c" stroke-width="3"/>
      </g>
    </defs>
    <path fill="url(#st-pool)" d="M0 0H600V316H0Z"/>
    <path fill="url(#st-weave)" d="M0 0H600V316H0Z"/>
    <path fill="#071e1b" d="M0 0H600V44H0Z"/>
    <path fill="url(#st-oak)" d="M0 44H600V68H0Z"/>
    <path d="M0 45H600M0 60H600" stroke="#eeca86" stroke-width="2"/>
    <path d="M0 67H600" stroke="#170e0a" stroke-width="5"/>
    <rect width="600" height="15" y="70" fill="url(#st-ticks)"/>
    <path d="M18 101V298H582V101" fill="none" stroke="#e4d4a5" stroke-width="2" opacity=".22"/>
    <g fill="#ffecbd" font-size="23" letter-spacing="2">
      <text x="23" y="31">OCHE</text><text text-anchor="end" x="578" y="31">BOARD ↑</text>
    </g>
    <g class="st-setup">
    <g transform="${turn}">
      <g class="st-feet">
        <use href="#st-shoe" data-foot="front"/>
        <use href="#st-shoe" data-foot="back"/>
      </g>
      <g stroke-width="2" stroke="#94ebc2" fill="none">
        <path data-arrow="front"/><path data-arrow="back" stroke="#dfcfac"/>
      </g>
    </g>
    <g font-size="29" text-anchor="middle">
      <text x="${left?90:510}" y="246" fill="#a3ffdb">Steady</text>
      <text x="${left?508:92}" y="108" fill="#ffedc8">Balance</text>
    </g>
    <path class="st-ray" stroke="#ffda7e" stroke-width="4" stroke-dasharray="8 6" fill="none"/>
    <g class="st-dot"><circle r="12" stroke="#ffe0a1" stroke-width="2" fill="#081613"/>
      <circle r="5" fill="#ffce58"/></g>
    <g class="st-eye" transform="translate(${eye} 165)" stroke="#ffda7e" stroke-width="3" fill="#0c201e">
      <path d="M-22 0Q0-27 22 0Q0 27-22 0Z"/><circle r="6" fill="#ffd77c"/>
    </g>
    </g>
    <g class="st-example" text-anchor="middle">
      <g transform="${turn}">
        <g class="st-feet">
          <use href="#st-shoe" transform="translate(215 119) rotate(-52)"/>
          <g transform="translate(133 194)">
            <g transform="rotate(-14)" opacity=".7">
              <use href="#st-outline" transform="translate(0 25) scale(-1 1)" stroke="#bcead9" stroke-width="3" fill="none" stroke-dasharray="6 5"/>
            </g>
            <g class="st-support">
              <use href="#st-shoe" transform="translate(0 25) scale(-1 1)"/>
            </g>
            <circle r="5" fill="#a1ffd8" stroke="#0e342e" stroke-width="3"/>
          </g>
        </g>
        <path d="M300 49V134" stroke="#ffdb7b" stroke-width="4" stroke-dasharray="8 5"/>
        <path d="M315 154H360L387 129H408" fill="none" stroke="#ffdb7b" stroke-width="2.5"/>
        <circle cx="300" cy="154" r="15" fill="#153e38" stroke="#ffdb7b" stroke-width="3"/>
        <circle cx="300" cy="154" r="7" fill="#ffdb7b"/>
        <path d="M191 284Q219 263 224 226M210 235L224 224L233 239" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#9af6d2" stroke-width="4"/>
      </g>
      <g font-size="31">
        <text fill="#ffdb7b" x="300" y="33">20</text>
        <text fill="#ffdf8f" x="${left?114:486}" y="139">Shoulder</text>
        <text fill="#9af6d2" x="${left?285:315}" y="264">Support</text>
      </g>
    </g>
  </svg>`;
}

export function openStance({trigger=document.activeElement,leftHanded=false,homeSide=0,homePose,
  onSave=()=>{},onPractice=null,board}={}){
  const previous=document.getElementById('stance-guide');
  if(previous?.open)return previous;
  previous?.remove();
  const dialog=document.createElement('dialog');
  dialog.id='stance-guide';
  dialog.setAttribute('aria-labelledby','st-title');
  const at=s=>dialog.querySelector(s);
  const practice=typeof onPractice==='function',eye=leftHanded?278:322;
  const sideButtons=spots.map(side=>{
    const view=lineOfSight(low,mark,side);
    return `<button type="button" data-spot="${side}" role="radio" data-view="${view}">
      <canvas width="210" height="210" aria-hidden="true"></canvas>
      <b>${positionName(side)}</b><span>${labels[view]}</span></button>`;
  }).join('');
  dialog.innerHTML=`<header><h2 id="st-title">Set your feet</h2>
    <span>${leftHanded?'Left':'Right'}-handed</span>
    <button type="button" data-st="tips" class="st-setup"><img alt="" src="${TREV_IMG_URI}">Trev’s tips</button>
    <button type="button" data-st="close" aria-label="Close without saving">×</button>
  </header>
  <div class="st-panels">
    <section>
      <h3 class="st-setup">Your foot angle</h3>
      <h3 class="st-example">Same line, different feel</h3>
      ${overhead(leftHanded,eye)}
      <div class="st-angle st-setup" role="radiogroup" aria-label="Foot angle to remember">
        ${angles.map(({name},i)=>`<button type="button" role="radio" data-pose="${i}">${name}</button>`).join('')}
      </div>
      <p id="st-shape" class="st-setup" aria-live="polite"></p>
      <button type="button" data-st="turn" class="st-example" aria-describedby="st-turn-cue">Turn the back foot</button>
      <p class="st-example" id="st-turn-cue" aria-live="polite"></p>
    </section>
    <section class="st-example st-tips">
      <div><h3>Eyes on the 20</h3>
        <p>Start near centre. Feet a bit ${leftHanded?'right':'left'}? Your ${leftHanded?'left':'right'} shoulder can still line up with the 20.</p></div>
      <div><h3>Get settled</h3>
        <p>Feel the toes, ball and heel of your front foot on the floor. Let your back foot steady you.</p></div>
      <div><h3>Hold your finish</h3>
        <p>Can you finish without taking a step? Walk away and find that view again.</p></div>
    </section>
    <section class="st-setup">
      <h3><span id="st-where">Starting spot</span>
        <button type="button" data-st="next" title="Show a different pair of darts at treble 20"></button>
      </h3>
      <p class="st-note"></p>
      <div class="st-spots" role="radiogroup" aria-label="Starting spot on the oche" aria-describedby="st-spot-keys">
        <span class="st-keys" id="st-spot-keys">Use Q and E or the arrow keys to compare the sight of treble 20. Save to set the starting spot for every visit.</span>${sideButtons}</div>
      <div class="st-lie-row"><p id="st-answer" aria-live="polite"></p>
        <button type="button" data-st="read">Read the lie ›</button></div>
    </section>
  </div>
  <footer class="st-example"><span>Try this at the board. Your saved spot stays put.</span>
    <button type="button" data-st="back">‹ Back to my spot</button></footer>
  <footer class="st-setup"><span id="st-explain" role="status">Save angle &amp; spot. <b>Move</b> shifts one visit.</span>
    <button type="button" data-st="save" aria-describedby="st-where st-explain"></button>
    ${practice?'<button type="button" data-st="practice" aria-describedby="st-where st-explain">Save &amp; practise ›</button>':''}
  </footer>`;
  let side=spots.includes(homeSide)?homeSide:0;
  const face={image:board?.width&&board?.height?board:spareFace()};
  let lesson=0,pose=stances.indexOf(readStance(homePose));
  const mat=at('.st-mat'),originalDescription=mat.getAttribute('aria-label');
  function turnFoot(turned){
    dialog.classList.toggle('st-turned',turned);
    at('[data-st=turn]').textContent=turned?'Turn it back':'Turn the back foot';
    at('#st-turn-cue').textContent=turned?
      'Same front foot, same target. Feel any easier?':
      'Shoulders tight? Try a small turn of your back foot.';
  }
  function tips(show){
    dialog.classList.toggle('st-coaching',show);
    at('#st-title').textContent=show?'Trev’s tips':'Set your feet';
    mat.setAttribute('aria-label',show?
      (leftHanded?'Left':'Right')+' shoulder in line with 20, feet offset. Only the back foot turns.':originalDescription);
    turnFoot(false);
    at(show?'[data-st=turn]':'[data-st=tips]').focus({preventScroll:true});
  }
  const reader=createLieReader(dialog,{face,mark,example:low,leftHanded});
  function back(){
    if(reader.close())return;
    if(dialog.classList.contains('st-coaching'))return tips(false);
    leave();
  }
  function sight(){
    const [darts,note]=exampleLies[lesson];
    at('.st-note').textContent=note;
    at('[data-st=next]').textContent='Next T20 lie · '+(lesson+1)+'/'+exampleLies.length+' ›';
    for(const i of spots){
      const b=at('[data-spot="'+i+'"]');
      b.dataset.view=lineOfSight(darts,mark,i);
      b.querySelector('span').textContent=labels[b.dataset.view];
      drawLie(b.querySelector('canvas'),face,R_BOARD_EDGE,mark,darts,i,1.55);
    }
  }
  function showFeet(){
    // A plan view of the mat, with the distance to the board compressed.
    // Move both feet and the eye together. Keep the board fixed.
    const x=side*Math.round(550*SIDE_SLOPE),dx=leftHanded?-x:x;
    const {front:[fy],back:[by]}=angles[pose];
    at('.st-feet').setAttribute('transform','translate('+dx+' 0)');
    at('[data-arrow=front]').setAttribute('d',`M510 213V202L${(pose===0?417:402)+dx} ${fy+(pose===0?32:54)}`);
    at('[data-arrow=back]').setAttribute('d',`M92 116V122L${195+dx} ${by-(pose===0?36:47)}`);
    at('.st-ray').setAttribute('d',`M${eye+x} 165L${eye} 23`);
    at('.st-dot').setAttribute('transform',`translate(${eye} 23)`);
    at('.st-eye').setAttribute('transform',`translate(${eye+x} 165)`);
  }

  function select(key,n,focus){
    for(const b of dialog.querySelectorAll('[data-'+key+']')){
      const selected=Number(b.dataset[key])===n;
      b.setAttribute('aria-checked',String(selected));
      b.tabIndex=selected?0:-1;
      if(selected&&focus)b.focus({preventScroll:true});
    }
    if(key==='pose'){
      pose=n;
      const {front:[fy,fa],back:[by,ba],cue}=angles[n];
      at('[data-foot=front]').setAttribute('transform',`translate(${n===0?404:384} ${fy}) rotate(${fa})`);
      at('[data-foot=back]').setAttribute('transform',`translate(208 ${by}) rotate(${ba}) scale(-1 1)`);
      at('#st-shape').textContent=cue(leftHanded?'left':'right');
    }else{
      side=n;
      const clear=spots.filter(i=>at('[data-spot="'+i+'"]').dataset.view==='open');
      at('#st-answer').textContent=clear.includes(side)?
        (lesson===3?'Clear between the flights. Stay put.':'Clear. Same target, same throw.'):
        'Gold dot hidden. Try '+(clear.length>1?'either side':positionName(clear[0]).toLowerCase())+'.';
    }
    const label=stanceName(stances[pose])+' · '+positionName(side).toLowerCase();
    const temporary=dialog.dataset.temporary===pose+'-'+side;
    const describe=(action,text)=>{
      const b=at('[data-st='+action+']');
      b.textContent=text;
      b.setAttribute('aria-label',text.replace(' ›','')+' · '+label+(temporary?' · this session only':''));
    };
    describe('save',temporary?'Done':'Save setup');
    if(practice)describe('practice',temporary?'Practise ›':'Save & practise ›');
    showFeet();
  }
  sight();
  select('pose',pose);
  select('spot',side);
  function leave(action){
    if(!dialog.isConnected)return;
    if(action==='save'||action==='practice'){
      const choice=pose+'-'+side;
      if(dialog.dataset.temporary!==choice&&onSave(side,stances[pose])===false){
        dialog.dataset.temporary=choice;
        at('#st-explain').textContent='This session only. Check Player locker.';
        select('spot',side);
        at('[data-st=close]').setAttribute('aria-label','Close');
        return;
      }
    }
    dialog.close();
    dialog.remove();
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
    if(action==='practice')onPractice?.();
  }
  for(const name of ['pointerdown','pointerup','keyup'])dialog.addEventListener(name,e=>e.stopPropagation());
  dialog.addEventListener('cancel',e=>{e.preventDefault();back();});
  dialog.addEventListener('close',()=>leave(),{once:true});
  dialog.addEventListener('click',e=>{
    e.stopPropagation();
    const b=e.target.closest('button');
    if(b?.dataset.st==='read')return reader.open();
    if(b?.dataset.st==='tips')return tips(true);
    if(b?.dataset.st==='back')return tips(false);
    if(b?.dataset.st==='turn')return turnFoot(!dialog.classList.contains('st-turned'));
    if(b?.dataset.st==='next'){
      lesson=(lesson+1)%exampleLies.length;
      sight();select('spot',side);
      return;
    }
    if(b?.dataset.st)return leave(b.dataset.st);
    if(b){
      const key=b.hasAttribute('data-pose')?'pose':'spot';
      return select(key,+b.dataset[key],true);
    }
    if(e.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)leave();
    }
  });
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.repeat&&[' ','Enter'].includes(e.key))return e.preventDefault();
    if(e.key==='Escape'){e.preventDefault();return back();}
    if(reader.key(e)||dialog.classList.contains('st-coaching'))return;
    const step={q:-1,e:1}[e.key.toLowerCase()];
    if(step){e.preventDefault();return select('spot',Math.max(-1,Math.min(1,side+step)),true);}
    const group=e.target.closest('[role=radiogroup]');
    if(!group)return;
    const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
    if(!dir&&e.key!=='Home'&&e.key!=='End')return;
    e.preventDefault();
    const angle=group.classList.contains('st-angle'),offset=angle?0:1;
    const current=angle?Number(e.target.dataset.pose):side;
    const index=dir?(current+offset+dir+3)%3:e.key==='Home'?0:2;
    select(angle?'pose':'spot',index-offset,true);
  });
  document.body.append(dialog);
  dialog.showModal();
  at('[data-pose][aria-checked="true"]').focus({preventScroll:true});
  return dialog;
}
