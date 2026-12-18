import {contacts,gripPositions,readHold,readStance,stanceName,stances} from './hold.mjs?v=183';
import {playerKey} from './config.mjs?v=183';

// This is a real-board notebook. The only observations are the wedge
// the player records and their own report at the end of the visit.
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const balance=['Steady','Had to rebalance'],release=['All clean','Had to adjust'];
export const setupTests=[
  {key:'spot',title:'Oche spot',name:'Find your line',label:'Spot',
    options:['Left','Centre','Right'],feel:balance,
    question:'How did it feel?',choices:'Left, centre or right of the bull'},
  {key:'stance',title:'Foot angle',name:'Foot angle',label:'Angle',
    options:stances.map(stanceName),feel:balance,
    question:'Could you hold your finish?',choices:'Side-on, angled or square'},
  {key:'pinch',title:'Grip position',name:'Grip position',label:'Pinch',grip:true,
    options:gripPositions.map(cap),feel:release,
    question:'Same clean release all three?',choices:'Front, centre or rear of the barrel'},
  {key:'fingers',title:'Contact points',name:'Finger count',label:'Contacts',grip:true,
    options:contacts.map(n=>n+' contacts'),feel:release,
    question:'Same clean release all three?',choices:'Two, three or four including your thumb'}
];
export function testOf(key){
  return setupTests.find(item=>item.key===key)||setupTests[0];
}
export function testCardKey(id,left){
  const key=testOf(id).key;
  // Leave earlier left and right starting-spot cards exactly where they were.
  return playerKey('line_card_v1.'+(left?'left':'right')+(key==='spot'?'':'.'+key));
}

export function setupLabels(player){
  const {position,fingers}=readHold(player?.hold);
  const spot=setupTests[0].options[player?.ocheSide===-1?0:player?.ocheSide===1?2:1];
  return {
    feet:spot+' spot · '+stanceName(player?.stance).toLowerCase(),
    grip:cap(position)+' grip · '+fingers+' contacts',
    hand:player?.leftHanded?'Left hand':'Right hand'
  };
}

// The tested setting can change without contaminating a retest. Canonicalise
// its index. A different fixed setting must not get a cross-run recommendation.
export function trialSetup(id,player){
  const hold=readHold(player?.hold),side=player?.ocheSide;
  const mode=testOf(id);
  const positions=[[-1,0,1].includes(side)?side+1:1,stances.indexOf(readStance(player?.stance)),
    gripPositions.indexOf(hold.position),contacts.indexOf(hold.fingers)];
  const varying=setupTests.indexOf(mode);
  positions[varying]=1;
  return positions.join('');
}
export function fixedSetup(id,code){
  if(typeof code!=='string'||!/^[012]{4}$/.test(code))return '';
  const mode=testOf(id);
  if(code[setupTests.indexOf(mode)]!=='1')return '';
  const labels=[['left spot','centre spot','right spot'],setupTests[1].options.map(x=>x.toLowerCase()+' stance'),
    ['front grip','centre grip','rear grip'],contacts.map(n=>n+' contacts')];
  return labels.flatMap((choices,i)=>setupTests[i]===mode?[]:[choices[+code[i]]]).join(' · ');
}

// Only compare the fixed choices. The variable under test is always
// canonical in valid codes, and older cards may have no setup at all.
export function setupChanges(id,before,now){
  if(!fixedSetup(id,before)||!fixedSetup(id,now))return [];
  return setupTests.flatMap(({title,options},i)=>before[i]===now[i]?[]:
    [title+' · '+options[before[i]]+' → '+options[now[i]]]);
}

export function setupCue(id,index,left){
  const foot=left?'left':'right';
  if(id==='stance')return [
    'Set your '+foot+' foot along the oche. Let the other foot steady you.',
    'Turn your '+foot+' foot partway towards the board. Keep both feet settled.',
    'Face the board with both feet behind the line. Hold the finish.'
  ][index];
  if(id==='pinch')return [
    'Hold the front of the barrel. Keep fingers off the point.',
    'Set thumb and index near the middle of the barrel. Repeat that hold.',
    'Pinch near the back of the barrel, just before the stem.'
  ][index];
  if(id==='fingers')return [
    'Thumb and index only. Keep your other fingers relaxed.',
    'Add the middle finger to thumb and index. Rest it on the barrel.',
    'Use thumb, index, middle and ring fingers. Keep the pressure light.'
  ][index];
  return 'Keep your feet settled. Aim all three at the large single 20.';
}

export function gripCue(rows){
  const lead=score=>rows.filter(r=>score(r)===Math.max(...rows.map(score)));
  const hits=lead(r=>r.counts[1]),clean=lead(r=>r.steady);
  if(!clean[0].steady)return 'Every visit needed an adjustment. Try your usual grip again another day.';
  if(!hits[0].counts[1])return 'No darts in 20. Repeat at a comfortable pace before choosing a grip.';
  if(hits.length===3&&clean.length===3)return 'Level on hits and clean visits. Which felt easiest to repeat?';
  const a=hits.length===1?hits[0].name+' led on 20s.':hits.length===3?'All tied on 20s.':'Two tied on 20s.';
  const b=clean.length===1?clean[0].name+' had the most clean visits.':clean.length===3?'Clean visits were level.':'Two tied for clean visits.';
  return a+' '+b+' Retest another day.';
}
