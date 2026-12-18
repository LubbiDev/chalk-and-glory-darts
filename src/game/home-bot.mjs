// One dart on the home board. The caller owns scores, busts and turn order.
import {atForm,FORM,throwBotDart} from '../bots.mjs?v=180';
import {rivalById} from './circuit.mjs?v=180';
import {dressVisit} from './exhibition.mjs?v=180';
import {visitPace} from './visit-pace.mjs?v=180';
import {turnBeat} from './actions.mjs?v=180';

// Starter is private to the practice board. Widen the same throw before
// it lands. The target, actual bed, voice and turn rules stay the same.
export const HOME_FORMS=Object.freeze(['starter',...Object.keys(FORM)]);
function practiceForm(rival,form){
  if(form!=='starter')return atForm(rival,form);
  const local=atForm(rival,'local');
  return {...local,scatterScale:local.scatterScale*1.5,finishFloor:local.finishFloor*1.5};
}

// Match the pub regulars' stage tempi without depending on the stage UI.
const pubPace={steady_eddie:.48,big_dave:.54,pub_shark:.335,nervy_nigel:.42,treble_hunter:.38};
const bed=/^(?:[SDT](?:[1-9]|1\d|20)|25|BULL)$/;

// Pass previous returns in prior for this visit only. d1Attempts counts
// earlier attempts at double one across the leg, including busts.
export function homeBotDart({id,form='league',target,remaining=301,
  rivalScore=301,visit=1,prior=[],left=3-prior.length,d1Attempts=0},rng=Math.random){
  const rival=rivalById(id);
  if(!rival)throw new RangeError('Unknown home opponent');
  if(target!=null&&(typeof target!=='string'||!bed.test(target)))throw new RangeError('Invalid home target');
  if(target==null&&(!Number.isSafeInteger(remaining)||remaining<2))throw new RangeError('No live score');
  if(!Number.isInteger(left)||left<1||left>3||prior.length>2)throw new RangeError('No live visit');
  const bot=dressVisit(practiceForm(rival,form),visit);
  // Share a single hot or loose visit, as in simulateBotMatchVisit.
  // Keep even a constant zero test stream finite in the normal sampler.
  const draw=()=>Math.max(2e-7,rng());
  const mood=prior[0]?.mood??Math.max(-.34,Math.min(.44,
    Math.sqrt(-2*Math.log(draw()))*Math.cos(2*Math.PI*draw())*bot.streakiness));
  const marks=prior.map(p=>p.hit??p);
  // A called bull has the pressure of a finish. Other named targets are
  // open practice. These are aiming contexts only, never score changes.
  const shot=throwBotDart(bot,{
    rem:target==='BULL'?50:target?301:remaining,rivalScore,dartsLeft:left,
    aimOverride:target,visitMood:mood,priorDarts:marks,
    d1DartsInLeg:d1Attempts+1,rng:draw
  });
  // Use only the intended bed and earlier marks to time this dart.
  const tempo=bot.pace??pubPace[id];
  const seen=prior.map((p,i)=>({aimed:{code:p.aim??marks[i]},landed:{code:marks[i]},isMatchDart:p.isMatchDart}));
  const {lead,beat}=visitPace(bot,tempo,[...seen,shot],{visit}).at(-1);
  const delayMs=Math.round(!seen.length&&left===3?lead*500:(beat||turnBeat(tempo))*250);
  return {aim:shot.aimed.code,hit:shot.landed.code,x:shot.x,y:shot.y,delayMs,mood,isMatchDart:shot.isMatchDart};
}
