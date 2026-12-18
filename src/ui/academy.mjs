import {scoreEditor} from '../game/score-entry.mjs?v=183';
import { skills, recommend, grade, task, answer, tryBed, examples, canFinish, nineProof, finishSetup } from '../game/academy.mjs?v=183';
import { bedValue } from '../engine.mjs?v=183';
import { threeTrebles } from '../game/treble-table.mjs?v=183';

const labels={visit:'Add a visit',leave:'Subtract',finish:'Check out'};
// Keep the last operation for the player. A rounded subtraction is useful
// only when it leaves a positive subtotal and there is a gap to put back.
function leaveMethod([from,visit]){
  if(!visit)return {goal:'A scoreless visit takes nothing off.',method:'The score stays the same. What was on the board?'};
  const units=visit%10;
  if(!units&&visit<=100){
    const hundreds=visit===100;
    const count=visit/10;
    const method=hundreds?'Count back one hundred. Keep the last two digits.':
      'Count back '+(count===1?'one ten':count===from-visit?'in tens':count+' tens')+'. Keep the units digit.';
    return {goal:hundreds?'Take off a whole hundred.':'The visit is already in whole tens.',method};
  }
  if(visit<10&&(visit<4||from<=10||from%10>=visit)){
    return {goal:'Count back one point at a time.',method:'Count back by ones. Add the visit back to check.'};
  }
  let take,goal;
  if(!units){
    take=100;goal='Take off the hundred first, then the tens.';
  }else if(visit<10&&from%10){
    take=from%10;goal='Count back to a whole ten first.';
  }else{
    const upper=visit+10-units;
    take=(units>=5||visit<10)&&from>upper?upper:visit-units;
    goal=take>visit?'Take off the next whole ten, then add back the extra.':'Subtract the whole tens first, then the units.';
  }
  const subtotal=from-take,gap=Math.abs(visit-take),back=take>visit;
  const first=take===from-visit?
    (back?'Round up to the next ten. ':!units?'Take off a hundred. ':'Take off the whole tens. ')+'That leaves '+subtotal+'.':
    from+' − '+take+' = '+subtotal+'.';
  const rest=back?'You took '+gap+' too many. Add '+gap+' back.':
    gap===from-visit?'Take off the rest of the visit.':'Now take off '+gap+'.';
  return {goal,method:first+' '+rest,take};
}

function visitMethod(card){
  // In Cricket a closed or blocked bed can score fewer than its face
  // value. Work only with the credits supplied by the match.
  const terms=card.terms||card.q,points=card.points||card.q.map(bedValue);
  const scored=points.map((n,i)=>({n,term:terms[i]})).filter(d=>d.n>0);
  const goal=card.kind?'Count only the hits that scored.':
    'S = single (×1), D = double (×2), T = treble (×3). '+
    (scored.length===3?'Add the easiest pair first.':scored.length<card.q.length?'A miss scores nothing.':'Score each dart by its ring.');
  if(!scored.length)return {goal,method:'Look at each dart. Did any of them score?'};
  if(scored.length===1){
    const code=scored[0].term;
    const method=card.kind==='marks'?'Count the rings hit, then take away any blocked marks.':
      card.kind==='cricket'?'One dart scored. Multiply its extra hits by the number.':
      code==='BULL'?'Double the outer ring’s 25 points.':code==='25'?'Halve the centre bull’s 50 points.':
      code[0]==='Q'?'Double the number, then double it again.':
      code[0]==='T'?'Double the number, then add one more lot of it.':
      code[0]==='D'?'Add the number on the board to itself.':'A single scores its printed number. Ignore any misses.';
    return {goal,method};
  }
  if(scored.length===2){
    const [a,b]=scored.map(d=>d.n).sort((x,y)=>y-x);
    const gap=10-a%10,tens=b-b%10;
    const method=a===b?'Both count for '+a+'. Double it.':
      a%10&&gap<b?'Move '+gap+' from '+b+' to '+a+' to make '+(a+gap)+'. Add what’s left.':
      tens&&b%10?a+' + '+tens+' = '+(a+tens)+'. Now add the last '+(b%10)+'.':
      tens?'Start at '+a+'. Count on in tens for the other '+b+'.':
      'Start at '+a+'. Count on '+b+(a%10&&gap===b?' to the next ten.':'.');
    return {goal,method};
  }
  // Prefer an exact ten or a repeated dart. Do not total a pair if the
  // third dart adds nothing, since that would give away the answer.
  const trick=!card.kind&&!card.points&&threeTrebles(card.q);
  if(trick)return {goal,method:trick.hint};
  const rank=({n:a},{n:b})=>((a+b)%10===0?8:0)+(a===b?5:0)+((a+b)%5===0?2:0);
  const pairs=[[0,1,2],[0,2,1],[1,2,0]].map(order=>order.map(i=>scored[i]));
  const [a,b,c]=pairs.sort(([a,b],[x,y])=>rank(x,y)-rank(a,b))[0];
  if(card.kind==='marks')return {goal,method:'Count the unblocked marks. '+a.n+' + '+b.n+' = '+(a.n+b.n)+'. Add the marks for '+c.term+'.'};
  const first=card.kind==='cricket'||a.term==='25'&&b.term==='25'?'':a.term+' + '+b.term+' = ';
  return {goal,method:first+a.n+' + '+b.n+' = '+(a.n+b.n)+'. Now add '+c.term+'.'};
}

function finishMethod(rem,left){
  if(rem===50)return {
    goal:'Can a numbered double score this much?',
    method:'A numbered double scores at most 40. Which other bed can finish in one dart?'
  };
  if(canFinish(rem,1)){
    const units=rem%10;
    const method=rem<=10?'Count up in twos to '+rem+'. How many steps did you take?':
      units?'Split '+rem+' into '+(rem-units)+' + '+units+'. Halve each part, then add the halves.':
      'Each ten halves to five. Count the tens in '+rem+' and take that many fives.';
    return {goal:'Halve '+rem+' to find the double.',method};
  }
  const parity=rem%2?'odd':'even';
  if(rem<=60)return {
    goal:'Which '+parity+' single leaves a numbered double?',
    method:rem<=40?'Take an odd single off '+rem+'. Leave two or more and halve it.':
      'Try '+rem+' − 40 for an '+parity+' single. Halve what’s left.'
  };
  if(rem>60*(left-1)+40)return {
    goal:'Only the bull can finish. How much to leave 50?',
    method:left===2?'Work out '+rem+' − 50. Divide the gap by three to find a treble.':
      'Work out '+rem+' − 50. Split it into two trebles up to 60 each.'
  };
  if(rem>100&&canFinish(rem,2))return {
    goal:'Can you leave the bull with one treble? You can use three darts too.',
    method:'For two darts, try '+rem+' − 50. Divide by three for a treble.'
  };
  if(canFinish(rem,2))return {
    goal:'Can a treble leave a numbered double? Any legal finish counts.',
    method:'Subtract 40, 38 or 36 from '+rem+'. Which gap divides by three?'
  };
  return {
    goal:'Work back from a double or centre bull. Any legal finish counts.',
    method:'Take off a high treble. Can the next dart leave a double or bull?'
  };
}
export function practiceMethod(card,rem=card.q[0],left=card.q[1]){
  if(card.k==='leave')return leaveMethod(card.q);
  if(card.k==='visit')return visitMethod(card);
  return finishMethod(rem,left);
}
function startRing(rem,left){
  // Never fill in a whole dart for the player, even on a one-dart bull.
  if(rem===50)return '';
  if(canFinish(rem,1))return 'D';
  if(rem>60)return 'T';
  for(let single=1;single<=20;single++)if(canFinish(rem-single,left-1))return 'S';
  return 'T';
}
const btn=(id,text,attr='')=>'<button type="button" data-ac="'+id+'" '+attr+'>'+text+'</button>';
const rate=r=>r.history.length?r.history.filter(Boolean).length+' / '+r.history.length:'—';
export function createAcademy(mastery,audio,checks,board,throwFinish){
  const box=document.getElementById('academy');
  let book,card,k,entry,ring,beds,done,feedback,helped,rem,left,last,deck=null;
  const score=scoreEditor();
  let scorePrompt='';
  const bounds=()=>k==='leave'?[card.q[0]]:card.kind==='quad'?[null,3,80*card.q.length]:
    card.kind==='marks'?[null,3,3*card.q.length]:[null,card.q.length];
  const seen=new WeakMap(),aided=new WeakSet();
  // The skill buttons recreate task wrappers but reuse the open question.
  // Keep separate deck cards independent even if their sums are identical.
  const aidKey=()=>deck||card.free?card:card.q;
  let methodOpen=false;
  let picker=null,proof=null;
  const keypad=(label='Enter')=>'<div class="ac-keys">'+[7,8,9,4,5,6,1,2,3,'⌫',0,'Enter']
    .map(v=>btn(v,v==='Enter'?label:v,v==='⌫'?'aria-label="Delete last digit"':'')).join('')+'</div>';
  const eventName={marks:'Marks',quad:'Quad',cricket:'Extra points'};
  const eventTip={
    marks:'On 15–20 count S as 1, D as 2, T as 3. Bulls count 1 or 2. Stop at 3 per target.',
    quad:'The narrow blue and gold ring multiplies by four. Work out those darts first, then add the rest.',
    cricket:'These are your extra hits after closing a number. Multiply each by its number, then add. A bull mark is worth 25.'
  };
  const ask={quad:'How many points?',marks:'How many marks?',cricket:'How many extra points?'};
  function record(ok){
    if(card.free||seen.has(card))return;
    seen.set(card,ok);
    aided.delete(aidKey());
    if(!card.kind){grade(book,card,ok&&!helped);mastery.save();}
  }
  function legHeader(goal){
    if(card.warmup){
      const cue=card.kind==='opening'?'Ignore darts before the opening double or bull. Count the opening dart too.':
        card.k==='leave'?'Your teammate has just called a visit. Work out what your side needs.':eventTip[card.kind]||goal;
      return '<header><div><small>World Tour</small><h2>Warm-up</h2></div>'+btn('close','Back to match ×')+'</header>'+
        '<div class="ac-body"><section><small>'+card.warmup+'</small><p class="ac-focus">'+cue+'</p>'+
        '<div class="ac-tally">One practice question. Your scores and Academy record stay as they are.</div></section>';
    }
    const cue=done&&k==='finish'&&last?card.q[0]+' − '+beds.map(bedValue).join(' − ')+' = 0.':eventTip[card.kind]||goal;
    return '<header><div><small>Darts Academy</small><h2>Practise this leg</h2></div>'+
      btn('close',card.fromCard?'Scorecard ×':'<span>Back to </span>result ×')+'</header>'+
      '<div class="ac-body"><section><small>From this leg</small><nav>'+deck.map((item,i)=>{
        const label=item.kind?'Visit '+item.visit:labels[item.k];
        const mark=!seen.has(item)?'':seen.get(item)?' ✓':' ↻';
        return btn('card'+i,'<b>'+(i+1)+'</b><strong>'+label+'</strong><em>'+mark+'</em>',
          'aria-pressed="'+(card===item)+'"');
      }).join('')+'</nav>'+
      '<p class="ac-focus">'+cue+'</p>'+
      '<div class="ac-tally">The result stands. '+(card.kind==='marks'?'When both sides close a bed, any surplus is blocked.':card.kind?'These points only count in this event.':'Only the first try counts in My Practice.')+'</div></section>';
  }
  function reset(next,assisted=false){
    picker=null;proof=null;score.clear();
    card=next; k=next.k;entry='';beds=[];done=false;feedback='';methodOpen=false;helped=assisted||seen.has(card)||aided.has(aidKey());
    [rem,left]=card.q;
    ring=k==='finish'?startRing(rem,left):'S';
    render();
  }
  function solution(){
    const q=card.q;
    if(card.kind)return card.points.join(' + ')+' = '+card.total+(card.kind==='marks'?' marks.':' points.');
    if(k==='visit'){
      const work=q.map(code=>/^[DT]/.test(code)?code.slice(1)+' × '+(code[0]==='D'?2:3):bedValue(code)).join(' + ');
      const points=q.map(code=>bedValue(code)).join(' + ');
      return (work===points?'':work+' = ')+points+' = '+answer(k,q)+'.';
    }
    const {take}=leaveMethod(q);
    const work=take?q[0]+' − '+take+' = '+(q[0]-take)+'. '+(q[0]-take)+(take>q[1]?' + ':' − ')+Math.abs(take-q[1]):q.join(' − ');
    return work+' = '+answer(k,q)+'.';
  }
  function pickView(){
    return '<section class="ac-test ac-pick"><small>Finishing school &nbsp; / &nbsp; Free practice</small>'+
      '<div class="ac-question" aria-live="polite"><h3></h3><p></p></div>'+
      '<div class="ac-shortcuts" role="group" aria-label="Preset scores">'+
      [[40,2],[56,2],[141,3],[170,3]].map(([score,darts])=>btn('set'+score,score,'aria-label="Set '+score+' with '+darts+' darts"')).join('')+'</div>'+
      '<div class="ac-count" role="group" aria-label="Darts in hand">'+[1,2,3].map(n=>btn('count'+n,n+(n===1?' dart':' darts'))).join('')+'</div>'+
      keypad('Start')+'</section></div>';
  }
  function updatePick(){
    const score=Number(picker.score),{ok,text}=finishSetup(score,picker.darts);
    box.querySelector('.ac-pick h3').textContent=picker.score?score+' left':'Your score';
    box.querySelector('.ac-pick p').textContent=picker.score?text:'Enter 2–170 or try a preset. Choose darts in hand.';
    for(const b of box.querySelectorAll('.ac-count button'))b.setAttribute('aria-pressed',b.dataset.ac==='count'+picker.darts);
    box.querySelector('[data-ac="Enter"]').disabled=!ok;
  }
  function pickAction(id){
    if(id==='⌫')picker.score=picker.score.slice(0,-1);
    else if(/^\d$/.test(id)&&picker.score.length<3)picker.score=String(Number(picker.score+id));
    else if(id.startsWith('set')){
      picker.score=id.slice(3);
      picker.darts=Number(picker.score)<100?2:3;
    }
    else if(id.startsWith('count'))picker.darts=Number(id.slice(5));
    else if(id==='Enter'&&canFinish(Number(picker.score),picker.darts)){
      reset({k:'finish',q:[Number(picker.score),picker.darts],source:'Finishing school',free:true});
      return;
    }
    updatePick();
  }
  function proofView(){
    const lastVisit=answer('visit',proof.sequence.slice(6));
    let remaining=501;
    const rows=[0,3,6].map(start=>{
      const turn=proof.sequence.slice(start,start+3),sum=answer('visit',turn);
      remaining-=sum;
      const marks=turn.map((code,j)=>proof.possible&&start+j>=proof.prior?'<strong>'+code+'</strong>':code);
      return '<tr><th scope="row">'+(start/3+1)+'</th><td>'+marks.join(' · ')+'</td><td>'+sum+'</td><td>'+remaining+'</td></tr>';
    });
    return '<section class="ac-test ac-nine"><small>Your finish &nbsp; / &nbsp; '+beds.join(' → ')+' = '+proof.total+'</small>'+
      '<div class="ac-question" role="status"><h3>'+(proof.possible?'Yes, in nine':'Not in nine')+'</h3><p>'+proof.reason+'</p></div>'+
      '<table><caption>'+(proof.possible?'A 501 using your finish':'A different finish for 501')+'</caption><thead><tr><th>Visit</th><th>Darts</th><th>Hit</th><th>Left</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>'+
      '<div class="ac-next">'+btn('result','Back to result')+btn('example','Try '+lastVisit+' ›')+'</div></section></div>';
  }
  function render(){
    const q=card.q,r=book[k],route=k==='finish';
    const question=route?(done?q[0]+(last?' finish':' to finish'):rem+' left'):card.kind?card.terms.join(' + '):k==='visit'?q.join(' + '):q.join(' − ');
    const blocks=card.blocked?.some(Boolean);
    const request=blocks?'Blocked per dart · '+card.blocked.join(' / ')+'. How many marks count?':ask[card.kind]||(route?'Double or bull · '+left+' dart'+(left===1?'':'s')+' left':k==='visit'?'What was the visit worth?':'What’s left?');
    scorePrompt=request;
    const h=r.history, slips=h.length-h.filter(Boolean).length;
    const label=card.source==='Recall'?'24-hour recall':card.source;
    const {goal,method}=practiceMethod(card,rem,left);
    const progress=r.due ? (r.due.at<=Date.now()?'Recall ready':'Recall due in '+Math.max(1,Math.ceil((r.due.at-Date.now())/3600000))+'h'):'Next check in 24h after practice';
    const tip=picker?'Try 56 with two darts. For the last visit of a nine, try 141 with three.':proof?
      'A nine starts on 501. Your last dart must be a double or the bull. Each earlier dart can score up to 60.':
      card.free?(done?'The final dart must be a double or the bull. You can practise another way out.':goal):(slips?slips+' missed in '+h.length+(h.length===1?' attempt. ':' attempts. '):h.length?'Clean run so far. ':'')+goal;
    const tally=picker||card.free||proof?'Free practice keeps your match record and recall schedule intact.':
      r.total?'<b>'+r.clean+' / '+r.total+' unaided</b> · '+r.retained+' recalled<br><span>'+progress+'</span>':
      'Have a go first. Come back in 24 hours to check what stuck.';
    const side=deck?legHeader(goal):'<header><div><small>Darts Academy</small><h2>My practice</h2></div>'+btn('review',checks.label())+btn('close','Close ×')+'</header>'+
      '<div class="ac-body"><section><small>Last 12 match attempts</small><nav>'+skills.map(s=>{
        const row=book[s];
        return btn(s,'<strong>'+labels[s]+'</strong><b>'+rate(row)+'</b><span>'+Array.from({length:12},(_,i)=>'<i class="'+(i>=row.history.length?'':row.history[i]?'good':'slip')+'"></i>').join('')+'</span>','aria-pressed="'+(k===s)+'"');
      }).join('')+'</nav>'+
      '<p class="ac-focus">'+tip+'</p><div class="ac-tally">'+tally+'</div>'+
      '<div class="ac-actions">'+btn('pick',picker?'Cancel':'Pick a finish','aria-pressed="'+Boolean(picker)+'"')+
      btn('board','<span>Use </span>my board ›')+'</div></section>';
    const next=card.warmup?'Back to match':card.free?'Pick another ›':!deck?'Next problem ›':deck.indexOf(card)<deck.length-1?'Next ›':card.fromCard?'Back to scorecard':'Back to result';
    const showNine=!deck&&done&&last&&route;
    const atHome=showNine&&throwFinish&&!document.querySelector('dialog[open]:not(#academy,#club-screen)');
    box.innerHTML=side+(picker?pickView():proof?proofView():'<section class="ac-test"><small>'+label+' &nbsp; / &nbsp; '+
      (card.warmup?(card.kind==='opening'?'Double in':eventName[card.kind]||labels[k]):card.kind?'Visit '+card.visit+' · '+eventName[card.kind]:labels[k])+'</small>'+
      '<div class="ac-question" aria-live="polite"><h3>'+question+'</h3><p>'+(done?feedback:score.warning||request)+'</p></div>'+
      (done?'<div class="ac-answer">'+(last?'✓ '+(helped?'Worked through':'Unaided'):'One to practise')+
        (showNine?btn('nine','Could it end a nine? ›'):'')+'</div>'+
        (atHome?btn('oche','Try this at the oche <b>'+q[0]+' · '+q[1]+(q[1]===1?' dart':' darts')+' ›</b>'):'')+
        '<div class="ac-next">'+btn('retry','Try again')+btn('next',next)+'</div>':
        '<div class="ac-entry"><b>'+(beds.length?beds.join(' → ')+' → ':'')+(route?ring:'')+(entry||'＿')+'</b>'+btn('help',methodOpen?'Hide method':'Show method','aria-expanded="'+methodOpen+'"')+'</div>'+
        (route?'<div class="ac-rings">'+['S','D','T','25','BULL'].map((v,i)=>btn('ring'+v,['Single','Double','Treble','25','Bull'][i],'aria-pressed="'+(ring===v)+'"')).join('')+'</div>':'')+
        keypad())+'</section></div>');
    if(picker)updatePick();
    else if(!done&&!proof){
      const hint=document.createElement('div');
      hint.className='ac-tip';hint.setAttribute('role','status');
      box.querySelector('.ac-focus').after(hint);
      hint.textContent=methodOpen?method:feedback;
    }
    if(box.open)box.focus({preventScroll:true});
  }
  function finish(ok,text){
    done=true;last=ok;
    feedback=text;
    record(ok);
    render();
    box.querySelector('[data-ac="next"]').focus({preventScroll:true});
  }
  function act(id){
    if(id==='close'){box.close();return;}
    if(id==='board'){board(render);return;}
    if(id==='review'){
      // Keep the draft, selected beds and scroll position beneath the check.
      const review=box.querySelector('[data-ac=review]');
      review.focus({preventScroll:true});
      review.addEventListener('focus',()=>{review.textContent=checks.label();},{once:true});
      checks.openReview();
      return;
    }
    if(!deck&&id==='pick'){
      picker=picker?null:{score:'',darts:3};
      render();return;
    }
    if(deck&&id.startsWith('card')){
      const to=deck[Number(id.slice(4))];
      if(to && to!==card)reset(to);
      return;
    }
    if(skills.includes(id)){reset(task(book,id));return;}
    if(picker){pickAction(id);return;}
    if(proof){
      if(id==='example'){
        reset({k:'finish',q:[answer('visit',proof.sequence.slice(6)),3],source:'Finishing school',free:true});
      }else if(id==='result'){
        proof=null;render();
        box.querySelector('[data-ac="nine"]')?.focus({preventScroll:true});
      }
      return;
    }
    if(id==='oche'&&!deck&&done&&last&&k==='finish'){
      // Keep both dialogs intact so even a free question or an assisted
      // retry comes back to its original answer, scroll and focus.
      const parent=document.querySelector('#club-screen[open]');
      const button=box.querySelector('[data-ac=oche]');
      const scroll=box.scrollTop;
      box.close();
      const anchor=document.activeElement;
      parent?.close();
      throwFinish({q:card.q,route:beds,back(){
        parent?.showModal();anchor?.focus({preventScroll:true});box.showModal();
        button.focus({preventScroll:true});box.scrollTop=scroll;
      }});
      return;
    }
    if(id==='nine'&&!deck&&done&&last&&k==='finish'){
      proof=nineProof(beds);render();return;
    }
    if(id==='retry'){reset(card,true);return;}
    if(id==='next'){
      if(card.warmup){box.close();return;}
      if(card.free){act('pick');return;}
      if(deck){
        const next=deck[deck.indexOf(card)+1];
        if(next)reset(next);else box.close();
        return;
      }
      const list=examples[k],i=list.findIndex(row=>row.join('.')===card.q.join('.'));
      reset({k,q:list[(i+1)%list.length],source:'Practice'});return;
    }
    if(done)return;
    if(id==='help'){
      // Opening a method is not a submitted answer. Remember assistance
      // even after switching cards, then grade only the first submission.
      aided.add(aidKey());
      helped=true;methodOpen=!methodOpen;render();return;
    }
    if(k!=='finish'&&(/^\d$/.test(id)||id==='⌫')){
      entry=score.edit(entry,id,...bounds());
      box.querySelector('.ac-question p').textContent=score.warning||scorePrompt;
    }else if(id.startsWith('ring') && k==='finish'){
      ring=id.slice(4);
      if(['25','BULL'].includes(ring))entry='';
    } else if(id==='⌫')entry=entry.slice(0,-1);
    else if(/^\d$/.test(id)){
      if(entry.length<2)entry=String(Number(entry+id));
      if(!ring || ['25','BULL'].includes(ring))ring='S';
    } else if(id==='Enter'){
      if(k!=='finish'){
        if(!score.ready(entry,...bounds())){
          box.querySelector('.ac-question p').textContent=score.warning||scorePrompt;return;
        }
        const correct=card.total??answer(k,card.q);
        const diff=Number(entry)-correct;
        const amount=Math.abs(diff);
        const omitted=!card.kind && k==='visit' && diff<0 && card.q.find(c=>bedValue(c)===amount);
        const reason=omitted ? 'Check '+omitted+' for the missing '+amount+'. '
          : amount===10 || amount===100 ? 'Check the '+(amount===10?'tens':'hundreds')+' column. '
          : k==='leave' && amount===card.q[1]*2 ? 'Subtract the visit. ' : '';
        finish(diff===0,(diff===0?'Correct. ':entry+' is '+amount+' too '+(diff>0?'high. ':'low. ')+reason)+solution());return;
      }
      if(!['25','BULL'].includes(ring) && !(Number(entry)>=1&&Number(entry)<=20)){
        methodOpen=false;feedback='Choose 1 to 20, outer 25 or bull.';render();return;
      }
      beds.push(ring+entry);
      const step=tryBed(card.q,beds);
      if(step.done){finish(step.ok,step.text);return;}
      methodOpen=false;
      feedback=rem+' − '+bedValue(beds.at(-1))+' = '+step.rem+'. '+finishMethod(step.rem,step.left).goal;
      rem=step.rem;left=step.left;entry='';ring=startRing(rem,left);
      render();return;
    }
    // Keep focus on a held key. Only replace the form between problems.
    box.querySelector('.ac-entry b').textContent=(beds.length?beds.join(' → ')+' → ':'')+(k==='finish'?ring:'')+(entry||'＿');
    for(const b of box.querySelectorAll('.ac-rings button'))b.setAttribute('aria-pressed',String(b.dataset.ac==='ring'+ring));
  }
  box.onclick=e=>{
    const b=e.target.closest('[data-ac]');
    if(!b)return;
    if(e.detail&&b.closest('.ac-keys,.ac-rings'))box.focus({preventScroll:true});
    act(b.dataset.ac);
  };
  box.onkeydown=e=>{
    e.stopPropagation();
    const key=e.key;
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(key==='Escape'){
      if(picker||proof){
        e.preventDefault();
        if(!e.repeat)act(picker?'pick':'result');
      }else if(card?.warmup){
        // A native cancel can close both stacked dialogs on one Escape.
        e.preventDefault();
        if(!e.repeat)box.close();
      }
      return;
    }
    if(key==='Enter'&&e.repeat){e.preventDefault();return;}
    // Tab selects a button. Typing a score returns Enter to the answer.
    if(proof||(!picker&&done)||(key==='Enter'&&e.target.matches('button')))return;
    const sector=!picker&&k==='finish'&&/^[sdt]$/i.test(key);
    if(sector||/^\d$|^Backspace$|^Enter$/.test(key)){
      e.preventDefault();
      if(e.repeat)return;
      box.focus({preventScroll:true});
      act(key==='Backspace'?'⌫':sector?'ring'+key.toUpperCase():key);
    }
  };
  return {
    get open(){return box.open;},
    rehearse(problems){
      if(!problems.length)return;
      deck=problems;
      book=mastery.data.notebook;
      box.classList.add('ac-leg');
      reset(deck[0]);
      box.showModal();
      box.focus({preventScroll:true});
      audio.playJukeboxCoinClack();
    },
    show(start,checkout,{pick=false}={}){
      deck=null;
      box.classList.remove('ac-leg');
      book=mastery.data.notebook;
      reset(checkout?{k:'finish',q:checkout,source:'Finishing school'}:task(book,start||recommend(book)));
      if(pick)act('pick');
      box.showModal();
      box.focus({preventScroll:true});
      audio.playJukeboxCoinClack();
    }
  };
}
