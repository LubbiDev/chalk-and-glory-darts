// One cut of the full leg with an optional, unscored call-along.
// Keep all teaching overlays separate from the engine and player's save.
import {legFrame} from '../game/perfect.mjs?v=165';

export function finalBroadcast(root,film,audio,transport){
  const {questions,back}=film,total=questions.length,short=film.wire||back;
  const find=q=>root.querySelector(q);
  const pad=find('.pr-copy'),tools=find('.pr-controls nav');
  const watch=find('[data-cut=study]');
  const readout=find('.pr-bug>span');
  const name=i=>film.players[i].name.replaceAll('"','');
  root.classList.add('pr-final');
  root.classList.toggle('pr-wire',!!short);
  root.setAttribute('aria-label',(back?'He’ll be back':short?'Same double':'The perfect leg')+'. Mick Flash against Stan Double.');
  pad.innerHTML=`<div class="pr-ledger" aria-live="polite">
    <div class="pr-pursuit" hidden>Both on a nine</div>
    <div class="pr-tally"><b>${short?'Match Night':'World Final'}</b><small>${short?'From':'Sets'}</small><small>Legs</small><small>Left</small></div>
    ${[0,1].map(i=>`<div class="pr-score"><b>${name(i)}</b><span></span><span></span><strong></strong></div>`).join('')}
    <div class="pr-marks"><b></b><i></i><i></i><i></i></div>
  </div>`;
  const scores=[...pad.querySelectorAll('.pr-score')],marks=pad.querySelector('.pr-marks');
  const pursuit=pad.querySelector('.pr-pursuit');
  const dots=marks.querySelectorAll('i'),tag=marks.querySelector('b');
  const keys=[...tools.querySelectorAll('button')];
  const toggle=document.createElement('button');
  toggle.type='button';toggle.dataset.cut='quiz';
  toggle.textContent='Call along';
  toggle.title='Restart with '+total+' pauses to work out the score';
  toggle.setAttribute('aria-pressed','false');
  tools.appendChild(toggle);
  const dialog=document.createElement('dialog');
  dialog.className='pr-ask';
  dialog.setAttribute('aria-labelledby','pr-question');
  root.append(dialog);

  const done=new Map();
  let enabled=false,asking=null,stamp='';
  const right=()=>Array.from(done.values()).filter(Boolean).length;
  function status(){
    watch.hidden=enabled&&done.size<(short?total:2);
    const finished=done.size===film.questions.length;
    toggle.textContent=enabled?(finished?'Go again':'Stop calls'):'Call along';
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.setAttribute('aria-label',enabled&&!finished?'Stop calls. '+right()+' correct of '+done.size+'.':toggle.title);
    stamp='';
  }
  function offer(q){
    asking=q;
    root.classList.add('asking');
    const frame=legFrame(film,q.time),left=3-frame.landed;
    const n=film.questions.indexOf(q)+1;
    dialog.innerHTML=`<div class="pr-ask-top"><span>Call ${n} of ${total} &nbsp; / &nbsp; ${frame.p.who?'Stan':'Mick'}’s dart ${q.ordinal}</span>
      <button type="button" data-answer="exit">Just watch</button></div>
      <div class="pr-live-count"><b>${frame.left} left</b><span>${left} ${left===1?'dart':'darts'} in hand</span></div>
      <h2 id="pr-question">${q.question}</h2>
      <div class="pr-options">${q.answers.map(value=>`<button type="button" data-answer="${value}">${value}</button>`).join('')}</div>
      <div class="pr-proof" role="status">Choose one answer to see the working.</div>
      <button type="button" data-answer="next" hidden>Continue ›</button>`;
    dialog.showModal();
    dialog.querySelector('.pr-options button').focus({preventScroll:true});
  }
  function exit(quit){
    if(quit)enabled=false;
    asking=null;dialog.close();root.classList.remove('asking');status();
    find('[data-cut=toggle]').focus({preventScroll:true});
    transport.run();
  }
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Enter'&&e.repeat)e.preventDefault();
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();exit(true);});
  dialog.addEventListener('click',e=>{
    e.stopPropagation();
    const value=e.target.closest('[data-answer]')?.dataset.answer;
    if(!value||!asking)return;
    if(value==='exit')return exit(true);
    if(value==='next')return exit(false);
    if(done.has(asking))return;
    const ok=value===asking.correct;
    done.set(asking,ok);
    for(const b of dialog.querySelectorAll('.pr-options button')){
      b.disabled=true;
      const v=b.dataset.answer;
      if(v===asking.correct)b.dataset.result='right';
      else if(v===value)b.dataset.result='wrong';
    }
    const proof=dialog.querySelector('.pr-proof');
    const line=ok?'Spot on.':'It’s '+asking.correct+'.';
    proof.innerHTML=`<b>${line}</b> ${asking.explain}`;
    const go=dialog.querySelector('[data-answer=next]');
    if(done.size===film.questions.length)go.textContent=right()+' / '+total+' right   ·   Watch the finish ›';
    go.hidden=false;go.focus({preventScroll:true});
  });
  function show(frame){
    const {win}=frame;
    const index=frame.index+(frame.incoming?1:0);
    const p=film.plans[index];
    const landed=frame.incoming?0:frame.landed,left=frame.incoming?p.from:frame.left;
    const key=[index,landed,win].join('/');
    if(key===stamp)return;
    stamp=key;
    const end=left===0,score=end?film.result:film.score;
    const count=Math.floor(index/2)*3+landed;
    // Teach tops on Mick’s last dart. Hold back the winning bed if
    // someone is still working through the finish on their own.
    const matchDart=back&&left===40?'D20 to win':
      back&&left===50&&(!enabled||done.size===total)?'Bull to win':'Match dart';
    const leg=end||landed===3?(p.from-left)+(end?' out':' scored'):
      !short?'Visit '+(Math.floor(index/2)+1):landed===2?matchDart:p.who?'To win':'Visit 5';
    pursuit.hidden=short?!(index===0&&landed===3||index===1&&!end):!(index===3&&landed===3||index===4&&!end);
    if(short)pursuit.textContent=back?'Mick waits on 40':'Both on double 16';
    const throwing=p.who?'Stan':'Mick';
    readout.textContent=end?throwing+' wins':short?(throwing+'  ·  '+(landed===3?(p.from-left)+' scored':(landed+1)+' / 3')):count?throwing+'  '+count+' / 9':p.who?'Stan to throw':'Deciding leg';
    for(const [i,row] of scores.entries()){
      const here=i===p.who;
      row.dataset.active=String(here);
      row.children[1].textContent=short?film.plans[i].from:score.sets[i];
      row.children[2].textContent=score.legs[i];
      row.children[3].textContent=here?left:p.away;
    }
    tag.textContent=win&&enabled&&done.size===total?right()+'/'+total+' right':leg;
    dots.forEach((b,i)=>{b.textContent=i<landed?p.darts[i].bed.code:'–';b.dataset.set=String(i<landed);});
    keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    if(win&&enabled)watch.hidden=false;
    root.dataset.chapter=String(frame.segment);
    root.dataset.visit=String(index);
  }
  const cues=filmCues(film,audio,()=>find('.pr-controls select').value==='director',transport.reduced);
  return {
    cues,
    frame(t){return legFrame(film,t);},
    show,
    restart(){if(enabled){done.clear();status();}},
    toggle(){
      enabled=!enabled||done.size===film.questions.length;done.clear();status();
      if(enabled)transport.seek(0,true);
    },
    between(a,b){
      return enabled&&film.questions.find(q=>!done.has(q)&&q.time>a&&q.time<=b);
    },
    offer,
    get asking(){return !!asking;}
  };
}

// Each cue runs off the transport's impact clock. In particular, a
// paused question, scrub or camera change never starts a future action.
export function filmCues(film,audio,director,reduced){
  const {wire,finish,back}=film,cues=[];
  for(const p of film.plans){
    for(const [i,release] of p.release.entries()){
      if(p.impacts[i]<0)continue;
      cues.push([release,()=>audio.playOcheRelease('green')]);
      cues.push([p.impacts[i],()=>{
        audio.playThud(p.darts[i].bed.ring,p.sights[i].x);
        if(wire||back){
          const dart=p.darts[i];
          audio.playFilmReaction(!dart.left?'win':dart.isMatchDart?'miss':i?'setup':'pair');
        }else if(p===finish)audio.playFilmReaction(['seven','eight','nine'][i]);
        else if(i===2)audio.playFilmReaction(['maximum','answer','six','both'][p.idx]);
        else if(i===1)audio.playFilmReaction(p.idx<2?'pair':'five');
      }]);
    }
  }
  const breath=()=>{audio.stopFilmCrowd();audio.playFilmFoley('breath',.71);};
  if(wire){
    cues.push([finish.release[2]-.85,()=>audio.playHeartbeat()],[film.shot.release[0]-.96,breath]);
  }else{
    cues.push([finish.release[2]-1.76,breath],[finish.release[2]-.81,()=>audio.playHeartbeat()]);
    // Follow the losing player's steps on the change of throw.
    // Follow the planted heels in footwork() and stepIn(). Let the
    // departing pair of shoes fall away behind the incoming player.
    const handover=film.plans[back?0:3].impacts[2];
    const move=(at,kind,gain,rate,side)=>cues.push([handover+at,()=>{
      if(director())audio.playFilmFoley(kind,gain,rate,reduced?0:side);
    }]);
    move(.63,'step',.48,.951,-.25);
    move(1.019,'step',.62,1.09,-.127);
    move(1.43,'step',.81,.976,-.055);
    move(1.84,'step',.86,1.052,.075);
    move(2.25,'step',.69,.917,.159);
    move(2.505,'one',.805,1,.087);
    move(2.659,'pair',.887,1,.078);
    if(back){
      move(3.155,'step',.498,.981,.165);
      move(3.591,'step',.505,.962,-.178);
      move(3.88,'step',.497,.908,-.052);
      move(4.27,'step',.48,1.014,.035);
      return cues.sort((a,b)=>a[0]-b[0]);
    }
    move(3.425,'step',.498,.981,.165);
    move(3.791,'step',.39,1.11,.291);
    move(4.125,'step',.42,.895,-.25);
    move(4.157,'step',.295,.938,.374);
    move(4.523,'step',.19,1.022,.44);
    move(4.56,'step',.505,.962,-.178);
    move(4.995,'step',.539,.908,-.052);
    move(5.43,'step',.48,1.014,.035);
  }
  return cues.sort((a,b)=>a[0]-b[0]);
}
