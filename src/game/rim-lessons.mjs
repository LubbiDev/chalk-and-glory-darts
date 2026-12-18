// A teaching order only. The scoring chart and the referee are unchanged.
import {G44_BY_SCORE,bedValue,getRealOcheAdvice} from '../engine.mjs?v=165';
import {doubleFor,legalPairs,singleOf} from './route-book.mjs?v=165';

function lesson(id,title,group,scores,example,intro,why){
  return Object.freeze({id,title,group,scores:Object.freeze(scores),example,intro,why});
}

export const lessons=Object.freeze([
  lesson('twenties','Start on 20','easy',[60,70,80,90,100],60,
    'For 60, go single 20 then double 20. We call that double tops.',
    'For the other four, treble 20 scores 60. You’ll have 10, 20, 30 or 40 left. Halve it to find your double.'),
  lesson('take-sixty','Take away 60','easy',[84,88,92,96,98],92,
    'Keep your first dart on treble 20. Now try scores between the tens.',
    'Take away 60, then halve what’s left. On 92 that’s 32, so you want double 16.'),
  lesson('tops','Leave tops','easy',[82,91,94,97],94,
    'Choose the double first. Keep 40 for tops and work backwards.',
    'Take away 40. Divide the rest by three to find the treble number.'),
  lesson('tens','Two ways to double 10','easy',[71,77],71,
    'Try finishing both scores on double 10. That’s 20 points to keep back.',
    'The gap is six points. Move from treble 17 to treble 19 and the last dart stays the same.'),
  lesson('bulls','Leave the red bull','easy',[95,101,104,107,110],95,
    'Keep 50 for the red bull. On our chart, 95 is the only score in the nineties we finish this way.',
    'Divide the rest by three. The last four go up three points at a time, so move up one treble number each time.'),
  lesson('pair-25','Rule of 25','25',[61,62,63,64,65],65,
    'Read the numbers round the rim. Choose a treble and a double whose numbers add to 25.',
    'Count both numbers twice for 50. The treble counts once more. Take 50 off your score to find that extra number.'),
  lesson('pair-25-next','Keep the bull in play','25',[66,67,68,69],67,
    'Take away 50 for the treble number. Take that number from 25 for the double.',
    'Catch the single instead and 50 stays on. You’ve still got a dart at the bull. Try the same trick on 70.'),
  lesson('pair-30','Rule of 30','30',[72,74,75],74,
    'Pair the two rim numbers to make 30. Twice 30 is 60, so take 60 off to find the treble.',
    'On 74 you get 14. Its partner is 16. Catch single 14 and 60 is too much for your last dart.'),
  lesson('pair-30-next','Swap the numbers','30',[76,78,79],78,
    'Remember 72 and 74? Swap the treble and double numbers for 78 and 76.',
    'The rim total stays at 30. Only the treble gets the extra count, so 78 needs 18 first.'),
  lesson('pair-35','Rule of 35','35',[85,87,89],87,
    'Pair the numbers to make 35. Take away twice 35, or 70, for the treble.',
    'Hit the single instead and 70 remains. Try the same trick on 90.'),
  lesson('exceptions','Five trickier finishes','hard',[73,81,83,86,93],73,
    'Take 57 off 73, 81 and 93 with treble 19. On 83 and 86, leave 32 for double 16.',
    'The shortcuts are optional. On 73, T13 then D17 fits the rule of 30. T11 then D20 works too. On 86 you could play T20 then D13.')
]);

// These are alternative openers worth comparing with the main lesson.
// A given opener can lead to at most one legal last dart.
const alternatives={
  60:['T10'],70:['T10'],71:['T13','T11'],73:['T13','T11'],77:['T17'],
  80:['D20','T10'],84:['T18'],86:['T20','T16'],87:['T19'],88:['BULL','T18'],100:['BULL']
};
const primary=new Map(),nearby=new Map(),empty=Object.freeze([]);
for(const {scores} of lessons)for(const n of scores){
  const chart=G44_BY_SCORE[n],choices=legalPairs(n);
  const first=n===71?'T17':chart.route[0];
  const order=new Set([...(alternatives[n]||[]),chart.route[0],...chart.alts.map(p=>p[0])]);
  order.delete(first);
  primary.set(n,choices.find(p=>p[0]===first));
  nearby.set(n,Object.freeze(Array.from(order,a=>choices.find(p=>p[0]===a))));
}
export const lessonPair=score=>primary.get(score)??null;
export const adjacentPairs=score=>nearby.get(score)??empty;

// Two copies of each rim number, plus one more copy of the treble
// number. Both have to be on the numbered rim. The bull has no slot.
export function rimPairs(score){
  if(!Number.isInteger(score)||score<55||score>90)return empty;
  const rows=[];
  for(const sum of [25,30,35]){
    const t=score-2*sum,d=sum-t;
    if(t<1||t>20||d<1||d>20)continue;
    rows.push(Object.freeze({sum,pair:Object.freeze(['T'+t,'D'+d])}));
  }
  return Object.freeze(rows);
}

const name=code=>code==='BULL'?'Red bull':code==='25'?'Outer bull':code;
function missLine(score,a){
  // If the route calls for the single or outer bull in the first place,
  // compare it with the treble or inner bull instead.
  const stray=singleOf(a)??(a==='25'?'BULL':'T'+a.slice(1));
  const left=score-bedValue(stray);
  if(!left)return stray+' takes all '+score+' without a double. That’s a bust.';
  const lead=name(stray)+' leaves '+left+'. ';
  const out=doubleFor(left);
  if(out)return lead+'One dart left for '+(out==='BULL'?'the red bull':out)+'.';
  const [setup]=getRealOcheAdvice(left,1).route;
  const next=doubleFor(left-bedValue(setup));
  return lead+'No finish in one dart. '+name(setup)+' sets up '+next+' for next visit.';
}

function working(score,[a,b],easy){
  const first=bedValue(a),last=bedValue(b);
  const check=first+' + '+last+' = '+score+' points.';
  // The particular pair decides the shortcut. 70, for example, can use
  // either 25 or 30. The two openers have different single-bed leaves.
  const rim=!easy&&rimPairs(score).find(({pair})=>pair[0]===a&&pair[1]===b);
  if(rim){
    const k=rim.sum,t=first/3,d=last/2,base=2*k;
    return {rule:'Rule of '+k,steps:[
      '2 × '+k+' = '+base+'. The treble adds its number once more.',
      score+' − '+base+' = '+t+' for '+a+'. '+k+' − '+t+' = '+d+' for '+b+'.',
      t+' + '+d+' = '+k+' on the rim. '+check
    ]};
  }

  if(b==='BULL'){
    const opener=a[0]==='T'?first+' ÷ 3 = '+first/3+' for '+a+'.':
      a[0]==='D'?first+' ÷ 2 = '+first/2+' for '+a+'.':
      a==='BULL'?'That’s another red bull.':a==='25'?'Start on the outer bull.':'Use the wide single '+first+'.';
    return {rule:'Finish on the bull',steps:[
      'Keep 50 for the red bull.',
      score+' − 50 = '+first+'. '+opener,
      (a==='BULL'?'Two red bulls. ':name(a)+' then red bull. ')+check
    ]};
  }
  if(a[0]==='S')return {rule:'Single then tops',steps:[
    'Keep 40 for double 20, also called tops.',
    '60 − 40 = 20. Aim at the wide single 20.',
    'S20 then D20 gives '+check
  ]};
  const back=score+' − '+first+' = '+last+'. '+last+' ÷ 2 = '+last/2+' for '+b+'.';
  if(a[0]==='D'||a==='BULL'||a==='25'){
    const bull=a==='BULL'||a==='25';
    const opener=name(a);
    return {rule:bull?'Bull first':'Two doubles',steps:[
      opener+' scores '+first+'.',
      back,
      (a===b?'Stay on '+a+'. ':opener+' then '+b+'. ')+check
    ]};
  }

  const sum=a+' then '+b+' gives '+check;
  if(a==='T20'||(a==='T19'&&[73,81,93].includes(score))){
    const trio=a==='T19';
    return {rule:'Take away '+first,steps:[
      trio?'For 73, 81 and 93, try T19. It scores 57.':'Treble 20 scores 60. Take that off first.',
      back,sum
    ]};
  }
  const start=last===20&&[71,77].includes(score)?'On 71 and 77 you can keep 20 for D10.':
    last===32&&[83,86].includes(score)?'On 83 and 86 you can keep 32 for D16.':
      'Keep '+last+' for '+b+'.';
  return {rule:'Leave '+last,steps:[
    start,
    score+' − '+last+' = '+first+'. '+first+' ÷ 3 = '+first/3+' for '+a+'.',
    sum
  ]};
}

export function explainPair(score,pair=lessonPair(score),easy=false){
  if(!primary.has(score)||!Array.isArray(pair)||pair.length!==2||
    !Object.hasOwn(pair,0)||!Object.hasOwn(pair,1))return null;
  const actual=legalPairs(score).find(([a,b])=>a===pair[0]&&b===pair[1]);
  if(!actual)return null;
  return {...working(score,actual,easy),miss:missLine(score,actual[0])};
}
