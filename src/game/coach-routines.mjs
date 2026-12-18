// A tag is a player's choice or an existing throw review. Nothing here
// infers a physical fault, grades a film or adjusts the throw.
import {isCheckoutable3Dart} from '../engine.mjs?v=175';
import {validBed} from './drill-session.mjs?v=175';

// A library game owns its length. Otherwise repeat a bed or use Pick a
// finish for two visits of up to three darts. An empty bed invites a choice.
const drill=(id,variant,task,measure,retest,target='')=>
  ({id,variant,target,score:null,darts:0,task,measure,retest});
export function coachRoutine(review){
  const {tag,target:code,score,goal}=review||{};
  const target=validBed(code)&&code!=='MISS'?code:'';
  const bed=target==='25'?'the outer bull':target==='BULL'?'the red bull':target;
  const mark=bed||'one bed of your choice';
  const repeat=(task,measure,retest,darts=6)=>
    ({id:'',variant:'',target,score:null,darts,task,measure,retest});
  const six=(cue,count)=>repeat('Six at '+mark+'. '+cue,'Count '+count+' out of six.',
    'Keep the mark and controls. Compare the next six.');
  switch(tag){
    case 'line':return six('Start with the line in the middle of green.','centred lines');
    case 'lift':return six('Release in green on the same pass each time.','releases in green');
    case 'hold':return six('Release on the first green pass.','releases in green');
    case 'flick':
    case 'stick':return six(tag==='stick'?'Push straight through at a steady pace.':'Flick back to your starting point.',
      goal?.metric==='lift'?'level finishes':'centred lines');
    case 'spread':return six('Keep aiming at the original mark.','throws with both controls on green');
    case 'grouping':{
      if(goal?.metric==='hit')return six('Stay on the same spot.','hits');
      const close=goal?.metric==='close'&&Number.isSafeInteger(goal.mm)&&goal.mm>0;
      return repeat('Pick one spot in '+mark+'. Throw two visits at it.',
        close?'Count hits within '+goal.mm+' mm of your mark.':'Count hits per visit. Note the widest gap between tips.',
        close?'Try six more at the same distance limit.':'Repeat both visits. Compare hits and gaps.');
    }
    case 'consistency':return repeat('Six at '+mark+'. Repeat your starting spot or your release rhythm.',
      'Count how often you kept that cue and how many darts hit.','Repeat six with the same cue. Compare both counts.');
    case 'beginner':
      if(target==='S20')return drill('waiting-room','1','Play Monday. Find single 20 once in up to three darts.',
        'Note which dart found it, or a blank.','Play Monday twice more. Count successful visits.',target);
      return repeat('Pick one spot in '+(bed||'a big single')+'. Throw three at it.',
        'Count hits out of three.','Try three more from the same spot. Compare hits.',3);
    case 'doubles':{
      const chosen=target[0]==='D'||target==='BULL';
      return drill('five-to-ten',chosen?target:'any',chosen?'Start on 5. Throw three at '+bed+' each visit.':
        'Start on 5. Pick a double. Any double or the red bull counts.',
        'A blank costs 1. One, two or three hits add 1, 3 or 5. Reach 10 before zero.',
        'Replay on the same target. Compare results and visits.',chosen?target:'');
    }
    case 'scoring':
      if(/^T(17|18|19|20)$/.test(target))return drill('treble-sweep','',
        'Throw three each at T20, T19, T18 and T17.','Count '+bed+' hits out of three and correct trebles out of 12.',
        'Repeat the sweep. Compare '+bed+' first.');
      if(target==='S20')return drill('straight-points','',
        'Ten visits on 20. Singles add 1 and trebles add 3.','Track your best run. D20, any 1 or 5, or a miss resets it.',
        'Try ten more visits. Compare best run and resets.');
      return repeat('Use '+mark+' as your scoring target for two visits.',
        'Add all six scores and count hits on your target.','Try six more. Compare both points and hits.');
    case 'setup':return drill('leave-a-double','',
      'Work from 41 to 52. Leave 40, 36 or 32 and finish in one visit.',
      'Count scores cleared out of 12 and lives left from ten.','Repeat. Compare progress, then spare lives.');
    case 'finishing':
    case 'pressure':{
      const fixed=[25,48,56,60,81].includes(score);
      if(!isCheckoutable3Dart(score)||fixed&&(tag==='pressure'||score!==25))
        return drill('ghost-series',fixed?'fixed-'+score:'five',
          'One visit per leg '+(fixed?'from '+score:'on 25, 48, 56, 60 then 81')+'. First to three legs.',
          'Each checkout wins a leg. A missed visit goes to the ghost.','Repeat the series. Compare the leg scores.');
      if([16,20,25,32,36,40].includes(score))return drill('repeat-finish',score+'-3',
        'Take out '+score+' on three visits in a row. A missed visit resets the run.',
        'Track your longest run and total darts.','Repeat on '+score+'. Compare total darts for three straight.');
      return {...repeat('Pick a finish. Try '+score+' twice, up to three darts each time.',
        'Count checkouts on a double or red bull out of two.','Try two more from '+score+'. Compare checkouts.'),
        target:'',score};
    }
    case 'baseline':
      if(['line','lift'].includes(goal?.metric))return repeat('Take three throws at '+mark+'.',
        goal.metric==='line'?'Count centred lines.':'Count throws inside the height window.',
        'Repeat on the same mark. Compare that one control.',3);
      if(goal?.metric==='clean')return repeat('Throw three at '+mark+' with the same controls.',
        ['Flick','Stick'].includes(review.input)?'Count throws on line and level.':'Count throws on line and on time.',
        'Repeat three at the same mark. Compare both controls.',3);
      // Fall through to a simple hit count when there is no clear pattern.
    default:return repeat('Throw three at '+mark+' with the same controls.',
      'Count hits out of three.','Repeat on the same mark to compare.',3);
  }
}
