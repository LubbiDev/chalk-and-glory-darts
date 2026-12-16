import {bedValue,isCheckoutable3Dart} from '../engine.mjs?v=160';
import {chaseBeds} from './chase.mjs?v=160';

// Zero allows either setup dart to be skipped. Each setup score is
// nonnegative, so every prefix still leaves at least the closing double.
const darts=new Set([0,...chaseBeds.map(bedValue)]),setups=new Set();
for(const a of darts)for(const b of darts)setups.add(a+b);
const endings=chaseBeds.filter(code=>code[0]==='D'||code==='BULL')
  .sort((a,b)=>bedValue(a)-bedValue(b));

export function closingBeds(score){
  return isCheckoutable3Dart(score)?endings.filter(code=>setups.has(score-bedValue(code))):[];
}
