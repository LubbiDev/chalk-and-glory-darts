// Direction for the original cast between the final step and the draw.
// All distances are in rig units (222 / m), rotations in degrees. The
// public throwing clock, handover point and release stay fixed.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const pulse=(x,mid,width)=>smooth(1-Math.abs(x-mid)/width);
// Eye target at rest. Shoulder drop, closed elbow and outward carriage.
// Relative duration of the lift. Height of the offer, torso roll, exhale.
// Milliseconds of anticipation at mid draw. A late draw holds the line.
const style=(eyes,lower,fold,side,lift,offer,roll,breath,time)=>
  ({eyes,lower,fold,side,lift,offer,roll,breath,time});
const stance={
  riff: style('bed',    6, -5, 2, .82, 1.6, .4, .6,-24),
  sid:  style('dart',   7, 10, 4, .84, 5.1,1.4,1.6, -9),
  sal:  style('score',  4,  2, 5,1.08,-3.5, 1.8,1.7,-23),
  silk: style('bed',   -5, -4,-1, .73,-1.8, -.7, .8,-53),
  dot:  style('hand',   2,  3, 0, .89,-1.3, .2,2.1,-56),
  flash:style('bed',   -4,  9,-2,1.18, 6.1,-1.9, .1, 39),
  kit:  style('dart',   1,  5, 7,1.05, 3.3, 2.4,1.3,-14),
  ice:  style('bed',   -4, -4,-1, .93, 4.2,  0, .3,-29),
  gauge:style('bed',   -6,  1,-3, .77,-2.1, .1, .5,-46),
  chip: style('hand',  13, -7, 4,1.13, 1.8, 1.7, .2, 11),
  // The long still addresses belong to very different players.
  rory: style('foot',   6, -4, 6,1.19, 4.6,-2.1, .4, 23),
  len:  style('score', -8, -3,-1, .73,-3.7,  0,1.1,-40),
  mo:   style('bed',   -2, -2, 0,1.01,-5.6,  0, .2,-15),
  nell: style('bed',    3, -3, 7, .85, 1.7,-1.7, .9, -8),
  marge:style('score',  6,  8, 5,1.11,-3.6, 2.9,2.1,-13),
  pip:  style('bed',   -5,  6,-2, .71,  .5,-.6,2.2,-55),
  brock:style('score',  8, -3, 0,1.06,-2.1, .4,1.5,-33),
  ida:  style('bed',   -4, -1,-2, .92, 4.1, .3, .3,-21),
  reg:  style('score',  1,  3, 5,1.15,-3.8, 2.1,1.4, -5),
  vera: style('score', -4,  5, 1, .82, 2.2, .3,1.1,-40),
  basil:style('hand',   5, -6, 2,1.16,-4.1, 1.4,2.2,-35),
  ezra: style('dart',   2,  3,-1, .76, 1.6,-1.4,1.7,-48),
  dino: style('bed',    5,  1, 7,1.16, 3.4,-2.6,1.5, 16),
  nora: style('bed',   -5, -5,-1, .72, -.6,-.4, .8,-47),
  eli:  style('bed',    1, -5, 8,1.14, 5.3, 2.3,1.1, 23),
  pearl:style('hand',   3,  5, 1,1.03,-1.3, 1.1,1.9,-22),
  rhea: style('bed',    1,  7,-4,1.17, 7.4,-2.4, .1, 42),
  frank:style('foot',   6,  3, 1, .85, -.5,  .8, .7,-42),
  gus:  style('bed',   -1,  4, 6,1.04, 4.4,-2.1,1.7, 15),
  ada:  style('hand',   4,  7,-1, .79,-4.2, .2, .4,-37),
  raf:  style('bed',   -5, -6, 0,1.07, 2.3,  .5, .6, 26),
  pat:  style('score', 12, -3, 5,1.17,-4.6, .1,1.1,-28),
  stan: style('hand',   8, -7, 3,1.16, 1.3, 1.7, .2, 13),
  ivy:  style('bed',    4,  1,-1, .88,-5.1,-.7,1.2,-16),
  vito: style('score',  3,  5, 8, .97,-3.1,-2.1,1.4, 22),
  flo:  style('foot',   9, -5, 3,1.13,  .7,-.4,1.9,-41),
  tess: style('bed',   -3, -1, 0, .98, 1.7,  .1, .3, -4),
  alf:  style('bed',   -8,  0,-3, .71, 2.8,-.7, .9,-41),
  joy:  style('score', 11, -6, 7,1.16,-4.7, 2.7, .7, 11),
  lex:  style('dart',  -8, -5, 0, .72, -.8,  .4,1.4,-51),
  remy: style('hand',  -2,  4, 5, .86,-2.3,-1.3, .8, -7),
  zap:  style('bed',   -6,  3, 1, .73, 5.3,  .9,1.1,-24),
  big_dave:     style('hand',  1, 3, 5,1.16,-3.1, 1.8,2.1,-21),
  steady_eddie: style('score',-1,-2, 0, .82, -.8, .1, .5,-25),
  nervy_nigel:  style('dart',  4,-3, 2, .92, 2.3,-2.1,1.9,-19),
  treble_hunter:style('score', 3, 4,-2, .95,-1.2, .6,1.6,-31),
  pub_shark:    style('bed',  -4, 5,-2,1.07, 2.2,1.2, .2, 33)
};

export const stanceFor=id=>stance[id]||stance.steady_eddie;

// Bow of the wrist path once the dart has cleared the spare hand.
// Forward, up and out from the throwing shoulder in body coordinates.
// All players meet the spare in the same place as before. The arm draws
// this arc on its way out of the pass, not on the way into it.
const rises={
  riff: [9,11,8],
  sid: [14,18,21],
  ivy: [8,-6,5], nell:[19,14,12], tess:[10,13,6], stan:[26,1,17],
  gus:[20,-5,12], frank:[9,16,5], joy:[21,-7,23], ada:[5,9,7],
  flash:[10,19,6], rhea:[18,14,6], raf:[20,11,20], zap:[12,23,12],
  chip:[23,1,14], kit:[14,4,18], pip:[10,15,8], alf:[8,19,7],
  marge:[19,-3,17], pat:[6,4,9], basil:[21,-7,14], vera:[12,17,8],
  sal:[23,-2,20], eli:[22,6,23], lex:[21,11,5], ida:[6,13,7],
  big_dave:[22,0,18], pub_shark:[8,16,6]
};
export function liftArcFor(id,high){
  if(id!=='remy')return rises[id];
  // The upstairs sweep folds in close to the ribs for a low target.
  const open=smooth((high+.42)/.84);
  return [5+17*open,3+8*open,5+15*open];
}

// The pass crosses one common point. Use the same offer on either side
// of the switch, including an interrupted return. Codify a handover only
// with the number of darts visible in the player's own hands.
export function preparation(id,clock,setup,reset,held,count,read,high,across){
  const p=stanceFor(id);
  const meet=smooth(reset/.94);
  const lift=held?smooth(1-reset):0;
  const open=smooth(setup);
  const first=count===2;
  const last=count===0;
  const taking=first&&!held||!first&&held&&count===1;
  // The first 340 ms of the draw admit a stop or a second measure.
  // The bell vanishes with zero slope well before the final acceleration.
  const draw=held&&clock<-.231?lift*smooth((clock+.604)/.132)*(1-smooth((clock+.424)/.193)):0;
  const set=held&&clock<-.231?lift*(1-smooth((clock+.487)/.208)):0;
  const check=draw*(read?.missed?1:0);
  // A roll between the thumb and fingers is distinct from turning the
  // wrist. Only the seated grip may turn. Both the shaft and the pads
  // are back at neutral by full draw, including on a seek or a replay.
  const seated=held?smooth((.64-reset)/.5):0;
  const pinch=seated*(first?smooth((1-setup)/.67):1);
  const turns=pinch*set;
  const settle=pinch*draw;
  const catchLift=p.offer*meet;
  const weight=p.roll*meet;
  const load=lift*open;
  let tip=0,barrel=0,spread=0;
  let time=p.time*draw;
  let lower=0,fold=0,side=0,roll=0,chin=0,breath=0,liftOff=0,offer=0,lean=0;
  switch(id){
    case 'riff':{
      // Raise the heavy dart in one piece. A short draw behind a
      // quiet hand, then let the shoulder follow the long reach left.
      lower=1.8*load+1.4*set;fold=4.2*set;side=2*set;
      tip=-3*set;chin=-1.2*load;breath=.5*draw;
      // D12 is high across his line. Settle forward after separation
      // on the intended reach, including when the point misses.
      const reach=smooth((-(across||0)-.42)/.54)*smooth(((high||0)-.77)/.55);
      lean=2.08*reach*smooth((clock-.042)/.117)*(1-smooth((clock-.18)/.139));
      break;
    }
    case 'sid':{
      // A high ticket check. Turn the number out, then close the free
      // fingers as the dart comes back. He skips it after a missed out.
      // His eyes change target before the hands part. Waiting for the
      // sweeping forearm to cross a ring can cause a false second look.
      const radius=Math.hypot(read?.x??across??0,read?.y??high??0);
      const double=smooth((radius-1.44)/.17)+1-smooth(radius/.1);
      const quick=read?.retry?double:0;
      const show=set*(1-quick);
      const turn=turns*(1-quick);
      const punch=lift*pulse(clock,-.485,.105)*(1-double);
      side=7*show;lower=.5*show+7*punch+3*set*quick;
      fold=12*show+9*draw*quick+6*punch;
      roll=-11*show+4*quick*set+12*punch;
      tip=6*show-6*quick*set-8*punch;
      barrel=14*turn-7*punch*pinch;spread=.25*turn-.19*punch*pinch;
      chin=-3.2*load+1.4*show-3.8*punch;liftOff=4*load;
      // On his first look at a double he stops at the set. Ease the
      // delay in and out so delivery time only ever moves forwards.
      const age=Math.max(0,clock+.604);
      const pause=age<.09?age:age>.14?.115:.115-(.14-age)**2/.1;
      const wait=lift*pause*(1-smooth((clock+.464)/.233));
      time=time*(1-double)+37*draw*quick-955*wait*(double-quick);
      break;
    }
    case 'sal': // Let the spare palm settle below the flourish.
      side=4*set;fold=-4*draw;liftOff=-7*load;chin=3*set;
      break;
    case 'silk':
      lower=-3*draw;fold=-4*set;chin=4*draw+3*check;break;
    case 'dot':
      if(!first)time*=.43;
      else {chin=-3*load;breath=1.1*draw;}
      break;
    case 'flash': // The elbow comes up first, leaving the wrist loose.
      tip=-9*set;roll=-8*set;spread=.17*turns;
      offer=2.7*smooth(reset/.52)*(1-meet);fold=6*set;
      time+=check*(3-53*smooth((Math.abs(high)-1.10)/.32));break;
    case 'kit':
      liftOff=6*load;side=7*set;roll=9*draw;fold=-4*draw;
      barrel=19*turns-8*settle;spread=.21*turns;break;
    case 'ice':
      lower=-3*set;fold=1.4*draw;breath=-check;break;
    case 'gauge':
      lower=-1.7*set;chin=-1.8*draw;fold=-6*set;break;
    case 'chip':
      // Hold the point high even as the grip goes down to lip level.
      lower=9*set+2*draw;fold=-5*draw;roll=5*set;tip=7*set;
      spread=.17*settle;break;
    case 'rory':
      lower=3*draw;side=4*set;chin=3.5*meet-4*draw;lean=-2*meet;break;
    case 'len':
      lower=-3*set;fold=-4*draw;chin=2.6*set;break;
    case 'mo':
      // Keep the offer nearly level with the idle hand.
      lower=-1*set;fold=-2.8*set;break;
    case 'nell':{
      // Two unequal bids on the opening dart. Lift on the first, only
      // mark the height on the second, then sink into the usual dip.
      const bid=first?set*smooth((1-setup)/.65):0;
      const one=first?set*smooth((.57-setup)/.57)*(1-smooth((clock+.604)/.121)):0;
      const two=first?lift*pulse(clock,-.423,.105):0;
      lower=4*draw-5.8*one+1.8*two;
      fold=10*bid-22*one-12*two-3*set;
      tip=4*one-3*two;chin=-2.5*one;spread=.15*turns;break;
    }
    case 'marge':
      lean=-2.4*meet;side=5*set;lower=6*draw;
      if(last)fold=-5*draw;
      break;
    case 'pip':
      if(first){breath=1.4*draw;lower=-3.5*set;chin=-1.8*draw;}
      else time*=.35;
      break;
    case 'brock':
      lower=6*set;lean=1.7*draw;chin=-2*draw;break;
    case 'ida':
      lower=-3*set;roll=6*check;spread=.28*check*pinch;break;
    case 'reg':
      liftOff=-4*load;chin=-3.5*check;side=4*set;break;
    case 'vera':
      lower=4.5*draw;fold=-4*set;roll=-4*draw;break;
    case 'basil':
      lower=4*set;fold=-4*draw;chin=-2.7*meet;
      time=first?time:time*.44-27*check;break;
    case 'ezra':{
      const centre=last?1-smooth((Math.hypot(high,across)-.16)/.32):0;
      liftOff=8*set*centre;chin=-3*set*centre;time-=9*draw*centre;
      fold=-2*draw;break;
    }
    case 'dino':
      offer=(taking?2.2:-2.2)*meet;side=5*set;lean=1.5*draw;break;
    case 'nora':
      // Catch the dart long in front then set the elbow a notch lower.
      lower=(last?6.3:3.7)*draw;fold=-5*set-2*check;roll=-3*set;break;
    case 'eli':
      lower=4*set+3*check;fold=-2*set;time-=45*check;side=6*draw;break;
    case 'pearl':
      lower=-3*draw;fold=4.1*set;chin=-4.5*check;roll=3*draw;break;
    case 'rhea':
      lean=2*load+1.2*meet-1.8*check;fold=4*set;chin=3*check;breath=-check;
      offer=3.5*smooth(reset/.45)*(1-meet);break;
    case 'frank':
      // Thumb-led turn on the lift. Close the wrist while the dart
      // hangs at eye height, then ease the pads back onto the rings.
      lower=-6.1*set;fold=10*set-3*draw;chin=-3.1*open;
      roll=-8*set;tip=9*set;barrel=16*turns;spread=-.17*turns;break;
    case 'gus':{
      // One long low lift, then a compact check with the dart retained.
      // The middle dart runs straight through unless the last went astray.
      const amount=first?1:last?.75:(read?.missed ? .88 : 0);
      const push=lift*pulse(clock,-.43,.133)*amount;
      lower=4.3*set-3*push;breath=1.2*draw;lean=1.6*draw;side=4*set;
      fold=9*set+11*draw-32*push;tip=7*set-4*push;roll=7*push;
      spread=.13*turns;break;
    }
    case 'ada':
      lower=-4*set;liftOff=4.8*load;fold=-3*draw;tip=12*set;roll=7*set;break;
    case 'raf':
      chin=-4.5*set+3.6*draw;fold=-5*set;side=7*set;tip=-6*set;break;
    case 'pat':
      lower=5.5*set;fold=-3.1*set;chin=1.3*draw;break;
    case 'stan':
      // Float through the same broad curve each time. The fingers
      // close on the low part of it, then open as the wrist rises.
      lower=8*set;side=7*set;fold=3*set;chin=-2*load;
      roll=-10*set;tip=-6*set;spread=.22*settle-.15*turns;break;
    case 'ivy':{
      // Fit the first piece. Hinge in as the elbow comes up, square the
      // dart in front of her, then leave the actual draw to the stroke.
      const square=first?set*smooth((.89-setup)/.75)*(1-smooth((clock+.593)/.129)):0;
      const tap=first?set*pulse(clock,-.465,.122):0;
      fold=6*set+18*square-12*tap;
      lower=3*square+3.3*tap;roll=2*square-6*tap;
      tip=-5*square+5*tap;spread=-.15*turns;break;
    }
    case 'vito':
      side=6*set;fold=2*draw;liftOff=-4*set;chin=3.1*draw;break;
    case 'flo':
      lower=4.5*set;fold=-5.6*draw;lean=-1.5*meet;break;
    case 'tess':{
      // Same high pickup all three times. Only the third dart gets a
      // short rehearsal. The head stays steady even when she switches.
      const gather=last?lift*smooth((clock+.604)/.08)*(1-smooth((clock+.524)/.094)):0;
      const mark=last?lift*pulse(clock,-.457,.133):0;
      lower=-1.2*set-2*mark;fold=-1.2*draw+(last?8*set:0)+4*gather-18*mark;
      roll=5*mark;chin=-2*draw;spread=.15*mark*pinch;break;
    }
    case 'alf':
      lower=-5*set+7.4*check;side=check*5;roll=4.3*set;
      barrel=-13*settle;spread=-.22*settle;break;
    case 'joy':
      lower=8*set;side=8*set;lean=2.4*meet;chin=-3*draw;
      barrel=17*settle;roll=-6*set;tip=6*draw;break;
    case 'lex':
      lower=-3*set;fold=-5*set;
      if(last)time-=10*draw;else time*=.53;
      break;
    case 'remy':{
      const upstairs=smooth((high+.42)/.84);
      side=(10*upstairs-1)*set;
      fold=(12-17*upstairs)*set;
      lower=(7-10*upstairs)*set;
      roll=(10*upstairs-6)*set;tip=(5-9*upstairs)*draw;break;
    }
    case 'zap':
      lower=5*draw-7*set;chin=-2.8*draw;fold=-2.7*set;
      tip=10*set-5*draw;spread=.22*turns;break;
    case 'big_dave':
      lower=5*set;lean=-1.4*meet;fold=-4*draw;side=3.7*draw;break;
    case 'steady_eddie':
      lower=-2*set;chin=-1*meet;break;
    case 'nervy_nigel':{
      const fidget=draw*Math.sin((clock+.604)*46);
      roll=4*fidget;lower=2.8*draw;chin=-.9*fidget;break;
    }
    case 'treble_hunter':
      fold=-4*set;side=-1.6*set;chin=3*draw;break;
    case 'pub_shark':
      lower=-2.5*draw;chin=-2*draw;fold=4.3*set;break;
  }
  return {time:clock+time*.001,lower,fold,side,roll,tip,barrel,spread,lean,chin,breath,
    offer:liftOff+offer+catchLift,weight};
}
