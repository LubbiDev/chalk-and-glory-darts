// Only the starting choices and actions cross the save boundary. Rebuild
// the clock, score, current dart and next thrower with the normal rules.
import { begin, toss, chooseSquare } from './drill-session.mjs?v=165';

// A compact integer per action. The last two digits identify 63 beds,
// 20 inner singles, or 9 grid squares. Higher digits store active ms.
const ring=r=>Array.from({length:20},(_,i)=>r+(i+1));
const beds=['MISS','25','BULL',...ring('S'),...ring('D'),...ring('T')];
const codes=new Map(beds.map((bed,i)=>[bed,i]));
const inner=beds.length,square=inner+20,grid='checkout-grid';
const maxActions=25_000,maxLength=17*maxActions+512;
const maxGap=Math.floor((Number.MAX_SAFE_INTEGER-square-8)/100);
const natural=n=>Number.isSafeInteger(n)&&n>=0&&!Object.is(n,-0);
const token=s=>typeof s==='string'&&s.length<=80&&/^[\w.:-]*$/.test(s);

export function freshLog(s,opponent='starter'){
  const {card,ctx}=s;
  const log={id:card.id,variant:ctx.variant,day:ctx.day,opponent:card.partner?opponent:'',actions:[]};
  if(ctx.attempts||ctx.elapsed||s.view.outcome)log.invalid=true;
  return log;
}

// An incomplete tape must never silently restore an earlier position.
// Reaching capacity disables saving for this game without stopping play.
function append(log,action){
  if(!natural(action))log.invalid=true;
  else if(log.actions.length>=maxActions)log.full=true;
  else if(!log.invalid)log.actions.push(action);
  return log;
}
export function addHit(log,hit,ms=0,bigSingle=true){
  const code=codes.get(hit);
  if(code===undefined||!natural(ms)||ms>maxGap||typeof bigSingle!=='boolean')return append(log,null);
  const slot=!bigSingle&&hit[0]==='S'?inner+code-codes.get('S1'):code;
  return append(log,ms*100+slot);
}
export function addChoice(log,index){
  return append(log,log.id===grid&&natural(index)&&index<9?square+index:null);
}

// FNV-1a detects damaged text. The replay below enforces legality.
function checksum(text){
  let h=0x811c9dc5;
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),0x01000193);
  return h>>>0;
}

export function encodeLog(log,pausedMs=0){
  try{
    const {id,variant,day,opponent,actions}=log;
    if(log.invalid||log.full||!token(id)||!id||!token(variant)||!token(opponent)||
       !natural(day)||day>100_000_000||!natural(pausedMs)||pausedMs>maxGap||
       !Array.isArray(actions)||actions.length>maxActions)return '';
    let elapsed=pausedMs;
    for(const action of actions){
      if(!natural(action))return '';
      const code=action%100;
      if(code>=square&&(id!==grid||action>=square+9))return '';
      elapsed+=(action-code)/100;
    }
    if(!natural(elapsed))return '';
    const body=JSON.stringify([1,id,variant,day,opponent,pausedMs,actions]);
    return '['+checksum(body)+','+body+']';
  }catch{return '';}
}

export function decodeLog(serialized,lookup,allowedOpponents){
  try{
    if(typeof serialized!=='string'||!serialized||serialized.length>maxLength)return null;
    const doc=JSON.parse(serialized);
    if(!Array.isArray(doc)||doc.length!==2||!Array.isArray(doc[1])||doc[1].length!==7)return null;
    const [,id,variant,day,opponent,pausedMs,actions]=doc[1];
    const log={id,variant,day,opponent,actions};
    // Reject extra fields, changed versions and noncanonical numbers too.
    if(encodeLog(log,pausedMs)!==serialized)return null;
    const card=lookup(id);
    if(!card||card.id!==id)return null;
    if(card.partner){
      if(!opponent||!Array.isArray(allowedOpponents)||!allowedOpponents.includes(opponent))return null;
    }else if(opponent!=='')return null;

    let session=begin(card,variant,day);
    if(session.ctx.variant!==variant||session.view.outcome)return null;
    for(const action of actions){
      const code=action%100,ms=(action-code)/100;
      let next;
      if(code>=square){
        next=chooseSquare(session,code-square);
      }else{
        const hit=code<inner?beds[code]:'S'+(code-inner+1);
        next=toss(session,hit,ms,code<inner);
      }
      if(next===session||next.view.outcome)return null;
      session=next;
    }
    // The next real hit includes this partial interval. Keep the replay
    // at the last landing so resuming cannot charge the same time twice.
    const active=session.ctx.elapsed+pausedMs;
    if(session.limit&&active>=session.limit)return null;
    return {session,log,pausedMs,opponent};
  }catch{return null;}
}
