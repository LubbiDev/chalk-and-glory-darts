// A view of the same rows used by the draw. The only interaction here
// is reading a different row or a different part of the settled ledger.
import {comparePlace,majorDraws,nextCut,nextDefence,pointsHistory} from '../game/race.mjs?v=175';
import {rankingOnRenewal} from '../game/campaign.mjs?v=175';
import {rivalById} from '../game/circuit.mjs?v=175';
import {headshot} from './portraits.mjs?v=175';

const pts=n=>n+(n===1?' pt':' pts');
const who=row=>rivalById(row.id).name;
function tie(line,atCut=false){
  const {ahead,you,rival,reason}=line;
  const [first,second]=ahead?[you,rival]:[rival,you];
  const leader=atCut?(ahead?'You':who(rival))+' led':ahead?'You lead':who(rival)+' leads';
  if(reason==='seed')return leader+' on opening order (#'+(first.seed+1)+' vs #'+(second.seed+1)+').';
  const what=reason==='earned'?'this year’s points':reason==='titles'?'total trophies':'ranked titles';
  return leader+' on '+what+', '+first[reason]+'–'+second[reason]+'.';
}
function worldsEntry({cut:{place,gate},state}){
  const result={
    direct:'Direct entry to the Worlds.',playing:'Win the play-in to reach the Worlds.',
    qualified:'Qualified for the Worlds via the play-in.',withdrew:'Withdrew from the Worlds play-in.',
    out:'Missed the Worlds in the play-in.'
  };
  return '#'+place+' on '+gate.date+' · '+result[state];
}
function preview(line,allLevel,draws){
  const {gate,ahead,gap,you,rival,other}=line;
  const stage=gate?gate.venue+' · '+gate.date:'Direct entries are closed';
  const score=!gate?'World #'+line.place:allLevel?'All level':!gap?'Level on '+you.points:pts(gap)+(ahead?' clear':' behind');
  const decision=!gate&&gap?(ahead?'You lead '+who(rival):who(rival)+' leads you')+' by '+pts(gap)+'.':
    allLevel?'Opening order splits the field until the first points land.':
    gap?(ahead?'You lead #'+other+' '+who(rival)+'.':'#'+other+' '+who(rival)+' is ahead.') :tie(line);
  const route=gate?'Top '+gate.cut+' enter the '+gate.title+'. Outside that, you need '+
    (gate.wins===3?'three double-in wins.':'one play-in win.'):worldsEntry(draws.at(-1));
  return `<div class="wr-lead"><span>${stage}</span><h2>${score}</h2>
    <p>${decision}</p><small>${route}</small></div>`;
}
function margin(line){
  const {ahead,gap,you,rival}=line;
  return gap?pts(gap)+(ahead?' clear of ':' behind ')+who(rival)+'.':
    'Level on '+you.points+'. '+tie(line,true);
}
function frozen(line){
  const {gate,ahead,place}=line;
  const outcome=ahead?'Direct entry':'Play-in required';
  return `<div class="wr-decision"><b>${gate.venue} · Top ${gate.cut}</b>
    <span>${outcome} at #${place}. ${margin(line)}</span></div>`;
}
function drawRow({gate,cut,title,state,left,qualifier}){
  const label={
    upcoming:'Top '+gate.cut,playing:left+(left===1?' win left':' wins left'),
    direct:'Direct',qualified:'Qualified',withdrew:'Withdrew',out:'Missed out'
  };
  const path=gate.wins===3?'Win three one-leg games of double-in 301':'Win one best-of-three 501 match';
  const explain={
    upcoming:'The top '+gate.cut+' on '+gate.date+' qualify directly. Below the cut? '+path+' in the '+qualifier+'.',
    direct:'You went straight into the draw.',
    playing:'Win '+left+(left<gate.wins?' more':'')+(left===1?' match':' matches')+' in the '+qualifier+' to qualify.',
    qualified:'You qualified through the '+qualifier+'.',
    withdrew:'You withdrew from the '+qualifier+'.',out:'You lost in the '+qualifier+'.'
  };
  const rank=cut?'Top '+gate.cut+' went straight in. '+margin(cut)+' ':'';
  return `<details class="wr-draw" data-entry="${state}">
    <summary><span>${title}<small>${gate.date} · ${cut?'#'+cut.place+' at the cut':gate.venue}</small></span><b>${label[state]}</b></summary>
    <p>${rank}${explain[state]}</p></details>`;
}
function crossings(rows,gained){
  if(!rows.length)return '';
  const [first,second]=rows;
  const name=r=>who(r)+(r.from===r.points?'':' ('+r.from+' → '+r.points+')');
  if(rows.length===1)return gained?'You passed '+name(first):who(first)+' moved ahead on '+pts(first.points);
  const rivals=rows.length===2?name(first)+' and '+name(second):who(first)+' and '+(rows.length-1)+' others';
  return gained?'You passed '+rivals:rivals+' moved ahead';
}
function scoreLine({d,opening,earned,half,expired,total,cut,move},modern){
  const {event:e,rank,before}=d;
  const delta=before-rank;
  const change=delta?'#'+before+' → #'+rank:'#'+rank;
  const info=[];
  if(move)info.push(...[crossings(move.passed,true),crossings(move.passedBy,false)].filter(Boolean));
  if(d.win)info.push(earned?'Title won':modern?'Trophy won · unranked':'Trophy counts in ties');
  else if(d.skip&&d.entered)info.push('Withdrew');
  else if(!d.entered&&!cut)info.push('Didn’t play');
  else if(!e.points&&e.kind!=='block'&&!cut)info.push('Non-ranking');
  if(half)info.push('Last year’s '+pts(2*half)+' halved');
  if(expired)info.push(pts(expired)+' expired');
  const calc=earned||half||expired?`${opening} <i>+ ${earned}</i>${half+expired?' − '+(half+expired):''} = ${pts(total)}`:
    pts(total)+' · unchanged';
  return `<li><div><span>${e.date} · ${e.title}</span><b class="${delta>0?'gain':delta<0?'drop':''}">${change}</b></div>
    <div class="wr-calc">${calc}</div>${info.length?'<small>'+info.join(' · ')+'</small>':''}${cut?frozen(cut):''}</li>`;
}
function due(t,s){
  const line=nextDefence(t,s);
  if(!line)return '';
  const {event,half,expired}=line,parts=[];
  if(half)parts.push(pts(2*half)+(half===.5?' halves to ':' halve to ')+half);
  if(expired)parts.push(pts(expired)+(expired===1?' expires':' expire'));
  return `<div class="wr-decision"><b>${event.date} · ${pts(half+expired)} due off</b>
    <span>${event.title} · ${parts.join(' and ')}. New points count in full.</span></div>`;
}
function ledger(t,s,draws){
  const modern=s.rankingRule===1;
  const carry=s.stats.you.points-s.stats.you.earned;
  const rows=pointsHistory(t,s);
  const live=s.cuts[s.active?.event.code];
  const note=modern?'Only singles titles that earn world points count here. Every trophy stays in your honours.':
    'Your existing season keeps its original draws. All trophies count in ties'+
    (rankingOnRenewal(t,s)?' until next season.':' while older scores carry over.');
  return `<div id="wr-book" hidden role="region" tabindex="0" aria-label="Your world points">
    <div class="wr-rules"><b>Year ${t.year} · World points</b>
    <h3>${carry} carried + ${s.stats.you.earned} earned = ${s.stats.you.points}</h3>
    ${due(t,s)}
    <p>Points halve when the same event returns and expire on its next return, even if you skip it.</p>
    <p>Level on points? Compare this year’s points, then ${modern?'ranked titles':'all trophies'}, then opening order. ${note}</p>
    ${live?frozen(live):''}</div>
    <section class="wr-draws" aria-label="Major draws"><h3>Major draws</h3>${draws.map(drawRow).join('')}</section>
    ${rows.length?'<ol>'+rows.map(row=>scoreLine(row,modern)).join('')+'</ol>':'<p>Each completed date will appear here, most recent first.</p>'}
  </div>`;
}
export function worldPanel(t,s,rows){
  const draws=majorDraws(s);
  const line=comparePlace(s,rows,nextCut(s)),{rival,place,other,you}=line;
  const allLevel=rows.every(r=>!r.points);
  const button=(key,rank,player,n)=>`<button type="button" data-world="locate-${key}" data-place-no="${rank}" aria-controls="wr-table">
    <b>#${rank}</b><span>${player}</span><b>${pts(n)}</b></button>`;
  return {intro:`<section class="wr-panel" aria-label="World rankings">
    ${preview(line,allLevel,draws)}
    <div class="wr-compare">${button('mine',place,'You',you.points)}
      ${button('edge',other,headshot(rivalById(rival.id))+who(rival),rival.points)}</div>
    <button type="button" data-world="points-log" aria-expanded="false" aria-controls="wr-book">Points explained <b aria-hidden="true">›</b></button>
    ${s.rankingRule===1?'':'<small class="wr-old">Saved season · All trophies break ties</small>'}
    </section>`,book:ledger(t,s,draws)};
}
export function worldAction(screen,action){
  const book=screen.querySelector('#wr-book');
  if(!book)return false;
  const toggle=screen.querySelector('[data-world="points-log"]');
  const table=screen.querySelector('#wr-table');
  if(action==='points-log'||action==='back'&&!book.hidden){
    book.hidden=!book.hidden;
    table.hidden=!book.hidden;
    toggle.setAttribute('aria-expanded',String(!book.hidden));
    toggle.innerHTML=book.hidden?'Points explained <b aria-hidden="true">›</b>':'‹ Back to rankings';
    if(book.hidden)toggle.focus({preventScroll:true});
    else{book.scrollTop=0;book.focus({preventScroll:true});}
    return true;
  }
  if(action!=='locate-mine'&&action!=='locate-edge')return false;
  if(!book.hidden)worldAction(screen,'points-log');
  const wanted=screen.querySelector('[data-world="'+action+'"]');
  const row=table.querySelectorAll('tbody tr')[Number(wanted.dataset.placeNo)-1];
  const box=table.getBoundingClientRect(),rect=row.getBoundingClientRect();
  const header=table.querySelector('thead').offsetHeight;
  table.scrollTop+=rect.top-box.top-header-Math.max(0,(box.height-header-rect.height)/2);
  table.querySelector('.wr-found')?.classList.remove('wr-found');
  row.classList.add('wr-found');
  wanted.focus({preventScroll:true});
  return true;
}
