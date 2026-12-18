// One visit at a time. Changing the first dart always plays back from
// the original score, including after a bust or a one-dart checkout.
import {bedValue,bedToXY,SECTOR_INDEX,parseBedCode,getNeighborSectors,resolve501Dart,R_DOUBLE_OUT,R_DOUBLE_IN,R_TREBLE_OUT} from '../engine.mjs?v=176';
import {canFinish,exampleOut} from './academy.mjs?v=176';
import {leaveCall,answerFor} from './treble-table.mjs?v=176';

// The optional end of Call the Trebles starts a fresh visit, with three darts.
const leg=leaveCall();
const cases={
  LEVEL_1:[
    {id:'sixteens',start:32,title:'Inside or out?',who:'trev',
      ask:'Go for double 16. Then try the same dart just inside the wire.',
      tip:'Find 16, bottom left. Take the thin ring on the outside.'},
    {id:'fives',start:10,title:'The odd one',who:'trev',
      ask:'Fancy double 5? Mind what happens if you hit the single.',
      tip:'Double 5 scores 10. Try it, then switch that dart to single 5.'},
    {id:'ones',start:2,title:'Madhouse',who:'trev',
      ask:'Double 1. They call it Madhouse. Try both sides of that wire.',
      tip:'Top right, on the rim. Double 1 is the only way out.'}
  ],
  LEVEL_2:[{id:'leave',prior:leg.prior,previous:leg.beds,start:answerFor(leg),title:'After three T18s',who:'trev',
    ask:'Can you do it in two? Finish on a double or bull.',
    tip:'Try the 18s again. Treble leaves 14. Single leaves bull.'}],
  LEVEL_5:[{id:'wire',start:48,title:'The good miss',who:'bev',
    ask:'Find two singles next door to each other. Both must leave a double.',
    tip:'Try the 8 and 16 wire. See which double you fancy.'}],
  LEVEL_7:[{id:'second',start:121,title:'Second chance',who:'kev',
    ask:'Pick a treble. Can you still finish if you only hit the single?',
    tip:'Try treble 20. Hit or miss into single 20, you’re still in it.'},
    {id:'cover',start:128,title:'Which single saves it?',who:'kev',
    ask:'Try treble 18 or 20. Flip it to the single. Can you still get out?',
    tip:'S18 leaves 110 for two darts. Compare that with S20.'}],
  LEVEL_8:[{id:'sides',start:103,title:'Both sides of the wire',who:'kev',
    ask:'Which treble keeps a finish on if you stray into either single next door?',
    tip:'Compare the 19s with the 20s. Try the singles either side.'}]
};
export const missCases=stage=>Object.hasOwn(cases,stage)?cases[stage]:[];
export function beginMiss(stage,id){
  const options=missCases(stage);
  const card=id?options.find(c=>c.id===id):options[0];
  if(!card)throw new RangeError('Unknown Play the miss visit');
  return {stage,...card,aim:'',hits:[],rem:card.start,left:3,helped:false,openingHelp:false,
    outcome:'',excellent:false,canGo:true};
}

export function missForks({aim,stage,id}){
  if(!aim)return [];
  if(aim==='BULL'||aim==='25')return [aim,aim==='25'?'BULL':'25'];
  const {ring,sector}=parseBedCode(aim);
  const sides=getNeighborSectors(sector).map(n=>'S'+n);
  if(ring==='D'||(ring==='S'&&stage==='LEVEL_1'))return ['D'+sector,'S'+sector,'MISS'];
  if(ring==='S'&&stage==='LEVEL_5')return sector===8||sector===16?['S8','S16']:[aim,...sides];
  const core=['T'+sector,'S'+sector];
  if(id==='cover'&&(sector===18||sector===20))
    return [...core,...(sector===18?['T20','S20']:['T18','S18'])];
  return stage==='LEVEL_8'?[...core,...sides]:core;
}

// Offset only the demonstration dart towards the wire it just crossed.
// The subsequent throws use ordinary bed centres, fanned when repeated.
export function missPin(v,index){
  const code=v.hits[index],aim=v.aim;
  const same=v.hits.slice(0,index).filter(b=>b===code).length;
  const at=(sector,r,offset=0)=>{
    const a=SECTOR_INDEX[sector]*Math.PI/10+offset;
    return {x:Math.sin(a)*r,y:Math.cos(a)*r};
  };
  if(code==='MISS')return at(aim.slice(1),R_DOUBLE_OUT+.04);
  if((index===0&&v.stage!=='LEVEL_6'||index===1&&v.stage==='LEVEL_6')&&code[0]==='S'){
    const n=Number(code.slice(1)),sector=Number(aim.slice(1));
    if(aim[0]==='D'||v.stage==='LEVEL_1'&&v.start===2*n)return at(n,R_DOUBLE_IN-.055);
    if(v.stage==='LEVEL_5'&&['S8','S16'].includes(aim))return at(n,1.32,n===8?-.113:.113);
    if(aim[0]==='T'){
      const [before,after]=getNeighborSectors(sector);
      return at(n,R_TREBLE_OUT+.067,n===before ? .106 : n===after ? -.106 : 0);
    }
  }
  if(code==='BULL'&&same)return {x:same===1 ? -.055 : .055,y:0};
  return bedToXY(code,{angle:.62+same*2,wireShift:(same===2?1:-same)*.098,rng:()=>.5});
}

function land(v,code){
  const bed=parseBedCode(code);
  const {rawRem,newRem:rem,isWin,isBust}=resolve501Dart(v.rem,v.start,bed);
  const hits=[...v.hits,code],left=v.left-1;
  const canGo=!isWin&&!isBust&&canFinish(rem,left);
  // A double left after losing a possible out is still worth explaining.
  // Full set-up credit only applies if the opener had already ended the out.
  const forcedSetup=hits.length===1?!canGo&&!isWin&&!isBust:v.forcedSetup;
  const outcome=isWin?'checkout':isBust?'bust':left?'':canFinish(rem,1)?'setup':'spent';
  return {...v,aim:v.aim||code,hits,left,rem,rawRem,canGo,forcedSetup,outcome,
    openingHelp:hits.length===1?v.helped:v.openingHelp,
    excellent:isWin||(outcome==='setup'&&forcedSetup)};
}
export function throwMiss(v,code){
  if(v.outcome||typeof code!=='string'||!/^(?:[SDT](?:[1-9]|1\d|20)|25|BULL)$/.test(code))return v;
  return land(v,code);
}
export function flipMiss(v,code){
  if(v.hits[0]===code||!missForks(v).includes(code))return v;
  return land({...beginMiss(v.stage,v.id),aim:v.aim,helped:v.openingHelp},code);
}
export function missResult(v){
  if(!v.outcome)return null;
  const {stage,id,aim,hits,outcome,rem,helped,excellent}=v;
  return {stage,id,aim,branch:hits[0],hits:hits.slice(),outcome,rem,helped,excellent};
}

// Favour a simple last single and a comfortable double. If a double can't
// be left, leave a two-dart finish when possible. No rounding of bogeys.
const setupBeds=['S','T','D'].flatMap(r=>Array.from({length:20},(_,i)=>r+(20-i))).concat('25','BULL');
function setup(rem,left){
  const first=left===1?setupBeds:['T20','T19','T18',...setupBeds];
  const leaves=new Map();
  for(const a of first){
    const score=rem-bedValue(a);
    for(const b of left===1?['']:setupBeds){
      const leave=score-bedValue(b);
      if(leave>1&&!leaves.has(leave))leaves.set(leave,b?[a,b]:[a]);
    }
  }
  const order=[32,40,24,16,36,20,12,8,28,4,10,18,30,26,14,6,22,34,38,2,50];
  const target=order.find(n=>leaves.has(n))??[...leaves.keys()].sort((a,b)=>a-b).find(n=>canFinish(n,2));
  return {route:leaves.get(target),target};
}
const bedName=code=>code==='BULL'?'bull':code==='25'?'outer bull':
  ({S:'single',D:'double',T:'treble'})[code[0]]+' '+code.slice(1);
const double=n=>n===50?'bull':'double '+n/2;
export function missTip(v){
  if(v.outcome)return null;
  if(!v.hits.length)return {text:v.tip};
  if(!v.canGo){
    const {route,target}=setup(v.rem,v.left);
    return {route,target,text:route.join(' then ')+' leaves '+target+' for next visit.'};
  }
  const route=v.rem===50?['BULL']:exampleOut(v.rem,v.left);
  const text=route.length===1?
    (v.rem===50?'The red bull counts as double 25.':'Half of '+v.rem+' is '+v.rem/2+'. Go for '+double(v.rem)+'.'):
    'Try '+bedName(route[0])+'. That leaves '+(v.rem-bedValue(route[0]))+' for '+bedName(route[1])+'.';
  return {route,target:0,text};
}

export function missLine(v){
  const {stage,who,rem,left,hits,aim,outcome}=v;
  if(!hits.length)return [who,v.ask];
  const [a,b,c]=hits,last=hits.at(-1),n=Number(aim.slice(1));
  if(outcome==='bust'){
    const why=v.rawRem===1?'One left. No double scores one.':v.rawRem<0?'Too many.':
      'You need a double or bull to finish.';
    return ['trev',why+' Bust. Back to '+v.start+'.'];
  }
  if(outcome==='checkout'){
    if(stage==='LEVEL_2'){
      if(c)return ['trev','That spare dart earned its keep. Well played!'];
      if(a==='T18'&&b==='D7')return ['trev','18 + 7 = 25 on the rim. A Golden 44 finish!'];
      if(a==='S18'&&b==='BULL')return ['bev','A Golden 44 finish! Even the single leaves bull.'];
      return ['trev','In two! That’s one of the Golden 44.'];
    }
    if(!b)return ['trev','In you go! Now try that dart just inside the wire.'];
    if(stage==='LEVEL_1'&&a==='MISS')return ['trev','That one outside cost you a dart. Good recovery.'];
    if(stage==='LEVEL_1'&&a==='S5'&&v.start===10)
      return ['trev','That odd single did the trick. '+bedValue(b)+' left you '+bedValue(c)+' for '+double(bedValue(c))+'.'];
    if(stage==='LEVEL_5'&&(a==='S8'||a==='S16'))
      return ['bev','Eight leaves tops. Sixteen leaves double 16. I’ll take either!'];
    if(v.id==='cover'&&a==='S18')return ['kev','Single 18 kept it alive. Treble 20 and bull finished it!'];
    if(v.id==='cover'&&a==='T18')return ['kev','Good finish. Now flip that first dart to single 18.'];
    if(v.id==='second'&&a==='S20')
      return ['bev','Single 20, treble 17 and bull. So much for a bad start!'];
    if(stage==='LEVEL_8'&&(a==='S3'||a==='S7'))
      return ['kev','Either side of 19 works. A 3 leaves 100 and a 7 leaves 96.'];
    if(stage==='LEVEL_8'&&aim==='T19'&&a==='T19')
      return ['kev','Now try single 3 or 7. You’ve got a shot either way.'];
    if(stage==='LEVEL_8'&&aim==='T20'&&a==='T20')
      return ['kev','Good out. Now flick that first dart into the 1.'];
    if(stage==='LEVEL_7'&&a==='T20')
      return ['trev','Lovely. Same visit again, but make the first one a single.'];
    return ['trev',bedName(last).replace(/^./,s=>s.toUpperCase())+' to take it. That’ll do nicely.'];
  }
  if(outcome==='setup'&&v.excellent&&stage==='LEVEL_8'&&a==='S1')
    return ['kev','You’ve saved '+double(rem)+'. Now try the 19s. Both sides work.'];
  if(outcome==='setup')return ['bev',v.excellent?
    'That’s a save. You’ll be straight in at '+double(rem)+' next visit.':
    'Still handy. You’ve left '+double(rem)+' for next visit.'];
  if(outcome==='spent')return ['kev',rem+' left. You’ll need at least '+(canFinish(rem,2)?'two':'three')+' darts next visit.'];
  if(!v.canGo){
    if(v.id==='cover'&&left===2&&a==='S20')return ['kev','108 won’t go in two darts. Flip dart 1 to S18 or set up a double.'];
    if(rem===102&&left===2)return ['kev','102 won’t go in two. There’s no 52 to leave bull. Set up a double.'];
    if(left===2)return ['kev',rem+' won’t go in two. Use both darts to leave a double.'];
    const {target}=setup(rem,left);
    return ['kev',rem+' won’t go in one. '+(canFinish(target,1)?
      'Leave a double for next visit.':'Try to leave a two-dart finish.')];
  }
  if(last==='MISS')return ['trev','Outside. No score, so you’ve still got '+rem+' to get.'];
  if(stage==='LEVEL_2'&&!b){
    if(a==='T18'&&v.previous?.length===3&&v.previous.every(bed=>bed==='T18'))
      return ['trev','Four T18s on the spin! Halve '+rem+' for the double.'];
    if(a==='S18'&&rem===50)return ['bev','Bull wins it now. Or leave a double for dart three.'];
  }
  if(stage==='LEVEL_1'&&!b&&a==='S5'&&rem===5)return ['trev','Five’s odd. Take an odd single to leave a double.'];
  if(stage==='LEVEL_1'&&!b&&a[0]==='S'&&rem===n)
    return ['trev','Just inside. Halve the '+rem+' you’ve got left to find the double.'];
  if(stage==='LEVEL_5'&&!b&&a[0]==='S'){
    if((a==='S8'||a==='S16')&&aim[0]==='S'&&(n===8||n===16))
      return ['bev','Straight on a double. See it off, then try the other side.'];
    if(canFinish(rem,1))return ['bev','You’ve got your double. What would the singles next door leave?'];
    return ['bev','Still time. Take an '+(rem%2?'odd':'even')+' single to leave a double.'];
  }
  if(v.id==='cover'&&!b){
    if(a==='S18')return ['kev','110 still goes in two darts. Which treble leaves bull?'];
    if(a==='T20')return ['kev','68 goes in two darts. What if the first one lands single?'];
    if(a==='T18')return ['kev','74 with two darts left. Try a pair that adds to 30 on the rim.'];
  }
  if(v.id==='second'&&!b&&a==='S20')return ['kev','Two darts for 101. Only the bull scores enough for dart three.'];
  if(stage==='LEVEL_7'&&!b&&a==='T20')return ['trev','Fancy a particular double? See what gets you there.'];
  if(stage==='LEVEL_8'&&!b&&aim==='T19'&&(a==='S3'||a==='S7'))
    return ['kev','Still on! The single on the other side of 19 works too.'];
  if(!b&&aim[0]==='T'&&a===aim&&(stage==='LEVEL_7'||stage==='LEVEL_8')){
    const misses=stage==='LEVEL_8'?getNeighborSectors(n):[n];
    const risk=misses.find(m=>!canFinish(v.start-m,2));
    if(risk)return ['kev','That works. Try single '+risk+' afterwards. What changes?'];
    return ['kev',stage==='LEVEL_8'?'Both singles next door keep you in it. Can you finish this one?':
      'Even single '+n+' keeps you in it. Now see this one out.'];
  }
  if(rem===50)return ['bev','The red bull counts as a double. Fancy it?'];
  if(canFinish(rem,1))return ['trev','There’s a double in that. Halve '+rem+' to find it.'];
  return ['kev',rem+' still goes. Leave a double or the bull for your last dart.'];
}
