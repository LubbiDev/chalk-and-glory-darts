import { setupTests,testOf,testCardKey,trialSetup,fixedSetup,setupChanges,setupCue,gripCue } from '../game/setup-trial.mjs?v=183';
import { setupDiagram } from './setup-diagram.mjs?v=183';
import { R_TREBLE_IN, R_TREBLE_OUT, R_DOUBLE_IN, R_DOUBLE_OUT } from '../engine.mjs?v=183';

// These are neighbouring wedges, never points or inferred impact positions.
const beds=['5 side','In 20','1 side','Elsewhere'];
const spots=setupTests[0].options;

// Out and back pairs visits 1 & 6, 2 & 5, 3 & 4. The second run swaps
// the sides. Handedness affects the starting order, never the board.
export function createHomeSpot(leftHanded=false,test='spot',setup=null){
  const {feel,options,key}=testOf(test);
  let reverse=leftHanded;
  const log=[];
  const visits=()=>log.map(v=>[...beds,...feel].indexOf(v)).join('');
  const order=()=>reverse?[1,2,0,0,2,1]:[1,0,2,2,0,1];
  return {
    add(value){
      if(log.length>=24||!(log.length%4===3?feel:beds).includes(value))return;
      log.push(value);
    },
    undo(){log.pop();},
    rightFirst:()=>reverse,visits,
    card(time=Date.now()){
      if(log.length!==24)return null;
      const trial=setup===null&&key==='spot'?{}:{test:key,setup:fixedSetup(key,setup)?setup:trialSetup(key)};
      return JSON.stringify({time,reverse,visits:visits(),...trial});
    },
    reset(){
      if(log.length===24)reverse=!reverse;
      log.length=0;
    },
    read(){
      const visit=Math.floor(log.length/4),route=order();
      const rows=visit===6?options.map((name,i)=>{
        const pair=route.flatMap((p,n)=>p===i?[log.slice(n*4,n*4+4)]:[]);
        return {name,counts:beds.map(b=>pair.flat().filter(v=>v===b).length),
          twenties:pair.map(v=>v.filter(item=>item===beds[1]).length),
          steady:pair.filter(v=>v[3]===feel[0]).length};
      }):null;
      return {visit,position:route[visit],marks:log.slice(visit*4),rows};
    }
  };
}

// Only the six anonymous visits and their order go on this device, and
// only on request. Replay the same reducer on load. No saved display text.
export function readLineCard(raw,test='spot'){
  if(typeof raw!=='string'||raw.length>200)return null;
  try{
    const data=JSON.parse(raw),{time,reverse,visits,setup}=data;
    const {key,feel}=testOf(test);
    const legacy=key==='spot'&&data.test===undefined&&setup===undefined;
    if(!legacy&&(data.test!==key||!fixedSetup(key,setup)))return null;
    if(!Number.isSafeInteger(time)||time<0||time>8640000000000000||
      typeof reverse!=='boolean'||typeof visits!=='string'||!/^(?:[0-3]{3}[45]){6}$/.test(visits))return null;
    const run=createHomeSpot(reverse,key,setup);
    for(const value of visits)run.add([...beds,...feel][+value]);
    return {time,reverse,visits,rows:run.read().rows,...(legacy?{}:{setup,test:key})};
  }catch{return null;}
}

// Never infer a stance fault from a wedge or prescribe the biggest total.
// Compare the two measures separately, including ties at either end.
export function lineCue(rows){
  const top=read=>rows.filter(r=>read(r)===Math.max(...rows.map(read)));
  const hits=top(r=>r.counts[1]),steady=top(r=>r.steady);
  const hit=hits[0],calm=steady[0];
  if(!calm.steady)return 'No visit felt steady. Try again another day from a comfortable spot.';
  if(!hit.counts[1])return 'Try the large single again from a spot where you felt steady.';
  if(hits.length===3&&steady.length===3)return 'All three spots are level. Try the most comfortable one again another day.';
  if(hits.length===3)return steady.length===1?'Same number in 20. '+calm.name+' felt steadiest. Test again another day.':
    'Same number in 20. Two spots tied for steadiest. Try both again.';
  if(!hits.some(r=>steady.includes(r))){
    const most=hits.length===1?hit.name+' had the most in 20.':'Two spots tied for most in 20.';
    return most+' '+(steady.length===1?calm.name+' felt steadiest.':'You felt steadier elsewhere.')+' Test again.';
  }
  if(hits.length===1&&steady.length===1)return hit.name+' had the most in 20 and felt steadiest. See if that holds another day.';
  if(hits.length===1)return hit.name+' had the most in 20. Try again another day before choosing.';
  return 'Two spots tied for most in 20. Compare how steady they felt next time.';
}

const rowName=(r,test)=>test.key==='fingers'?r.name.split(' ')[0]:r.name;
function compareTable(then,now,source,test){
  return '<table class="hs-compare" aria-label="'+source+' result followed by the current result"><thead><tr><th scope="col">'+test.label+'</th>'+
    '<th scope="col">In 20 / 6</th><th scope="col">'+(test.grip?'Clean':'Steady')+' / 2</th></tr></thead><tbody>'+
    then.map((r,i)=>'<tr><th scope="row">'+rowName(r,test)+'</th><td>'+r.counts[1]+' → '+now[i].counts[1]+
      '</td><td>'+r.steady+' → '+now[i].steady+'</td></tr>').join('')+'</tbody></table>';
}

// Compare wedge counts independently of how steady each visit felt.
export function retestCue(then,now,test=setupTests[0]){
  const leaders=rows=>{
    const n=Math.max(...rows.map(r=>r.counts[1]));
    return n?rows.filter(r=>r.counts[1]===n):[];
  };
  const before=leaders(then),after=leaders(now);
  if(!before.length&&!after.length)return 'Neither run found 20. Which felt easiest to repeat?';
  if(before.length===1&&after.length===1&&before[0].name===after[0].name){
    const steady=before[0].steady+after[0].steady;
    if(test.grip)return before[0].name+' led on 20s both times. You felt a clean release on '+steady+' of 4 visits.';
    return before[0].name+' had the most in 20 both times. '+
      (steady===4?'You felt steady on all four visits there.':'You felt steady on '+steady+' of 4 visits there.');
  }
  const describe=top=>{
    if(!top.length)return 'No darts in 20';
    if(top.length===3)return 'All three '+(test.key==='spot'?'spots':'options')+' tied on 20s';
    if(top.length===2)return top[0].name+' and '+top[1].name+' tied for most in 20';
    return top[0].name+' had the most in 20';
  };
  const first=describe(before),last=describe(after);
  return first===last?first+' both times.':first+' before. '+last+' this time.';
}

function compare(rows,test){
  const total=i=>rows.reduce((n,row)=>n+row.counts[i],0);
  const five=total(0),one=total(2);
  const pattern=five+one?'You logged '+five+' on the 5 side and '+one+' on the 1 side.':
    total(3)?'No darts in 5 or 1. “Elsewhere” gives no direction.':'All 18 darts landed in the 20 wedge.';
  const steady=rows.reduce((n,row)=>n+row.steady,0);
  const balance=test.grip?'You reported '+steady+' of 6 clean visits.':
    steady===6?'You felt steady every visit.':steady?'You felt steady on '+steady+' of 6 visits.':'You reported rebalancing every visit.';
  const gap=r=>Math.abs(r.twenties[0]-r.twenties[1]);
  const swing=rows.reduce((a,b)=>gap(b)>gap(a)?b:a);
  const place=swing.name==='Centre'?'centre':'the '+swing.name.toLowerCase();
  const intro=test.key==='spot'?'From '+place:swing.name;
  const change=gap(swing)?intro+' · '+swing.twenties[0]+' of 3 landed in 20, then '+swing.twenties[1]+' of 3.':
    'Each option scored the same number of 20s on both visits.';
  return '<h3>Your six visits</h3><p>'+pattern+' '+balance+'</p><p>'+change+'</p>';
}

function table(rows,test){
  return '<table aria-label="Recorded directions and feel by '+test.title+'"><thead><tr><th scope="col">'+test.label+'</th>'+
    ['5','20','1','Other','20s by visit',test.grip?'Clean':'Steady'].map(label=>'<th scope="col">'+label+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+rowName(r,test)+'</th>'+
      r.counts.map(n=>'<td>'+n+'</td>').join('')+'<td>'+r.twenties.join(' then ')+'</td><td>'+r.steady+'/2</td></tr>').join('')+
    '</tbody></table>';
}

// Use the real ring ratios for the three neighbours. The target is
// halfway between the treble and double wires in the large single.
const arc=(r,outer)=>{
  const a=Math.PI/20,x=r*Math.sin(a),y=217-r*Math.cos(a);
  return (outer?'M':'L')+(160+(outer?-x:x))+' '+y+'A'+r+' '+r+' 0 0 '+(outer?1:0)+' '+(160+(outer?x:-x))+' '+y;
};
const band=(outer,inner,colour)=>'<path fill="'+colour+'" d="'+arc(outer,true)+arc(inner,false)+'Z"/>';
const radius=x=>190*x/R_DOUBLE_OUT;
const singleY=217-radius((R_TREBLE_OUT+R_DOUBLE_IN)/2);
const guide='<svg aria-hidden="true" viewBox="0 0 320 164">'+
  '<g stroke="#d6c8a9" stroke-width=".95">'+[5,20,1].map((n,i)=>{
    const single=i===1?'#192122':'#e1cc9d',ring=i===1?'#b93b31':'#00664a';
    return '<g transform="rotate('+((i-1)*18)+' 160 217)">'+
      band(216,190,'#11191b')+band(190,radius(R_DOUBLE_IN),ring)+band(radius(R_DOUBLE_IN),radius(R_TREBLE_OUT),single)+
      band(radius(R_TREBLE_OUT),radius(R_TREBLE_IN),ring)+
      '<text text-anchor="middle" stroke="none" fill="#fff6e7" x="160" y="22">'+n+'</text></g>';
  }).join('')+'</g>'+
  '<circle cx="160" cy="'+singleY+'" r="9" fill="none" stroke="#eec97b"/><circle cx="160" cy="'+singleY+'" r="3" fill="#ffe4ae"/>'+
  '<path d="M10 133H310" stroke="#ceb67b" stroke-width="2"/>'+
  spots.map((s,i)=>'<g data-spot="'+i+'"><path d="M160 78L'+(52+108*i)+' 133" stroke="currentColor" stroke-dasharray="3 4" stroke-width="1.6"/>'+
    '<circle cx="'+(52+108*i)+'" cy="133" r="6" fill="#102a2a" stroke="currentColor" stroke-width="2"/>'+
    '<text x="'+(52+108*i)+'" y="161" text-anchor="middle" fill="currentColor">'+s+'</text></g>').join('')+'</svg>';

export function openHomeSpot({trigger,leftHanded=false,player,startTest='spot'}={}){
  if(document.querySelector('#home-spot[open]'))return;
  const modal=document.createElement('dialog');
  modal.id='home-spot';
  modal.className='mc-report fb-report home-spot';
  modal.setAttribute('aria-labelledby','hs-title');
  const button=(label,key)=>'<button type="button" data-hs="'+key+'">'+label+'</button>';
  modal.innerHTML='<header><div><small>Real board · 18 darts</small><h2 id="hs-title"></h2></div>'+
    button('Tests ▾','tests')+button('Close ×','close')+'</header>'+
    '<div class="hs-picker" hidden><h3>Change one thing</h3>'+
      '<p>Aim at the big single 20. Try three setups with the same darts, then repeat in reverse order. Six visits in all.</p>'+
      '<div>'+setupTests.map(t=>button('<b>'+t.title+'</b><span>'+t.choices+'</span><small></small>','pick-'+t.key)).join('')+'</div>'+
      '<p id="hs-picker-note">Use a clear lane. If it feels awkward, stop and pick another test. We keep your place until you close.</p></div>'+
    '<div class="hs-pages"><section class="hs-place"><div aria-live="polite" aria-atomic="true"></div><div class="hs-figure"></div><p></p></section>'+
    '<section class="hs-entry"><h3>Where did they land?</h3>'+
      '<p>Tap once per dart. Count any ring in 5, 20 or 1. Use Elsewhere for all other darts.</p>'+
      '<div class="hs-marks" aria-live="polite" aria-atomic="true"></div>'+
      '<div class="hs-dir" role="group" aria-label="Record a dart">'+beds.map((b,i)=>button(b,i)).join('')+'</div>'+
      '<div class="hs-feel" role="group" aria-label="How did this visit feel?"><b></b>'+button('','4')+button('','5')+'</div></section>'+
    '<section class="hs-review" hidden></section></div>'+
    '<footer>'+button('Undo','undo')+button('Forget','forget')+'<span role="status"></span>'+
      button('Keep on device','keep')+button('Keep new','replace')+button('Reset','reset')+'</footer>';
  const get=s=>modal.querySelector(s),control=k=>get('[data-hs="'+k+'"]');
  const keys=Array.from({length:6},(_,i)=>control(i));
  const caption=get('.hs-place div'),picture=get('.hs-figure'),note=get('.hs-place p');
  const review=get('.hs-review'),undo=control('undo'),reset=control('reset');
  const keep=control('keep'),replace=control('replace'),forget=control('forget'),footer=get('footer span');
  const picker=get('.hs-picker'),pages=get('.hs-pages'),chooser=control('tests');
  const slots=new Map();
  let test,storageKey,setup,session,saved=null;
  let viewing=false,sameRun=false,confirming='',problem='',previous=null,details=false;
  function activate(id){
    if(test)slots.set(test.key,{session,saved,sameRun,previous,details,viewing,problem});
    test=testOf(id);
    setup=trialSetup(test.key,player);
    storageKey=testCardKey(test.key,leftHanded);
    const old=slots.get(test.key);
    if(old)({session,saved,sameRun,previous,details,viewing,problem}=old);
    else{
      saved=null;
      try{saved=readLineCard(localStorage.getItem(storageKey),test.key);}catch{/* Storage is optional. */}
      session=createHomeSpot(saved?!saved.reverse:leftHanded,test.key,setup);
      previous=null;details=viewing=sameRun=false;problem='';
    }
    modal.dataset.test=test.key;
    get('#hs-title').textContent=test.name;
    get('.hs-feel b').textContent=test.question;
    test.feel.forEach((value,i)=>{keys[i+4].textContent=value;});
    picker.hidden=true;pages.hidden=false;get('footer').hidden=false;
    chooser.textContent='Tests ▾';
    chooser.setAttribute('aria-expanded','false');
    chooser.setAttribute('aria-label','Choose a test · '+test.title);
  }
  function choose(first=false){
    if(!picker.hidden){
      if(chooser.hidden)return leave();
      activate(test.key);render(chooser);return;
    }
    picker.hidden=false;pages.hidden=true;get('footer').hidden=true;
    get('#hs-title').textContent='Your setup';
    chooser.hidden=first;
    chooser.textContent='Back';
    chooser.setAttribute('aria-expanded','true');
    chooser.setAttribute('aria-label','Back to '+test.title);
    for(const item of setupTests){
      const b=control('pick-'+item.key),on=!first&&item===test;
      const trial=on?session:slots.get(item.key)?.session,n=trial?.visits().length||0;
      if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
      b.querySelector('small').textContent=n===24?'Results ›':n?'Resume · Visit '+(1+Math.floor(n/4))+' ›':on?'Current test ›':'Start ›';
    }
    control('pick-'+test.key).focus({preventScroll:true});
    modal.scrollTop=0;
  }
  const advice=rows=>test.grip?gripCue(rows):lineCue(rows).replaceAll('spot',test.key==='stance'?'stance':'spot');
  function manageCard(key){
    try{
      const existing=readLineCard(localStorage.getItem(storageKey),test.key);
      if(JSON.stringify(existing)!==JSON.stringify(saved)){
        saved=existing;sameRun=false;viewing=false;problem='Saved run changed. Check again.';
      }else if(key==='forget'){
        localStorage.removeItem(storageKey);
        saved=null;sameRun=false;viewing=false;
      }else{
        const data=session.card();
        if(!data)return;
        localStorage.setItem(storageKey,data);
        saved=readLineCard(data,test.key);viewing=true;sameRun=true;
      }
    }catch{problem='Device storage unavailable.';}
    render();
  }
  function showCard(rows,fresh){
    const date=new Date(saved.time).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
    const both=rows&&!fresh,similar=saved.setup===setup;
    const order=saved.reverse===session.rightFirst()?'Same order.':'Order reversed.';
    const prior=fixedSetup(test.key,saved.setup);
    const changed=both&&!similar?setupChanges(test.key,saved.setup,setup):[];
    const explain=changed.length?changed.join('<br>'):prior?'Saved with '+prior+'.':'No saved setup for that run.';
    caption.innerHTML=both&&sameRun?
      '<h3>Saved → Edited</h3><p>One run, two versions. Choose Keep new to save your correction.</p>':both?
      '<h3>Saved → Now</h3><p>Saved on '+date+'. '+order+'</p><p>'+(similar?retestCue(saved.rows,rows,test):explain)+'</p>':
      '<h3>Kept on this device</h3><p>'+date+' · '+test.title+'</p><p>'+explain+'</p>';
    review.innerHTML=(both?compareTable(saved.rows,rows,'Saved',test):table(saved.rows,test))+'<p>'+
      (problem||(both?(sameRun?'The edited result is on the right.':
        changed.length?'Setup differs. Repeat under the same conditions to compare.':
        !similar?'Repeat under the same conditions to compare.':
        'Check for a pattern over several days.'):advice(saved.rows)))+'</p>'+
      button(rows?'‹ Back to results':'‹ Back to practice','back');
    control('back').focus({preventScroll:true});
  }
  function render(focus){
    const {visit,position,marks,rows}=session.read();
    const fresh=!!rows&&sameRun&&saved.visits===session.visits();
    const summary=viewing||!!rows;
    undo.disabled=!visit&&!marks.length;
    reset.disabled=undo.disabled;
    undo.hidden=reset.hidden=viewing;
    forget.hidden=!viewing;
    replace.hidden=!viewing||!rows||!!fresh;
    keep.hidden=viewing||(!rows&&!saved);
    keep.textContent=saved?(rows&&!fresh?'Compare saved':'Saved run'):'Keep on device';
    footer.hidden=!keep.hidden;
    footer.textContent=viewing?'On this device only.':'Clears on close. Match records unchanged.';
    get('.hs-entry').hidden=summary;
    picture.hidden=note.hidden=summary;
    review.hidden=!summary;
    if(viewing)return showCard(rows,fresh);
    if(rows){
      const pair=previous&&!details;
      const again=button(test.key==='spot'?'Reverse sides & repeat ›':'Reverse order & repeat ›','again');
      caption.innerHTML=problem?'<h3>Your six visits</h3><p>'+problem+'</p>':pair?
        '<h3>Previous → Now</h3><p>'+retestCue(previous,rows,test)+'</p>':compare(rows,test);
      review.innerHTML=(pair?compareTable(previous,rows,'Previous',test):table(rows,test))+'<p>'+
        (pair?'You reversed the order. See if the pattern holds another day.':advice(rows))+'</p>'+
        (previous?'<div class="hs-actions">'+button(pair?'This run':'Compare runs','details')+again+'</div>':again);
      focus=control(previous?'details':'again');
    }else{
      const option=test.options[position];
      const label=test.key==='spot'&&position!==1?option+' of centre':option;

      caption.innerHTML='<h3>'+label+'<span>Visit '+(visit+1)+' / 6</span></h3><p>Aim all three at the large single 20.</p>';
      const fixed=fixedSetup(test.key,setup);
      if(test.key==='spot'){
        if(!picture.querySelector('[data-spot]'))picture.innerHTML=guide;
        picture.querySelectorAll('[data-spot]').forEach((g,i)=>g.classList.toggle('active',position===i));
        note.textContent=problem||(!visit&&previous?'Same spots in reverse. Compare here without saving.':
          !visit?'Start opposite the bull. Mark a small, equal step either side.':
          visit===3?'Step away, then return to this spot. Hold your finish.':
          'Step away. Settle at your '+option.toLowerCase()+' spot and hold your finish.');
      }else{
        picture.innerHTML=setupDiagram(test,position,leftHanded,setup);
        note.textContent=problem||setupCue(test.key,position,leftHanded);
      }
      if(!problem){
        const cue=document.createElement('span');
        cue.className='hs-fixed';cue.textContent='Keep '+fixed;note.appendChild(cue);
      }
      get('.hs-marks').innerHTML=[0,1,2].map(i=>'<span class="'+(i===marks.length?'next':'')+'">'+(marks[i]||'Dart '+(i+1))+'</span>').join('');
      keys.forEach((key,i)=>key.disabled=(i<4)===(marks.length===3));
      if(!focus||focus.disabled)focus=keys[marks.length===3?4:1];
    }
    focus.focus({preventScroll:true});
  }
  for(const type of ['pointerdown','pointerup','keydown','keyup'])modal.addEventListener(type,e=>{
    e.stopPropagation();
    if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();
    if(type!=='keydown'||viewing&&picker.hidden)return;
    const picking=!picker.hidden;
    if(e.key==='Backspace'){e.preventDefault();if(!e.repeat)picking?choose():undo.click();}
    const step=picking?{ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[e.key]:{ArrowLeft:-1,ArrowRight:1}[e.key];
    const group=picking?[...picker.querySelectorAll('button')]:keys.filter(k=>!k.disabled);
    if(step&&group.includes(e.target)){
      e.preventDefault();
      group[(group.indexOf(e.target)+step+group.length)%group.length].focus();
    }
  });
  const actions={reset:['Reset','Clear all?'],forget:['Forget','Forget run?'],replace:['Keep new','Replace?']};
  function clearPrompt(){
    if(confirming)control(confirming).textContent=actions[confirming][0];
    confirming='';
  }
  for(const key of Object.keys(actions))control(key).addEventListener('blur',clearPrompt);
  modal.addEventListener('cancel',e=>{
    if(!picker.hidden){e.preventDefault();choose();return;}
    if(!viewing)return;
    e.preventDefault();clearPrompt();viewing=false;problem='';render();
  });
  modal.addEventListener('click',e=>{
    e.stopPropagation();
    const btn=e.target.closest('button');
    if(!btn||btn.disabled||btn.hidden)return;
    const key=btn.dataset.hs;
    if(key==='close')return leave();
    if(key==='tests'){clearPrompt();choose();return;}
    if(key.startsWith('pick-')){chooser.hidden=false;activate(key.slice(5));modal.scrollTop=0;return render();}
    problem='';
    if(actions[key]&&confirming!==key){
      clearPrompt();confirming=key;btn.textContent=actions[key][1];return;
    }
    clearPrompt();
    if(key==='back'||(key==='keep'&&saved)){viewing=key==='keep';return render();}
    if(key==='keep'||key==='forget'||key==='replace')return manageCard(key);
    if(key==='details'){details=!details;return render();}
    if(key==='reset'||key==='again'){
      details=false;
      previous=key==='again'?session.read().rows:null;
      session.reset();sameRun=false;
    }
    else if(key==='undo')session.undo();
    else session.add([...beds,...test.feel][+key]);
    render(keys.includes(btn)||key==='undo'?btn:null);
  });
  function leave(){
    if(!modal.isConnected)return;
    modal.close();
    modal.remove();
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
  }
  modal.addEventListener('close',leave,{once:true});
  activate(startTest);
  document.body.append(modal);
  modal.showModal();
  if(startTest==='choose')choose(true);
  else render();
}
