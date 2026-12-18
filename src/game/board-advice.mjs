// Only the player's own observations and completed card inform the next
// drill. The camera and the virtual darts have no say in these judgements.
import {closingBeds} from './closing-beds.mjs?v=180';

const target=n=>n==='25'?'the outer bull':n==='BULL'?'red bull':n;
const hits=row=>row.v1.length+row.v2.length;
const asCalled=row=>Object.values(row).filter(v=>v===2).length;
const taken=row=>Object.values(row).filter(v=>v>0).length;
const lower=row=>Math.min(row.v1,row.v2);
const spacing=([a,b,c])=>(c-b)-(b-a);
const seconds=n=>(Math.abs(n)/1000).toFixed(3).replace(/0+$/,'').replace(/\.$/,'')+' s';

export function checkoutCue(n){
  const beds=closingBeds(n);
  if(!beds.length)return '';
  if(beds.length===1)return n+' must end on '+target(beds[0])+'. Call it first for the bonus.';
  return 'Name your finishing double or red bull before dart one.';
}

export function cueFor(plan,n,i){
  if(plan.focus==='neutral')return plan.cue;
  if(plan.focus==='checkouts')return i?
    'Call your last bed, then say the route out loud. You can change the setup.':checkoutCue(n);
  if(!i)return 'Throw as you usually do. This is your starting point.';
  return 'This time, '+plan.cue[0].toLowerCase()+plan.cue.slice(1);
}

// A cue can appear to help a movement and hurt the score. Show both, and
// prefer a fresh visit over prescribing a physical change from six darts.
export function suggestPractice(card,n){
  if(!card?.complete||card.error)return null;
  const {focus,sets}=card,[a,b]=sets.map(s=>s.values),mark=target(n);
  const more=(title,task,follow=null)=>({title,task,follow});
  const group=()=>more('Try Close pairs','Throw three at '+mark+'. Check the gaps between the tips as well as the hits.','grouping');
  const near=()=>more('Start on a big single','Try One in three on S20. Work back to '+mark+' once you’re finding it.','neutral');
  if(focus==='neutral'){
    const count=sets.filter(s=>s.values.first>0).length;
    if(count===3)return group();
    if(!count&&n!=='S20')return near();
    return more('Stay on '+mark,'Try three more rounds. Can you hit it one dart earlier?');
  }
  if(focus==='doubles'){
    const h=hits(b);
    if(!h)return more('Give '+mark+' six more','Ignore the bonus for now. Try for one hit across two visits.');
    if(h===6)return {...more('Try Five to Ten','Start on 5. A blank costs 1. One, two or three hits on '+mark+' add 1, 3 or 5. Reach 10.'),game:'five-to-ten'};
    const first=Number(b.v1.includes(1))+Number(b.v2.includes(1));
    if(h<hits(a))return more('Keep the hits in view','Try two visits with your usual routine. Count hits before bonus points.');
    if(first<2)return more('Practise the opening dart','Step back between visits. Try to hit '+mark+' on dart one of both visits.');
    return more('Follow the first dart','You opened both visits on '+mark+'. Keep the same spot in view for dart two.');
  }
  if(focus==='checkouts'){
    const made=taken(b),named=asCalled(b);
    if(!made&&n>60)return more('Build from 40','Try three visits from 40. Call D20 before dart one. Return to '+n+' after a finish.','checkouts');
    if(!made)return more('Walk through the finish','Say the setup and double for '+n+'. Try one more set of three visits.');
    if(named<made)return more('Keep the call','Call the last bed before dart one. Count a bonus only when you finish there.');
    if(made===3)return more('Try three in a row','Start again on '+n+'. Finish three visits in a row as called. A failed visit resets the run.');
    return more('Another three from '+n,'Keep the call. Try to take out one more visit.');
  }
  if(focus==='scoring'){
    const lo=lower(b);
    if(lo===180)return group();
    if(!lo)return more('Build a scoring visit','Play two more visits. Put points on the board in both before chasing the higher total.');
    return more(lo>lower(a)?'Back it up':'Lift the lower visit','Beat '+lo+' in both visits at '+mark+'. A single big score won’t carry the other visit.');
  }
  if(focus==='rhythm'){
    const drift=spacing(b.marks);
    const gap=!drift?'Both gaps matched.':'The gap into dart three was '+seconds(drift)+(drift>0?' longer.':' shorter.');
    return more('One more visit',gap+' '+(b.hits<a.hits?'You hit fewer. Try your usual pace again.':
      'Settle on '+mark+' each time. Check the hits before changing your pace.'));
  }
  if(focus==='grouping'){
    if(b.pairs===3&&b.hits===3)return more('Repeat the group','Try another three at '+mark+'. Can you get three close pairs and three hits again?');
    if(b.pairs>=2&&b.hits<2)return more('Check the centre','The tips are close. Pick a spot inside '+mark+' and count hits as well as pairs.');
    if(!b.pairs&&!b.hits)return near();
    return more('Another three at '+mark,'Keep the same mark and look at the tips. Try for one more close pair without losing hits.');
  }
  if(focus!=='head'&&focus!=='elbow')return null;
  if(b.hits<a.hits)return more('Try your usual throw','You hit fewer. Let the movement happen naturally. Compare another three at '+mark+'.');
  if(b.hits===3)return group();
  if(focus==='head')return more('Check the next three','Keep the camera fixed. Compare the head with the same background edge, then count hits on '+mark+'.');
  return more('Compare the timing','Watch when the elbow moves relative to release. Check whether the timing repeats on the hits.');
}
