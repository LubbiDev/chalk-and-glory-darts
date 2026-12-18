// The cabinet consumes confirmed events only. No dependency on a camera,
// toast, voice line, AI plan, seeded demonstration or local wall clock.
import { nineDartLine,resolveMatchDart,isPossible3DartVisit,isCheckoutable1Dart,isCheckoutable2Dart,isCheckoutable3Dart } from '../engine.mjs?v=180';
export const shelves=['Pub tales','At the oche','On the chalk','Bright lights'];
export const tiers=['Bronze','Silver','Gold','Legend'];
export const places={academy:'Darts Academy',match:'Match Night',show:'Showtime',club:'Club Nights',career:'Career',orders:'Last Orders',lab:'Throw Lab',board:'Real board',legacy:'Earlier save'};
const list=[
  ['breakfast',0,0,'Bed & breakfast','Score 26 in a visit. The classic is 20, 5 and 1.','Trev’s looking up train times to Weymouth.'],
  ['nails',6,0,'Bag of nails','Land three single ones in the same visit.','Bev’s finally got something to hang this on.'],
  ['nein',17,0,'Nein!','Finish a visit with a score of nine.','Trev has exhausted his German.'],
  ['dough',5,0,'Doubles for dough','Check out on any double or inner bull.','Trebles for show. You know the rest.'],
  ['madhouse',20,1,'Out of the madhouse','Check out on double one.','Put the kettle on. We could have been here all night.'],
  ['holiday',15,1,'Return to Weymouth','Score 26 three times across your visits.','They’ve put a little brass plate on your door.',3],
  ['shanghai',22,2,'Shanghai','Score a single, double and treble of the same number in one visit.','Three rings. One number. A long way from the East End.'],
  ['champagne',1,2,'Champagne breakfast','Hit T20, T5 and T1 in one visit, in any order.','Bev’s putting the good glasses through the wash.'],
  ['ton',10,0,'A full ton','Score at least 100 in a visit.','Into three figures. The back table’s stopped chatting.'],
  ['bull',18,1,'Bull finish','Take the leg or a checkout exercise on the red bull.','That little red button ends quite the argument.'],
  ['tops',16,1,'Straight in','Open a Double In leg with your very first dart.','Even the lock’s impressed.'],
  ['tonout',9,2,'Ton-plus checkout','Check out 100 or more in one visit, ending on a double or bull.','Kev checked it twice. He got the same answer.'],
  ['maximum',3,2,'One hundred and eighty','Put all three darts in treble twenty.','The landlord’s just checked the ceiling.'],
  ['fish',2,3,'The Big Fish','Take out 170 in one visit with T20, T20, bull.','Here fishy, fishy!'],
  ['fight',23,2,'Way back','Win a deciding leg against Dot after a treble slips into a single.','Dot’s taken her watch off.'],
  ['perfect',19,3,'Nine perfect darts','Check out a full straight-in 501 in nine darts against a rival, solo.','The loudest nine darts in the history of the pub.'],
  ['chalk',8,0,'On the chalk','Call a three-dart total first time, unaided.','We’ve put your name on the rota.'],
  ['sub',25,0,'Mind the gap','Mark five complete visits, total and remainder, first time without help.','That’s five visits without borrowing a pencil.',5],
  ['recovery',11,1,'Plan B','Call the new remainder after a miss without a hint or a second guess.','Where it went matters more than where it was going.'],
  ['stamp',24,0,'First star','Earn a star on any Academy level or Chalker shift.','Rule one. Never lend Kev your rubber.'],
  ['shift',27,1,'Behind the bar','Win a Chalker shift.','Even Trev agrees with the slate.'],
  ['transfer',26,2,'Without the crib sheet','Get all six skills right on a fresh, unaided Academy check.','Different problems. Same steady hand.'],
  ['night',7,1,'Last call','Win Last Orders 3–0 without a hint or an incorrect call.','They’ve turned the lights on.'],
  ['graduate',4,3,'Class of the East End','Earn at least one star in all ten levels and both Chalker shifts.','Kev’s signed your certificate in very small writing.',12],
  ['first',14,0,'First blood','Win a leg against a rival.','That’s your side of the slate circled.'],
  ['pair',13,1,'Better together','Win a doubles match in Career.','Somebody else can finally get a round in.'],
  ['open',12,2,'East End champion','Lift the East End Open in Club Nights.','Your name’s going on the cup. In real letters.'],
  ['league',30,2,'Top of the table','Finish first in the pub league.','Someone’s pinched the fixture list for a souvenir.'],
  ['show',21,2,'Curtain call','Beat all eight Showtime guests in their exhibition legs.','The dressing room has fallen strangely quiet.',8],
  ['debut',31,0,'On tour','Complete a Career event, win or lose.','You’ve earned your first line in the almanac.'],
  ['queue',28,2,'Last at the oche','Win The Queue on the World Tour.','Kev’s taken his coins back. You’re still throwing.'],
  ['world',29,3,'Champion of the world','Win the World Championship final in Career.','Trev, Bev and Kev have caught the last train to come and see you.'],
];
export const medals=list.map(([id,art,tier,name,task,flavour,goal=1],i)=>({id,art,tier,name,task,flavour,goal,shelf:i>>3}));
export const byId=Object.fromEntries(medals.map(m=>[m.id,m]));
const validCode=c=>typeof c==='string'&&/^(?:[SDT](?:[1-9]|1\d|20)|25|BULL|MISS)$/.test(c);
const n=v=>Number.isSafeInteger(v)&&v>=0?v:0;
const normCodes=c=>Array.isArray(c)&&c.length<=3&&c.every(validCode)?c.slice():[];
const cleanDate=at=>n(at)&&at<=8640000000000000?at:0;

export function cabinet(raw,previous={}){
  const out={earned:{},progress:{},pinned:null,selected:null};
  for(const {id,goal} of medals){
    const item=raw?.earned?.[id], earned={};
    for(const where of Object.keys(places)){
      const rec=item?.[where];
      if(rec&&typeof rec==='object'&&(cleanDate(rec.at)||where==='legacy')){
        earned[where]={at:cleanDate(rec.at),beds:normCodes(rec.beds),base:Math.min(1001,n(rec.base))};
      }
    }
    if(Object.keys(earned).length)out.earned[id]=earned;
    if(goal>1)out.progress[id]=out.earned[id]?goal:Math.min(goal-1,n(raw?.progress?.[id]));
  }
  if(!raw){
    const records=previous.records||{};
    function carry(id,valid){if(valid)out.earned[id]={legacy:{at:0,beds:[],base:0}};}
    carry('ton',n(records.bestVisit)>=100);
    carry('maximum',n(records.count180)>0||records.bestVisit===180);
    carry('shift',n(records.challengeBests?.chalker?.shiftsWon));
    carry('first',n(records.legsWon501)+n(records.legsWon301)+n(records.legsWon301DI));
    carry('open',n(previous.ledger?.cups));carry('league',n(previous.ledger?.titles));
    const stars=Object.entries(previous.levelStars||{}).filter(([id,v])=>/^(?:LEVEL_\d|CHALKER_(?:301|501))$/.test(id)&&n(v)>0).length;
    out.progress.graduate=stars;carry('graduate',stars===12);carry('stamp',stars>0);
  }
  if(Object.hasOwn(out.earned,raw?.pinned))out.pinned=raw.pinned;
  if(Object.hasOwn(byId,raw?.selected)&&!out.earned[raw.selected])out.selected=raw.selected;
  return out;
}

export function judgeVisit({codes,score,base,finish=false,doubleIn=false,bust=false}){
  const beds=normCodes(codes);
  if(bust||!beds.length||!Number.isInteger(score)||score<0||score>180)return null;
  if((base!==undefined&&(!Number.isInteger(base)||base<2||base>1001))||(finish&&!base))return null;
  let rem=base||501,total=0,inside=!doubleIn,won=false;
  const scoring=[];
  for(const code of beds){
    if(won)return null;
    const d=resolveMatchDart(rem,code,{doubleIn,isIn:inside,visitStartScore:base||501});
    if(d.bust)return null;
    if(!d.ignoredNotIn)scoring.push(code);
    if(d.doubledIn)inside=true;
    won=d.doubledOut;total+=d.scoredValue;rem=d.newScore;
  }
  if(total!==score||!!finish!==won||(!won&&beds.length!==3))return null;
  const sorted=scoring.slice().sort().join('/');
  const shanghai=scoring.length===3&&['S','T','D'].every(r=>scoring.includes(r+scoring[0].slice(1)));
  return {beds,scoring,sorted,shanghai,finish:won,base:base||0,score};
}

export function award(book,event,at=Date.now()){
  if(!event||event.ghost||event.replay||event.bot||event.demo||!Object.hasOwn(places,event.where)||event.where==='legacy')return [];
  const given=[];
  let proof={at,beds:[],base:0};
  const give=(id,ok)=>{
    if(!ok)return;
    if(!book.earned[id]){book.earned[id]={};given.push(id);}
    if(!book.earned[id][event.where])book.earned[id][event.where]=proof;
    if(book.selected===id)book.selected=null;
  };
  const advance=(id,amount=1,absolute=false)=>{
    const goal=byId[id].goal;
    const old=book.progress[id]||0;
    book.progress[id]=Math.min(goal,absolute?Math.max(old,n(amount)):old+n(amount));
    if(book.progress[id]===goal&&old<goal)give(id,true);
  };
  switch(event.type){
    case 'boardTotal':{
      const {score,base,finish,count}=event;
      if(event.where!=='board'||!Number.isInteger(base)||base<2||base>1001||!Number.isInteger(score)||!isPossible3DartVisit(score))break;
      if(finish ? base!==score||![null,isCheckoutable1Dart,isCheckoutable2Dart,isCheckoutable3Dart][count]?.(base) : count!==3||base-score<2)break;
      proof={at,base,beds:[]};
      if(score===26){give('breakfast',true);advance('holiday');}
      give('nein',score===9);give('ton',score>=100);
      if(finish){give('dough',true);give('tonout',score>=100);give('bull',score===50&&count===1);give('madhouse',score===2);}
      break;
    }
    case 'visit':{
      const result=judgeVisit(event);
      if(!result)break;
      const {score,beds,base,sorted,shanghai,finish,scoring}=result;
      proof={at,beds,base};
      if(score===26){give('breakfast',true);advance('holiday');}
      give('nein',score===9);
      give('nails',sorted==='S1/S1/S1');
      give('champagne',sorted==='T1/T20/T5');
      give('shanghai',shanghai);
      give('ton',score>=100);
      give('maximum',sorted==='T20/T20/T20');
      if(finish){
        give('dough',true);give('tonout',base>=100);give('bull',scoring.at(-1)==='BULL');
        give('madhouse',scoring.at(-1)==='D1');give('fish',base===170&&scoring.join('/')==='T20/T20/BULL');
      }
      break;
    }
    case 'in':give('tops',event.dart===1&&/^(D([1-9]|1\d|20)|BULL)$/.test(event.code));break;
    case 'math':
      if(event.clean){
        give('chalk',event.call===true);
        if(event.full)advance('sub');
        give('recovery',event.recovery===true);
      }
      break;
    case 'academy':
      give('stamp',n(event.stars)>0);advance('graduate',n(event.stars),true);
      give('shift',event.shift===true);give('transfer',event.fresh===6);break;
    case 'orders':give('night',event.clean===true);break;
    case 'leg':
      give('league',event.champion==='league');
      if(!event.win)break;
      give('first',true);
      give('fight',event.decider==='clock'&&event.slipped===true);
      if(['match','club','career','show'].includes(event.where)&&event.game==='501'&&!event.partner&&event.darts===9){
        const line=nineDartLine({startScore:event.from,dartsThrown:event.darts,totalScored:event.scored,review:event.review});
        if(line){
          proof={at,base:line.finish,beds:event.review.slice(-3).map(s=>s.hit)};
          give('perfect',true);
          proof={at,beds:[],base:0};
        }
      }
      give('open',event.champion==='cup');
      advance('show',n(event.guests),true);break;
    case 'tour':
      if(event.where!=='career')break;
      give('debut',event.complete);give('pair',event.pairs&&event.win);
      give('queue',event.queue&&event.win);give('world',event.final&&event.win);break;
  }
  return given.sort((a,b)=>byId[b].tier-byId[a].tier);
}
