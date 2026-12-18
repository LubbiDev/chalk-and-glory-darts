// The poster and the result share one field, with a stable order on ties.
// This never changes match difficulty or the rated head-to-head record.
import { CAST } from './exhibition.mjs?v=165';
import { rivalNotes } from './rivalry.mjs?v=165';
import { pressureReply } from './pressure-lines.mjs?v=165';
import { bedValue } from '../engine.mjs?v=165';

export const pressureField=Object.freeze(CAST.filter(r=>rivalNotes(r.id))
  .sort((a,b)=>rivalNotes(a.id).score-rivalNotes(b.id).score));

// Offer another playable leg, even after beating all the other rivals.
// Retry is a separate action, with the original booking and throw order.
export function nextPressure(id,book){
  const i=pressureField.findIndex(r=>r.id===id);
  if(i<0)return null;
  const other=pressureField.slice(i+1).concat(pressureField.slice(0,i));
  return other.find(r=>!book[r.id]?.wins)||other[0]||null;
}
export function nextPressureOptions(event,back){
  return {pressureBoard:true,form:event.form,scoring:event.scoring,game:event.friendlyGame,back};
}

const dartCount=n=>n+(n===1?' dart':' darts');

// Work backwards from the actual winning turn, including a missed dart.
// No suggestion that a single was a mistake, or that a spare dart landed.
export function finishMath({total,beds}={}){
  if(!Number.isInteger(total)||total<2||total>170||!beds?.length||beds.length>3)return '';
  const last=beds.at(-1);
  if(!/^(D([1-9]|1[0-9]|20)|BULL)$/.test(last))return '';
  const values=beds.map(bedValue);
  if(values.reduce((a,b)=>a+b,0)!==total)return '';
  if(beds.length===1)return last==='BULL'?'Bull for 50':total+' ÷ 2 = '+total/2+' · '+last;
  return [total,...values.slice(0,-1)].join(' − ')+' = '+values.at(-1)+' · '+(last==='BULL'?'Bull':last);
}

// Read after the ledger update. Previous is a copy from before that visit.
export function pressureResult(m,line,r,won,previous,book){
  const event=m.event;
  if(event?.kind!=='friendly'||!event.situation||event.filmLeg||!rivalNotes(r.id))return null;
  const record=book[r.id];
  if(!record)return null;
  const beaten=pressureField.filter(p=>book[p.id]?.wins).length;
  const field=pressureField.length;
  const first=won&&!previous?.wins;
  const best=won&&previous?.best&&m.dartsThrown===record.best;
  const mark=first?(beaten===field?'All rivals beaten':'First win'):
    best&&m.dartsThrown<previous.best?'New best':
    best&&m.dartsThrown===previous.best?'Best matched':'';
  const rival=r.short[0]+r.short.slice(1).toLowerCase();
  const tally=record.wins+'W · '+record.losses+'L';
  const news=(mark?mark+' · ':'')+'v '+rival+' · '+tally+(record.wins&&record.best?' · Best '+dartCount(record.best):'');
  const next=nextPressure(r.id,book);
  const response=pressureReply(r.id,{
    won,from:line?.total,away:m.rivalScore,beds:line?.beds||[],awayDarts:m.awayDarts,
    homeDarts:m.dartsThrown,opening:event.from,openingAway:event.away,
    repeat:previous?.[won?'wins':'losses']||0
  });
  return {beaten,field,first,mark,news,next,quote:response||(won?r.beaten:r.victory),
    who:won?'Your out':rival+'’s out',math:finishMath(line||{}),
    preview:next?next.short[0]+next.short.slice(1).toLowerCase()+' · You on '+rivalNotes(next.id).score:''};
}
