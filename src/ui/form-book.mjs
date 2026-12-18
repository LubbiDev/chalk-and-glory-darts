import {R_BOARD_EDGE,bedValue} from '../engine.mjs?v=176';
import {markDetail} from './optic.mjs?v=176';
import {average} from '../game/scorecard.mjs?v=176';
import {openTwenty} from './twenty.mjs?v=176';
import {formBook,groupShots,forLeg,doubleBed,twentyReport,twentyVisits} from '../game/form-book.mjs?v=176';
import {legSplits} from '../game/splits.mjs?v=176';
import {placement} from '../game/placement.mjs?v=176';
import {practicePosition} from '../game/lie.mjs?v=176';
import {wireReview} from '../game/review.mjs?v=176';
import {canFinish,exampleOut} from '../game/academy.mjs?v=176';
import {openScorecard,compareSplits,explainSplits} from './scorecard.mjs?v=176';

const pct=(h,a)=>a?Math.round(h/a*100)+'%':'–';
const ratio=(h,a)=>a?h+' / '+a:'–';
const count=(n,word)=>n+' '+word+(n===1?'':'s');
const safe=bed=>typeof bed==='string'&&/^(?:MISS|BULL|25|[SDT]([1-9]|1[0-9]|20))$/.test(bed)?bed:'–';
const mm=x=>(x>0&&x<.05?'<0.1':x.toFixed(1))+' mm';
const attempts=(h,a)=>a?h+' from '+a:'No attempts';
const action=(id,label,active=false)=>'<button type="button" data-fb="'+id+'" aria-pressed="'+active+'">'+label+'</button>';
const row=(left,key,right)=>'<div class="mc-row"><strong>'+left+'</strong><span>'+key+'</span><strong>'+right+'</strong></div>';
const key=(label,value)=>'<div><small>'+label+'</small><b>'+value+'</b></div>';
const endOf=s=>s.won?'Game shot':s.bust?'Bust · '+s.after+' left':s.after+' left';
const firstInVisit=s=>!s.opening&&canFinish(s.from,s.left);
const metric=(label,num,den)=>'<div class="fb-stat"><span>'+label+'</span><b>'+ratio(num,den)+'</b></div>';

function lastVisit(m){
  const final=m.review.at(-1);
  return m.review.slice(-(4-final.left));
}
function turnReport(m,rival){
  const won=m.playerScore===0,s=legSplits(m,won),last=lastVisit(m),end=last.at(-1);
  const start=last[0].from,tally=m.rivalRows.at(-1);
  const dropped=last.filter(forLeg).length;
  const drill=last.find(firstInVisit);
  const waiting=Number.isInteger(end.rival)&&end.rival>=2&&!end.rivalOutside&&canFinish(end.rival,3);
  const winner=won?'You':rival;
  const out=won?m.playerRows.at(-1).scored:tally.scored;
  const answer=Number.isInteger(out)?winner+' took out '+out+'.':'';
  const summary=won?
    (waiting?rival+' could finish from '+end.rival+'. ':'')+answer:
    (dropped?'You had '+count(dropped,'dart')+' for the leg. ':drill?'You had a finish on '+drill.from+'. ':'')+answer;
  const lead=won?'Game shot':dropped?'A chance gone':drill?'The last chance':'The last visit';
  const lens=end.won?'Hit '+safe(end.hit):end.bust?'Back to '+end.after:end.after+' left';
  const contact=placement(end),edge=contact&&!end.won&&wireReview(end);
  const arrow=last.map((d,i)=>'<div class="fb-step"><small>Dart '+(d.ordinal||i+1)+'</small><b>'+
    (d.aim!==d.hit?safe(d.aim)+' <i>→</i> ':'')+safe(d.hit)+'</b><span>'+endOf(d)+'</span></div>').join('');
  return '<section class="mc-board"><div class="mc-names"><span>You</span><b>'+m.startScore+'</b><span>'+rival+'</span></div>'+
    '<div class="mc-numbers"><b>'+m.playerScore+'</b><small>Left</small><b>'+m.rivalScore+'</b></div>'+
    row(average(m.totalScored,m.dartsThrown),'3-dart avg',average(m.rivalRows[0].rem-m.rivalScore,m.awayDarts))+
    row(m.dartsThrown,'Darts thrown',m.awayDarts)+
    compareSplits(s)+(s?explainSplits:'')+
    '</section><section class="mc-legs"><h3>'+lead+'<span>'+lens+'</span></h3>'+
    '<p class="fb-lead">'+summary+'</p>'+
    '<div class="fb-tape"><div class="fb-tape-key"><span>Your last visit</span><span>'+start+' left</span></div>'+arrow+'</div>'+
    (edge&&edge.other===end.aim&&edge.mm<2.5?'<p>That last dart was '+edge.gap+' the wrong side of the wire for '+safe(end.aim)+'.</p>':'')+
    '<div class="fb-totals">'+metric('Darts for the leg',m.doubleHits,m.doubleAttempts)+
    metric('Routes',m.auditGood,m.auditTotal)+metric('First calls',m.chalkOk,m.chalkAttempts)+'</div>'+
    '<div data-fb-drill></div></section>';
}

function plot(points,chosen){
  const extent=points.reduce((a,p)=>Math.max(a,p.mm),0);
  const step=[2,5,10,15,20,25,40,50].find(n=>n*3>extent+.25)||50;
  const scale=121/(3*step);
  const pos=p=>[175+p.dx*scale,149-p.dy*scale].map(n=>+n.toFixed(3));
  const [x,y]=pos(chosen);
  // The circles are a linear millimetre scale centred on each chosen
  // mark. They are deliberately not the wire rings of a dartboard.
  return '<svg viewBox="0 0 350 300" role="img" aria-label="Offset of '+count(points.length,'dart')+' from aim. Up and right as you face the board.">' +
   '<g fill="none" stroke="#ffeab7" stroke-opacity=".29"><path d="M31 149H319M175 13V285" stroke-dasharray="3 4"/>'+
   [1,2,3].map((i)=>'<circle cx="175" cy="149" r="'+(121*i/3)+'"/>'+
      '<text x="'+(182+121*i/3)+'" y="142" fill="#d7e4da" stroke="none">'+i*step+(i===3?' mm':'')+'</text>').join('')+
   '<path d="M175 149L'+x+' '+y+'" stroke="#f9c468" stroke-opacity="1" stroke-width="2"/>'+
   '<path d="M166 149H184M175 140V158" stroke="#fff9e9" stroke-opacity="1" stroke-width="1.8"/></g>'+
   points.map((p,i)=>{
     const [u,v]=pos(p);
     return '<g data-dot="'+i+'" transform="translate('+u+' '+v+')"><circle r="10" fill="transparent"/>'+
       (p.hit?'<circle r="4.8" fill="#7df7ce" stroke="#153b35" stroke-width="1.5"/>':
         '<path d="m0 -6 6 6 -6 6 -6 -6Z" stroke="#260f15" stroke-width="1.2" fill="#ff927e"/>')+'</g>';
   }).join('')+
   '<circle cx="'+x+'" cy="'+y+'" r="9" fill="none" stroke="#ffdc89" stroke-width="2.3" pointer-events="none"/>'+
   '<text x="175" y="15" text-anchor="middle">HIGH</text><text x="175" y="298" text-anchor="middle">LOW</text></svg>';
}

function insight(points,selected){
  const s=selected.shot;
  const wire=!selected.hit&&wireReview(s);
  const neighbour=points.filter(p=>p!==selected&&p.shot.aim===s.aim&&p.shot.hit===s.hit)
    .sort((a,b)=>Math.abs(b.mm-selected.mm)-Math.abs(a.mm-selected.mm))[0];
  if(!selected.hit&&neighbour&&Math.abs(neighbour.mm-selected.mm)>3)
    return 'Dart '+neighbour.shot.ordinal+' was also aimed at '+safe(s.aim)+' and hit '+safe(s.hit)+', '+mm(neighbour.mm)+' from its mark.';
  const inside=forLeg(s)&&!s.won&&!s.bust&&s.hit==='S'+s.from/2;
  if(inside&&canFinish(s.after,1)){
    const gap=wire&&wire.other===s.aim?wire.gap+' inside ':'Inside ';
    return gap+s.aim+'. '+safe(s.hit)+' leaves '+s.after+' for '+doubleBed(s.after/2)+'.'+
      (s.left===1?' You need another visit.':'');
  }
  if(wire&&wire.other===s.aim&&wire.mm<4)
    return 'Just '+wire.gap+' across the wire from '+safe(s.aim)+'. The cross shows your aim. The circle marks the dart.';
  if(s.opening)return s.from===s.after?'A double or bull opens the scoring.':'That double opened the scoring.';
  if(s.execution?.centreBed===s.aim&&!selected.hit)return 'Your release was on the chosen bed. Spread carried this dart out.';
  if(!selected.hit&&s.won)return 'The dart won the leg on a different bed. It counts on the scorecard.';
  return 'The cross is the point you chose. Each dot shows where a dart finished relative to its own mark.';
}

function aimPane(m,view){
  const {points,median,hits,lastFinish,firstMiss}=groupShots(m.review,view.filter);
  const filters='<div class="fb-filter" role="group" aria-label="Darts shown">'+
    action('all','All',view.filter==='all')+action('trebles','At trebles',view.filter==='trebles')+
    action('finishes','For the leg',view.filter==='finishes')+'</div>';
  if(!points.length){
    const msg=view.filter==='all'?'This leg has no measured releases. Try Oche or a timed throw to record the point you aimed for and where each dart landed.':
      view.filter==='trebles'?'No measured throws at a treble.':'No measured attempts at a winning double or bull.';
    return '<section class="fb-empty">'+filters+'<h3>No darts here</h3><p>'+msg+'</p></section>';
  }
  const chosen=points.find(p=>p.shot.ordinal===view.chosen)||(m.example&&view.filter!=='finishes'&&firstMiss)||lastFinish||firstMiss||points[0];
  const s=chosen.shot;
  view.chosen=s.ordinal;
  const tiles=points.map((p,i)=>'<button type="button" data-dot="'+i+'" aria-label="Dart '+p.shot.ordinal+
    ', aimed at '+safe(p.shot.aim)+', hit '+safe(p.shot.hit)+'" aria-pressed="'+(chosen===p)+'">'+
    '<small>'+p.shot.ordinal+'</small><b class="'+(p.hit?'on':'off')+'">'+safe(p.shot.hit)+'</b></button>').join('');
  const offset=(d,a,b)=>Math.abs(d)<.05?'':mm(Math.abs(d))+' '+(d>0?a:b);
  const where=[offset(chosen.dx,'right','left'),offset(chosen.dy,'high','low')].filter(Boolean).join(' · ');
  return '<div class="fb-plot">'+filters+plot(points,chosen)+
      '<div class="fb-legend"><span>+ Aim</span><span class="on">● Bed hit</span><span class="off">◆ Bed missed</span></div>'+
      '<div class="fb-pair">'+key('Median distance',mm(median))+key('Bed hit',ratio(hits,points.length))+'</div></div>'+
    '<section class="mc-legs fb-focus"><div class="fb-kicker">Select a dart · '+points.length+' measured</div>'+
      '<div class="fb-rail" role="group" aria-label="Select a dart">'+tiles+'</div>'+
      '<div aria-live="polite" aria-atomic="true"><h3>Dart '+s.ordinal+'<span>'+s.from+' to go · '+count(s.left,'dart')+'</span></h3>'+
        '<div class="fb-finish">'+key('Aimed for',safe(s.aim))+'<i>→</i>'+key('Hit',safe(s.hit))+key('From aim',mm(chosen.mm))+'</div>'+
        '<div class="fb-vector">'+(where||'On the mark')+'</div>'+
        '<div class="fb-beside"><canvas width="360" height="244" role="img" aria-label="Board close-up. Cross at the aim point. Circle on the landing."></canvas>'+
          '<p class="fb-lead">'+insight(points,chosen)+'</p></div></div>'+
      '<div data-fb-drill></div>'+
      '<details class="mc-key"><summary>What the circles mean</summary>'+
        '<p>Every dart starts at its own aim point. The cross lines them up. The rings measure distance in millimetres, viewed from the oche. They change scale with the group.</p>'+
        '<p>Median is the middle distance after sorting the measured throws, halfway between the middle two for an even count. Hit means you landed in the bed you chose.</p>'+
        '<p>Only measured throws in this leg count. For the leg includes attempts at the winning double or bull.</p></details></section>';
}

function formPane(book,view,entry){
  const form=formBook(book),{beds,attempts:n,hits:h,legs,recent,earlier,lucky}=form;
  const info='<details class="mc-key"><summary>Which darts count?</summary>'+
    '<p>The last 24 completed, full-length singles legs of 301 or 501 on Oche or timed controls. It includes losses and legs without a shot at a double.</p>'+
    '<p>You must aim for the double or bull to win the leg. Doubles to start, setup shots and accidental finishes stay out. Practice and Instant throws don’t change this record.</p>'+
    (lucky?'<p>'+count(lucky,'finish'+(lucky===1?'':'e'))+' on a different aim still counted on the scorecard.</p>':'')+'</details>';
  if(!n)return '<section class="mc-board"><h3>My doubles</h3><div class="fb-pair">'+key('Legs recorded',legs)+key('Attempts',0)+'</div>'+
    '<p class="fb-lead">'+(legs?'You’ve recorded '+count(legs,'leg')+' without aiming a dart at a winning double or bull. The next attempt will appear here.':
      'Complete a full singles leg of 301 or 501 on Oche, 2-beat or 3-beat. Losses count too. Only darts aimed at the winning double or bull go into your hit rate.')+'</p>'+
    (entry?.instant?'<p>You’re on Instant. Switch to a timed throw to start a record.</p><button type="button" class="fb-start" data-fb="controls">Choose controls ›</button>':
      entry?'<button type="button" class="fb-start" data-fb="play">Play 301 · Match Night ›</button>':'')+info+
    '</section><section class="mc-legs"><h3>Try tops</h3><p class="fb-lead">One dart for 40. Double 20 wins it. Practice leaves your figures untouched.</p>'+
    '<div data-fb-drill></div>'+(entry?'<button type="button" data-fb="sample" class="fb-link">Explore an example leg ›</button>':'')+'</section>';
  const bed=beds.find(b=>b.n===view.bed)||beds[0];
  view.bed=bed.n;
  const lines=beds.map(b=>'<button type="button" data-bed="'+b.n+'" aria-pressed="'+(bed===b)+'">'+
    '<b>'+doubleBed(b.n)+'</b><span>'+ratio(b.h,b.a)+'</span><i><s style="width:'+pct(b.h,b.a)+'"></s></i>'+
    '<strong>'+pct(b.h,b.a)+'</strong></button>').join('');
  const time=period=>period.legs?key(count(period.legs,'leg'),ratio(period.hits,period.attempts)):'';
  return '<section class="mc-board"><h3>My doubles<span>'+count(legs,'leg')+'</span></h3>'+
    '<div class="fb-pair">'+key('Hits / attempts',ratio(h,n))+key('Hit rate',pct(h,n))+'</div>'+
    '<div class="fb-kicker">'+count(beds.length,'bed')+' · Select to compare <span class="fb-overflow" hidden> · Scroll ↕</span></div><div class="fb-beds" role="group" aria-label="Finishing doubles">'+lines+'</div>'+info+'</section>'+
    '<section class="mc-legs"><div aria-live="polite"><h3>'+doubleBed(bed.n)+'<span>'+count(bed.a,'attempt')+' for the leg</span></h3>'+
    '<div class="fb-context"><div>Rival on a finish<b>'+attempts(bed.t,bed.p)+'</b></div>'+
    '<div>Rival out of range<b>'+attempts(bed.h-bed.t,bed.a-bed.p)+'</b></div></div>'+
    '<p>On a finish means they could win on their next visit. A few darts can swing these numbers.</p></div>'+
    '<div data-fb-drill></div><h3 class="fb-trend">All doubles<span>Hits / attempts</span></h3>'+
    '<div class="fb-pair">'+time(recent).replace('<small>','<small>Latest ')+time(earlier).replace('<small>','<small>Previous ')+'</div>'+
    '<p>'+(earlier.legs?'Different targets and opponents can change the picture.':'After six legs, you’ll see the previous legs alongside your latest six.')+'</p></section>';
}

function scoringPane(book,m){
  const demo=m?.example;
  const s=demo?twentyReport([{twenties:twentyVisits(m.review),darts:m.dartsThrown}]):formBook(book).twenties;
  const {legs,visits:n,order,all,hits,misses,single,five,one,other,recovered,firstMiss}=s;
  const source=demo?'Worked example':count(legs,'leg')+' recorded';
  const score=order.map((h,i)=>'<div class="fb-slot"><strong>Dart '+(i+1)+'</strong>'+
    '<i><s style="width:'+(n?pct(h,n):'0%')+'"></s></i><b>'+ratio(h,n)+'</b><span>'+pct(h,n)+'</span></div>').join('');
  const choose='<details class="mc-key"><summary>Which visits count?</summary>'+
    '<p>All three darts must be aimed at treble 20. A turn where you switch to 19 or try a finish is a different test.</p>'+
    (demo?'<p>These are the first three visits of this example leg. The numbers are separate from your record.</p>':
      '<p>Up to 24 complete singles legs of 301 or 501 played on Oche or timed controls. Older saves without a target record and legs using Instant stay out.</p>')+
    '<p>One visit adds one attempt to each row. A few darts can change the percentages quickly.</p></details>';
  const practice='<section class="mc-legs"><h3>Three at the red<span>5 visits</span></h3>'+
    '<p class="fb-lead">Throw three darts at treble 20. Repeat for five visits. Check how often each dart found the treble.</p>'+
    '<div class="fb-work"><button type="button" data-fb="virtual">Throw 15 · Throw Lab ›</button>'+
    '<button type="button" data-fb="physical">Mark 15 · Real board ›</button></div>'+
    '<p>Both are practice. Your match record stays as it is.</p>'+
    '<div class="fb-tactic"><strong>When the first dart blocks the red</strong>'+
      '<p>Look for a clear patch of red either side of the flight. In a match you can switch to 19. This exercise asks you to stay on 20.</p></div></section>';
  if(!n)return '<section class="mc-board"><h3>Treble 20<span>'+source+'</span></h3>'+
    '<div class="fb-pair">'+key('Three at T20','0 visits')+key('Hit rate','–')+'</div>'+
    '<p class="fb-lead">'+(legs?'No visits yet with all three darts aimed at treble 20.':
      'Play a full 301 or 501 singles leg with timed or Oche controls. Each visit aiming all three darts at T20 adds one attempt to each dart position.')+
    '</p><p>This view compares the first, second and third dart across those visits.</p>'+choose+
    (m?'':'<button type="button" data-fb="example-t20" class="fb-link">See a worked example ›</button>')+'</section>'+practice;
  return '<section class="mc-board"><h3>Treble 20<span>'+source+'</span></h3>'+
    '<div class="fb-pair">'+key('T20 hits',ratio(hits,n*3))+key('All three hit',ratio(all,n))+'</div>'+
    '<div class="fb-kicker">'+count(n,'visit')+' · All three aimed at T20</div><div class="fb-order">'+score+'</div>'+
    '<p class="fb-lead">'+(firstMiss?'After missing with dart one, you hit T20 later in '+recovered+' of '+count(firstMiss,'visit')+'.':
      'The first dart found the treble every time in this sample.')+'</p>'+
    (misses?'<div class="fb-misses">'+[['Single 20',single],['5 wedge',five],['1 wedge',one],['Elsewhere',other]].map(([label,value])=>key(label,value)).join('')+'</div>':'')+
    choose+'</section>'+practice;
}

function shotFor(page,m,view){
  if(!m?.review?.length)return;
  if(page==='aim')return m.review.find(d=>d.ordinal===view.chosen);
  if(page==='leg')return lastVisit(m).find(firstInVisit);
}
function drillFor(page,m,view){
  if(page==='twenty')return null;
  if(page==='form')return [2*(view.bed||20),1];
  const shot=shotFor(page,m,view);
  return shot&&firstInVisit(shot)?[shot.from,shot.left]:null;
}

// Keep a player's legal first choice and actual mark, even if there is
// another textbook route. A dead end gets a playable example instead.
export function revisit(shots,shot,q){
  const basic={q,route:exampleOut(...q)};
  if(!shot)return basic;
  const [from,left]=q,choice=safe(shot.aim);
  const visit=practicePosition(shots,shots.indexOf(shot));
  if(choice!=='–'&&choice!=='MISS'){
    const rem=from-bedValue(choice);
    if(rem===0&&(choice[0]==='D'||choice==='BULL')||canFinish(rem,left-1)){
      const route=rem?[choice,...exampleOut(rem,left-1)]:[choice];
      return {q,route,...visit,firstMark:placement(shot)?.aim};
    }
  }
  return {...basic,...visit};
}

// One dialog owns the match, last leg and rolling record. The other
// panes are rendered only on demand. Returning from a drill restores
// the same filter, dart and scroll position.
export function openForm(options){
  const {el,m,rival,trigger,origin,book,rehearse,throwVisit,sample}=options;
  const hasLeg=!!(m?.review?.length&&m.playerRows?.length&&m.rivalRows?.length&&!m.event?.partner&&!m.event?.other&&!m.festival&&!m.event?.special);
  const view=options.view||{filter:'all'};
  let page=options.page;
  const title=document.createElement('span');
  title.textContent=rival?.short||'Rival';
  function decorate(modal){
    modal.classList.add('fb-report');
    const header=modal.querySelector('header');
    const match=modal.querySelector('.mc-pages');
    const footer=modal.querySelector('footer');
    const tabs=document.createElement('nav'),pane=document.createElement('div');
    tabs.className='fb-tabs';tabs.setAttribute('aria-label','Analysis');
    pane.className='mc-pages fb-pane';
    const items=[...(match?[['match','Match']]:[]),...(hasLeg?[['leg',match?'Last leg':'Leg'],['aim','Aim map']]:[]),
      ...(book&&!m?.example?[['form',hasLeg?'Doubles':'My doubles']]:[]),['twenty',hasLeg?'T20':'Treble 20']];
    if(!items.some(([id])=>id===page))page=items[0][0];
    if(items.length>1){
      for(const [id,label] of items){
        const button=document.createElement('button');
        button.type='button';button.dataset.page=id;button.textContent=label;
        button.onclick=()=>{page=id;render();modal.scrollTop=0;};
        tabs.append(button);
      }
      header.after(tabs);tabs.after(pane);
    }else header.after(pane);
    function centre(){
      const list=pane.querySelector('.fb-beds');
      if(list){
        const row=list.querySelector('[aria-pressed=true]');
        pane.querySelector('.fb-overflow').hidden=list.scrollHeight<=list.clientHeight+1;
        list.scrollTop=Math.max(row.offsetTop+row.offsetHeight-list.clientHeight,Math.min(row.offsetTop,view.bedTop||0));
        list.onscroll=()=>{view.bedTop=list.scrollTop;};
      }
      const rail=pane.querySelector('.fb-rail');
      if(!rail)return;
      const tile=rail.querySelector('[aria-pressed=true]');
      rail.scrollLeft=tile.offsetLeft-(rail.clientWidth-tile.offsetWidth)/2;
    }
    function render(focus){
      for(const b of tabs.children)b.setAttribute('aria-pressed',String(page===b.dataset.page));
      if(match)match.hidden=page!=='match';
      if(footer)footer.hidden=page!==(match?'match':'leg');
      pane.hidden=page==='match';pane.dataset.view=page;
      if(page==='match'){pane.replaceChildren();return;}
      pane.innerHTML=page==='leg'?turnReport(m,title.innerHTML):page==='aim'?aimPane(m,view):
        page==='twenty'?scoringPane(book,m):formPane(book,view,m?null:options);
      const crop=pane.querySelector('.fb-beside canvas');
      if(crop&&options.board){
        const chosen=m.review.find(d=>d.ordinal===view.chosen);
        markDetail(crop,options.board,R_BOARD_EDGE,{...placement(chosen),hit:chosen.hit===chosen.aim});
      }
      const actions=pane.querySelector('[data-fb-drill]'),q=drillFor(page,m,view);
      if(actions&&q){
        const [rem,left]=q;
        if(throwVisit)actions.innerHTML='<button type="button" data-fb="throw">Throw '+rem+' · '+count(left,'dart')+' ›</button>';
        if(rehearse&&left>1)actions.insertAdjacentHTML('beforeend','<button type="button" data-fb="plan">Plan a route</button>');
      }
      if(focus)pane.querySelector(focus)?.focus({preventScroll:true});
      centre();
    }
    function choose(i,focus){
      const tile=pane.querySelector('.fb-rail [data-dot="'+i+'"]');
      if(!tile)return;
      view.chosen=Number(tile.querySelector('small').textContent);
      render(focus?'.fb-rail [aria-pressed=true]':'');
    }
    pane.addEventListener('keydown',e=>{
      const b=e.target.closest('button[data-dot]');
      if(!b||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const last=b.parentElement.childElementCount-1;
      choose(e.key==='Home'?0:e.key==='End'?last:+b.dataset.dot+(e.key==='ArrowLeft'?-1:1),true);
    });
    pane.addEventListener('click',e=>{
      const t=e.target.closest('[data-fb],[data-dot],[data-bed]');
      if(!t)return;
      const {fb,dot,bed}=t.dataset;
      if(dot!==undefined){choose(+dot,t.tagName==='BUTTON');return;}
      if(bed){view.bedTop=t.parentElement.scrollTop;view.bed=+bed;render('[data-bed="'+bed+'"]');return;}
      if(['all','trebles','finishes'].includes(fb)){
        view.filter=fb;render('[data-fb="'+fb+'"]');return;
      }
      const q=drillFor(page,m,view);
      if(fb==='plan'&&q){rehearse([{k:'finish',q,source:'Leg analysis',fromCard:true}]);return;}
      if(fb==='play'||fb==='controls'){
        modal.dataset.leaving='true';modal.close();
        if(fb==='play')origin?.close();
        options[fb]();return;
      }
      if(fb==='physical'){openTwenty(t);return;}
      if(!m&&(fb==='sample'||fb==='example-t20')&&sample){
        const examplePage=fb==='sample'?'aim':'twenty';
        modal.dataset.leaving='true';modal.close();
        openForm({...options,page:examplePage,view:null,m:sample(),rival:{short:'Dave'},backToBook:page,fromDrill:false});
        return;
      }
      if(fb==='throw'&&q||fb==='virtual'){
        const offset=origin?.querySelector('article')?.scrollTop,top=modal.scrollTop;
        if(origin?.open)origin.close();
        modal.dataset.throwing='true';modal.close();
        const drill=fb==='virtual'?{series:true,q:[0,3],route:['T20','T20','T20']}:
          revisit(m?.review,shotFor(page,m,view),q);
        throwVisit({...drill,event:m?.event||{},analysis:true,home:origin?'locker':'career',
          back(){
            if(origin?.isConnected&&!origin.open){
              origin.showModal();
              if(offset)origin.querySelector('article').scrollTop=offset;
            }
            openForm({...options,view,page,top,fromDrill:true});
          }});
      }
    });
    render();
    const resize=new ResizeObserver(centre);
    resize.observe(modal);
    modal.addEventListener('close',()=>resize.disconnect(),{once:true});
    requestAnimationFrame(()=>{
      if(!modal.open)return;
      centre();
      if(options.fromDrill){
        modal.scrollTop=options.top;
        pane.querySelector('[data-fb="throw"],[data-fb="virtual"]')?.focus({preventScroll:true});
      }
    });
  }
  if(m?.scorecard){
    openScorecard(el,m,rival,trigger,rehearse,hasLeg?decorate:null);
    return;
  }
  const modal=document.createElement('dialog');
  modal.className='mc-report';
  const head=m?.example?'Elite example · 501':m?m.event?.title||'Match night':'Singles · Last 24 legs';
  const label=m?.example?'Inside a leg':m?'Leg analysis':'My stats';
  modal.setAttribute('aria-label',label);
  modal.innerHTML='<header><div><small></small><h2>'+label+'</h2></div>'+
    '<button type="button" autofocus aria-label="Close analysis">Close ×</button></header>';
  modal.querySelector('small').textContent=head;
  const note=el?.querySelector('#levelup-msg')?.textContent;
  if(note&&!m?.example){
    const foot=document.createElement('footer');
    foot.textContent=note;modal.append(foot);
  }
  modal.querySelector('button').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  });
  modal.addEventListener('close',()=>{
    modal.remove();
    if(modal.dataset.throwing||modal.dataset.leaving)return;
    if(options.backToBook)openForm({...options,m:null,rival:null,view:null,page:options.backToBook,fromDrill:false,backToBook:false});
    else if(trigger?.isConnected)trigger.focus({preventScroll:true});
  },{once:true});
  document.body.append(modal);
  decorate(modal);
  modal.showModal();
}
