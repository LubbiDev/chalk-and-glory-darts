import {startFive} from './board-five.mjs?v=175';
import {playerKey} from './config.mjs?v=175';

// Only the last explicitly kept physical-board drill goes on this device.
// No shot order, video, timestamps, match data, target history or profile XP.
const name=playerKey('chalk_glory_board_five_v1');
export const visits=n=>n+' visit'+(n===1?'':'s');
export const bedName=t=>t==='BULL'?'red bull':t;
export function fiveNote(value){
  if(!value||!startFive(value.target)||typeof value.won!=='boolean')return null;
  const n=value.visits;
  if(!Number.isSafeInteger(n)||n<0)return null;
  // Zero is an unplayed bookmark. Only a blank can bring the total
  // down by one, so losing from five requires an odd number >= 5.
  if(value.won?n===0:n&&(n<5||n%2===0))return null;
  return Object.freeze({target:value.target,visits:n,won:value.won});
}
export function readFive(store){
  try{
    const raw=(store??globalThis.localStorage).getItem(name);
    return raw&&raw.length<=128?fiveNote(JSON.parse(raw)):null;
  }catch{return null;}
}
export function keepFive(value,store){
  try{
    const io=store??globalThis.localStorage;
    if(value===null){io.removeItem(name);return io.getItem(name)===null;}
    const note=fiveNote(value);
    if(!note)return false;
    const text=JSON.stringify(note);
    io.setItem(name,text);
    return io.getItem(name)===text;
  }catch{return false;}
}
export function fiveAim(note){
  if(!note?.visits)return 'Reach 10 before you hit zero.';
  if(!note.won)return 'You reached zero in '+visits(note.visits)+'. Aim for 10 this time.';
  if(note.visits===1)return 'You got all three in one visit. Can you do it again?';
  if(note.visits===2)return 'Hit all three in one visit to beat your saved win.';
  return 'Try to reach 10 in '+(note.visits-1)+' visits or fewer.';
}
export function fiveComparison(note,now){
  if(!now?.visits)return '';
  const prev=note?.target===now.target&&note.visits?note:null;
  if(!now.won)return 'You fell to zero. Try again from 5 on the same target.';
  if(!prev)return 'You reached 10 in '+visits(now.visits)+'.';
  if(!prev.won)return 'From a loss to a win in '+visits(now.visits)+'.';
  const change=prev.visits-now.visits;
  if(!change)return 'You matched your saved win in '+visits(now.visits)+'.';
  return 'You took '+visits(Math.abs(change))+(change>0?' fewer':' more')+' than your saved win.';
}
