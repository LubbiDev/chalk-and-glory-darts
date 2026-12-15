// One position per bit, one mask per visit. Stepping back keeps the marks
// in later visits so correcting an earlier throw never wipes those darts.
const darts=[1,2,3];
const hit=(marks,dart)=>Boolean(marks & 1<<(dart-1));
const hits=marks=>darts.filter(d=>hit(marks,d)).length;
const cue=[
  'Pick a small spot on the red treble. Find it again before each throw.',
  'Missed with the first dart? Take a breath and look back at your spot.',
  'If a dart blocks your view, pick a clear spot on the same red strip.',
  'Before dart three, settle your eyes on your spot again. Keep your usual pace.',
  'One last visit. After a hit or a miss, give the next dart the same attention.'
];

function recovery(visits){
  const missed=visits.filter(v=>!hit(v,1));
  if(!visits.some(Boolean))return 'No T20s this time. Reset before dart two and pick your spot again.';
  if(!missed.length){
    const follow=visits.filter(v=>v&6).length;
    return 'Five first-dart hits. '+(follow?'You hit T20 again in '+follow+' of 5 visits.':'The other ten darts missed T20.');
  }
  const recovered=missed.filter(Boolean).length;
  if(missed.length===1)return recovered?'You missed once with dart one and still found T20 that visit.':'The one time you missed with dart one, the next two also missed.';
  if(!recovered)return 'You missed with dart one in '+missed.length+' visits. Those visits ended without a T20.';
  return 'After a first-dart miss, you hit T20 later in '+recovered+' of '+missed.length+' visits.';
}

function chart(visits){
  const head=Array.from({length:5},(_,i)=>'<th scope="col">'+(i+1)+'</th>').join('');
  return '<table aria-label="T20 hits by dart and visit"><thead><tr><th scope="col">Visit</th>'+head+
    '<th scope="col">Hits</th></tr></thead><tbody>'+darts.map(d=>{
      const marks=visits.map(v=>hit(v,d));
      const cells=Array.from({length:5},(_,i)=>{
        const label=i>=visits.length?'Pending':marks[i]?'Hit':'Miss';
        return '<td aria-label="'+label+'"><i aria-hidden="true">'+(label==='Hit'?'✓':label==='Miss'?'–':'')+'</i></td>';
      });
      return '<tr><th scope="row">Dart '+d+'</th>'+cells.join('')+'<td>'+(visits.length?marks.filter(Boolean).length+' / '+visits.length:'—')+'</td></tr>';
    }).join('')+'</tbody></table>';
}

// An illustration of the target only. No contact positions are inferred.
const target='<svg class="tw-target" aria-hidden="true" viewBox="0 0 84 68" stroke="#e0d4bd" stroke-width="1.3">'+
  '<path fill="#e4cfa7" d="M0 0H84V68H0Z"/><path fill="#1b2021" d="M16 0H68L57 68H27Z"/>'+
  '<path fill="#006c4f" d="M0 34.7A135 135 0 0 1 84 34.7V45.3A125 125 0 0 0 0 45.3Z"/>'+
  '<path fill="#c93931" d="M20.9 29.7A135 135 0 0 1 63.1 29.7L61.6 39.5A125 125 0 0 0 22.4 39.5Z"/></svg>';

export function openTwenty(trigger){
  present(trigger);
}

export function showTwentyResult(trigger,rows,onAgain){
  if(!Array.isArray(rows)||rows.length!==5||![...rows].every(v=>Array.isArray(v)&&v.length===3&&[...v].every(b=>typeof b==='boolean')))return;
  present(trigger,rows,onAgain);
}

function present(trigger,rows,onAgain){
  const lab=!!rows,mode=lab?'Throw Lab':'Real board';
  const marks=lab?rows.map(([a,b,c])=>Number(a)+2*b+4*c):Array(5).fill(0);
  if(document.querySelector('dialog.tw-report[open]'))return;
  const modal=document.createElement('dialog');
  modal.id='twenty-report';
  modal.dataset.mode=lab?'lab':'real';
  modal.className='mc-report fb-report tw-report';
  modal.setAttribute('aria-label',mode+' · Treble 20');
  modal.innerHTML='<header><div>'+target+'<div><small>'+mode+' · 15 darts</small><h2>Treble 20</h2></div></div>'+
    '<button type="button" data-tw="close" aria-label="Close practice">Close ×</button></header>'+
    '<div class="mc-pages tw-body"><section class="mc-board">'+
      '<div aria-live="polite" aria-atomic="true"><h3></h3><p id="tw-instruction"></p></div>'+
      (lab?'':'<div class="tw-marks" role="group" aria-labelledby="tw-instruction">'+darts.map(d=>
        '<button type="button" data-tw="'+d+'" aria-label="Dart '+d+' hit T20">Dart '+d+'<b></b></button>'
      ).join('')+'</div>')+
      '<div class="tw-controls">'+(lab?'':'<button type="button" class="fb-link" data-tw="undo">Undo visit</button>')+
      '<button type="button" class="fb-start" data-tw="record"></button></div>'+
    '</section><section class="mc-legs"><h3>By dart<span></span></h3><div class="tw-chart"></div>'+
      '<p class="tw-cue"></p></section></div>'+
    '<footer>'+(lab?'':'Clears on close. ')+'Match records unchanged.</footer>';
  const get=s=>modal.querySelector(s);
  const pads=get('.tw-marks'),record=get('[data-tw="record"]'),undo=get('[data-tw="undo"]');
  let visit=lab?5:0;
  function select(){
    const n=hits(marks[visit]);
    for(const d of darts){
      const button=get('[data-tw="'+d+'"]'),yes=hit(marks[visit],d);
      button.setAttribute('aria-pressed',String(yes));
      button.querySelector('b').textContent=yes?'✓ Hit':'Miss';
    }
    record.textContent=(visit===4?'Finish':'Record')+' · '+n+(n===1?' hit':' hits')+' ›';
  }
  function render(){
    const complete=visit===5,visits=marks.slice(0,visit),total=visits.reduce((sum,v)=>sum+hits(v),0);
    get('.mc-board h3').textContent=complete?total+' / 15 on T20':'Visit '+(visit+1)+' of 5';
    get('#tw-instruction').textContent=complete?recovery(visits):'Aim all three darts at T20. Tap each dart that hit.';
    modal.classList.toggle('tw-complete',complete);
    if(!lab){pads.hidden=complete;undo.disabled=!visit;}
    if(complete)record.textContent=lab?(onAgain?'Try again ›':'Close'):'Repeat 5 visits ›';
    else select();
    get('.mc-legs span').textContent=visit&&!complete?total+' / '+(visit*3)+' on T20':'5 visits';
    get('.tw-chart').innerHTML=chart(visits);
    get('.tw-cue').textContent=complete?'Five throws per position is a small sample. If a dart blocks your view, pick a clear spot on the red.':cue[visit];
    (complete?record:pads.firstElementChild).focus({preventScroll:true});
  }
  for(const type of ['pointerdown','pointerup','keydown','keyup'])modal.addEventListener(type,e=>{
    e.stopPropagation();
    if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();
  });
  modal.addEventListener('click',e=>{
    e.stopPropagation();
    const key=e.target.closest('button')?.dataset.tw;
    if(key==='close')return modal.close();
    if(lab){if(key==='record')modal.close(onAgain?'again':'');return;}
    if(key==='undo'&&visit)visit--;
    else if(key==='record'){
      if(visit===5){marks.fill(0);visit=0;}
      else visit++;
    }else if(visit<5&&darts.includes(+key)){
      marks[visit]^=1<<(+key-1);
      select();return;
    }else return;
    render();
  });
  modal.addEventListener('close',()=>{
    modal.remove();
    if(modal.returnValue==='again'&&typeof onAgain==='function')onAgain();
    else if(trigger?.isConnected)trigger.focus({preventScroll:true});
  },{once:true});
  document.body.append(modal);
  modal.showModal();
  render();
}
