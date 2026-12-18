// The phone is also the marker. The in-play strip has the same two scores,
// colour and target as the large screen opened with the Scores button.
import { BOT_PROFILES } from '../bots.mjs?v=183';
import { HOME_FORMS } from '../game/home-bot.mjs?v=183';
import { CAST } from '../game/exhibition.mjs?v=183';
import { pairRoutes } from '../game/black-white.mjs?v=183';
import { bedValue } from '../engine.mjs?v=183';

const games={
  free:['Free Throw','Pick a bed and throw as long as you like.'],
  pace:['Compare paces','Try two timed deliveries over four visits.'],
  chase:['Chase your three','Beat your first three darts on the same bed.'],
  clock:['Doubles Clock','Hit D1 through D20 in order.'],
  finish:['Pick a finish','Keep trying the same three-dart finish.'],
  ladder:['Checkout ladder','Win to move up a point. Miss to drop one.'],
  pairs:['Blacks & Whites','Hit ten single and double pairs. Steal a turn.'],
  '301':['Practice 301','One leg. Straight in, double out.']
};
export const gameName = id => id==='coach'?'Kev’s practice':games[id][0];
export const opponents = [...Object.values(BOT_PROFILES),...CAST];
const bench={starter:'Starter',local:'Local',league:'League',county:'County',masters:'Masters',world:'World'};
export const phoneButton=(id,label,attr='')=>`<button type="button" data-home="${id}" ${attr}>${label}</button>`;
const option=(v,label,current)=>`<option value="${v}" ${current===v?'selected':''}>${label}</option>`;
const select=(id,name,items)=>`<label>${name}<select data-pref="${id}">${items.join('')}</select></label>`;
const chip=(id,label,active)=>phoneButton(id,label,'aria-pressed="'+!!active+'"');
export const bedName = c => c==='BULL'?'Red bull':c==='MISS'?'Miss':c;
const band = txt => `<div class="hp-section">${txt}</div>`;
export function shell(title,content,close='Close',back=''){
  return `<div class="hp-face">
    <div class="hp-glass" aria-hidden="true"><span>CG</span><i></i><b>▮▮▮</b></div>
    <header>${back?phoneButton(back,'‹','aria-label="Back"'):''}<h2>${title}</h2>
    ${phoneButton('close',close,'class="hp-close"')}</header>
    ${content}<i class="hp-bar" aria-hidden="true"></i></div>`;
}
export function library(mode,active,more=''){
  const row=id=>phoneButton('pick-'+(id==='pairs'?'colours':id),`<i aria-hidden="true">${({free:'∞',chase:'3+3',pace:'A/B',clock:'D1',ladder:'+1',finish:'40',pairs:'◐','301':'301'})[id]}</i>
    <span><strong>${gameName(id)}</strong><small>${games[id][1]}</small></span><b aria-hidden="true">›</b>`,'class="hp-game"'+(mode===id?' aria-current="true"':''));
  const group=ids=>'<div class="hp-games">'+ids.map(row).join('')+'</div>';
  return shell('Practice games',
    (active?phoneButton('close','Continue '+gameName(mode)+' ›','class="hp-go"'):'')+more+
    band('Against a bot or a friend')+group(['pairs','301'])+
    band('Solo practice')+group(['free','chase','pace','clock','finish','ladder']));
}
export function opponentsPanel(config){
  const bots=!config.two;
  return band('Opponent')+`<div class="hp-switch">${chip('bot','Dart bot',bots)}${chip('two','Two players',!bots)}</div>`+
    (bots?`<div class="hp-config">
    ${select('id','Rival',opponents.map(rv=>option(rv.id,rv.name,config.id)))}
    ${select('form','Bot level',HOME_FORMS.map(k=>option(k,bench[k],config.form)))}
    </div>`:'<p>Pass the device after each turn. Both players use the same board.</p>');
}
export function instructions(id,config,old){
  const race=id==='pairs',h2h=race||id==='301', finish=['finish','ladder'].includes(id);
  let content='';
  if(race){
    const colours=config.colour==='white'?['white','black']:['black','white'];
    const pair=which=>pairRoutes[which].slice(0,2).join(' → ');
    const ink=(which,who)=>`<p><i class="hp-chip ${which}"></i> ${who}<strong>${pair(which)}</strong></p>`;
    content=band('Your colour')+`<div class="hp-switch">${chip('black','◐  Blacks',config.colour==='black')}${chip('white','◑  Whites',config.colour==='white')}</div>
    <div class="hp-example">${ink(colours[0],config.two?'Player 1':'You') }${ink(colours[1],config.two?'Player 2':'Rival')}</div>
    <p>Hit the single, then the double in one visit. Miss the pair and try it again next visit. First to ten pairs wins.</p>
    <p><b>Steal the throw</b> · Done in two? Hit that same double again to take the next turn.</p>`;
  }else if(id==='301')content='<p>First to zero on a double or red bull wins. Score too many, leave one, or reach zero on a single or treble and you bust.</p>';
  else if(id==='clock')content='<p>Begin on double 1. Each hit moves the target up one. Miss and keep trying, with no time limit. Double 20 completes the clock.</p>';
  else if(id==='free')content='<p>Take your time. Pick any bed or part of the wire. Your darts are collected after each visit. Open Scores to see your grouping and your last throw.</p>';
  if(finish){
    content=band('Choose a starting score')+`<div class="hp-config hp-set">
    ${phoneButton('minus','−','aria-label="Previous possible finish"')}
    <label><input inputmode="numeric" autocomplete="off" maxlength="3" data-start-score aria-label="Starting score" value="${config.score}"></label>
    ${phoneButton('plus','+','aria-label="Next possible finish"')}</div>
    <div class="hp-links">${[32,40,81,121,170].map(n=>phoneButton('score-'+n,n)).join('')}</div>
    <p id="hp-score-check" role="status">Double or red bull to finish in three darts. ${id==='ladder'?'Move up one on a finish, down one on a miss. Impossible scores are skipped.':'Use Hint if you need a route. You can take any valid finish.'}</p>`;
  }
  if(h2h)content+=opponentsPanel(config);
  if(!race)content+=marking(config);
  if(old)content+='<p class="hp-warning">Starting replaces your current practice game.</p>';
  content+=phoneButton('begin','Start '+gameName(id)+' ›','class="hp-go"');
  if(race)content+=phoneButton('rules','Rules & all ten pairs','class="hp-wide"');
  return shell(gameName(id),content,'Close','games');
}
export function marking(config){
  return band('Scoring on this phone')+'<div class="hp-switch">'+chip('own','I’ll mark',config.mark)+chip('auto','Automatic',!config.mark)+'</div>';
}
export function rules(colour,back,progress){
  const route=k=>pairRoutes[k];
  const step=(k,i,p)=>{
    const state=!progress?'':i*2+2<=progress[p]?'done':i===Math.floor(progress[p]/2)?'next':'';
    return `<span class="${state}">${route(k).slice(i*2,i*2+2).join(' → ')}</span>`;
  };
  const second=colour==='black'?'white':'black';
  return shell('Blacks & Whites',`<p>Hit the single, then its double in the same visit. The inner and outer singles both count. First to ten pairs wins.</p>
    <div class="hp-route"><b>Pair</b><b>${colour}</b><b>${second}</b>
    ${Array.from({length:10},(_,i)=>`<span>${i+1}</span>${step(colour,i,0)}${step(second,i,1)}`).join('')}</div>
    <p><b>Two misses at the single?</b> Throw dart three at that single for practice. Start the whole pair again next visit.</p>
    <p><b>Missed the double?</b> Keep trying with any darts you have left. Run out and you repeat the single and double next visit.</p>
    <p><b>Steal the throw</b> · Complete a pair in two darts and try that double again. Hit it to go again on the next pair. Miss it and you still keep the pair.</p>
    <p><b>Example</b> · S20 → D19 → D19. You get three fresh darts at S18 → D17 before your rival throws.</p>
    ${phoneButton(back,'Back','class="hp-go"')}`,'Close',back);
}
export function keyScreen(hits,name,opening,correction,showValues){
  const hitList=hits.map(code=>`<span>${bedName(code)}${showValues?'<em>'+bedValue(code)+'</em>':''}</span>`).join('');
  const cells=[1,2,3,4,5,6,7,8,9,'delete',0,'enter'].map(key=>
    phoneButton('key-'+key,key==='delete'?'⌫':key==='enter'?'Enter':key,key==='delete'?'aria-label="Delete digit"':key==='enter'?'class="hp-submit"':'')).join('');
  return shell('Mark this visit',`<div class="hp-who">${name}${opening?' · Started on '+opening:''}</div>
    <div class="hp-hits">${hitList}</div><div class="hp-scoreline"><span>Visit score</span><output aria-live="polite">–</output></div>
    <p class="hp-tip" role="status">${correction||(opening?'Enter points scored. Enter 0 for a bust.':'Add the beds and enter the visit total.')}</p>
    <div class="hp-keys">${cells}</div><div class="hp-links">${phoneButton('reveal','Show values') + phoneButton('assist','Count this visit')}</div>`,'Board');
}
