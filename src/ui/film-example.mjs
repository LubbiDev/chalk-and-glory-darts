// This lesson uses only the game's recorded visit. The guides are authored
// on its 1296 × 1440 master. No joint positions come from player footage.
const movie='./assets/coaching/three-throws.mp4';
const marks=[1540,3820,6280]; // first visible gap, 40 ms after separation
const frames=[
  {title:'Find the elbow',time:620,button:'Line up',next:'Compare the draw',
   cue:'Watch the rings. The second elbow starts a little higher.',
   detail:'Both darts are aimed at treble 20. From this fixed side view, the elbows are about 2% of the picture height apart. Will that last until release?',
   dots:[[[864,468]],[[853,436]]]},
  {title:'Follow the draw',time:1280,button:'Draw',next:'See the release',
   cue:'Shoulder, elbow, wrist. The angle is tighter on throw two.',
   detail:'The three dots follow the throwing arm. The middle dot sits on the elbow. Compare the two shapes with each other. Neither number is a target.',
   dots:[[[628,396],[843,449],[840,268]],[[628,397],[843,453],[829,272]]],labels:['75°','71°']},
  {title:'Back together',time:marks[0],button:'Release',next:'Check the rhythm',
   cue:'The elbows are almost level when the dart leaves the fingers.',
   detail:'The first dart hit T20 and the second hit single 20. That small difference in the draw can’t explain the miss on its own. Look for a pattern over more visits.',
   dots:[[[847,398]],[[848,397]]]},
  {title:'Read the rhythm',time:0,button:'Rhythm',next:'Try it yourself',
   cue:'2.28 seconds, then 2.46. The third dart took 0.18 seconds longer.',
   detail:'Only one of the three hit treble 20. On your board, film two visits at the same target. Compare the two gaps and the hits. There’s no prize for rushing.'}
];
const labels=['A','B'];
const btn=(id,text,attr='')=>`<button type="button" data-film="${id}" ${attr}>${text}</button>`;
const select=(i,step)=>'aria-pressed="'+(i===step)+'"';
const mark=(group,label)=>{
  const line=group.length===3?`<polyline points="${group.map(p=>p.join(',')).join(' ')}"/>`:'';
  const dots=group.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${group.length===1?39:24}"/>`).join('');
  return `<svg aria-hidden="true" viewBox="0 0 1296 1440" preserveAspectRatio="xMidYMid meet">
    <g class="tf-demo-edge">${line}${dots}</g><g>${line}${dots}</g></svg>${label?'<strong>'+label+'</strong>':''}`;
};
export function createExample({root,film,show,fail,practice}){
  const find=q=>root.querySelector(q);
  const framesAt=labels.map((_,i)=>find('[data-slot='+(i?'b':'a')+'] .tf-example-mark'));
  const box=find('.tf-example'),actions=find('.tf-chapters');
  let flow=null,step=0,loading=false;
  function quit(){
    if(!flow)return;
    flow.abort();flow=null;loading=false;
    root.classList.remove('tf-tutorial','tf-beat');
    box.hidden=actions.hidden=true;
    for(const el of framesAt){el.replaceChildren();el.hidden=true;}
    film.remove('b');film.remove('a');
    film.rate(.25);show('review');
  }
  function paint(state){
    if(!flow||loading)return;
    const frame=frames[step];
    for(let i=0;i<2;i++){
      const c=state[i?'b':'a'];
      const time=frame.time+(i?marks[1]-marks[0]:0);
      framesAt[i].hidden=!frame.dots||state.playing||c.seeking||Math.abs((c.displayMs??c.timeMs)-time)>6;
    }
  }
  function lesson(i){
    if(!flow||loading||!frames[i])return;
    step=i;
    const f=frames[i],beat=!f.dots;
    film.pause();film.loop(0);
    if(film.state.synced===beat)film.sync(!beat);
    if(film.state.selected!=='a')film.select('a');
    root.classList.toggle('tf-beat',beat);
    for(let j=0;j<2;j++)framesAt[j].innerHTML=f.dots?mark(f.dots[j],f.labels?.[j]):'';
    box.hidden=actions.hidden=false;
    actions.innerHTML=frames.map((frame,j)=>btn('view-'+j,frame.button,select(j,i))).join('');
    box.innerHTML=`<small>Kev’s example · ${i+1} / 4</small><h2>${f.title}</h2>
      <blockquote>${f.cue}</blockquote><p>${f.detail}</p>
      ${beat?`<div class="tf-buttons">${marks.map((ms,j)=>btn('jump-'+j,'Dart '+(j+1))).join('')}</div>`:''}
      ${btn('advance',f.next,'class="tf-primary"')}
      ${btn('own','Use my own footage')}`;
    film.rate(beat?1:.25);
    film.seek(f.time);
    paint(film.state);
    root.scrollTop=0;
  }
  async function start(){
    if(flow||['a','b'].some(k=>['ready','loading'].includes(film.state[k].status)))return;
    const owner=flow=new AbortController();
    loading=true;fail('');
    root.classList.add('tf-tutorial');box.hidden=false;box.innerHTML='<p role="status">Opening the sample visit…</p>';
    try{
      const response=await fetch(movie,{signal:owner.signal,credentials:'omit'});
      if(!response.ok)throw Error();
      const file=new File([await response.blob()],'three-throws.mp4',{type:'video/mp4'});
      if(flow!==owner)return;
      for(const [j,key] of ['a','b'].entries()){
        if(!await film.load(key,file))throw Error();
        if(flow!==owner)return;
        film.mark(key,marks[j]);
      }
      loading=false;
      lesson(0);
      actions.querySelector('button')?.focus({preventScroll:true});
    }catch{
      if(flow===owner){quit();fail('The sample needs MP4 playback. Try your own video or choose Just practise.');}
    }
  }
  function act(id){
    if(id==='example'){start();return true;}
    if(!flow)return false;
    if(id==='own'||id==='review'||id==='practice'){
      quit();
      if(id==='practice')show('practice');
      else find('[data-film=file-a]').focus({preventScroll:true});
      return true;
    }
    if(loading)return true;
    if(id==='advance'){
      if(step===frames.length-1){quit();practice();}
      else{lesson(step+1);find('[data-film=advance]')?.focus({preventScroll:true});}
      return true;
    }
    if(/^view-[0-3]$/.test(id)){
      lesson(+id.at(-1));find('[data-film='+id+']')?.focus({preventScroll:true});return true;
    }
    if(/^jump-[0-2]$/.test(id)){film.seek(marks[+id.at(-1)]);return true;}
    return !['play','minus','plus','speed'].includes(id);
  }
  return {act,paint,get active(){return !!flow;},close(){flow?.abort();flow=null;}};
}
