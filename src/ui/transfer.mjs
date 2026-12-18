import {scoreEditor} from '../game/score-entry.mjs?v=183';
import {
  areas, practiceFor, stations, recallPhase, roundQuestions, stationQuestion, assess, recordAnswer, total
} from '../game/transfer.mjs?v=183';

const btn=(id,title,attrs='')=>`<button type="button" data-test="${id}" ${attrs}>${title}</button>`;
const main='class="sc-go"';
const headline=c=>{
  const next=recallPhase(c);
  if(c.answers.length)return 'Resume check · '+c.answers.length+'/6';
  if(!c.base)return 'Check six skills';
  if(next.ready)return next.label+' ›';
  return 'Last check · '+total(c.latest)+'/6';
};
const date=at=>new Date(at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const status=c=>{
  if(!c.base)return 'Start with six calls. Come back in a day, then a week, for different problems.';
  const p=recallPhase(c);
  if(c.answers.length&&p.ready&&!recallPhase(c,c.startedAt).ready)
    return 'Finish the extra check first. '+p.label+' is ready next.';
  if(p.key==='latest')return 'Recall checks complete. Try six new calls whenever you like.';
  return p.label+(p.ready?' is ready. The questions have changed.':' opens '+date(p.at)+'. Extra rounds keep your original result.');
};
const sets=c=>[c.base,c.tomorrow,c.week,c.latest];

export function createChecks({mastery,audio,report,guide}){
  const root=document.getElementById('skill-check');
  let c,index,q,ring,entry,beds,graded,last,stage,note;
  function frame(body,kind){
    root.dataset.screen=kind;
    root.innerHTML=`<header><small>Academy &nbsp; / &nbsp; ${index>=0?'Lesson check':'Six skills'}</small>${btn('close','Close ×')}</header>${body}`;
    if(!root.open)root.showModal();
    root.scrollTop=0;root.focus({preventScroll:true});
  }
  function progress(){
    const data=sets(c);
    return `<table><thead><tr><th>First calls</th><th>Start</th><th>Day</th><th>Week</th><th>Last</th></tr></thead>
      <tbody>${areas.map((skill,i)=>`<tr><th>${skill}</th>${data.map(r=>r?`<td class="${r.results[i]?'hit':'slip'}">${r.results[i]?'✓':'×'}</td>`:'<td>·</td>').join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><th>Score</th>${data.map(r=>`<td>${r?total(r)+'/6':'–'}</td>`).join('')}</tr></tfoot></table>`;
  }
  function dashboard(done=false){
    stage='overview';
    const scores=c.latest?.results||[];
    const weak=scores.indexOf(false);
    const heading=done?total(c.latest)+' out of 6':c.base?'Your scorecard':'Six at the oche';
    const p=recallPhase(c);
    const go=c.answers.length?'Resume '+(c.answers.length+1)+'/6':p.ready?p.label:'Extra check';
    const tips=done?weak<0?'Six clean calls. Try carrying that into a leg.':'Work on '+areas[weak].toLowerCase()+' next. Review the example and try a different one.':
      'Six questions, no hints or timer. Only your first answer counts. This will not change your level.';
    const trophy=done&&total(c.latest)===6?' <b>★ Without the crib sheet</b>':'';
    frame(`<div class="sc-grid">
      <section><h2>${heading}</h2><p>${tips}${trophy}</p>
        <p class="sc-dim">${status(c)}</p>
        <div class="sc-actions">${btn('begin',go+' ›',main)}${weak>=0?btn('review','Review '+areas[weak]):btn('close','Back')}</div>
      </section>${progress()}</div>`,'overview');
  }
  const score=scoreEditor();
  function next(){
    score.clear();
    q=index>=0?stationQuestion(stations[index],c.practice[index]):roundQuestions(c.rounds)[c.answers.length];
    ring='S';entry='';beds=[];last=false;graded=null;stage='active';note='';
    render();
  }
  function updateInput() {
    const label=root.querySelector('output');
    if(!label)return;
    const prefix=beds.length?beds.join(' → ')+' → ':'';
    const bull=ring==='25'||ring==='BULL';
    label.textContent=prefix+(q.type==='route'?ring:'')+(bull?'':entry||'＿');
    for(const b of root.querySelectorAll('[data-test^=ring]'))b.setAttribute('aria-pressed',String(b.dataset.test==='ring'+ring));
    root.querySelector('[data-status]').textContent=note;
  }
  function keyboard(){
    if(q.type==='choose')return `<div class="sc-yes">${q.options.map((label,i)=>btn('option'+i,label)).join('')}</div>`;
    const rings=q.type==='route'?`<div class="sc-ring">${['S','D','T','25','BULL'].map((r,i)=>btn('ring'+r,['Single','Double','Treble','25','Bull'][i])).join('')}</div>`:'';
    return `<output></output>${rings}
      <div class="sc-num">${[7,8,9,4,5,6,1,2,3,'⌫',0,'Call'].map(x=>btn(x,x,x==='Call'?main:x==='⌫'?'aria-label="Delete digit"':'')).join('')}</div>
      <div data-status role="status"></div>`;
  }
  function render(){
    const top=index>=0?'New problem':`Call ${c.answers.length+(graded?0:1)} of 6`;
    const caption=graded&&last?'Call 6 of 6':top;
    const marker=index<0?`<div class="sc-dots">${areas.map((_,i)=>{
      const r=last?last.results[i]:c.answers[i];
      return `<i class="${r==null?'':r?'hit':'slip'}">${r==null?i+1:r?'✓':'×'}</i>`;
    }).join('')}</div>`:'';
    const action=index>=0?'Try another':last?'See results':'Next call';
    const result=graded?`<div class="sc-grade" role="status">
      <h3 class="${graded.ok?'hit':'slip'}">${graded.ok?'Correct':'Check the slate'}</h3>
      <p>${graded.explain}</p>
      <div class="sc-actions">${btn('next',action+' ›',main)}${index>=0?btn('close','Back to lesson'):''}</div>
      </div>`:keyboard();
    const request=graded?'Your call was '+graded.called+'.':beds.length?'Choose your next bed. '+(q.left-beds.length)+' dart'+(q.left-beds.length===1?'':'s')+' left.':q.request;
    frame(`<div class="sc-grid">
      <section>${marker}<small>${caption} &nbsp; / &nbsp; ${q.title}</small>
      <h2>${q.text}</h2><p>${request}</p>
      ${q.type==='route'&&!graded?'<p class="sc-dim">Choose a ring and number, then Call each dart. Use 25 or Bull on their own.</p>':''}
      </section><section class="sc-pad">${result}</section>
      </div>`,'call');
    if(graded)root.querySelector('[data-test=next]').focus({preventScroll:true});
    else updateInput();
  }
  function submit(response) {
    const result=assess(q,response);
    if(!result)return;
    if(result.more){
      beds=response.slice();entry='';ring='S';note='';render();return;
    }
    const called=q.type==='choose'?q.options[response]:q.type==='route'?response.join(' → '):response;
    graded={...result,called};
    if(index>=0){
      c.stationResults[index]=result.ok;
      c.practice[index]++;
    }else{
      last=recordAnswer(c,result.ok);
      if(last)report({type:'academy',fresh:total(last),where:'academy'});
    }
    mastery.save();render();
  }
  function act(id){
    if(id==='close'){root.close();return;}
    if(stage==='overview'){
      if(id==='begin')next();
      if(id==='review'){
        const weak=c.latest.results.indexOf(false);
        const target=weak===0&&c.rounds%2===0?'LEVEL_1':practiceFor[weak];
        root.close();guide(target);
      }
      return;
    }
    if(graded){
      if(id==='next'){if(last)dashboard(true);else next();}
      return;
    }
    note='';
    if(q.type==='choose'){
      if(id.startsWith('option'))submit(Number(id.slice(-1)));
      return;
    }
    if(q.type==='number'&&(/^\d$/.test(id)||id==='⌫')){
      entry=score.edit(entry,id,q.from,q.darts);
      note=score.warning;
    }else if(id.startsWith('ring')&&q.type==='route'){
      ring=id.slice(4);if(ring==='25'||ring==='BULL')entry='';
    }else if(/^\d$/.test(id)){
      if(entry.length<2)entry=String(Number(entry+id));
      if(['25','BULL'].includes(ring))ring='S';
    }else if(id==='⌫'){entry=entry.slice(0,-1);}
    else if(id==='Call'){
      const bull=ring==='25'||ring==='BULL';
      if(q.type==='route'&&!bull&&!(+entry>=1&&+entry<=20))note='Enter 1 to 20, or choose 25 or Bull.';
      else if(!entry&&!bull)note='Enter a score first.';
      else if(q.type==='number'&&!score.ready(entry,q.from,q.darts))note=score.warning;
      else {submit(q.type==='route'?[...beds,ring+entry]:Number(entry));return;}
    }
    updateInput();
  }
  root.onclick=e=>{
    const b=e.target.closest('[data-test]');
    if(!b)return;
    if(e.detail&&b.closest('.sc-num,.sc-ring'))root.focus({preventScroll:true});
    act(b.dataset.test);
  };
  root.onkeydown=e=>{
    e.stopPropagation();
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Enter'&&e.repeat){e.preventDefault();return;}
    if(stage!=='active'||graded||q.type==='choose'||(e.key==='Enter'&&e.target.matches('button')))return;
    const sector=q.type==='route'&&/^[sdt]$/i.test(e.key);
    if(sector||/^\d$|^Backspace$|^Enter$/.test(e.key)){
      e.preventDefault();
      if(e.repeat)return;
      root.focus({preventScroll:true});
      act(e.key==='Backspace'?'⌫':e.key==='Enter'?'Call':sector?'ring'+e.key.toUpperCase():e.key);
    }
  };
  return {
    get open(){return root.open;},
    label:()=>headline(mastery.data.checks),
    openReview(id){
      c=mastery.data.checks;index=stations.indexOf(id);
      audio.playJukeboxCoinClack();
      if(index>=0)next();else dashboard();
    }
  };
}
