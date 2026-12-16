import { chaseAim, chaseBeds } from '../game/chase.mjs?v=160';
import { tempoReport, tempoCompare } from '../game/tempo.mjs?v=160';
import { phoneButton as button, shell, bedName } from './practice-phone.mjs?v=160';
import { R_BOARD_EDGE, bedToXY } from '../engine.mjs?v=160';

const section=text=>'<div class="hp-section">'+text+'</div>';
const main='class="hp-go"',wide='class="hp-wide"';
const mm=gap=>gap.toFixed(1)+' mm';
const direction=ms=>Math.abs(ms)+' ms '+(ms>0?'longer':'shorter');
const shotName=code=>code==='MISS'?'Out':code==='BULL'?'Bull':code;
export const targetName=code=>code==='BULL'?'Red bull':code==='25'?'Outer bull':
  ({S:'Single',T:'Treble',D:'Double'})[code[0]]+' '+code.slice(1);
const method=(pace,key)=>{
  const [,kind,,,slow,back]=key.split('/');
  const name=pace.kind==='digital'?(kind==='Space'?'Space':'Button')+' held · '+(back==='true'?'return':'first pass'):
    pace.kind==='stick'?'Stick push':(pace.kind==='timed'?'Pull to pause':'Flick return')+
    (kind==='touch'?' · touch':' · pointer');
  return name+(slow==='true'?' · ½ speed':'');
};

export function tempoCard(history){
  if(!history.length)return '';
  const t=tempoReport(history),c=tempoCompare(history);
  const typical=t.needed?t.count+' of 3 readings':'Typical '+t.ms+' ms';
  const caption=t.needed?'Use the same controls for three readings.':
    'Median of '+t.count+' throws · range '+t.spreadMs+' ms.'+
    (c?' Last throw '+c.latestMs+' ms, '+(c.deltaMs?direction(c.deltaMs)+' than the previous median.':'matching the previous median.'):'');
  return section('Your tempo')+
    '<div class="hp-count"><span>'+method(t,history.at(-1).key)+'</span><b>'+typical+'</b></div>'+
    '<p>'+caption+' Take your time between darts. Faster earns no bonus.</p>'+
    button('reset-tempo','Clear tempo readings',wide);
}

export function chaseSetup(target,warning,back=''){
  const chips=['S20','T20','D16','BULL'].map(b=>button('at-'+b,bedName(b),
    'aria-pressed="'+(b===target)+'"')).join('');
  const options=chaseBeds.map(b=>'<option value="'+b+'"'+(b===target?' selected':'')+'>'+b+' · '+targetName(b)+'</option>').join('');
  return shell('Chase your three',
    '<div class="chase-invite"><b>3 + 3</b><span>One bed<br>Two visits</span></div>'+
    '<p>Count your <b>hits</b> in three darts. Beat that number with your next three. Hit all six for a perfect round.</p>'+
    '<p>Level on hits? The closest miss to your bed wins.</p>'+
    section('Choose a target')+'<div class="hp-switch">'+chips+'</div>'+
    '<label class="chase-pick">All 62 beds<select data-chase-aim>'+options+'</select></label>'+
    (warning?'<p class="hp-warning">'+warning+'</p>':'')+
    button('chase-start','Throw at '+targetName(target).toLowerCase(),main)+
    '<p>The target stays fixed. Review your rhythm afterwards. There’s no bonus for speed.</p>','Close',back);
}

function visit(v,title,decide){
  const darts=Array.from({length:3},(_,i)=>{
    const dart=v.throws[i];
    const near=decide&&i===v.best;
    const label=dart?'Dart '+(i+1)+' · '+bedName(dart.bed)+(dart.hit?' · hit':near?' · nearest miss':''):'Dart '+(i+1)+' to come';
    return '<span aria-label="'+label+'" class="'+(dart?.hit?'on':near?'closest':'')+'">'+
      (dart?(dart.hit?'✓ ':'')+shotName(dart.bed):'–')+'</span>';
  }).join('');
  const near=v.nearest===null?'':mm(v.nearest);
  return '<section class="chase-visit"><b>'+title+'</b><strong>'+(v.throws.length?v.hits+' / 3':'Next')+
    '</strong><div>'+darts+'</div><small>'+near+'</small></section>';
}

function rhythm({count,first,second,deltaMs}){
  if(count<3)return '';
  const a=first.pace,b=second.pace;
  if(deltaMs!==null){
    const samples=v=>v.throws.map(t=>t.reading.ms).join(' · ');
    return section(method(a,a.key))+
      '<div class="hp-count"><span>First</span><b>'+samples(first)+' ms</b></div>'+
      '<div class="hp-count"><span>Chase</span><b>'+samples(second)+' ms</b></div>'+
      '<p><b>Median time</b> · '+a.ms+' → '+b.ms+' ms. '+
      (deltaMs===0?'Same median in each visit.':'Your typical input was '+direction(deltaMs)+' in the chase.')+
      ' Find a pace you can repeat. Speed never adds points.</p>';
  }
  const tips=a&&b?'Those inputs differ. Repeat on the same controls to compare.':
    count<6&&a?'Use the same controls on visit two to compare.':
    'Three clear readings on the same controls in each visit let us compare your tempo. Every dart still counts.';
  const line=(v,id)=>v?'<div class="hp-count"><span>'+id+' · '+method(v,v.key)+'</span><b>'+v.ms+' ms</b></div>':'';
  return section('Tempo · median')+line(a,'First')+line(b,'Chase')+'<p>'+tips+'</p>';
}

const onMiss=q=>q.result&&q.total!==6&&q.first.hits===q.second.hits;
export function chaseScores(q,last,coach=false){
  const {count,result,first,second,total,target}=q,decide=onMiss(q);
  const hit=total===1?' hit':' hits';
  const lastCue=last?'<p><b>Last dart · '+(last.hit==='MISS'?'Out':bedName(last.hit))+'</b> — '+
    (last.hit===target?'On target.':last.note)+'</p>':'';
  const help=count===6&&!total&&/^[DT]/.test(target)?
    button('at-S'+target.slice(1),'Warm up on S'+target.slice(1),wide):'';
  const next=result?button('chase-start','Again on '+bedName(target),main):
    button('close','Back to the board',main);
  const legend=decide?'Only the closest miss from each visit is marked.':first.nearest!=null||second.nearest!=null?
    'Distances show the closest miss in each visit.':'';
  return shell('Chase your three',
    '<div class="chase-invite"><b>'+shotName(target)+'</b><span>'+chaseAim(q)+'<br>'+total+hit+' from '+count+'</span></div>'+
    '<div class="chase-board"><canvas width="412" height="412" role="img"></canvas><div>'+
    visit(first,'First',decide)+visit(second,'Chase',decide)+'</div></div>'+
    (legend?'<div class="chase-key">'+legend+'</div>':'')+lastCue+next+help+
    (coach?button('coach','Watch my throw',wide):'')+
    '<div class="hp-links">'+button('pick-chase','New target')+button('free-aim','Free Throw')+'</div>'+
    rhythm(q)+'<p>Most hits wins. If level, we measure each visit’s closest miss to the edge of '+targetName(target).toLowerCase()+'. A dead heat stands.</p>');
}

// Crop the real board at one common scale, without rotating a bottom
// double to the top of the board. Use the same landings as the scorer.
export function illustrateChase(panel,texture,q){
  const canvas=panel.querySelector('.chase-board canvas'),c=canvas.getContext('2d');
  const aim=bedToXY(q.target,{angle:0,rng:()=>.5}),n=canvas.width;
  const describe=({throws,best})=>best<0?'No miss':'Nearest dart '+(best+1)+' · '+mm(throws[best].mm);
  canvas.setAttribute('aria-label',targetName(q.target)+'. First visit, gold circles. '+describe(q.first)+
    '. Chase, green diamonds. '+describe(q.second)+'.');
  if(!texture||!c){canvas.hidden=true;return;}
  const points=v=>(onMiss(q)?v.throws.filter((_,i)=>i===v.best):v.throws).map(d=>d.point).filter(Boolean);
  const a=points(q.first),b=points(q.second),all=[aim,...a,...b];
  const edges=axis=>{
    const t=all.map(p=>p[axis]),hi=Math.max(...t),lo=Math.min(...t);
    return {span:hi-lo,mid:(lo+hi)*.5};
  };
  const x=edges('x'),y=edges('y'),k=n/Math.max(.76,x.span+.32,y.span+.32,x.span*1.22,y.span*1.22);
  const cx=n/2-k*x.mid,cy=n/2+k*y.mid,r=R_BOARD_EDGE*k;
  c.fillStyle='#12322f';c.fillRect(0,0,n,n);
  c.drawImage(texture,cx-r,cy-r,r*2,r*2);
  c.fillStyle='#04110f47';c.fillRect(0,0,n,n);
  const mark=(p,diameter,colour,tilt=false)=>{
    c.save();c.translate(cx+k*p.x,cy-k*p.y);
    c.beginPath();
    if(tilt){
      c.rotate(Math.PI/4);c.rect(-diameter*.37,-diameter*.37,diameter*.74,diameter*.74);
    }else c.arc(0,0,diameter/2,0,2*Math.PI);
    c.strokeStyle='#081512';c.lineWidth=14;c.stroke();
    c.strokeStyle=colour;c.lineWidth=7;c.stroke();c.restore();
  };
  // Smaller diamonds stay legible through a first dart at the same point.
  for(const p of a)mark(p,40,'#ffcf72');
  for(const p of b)mark(p,23,'#8bffdf',true);
}
