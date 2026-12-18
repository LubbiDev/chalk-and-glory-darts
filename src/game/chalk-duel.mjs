// Two independent visits per round. Resolve the darts with the live match
// rules before the chalker has a chance to mix up the two columns.
import {bedValue,isCheckoutable3Dart,resolveMatchDart} from '../engine.mjs?v=175';

export function markVisit(start,darts,doubleIn=false){
  let left=start,opened=!doubleIn,bust=false,won=false;
  const counted=[];
  for(const dart of darts){
    const hit=resolveMatchDart(left,dart,{visitStartScore:start,doubleIn,isIn:opened});
    if(hit.ignoredNotIn)continue;
    opened=true;
    counted.push(dart);
    left=hit.newScore;
    bust=hit.bust;
    won=hit.doubledOut;
    if(bust||won)break;
  }
  return {left,scored:start-left,counted,bust,won};
}

function rounds(stage,rng,replay){
  const pick=items=>items[Math.floor(items.length*rng())];
  const visit=(start,darts,doubleIn=false)=>({start,darts,doubleIn,...markVisit(start,darts,doubleIn)});
  const pair=(label,a,b)=>({label,sides:[a,b]});
  if(stage==='LEVEL_4'){
    const around=(label,start,delta)=>pair(label,...[-delta,delta].map(d=>
      visit(start,['T20','T10','S'+(10+d)])));
    return [
      around('Subtracting near 100',301,replay?pick([2,4,6,8]):3),
      around('Crossing below 100',pick([201,202,203]),pick([5,7,8])),
      around('Leaving double figures',pick([183,187,189]),pick([4,6,9]))
    ];
  }
  if(stage==='CHALKER_301'){
    const [a,b,last]=replay?pick([[8,8,8],[20,10,10],[16,10,10]]):[16,8,8];
    const close=bed=>visit(a+b+last,['S'+a,'S'+b,bed]);
    const one=pick([12,16,20]);
    const [from,over,live]=pick([
      [40,['S20','D11'],['S20','S12','S4']],
      [49,['S13','D20'],['S13','S20','S8']],
      [24,['S12','T5'],['S12','S4','S4']]
    ]);
    return [
      pair('Calling a bust',close('S'+last),close('D'+last/2)),
      pair('Leaving one',visit(one,['S'+(one-1)]),visit(one,['D'+one/2])),
      pair('Going over',visit(from,over),visit(from,live))
    ];
  }
  if(stage==='CHALKER_501'){
    const split=(label,bogey,finish)=>{
      const start=Math.min(bogey,finish)+(replay?pick([49,52,57]):60);
      const leg=n=>visit(start,['S20','S20','S'+(start-n-40)]);
      return pair(label,leg(bogey),leg(finish));
    };
    return [
      split('Spotting the big fish',169,170),
      split('Checking the 160s',...pick([[168,167],[166,167],[165,164]])),
      split('Calling a finish',...pick([[159,160],[162,161],[163,164]]))
    ];
  }
  if(stage==='LEVEL_9'){
    const opening=(label,darts)=>pair(label,visit(301,darts),visit(301,darts,true));
    return [
      opening('Opening on dart two',replay?pick([['S7','D12','T18'],['T20','D16','S18'],['25','BULL','D18']]):['S20','D10','T20']),
      opening('Opening on dart three',pick([['S1','S19','D20'],['S20','S20','BULL'],['S5','T19','D12']])),
      opening('Waiting for a double',pick([['T20','S20','S1'],['S19','T19','S3'],['S12','25','T18']]))
    ];
  }
  throw new RangeError('Unknown chalk duel stage');
}

// A 160 needs tops. The other finishes here need the bull at the end.
function finishLine(score){
  return score===160?'T20, T20, D20':'T20, T'+((score-110)/3)+', bull';
}
function working(stage,s){
  const {start,left,scored,counted,bust,won,doubleIn}=s;
  if(stage==='LEVEL_4'){
    const diff=100-scored;
    return start+' − 100 = '+(start-100)+'. '+(diff>0?'Add back ':'Take off another ')+Math.abs(diff)+' for '+left+'.';
  }
  if(stage==='CHALKER_301'){
    if(bust){
      const raw=start-counted.reduce((n,d)=>n+bedValue(d),0);
      const why=raw<0?'Over by '+(-raw):raw===1?'One left':'Zero on a single';
      return why+'. Bust. Back to '+start+'.';
    }
    return won?counted.at(-1)+' takes the last '+bedValue(counted.at(-1))+'. Game shot.':
      'Still in play. '+start+' − '+scored+' = '+left+'.';
  }
  if(stage==='CHALKER_501'){
    const sum=start+' − '+scored+' = '+left+'. ';
    return sum+(isCheckoutable3Dart(left)?finishLine(left)+'.':'No three-dart finish.');
  }
  if(!counted.length)return 'No double or bull. None count.';
  const add=counted.map(bedValue).join(' + ');
  return (doubleIn?(counted[0]==='BULL'?'Bull':counted[0])+' opens. ':'All three count. ')+(counted.length===1?add+' scored.':add+' = '+scored+'.');
}

export function chalkDuel(stage,rng=Math.random,replay=false){
  const pairs=rounds(stage,rng,replay),testFinish=stage==='CHALKER_501',total=2*pairs.length;
  const number=s=>stage==='LEVEL_9'?s.scored:s.left;
  const call=s=>({value:number(s),finish:testFinish&&isCheckoutable3Dart(s.left)});
  const same=(a,b)=>a.value===b.value&&a.finish===b.finish;
  // Some rounds have two bad calls. Another always has at least one
  // good one. Neither side can be solved by eliminating its neighbour.
  const swapped=Math.floor(rng()*pairs.length);
  const mixed=(swapped+1+Math.floor(2*rng()))%pairs.length;
  for(const [index,{sides}] of pairs.entries()){
    if(index&&rng()<.5)sides.reverse();
    const first=rng()<.5;
    for(const [i,side] of sides.entries()){
      const falseCall=index===swapped||(index===mixed?first===(i===0):rng()<.5);
      const claim=call(sides[falseCall?1-i:i]);
      if(falseCall&&testFinish&&index!==swapped&&rng()<.5)claim.value=number(side);
      side.claim=claim;
    }
  }
  let round=0,correct=0;
  function submit(i,answer){
    const {sides}=pairs[round],side=sides[i];
    if(!side||side.answer)return false;
    if(answer===undefined)answer=side.claim;
    if(!Number.isInteger(answer?.value)||answer.value<0||answer.value>999||
      (testFinish&&typeof answer.finish!=='boolean'))return false;
    side.answer={value:answer.value,finish:testFinish&&answer.finish};
    if(sides.every(s=>s.answer)){
      for(const s of sides){
        s.truth=call(s);
        s.right=same(s.truth,s.answer);
        if(s.right)correct++;
        s.working=working(stage,s);
      }
    }
    return true;
  }
  function result(){
    if(!pairs.at(-1).sides[0].truth)return null;
    const breakdown=pairs.map(({label,sides})=>({label,correct:sides.filter(s=>s.right).length,total:2}));
    const weak=breakdown.reduce((a,b)=>b.correct<a.correct?b:a);
    return {stage,correct,total,breakdown,next:weak.correct<weak.total?weak.label:''};
  }
  return {
    submit,result,
    get round(){return round;},
    get pair(){return pairs[round];},
    get correct(){return correct;},
    get total(){return total;},
    advance(){
      if(!pairs[round].sides[0].truth||round>=pairs.length-1)return false;
      round++;
      return true;
    }
  };
}
