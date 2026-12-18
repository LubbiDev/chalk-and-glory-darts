import {average,percent} from '../game/scorecard.mjs?v=175';

// A hold is a leg won on your own throw. A break is one won
// when your opponent threw first. Do not present 0 / 0 as a failure.
const ratio=(a,b)=>b?a+' / '+b:'–';
export function compareSplits(s){
  if(!s)return '';
  const {starts,legs,holds,breaks:breakCount}=s,won=holds+breakCount;
  const line=(key,home,label,away)=>'<div class="mc-row" data-split="'+key+'"><strong>'+home+
    '</strong><span>'+label+'</span><strong>'+away+'</strong></div>';
  return line('nine',average(s.firstNinePoints,s.firstNineDarts),'First 9 avg',average(s.awayFirstNinePoints,s.awayFirstNineDarts))+
    line('chances',ratio(won,s.opportunities),'Visits converted',ratio(legs-won,s.awayOpportunities))+
    line('holds',ratio(holds,starts),'Holds',ratio(legs-starts-breakCount,legs-starts))+
    line('breaks',ratio(breakCount,legs-starts),'Breaks',ratio(starts-holds,starts));
}
export const explainSplits='<details class="mc-key"><summary>How to read these numbers</summary>'+
  '<p><b>First 9</b> shows the three-dart average over each complete opening nine. A leg with only six darts doesn’t count here.</p>'+
  '<p><b>Visits converted</b> counts legs won out of turns that began on a possible finish. It includes setups and busts. <b>Doubles</b> counts individual darts for the leg, including the bull.</p>'+
  '<p>You <b>hold</b> by winning when you threw first. You <b>break</b> by winning when your opponent threw first. A dash means no opportunity.</p></details>';

// The banner already names the winner. Here the two columns stay in
// throwing order (home, away) even on a loss. This view is read-only.
export function openScorecard(el,m,rival,trigger,rehearse,enhance){
  const {cards,score:state,sets,totals:b,completed,forTeam,teamDarts,conceded,awayDarts}=m.scorecard;
  const team=!!m.event?.partner,unit=sets?'Sets':'Legs';
  const scores=sets?state.sets:state.count;
  const modal=document.createElement('dialog');
  modal.className='mc-report';
  modal.setAttribute('aria-label','Match scorecard');
  const row=(label,home,away,lower=false)=>{
    const known=Number.isFinite(+home)&&Number.isFinite(+away);
    const pick=known&&+home!==+away?(+home>+away!==lower?1:2):0;
    return '<div class="mc-row" data-lead="'+pick+'"><strong>'+home+'</strong><span>'+label+'</span><strong>'+away+'</strong></div>';
  };
  const metric=(label,yes,all)=>'<div><b>'+percent(yes,all)+'</b><span>'+label+(all?' · '+yes+' / '+all:'')+'</span></div>';
  const results=cards.map(r=>{
    const n=sets?r.set+'·'+r.leg:r.leg;
    const split=r.box;
    const out=r.won?split.awayOut:split.out;
    return '<tr'+(sets&&r.endSet?' class="mc-set"':'')+'><th scope="row">'+n+'</th>'+
       '<td class="'+(r.won?'mc-theirs':'mc-ours')+'">'+(r.won?'Lost':'Won')+'</td>'+
       '<td>'+split.dartsThrown+'</td><td>'+average(split.totalScored,split.dartsThrown)+'</td>'+
       '<td>'+split.doubleHits+'/'+split.doubleAttempts+'</td>'+
       '<td>'+(out||'–')+'</td><td>'+((r.won?r.box.start-r.score:r.box.start-r.other)||'–')+'</td></tr>';
  }).join('');
  const scope=completed?'Full time':'In play';
  modal.innerHTML='<header><div><small></small><h2>Match scorecard</h2></div>'+
    '<button type="button" autofocus aria-label="Close scorecard">Close ×</button></header>'+
    '<div class="mc-pages">'+
    '<section class="mc-board"><div class="mc-names"><span>'+(team?'Your team':'You')+'</span><b>'+unit+'</b><span></span></div>'+
    '<div class="mc-numbers"><b>'+scores[0]+'</b><small>'+scope+'</small><b>'+scores[1]+'</b></div>'+
    row('3-dart average',average(forTeam,teamDarts),average(conceded,awayDarts))+
    row('Points scored',forTeam,conceded)+
    '<div class="mc-row"><strong>'+teamDarts+'</strong><span>Darts thrown</span><strong>'+awayDarts+'</strong></div>'+
    row('180s',b.maxima,b.awayMaxima)+row('Best out',b.out||'–',b.awayOut||'–')+
    compareSplits(b.splits)+(b.splits?explainSplits:'')+'</section>'+
    '<section class="mc-legs"><h3>Your numbers <span>'+cards.length+' legs</span></h3>'+
    '<div class="mc-calls">'+metric('Doubles',b.doubleHits,b.doubleAttempts)+
    metric('Chalk',b.chalkOk,b.chalkAttempts)+metric('Routes',b.auditGood,b.auditTotal)+'</div>'+
    '<table aria-label="Leg by leg"><thead><tr><th>'+(sets?'Set·Leg':'Leg')+'</th><th>Result</th><th>Darts</th><th>Avg</th><th>Dbl</th><th>Out</th><th>Left</th></tr></thead>'+
    '<tbody>'+results+'</tbody></table>'+
    '<p>Out is the winning visit. Left is what the losing '+(team?'team':'player')+' needed.'+
    (team?' Your darts, average and doubles exclude your teammates.':'')+'</p></section></div>'+
    '<footer><b>Last leg</b><span></span></footer>';
  modal.querySelector('header small').textContent=m.event?.title||'Match Night';
  modal.querySelector('.mc-names span:last-child').textContent=team?'Opposition':rival.short;
  const drills=document.createElement('nav');
  drills.className='mc-practice';
  drills.setAttribute('aria-label','Practise finishes from the match');
  for(const {box,set,leg} of cards){
    if(!rehearse||!box.finish)continue;
    const [rem,darts]=box.finish;
    const name=(sets?'Set '+set+' · ':'')+'Leg '+leg;
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label','Practise '+name+' · '+rem+' with '+darts+(darts===1?' dart':' darts'));
    button.innerHTML='<small>'+name+'</small><strong>'+rem+' left ›</strong>';
    button.onclick=()=>rehearse([{k:'finish',q:[rem,darts],source:name,fromCard:true}]);
    drills.append(button);
  }
  if(drills.childElementCount){
    const group=document.createElement('div');
    group.className='mc-routes';
    group.innerHTML='<h3>Practise a finish</h3>';
    group.append(drills);
    modal.querySelector('.mc-legs').append(group);
  }
  const note=el.querySelector('#levelup-msg')?.textContent;
  const footer=modal.querySelector('footer');
  if(note)footer.querySelector('span').textContent=note;
  else footer.remove();
  document.body.append(modal);
  modal.addEventListener('close',()=>{
    modal.remove();
    if(!modal.dataset.throwing&&trigger.isConnected)trigger.focus({preventScroll:true});
  },{once:true});
  modal.querySelector('button').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    const rect=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))modal.close();
  });
  enhance?.(modal);
  modal.showModal();
}
