import {bedValue,SECTORS,SECTOR_INDEX,R_BOARD_EDGE,R_DOUBLE_IN,R_DOUBLE_OUT,
  R_TREBLE_IN,R_TREBLE_OUT,R_INNER_BULL,R_OUTER_BULL,xyToBed,xyToSectorNumber} from '../engine.mjs?v=120';
import {beginMiss,missCases,missPin,missForks,throwMiss,flipMiss,missResult,missLine,missTip} from '../game/play-miss.mjs?v=120';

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
function face(g,u,texture){
  const r=u*edge;
  pad(g,r-5,'#090d0e','#c7a263',4);
  pad(g,r-17,'#131717','#514b3f',3);
  if(texture?.width&&texture?.height){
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
function labels(g,u,numeric){
  g.font='700 76px "Barlow Condensed", Anton, sans-serif';
  g.textAlign='center';g.textBaseline='middle';
  SECTORS.forEach((n,i)=>{
    const a=i*step,x=Math.sin(a)*u*1.865,y=-Math.cos(a)*u*1.865;
    if(numeric===n){
      g.save();g.translate(x,y);pad(g,43,'#ffce69');g.restore();
    }
    g.fillStyle=numeric===n?'#182114':'#fff2d7';g.fillText(n,x,y-1);
    g.save();g.rotate(a+step/2);g.fillStyle='#ab9468';g.fillRect(-2,-1.88*u,4,15);g.restore();
  });
}
// Point, knurled barrel, stem and folded flight. The point stays anchored
// to the landed bed through the short settle and on every resize.
function dart(g,u,p,index,t){
  const x=p.x*u,y=-p.y*u;
  g.save();g.translate(x+(1-t)*u*.26,y+(1-t)*u*.55);
  const size=u/248*(1+.7*(1-t));
  g.scale(size,size);
  const a=Math.atan2(y>0?-.72:.72,x>0?-1:1);
  const yaw=(index%2?-.18:.12)+Math.sin(11*t)*(1-t)*.24;
  g.rotate(a+yaw);
  const polygon=(fill,...points)=>{
    g.beginPath();g.moveTo(...points[0]);
    for(const xy of points.slice(1))g.lineTo(...xy);
    g.closePath();g.fillStyle=fill;g.fill();
  };
  const steel=g.createLinearGradient(0,-9,0,9);
  for(const [off,col] of [[0,'#211a13'],[.23,'#ffe3a3'],[.35,'#fff6d2'],[.55,'#c5994a'],[.8,'#805226'],[1,'#211a13']])steel.addColorStop(off,col);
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
  if(t===1){g.save();g.translate(x,y);pad(g,8,'#ffcf6e','#261c0f',3);g.restore();}
}
function makeBoard(canvas,texture){
  const g=canvas.getContext('2d'),r=canvas.width/2,u=r/edge;
  const base=document.createElement('canvas');
  base.width=base.height=canvas.width;
  const b=base.getContext('2d');
  b.translate(r,r);face(b,u,texture);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  function paint(v,chosen,animate=false){
    cancelAnimationFrame(frame);
    const hits=v.hits.map((_,i)=>missPin(v,i));
    const start=performance.now();
    const draw=now=>{
      const t=reduce.matches||!animate?1:Math.min(1,Math.max(0,(now-start)/215));
      g.clearRect(0,0,2*r,2*r);g.drawImage(base,0,0);
      g.save();g.translate(r,r);
      labels(g,u,number(chosen));
      hits.forEach((p,i)=>{
        const last=i===hits.length-1;
        g.globalAlpha=chosen ? .48 : last ? 1 : .68;
        dart(g,u,p,i,last?1-Math.pow(1-t,3):1);
      });
      g.globalAlpha=1;
      if(chosen)selectBed(g,u,chosen);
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
  return {paint,at,stop(){cancelAnimationFrame(frame);base.width=canvas.width=1;}};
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
  const cases=cards.length>1?'<select aria-label="Choose a double">'+cards.map(c=>
    '<option value="'+c.id+'">Double '+c.start/2+'</option>').join('')+'</select>':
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
export function openPlayMiss({stage,board,onResult,onClose}){
  const cards=missCases(stage);
  let v=beginMiss(stage),choice='',lock='',digits='',tip=false,closed=false;
  const done=new Set();
  const parent=document.activeElement;
  const box=document.createElement('dialog');
  box.id='play-miss';box.className='pm-dialog';
  box.setAttribute('aria-labelledby','pm-heading');
  box.innerHTML=markup(stage,cards);
  const $=s=>box.querySelector(s);
  const canvas=$('canvas'),graphic=makeBoard(canvas,board),select=$('select');
  const help=$('[data-do="tip"]'),go=$('[data-do="go"]'),reset=$('[data-do="reset"]');
  const spoken=$('[aria-live]'),flip=$('.pm-flip');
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
    const branches=missForks(v),other=branches.filter(b=>b!==v.hits[0]);
    if(v.stage==='LEVEL_8'&&v.aim==='T20')other.sort((a,b)=>(b==='S1')-(a==='S1'));
    if(v.stage==='LEVEL_8'&&v.aim==='T19')other.sort((a,b)=>(a==='S19')-(b==='S19'));
    return other.find(b=>!done.has(b))||other[0];
  }
  function call(){
    const [who,line]=missLine(v),speaker=tip?'kev':who;
    const mood=tip?'neutral':v.excellent?'proud':v.outcome==='bust'?'tease':'neutral';
    const face=$('.pm-photo img');
    const path='./assets/cast/'+speaker+'_'+mood+'.webp';
    if(face.getAttribute('src')!==path)face.src=path;
    face.dataset.actor=speaker;
    $('.pm-coach p b').textContent=speaker;
    $('.pm-coach p span').textContent=tip?missTip(v).text:line;
    help.setAttribute('aria-pressed',String(tip));
  }
  function display(animate=false){
    const over=!!v.outcome,chosen=ringOf(choice)||lock;
    canvas.setAttribute('aria-label',over?'Dartboard. Visit complete.':choice?
      'Dartboard. '+name(choice)+' selected for '+bedValue(choice)+'. Press Enter to throw.':'Dartboard. Choose a bed.');
    for(const b of box.querySelectorAll('[data-ring]'))b.setAttribute('aria-pressed',String(chosen===b.dataset.ring));
    go.disabled=!choice&&!over;
    if(over){
      const alt=compare19()?'T19':current();
      go.innerHTML=icon('swap')+'Try '+(alt==='MISS'?'outside':name(alt).toLowerCase());
    }else{
      go.innerHTML=choice?'Throw '+show(choice)+' <span>· '+bedValue(choice)+'</span>'+icon('arrow'):
        (lock?'Choose a number':'Choose a bed');
    }
    if(!v.aim){
      const keyboard=matchMedia('(pointer:fine)').matches;
      const action=choice?name(choice)+' selected':lock?ringNames[lock]+' selected':
        keyboard?'Click a bed':'Tap a bed or rim number';
      const guide=choice?'Adjust the ring below':lock?'Pick a number on the rim':
        keyboard?'Or type a bed, then Enter':'Choose a ring below';
      flip.innerHTML='<span class="pm-how">'+action+' <i>·</i> '+guide+'</span>';
    }
    graphic.paint(v,choice,animate);
  }
  function paint(animate=false){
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
      (rawRem+score)+' − '+score+' = '+String(rawRem).replace('-','−'):'First dart';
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
    const action=over?(select?'Next double':'Done'):'New aim';
    reset.setAttribute('aria-label',action);reset.title=action;
    call();display(animate);
    spoken.textContent=(v.aim?name(hits.at(-1))+'. ':'')+rem+' left. '+status+'. '+$('.pm-coach p').textContent;
  }
  function change(next,animate=false){
    if(next===v||closed)return;
    v=next;
    choice=digits=lock='';tip=false;
    if(!v.aim)done.clear();
    if(v.outcome)done.add(v.hits[0]);
    paint(animate);
    (v.outcome?go:canvas).focus({preventScroll:true});
    const result=missResult(v);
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
  function action(which){
    if(which==='close')return close();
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
  function clickBed(e){
    if(v.outcome)return;
    const code=graphic.at(e,lock);
    if(!code)return;
    digits='';lock='';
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
    if(d.ring)return ring(d.ring);
    if(d.do)action(d.do);
  };
  box.onkeydown=e=>{
    e.stopPropagation();
    const k=e.key.toUpperCase();
    if(e.altKey||e.ctrlKey||e.metaKey||k==='TAB'||e.target===select)return;
    if(k==='ESCAPE'){e.preventDefault();close();return;}
    if(['ENTER',' '].includes(k)&&e.target.tagName==='BUTTON')return;
    if(k==='R'){e.preventDefault();change(beginMiss(stage,v.id));return;}
    if(k==='F'&&v.aim&&!e.repeat){e.preventDefault();change(flipMiss(v,current()),true);return;}
    if(k==='ENTER'||k===' '){e.preventDefault();if(!e.repeat)action('go');return;}
    if(v.outcome)return;
    if(k==='?'){e.preventDefault();action('tip');return;}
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
  paint();
  document.fonts?.ready.then(()=>{if(!closed)display();});
  return close;
}
