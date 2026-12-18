// The slate is part of Watch Throw. Read the three landings from the
// same visit the director showed. Highlight pins in board coordinates.
import {R_BOARD_EDGE} from '../engine.mjs?v=176';

export const finishNotes=Object.freeze({
  sal:'Two trebles leave 50. Sal wants the bull and the whole balcony on its feet.',
  silk:'Vic uses the 17s. On 70 the big single 20 leaves one dart at the bull.',
  dot:'A single 20 leaves 89. Switching to treble 19 gets Dot back to her favourite double.',
  flash:'Treble 19 takes 81 down to 24. After two 180s, double 12 completes a nine-darter.',
  kit:'Kit moves from the 20s to the 18s. Two different trebles leave tops.',
  ice:'The Big Fish. Two treble 20s leave the bull. No higher score can go in three.',
  gauge:'The first dart marks the bed. The second goes alongside it to leave 32.',
  chip:'After missing the treble, Chip stays on tops twice. No switch. T20 and D10 work too.',
  rory:'A stray one leaves 97. The 19s rescue a dart at tops.',
  len:'The Shanghai finish. A treble, a single and a double, all on 20.',
  mo:'A different 141. Start on 17 and the last two darts can stay on 18.',
  nell:'Nell’s party piece. From 78 the treble 18 leaves double 12.',
  marge:'Marge stays on 19. At 59, a big single is all she needs for tops.',
  pip:'Watch the switch on 74. Treble 14 leaves 32. A single 14 would leave 60.',
  brock:'No need to force a second treble. From 47, single 15 leaves double 16.',
  ida:'From 57, single 17 leaves tops. Treble 17 would leave a tricky double three.',
  reg:'After a first treble 20 the job is 85. Treble 15 leaves tops.',
  vera:'The first single leaves 101 with two in hand. Treble 17 keeps the bull alive.',
  basil:'Basil starts downstairs. From 96 the treble 20 leaves double 18.',
  ezra:'Two treble 19s score 114. Ezra has worked backwards from the bull.',
  dino:'Dino changes beds on every dart. The 20s and 19s leave 36.',
  nora:'Just inside tops. The single 20 leaves 20, so Nora moves across to double 10.',
  eli:'Two quick trebles take 120 off the score. One dart left for double 10.',
  pearl:'Three bulls. The last counts as double 25. A single outer bull would spoil this route.',
  rhea:'Listen for the change of pace. After two big trebles Rhea wastes no time on tops.',
  frank:'Two in the treble leave double 12. Frank keeps the same beat on all three.',
  gus:'Single 20 leaves a ton. Staying upstairs keeps the finish alive.',
  ada:'From 86, a treble 18 leaves 32. Listen for the pause before double 16.',
  raf:'Two treble 20s leave 38. With one dart left, Raf has to take double 19.',
  pat:'A single six moves 38 to 32. Pat can halve that all the way to double one.',
  stan:'A single 20 leaves 81. Stan needs treble 19 to get a look at double 12.',
  ivy:'With 61 and two darts, single 11 leaves the bull. It gives Ivy a big first target.',
  vito:'A pair of treble 20s leaves 36. Vito takes a beat before the double.',
  flo:'From 101 with two in hand, treble 17 leaves the bull.',
  tess:'From 93 the switch to treble 19 leaves double 18.',
  alf:'Five instead of 60. From 94, treble 18 still leaves a dart at tops.',
  joy:'The 19s first. From 98, treble 20 leaves double 19.',
  lex:'From 90, treble 18 leaves the matching double. Lex can stay in the same wedge.',
  remy:'Second visit, first dart on 19. Treble 18 sets up Remy’s double 16.',
  zap:'With 82 left Zap goes straight at the bull. Fifty leaves double 16.',
  sid:'T19 leaves 62. Treble 12 gives Sid double 13. Single 12 still gives him a dart at the bull.',
  riff:'Ronnie starts on 19s. Two trebles score 117 either way round, leaving 24. Watch his front foot as he goes up for double 12.',
  steady_eddie:'From 41, a single nine leaves 32. Follow the even numbers down if you miss inside.',
  big_dave:'From 52, single 20 leaves 32. A treble here would bust the visit.',
  pub_shark:'A first treble 18 leaves 74. Treble 14 takes it down to double 16.',
  nervy_nigel:'Nigel just misses tops inside. The single 20 still leaves double 10.',
  treble_hunter:'Two different trebles score 108. That leaves 32, a dart at double 16.'
});
const named=bed=>bed.code==='BULL'?'Bull':bed.code==='MISS'?'Miss':bed.code;
const asName=name=>name[0]+name.slice(1).toLowerCase();

export function finishSheet(review,rival,plan,texture){
  const {from,darts,sights}=plan;
  const panel=document.createElement('section');
  panel.className='pr-study';
  panel.setAttribute('aria-label',from+' finish');
  panel.hidden=true;
  panel.innerHTML=`
    <header>
      <button type="button" data-cut="return">‹ &nbsp; Back to film</button>
      <span>Choose a row or tap a landing</span>
    </header>
    <div class="pr-lesson">
      <article>
        <small>${rival.name.replaceAll('"','')} &nbsp; / &nbsp; ${plan.studyLabel||'Game shot'}</small>
        <h2>The <em>${from}</em> finish</h2>
        <p>${plan.note||finishNotes[rival.id]||'Follow the score after each dart, then play the finish.'}</p>
        <div class="pr-chalk" role="group" aria-label="Select a dart to locate it on the board">
          ${darts.map(({bed,before,left,aimed},i)=>`<button type="button" data-pin="${i}" aria-pressed="false"
            aria-label="Dart ${i+1}. ${aimed.code!==bed.code?'Aimed at '+named(aimed)+'. ':''}${named(bed)}. ${before} minus ${bed.value} leaves ${left}.">
            ${aimed.code===bed.code?`<i>0${i+1}</i>`:`<i class="pr-miss">Aim<br>${named(aimed)}</i>`}
            <b>${named(bed)}</b>
            <span>${before} − ${bed.value} =</span>
            <strong>${left}</strong>
            <small>${left?'Left':'Out'}</small>
          </button>`).join('')}
        </div>
        <footer>
          <button type="button" data-cut="take">Play from ${from} &nbsp; ›</button>
          <span>Practice leg. You start.<br>${asName(plan.opponent||rival.short)} waits on ${plan.away}.</span>
        </footer>
      </article>
      <figure>
        <canvas width="896" height="896" role="img"></canvas>
        <figcaption aria-live="polite"></figcaption>
      </figure>
    </div>`;
  review.append(panel);
  const canvas=panel.querySelector('canvas'),c=canvas.getContext('2d');
  const caption=panel.querySelector('figcaption'),buttons=panel.querySelectorAll('[data-pin]');
  let active=0;
  function pin(index){
    active=index;
    buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
    const {bed,aimed}=darts[index];
    const miss=bed.code!==aimed.code;
    const text='Dart '+(index+1)+'   /   '+(miss?'Aimed at '+named(aimed)+'   ·   ':'')+named(bed)+'   ·   '+bed.value+(bed.value===1?' point':' points');
    caption.textContent=text;
    canvas.setAttribute('aria-label',text);
    const r=canvas.width/2;
    c.clearRect(0,0,r*2,r*2);
    c.drawImage(texture,0,0,r*2,r*2);
    c.fillStyle='#00102055';
    c.beginPath();c.arc(r,r,r,0,2*Math.PI);c.fill();
    // Draw the active pin last so the markers of a tight group do not obscure it.
    for(const i of [0,1,2].filter(i=>i!==index).concat(index)){
      const {x,y}=sights[i],focus=i===index;
      const px=r*(1+x/R_BOARD_EDGE),py=r*(1-y/R_BOARD_EDGE);
      c.beginPath();c.arc(px,py,focus?10:6,0,2*Math.PI);
      c.fillStyle=focus?'#ffdc7f':'#86fffa';c.fill();
      c.strokeStyle='#03101b';c.lineWidth=3;c.stroke();
      if(focus){
        c.beginPath();c.arc(px,py,26,0,Math.PI*2);
        c.strokeStyle='#000a';c.lineWidth=9;c.stroke();
        c.strokeStyle='#fff6cf';c.lineWidth=5;c.stroke();
      }
    }
  }
  // Full-size row buttons remain the keyboard equivalent. Where
  // several darts share a tiny bed, another tap advances the group.
  canvas.addEventListener('click',e=>{
    const box=canvas.getBoundingClientRect(),r=box.width/2;
    const x=e.clientX-box.left-r,y=e.clientY-box.top-r;
    const pins=sights.map((s,i)=>({i,d:Math.hypot(x-r*s.x/R_BOARD_EDGE,y+r*s.y/R_BOARD_EDGE)}))
      .filter(p=>p.d<=Math.max(22,r*.1)).sort((a,b)=>a.d-b.d);
    if(!pins.length)return;
    const group=pins.filter(p=>p.d-pins[0].d<=Math.max(5,r*.032)).map(p=>p.i).sort((a,b)=>a-b);
    pin(group[(group.indexOf(active)+1)%group.length]);
  });
  panel.addEventListener('click',e=>{
    const k=e.target.closest('[data-pin]')?.dataset.pin;
    if(k!==undefined)pin(Number(k));
  });
  function toggle(open,landed){
    for(const node of review.children)if(node!==panel)node.inert=open;
    panel.hidden=!open;
    if(open){
      pin(Math.max(0,landed-1));
      panel.scrollTop=0;
      panel.querySelector('[data-cut=return]').focus({preventScroll:true});
    }
  }
  return {toggle,get active(){return !panel.hidden;}};
}
