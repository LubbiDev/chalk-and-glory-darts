// The marker counts what actually landed. A treble is one dart, while
// three equal trebles are a whole visit, worth nine times the rim number.
import { bedValue, getNeighborSectors } from '../engine.mjs?v=160';

export const callsPerRound=8;
export const tableNumbers=Array.from({length:20},(_,i)=>20-i);
const value=beds=>beds.reduce((total,bed)=>total+bedValue(bed),0);
export function ladder(n){
  if(!tableNumbers.includes(n))throw new RangeError('Choose a rim number from 1 to 20.');
  const t=bedValue('T'+n);
  return [t,t+t,t+t+t];
}

// The same trick works at the table and when recounting a real leg.
// Use the actual hits. A single, even in the same wedge, breaks the rule.
export function threeTrebles(beds){
  if(beds.length!==3||beds[0][0]!=='T'||!beds.every(b=>b===beds[0]))return null;
  const n=Number(beds[0].slice(1));
  return {
    title:'Three in T'+n+' = 9 × '+n,
    hint:'3 × 3 gives nine lots of '+n+'. Try '+(10*n)+' − '+n+'.',
    working:(10*n)+' − '+n+' = '+value(beds)
  };
}

function question(kind,number,count=3,beds=null){
  return {kind,number,beds:beds||Array(count).fill('T'+number),scored:true,retry:false};
}
// The T18 scorecard can carry this visit into a leg. It never enters
// the round, its eight first calls or its practice history.
export const leaveCall=()=>({...question('leave',18),prior:230,scored:false});
export const answerFor=q=>q.kind==='reverse'?q.number:q.kind==='leave'?q.prior-value(q.beds):value(q.beds);

// The Academy uses the same sums as the table, with its own practice
// history. Learning one T18 does not certify a two- or three-dart call.
const scoringBeds=[18,19,17,20,16];
export function groupedTreble(id){
  const m=/^T(1[6-9]|20)x([23])$/.exec(id);
  if(!m)return null;
  const n=Number(m[1]),count=Number(m[2]);
  const treble=question(count===2?'build':'triple',n,count);
  const [one,two,total]=ladder(n);
  const cue=count===2?`${one} + ${one} = ${two}`:`${two} + ${one} = ${total}. That’s 9 × ${n}.`;
  return {kind:'marking',treble,speedMs:count===2?7000:8500,
    item:{id,darts:treble.beds,total:answerFor(treble),cue,groupIdx:[0,1],oddIdx:count-1}};
}

// Weave other beds between calls. A corrected answer still needs a new
// unassisted question to earn the pip, without repeating a revealed total.
export function trebleStep(items,pips){
  if(pips===0&&!items.T18?.ok)return {kind:'treble_val',id:'T18',target:'T18',
    treble:question('build',18,1),val:bedValue('T18'),speedMs:5200,cue:'One T18 = 3 × 18 = 54'};
  const id=pips===3?'T18x2':pips===6?'T18x3':null;
  return id&&!items[id]?.ok?groupedTreble(id):null;
}

export function trialTrebles(items,cleared){
  // Keep the first visit familiar. Then prioritise a miss, an unseen
  // number or the least recently answered visit, in that order.
  const rank=n=>{
    const item=items['T'+n+'x3'];
    if(item?.miss&&!item.streak)return -1;
    return item?.lastReviewedAt||0;
  };
  const n=cleared?scoringBeds.slice().sort((a,b)=>rank(a)-rank(b))[0]:18;
  return groupedTreble('T'+n+'x3');
}

// The first two darts and the whole visit are separate calls. The
// choice of line is never marked. Bed types are fixed in each example,
// independent of the player's preference for moving or switching.
export const coverTargets=[20,19,18,17];
const examples=[
  ['S20',true,'T','S'],
  ['T20',true,'T','S18'],
  ['T20',false,'S','T17'],
  ['S20',true,'T','T']
];
function coverRound(turn){
  const cards=[];
  for(let i=0;i<4;i++){
    const [opening,blocked,ring,last]=examples[(i+turn)%4];
    // Reserve both slots before scheduling recalls so a due call cannot
    // split the pair from its third dart.
    cards.push({kind:'choose',number:20,beds:[opening],visit:i+1,opening,blocked,ring,last},{kind:'pending'});
  }
  return {mode:'cover',target:20,cold:false,cards,answers:[],bridges:[18,17]};
}

export function chooseCover(round,n){
  const q=currentCall(round);
  if(round.mode!=='cover'||q?.kind!=='choose'||!coverTargets.includes(n))return round;
  const {opening,blocked,visit,ring,last}=q;
  const action=n!==20?'switch':blocked?'move':'stay';
  const pair=[opening,ring+n],third=last.length===1?last+n:last;
  const task=(kind,beds)=>({...question(kind,n,0,beds),mode:'cover',
    visit,opening,blocked,action,aim:'T'+n});
  const cards=round.cards.slice();
  cards.splice(round.answers.length,2,task('pair',pair),task('visit',[...pair,third]));
  return {...round,cards};
}

function coverBridge(n){
  return {...question('pair',n,0,['S19','T'+n]),mode:'cover',scored:false,
    visit:0,opening:'S19',aim:null,action:null,blocked:null};
}

export function beginTable({target=18,cold=false,variant=0,mode}={}){
  const n=tableNumbers.includes(target)?target:18;
  const turn=Number.isSafeInteger(variant)&&variant>=0?variant:0;
  if(mode==='cover')return coverRound(turn%4);
  const rivals=[20,19,17,18,16].filter(v=>v!==n);
  const [a,b,c]=[0,1,2].map(i=>rivals[(turn+i)%rivals.length]);
  const treb=x=>question('triple',x);
  const reverse=x=>question('reverse',x);
  const mixed=(number,other,slot)=>{
    const q=treb(number);
    q.kind='mixed';
    q.beds[slot]='S'+other;
    return q;
  };
  const slip=mixed(n,n,(turn+2)%3);
  const stray=mixed(n,getNeighborSectors(n)[turn%2],1);
  // Give the original table space to fade before the unprompted checks.
  const cards=cold ? [treb(n),treb(a),slip,reverse(n),question('pair',n,2),
    reverse(a),treb(b),stray] :
    [...[1,2,3].map(k=>question('build',n,k)),treb(a),slip,reverse(n),treb(b),treb(n)];
  return {target:n,cold:!!cold,cards,answers:[],bridges:[c,b,a]};
}

export const currentCall=round=>round.cards[round.answers.length]||null;

// One record per prompt. A correction or a reveal cannot replace the
// first attempt. Review visits never change the eight-call score.
export function recordCall(round,{first,helped=false}){
  const q=currentCall(round);
  if(!q||q.kind==='choose')return round;
  if(first!==null&&(!Number.isInteger(first)||first<0||first>999))throw new RangeError('Invalid call');
  const answer=answerFor(q),used=!!helped||first===null;
  const row={...q,beds:q.beds.slice(),answer,first,helped:used,clean:first===answer&&!used,
    cold:round.cold,unprompted:q.scored&&q.kind!=='build'&&!showPair(q)&&!used};
  const answers=[...round.answers,row],cards=round.cards.slice();
  if(!row.clean&&row.scored){
    // Give the caller two intervening tasks, even on the last slip. No
    // retry or bridge schedules another, so the round is always bounded.
    const due=answers.length+2;
    // If the second intervening question would be the start of a
    // two-call visit, use a short pair instead. The next visit stays intact.
    if(cards[due-1]?.kind==='choose')cards.splice(due-1,0,coverBridge(round.bridges[q.visit%2]));
    let i=0;
    while(cards.length<due){
      const n=round.bridges[i++];
      cards.push(round.mode==='cover'?coverBridge(n):{...question(i===1?'single':'pair',n,i),scored:false});
    }
    const kind=q.kind==='build'?['single','pair','triple'][q.beds.length-1]:q.kind;
    cards.splice(due,0,{...q,kind,scored:false,retry:true,original:answers.length-1});
  }
  return {...round,cards,answers};
}

export function tableReport(round){
  if(currentCall(round))return null;
  const {target,cold,answers}=round;
  const scored=answers.filter(a=>a.scored);
  const clean=scored.filter(a=>a.clean).length;
  const assisted=scored.filter(a=>a.helped&&a.first===a.answer).length;
  const recalled=answers.filter(a=>a.retry&&a.clean).length;
  return {...(round.mode==='cover'?{mode:'cover'}:{}),target,cold,calls:scored.length,clean,assisted,errors:scored.length-clean-assisted,
    recalled,answers:answers.map(a=>({...a,beds:a.beds.slice()}))};
}

// Working is reserved for after the player has committed to an answer
// or explicitly asked to see it. The last term is always the answer.
export const showPair=q=>q.kind==='visit'&&!q.retry&&q.visit<=2;
export const pairTotal=q=>value(q.beds.slice(0,2));
export function calculation(q){
  const {number:n,beds}=q,score=answerFor(q);
  if(q.kind==='leave')return q.prior+' − '+value(beds)+' = '+score;
  if(q.kind==='visit')return pairTotal(q)+' + '+bedValue(beds[2])+' = '+score;
  if(q.kind==='reverse')return value(beds)+' ÷ 3 ÷ 3 = '+n;
  if(beds.length===1)return n+' × 3 = '+score;
  if(q.kind==='build')return value(beds.slice(0,-1))+' + '+bedValue(beds.at(-1))+' = '+score;
  return beds.map(bedValue).join(' + ')+' = '+score;
}
export function method(q){
  if(q.kind==='leave')return 'Three T18s score 162. Take off 160, then 2.';
  if(q.mode==='cover'){
    if(q.kind==='visit')return 'First two make '+pairTotal(q)+'. Add '+bedValue(q.beds[2])+'.';
    const [a,b]=q.beds;
    return a+' is '+bedValue(a)+'. Add '+bedValue(b)+' for '+b+'.';
  }
  const n=q.number,[one,two]=ladder(n);
  if(q.kind==='reverse')return 'Each dart scored '+one+'. Divide that by three.';
  if(q.beds.length===1)return n+' + '+n+' is '+(n+n)+'. Add '+n+' once more.';
  if(q.kind==='mixed'){
    const single=q.beds.find(b=>b[0]==='S');
    return 'Two trebles make '+two+'. Add the single '+bedValue(single)+'.';
  }
  if(q.beds.length===2){
    const tens=one-one%10,units=one%10;
    return tens&&units?'Start at '+one+'. Add '+tens+', then '+units+'.':'One treble is '+one+'. Double it.';
  }
  if(q.kind==='triple')return threeTrebles(q.beds).hint;
  return 'Two trebles make '+two+'. Add another '+one+'.';
}
export function correction(q,guess){
  const [one,two,three]=ladder(q.number);
  const direction=guess>answerFor(q)?'Too high. ':'Too low. ';
  if(q.kind==='leave'){
    if(guess===three)return 'That’s the visit. Take it off '+q.prior+'.';
    if(guess===q.prior-one)return 'You’ve taken off one T18. Take off the other two.';
    if(guess===q.prior-two)return 'You’ve taken off the pair. One more T18 to go.';
    return method(q);
  }
  if(q.mode==='cover'){
    if(q.kind==='visit'&&guess===pairTotal(q))return 'That’s the pair. Add the last dart, '+q.beds[2]+'.';
    if(q.kind==='pair'&&guess===bedValue(q.beds[0]))return 'That’s the opener. Add the second dart, '+q.beds[1]+'.';
    return direction+method(q);
  }
  if(q.kind==='reverse'&&guess===one)return 'That’s one dart’s score. Divide by three again.';
  if(q.kind!=='reverse'){
    if(guess===q.number)return 'That’s a single. A treble counts three times.';
    if(q.beds.length===1&&(guess===two||guess===three))
      return guess+' counts '+(guess===two?'two':'three')+' darts. Just one T'+q.number+' here.';
    if(q.beds.length===2&&guess===three)return three+' counts three darts. Just two T'+q.number+'s here.';
    if(q.kind==='mixed'&&guess===three){
      const single=q.beds.find(b=>b[0]==='S');
      return 'One was '+single+'. Swap the treble’s '+one+' for the single’s '+bedValue(single)+'.';
    }
    if(q.beds.length===3&&q.kind!=='mixed'){
      if(guess===one)return one+' is one T'+q.number+'. Three trebles make nine lots of '+q.number+'.';
      if(guess===two+q.number)return 'That’s two trebles and a single. Add two more lots of '+q.number+'.';
      if(guess===10*q.number)return 'That’s ten lots of '+q.number+'. You need nine. Take off '+q.number+'.';
    }
    if(guess===one&&q.beds.length===2)return one+' is one T'+q.number+'. Add another '+one+'.';
    if(guess===one&&q.beds.length>1)return 'That’s one treble. Add the other darts.';
    if(guess===two&&q.beds.length===3){
      const left=q.beds.find(b=>b[0]==='S')||q.beds[2];
      return two+' is the pair. Add '+left+' ('+bedValue(left)+').';
    }
  }
  return direction+method(q);
}
