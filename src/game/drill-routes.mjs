// The score on the board and the result of a challenge are separate.
// For instance a legal double can still be the wrong leave for a drill.
import {bedValue,isCheckoutable3Dart} from '../engine.mjs?v=180';
import {canFinish} from './academy.mjs?v=180';
import {leg,dart} from './drill-checkout.mjs?v=180';

const out='Finish on a double or red bull. Go over, leave 1 or reach zero any other way and you bust. The visit scores nothing and ends immediately.';
const one='Each try lasts one visit of up to three darts. '+out;
const darts=n=>n+(n===1?' dart':' darts');
const tries=n=>n+(n===1?' try':' tries');
const total=hits=>hits.reduce((sum,h)=>sum+bedValue(h),0);
const signed=n=>n>0?'+'+n:''+n;
const again=(s,score,notice)=>({data:{...s,leg:leg(score)},notice});
const done=(s,outcome,result,record)=>({data:{...s,outcome,result,record},notice:result});
const completed=(s,ctx,name)=>done(s,'win',name+' in '+darts(ctx.attempts+1),ctx.attempts+1);

// Keep the visit limit distinct from actual darts thrown. A bust on the
// opening dart of a two-visit task leaves just one whole visit.
function playLeg(state,hit,ctx,settle,cut){
  const turn=dart(state.leg,hit,ctx);
  const s={...state,leg:turn.leg};
  const reason=cut?.(s,turn,ctx);
  if(!turn.end&&!reason)return {data:s,end:false,notice:turn.ignored?'Open with a double or red bull.':''};
  const {bust,won}=turn;
  if(!won&&!reason&&s.leg.visits<(s.limit||1)){
    return {data:s,end:true,won,bust,notice:(bust?'Bust · ':'')+s.leg.left+' left · one more visit'};
  }
  const next=settle(s,turn,ctx,reason);
  return {end:true,won,bust,...next,notice:(bust?'Bust · ':'')+next.notice};
}
function checkout({settle,cut,...spec}){
  return {group:'finish',house:true,...spec,land:(s,h,c)=>playLeg(s,h,c,settle,cut)};
}
function panel(s,ctx,stats,cue,rows=[],extra={}){
  const {outcome=null,result='',leg:g}=s;
  const base={stats,rows,outcome,result,target:null};
  if(outcome)return {...base,lead:outcome==='win'?'Challenge won':outcome==='loss'?'Challenge lost':'Challenge complete',
    cue:result,...(s.record==null?{}:{record:s.record})};
  if(!g)return {...base,lead:extra.lead,cue,target:extra.target||null};
  const spare=(s.limit||1)-g.visits-1;
  // The only closed leg here is 101 in the cup. Even two red bulls
  // cannot open and finish it, though 101 is a two-darter once open.
  const possible=spare>0||(g.open?canFinish(g.left,ctx.left):ctx.left===3);
  const hint=extra.hint!==false&&g.open&&possible;
  return {...base,lead:g.left+' left · '+darts(ctx.left+spare*3),
    cue:!possible?'No finish left this visit. Practise a double.':
      !g.open?'Open with a double or red bull.':cue,
    ...(hint?{remaining:g.left}:{})};
}

const leaves=[40,36,32];
const management=checkout({
  id:'leave-a-double',title:'Three Good Leaves',
  summary:'From 41 to 52, leave 40, 36 or 32 and finish it. Ten lives.',
  rules:['Work through 41 to 52 in order. Within three darts, leave 40, 36 or 32 and hit the matching double.',
    'You lose a life as soon as none of those finishes is possible. That includes going over, leaving 1 or finishing another way. Try the same score again.',
    'You have ten lives. Clear all 12 scores to win.'],
  start:()=>({leg:leg(41),lives:10,cleared:0}),
  cut(s,r,c){
    if(r.end)return '';
    return s.leg.left<32||c.left===2&&!leaves.includes(s.leg.left)?'No allowed finish':'';
  },
  settle(s,r,c,reason){
    const {start}=s.leg;
    if(r.won&&leaves.includes(r.scored)){
      const next={...s,cleared:s.cleared+1};
      return start===52?done(next,'win','All 12 cleared · '+s.lives+' lives left',s.lives):
        again(next,start+1,start+' finished · next up '+(start+1));
    }
    const next={...s,lives:s.lives-1};
    const why=r.won?'Wrong double':reason||(r.bust?'':'Missed');
    const result=next.lives?again(next,start,(why?why+' · ':'')+'Life lost · retry '+start):
      done(next,'loss',s.cleared+'/12 cleared · out of lives',0);
    return {...result,won:false};
  },
  view:(s,c)=>panel(s,c,[['Lives',s.lives],['Cleared',s.cleared+'/12']],
    leaves.includes(s.leg.left)?'Take out this double.':'Leave 40, 36 or 32 and finish it.',[],{hint:false})
});

const repeatScores=[40,36,32,20,16,25];
const straight=[40,45,50,55,60];
function streak(fixed){
  return checkout({
    id:fixed?'repeat-finish':'five-straight',title:fixed?'Repeat the Finish':'Five Straight',
    summary:fixed?'Check out the same score three or five times in a row.':'Finish 40, 45, 50, 55 and 60 in a row. Miss and start again.',
    house:!fixed,lower:true,
    ...(fixed?{variants:repeatScores.flatMap(n=>[3,5].map(k=>[n+'-'+k,n+' · '+k+' in a row']))}:{}),
    rules:(v='40-3')=>[fixed?'Take out '+v.split('-')[0]+' on '+v.split('-')[1]+' consecutive visits. A miss resets your streak.':
      'Finish 40, 45, 50, 55 and 60 in order. A missed visit sends you back to 40.',
      one,'Win in as few darts as possible. Darts from earlier tries still count.'],
    start(v='40-3'){
      const [score,goal]=fixed?v.split('-').map(Number):[straight[0],straight.length];
      return {leg:leg(score),goal,run:0,best:0};
    },
    settle(s,r,c){
      const run=r.won?s.run+1:0;
      const next={...s,run,best:Math.max(run,s.best)};
      if(run===s.goal)return completed(next,c,run+' straight');
      const score=fixed?s.leg.start:straight[run];
      return again(next,score,r.won?run+' straight · next '+score:'Streak reset · back to '+score);
    },
    view:(s,c)=>panel(s,c,[['Run',s.run+'/'+s.goal],['Darts',c.attempts]],
      s.run+1===s.goal?'One more checkout wins.':'Finish in this visit to keep the run going.',
      [['Best streak',s.best],['Visit starts on',s.leg.start]])
  });
}

const slate={
  five:[25,48,56,60,81],seven:[25,40,48,56,60,72,81],
  cup:[32,40,48,52,101]
};
const series=checkout({
  id:'ghost-series',lower:true,winDarts:true,title:'Beat the Ghost',
  summary:'Check out in one visit to win the leg. Miss and the ghost takes it.',
  variants:[['five','Best of 5 · mixed'],['seven','Best of 7 · mixed'],
    ...slate.five.map(n=>['fixed-'+n,'Best of 5 · '+n+' each leg'])],
  rules:(v='five')=>{
    const list=slate[v],goal=v==='seven'?4:3;
    return [list?'Play '+list.join(', ')+' in order.':'Each leg starts on '+v.slice(6)+'.',
      'Finish in one visit to win the leg. If you miss, the ghost wins it. First to '+goal+' legs wins.',one,
      'Your best is the fewest darts you throw in a win.'];
  },
  start(v='five'){
    const list=slate[v];
    return {leg:leg(list?list[0]:Number(v.slice(6))),you:0,ghost:0,goal:v==='seven'?4:3};
  },
  settle(s,r,c){
    const you=s.you+Number(r.won),ghost=s.ghost+Number(!r.won);
    const next={...s,you,ghost};
    if(Math.max(you,ghost)===s.goal)return done(next,you>ghost?'win':'loss',
      'You '+you+'–'+ghost+' Ghost · '+darts(c.attempts+1),you>ghost?c.attempts+1:null);
    return again(next,slate[c.variant]?.[you+ghost]??s.leg.start,(r.won?'Your leg':'Ghost’s leg')+' · '+you+'–'+ghost);
  },
  view:(s,c)=>panel(s,c,[['You',s.you],['Ghost',s.ghost]],
    s.you===s.goal-1?'Win this leg to take the series.':
      s.ghost===s.goal-1?'Finish this visit to stay in.':'First to '+s.goal+' legs. Finish in one visit.',
    [['Leg',s.you+s.ghost+Number(!s.outcome)],['Visit starts on',s.leg.start]])
});

const cup=checkout({
  id:'five-round-cup',title:'Five-Round Cup',
  summary:'Play four checkouts, then open and finish 101 on a double.',
  variants:[['six','101 in six darts'],['three','101 in three darts']],
  rules:(v='six')=>['Play all five legs. You get one visit each at 32, 40, 48 and 52. A checkout wins the leg, a miss gives it to the ghost.',
    'Then play 101 in '+(v==='six'?'two visits':'one visit')+'. Only a double or red bull opens the scoring. It counts too. Earlier darts score zero.',
    'Take at least three legs to win the cup. Aim for all five.',out],
  start:()=>({leg:leg(32),played:0,you:0,limit:1}),
  settle(s,r,c){
    const played=s.played+1,you=s.you+Number(r.won),ghost=played-you;
    const next={...s,played,you};
    if(played===5)return done(next,you>ghost?'win':'loss','Five legs · You '+you+'–'+ghost+' Ghost',you);
    const final=played===4,score=slate.cup[played];
    return {data:{...next,leg:leg(score,{doubleIn:final}),limit:final&&c.variant==='six'?2:1},
      notice:(r.won?'Your leg':'Ghost’s leg')+(final?' · 101 double in and out':' · next up '+score)};
  },
  view:(s,c)=>panel(s,c,[['You',s.you],['Ghost',s.played-s.you]],
    s.played===4?'You’re in. Finish on a double or red bull.':'Leg '+(s.played+1)+'/5 · check out in one visit.',
    [['Legs played',s.played],['Leg starts on',s.leg.start]])
});

const par=checkout({
  id:'checkout-par',title:'Checkout Par',house:false,lower:true,
  summary:'Clear 60 to 99. Save a point in two darts. A miss costs one.',
  rules:['Finish all 40 scores from 60 to 99 in order. The lowest total wins.',
    'Start on zero. Take two darts and subtract 1. Take three and stay level. A miss adds 1 and you retry that score.',one],
  start:()=>({leg:leg(60),points:0,cleared:0,retries:0}),
  settle(s,r){
    const change=r.won?s.leg.darts-3:1;
    const next={...s,points:s.points+change,cleared:s.cleared+Number(r.won),retries:s.retries+Number(!r.won)};
    if(next.cleared===40)return done(next,'win','All 40 finished · score '+signed(next.points),next.points);
    return again(next,60+next.cleared,!r.won?'+1 · retry '+s.leg.start:change?'Two darts · −1':'Three darts · even');
  },
  view:(s,c)=>panel(s,c,[['Score',signed(s.points)],['Cleared',s.cleared+'/40']],
    c.left===1?'Finish now for par.':
      c.left===2?canFinish(s.leg.left,1)?'Finish now for −1 or on dart three for par.':'Use both darts to stay level.':
        s.leg.start===99?'99 needs all three. Finish to stay level.':'Save 1 in two darts. Break even in three.',
    [['Retries',s.retries],['Visit starts on',s.leg.start]])
});

const steps=Array.from({length:19},(_,i)=>80+5*i).filter(isCheckoutable3Dart);
const climb=checkout({
  id:'climb-by-five',title:'Climb by Five',lower:true,
  summary:'From 80, move up five per checkout. Three misses drop you a step.',
  rules:['Start at 80. Each checkout moves you up five and restores all three tries. Finish 170 to win.',
    'Three missed visits drop you one step. At 80 you stay there with three fresh tries. Skip 165 both ways because it cannot go in three darts.',
    'Finish the climb in as few darts as possible.',one],
  start:()=>({leg:leg(80),i:0,goes:3,best:0}),
  settle(s,r,c){
    const best=r.won?Math.max(s.best,s.leg.start):s.best;
    if(r.won&&s.leg.start===170)return completed({...s,best},c,'170 out · climb finished');
    const drop=!r.won&&s.goes===1;
    const i=r.won?s.i+1:drop?Math.max(0,s.i-1):s.i;
    const goes=r.won||drop?3:s.goes-1;
    const notice=r.won?'Up to '+steps[i]:!drop?tries(goes)+' left on '+steps[i]:
      (s.i?'Back to ':'Stay at ')+steps[i]+' · three fresh tries';
    return again({...s,i,goes,best},steps[i],notice);
  },
  view:(s,c)=>panel(s,c,[['Tries',s.goes],['Best out',s.best]],
    s.goes===1&&s.i?'Last try before dropping to '+steps[s.i-1]+'.':
      s.leg.start===170?'Finish this visit to win.':'Finish this visit to climb.',
    [['Visit starts on',s.leg.start]])
});

const tourScores=Array.from({length:161},(_,i)=>10+i).filter(isCheckoutable3Dart);
const band=n=>n<=40?1:n<=60?2:n<=100?3:4;
const tour=checkout({
  id:'checkout-tour',title:'Checkout Tour',
  summary:'One visit at every possible checkout from 10 to 170. Bank points.',
  rules:['Play 154 scores in order. Skip the seven numbers that cannot go in one visit. Move on after each checkout or miss.',
    'Finish 10–40 for 1 point, 41–60 for 2, 61–100 for 3 and 101–170 for 4. A miss earns zero.',one],
  start:()=>({leg:leg(10),played:0,points:0,hits:0}),
  settle(s,r){
    const earned=r.won?band(s.leg.start):0;
    const next={...s,played:s.played+1,points:s.points+earned,hits:s.hits+Number(r.won)};
    if(next.played===tourScores.length)return done(next,'complete',
      next.hits+'/154 finished · '+next.points+' points',next.points);
    const score=tourScores[next.played];
    return again(next,score,(earned?'+'+earned:'No points')+' · next '+score);
  },
  view:(s,c)=>panel(s,c,[['Score',s.points],['Played',s.played+'/154']],
    'This checkout is worth '+band(s.leg.start)+(band(s.leg.start)===1?' point.':' points.'),
    [['Checkouts',s.hits],['Visits missed',s.played-s.hits],['Visit starts on',s.leg.start]])
});

const daily=checkout({
  id:'daily-double',title:'Daily Double',lower:true,
  summary:'Beat today’s finish. Leave 30 or 10 and the attempt starts again.',
  variants:[['today','Today’s double'],['16','Start on 16'],['32','Start on 32'],['40','Start on 40']],
  rules:['The daily finish rotates through 2, 4 and so on to 40. You can pick a fixed score instead.',
    'Check out once in as few darts as possible. Drop to 30 or 10 and you restart immediately. A miss that leaves the score unchanged does not trigger this rule.',
    'Retry after a bust or missed visit. Count every dart across all tries.',one],
  start:(v='today',{day=0}={})=>({leg:leg(v==='today'?2*(1+(day%20+20)%20):Number(v)),resets:0}),
  cut:(s,r)=>r.scored>0&&[30,10].includes(s.leg.left)?'Left '+s.leg.left:'',
  settle(s,r,c,reason){
    if(r.won)return completed(s,c,s.leg.start+' finished');
    return again({...s,resets:s.resets+1},s.leg.start,(reason?reason+' · ':'')+'Restart on '+s.leg.start);
  },
  view:(s,c)=>panel(s,c,[['Darts',c.attempts],['Restarts',s.resets]],
    s.leg.left>30?'Avoid leaving 30 or 10.':s.leg.left>10?'Avoid leaving 10.':'Finish in as few darts as possible.')
});

// Earned tries belong to one finish. A maximum buys unlimited visits on
// that score, then the player still has to earn the next finish.
const credit=n=>n===180?'all':n>=130?3:n>=90?2:n>=57?1:0;
function spend(s,r,c){
  if(r.won){
    const cleared=s.cleared+1;
    if(cleared===20)return completed({...s,cleared,bank:0},c,'All 20 cleared');
    return {data:{...s,leg:null,bank:0,cleared},notice:s.leg.start+' out · score for '+(41+cleared)};
  }
  const bank=s.bank==='all'?'all':s.bank-1;
  return {data:{...s,leg:bank?leg(s.leg.start):null,bank},
    notice:!bank?'Out of tries · earn more':bank==='all'?'Unlimited tries · go again':tries(bank)+' left'};
}
const earn={
  id:'earn-a-finish',title:'Earn a Finish',group:'finish',house:true,lower:true,
  summary:'Score to buy visits at 41 to 60. A 180 buys unlimited tries.',
  rules:['Start at 41. First score with three darts. Score 57–89 for one try, 90–129 for two or 130–179 for three. A 180 buys unlimited tries at this score.',
    'Finish to move up one. Earn fresh tries at each score, or at the same score if you run out. Finish 60 to win. Fewest total darts wins.',one],
  start:()=>({leg:null,bank:0,cleared:0,rounds:0}),
  land(s,h,c){
    if(s.leg)return playLeg(s,h,c,spend);
    if(c.left>1)return {data:s,end:false,notice:''};
    const points=total([...c.visit,h]),bank=credit(points);
    return {data:{...s,leg:bank?leg(41+s.cleared):null,bank,rounds:s.rounds+1},end:true,
      notice:points+' · '+(!bank?'score again':bank==='all'?'unlimited tries':tries(bank)+' earned')};
  },
  view(s,c){
    const n=total(c.visit),stats=[['Cleared',s.cleared+'/20'],['Darts',c.attempts]];
    const rows=[['Scoring visits',s.rounds],['Tries in hand',s.bank==='all'?'Unlimited':s.bank]];
    if(!s.leg){
      const threshold=[57,90,130,180].find(x=>x>n);
      const cue=n<57?'Reach 57 for a try at '+(41+s.cleared)+'.':
        n+60*c.left>=threshold?tries(credit(n))+' · '+threshold+' earns '+(threshold===180?'unlimited tries.':tries(credit(threshold))+'.'):
          tries(credit(n))+' secured for '+(41+s.cleared)+'.';
      return panel(s,c,stats,cue,rows,{lead:'Score · '+n+' so far · '+darts(c.left)});
    }
    return panel(s,c,stats,(s.bank==='all'?'Unlimited tries':tries(s.bank)+' left')+' at '+s.leg.start+'.',rows);
  }
};

const doubles=[20,18,16,14,12,10,8,6,4,2,19,17,15,13,11,9,7,5,3,1].map(n=>'D'+n).concat('BULL');
const is20=h=>h==='S20'||h==='D20'||h==='T20';
const switchGame={
  id:'twenties-switch',title:'Switch from 20',group:'finish',house:true,
  summary:'Hit two 20s, then switch to a named double for a point.',
  rules:['Throw three darts per target. Put the first two in the 20 segment. Singles, doubles and trebles all count.',
    'Switch to the named double with dart three. Score 1 only if all three darts hit their targets.',
    'Move on after every visit. Play the even doubles down from 20, then the odd doubles down from 19, then red bull. Aim for 21 points.'],
  start:()=>({played:0,points:0,switched:0}),
  land(s,h,c){
    if(c.left>1)return {data:s,end:false,notice:is20(h)?'In the 20':'Outside the 20 · keep practising'};
    const hit=h===doubles[s.played],won=hit&&c.visit.every(is20);
    const next={played:s.played+1,points:s.points+Number(won),switched:s.switched+Number(hit)};
    if(next.played===doubles.length)return {...done(next,'complete',next.points+'/21 clean visits',next.points),end:true,won};
    return {data:next,end:true,won,notice:won?'Three on target · +1':hit?'Last dart hit · missed a 20':'Missed '+doubles[s.played]};
  },
  view(s,c){
    const name=doubles[Math.min(s.played,20)],last=c.left===1,eligible=c.visit.every(is20);
    const cue=last?(eligible?'Switch to '+name+' for a point.':'No point this visit. Practise '+name+'.'):
      c.left===3?'First dart at 20. Any ring counts.':'Another dart at 20. Any ring counts.';
    return panel(s,c,[['Points',s.points],['Played',s.played+'/21']],cue,[['Last darts on target',s.switched]],
      {lead:'20 · 20 · '+name+' / Dart '+(4-c.left),target:last?name:'S20'});
  }
};

function climbFour(s,r){
  if(!r.won)return done(s,'complete',s.best?'Highest finish '+s.best+' · stopped at '+s.leg.start:'No checkout · stopped at 40',s.best);
  const best=s.leg.start,next={...s,best};
  if(best===168)return done(next,'win','168 out · all 33 scores cleared',best);
  return again(next,best+4,best+' out · next '+(best+4));
}
const bullPoints=h=>h==='BULL'?50:h==='25'?25:0;
const boxing={
  id:'boxing-day',title:'Boxing Day Challenge',group:'finish',house:true,
  summary:'Climb from 40 in steps of four, or score at bull for ten visits.',
  variants:[['ladder','40 upwards · six darts'],['bull','Ten visits at bull']],
  rules:v=>v==='bull'?['Throw ten visits of three darts at the bull. Red scores 50, outer bull 25, everything else zero.',
    'Add all 30 darts. A perfect run scores 1,500.']:
    ['Finish 40, then 44, 48 and so on up to 168. You get two visits per score. Your first missed score ends the run.',
      'Carry the remainder between visits. A bust uses the whole visit. Your record is the highest finish.',out],
  start:v=>v==='bull'?{points:0,visits:0,red:0,outer:0}:{leg:leg(40),best:0,limit:2},
  land(s,h,c){
    if(s.leg)return playLeg(s,h,c,climbFour);
    const end=c.left===1;
    const next={points:s.points+bullPoints(h),visits:s.visits+Number(end),
      red:s.red+Number(h==='BULL'),outer:s.outer+Number(h==='25')};
    if(next.visits===10)return {...done(next,'complete',next.points+' points in ten visits',next.points),end:true};
    const sum=[...c.visit,h].reduce((n,x)=>n+bullPoints(x),0);
    return {data:next,end,notice:end?sum+' this visit':''};
  },
  view(s,c){
    if(s.leg)return panel(s,c,[['Best out',s.best],['Visit',Math.min(2,s.leg.visits+1)+'/2']],
      s.leg.visits?'Last visit. Finish to stay in.':
        canFinish(s.leg.left,c.left)?'Finish now or leave a shot for next visit.':'Set up a finish for next visit.',
      [['Leg starts on',s.leg.start]]);
    return panel(s,c,[['Points',s.points],['Visits',s.visits+'/10']],'Red bull scores 50. Outer bull scores 25.',
      [['Red bulls',s.red],['Outer bulls',s.outer]],{lead:'Bull · '+darts(c.left),target:'BULL'});
  }
};

const chain=[40,20,10,5,4,2];
const lives=checkout({
  id:'finish-lives',title:'Six to Safety',
  summary:'Build five points to ten on each of six finishes. Zero ends the run.',
  rules:['Start each score on 5 points. Reach 10 or more to move from 40 to 20, 10, 5, 4 and finally 2.',
    'Check out in one dart for +2, two for +1, three to stay level. A miss costs 1. At zero the run ends. Clear all six to win.',one],
  start:()=>({leg:leg(40),points:5,cleared:0}),
  settle(s,r){
    const change=r.won?3-s.leg.darts:-1,points=s.points+change;
    if(!points)return done({...s,points},'loss','Out of points · '+s.cleared+'/6 cleared',s.cleared);
    if(points<10)return again({...s,points},s.leg.start,(change?signed(change):'Level')+' · '+points+'/10 points');
    const cleared=s.cleared+1;
    if(cleared===chain.length)return done({...s,cleared,points:10},'win','All six cleared · won on double 1',cleared);
    return again({cleared,points:5},chain[cleared],s.leg.start+' cleared · five points on '+chain[cleared]);
  },
  view:(s,c)=>panel(s,c,[['Points',s.points+'/10'],['Cleared',s.cleared+'/6']],
    s.points===1?'Last point. Finish to stay in.':
      c.left===1?'Finish now to stay level.':
        c.left===2?canFinish(s.leg.left,1)?'Finish now for +1. Dart three keeps you level.':'Use both darts to stay level.':
          s.leg.start===5?'Take out 5 in two darts for +1.':'One dart earns +2. Two darts earn +1.',
    [['Visit starts on',s.leg.start]])
});

export const cards=[management,streak(true),streak(false),series,cup,par,climb,tour,daily,earn,switchGame,boxing,lives];
