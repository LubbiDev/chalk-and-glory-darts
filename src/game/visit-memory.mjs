// Only accepted, completed singles visits enter this private rolling record.
// No clock, pending throw, called score prompt or opponent model is needed.
import {resolveMatchDart,isCheckoutable1Dart,isCheckoutable3Dart} from '../engine.mjs?v=183';

const pair=(a,valid)=>Array.isArray(a)&&a.length===2&&valid(a[0])&&valid(a[1]);
const count=n=>Number.isSafeInteger(n)&&n>=0;
const same=(a,b)=>a===b||!!a&&!!b&&a[0]===b[0]&&a[1]===b[1];
const target=n=>isCheckoutable1Dart(n)?(n===50?'BULL':'D'+n/2):null;
const ends=stake=>stake==='match'||stake==='title';
const bed=s=>typeof s==='string'&&/^(?:[SDT](?:[1-9]|1\d|20)|BULL|25)$/.test(s);
const fresh=()=>({tracked:0,holds:[0,0],breaks:[0,0],last:null});

export function createVisitMemory(){
  let leg=null;
  const reset=()=>{leg=null};
  function read(){
    if(!leg)return null;
    const pressure=leg.done?null:leg.scores.map((score,i)=>({
      onFinish:leg.open[i]&&isCheckoutable3Dart(score),double:leg.open[i]?target(score):null
    }));
    return structuredClone({...leg,pressure});
  }
  function begin(data){
    if(data?.kind!=='x01'){reset();return null}
    const {match,number,starter,from,doubleIn,sets,legs,stakes,sudden=false}=data;
    if(typeof match!=='string'||!match.trim()||!count(number)||!number||![0,1].includes(starter)||
      typeof doubleIn!=='boolean'||!pair(from,n=>count(n)&&n>=2&&n<=501&&(!doubleIn||[301,501].includes(n)))||
      sets!==null&&!pair(sets,count)||!pair(legs,count)||
      !pair(stakes,s=>s==='leg'||s==='set'&&sets!==null||ends(s))||
      typeof sudden!=='boolean'||sudden&&(!stakes.every(ends)||legs[0]!==legs[1]||!legs[0]||sets&&sets[0]!==sets[1])){
      reset();return null;
    }
    if(leg?.match===match&&number<=leg.number)return null;
    // An isolated 2–2 score cannot tell us who held throw in the first four.
    const previous=leg?.match===match&&number===leg.number+1&&leg.done;
    const follows=previous&&!ends(previous.stake)&&same(sets,previous.sets)&&same(legs,previous.legs);
    leg={match,number,starter,sets:sets?.slice()??null,legs:legs.slice(),stakes:stakes.slice(),sudden,
      doubleIn,scores:from.slice(),open:[!doubleIn,!doubleIn],turn:starter,posted:0,
      last:null,done:null,history:follows?leg.history:fresh()};
    return read();
  }

  function post(row){
    if(!leg||leg.done||row?.posted!==true||row.match!==leg.match||row.number!==leg.number||
       row.visit!==leg.posted+1||row.side!==leg.turn||row.from!==leg.scores[leg.turn])return null;
    const {side,from,darts,confirmedAims}=row;
    if(!Array.isArray(darts)||darts.length<1||darts.length>3||
       confirmedAims!=null&&(!Array.isArray(confirmedAims)||confirmedAims.length!==darts.length))return null;
    let rem=from,open=leg.open[side],bust=false,won=false;
    const chances=[],misses=[];
    for(const [i,hit] of darts.entries()){
      const aim=confirmedAims?.[i];
      if(bust||won||hit!=='MISS'&&!bed(hit)||aim!=null&&!bed(aim))return null;
      const available=open&&target(rem);
      const result=resolveMatchDart(rem,hit,{doubleIn:leg.doubleIn,isIn:open,visitStartScore:from});
      if(available){
        chances.push(available);
        if(aim===available&&!result.doubledOut)misses.push(available);
      }
      rem=result.newScore;open||=result.doubledIn;bust=result.bust;won=result.doubledOut;
    }
    if(!won&&!bust&&darts.length!==3||row.after!==rem||row.scored!==(bust?'BUST':from-rem))return null;
    const last=leg.last;
    leg.open[side]=open;leg.scores[side]=rem;leg.posted++;
    leg.last={side,from,after:rem,chances,misses,bust,opened:open};
    leg.turn=won?null:1-side;
    if(leg.doubleIn&&leg.posted===2&&!leg.open.some(Boolean))return {type:'bothOutside',darts:6};
    if(!won)return misses.length?{type:'miss',side,misses:misses.slice(),stake:leg.stakes[side],bust}:null;

    const stake=leg.stakes[side],held=side===leg.starter;
    const sets=leg.sets?.slice()??null,legs=leg.legs.slice();
    legs[side]++;
    if(sets&&stake!=='leg'){sets[side]++;legs.fill(0)}
    const punished=!!last?.misses.length;
    leg.done={type:'leg',side,stake,held,sets,legs,checkout:from,sudden:leg.sudden,
      earlier:last,punished,steal:punished&&from>=100};
    leg.history.tracked++;
    leg.history[held?'holds':'breaks'][side]++;
    leg.history.last={side,held,stake,number:leg.number};
    return structuredClone(leg.done);
  }
  return {begin,post,read,reset};
}

// Adapter for the two public score rows. No visit is reconstructed from
// precomputed away data. A missed receipt leaves a gap rather than a guess.
export function postedVisits(boardFor){
  const memory=createVisitMemory();
  let live=null,serial=0;
  const reset=()=>{memory.reset();live=null};
  function begin(m,options={}){
    if(live?.m===m)return live.board;
    const board=boardFor(m);
    if(!board){reset();return null}
    const {coverage={},first}=m.event;
    const match=options.match??coverage.match??('leg-'+(++serial));
    const number=options.number??coverage.leg??1;
    const from=[m.playerRows?.[0]?.rem??m.startScore,m.rivalRows?.[0]?.rem??m.event.away];
    const data={kind:'x01',match,number,starter:first?0:1,doubleIn:!!m.doubleIn,from,
      legs:board.legs,sets:board.sets,stakes:board.stakes,sudden:board.sudden};
    // A restaged leg may reuse a fixture ID and ordinal.
    if(!memory.begin(data)){memory.reset();memory.begin(data)}
    const firstFinal=pair(options.firstFinal,b=>typeof b==='boolean')?options.firstFinal.slice():null;
    live={m,board,match,number,firstFinal};
    return board;
  }
  function post(m,side,darts,confirmedAims){
    if(!m||![0,1].includes(side)||!Array.isArray(darts))return null;
    if(!live)begin(m);
    if(live?.m!==m)return null;
    const rows=side?m.rivalRows:m.playerRows;
    const after=rows?.at(-1),from=rows?.at(-2)?.rem;
    if(!after||after.rem!==(side?m.rivalScore:m.playerScore))return null;
    const visit=(m.playerRows?.length??1)+(m.rivalRows?.length??1)-2;
    if(!side&&confirmedAims==null){
      const shots=m.review?.slice(-darts.length);
      if(shots?.length===darts.length&&shots.every((s,i)=>s?.hit===darts[i]&&s.left===3-i&&
          s.from===(i?shots[i-1].after:from)&&(!s.ordinal||s.ordinal===m.dartsThrown-darts.length+i+1))&&
          shots.at(-1)?.after===after.rem)confirmedAims=shots.map(s=>bed(s.aim)?s.aim:null);
    }
    return memory.post({posted:true,match:live.match,number:live.number,visit,side,from,
      after:after.rem,scored:after.scored,darts,confirmedAims});
  }
  return {begin,post,reset,board:m=>live?.m===m?live.board:null,
    firstFinal:m=>live?.m===m?live.firstFinal:null,read:m=>live?.m===m?memory.read():null};
}
