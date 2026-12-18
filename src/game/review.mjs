import { releaseCorrection } from './delivery.mjs?v=180';
import {BOARD_MM,R_INNER_BULL,R_OUTER_BULL,R_TREBLE_IN,R_TREBLE_OUT,
  R_DOUBLE_IN,R_DOUBLE_OUT,R_BOARD_EDGE,xyToBed,resolveMatchDart} from '../engine.mjs?v=180';
import { getProEvComparison } from '../pro-routes.mjs?v=180';

// Scoring zero and staying in the board are independent. Older normal
// visits could leave a marker outside the double. Festival misses bounced.
export function retainedDart(shot){
  const f=shot?.flight,p=f?.end;
  if(!shot?.hit||!Number.isFinite(p?.x)||!Number.isFinite(p?.y))return false;
  if(typeof f.embedded==='boolean')return f.embedded;
  if(shot.hit!=='MISS')return true;
  const r=Math.hypot(p.x,p.y);
  return !shot.special&&!shot.bust&&r>R_DOUBLE_OUT&&r<=R_BOARD_EDGE;
}

// Store one leg of launch data, never the live meshes, callbacks or random
// generator. Only the assessed throw is recorded, including busts.
export function recordFlight(match, dart, shot, aimPoint) {
  const log = match.review ??= [];
  const kit=dart.mesh?.userData;
  const {start,end,duration,loft,stability,flightPhase,flightSpin,entryPitch,entryYaw,entryRoll}=dart;
  log.push({
    ...shot, ordinal:match.dartsThrown,
    ...(aimPoint ? {aimPoint:{x:aimPoint.x,y:aimPoint.y}} : {}),
    // Visits can end on dart one or two. The leg ordinal alone can't
    // reconstruct the group on the board after a bust.
    inVisit:shot.inVisit ?? (shot.lab ? log.length : 3-shot.left),
    setId:kit?.setId,
    ...(kit?.rivalId?{rivalId:kit.rivalId,visitNumber:kit.visitNumber}:{}),
    flight:{
      // Recorded on release. Waiting for landed would lose a suspended throw.
      embedded:!dart.wireTink&&!dart.ephemeral&&!dart.bounce,
      ...(dart.held?{held:[...dart.held]}:{}),
      ...(dart.opening?{opening:[...dart.opening]}:{}),
      ...(dart.arcLift?{arcLift:dart.arcLift}:{}),
      ...(Number.isFinite(dart.preferred)?{
        preferred:dart.preferred,entryStyle:dart.entryStyle,contact:dart.contact,
        freePitch:dart.freePitch,freeYaw:dart.freeYaw
      }:{}),
      start:{x:start.x,y:start.y,z:start.z}, end:{x:end.x,y:end.y,z:end.z},
      duration,loft,stability,flightPhase,flightSpin,entryPitch,entryYaw,entryRoll
    }
  });
}

// Keep decision quality separate from the grouping model. Only compare
// probabilities for the two routes that were actually evaluated.
export function explainThrow(shot) {
  const {from,left,aim,hit,after,opening,bust,won,execution}=shot;
  if(shot.special){
    const marks=shot.marks||0;
    const advice=shot.special==='quad'?(hit.startsWith('Q')?'Four times '+hit.slice(1)+' scores '+shot.points+'.':'The blue and gold ring scores four times the bed number.'):
      shot.blocked?marks?marks+' mark'+(marks===1?'':'s')+' closed it. Your rival had closed it too, so '+shot.blocked+' blocked.':'Both sides had closed this bed. No marks or points.':
      shot.extra?(marks?'You closed it. ':'They still had it open. ')+shot.extra+' × '+(shot.points/shot.extra)+' scores '+shot.points+'.':
      !marks?'Only 20 to 15 and the two bulls count.':marks+' mark'+(marks===1?'':'s')+'. Extra hits score until both sides close the bed.';
    return {result:'+'+shot.points+' pts · '+after+' total',advice,comparison:null};
  }
  const result = won?'Game shot':bust?'Bust · back to '+after:opening&&after===from?'Still to open':after+' left';
  let advice = '';
  if(opening) advice=after===from?hit+' scored zero. Open with any double or the centre bull.':
    (hit==='BULL'?'Centre bull is double 25':hit+' opens')+'. '+from+' − '+(from-after)+' = '+after+'.';
  else if (won) advice=hit==='BULL'?'The bull counts as double 25.':'Double '+hit.slice(1)+' took out the last '+from+'.';
  else if (bust) advice='A bust cancels the whole visit. You started it on '+after+'.';
  else if(execution?.centreBed===aim && hit!==aim){
    const correction=releaseCorrection(execution);
    advice=correction?correction+' Spread took '+aim+' to '+hit+'.':
      'The projected hit was '+aim+'. Spread took it to '+hit+'.';
  }
  else if(execution&&aim!==hit&&execution.pressLine==='Centred'&&execution.line!=='Centred')advice=releaseCorrection(execution)||'Your press was centred. Breathe before you draw under pressure.';
  else if (execution?.stroke && aim!==hit) advice=releaseCorrection(execution)||execution.cue;
  else if (execution && aim!==hit) advice=execution.line==='Left'?'Lock a little further right next time.':execution.line==='Right'?'Lock a little further left next time.':execution.cue;
  if (!advice && after!==50 && after<=40 && after%2===0) advice='You left double '+after/2+'.';
  if (!advice) advice=after===50?'The bull is on.':aim===hit?'You found the bed you picked.':'The dart landed outside the bed you picked.';
  const ev=shot.tier && !opening ? getProEvComparison(from,left,shot.tier) : null;
  let comparison=null;
  if (ev?.isUpgrade) {
    const card=ev.upgradeCard;
    const when=ev.metric==='thisVisitOut'?'this visit':'next visit';
    comparison={
      label:ev.tierLabel+' model · finish '+when,
      shortcut:card.shortcutBed+'  '+ev.shortcutPct.toFixed(1)+'%',
      alternative:card.proBed+'  '+ev.optimalPct.toFixed(1)+'%',
      route:card.proRoute
    };
  }
  return {result,advice,comparison};
}

export function executionReport({u,hSweet,arc,locked,report,centreBed,baseHoriz}) {
  const grade=x=>Math.abs(x)<=hSweet?'Centred':x<0?'Left':'Right';
  const line=grade(u);
  const release=report.split(' · ').at(-1);
  const cue=release==='On time'||release==='Spot on'?'Keep that rhythm.':!locked?'Pull through the pause line before you release.':arc>2.02?'Lift on an earlier pass.':
    arc<(arc>1?1.5:.5)?'Give the release bar a little longer.':'Try lifting a little sooner.';
  // Fatigue after two passes can sway a centred line. Keep the actual
  // trajectory for replay and the controlled line for the coach.
  const reading={line,release,centreBed,cue};
  if(release==='Held'&&Number.isFinite(baseHoriz))reading.pressLine=grade(baseHoriz);
  return reading;
}

// A miss can come from spread even when the player released over the target.
// Coach only the part of a throw that the player controlled.
export function clinicAdvice(results, useOche) {
  const misses = results.filter(r => r.grade !== 'exact');
  if (!misses.length) return 'You found every treble and the bull. Keep that rhythm for the next visit.';
  if (!useOche) {
    return misses.some(r => r.grade === 'drift')
      ? 'Centre the second bar to hold your line.'
      : 'Centre the third bar to set your height.';
  }
  // Keep each correction with the bed and control that produced it.
  // Never combine a stick push with the height of a pointer flick.
  const coached=misses.filter(r=>r.tip);
  if(coached.length){
    const focus=coached.find(a=>coached.some(b=>a!==b&&a.tip===b.tip))||coached.at(-1);
    return (results.length>1?focus.target+' · ':'')+focus.tip;
  }
  const off = misses.filter(r => r.execution && r.execution.centreBed !== r.target).map(r => r.execution);
  if (!off.length && misses.every(r => r.execution)) {
    const tip=misses.map(r=>releaseCorrection(r.execution)).find(Boolean);
    if(tip)return 'Spread took it over the wire. '+tip;
    return 'Your release was on target. Spread took it wide. Keep that rhythm.';
  }
  // Prefer a repeated mistake. Opposite errors cancel so we never tell
  // someone who missed equally to the left and right to favour one side.
  const count = key => off.filter(e => e.release.endsWith(key) || (e.release !== 'Short pull' && e.line === key)).length;
  const flick=off.some(e=>e.stroke);
  const cues = [
    ['Short pull', null, 'stopped short', 'Pull past the pause line before lifting.'],
    ['Held', null, 'held on too long', 'Lift on the first pass through green.'],
    ['Left', 'Right', flick?'drifted left':'locked left', releaseCorrection({line:'Left',stroke:flick})],
    ['Right', 'Left', flick?'drifted right':'locked right', releaseCorrection({line:'Right',stroke:flick})],
    ['early', 'late', 'lifted early', 'Wait a touch longer before lifting.'],
    ['late', 'early', 'lifted late', 'Lift a touch sooner.'],
    ['Low', 'High', 'finished low', 'Flick back up to your starting height.'],
    ['High', 'Low', 'finished high', 'End the flick a little lower.'],
  ];
  let most = 0;
  let advice = flick?'Flick straight back up to where you started.':'Pull straight down as the line crosses the centre of the target.';
  for (const [key, opposite, action, tip] of cues) {
    const n = count(key);
    if (n <= most || (opposite && n <= count(opposite))) continue;
    most = n;
    advice = results.length === 1 ? tip : `You ${action} on ${n} dart${n === 1 ? '' : 's'}. ${tip}`;
  }
  return advice;
}

// Count what a player controlled. Aim, release and the final hit can differ.
export function legReport(shots=[],chalk=0,correct=0,assisted=0) {
  const timed=shots.filter(s=>s.execution);
  const hits=shots.filter(s=>s.aim===s.hit).length;
  const clean=timed.filter(s=>s.execution.line==='Centred').length;
  const swing=timed.filter(s=>s.execution.stroke);
  const onTime=timed.filter(s=>['Level','On time','Spot on'].includes(s.execution.release)).length;
  const counts=[
    [timed.filter(s=>s.execution.line==='Left').length,'left','Bring your line a little right.'],
    [timed.filter(s=>s.execution.line==='Right').length,'right','Bring your line a little left.'],
    [timed.filter(s=>s.execution.release.endsWith('early')).length,'early','Give the release bar a little longer.'],
    [timed.filter(s=>s.execution.release.endsWith('late')).length,'late','Lift a little sooner.'],
    [swing.filter(s=>s.execution.stick&&s.execution.release==='Low').length,'low','Push through a little quicker.'],
    [swing.filter(s=>s.execution.stick&&s.execution.release==='High').length,'high','Ease the forward push a little.'],
    [swing.filter(s=>!s.execution.stick&&s.execution.release==='Low').length,'low','Flick back up to your starting height.'],
    [swing.filter(s=>!s.execution.stick&&s.execution.release==='High').length,'high','End the return stroke a little lower.']
  ];
  const [n,direction,action]=counts.sort((a,b)=>b[0]-a[0])[0];
  const misses=chalk-correct-assisted;
  const focus=assisted?[assisted+' assisted call'+(assisted===1?'':'s'),correct&&correct+' unaided',misses&&misses+' missed'].filter(Boolean).join(' · ')+'.'
    : misses>0 ? misses+' missed first call'+(misses===1?'':'s')+'. Practise your sums below.'
    : n>=2 && n*3>=timed.length?n+' releases '+direction+'. '+action
    : shots.some(s=>s.bust)?'Bust this leg. Replay the visit and check the score before the last dart.'
    : timed.length?clean+' of '+timed.length+' on line, '+onTime+' on time. Compare where they landed in Replay.'
    :'Review the beds you picked and where they landed.';
  return {hits,clean,focus};
}

// Distance to the centreline of the nearest scoring wire, in the same
// coordinates used to score the actual contact. Spokes are segments,
// so they don't extend into the 25, or beyond the outside double.
const radii=[R_INNER_BULL,R_OUTER_BULL,R_TREBLE_IN,R_TREBLE_OUT,R_DOUBLE_IN,R_DOUBLE_OUT];
const ringNames=['bull','25','inner treble','outer treble','inner double','outer double'];
export function wireReview(shot){
  const {x,y}=shot.flight?.end||{};
  if(!Number.isFinite(x)||!Number.isFinite(y)||shot.special)return null;
  const hit=xyToBed(x,y)?.code||'MISS';
  if(hit!==shot.hit)return null;
  const r=Math.hypot(x,y),ux=r?x/r:0,uy=r?y/r:1;
  let nearest;
  function edge(xw,yw,label,nx,ny){
    const dist=Math.hypot(x-xw,y-yw);
    if(nearest&&dist>=nearest.dist)return;
    const d=dist>1e-9?1/dist:0;
    nearest={dist,xw,yw,label,nx:d?(x-xw)*d:nx,ny:d?(y-yw)*d:ny};
  }
  for(const [i,a] of radii.entries())edge(a*ux,a*uy,ringNames[i],ux,uy);
  if(r>=R_OUTER_BULL&&r<=R_DOUBLE_OUT){
    const a=(Math.floor(Math.atan2(x,y)*10/Math.PI)+.5)*Math.PI/10;
    const sx=Math.sin(a),sy=Math.cos(a);
    const along=Math.min(R_DOUBLE_OUT,Math.max(R_OUTER_BULL,x*sx+y*sy));
    edge(along*sx,along*sy,'sector',sy,-sx);
  }
  const {dist,xw,yw,nx,ny,label}=nearest;
  const read=s=>xyToBed(xw+s*nx,yw+s*ny)?.code||'MISS';
  // Either side of a mathematically exact edge is a valid nearest point.
  const epsilon=BOARD_MM*.0001;
  let other=read(-epsilon);
  if(other===hit)other=read(epsilon);
  const mm=dist/BOARD_MM;
  const gap=(mm>0&&mm<.05?'<0.1':mm.toFixed(1))+' mm';
  let advice='Across the '+label+' wire · '+other;
  if(other!==hit&&!shot.lab&&Number.isInteger(shot.from)&&shot.from>=2){
    const alt=resolveMatchDart(shot.from,other,{doubleIn:!!shot.opening,isIn:!shot.opening});
    const result=alt.bust?'would bust':alt.doubledOut?'would win the leg':
      alt.ignoredNotIn?'would leave you outside':alt.scoredValue?'would leave '+alt.newScore:'would score zero';
    advice='Over the '+label+' wire, '+(other==='MISS'?'a miss':other)+' '+result+'.';
  }
  return {...nearest,mm,other,gap,advice};
}
