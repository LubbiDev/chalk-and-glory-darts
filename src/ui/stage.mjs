// The side camera uses articulated original profiles. Elbow, wrist, hand
// and release all follow the simulation clock of the actual opposing dart.
import {rivalKit} from '../game/rival-kit.mjs?v=183';
import {actionFor} from '../game/actions.mjs?v=183';
import {throwCycle,boardSpot} from '../game/throw-cycle.mjs?v=183';
import {visitingCast} from '../game/visitors.mjs?v=183';
const cast={
  ...visitingCast,
  sal:['#faad70','#ffcf65','#a15217','#fceac2','crown',-122,1,.62,'Royal wave'],
  silk:['#c37448','#0f795e','#701d38','#18182a','curl',-106,2,.45,'Velvet touch'],
  dot:['#9e5c48','#138e88','#0b3540','#ece4cc','clock',-114,0,.88,'Pendulum'],
  flash:['#ffb375','#ec3a24','#65212b','#ed541d','bolt',-100,7,.245,'Quick draw'],
  kit:['#e9a16c','#009d9d','#8d1e82','#08eee4','plume',-129,4,.43,'Colour switch'],
  ice:['#995343','#2288f5','#151863','#111b2e','ice',-105,0,.50,'Ice cool'],
  gauge:['#e9a578','#ece6ca','#213760','#ce642a','level',-117,0,.40,'Plumb line'],
  chip:['#ffae76','#ffbd2e','#af2823','#251623','hat',-112,4,.31,'Double quick'],
  big_dave:['#e39867','#e9dfba','#103550','#60362a','cap',-120,3,.54,'Pub rhythm'],
  steady_eddie:['#f4b57a','#7aa291','#334553','#c78133','glasses',-108,1,.48,'Metronome'],
  nervy_nigel:['#e8a674','#fb972d','#722829','#87401d','nervous',-118,4,.42,'Quick flick'],
  treble_hunter:['#ce8055','#068454','#0e382b','#c8baa6','beard',-115,2,.38,'Cover shot'],
  pub_shark:['#efaa72','#cb1438','#2e183e','#191724','tail',-110,0,.335,'Razor sharp']
};
export const tempo=rv=>cast[rv.id]?.[7]||.45;
// Side-on cut of the same equipment when a second WebGL context isn't
// available. Assemble it once per change of kit, never on a motion tick.
function profileDart(kit){
  if(!kit)return '';
  const polygon=(points,colour)=>`<polygon points="${points.join(' ')}" fill="${colour}"/>`;
  const metal=['point','barrel','stem'].map(key=>{
    const {profile,colour,bands}=kit[key];
    const shape=polygon([...profile,...profile.slice().reverse().map(([x,r])=>[x,-r])],colour);
    const rings=bands.map(([a,b,ink])=>`<rect x="${a}" y="-2" width="${b-a}" height="4" fill="${ink}"/>`).join('');
    return `<clipPath id="match-${key}">${shape}</clipPath>${shape}<g clip-path="url(#match-${key})">${rings}</g>`;
  }).join('');
  const {outline,colour,art}=kit.flight;
  const wing=polygon(outline,colour);
  const ink=art.map(layer=>polygon(layer.points,layer.colour)).join('');
  const ys=art.flatMap(layer=>layer.points.map(p=>p[1]));
  // Like the physical vane, the reverse carries the drawing upright.
  const reverse=`<g transform="translate(0 ${Math.min(...ys)+Math.max(...ys)}) scale(1 -1)">${ink}</g>`;
  return `${metal}${wing}${ink}<g transform="scale(1 -1)">${wing}
    <clipPath id="match-wing">${wing}</clipPath><g clip-path="url(#match-wing)">${reverse}</g></g>`;
}

function profile(rv){
  const [skin,shirt,shade,hair,style,,,,title]=cast[rv.id];
  const moustache=rv.guest?rv.outfit.details.includes('tash'):style==='level'||style==='curl';
  const glasses=rv.guest?rv.outfit.details.includes('specs'):['clock','level','glasses'].includes(style);
  const cap={
    crown:'<circle cx="70" cy="63" r="30"/><path fill="#ffcf54" d="M66 44 57 9 79 25 92 1 101 25 119 13 113 42Z"/><path fill="white" d="m86 30 6-10 6 10-6 9Z"/>',
    clock:'<circle cx="59" cy="46" r="24"/><path d="M61 50q-31 33-8 97L39 161Q21 93 61 50"/>',
    cap:'<path fill="#624735" d="M45 70q-9-54 61-43l53 33-39 0Z"/><path stroke="#d49458" fill="none" d="M54 55q54-28 67-2"/>',
    plume:'<path fill="#fa2e90" d="M47 64Q6 51 34 9q-4 42 42 30L118 6Q164 1 129 45Z"/><path d="M61 51Q29 32 67 5Q52 36 90 18T135 4L115 47Z"/>',
    bolt:'<path d="M61 86 26 71 41 67 4 42 51 49 24 24 62 38Q154 -21 126 54L87 61Z"/>',
    ice:'<circle cx="55" cy="49" r="26"/><circle cx="94" cy="33" r="24"/><path stroke="#70ecff" stroke-width="6" d="M71 37 61 62"/>',
    hat:'<path fill="#fff5df" d="M53 53 43 18 117 12 134 46 97 41Z"/><path stroke="#d52824" stroke-width="6" d="M52 41 128 30"/>',
    beard:'<path d="M50 62Q36 36 74 26Q109 40 122 19Q126 47 91 52Z"/><path d="M78 85Q96 99 112 97Q129 84 136 101L111 100Q135 118 126 132Q78 125 78 85Z"/>',
    tail:'<path d="M62 63Q12 60 30 122l-21 14Q54 149 58 88Z"/>'
  };
  return `<svg viewBox="0 0 360 245" role="presentation" xmlns="http://www.w3.org/2000/svg">
    <defs>
     <linearGradient id="shirt"><stop stop-color="${shade}"/><stop offset=".76" stop-color="${shirt}"/></linearGradient>
     <linearGradient id="flesh" x2="0" y2="100%"><stop stop-color="${skin}"/><stop offset="1" stop-color="#8b442f"/></linearGradient>
     <pattern id="cam-stripes" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="4" height="12" fill="#ffffff1c"/></pattern>
    </defs>
    <path d="M35 22H302L220 238H-31Z" fill="url(#cam-stripes)"/>
    <g id="stance" stroke="#121721" stroke-width="2.5" stroke-linejoin="round">
      <path d="M64 86 57 138 124 162 110 94Z" fill="${skin}"/>
      <path d="M94 131 153 172 178 245H-7L20 158Q22 140 61 124Z" fill="url(#shirt)"/>
      <path d="M22 158 99 241H61L12 189Z M116 146 145 155 167 197 141 188Z" fill="${shade}"/>
      <path d="M58 116 115 137 98 169 40 133Z" fill="${shirt}"/>
      <path d="M22 161 103 241M16 181 70 241" stroke="#fff7bc" stroke-width="3"/>
      <path d="M40 134 82 163 103 212 81 179 41 147Z" fill="#0e152f66" stroke="none"/>
      <path d="M4 220 48 223 28 206 76 224 38 180 18 163Z" stroke="none" fill="#08133055"/>
      <path d="M23 157 36 143M52 123 94 140" fill="none" stroke="#fff2c6" stroke-width="2"/>
      <g id="chin">
        <path d="M56 66Q63 27 107 40 128 44 127 75L141 90 131 94 130 102 126 104 127 115Q120 129 96 116L76 104 63 90Z" fill="${skin}"/>
        <path d="M87 91Q83 108 124 116L111 119 84 112 72 90" fill="#692c265e" stroke="none"/>
        <g fill="${hair}"><path d="M59 102Q33 67 57 43C78 17 123 34 129 52L86 60 89 81 78 76 71 93Z"/>${cap[style]||''}</g>
        <path d="M74 76Q61 64 61 79Q63 92 76 91" fill="${skin}"/>
        <path d="m104 73 19 3" stroke="${hair}" stroke-width="6"/>
        <path d="m110 80 11-1-5 4Z" fill="white" stroke-width="1.1"/>
        <circle cx="118" cy="80" r="2" fill="#1a1521" stroke="none"/>
        <path d="m117 101q4 4 13 1" fill="none"/>
        <path d="M86 61 125 53 126 63 116 60 92 72 98 82 88 99 116 117 94 111 78 99Z" fill="#40192d57" stroke="none"/>
        <path d="m125 68 2 9 12 12-8 1M124 109l1 5-7 4" stroke="#fff9c2" stroke-width="2" fill="none"/>
        <path d="M89 83 105 88 99 95 91 98ZM86 56 104 47 76 51 104 37 62 47Z" stroke="none" fill="#fff7b83b"/>
        ${moustache?`<path fill="${hair}" d="M106 93q14 6 21-2 12 10 23-3-6 22-24 12-20 10-29-8Z"/>`:''}
        ${glasses?'<g fill="#3ac9ff38" stroke="#fbd57e"><circle cx="118" cy="82" r="12"/><path d="m106 81-33-5"/></g>':''}
      </g>
      <g id="arm">
        <path d="M139 151 210 144Q234 156 212 177L143 189Z" fill="url(#flesh)"/>
        <path d="M86 181Q83 139 134 139L177 141 170 193 121 212Z" fill="url(#shirt)"/>
        <path d="M87 182 118 157 103 182 135 164 112 191 163 177 117 208Z" fill="#04132b54" stroke="none"/>
        <path d="M95 152 114 143 154 141" fill="none" stroke="#fff3c8" stroke-width="2"/>
        <path d="M148 143 171 143 164 195 141 201Z" fill="${shade}"/><path d="M157 144 150 195" stroke="#fff0ac" stroke-width="4"/>
        <g id="forearm">
          <path d="M209 143Q239 132 267 146L293 150 294 168Q245 176 206 177Q192 170 198 154Z" fill="url(#flesh)"/>
          <path d="M197 158 212 169 235 171 271 164 268 171 212 176Z" fill="#411e2b6b" stroke="none"/>
          <path d="M212 146Q223 139 261 148" fill="none" stroke="#ffe9a9" stroke-width="3"/>
          <path d="M272 146 271 171 281 169 281 148Z" fill="${shade}"/>
          <g id="wrist">
            <g id="ready">
              <path d="M283 151 300 141 314 119Q323 114 325 127L324 149 310 171 282 167Z" fill="${skin}"/>
              <g id="match-dart" transform="translate(318 127) scale(1.75 -1.75)" stroke="none"></g>
              <path d="M300 150 309 128Q319 117 317 135L313 143 323 136 333 146 312 164" fill="${skin}"/>
            </g>
            <path id="extension" d="M283 151 314 145 353 153 350 158 327 156 346 166 342 169 322 163 334 174 329 177 303 166 283 167Z" fill="${skin}"/>
          </g>
        </g>
      </g>
    </g>
  </svg><footer><b>${rv.short}</b><span>${title}</span></footer>`;
}

const smooth=t=>{t=Math.max(0,Math.min(t,1));return t*t*(3-2*t);};
export function createStage(audio,reduce,playerCamera) {
  const cam=document.getElementById('stage-cam');
  const walls=document.getElementById('match-wall');
  let feed,seen=false,arrival=null,result=null,preview=null;
  function atVenue(host,rv){
    feed.select(host,rv,cast[rv.id],document.body.dataset.venueMood,document.body.dataset.ground);
  }
  const screen=document.getElementById('leg-reaction');
  const banner=document.getElementById('levelup-banner');
  async function film(host,rv,second){
    if(!cast[rv.id]||feed===null)return;
    preview=host;
    feed??=playerCamera();
    if(!second){
      await feed.select(host,rv,cast[rv.id],'ally_pally','palace');
      if(preview===host)return feed;
      return;
    }
    const select=bot=>feed.select(host,bot,cast[bot.id],'ally_pally','palace',true);
    await feed.select(host,second,cast[second.id],'ally_pally','palace');
    if(preview!==host||!host.isConnected)return;
    await select(rv);
    if(preview!==host)return;
    if(!host.isConnected){feed.releaseSpare();return;}
    let current=rv.id;
    return {
      get left(){return feed.left;},get stride(){return feed.stride;},
      scout:feed.scout,
      cut(bot){if(current!==bot.id){current=bot.id;select(bot);}},
      release(){if(preview===host)feed.releaseSpare();}
    };
  }
  // A menu feature uses the walk-on lens while the match camera is
  // idle. Its caller checks ownership after the asynchronous face load.
  async function portrait(host,rv,arena) {
    // Cancelling a walk-on returns to a paused foyer. There may be
    // no match frame to retire the previous arrival before this request.
    if(arrival&&!arrival.host.closest('dialog[open]')){arrival=null;seen=false;}
    if(!cast[rv.id]||feed===null||arrival||seen||preview?.isConnected)return;
    feed??=playerCamera();
    if(await feed.select(host,rv,cast[rv.id],arena?'ally_pally':'boozer')===false)return;
    return data=>{if(host.querySelector('canvas:not(.unavailable)'))feed?.walk(data);};
  }
  function finish(opts){
    result=null;
    if(!screen||banner.dataset.style!=='match')return;
    const rv=opts.visitNumber?{...opts.rival,visitNumber:opts.visitNumber}:opts.rival;
    screen.querySelector('img').src=rv.portrait;
    screen.querySelector('b').textContent=rv.name.replaceAll('"','');
    const rivalWon=opts.teamMate||!opts.won;
    if(opts.teamMate)screen.querySelector('b').textContent+=' · Your teammate';
    const text=opts.quote||(rivalWon?rv.victory:rv.beaten);
    screen.querySelector('span').textContent=text?'“'+text+'”':'';
    screen.classList.remove('filmed');
    if(!cast[rv.id])return;
    result={rv,rivalWon,spares:opts.spares||0,encore:!!opts.encore,big:!!(opts.complete||opts.headline),first:0,last:0};
  }
  function resultFrame(now) {
    if(!result||!screen||!banner.classList.contains('show')||reduce.matches||feed===null)return false;
    const {rv,rivalWon,big,spares,encore}=result;
    if(!screen.offsetWidth||screen.offsetHeight<105)return false;
    const aspect=screen.offsetWidth/screen.offsetHeight;
    try{
      feed??=playerCamera();
      // The one side camera may have been borrowed by the dart case
      // or a walk-on. Reacquire it without replaying the leg.
      if(!result.first||!screen.querySelector('canvas')){
        atVenue(screen,rv);
        result.last=0;
      }
      if(!result.first)result.first=now;
      const seconds=Math.max(0,(now-result.first)/1000);
      if(result.aspect!==aspect||!result.last||now-result.last>(seconds<2.9?22:63)){
        feed.result({seconds,rivalWon,big,aspect,spares,encore});
        result.aspect=aspect;
        result.last=now;
        screen.classList.add('filmed');
      }
      return true;
    }catch{
      screen.classList.remove('filmed');
      result=null;
      return false;
    }
  }
  function entrance(host,rv){
    if(!host||!cast[rv.id])return;
    screen?.classList.remove('filmed');
    const caption=host.querySelector('figcaption');
    caption.querySelector('b').textContent=rv.short;
    caption.querySelector('span').textContent=cast[rv.id][8];
    host.style.setProperty('--ink',rv.colour||'#ffd483');
    arrival=null;
    if(reduce.matches||feed===null){host.classList.add('poster');return;}
    try{
      feed??=playerCamera();
      atVenue(host,rv);
      arrival={host,start:performance.now(),last:-1e4};
      walkFrame(arrival.start);
      // Account for the first shader compile before timing the footsteps.
      arrival.start=performance.now();
      audio.playEntrance?.(rv.id,tempo(rv),feed.stride);
    }catch{
      host.classList.add('poster');
      feed=null;arrival=null;
    }
  }
  function walkFrame(now){
    if(!arrival)return false;
    const {host,start,last}=arrival;
    if(!host.closest('dialog[open]')){audio.stopEntrance?.();arrival=null;return false;}
    const t=(now-start)/1000,aspect=host.offsetWidth/Math.max(1,host.offsetHeight);
    if(reduce.matches){
      audio.stopEntrance?.();
      if(!host.classList.contains('poster'))host.classList.add('poster');
      arrival=null;return false;
    }
    if(arrival.aspect!==aspect || !reduce.matches&&now-last>(t<4?14:47)){
      const wide=feed.walk({t,reduced:reduce.matches,aspect,approach:true});
      host.classList.toggle('approaching',!!wide);
      arrival.aspect=aspect;arrival.last=now;
      host.classList.add('filmed');
    }
    return true;
  }
  let who=null,drawnKit=null,parts,visit,throws=[],rhythm,response=0,expression=null,decision=0,landedAt=0;
  let televised=false,still=null;
  function start(ch,rv,darts) {
    arrival=null;visit=ch;throws=darts;response=decision=0;expression=null;
    // Hold the first address throughout reduced motion, otherwise the
    // next target can turn the player before the current dart lands.
    still=[{sight:darts[0]?.sight,t:-.5,lead:1}];
    if(who!==rv.id){
      cam.innerHTML=profile(rv)+'<div class="house-depth"></div><div class="crowd-light"></div>';
      parts=['stance','chin','arm','forearm','wrist','ready','extension'].map(id=>cam.querySelector('#'+id));
      who=rv.id;rhythm=actionFor(who);
    }
    // Retain the vector rig when the device has no second GL context.
    if(feed!==null)try{
      feed??=playerCamera();
      atVenue(cam,rv);
    }catch{feed=null;}
    cam.dataset.house=document.body.dataset.venueMood||'boozer';
    cam.style.setProperty('--ink',rv.colour||'#ffd483');
    const kit=rivalKit(rv.id,rv.visitNumber);
    if(kit!==drawnKit){
      cam.querySelector('#match-dart').innerHTML=profileDart(kit);
      drawnKit=kit;
    }
  }
  const prompt=document.querySelector('.prompt-plate');
  const brand=document.getElementById('brand-plate');
  let booth=null;
  function frameBoard(on){
    const source=on&&feed&&cam.querySelector('.player-camera');
    const side=source?(feed.left?'left':'right'):'';
    if(document.body.dataset.booth!==side){
      if(side)document.body.dataset.booth=side;
      else if(document.body.dataset.booth)delete document.body.dataset.booth;
    }
    if(!side){booth=null;return;}
    const w=window.innerWidth,h=window.innerHeight;
    const top=(w/h>=1.18?brand:prompt).getBoundingClientRect().bottom;
    const compact=w/h>=1.18&&h<=540;
    if(booth&&booth.w===w&&booth.h===h&&booth.top===top&&booth.side===side)return;
    let x,y,diameter;
    if(w/h>=1.18){
      const header=Math.max(top+6,h*.105);
      const foot=compact?Math.max(43,h*.118):Math.max(58,h*.103);
      x=(side==='left'?.714:.286)*w;
      y=header+(h-foot-header)/2;
      diameter=Math.max(80,Math.min(w*.52,(h-header-foot)*.957));
      cam.style.removeProperty('--booth-height');
    }else{
      const header=Math.max(80,top+5);
      const foot=Math.min(.4*h,Math.max(.28*h,(h-header)-w*.95));
      diameter=Math.min(w*.955,(h-header-foot)*.977);
      x=w*.5;
      y=header+(h-header-foot)/2;
      cam.style.setProperty('--booth-height',Math.round(foot)+'px');
    }
    walls.style.setProperty('--focus',x+'px');
    walls.style.setProperty('--frame',diameter+'px');
    const stacked=w/h<1.18;
    // On a short landscape or a stacked tablet the score or instruction
    // strip sits below the arm. Phones have room beside it instead.
    booth={w,h,top,side,x,y,diameter,stacked,compact:compact||stacked&&w>560,
      aspect:source.clientWidth/Math.max(1,source.clientHeight)};
  }
  function animateThrow(){
    if(!visit?.onOche||!throws.length)return;
    const [stance,chin,arm,fore,wrist,ready,release]=parts;
    const [,,,,,draw,lean,gap]=cast[who];
    const now=performance.now(),age=Math.max(0,(now-landedAt)/1000);
    const count=visit.onOche.length;
    const live=reduce.matches?null:{count,age};
    const cycle=throwCycle(live?throws:still,draw,lean,gap,rhythm.type==='check',reduce.matches,live);
    if(!cycle)return;
    const {t,follow,pull,collect,held,waiting,elapsed,snap}=cycle;
    // Wait for two actual scores before the look-away. The planned throw
    // list contains no result that is safe to show before board contact.
    const pair=visit.onOche[1]==='T20'&&visit.onOche[0]==='T20';
    // The dart stops ticking once it settles. Bring Vito back from
    // the crowd on the player's recovery clock, after a short hold.
    const showboat=who==='vito'&&pair&&!cycle.spares?
      .8*smooth((t-.043)/.327)*(1-smooth((waiting-.37)/.39)):0;
    // Come in close only once the third dart has left the spare hand.
    const tight=televised&&live&&!cycle.spares&&cycle.fetch<.32&&(pair||booth?.lens==='finish');
    let read=null;
    if(live&&count&&(t<0||waiting)){
      const last=throws[count-1],next=t<0?throws[count].sight:null;
      const code=visit.onOche[count-1],mark=last.sight;
      const missed=code!==mark.code;
      // After an inside miss the eyes find the point, then the new double.
      const result=!televised||visit.countAway?0:decision;
      const seconds=next?Math.max(0,elapsed-last.duration):age;
      const point=last.end;
      const spot=missed?smooth((seconds-.052)/.07):0;
      const switchTo=next?smooth((seconds-.154)/.097):0;
      const look=axis=>{
        const hit=mark[axis]+(point[axis]-mark[axis])*spot;
        return next?hit+(next[axis]-hit)*switchTo:hit;
      };
      // A cover shot or an inside miss earns a second angle. Leave
      // rapid retries uninterrupted, and cut back before extension.
      const retry=missed&&(mark.code[0]==='D'||mark.code==='BULL');
      const recover=televised&&next&&cycle.held&&cycle.fetch<.6&&seconds-t>.93&&t<-.146&&
        (retry||mark.y*next.y<-.36||missed&&Math.hypot(mark.x-next.x,mark.y-next.y)>.72);
      // Sid can have a single between two attempts. Keep the quicker
      // second look through that repair, ignoring opening doubles.
      const another=who==='sid'?
        last.finishTry||count===2&&throws[0].finishTry:retry;
      read={result,missed,retry:!!another,recover,seconds,x:look('x'),y:look('y')};
    }
    const withheld=live&&waiting&&visit.countAway;
    const tilt=reduce.matches||withheld?0:live?response*.36*smooth((age-.09)/.22):response*smooth((t-.23)/.2);
    const a=cycle.a-tilt*20;
    const shoulder=cycle.shoulder-tilt*26-14*smooth(cycle.setup);
    const angle=-(lean+1)*.33-tilt*7;
    stance.setAttribute('transform',`rotate(${angle} 92 235)`);
    chin.setAttribute('transform',`rotate(${-tilt*13+lean*pull*.8} 80 108)`);
    arm.setAttribute('transform',`rotate(${shoulder} 112 163)`);
    fore.setAttribute('transform',`rotate(${a} 210 160)`);
    wrist.setAttribute('transform',`rotate(${-a-shoulder-6+follow*22} 287 160)`);
    feed?.pose({angle,lean,outgoing:cycle.outgoing,across:cycle.across,high:cycle.high,showboat,pull,tilt,follow,a,shoulder,held,reset:cycle.fetch,motion:cycle.motion,setup:cycle.setup,aspect:booth?.aspect,
      waiting,elapsed,snap,spares:cycle.spares,now,reduced:reduce.matches,
      lens:tight?'last':televised&&booth?.lens,stacked:booth?.stacked,compact:booth?.compact,
      expression:!read||withheld?null:expression,age,read});
    ready.style.display=held?'':'none';release.style.display=held?'none':'';
    cam.querySelector('#match-dart').style.display=tilt>.4?'none':'';
  }
  function impact(power,reaction=0,face=reaction,called=0){
    response=reaction;
    decision=called;
    expression=face<0?'miss':face>0?'hit':null;
    landedAt=performance.now();
    if(power>0) audio.playStands(power);
    // Let the light pass through the audience on a big moment. Keep it
    // behind the player, clear of the board and completely still in quiet mode.
    if(power<.28||reduce.matches)return;
    // Only a public maximum or checkout brings people to their feet.
    if(power>=1&&!cam.hidden&&!visit?.countAway)cam.dataset.applause=landedAt;
    const light=(!cam.hidden?cam:walls).querySelector('.crowd-light');
    if(!light?.animate)return;
    light.getAnimations().forEach(a=>a.cancel());
    light.animate([{opacity:0},{opacity:Math.min(.8,power*.76),offset:.24},{opacity:0}],
      {duration:power>=1?1580:890,easing:'ease-out'});
  }
  function frame(now,state,enabled){
    if(preview?.isConnected)return;
    preview=null;
    const ch=state.challenge;
    const live=enabled && ch?.kind==='match501' && !state.ghostMode && !state.tutorialActive && !state.clinicActive;
    const on=live && visit===ch && ch.onOche && !['mark_rival','oche_prep'].includes(ch.phase) && !state.match501.finished;
    const results=live&&state.match501.finished&&banner?.classList.contains('show');
    seen=!!on||walkFrame(now)||(results&&resultFrame(now));cam.hidden=!on;
    frameBoard(on);
    televised=false;
    if(booth){
      const m=state.match501;
      const feature=m.event?.kind==='tour'||m.event?.kind==='friendly'||(!m.event&&state.showId);
      televised=feature && state.busy && !m.festival && !m.event?.partner && !ch.teamMate && !ch.skipping &&
        !reduce.matches && !ch.noPeekFdi && !state.chalkerMatch && !state.spectator.active;
      const number=m.rivalVisitNum;
      booth.spot=televised?boardSpot(throws,ch.onOche,booth.side,number):null;
      // Establish the visit from the public score and the opening stance.
      const loop=rhythm.type==='lob'&&throws[0]?.sight?.y<0;
      booth.lens=ch.rivalFrom<=170?'finish':loop||number===1||number%3===0?'rail':'front';
    }
    // The board needs its lens now. Paint the live player after the
    // flight tick so the hand, the point and the tray share one frame.
    // Pairs, festivals and the pub need the same impact clock even
    // when there is no board cut or the player is a vector fallback.
    if(on)return animateThrow;
    if(visit && !on && visit!==ch){visit=null;throws=[];}
  }
  function product(scene,camera,target){
    if(feed===null)return false;
    try{
      feed??=playerCamera();
      return feed.product(scene,camera,target);
    }catch{return false;}
  }
  return {frame,start,entrance,finish,impact,product,film,portrait,get booth(){return booth;},get stats(){return (seen||arrival) && feed ? feed.stats : {calls:0,triangles:0};}};
}
