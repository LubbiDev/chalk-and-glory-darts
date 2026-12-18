import {scoreEditor} from '../game/score-entry.mjs?v=183';
// Short lessons, full recall and board practice share the same referee.
// No clock and no stars here. A clean answer opens the next layer.
import {bedValue} from '../engine.mjs?v=183';
import {castPortraitUrl} from './trev-portrait.mjs?v=183';
import {lessons,lessonPair,explainPair,rimPairs} from '../game/rim-lessons.mjs?v=183';
import {buildFrom,buildsFor,explainBuild} from '../game/treble-bridges.mjs?v=183';
import {legalPairs} from '../game/route-book.mjs?v=183';
import {rounds} from '../game/rim-rounds.mjs?v=183';
import {finishStatus,recordRecall,sanitiseProgress} from '../game/finish-progress.mjs?v=183';
import {savedSpot,saveSpot} from '../game/practice-book.mjs?v=183';
import {chart,openers,shape,title,topic,remembered,listFor,reviewFor,nextScore,startOf,comparePairs,
  recallDeck,leaveDeck,returnDeck,gradeVisit,leaveTip,revisit,splitChoices,checkPair,finishDecision,diagnose,singleSlip} from '../game/finish-course.mjs?v=183';

const action=(id,label,attr='')=>`<button type="button" data-fc="${id}" ${attr}>${label}</button>`;
const go=(id,label,attr='')=>action(id,label,'class="rb-go" '+attr);
const pressed=value=>'aria-pressed="'+!!value+'"';
const label=code=>code==='BULL'?'Bull':code==='25'?'Outer 25':code;
const chain=codes=>codes.map(label).join(' → ');
function noFinishReply(n,first,opener){
  const {kind,left,reset,out,setup,next,target,withTwo}=finishDecision(n,first,opener);
  const bed=label(first),lead=bed+' leaves '+left+'. ';
  const double=code=>code==='BULL'?'the red bull':code;
  if(kind==='live')return {title:'Still a finish',text:lead+'You can win on '+double(out)+' with your last dart.'};
  if(kind==='bust')return {title:'Bust',text:bed+(left?' leaves one.':' takes all '+n+' without a double.')+' Back to '+reset+'.'};
  const aim=label(setup)+' leaves '+next+(target?' for '+double(target):'')+' next visit.';
  const contrast=withTwo?'With two darts left on '+left+', '+chain(withTwo)+' would win.':'From '+left+', no dart leaves a double or bull.';
  return {title:'No finish this visit',text:lead+'One dart left. '+aim,contrast};
}
const face=codes=>`<canvas width="600" height="600" role="img" aria-label="${chain(codes)||'Dartboard'}"></canvas>`;
const kev=mood=>`<img class="fc-kev" alt="" src="${castPortraitUrl('kev',mood||'neutral')}">`;
const pick=(id,val,text,attr='')=>action(id,text,'data-val="'+val+'" '+attr);
const points=codes=>codes.map((c,i)=>`<b class="${i===codes.length-1?'fc-out':i===0&&codes.length===3?'fc-start':''}">${label(c)}<small>${bedValue(c)} pts</small></b>`).join('<i aria-hidden="true">›</i>');
const stat=(n,total=44)=>`<span class="fc-count">${n}<span> / ${total}</span></span>`;
const page=(title,body,back='map',backTitle='Map',jump='')=>`<div class="fc-page">
  <div class="fc-bar">${action(back,'‹ '+backTitle)}${jump}<small>${title}</small></div>${body}</div>`;
const step=(line,i)=>`<li><span>${i+1}</span>${line}</li>`;
const difficulty=n=>shape(n)==='easy'||n===95;
const kinds=['easy','25','30','35','hard','bull'];
const legend=['Easy squares','Rule of 25','Rule of 30','Rule of 35','Hard triangles','95 on bull'];
const shapeLabel=n=>shape(n)==='easy'?'Easy square':shape(n)==='hard'?'Hard triangle':title(n);
// The shapes describe recall difficulty. They do not decide which sums
// work. For a rim sum r, the treble is n − 2r and the double is 3r − n.
function rimLimit(n){
  if(n>=81&&n<=84)return 'The rule of 25 stops at 70. On '+n+', the rule of 30 needs T'+(n-60)+
    ' and the rule of 35 needs D'+(105-n)+'. The rim only goes up to 20.';
  if(n===95)return 'Keep 50 for the red bull. It has no rim number, so use the points instead of a rim rule.';
  if(shape(n)!=='hard')return '';
  const [rule]=rimPairs(n);
  if(!rule)return 'Even the rule of 35 stops at 90. Twice 35 plus 20 makes 90. For '+n+' you’d need T'+(n-70)+'. Try T19 instead.';
  const [a,b]=rule.pair;
  return 'This triangle also fits the rule of '+rule.sum+'. Try '+chain(rule.pair)+'. On the rim, '+a.slice(1)+' + '+b.slice(1)+' = '+rule.sum+'.';
}
const leftPad=n=>String(n).padStart(2,'0');
const states=(s,n,o)=>reviewFor(s,o).includes(n)?'due':remembered(s,n,o)?'done':'new';
const tally=h=>h.filter(x=>x==='good').length;

export function showCourse(session,context,{mark,chart:showChart,resume}){
  const {body,signal,replace,accept}=session,{mastery}=context;
  const book=mastery?.data?.practiceBook;
  const keepVisit=card=>saveSpot(book,card,()=>mastery.save());
  let reminderTimer;
  let progress=sanitiseProgress(mastery?.data?.finishProgress),s=finishStatus(progress);
  let opener=null,n=nextScore(s,null)||60,at=0,quiz,bonus,unsaved=false;
  const mapScore=k=>startOf(k,opener);
  const done=()=>listFor(s,opener).length;
  const queue=()=>reviewFor(s,opener);
  const full=()=>done()===chart.length;
  const selected=()=>topic(n);
  function draw(html,codes=[],focus='',keep=false){
    clearTimeout(reminderTimer);
    replace(`<div class="fc" data-pad-sequence data-track="${opener||'two'}">${html}${unsaved?'<p class="fc-warning" role="status">Progress is here for this session. Your browser couldn’t save it.</p>':''}</div>`,focus,keep);
    mark(body.querySelector('canvas'),context.board,codes.slice(-2));
  }
  // A held tab can cross the due time. Update just the cue in place so
  // changing the hour never moves a player's hand, cursor or pad focus.
  function reminderCue(){
    clearTimeout(reminderTimer);
    const cue=body.querySelector('.fc-return span'),now=Date.now(),visit=savedSpot(book,now);
    if(!cue||!visit)return;
    const play=body.querySelector('[data-fc="cold"]');
    play.textContent=visit.ready?'Play saved ›':'Play cold ›';
    play.classList.toggle('rb-go',visit.ready);
    play.setAttribute('aria-label',visit.ready?'Play saved visit without an example':'Play Spot the leave without an example');
    if(visit.ready){
      cue.textContent='Saved visit ready';
      return;
    }
    const left=visit.due-now,unit=left>3600000?3600000:60000,count=Math.ceil(left/unit);
    cue.textContent='Saved visit · Ready in '+count+(unit===60000?' min':' h');
    reminderTimer=setTimeout(reminderCue,Math.max(1000,left-(count-1)*unit+1));
  }
  signal.addEventListener('abort',()=>clearTimeout(reminderTimer),{once:true});
  document.addEventListener('visibilitychange',reminderCue,{signal});

  // A hint or bad subtraction ends the cold attempt even if the player
  // leaves mid-call. Later answers in these five never change that result.
  function settleReturn(clean){
    if(!quiz.returning||quiz.i!==0||quiz.returnNote)return;
    const ok=keepVisit(clean?null:quiz.cards[0]);
    quiz.returnNote=!ok?'Couldn’t update your saved visit.':clean?'Saved visit solved':'Try again in 24 h';
  }
  function record(pair,assisted){
    // Mixed starts are open from day one. Never give or take a track mark.
    if(quiz?.spot)return settleReturn(false);
    progress=recordRecall(progress,n,pair,{opener,assisted});
    s=finishStatus(progress);
    if(mastery?.data){
      mastery.data.finishProgress=progress;
      unsaved=mastery.save?.()===false;
    }else unsaved=true;
  }
  function tile(k){
    const look=shape(k),state=states(s,k,opener);
    const desc=state==='due'?'review':state==='done'?'recalled':'new';
    if(k===99)return opener?
      '<span class="fc-empty" aria-hidden="true"></span>':
      pick('gap',99,'99','class="fc-tile" data-kind="gap" aria-label="Why is 99 missing?"');
    const text=opener?mapScore(k):k;
    return pick('tile',k,'<span>'+text+'</span>','class="fc-tile" data-kind="'+look+'" data-state="'+state+'" aria-label="'+text+', '+shapeLabel(k)+', '+desc+'"');
  }
  function map(focus='',error=''){
    quiz=bonus=null;
    const due=queue().length,up=nextScore(s,opener),next=up||60;
    const t=topic(next),order=lessons.indexOf(t)+1;
    const prize=full()&&!due;
    const goNext=opener?openers.find(o=>listFor(s,o).length<44):'T20';
    const headline=prize?(opener?opener+' mastered':'All 44 recalled'):t.title;
    const cue=prize?(opener?'Try another opening treble or play a bonus round.':'Now add a treble. Turn your 60 finish into 120 with T20.'):
      opener?`${opener} scores ${bedValue(opener)}. Take it off, then call the two darts you know.`:
      done()||due?'Study a group, then call both darts from memory. Any legal two-dart finish counts.':
        'Start with the easy squares. Triangles are the toughest. Finish on a double or red bull.';
    const tabs=`<nav class="fc-tabs" aria-label="Learning track">
      ${pick('track','two','Two darts',pressed(!opener))}
      ${s.unlocked?openers.map(o=>pick('track',o,'+ '+o,pressed(opener===o))).join(''):action('unlock','Three darts · '+done()+'/44')}
    </nav>`;
    const top=`<div class="fc-top">${tabs}${action('chart','Chart ›')}</div>`;
    const visit=savedSpot(book);
    const spotEntry=opener?'':`<div class="fc-spot-entry">
      <div${visit?' class="fc-return"':''}><small>Spot the leave</small>
        ${visit?'<span role="status"></span>':'<span>After T20, T19 or T18</span>'}</div>
      ${action('spot','Teach me ›')}${action('cold','Play cold ›','aria-label="Play Spot the leave without an example"')}
      ${visit?action('spot-clear','Remove','aria-label="Remove saved visit"'):''}
      ${error?'<p class="fc-warning" role="alert">'+error+'</p>':''}
    </div>`;
    const intro=`<section class="fc-left">
      ${visit?.ready?spotEntry:''}
      <div class="fc-hero">${kev(prize?'proud':'neutral')}<div><small>${prize?'Target reached':(opener?opener+' · ':'')+'Lesson '+leftPad(order)+' / '+lessons.length}</small>
      <h3>${headline}</h3>
      <div class="fc-metre" aria-hidden="true"><span style="width:${done()/44*100}%"></span></div>
      <em>${done()} of 44 recalled</em></div></div>
      <p>${cue}</p>
      <div class="fc-main">${prize?(goNext?go('next-track','Add '+goNext+' ›','data-val="'+goNext+'"'):go('games','Play a bonus round ›')):go('start','Learn '+t.scores.map(mapScore).join(' · ')+' ›')}
        ${due?go('review','Review '+Math.min(5,due)+(due>5?' of '+due:'')+' ›'):''}</div>
      <div class="fc-tools">${action('mixed','Mix five')+action('all','Call all 44')+action('games','Bonus rounds')}</div>
      ${visit?.ready?'':spotEntry}
      </section>`;
    const grid=`<section class="fc-map" aria-label="Choose any score">
      <div class="fc-row"><h4>${opener?'Add '+bedValue(opener)+' to the 44':'The Golden 44'}</h4><small>Pick a score</small></div>
      <div class="fc-board">${Array.from({length:40},(_,i)=>tile(i+60)).join('')}${chart.slice(-5).map(tile).join('')}</div>
      <div class="fc-key">${kinds.map((k,i)=>`<span data-kind="${k}"><i></i>${opener&&k==='bull'?'Bull finish':legend[i]}</span>`).join('')}</div>
      ${done()||due?'<div class="fc-key fc-note"><span>✓ Recalled</span><span>↻ Review</span></div>':''}
    </section>`;
    draw(top+'<div class="fc-columns">'+intro+grid+'</div>',[],focus,!!focus);
    reminderCue();
  }
  function help(){
    const left=44-done();
    draw(page('Three darts',`<div class="fc-centre">
      <small>Two darts first</small><h3>Turn 66 into three finishes</h3>
      <p>You already know the last two darts once you know 66. Add 60, 57 or 54 to build a new finish.</p>
      <div class="fc-splits">${openers.map(o=>`<div><strong>${startOf(66,o)}</strong><span>− ${bedValue(o)} (${o})</span><b>= 66</b></div>`).join('')}</div>
      <p>Recall ${left} more ${left===1?'score':'scores'} without clues to open all three tracks. You can take it a group at a time or call all 44 now.</p>
      <div class="fc-tools">${go('start','Next lesson ›')+action('all','Call all 44')+action('spot','Spot the leave ›')}</div></div>`));
  }
  function gap(){
    draw(page('The gap',`<div class="fc-centre"><small>99 · Three darts</small><h3>Why is 99 missing?</h3>
      <p>T20 leaves 39, an odd score. To leave tops you’d need 59, or 49 for bull. Neither fits on one dart. Every smaller double needs a first dart worth over 60.</p>
      <div class="fc-chain">${points(['T19','S10','D16'])}</div>
      <p>With three darts you can leave 42, split it and finish on D16.</p>${go('map','Back to the 44')}</div>`));
  }
  function study(keep=false){
    quiz=bonus=null;
    const atEnd=keep&&body.scrollTop>0&&body.scrollTop+body.clientHeight>=body.scrollHeight-1;
    const l=selected(),order=lessons.indexOf(l)+1;
    const pairs=comparePairs(n);
    const pair=pairs[at]||pairs[0],primary=at===0;
    const codes=opener?[opener,...pair]:pair;
    const e=explainPair(n,pair,primary&&difficulty(n));
    const b=opener?explainBuild(buildFrom(n,opener)):null;
    const value=mapScore(n),adj=l.scores.indexOf(n),third=b?buildsFor(value):[];
    const group=l.scores.map(k=>pick('tile',k,mapScore(k),pressed(k===n)+' data-state="'+states(s,k,opener)+'"')).join('');
    const forward=adj+1<l.scores.length?pick('tile',l.scores[adj+1],'Next · '+mapScore(l.scores[adj+1])+' ›'):'';
    const more=pairs.length>1?`<div class="fc-change"><small>Compare routes</small><div class="fc-row">
       ${pairs.map((p,i)=>pick('route',i,chain(p),pressed(i===at))).join('')}</div></div>`:'';
    const allStarts=third.length>1?`<div class="fc-change"><small>Other ways into ${value}</small><div class="fc-row">
      ${third.map(r=>pick('compare',r.opener,r.opener+' leaves '+r.leave,pressed(r.opener===opener))).join('')}</div></div>`:'';
    const why=b?`${opener} scores ${bedValue(opener)}. Start on ${value} and you’re back to ${n}. ${b.split}`:
      primary?rimLimit(n)||l.intro+' '+l.why:
      `Compare this with ${chain(pairs[0])}. What happens if you miss?`;
    const badge=b?'Three darts · '+opener:shapeLabel(n);
    const note=b?b.miss:e.miss;
    const copy=`<div class="fc-chapter">
      <div class="fc-head"><div><small data-kind="${shape(n)}"><i aria-hidden="true"></i>${badge}</small><h3>${b?'Get back to '+n:l.title}</h3></div>
        <div class="fc-picks" aria-label="Scores in this group">${group}</div></div>
      <div class="fc-columns">
      <div class="fc-picture">
        <div class="fc-diagram">${face(pair)}<div><small>You need</small><strong>${value}</strong>
        ${b?'<em>Last two shown</em>':''}</div></div>
        <div class="fc-chain">${points(codes)}</div>
        ${more}${allStarts}
        ${opener?'':pick('spot',n,'Spot '+n+' after a treble ›','class="fc-spot-study"')}
      </div>
      <section class="fc-reading" id="fc-steps" aria-label="How to finish ${value}" tabindex="-1"><p>${why}</p>
        <div class="fc-sum"><small>${e.rule}${b?' · '+n+' left':''}</small>
          <ol>${e.steps.map(step).join('')}</ol></div>
        <div class="fc-miss"><em>${b?'If the first dart hits the single':'If you miss the ring'}</em><p>${note}</p></div>
      </section></div></div>
      <div class="fc-foot">${context.onThrow?action('throw','Throw '+value):''}${forward}
      ${go('lesson','Call these '+l.scores.length+' ›')}</div>`;
    context.onStudy?.(n);
    if(opener)context.onStudy?.(value);
    const jump=action('steps','See why ↓','aria-controls="fc-steps"');
    draw(page('Lesson '+leftPad(order)+' / '+lessons.length,copy,'map','Map',jump),pair,keep?'[data-fc="route"][aria-pressed="true"]':'',keep);
    // An alternative can have a longer calculation. Keep its miss above
    // the action row if the reader had already reached the last line.
    if(atEnd)body.scrollTop=body.scrollHeight;
  }
  function guide(added=false){
    quiz=bonus=null;
    const pair=comparePairs(n)[at]||lessonPair(n);
    const {rule,steps}=explainPair(n,pair,!at&&difficulty(n));
    const family=at?'Your route':title(n)===rule?'Rim pattern':title(n);
    const {start}=buildFrom(n,'T20');
    const example=added?`<small>Three darts · T20 is in</small><h3>Back on ${n}</h3>
      <div class="fc-equation"><b>${start}</b> − <b>60</b> = <b>${n}</b></div>
      <p>Treble 20 scores 60. That leaves the same two darts, ${chain(pair)}.</p>
      <p>Now try five visits. Subtract the first dart, then call both beds. Any legal finish counts.</p>
      <div class="fc-tools">${action('pair','‹ See the pair')}${go('spot-start','Try five visits ›')}</div>`:
      `<small>${family} · Two darts</small><h3>${rule}</h3>
      <p>${steps[0]}</p><div class="fc-miss"><p>${steps[1]}</p></div>
      <p>What if you started on ${start} and hit treble 20?</p>
      ${go('add-treble','Put T20 in front ›')}`;
    const content=`<section class="fc-game fc-guide">
      <div class="fc-picture">
        <div class="fc-diagram">${face(pair)}<div><small>${added?'Two left':'You need'}</small><strong>${n}</strong></div></div>
        <div class="fc-chain">${points(added?['T20',...pair]:pair)}</div>
      </div><div class="fc-choice">${example}</div>
    </section>`;
    context.onStudy?.(n);
    if(added)context.onStudy?.(start);
    draw(page('Spot the leave · Example',content),pair,'button.rb-go');
  }
  function spotRound(target,cold=false,retry=null,visit=null){
    bonus=null;
    const cards=visit?returnDeck(visit):leaveDeck(target,cold,Math.random,retry);
    quiz={name:'Spot the leave',spot:target,cards,returning:!!visit,i:0,history:[],results:[],mistakes:[]};
    nextCall();
  }
  function spotResult(changed=false){
    const {history,results}=quiz;
    const count=tally(history),leaves=results.filter(r=>r.unaidedLeave).length;
    const {shot,tip}=quiz.plan??=revisit(results);
    const again=shot.card.leave;
    const held=savedSpot(book);
    const note=quiz.reminderError||(!held?'Your 44 record stays the same.':
      held.ready?'Your saved visit is ready on the map.':Date.now()-held.at<3600000?
      'Saved '+held.leave+'. New treble in 24 h.':'Saved '+held.leave+' for a different treble.');
    const reminder=book?action('spot-keep',held?'Remove saved visit':'Save '+again+' for tomorrow'):'';
    const rows=results.map(({card,rightPair,rightLeave,clean,pair})=>{
      const grade=clean?'Unaided':!rightLeave?'Check leave':!rightPair?'Check route':'With help';
      return `<li data-grade="${clean?'good':rightPair&&rightLeave?'help':'bad'}"><b>${card.start} − ${card.opener} = ${card.leave}</b>
        <span>${rightPair?'':'Try '}${chain(pair)}</span><em>${grade}</em></li>`;
    }).join('');
    draw(page(quiz.name,`<section class="fc-end fc-spot-end">
      <h3>Without help</h3>
      <div class="fc-row"><div><small>Right leaves</small>${stat(leaves,results.length)}</div>
        <div><small>Full visits</small>${stat(count,results.length)}</div></div>
      <ol>${rows}</ol>
      <p role="status">${tip} ${note}</p>
      <div class="fc-tools fc-spot-tools">${pick('tile',again,'Study '+again)}
        ${context.onThrow?action('spot-throw','Throw '+shot.card.start):''}${reminder}${go('spot-again','Mix five ›')}</div>
    </section>`),[],changed?'[data-fc="spot-keep"]':'button.rb-go',changed);
  }
  function playVisit(){
    const pair=comparePairs(n)[at]||lessonPair(n);
    const remaining=opener?3:2,total=mapScore(n);
    const route=opener?[opener,...pair]:pair;
    accept(context.onThrow,{q:[total,remaining],route,visitStart:total,
      back:()=>resume({n,opener,at})});
  }
  function games(){
    bonus=null;
    const cards=rounds.map((r,i)=>{
      const lock=r.advanced&&!s.unlocked;
      return pick('game',i,`<span><small>${r.advanced?'Three darts':'Two darts'} · ${r.cards.length} calls</small>
        <strong>${r.title}</strong><span>${r.summary}</span></span><b>${lock?'44':'›'}</b>`,
        lock?'disabled aria-label="'+r.title+'. Recall all 44 scores first."':'');
    }).join('');
    draw(page('Bonus rounds',`<div class="fc-bonus"><h3>Can you spot the switch?</h3>
      <p>One choice per call. Play for a clean run. ${s.unlocked?'':'Recall the 44 to open the three-dart rounds.'}</p>
      <div class="fc-rounds">${cards}</div></div>`));
  }
  const lights=(count,index,history)=>`<div class="fc-dots" aria-hidden="true">${Array.from({length:count},(_,i)=>`<i data-on="${history[i]||((i===index)?'live':'')}"></i>`).join('')}</div>`;
  function playBonus(){
    const {r,i,answer,history}=bonus,c=r.cards[i];
    if(!c)return result(r.title,history,true);
    const past=answer!==null;
    const options=c.answers.map((a,j)=>pick('answer',j,(past&&c.correct===j?'✓ ':'')+a,
      past?'disabled data-grade="'+(j===c.correct?'good':j===answer?'bad':'')+'"':'')).join('');
    const codes=past?c.beds:[];
    const picture=codes.length>0?`<div class="fc-exhibit">${face(codes)}<em>${codes.length>2?'Last two of ':''}${chain(codes)}</em></div>`:kev(past&&c.correct===answer?'proud':'neutral');
    const content=`<section class="fc-game fc-bonusrally">
      <div class="fc-story">
        <div><small>${r.title}</small><strong>${c.score}</strong></div>${picture}
      </div>
      <div class="fc-choice">${lights(r.cards.length,i,history)}
        <h4>${c.prompt}</h4>
        <div class="fc-options">${options}</div>
        ${past?`<div class="fc-why" role="status"><em>${answer===c.correct?'Spot on.':'Look again.'}</em><p>${c.why}</p></div>
          ${go('bonus-next',i+1===r.cards.length?'Your score ›':'Next call ›')}`:''}
      </div></section>`;
    if(past){context.onStudy?.(c.score);if(codes.length===3)context.onStudy?.(c.score-bedValue(codes[0]));}
    draw(page('Call '+(i+1)+' / '+r.cards.length,content,'games','Rounds'),codes,past?'[data-fc="bonus-next"]':'');
  }
  function result(name,history,isBonus=false){
    const good=tally(history),length=history.length,perfect=good===length;
    const gained=!isBonus&&!opener&&quiz.unlocked;
    const title=gained?'Three darts unlocked':perfect?'Clean sweep':good?'Good darts':'Have another go';
    const message=isBonus?(perfect?'Every call right. Fancy the next round?':'Run it back. See how many you can spot next time.'):
      gained?'You can now put T20, T19 or T18 in front of any of your 44 finishes.':
      perfect?'All '+length+' from memory.':`${length-good} to try again. The review list keeps the misses and the ones you did with help.`;
    const buttons=isBonus?go('again','Play again')+action('games','More rounds ›'):
      (gained?go('next-track','Add T20 ›','data-val="T20"'):queue().length?go('review','Review '+Math.min(5,queue().length)+' ›'):
        full()?go('games','Bonus rounds ›'):go('start','Next lesson ›'))+
        action('again','Play again')+action('map','Map');
    const rec=isBonus?'':quiz.mistakes.map(k=>pick('tile',k,mapScore(k)+' ›')).join('');
    draw(page(name,`<section class="fc-end">
      <div class="fc-hero">${kev(good?'proud':'neutral')}<div><small>${isBonus?'Right calls':'Without help'}</small>
        ${stat(good,length)}<h3>${title}</h3></div></div>
        <p>${message}</p>${rec?'<div class="fc-picks">'+rec+'</div>':''}
        <div class="fc-tools">${buttons}</div></section>`,isBonus?'games':'map',isBonus?'Rounds':'Map'),[],'button.rb-go');
  }
  function startRound(mode,deck){
    bonus=null;
    const cards=deck||recallDeck(s,opener,mode,n);
    if(!cards.length)return map();
    const name=mode==='all'?'All 44':mode==='mixed'?'Mix five':mode==='review'?'Review':selected().title;
    quiz={name,mode,cards,i:0,history:[],mistakes:[],unlocked:false};
    nextCall();
  }
  const entry=scoreEditor();
  function nextCall(){
    entry.clear();
    if(quiz.i===quiz.cards.length)return quiz.spot?spotResult():result(quiz.name,quiz.history);
    const card=quiz.cards[quiz.i],first=quiz.spot?card.opener:opener;
    n=quiz.spot?card.leave:card;
    at=0;
    Object.assign(quiz,{answer:[],ring:'T',assisted:false,reply:null,split:!!first,
      first,start:startOf(n,first),leave:null,
      digits:'',choices:null,wrongLeave:'',help:false});
    call();
  }
  function sayLeave(value){
    if(!quiz.split||!Number.isInteger(value))return;
    quiz.split=false;
    quiz.leave=value;
    if(value!==n){
      if(!quiz.assisted)record([],true);
      quiz.wrongLeave=String(value);quiz.assisted=true;
      context.onStudy?.(quiz.start);
    }
    call();
  }
  function askHelp(){
    if(quiz.reply)return;
    if(!quiz.assisted)record([],true);
    quiz.assisted=true;
    context.onStudy?.(quiz.start);context.onStudy?.(n);
    if(quiz.split){
      entry.clear();
      quiz.choices=splitChoices(n,quiz.first);
      quiz.digits='';
    }else{
      quiz.help=true;
      if(!quiz.answer.length)quiz.ring=lessonPair(n)[0].charAt(0);
      if(!['S','T','D'].includes(quiz.ring))quiz.ring='T';
    }
    call();
  }
  function put(code){
    const q=quiz;
    if(q.reply||q.split||code===null&&q.answer.length!==1)return;
    if(q.answer.length===0){
      const number=code==='25'||code==='BULL'?'20':code.slice(1);
      q.answer.push(code);q.ring='D';call('[data-fc="bed"][data-val="'+number+'"]');return;
    }
    // Leave the pair incomplete for the referee. A good read of a missed
    // finish is useful practice, but only a legal pair earns a recall.
    const decision=code===null?noFinishReply(n,q.answer[0],q.first):null;
    if(!decision)q.answer.push(code);
    const card=q.cards[q.i];
    const grade=q.spot?gradeVisit(card,{leave:q.leave,pair:q.answer,choices:!!q.choices,help:q.help}):null;
    const right=grade?grade.rightPair:checkPair(n,q.answer);
    // Keep a valid first dart in both the diagram and the explanation.
    // A correct T20 on 68 needs D4 even if the lesson started at T18.
    const rescue=right?null:legalPairs(n).find(([first])=>first===q.answer[0]);
    const pair=right?q.answer:rescue||lessonPair(n);
    const clean=grade?grade.clean:right&&!q.assisted,was=s.unlocked;
    const text=right?(chain(q.answer)===chain(lessonPair(n))?'':'That works too. ')+
      q.answer.map(code=>bedValue(code)).join(' + ')+' = '+n+'.':
      decision?.text||diagnose(n,q.answer,q.first);
    if(grade){q.results.push({card,...grade,pair});settleReturn(grade.clean);}
    else record(q.answer,q.assisted);
    if(!was&&s.unlocked)q.unlocked=true;
    q.history.push(clean?'good':right&&(!grade||grade.rightLeave)?'help':'bad');
    if(!clean)q.mistakes.push(n);
    q.reply={right,clean,pair,text,rescue:!!rescue,decision};
    context.onStudy?.(q.start);context.onStudy?.(n);
    call();
  }
  function splitPad(){
    const q=quiz;
    if(q.choices)return `<p>${q.first} scores ${bedValue(q.first)}. Take that off ${q.start}.</p>
      <div class="fc-picks">${q.choices.map(v=>pick('split',v,v)).join('')}</div>
      <small>With help · ${q.spot?(q.i===0&&q.returnNote||'Practice only'):'Comes back for review'}</small>`;
    return `<div class="fc-entry"><output aria-live="polite" aria-label="Your leave">${q.digits||'–'}</output>
      ${action('backspace','⌫','aria-label="Delete last digit"')}</div>
      <div class="fc-keys fc-digits">${[1,2,3,4,5,6,7,8,9,0].map(k=>pick('digit',k,k)).join('')}</div>
      <div class="fc-tools">${action('help','Give me choices')+go('check','Check leave ›',q.digits?'':'disabled')}</div>`;
  }
  function bedPad(){
    const q=quiz,second=q.answer.length;
    const rings=second?action('undo','‹ Change first')+action('no-out','No finish','aria-label="No finish this visit"'):
      ['T','D','S'].map((r,i)=>pick('ring',r,['Treble','Double','Single'][i],pressed(r===q.ring))).join('');
    const keys=Array.from({length:20},(_,i)=>pick('bed',20-i,q.ring+(20-i))).join('');
    return `<div class="fc-picks fc-rings">${rings}</div><div class="fc-keys">${keys}</div>
      <div class="fc-tools fc-bottom">
        ${second?'':pick('bull','25','Outer 25')}
        ${pick('bull','BULL','Red bull')}
        ${q.help?'':action('help','Show route')}
      </div>`;
  }
  function call(focus=''){
    const q=quiz,{start:value,first:opener,reply}=q;
    const prompt=q.split?entry.warning||'What’s left after '+opener+'?':q.answer.length?'One dart left. Can you finish?':'Call the first of two darts';
    const hint=!q.help?[]:q.answer.length===0?lessonPair(n):
      legalPairs(n).find(([first])=>first===q.answer[0])||[q.answer[0]];
    const clue=q.help?(hint.length===2?'Try '+chain(hint)+(q.spot?'.':'. Review later.'):
      label(hint[0])+(n-bedValue(hint[0])<2?' busts.':' leaves no double or bull.')+' Change first.') :'';
    const pins=reply?reply.pair:q.help?hint:q.answer;
    const overall=opener&&!q.split?`<em>${value} − ${bedValue(opener)} = ${n}</em>`:'';
    const wrongBed=reply&&!reply.right&&(q.spot||reply.decision)?' data-wrong="'+(reply.rescue?'last':'setup')+'"':'';
    const first=q.split&&!q.spot?'':`<div class="fc-rack"${wrongBed}>${opener?'<b>'+opener+'</b>':''}
        <b>${label(q.answer[0]||'–')}</b><b>${reply?.decision?'No finish':label(q.answer[1]||'–')}</b></div>`;
    const scoreLabel=q.spot?(q.split?'Started on':'After '+opener):opener&&!q.split?'Two left':'You need';
    const slate=`<div class="fc-story">
       <div><small>${scoreLabel}</small><strong>${q.split?value:n}</strong>${overall}${first}</div>
       ${q.split?kev('neutral'):face(pins)}
      </div>`;
    const dots=q.cards.length<=8?lights(q.cards.length,q.i,q.history):`<em>${tally(q.history)} recalled</em>`;
    const badMath=q.wrongLeave&&!q.help?`<p class="fc-correct">You called ${q.wrongLeave}. ${value} − ${bedValue(opener)} = ${n}.</p>`:'';
    let choices;
    if(reply){
      const keep=q.spot?'Keep '+label(reply.pair[0]):'Keep your first dart';
      const msg=reply.decision?reply.decision.title:reply.clean?'Game shot':reply.right?(q.spot&&q.wrongLeave?'Right pair, wrong leave':'In with help'):reply.rescue?keep:'Try this route';
      const tip=q.spot&&!reply.rescue?leaveTip(n,reply.pair):'';
      const detail=reply.decision?'':
        tip||(!reply.right||q.help?explainPair(n,reply.pair,difficulty(n)).steps[q.spot?1:0]:'');
      const spotted=reply.decision&&!reply.rescue&&!q.assisted;
      const mark=reply.clean?'Full visit · Without help':q.wrongLeave?'Leave corrected':q.assisted?'With help':
        spotted?'Right call · Review the pair':'Check the pair';
      choices=`<div class="fc-why" role="status"><h3>${msg}</h3>
        <p>${reply.text}</p>${reply.decision?.contrast?'<p>'+reply.decision.contrast+'</p>':''}</div>
        ${reply.decision&&!reply.rescue?'<small>Try this pair from '+n+'</small>':''}
        <div class="fc-chain">${points(reply.pair)}</div>
        ${detail?'<p>'+detail+'</p>':''}
        ${opener&&!q.spot&&!reply.decision?'<p class="fc-miss">'+singleSlip(n,opener).cue+'</p>':''}
        <em>${q.spot?(q.i===0&&q.returnNote||mark):reply.clean?'Recalled · '+done()+' / 44':spotted?'Right call · Pair on review list':'In your review list'}</em>
        ${go('next',q.i+1===q.cards.length?'Your score ›':'Next call ›')}`;
    }else{
      choices=`<h4>${prompt}</h4>${badMath}
        ${q.help?'<p class="fc-correct">'+clue+'</p>':''}
        ${q.split?splitPad():bedPad()}`;
    }
    const body=`<section class="fc-game fc-call">${slate}<div class="fc-choice">${dots}${choices}</div></section>`;
    draw(page((q.mode==='lesson'?'From memory':q.name)+' · '+(q.i+1)+' / '+q.cards.length,body),pins,reply?'[data-fc="next"]':focus);
  }
  function switchTrack(val){
    if(val!=='two'&&(!s.unlocked||!openers.includes(val)))return;
    opener=val==='two'?null:val;
    n=nextScore(s,opener)||60;at=0;map();
  }
  body.addEventListener('click',event=>{
    const b=event.target.closest('[data-fc]');
    if(!b||b.disabled)return;
    const {fc:id,val}=b.dataset;
    if(id==='chart')return showChart();
    if(id==='steps'){
      const steps=body.querySelector('#fc-steps');
      body.scrollTop=body.scrollHeight;
      const next=b.classList.contains('pad-focus')?body.querySelector('[data-fc="lesson"]'):steps;
      next.focus({preventScroll:true});
      return;
    }
    if(id==='map')return map();
    if(id==='track'||id==='next-track')return switchTrack(val);
    if(id==='games')return games();
    if(id==='unlock')return help();
    if(id==='spot'){
      if(!val){n=86;at=0;}
      return guide();
    }
    if(id==='add-treble'||id==='pair')return guide(id==='add-treble');
    if(id==='spot-start')return spotRound(n);
    if(id==='cold'){
      const visit=savedSpot(book);
      if(visit?.ready)return spotRound(visit.leave,true,null,visit);
      return spotRound(queue()[0]||chart[Math.floor(Math.random()*chart.length)],true);
    }
    if(id==='spot-clear')return map('[data-fc="cold"]',keepVisit(null)?'':'Couldn’t remove your saved visit.');
    if(id==='spot-keep'&&quiz?.plan){
      const held=savedSpot(book);
      quiz.reminderError=keepVisit(held?null:quiz.plan.shot.card)?'':
        held?'Couldn’t remove your saved visit.':'Couldn’t save your visit.';
      return spotResult(true);
    }
    if(id==='spot-again')return spotRound(quiz.plan.next,true,quiz.plan.retry);
    if(id==='spot-throw'&&context.onThrow){
      const {card,pair}=quiz.plan.shot;
      accept(context.onThrow,{q:[card.start,3],route:[card.opener,...pair],visitStart:card.start,
        back:()=>resume({round:quiz})});
      return;
    }
    if(id==='game'){
      const r=rounds[+val];
      if(!r||r.advanced&&!s.unlocked)return;
      bonus={r,i:0,answer:null,history:[]};return playBonus();
    }
    if(id==='answer'&&bonus&&bonus.answer===null){
      bonus.answer=+val;
      bonus.history.push(+val===bonus.r.cards[bonus.i].correct?'good':'bad');
      return playBonus();
    }
    if(id==='bonus-next'){bonus.i++;bonus.answer=null;return playBonus();}
    if(id==='gap')return gap();
    if(id==='tile'||id==='start'){
      n=id==='tile'?+val:nextScore(s,opener)||60;
      at=0;return study();
    }
    if(id==='compare'){
      const other=buildsFor(mapScore(n)).find(r=>r.opener===val);
      if(!other||!s.unlocked)return;
      n=other.leave;opener=val;at=0;return study();
    }
    if(id==='route'){at=+val;return study(true);}
    if(id==='throw')return playVisit();
    if(id==='again'){
      if(bonus){bonus.i=0;bonus.history=[];bonus.answer=null;return playBonus();}
      if(quiz)return startRound(quiz.mode,quiz.cards);
    }
    if(['review','lesson','all','mixed'].includes(id))return startRound(id);
    if(!quiz)return;
    if(id==='next'&&quiz.reply){quiz.i++;return nextCall();}
    if(quiz.reply)return;
    if(id==='help')return askHelp();
    if(id==='split')return sayLeave(+val);
    if(id==='digit'||id==='backspace'){
      quiz.digits=entry.edit(quiz.digits,id==='backspace'?'⌫':val,quiz.start,1);
      return call(id==='digit'?'[data-fc="digit"][data-val="'+val+'"]':'[data-fc="backspace"]');
    }
    if(id==='check')return entry.ready(quiz.digits,quiz.start,1)?sayLeave(+quiz.digits):call();
    if(id==='ring'){quiz.ring=val;return call('[data-fc="ring"][aria-pressed="true"]');}
    if(id==='undo'){
      const [first]=quiz.answer,bull=first==='25'||first==='BULL';
      quiz.answer=[];quiz.ring=bull?'T':first[0];
      return call(bull?'[data-fc="bull"][data-val="'+first+'"]':'[data-fc="bed"][data-val="'+first.slice(1)+'"]');
    }
    if(id==='no-out')return put(null);
    if(id==='bed'||id==='bull')return put(id==='bull'?val:quiz.ring+val);
  },{signal});
  session.root.addEventListener('keydown',e=>{
    if(!quiz?.split||quiz.choices||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    const digit=/^\d$/.test(e.key);
    const id=digit?'digit':e.key==='Backspace'?'backspace':
      e.key==='Enter'&&!['map','help','backspace'].includes(e.target.dataset.fc)?'check':'';
    if(!id)return;
    e.preventDefault();
    body.querySelector('[data-fc="'+id+'"]'+(digit?'[data-val="'+e.key+'"]':''))?.click();
  },{signal});
  const saved=context.course;
  if(saved?.round?.plan){
    quiz=saved.round;n=quiz.plan.shot.card.leave;
    return spotResult();
  }
  if(saved&&topic(saved.n)&&(!saved.opener||s.unlocked&&openers.includes(saved.opener))){
    opener=saved.opener;n=saved.n;at=saved.at;study();
  }else map();
}
