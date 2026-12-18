import { stances } from './hold.mjs?v=183';
// Kev reviews completed human Lab throws, oldest first. Pure and session-only.
// Neither the review nor the retest returns traces, positions, clock stamps
// or raw controls. Labels in shot.note and coach.tip are never evidence.
const bed=code=>typeof code==='string'&&/^(?:25|BULL|[SDT](?:[1-9]|1\d|20))$/.test(code);
const inputs=['Timed','Space','Button','Flick','Stick'];
const stroke=input=>input==='Flick'||input==='Stick';
const arrivals=shots=>Array.isArray(shots)?shots.filter(s=>
  s?.lab===true&&!s.bot&&!s.cpu&&!s.model&&!s.cancelled&&!s.replay&&
  bed(s.aim)&&(bed(s.hit)||s.hit==='MISS')&&inputs.includes(s.input)):[];

// Use the neutral scoring point, not the tap or impact. A board cell is
// 0.1 mm on each axis, matching the range's reporting precision. Distinct
// inner, outer and adjusted marks get separate comparisons.
function markCell({mark,aimedXY}){
  const p=mark??aimedXY;
  if(!p||![p.x,p.y].every(n=>Number.isFinite(n)&&Math.abs(n)<=2))return null;
  return Math.round((p.x+2)*1000)*4096+Math.round((p.y+2)*1000);
}
const flag=v=>typeof v==='boolean'?v:null;
const interrupted=s=>s.input==='Timed'&&s.controls?.interrupted===true;
function settings(s){
  const c=s.controls,h=c?.hold,pointer=s.input==='Timed'||s.input==='Flick';
  // View settings only. Never use the player's skin-tone key.
  const hold=[2,3,4].includes(h?.fingers)&&['front','centre','rear'].includes(h?.position)
    ?h.fingers+'-'+h.position:null;
  return {target:s.aim,input:s.input,hand:typeof s.hand==='string'?s.hand:null,
    delivery:typeof s.delivery==='string'?s.delivery:null,
    halfSpeed:!!s.halfSpeed,noSpread:flag(s.noSpread),hold,
    stance:stances.includes(c?.stance)?c.stance:null,
    spot:[-1,0,1].includes(s.spot)?s.spot:null,cell:markCell(s),
    direct:pointer?flag(c?.direct):false,touch:pointer?flag(c?.touch):false};
}
function same(review,s){
  if(interrupted(s))return false;
  const other=settings(s);
  return Object.keys(other).every(key=>review[key]===other[key]);
}
const gate=(x,limit)=>Number.isFinite(x)&&Number.isFinite(limit)&&limit>0;
const name=code=>code==='25'?'the outer bull':code==='BULL'?'the red bull':code;
const side=x=>x<0?'left':'right';

// Use the recorded windows, which already account for the bed and pace.
// Older Lab throws still have executionReport's structured line and release.
// A left miss alone tells us nothing about when the player pressed.
function measure(s){
  const c=s.controls||{},e=s.execution||{},release=e.release;
  const free=stroke(s.input),arc=Number.isFinite(c.arc)?c.arc:null;
  const held=!free&&(arc!==null?arc>2.02:release==='Held');
  const h=gate(c.u,c.hSweet),v=gate(c.v,c.vSweet);
  const horizontal=h?Math.abs(c.u)<=c.hSweet?'centre':side(c.u):
    e.line==='Centred'||e.line==='On line'?'centre':e.line==='Left'?'left':e.line==='Right'?'right':'';
  const line=!held&&horizontal==='centre';
  const lift=!held&&(v?Math.abs(c.v)<=c.vSweet:
    free?release==='Level':release==='Spot on'||release==='On time');
  const hit=s.hit===s.aim,projected=s.centre===s.aim;
  const known=bed(s.centre)||s.centre==='MISS';
  const moved=known&&!s.noSpread&&hit!==projected;
  const clear=known&&hit&&projected&&line&&lift;
  const lineKnown=!!horizontal;
  const timing=free?null:/^(Return )?\d+ms (early|late)$/.exec(release);
  const liftKnown=v||lift||held||(free?release==='Low'||release==='High':!!timing);
  // This is the measured control, independent of which bed scored. A
  // rescued dart can be early without the early release costing a hit.
  let height='',vertical='';
  if(held)height='held';
  else if(!lift&&liftKnown){
    if(free){
      height=v?(c.v>0?'high':'low'):release.toLowerCase();
      vertical=s.input.toLowerCase()+'-'+height;
    }else if(arc!==null&&arc>=0&&v){
      const back=arc>1;
      height=arc<(back?1.5:.5)?'early':'late';
      vertical=arc>=.8&&arc<=1.2?'turn':(back?'return-':'first-')+height;
    }else if(timing){
      height=timing[2];
      vertical=(timing[1]?'return-':'first-')+height;
    }
  }
  const row={line,lift,clean:line&&lift,hit,projected,clear,mm:s.deviation,
    height,side:held?'held':line?'':horizontal,
    lineKnown,liftKnown,measured:lineKnown&&liftKnown,
    lost:moved&&projected,saved:moved&&hit,issue:''};
  // A grouping change can rescue a dart or take it out. In either case
  // credit the actual landing and keep it out of the control-miss vote.
  if(!known||hit||projected)return row;
  if(held)return {...row,issue:'held'};

  let across='';
  if(horizontal&&horizontal!=='centre'){
    const start=s.press||c.press;
    across=free?s.input.toLowerCase()+'-'+horizontal:
      ['early','late','trim'].includes(start)?'press-'+start:'line-'+horizontal;
  }
  // If one change alone restores the chosen bed, honour that evidence.
  // Never call an in-window movement an error. With two errors and no
  // way to separate them, don't cast a vote for either.
  const fixes=c.fixLine&&c.fixHeight&&(c.fixLine===s.aim)!==(c.fixHeight===s.aim);
  const axis=fixes?c.fixLine===s.aim?'line':'height':s.coach?.axis;
  if(axis==='line')row.issue=across;
  else if(axis==='height')row.issue=vertical;
  else if(!axis&&(!across||!vertical))row.issue=across||vertical;
  return row;
}

const startLine=r=>r.input==='Space'?'Press Space':r.input==='Button'?'Press A / ×':
  r.direct?'Start pulling down':'Press';
const draw=r=>r.input==='Space'?'Hold Space for line.':r.input==='Button'?'Hold A / × for line.':
  r.direct?'Pull down for line.':'Press for line. Pull down.';
const letGo=r=>r.input==='Timed'&&r.touch!==false?'Lift':'Release';

// With no reliable direction, rehearse one measured control. The line
// starts on contact with the pad, but on movement for a board pull.
function focusCue(r,metric,alternate=false){
  const line=metric==='line';
  if(r.input==='Stick')return line?'Draw back. Push straight ahead. Only the line counts.':
    'Draw back. Push forward at an even pace. Only height counts.';
  if(r.input==='Flick')return line?'Pull down. Flick straight back up. Only the line counts.':
    'Pull down. Flick back to your starting height. Only height counts.';
  const lift=letGo(r);
  if(line)return startLine(r)+' as the line enters green. '+
    (r.input==='Timed'&&!r.direct?'Pull down and ':'Hold and ')+lift.toLowerCase()+'. Only the line counts.';
  return draw(r)+' '+lift+(alternate?' on green as the marker rises.':' as the bar drops into green.')+
    (lift==='Lift'?' Only the lift counts.':' Only release counts.');
}

function lesson(id,r){
  const start=startLine(r),lift=letGo(r);
  const [kind,detail]=id.split('-');
  if(kind==='press'||kind==='line'){
    const [fact,tip]={
      early:['Early start',start+' a touch later, as the line reaches green.'],
      late:['Late start',start+' a touch sooner, as the line reaches green.'],
      trim:['Line moved after a centred start',r.input==='Timed'?'Pull straight down once the line is green.':'Hold steady. Leave the trim alone this time.'],
      left:['Line left of centre',start+' as the line reaches the middle of green.'],
      right:['Line right of centre',start+' as the line reaches the middle of green.']
    }[detail];
    return ['line','Set the line',fact,tip,'line'];
  }
  if(kind==='held')return ['hold','Take the first pass','Held past both passes',
    draw(r)+' '+lift+' on the first green pass. The return counts too.','lift'];
  if(kind==='turn')return ['lift','Catch the return','Release near the bottom turn',
    draw(r)+' Let the marker turn. '+lift+' on green as it rises.','lift'];
  if(kind==='first'||kind==='return'){
    const back=kind==='return',early=detail==='early';
    return ['lift',back?'Catch the return':'Catch the first pass',
      (early?'Early':'Late')+' release on the '+(back?'return':'first pass'),
      draw(r)+' '+lift+' '+(early?'later':'sooner')+' as the marker '+(back?'rises':'falls')+' through green.','lift'];
  }
  const stick=kind==='stick',high=detail==='high';
  const lateral=detail==='left'||detail==='right';
  const noun=stick?'Push':'Flick';
  const tip=lateral?(stick?'Push':'Finish the flick')+' a touch further '+(detail==='left'?'right.':'left.'):
    stick?high?'Ease the pace of the forward push.':'Push forward a touch quicker.':
    high?'Finish a little lower, back at your starting height.':'Flick back up to your starting height.';
  return [kind,lateral?'Straight through':stick?'Set the pace':'Find the height',
    noun+' finished '+detail,tip,lateral?'line':'lift'];
}

function observation(s,r,row){
  const landed=s.hit==='MISS'?'No score.':'Hit '+name(s.hit)+'.';
  if(row.lost)return 'Spread moved it out of '+name(r.target)+'. '+landed;
  if(row.saved)return 'Spread helped it into '+name(r.target)+'.';
  if(row.issue)return landed+' '+lesson(row.issue,r)[2]+'.';
  if(row.clear)return landed+(stroke(r.input)?' On line and level.':' On line and on time.');
  return landed;
}
const total=(rows,key)=>rows.filter(row=>row[key]).length;
// Only describe sides actually seen. In particular, first-pass and
// return timing are relative to their own crossing, never the impact.
function directions(rows,metric){
  const key=metric==='line'?'side':'height';
  const counts=(key==='side'?['left','right','held']:['early','late','held','low','high'])
    .flatMap(label=>{
      const n=rows.filter(row=>row[key]===label).length;
      return n?[n+' '+label]:[];
    });
  const last=rows.at(-1)[key];
  const streak=counts.length>1&&last&&rows.slice(-3).every(row=>row[key]===last);
  return counts.join(', ')+(streak?'. Last 3 '+last:'');
}
function resultText(r,rows,metric,achieved,recent=false){
  const free=stroke(r.input);
  const what={line:'on line',lift:free?'level':'on time',
    clean:free?'on line and level':'on line and on time',hit:'in '+name(r.target),
    close:'in '+name(r.target)+' within '+r.goal?.mm+' mm'};
  const extra=metric==='lift'||metric==='line'?directions(rows,metric):'';
  return achieved+' of '+(recent?'the last ':'')+rows.length+' '+what[metric]+'.'+(extra?' '+extra+'.':'');
}

function recommend(r,tag,pattern,evidence,title,tip,metric,mm){
  const darts=tag==='baseline'?3:6;
  const need=darts===3?2:metric==='hit'?5:4;
  const bed=name(r.target),free=stroke(r.input);
  const aim={line:'on line',lift:free?'level':'released on green',
    clean:free?'on line and level':'on line and on time',
    close:'in '+bed+' within '+mm+' mm of your mark',hit:'in '+bed};
  const goal={metric,need,text:need+' of '+darts+' '+aim[metric]+'.'};
  if(metric==='close')goal.mm=mm;
  return {...r,tag,pattern,evidence,title,tip,darts,goal};
}

// Up to six comparable darts. Three are needed for a pattern. A direction
// needs a majority overall and on the last three. Three in a row take
// precedence over an older trend. No hand, kit or input is inferred.
export function reviewThrows(shots){
  const valid=arrivals(shots),last=valid.at(-1);
  // Keep a redraw's actual score. Never show an older observation as
  // feedback for the interruption or count it towards a timed retest.
  if(!last||interrupted(last))return null;
  const r=settings(last);
  const rows=valid.filter(s=>same(r,s)).slice(-6).map(measure);
  const n=rows.length,tail=rows.slice(-3),target=name(r.target);
  Object.assign(r,{count:n,hits:total(rows,'hit'),projected:total(rows,'projected'),
    onLine:total(rows,'line'),onTime:total(rows,'lift'),clean:total(rows,'clean'),
    last:observation(last,r,rows.at(-1))});
  if(n>=3){
    if(tail.every(row=>row.clear)){
      const errors=tail.map(row=>row.mm);
      const measured=errors.every(mm=>Number.isFinite(mm)&&mm>=0);
      const mm=measured?Math.max(1,Math.ceil(errors.sort((a,b)=>a-b)[1])):undefined;
      const form=stroke(r.input)?'on line and level.':'on line and on time.';
      return recommend(r,'grouping','clean','Last three in '+target+', '+form,
        'Keep them together','Same mark, same rhythm. See if you can keep it going.',
        measured?'close':'hit',mm);
    }
    for(const id of new Set(tail.map(row=>row.issue))){
      const recent=tail.filter(row=>row.issue===id).length;
      if(!id||recent<2)continue;
      const times=rows.filter(row=>row.issue===id).length;
      if(recent!==3&&times<=n/2)continue;
      const [tag,title,fact,tip,metric]=lesson(id,r);
      const tally=recent===3&&times<n?'the last three throws':times+' of '+n+' throws';
      const mixed=metric==='lift'&&rows.every(row=>row.liftKnown)&&
        rows.some(row=>row.height==='early')&&rows.some(row=>row.height==='late');
      const evidence=mixed?resultText(r,rows,metric,r.onTime):fact+' on '+tally+'.';
      return recommend(r,tag,id,evidence,title,tip,metric);
    }
    const lost=total(tail,'lost'),saved=total(tail,'saved');
    if((lost>=2&&r.projected===n)||(saved>=2&&r.hits===n)||lost===3||saved===3){
      const helped=saved>lost;
      const count=helped?saved:lost;
      const evidence=helped?'Spread helped '+count+' of the last three into '+target+'.':
        'The last three were heading for '+target+'. Spread moved '+count+' out.';
      const cue=r.input==='Stick'?'Push straight at an even pace.':
        r.input==='Flick'?'Flick back to your starting point.':'Centre the line and release on green.';
      return recommend(r,'spread',helped?'saved':'spread',evidence,
        'Keep the mark',cue+' Leave the aim where it is.','clean');
    }
  }
  const enough=n>=3;
  // These are observations of execution, not attributions of a miss.
  // Count all three measured releases even if a dart found the bed.
  if(enough){
    if(tail.every(row=>row.lineKnown&&!row.line&&row.height!=='held')){
      return recommend(r,'baseline','line-window',resultText(r,tail,'line',0,n>3),
        'Start with the line',focusCue(r,'line'),'line');
    }
    if(tail.every(row=>row.liftKnown&&!row.lift)){
      return recommend(r,'baseline','height-window',resultText(r,tail,'lift',0,n>3),
        stroke(r.input)?'Finish level':'Find the release',focusCue(r,'lift'),'lift');
    }
  }
  if(enough&&r.hits===n&&rows.every(row=>row.measured)){
    return recommend(r,'baseline','mixed','All '+n+' hit '+target+'. Let’s check both controls.',
      'Keep the hits coming','Same spot. See if you can repeat both parts of the throw.','clean');
  }
  const evidence=enough?r.hits+' of '+n+' hit '+target+'.':
    n===1?'One dart’s a clue. Give me a visit to compare.':'Two at '+target+'. A bit soon to call a pattern.';
  return recommend(r,'baseline',enough?'mixed':'sample',evidence,
    enough?'Repeat the throw':'Set a mark','Pick one spot on '+target+'. Same controls for all three.','hit');
}

// The score always tests the ORIGINAL goal over all accepted darts.
// A new lesson based on the final three may be useful next, but it
// cannot explain the result or supply a cue for a different retry.
export function routineResult(run,current){
  if(!run?.score.complete)return null;
  const {review:r,score,progress,baseline}=run;
  const metric=r.goal.metric,rows=progress.map(measure);
  const title=score.met?'Goal reached':{
    line:'Find the line',lift:stroke(r.input)?'Finish level':'Find the release',
    clean:'Both controls',hit:'Aim for '+name(r.target),close:'Tighten the group'
  }[metric];
  const evidence=resultText(r,rows,metric,score.achieved);
  let retryTip=r.tip;
  if(metric==='line'||metric==='lift'){
    const repeatMiss=metric==='lift'&&!score.achieved&&!baseline.achieved&&
      rows.some(row=>row.height==='early')&&rows.some(row=>row.height==='late');
    retryTip=current.goal.metric===metric?current.tip:focusCue(r,metric);
    // With no progress and both directions represented, give a different
    // green crossing a try. Either pass is valid when grading the goal.
    if(repeatMiss&&retryTip===r.tip){
      const returnCue=focusCue(r,metric,true);
      retryTip=r.tip===returnCue?focusCue(r,metric):returnCue;
    }
  }
  return {title,evidence,retryTip};
}

// Pass only NEW landings after accepting the recommendation. Keep the first
// prescribed set. Unrelated throws neither help nor consume a practice dart.
export function rateRoutine(review,shots){
  if(!review?.goal||!bed(review.target)||![3,6].includes(review.darts))return null;
  const {goal,darts}=review;
  if(!['line','lift','hit','clean','close'].includes(goal.metric)||
     !Number.isInteger(goal.need)||goal.need<1||goal.need>darts||
     goal.metric==='close'&&!(Number.isFinite(goal.mm)&&goal.mm>0))return null;
  let achieved=0,count=0,skipped=0;
  for(const s of arrivals(shots)){
    if(count===darts)break;
    if(!same(review,s)){skipped++;continue;}
    const row=measure(s);
    const known=goal.metric==='hit'||(goal.metric==='line'?row.lineKnown:
      goal.metric==='lift'?row.liftKnown:goal.metric==='clean'?row.measured:
      Number.isFinite(row.mm)&&row.mm>=0);
    if(!known){skipped++;continue;}
    count++;
    const success=goal.metric==='close'?row.hit&&row.mm<=goal.mm:
      row[goal.metric];
    if(success)achieved++;
  }
  return {count,achieved,met:achieved>=goal.need,complete:count===darts,remaining:darts-count,skipped};
}
