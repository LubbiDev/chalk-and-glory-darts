// A lesson asks about the marked spot. Other parts of a screened bed may
// still be playable. Keep the teaching positions in the same coordinates
// as Move, using the player's standard dart and the eye at the oche.
import {BOARD_MM,bedToXY,bedValue,xyToBed,isCheckoutable3Dart} from '../engine.mjs?v=165';
import {angles} from './entry.mjs?v=165';
import {lineOfSight,positionName} from './footwork.mjs?v=165';

const spots=new Map(['T20','D20','T19','T18'].map(code=>[
  code,Object.freeze(bedToXY(code,{rng:()=>.5}))
]));
const freezeRows=list=>Object.freeze(list.map(Object.freeze));
const choices={
  read:freezeRows([{id:'open',label:'Clear'},{id:'blocked',label:'Hidden'}]),
  move:freezeRows([-1,0,1].map(side=>{
    const label=positionName(side);
    return {id:label.toLowerCase(),label,side};
  })),
  switch:freezeRows(['T20','T19','T18'].map(bed=>({id:bed,label:bed,bed})))
};

function lesson(id,kind,title,prompt,target,score,poses){
  const point=spots.get(target);
  // Tip offset from the mark in mm, signed tail elevation in degrees,
  // then yaw and vane rotation in radians. No shot or score is simulated.
  const darts=poses.map(([dx,dy,rise,yaw=0,roll=.47])=>{
    const end=Object.freeze({x:point.x+dx*BOARD_MM,y:point.y+dy*BOARD_MM,z:0});
    return {code:xyToBed(end.x,end.y).code,end,landed:true,...angles(rise,yaw,roll)};
  });
  return Object.freeze({id,kind,title,prompt,target,point,score,left:3-darts.length,
    darts:freezeRows(darts),choices:choices[kind]});
}

export const markerLessons=Object.freeze([
  lesson('above','read','The first dart','From the centre, is the T20 spot clear?',
    'T20',481,[[0,10,11,0,.25]]),
  lesson('same-tip','read','Same point','From the centre, is the T20 spot still clear?',
    'T20',481,[[0,10,-11,0,.25]]),
  lesson('tops','move','A dart at tops','40 left. Which stance clears the spot on D20?',
    'D20',40,[[-3.5,-8.5,9,.04]]),
  lesson('nineteens','move','Down the board','97 left. Which stance clears the spot on T19?',
    'T19',97,[[3.5,-8.5,15,-.03]]),
  lesson('cover','switch','Last dart','227 left. Which clear spot leaves a finish?',
    'T20',227,[[0,-7.1,10,-.056],[5,-13.2,10,.04,1.2]])
]);

export function markerView(lesson,side=0,bed=lesson.target){
  const point=spots.get(bed);
  if(!point||!Number.isFinite(side)||Math.abs(side)>1)return null;
  return {side,bed,point,lie:lineOfSight(lesson.darts,point,side)};
}

function explain(lesson,view,correct){
  if(lesson.kind==='read')return view.lie==='open'
    ? 'The tail lifts clear. Use the point as a marker and aim just below it.'
    : 'The tail dips and hides the spot. Try a step to either side.';
  if(lesson.kind==='move'){
    if(!correct)return 'The barrel still covers the spot. Try another stance.';
    return lesson.target==='D20'
      ? 'Step right. The barrel shifts left of your spot on tops.'
      : 'A rising tail can hide a low bed. Step left for T19 to leave tops.';
  }
  const leave=lesson.score-bedValue(view.bed);
  if(view.lie!=='open')return view.bed+' leaves '+leave+', but no stance clears the spot.';
  if(!correct)return view.bed+' leaves '+leave+'. Too many for three darts.';
  return view.bed+' leaves '+leave+'. Next visit, T20, T20, bull.';
}

// The read is from centre. Moves and switches show the attempted view,
// so an incorrect answer can be inspected before trying again.
export function markChoice(lesson,id){
  const choice=lesson.choices.find(c=>c.id===id);
  if(!choice)return null;
  const view=markerView(lesson,choice.side,choice.bed);
  const correct=lesson.kind==='read'?view.lie===id:
    view.lie==='open'&&(lesson.kind!=='switch'||isCheckoutable3Dart(lesson.score-bedValue(view.bed)));
  return {...view,correct,feedback:explain(lesson,view,correct)};
}
