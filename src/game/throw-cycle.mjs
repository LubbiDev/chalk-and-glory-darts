// Follow the active dart's clock rather than the frame rate. A new dart
// can already be queued while the player is finishing the previous throw.
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function throwCycle(throws,draw,lean,gap,hold,reduced,live){
  // Only the chalked darts and the one in play exist to the side camera.
  // In flight a miss must have the same finish as a one-dart checkout.
  if(reduced)live=null;
  if(live&&live.count+1<throws.length)throws=throws.slice(0,live.count+1);
  const next=throws.findIndex(d=>d.t<0);
  const dart=throws[next<0?throws.length-1:next];
  if(!dart)return;
  const t=dart.t+(dart.wobbleT||0)+(dart.pullAge||0);
  const returning=next>0, last=next<0;
  const beat=next===0?dart.lead||.5:dart.beat||gap;
  let x=reduced?.49:last?1:Math.max(0,1+t/beat);
  const elapsed=last?t:returning?x*beat:-1;
  const released=returning?throws[next-1]:last?dart:null;
  const duration=released?.duration||.262;
  const settled=live&&last&&live.count===throws.length;
  // The hand starts down before the point sticks. The first part of
  // that descent depends on this player's tempo, never the next dart.
  const change=.293;
  const lower=.43*duration,meet=duration+.094+.188*gap;
  if(live&&returning){
    x=elapsed<meet?change*Math.max(0,elapsed-lower)/(meet-lower):
      change+(1-change)*(elapsed-meet)/(beat-meet);
  }
  // A long pause belongs to the player, not to the flight or the
  // handover. Collect at normal speed, let the upper arm settle and
  // bring it back up before the regular draw. Keep the release clock.
  const pause=returning&&!reduced&&!live&&beat>3.4;
  if(pause)x=t< -1.9?Math.min(.613,elapsed/1.92):.613+.387*(1+t/1.9);
  const sweep=Math.min(.115,beat*.189);
  const reaching=returning&&!reduced;
  const settle=reaching?smooth((x-.22)/.16):1;
  const collect=reaching?smooth((x-.13)/.16)*(1-smooth((x-.29)/.15)):0;
  const finish=reduced?0:last?smooth(t/.127):returning?smooth(elapsed/sweep):0;
  const previous=1-settle;
  const follow=finish*(last?1:previous);
  const pullStart=reaching?.37:.12;
  const setPoint=hold?.57:.68;
  const drive=hold?.82:.708;
  const pull=previous+settle*smooth((x-pullStart)/(setPoint-pullStart));
  const snap=previous+settle*smooth((x-drive)/(1-drive));
  const a=-70+(draw+70)*pull+(-54-draw)*snap+49*follow;
  const shoulder=lean*Math.sin(Math.PI*pull)-3*snap+6*follow;
  // Always start with two in the other hand. Reading the planned length
  // before release would give away a first- or second-dart checkout.
  const taken=reduced?1:last?throws.length:returning?next+(x>change?1:0):1;
  // The release has the same absolute speed whether it ends the
  // visit or another dart is waiting. The gap sets the time for the
  // return and the aim. Never ease to a stop at the release itself.
  const extending=returning&&x<change;
  const address=returning?.613:.06;
  const wind=beat*(1-address),before=Math.min(0,t);
  const driveTime=Math.min(.212,wind*.46);
  const start=Math.min(.594,wind*(hold?.86:.99));
  // Only the first lead-in has time in hand. Raise the elbow in that
  // existing window and be completely set when the draw takes over.
  const rest=pause?smooth((elapsed-.72)/.66)*smooth((-t-.89)/1.41):0;
  const setup=pause?.51*rest:!reduced&&next===0&&dart.lead>start&&t<-start-1e-10?
    Math.min(1,(-t-start)/(beat-start)):0;
  const front=before>=-driveTime;
  // Make up a short beat in the address. Keep time one-to-one during
  // the last part of the forward swing and across release. The Hermite
  // join has the same speed on either side of the full draw.
  const drivePhase=Math.min(1,-before/driveTime);
  const up=Math.min(1,Math.max(0,(-before-driveTime)/Math.max(.012,start-driveTime)));
  const motion=reduced?-.318:last?t:extending?elapsed:
    front?before-(.212-driveTime)*smooth(drivePhase):
    -.212-(start-driveTime)*up-(.392-start+driveTime)*smooth(up);
  // The throwing shoulder and eyes follow the intended bed. Hold the
  // first line through the finish, then look across during collection.
  const current=dart.sight,prior=returning?throws[next-1].sight:null;
  const outgoing=!reduced&&released&&elapsed>=0&&elapsed<duration?
    {age:elapsed,x:released.sight?.x||0,y:released.sight?.y||0}:null;
  if(outgoing&&released.sight?.releaseRates)outgoing.releaseRates=released.sight.releaseRates;
  // No target or later visit enters the actor's preparation. Only the
  // separated projectile needs its own final orientation and contact.
  if(outgoing&&(released.placement||released.sight?.placement))
    outgoing.placement=released.placement||released.sight.placement;
  const releaseRates=(extending?released?.sight:current)?.releaseRates;
  const line=returning?smooth(live?(elapsed-duration-.167)/.217:(x-.142)/.226):1;
  const across=(prior?.x||0)*(1-line)+(current?.x||0)*line;
  const high=(prior?.y||0)*(1-line)+(current?.y||0)*line;
  const startFetch=live?0:Math.min(.076/beat,.109);
  const lift=live?address+.098*smooth((1.19-beat)/.32):address;
  let fetch=reduced||!returning?0:extending?
    smooth((x-startFetch)/(change-startFetch)):
    1-smooth((x-change)/(lift-change));
  // Free the follow-through from the board's short vibration clock.
  // Don't step in or let the spare hand drop on an unconfirmed dart.
  let waiting=!reduced&&last?t:0;
  if(live&&last){
    // The empty support arm starts down at .086. On a confirmed third
    // dart enter just before that motion, then ease back onto the normal
    // recovery clock. Earlier finishes still retain their spare grip.
    if(settled){
      const age=live.age;
      waiting=age+(live.count===3?.08+.074*smooth(age/.26):.154);
    }else waiting=0;
    if(throws.length<3){
      const age=settled?live.age:0;
      const descent=settled?duration+Math.min(.063,age):t;
      fetch=smooth((descent-lower)/(meet-lower))*(1-smooth((age-.112)/.27));
    }
  }
  return {t,elapsed,x,motion,setup,releaseRates,focus:pause?-t:0,fetch,across,high,outgoing,pull,snap,a,shoulder,follow,collect,spares:Math.max(0,3-taken),waiting,
    held:reduced||(!last&&(!returning||x>change))};
}

// The visit is already simulated. Frame only the current sight line and
// the scores on the live tray. Never follow a future point of impact.
export function boardSpot(throws,landed,side,visitNumber=0){
  const n=landed.length,next=throws[n];
  const pair=landed[0]==='T20'&&landed[1]==='T20';
  // Hold through contact. Give the maximum camera a little more time to
  // tighten, but only if the third dart stays upstairs.
  const sight=next?.sight,prior=throws[n-1]?.sight;
  const switchEnd=visitNumber&&sight?.code?.[0]==='T'&&
    (n===0?sight.y<0:prior?.y*sight.y<-.36);
  const lead=switchEnd?.146:n===2&&pair&&sight?.code==='T20'?
    Math.min(.83,next.beat*.56):Math.min(.52,(next?.beat||.82)*.47);
  const opening=visitNumber>1&&n===0&&sight?.code?.[0]==='T'&&!switchEnd;
  const index=next&&(opening||next.t>=-lead)?n:n-1;
  const dart=throws[index],p=dart?.sight;
  if(!p?.code)return null;
  const sign=side==='left'?-1:1;
  const shot=(x,y,zoom)=>({x,y,zoom,side:-.38*sign,low:.113});
  if(p.code[0]==='D'){
    // Share one view for the common inside miss on 16 leaving double 8.
    const shared=p.code==='D16'||p.code==='D8';
    const x=shared?-1.45:p.x*.975,y=shared?-.74:p.y*.95;
    return shot(x+sign*.15,y+.10,shared?2.38:2.57);
  }
  if(p.code==='BULL')return shot(.105*sign,.14,2.74);
  if(p.code[0]!=='T')return null;
  const level=p.y*1.06+.004;
  if(index===2&&pair&&p.code==='T20'){
    // Both trebles are public. Hold this sight even when the third
    // dart misses, leaving room in the single on either side.
    const press=smooth((dart.t+lead)/.37);
    return {x:sign*(.165-.145*press),y:level+(p.y-.036-level)*press,
      zoom:2+4.66*press,side:-sign*(.38+.33*press),low:.113-.089*press};
  }
  // On a cover shot hold both ends in the picture. The previous
  // dart explains why the player has moved to the other treble.
  for(let i=0;i<index;i++){
    const earlier=throws[i].sight;
    if(p.y*earlier?.y<-.36){
      if(visitNumber)return shot(0,0,1.055);
      return shot(p.x*1.15+sign*.08,p.y*1.13+.05,2);
    }
  }
  // Establish the entire board on the opening dart of the leg. Once
  // play settles, take the scoring end from the number ring to the bull.
  // Look across the barrels so the flight cannot sit on top of the point.
  if(visitNumber>1||visitNumber===1&&index>0){
    return shot(p.x*1.12+.165*sign,level,2);
  }
  return null;
}
