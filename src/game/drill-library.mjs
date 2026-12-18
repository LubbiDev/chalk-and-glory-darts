// The menu has a stable order. The list is also the allow-list for resuming
// a scorecard. A save can select a card but can never load another module.
import {cards as climbs} from './drill-finish.mjs?v=183';
import {cards as routes} from './drill-routes.mjs?v=183';
import {cards as doubles} from './drill-doubles.mjs?v=183';
import {cards as scores} from './drill-scoring.mjs?v=183';
import {cards as rivals} from './drill-partner.mjs?v=183';
import {cards as events} from './drill-events.mjs?v=183';
import {cards as courses} from './drill-courses.mjs?v=183';
import {cards as grid} from './drill-grid.mjs?v=183';

export const games=[...climbs,...routes,...courses,...grid,...doubles,...scores,...rivals,...events];
const index=new Map(games.map(c=>[c.id,c]));
export const game=id=>index.get(id);
export const groups=[
  ['finish','Finishes','Read the leave and double out.'],
  ['doubles','Doubles','Build a route around the ring.'],
  ['scoring','Scoring','Keep the group tight.'],
  ['partner','Partners','Pass the device or play a bot.'],
  ['events','Events','Play a cup or a circuit.']
];
export const groupOf=c=>c.partner?'partner':c.group;
export const groupName=c=>groups.find(g=>g[0]===groupOf(c))[1];
export const settings=c=>c.variants||[['','Standard']];
export const choices=games.reduce((n,c)=>n+settings(c).length,0);
export const rulesFor=(c,variant)=>typeof c.rules==='function'?c.rules(variant):c.rules;
export const localDay=(now=new Date())=>Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);

const picks=[
  'ten-up','01-ladder','checkout-golf','hundred-switch','survival-100','fifteen-points',
  'from-180','halve-it','checkout-grid','setup-run','101-survival','finish-crown','passport-cup'
];
// Include natural search terms for familiar exercises, independently of
// punctuation or the style of the text on the score phone.
const terms={
  'ten-up':'10 up 1 down ten one','01-ladder':'01 challenge ladder 101 201 301 401 501',
  'fifteen-points':'15 point','from-180':'maximum','setup-run':'invisible man ghost setup game',
  'steps-to-201':'101 111 121 201','201-duel':'101 111 121 201 friend',
  'forty-sixty':'two dart combo','climb-to-170':'finishing from 100','one-visit':'41 60 in 3 darts',
  'timed-40':'time limit','checkpoint-80':'80 finishing challenge','leave-a-double':'board management',
  'ghost-series':'invisible man finishes','five-round-cup':'32 40 48 52 101 invisible man',
  'checkout-par':'60 99 checkouts','climb-by-five':'finishing from 80','checkout-tour':'10 to 170',
  'checkout-grid':'tic tac toe noughts and crosses grid','catch-170':'170 tournament',
  'checkout-cricket':'marks 301 501 170','daily-double':'daily doubles','checkout-golf':'golf checkouts',
  'earn-a-finish':'combination score for finishes','twenties-switch':'advanced finishing',
  'finish-lives':'40 20 10 5 4 2',
  'doubles-in-threes':'round the board on doubles around the board doubles',
  'beat-seven':'round of doubles invisible man doubles','two-in-the-bed':'double doubles two same',
  'twenty-seven':'27','survival-100':'doubles survival challenge','doubles-and-spares':'doubles scoring',
  'three-bed-lives':'doubles challenge lives','inside-to-bull':'around the board doubles with a twist',
  'double-switch':'double transitions','twenty-minute-climb':'20 minute checkout challenge',
  'double-in-race':'101 double in double out invisible man first to 10','opposite-doubles':'advanced combo doubles',
  'five-to-ten':'5 10 doubles points game','rings-circuit':'treble double bull',
  'straight-points':'throwing straight points','twenties-duel':'straight 20s invisible man first to 10',
  'ton-staircase':'scoring ladder score 100 in 6 darts','treble-sweep':'20s 19s 18s 17s',
  'five-hundred':'20s without missing','twenty-one-straight':'21 darts in a row',
  'thousand-in-ten':'high score','bull-thousand':'bull challenge bullseye',
  'halve-it':'pro half','hundred-switch':'100 club doubles points','nine-to-close':'501 challenge',
  'two-oh-one':'201 challenge 201 setup challenge','scoring-streaks':'scoring level trainer',
  'two-in-three':'2 of 3 treble','three-reds':'bullseye finishing',
  'full-board-run':'whole board singles outer','doubles-race':'clockwise',
  'six-dart-170':'6 dart 170 big fish first to 10','bull-in-501':'bullseye','gate-101':'101 double in double out',
  'double-in-cup':'double in double out tournament','gate-301':'301 double in double out',
  'finish-crown':'world final championship major matchplay','passport-cup':'world cup',
  'waiting-room':'weekly'
};
// A bed code names a specific target. Keep T1 distinct from T17 and
// make the middle of a range (such as T18 in Treble Sweep) searchable.
const lap=(ring,from=1)=>Array.from({length:21-from},(_,i)=>ring+(i+from)).join(' ');
const doubleLap=lap('d'),singleLap=lap('s'),trebleLap=lap('t',15);
// Include scheduled target laps and selectable beds, omit generic scoring advice.
const targets={
  'full-board-run':singleLap,'warm-up-races':singleLap,'straight-points':'s20 t20',
  'treble-sweep':lap('t',17),'hundred-switch':lap('d',11),
  'checkout-cricket':trebleLap+' '+lap('d',15)+' '+lap('s',15),
  'rings-circuit':trebleLap+' d20 d16 d18 d12 d8 d10','two-in-three':trebleLap+' '+doubleLap,
  'waiting-room':'s20 s19 s18 d16 d8 t20'
};
for(const id of ('doubles-in-threes beat-seven two-in-the-bed doubles-golf twenty-seven survival-100 '+
  'doubles-and-spares three-bed-lives inside-to-bull double-switch opposite-doubles five-to-ten '+
  'twenties-switch doubles-race gate-101 gate-301').split(' '))targets[id]=doubleLap;
const clean=s=>String(s).toLowerCase().replace(/(\d)[,\s](?=000\b)/g,'$1').replace(/[^a-z0-9]+/g,' ').trim();
const search=new Map(games.map(c=>[c.id,clean([c.title,c.summary,groupName(c),terms[c.id]||'',
  c.partner?'friend two player bot duel':c.seconds?'timed clock minutes':'',
  settings(c).map(([key,label])=>/^[SDT]\d+$/.test(key)?key+' '+label:label).join(' ')].join(' '))]));
export function findGames(filter='picks',query='',stars=[],recent=[]){
  const text=clean(query);
  const list=filter==='favourites'?stars.map(game).filter(Boolean):
    filter==='recent'?recent.map(game).filter(Boolean):
    filter==='picks'&&!text?picks.map(game):groups.some(g=>g[0]===filter)?
      games.filter(c=>groupOf(c)===filter):games;
  if(!text)return list;
  const parts=text.split(' ');
  // Match a score as a number. A search for 100 should not find 1,000.
  const matches=(card,q)=>{
    if(/^[sdt]\d+$/.test(q))return targets[card.id]?.split(' ').includes(q);
    const s=search.get(card.id);
    return /^\d+$/.test(q)?s.split(/\D+/).includes(q):s.includes(q);
  };
  const rank=c=>{
    const title=clean(c.title);
    if(title===text)return 0;
    if(/^[sdt]\d+$/.test(text)&&settings(c).some(([key])=>key.toLowerCase()===text))return 1;
    if(title.includes(text))return 1;
    if(parts.length>1&&(' '+(terms[c.id]||'')+' ').includes(' '+text+' '))return 2;
    return title.startsWith(parts[0])?3:4;
  };
  return list.filter(c=>parts.every(q=>matches(c,q))).sort((a,b)=>rank(a)-rank(b));
}
