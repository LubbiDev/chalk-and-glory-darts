import {readPad,padDirection,stickSector,stickThrow} from '../game/pad-input.mjs?v=183';
import {createPadNav,padBoardFor} from './pad-nav.mjs?v=183';

// Buttons are edge-triggered. A held button, a lost connection or a
// menu transition cannot carry a throw into the next dart. The host owns
// the actual throw, physics and score. This module only reads intent.
export function createPadControls(host){
  const nav=createPadNav();
  let active=false,index=null,probeAt=0,scanUntil=0,alive=false,previous=[],locked=false;
  let last=null,repeat=0,sector=null,draw=null,lastTime=0;
  const neutral=new Set(),rest=new Set();
  const reset=()=>{
    if(draw)host.lower();
    draw=last=sector=null;
    previous=[];
    locked=true;
    nav.clear();
  };
  function leave(){
    reset();
    if(index!==null)rest.add(index);
    index=null;
    neutral.clear();
    if(active){active=false;host.change(false);}
  }
  function forget(){
    leave();alive=false;probeAt=0;
    host.meter(null);
  }
  window.addEventListener('blur',forget);
  // A connection notice can precede the first readable sample. Watch
  // the next second for neutral instead of missing it while throttled.
  // Never treat reconnecting with a button down as a fresh press.
  window.addEventListener('gamepadconnected',()=>{probeAt=0;scanUntil=null;});
  window.addEventListener('gamepaddisconnected',e=>{
    neutral.delete(e.gamepad.index);
    if(index===e.gamepad.index)forget();
  });
  window.addEventListener('pointerdown',()=>{if(active)leave();},{capture:true,passive:true});
  window.addEventListener('keydown',e=>{if(active&&e.isTrusted)leave();},{capture:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)forget();});
  function pick(now){
    if(!alive&&now<probeAt)return;
    if(scanUntil===null)scanUntil=now+1000;
    probeAt=now<scanUntil?0:now+1000;
    let pads;
    try{pads=navigator.getGamepads?.();}
    catch{/* Permissions Policy can block the API in an embedded game. */}
    if(!pads){if(alive)forget();return;}
    alive=false;
    let monitor=null;
    for(let i=0;i<pads.length;i++){
      if(index!==null&&index!==i)continue;
      const sample=readPad(pads[i]);
      if(!sample)continue;
      alive=true;
      if(!monitor)monitor=sample;
      if(sample.idle){neutral.add(i);rest.delete(i);}
      if(rest.has(i))continue;
      if(index===null&&!sample.idle&&(sample.buttons.includes(true)||
        Math.max(Math.hypot(sample.x,sample.y),Math.hypot(sample.rx,sample.ry))>.61)){
        if(!host.available()){rest.add(i);continue;}
        index=i;active=true;
        // Browsers may first expose a controller halfway through a press.
        // Arm only after observing neutral on this device.
        locked=!neutral.has(i);
        host.change(true);
      }
      if(index===i)return sample;
    }
    if(index!==null)forget();
    else host.meter(monitor);
  }
  function frame(now){
    if(document.hidden||!document.hasFocus()){
      if(active)forget();
      return;
    }
    const input=pick(now);
    if(!input)return;
    host.meter(input);
    if(locked){
      if(input.idle||locked==='delivery'&&!input.buttons.includes(true)&&Math.hypot(input.rx,input.ry)<.30){
        previous=[];locked=false;
      }
      return;
    }
    const {x,y,rx,ry,buttons:b}=input;
    const before=previous;
    previous=b;
    const pressed=n=>b[n]&&!before[n];
    const gap=now-lastTime;
    lastTime=now;
    if(!draw&&input.idle){last=sector=null;return;}
    const top=nav.foreground();
    if(draw){
      if(top||!host.owns(draw.token)||pressed(1)||pressed(9)||gap>240){
        reset();
        if(!top&&pressed(9))host.pause();
        return;
      }
      if(draw.stick){
        const next=stickThrow(draw.stick,rx,ry,now);
        if(!next||next.cancel){reset();return;}
        draw.stick=next;
        host.stroke(next);
        if(next.release){draw=null;locked='delivery';}
      }else if(!b[0]){
        draw=null;
        host.lift(now);
        locked='delivery';
      }else host.trim(b[14]?-1:b[15]?1:0,now);
      return;
    }
    const board=top&&padBoardFor(top);
    const direction=padDirection(input,!!top&&!board);
    const edge=direction!==last;
    const pulse=direction&&(edge||now>=repeat);
    if(pulse)repeat=now+(edge?385:148);
    last=direction;
    if(pressed(3)&&(!top||top.id==='foyer'||top.id==='drawer-backdrop')){
      host.guide();locked=true;return;
    }
    if(board){
      nav.clear();
      const next=stickSector(x,y,sector);
      const aim=pulse?direction:next!==sector?next:null;
      sector=next;
      if(pressed(1))nav.act('back');
      else if(pressed(2))board('help');
      else if(pressed(3))board('switch');
      else if(pressed(4)||pressed(5))board(pressed(4)?'previous':'next');
      else if(aim!==null)board('aim',aim);
      else if(pressed(0))board('play');
      if(top!==nav.foreground()){locked=true;last=sector=null;}
      return;
    }
    if(top){
      sector=null;
      if(pressed(9)&&top.id==='watch-desk')host.pause();
      else if(pressed(1)||pressed(9)&&top.id==='drawer-backdrop')nav.act('back');
      else if(pressed(0))nav.act('accept');
      else if(pulse)nav.act(direction);
      if(top!==nav.foreground()){locked=true;last=null;}
      return;
    }
    nav.clear();
    if(pressed(9)){host.pause();locked=true;return;}
    if(pressed(1)){host.back();locked=true;return;}
    if(!host.ready())return;
    host.claim();
    if(pressed(4)||pressed(5)){host.move(pressed(4)?-1:1);return;}
    if(pressed(2)){host.breathe();return;}
    if(pressed(6)||pressed(7)){host.style(pressed(6)?-1:1);return;}
    const next=stickSector(x,y,sector);
    if(pulse){host.aim(direction);sector=next;return;}
    if(next!==sector){
      sector=next;
      if(sector!==null){host.aim(sector);return;}
    }
    if(pressed(0)){
      if(!host.armed()){host.aim(null);return;}
      const token=host.hold(now);
      if(token)draw={token};
      return;
    }
    if(!host.armed())return;
    const stick=stickThrow(null,rx,ry,now);
    if(stick&&!stick.cancel){
      const token=host.stroke(stick);
      if(token)draw={token,stick};
    }
  }
  return {frame,leave,interrupt(){if(active)reset();},get active(){return active;}};
}
