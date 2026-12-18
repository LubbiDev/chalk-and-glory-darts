import {scoreEditor} from '../game/score-entry.mjs?v=183';
import {chalkDuel} from '../game/chalk-duel.mjs?v=183';
import {BOT_PROFILES} from '../bots.mjs?v=183';
import {FAMILY_CAST} from './cast.mjs?v=183';

const stages={
  LEVEL_4:['Level 4','Check what’s left after each visit.'],
  CHALKER_301:['Chalker I','Check what’s left. Watch the last dart.'],
  CHALKER_501:['Chalker II','Check the score left. Finish in three or bogey?'],
  LEVEL_9:['Level 9','Same darts, different rules. Check the points scored.']
};
const names=['Dave','Eddie','Bev','Trev'];
const chat=[
  [
    ['Trust me, I’ve kept score here for years.','Keep an eye on his column, will you?'],
    ['You’d back my chalk over his, wouldn’t you?','I’ve got my eye on your chalk, Dave.'],
    ['Last pair. Nobody tell the captain.','Right then. Both totals, please.']
  ],
  [
    ['He’s wearing out the rubber already.','Good job I’ve got my best chalk.'],
    ['Check his column while I find my glasses.','There’s room for one more on that slate.'],
    ['Last two. I’m watching you, Trevor.','If I’m right, I’m telling the whole pub.']
  ]
];
const replies=[
  ['Both of those need a second look.','One each. You can have the chalk back.','Right on both. Fancy a shift on Thursday?'],
  ['I’d check those two again, love.','One apiece. Pass the chalk, Trev.','You can keep score for us any night.']
];
const lastWord=[
  ['Next shift’s on me.', 'Steady hand, that.', 'You’re on the team.'],
  ['Fancy another go?', 'You kept us honest.', 'That’s my marker!']
];
const button=(action,text,other='')=>`<button type="button" data-duel="${action}" ${other}>${text}</button>`;
const face=(i,mood)=>i<2?BOT_PROFILES[i?'steady_eddie':'big_dave'].portrait:FAMILY_CAST[i===2?'bev':'trev'].img(mood);
const small=text=>`<small>${text}</small>`;

export function openChalkDuel({stage,trigger=document.activeElement,onFinish,onClose,rng=Math.random}={}){
  const existing=document.getElementById('chalk-duel');
  if(existing?.open)return existing;
  existing?.remove();
  let game=chalkDuel(stage,rng);
  const [level,prompt]=stages[stage];
  const league=stage==='CHALKER_501',first=stage==='CHALKER_301',opening=stage==='LEVEL_9';
  const team=league||opening?1:0;
  const name=i=>names[team*2+i];
  const dialog=document.createElement('dialog');
  dialog.id='chalk-duel';
  dialog.setAttribute('aria-labelledby','cd-title');
  dialog.setAttribute('aria-describedby','cd-task');
  const input=scoreEditor();
  let editing=-1,digits='',finish=null;
  const part=(value,s)=>opening?'scored':first&&value===0?'game shot':first&&value===s.start?'no score':'left';
  const mark=(call,s)=>[call.value,part(call.value,s),league?(call.finish?'finish':'bogey'):''].filter(k=>k!=='').join(' ');
  function column(s,i){
    const person=name(i),given=s.truth||s.answer||s.claim;
    const kind=part(given.value,s);
    const flag=league?(given.finish?'Finish':'Bogey'):'';
    const heading=opening?(s.doubleIn?'Double in':'Straight in'):'On '+s.start;
    const field=stage==='LEVEL_4'||league?`<em>Visit</em> ${s.scored}`:
      s.darts.map(d=>`<span>${d==='BULL'?'Bull':d}</span>`).join('');
    const choices=button('keep','Keep',`aria-label="Keep ${person}’s call of ${mark(s.claim,s)}"`)+
      button('edit','Change',`aria-label="Change ${person}’s call"`);
    const answer=s.answer&&part(s.answer.value,s);
    const called=['no score','game shot'].includes(answer)?answer:s.answer&&
      s.answer.value+(league?(s.answer.finish?' · finish':' · bogey'):'');
    const response=s.truth?
      `<strong class="cd-verdict">${s.right?'✓ Right call':'You called '+called}</strong><p>${s.working}</p>`:
      s.answer?'<strong class="cd-verdict">Call made</strong>':choices;
    const state=s.truth?s.right?'right':'wrong':s.answer?'marked':editing===i?'editing':'open';
    return `<section id="cd-col-${i}" data-player="${i}" data-state="${state}" aria-labelledby="cd-name-${i}">
      <div class="cd-player"><img src="${face(team*2+i,s.truth?'proud':'tease')}" alt="">
        <h3 id="cd-name-${i}">${person}</h3></div>
      <div class="cd-play">${small(heading)}<b>${field}</b></div>
      <div class="cd-call">
        ${small(s.truth?'Actual':s.answer?'Your call':'Their call')}
        <b>${given.value}</b><span>${kind}${flag?' · '+flag:''}</span>
      </div>
      <div class="cd-actions">${response}</div>
    </section>`;
  }
  function pad(){
    const who=name(editing);
    const erase=button('erase','⌫','aria-label="Delete last digit"');
    const extra=league?button('finish','Finish','aria-pressed="false"')+button('bogey','Bogey','aria-pressed="false"'):
      first?button('bust','No score')+button('zero','Game shot'):'';
    return `<div class="cd-pad" role="group" aria-labelledby="cd-edit">
      <div class="cd-entry"><strong id="cd-edit">${who} · ${opening?'points scored':'points left'}</strong>
        <output tabindex="-1" aria-label="Your number">—</output>${erase}</div>
      <div class="cd-digits">${[1,2,3,4,5,6,7,8,9,0].map(n=>button(n,n)).join('')}</div>
      <div class="cd-controls">${extra}${button('back','Back')}${button('post','Call','disabled')}</div>
    </div>`;
  }
  const editPrompt=()=>league?'Enter the score left and choose Finish or Bogey.':'Enter your correction for '+name(editing)+'.';
  function draw(){
    input.clear();
    const {sides}=game.pair;
    const ready=!!sides[0].truth,done=game.result(),entry=editing!==-1;
    const waiting=sides.findIndex(s=>!s.answer);
    const n=sides.filter(s=>s.right).length;
    const guide=entry?editPrompt():done?
      (done.next?'Practise next · '+done.next:'Six out of six. The chalk’s yours.') :
      ready?['Both slipped past you.','You got one right.','You got both right.'][n]:sides.some(s=>s.answer)?'Now check '+name(waiting)+'’s call.':prompt;
    const summary='aria-describedby="cd-task cd-col-0 cd-col-1"';
    const controls=done?button('done','Done',summary)+button('again','Play again'):
      ready?button('next','Next pair',summary):'';
    const quote=done?lastWord[team][game.correct>=5?2:game.correct>=3?1:0]:
      ready?replies[team][n]:chat[team][game.round][waiting];
    const speaker=ready?0:waiting;
    const footer=entry?pad():`<div class="cd-tail"><p><b>${name(speaker)}</b> “${quote}”</p>${controls}</div>`;
    dialog.dataset.view=entry?'edit':ready?'result':'play';
    dialog.innerHTML=`<header>
        <div>${small(level+' · Round '+(game.round+1)+' of '+game.total/2)}
          <h2 id="cd-title">Beat the Chalker</h2></div>
        <div class="cd-tally">${small(done?'Final score':'You')}<strong>${game.correct} / ${game.total}</strong></div>
        ${button('close','×','aria-label="Close Beat the Chalker"')}
      </header>
      <p id="cd-task" role="status" tabindex="-1">${guide}</p>
      <div class="cd-slate">${sides.map(column).join('')}</div>
      ${footer}`;
    const focus=entry?'output':ready?'.cd-tail button':'#cd-task';
    dialog.querySelector(focus)?.focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function update(){
    dialog.querySelector('output').textContent=digits||'—';
    for(const el of dialog.querySelectorAll('[aria-pressed]')){
      el.setAttribute('aria-pressed',String(finish===(el.dataset.duel==='finish')));
    }
    dialog.querySelector('[data-duel=post]').disabled=!digits||!!input.warning||(league&&finish===null);
  }
  function commit(i,call){
    if(!game.submit(i,call))return;
    editing=-1;
    draw();
    const score=game.result();
    if(score)onFinish?.(score);
  }
  function key(k){
    if(k==='back'){
      const i=editing;
      editing=-1;
      draw();
      dialog.querySelector(`[data-player="${i}"] [data-duel=edit]`).focus();
      return;
    }
    const from=opening?null:game.pair.sides[editing].start;
    if(k==='post'){
      if(!input.ready(digits,from)){
        if(input.warning)dialog.querySelector('#cd-task').textContent=input.warning;
        return;
      }
      if(digits&&(!league||finish!==null))commit(editing,{value:Number(digits),finish});
      return;
    }
    if(['clear','zero','bust'].includes(k))input.clear();
    if(k==='clear')digits='';
    else if(k==='finish'||k==='bogey')finish=k==='finish';
    else if(k==='erase')digits=input.edit(digits,'⌫');
    else if(k==='bust')digits=String(game.pair.sides[editing].start);
    else if(k==='zero')digits='0';
    else if(/^\d$/.test(k))digits=input.edit(digits,k,from);
    else return;
    dialog.querySelector('#cd-task').textContent=input.warning||editPrompt();
    update();
  }
  for(const type of ['pointerdown','pointerup','click','keydown','keyup']){
    dialog.addEventListener(type,e=>e.stopPropagation());
  }
  dialog.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-duel]');
    if(!btn||btn.disabled)return;
    const k=btn.dataset.duel;
    if(k==='close'||k==='done')return dialog.close();
    if(editing!==-1)return key(k);
    if(k==='again'&&game.result()){game=chalkDuel(stage,rng,true);draw();return;}
    const i=Number(btn.closest('[data-player]')?.dataset.player);
    if(k==='keep')commit(i);
    else if(k==='edit'){editing=i;digits='';finish=null;draw();}
    else if(k==='next'&&game.advance())draw();
  });
  dialog.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    if(e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return;}
    if(editing===-1)return;
    if(/^\d$/.test(e.key)||e.key==='Backspace'||e.key==='Delete'){
      e.preventDefault();
      key(e.key==='Backspace'?'erase':e.key==='Delete'?'clear':e.key);
      dialog.querySelector('output').focus({preventScroll:true});
    }else if(e.key==='Enter'&&!e.target.closest('button')){
      e.preventDefault();
      key('post');
    }
  });
  dialog.addEventListener('cancel',e=>{
    if(editing!==-1){e.preventDefault();key('back');}
  });
  dialog.addEventListener('close',()=>{
    dialog.remove();
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
    onClose?.();
  },{once:true});
  document.body.append(dialog);
  dialog.showModal();
  draw();
  return dialog;
}
