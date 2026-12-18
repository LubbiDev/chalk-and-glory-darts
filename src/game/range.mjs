import { releaseCorrection } from './delivery.mjs?v=183';
import { BOARD_MM, R_DOUBLE_OUT, bedValue } from '../engine.mjs?v=183';

// A temporary buffer for the current pull. Never store absolute time, device
// identifiers or page coordinates. Long holds retain the first and last point.
export function samplePath(gauge,now,x=0,y=0) {
  const o=gauge.oche;
  const path=o.path??=[];
  const ms=Math.max(0,Math.round(now-o.pullStartedAt));
  const point=[ms,Math.round(x),Math.round(y),+gauge.horizU.toFixed(4),+gauge.vertV.toFixed(4)];
  // Delayed input supersedes speculative frames rendered after that event.
  while (path.length&&ms<=path.at(-1)[0])path.pop();
  if (path.length>=192)path.splice(1,1);
  path.push(point);
}

const position=p=>({x:p.x,y:p.y});
const mm=(a,b)=>Math.round(Math.hypot(a.x-b.x,a.y-b.y)*10/BOARD_MM)/10;

// Compare the player's release with two throws from the same mark, each
// changing just one control. None of the three samples includes grouping.
// Store the words for this dart, never the live gauge or its frame history.
export function practiceFeedback(shot,controls,wire=null) {
  const {aim,hit,centre,input,flight}=shot;
  const {u,v,hSweet,vSweet,fixLine,fixHeight,arc,press,direct,blocked,bounced}=controls;
  if(hit===aim)return {};
  const stick=input==='Stick',flick=input==='Flick',pull=input==='Timed';
  const across=centre===aim;
  const x=Math.abs(u)/hSweet,y=Math.abs(v)/vSweet;
  // If both changes work, or neither does, start with the larger error
  // relative to its own window. A movement inside green is never "late".
  const line=(fixLine===aim)!==(fixHeight===aim)?fixLine===aim:x>y;
  let axis,tip;
  if(!stick&&!flick&&arc>2.02){
    // Fatigue can move a perfectly centred press after the second pass.
    axis='hold';tip='Release on the first green pass.';
  }else if(x<=1&&y<=1){
    axis='repeat';tip=blocked?'Use Move to check your view.':'Keep that release.';
  }else if(across&&fixLine!==aim&&fixHeight!==aim){
    // The two errors cancel in the projection. Either change on its
    // own would take the point out of this bed before any spread.
    axis='both';
    tip=stick?'Push straight at a steady pace.':flick?'Flick back to your start.':'Centre both markers.';
  }else if(line){
    axis='line';
    const side=u<0?'right':'left';
    const start=pull&&direct?'Start pulling':input==='Space'?'Press Space':input==='Button'?'Press A / ×':'Press';
    tip=stick?'Push a little '+side+'.':flick?'Finish the flick a little '+side+'.':
      press==='trim'?(pull?'Pull straight down.':'Hold without steering.'):
      press==='early'?start+' a bit later.':press==='late'?start+' a bit sooner.':
      start+(x<=1?' in the middle of green.':' on green.');
  }else{
    axis='height';
    const lift=pull?'Lift':'Release';
    if(stick)tip=v>0?'Ease the forward push.':'Push forward a bit quicker.';
    else if(flick)tip=v>0?'Finish the flick lower.':'Finish the flick higher.';
    else if(y<=1)tip=lift+' in the centre of green.';
    else if(arc>=.8&&arc<=1.2)tip=lift+' on green as it rises.';
    else{
      const back=arc>1;
      tip=lift+(arc<(back?1.5:.5)?' later':' sooner')+(back?' as the bar rises.':' as the bar falls.');
    }
  }
  // Contact can alter the lie, never the scored point. Only call a wire
  // close if the intended bed is actually on its other side.
  const fact=bounced?'Bounced out':across?'Spread moved it':wire?.other===aim&&wire.mm<=1?'Near the wire':
    blocked?'Hidden mark':flight?.contact==='flight'?'Clipped a flight':flight?.contact==='barrel'?'Touched a dart':'';
  return {coach:{axis,tip},note:fact?fact+' · '+tip:tip};
}

const bed=code=>typeof code==='string'&&/^(?:25|BULL|[SDT](?:[1-9]|1\d|20))$/.test(code);
// The ungrouped and scored beds can differ even when the recorded
// distance rounds to 0.0 mm. A bounce also misses, without embedding.
export function spreadMiss(shot) {
  return shot?.lab===true&&!shot.bot&&!shot.cpu&&!shot.fixture&&!shot.model&&!shot.cancelled&&!shot.replay&&
    ['Timed','Space','Button','Flick','Stick'].includes(shot.input)&&
    shot.noSpread===false&&shot.flight?.embedded===true&&bed(shot.aim)&&
    shot.centre===shot.aim&&shot.hit!==shot.aim&&(bed(shot.hit)||shot.hit==='MISS');
}

// Preserve the recorded observation and control tip for detailed review.
export function livePracticeCue(shot,fallback=shot?.note) {
  if(!spreadMiss(shot))return fallback;
  const target=shot.aim==='25'?'the outer bull':shot.aim==='BULL'?'the red bull':shot.aim;
  return 'Spread took it out of '+target+'.';
}

// Trace and 3D replay use the same two lines. Don't infer a correction
// from the saved sentence or attach one to a what-if projection.
export function practiceReplayCue(shot,fallback=shot?.note) {
  return {fact:livePracticeCue(shot,fallback),next:spreadMiss(shot)?shot.coach?.tip||'':''};
}

export function rangeThrow({aimedBed,aimedXY,mark=aimedXY,drop,projected,style,hand,input,path,execution,noSpread}) {
  const centre=projected.bed.code,actual=drop.bed.code,aim=aimedBed.code;
  const spreadMoved=aim===centre && actual!==aim;
  const pickup=aim!==centre && actual===aim;
  const improve=releaseCorrection(execution);
  const note=spreadMoved?(improve?'Spread took it across the wire. '+improve:
    'Good line. Spread took the dart across the wire.'):pickup?'Spread helped it in.':
    actual===aim?'On target.':
    execution?.release==='Held'?improve:
    execution?.stroke?improve||execution.cue||'Keep the return straight.':
    execution?.line==='Left'?'Lock a little further right.':
    execution?.line==='Right'?'Lock a little further left.':
    execution?.cue||'Bring the marker closer to the centre.';
  return {
    lab:true,aim,hit:actual,points:bedValue(actual),centre,aimedXY:position(aimedXY),
    mark:position(mark),predicted:position(projected),impact:position(drop),deviation:mm(drop,mark),
    spread:mm(drop,projected),execution,path,hand,input,delivery:style,noSpread,note
  };
}

// Only solo practice has a free third dart. Games can switch targets even
// after a perfect hit, so their saved shot and replay stay target-neutral.
export function soloNote(shot,visit){
  return visit.length===2&&shot.centre===shot.aim&&visit.every(code=>code===shot.aim)
    ?'On target. See if you can group three.':shot.note;
}

export function withoutSpread(shot) {
  if(!shot?.lab || !shot.flight) return shot;
  const {coach,...original}=shot;
  return {...original,hit:shot.centre,points:bedValue(shot.centre),noSpread:true,model:true,
    impact:position(shot.predicted),spread:0,deviation:mm(shot.predicted,shot.mark||shot.aimedXY),
    note:'Release alone. The original hit was '+shot.hit+'.'+(coach&&shot.centre!==shot.aim?' '+coach.tip:''),
    flight:{...shot.flight,end:{...shot.predicted,z:shot.flight.end.z}}};
}

export function rangeStats(shots) {
  const n=shots.length;
  const hits=shots.filter(s=>s.hit===s.aim).length;
  const line=shots.filter(s=>s.centre===s.aim).length;
  // Round once after averaging the distances. A set of three tiny misses
  // can otherwise bias the last decimal shown for a visit.
  const mean=n?shots.reduce((sum,s)=>{
    const mark=s.mark||s.aimedXY;
    return sum+(mark&&s.impact?Math.hypot(s.impact.x-mark.x,s.impact.y-mark.y)/BOARD_MM:s.deviation);
  },0)/n:0;
  return {n,hits,line,mean:+mean.toFixed(1)};
}

export function rangeExport(shots) {
  return JSON.stringify({
    schema:1,units:'Board coordinates relative to bull. Outer double radius = '+R_DOUBLE_OUT+'. Distances in mm.',
    path:['ms from start of draw','horizontal px','vertical px','line -1 left to 1 right','height -1 low to 1 high'],
    stats:rangeStats(shots),shots
  },null,2);
}

// A visit is three darts. Plot misses relative to each intended point, so
// changing target never counts as a loose group. Only compare tip-to-tip
// distances when all three darts were sent to the very same mark.
function drill(shots,stats) {
  const last=shots.at(-1),misses=shots.filter(s=>s.centre!==s.aim);
  const caught=shots.filter(s=>s.centre===s.aim&&s.hit!==s.aim);
  const target=(misses[0]||caught[0]||last).aim;
  const repeat=[target,target,target];
  const challenge=(title,route,tip)=>({title,route,tip});
  if(stats.line===3&&stats.hits===3){
    if(target[0]==='D'){
      const d=Number(target.slice(1));
      // Keep the doubles practice legal even when the double is odd.
      const route=d%4===0?[target,'D'+(d/2),'D'+(d/4)]:['D16','D8','D4'];
      return challenge('Down the doubles',route,'Hit each double once. At the board, call the value of each one as you go.');
    }
    if(target==='BULL'||target==='25')return challenge('Find the middle',['25','BULL','25'],'Green, red, green. Call your total before you collect.');
    const first=target[0]==='S'?'S':'T';
    const side=first+(target.endsWith('19')?20:19);
    return challenge('Switch and return',[target,side,target],'Pick a fresh spot when you switch. Come back to the first bed for dart three.');
  }
  const lost=caught.filter(spreadMiss);
  if(lost.length&&stats.hits+lost.length===3)return challenge('Repeat the bed',Array(3).fill(lost[0].aim),
    'Every miss was on target before spread. Aim at the same spot for three more.');
  const missed=shots.filter(s=>s.hit!==s.aim&&s.coach&&!lost.includes(s));
  const coached=missed.filter(s=>s.input===shots.at(-1).input);
  if(missed.length&&!coached.length)return challenge('Keep the same controls',repeat,
    'Try three throws with the same controls to compare your release.');
  if(coached.length){
    const work=coached.find((s,i)=>coached.some((t,j)=>j!==i&&t.coach.tip===s.coach.tip))||coached.at(-1);
    return challenge('Repeat the bed',Array(3).fill(work.aim),work.coach.tip);
  }
  if(!misses.length){
    const work=caught.find(s=>!lost.includes(s)&&releaseCorrection(s.execution));
    if(work)return challenge('Tighten the group',[work.aim,work.aim,work.aim],
      'Dart '+(shots.indexOf(work)+1)+' crossed the wire with spread. '+releaseCorrection(work.execution));
  }
  if(!misses.length)return challenge('Keep the line',repeat,
    'All three were on target before spread. Keep that release and try to land all three together.');
  if(stats.hits===3)return challenge('Hold the line',repeat,
    'All three landed. Spread helped at least one across the wire. Try to put all three on line before spread.');
  // Coach the thrower's inputs. A random jump over the wire is never
  // evidence of bad timing or horizontal steer.
  const repeated=[
    [e=>e.release==='Held','held','Lift on the first or second green pass.'],
    [e=>e.stick&&e.line==='Left','left','Push a little further right.'],
    [e=>e.stick&&e.line==='Right','right','Push a little further left.'],
    [e=>e.stick&&e.release==='Low','low','Push through a little quicker.'],
    [e=>e.stick&&e.release==='High','high','Ease the forward push a little.'],
    [e=>e.stroke&&e.line==='Left','left','Finish the flick a little further right.'],
    [e=>e.stroke&&e.line==='Right','right','Finish the flick a little further left.'],
    [e=>!e.stroke&&e.line==='Left','left','Lock the line a little further right.'],
    [e=>!e.stroke&&e.line==='Right','right','Lock the line a little further left.'],
    [e=>e.release?.endsWith('early'),'early','Let the bar travel a little longer.'],
    [e=>e.release?.endsWith('late'),'late','Lift a little sooner on the green pass.'],
    [e=>e.stroke&&e.release==='Low','low','Flick back up to the height where you started.'],
    [e=>e.stroke&&e.release==='High','high','Finish the flick a little lower.']
  ];
  for(const [matches,what,tip] of repeated){
    const affected=misses.filter(s=>s.execution&&matches(s.execution));
    if(affected.length<2)continue;
    return challenge('Repeat the bed',Array(3).fill(affected[0].aim),
      (affected.length===2?'Two':'Three')+' releases were '+what+'. '+tip);
  }
  const shot=misses[0];
  return challenge('Repeat the bed',repeat,'Dart '+(shots.indexOf(shot)+1)+' was heading for '+(shot.centre==='MISS'?'the outside':shot.centre)+'. '+
    (shot.execution?.release==='Held'?releaseCorrection(shot.execution):
     shot.execution?.stroke?releaseCorrection(shot.execution)||'Keep the return straight.':
     shot.execution?.line==='Left'?'Bring the line a little right.':shot.execution?.line==='Right'?'Bring the line a little left.':
     shot.execution?.cue||'Settle on one spot and aim for it three times.'));
}

export function rangeReview(shots) {
  if(shots.length!==3)return null;
  const stats=rangeStats(shots);
  const marks=shots.map(s=>s.mark||s.aimedXY);
  const common=marks.every((p,i)=>shots[i].aim===shots[0].aim&&Math.hypot(p.x-marks[0].x,p.y-marks[0].y)<1e-6);
  const dots=shots.map((s,i)=>{
    const point=p=>({x:(p.x-marks[i].x)/BOARD_MM,y:(p.y-marks[i].y)/BOARD_MM});
    return {hit:point(s.impact),line:point(s.predicted)};
  });
  const span=common?Math.max(...shots.map((s,i)=>mm(s.impact,shots[(i+1)%3].impact))):null;
  const tight=common&&dots.every(({hit})=>Math.hypot(hit.x,hit.y)>span+.05);
  const total=shots.reduce((sum,s)=>sum+bedValue(s.hit),0);
  const next=drill(shots,stats);
  const verdict=stats.hits===3?'All three in':tight?'Tight group, off centre':stats.line===3?'Good release':!common?'Target changes':'Your grouping';
  return {...stats,total,dots,span,tight,verdict,next};
}
