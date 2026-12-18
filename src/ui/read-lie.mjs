import { R_BOARD_EDGE } from '../engine.mjs?v=183';
import { lineOfSight, positionName } from '../game/footwork.mjs?v=183';
import { drawLie } from './optic.mjs?v=183';

// Settled examples, in board units and radians. Each row is x, y, pitch,
// yaw, roll. Keep the tips fixed across the three windows, as Move does.
// The pair clearances and rendered gold centres are checked in sim/.
const low=[.023,.878,-.19,-.042,.069], high=[.006,.863,-.222,-.004,.609];
const inside=[-.075,.932,-.104,.007,-.309],outside=[.041,.919,-.123,.046,-.166];
const level=[.039,1.008,.016,-.04,-.459],down=[-.048,1.057,.108,.063,.006];
const lean=[.099,.907,-.152,-.048,.232];
const examples=[
  [[low],[lean],[inside]],
  [[level],[[.057,1.031,.074,.016,.282],[-.029,.872,-.21,.045,-.165]]],
  [[down],[[-.046,1.031,.049,-.034,.529],high]],
  [[inside,outside],[[-.061,.895,-.21,0,-.055],outside]],
  [[down,lean],[[-.037,.944,-.151,-.05,.636],level]]
];
const spots=[-1,0,1];

// Mirror the complete lie for the other hand. The left camera is always
// on the player's left. Use fresh samples independent of the throw RNG.
export function lieRound(left,bytes=crypto.getRandomValues(new Uint8Array(examples.length*2))){
  const sign=left?-1:1;
  const round=examples.map((group,i)=>group[bytes[i]%group.length].map(([x,y,entryPitch,yaw,roll])=>({
    landed:true,end:{x:x*sign,y},entryPitch,entryYaw:yaw*sign,entryRoll:roll*sign
  })));
  for(let i=round.length-1;i>0;i--){
    const j=bytes[round.length+i]%(i+1);
    [round[i],round[j]]=[round[j],round[i]];
  }
  return round;
}

function lesson(clear){
  if(!clear.length)return 'A step won’t uncover this dot. Look for another gap on treble 20.';
  if(clear.length===2){
    if(!clear.includes(0))return 'Either side works. The dart hides the dot only from centre.';
    return 'Centre and '+positionName(clear.find(i=>i!==0)).toLowerCase()+' both show the dot. Either counts.';
  }
  return clear[0]===0?'The gap is straight ahead. A step either way hides the dot.':
    'Step to the '+positionName(clear[0]).toLowerCase()+' to see past the dart. The target stays put.';
}

export function createLieReader(dialog,{face,mark,example,leftHanded}){
  const setup=dialog.querySelector('.st-panels'),heading=dialog.querySelector('#st-title');
  const trigger=dialog.querySelector('[data-st=read]');
  const root=document.createElement('section');
  root.className='lie-reader';
  const at=s=>root.querySelector(s);
  root.innerHTML=`<div class="lie-score">
    <b></b><span aria-hidden="true">${examples.map(()=>'<i></i>').join('')}</span><strong></strong>
  </div>
  <h3></h3>
  <div class="lie-windows" role="group" aria-label="Three views of the same point on treble 20">
    ${spots.map(i=>`<button type="button" data-guess="${i}">
      <canvas width="184" height="184" aria-hidden="true"></canvas>
      <b>${positionName(i)}</b><span></span>
    </button>`).join('')}
  </div>
  <p aria-live="polite" aria-atomic="true"><span class="st-keys"></span><span></span></p>
  <footer><button type="button" data-read="back">‹ My stance</button>
    <button type="button" data-read="action"></button></footer>`;
  const windows=[...root.querySelectorAll('[data-guess]')],action=at('[data-read=action]');
  let title,round,index,score,views,answered;
  const spot=i=>windows[i+1];
  function show(demo=false){
    const darts=demo?example:round[index];
    answered=demo;
    views=spots.map(i=>lineOfSight(darts,mark,i));
    root.dataset.step=demo?'example':'choose';
    at('.lie-score b').textContent=demo?'Example · Treble 20':'Lie '+(index+1)+' of '+round.length;
    at('.lie-score strong').textContent=demo?'':score+' correct';
    at('.lie-score span').hidden=demo;
    if(!demo)at('.lie-score span').children[index].dataset.result='now';
    at('h3').textContent=demo?'Find the dot inside the ring':'Find a clear view of T20';
    for(const i of spots){
      const b=spot(i),visible=views[i+1]==='open';
      b.disabled=demo;
      b.removeAttribute('data-picked');
      b.removeAttribute('data-view');
      b.querySelector('span').textContent='';
      // Describe what a sighted player sees without announcing a verdict.
      b.setAttribute('aria-description',visible?'Gold at the centre of the ring.':'A dart across the centre of the ring.');
      drawLie(b.querySelector('canvas'),face,R_BOARD_EDGE,mark,darts,i,1.7);
    }
    if(demo)reveal();
    at('p .st-keys').textContent=demo?'Example. ':'Lie '+(index+1)+'. ';
    at('p span:last-child').textContent=demo?
      'One dart hides the gold dot from centre. Take a step either way and the dot comes back.':
      'Where can you see the gold dot? Pick one spot or choose None clear.';
    action.textContent=demo?'Try five lies ›':'None clear';
    (demo?action:spot(0)).focus({preventScroll:true});
  }
  function reveal(){
    windows.forEach((b,i)=>{
      b.disabled=true;
      b.dataset.view=views[i];
      b.querySelector('span').textContent=views[i]==='open'?'Clear':'Hidden';
    });
  }
  function answer(choice){
    if(answered)return;
    const clear=spots.filter(i=>views[i+1]==='open');
    const correct=choice===null?!clear.length:clear.includes(choice);
    answered=true;
    if(correct)score++;
    const end=index===round.length-1;
    root.dataset.step='review';
    if(choice!==null)spot(choice).dataset.picked=correct?'yes':'no';
    reveal();
    const result=choice===null?(correct?'All three are covered':'There’s a gap'):
      positionName(choice)+(correct?' is clear':' is covered');
    at('h3').textContent=end?score+' of '+round.length+' correct':result;
    at('.lie-score strong').textContent=score+' correct';
    const pip=at('.lie-score span').children[index];
    pip.dataset.result=correct?'yes':'no';pip.textContent=correct?'✓':'×';
    const outcome=correct?'Good read. ':'Missed that one. ';
    at('p .st-keys').textContent=outcome+(end?score+' of '+round.length+' correct. ':result+'. ');
    at('p span:last-child').textContent=(end?result+'. ':'')+lesson(clear);
    action.textContent=end?'Play again ›':'Next lie ›';
    action.focus({preventScroll:true});
  }
  function close(){
    if(!root.isConnected)return false;
    root.replaceWith(setup);
    dialog.classList.remove('st-reading');
    heading.textContent=title;
    trigger.focus({preventScroll:true});
    return true;
  }
  root.addEventListener('click',e=>{
    e.stopPropagation();
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(b.dataset.read==='back')return close();
    if(b!==action)return answer(+b.dataset.guess);
    if(!answered)return answer(null);
    if(!round||index===round.length-1){
      round=lieRound(leftHanded);index=score=0;
      for(const pip of at('.lie-score span').children){pip.textContent='';delete pip.dataset.result;}
    }else index++;
    show();
  });
  return {
    close,
    open(){
      title=heading.textContent;heading.textContent='Read the lie';
      dialog.classList.add('st-reading');
      setup.replaceWith(root);
      round=null;
      show(true);
    },
    key(e){
      if(!root.isConnected)return false;
      if(answered)return true;
      const i=windows.indexOf(e.target);
      const step={q:-1,e:1,arrowleft:-1,arrowright:1}[e.key.toLowerCase()];
      const next=step?windows[((i<0?1:i)+step+3)%3]:({
        Home:spot(-1),End:spot(1),ArrowDown:action,ArrowUp:spot(0)
      })[e.key];
      if(next){e.preventDefault();next.focus({preventScroll:true});}
      return true;
    }
  };
}
