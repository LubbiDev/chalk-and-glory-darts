// Darts in hand, the chosen bed and the physical landing are three
// different facts. A good decision can miss. A poor one can get lucky.
import {parseBedCode,bedValue,resolve501Dart,getRealOcheAdvice,audit501Decision,matchMaximumOn,nineDartLine,canLeaveFinish,BOGEY_NUMBERS,isBogeyWatchScore,getBogeyCoverInfo} from '../engine.mjs?v=183';
import {exampleOut,canFinish,tryBed} from './academy.mjs?v=183';
import {call,exchange} from './calls.mjs?v=183';
import {wireReview} from './review.mjs?v=183';
import {programme} from './programme.mjs?v=183';
import {rivalById} from './circuit.mjs?v=183';

// The locker, pause screen and commentary box all edit the same preference.
export const boothModes=Object.freeze({stadium:'Tour & club',all:'All matches',captions:'Text only',off:'Off'});

const legal=/^(?:[SDT](?:[1-9]|1\d|20)|BULL|25)$/;
const fmt=n=>n===50?'bull':n===40?'tops':'D'+n/2;
const path=a=>a.join(' → ');
const routes=new Map();
const none=Object.freeze([]);
function next(from,left){
  if(!canFinish(from,left))return none;
  const key=from*4+left;
  if(!routes.has(key))routes.set(key,Object.freeze(exampleOut(from,left)));
  return routes.get(key);
}
// One dart on 60, for instance, calls for a setup. The correction
// must be playable with the darts the player actually held.
function setup(from){
  const suggested=getRealOcheAdvice(from,1).route[0];
  return [suggested,...Array.from({length:20},(_,i)=>'S'+(20-i))].find(code=>
    legal.test(code)&&canFinish(from-bedValue(code),1));
}
const pressure=m=>canFinish(m.rivalScore,3)&&m.rivalIsIn!==false;
// A shot at a double and a three-dart checkout are different threats.
// Report the minimum on the other board, never a player's odds or motive.
const direct=n=>n===50?'The bull':n===40?'Tops':fmt(n);
function trade(from,code,n,away){
  const reply=canFinish(away,1)?' They have '+fmt(away)+'.':
    canFinish(away,2)?' They need at least two darts for '+away+'.':
    canFinish(away,3)?' They need all three for '+away+'.':'';
  return direct(from)+' wins now. '+code+' leaves '+(canFinish(n,1)?fmt(n)+' if you return':n)+'.'+reply;
}
const label={choice:'The choice',execution:'The throw',risk:'The cover',positive:'Good thinking',info:'The route'};

export function reviewChoice(shot){
  if(!shot||shot.lab||shot.special||shot.opening||shot.ignoredNotIn)return null;
  const {from,left,aim,hit}=shot;
  if(!Number.isSafeInteger(from)||from<2||from>230||![1,2,3].includes(left)||
    !legal.test(aim)||(!legal.test(hit)&&hit!=='MISS'))return null;
  const plan=resolve501Dart(from,from,parseBedCode(aim));
  const actual=resolve501Dart(from,from,parseBedCode(hit));
  const target=plan.rawRem,rem=actual.rawRem,spare=left-1;
  const out=next(from,left);
  const proof=(id,detail,kind='info',rank=2,route=out,recovery)=>call(id,detail,rank,{
    kind,label:id==='bail'?'The risk':label[kind],ordinal:shot.ordinal,aim,hit,from,left,route,recovery,
    result:actual.isWin?'Game shot':actual.isBust?'Bust':rem+' left'
  });
  const targetText=target<0?aim+' is '+(-target)+' too many':target===1?
    aim+' leaves one':aim+' reaches zero on a '+(aim==='25'?'single':aim[0]==='T'?'treble':'single');
  if(aim!==hit&&actual.isWin)return proof('rescue',hit+' wins the leg.','positive',4,[hit]);
  if(plan.isBust){
    const id=target===1?'odd':target===0?'straight':'bust';
    if(out.length)return proof(id,targetText+'. Try '+path(out)+'.','choice',7);
    const set=setup(from);
    return set?proof(id,targetText+'. '+set+' leaves '+fmt(from-bedValue(set))+' next visit.','choice',7,[set]):null;
  }
  if(out.length&&!plan.isWin&&!canFinish(target,spare)){
    // On the last dart a player may deliberately set up a different
    // double. Describe the gamble without writing it off as a mistake.
    if(!spare){
      const away=shot.rivalOutside?null:shot.rival;
      if(!canFinish(away,3)&&!canFinish(target,1))return null;
      if(aim!==hit)return proof('chalk',aim+' would leave '+target+'. '+hit+(actual.isBust?' busts.':' left '+rem+'.'));
      const urgent=canFinish(away,1);
      return proof(urgent?'bail':'chalk',trade(from,aim,target,away),urgent?'risk':'info',urgent?3:2);
    }
    const alt=path(out);
    const why=spare===1?'One dart cannot take out '+target+'.':target+' needs more than two darts.';
    return proof(out.at(-1)==='BULL'&&left===2?'bull':'bad',aim+' leaves '+target+'. '+why+' Try '+alt+'.','choice',7);
  }
  if(left===1&&aim!==hit&&BOGEY_NUMBERS.has(target)&&!actual.isBust&&canFinish(rem,3)){
    const safer=isBogeyWatchScore(from)?getBogeyCoverInfo(from).single:
      ['S20','S19','S18','S17','T20','T19','T18','T17','BULL',hit].find(c=>legal.test(c)&&canFinish(from-bedValue(c),3));
    if(!safer)return null;
    const cover=safer===hit?'':(' '+safer+' leaves '+(from-bedValue(safer))+'.');
    return proof('riskPaid',hit+' left '+rem+'. '+aim+' would have left '+target+'.'+cover,'choice',5,[safer]);
  }
  if(left===1&&isBogeyWatchScore(from)){
    const {single,targetLeave}=getBogeyCoverInfo(from);
    const safer=single+' leaves '+targetLeave;
    if(BOGEY_NUMBERS.has(target))
      return proof('bogey',aim+' leaves '+target+'. '+safer+'.','choice',7,[single]);
    if(aim==='BULL'&&BOGEY_NUMBERS.has(from-25)||aim[0]==='T'&&BOGEY_NUMBERS.has(from-Number(aim.slice(1)))){
      const s=aim==='BULL'?'25':'S'+aim.slice(1);
      if(hit===s)return proof('bogey',s+' left '+rem+'. '+safer+'.','risk',6,[single]);
      return proof(aim==='BULL'?'outer':'risk',s+' leaves '+(from-bedValue(s))+'. '+safer+'.','risk',3,[single]);
    }
    if(canFinish(rem,3)&&!actual.isBust&&/^[SDT]/.test(aim)&&hit.slice(1)===aim.slice(1)&&aim.slice(1)===single.slice(1))
      return proof('cover',hit+' leaves '+rem+'. S20 would leave '+(from-20)+'.','positive',3,[hit]);
  }
  if(left===1&&BOGEY_NUMBERS.has(target)){
    const set=['S20','S19','S18','S17','T20','T19','T18','T17','BULL'].find(c=>canFinish(from-bedValue(c),3));
    if(set)return proof('bogey',aim+' leaves '+target+'. '+set+' leaves '+(from-bedValue(set))+'.','choice',7,[set]);
  }
  if(!out.length)return null;
  if(aim!==hit){
    const wire=wireReview(shot);
    if(plan.isWin&&wire?.other===aim&&wire.mm<=2.5){
      return proof('narrow',aim+' wins. '+hit+' was '+wire.gap+' across the wire.','execution',5,[aim]);
    }
    if(!actual.isBust&&canFinish(rem,spare)){
      const after=from===38&&aim==='D19'&&hit==='S19'?['S3','D8']:next(rem,spare);
      if(from===56&&rem===40&&hit==='S16'&&aim==='T16')
        return proof('switch','56 − 16 = 40. Tops is D20.','positive',4,[hit,...after]);
      return proof('recovery',hit+' leaves '+rem+'. '+path(after)+' still wins.','execution',4,[aim,...next(target,spare)], [hit,...after]);
    }
    const why=plan.isWin?aim+' wins.':aim+' leaves '+target+' for '+path(next(target,spare))+'.';
    return proof('plan',why+' '+hit+(actual.isBust?' busts.':' leaves '+rem+'.'),'execution',4,[aim,...next(target,spare)]);
  }
  if((from===38||from===50)&&spare&&canFinish(rem,1)){
    const turns=spare===1?'one dart':'two darts';
    return proof('option',direct(from)+' wins now. '+aim+' leaves '+turns+' at '+fmt(rem)+'.','info',2,[aim,...next(rem,1)]);
  }
  if(!actual.isWin&&!canFinish(from,1)&&canFinish(rem,1)&&rem%4===0){
    if(from===56&&aim==='S16')return proof('switch','56 − 16 = 40. Tops is D20.','positive',3,['S16','D20']);
    return proof('double',aim+' leaves '+fmt(rem)+'. At D'+rem/2+', S'+rem/2+' leaves D'+rem/4+'.','positive',1,[aim,'D'+rem/2]);
  }
  return null;
}

// Drills deliberately reward a particular technique. A match has a
// broader brief. Keep legal alternatives, number choices and informed
// risks distinct from mathematically dead routes in the IQ score.
export function matchAdvice(rem,left,aim,away,name,fav,settings){
  const audit=audit501Decision(rem,left,aim,away,name,fav,settings);
  if(!audit||audit.grade!=='bad')return audit;
  const play=resolve501Dart(rem,rem,aim);
  if(play.isBust)return audit;
  const leave=play.newRem;
  const alt=(tag,msg)=>({grade:'alt',tag,msg});
  if(play.isWin)return alt('BULL OUT','The bull wins. With time to spare, S18 leaves D16 too.');
  if(BOGEY_NUMBERS.has(leave)&&left===1)return audit;
  if(audit.trapDrift||audit.tag==='SPLASH TRAP'){
    // A cover risk only makes sense when the intended bed works.
    if(canFinish(leave,left===1?3:left-1)){
      const drift=audit.trapDrift;
      const onMiss=drift&&legal.test(drift)?resolve501Dart(rem,rem,parseBedCode(drift)):null;
      return alt('WATCH THE MISS',onMiss?
        aim.code+' leaves '+leave+'. A slip into '+drift+(onMiss.isBust?' busts.':' leaves '+onMiss.newRem+'.'):
        aim.code+' leaves '+leave+'. '+audit.msg);
    }
  }
  if(left===1&&canFinish(leave,1)){
    if(canFinish(rem,1))return alt('SET FOR NEXT TIME',trade(rem,aim.code,leave,away));
    return alt('SET FOR NEXT TIME',aim.code+' leaves '+fmt(leave)+' when you come back.');
  }
  if(canFinish(leave,left-1)){
    const out=next(leave,left-1);
    const straight=canFinish(rem,1)?' You could also win immediately on '+fmt(rem)+'.':'';
    return alt('LIVE ROUTE',aim.code+' leaves '+leave+'. '+path(out)+' still wins.'+straight);
  }
  return audit;
}
// Only the public score before this leg counts. In particular, 4–4 in
// Blackpool still requires a break. At 5–5 the next leg decides it.
function scoreline(e){
  const pair=a=>Array.isArray(a)&&a.length===2&&a.every(n=>Number.isSafeInteger(n)&&n>=0);
  const {legs,sets,clear,limit=6}=e?.rule||{};
  return e?.kind==='tour'&&Number.isInteger(legs)&&legs>0&&Number.isInteger(sets)&&sets>0&&
    pair(e.legs)&&pair(e.sets)&&e.sets.every(n=>n<sets)&&
    (clear?Number.isSafeInteger(limit)&&limit>=legs&&Math.max(...e.legs)<limit&&(Math.max(...e.legs)<legs||Math.abs(e.legs[0]-e.legs[1])<2):e.legs.every(n=>n<legs));
}
function stakes(e,side){
  if(!scoreline(e))return null;
  const {legs,sets,rule}=e;
  const win=legs[side]+1;
  if(win<rule.legs||rule.clear&&win<legs[1-side]+2&&win!==(rule.limit??6))return null;
  return sets[side]+1===rule.sets?'match':'set';
}
export function isTitleDart(e,side=0){
  if(e?.kind==='cup')return e.round==='Final';
  return e?.rule?.title==='Final'&&stakes(e,side)==='match';
}

// The dart in hand can win a leg, a set, a match or a trophy. The score
// before the leg is the only evidence needed. A single league fixture
// cannot by itself prove the destination of a season title.
export function checkoutStake(m,side=0){
  const e=m?.event;
  if(!m||m.festival||e?.special||![0,1].includes(side))return 'leg';
  if(isTitleDart(e,side))return 'title';
  if(e?.kind==='tour')return stakes(e,side)||(e.rule?.multi?'game':'leg');
  if(['cup','league','night'].includes(e?.kind))return 'match';
  // Pub Night can also be played for Academy stars, without a booking.
  if(e?.kind==='friendly'&&e.format==='bo3'||!e&&m.legNum>1){
    const legs=[m.legsYou,m.legsRival];
    // The live result comes before the scorecard is updated. In a
    // replay the same leg may already be included in the series tally.
    if(m.finished&&legs[0]+legs[1]===m.legNum){
      if((m.playerScore===0)===(m.rivalScore===0))return 'leg';
      legs[m.playerScore===0?0:1]--;
    }
    if(m.legNum!=null&&legs[0]+legs[1]!==m.legNum-1)return 'leg';
    if(legs.every(n=>n===0||n===1)&&legs[side]===1)return 'match';
  }
  return 'leg';
}

const deciding=s=>s==='set'||s==='match'||s==='title';
const paired=(local,away)=>away?local+'   ·   '+away:local;
function opposingScore(m){
  if(m.rivalIsIn===false||!Number.isSafeInteger(m.rivalScore)||m.rivalScore<2)return '';
  const name=m.event?.partner?'Rivals':rivalById(m.event?.rival)?.short||'Opponent';
  return name+' '+m.rivalScore;
}
function sameLanding(shot,hit,left,rem){
  return shot&&shot.left===left&&shot.hit===hit&&shot.after===rem&&
    !shot.won&&!shot.bust&&!shot.opening&&!shot.lab&&!shot.special&&!shot.ignoredNotIn&&
    (hit==='MISS'||legal.test(hit))&&shot.from-bedValue(hit)===rem;
}
function missedDouble(shot,hit,left,rem){
  return sameLanding(shot,hit,left,rem)&&canFinish(shot.from,1)&&shot.aim===(shot.from===50?'BULL':'D'+shot.from/2);
}

function nextLeg(e){
  if(!scoreline(e))return null;
  const {legs,sets,rule}=e,played=legs[0]+legs[1],completed=sets[0]+sets[1];
  if(rule.clear&&legs[0]===legs[1]){
    if(legs[0]+1===(rule.limit??6))return 'sudden';
    if((rule.limit??6)===6&&legs[0]===4)return 'fourAll';
    if(legs[0]>=rule.legs-1)return 'extra';
    if(!played)return 'clear';
  }
  if(!played&&!completed)return null;
  const home=stakes(e,0),away=stakes(e,1);
  if(home==='match'&&away==='match')return rule.multi?'lastGame':'decider';
  if(rule.multi)return home?'gamePoint':away?'needGame':null;
  if(home==='match')return isTitleDart(e)?'titleBall':'matchBall';
  if(away==='match')return isTitleDart(e,1)?'danger':'stayAlive';
  if(home&&away)return 'setLevel';
  if(home)return 'setBall';
  if(away)return 'saveSet';
  if(!played)return completed===2*(rule.sets-1)?'lastSet':'newSet';
  return 'nextLeg';
}

// A World Tour date is a professional booking, even at a pub venue.
// An older short season has no edition tag and keeps its club cast.
export function professional(event){
  if(event?.kind==='tour')return event.edition===3;
  return !!event?.coverage?.level&&!['pub','home'].includes(event.coverage.level);
}
export function onAir(event,mode){
  if(mode==='off'||!event||event.throwOff||event.boardOnly)return false;
  if(event.kind==='tour'&&Number.isInteger(event.month))return professional(event)||mode==='all';
  if(event.coverage)return professional(event);
  if(event.kind==='friendly')return mode==='all';
  return ['tour','night','cup','league'].includes(event.kind);
}
export function introduction(m){
  const e=m.event;
  if(!e||e.first===false||m.finished||m.dartsThrown||m.awayDarts)return null;
  if(e.throwOff||e.boardOnly)return null;
  let board=[e.title,e.round].filter(Boolean).join(' · ');
  if(['quad','cricket'].includes(e.special))return call(e.special,board);
  const leg=nextLeg(e);
  if(e.rule?.clear&&e.rule.limit&&e.rule.limit!==6){
    if(leg==='sudden')return talk('sudden','des','pressure','Sudden death. One leg to settle it.',board,6);
    if(leg==='clear')return talk('margin','monty','route','First to '+e.rule.legs+', by two. Sudden death at '+(e.rule.limit-1)+' each.',board);
  }
  if(leg==='sudden'||leg==='lastGame')return call(leg,board,5);
  if(leg==='decider'||(isTitleDart(e)&&isTitleDart(e,1))||e.kind==='night')return call('decider',board,4);
  if(leg)return call(leg,m.doubleIn?board+' · Double in':board,3);
  if(e.partner)return call('team',board,2);
  if(m.doubleIn)return call('opener',board,3);
  if(e.kind==='league'||/^Match \d+ of 18/.test(e.round))return call('league',board);
  if(e.mood==='ally_pally')return call('stage',board,2);
  return call(m.legNum>1?'nextLeg':'opening',board);
}

const talk=(id,speaker,beat,line,detail,priority=5)=>({id:'cast-'+id,speaker,beat,line,detail,priority});
const named=m=>{
  const name=rivalById(m.event.rival)?.short;
  return name?name[0]+name.slice(1).toLowerCase():'Your opponent';
};
const tally=pair=>pair.join('–');
const point=n=>n===50?'Bull':n===40?'Tops':'Double '+n/2;
const scoreText=b=>(b.sets?'Sets '+tally(b.sets)+' · ':'')+'Legs '+tally(b.legs);

export function boothBoard(m){
  const e=m?.event;
  if(!e||m.festival||typeof e.first!=='boolean'||e.throwOff||e.boardOnly||e.partner||e.special)return null;
  if(e.kind==='tour'&&professional(e)&&scoreline(e)&&!e.rule.multi){
    const date=programme(e.year,e.tourFormat)[e.month];
    const code=date?.code==='final'?'world':date?.track==='major'?date.code:null;
    return {code,sets:e.rule.sets>1?e.sets.slice():null,legs:e.legs.slice(),stakes:[0,1].map(i=>stakes(e,i)||'leg'),
      final:e.rule.title==='Final',semi:e.rule.title==='Semi-final',sudden:nextLeg(e)==='sudden',clear:!!e.rule.clear,
      place:[e.title,e.round].filter(Boolean).join(' · ')};
  }
  return null;
}

export function boothOpening(m,b,firstFinal){
  if(!b||m.finished||m.dartsThrown||m.awayDarts)return null;
  const {sets,legs,stakes,sudden,semi,code,clear,final}=b;
  const start=m.event.first?'You have the throw.':named(m)+' throws first.';
  const both=stakes.every(x=>x==='match');
  let line,id='opening',priority=4;
  if(semi&&code==='world'&&stakes.includes('match')){
    const debut=stakes.findIndex((s,i)=>s==='match'&&firstFinal?.[i]===true&&!m.event.night);
    line=debut===0?'One leg from your first world final.':debut===1?named(m)+' is one leg from a first world final.':
      both?'One leg for a place in the world final.':stakes[0]==='match'?'You’re a leg from the world final.':named(m)+' needs one leg for the world final.';
    id='worldSemi';priority=6;
  }else if(both){
    const prize=final?'the title':'the match';
    line=(sudden?'Sudden death. ':'')+'One leg for '+prize+'. '+start;
    id=sudden?'sudden':'decider';priority=6;
  }else if(sets?.every(n=>n===2)&&legs.every(n=>n===2)){
    line='Two sets each, two legs each. '+(clear?'You need two clear legs.':start);id='twoAll';
  }else if(stakes.includes('match')){
    const prize=final?'the title':'the match';
    line=stakes[0]==='match'?'A leg here wins you '+prize+'.':named(m)+' needs one leg for '+prize+'.';
    id='matchPoint';
  }else if(stakes.includes('set')){
    line=stakes.every(s=>s==='set')?'One leg for the set. '+start:
      stakes[0]==='set'?'Win this leg and the set is yours.':named(m)+' is a leg from the set.';
    id='setPoint';
  }else if(m.doubleIn){
    line=(code==='gp'&&final?'Grand Prix final. ':'')+'First double or bull counts.';id='entry';
  }else if(clear&&!legs[0]&&!legs[1]&&m.event.kind==='tour'){
    const {rule}=m.event;
    line='First to '+rule.legs+', by two. Sudden death at '+((rule.limit??6)-1)+' each.';id='margin';
  }else if(!legs[0]&&!legs[1]){
    line=(code==='matchplay'?'Blackpool. ':sets?'Set '+(sets[0]+sets[1]+1)+'. ':'')+start;
  }else if(clear&&legs[0]===legs[1]){
    line=tally(legs)+'. Still level. Win by two.';id='margin';
  }else return null;
  return talk(id,'des','pressure',line,b.place,priority);
}

// An opener can be deferred by a call, a pause or a fast first throw.
// Once that throw has gone, use the fixture alone. Never reveal a live total.
export function tourOpening(m,b){
  if(m?.event?.kind!=='tour'||!professional(m.event)||m.finished)return null;
  const e=m.event,place=[e.title,e.round].filter(Boolean).join(' · ');
  // These reminders apply throughout a specialist game and use only its rules.
  if(e.special)return call(e.special,place,4);
  if(e.partner)return call('team',place,4);
  if(!m.dartsThrown&&!m.awayDarts){
    const code=programme(e.year,e.tourFormat)[e.month]?.code;
    if(code==='queue')return talk('queue','des','pressure','One leg. Lose it and you’re out.',place);
    if(code==='pub'&&m.doubleIn&&e.rule?.legs===1)return talk('pub','des','pressure','One leg. Double or bull to start and finish.',place);
    if(e.game==='170'&&b&&!b.stakes.includes('match'))
      return talk('fish','monty','route','Two treble twenties leave the bull. Miss one and you play on.',place);
    if(b?.sets&&b.legs.every(n=>!n)&&b.sets.every(n=>!n)&&!m.doubleIn&&e.rule.legs>1)
      return talk('sets','des','call',e.rule.legs+' legs for a set. '+e.rule.sets+' sets for '+(b.final?'the title.':'the match.'),place);
    const first=boothOpening(m,b);
    if(first)return first;
    if(e.rule?.multi)return call(nextLeg(e)||'opening',place,4);
  }
  return talk('tour','des','call',e.title||'World Tour',e.round,4);
}

// Called at the first public opportunity after both opening visits.
// A later turn or an opening double makes this observation stale.
export function boothOutside(leg){
  if(!leg?.doubleIn||leg.posted!==2||leg.open.some(Boolean)||leg.done)return null;
  return talk('outside','monty','call','Six darts, Des. Neither of them’s started!',
    'Neither player is in · '+tally(leg.scores),6);
}

export const majorPressure=b=>!!b?.code&&b.stakes.some(s=>s==='set'||s==='match');

export function boothDart(m,b,side,rem,ordinary,count=0){
  // Keep a nine or a big fish. Otherwise let the marker and the impacts
  // carry the countdown. A rival's queued visit tells us nothing yet.
  if(majorPressure(b)&&!['setup','eight','fishDart'].includes(ordinary?.id)){
    if(count>=2||side&&count>0||
       ['both','waiting','waitingBull','level','barrel','recovery','matchAgain','setAgain'].includes(ordinary?.id))return null;
    // With three in hand an odd double or the bull may be split.
    // On 38 wait for S6, S18 or the direct win before calling a route.
    if(!count&&canFinish(rem,1)&&(rem===50||rem>=6&&rem%4===2))return null;
  }
  if(!b||(side?m.rivalIsIn:m.playerIsIn)===false||!canFinish(rem,1)||!['set','match'].includes(b.stakes[side])||
    ['setup','eight','fishDart','reprieve','recovery','matchAgain','setAgain','last'].includes(ordinary?.id))return ordinary;
  const prize=b.stakes[side]==='set'?'the set':b.semi&&b.code==='world'?'a place in the world final':
    b.final?'the title':'the match';
  const line=(side?named(m)+' needs '+point(rem).toLowerCase():point(rem))+' for '+prize+'.';
  const other=side?m.playerScore:m.rivalScore;
  const waiting=(side?m.playerIsIn:m.rivalIsIn)!==false&&canFinish(other,3);
  const split=majorPressure(b)&&!side&&count===1;
  const detail=(split?'Two darts':scoreText(b))+(waiting?' · '+(side?'You':named(m))+' on '+other:'');
  const cue=talk((side?'away':'home')+b.stakes[side]+rem,'des','pressure',line,detail,6);
  if(split&&waiting)cue.checkPace=true;
  return cue;
}

export function boothFinish(m,won,partner,visit,b,leg){
  const normal=finishCall(m,won,partner,visit);
  if(!b||partner||['nine','awayNine'].includes(normal.id))return normal;
  const side=won?0:1,card=outCard(m,won,visit),done=leg?.done;
  const confirmed=card&&done&&done.side===side&&done.checkout===card.out&&done.stake===b.stakes[side];
  const held=side===(m.event.first?0:1),stake=b.stakes[side];
  const who=won?'You':named(m);
  const consequence=stake==='leg'?'the leg':stake==='set'?'the set':
    b.semi&&b.code==='world'?'a place in the world final':b.final?'the title':'the match';
  const action=held?'hold':'break';
  const detail=card?card.detail:b.place;
  if(card?.out===170&&['bigfish','awayFish'].includes(normal.id))return normal;
  const verb=action+(won?'':'s'),result=who+' '+verb+' throw';
  // Keep the question before impact and answer it after the score is posted.
  // Never infer a missed double from the leave or the target suggested by a guide.
  if(confirmed&&done.punished){
    const n=done.earlier.misses.length;
    const missed=done.earlier.misses.includes('BULL')?'A miss on the bull. ':
      n===1?'One missed double. ':n===2?'Two missed doubles. ':'Three missed doubles. ';
    const close=stake==='leg'?result:who+' '+verb+' to take '+consequence;
    const reply=talk('reply','monty','roar',missed+card.out+' out! '+close+'!',detail,9);
    if(done.steal&&b.stakes.every(x=>x==='leg')){
      const arena=['matchplay','gp','world'].includes(b.code);
      return exchange('steal',reply,{out:card.out,rival:won?m.event.rival:'You',arena});
    }
    return reply;
  }
  // Keep the earned exchanges for spending two visits in the madhouse or
  // taking out 120 in the twenties. Never play them over the deciding leg.
  if(b.stakes.every(x=>x==='leg')&&['escape','shanghai'].includes(normal.theme))return normal;
  const score=card&&card.out>=100?card.out+' out. ':'';
  if(stake==='leg')return talk(action,'des','call',score+result+'.',detail,7);
  return talk(action,'des','roar',score+who+' '+verb+' to take '+consequence+'!',detail,9);
}

// Only public impacts can change an opponent's cue.
const rivalBed=/^(?:[SDT](?:[1-9]|1\d|20)|BULL|25|MISS)$/;
const double=code=>code==='BULL'||code[0]==='D';
export function rivalCue(m,ch){
  if(!m||!ch||m.finished||m.festival||ch.kind!=='match501'||
     !m.event||m.event.special||m.event.partner||m.event.boardOnly||m.event.throwOff||
     ch.skipping||ch.visitHold||ch.countAway||ch.noPeekFdi||ch.teamMate||ch.actor||ch.inFlight||
     ch.phase!=='throw'&&!(ch.phase==='chalk_rem'&&ch.replySaved))return null;
  const tray=ch.onOche,ignored=ch.ignoredAtOche??0,start=ch.rivalFrom;
  if(!Array.isArray(tray)||tray.length>=3||!Number.isSafeInteger(start)||start<2||
     start!==m.rivalScore||m.rivalIsIn===false||m.doubleIn&&m.rivalIsIn!==true||
     !Number.isInteger(ignored)||ignored<0||ignored>tray.length||ignored&&!m.doubleIn)return null;
  // Replay only public impacts. A zero, one, overshoot or bust reset
  // cannot become another opportunity even when the scoreplate lingers.
  let rem=start;
  for(const [i,hit] of tray.entries()){
    if(typeof hit!=='string'||!rivalBed.test(hit))return null;
    if(i<ignored){if(double(hit))return null;continue}
    if(i===ignored&&(ignored||m.doubleIn&&start===m.event.away)&&!double(hit))return null;
    rem-=bedValue(hit);
    if(rem<2)return null;
  }
  if(ignored&&ignored===tray.length||rem!==ch.awayLive)return null;
  if(rem!==50&&(rem>40||rem%2))return null;
  const target=rem===50?'Bull':'D'+rem/2;
  const name=rivalById(m.event.rival)?.short||'Opponent';
  const detail=name+'   ·   '+target;
  if(tray.length===2){
    const six=rivalNine(m);
    if(six?.n===6&&six.rem===start&&!ignored)
      return call(rem===24?'setup':'eight',detail+' for a nine-darter',8);
    if(start===170&&tray.every(code=>code==='T20')&&rem===50)
      return call('fishDart',detail+' for 170',7);
  }
  const stake=checkoutStake(m,1);
  if(!['set','match','title'].includes(stake))return null;
  return call(stake==='match'?'matchChance':stake+'Dart',detail+' for the '+stake,6);
}

// Only the final landing of an opposing visit appends evidence.
// Do not infer perfect darts from a score on a practice card. Keep
// this out of the player's review, achievements and scoring record.
export function markRivalOpening(m,from,throws){
  const n=m.awayDarts;
  if(m.startScore!==501||(m.event?.away??501)!==501||m.event?.partner||m.festival||![3,6,9].includes(n)||throws.length!==3)return;
  const prior=n===3?[]:m.rivalOpening;
  if(!Array.isArray(prior)||prior.length!==n-3||from!==(prior.at(-1)?.after??501))return;
  const rows=[...prior];
  for(const [i,t] of throws.entries()){
    if(t.isBust||t.ignoredNotIn||!t.scoredValue)return;
    rows.push({from,left:3-i,hit:t.landed.code,after:t.remAfter,won:!!t.isWin});
    from=t.remAfter;
  }
  m.rivalOpening=rows;
}

export function rivalNine(m){
  if((m.event?.away??501)!==501||m.rivalIsIn===false||![6,9].includes(m.awayDarts))return null;
  const line=nineDartLine({startScore:m.startScore,event:m.event,festival:m.festival,doubleIn:m.doubleIn,
    dartsThrown:m.awayDarts,review:m.rivalOpening,totalScored:501-m.rivalScore});
  return line&&line.rem===m.rivalScore?line:null;
}

function pendingNine(m){
  const line=nineDartLine(m);
  if(!line)return null;
  const {n,rem}=line;
  if(n===6&&(m.playerScore!=null&&m.playerScore!==rem||m.totalScored!=null&&m.totalScored!==501-rem))return null;
  if(n===6&&rivalNine(m)?.n===6)return call('race',rem+' v '+m.rivalScore+'   ·   Six darts each',8);
  if(n===6)return call('perfect','6 / 9   ·   '+(rem===141?'Two maximums':rem+' left'),7);
  if(n===8)return call(rem===24?'setup':'eight','8 / 9   ·   One dart at '+fmt(rem),8);
  return null;
}

// Find the first dart that made nine impossible, even if the visit
// continued. A sound target with a poor landing is an execution error.
// Start with the same six-dart proof used for the live race call.
function lostNine(m,codes,total){
  if(m.dartsThrown!==9||!Array.isArray(m.review)||m.review.length!==9||codes.length!==3||
    m.playerScore<2||m.totalScored!==501-m.playerScore)return null;
  const six=nineDartLine({...m,dartsThrown:6,review:m.review.slice(0,6)});
  if(!six||six.rem-total!==m.playerScore)return null;
  let rem=six.rem,turn;
  for(let i=0;i<3;i++){
    const shot=m.review[i+6],hit=codes[i];
    if(!shot||shot.hit!==hit||shot.left!==3-i||shot.from!==rem||shot.bust||shot.won||
       shot.lab||shot.special||shot.opening||shot.ignoredNotIn||!legal.test(shot.aim)||
       (hit!=='MISS'&&!legal.test(hit)))return null;
    rem-=bedValue(hit);
    if(shot.after!==rem||rem<2)return null;
    if(!turn&&!canFinish(rem,2-i))turn=shot;
  }
  if(rem!==m.playerScore||!turn)return null;
  const {aim,from,left}=turn,planned=resolve501Dart(from,from,parseBedCode(aim));
  const good=planned.isWin||(!planned.isBust&&canFinish(planned.rawRem,left-1));
  const route=good?[aim,...next(planned.rawRem,left-1)]:next(from,left);
  const id=!good?'lostRoute':left===1?'missedNine':'offNine';
  const detail=codes.slice(-left).join(' + ')+' = '+(from-rem)+'  ·  '+rem+' left. '+path(route)+' was on.';
  return call(id,detail,8,{from,left,aim,hit:turn.hit,route,kind:good?'execution':'choice'});
}

// A replay can rewind to an earlier dart. On a live handover the only
// leave is the one just marked, even if a previous miss was much closer.
function handover(m,hit){
  const shot=m.review?.at(-1),score=m.playerScore;
  if(!sameLanding(shot,hit,1,score)||!legal.test(shot.aim))return null;
  const {aim,from}=shot,leave='   ·   '+score+' left';
  if(missedDouble(shot,hit,1,score)){
    const prize=checkoutStake(m);
    if(deciding(prize))return call(prize+'Miss',aim+' missed'+leave,6);
    const wire=wireReview(shot);
    if(wire?.other===aim&&wire.mm<=2.5)
      return call(aim==='BULL'?'close':'narrow',aim+' missed by '+wire.gap+leave,5);
    return call('plan',(hit==='MISS'?aim+' missed':'Aimed '+aim+', hit '+hit)+leave,4);
  }
  const lesson=reviewChoice(shot);
  if(lesson?.id==='bogey'&&BOGEY_NUMBERS.has(score)){
    const cover=lesson.route[0],alternative=from-bedValue(cover);
    if(canFinish(alternative,3))return call('bogey',hit+' left '+score+'. '+cover+' would have left '+alternative+'.',lesson.priority);
  }
  if(lesson?.id==='cover'&&canFinish(score,3))
    return call('cover',hit+' left '+score+'. S20 would have left '+(from-20)+'.',3);
  if(lesson?.id==='bail'&&aim===hit&&shot.rival===m.rivalScore&&m.rivalIsIn!==false)
    return call('bail',hit+' left '+score+'. '+direct(from)+' was on. They have '+fmt(shot.rival)+'.',3);
  return null;
}

export function bustCall(m){
  const shot=m.review?.at(-1),row=m.playerRows?.at(-1);
  if(m.finished||m.festival||!shot?.bust||shot.won||shot.opening||shot.lab||shot.special||
     row?.scored!=='BUST'||row.rem!==m.playerScore||shot.after!==row.rem||!legal.test(shot.hit)||
     !Number.isInteger(shot.from)||shot.from<2||shot.from>row.rem)return null;
  const {from,hit,aim}=shot;
  const result=resolve501Dart(from,row.rem,parseBedCode(hit));
  if(!result.isBust)return null;
  const prize=checkoutStake(m);
  if(deciding(prize)&&m.playerIsIn!==false&&!shot.ignoredNotIn&&canFinish(from,1)&&
     aim===(from===50?'BULL':'D'+from/2))return call(prize+'Miss',aim+' missed   ·   Back to '+row.rem,6);
  const id=result.rawRem===1?'odd':result.rawRem===0?'straight':hit===aim?'bust':'miss';
  return call(id,hit+' on '+from+'   ·   Back to '+row.rem,6);
}

// Available only after the visit has been marked. A scoring line must
// never leak an answer into the visit or subtraction exercise.
export function visitCall(m,ch){
  const codes=ch.scoringDarts||ch.darts||[];
  if(m.finished||m.festival||m.event?.special||m.playerIsIn===false||!codes.length||ch.bust||ch.noPeekFdi||
     ch.onOche||ch.actor||ch.teamMate||ch.phase&&ch.phase!=='throw'&&!(ch.phase==='chalk_rem'&&ch.replySaved)||
     !Number.isInteger(m.playerScore)||m.playerScore<2||ch.expectedRem!=null&&m.playerScore!==ch.expectedRem)return null;
  if(!Array.isArray(codes)||codes.length>3||codes.some(c=>c!=='MISS'&&!legal.test(c)))return null;
  const scored=codes.reduce((sum,code)=>sum+bedValue(code),0);
  if(ch.visitTotal!=null&&ch.visitTotal!==scored||ch.startScore!=null&&ch.startScore-scored!==m.playerScore)return null;
  const nine=pendingNine(m);
  if(nine&&m.dartsThrown===6)return codes.length===3&&codes.every((code,i)=>code===m.review[i+3].hit)?nine:null;
  const lost=lostNine(m,codes,ch.visitTotal);
  if(lost)return lost;
  const detail=codes.join('  ·  ')+'   /   '+ch.visitTotal;
  if(ch.visitTotal===180&&codes.length===3&&codes.every(s=>s==='T20')){
    const answer=m.rivalRows?.at(-1)?.scored===180;
    return call(answer?'answer':'maximum',detail,6);
  }
  const lesson=handover(m,codes.at(-1));
  if(lesson)return lesson;
  if(m.playerScore===170)return call('fish','170   /   Big fish',5);
  if(ch.visitTotal>=120)return call('high',detail,3);
  return null;
}

// The clock, the camera and the cues have no influence on shot choice,
// spread, doubles, the achievements or the opponent's random stream.
export function atOche(m,ch){
  if(!ch||m.finished||m.festival||m.event?.special||ch.noPeekFdi||ch.phase!=='throw'||ch.onOche||ch.actor||ch.teamMate||ch.skipping||ch.inFlight||
     ch.bust||m.playerIsIn===false||!Array.isArray(ch.darts))return null;
  const left=3-ch.darts.length,rem=ch.liveRem;
  if(left<1||!Number.isInteger(rem)||rem<2)return null;
  const nine=pendingNine(m);
  if(nine&&m.dartsThrown===8&&left===1&&rem===m.review.at(-1).after&&
     ch.darts.every((hit,i)=>hit===m.review[i+6].hit))return nine;
  const goal=left+' dart'+(left===1?'':'s')+'   /   '+rem+' left';
  if(left===1&&ch.darts.every(code=>code==='T20')&&!ch.dartEntries?.some(d=>d.ignoredNotIn)){
    if(rem===50)return call('fishDart','One dart   /   50 left',6);
    if(matchMaximumOn(m,ch))return call('barrel','Two in the treble',3);
  }
  if(left===3&&rivalNine(m)?.n===6){
    if(nine?.id==='race'&&rem===m.review.at(-1).after)return nine;
    return call('waitingNine',m.rivalScore+' waiting   ·   6 / 9',6);
  }
  if(left===3&&rem===170)return call('fish','170   /   Big fish',5);
  const prize=checkoutStake(m),away=checkoutStake(m,1);
  const winning=prize==='match'||prize==='title',threat=away==='match'||away==='title';
  const direct=canFinish(rem,1),danger=pressure(m),opposing=danger&&canFinish(m.rivalScore,1);
  const rival=opposingScore(m);
  const waiting=paired(rem+' left',rival+(danger&&deciding(away)?' for the '+away:''));
  // If the other player can't check out, say why there's breathing room.
  // If a set dart faces a match dart, keep both stakes in the same card.
  const chance=!deciding(prize)||!winning&&threat&&danger?waiting:
    rival&&!danger?paired(rival,'No finish'):paired(rem+' for the '+prize,rival);
  if(left===3&&m.rivalMissedDoubleLastVisit&&m.rivalIsIn!==false&&!m.event?.partner&&
     threat&&canFinish(rem,3))return call('reprieve',chance,6);
  if(direct&&deciding(prize)){
    // A call lasts only until the next dart lands. Name the stakes when
    // the double first becomes available. On a retry, count only darts
    // still in hand. A stray single is not evidence of a missed double.
    const previous=m.review?.at(-1);
    if(left<3&&missedDouble(previous,ch.darts.at(-1),left+1,rem)){
      if(left===2&&previous.from===rem)return call(prize+'Again',chance,6);
      if(left===1)return danger?call('last',chance,6):null;
      return call('recovery',chance,6);
    }
    if(winning&&threat&&opposing)return call('matchBoth',chance,6);
    return call(prize==='match'?'matchChance':prize+'Dart',chance,6);
  }
  if(left===2&&prize==='title'&&canFinish(rem,2))return call('title',chance,6);
  if(left===1&&direct&&danger)return call('last',deciding(away)?waiting:goal,4);
  if(left!==3)return null;
  if(direct&&threat&&danger&&!opposing)return call('saveLeg',chance,5);
  if(opposing)return call(m.rivalScore===50?'waitingBull':'waiting',waiting,4);
  if(danger&&canFinish(rem,3))return call('both',waiting,4);
  if(m.awayDarts&&m.dartsThrown&&m.rivalIsIn!==false&&m.rivalScore===rem)return call('level','All square',2);
  return null;
}
// A new reply can begin with an empty tray. A reset may also reuse the
// same dart count. The label belongs to the original turn only.
export function cueStamp(m,turn,context){
  return {m,turn,context,thrown:m.dartsThrown,away:m.awayDarts,visit:m.visitNum,score:m.playerScore,
    rival:m.rivalScore,tray:turn?.onOche?.length,own:turn?.darts?.length};
}
export function currentCue(prior,m,ch){
  if(!prior||!m||!ch||prior.m!==m||prior.turn&&prior.turn!==ch)return false;
  if(prior.context==='end')return !!m.finished;
  if(prior.context==='tour')return !m.finished&&!ch.inFlight&&!ch.skipping&&!ch.noPeekFdi&&ch.phase==='throw'&&
    prior.visit===m.visitNum&&prior.thrown===m.dartsThrown&&prior.away===m.awayDarts&&
    prior.tray===ch.onOche?.length&&prior.own===ch.darts?.length;
  if(ch.inFlight||ch.skipping||ch.actor||ch.teamMate||ch.noPeekFdi)return false;
  if(prior.context==='rival')return !m.finished&&!ch.countAway&&!ch.visitHold&&
    prior.visit===m.visitNum&&prior.away===m.awayDarts&&prior.rival===m.rivalScore&&
    Array.isArray(ch.onOche)&&ch.onOche.length===prior.tray;
  if(prior.own!=null&&prior.own!==ch.darts?.length)return false;
  if(m.finished||prior.visit!==m.visitNum||prior.thrown!==m.dartsThrown||prior.away!==m.awayDarts||
      ch.onOche)return false;
  return prior.context!=='marked'||!!ch.darts?.length&&prior.score===m.playerScore;
}
export function perfectLeg(m){
  return m.dartsThrown===9&&nineDartLine(m)?.n===9;
}
// A winning row is available only after the throw is over. Check every
// bed against that row before describing the route, especially on a skip,
// a doubles start or a shared board. Older saves can omit the visit.
function outCard(m,won,visit){
  const rows=won?m.playerRows:m.rivalRows,row=rows?.at(-1);
  if(!Array.isArray(visit)||visit.length<1||visit.length>3||
     (won?m.playerScore:m.rivalScore)!==0||row?.rem!==0||
     !Number.isInteger(row.scored)||row.scored<2||row.scored>170||
     rows.at(-2)?.rem!==row.scored)return null;
  let left=row.scored;
  for(const [i,code] of visit.entries()){
    if(typeof code!=='string'||code!=='MISS'&&!legal.test(code))return null;
    left-=bedValue(code);
    if(i<visit.length-1&&left<2)return null;
  }
  const last=visit.at(-1);
  if(left!==0||last!=='BULL'&&!last.startsWith('D'))return null;
  if(won&&m.checkout!=null&&m.checkout!==row.scored)return null;
  return {last,out:row.scored,detail:row.scored+' out   /   '+visit.join(' · ')};
}

function closingLine(m,won,visit,card){
  const {last,out}=card,e=m.event;
  const side=won?0:1,takes=checkoutStake(m,side),match=takes==='match';
  const singles=!e?.partner;
  if(!won&&takes==='title')return 'titleAway';
  if(out===170&&last==='BULL')return won?'bigfish':'awayFish';
  if(singles&&['title','match'].includes(checkoutStake(m,1-side))){
    if(!won&&m.doubleAttempts&&match)return 'matchDart';
    if(won&&m.rivalMissedDoubleLastVisit)return match?'turnedMatch':takes==='set'?'savedSet':'stayed';
  }
  if(match)return won?'wonMatch':'lostMatch';
  if(takes==='set')return won?'wonSet':'lostSet';
  if(last==='BULL')return won?'homeBull':'awayBull';
  if(out>=100)return won?'big':'awayTon';
  if(last==='D1')return won?'homeOne':'awayOne';
  if(out===40&&visit.length===2&&visit[0]==='S16'&&last==='D12')return 'scenic';
  if(out===56&&visit.length===2&&won){
    if(visit[0]==='S16'&&last==='D20')return 'topsRoute';
    if(visit[0]==='T16'&&last==='D4')return 'fourRoute';
  }
  const previous=visit.at(-2);
  if(previous==='S'+bedValue(last)){
    if(!won)return 'halvedAway';
    if(m.review?.at(-2)?.aim==='D'+bedValue(last))return 'halved';
  }
  if(singles&&!won&&m.doubleAttempts)return 'missed';
  if(singles&&won&&m.rivalMissedDoubleLastVisit)return 'escape';
  if(e?.kind==='tour'&&e.first===!won&&!e.rule?.multi)return won?'breakHome':'breakAway';
  if(!won&&m.playerIsIn!==false&&canFinish(m.playerScore,1))return m.playerScore===50?'parkedBull':'parked';
  if(won&&m.rivalIsIn!==false&&m.rivalScore!==50&&canFinish(m.rivalScore,1))return 'behind';
  return null;
}
// Did the losing player actually have a shot at the double on the
// immediately previous visit? An earlier miss or merely leaving 32
// is not an invitation to announce that the leg has been stolen.
function gaveAway(m,won){
  const rows=won?m.rivalRows:m.playerRows;
  const end=rows?.at(-1),before=rows?.at(-2)?.rem,score=won?m.rivalScore:m.playerScore;
  if(!Number.isInteger(score)||score<2||!Number.isInteger(before)||before>170||
      before<score||end?.rem!==score||
      (end.scored==='BUST'?before!==score:end.scored!==before-score))return false;
  // The bot flag is published by the final impact or the chalk answer.
  if(won)return m.rivalIsIn!==false&&m.rivalMissedDoubleLastVisit===true;
  const log=m.review,last=log?.at(-1);
  if(!last||m.playerIsIn===false||last.ordinal!==m.dartsThrown||last.after!==score||
     (!last.bust&&last.left!==1)||![1,2,3].includes(last.left))return false;
  const turn=log.slice(last.left-4);
  if(turn.length!==4-last.left)return false;
  let rem=before,chance=false;
  for(const [i,s] of turn.entries()){
    if(s.from!==rem||s.left!==3-i||s.ordinal!==last.ordinal+i-turn.length+1||
       s.opening||s.ignoredNotIn||s.special||s.lab||s.won||!legal.test(s.aim)||
       s.hit!=='MISS'&&!legal.test(s.hit))return false;
    if(canFinish(rem,1)&&s.aim===(rem===50?'BULL':'D'+rem/2))chance=true;
    const result=resolve501Dart(rem,before,parseBedCode(s.hit));
    if(result.isWin||result.isBust!==!!s.bust||result.isBust&&s!==last)return false;
    rem=result.isBust?before:result.newRem;
    if(rem!==s.after)return false;
  }
  return chance&&(end.scored==='BUST')===!!last.bust;
}
function finishStory(m,won,visit,card,ordinary){
  const {out}=card;
  // Let a title, set or match dart, the big fish and a perfect leg breathe.
  if(['nine','awayNine','trophy','titleAway','bigfish','awayFish'].includes(ordinary.id)||
      [0,1].some(side=>checkoutStake(m,side)!=='leg'))return;
  if(out>=100&&gaveAway(m,won)){
    const rival=won?rivalById(m.event?.rival)?.id:'You';
    return exchange('steal',ordinary,{out,rival,arena:m.event?.mood==='ally_pally'});
  }
  const row=visit.join('/');
  if(row==='T20/S20/D20'||row==='S20/T20/D20')return exchange('shanghai',ordinary);
  // Two entire visits stranded on double one. Going straight out on
  // double one, however unlikely, hasn't earned the long-stay joke.
  const rows=won?m.playerRows:m.rivalRows;
  if(out===2&&rows.at(-3)?.rem===2&&rows.at(-4)?.rem===2&&
     rows.slice(-3,-1).every(r=>r.scored===0||r.scored==='BUST'))return exchange('escape',ordinary);
}

export function finishCall(m,won,partner=false,visit){
  const ordinary=finalScore(m,won,partner,visit);
  if(m.festival||partner||m.event?.partner||m.event?.special||m.event?.rule?.multi)return ordinary;
  const card=outCard(m,won,visit);
  return card&&finishStory(m,won,visit,card,ordinary)||ordinary;
}

function finalScore(m,won,partner,visit){
  if(m.festival)return call(won?'winpoints':'losepoints','Final score   /   '+m.playerScore+' – '+m.rivalScore,7);
  if(!won&&rivalNine(m)?.n===9)
    return call('awayNine',m.rivalOpening[6].from+' out   ·   501 in nine',11);
  if(won&&partner)return call('game','Team finish',6);
  if(won&&perfectLeg(m))
    return call('nine',m.review[6].from+' out   ·   501 in nine',12,{reply:call('reply','The perfect leg',12)});
  const card=outCard(m,won,visit);
  const dart=m.review?.at(-1);
  const fallback=won&&Number.isInteger(m.checkout)?m.checkout+' out   /   '+
    (dart?.hit==='BULL'?'Bull':dart?.hit||'Double'):m.event?.title||'Game shot';
  const detail=card?.detail||fallback;
  if(!won)return call((card&&closingLine(m,false,visit,card))||'away',detail,6);
  if(isTitleDart(m.event))return call('trophy',card?.detail||m.event.title,10);
  if(m.checkout===170&&dart?.hit==='BULL')return call('bigfish',detail,9);
  if(dart?.hit!==dart?.aim)return call('rescue',detail,8);
  // A short pressure leg can start on a checkout. Keep that achievement
  // distinct from both a perfect leg and a three-dart visit in a 501.
  if(m.dartsThrown<=3&&m.doubleAttempts===1&&m.checkout<100&&dart?.hit!=='BULL'&&dart?.hit!=='D1')return call('atonce',detail,6);
  const specific=card&&closingLine(m,true,visit,card);
  if(specific)return call(specific,detail,m.checkout>=100?8:6);
  if(m.checkout>=100)return call('big',detail,8);
  if(m.doubleAttempts===1&&dart?.aim===dart?.hit)return call('atonce',detail,6);
  if(m.rivalMissedDoubleLastVisit)return call('escape',detail,6);
  return call(visit?.length===3&&card?'lastChance':'game',detail,6);
}

// A player can change the target on the replay desk. This is a pure
// counterfactual, never a re-roll and never applied to a real leg.
export function whatIf(from,left,code,analysis){
  if(!legal.test(code)||!Number.isInteger(from)||from<2||![1,2,3].includes(left))return null;
  const res=resolve501Dart(from,from,parseBedCode(code));
  const n=res.rawRem,remaining=left-1;
  const chain=code+'  ·  '+from+' − '+bedValue(code)+' = '+n;
  if(res.isWin&&from===38&&left>1)return {chain,good:true,text:left===2?
    'D19 wins. S19 leaves 19, which can’t go in one.':'D19 wins. Catch S19 and S3 → D8 still works.'};
  if(res.isWin)return {chain,text:code==='BULL'?'Game shot. The bull counts as double 25.':'Game shot. A double finishes the leg.',good:true};
  if(res.isBust)return {chain,text:n<0?'Bust. Too many.':n===1?'Bust. No double scores one.':'Bust. Zero needs a double or bull.',good:false};
  if(analysis?.id==='twoLeft'&&from===81&&left===2&&code==='S16')
    return {chain,text:'One dart can’t take out '+n+'. D12 would leave '+(n-bedValue('D12'))+'.',good:false};
  if(canFinish(n,remaining)){
    // The board may have several equally legal finishes. Follow the
    // one this replay just taught, including its recovery after a miss.
    const taught=[analysis?.route,analysis?.recovery].find(r=>r?.[0]===code&&r.length>=2&&
      r.length<=left&&r.every(c=>legal.test(c))&&/^(?:BULL|D)/.test(r.at(-1))&&
      r.reduce((sum,c)=>sum+bedValue(c),0)===from);
    const route=taught?taught.slice(1):next(n,remaining);
    const nine=analysis?.id==='twoLeft'&&from===81&&left===2;
    return {chain,text:path(route)+(nine?' wins the leg in nine darts.':' wins the leg.'),good:true,route};
  }
  // Never start a second visit with darts still in the player's hand.
  // On 188 an opening S20 can be repaired, a last-dart S20 cannot.
  const passed=canFinish(from,left),dropped=canLeaveFinish(from,left)&&!canLeaveFinish(n,remaining);
  if(remaining){
    const now=remaining===1?'One dart left.':'Two darts left.';
    const minimum=canFinish(n,2)?'two darts':canFinish(n,3)?'three darts':'more than three darts';
    const why=passed?n+' needs '+minimum+'. ':dropped?'No finish next visit. ':'';
    const bed=getRealOcheAdvice(n,remaining).route[0];
    return {chain,text:why+now+' '+bed+' leaves '+(n-bedValue(bed))+'.',good:!passed&&!dropped};
  }
  if(BOGEY_NUMBERS.has(n))return {chain,text:'Bogey. Even three perfect darts can’t finish '+n+'.',good:false};
  if(passed&&canFinish(n,1)){
    const shot=analysis?.shot;
    return {chain,text:trade(from,code,n,shot?.rivalOutside?null:shot?.rival),good:true};
  }
  const future=canFinish(n,1)?'Next visit, one dart at '+fmt(n)+'.':canFinish(n,3)?
    'Next visit, try '+path(next(n,3))+'.':'Still above 170. Keep scoring.';
  const immediate=passed?direct(from)+' wins now. ':'';
  return {chain,text:immediate+future,good:!dropped&&!passed};
}

export function targets(from,left,aim,hit,analysis=reviewChoice({from,left,aim,hit})){
  // Reserve space for the route we actually discussed, even on a
  // last-dart miss where a useful single can outrank the scoring treble.
  const primary=[aim,hit,analysis?.route?.[0]];
  const four=options=>Array.from(new Set([...primary,...options].filter(c=>legal.test(c)))).slice(0,4);
  const close=next(from,left);
  const pick=left===1&&isBogeyWatchScore(from)?getBogeyCoverInfo(from).single:
    close[0]||setup(from)||'T20';
  // A single around the intended treble is often the interesting option.
  const miss=aim==='BULL'?'25':aim?.[0]==='T'||aim?.[0]==='D'?'S'+aim.slice(1):null;
  if(from===56&&left===2){
    // Both the obvious cover and a less common bull route are live.
    // The awkward 37 makes a useful contrast with one dart left.
    return four(['S16','S6','S19','T16','S1']);
  }
  if(from===38)return four(['D19','S6','S2','S10']);
  if(from===50)return four(['BULL','S18','S10','S14']);
  if(from===167&&left===3)return four(['T20','T19','S20','S19']);
  if(from===81&&left===2)return four(['T19','T17','T15','S16']);
  const option=from===188&&left===1?'25':null;
  return four([option,pick,miss,from>=61?'S20':'S1','T20','S19','BULL','S16']);
}

function analysed(shot,previous){
  const {from,left,aim,hit,after,won,bust,opening}=shot;
  const props={from,left,aim,hit,ordinal:shot.ordinal,label:won?'Game shot':'Dart '+shot.ordinal};
  if(opening||shot.ignoredNotIn){
    const scored=!shot.ignoredNotIn&&from!==after;
    return call(scored?'in':'opener',scored?hit+' opened the scoring.':hit+' didn’t count. Start with a double or bull.',3,{...props,opening:true});
  }
  const analysis=reviewChoice(shot);
  if(analysis)return analysis;
  if(won)return call('game',hit+' took out '+from+'.',5,props);
  if(bust)return call('bust','Back to '+after+'. A bust wipes out the whole visit.',3,props);
  if(left===1&&hit==='T20'&&previous.length===2&&previous.every(x=>x.hit==='T20'))
    return call('maximum','Three treble twenties. 180.',6,props);
  if(aim===hit&&canFinish(after,left-1)){
    const route=next(after,left-1);
    return call(after===50&&left===2?'bull':'live',hit+' leaves '+after+'. '+path(route)+' still wins.',2,props);
  }
  if(aim===hit&&canFinish(after,1)&&!canFinish(from,left))return call('chalk',hit+' leaves '+fmt(after)+' next visit.',2,props);
  const wire=aim!==hit&&wireReview(shot);
  if(wire&&wire.other===aim&&wire.mm<=2.5)return call('close',hit+' was '+wire.gap+' across the wire from '+aim+'.',4,props);
  const where=aim===hit?'You found '+hit+'.':'You aimed at '+aim+' and hit '+hit+'.';
  return call('chalk',where+' '+after+' left.',1,props);
}
export function reviewMoments(m,played){
  if(!m?.finished)return [];
  const shots=m.review||[],moments=[];
  const last=shots.at(-1);
  if(m.festival)return [];
  const win=!!last?.won;
  for(let i=0;i<shots.length;i++){
    const shot=shots[i].ignoredNotIn?{...shots[i],opening:true}:shots[i];
    if(shot.special||shot.lab||!legal.test(shot.aim))continue;
    const info=analysed(shot,shots.slice(Math.max(0,i-2),i));
    const title=shot.from+' left',note=shot.won?'Game shot':shot.bust?'Bust':shot.after+' left';
    const entry={...info,title,note,shot,lines:[info]};
    if(shot===last&&win){
      const visit=shots.slice(-Math.min(shots.length,4-shot.left)).map(s=>s.hit);
      const c=played||finishCall(m,true,false,visit);
      entry.lines=c.id==='nine'?[call(shot.from===24?'setup':'eight'),c,c.reply]:c.reply?[c,c.reply]:[c];
      entry.label=c.id==='nine'?'Nine-darter':c.theme==='steal'?'Stolen leg':c.id==='bigfish'?'Big fish':c.id==='trophy'?'Title dart':'Game shot';
      entry.title=c.id==='nine'?'Perfect leg':m.checkout+' out';
      const outcome=outCard(m,true,visit)&&c.id!=='nine'?m.checkout+' out':c.detail;
      entry.detail=visit.join('  →  ')+'   /   '+outcome;
      entry.priority=c.priority;
    }else if(shot===last&&played?.theme==='steal'&&m.rivalScore===0){
      entry.label='Stolen leg';
      entry.lines=[played,played.reply];
      entry.detail=info.detail+'  /  Opponent   '+played.detail;
      entry.priority=played.priority;
    }
    moments.push(entry);
  }
  // This is the timeline from Wire Cam. Every throw stays selectable,
  // including ordinary singles and the shot before a route decision.
  return moments;
}
// A practice turn is independent of the visit being discussed. Prefer the
// selected finish, or demonstrate the correction if that bed strands you.
export function studioVisit(beat,code){
  const shot=beat?.shot;
  if(!shot||shot.opening||!beat.route?.length)return null;
  const {from,left}=shot;
  const q=[from,left];
  if(beat.id==='bogey'&&from===188&&left===1){
    const useful=c=>legal.test(c)&&canFinish(from-bedValue(c),3);
    const target=useful(code)?code:beat.route[0];
    return useful(target)?{q,route:[target],setup:true}:null;
  }
  if(!canFinish(from,left))return null;
  const choice=whatIf(from,left,code,beat);
  for(const route of [choice?.good?[code,...(choice.route||[])]:null,beat.route]){
    if(route&&route.length<=left&&tryBed(q,route).ok)return {q,route:[...route]};
  }
  return null;
}

export function studioExamples(){
  const beat=(id,title,label,detail,shot,list,route,recovery)=>{
    const c=call(id,detail,5,{label,route,recovery});
    return {...c,title,shot,lines:list.map(k=>call(k))};
  };
  return [
    beat('route','56 left','Cover the single','Sixteens give you two chances. T16 leaves D4. S16 leaves D20, known as tops.',
      {from:56,left:2,aim:'T16',hit:'S16'},['ask','route'],['T16','D4'],['S16','D20']),
    beat('bogey','188 left','Avoid the bogey','S20 leaves 168. S18 leaves 170. Now you can finish on your next visit.',
      {from:188,left:1,aim:'S20',hit:'S20'},['bogeyStart','coverTip'],['S18']),
    beat('recovery','68 left','A miss you can rescue','The plan was T16, D10. The single leaves 52. S12 and tops still win.',
      {from:68,left:3,aim:'T16',hit:'S16'},['justSingle','rescueTops'],['T16','D10'],['S16','S12','D20']),
    beat('bigfish','170 out','The big fish','T20, T20, bull. The bull counts as double 25, so it can win the leg.',
      {from:170,left:3,aim:'T20',hit:'T20'},['twoReds','fishOut'],['T20','T20','BULL']),
    beat('twoLeft','81 left','Dart eight','Seven T20s leave 501 − 420 = 81. S16 and D12 only score 40. Find three ways out in two darts.',
      {from:81,left:2,aim:'S16',hit:'S16'},['seven','twoLeft'],['T19','D12']),
    beat('stolen','The steal','161 out on the bull','Your opponent missed D16. You hit T20 and T17 to leave 50, then the bull to win it.',
      {from:161,left:3,aim:'T20',hit:'T20'},['stolen','witnesses'],['T20','T17','BULL']),
    beat('ink','Two tops','100 out after a miss','Mick missed D16. T20 leaves tops. If you catch S20, you can still win with two double twenties.',
      {from:100,left:3,aim:'T20',hit:'S20'},['ink','biro'],['T20','D20'],['S20','D20','D20']),
    beat('shanghai','Shanghai','120 in one wedge','Treble, single and double on the same number. From 120 even a single 20 first keeps the finish on.',
      {from:120,left:3,aim:'T20',hit:'S20'},['shanghai','local'],['T20','S20','D20'],['S20','T20','D20']),
    beat('nine','Perfect leg','501 in nine darts','Two 180s leave 141. T20 and T19 leave 24. D12 completes a perfect leg.',
      {from:141,left:3,aim:'T20',hit:'T20'},['setup','nine','reply'],['T20','T19','D12'])
  ];
}
