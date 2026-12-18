import {scoreEditor} from '../game/score-entry.mjs?v=183';
// One board, two darts. The chart is a memory aid, not a restricted
// checkout table. Practice, spaced recall and actual tests stay separate.
import {showCourse} from './finish-class.mjs?v=183';
import {castPortraitUrl} from './trev-portrait.mjs?v=183';
import { GOLDEN_44,G44_BY_SCORE,GOLDEN_44_FAMILIES,gradeGolden44Exam,
  getGolden44FamilyId,bedValue,bedToXY,R_BOARD_EDGE,R_DOUBLE_OUT,SECTORS } from '../engine.mjs?v=183';
import { readPracticeBook,practiceStatus } from '../game/practice-book.mjs?v=183';
import { chapters,doubleFor,legalPairs,pictureThis,routeNudge,spill,newRound,settleRound,currentCard,
  bedLabel,scheduleSummary } from '../game/route-book.mjs?v=183';

import {lastDartDeck,markLastDart,returnsDue,playLeave} from '../game/last-dart.mjs?v=183';
import {openPlayMiss,lessonPins} from './play-miss.mjs?v=183';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,attr='')=>`<button type="button" data-rb="${action}" ${attr}>${label}</button>`;
const primary='class="rb-go"';
const stampNames=['Greens & bulls','Pair to 25','Pair to 30','Pair to 35','The red five'];
const scores=Object.keys(G44_BY_SCORE).map(Number).concat(99).sort((a,b)=>a-b);
const numbered=(n,word)=>n+' '+word+(n===1?'':'s');
const routeName=pair=>pair.map(bedLabel).join(' → ');
function status(score,mastery){
  const s=mastery?.get('G44_'+score)||{};
  if(s.coldOk>=2&&s.coldBestMs<=3400&&s.ok>=s.miss)return 'cold';
  if(s.miss>0)return 'shaky';
  return s.ok>0?'seen':'unseen';
}
export function getGolden44Summary(mastery){
  const report={total:GOLDEN_44.length,cold:0,seen:0,shaky:0,unseen:0,weakScores:[]};
  for(const {score} of GOLDEN_44){
    const key=status(score,mastery);
    report[key]++;
    if(key!=='cold')report.weakScores.push(score);
  }
  return report;
}

let active=null;
export function isGolden44ModalOpen(){return !!active?.root.open;}
export function closeGolden44Modal({silent=false}={}){
  if(!active)return;
  const {root,body,onClose,controller}=active;
  active=null;
  controller.abort();
  root.classList.remove('open');root.close();
  body.replaceChildren();
  if(!silent)onClose?.();
}
function mount(title,onClose){
  const root=document.getElementById('g44-modal-backdrop'),body=document.getElementById('g44-modal-body');
  if(!root||!body)return null;
  if(active)closeGolden44Modal({silent:true});
  const controller=new AbortController(),{signal}=controller;
  active={root,body,controller,onClose};
  document.getElementById('g44-modal-title').textContent=title;
  root.querySelector('#g44-modal-close').addEventListener('click',()=>closeGolden44Modal(),{signal});
  root.addEventListener('cancel',e=>{e.preventDefault();closeGolden44Modal();},{signal});
  for(const name of ['keydown','keyup','pointerdown','pointerup','click'])root.addEventListener(name,e=>e.stopPropagation(),{signal});
  root.addEventListener('click',e=>{
    if(e.target!==root)return;
    const r=root.getBoundingClientRect();
    if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)closeGolden44Modal();
  },{signal});
  root.classList.add('open');root.showModal();
  function accept(fn,arg){
    if(typeof fn!=='function')return;
    closeGolden44Modal({silent:true});fn(arg);
  }
  function listen(fn){
    body.addEventListener('click',e=>{
      const b=e.target.closest('[data-rb]');
      if(b&&!b.disabled)fn(b.dataset.rb,b);
    },{signal});
  }
  function replace(html,focus='',keepScroll=false){
    const y=body.scrollTop;
    body.innerHTML=html;
    const target=focus?body.querySelector(focus):null;
    (target||body).focus({preventScroll:true});
    body.scrollTop=keepScroll?y:0;
  }
  return {root,body,signal,listen,replace,accept};
}

const mini=(codes=[])=>`<canvas class="rb-face" width="600" height="600" role="img" aria-label="${codes.length?routeName(codes):'Dartboard'}"></canvas>`;
function mark(canvas,image,codes){
  if(!canvas||!image?.width)return;
  const g=canvas.getContext('2d');
  const half=canvas.width*.5,m=half/R_BOARD_EDGE;
  g.clearRect(0,0,2*half,2*half);
  g.save();g.translate(half,half);
  g.beginPath();g.arc(0,0,half-2,0,Math.PI*2);g.clip();
  // The printed numbers are already on the board texture. Only copy
  // the beds and repaint the number band at the scale of this diagram.
  g.fillStyle='#071411';g.fillRect(-half,-half,2*half,2*half);
  g.save();g.beginPath();g.arc(0,0,R_DOUBLE_OUT*m+3,0,Math.PI*2);g.clip();
  g.drawImage(image,-half,-half,2*half,2*half);
  g.restore();
  g.fillStyle='#07161126';g.fillRect(-half,-half,2*half,2*half);
  g.beginPath();g.arc(0,0,half-4,0,Math.PI*2);g.lineWidth=6;g.strokeStyle='#d0a75c88';g.stroke();
  g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<20;i++){
    const rad=i*Math.PI/10,x=Math.sin(rad)*260,y=-Math.cos(rad)*260;
    const hit=codes.some(code=>+code.slice(1)===SECTORS[i]&&code!=='25');
    g.fillStyle=hit?'#ffd78d':'#ece2c9';g.font=(hit?'700 52':'700 41')+'px "Barlow Condensed",sans-serif';
    g.fillText(SECTORS[i],x,y);
  }
  const pts=codes.map(b=>bedToXY(b,{angle:Math.PI/2,rng:()=>.5}));
  const colours=['#ffda76','#81ffda'];
  if(pts.length===2){
    g.beginPath();g.moveTo(pts[0].x*m,-pts[0].y*m);g.lineTo(pts[1].x*m,-pts[1].y*m);
    g.strokeStyle='#080e0be6';g.lineWidth=8;g.stroke();g.setLineDash([9,6]);g.strokeStyle='#fff3c4';g.lineWidth=4;g.stroke();g.setLineDash([]);
  }
  for(const [i,{x,y}] of pts.entries()){
    const r=codes[i]==='BULL'||codes[i]==='25'?10:15;
    g.beginPath();g.arc(x*m,-y*m,r,0,Math.PI*2);g.fillStyle=colours[i];g.fill();
    g.lineWidth=5;g.strokeStyle='#001914';g.stroke();
    g.beginPath();g.arc(x*m,-y*m,r+4,0,Math.PI*2);g.lineWidth=2;g.strokeStyle='#fff';g.stroke();
  }
  if(codes.length===2&&codes[0]===codes[1]){
    const x=pts[0].x*m,y=-pts[0].y*m;
    const dx=x>0?-63:63,dy=y>0?-32:32;
    g.fillStyle='#ffdb91';g.beginPath();g.roundRect(x+dx-45,y+dy-28,90,56,14);g.fill();
    g.strokeStyle='#071411';g.lineWidth=4;g.stroke();
    g.font='700 45px "Barlow Condensed",sans-serif';g.fillStyle='#081613';g.fillText('×2',x+dx,y+dy);
  }
  g.restore();
}
function equation(pair){
  return pair.map(b=>`<b>${bedLabel(b)}<small>${bedValue(b)} pts</small></b>`).join('<i>→</i>');
}

function routePane(score,index,hidden,missed){
  const no=score===99;
  const list=legalPairs(score);
  const pair=no?[]:list[index];
  const mis=no?null:spill(score,pair);
  const codes=hidden||no?[]:missed&&mis?[mis.bed,...(mis.end?[mis.end]:[])]:pair;
  const title=hidden?'Two darts left':no?'The gap in the chart':missed?'Single instead':index?'Another way out':chapters[getGolden44FamilyId(score)][0];
  let idea;
  if(hidden)idea='Can you finish in two? Say the beds aloud. End on a double or the bull.';
  else if(no)idea='T20 leaves 39. To leave tops you’d need 59, or 49 for bull. Neither fits on one dart. Try T19, S10, D16 with three.';
  else if(missed&&mis)idea=`${score} − ${bedValue(mis.bed)} leaves ${mis.left}. ${mis.advice}`;
  else idea=pictureThis(score,pair);
  const eq=hidden?'<b>?</b><i>→</i><b>?</b>':no?'<b>3 darts</b>':missed&&!mis.end?equation(codes)+`<i>→</i><b>${mis.left}<small>left</small></b>`:equation(codes);
  const demos={green:'Quick wins',r25:'Pair to 25',r30:'Pair to 30',r35:'Pair to 35',red:'The red five'};
  const topic=no?null:getGolden44FamilyId(score);
  const watch=demos[topic]?button('watch','▷ Kev · '+demos[topic],'id="g44-watch-greens"'):'';
  const note=no||hidden?'':`<div class="rb-options">
    <label><span class="rb-sr">Choose a legal route</span><select data-rb-choice>${list.map((p,i)=>`<option value="${i}" ${i===index?'selected':''}>${i?'Route '+(i+1):'Chart'} · ${routeName(p)}</option>`).join('')}</select></label>
    ${mis?button('slip',missed?'Show the hit':'Hit '+mis.bed+' instead',`aria-pressed="${missed}"`):''}
  </div>`;
  return {codes,html:`<section class="rb-pair">
    <div class="rb-spot">${mini(codes)}<div><small>${title}</small><span class="rb-score">${score}</span>
    <div class="rb-equation">${eq}</div></div></div>
    <div class="rb-tip" aria-live="polite">${idea}</div>
    ${note}
    <div class="rb-buttons">${button('fog',hidden?'Show route':'Hide route','id="g44-toggle-fog"') }
    ${hidden?'':missed&&mis?button('last','Play One dart left ›'):watch}</div>
  </section>`};
}

function wall(score,sum,book,mastery,hidden){
  const tiles=scores.map(n=>{
    const st=n===99?(hidden?'unseen':'gap'):status(n,mastery),practice=practiceStatus(book,'out'+n);
    const mark=st==='gap'?'needs three darts':practice==='miss'||practice==='due'?'revisit':st==='cold'?'known cold':st==='shaky'?'needs practice':st==='seen'?'seen':'new';
    return button('score',String(n),`data-g44-score="${n}" class="rb-tile rb-${st}" data-status="${practice}" aria-label="${n}, ${mark}" aria-pressed="${n===score}"`);
  }).join('');
  return `<section class="rb-grid">
    <div class="rb-top"><h3>Pick a finish</h3><small>${sum.cold} / 44 cold</small></div>
    <div class="rb-tiles">${tiles}</div>
    <div class="rb-key">${hidden?'':'<span>99 takes three</span>'}<span>● Revisit</span><span>✓ Cold</span></div>
  </section>`;
}


function stamps(prog,active){
  const count=prog.stampsEarned;
  return `<section class="rb-section">
    <div class="rb-top"><h3>Five pub stamps</h3><small>${count} / 5</small></div>
    <p>${prog.trialUnlocked?'The Level 6 trial is open. Play a stamp again or practise a pattern.':
      'Complete each stamp on the board to open the Level 6 trial. Fill the slate to learn a pattern. Flash tests which pattern fits.'}</p>
    <div class="rb-stamps">${prog.stamps.map((s,i)=>{
      const missing=i===4?s.coreScores.filter(n=>!s.coreHit.includes(n)):[];
      return `<article class="${active===s.id?'rb-live':''}">
        <div class="rb-seal">${s.stamped?'✓':i+1}</div>
        <div><h4>${stampNames[i]} <em>${s.stamped?'Earned':s.doneReps+' / '+s.targetReps+' unaided'}</em></h4>
          <p>${esc(s.mantra)}</p>
          ${missing.length&&!s.stamped?`<p class="rb-need">Still needed · ${missing.join(' · ')}</p>`:''}</div>
        <div class="rb-tools">
          ${button('slate','Slate'+(s.slateDone?' ✓':''),`data-g44-slate="${s.id}"`)}
          ${s.hasFlash?button('flash','Flash'+(s.flashDone?' ✓':''),`data-g44-flash="${s.id}"`):''}
          ${button('stamp',s.stamped?'Replay':'Play ›',`data-g44-stamp="${s.id}" class="rb-go"`)}
        </div></article>`;
    }).join('')}</div>
  </section>`;
}

function exams(sum,stats,progress){
  return `<section class="rb-section">
    <div class="rb-top"><h3>At the board</h3><small>Best full test · ${stats.bestFull44||0} / 44</small></div>
    <p>Tap two beds in order. Finish with a double or the bull. There are no hints, and every legal route counts.</p>
    <div class="rb-tests">
      ${button('quick','Quick 15<small>13 correct earns five stamps</small>',primary+' id="g44-run-q15"')}
      ${button('full','Full 44<small>38 correct earns five stamps</small>','id="g44-run-full"')}
      ${button('weak',sum.weakScores.length?'Needs work · '+sum.weakScores.length:'All 44 cold',
        `id="g44-run-weak" ${sum.weakScores.length?'':'disabled'}`)}
    </div>
    <h4>Test one group</h4>
    <div class="rb-topics">${GOLDEN_44_FAMILIES.map(fam=>
      button('family',chapters[fam.id][0]+`<em>${fam.scores.length} ›</em>`,`data-g44-fam="${fam.id}"`)).join('')}</div>
    <p>Cold means two clean board checkouts with at least one in 3.4 seconds, and as many hits as misses or better. ${progress.trialUnlocked?'Your Level 6 trial is open.':'The practice games preserve your test record.'}</p>
  </section>`;
}

const laneDots=(round,card)=>round.picks.map((score,i)=>{
  const hit=round.results[i];
  const cls=hit?(hit.clean?'won':'lost'):card?.score===score?'next':'';
  return `<li class="${cls}" aria-label="Finish ${i+1}, ${!hit?'unplayed':hit.clean?'clean':'review'}">${hit?(hit.clean?'✓':'↻'):i+1}</li>`;
}).join('');
const choices=[20,19,18,17,16,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1];
const helpFor=(score,first,slip,reveal)=>{
  if(slip){
    const n=bedValue(slip.bed);
    const text=reveal?`${slip.bed} scores ${n}. ${score} − ${n} = ${slip.left} left.`:
      `${slip.bed} scores ${n}. Take 20 off ${score}${n<20?', then add '+(20-n)+' back':''}.`;
    return {text};
  }
  if(!reveal)return {text:routeNudge(score,first)};
  const pair=first?[first,doubleFor(score-bedValue(first))]:G44_BY_SCORE[score].route;
  const text=first?`${score} − ${bedValue(first)} = ${bedValue(pair[1])}. Finish on ${pair[1]==='BULL'?'the bull':pair[1]}.`:
    `Try ${routeName(pair)}. ${pair.map(bedValue).join(' + ')} = ${score}.`;
  return {pair,text};
};
const slates=(beds,guide)=>beds.map((bed,i)=>!bed&&guide?
  `<b class="suggested"><small>Try ${i?'next':'first'}</small>${bedLabel(guide[i])}</b>`:
  `<b class="${bed?'hit':''}"><small>Dart ${i+1}</small>${bed?bedLabel(bed):'?'}</b>`).join('');
function entryPad(first,tag,leave){
  if(leave!=null){
    return `<div class="rb-entry">
      <strong aria-live="polite">${leave||'—'}</strong>
      <div class="rb-numbers rb-decimal">${[1,2,3,4,5,6,7,8,9,'erase',0,'call'].map(k=>
        button(String(k),k==='erase'?'⌫':k==='call'?'Call':k,k==='erase'?'aria-label="Backspace"':k==='call'?primary+(!leave?' disabled':''):'')).join('')}</div>
    </div>`;
  }
  return `<div class="rb-rings" role="group" aria-label="First ring">
    ${first?button('undo','‹ First dart')+'<b>Double or bull</b>':
      [['T','Treble'],['D','Double'],['S','Single']].map(([r,l])=>button('ring',l,`data-ring="${r}" aria-pressed="${tag===r}"`)).join('')}
  </div>
  <div class="rb-numbers" role="group" aria-label="${first?'Choose the last dart':'Choose the first dart'}">
    ${choices.map(n=>button('bed',tag+n,`data-bed="${tag+n}"`)).join('')}
  </div>
  <div class="rb-bulls">
    ${first?'':button('bed','Outer · 25','data-bed="25"')}
    ${button('bed','Bull · 50','data-bed="BULL"')}
  </div>`;
}
function reward(row,round){
  if(!row.ok)return row.kind==='pair'?'One for the return':'Check the count';
  if(row.assisted)return 'In with a hint';
  if(row.kind==='leave')return 'Spot on';
  if(row.kind==='return')return 'Got it back';
  if(row.alt)return 'That goes too';
  if(round.streak===3)return 'Three on the spin';
  if(row.score===60)return 'Straight up to tops';
  return round.streak>1?'Double’s for dough':'Game shot';
}
function coach(row,round){
  if(!row.ok)return 'When in doubt, work back from the double.';
  if(row.kind==='return')return 'There it is. I knew you had it.';
  if(row.alt)return 'Same leg. Different way home.';
  if(round.first===round.picks.length)return 'I’ll put the pen down, shall I?';
  if(row.score===60)return 'Stay upstairs. Two darts, one wedge.';
  return 'Fancy another?';
}

// A short leg against Kev’s marker. The player selects a ring, then the
// bed itself. We never narrow the choices using the correct arithmetic.
function play(session,context,book,selection,back,extra){
  const {listen,replace,body,signal}=session;
  const round=newRound(book,selection);
  const score=scoreEditor();
  let first='',second='',tag='T',helped=false,reveal=false,leave='',feedback=null,summary=false,digits='';
  function paint(focus=''){
    const card=feedback||currentCard(round);
    if(!card||summary)return;
    if(helped||feedback)context.onStudy?.(card.score);
    const q=card.score,bonus=card.kind==='leave',slip=bonus?spill(q,G44_BY_SCORE[q].route):null;
    const league=card.kind==='return'?'Second chance':bonus?'Single miss':`Finish ${Math.min(round.picks.length,round.results.length+(feedback?0:1))} of ${round.picks.length}`;
    const copy=bonus?`You hit ${slip.bed}. One dart left. What’s left to score?`:
      first?'Pick the double or bull that wins the leg.':'Choose your first bed. Leave a finish for the last dart.';
    const ask=!helped?button('hint','Ask Kev · counts as help','class="rb-ask"'):
      reveal?'':button('show',bonus?'Show the answer':first?'Show the last dart':'Show the route','class="rb-ask" aria-describedby="rb-cue"');
    const cue=helped&&!feedback?helpFor(q,first,slip,reveal):{text:copy};
    const pins=bonus?[slip.bed]:feedback?.pair||cue.pair||(first?[first]:[]);
    const eq=bonus?(feedback?`<b>${slip.bed}</b><i>→</i><b>${slip.left} left</b>`:''):
      feedback?equation(feedback.pair):'';
    const show=feedback&&!bonus&&!feedback.ok?`<p class="rb-your">You tried ${bedLabel(first)}${second?' → '+bedLabel(second):''}</p>`:'';
    const kev=castPortraitUrl('kev',feedback?.clean?'proud':feedback?.ok?'hype':'neutral');
    const screen=`<section class="rb-play" data-state="${feedback?'answer':'call'}">
      <div class="rb-lead"><small>${league}</small><ol class="rb-lights" aria-label="First answers">${laneDots(round,card)}</ol>
      ${button('end','End · Chart','aria-label="End round and open the chart"')}</div>
      <div class="rb-game">
        <div class="rb-mat">
          <div class="rb-target">
            <div><small>${bonus?'Started on':'You need'}</small><strong>${q}</strong></div>
            ${mini(pins)}
          </div>
          ${eq?`<div class="rb-equation">${eq}</div>`:!bonus?`<div class="rb-slots" aria-live="polite">${slates([first,second],cue.pair)}</div>`:''}
          ${show}
          ${feedback?'':`<p id="rb-cue" class="${helped?'rb-help':''}" tabindex="-1" aria-live="polite">${score.warning||cue.text}</p>${ask}`}
        </div>
        <div class="rb-pad">
          ${feedback?`<div class="rb-result" role="status">
            <div class="rb-response"><img src="${kev}" alt="Kev"><div><small>${bonus?'Quick count':feedback.clean?'Clean finish':feedback.ok?'With help':'Have another look'}</small>
            <h3>${reward(feedback,round)}</h3></div></div>
            <p>${feedback.explanation}</p>
            <i>${feedback.kind==='pair'&&!feedback.clean?'This finish comes back after two more calls.':feedback.ok?coach(feedback,round):'You can practise this finish again.'}</i>
            ${button('next',round.done?'See results ›':'Next call ›',primary)}
          </div>`:entryPad(first,tag,bonus?leave:null)}
        </div>
      </div>
    </section>`;
    replace(screen,focus);
    mark(body.querySelector('canvas'),context.board,pins);
  }
  function finish(){
    summary=true;
    const again=round.results.filter(r=>!r.clean);
    const missed=again.map(r=>r.score);
    const legend=!again.length?'Every finish on the first call. Come back tomorrow and try them from memory.':
      round.returns===again.length?`You got ${again.length===1?'that finish':'all '+again.length+' finishes'} back without a hint. Try again later for a first-call finish.`:
      `You got ${round.returns} of ${again.length} back without a hint. Review a route below or try them on the board.`;
    replace(`<section class="rb-section rb-finish">
      <small>Kev’s round · First calls</small><h3>${round.first} / ${round.picks.length}</h3>
      <p>${legend}</p>
      <div class="rb-finals">${round.results.map(r=>button('study',`<b>${r.score}</b><span>${routeName(r.pair)}</span><small>${r.clean?'✓ First':r.assisted?'Hint':'Review'}</small>`,`data-score="${r.score}"`)).join('')}</div>
      <div class="rb-buttons">${button('again','Play another ›',primary)}${button('end','Back to chart')}
      ${missed.length?button('retry','Try on the board') : ''}</div>
      ${button('last','One dart left · 3 bonus visits ›')}
    </section>`,'[data-rb="again"]');
  }
  function answer(){
    feedback=settleRound(round,{first,second,leave:Number(leave),helped},book);
    if(!feedback)return;
    context.mastery?.save();
    paint('[data-rb="next"]');
  }
  function pick(code){
    if(!first){
      first=code;
      // Never ask for a second bed if the first makes a finish impossible.
      if(!doubleFor(currentCard(round).score-bedValue(first)))return answer();
      tag='D';reveal=false;paint('[data-bed="D20"]');
    }
    else{second=code;answer();}
  }
  function command(id,btn){
    digits='';
    if(id==='end')return back();
    if(summary){
      if(id==='last')return extra({recent:round.picks.concat(round.practice.filter(r=>r.kind==='leave').map(r=>r.score))});
      if(id==='again')return back(null,'again',null,round.picks.filter(n=>n!==feedback.score).concat(feedback.score));
      if(id==='study'){
        const row=round.results.find(r=>r.score===+btn.dataset.score);
        return back(row.score,'study',row.pair);
      }
      if(id==='retry')session.accept(context.onStartExam,{mode:'weak',weakScores:round.results.filter(r=>!r.clean).map(r=>r.score)});
      return;
    }
    if(feedback){
      if(id!=='next')return;
      if(round.done)return finish();
      score.clear();first=second=leave='';tag='T';helped=reveal=false;feedback=null;paint();return;
    }
    if(id==='hint'){helped=true;paint('[data-rb="show"]');return;}
    if(id==='show'){
      // Bring the suggested bed into view without choosing it for them.
      const card=currentCard(round);
      if(!first&&card.kind!=='leave')tag=G44_BY_SCORE[card.score].route[0][0];
      reveal=true;paint('#rb-cue');return;
    }
    if(currentCard(round).kind==='leave'){
      const from=currentCard(round).score;
      if(id==='call'&&score.ready(leave,from,1))return answer();
      if(id==='erase'||/^\d$/.test(id))leave=score.edit(leave,id==='erase'?'⌫':id,from,1);
      paint();return;
    }
    if(id==='undo'){first='';tag='T';reveal=false;paint();}
    if(id==='ring'&&!first){tag=btn.dataset.ring;paint('[data-ring="'+tag+'"]');}
    if(id==='bed')pick(btn.dataset.bed);
  }
  listen(command);
  body.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Enter'){e.preventDefault();return;}
    if(e.metaKey||e.ctrlKey||e.altKey||summary||e.repeat)return;
    if(feedback)return;
    if(e.key==='Enter'&&e.target.closest('button'))return;
    if(currentCard(round).kind==='leave'){
      const id=({Enter:'call',Backspace:'erase'})[e.key]||e.key;
      if(/^(?:call|erase|\d)$/.test(id)){e.preventDefault();command(id);}
    }else if(e.key==='Backspace'&&digits){
      e.preventDefault();digits='';body.focus({preventScroll:true});
    }else if(e.key==='Backspace'&&first){e.preventDefault();command('undo');}
    else if(/^[std]$/i.test(e.key)&&!first){
      e.preventDefault();digits='';tag=e.key.toUpperCase();paint('[data-ring="'+tag+'"]');
    }else if(first&&/^[std]$/i.test(e.key)){
      e.preventDefault();digits='';body.focus({preventScroll:true});
    }else if((!first&&e.key.toLowerCase()==='o')||e.key.toLowerCase()==='b'){
      e.preventDefault();digits='';
      body.querySelector('[data-bed="'+(e.key.toLowerCase()==='o'?'25':'BULL')+'"]').focus({preventScroll:true});
    }else if(/^\d$/.test(e.key)){
      e.preventDefault();
      const raw=digits+e.key;
      const id=raw==='50'?'BULL':raw==='25'&&!first?'25':/^(?:[1-9]|1[0-9]|20)$/.test(raw)?tag+raw:null;
      digits=id?raw:'';
      const focus=id?body.querySelector('[data-bed="'+id+'"]'):body;
      focus.focus({preventScroll:true});
    }else if(e.key==='Tab'||e.key.startsWith('Arrow'))digits='';
  },{signal});
  paint();
}

// This board is an optional extra after the chart or Kev's five. The
// latest first calls survive an early exit. They never count as checkouts.
function oneLeft(context,book,selection,back){
  const deck=lastDartDeck(book,selection);
  function complete(rows,restore=-1){
    const summary=mount('One dart left',context.onClose);
    const clean=rows.filter(c=>c.clean).length;
    const result=row=>row.excellent?
      row.outcome==='checkout'?bedLabel(row.chosen)+' wins':row.chosen+' for '+bedLabel(row.next):
      row.slip.end?bedLabel(row.slip.end)+' wins':row.slip.aim+' for '+bedLabel(row.slip.next);
    function line(row,i){
      const feedback=row.clean?'✓ First':row.helped?'Clue':row.excellent?'Miscall':'Review';
      const name=row.hit+' → '+result(row);
      const chart=button('case',`<b>${row.score}</b><span>${name}</span><small>${feedback}</small>`,
        `data-case="${i}" aria-label="Review ${row.score} on the chart. ${name}. ${feedback}"`);
      if(!context.onThrow)return chart;
      const {q,route}=playLeave(row),target=bedLabel(route[0]);
      const action=button('throw','Throw '+target,
        `data-throw="${i}" aria-label="Practise ${target} from ${q[0]} with ${q[1]===1?'one dart':'three darts'}"`);
      return `<div class="rb-leave">${chart}${action}</div>`;
    }
    const note=clean===rows.length?'Three good darts. Three correct calls. All first time.':
      'Get the dart and the call right first time. Misses and clues come back for practice.';
    summary.replace(`<section class="rb-section rb-finish rb-last">
      <div class="rb-verdict"><small>Three visits · First calls</small><h3>${clean} / ${rows.length}</h3>
      <p>${note}</p></div><h4>${rows.every(c=>c.excellent)?'Your routes':'Suggested routes'}</h4>
      <div class="rb-finals">${rows.map(line).join('')}</div>
      <div class="rb-buttons">${button('another','Three more ›',primary)}${button('chart','Back to chart')}</div>
    </section>`,restore<0?'[data-rb=another]':'[data-throw="'+restore+'"]');
    summary.listen((id,btn)=>{
      if(id==='throw'&&context.onThrow){
        const i=+btn.dataset.throw,exercise=playLeave(rows[i]);
        summary.accept(context.onThrow,{...exercise,fromCalls:true,
          pins:exercise.previous?lessonPins(deck[i]):[],
          back:()=>complete(rows,i)});
        return;
      }
      if(id==='another')return oneLeft(context,book,{recent:deck.map(c=>c.score)},back);
      if(id==='case')return back(rows[+btn.dataset.case]);
      if(id==='chart')return back();
    });
  }
  openPlayMiss({stage:'LEVEL_6',board:context.board,studio:context.studio,
    last:{deck,clue:context.onStudy,complete},
    onResult:row=>{
      context.onStudy?.(row.score);
      markLastDart(book,row);
      context.mastery?.save();
    }
  });
}

export function openGolden44WallChart(context={}){
  const {mastery,board,activeStampId,onStartExam,onWatchDemo,onSelectStamp,
    onOpenSlate,onOpenFlash,onClose}=context;
  const book=mastery?.data?.practiceBook||readPracticeBook();
  let view=context.view||'chart',selected=G44_BY_SCORE[context.score]?context.score:60;
  let hidden=false,missed=false,selection={},shown,shownLeave;
  let index=Math.max(0,legalPairs(selected).findIndex(pair=>pair[0]===context.firstBed));
  let session,returnToLesson;
  function open(){
    session=mount('Golden 44',onClose);
    if(!session)return;
    const {accept,body,signal,listen}=session;
    if(view==='learn'){
      const course=returnToLesson;
      returnToLesson=undefined;
      return showCourse(session,{...context,course},{mark,chart:()=>{view='chart';open();},
        resume:state=>{returnToLesson=state;open();}});
    }
    const sum=getGolden44Summary(mastery);
    const prog=mastery?.getLevel6StampProgress?.();
    const group=activeStampId||prog?.nextStampId;
    const stats=mastery?.getG44ExamStats?.()||{};
    const progress=scheduleSummary(book);
    const review=progress.due?numbered(progress.due,'score')+' due':'Five finishes · no clock';
    function extra(options){
      return oneLeft(context,book,options,row=>{
        view='chart';hidden=false;missed=!!row;
        if(row){
          selected=row.score;
          index=Math.max(0,legalPairs(selected).findIndex(p=>p[0]===row.aim));
        }
        open();
      });
    }
    const tabs=['chart','stamps','tests'];
    function render(focus='',keep=false){
      const route=routePane(selected,index,hidden,missed);
      const content=view==='stamps'?stamps(prog,group):view==='tests'?exams(sum,stats,prog):
        `<div class="rb-study">${route.html}${wall(selected,sum,book,mastery,hidden)}</div>`;
      session.replace(`<nav class="rb-nav rb-course" aria-label="Golden 44">
        ${button('learn','Learn')}
        ${tabs.map(k=>button(k,k==='chart'?'Chart':k==='stamps'?'Stamps':'Tests',`aria-pressed="${k===view}"`)).join('')}
        ${button('play','Play Kev’s round ›',primary)}
      </nav>
      ${content}
      ${view==='chart'?`<div class="rb-today"><div><strong>Kev’s round</strong>
        <span>${review}. Misses come back. Any legal checkout counts.</span></div>
        ${!hidden&&selected!==99?button('focus','Practise '+chapters[getGolden44FamilyId(selected)][0]+' ›','data-group="'+getGolden44FamilyId(selected)+'"'):''}
        <small>${progress.played} / 44 tried</small></div>
        <div class="rb-today rb-extra"><div><strong>One dart left</strong><span>Pick your last dart. Call game shot or the double it would leave.</span></div>
        ${button('last','Play 3 visits ›')}<small>${returnsDue(book)} due</small></div>`:''}`,focus,keep);
      if(view==='chart'){
        if(!hidden&&selected!==99){
          shown=selected;
          shownLeave=missed?spill(selected,legalPairs(selected)[index])?.left:null;
          context.onStudy?.(selected);
        }
        mark(body.querySelector('canvas'),board,route.codes);
      }
    }
    if(view==='play'){
      play(session,context,book,selection,(score,action,pair,recent)=>{
        view=action==='again'?'play':'chart';
        if(action==='again')selection={family:selection.family,recent};
        if(score)selected=score;
        index=pair?Math.max(0,legalPairs(selected).findIndex(p=>p[0]===pair[0])):0;
        missed=hidden=false;
        open();
      },extra);
      return;
    }
    listen((id,b)=>{
      if(id==='learn'){view='learn';open();return;}
      const recent=shown?[shown]:[];
      if(id==='last')return extra(shownLeave?{avoid:shown,avoidLeave:shownLeave}:{recent});
      if(id==='play'||id==='focus'){
        selection={family:id==='focus'?b.dataset.group:null,recent};
        view='play';open();return;
      }
      if(tabs.includes(id)){view=id;render('[data-rb="'+id+'"]');return;}
      const v=b.dataset;
      if(id==='score'){
        selected=+v.g44Score;
        index=0;missed=false;
        render('[data-g44-score="'+selected+'"]');
        return;
      }
      if(id==='fog'){hidden=!hidden;missed=false;render('[data-rb="fog"]');return;}
      if(id==='slip'){missed=!missed;render('[data-rb="slip"]');return;}
      if(id==='watch')return accept(onWatchDemo,selected);
      if(id==='stamp')return accept(onSelectStamp,v.g44Stamp);
      if(id==='slate')return accept(onOpenSlate,v.g44Slate);
      if(id==='flash')return accept(onOpenFlash,v.g44Flash);
      if(id==='family')return accept(onStartExam,{mode:'family',familyId:v.g44Fam});
      if(id==='weak')return accept(onStartExam,{mode:'weak',weakScores:sum.weakScores});
      if(id==='quick'||id==='full')return accept(onStartExam,{mode:id==='quick'?'quick15':'full44'});
    });
    body.addEventListener('change',e=>{
      if(!e.target.matches('[data-rb-choice]'))return;
      index=Number(e.target.value)||0;missed=false;
      render('[data-rb-choice]');
    },{signal});
    const launch=view==='last';
    if(launch)view='chart';
    render();
    if(launch)extra();
  }
  open();
}

export function openGolden44ExamReport({examState,mastery,onStartExam,onOpenChart,onClose,passedTestOut=false}={}){
  const results=examState?.results||[],rep=gradeGolden44Exam(results);
  const modal=mount(rep.perfect44?'Golden 44 · Perfect':'Golden 44 · Results',onClose);
  if(!modal)return;
  const {okCount,total,avgMs,byFamily,missed,grade,proCount,altCount}=rep;
  const pct=total?+(100*okCount/total).toFixed(1):0;
  const target=examState?.mode==='quick15'?13:examState?.mode==='full44'?38:0;
  const short=target-okCount;
  const fail=!!(target&&short>0&&!mastery?.getLevel6StampProgress?.()?.trialUnlocked);
  const note=passedTestOut?'All five stamps earned. The Level 6 trial is open.':fail?
    `${short} more correct for all five stamps. Aim for ${target} out of ${total}.`:
    'Every legal finish gets full credit. The chart gives one way to remember it.';
  modal.replace(`<section class="rb-section">
    <div class="rb-report">
      <div class="rb-grade">${grade}</div><div class="g44-rep-stats">
      <h3>${okCount} / ${total} checked out</h3>
      <p>${pct}% · Chart route ${proCount}/${total} · Legal alternatives ${altCount}${avgMs?' · '+(avgMs/1000).toFixed(2)+' s average':''}</p>
      </div>
    </div>
    <p>${note}</p>
    <div class="rb-buttons">
      ${missed.length?button('fix','Retry misses · '+missed.length,primary+' id="g44-rep-drill-missed"'):''}
      ${button('retry','Retake test',`id="g44-rep-retry" ${!missed.length?primary:''}`)}
      ${button('learn','Study chart','id="g44-rep-chart"')}
    </div>
    <div class="rb-breakdown">
    ${byFamily.map(f=>`<div>
      <h4>${chapters[f.id][0]} <em>${f.hit} / ${f.total}</em></h4>
      <meter min="0" max="${f.total}" value="${f.hit}" aria-label="${chapters[f.id][0]}"></meter>
    </div>`).join('')}</div>
    ${missed.length?`<h4>What to practise next</h4><div class="rb-errors">${results.filter(r=>!r.ok&&G44_BY_SCORE[r.score]).map(r=>{
      const attempt=[r.chosenFirst,r.chosenSecond].filter(Boolean);
      const pair=legalPairs(r.score).find(p=>p[0]===r.chosenFirst)||G44_BY_SCORE[r.score].route;
      return `<p><b>${r.score}</b>${attempt.length?'<span>You tried '+esc(routeName(attempt))+'</span>':''}<strong>Try ${routeName(pair)}</strong></p>`;
    }).join('')}</div>`:''}
  </section>`);
  modal.listen(id=>{
    if(id==='learn'){
      const row=results.find(r=>!r.ok&&G44_BY_SCORE[r.score]);
      return modal.accept(onOpenChart,{score:row?.score,firstBed:row?.chosenFirst});
    }
    if(id==='retry')return modal.accept(onStartExam,{mode:examState?.mode||'full44',
      familyId:examState?.familyId||null,weakScores:examState?.queue||results.map(r=>r.score)});
    if(id==='fix')return modal.accept(onStartExam,{mode:'weak',weakScores:missed});
  });
}
