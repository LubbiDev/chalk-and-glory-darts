import {entryOptions,entryChoice,angleText,baseAngle,angles,elevation} from '../game/entry.mjs?v=183';
import {delivery} from '../game/delivery.mjs?v=183';
import {lineOfSight,positionName} from '../game/footwork.mjs?v=183';
import {markerLessons,markerView,markChoice} from '../game/markers.mjs?v=183';
import {lieRows,lieSummary,viewOf,contactText} from '../game/lie.mjs?v=183';
import {lieCamera} from '../render/lie-camera.mjs?v=183';

const button=(code,content,props='')=>`<button type="button" data-lie="${code}" ${props}>${content}</button>`;
const pick=(key,content,on)=>button(key,content,'aria-pressed="'+on+'"');
const line=(title,buttons)=>`<div role="group" aria-label="${title}">${buttons}</div>`;
const go=(key,text)=>button(key,text,'class="lie-go"');
const clean=value=>/^(?:[STQD]?(?:[1-9]|1\d|20|25)|BULL|MISS|OUT|DB|SB)$/.test(value)?value:'–';
const visibility={open:'Clear',tight:'Tight',blocked:'Hidden'};
const note=(text,kind='')=>`<p role="status" class="lie-note ${kind}">${text}</p>`;
const caption=(small,title)=>`<small>${small}</small><h2>${title}</h2>`;
const stance=side=>line('View from the oche',[-1,0,1].map(n=>pick('step'+n,positionName(n),side===n)).join(''));
const lens=profile=>line('Camera',pick('side','Side view',profile)+pick('eye','At the oche',!profile));
const fraction=n=>Math.round(n*10)/10;

// This is the player's own preferred angle, not a score multiplier. The
// practice and replay paths never start a second leg or replace a save.
export function openLie({mastery,onSave,studio,trigger,shots=[],index,lesson=false,practise,readOnly=false}){
  if(document.getElementById('lie-lab'))return;
  const rows=lieRows(shots),group=lieSummary(rows);
  let at=index??rows.length-1;
  const has=rows.length>0;
  // Reviewing a recorded dart can move the camera without editing a
  // player's starting spot. Keep the My throw draft across tab changes.
  const home=()=>mastery.data.ocheSide;
  let spot=home(),preview=entryChoice(mastery.data.entryStyle),saved;
  let mode=has?'visit':lesson?'read':'throw',profile=!lesson,side=has?rows[at].side:spot;
  let n=0,correct=0,answer=null,choice='',tried=false,done=false;
  const total=markerLessons.length;
  const root=document.createElement('dialog');
  root.id='lie-lab';root.setAttribute('aria-label','Dart angles');
  root.innerHTML=`<header>${button('back','‹ &nbsp;Back')}<strong>Dart angles</strong><nav aria-label="Angle tools"></nav></header>
    <div class="lie-body"><figure><div class="lie-image"><canvas role="img"></canvas>
      <div class="lie-cross" aria-hidden="true"></div><span></span><b></b><i hidden>Out</i>
    </div><figcaption></figcaption></figure>
    <article></article></div>`;
  const find=s=>root.querySelector(s),canvas=find('canvas'),box=find('.lie-image');
  let frame=null,plate,request;
  function shoot(){
    request=0;
    if(!root.open||!plate)return;
    const scale=Math.min(2.25,1350/box.clientWidth,920/box.clientHeight,Math.max(1.5,window.devicePixelRatio||1));
    const w=Math.round(box.clientWidth*scale),h=Math.round(box.clientHeight*scale);
    if(w<4||h<4)return;
    if(!frame||canvas.width!==w||canvas.height!==h){
      frame?.dispose();canvas.width=w;canvas.height=h;
      frame=lieCamera(studio,canvas);
    }
    canvas.dataset.render=frame.photo(plate);
  }
  function queue(){
    if(!request)request=requestAnimationFrame(shoot);
  }
  const observer=new ResizeObserver(queue);
  function display(view,tag,value,description,tools){
    plate={...view,profile};
    const none=!view.darts?.length;
    canvas.setAttribute('aria-label',description);
    find('figure span').textContent=tag;
    find('figure b').textContent=value;
    find('figure i').textContent=none?value:'';
    find('figure i').hidden=!none;
    find('.lie-cross').hidden=profile||none;
    find('figcaption').innerHTML=tools;
    root.dataset.view=profile?'profile':'oche';
    queue();
  }
  function preference(){
    const flight=mastery.data.delivery;
    const pitch=delivery(flight).pitch;
    const current=entryChoice(mastery.data.entryStyle);
    const moved=spot!==home(),changed=preview!==current;
    const selected=!moved&&!changed;
    const angle=baseAngle(preview,pitch),label=angleText(angle);
    const m=markerLessons[0],darts=[{...m.darts[0],...angles(angle,0,.35)}];
    const state=visibility[lineOfSight(darts,m.point,side)];
    const demo=profile?'S20 · 10 mm above target':'T20 · '+positionName(side);
    const styles=Object.entries(entryOptions).map(([key,name])=>{
      const value=key==='natural'?({float:'Float',drive:'Drive'}[flight]||'Classic'):angleText(baseAngle(key,pitch));
      return pick('style-'+key,`<strong>${name}</strong><span>${key==='level'?'0°':value}</span>`,preview===key);
    }).join('');
    display({darts,point:m.point,side},demo,profile?label:state,profile?
      'Dart above treble 20. Tail angle, '+label+'.':'Looking from '+positionName(side)+'. The gold spot is '+state.toLowerCase()+'.',
      lens(profile)+(!profile?stance(side):''));
    const tip=profile?'The point scores. The tail changes what you can see. Compare the same single 20 from the oche.':
      state==='Clear'?'You can see the gold spot below your first dart. Keep the point as a marker.':
      'That single 20 hides the gold spot. Step left or right to open the view.';
    const setup=entryOptions[current]+' · '+positionName(home())+' spot';
    const status=!selected?'Preview only. In use · '+setup:saved===false?
      'This session only. Check Player locker.':(saved?'Saved · ':'In use · ')+setup;
    const save=moved?(changed?'Save angle &amp; spot':'Save starting spot'):'Save dart angle';
    return caption('Dart angle &amp; starting spot',entryOptions[preview])+
      `<p>${tip}</p><div class="lie-styles">${line('Usual angle',styles)}</div>`+
      note(status,selected&&saved!==undefined?(saved?'yes':'no'):'')+line('Use this setup',selected?
        (practise?go('practise','Throw three at T20  ›'):go('return','Back to practice')):go('save',save));
  }
  function recorded(){
    const row=rows[at],view=viewOf(rows,at,side);
    const angle=row.label,spot=clean(row.aim);
    const state=view?visibility[view.lay]:'';
    const tag=profile?'Dart '+row.order+'  ·  '+clean(row.hit):spot+' · '+positionName(side);
    const text=profile?'Dart '+row.order+' settled '+angle+'.':'After dart '+row.order+', '+spot+' spot is '+state.toLowerCase()+'.';
    display(view||{darts:[]},tag,!view||profile?angle:state,view?text:contactText(row),
      view?lens(profile)+(profile?'':stance(side)):line('Missing angle',button('side','Side view','disabled')));
    const captionText=group.span==null?'One recorded angle':'Angle range '+fraction(group.span)+'° · Tip spread '+fraction(group.width)+' mm';
    const chips=rows.map((r,i)=>pick('dart-'+i,`<strong>${r.order} · ${clean(r.hit)}</strong><span>${r.label}</span>`,at===i)).join('');
    const noteText=profile||!view?contactText(row):'Gold marks your aim at '+spot+'. You threw from '+positionName(row.side).toLowerCase()+'. Compare the view from either side.';
    return caption(rows.filter(r=>r.dart).length?captionText:'No settled angles','Your visit')+
      line('Compare your darts',chips)+note(noteText)+`<p>${group.cue}</p>`+go('back',readOnly?'Back to replay':'Back to practice');
  }
  function resetPuzzle(){
    const m=markerLessons[n];
    choice=m.kind==='move'?'centre':m.kind==='switch'?m.target:'';
    profile=false;tried=false;answer=null;
  }
  function puzzle(){
    const m=markerLessons[n];
    const selected=m.choices.find(s=>s.id===choice);
    const view=markerView(m,selected?.side,selected?.bed);
    const dart=m.darts.at(-1),angle=angleText(elevation(dart));
    const area=selected?.bed||m.target;
    const tag=profile?'Dart '+m.darts.length+' · '+dart.code:area+' · '+positionName(view.side);
    const state=visibility[view.lie];
    const label=profile?angle:answer||done?state:'Find the gold dot';
    const reveal=(!profile&&view.lie==='open'?'Gold dot visible':'No gold dot visible');
    display({...view,darts:m.darts},tag,label,profile?'Tail angle '+angle:
      tag+'. '+reveal+'. '+m.darts.length+' already in the board.',lens(profile));
    if(done){
      return caption('Read the lie · First try',correct+' / '+total)+
        `<p>A marker can guide your next dart or hide your target. Look for the gap, move if it helps and switch when the maths works.</p>`+
        line('Next steps',button('again','Try again')+(practise?go('practise','Throw three  ›'):go('back','Back')));
    }
    const question=`<p class="lie-prompt">${m.prompt}</p>`;
    const instruction=m.kind==='move'?'Compare each stance. Look for gold at the crosshairs.':
      m.kind==='switch'?'Compare the beds. Leave a finish for your next visit.':
      'The gold dot is at the centre of the crosshairs. Can you see it?';
    const explain=profile?'Choose At the oche to look for the gold dot.':instruction;
    const sub=answer?(answer.correct?'Yes. ':'Try again. ')+answer.feedback:explain;
    const picks=line('Your call',m.choices.map(c=>pick('call-'+c.id,c.label,choice===c.id)).join(''));
    const step=answer?.correct?go('next',n===total-1?'See results  ›':'Next lie  ›'):
      profile?go('eye','Look from the oche  ›'):picks+(m.kind==='read'?'':go('check',
        (m.kind==='move'?'Throw from ':'Aim at ')+selected.label));
    return caption(`Read the lie &nbsp; ${n+1} / ${total} &nbsp; · &nbsp; ${m.left} ${m.left===1?'dart':'darts'} left`,m.title)+
      question+note(sub,answer?answer.correct?'yes':'no':'')+step;
  }
  function render(focus){
    root.dataset.mode=mode;
    const entries=[...(has?[['visit','Your visit']]:[]),...(!readOnly?[['throw','My throw']]:[]),['read','Read the lie']];
    find('nav').innerHTML=entries.map(([id,label])=>pick('mode-'+id,label,id===mode)).join('');
    find('article').innerHTML=mode==='read'?puzzle():mode==='visit'?recorded():preference();
    if(focus){
      const target=find(`[data-lie="${focus}"]`)||find('[data-lie=next]')||find('article button')||find('[data-lie=back]');
      target?.focus({preventScroll:true});
    }
  }
  function submit(){
    const result=markChoice(markerLessons[n],choice);
    if(result?.correct&&!tried)correct++;
    tried=true;answer=result;
  }
  function close(continueToPractice=false){
    if(!root.open)return;
    root.close();cleanup();
    if(continueToPractice)practise?.();
    else trigger?.focus({preventScroll:true});
  }
  function cleanup(){
    observer.disconnect();cancelAnimationFrame(request);frame?.dispose();frame=null;root.remove();
  }
  root.addEventListener('click',e=>{
    e.stopPropagation();
    let code=e.target.closest('[data-lie]')?.dataset.lie;
    if(!code)return;
    if(code==='back'||code==='return')return close();
    if(code==='practise')return close(true);
    if(code.startsWith('mode-')){
      if(mode===code.slice(5))return;
      mode=code.slice(5);profile=mode!=='read';
      side=mode==='visit'?rows[at].side:spot;
    }
    if(code.startsWith('style-'))preview=entryChoice(code.slice(6));
    if(code==='save'&&mode==='throw'&&!readOnly){
      const setup={entryStyle:preview};
      if(spot!==home())setup.ocheSide=spot;
      saved=onSave(setup);
      code=practise?'practise':'return';
    }
    if(code==='eye'||code==='side')profile=code==='side';
    if(code.startsWith('step')){
      side=Number(code.slice(4));
      if(mode==='throw')spot=side;
    }
    if(code.startsWith('dart-')){at=Number(code.slice(5));side=rows[at].side;}
    if(code.startsWith('call-')){
      choice=code.slice(5);answer=null;
      if(markerLessons[n].kind==='read')submit();
    }
    if(code==='check')submit();
    if(code==='next'&&answer?.correct){
      if(n===total-1)done=true;
      else {n++;resetPuzzle();}
      code='none';
    }
    if(code==='again'){n=0;correct=0;done=false;resetPuzzle();}
    render(code);
  });
  for(const type of ['pointerdown','pointerup','keyup'])root.addEventListener(type,e=>e.stopPropagation());
  root.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();close();return;}
    if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();
    const group=e.target.closest('[role=group],nav');
    const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
    if(!dir||!group)return;
    const buttons=[...group.querySelectorAll('button:enabled')];
    e.preventDefault();
    buttons[(buttons.indexOf(e.target)+buttons.length+dir)%buttons.length]?.focus();
  });
  root.addEventListener('cancel',e=>{e.preventDefault();close();});
  root.addEventListener('close',cleanup,{once:true});
  document.body.appendChild(root);
  if(mode==='read')resetPuzzle();
  render();
  root.showModal();observer.observe(box);
  find('[data-lie="mode-'+mode+'"]').focus({preventScroll:true});
  return root;
}
