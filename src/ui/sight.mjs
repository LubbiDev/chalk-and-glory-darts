// A target-side view of the existing line and lift windows, in screen
// pixels. The reticle stays open so the scoring wire is always visible.
// At double 3 an indicator hanging below the dart can wind up under
// the control deck. Reserve a box in the actual camera frame and place
// the gauge in the half that faces the bull, retaining the dominant side
// where there is room. Express all offsets in the gauge's local axes.
export function sightFrame(dx,dy,r,vertical,left){
  const scale=Math.min(1,Math.max(.83,r/146));
  const radius=r/scale-2;
  const x=dx/scale,y=dy/scale;
  const center=vertical?y:x,limit=Math.max(0,radius-50);
  const along=Math.max(-limit,Math.min(limit,center))-center;
  let side=left?-1:1;
  if(x*side+52>radius)side*=-1;
  const lower=y+along+67;
  let labelEnd=lower<=radius?1:-1;
  // In the hand camera, the corner of a 42 by 14 badge can cross
  // the rim at a low double even though the slider still fits.
  if(vertical&&r>=104&&y>7&&labelEnd>0&&Math.hypot(Math.abs(x+32*side)+21,lower)>radius){
    const upper=Math.abs(y+along-60);
    // Keep the upper badge inside the double wire. If the new side
    // brings it over the bull, retain the lower end on that side.
    if(x*side>0&&Math.hypot(Math.abs(x)+53,upper+7)>.7*r/scale)side*=-1;
    const near=Math.hypot(Math.max(0,Math.abs(x+32*side)-21),Math.max(0,upper-7));
    if(near>=.076*r/scale)labelEnd=-1;
  }
  const off=vertical?-32*side:y<0?34:-34;
  return {scale,along,off,labelEnd};
}
export function createSight(canvas){
  const ctx=canvas.getContext('2d');
  return (x,y,line,lift,vertical,held,bounds,mirror,label,cx=window.innerWidth/2,cy=window.innerHeight/2,r=240,match=false)=>{
    const {scale,along,off,labelEnd}=sightFrame(x-cx,y-cy,r,vertical,mirror);
    const green=!held && Math.abs(line)<=bounds.hSweet && (!vertical||Math.abs(lift)<=bounds.vSweet);
    const colour=held?'#ff8067':green?'#76ffcb':'#ffcf74';
    const pos=vertical?-lift:line;
    const band=46*(vertical?bounds.vSweet:bounds.hSweet);
    canvas.hidden=false;
    canvas.style.transform='translate3d('+(x-96)+'px,'+(y-96)+'px,0)';
    ctx.setTransform(2,0,0,2,192,192);
    ctx.clearRect(-96,-96,192,192);
    ctx.scale(scale,scale);
    const bar=(a,b,c,d,w,stroke)=>{
      ctx.beginPath();ctx.strokeStyle=stroke;ctx.lineWidth=w;
      ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();
    };
    // A single anchored sight in matches. The ring is open so a thin
    // double, the wire and the tip of a guide dart are all still visible.
    if(match){
      ctx.lineWidth=4;ctx.strokeStyle='#041613d9';ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.stroke();
      ctx.lineWidth=1.8;ctx.strokeStyle=green?'#7bffd7':'#fff2c3';ctx.stroke();
    }
    ctx.save();
    if(vertical)ctx.rotate(Math.PI/2);
    ctx.translate(along,0);
    ctx.lineCap='round';
    bar(-46,off,46,off,10,'#041511e8');
    bar(-46,off,46,off,1,'#baf0d5a6');
    bar(-band,off,band,off,6,held?'#536664':'#28a57e');
    for(const d of [-band,band,0])bar(d,off-3,d,off+3,1,held?'#9caaa4':'#c2ffdf');
    const p=46*pos;
    bar(p,off-7,p,off+7,6,'#071712');
    bar(p,off-7,p,off+7,3,colour);
    ctx.restore();
    // Only two small ticks point inwards, leaving the actual drop ring clear.
    ctx.lineCap='round';
    for(const sign of [-1,1]){
      const a=vertical?sign*14:0,b=vertical?0:sign*14;
      bar(a,b,1.38*a,1.38*b,4,'#041511');
      bar(a,b,1.38*a,1.38*b,2,colour);
    }
    const xx=vertical?-off:along,yy=vertical?along+labelEnd*60:off+Math.sign(off)*14;
    const width=match?42:36;
    ctx.fillStyle='#051a18f5';ctx.fillRect(xx-width/2,yy-7,width,14);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=match?'800 11px Manrope,sans-serif':'bold 10px sans-serif';
    ctx.fillStyle=colour;ctx.fillText(label,xx,yy+.5);
  };
}

// Only the pad gives an instruction. The board and strip identify the
// same phase even without colour. A good line is not a release signal.
export function throwCue(o,{touch,compact,controller,flick,onLine,onTime,u,v,half=false}){
  const side=onLine?'On line':u<0?'Off left':'Off right';
  const sideCue=u<0?'LEFT':'RIGHT';
  const armed=o.state==='armed',pulling=o.state==='pulling';
  if(o.viaStick){
    const up=o.stroke?.ready;
    return {hint:up?'Push straight up':'Pull right stick down',status:side,
      sight:up?'UP':'DOWN',phase:up?'Right stick ↑':'Right stick ↓',note:'B / ○ · reset'};
  }
  if(flick){
    const status=armed?'Flick':side;
    const note='Start height · release';
    if(!o.stroke?.ready)return {hint:'Pull down to TURN',status,sight:'DOWN',phase:'Downstroke',note};
    if(!o.stroke.raised)return {hint:'Flick straight back up',status,sight:'UP',phase:'Return ↑',note};
    if(!onTime)return v>0
      ?{hint:'Ease back down',status,sight:'HIGH',phase:'High',note}
      :{hint:'Return to start height',status,sight:'LOW',phase:'Low',note};
    return onLine?{hint:'✓ Lift now',status,sight:'NOW',phase:'On line',note}:
      {hint:u<0?'Move right':'Move left',status,sight:sideCue,phase:side,note};
  }
  if(armed){
    if(half){
      const hint=controller?(onLine?'Hold A / × now':'Hold A / × on green')
        :touch||compact?(onLine?'Pull down now':'Pull down on green')
        :onLine?'Pull ↓ or hold Space now':'Pull ↓ or hold Space on green';
      return {hint,status:side,sight:onLine?'HERE':'LINE'};
    }
    const hint=controller?'Hold A / × when centred':touch||compact?'Press when centred ↓':'When centred press or hold Space';
    return {hint,status:side,sight:onLine?'HERE':'LINE'};
  }
  const key=o.pad?'A / ×':o.viaSpace?'Space':'';
  const note=o.pad?'D-pad ← → trim · B / ○ reset':o.viaSpace?'← → trim · Esc step back':'↑ Back to top · reset';
  if(pulling){
    // While sliding back up, the same finger can start another draw.
    const reset=!key&&o.pressU==null;
    return {hint:key?'Hold '+key:reset?'Pull when centred':'Pull past PAUSE',status:side,
      sight:reset?'LINE':'DOWN',phase:reset?'Same dart':'Draw',note:reset?'New line':note};
  }
  // Keep the locked line beside the height instruction. A good lift
  // by itself is useful feedback, but doesn't earn the two-green tick.
  const status=side;
  if(onTime){
    const lift=key?'Release '+key:'Lift now';
    return {hint:onLine?'✓ '+lift:side+' · '+(key?key+' up':lift),status,sight:onLine?'NOW':sideCue,phase:side,note};
  }
  // The gate can still be open just after the second centre crossing.
  // Once it closes there is no third pass, even before fatigue starts.
  if(o.arcT>1.5)return {hint:o.pad?'Lift throws. B / ○ reset':o.viaSpace?'Lift throws. Esc resets':'Lift throws. Slide up ↺',
    late:true,status:'Too late',sight:'LATE',phase:o.pad?'B / ○ · reset':'Window closed',note:'Reset to keep this dart'};
  const second=o.arcT>.5;
  const hint=second&&o.arcT<1?'Wait for the return':half?(key?'Release on green':'Lift on green'):key?'Release at centre':'Lift in the centre band';
  return {hint,status,sight:o.arcT<1?'FALL':'RISE',phase:side,note};
}

// These short labels fit the persistent strip on the phone. Keep the
// measured timing for the replay even when only one input was good.
export function releaseLabel(text,correctLine,onTime,stroke){
  const [side,raw='']=text.split(' · ');
  if(raw==='Held'||text==='Short pull')return raw==='Held'?'Held too long':'Short pull';
  const line=correctLine?'On line':'Off '+side.toLowerCase();
  const lift=stroke?raw:onTime?'Lift OK':raw.replace('Return ','↑ ');
  return line+' · '+lift;
}
export function throwGuide(flick,pad){
  if(pad)return 'A / × timed · Right stick ↓ ↑';
  if(flick)return 'Start height is release height.';
  return 'Press for line. Lift for height.';
}

// Only suggest changing a movement that could have improved this dart.
// The two control samples remove lateral error or height error in turn,
// using the same board, aim point and release settings, without spread.
export function nextDart(aim,{centreBed,fixLine,fixHeight,arc,stroke,stick,locked,u,v,hSweet,vSweet,pulse,canBreathe,pressure,intentU=u}){
  if(!locked)return 'Draw past pause';
  if(!stroke&&arc>2.02)return 'Use the first pass';
  // Historic match records can include a pulse offset after the press.
  // Current throws retain their visible line and deliberate trim.
  const horizontal=Math.abs(pressure?intentU:u)/Math.max(.001,hSweet);
  const vertical=Math.abs(v)/Math.max(.001,vSweet);
  // Over a side treble an early lift can still project just inside the
  // bed. Spread then moves it over the wire. Keep the amber timing cue.
  const across=centreBed===aim;
  if(across&&vertical<=1&&(horizontal<=1||pulse))return 'Normal spread';
  if(!across&&pulse)return canBreathe?'Breathe first':'Pulse sway';
  const line=!across&&(fixLine===aim)!==(fixHeight===aim)?fixLine===aim:horizontal>vertical;
  if(line&&pressure&&!stroke&&horizontal<=1){
    if(vertical<=1)return 'Aim mid-bed';
  }else if(line)return stroke?'Return straight':'Start at centre';
  if(stick)return v>0?'Ease the push':'Push quicker';
  if(stroke)return v>0?'Lift lower':'Lift higher';
  // One cue around the bottom turn, regardless of which frame fell
  // on pointerup. A millisecond either way must not reverse the advice.
  if(arc>=.80 && arc<=1.20)return 'Lift on the rise';
  return arc<.5||arc>1&&arc<1.5?'Lift later':'Lift sooner';
}
export function shotReadout(aim,point,drop,controls=null){
  const code=drop.bed.code;
  const x=drop.x-point.x,y=drop.y-point.y;
  const side=x<0?'Left':'Right',height=y<0?'Low':'High';
  const ax=Math.abs(x),ay=Math.abs(y);
  const diagonal=Math.min(ax,ay)>.44*Math.max(ax,ay);
  const drift=diagonal?height+' '+side.toLowerCase():ax>ay?side:height;
  const hit=code==='MISS'?'Missed':'Hit '+code;
  const matched=code===aim;
  const label=matched?hit:aim+' → '+code;
  const adjust=!matched&&controls?nextDart(aim,controls):'';
  const inside=aim[0]==='D'&&code==='S'+aim.slice(1);
  const result=inside?'Inside':code==='MISS'?'Off '+drift.toLowerCase():drift;
  // A dart can find the bed through spread after a loose release.
  const clean=drop.horizZone==='green' && drop.vertZone==='green';
  const copy=matched ? (code==='BULL'?'Bullseye':clean?'Clean release':'On target')
    : result+(adjust?' · '+adjust:'');
  return {code,aim,hit,label,copy,short:matched?copy:result,adjust,
    mark:{x:point.x,y:point.y},impact:{x:drop.x,y:drop.y}};
}

// The rim, coach and input deck each have their own space. This line
// stays in the DOM while selecting, drawing, landing and auto-rearming.
// Its measured top edge, including the phone's safe area, is the lowest
// point the framing camera can use.
export function createThrowRail(){
  const root=document.createElement('div');
  const title=document.createElement('b'), cue=document.createElement('span');
  root.id='throw-rail';
  root.setAttribute('role','status');
  root.setAttribute('aria-atomic','true');
  root.append(title,cue);
  document.body.appendChild(root);
  let until=0, flight=null,previous=null;
  function show(label,copy,kind=''){
    previous=null;
    if(title.textContent!==label)title.textContent=label;
    if(cue.textContent!==copy)cue.textContent=copy;
    if(root.className!==kind)root.className=kind;
  }
  function launch(visit,report){
    // The clock sample and the bed are different facts. Freeze the line
    // on release and report the actual bed only once the dart has landed.
    flight={visit,report,landed:false};
    show('Aim '+report.aim,'In flight');
  }
  function flying(visit){
    return Boolean(flight && flight.visit===visit && !flight.landed && !visit.bust);
  }
  function result(code,detail,kind){
    if(flight?.report.code===code){
      flight.landed=true;
      const report=flight.report;
      const ignored=detail==='Double in first';
      const copy=ignored?detail:report.copy;
      show(report.label,copy,'landed '+kind);
      // A simultaneous call uses the second line. Keep the real hit
      // visible when the remaining row is only wide enough for direction.
      if(!ignored&&root.scrollHeight>root.clientHeight+1)cue.textContent=report.short;
      return;
    }
    flight=null;
    show(code,detail,kind);
    until=performance.now()+(document.body.classList.contains('in-clinic')?1400:2450);
  }
  function frame(active,now,gauge,touch,stroke,clinic,bev,visit,opening=false,pad=false,preview=null){
    document.body.classList.toggle('throw-lane',active);
    if(!active){until=0;flight=null;previous=null;return;}
    if(visit?.kind==='match501'&&visit.bust){
      flight=null;
      show('No score','The whole visit is cancelled.','warn');
      return;
    }
    const draw=gauge.active&&gauge.isOche&&gauge.oche.state!=='armed';
    const pressure=gauge.active&&gauge.nerves?.active;
    const obstructed=gauge.active&&gauge.isOche&&gauge.bedLie?.lie==='blocked';
    const positioned=gauge.active&&gauge.isOche&&now-gauge.oche.movedAt<2300;
    // A held selection temporarily borrows the coach line. Cancelling
    // restores the existing landing report without resetting its clock.
    if(preview&&!draw&&!clinic&&!visit?.noPeekFdi&&(!flight||flight.landed)){
      const saved=previous||[title.textContent,cue.textContent,root.className];
      if(!preview.hit)show('Outside','Lift to cancel.');
      else show(preview.hit.bed.code,preview.fine?'White picks the bed. Gold marks your aim.':'Hold to zoom or lift to select.');
      previous=saved;
      return;
    }
    if(previous)show(...previous);
    if(flight && flight.visit===visit && !clinic && !visit.bust && visit.darts.length &&
        !draw && !pressure&&!obstructed&&!positioned)return;
    flight=null;
    if(now<until&&!draw&&!pressure&&!obstructed&&!positioned)return;
    until=0;
    if(!gauge.active){
      if(pad)show('Aim','Left stick · D-pad ↑ out, ↓ in. A selects.');
      else if(opening&&!clinic&&!visit?.noPeekFdi)show('Treble 20','Inner red band in 20 · 60 pts');
      else show('Your throw',clinic?'Choose the glowing target.':(touch?'Tap':'Click')+' a bed to aim.');
    }else if(!draw&&obstructed&&!pressure&&!clinic&&!visit.noPeekFdi){
      show('Blocked',pad?'LB / RB · change stance':'Move shows other angles.','warn');
    }else if(!draw&&positioned&&!pressure){
      show('New stance','Same dart. New line.');
    }else if(!draw&&gauge.isOche&&now-gauge.oche.resetAt<2200){
      show('Same dart','No throw taken.');
    }else if(draw&&gauge.oche.windowClosed){
      show('Held','The second pass has ended. Releasing still throws.','warn');
    }else if(pressure&&!draw){
      const n=gauge.nerves, p=gauge.nerveParams;
      const status=bev?'Bev’s hand':n.calmed?'Steady':p.is180Dart?'For 180':p.dartLabel;
      const lie=gauge.bedLie;
      const note=lie?(lie.lie==='blocked'?'Blocked bed':'Guide dart')
        : n.calmed?'Wider band':gauge.breathUsed?'Pulse sway':pad?'X · breath':'Breath available';
      show(status,`${n.bpm} bpm · ${note}`,n.calmed?'ok':'warn');
    }else if(!gauge.isOche){
      show('Timing',touch?'Tap when the marker is green.':'Press Space on green.');
    }else if(gauge.oche.viaStick){
      show('Right stick','Push speed sets the height.');
    }else if(!draw||stroke){
      const line=touch&&!stroke&&!pad?'Pull down when the arrow turns green.':throwGuide(stroke,pad);
      show(stroke?'Flick':'Line',line);
    }else{
      show('Height','Two passes through the centre.');
    }
  }
  return {root,result,frame,launch,flying,release(){flight=null;until=0;}};
}
