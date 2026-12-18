// The player chooses what to compare. No observation is inferred from a
// clip, and no game score is used to judge a real movement.
import {isCheckoutable3Dart} from '../engine.mjs?v=176';
import {validBed} from './drill-session.mjs?v=176';
import {coachRoutine} from './coach-routines.mjs?v=176';

export const boardFocus=Object.freeze([
  ['head','My head shifts'],['elbow','My elbow moves'],['rhythm','My rhythm varies'],
  ['grouping','My darts spread out'],['doubles','Doubles'],['scoring','Scoring'],
  ['checkouts','Checkouts'],['neutral','Nothing stands out']
].map(Object.freeze));

export function boardRoutine(selection){
  const {focus:id,target:code,score}=selection||{};
  const focus=boardFocus.some(([key])=>key===id)?id:'neutral';
  const target=validBed(code)&&code!=='MISS'?code:'';
  const bed=target==='25'?'the outer bull':target==='BULL'?'the red bull':target;
  const mark=bed||'one bed of your choice';
  const make=(title,cue,setup,task,measure,retest,tag)=>
    ({focus,title,cue,setup,task,measure,retest,practice:tag?coachRoutine({tag,target,score}):null});
  const side='Film from a fixed side view. Aim at '+mark+'.';
  switch(focus){
    case 'head':return make('Spot the shift','Keep one spot in sight.',side,
      'Throw three. On replay, compare your head with a fixed edge behind you.',
      'Count darts with a visible shift from aim to release. Count hits too.',
      'Film three more from the same view. Compare shifts and hits.');
    case 'elbow':return make('Match the first dart','Let the throw finish naturally.',side,
      'Mark three releases. Did you see elbow movement before release, at or after it, or none?',
      'Give a point each time dart two or three matches dart one.',
      'Try another three. Compare matches out of two and hits out of three.');
    case 'rhythm':return make('Find your beat','Settle on the target before each dart.',
      'Film three throws at '+mark+' in one continuous clip.',
      'Pause at each release and stamp it in order.',
      'Kev subtracts the shorter gap from the longer one.',
      'Repeat at the same recording speed. Compare the gaps and the hits.');
    case 'grouping':return make('Close pairs','Aim at the same small spot each time.',
      'Choose a point in '+mark+'. Use one flight width as your guide.',
      'Throw three. Compare the gaps between the tips before you collect.',
      'One point per pair within a flight width. Three pairs are possible.',
      'Throw three more at that spot. Compare pairs and hits on the bed.','grouping');
    case 'doubles':return make('First dart bonus','Pick one tiny spot in the middle of the bed.',
      'Play two visits at '+(target[0]==='D'||target==='BULL'?bed:'a double of your choice')+'.',
      'Throw all three darts each visit, even after a hit.',
      'A hit on dart one earns 2 points. Other hits earn 1 each.',
      'Repeat both visits on the same target. Compare points out of eight.','doubles');
    case 'scoring':return make('Beat the lower score','Settle on your mark before every dart.',
      'Aim at '+mark+' for both visits.',
      'Throw two sets of three. Add the normal points for each set.',
      'Keep the lower of your two totals. That’s the score to beat.',
      'Play two more visits at the same target. Can you lift the lower score?','scoring');
    case 'checkouts':return make('Call your double','Call your double or red bull before dart one.',
      isCheckoutable3Dart(score)?'Start each try on '+score+'.':'Choose a score you can finish in three darts.',
      'Play three visits from that score. Stop each on a finish, bust or dart three.',
      'Out only earns 1 for a finish without the right call. As called earns 2.',
      'Repeat on the same score. Compare points out of six.','finishing');
    default:return make('One in three','Pick a spot you can find again.',
      'Start with '+(bed||'a big single of your choice')+'.',
      'Take up to three darts. Stop on your first hit.',
      'Hit on dart one for 3, dart two for 2, dart three for 1. A blank scores 0.',
      'Try twice more at the same bed. Compare all three scores.','beginner');
  }
}
