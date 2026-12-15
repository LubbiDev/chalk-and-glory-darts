// The marker counts what actually landed. A treble is one dart, while
// three equal trebles are a whole visit, worth nine times the rim number.
import { bedValue, getNeighborSectors } from '../engine.mjs?v=121';

export const callsPerRound=8;
export const tableNumbers=Array.from({length:20},(_,i)=>20-i);
const value=beds=>beds.reduce((total,bed)=>total+bedValue(bed),0);
export function ladder(n){
  if(!tableNumbers.includes(n))throw new RangeError('Choose a rim number from 1 to 20.');
  const t=bedValue('T'+n);
  return [t,t+t,t+t+t];
}

function question(kind,number,count=3,beds=null){
  return {kind,number,beds:beds||Array(count).fill('T'+number),scored:true,retry:false};
}
export const answerFor=q=>q.kind==='reverse'?q.number:value(q.beds);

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
  if(q.kind==='visit')return pairTotal(q)+' + '+bedValue(beds[2])+' = '+score;
  if(q.kind==='reverse')return value(beds)+' ÷ 3 ÷ 3 = '+n;
  if(beds.length===1)return n+' × 3 = '+score;
  if(q.kind==='build')return value(beds.slice(0,-1))+' + '+bedValue(beds.at(-1))+' = '+score;
  return beds.map(bedValue).join(' + ')+' = '+score;
}
export function method(q){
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
  return 'Two trebles make '+two+'. Add another '+one+'.';
}
export function correction(q,guess){
  const [one,two,three]=ladder(q.number);
  const direction=guess>answerFor(q)?'Too high. ':'Too low. ';
  if(q.mode==='cover'){
    if(q.kind==='visit'&&guess===pairTotal(q))return 'That’s the pair. Add the last dart, '+q.beds[2]+'.';
    if(q.kind==='pair'&&guess===bedValue(q.beds[0]))return 'That’s the opener. Add the second dart, '+q.beds[1]+'.';
    return direction+method(q);
  }
  if(q.kind==='reverse'&&guess===one)return 'That’s one dart’s score. Divide by three again.';
  if(q.kind!=='reverse'){
    if(guess===q.number)return 'That’s a single. A treble counts three times.';
    if(q.kind==='mixed'&&guess===three)return 'One hit the wide single. Count that dart just once.';
    if(guess===one&&q.beds.length>1)return 'That’s the first treble. Add the rest of the darts.';
    if(guess===two&&q.beds.length===3)return 'Two trebles so far. Add the other dart.';
  }
  return direction+method(q);
}
