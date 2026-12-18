// A rehearsal is deliberately local. No challenge, timer, score or save
// is advanced by changing a dart or answering the untimed quick call.
import { bedToXY, bedValue, SECTORS, SECTOR_INDEX, R_BOARD_EDGE,
  R_INNER_BULL,R_DOUBLE_IN,R_DOUBLE_OUT,R_TREBLE_IN,R_TREBLE_OUT,R_OUTER_BULL } from '../engine.mjs?v=176';

// Each record describes a target, its calculation and one coaching point.
// A miss replaces an intended target. It never counts as an extra throw.
export const examples={
  LEVEL_1:[
    ['D16','32 left','16 × 2 = 32','Find 16, then follow it out to the thin double ring.','Miss inside'],
    ['S16','Just inside','32 − 16 = 16','The wide single scores 16. Halve what’s left to find the next double.','Find the double'],
    ['D8','16 left','8 × 2 = 16','Double 8 wins. You can halve an even leave up to 40. Leaving 1 busts.']
  ],
  LEVEL_2:[
    ['S14','Find 14','14 × 1 = 14','Start in the wide bed. Both wide parts of this wedge score 14.','Double it'],
    ['D14','Outer ring','14 × 2 = 28','The thin outer ring scores twice the number on the rim.','Add one more'],
    ['T14','Inner ring','28 + 14 = 42','Three lots of 14. Work backwards too. Divide 42 by three to find 14.']
  ],
  LEVEL_3:[
    ['T20','First dart','20 × 3 = 60','The treble is worth 60. Keep that number in your head.','Add dart two'],
    ['S5','Pair the darts','60 + 5 = 65','The next dart landed in single 5. Call 65 if you’re asked for the pair.','Add dart three'],
    ['T19','Whole visit','65 + 57 = 122','Treble 19 is three short of 60. Add 60 to get 125, then take 3 back.']
  ],
  LEVEL_4:[
    ['T20','Start on 301','20 × 3 = 60','Add the darts before you subtract. Start with the first 60.','Add dart two'],
    ['S20','First pair','60 + 20 = 80','The second dart stayed in the wide single. Add 20 to your visit.','Add dart three'],
    ['S7','Visit total','80 + 7 = 87','Call 87. That’s 13 less than 100, so you’ll put 13 back.','Subtract it'],
    ['S7','What’s left','301 − 87 = 214','Drop 100 from 301 to get 201. Put the spare 13 back to reach 214.']
  ],
  LEVEL_5:[
    ['S17','57 left','57 − 17 = 40','You want tops, double 20. Aim for the wide single 17 to leave 40.','Go for tops'],
    ['D20','40 left','20 × 2 = 40','Tops wins. What if the dart drops just inside the double?','Miss inside'],
    ['S20','Inside tops','40 − 20 = 20','The single counts. You’ve still got one dart for double 10.','Finish it'],
    ['D10','Last dart','10 × 2 = 20','Double 10 wins. That’s 17, 20 and 20 for the full 57.']
  ],
  LEVEL_6:[
    ['T17','67 left','67 − 51 = 16','Treble 17 scores 51. You need 16 more, so look for double 8.','Find its partner'],
    ['D8','16 left','51 + 16 = 67','Double 8 wins. The two rim numbers, 17 and 8, add up to 25.','Miss the treble'],
    ['S17','Back on 67','67 − 17 = 50','This time the first dart lands single 17. The centre bull is still on.','Go for bull'],
    ['BULL','50 left','17 + 50 = 67','Centre bull counts as double 25. The green outer ring scores only 25.']
  ],
  LEVEL_7:[
    ['T20','147 left','147 − 60 = 87','Drop the leading 1 and add 40 to 47. That’s the same 87.','Second dart'],
    ['T17','87 left','87 − 51 = 36','Treble 17 scores 51. Leave an even score for the last dart.','Find the double'],
    ['D18','36 left','36 − 36 = 0','Double 18 wins. The three darts scored 60, 51 and 36.']
  ],
  LEVEL_8:[
    ['25','188 · one dart','188 − 25 = 163','The outer bull leaves a bogey. No three darts can finish 163.','Try a single'],
    ['S18','Back on 188','188 − 18 = 170','The wide single leaves a finish. Next visit, two treble 20s leave the bull.','Next visit'],
    ['T20','170 · first dart','170 − 60 = 110','You need the highest two-dart finish. Go back to treble 20.','Second dart'],
    ['T20','110 left','110 − 60 = 50','A second treble 20 leaves the only double worth 50.','Last dart'],
    ['BULL','50 left','50 − 50 = 0','Two treble 20s and the centre bull. That’s the Big Fish.']
  ]
};

const names={D:'Double',T:'Treble',S:'Single'};
function bedName(code){
  return code==='BULL'?'Centre bull':code==='25'?'Outer bull':names[code[0]]+' '+code.slice(1);
}

// Use the game’s sisal and exact wire radii. The larger, upright rim
// figures stay readable when the entire board is thumb-sized.
export function paintExample(canvas,texture,beds=[],hideValue=false){
  const g=canvas.getContext('2d'), size=canvas.width, radius=size/2;
  const unit=radius/R_BOARD_EDGE, angle=Math.PI/10;
  const codes=Array.isArray(beds)?beds:[beds];
  const activeNumbers=new Set();
  g.save();g.clearRect(0,0,size,size);g.translate(radius,radius);
  const circle=(r,fill,stroke,w=1)=>{
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
  };
  circle(radius-4,'#101412','#bea371',4);
  circle(radius-15,null,'#62635a',2);
  g.save();g.beginPath();g.arc(0,0,R_DOUBLE_OUT*unit+3,0,2*Math.PI);g.clip();
  g.drawImage(texture,-radius,-radius,size,size);
  g.restore();
  circle(R_DOUBLE_OUT*unit+3,null,'#f4e2b0',2);
  for(const code of codes){
    g.fillStyle='#ffbf28';g.strokeStyle='#fff6b2';g.lineWidth=4;
    // Treat the bulls as circles. A sector would draw a radial seam
    // through the centre, and its glow could tint the other scoring bed.
    if(code==='BULL'){
      circle(R_INNER_BULL*unit,g.fillStyle,g.strokeStyle,4);
      continue;
    }
    if(code==='25'){
      g.beginPath();
      g.arc(0,0,R_OUTER_BULL*unit,0,Math.PI*2);
      g.moveTo(R_INNER_BULL*unit,0);
      g.arc(0,0,R_INNER_BULL*unit,0,Math.PI*2);
      g.fill('evenodd');g.stroke();
      continue;
    }
    const sector=SECTOR_INDEX[code.slice(1)];
    activeNumbers.add(sector);
    const [lo,hi]=code[0]==='D'?[R_DOUBLE_IN,R_DOUBLE_OUT]:code[0]==='T'?
      [R_TREBLE_IN,R_TREBLE_OUT]:[R_TREBLE_OUT,R_DOUBLE_IN];
    const a=sector*angle-Math.PI/2, half=angle*.475;
    g.beginPath();g.arc(0,0,hi*unit,a-half,a+half);
    g.arc(0,0,lo*unit,a+half,a-half,true);g.closePath();
    g.shadowColor='#ffb900';g.shadowBlur=22;g.fill();g.stroke();g.shadowBlur=0;
    const {x,y}=bedToXY(code,{rng:()=>.5,angle:0});
    g.save();g.translate(x*unit,-y*unit);
    circle(19,'#101918','#fff9d4',5);circle(7,'#ffc94a');
    g.restore();
  }
  // The two bulls would otherwise be only a few pixels wide on a
  // compact phone. Enlarge the actual marked centre, preserving its rings.
  if(codes.includes('25')||codes.includes('BULL')){
    const x=-radius*.38, y=-radius*.31, lens=radius*.235;
    const src=unit*R_OUTER_BULL+10;
    g.beginPath();g.moveTo(-unit*R_OUTER_BULL,-unit*R_OUTER_BULL);g.lineTo(x,y);
    g.strokeStyle='#fff4b3';g.lineWidth=5;g.stroke();
    g.save();g.translate(x,y);
    circle(lens,null,'#0a180f',15);circle(lens,null,'#ffe6a0',6);
    g.clip();
    g.drawImage(canvas,radius-src,radius-src,src*2,src*2,-lens,-lens,lens*2,lens*2);
    g.restore();
  }
  g.textBaseline='middle';g.textAlign='center';
  SECTORS.forEach((n,i)=>{
    const active=activeNumbers.has(i);
    g.fillStyle=active?'#ffd363':'#fff3d5';
    g.font='700 '+(active?77:65)+'px "Barlow Condensed", sans-serif';
    g.fillText(n,Math.sin(i*angle)*radius*.87,-Math.cos(i*angle)*radius*.87);
  });
  g.restore();
  const label=codes.map(code=>bedName(code)+(hideValue?'':' for '+bedValue(code))).join(', ');
  canvas.setAttribute('aria-label',label?'Highlighted in gold. '+label+'.':'Practice board. 20 at the top, 3 at the bottom.');
}

// Only data given in the question goes on the practice board. When
// choosing a double the player can answer on either highlighted bed.
export const practiceBoards={
  LEVEL_1:{choices:['D18','D16'],tips:['D16','D14','S16']},
  LEVEL_2:{hits:['T19'],tips:['T19','T14','T18']},
  LEVEL_3:{hits:['T20','S19','S1'],tips:[['T19','S19'],['T19','T20'],['T19','S7','S19']]},
  LEVEL_4:{hits:['T20','S20','S16'],tips:[['T15','S10','S8'],['T15','S10','S8'],['T15','S10','S8']]},
  LEVEL_5:{choices:['D16','D12'],tips:['S7',['S10','S6'],'S10']},
  LEVEL_6:{choices:['D8','D4'],tips:['T20',['T18','D7'],['T19','D8']]},
  LEVEL_7:{hits:['T17'],tips:['T20','T19','T19']},
  LEVEL_8:{hits:[],tips:['T10','T19','S19']}
};

const retryTips={
  LEVEL_1:'That double scores 32. Halve 36 to find the right number.',
  LEVEL_2:'Think of three 20s, then take 1 off each 20.',
  LEVEL_3:'Pair the singles first. Add 19 and 1, then the treble.',
  LEVEL_4:'Take 100 off 301. You took 4 too many, so add 4 back.',
  LEVEL_5:'Take the single 16 off 48 first. Halve what remains.',
  LEVEL_6:'T20 scores 60. Halve the points left to find the double.',
  LEVEL_7:'Treble 17 scores 51. Take off 50, then one more.',
  LEVEL_8:'Two treble 20s make 120. Which score leaves the centre bull?'
};

export function mountExample(root,ctx,{texture,recallCard,cast,host,move,chat,stopChat,close}){
  const lesson=ctx.lesson, id=ctx.lessonId, steps=examples[id];
  const deck=root.querySelector('#theater-deck'), pages=root.querySelector('#theater-pager');
  const foot=root.querySelector('#theater-m-foot');
  // Keep keyboard traversal in the same order as the visible controls.
  deck.before(pages);
  pages.setAttribute('role','group');
  const boardData=practiceBoards[id];
  const chatHost=lesson.banter&&cast[lesson.banter.who];
  const reply=lesson.banter?.reply;
  const names=reply?'Bev & Kev':chatHost?.id==='bev'?'Bev':'Trev';
  const labels=['See it','Try it','Tips',...(chatHost?['Pub chat']:[])];
  const board='<div class="ae-wall"><div class="ae-face"><canvas width="900" height="900" role="img"></canvas></div></div>';
  const stepsRow=(items,action)=>items.map((_,i)=>
    '<button type="button" data-'+action+'="'+i+'">'+(i+1)+'</button>').join('');
  ctx.slideCount=labels.length;ctx.slideIdx=0;
  deck.innerHTML=`
    <section class="theater-slide ae-example" aria-label="Worked example">
      ${board}
      <div class="ae-copy">
        <h2>${lesson.title}</h2>
        <div class="ae-speaker">
          <span class="ae-avatar"><img data-mhero-img src="${host.img()}" alt="${host.alt}"></span>
          <div><b data-mhero-badge></b><blockquote data-mhero-quote></blockquote></div>
        </div>
        <div class="ae-calc" aria-live="polite" aria-atomic="true"></div>
        <div class="ae-turn" role="group" aria-label="Worked example steps">${stepsRow(steps,'shot')}<button type="button" data-ae-next></button></div>
      </div>
    </section>
    <section class="theater-slide ae-try" aria-label="Your turn">
      ${board}<div class="ae-copy">${recallCard(id)}<button type="button" data-ae-back>See the example again</button></div>
    </section>
    <section class="theater-slide ae-tips" aria-label="Playing this level">
      ${board}<div class="ae-copy"><small>Level ${id.slice(-1)} · How to play</small><h2>${lesson.title}</h2>
      <p>${lesson.purpose}</p><div data-tip-copy aria-live="polite"></div>
      <div class="ae-turn">${stepsRow(lesson.cards,'tip')}<button type="button" data-tip-next>Next tip ›</button></div></div>
    </section>`+(chatHost?`
    <section class="theater-slide ae-chat" aria-label="Pub chat">
      <div class="ae-wall"><img src="${chatHost.img()}" alt="${chatHost.alt}"></div>
      <div class="ae-copy"><small data-speaker="${chatHost.id}">${lesson.banter.label||chatHost.name}</small>
      <blockquote>“${lesson.banter.text}”</blockquote>
      ${reply?'<small data-speaker="'+reply.who+'">Kev</small><blockquote>“'+reply.text+'”</blockquote>':''}
      <button type="button" data-mbanter-play>Hear ${names}</button></div>
    </section>`:'');
  const shots=[...deck.querySelectorAll('[data-shot]')],tips=[...deck.querySelectorAll('[data-tip]')];
  const panes=[...deck.children];
  const canvases=deck.querySelectorAll('canvas');
  const find=selector=>deck.querySelector(selector);
  const next=find('[data-ae-next]'), endTip=find('[data-tip-next]');
  const chatPane=find('.ae-chat');
  function chatVoice(who,status){
    const speaker=cast[who]||chatHost;
    const img=chatPane.querySelector('img');
    img.src=speaker.img();
    img.alt=speaker.alt;
    for(const label of chatPane.querySelectorAll('[data-speaker]')){
      if(label.dataset.speaker===who)label.setAttribute('aria-current','true');
      else label.removeAttribute('aria-current');
    }
    const action=who?'Restart':status==='retry'?'Retry':'Hear';
    find('[data-mbanter-play]').textContent=status==='off'?'Voice off':action+' '+names;
  }
  const quiz=find('.tv-recall');
  quiz.querySelector('small').textContent='Your turn · No score';
  quiz.dataset.retry=retryTips[id];
  const quizButtons=[...quiz.querySelectorAll('[data-answer]')];
  if(boardData.choices){
    quiz.querySelector('p').textContent='Pick a gold double or use the buttons.';
    for(const [i,code] of boardData.choices.entries()){
      const {x,y}=bedToXY(code,{rng:()=>.5}), marker=document.createElement('button');
      marker.type='button';marker.className='ae-pick';marker.tabIndex=-1;
      marker.setAttribute('aria-label','Pick '+bedName(code));
      marker.style.left=(50+50*x/R_BOARD_EDGE)+'%';
      marker.style.top=(50-50*y/R_BOARD_EDGE)+'%';
      marker.onclick=()=>quizButtons[i].click();
      canvases[1].parentNode.append(marker);
    }
  }
  const controls=new AbortController();
  let shot=0, tip=0, current=-1;
  function display(i){
    shot=i;
    const [code,from,equation,text,act]=steps[i];
    paintExample(canvases[0],texture,code);
    find('.ae-calc').innerHTML='<small>'+from+' · '+bedName(code)+'</small><strong>'+equation+'</strong><p>'+text+'</p>';
    shots.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===i));b.setAttribute('aria-label','Step '+(j+1)+' of '+steps.length);});
    next.textContent=(act||'Try it')+' ›';
  }
  function rule(i){
    tip=i;
    if(current===2)paintExample(canvases[2],texture,boardData.tips[i]);
    const {title,body}=lesson.cards[i];
    find('[data-tip-copy]').innerHTML='<h3>'+title+'</h3><p>'+body+'</p>';
    tips.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===i));b.setAttribute('aria-label','Tip '+(j+1)+' of '+tips.length);});
    endTip.textContent=i===tips.length-1?'First tip ›':'Next tip ›';
  }
  pages.innerHTML=labels.map((text,i)=>'<button type="button" data-tslide="'+i+'">'+text+'</button>').join('');
  foot.innerHTML=`<button class="theater-skip" type="button" data-tmact="skip">${ctx.isReview?'Close':'Skip lesson'}</button>
    <button class="theater-demo-btn visible" type="button" data-tmact="demo">Watch Kev</button>
    <button class="theater-go" type="button" data-tmact="go">${ctx.isReview?'Back to board':'Play level '+id.slice(-1)} ›</button>`;
  function sync(){
    if(ctx.slideIdx===current)return;
    // Never let a host or delayed reply follow the player across pages.
    if(chatPane&&(panes[current]===chatPane||panes[ctx.slideIdx]===chatPane)){
      stopChat();
      chatVoice(null);
    }
    current=ctx.slideIdx;
    const focus=panes.some((s,i)=>i!==current&&s.contains(document.activeElement));
    panes.forEach((s,i)=>{s.inert=i!==current;});
    if(focus)pages.children[current].focus({preventScroll:true});
    for(const b of pages.children)b.setAttribute('aria-pressed',String(Number(b.dataset.tslide)===current));
    if(current===1)paintExample(canvases[1],texture,boardData.choices||boardData.hits,true);
    if(current===2)rule(tip);
  }
  function pressed(e){
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-shot'))display(+b.dataset.shot);
    if(b.hasAttribute('data-tip'))rule(+b.dataset.tip);
    if(b===next){
      if(shot===steps.length-1)move(1);
      else display(shot+1);
    }
    if(b===endTip)rule((tip+1)%tips.length);
    if(b.hasAttribute('data-ae-back')){display(0);move(0);}
    if(b.hasAttribute('data-tslide'))move(+b.dataset.tslide);
    if(b.hasAttribute('data-mbanter-play'))chat();
    if(b.hasAttribute('data-tmact'))close(b.dataset.tmact);
  }
  function keys(e){
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Tab'){
      const btns=[...root.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetWidth&&b.tabIndex>=0&&!b.closest('[inert]'));
      const i=btns.indexOf(document.activeElement);
      if(i<0||e.shiftKey&&!i||!e.shiftKey&&i===btns.length-1){
        e.preventDefault();btns[e.shiftKey?btns.length-1:0].focus();
      }
    }
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    const direction=e.key==='ArrowRight'?1:-1;
    if(!current&&!pages.contains(e.target)&&steps[shot+direction]){
      display(shot+direction);
      if(shots.includes(e.target))shots[shot].focus({preventScroll:true});
    }else{
      move(Math.max(0,Math.min(labels.length-1,current+direction)));
      if(pages.contains(e.target))pages.children[current].focus({preventScroll:true});
    }
  }
  root.addEventListener('click',pressed,{signal:controls.signal});
  root.addEventListener('keydown',keys,{signal:controls.signal});
  deck.scrollTo({left:0,behavior:'instant'});
  display(0);rule(0);sync();
  document.fonts.ready.then(()=>{if(!controls.signal.aborted)display(shot);});
  const title=document.createElement('strong');
  title.textContent=lesson.title;
  root.querySelector('#theater-tag').append(title);
  const replay=root.querySelector('#theater-replay'),oldLabel=replay.textContent;
  replay.textContent='Replay';
  replay.setAttribute('aria-label','Replay lesson');
  root.tabIndex=-1;
  return {sync,chatVoice,destroy(){
    controls.abort();
    root.removeAttribute('tabindex');
    // Detach the three high-resolution board canvases and all hit targets
    // once the close animation has finished, before a live leg can start.
    deck.replaceChildren();pages.replaceChildren();foot.replaceChildren();
    deck.after(pages);pages.removeAttribute('role');
    title.remove();replay.textContent=oldLabel;
    replay.removeAttribute('aria-label');
  }};
}
