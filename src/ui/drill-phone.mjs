// The score phone is a view of the shared practice session. No score,
// target or landing is calculated from the contents of a button.
import {shell,phoneButton as button,bedName,opponentsPanel} from './practice-phone.mjs?v=160';
import {games,groups,findGames,rulesFor,groupName,groupOf,settings} from '../game/drill-library.mjs?v=160';
import {metric} from '../game/drill-metrics.mjs?v=160';
import {clockText} from '../game/drill-clock.mjs?v=160';

const text=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const heading=label=>'<div class="hp-section">'+text(label)+'</div>';
const more='class="hp-wide"',go='class="hp-go"';
const press=b=>'aria-pressed="'+b+'"';
const count=(a,b)=>'<div class="hp-count"><span>'+text(a)+'</span><b>'+text(b)+'</b></div>';
const list=(card,id)=>settings(card).find(([v])=>v===id)?.[1];
const visit=arr=>arr.map(bedName).join(' · ');
const best=(s,book)=>{
  const n=book.best(s.card,s.ctx.variant,s.ctx.day);
  return n==null?'':metric(s.card,s.ctx.variant,n);
};
const tag=(card,body)=>'<span class="db-tag" data-group="'+groupOf(card)+'">'+body+'</span>';
const flags=c=>tag(c,groupName(c))+(c.house?' <span class="db-house">House rules</span>':'');
export function portal(session,book){
  const saved=book.checkpoint;
  const resume=session&&!session.view.outcome?button('close','Continue '+text(session.card.title)+' ›',go):
    !session&&saved?button('db-resume','Resume '+text(saved.session.card.title)+' ›','class="hp-resume"'):'';
  return resume+button('db-library',
    '<span><small>Practice library</small><strong>Browse '+games.length+' games</strong></span><i aria-hidden="true">›</i>',
    'class="db-entry"');
}
const filters=[['picks','Top picks'],['favourites','Favourites'],['recent','Recent'],...groups,['all','All games']];
export function shelves(filter,query,book){
  const toggle=([id,name])=>button('db-filter-'+id,name,press(filter===id));
  return shell('Practice library',`<div class="db-filters" role="group" aria-label="Browse by goal">
    ${filters.map(toggle).join('')}</div>
    <label class="db-find"><input type="search" maxlength="48" value="${text(query)}" autocapitalize="off"
      inputmode="search" enterkeyhint="search" autocomplete="off" aria-label="Search practice games" placeholder="Search games, doubles, 170…">
      ${button('db-clear','×','aria-label="Clear search"'+(query?'':' hidden'))}</label>
    <section class="db-results">${results(filter,query,book)}</section>`,'Close','games');
}
export function results(filter,query,book){
  const starred=book.stars(),list=findGames(filter,query,starred,book.recent());
  const title=query.trim()&&filter==='picks'?'Search all':filters.find(x=>x[0]===filter)?.[1];
  let body=`<div class="db-found" role="status">${title} · ${list.length} ${list.length===1?'game':'games'}</div>`;
  if(!list.length){
    const message=query.trim()?'No games match that search here.':filter==='favourites'?
      'Open a game and tap the star to keep it here.':'Your last eight games from this library appear here.';
    return body+'<p>'+message+'</p>'+button('db-all','Show all games',more);
  }
  const line=c=>button('db-game-'+c.id,`<span>
    ${tag(c,groupName(c))}${starred.includes(c.id)?'<i aria-label="Favourite">★</i>':''}
    <strong>${text(c.title)}</strong><small>${text(c.summary)}</small></span><b aria-hidden="true">›</b>`,'class="db-choice"');
  return body+'<div class="db-list">'+list.map(line).join('')+'</div>'+
    (filter==='picks'&&!query?button('db-all','See all '+games.length+' games',more):'')+
    (list.length>5?button('db-top','Back to filters ↑',more):'');
}
const ruleList=s=>'<ol class="db-rules">'+rulesFor(s.card,s.ctx.variant).map(r=>'<li>'+text(r)+'</li>').join('')+
    (s.limit?'<li>Play for '+clockText(s.limit)+'. The timer runs while you aim and stops when the dart leaves your hand. Open the phone or switch tabs to pause.</li>':'')+'</ol>';
const favourite=(card,book)=>button('db-star',book.stars().includes(card.id)?'★':'☆',
  'aria-label="Favourite '+text(card.title)+'" class="db-star" '+press(book.stars().includes(card.id)));
export function startSheet(s,draft,book){
  const {card,ctx,view}=s,active=book.checkpoint?.session;
  const prior=active&&(active.ctx.attempts||active.ctx.elapsed||book.checkpoint.pausedMs||book.checkpoint.log?.actions?.length)?active:null;
  const saved=best(s,book);
  let body='<div class="db-stripe">'+flags(card)+favourite(card,book)+'</div>';
  if(card.variants)body+='<label class="db-option">Game setting<select data-pref="variant">'+
    settings(card).map(([value,title])=>`<option value="${value}"${ctx.variant===value?' selected':''}>${text(title)}</option>`).join('')+'</select></label>';
  if(card.partner)body+=opponentsPanel(draft);
  body+=`<div class="db-first"><small>First visit${s.limit?' · '+clockText(s.limit):''}</small>
    <strong>${text(view.lead)}</strong><span>${text(view.cue)}</span></div>`;
  if(saved)body+=count('Best',saved);
  body+=heading('How to play')+ruleList(s);
  if(view.grid)body+=grid(s,false);
  if(view.cricket||view.golf)body+=button('db-preview','Preview scorecard',more);
  if(prior)body+='<p class="hp-warning">Starting a game replaces your unfinished '+text(prior.card.title)+' in this tab.</p>';
  if(prior)body+=button('db-resume','Return to '+text(prior.card.title),more);
  body+='<div class="db-foot">'+button('db-play',prior?'Replace saved game & play':'Play now',go)+'</div>';
  return shell(text(card.title),body,'Close','db-back');
}
function grid(s,interactive){
  const {grid,index,outcome}=s.view;
  const allowed=interactive&&!outcome&&!s.ctx.visit.length;
  const label=outcome?'Final grid':allowed?'Choose a square':'Current grid';
  const cells=grid.map(([n,held,line],i)=>{
    const chosen=!outcome&&i===index;
    const word=held?'claimed':chosen?'selected':'available';
    const names='db-cell'+(held?' is-held':'')+(chosen?' is-selected':'')+(line?' is-line':'');
    const inner=''+n+(held?'<i aria-hidden="true">✓</i>':'');
    const args='class="'+names+'" aria-label="Square '+(i+1)+', '+n+', '+word+'"';
    return allowed&&!held?button('db-cell-'+i,inner,args+' '+press(chosen)):'<span '+args+'>'+inner+'</span>';
  });
  return heading(label)+'<div class="db-grid">'+cells.join('')+'</div>'+
    (interactive&&!outcome?'<p>'+(allowed?'Tap an open square to play that finish.':'Choose another square before the next visit.')+'</p>':'');
}
function cricket(s){
  const marks=s.view.cricket.map(([bed,have,need])=>`<li${have===need?' class="is-closed"':''} aria-label="${bed}, ${have} of ${need}">
    <b>${bed}</b><span>${Array.from({length:need},(_,i)=>'<i'+(i<have?' class="is-hit"':'')+'></i>').join('')}</span>
    <em>${have===need?'✓':have+'/'+need}</em></li>`);
  return heading('Cricket marks')+'<ul class="db-marks">'+marks.join('')+'</ul>';
}
function golf(s){
  const rows=s.view.golf;
  const relative=n=>n===0?'E':n>0?'+'+n:'−'+(-n);
  let strokes=0,par=0,finished=0;
  const items=rows.map(([hole,start,base,score])=>{
    const current=!s.view.outcome&&s.view.hole===hole;
    if(score!==null){strokes+=score;par+=base;finished++}
    const delta=score===null?'–':relative(score-base);
    return `<tr${current?' aria-current="step"':''}><th scope="row">${current?'› ':''}${hole}</th>
      <td>${start}</td><td>${base}</td><td>${score??'–'}</td><td>${delta}</td></tr>`;
  });
  return `<table class="db-golf"><caption>Checkout Golf · ${finished}/${rows.length} played</caption><thead>
    <tr><th>Hole</th><th>Out</th><th>Par</th><th>Used</th><th>+/−</th></tr></thead>
    <tbody>${items.join('')}</tbody><tfoot><tr><th colspan="2">Played</th><td>${par}</td>
    <td>${strokes}</td><td>${relative(strokes-par)}</td></tr></tfoot></table>`;
}
export const chart=s=>s.view.golf?golf(s):s.view.cricket?cricket(s):s.view.grid?grid(s,true):'';
export const preview=s=>shell('Scorecard',chart(s)+button('db-options','Back to setup',go),'Close','db-options');
// A checkout can still lose the comparison. The raw visit total may
// also include darts that missed an opening gate. Use the game verdict.
export function rivalCaption({view,last}){
  return view.outcome==='p2'?'Won':view.outcome==='p1'?'Lost':view.outcome==='draw'?'Draw':
    last?.bust?'Bust':'Visit';
}
export function verdict(s,playerName){
  const o=s.view.outcome;
  return o==='p1'||o==='p2'?playerName(Number(o[1])-1)+' won':
    ({win:'Challenge won',loss:'Game over',complete:'Complete',draw:'All square'})[o]||'';
}
export function details(s,book,record,remainingTime,playerName,lastShot){
  const {card,view,ctx,last}=s,end=!!view.outcome;
  const label=l=>String(l).replace(/^P([12])\b/,(_,p)=>playerName(Number(p)-1));
  const leader=end?verdict(s,playerName):view.lead;
  const progress=end?view.result:view.cue;
  const saved=best(s,book);
  const option=card.variants?list(card,ctx.variant):'';
  let body='<div class="db-stripe">'+flags(card)+favourite(card,book)+'</div>';
  if(option)body+='<div class="db-setting">'+text(option)+'</div>';
  body+='<div class="db-first'+(end?' db-outcome':'')+'"><small>'+
    (end?'Result':card.partner?text(playerName(view.player))+' to throw':s.limit?clockText(remainingTime)+' left · Paused':'Visit '+ctx.turn)+
    '</small><strong>'+text(leader)+'</strong><span>'+text(progress)+'</span></div>';
  if(end&&record?.improved&&saved)body+=count(record.prior==null?'First record':'New best',saved);
  else if(saved)body+=count('Best',saved);
  if(!end)body+=button('close','Back to the board',go);
  body+=chart(s);
  if(end)body+=button('db-again','Play again',go);
  for(const [k,n]of [...view.stats,...(view.rows||[])])body+=count(label(k),n);
  if(![...view.stats,...(view.rows||[])].some(([k])=>k==='Darts'))body+=count('Darts thrown',ctx.attempts);
  if(last){
    body+='<p class="hp-stamp">'+text((card.partner?playerName(last.player)+' · ':'')+visit(last.visit))+
      (last.notice?'<br>'+text(last.notice):'')+'</p>';
    if(lastShot&&(!card.partner||last.player===0))body+='<p><b>Last throw</b> · '+text(bedName(lastShot.aim)+' → '+bedName(lastShot.hit))+
      (lastShot.note?'<br>'+text(lastShot.note):'')+'</p>';
  }
  if(!end)body+='<p class="db-save">'+(book.storable?'Saved in this tab. Find it in Free Throw → Games.':'You can continue here until the page reloads.')+'</p>';
  if(!book.working)body+='<p class="hp-warning">Favourites and records are temporary on this device.</p>';
  body+=button('db-rules','How to play',more)+button('db-options',end?'Change settings':'Start over or change settings',more)+
    button('db-library','Practice library',more)+button('games','All practice games',more);
  return shell(text(card.title),body,'Board');
}
export const rulesSheet=s=>shell(text(s.card.title),heading('How to play')+ruleList(s)+button('close','Back to the board',go)+
  button('scores','Scorecard',more),'Board','scores');
