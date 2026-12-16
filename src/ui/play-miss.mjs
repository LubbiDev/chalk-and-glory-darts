import {castPortraitUrl} from './trev-portrait.mjs?v=160';
import {bedValue,SECTORS,SECTOR_INDEX,R_BOARD_EDGE,R_DOUBLE_IN,R_DOUBLE_OUT,
  R_TREBLE_IN,R_TREBLE_OUT,R_INNER_BULL,R_OUTER_BULL,xyToBed,xyToSectorNumber} from '../engine.mjs?v=160';
import {beginMiss,missCases,missPin,missForks,throwMiss,flipMiss,missResult,missLine,missTip} from '../game/play-miss.mjs?v=160';

import {studyArrows,studyBoard} from '../render/mini-studio.mjs?v=160';
import {selectPadTarget,padTarget} from '../game/pad-input.mjs?v=160';
import {bindPadBoard} from './pad-nav.mjs?v=160';
import {lastCall,lastClue,callWords,callLabel} from '../game/last-dart.mjs?v=160';

const step=Math.PI/10,edge=2.06,ringNames={S:'Single',T:'Treble',D:'Double','25':'Outer bull',BULL:'Bull',MISS:'Outside'};
const name=code=>ringNames[code]||ringNames[code[0]]+' '+code.slice(1);
function pad(g,r,colour,stroke,w=1){
  g.beginPath();g.arc(0,0,r,0,2*Math.PI);
  if(colour){g.fillStyle=colour;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
}
function band(g,i,min,max,fill,line,w=2){
  const theta=i*step-Math.PI/2;
  g.beginPath();
  g.arc(0,0,max,theta-step/2,theta+step/2);
  g.arc(0,0,min,theta+step/2,theta-step/2,true);
  g.closePath();
  g.fillStyle=fill;g.fill();
  g.lineWidth=w;g.strokeStyle=line;g.stroke();
}
// The optional game texture shares these exact wire radii. The standalone
// version still works while the WebGL board is unavailable or being restored.
function face(g,u,texture,photo){
  const r=u*edge;
  pad(g,r-5,'#090d0e','#c7a263',4);
  pad(g,r-17,'#131717','#514b3f',3);
  if(photo){
    g.save();g.beginPath();g.arc(0,0,R_DOUBLE_OUT*u+3,0,2*Math.PI);g.clip();
    g.drawImage(photo,-r,-r,2*r,2*r);g.restore();
  }else if(texture?.width&&texture?.height){
    const half=R_BOARD_EDGE*u;
    g.save();g.beginPath();g.arc(0,0,R_DOUBLE_OUT*u+3,0,2*Math.PI);g.clip();
    g.drawImage(texture,-half,-half,half*2,half*2);g.restore();
  }else{
    SECTORS.forEach((_,i)=>{
      const red=i%2?'#0d7657':'#b63729',wire='#c8beb0';
      band(g,i,R_OUTER_BULL*u,R_DOUBLE_OUT*u,i%2?'#e2cfa4':'#191a16',wire);
      band(g,i,R_TREBLE_IN*u,R_TREBLE_OUT*u,red,wire);
      band(g,i,R_DOUBLE_IN*u,R_DOUBLE_OUT*u,red,wire);
    });
    pad(g,R_OUTER_BULL*u,'#0d7657','#deb',2);
    pad(g,R_INNER_BULL*u,'#b63729','#deb',2);
  }
  pad(g,R_DOUBLE_OUT*u+3,null,'#f8dcad',2);
}
function selectBed(g,u,code){
  const fill='rgba(255, 182, 33, .85)',stroke='#fff2a7';
  if(code==='BULL'){pad(g,u*R_INNER_BULL,fill,stroke,4);return;}
  if(code==='25'){
    g.beginPath();
    g.arc(0,0,R_OUTER_BULL*u,0,Math.PI*2);
    g.moveTo(R_INNER_BULL*u,0);g.arc(0,0,R_INNER_BULL*u,0,Math.PI*2);
    g.fillStyle=fill;g.fill('evenodd');g.lineWidth=4;g.strokeStyle=stroke;g.stroke();
    return;
  }
  const bounds=code[0]==='D'?[R_DOUBLE_IN,R_DOUBLE_OUT]:
    code[0]==='T'?[R_TREBLE_IN,R_TREBLE_OUT]:[R_TREBLE_OUT,R_DOUBLE_IN];
  const i=SECTOR_INDEX[code.slice(1)];
  band(g,i,bounds[0]*u,bounds[1]*u,fill,stroke,5);
  if(code[0]==='S')band(g,i,R_OUTER_BULL*u,R_TREBLE_IN*u,'#ffc44755',stroke,3);
}
function labels(g,u,numeric,next){
  g.font='700 76px "Barlow Condensed", Anton, sans-serif';
  g.textAlign='center';g.textBaseline='middle';
  SECTORS.forEach((n,i)=>{
    const a=i*step,x=Math.sin(a)*u*1.865,y=-Math.cos(a)*u*1.865;
    if(numeric===n||next===n){
      g.save();g.translate(x,y);pad(g,43,next===n?'#a0f9db':'#ffce69');g.restore();
    }
    g.fillStyle=numeric===n||next===n?'#182114':'#fff2d7';g.fillText(n,x,y-1);
    g.save();g.rotate(a+step/2);g.fillStyle='#ab9468';g.fillRect(-2,-1.88*u,4,15);g.restore();
  });
}
// Point, knurled barrel, stem and folded flight. The point stays anchored
// to the landed bed through the short settle and on every resize.
function dart(g,u,p,pose,t){
  const x=p.x*u,y=-p.y*u;
  g.save();g.translate(x+(1-t)*u*.26,y+(1-t)*u*.55);
  const size=u*Math.hypot(pose.tx-p.x,pose.ty-p.y)/190*(1+.45*(1-t));
  g.scale(size,size);
  const a=Math.atan2(-pose.dy,pose.dx);
  const yaw=Math.sin(11*t)*(1-t)*.13;
  g.rotate(a+yaw);
  const polygon=(fill,...points)=>{
    g.beginPath();g.moveTo(...points[0]);
    for(const xy of points.slice(1))g.lineTo(...xy);
    g.closePath();g.fillStyle=fill;g.fill();
  };
  const steel=g.createLinearGradient(0,-9,0,9);
  for(const [off,col] of [[0,'#0c1219'],[.21,'#9baab0'],[.35,'#f4fdff'],[.55,'#9cabb5'],[.82,'#4c535d'],[1,'#191b25']])steel.addColorStop(off,col);
  polygon('#131818',[0,0],[38,-5],[38,5]);
  polygon('#eae1c9',[0,0],[38,-3],[38,0]);
  polygon(steel,[26,-4],[37,-9],[81,-8],[88,-5],[88,5],[81,8],[37,9],[26,4]);
  for(let i=39;i<80;i+=6){g.fillStyle='#19191e';g.fillRect(i,-8,2,16);}
  g.fillStyle='#15191a';g.fillRect(88,-5,60,10);g.fillStyle='#fbc660';g.fillRect(88,-3,60,2);
  polygon('#962c20',[121,0],[152,-24],[184,-17],[187,16],[153,23]);
  polygon('#ef5140',[121,0],[152,-24],[184,-17],[164,0]);
  polygon('#f3cb8c',[133,0],[156,-19],[169,-16],[150,0]);
  polygon('#cc834c',[133,0],[156,16],[169,14],[150,0]);
  polygon('#481817',[121,0],[164,-4],[190,2],[163,6]);
  g.restore();
}
function nearLine(x,y,dx,dy){
  const t=Math.max(0,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy)));
  return Math.hypot(x-t*dx,y-t*dy);
}
// Keep a common lie wherever there is room. A dart in the double ring
// leans inwards to clear the numbers. Earlier points and poses stay put.
export function studyLie({x,y},i,prior=[]){
  const slope=.456+.035*i,angle=.52+i*.085;
  let best;
  for(let j=0;j<32;j++){
    const a=angle+(j%2?-1:1)*Math.ceil(j/2)*Math.PI/16;
    const dx=slope*Math.cos(a),dy=slope*Math.sin(a);
    const factor=1.49/Math.hypot(dx,dy,1),tx=x+dx*factor,ty=y+dy*factor;
    if(Math.hypot(tx,ty)>1.565)continue;
    const aX=tx-x,aY=ty-y;
    let loss=j*.027;
    for(const p of prior){
      // Test the flight shoulder and the matching depth on the barrel,
      // rather than just the ends. Two tips can share a very small bed.
      const x0=x-p.x,y0=y-p.y,dX=aX-p.tx+p.x,dY=aY-p.ty+p.y;
      const gap=nearLine(-x0,-y0,aX,aY);
      const vanes=Math.hypot(x0+.856*dX,y0+.856*dY);
      const barrel=Math.hypot(x0+.25*dX,y0+.25*dY);
      loss+=36*Math.max(0,.079-gap)+88*Math.max(0,.312-vanes)+80*Math.max(0,.082-barrel);
      loss+=32*Math.max(0,.194-Math.hypot(x0+.856*aX,y0+.856*aY));
    }
    if(!best||loss<best.loss)best={x,y,dx,dy,tx,ty,roll:[.42,1.18,.7][i],loss};
    if(!loss)break;
  }
  return best;
}

// A later point can be right behind a flight from this camera. Keep
// the landed darts fixed and soften the blocking one only at impact.
export function veilsPin(p,q){
  const x=q.x-p.x,y=q.y-p.y,dx=p.tx-p.x,dy=p.ty-p.y;
  return nearLine(x,y,dx,dy)<.05||Math.hypot(x-.856*dx,y-.856*dy)<.18;
}
// The dashed mint bed belongs to the next visit. A gold pin always
// means a dart already thrown, never a recommendation.
function showNext(g,u,code){
  g.save();g.setLineDash([13,6]);
  if(code==='BULL')pad(g,u*R_INNER_BULL,'#54e9ba54','#b3fff0',6);
  else band(g,SECTOR_INDEX[code.slice(1)],u*R_DOUBLE_IN,u*R_DOUBLE_OUT,'#6bffc077','#b3fff0',6);
  g.restore();
}
function makeBoard(canvas,texture,studio){
  const g=canvas.getContext('2d'),r=canvas.width/2,u=r/edge;
  let model;
  try{model=studyArrows(studio);}catch{ /* The diagram uses the same contact points. */ }
  const base=document.createElement('canvas');
  base.width=base.height=canvas.width;
  const b=base.getContext('2d');
  let photo;
  try{photo=studyBoard(studio,edge);}catch{ /* Preserve the scoring diagram. */ }
  b.translate(r,r);face(b,u,texture,photo);
  canvas.dataset.face=photo?'studio':'diagram';
  if(photo)photo.width=photo.height=1;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  function paint(v,chosen,animate=false,next=null){
    cancelAnimationFrame(frame);
    const hits=v.hits.map((_,i)=>missPin(v,i));
    const lies=[];
    const stills=hits.map((p,i)=>{
      const pose=studyLie(p,i,lies);
      lies.push(pose);
      try{return model?.expose(i,pose);}
      catch{model?.dispose();model=null;}
    });
    canvas.dataset.kit=stills.length&&stills.every(Boolean)?'studio':'diagram';
    const veil=lies.map(p=>hits.some((q,i)=>lies[i]!==p&&veilsPin(p,q)));
    const start=performance.now();
    const draw=now=>{
      const t=reduce.matches||!animate?1:Math.min(1,Math.max(0,(now-start)/215));
      g.clearRect(0,0,2*r,2*r);g.drawImage(base,0,0);
      g.save();g.translate(r,r);
      labels(g,u,number(chosen),next?number(next):0);
      if(next)showNext(g,u,next);
      hits.forEach((p,i)=>{
        const last=i===hits.length-1;
        const current=last?1-Math.pow(1-t,3):1;
        g.globalAlpha=chosen ? .34 : veil[i] ? 1-.55*t : !last&&v.outcome ? 1-.40*t : 1;
        const frame=stills[i];
        if(!frame||frame.canvas.width<=1)return dart(g,u,p,lies[i],current);
        const radius=u*frame.half;
        g.save();
        g.translate(u*(p.x+(1-current)*.31),u*(-p.y+(1-current)*.69));
        g.rotate(Math.sin(11*current)*(1-current)*.13);
        g.drawImage(frame.canvas,-radius,-radius,2*radius,2*radius);
        g.restore();
      });
      g.globalAlpha=1;
      if(chosen)selectBed(g,u,chosen);
      for(const [i,p] of hits.entries()){
        if(t<1&&i===hits.length-1)continue;
        g.save();g.translate(u*p.x,-u*p.y);
        if(v.outcome&&i===hits.length-1){
          pad(g,11,null,'#170f07',6);
          pad(g,11,null,'#fff2bb',3);
        }
        pad(g,5.2,'#ffe1a2','#160f09',3.3);
        g.restore();
      }
      g.restore();
      if(t<1)frame=requestAnimationFrame(draw);
    };
    draw(start);
  }
  function at(e,lock){
    const rect=canvas.getBoundingClientRect();
    const x=((e.clientX-rect.x)/rect.width*2-1)*edge,y=(1-(e.clientY-rect.y)/rect.height*2)*edge;
    const n=xyToSectorNumber(x,y);
    if(Math.hypot(x,y)>edge)return '';
    if(n&&lock)return lock+n;
    const bed=xyToBed(x,y);
    return bed?.code||(n?'S'+n:'');
  }
  return {paint,at,stop(){cancelAnimationFrame(frame);model?.dispose();base.width=canvas.width=1;}};
}

const icons={
  dart:'<path fill="currentColor" stroke="none" d="M0 12 8 11 10 9 23 9 25 11 32 11 38 5 45 5 45 19 38 19 32 13 25 13 23 15 10 15 8 13Z"/><path d="M34 12h10" stroke="#14231b"/>',
  swap:'<path d="M3 8h17l-4-4m5 12H4l4 4"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  reset:'<path d="M4 4v6h6M4 10a8 8 0 1 1 2 8"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 '+(k==='dart'?46:24)+' 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>';
const rings=['S','T','D','25','BULL'];
const ringOf=code=>code==='25'||code==='BULL'?code:code[0]||'';
const numbered=code=>/^[SDT]/.test(code);
const show=code=>code==='MISS'?'Miss':code==='BULL'?'Bull':code;
const number=code=>numbered(code)?+code.slice(1):0;
function markup(stage,cards){
  const scores=stage==='LEVEL_7';
  const cases=cards.length>1?'<select aria-label="'+(scores?'Choose a starting score':'Choose a double')+'">'+cards.map(c=>
    '<option value="'+c.id+'">'+(scores?'From '+c.start:'Double '+c.start/2)+'</option>').join('')+'</select>':
    '<span class="pm-topic">'+cards[0].title+'</span>';
  return '<div class="pm-shell">'+
    '<header class="pm-head"><h2 id="pm-heading">Play the miss</h2><b>Level '+stage.slice(-1)+'</b>'+cases+
      '<button type="button" data-do="close" aria-label="Close Play the miss">'+icon('close')+'</button></header>'+
    '<div class="pm-field">'+
      '<div class="pm-board"><canvas width="1152" height="1152" tabindex="0" autofocus role="application" aria-label="Dartboard" aria-describedby="pm-keys"></canvas></div>'+
      '<div class="pm-score"><strong></strong><div class="pm-status"><b></b><small></small></div>'+
        '<div class="pm-visit"><div class="pm-throws"></div><output></output></div></div>'+
      '<div class="pm-flip"></div>'+
      '<div class="pm-coach"><span class="pm-photo"><img alt=""></span><p><b></b> <span></span></p></div>'+
      '<div class="pm-pick" role="group" aria-label="Choose a ring or bull">'+rings.map(c=>
        '<button type="button" data-ring="'+c+'" aria-label="'+ringNames[c]+'">'+(c==='25'?'25':ringNames[c])+'</button>').join('')+
        '<div class="pm-total"></div></div>'+
      '<div class="pm-actions"><button type="button" data-do="tip">Tip</button><button type="button" data-do="go"></button>'+
        '<button type="button" data-do="reset" aria-label="New aim" title="New aim">'+icon('reset')+'</button></div>'+
    '</div><p class="pm-hide" id="pm-keys">Type a bed such as D16, B for bull or 25. Use left and right for numbers, up and down for rings. Enter throws. F switches the first dart, R starts again, Escape closes.</p>'+
    '<div class="pm-hide" aria-live="polite" aria-atomic="true"></div></div>';
}

// No state outside this dialog. The host may record each finished visit or
// ignore it entirely. A flip replaces the opening dart; it never adds a fourth.
export function lessonPins(v){
  const poses=[];
  v.hits.forEach((code,i)=>{
    const pose=studyLie(missPin(v,i),i,poses);
    poses.push({...pose,kind:code==='25'?'25':code[0]});
  });
  return poses;
}

export function openPlayMiss({stage,board,studio,onResult,onClose,last}){
  const cards=last?[{title:'Golden 44'}]:missCases(stage);
  const calls=[];
  let turn=0,compare=false,replay=false;
  let reading=false,prediction='';
  let v=last?last.deck[turn]:beginMiss(stage),choice='',lock='',digits='',tip=false,closed=false;
  const done=new Set();
  const parent=document.activeElement;
  const box=document.createElement('dialog');
  box.id='play-miss';box.className='pm-dialog';
  box.setAttribute('aria-labelledby','pm-heading');
  box.innerHTML=markup(stage,cards);
  const $=s=>box.querySelector(s);
  const canvas=$('canvas'),graphic=makeBoard(canvas,board,studio),select=$('select');
  const help=$('[data-do="tip"]'),go=$('[data-do="go"]'),reset=$('[data-do="reset"]');
  const spoken=$('[aria-live]'),flip=$('.pm-flip');
  if(v.prior){
    $('#pm-heading').textContent='Next visit';
    $('[data-do="close"]').setAttribute('aria-label','Back to the scorecard');
  }
  if(last){
    box.classList.add('pm-last');
    $('#pm-heading').textContent='One dart left';
    $('.pm-total').insertAdjacentHTML('beforebegin',Object.entries(callWords).map(([code,label])=>
      `<button type="button" data-call="${code}" aria-pressed="false">${label}</button>`).join(''));
    $('[data-do="close"]').setAttribute('aria-label','Close One dart left');
  }
  function close(){
    if(closed)return;
    closed=true;
    graphic.stop();
    if(box.open)box.close();
    box.remove();
    if(parent?.isConnected)parent.focus({preventScroll:true});
    onClose?.();
  }
  const compare19=()=>v.stage==='LEVEL_8'&&v.excellent&&v.outcome==='setup'&&v.hits[0]==='S1';
  function current(){
    const branches=missForks(v);
    // F and the controller's switch button must reach both wedges, even
    // when the player is comparing singles before completing a visit.
    if(v.id==='cover')return branches[(branches.indexOf(v.hits[0])+1)%branches.length];
    const other=branches.filter(b=>b!==v.hits[0]);
    if(v.stage==='LEVEL_8'&&v.aim==='T20')other.sort((a,b)=>(b==='S1')-(a==='S1'));
    if(v.stage==='LEVEL_8'&&v.aim==='T19')other.sort((a,b)=>(a==='S19')-(b==='S19'));
    return other.find(b=>!done.has(b))||other[0];
  }
  function promptLast(){
    if(reading){
      const target=(choice==='BULL'||choice==='25'?'the ':'')+name(choice).toLowerCase();
      return `What would ${target} leave? Call a double or choose another result.`;
    }
    const hit=name(v.slip.bed).toLowerCase();
    if(last.deck.slice(0,turn).some(c=>c.slip.bed===v.slip.bed))
      return `Same ${hit}, different score. Can you win, or leave a double or bull?`;
    return turn===1?`That’s ${hit}. Go for the win if it’s on. If not, leave a double or bull.`:
      `You hit ${hit}. Can you finish? If not, leave a double or bull.`;
  }
  function call(){
    const [who,line]=last?['kev',lastCall(v)?.response||promptLast()]:missLine(v);
    if(last&&!v.outcome&&v.helped)$('.pm-status small').textContent=reading?'With clue · '+show(choice)+' scores '+bedValue(choice):'Practice · Clue used';
    const speaker=tip?'kev':who;
    const mood=tip?'neutral':v.excellent?'proud':v.outcome==='bust'?'tease':'neutral';
    const face=$('.pm-photo img');
    const path=castPortraitUrl(speaker,mood);
    if(face.getAttribute('src')!==path)face.src=path;
    face.dataset.actor=speaker;
    $('.pm-coach p b').textContent=speaker;
    const clue=tip&&(reading?'A double scores twice its number. The bull counts as double 25. Win it? Call game shot.':
      last?lastClue(v):missTip(v).text);
    $('.pm-coach p span').textContent=tip?clue:line;
    help.setAttribute('aria-pressed',String(tip));
  }
  function showCall(){
    // Keep both prior darts fixed. Mark only the player's prediction.
    // The scorer runs once, on confirmation, never on hover or selection.
    const selected=callLabel(prediction);
    const leave=prediction==='BULL'||prediction[0]==='D'?prediction:null;
    const fine=matchMedia('(pointer:fine)').matches;
    delete canvas.dataset.next;
    canvas.setAttribute('aria-label','Call a double by number or choose a result.'+
      (selected?' '+selected+' selected. Press Enter to throw.':''));
    graphic.paint(v,'',false,leave);
    for(const b of box.querySelectorAll('[data-call]'))b.setAttribute('aria-pressed',String(b.dataset.call===prediction));
    const how=fine?'Click or type a number for its double':'Tap a number to call its double';
    flip.innerHTML=`<span class="pm-how pm-pointer">${how}</span>`+
      '<span class="pm-how pm-pad">Stick or ← → double · ↑ ↓ result · Y to aim</span>';
    go.disabled=!selected;
    go.innerHTML=selected?'Call '+selected+icon('arrow'):'Call the result';
  }
  function display(animate=false){
    if(reading)return showCall();
    const over=!!v.outcome,chosen=ringOf(choice)||lock;
    canvas.setAttribute('aria-label',over?'Dartboard. Visit complete.':choice?
      'Dartboard. '+name(choice)+' selected for '+bedValue(choice)+'. Press Enter to throw.':'Dartboard. Choose a bed.');
    for(const b of box.querySelectorAll('[data-ring]'))b.setAttribute('aria-pressed',String(chosen===b.dataset.ring));
    go.disabled=!choice&&!over;
    if(last&&over){
      go.innerHTML=(turn+1===last.deck.length?'See results':'Next visit')+icon('arrow');
    }else if(over){
      const alt=compare19()?'T19':current();
      go.innerHTML=icon('swap')+'Try '+(alt==='MISS'?'outside':name(alt).toLowerCase());
    }else{
      const pick=!choice?'':last?'Aim at '+show(choice):'Throw '+show(choice)+' <span>· '+bedValue(choice)+'</span>';
      go.innerHTML=choice?pick+icon('arrow'):(lock?'Choose a number':'Choose a bed');
    }
    if(!v.aim||last&&!over){
      const keyboard=matchMedia('(pointer:fine)').matches;
      const action=choice?name(choice)+' selected':lock?ringNames[lock]+' selected':
        keyboard?'Click a bed':'Tap a bed or rim number';
      const guide=choice?(last?'Next, call the result':'Adjust the ring below'):lock?'Pick a number on the rim':
        keyboard?'Or type a bed, then Enter':'Choose a ring below';
      flip.innerHTML='<span class="pm-how pm-pointer">'+action+' <i>·</i> '+guide+'</span>'+
        '<span class="pm-how pm-pad">Stick aims · ← → number · ↑ ↓ ring · '+(last?'A sets aim':'A throws')+'</span>';
    }
    const frame=compare?{...v,hits:['T20',...v.route]}:v;
    if(compare)canvas.setAttribute('aria-label','Planned route. '+frame.hits.map(name).join(', ')+'.');
    const next=last&&over&&!compare&&v.excellent&&lastCall(v).next;
    if(next)canvas.dataset.next=next;
    else delete canvas.dataset.next;
    if(next)canvas.setAttribute('aria-label','Dartboard. Visit complete. Next visit, aim for '+name(next)+'.');
    graphic.paint(frame,choice,animate,next);
  }
  function paintLast(animate){
    const row=lastCall(v),slip=v.slip;
    const marks=compare?['T20',...v.route]:v.hits;
    box.classList.toggle('pm-reading',reading);
    $('#pm-keys').textContent=(row?
      'F compares your throw with the plan. R retries. Enter continues.':reading?
      'Call a double by its number, 0 for game shot, B for bull left, N for no double or X for bust. Enter throws. R changes your aim.':
      'Tap the board or type a bed. B for bull, 25 for outer bull. Use left and right for numbers, up and down for rings. Enter sets your aim. R clears it.')+' Escape closes.';
    $('.pm-pick').setAttribute('aria-label',reading?'Call the result':'Choose a ring or bull');
    // Ask for the subtraction. Never label the pre-miss total as the leave.
    box.dataset.outcome=compare?'checkout':v.outcome;
    box.dataset.phase=row?'done':'call';
    $('.pm-head b').textContent=`Visit ${turn+1} / ${last.deck.length}`;
    const problem=`${v.score} − ${bedValue(slip.bed)}`+(reading?' − '+bedValue(choice):'');
    $('.pm-score strong').textContent=compare?0:row?v.rem:problem+' = ?';
    $('.pm-status b').textContent=compare?'Planned route':row?row.headline:'';
    $('.pm-status small').textContent=compare?'Example':row?(v.helped?'With clue':replay?'Retry':row.clean?'First try':'Review'):
      reading?'Aim · '+show(choice)+' scores '+bedValue(choice):replay?'Retry · Practice only':'A clue counts as practice';
    $('.pm-throws').innerHTML=[0,1,2].map(i=>marks[i]?
      '<span class="pm-played" aria-label="'+name(marks[i])+'">'+show(marks[i])+'</span>':
      reading?'<span class="pm-planned" aria-label="Aiming at '+name(choice)+'">'+show(choice)+'</span>':
        '<span aria-hidden="true">'+icon('dart')+'</span>').join('');
    $('.pm-visit output').textContent=compare?`${v.score} − ${bedValue(v.aim)} = ${bedValue(v.route[1])}`:row?row.arithmetic:`${v.start} → ${v.score}`;
    help.textContent=row?'Retry':'Clue';
    reset.hidden=!!row;
    reset.title=reading?'Change dart':'Clear selection';
    reset.innerHTML=reading?'Re-aim':icon('reset');
    reset.setAttribute('aria-label',reset.title);
    if(row){
      const points=bedValue(row.chosen);
      const math=row.outcome==='bust'?`${v.start} → ${v.score} → ${slip.left} → Bust`:
        `${slip.left} − ${points} = ${v.rem}`+(row.next&&row.excellent?'  → '+show(row.next):'');
      $('.pm-total').textContent=compare?`60 + ${bedValue(v.aim)} + ${bedValue(v.route[1])} = ${v.start}`:math;
      const turnBack=compare?'Show my throw':`Compare from ${v.score} · ${show(v.aim)} → ${show(v.route[1])}`;
      flip.innerHTML=`<button type="button" data-do="compare" aria-pressed="${compare}">${icon('swap')}${turnBack}</button>`;
    }
    call();
    if(compare){
      const left=bedValue(v.route[1]);
      $('.pm-coach p span').textContent=`${show(v.aim)} leaves ${left} for ${show(v.route[1])}. Your ${show(slip.bed)} left ${slip.left} instead.`;
      $('.pm-photo img').src=castPortraitUrl('kev');
    }
    display(animate);
    spoken.textContent=compare?$('.pm-coach p span').textContent:row?row.arithmetic+'. '+row.headline+'. '+row.response:
      `${v.start}. Treble 20 left ${v.score}. ${name(slip.bed)} scored ${bedValue(slip.bed)}. One dart left. `+$('.pm-coach p span').textContent;
  }
  function paint(animate=false){
    if(last)return paintLast(animate);
    const {outcome,rem,rawRem,left,hits,canGo}=v,over=!!outcome;
    const status={checkout:'Game shot',bust:'Bust',setup:'Double left',spent:'Next visit'}[outcome]||
      (canGo?'On a finish':'Set up');
    box.dataset.outcome=outcome;
    box.dataset.phase=over?'done':canGo?'finish':'setup';
    $('.pm-score strong').textContent=rem;
    $('.pm-status b').textContent=status;
    $('.pm-status small').textContent=over?(outcome==='bust'?'Back on '+rem:
      hits.length+(hits.length===1?' dart':' darts')+' thrown'):left+(left===1?' dart':' darts')+' left';
    $('.pm-throws').innerHTML=[0,1,2].map(i=>hits[i]?
      '<span class="pm-played" aria-label="'+name(hits[i])+'">'+show(hits[i])+'</span>':
      '<span aria-hidden="true">'+icon('dart')+'</span>').join('');
    const score=bedValue(hits.at(-1));
    $('.pm-visit output').textContent=hits.length?
      (rawRem+score)+' − '+score+' = '+String(rawRem).replace('-','−'):
      v.prior?v.prior+' − '+(v.prior-v.start)+' = '+v.start:'First dart';
    if(v.aim){
      flip.innerHTML='<span>'+icon('swap')+' Flip dart 1</span>'+missForks(v).map(bed=>
        '<button type="button" data-flip="'+bed+'" title="Replay from '+name(bed)+'" aria-label="Replay from '+name(bed)+
        '" aria-pressed="'+(bed===hits[0])+'" class="'+(done.has(bed)?'pm-seen':'')+'">'+(bed==='MISS'?'Outside':show(bed))+'</button>').join('');
    }
    if(select)select.value=v.id;
    if(over){
      $('.pm-total').textContent=outcome==='bust'?'Visit cancelled · '+rem+' restored':
        hits.map(bedValue).join(' + ')+(hits.length>1?' = '+(v.start-rem):' scored');
    }
    help.textContent=over?'New aim':'Tip';
    reset.innerHTML=over?(select?'Next':'Done'):icon('reset');
    const action=over?(select?(stage==='LEVEL_7'?'Next starting score':'Next double'):'Done'):'New aim';
    reset.setAttribute('aria-label',action);reset.title=action;
    call();display(animate);
    spoken.textContent=(v.aim?name(hits.at(-1))+'. ':'')+rem+' left. '+status+'. '+$('.pm-status small').textContent+'. '+$('.pm-coach p span').textContent;
  }
  function change(next,animate=false){
    if(next===v||closed)return;
    v=next;
    choice=digits=lock=prediction='';tip=reading=false;
    if(!v.aim)done.clear();
    if(v.outcome)done.add(v.hits[0]);
    if(last&&v.outcome&&!calls[turn]){
      calls[turn]=lastCall(v);
      onResult?.(calls[turn]);
    }
    paint(animate);
    (v.outcome?go:canvas).focus({preventScroll:true});
    const result=last?null:missResult(v);
    if(result)onResult?.(result);
  }
  function choose(code){
    if(v.outcome)return;
    choice=code;
    display();
    canvas.focus({preventScroll:true});
    spoken.textContent=choice?name(choice)+' for '+bedValue(choice):lock?ringNames[lock]+'. Choose a number.':'Pick a bed.';
  }
  function ring(code){
    digits='';
    if(code==='25'||code==='BULL'){lock='';choose(code);return;}
    lock=number(choice)?'':code;
    choose(number(choice)?code+number(choice):'');
  }
  function setCall(open){
    reading=open;tip=false;prediction=digits=lock='';
    paintLast(false);
    canvas.focus({preventScroll:true});
  }
  function predict(code){
    if(!reading)return;
    prediction=callLabel(code)?code:'';
    showCall();
    canvas.focus({preventScroll:true});
    spoken.textContent=callLabel(prediction)||'Call a double or choose a result.';
  }
  function steerCall(step){
    digits='';
    if(step==='up'||step==='down'){
      const choices=Object.keys(callWords);
      const at=choices.indexOf(prediction);
      const j=at<0?(step==='up'?0:1):(at+(step==='up'?-1:1)+choices.length)%choices.length;
      predict(choices[j]);return;
    }
    const direct=typeof step==='number';
    if(direct||step==='left'||step==='right'){
      const slot=number(prediction)?SECTOR_INDEX[number(prediction)]:0;
      const n=direct?step:(slot+(step==='left'?19:1))%20;
      predict('D'+SECTORS[n]);
    }
  }
  function action(which){
    if(which==='close')return close();
    if(last){
      if(which==='go'&&!v.outcome){
        if(!choice)return;
        if(!reading)return setCall(true);
        if(!prediction)return;
        return change(throwMiss({...v,called:prediction},choice),true);
      }
      if(which==='compare'&&v.outcome){
        compare=!compare;paintLast(true);
        flip.querySelector('button').focus({preventScroll:true});
        return;
      }
      if(which==='go'&&v.outcome){
        compare=replay=false;
        if(turn+1===last.deck.length){close();last.complete(calls);return;}
        return change(last.deck[++turn],true);
      }
      if(which==='tip'&&v.outcome){
        compare=false;replay=true;
        return change(last.deck[turn],true);
      }
      if(which==='reset'){
        if(reading)return setCall(false);
        if(!v.outcome){digits=lock='';choose('');}
        return;
      }
      if(which==='tip'&&!tip)last.clue?.(v.score);
    }
    if(which==='go'&&compare19()){
      done.clear();
      return change(throwMiss({...beginMiss(stage,v.id),helped:true},'T19'),true);
    }
    if(which==='go')return change(v.outcome?flipMiss(v,current()):throwMiss(v,choice),true);
    if(which==='reset'&&v.outcome){
      if(!select)return close();
      return change(beginMiss(stage,cards[(select.selectedIndex+1)%cards.length].id));
    }
    if(which==='reset'||v.outcome)return change(beginMiss(stage,v.id));
    if(which==='tip'){
      tip=!tip;
      if(tip)v={...v,helped:true};
      call();
      spoken.textContent=$('.pm-coach p').textContent;
    }
  }
  // Reuse the live board’s six bands. A first press can only acquire
  // a target. One more press is required to throw, even as a dialog opens.
  let bearing=0,selection=null;
  bindPadBoard(box,(cmd,step)=>{
    if(closed||!box.open)return;
    if(cmd==='play'&&(v.outcome||choice)){selection=null;return action('go');}
    if(cmd==='help'){selection=null;return action('tip');}
    if(cmd==='switch'){
      selection=null;
      if(reading)return setCall(false);
      if(last&&v.outcome)return action('compare');
      if(!last&&v.aim)return change(flipMiss(v,current()),true);
      return;
    }
    if(cmd==='previous'||cmd==='next'){
      if(select){
        const i=(select.selectedIndex+(cmd==='previous'?-1:1)+cards.length)%cards.length;
        selection=null;change(beginMiss(stage,cards[i].id));
      }
      return;
    }
    if(v.outcome)return;
    if(reading)return steerCall(step);
    const position=choice?(selection?.bed.code===choice?selection:
      padTarget({ring:ringOf(choice),sector:number(choice)},null,bearing)):
      {slot:bearing,band:stage==='LEVEL_1'?'D':stage==='LEVEL_5'?'OS':'T'};
    selection=selectPadTarget(position,step);
    bearing=selection.slot;
    digits=lock='';
    choose(selection.bed.code);
  });
  function clickBed(e){
    if(v.outcome)return;
    const code=graphic.at(e,reading?'D':lock);
    if(!code)return;
    digits='';lock='';
    if(reading)return predict(code==='25'?'BULL':code);
    choose(code);
  }
  canvas.addEventListener('click',clickBed);
  if(select)select.onchange=()=>change(beginMiss(stage,select.value));
  for(const type of ['pointerdown','pointerup','click']){
    box.addEventListener(type,e=>e.stopPropagation());
  }
  box.onclick=e=>{
    const t=e.target.closest('button');
    if(!t)return;
    const d=t.dataset;
    if(d.flip)return change(flipMiss(v,d.flip),true);
    if(d.call){digits='';return predict(d.call);}
    if(d.ring&&!reading)return ring(d.ring);
    if(d.do)action(d.do);
  };
  box.onkeydown=e=>{
    e.stopPropagation();
    const k=e.key.toUpperCase();
    if(e.altKey||e.ctrlKey||e.metaKey||k==='TAB'||e.target===select)return;
    if(k==='ESCAPE'){e.preventDefault();close();return;}
    if(['ENTER',' '].includes(k)&&e.target.tagName==='BUTTON')return;
    if(k==='R'){e.preventDefault();if(e.repeat)return;if(last)action(v.outcome?'tip':'reset');else change(beginMiss(stage,v.id));return;}
    if(last&&k==='F'&&v.outcome&&!e.repeat){e.preventDefault();action('compare');return;}
    if(!last&&k==='F'&&v.aim&&!e.repeat){e.preventDefault();change(flipMiss(v,current()),true);return;}
    if(k==='ENTER'||k===' '){e.preventDefault();if(!e.repeat)action('go');return;}
    if(v.outcome)return;
    if(k==='?'){e.preventDefault();action('tip');return;}
    if(reading){
      e.preventDefault();
      if(k==='BACKSPACE'||k==='D'){digits='';return predict('');}
      if(k.startsWith('ARROW'))return steerCall(k.slice(5).toLowerCase());
      if(k==='0'&&!digits)return predict('OUT');
      if(/^\d$/.test(k)){
        const n=Number(digits+k);
        digits=n===1||n===2?String(n):'';
        return predict(n>0&&n<=20?'D'+n:'');
      }
      digits='';
      if(k==='X')predict('BUST');
      if(k==='B')predict('BULL');
      if(k==='N')predict('OPEN');
      return;
    }
    if(k==='BACKSPACE'){e.preventDefault();digits=lock='';choose('');return;}
    if(['S','D','T','B'].includes(k)){e.preventDefault();ring(k==='B'?'BULL':k);return;}
    if(/^\d$/.test(k)){
      e.preventDefault();
      const both=Number(digits+k);
      const n=both<=20||both===25?both:Number(k);
      digits=n===1||n===2?String(n):'';
      if(n===25)ring('25');
      else if(n){const prefix=lock||(number(choice)?choice[0]:'S');lock='';choose(prefix+n);}
      return;
    }
    if(!k.startsWith('ARROW'))return;
    e.preventDefault();digits='';
    const n=number(choice),r=lock||(n?choice[0]:'S');lock='';
    if(k==='ARROWLEFT'||k==='ARROWRIGHT'){
      choose(r+(n?SECTORS[(SECTOR_INDEX[n]+(k==='ARROWLEFT'?19:1))%20]:20));
    }else{
      const order=['T','S','D'];
      ring(order[(order.indexOf(r)+(k==='ARROWUP'?1:2))%3]);
    }
  };
  box.onkeyup=e=>e.stopPropagation();
  box.oncancel=e=>{e.preventDefault();close();};
  box.onclose=close;
  document.body.append(box);
  box.showModal();
  paint(!!last);
  document.fonts?.ready.then(()=>{if(!closed)display();});
  return close;
}
