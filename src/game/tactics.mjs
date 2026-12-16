// Bed selection uses only visible scores and the darts already on the board.
// A route has to stay open after the chosen dart. A missed treble is a new
// calculation, never permission to continue subtracting the planned route.
import {bedValue,isCheckoutable1Dart as one,isCheckoutable2Dart as two,isCheckoutable3Dart as three,canLeaveFinish,
  G44_BY_SCORE,TON_PLUS_BY_SCORE,BOARD_AUDIT_101_109,getOneDartSetup62to70} from '../engine.mjs?v=160';

const beds=['T20','T19','T18','T17','T16','T15','T14','T13','T12','T11','BULL','25',
  ...Array.from({length:20},(_,i)=>'S'+(20-i)),
  ...Array.from({length:10},(_,i)=>'T'+(10-i)),
  ...Array.from({length:20},(_,i)=>'D'+(20-i))];
const options=[[],[],[]];
for(let rem=2;rem<=170;rem++){
  options[1][rem]=beds.filter(c=>one(rem-bedValue(c)));
  options[2][rem]=beds.filter(c=>two(rem-bedValue(c)));
}
const favouriteRoutes={
  silk:{121:'T17',70:'S20'},ice:{170:'T20', 110:'T20'},
  len:{60:'S20'},ida:{117:'T20',57:'S17'},
  mo:{141:'T17',90:'T18'},nell:{138:'T20',78:'T18'},
  vera:{121:'T20',101:'T17'},pip:{141:'T20',81:'T19',78:'T18'},ezra:{170:'T20',167:'T20',164:'T19',161:'T20',110:'T20',107:'T19',101:'T17'},
  nora:{100:'T20',97:'T19',80:'T20',77:'T19',60:'S20'},eli:{141:'T20',81:'T19'},
  pearl:{150:'BULL',100:'BULL'},rhea:{160:'T20',100:'T20'},gus:{100:'T20',60:'S20'},ada:{86:'T18'},stan:{141:'T20',81:'T19'},
  ivy:{121:'T20',61:'S11'},lex:{96:'T20',93:'T19',90:'T18'},zap:{82:'BULL'},sid:{119:'T19',62:'T12',100:'T20'},
  riff:{141:'T19',84:'T20'}
};

// On a scoring visit, these players react to what has already landed.
// The number left still decides whether the new lane is safe to use.
function cover(bot,rival,p){
  const last=p.at(-1);
  switch(bot.id){
    case 'ice':if(one(rival)&&(!last||last==='S20'))return 'T18';break;
    case 'nell':if(bot.visitNumber===1&&last==='S20')return 'T18';break;
    case 'pip':if(p.length===2&&p.every(c=>c==='S20'))return 'T19';break;
    case 'ivy':if(last==='S19')return 'T20';break;
    case 'ada':if(last==='S1'||last==='S5')return 'T18';break;
    case 'flo':if(three(rival)&&last==='S20')return 'T19';break;
    case 'lex':if(p.length===2&&p.every(c=>c==='S20'))return 'T18';break;
    case 'zap':if(last==='S19'&&three(rival))return 'T20';break;
  }
}

// Work backwards from a preferred double. Only ordinary trebles here.
// Double-double, bull and named sequences have their own priority.
function via(rem,d){
  const n=(rem-2*d)/3;
  return Number.isInteger(n)&&n>=9&&n<=20?'T'+n:null;
}
function pairAim(bot,rem,left,rival,prior,lane,golden){
  if(rem<61||rem>100||!two(rem))return;
  const fav=via(rem,Number(bot.favDouble.slice(1)));
  const tops=via(rem,20),ten=via(rem,10);
  const last=prior.at(-1),pressed=three(rival);
  // With two in hand under pressure, keep the single-to-bull escape
  // where it exists. With three darts, protect a live single miss.
  // Keep at least eight on the favoured line. Do not manufacture D1.
  const candidates=options[1][rem];
  const follow=left===3?two:(pressed||bot.id==='vera')?one:null;
  const protect=follow&&golden&&follow(rem-alternate(golden));
  function pick(...list){
    return list.find(code=>code&&candidates.includes(code)&&rem-bedValue(code)>=8&&
      (!protect||follow(rem-alternate(code))));
  }
  switch(bot.id){
    case 'silk':return pick(tops,lane);
    case 'dot':return pick(fav,via(rem,8),via(rem,4));
    case 'flash':return pick('T20',!last&&fav);
    case 'kit':return pick(left===3&&lane,fav);
    case 'ice':return pick(one(rival)&&[70,82,86,90].includes(rem)&&'BULL',fav);
    case 'gauge':return pick(last==='T20'&&'T20',fav);
    case 'chip':return pick(tops,ten);
    case 'rory':return pick(lane==='T19'&&lane,fav,last&&'T19');
    case 'len':return pick(last?.startsWith('T')&&last,tops,ten);
    case 'mo':return pick(fav,last&&'T'+last.slice(1),via(rem,9));
    case 'nell':return pick(fav,rem>=78&&'T18');
    case 'marge':return pick(lane,tops);
    case 'pip':return pick(fav,'T19');
    case 'brock':return pick(!pressed&&fav,!pressed&&via(rem,8));
    case 'ida':return pick(fav,via(rem,8),tops);
    case 'reg':return pick(tops,'T20');
    case 'vera':return pick(lane==='T19'&&lane,fav);
    case 'basil':return pick(lane==='T19'&&lane,fav);
    case 'ezra':return pick(via(rem,25),fav); // Finish on bull.
    case 'dino':return pick(lane,fav);
    case 'nora':return pick(ten,tops);
    case 'eli':return pick(last==='T20'&&'T20','T19',fav);
    case 'pearl':return pick(rem>=74&&'BULL',left===3&&'25',lane);
    case 'rhea':return pick('T20',fav);
    case 'frank':return pick(last&&'T'+last.slice(1),fav);
    case 'gus':return pick(pressed&&'T20',tops);
    case 'ada':return pick(fav,rem>=78&&'T18');
    case 'raf':return pick('T20');
    case 'pat':return pick(fav,via(rem,8),via(rem,4),ten);
    case 'stan':return pick(fav,pressed&&'T19');
    case 'ivy':return pick(fav,'T19');
    case 'vito':return pick('T20',fav);
    case 'flo':return pick(pressed&&fav);
    case 'tess':return pick(last&&lane,fav);
    case 'alf':return pick(lane==='T18'&&lane,last==='S20'&&'T20',tops);
    case 'joy':return pick(one(rival)&&lane,tops);
    case 'lex':return pick(fav,rem>=86&&'T18');
    case 'remy':return pick(fav,lane);
    case 'riff':return pick(tops,last==='T20'&&'T20',ten);
  }
}

// If this visit cannot finish, some rivals try to leave the very score
// they practise. Only trade between big trebles. Never sacrifice a live
// single cover, or exchange an available two-dart out for a longer one.
const rehearsed={
  sal:110,silk:121,mo:141,nell:138,pip:141,ida:117,vera:121,ezra:170,
  nora:100,eli:81,pearl:150,rhea:160,gus:100,ada:86,stan:141,ivy:121,
  lex:96,zap:82,sid:119,riff:141
};
function signatureLeave(id,rem,left,normal){
  const target=rehearsed[id],n=(rem-target)/3;
  if(!Number.isInteger(n)||n<17||n>20)return;
  const next=left===1?three:two;
  if(!next(target)||(!two(target)&&two(rem-bedValue(normal))))return;
  if(!next(rem-n)&&next(rem-alternate(normal)))return;
  return 'T'+n;
}

function scoringBed(bot,rem,rival,p){
  const lane=!bot.originalBoard&&cover(bot,rival,p);
  if(lane)return lane;
  const last=p.at(-1);
  switch(bot.id){
    case 'silk':return three(rival)?'T20':'T19';
    case 'dot':return p.includes('S20')?'T19':'T20';
    case 'rory':return p.some(c=>['S1','S5','T1','T5'].includes(c))?'T19':'T20';
    case 'marge':return p.length===2&&p.every(c=>c.endsWith('19'))?'T20':'T19';
    case 'vera':return last==='S20'||last==='T20'?'T19':'T20';
    case 'basil':return p.reduce((n,b)=>n+bedValue(b),rem)-rival>=100?'T19':'T20';
    case 'dino':return ['T20','T19','T18'][p.length];
    case 'tess':return p.some(c=>c==='S20')?'T19':'T20';
    case 'alf':return last==='S5'?'T18':'T20';
    case 'joy':return one(rival)?'T19':'T20';
    default:return bot.firstBed||'T20';
  }
}
// Kit changes scoring lanes with his flights but keeps coming back to
// D16. Older replies and draws used his base player's tops-first list.
const kitDoubles=[32,40,36,16,8];
function setupDoubles(bot){
  return bot.id==='kit'&&!bot.originalBoard&&!bot.classicSetup?kitDoubles:bot.favoriteDoubles;
}
function commonLeave(bot,rem){
  if(!bot.originalBoard&&bot.id==='nora'&&rem>40)return 'S'+(rem-40);
  for(const dbl of setupDoubles(bot))if(rem-dbl>=1&&rem-dbl<=20)return 'S'+(rem-dbl);
  // Low odd scores where the usual doubles have fallen away.
  if(rem<40)return 'S'+(rem-(rem>=5?4:2));
  return null;
}
function alternate(code){
  return code==='BULL'?25:code==='25'?50:+code.slice(1);
}

// Look as far as the end of the next visit. From 290 with two in hand
// T19 leaves 233, out of range even with a perfect last dart.
const big=['T20','T19','T18','T17','T16'];
function prepareReturn(bot,rem,left,rival,prior,normal){
  if(rem>230){
    if(!canLeaveFinish(rem,left))return normal;
    // From 249, even a single 19 keeps a path open via 230. A single
    // 20 leaves 229. From 308 with three the same test favours 18.
    const next=score=>canLeaveFinish(rem-score,left-1);
    // With time to spare, keep a personal line that can still get there.
    // Marge can start on 19 from 301, but must move up from 350.
    if(!three(rival)&&next(bedValue(normal)))return normal;
    const lanes=[normal,...big,'BULL'].filter(c=>next(bedValue(c)));
    return lanes.find(c=>next(alternate(c)))||lanes[0];
  }
  // Remy's next visit uses the other plan, even when the switch occurs
  // between the setup single and the double it leaves.
  const doubles=bot.id==='remy'?(bot.visitNumber%2?[32,16,8,40,20]:[40,20,32,16]):setupDoubles(bot);
  if(left>1){
    // Once the visit cannot win, the methodical players work back from
    // their next opening double. The scoring specialists keep the marker.
    if(left!==2||normal==='BULL'||rem-doubles[0]>120||
      three(rival)&&rem-bedValue(normal)<=60||
      !['dot','brock','ida','pat','pip','nell','stan','lex','ada','len','nora','reg','sid','remy'].includes(bot.id))return normal;
    for(const first of [normal,...big]){
      const rest=rem-bedValue(first);
      if(!two(rest)||two(rem-alternate(normal))&&!two(rem-alternate(first)))continue;
      const last=guestAim(bot,rest,1,rival,[...prior,first]);
      if(rest-bedValue(last)===doubles[0])return first;
    }
    return normal;
  }
  if(rem<=60)return bot.id==='remy'?commonLeave({...bot,favoriteDoubles:doubles},rem):normal;
  const likesBull=['sal','pearl','ezra','ivy'].includes(bot.id)||bot.id==='ice'&&one(rival);
  if(rem>100){
    // Keep a shorter return when it costs no single cover. A player
    // who fancies the bull can leave it directly from 101/104/107/110.
    if(likesBull&&two(rem))return options[1][rem][0];
    if(three(rem)&&!two(rem-bedValue(normal))){
      return big.find(c=>two(rem-bedValue(c))&&three(rem-alternate(c)))||normal;
    }
    return normal;
  }
  if(rem===61||rem===99)return normal;
  // With no dart to finish, D16 is a much better leave than D7.
  // Inside it leaves D8. Inside D7 leaves seven and another setup.
  const clean=options[1][rem].filter(c=>{
    const rest=rem-bedValue(c);
    return rest>=8&&rest%4===0&&(c.startsWith('T')&&+c.slice(1)>=8||
      c==='25'&&rem===65||c==='BULL'&&(likesBull||bot.id==='zap'));
  });
  if(bot.id==='zap'&&clean.includes('BULL'))return 'BULL';
  for(const n of doubles){
    const first=clean.find(c=>rem-bedValue(c)===n);
    if(first)return first;
  }
  return clean.includes(normal)?normal:clean[0]||normal;
}

// Work out the actual second choice after each plausible opener. A player
// who wants tops should not switch to a route that *could* leave tops if
// their own next dart would go elsewhere. No landing is assumed in play.
const openers=[];
for(let from=101;from<=170;from++){
  const audit=BOARD_AUDIT_101_109.find(a=>a.score===from);
  const lanes=big.filter(c=>options[2][from].includes(c)&&
    (audit?audit.winners.includes(c):!TON_PLUS_BY_SCORE[from]?.traps?.[c]));
  const covered=lanes.filter(c=>two(from-alternate(c)));
  openers[from]=covered.length?covered:lanes;
}
function openTon(bot,rem,rival,lane,normal){
  const {id}=bot,pressed=three(rival);
  const bull=['sal','ezra','pearl','zap'].includes(id)||id==='ice'&&one(rival)||id==='flo'&&pressed;
  // 25 leaves 100, 107 or 110. A single in the twenties on 132 or
  // 135 cannot leave a two-dart finish.
  if(bull&&[125,132,135].includes(rem))return 'BULL';
  let paths=openers[rem].map(first=>{
    const after=rem-bedValue(first);
    const next=guestAim(bot,after,2,rival,[first]);
    const leave=after-bedValue(next);
    return {first,next,dbl:leave||after,safe:!leave||one(after-alternate(next))};
  });
  if(paths.length<2)return paths[0]?.first||normal;
  // Under pressure, prefer a big single, a direct dart for the leg or
  // a treble whose single still leaves a shot. Vera always checks this.
  if(pressed||id==='vera'){
    const safe=paths.filter(p=>p.safe);
    if(safe.length)paths=safe;
  }
  const pick=test=>paths.find(test)?.first;
  const home=pick(p=>p.first===lane);
  const favourite=pick(p=>p.dbl===2*Number(bot.favDouble.slice(1)));
  const repeat=pick(p=>p.first===p.next);
  const centre=pick(p=>p.dbl===50);
  switch(id){
    case 'sal':case 'ezra':return centre||home||paths[0].first;
    case 'pearl':case 'zap':return pick(p=>p.next==='BULL')||home||paths[0].first;
    case 'ice':if(one(rival)&&centre)return centre;break;
    case 'kit':case 'marge':case 'dino':case 'silk':case 'remy':
      if(home)return home;break;
    case 'joy':case 'basil':if(lane==='T19'&&home)return home;break;
    case 'gauge':case 'len':case 'frank':case 'riff':case 'eli':case 'mo':
      if(repeat)return repeat;break;
    case 'flash':case 'rhea':case 'vito':case 'gus':case 'raf':case 'alf':
      if(home)return home;break;
    case 'chip':{
      const pair=pick(p=>p.next==='D20'&&p.dbl>=32);
      if(pair)return pair;
      break;
    }
  }
  return favourite||home||pick(p=>p.first===normal)||paths[0].first;
}
function setUp(bot,rem,left,bed){
  if(rem<=60)return commonLeave(bot,rem);
  if(left===1&&rem>=62&&rem<=70)return getOneDartSetup62to70(rem).bed;
  if(left===1&&rem===61)return '25';
  // An exact double next turn is worth more than an extra few points.
  if(rem<=100){
    const leave=options[1][rem].find(c=>c[0]==='T'&&rem-bedValue(c)===+bot.favDouble.slice(1)*2);
    if(leave)return leave;
    const good=options[1][rem].find(c=>c[0]==='T'&&rem-bedValue(c)!==50);
    if(good)return good;
  }
  const next=left===1?three:two;
  const picks=[bed,'T20','T19','T18','T17','T16','BULL','T15','25'];
  const live=picks.filter(c=>next(rem-bedValue(c)));
  // Don't leave a bogey after a single if another scoring target covers it.
  if(live.length)return live.find(c=>next(rem-alternate(c)))||live[0];
  if(left>1&&rem<=230){
    const covered=picks.filter(c=>three(rem-bedValue(c)));
    return covered.find(c=>three(rem-alternate(c)))||covered[0]||bed;
  }
  return bed;
}
export function guestAim(bot,rem,left,rival,prior=[]){
  const id=bot.id;
  const current=!bot.originalBoard&&!bot.classicSetup;
  if(rem===50){
    // With one dart and a rival needing all three, Vic backs himself
    // to get another visit on D16. A risky public choice, never a forced miss.
    if(id==='silk'&&left===1&&rival>=131&&three(rival))return 'S18';
    if(left===1||two(rival)||bot.bullAggression>=.6)return 'BULL';
    if(!bot.originalBoard&&id==='nora')return 'S10';
    return 'S18';
  }
  if(left>=2&&id==='sal'){
    if(rem>=51&&rem<=70)return 'S'+(rem-50);
    if(rem===75)return '25';
    if(rem>=80&&rem<=110&&(rem-50)%3===0&&(!current||left===2||rem<=100))return 'T'+((rem-50)/3);
  }
  if(id==='chip'&&left>=2&&rem>=72&&rem<=80&&rem%2===0)return 'D20';
  if(one(rem)){
    if(id==='chip'&&prior.at(-1)==='D20')return 'D'+(rem/2);
    // Brock protects a lead. Once caught he wants the direct shot,
    // even if an inside miss means another single before a double.
    const caught=id==='brock'&&(current?rival<=rem:rival===rem);
    if(left>=2 && bot.smartSplit && !caught && [6,10,14,18,22,26,30,34,38].includes(rem)){
      return 'S'+(rem-[32,16,8,4].find(n=>n<rem));
    }
    return 'D'+(rem/2);
  }

  const preferred=scoringBed(bot,rem,rival,prior);
  if(left===1||!three(rem)||left===2&&!two(rem)){
    const normal=setUp(bot,rem,left,preferred);
    if(!bot.originalBoard&&rem>100&&rem<=230){
      const leave=signatureLeave(bot.id,rem,left,normal);
      if(leave)return leave;
    }
    return current?prepareReturn(bot,rem,left,rival,prior,normal):normal;
  }
  const routes=options[left-1][rem];
  const mark=favouriteRoutes[id]?.[rem];
  // T17 on 101 is essential with two darts. With a third in hand,
  // prefer a wedge whose neighbouring singles don't leave a dead 99.
  if(mark&&routes.includes(mark)&&(!current||left===2||rem<101||rem>109||openers[rem].includes(mark)))return mark;
  if(id==='zap'&&one(rem-50)&&routes.includes('BULL'))return 'BULL';
  if(rem<=60)return commonLeave(bot,rem);
  const golden=G44_BY_SCORE[rem]?.route?.[0];
  if(!bot.originalBoard){
    const pair=pairAim(bot,rem,left,rival,prior,preferred,golden);
    if(pair)return pair;
  }
  const pro=rem>100&&left===3?(TON_PLUS_BY_SCORE[rem]?.open?.[0]||BOARD_AUDIT_101_109.find(item=>item.score===rem)?.best):null;
  const picks=[pro,golden,preferred,...routes].filter(c=>routes.includes(c));
  if(current&&left===3&&rem>100)return openTon(bot,rem,rival,preferred,picks[0]);
  if(id==='vera'&&left===3){
    const covered=picks.find(c=>two(rem-alternate(c)));
    if(covered)return covered;
  }
  return picks[0];
}

// Sid always takes a direct finish, including bull. Reconstruct the
// earlier leaves from public marks only. A missed D13 followed by a
// single to repair the split is still a second look at a double.
function secondLook(rem,prior){
  for(let i=prior.length-1;i>=0;i--){
    rem+=bedValue(prior[i]);
    if(one(rem))return true;
  }
  return false;
}
// Grouping changes the spread BEFORE sampling. A hot streak never guarantees
// the next dart. No result can move after it has left the player's hand.
export function guestSpread(bot,rem,rival,aim,match,prior){
  const last=prior.at(-1), scoring=aim[0]==='T';
  // These players go straight for an available double. On 50
  // they can choose a lay-up, which mustn't count as a missed double.
  const previous=rem+bedValue(last);
  const retry=match&&last&&previous!==50&&one(previous);
  switch(bot.id){
    case 'sal':return match&&prior.reduce((n,b)=>n+bedValue(b),rem)-rival>=100?.78:aim==='BULL'&&rival>100?1.11:1;
    case 'silk':return aim==='D20'?.86:aim==='T19'&&last==='S7'?1.19:1;
    case 'dot':return match?([1.19,1,.81][prior.length]??1):1;
    case 'flash':return aim==='T20'?last==='T20'?.81:['S5','S1','T1','T5'].includes(last)?1.31:1:1;
    case 'kit':return scoring&&rem>190?(prior.length===0&&bot.visitNumber>1?1.22:prior.length===2?.82:1):1;
    case 'ice':return match?(one(rival)?.76:prior.length&&rival-rem>=90?1.19:1):1;
    case 'gauge':return aim==='T20'?['S1','S5'].includes(last)?1.20:1-.15*prior.filter(b=>b==='T20').length:1;
    case 'chip':return match?(rem<=4?1.27:last==='D20'?.73:1):1;
    case 'rory':return aim==='T19'&&['S1','S5','T1','T5'].includes(last)?.76:scoring&&rival-rem>=100?1.24:1;
    case 'mo':return scoring&&last?(last.slice(1)===aim.slice(1)?.84:rem>170?1.19:1):1;
    case 'nell':
      if(aim==='D12'&&prior.join(' ')==='T20 T18')return .72;
      if(!bot.classicScatter&&bot.visitNumber===1&&rem>170&&last==='S20'&&aim==='T18')return .90;
      return scoring&&!prior.length&&rival-rem>=100?1.23:1;
    case 'marge':return scoring&&prior.length===2&&prior.every(p=>p.endsWith('19'))&&aim==='T20'?.72:
      scoring&&last&&!last.endsWith('19')?1.22:1;
    case 'brock':return scoring&&rival-rem>=100?1.23:match&&rival===rem?.85:1;
    case 'len':return match&&last==='MISS'?1.27:last===aim&&scoring?.79:aim==='D20'&&last?.startsWith('S')?.74:1;
    case 'pip':return [1.07,1,.84][prior.length];
    case 'ida':return aim==='D16'?.78:match&&rem<=4?1.22:1;
    case 'reg':return match?(prior.length?1.25:.76):1;
    case 'vera':return aim==='T19'?(last==='S20'?.77:last==='T20'?1.23:1):1;
    case 'basil':{
      if(!scoring)return 1;
      if(['S1','S5','T1','T5'].includes(last))return 1.27;
      const deficit=prior.reduce((n,b)=>n+bedValue(b),rem)-rival;
      return deficit>=100?1-.128*prior.length:1;
    }
    case 'ezra':return aim==='BULL'?.82:aim[0]==='S'&&one(rem-bedValue(aim))&&three(rival)?1.32:1;
    case 'dino':return match&&rival-rem>=100?1.28:scoring&&prior.length&&
      prior.every((c,i)=>c.slice(1)===String(20-i))?1-.119*prior.length:1;
    case 'nora':return match?(aim==='D10'?.75:aim==='D20'?.88:!prior.length?1.21:1):1;
    case 'eli':return last==='T20'?.77:scoring&&['S1','S5','T1','T5'].includes(last)?1.31:1;
    case 'pearl':return last==='25'?1.24:aim==='BULL'&&last==='BULL'?.88-.07*prior.length:1;
    case 'rhea':return scoring&&prior.length<2?.89:match&&three(rival)&&prior.join(' ')==='T20 T20'?1.31:1;
    case 'frank':{
      if(!scoring||!last)return 1;
      if(['S1','S5','T1','T5','MISS'].includes(last))return 1.25;
      return prior.every(c=>c.slice(1)===aim.slice(1))?1-.1*prior.length:1;
    }
    case 'gus':return retry?1.32:three(rival)?(aim==='D20'?.70:aim==='T20'?.85:1):1;
    case 'ada':return retry?1.24:bot.visitNumber===1?.78:match&&last?.startsWith('T')?.81:1;
    case 'raf':return aim==='T20'?(last==='T20'?.76:.86):match?(rival-rem>=80?1.27:1.12):1;
    case 'pat':{
      if(match&&last?.startsWith('S')&&[32,16,8,4].includes(rem))return .73;
      if(match&&prior.length===2&&rem%4!==0&&rem!==50)return 1.32;
      return scoring&&['S5','S1','T1','T5','MISS'].includes(last)?.81:1;
    }
    case 'stan':return rival<=50?.82:match&&!last&&rival-rem>=80?1.29:1;
    case 'ivy':{
      if(aim==='BULL'&&last==='S11')return .72;
      if(!bot.classicScatter&&rem>230&&prior.length===1&&last==='S19'&&aim==='T20')return .92;
      // The prior score and two darts on the board tell us that the
      // intended 11 didn't land. A later turn starts fresh.
      return prior.length===2&&previous===61&&last!=='S11'?1.27:1;
    }
    case 'vito':return prior.join(' ')==='T20 T20'?1.45:aim==='T20'&&last==='T20'?.79:1;
    case 'flo':return three(rival)?.85:!last&&bot.visitNumber===1?1.25:1;
    case 'tess':{
      if(!scoring||!last)return 1;
      if(aim==='T19'&&last==='S20')return .74;
      return prior[0]==='S20'&&last!=='S20'&&!last.endsWith('19')?1.21:1;
    }
    case 'alf':return last==='S20'&&aim==='T20'?.74:last==='S5'&&aim==='T18'?1.29:1;
    case 'joy':return rem-rival>=100&&scoring?.86:match&&rival-rem>=100?1.28:1;
    case 'lex':return match?(!last?1.22:three(rival)&&prior.length===2?.66:1):1;
    case 'remy':return !last&&bot.visitNumber>1?1.22:
      (match&&aim===bot.favDouble||scoring&&aim===bot.firstBed&&last===aim)?.81:1;
    case 'riff':
      // Hitting S20 with a dart for tops forces a fast change of line.
      // Starting a fresh turn on tens carries no such penalty.
      if(match)return aim==='D20'?.79:aim==='D10'&&last==='S20'?1.29:1;
      return scoring&&last===aim?.78:1;
    case 'sid':return match?(secondLook(rem,prior)?1.36:aim==='D13'?.70:.81):1;
    case 'zap':return match?(last==='BULL'?.74:retry?1.32:1):1;
    default:return 1;
  }
}

export function gapForShot(bot,gap,t,index,prior){
  if(!index)return 0;
  if(bot.id==='sid'&&t.isMatchDart)return gap+(secondLook(t.aimed.value,prior)?-.162:.197);
  if(bot.id==='dot'&&t.isMatchDart)return gap+.13;
  if(bot.id==='kit'&&index===1&&bot.visitNumber>1)return gap+.11;
  if(bot.id==='rory'&&['S1','S5'].includes(prior.at(-1)))return gap+.13;
  if(bot.id==='rhea'&&prior.length===2&&prior.every(c=>c==='T20'))return gap*.72;
  if(bot.id==='frank')return gap+(['S1','S5','T1','T5','MISS'].includes(prior.at(-1))?.23:0);
  if(bot.id==='gus'&&t.isMatchDart)return gap+.16;
  if(bot.id==='ada'&&t.isMatchDart){
    // The time she takes to measure a double disappears on a retry.
    const rem=t.aimed.value+bedValue(prior.at(-1));
    return gap+(one(rem)&&rem!==50?-.08:.39);
  }
  if(bot.id==='len'&&prior.at(-1)?.startsWith('T'))return gap+.17;
  if(bot.id==='reg'&&t.isMatchDart)return gap+.12;
  if(bot.id==='vera'&&t.aimed.code==='T19'&&prior.at(-1)?.endsWith('20'))return gap+.12;
  if(bot.id==='basil'&&prior.every(d=>d.endsWith('19')))return gap-.067*index;
  if(bot.id==='ezra'&&t.aimed.code==='BULL')return gap+.23;
  if(bot.id==='eli'&&prior.at(-1)==='T20')return Math.max(.88,gap-.19);
  if(bot.id==='pearl'&&prior.at(-1)==='25')return gap+.22;
  if(bot.id==='raf'&&prior.at(-1)==='T20'&&t.aimed.code==='T20')return gap-.096;
  if(bot.id==='pat')return gap+(t.isMatchDart?.21:.094);
  if(bot.id==='stan')return gap;
  if(bot.id==='ivy'&&prior.at(-1)==='S11'&&t.aimed.code==='BULL')return gap+.26;
  if(bot.id==='vito'&&prior.join(' ')==='T20 T20')return gap+.14;
  if(bot.id==='flo'&&t.isMatchDart)return gap-.12;
  if(bot.id==='tess')return gap;
  if(bot.id==='alf'&&prior.at(-1)==='S5')return gap+.17;
  if(bot.id==='joy'&&t.aimed.code==='T19')return gap-.085;
  if(bot.id==='lex'&&t.isMatchDart&&index===2)return gap+.21;
  if(bot.id==='remy')return gap+(bot.visitNumber%2===0?.12:-.08);
  if(bot.id==='zap'&&t.isMatchDart)return gap+(prior.at(-1)==='BULL'?.16:-.092);
  if(bot.id==='dino')return index===1?gap*.88:gap*1.12;
  // Hold the line for a follow-up and take a fresh look when switching
  // beds. This depends only on the previous hit and the intended target.
  const same=prior.at(-1)===t.aimed.code;
  const reset=same?-.066:t.isMatchDart?.119:.033;
  return Math.max(.96,gap+reset);
}
