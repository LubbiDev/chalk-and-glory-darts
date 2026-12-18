import { playerKey } from '../game/config.mjs?v=175';
import { R_TREBLE_IN, R_TREBLE_OUT, R_DOUBLE_IN, R_DOUBLE_OUT } from '../engine.mjs?v=175';

// These are neighbouring wedges, never points or inferred impact positions.
const beds=['5 side','In 20','1 side','Elsewhere'];
const feel=['Steady','Had to rebalance'];
const spots=['Left','Centre','Right'];

// Out and back pairs visits 1 & 6, 2 & 5, 3 & 4. The second run swaps
// the sides. Handedness affects the starting order, never the board.
export function createHomeSpot(leftHanded=false){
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
      return JSON.stringify({time,reverse,visits:visits()});
    },
    reset(){
      if(log.length===24)reverse=!reverse;
      log.length=0;
    },
    read(){
      const visit=Math.floor(log.length/4),route=order();
      const rows=visit===6?spots.map((name,i)=>{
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
export function readLineCard(raw){
  if(typeof raw!=='string'||raw.length>200)return null;
  try{
    const {time,reverse,visits}=JSON.parse(raw);
    if(!Number.isSafeInteger(time)||time<0||time>8640000000000000||
      typeof reverse!=='boolean'||typeof visits!=='string'||!/^(?:[0-3]{3}[45]){6}$/.test(visits))return null;
    const run=createHomeSpot(reverse);
    for(const value of visits)run.add([...beds,...feel][+value]);
    return {time,reverse,visits,rows:run.read().rows};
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

function compareTable(then,now,source='Saved'){
  return '<table class="hs-compare" aria-label="'+source+' result followed by the current result"><thead><tr><th scope="col">Spot</th>'+
    '<th scope="col">In 20 / 6</th><th scope="col">Steady / 2</th></tr></thead><tbody>'+
    then.map((r,i)=>'<tr><th scope="row">'+r.name+'</th><td>'+r.counts[1]+' → '+now[i].counts[1]+
      '</td><td>'+r.steady+' → '+now[i].steady+'</td></tr>').join('')+'</tbody></table>';
}

// Compare wedge counts independently of how steady each visit felt.
export function retestCue(then,now){
  const leaders=rows=>{
    const n=Math.max(...rows.map(r=>r.counts[1]));
    return n?rows.filter(r=>r.counts[1]===n):[];
  };
  const before=leaders(then),after=leaders(now);
  if(!before.length&&!after.length)return 'Neither run found 20. How steady did each spot feel?';
  if(before.length===1&&after.length===1&&before[0].name===after[0].name){
    const steady=before[0].steady+after[0].steady;
    return before[0].name+' had the most in 20 both times. '+
      (steady===4?'You felt steady on all four visits there.':'You felt steady on '+steady+' of 4 visits there.');
  }
  const describe=top=>{
    if(!top.length)return 'No darts in 20';
    if(top.length===3)return 'All three spots tied on 20s';
    if(top.length===2)return top[0].name+' and '+top[1].name+' tied for most in 20';
    return top[0].name+' had the most in 20';
  };
  const first=describe(before),last=describe(after);
  return first===last?first+' both times.':first+' before. '+last+' this time.';
}

function compare(rows){
  const total=i=>rows.reduce((n,row)=>n+row.counts[i],0);
  const five=total(0),one=total(2);
  const pattern=five+one?'You logged '+five+' on the 5 side and '+one+' on the 1 side.':
    total(3)?'No darts in 5 or 1. “Elsewhere” gives no direction.':'All 18 darts landed in the 20 wedge.';
  const steady=rows.reduce((n,row)=>n+row.steady,0);
  const balance=steady===6?'You felt steady every visit.':steady?'You felt steady on '+steady+' of 6 visits.':'You reported rebalancing every visit.';
  const gap=r=>Math.abs(r.twenties[0]-r.twenties[1]);
  const swing=rows.reduce((a,b)=>gap(b)>gap(a)?b:a);
  const place=swing.name==='Centre'?'centre':'the '+swing.name.toLowerCase();
  const change=gap(swing)?'From '+place+', '+swing.twenties[0]+' of 3 landed in 20, then '+swing.twenties[1]+' of 3.':
    'At each spot, both visits had the same number in 20.';
  return '<h3>Your six visits</h3><p>'+pattern+' '+balance+'</p><p>'+change+'</p>';
}

function table(rows){
  return '<table aria-label="Recorded directions and steadiness by spot"><thead><tr><th scope="col">Spot</th>'+
    ['5','20','1','Other','20s by visit','Steady'].map(label=>'<th scope="col">'+label+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+r.name+'</th>'+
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

export function openHomeSpot({trigger,leftHanded=false}={}){
  if(document.querySelector('#home-spot[open]'))return;
  const storageKey=playerKey('line_card_v1.'+(leftHanded?'left':'right'));
  let saved=null;
  try{saved=readLineCard(localStorage.getItem(storageKey));}catch{/* Optional device storage. */}
  const modal=document.createElement('dialog'),session=createHomeSpot(saved?!saved.reverse:leftHanded);
  modal.id='home-spot';
  modal.className='mc-report fb-report home-spot';
  modal.setAttribute('aria-labelledby','hs-title');
  const button=(label,key)=>'<button type="button" data-hs="'+key+'">'+label+'</button>';
  modal.innerHTML='<header><div><small>Real board · 18 darts</small><h2 id="hs-title">Find your line</h2></div>'+button('Close ×','close')+'</header>'+
    '<div class="hs-pages"><section class="hs-place"><div aria-live="polite" aria-atomic="true"></div>'+guide+'<p></p></section>'+
    '<section class="hs-entry"><h3>Where did they land?</h3>'+
      '<p>Tap once per dart. Count any ring in 5, 20 or 1. Use Elsewhere for all other darts.</p>'+
      '<div class="hs-marks" aria-live="polite" aria-atomic="true"></div>'+
      '<div class="hs-dir" role="group" aria-label="Record a dart">'+beds.map((b,i)=>button(b,i)).join('')+'</div>'+
      '<div class="hs-feel" role="group" aria-label="How did this visit feel?">'+
        '<b>How did it feel?</b>'+feel.map((b,i)=>button(b,i+4)).join('')+'</div></section>'+
    '<section class="hs-review" hidden></section></div>'+
    '<footer>'+button('Undo','undo')+button('Forget','forget')+'<span role="status"></span>'+
      button('Keep on device','keep')+button('Keep new','replace')+button('Reset','reset')+'</footer>';
  const get=s=>modal.querySelector(s),control=k=>get('[data-hs="'+k+'"]');
  const keys=[...beds,...feel].map((_,i)=>control(i));
  const caption=get('.hs-place div'),picture=get('.hs-place svg'),note=get('.hs-place p');
  const review=get('.hs-review'),undo=control('undo'),reset=control('reset');

  const keep=control('keep'),replace=control('replace'),forget=control('forget'),footer=get('footer span');
  let viewing=false,sameRun=false,confirming='',problem='';
  // Repeat compares the last two runs in this dialog, independently of Keep.
  let previous=null,details=false;
  function manageCard(key){
    try{
      // Protect an intervening save from a different tab.
      const existing=readLineCard(localStorage.getItem(storageKey));
      if(JSON.stringify(existing)!==JSON.stringify(saved)){
        saved=existing;sameRun=false;viewing=false;problem='Saved run changed. Check again.';
      }else if(key==='forget'){
        localStorage.removeItem(storageKey);
        saved=null;sameRun=false;viewing=false;
      }else{
        const data=session.card();
        if(!data)return;
        localStorage.setItem(storageKey,data);
        saved=readLineCard(data);viewing=true;sameRun=true;
      }
    }catch{problem='Device storage unavailable.';}
    render();
  }
  function showCard(rows,fresh){
    const date=new Date(saved.time).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
    const both=rows&&!fresh;
    const order=session.rightFirst()===saved.reverse?'Same order.':'Sides reversed.';
    caption.innerHTML=both&&sameRun?
      '<h3>Saved → Edited</h3><p>One run, two versions. Choose Keep new to save your correction.</p>':both?
      '<h3>Saved → Now</h3><p>Saved on '+date+'. '+order+'</p><p>'+retestCue(saved.rows,rows)+'</p>':
      '<h3>Kept on this device</h3><p>'+date+' · Centre, then '+(saved.reverse?'right':'left')+'.</p><p>'+
      'Next time, start at centre and try the other side first. We’ll set the order for you.</p>';
    review.innerHTML=(both?compareTable(saved.rows,rows):table(saved.rows))+'<p>'+
      (problem||(both?(sameRun?'The edited result is on the right.':'Check for a pattern over several days.'):lineCue(saved.rows)))+'</p>'+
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
    picture.toggleAttribute('hidden',summary);
    note.hidden=summary;
    review.hidden=!summary;
    if(viewing)return showCard(rows,fresh);
    if(rows){
      const pair=previous&&!details;
      const again=button('Reverse sides & repeat ›','again');
      caption.innerHTML=problem?'<h3>Your six visits</h3><p>'+problem+'</p>':pair?
        '<h3>Previous → Now</h3><p>'+retestCue(previous,rows)+'</p>':compare(rows);
      review.innerHTML=(pair?compareTable(previous,rows,'Previous'):table(rows))+'<p>'+
        (pair?'You tried the sides in reverse. See if the pattern holds another day.':lineCue(rows))+'</p>'+
        (previous?'<div class="hs-actions">'+button(pair?'This run':'Compare runs','details')+again+'</div>':again);
      focus=control(previous?'details':'again');
    }else{
      const where=position===1?'Centre':spots[position]+' of centre';
      caption.innerHTML='<h3>'+where+'<span>Visit '+(visit+1)+' / 6</span></h3><p>Aim all three at the large single 20.</p>';
      picture.querySelectorAll('[data-spot]').forEach((g,i)=>g.classList.toggle('active',position===i));
      note.textContent=problem||(!visit&&previous?'Use the same spots and foot angle. We’ll swap the order and compare here. No save needed.':
        !visit?'Start opposite the bull. Pick a spot the same small distance either side. Choose a comfortable foot angle.':
        visit===3?'Step away, then return to this spot. Let your hand finish towards the 20. Can you hold your balance?':
        'Step away. Settle at your '+spots[position].toLowerCase()+' spot with the same foot angle. Can you hold your finish?');
      get('.hs-marks').innerHTML=[0,1,2].map(i=>'<span class="'+(i===marks.length?'next':'')+'">'+(marks[i]||'Dart '+(i+1))+'</span>').join('');
      keys.forEach((key,i)=>key.disabled=(i<4)===(marks.length===3));
      if(!focus||focus.disabled)focus=keys[marks.length===3?4:1];
    }
    focus.focus({preventScroll:true});
  }
  for(const type of ['pointerdown','pointerup','keydown','keyup'])modal.addEventListener(type,e=>{
    e.stopPropagation();
    if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();
    if(type!=='keydown'||viewing)return;
    if(e.key==='Backspace'){e.preventDefault();if(!e.repeat)undo.click();}
    const step={ArrowLeft:-1,ArrowRight:1}[e.key];
    if(step&&keys.includes(e.target)){
      e.preventDefault();
      const group=keys.filter(k=>!k.disabled);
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
    if(!viewing)return;
    e.preventDefault();clearPrompt();viewing=false;problem='';render();
  });
  modal.addEventListener('click',e=>{
    e.stopPropagation();
    const btn=e.target.closest('button');
    if(!btn||btn.disabled||btn.hidden)return;
    const key=btn.dataset.hs;
    if(key==='close')return modal.close();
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
    else session.add([...beds,...feel][+key]);
    render(keys.includes(btn)||key==='undo'?btn:null);
  });
  modal.addEventListener('close',()=>{
    modal.remove();
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
  },{once:true});
  document.body.append(modal);
  modal.showModal();
  render();
}
