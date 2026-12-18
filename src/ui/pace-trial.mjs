import {BOARD_MM,R_BOARD_EDGE} from '../engine.mjs?v=183';
import {chaseBeds} from '../game/chase.mjs?v=183';
import {pacePairs,paceNow,paceGroups} from '../game/pace-trial.mjs?v=183';
import {phoneButton as button,shell,bedName} from './practice-phone.mjs?v=183';
import {targetName} from './chase-phone.mjs?v=183';

const name=id=>id[0].toUpperCase()+id.slice(1);
const go='class="hp-go"',wide='class="hp-wide"';
const mm=n=>n.toFixed(1)+' mm';
const section=t=>'<div class="hp-section">'+t+'</div>';
const pairNames=pacePairs.map(pair=>pair.map(name).join(' + '));
const slot=i=>'ABBA'[i];

function rail(run){
  const count=run?.darts.length||0;
  return '<div class="pace-rail">'+[0,1,2,3].map(i=>{
    const n=Math.max(0,Math.min(3,count-3*i));
    return '<div '+(run&&Math.floor(count/3)===i?'aria-current="step"':'')+
      '><b>'+slot(i)+'</b><span>'+(run&&count<12?n+(n===1?' dart':' darts'):'Visit '+(i+1))+'</span></div>';
  }).join('')+'</div>';
}
export function paceSetup(target,pair,warning,back){
  const options=chaseBeds.map(code=>'<option value="'+code+'"'+(code===target?' selected':'')+'>'+code+' · '+targetName(code)+'</option>').join('');
  return shell('Compare paces',
    '<div class="pace-setup"><div>'+rail()+
    '<p>Three darts per visit. A and B hide the delivery names until you’ve thrown all twelve.</p>'+
    section('Pick two deliveries')+
    '<div class="pace-pick">'+pairNames.map((label,i)=>button('pace-pair-'+i,label,'aria-pressed="'+(i===pair)+'"')).join('')+'</div></div>'+
    '<div><label class="chase-pick">Fixed target<select data-pace-target>'+options+'</select></label>'+
    '<p><b>Timed throws only.</b> Stick with the pad, Space or A / ×. The line and lift change speed. Each dart gets a clear board with random spread off.</p>'+
    (warning?'<p class="hp-warning">'+warning+'</p>':'')+
    button('pace-start','Start 12 darts',go)+
    '<p>Your settings return after the trial.</p></div></div>','Close',back);
}
export function paceReadout(run,{landed,cancelled,pad,phase}){
  const {count,done,visit,dart,label}=paceNow(run),last=run.darts.at(-1);
  const recent=last?'Last dart · '+bedName(last.hit):'';
  const active=phase==='ready'&&landed;
  const title=done?'Both groups ready':active?'Pace '+label+' · Visit '+visit+'/4 · Dart '+dart+'/3':count+' / 12 darts';
  const note=!landed?'In flight…':done?'Open your card.':cancelled?'Dart kept. Re-aim.':
    run.reason?'Set aside · '+run.reason:
    count%3||!active?recent:pad?'Hold A / ×. Release on green.':'Press on green. Lift on green.';
  return {title,note,ledger:[0,1].map(i=>'<span'+(active&&label==='AB'[i]?' data-up':'')+'>Pace '+'AB'[i]+
    ' <b>'+run.darts.filter(d=>d.slot===i).length+'/6</b></span>').join('')};
}
export function paceCard(run,choice){
  const {count,done}=paceNow(run);
  const heading=targetName(run.target)+' · '+(run.input||'Timed');
  if(!done)return shell('Pace card',section(heading)+rail(run)+
    '<p><b>'+count+' of 12 thrown.</b> Stay on the same mark. We clear the board for every dart.</p>'+
    '<p>Press on green and pull past PAUSE, or hold Space or A / ×. Release on green. Keep the same controls throughout.</p>'+
    button('close','Keep throwing',go)+button('pace-free','End trial · Free Throw',wide));
  if(!choice)return shell('Before the reveal',section(heading)+rail(run)+
    '<p><b>Which pace felt easier to repeat?</b> Think of the first and last visits for A, the two in the middle for B.</p>'+
    '<div class="hp-links">'+button('pace-feel-A','Pace A')+button('pace-feel-B','Pace B')+'</div>'+
    button('pace-feel-skip','No preference · Show groups',wide));
  const card=(g,i)=>'<div class="pace-side"><h3>'+'AB'[i]+' · '+name(g.style)+'</h3>'+
    '<canvas width="396" height="396" role="img" aria-label="Pace '+'AB'[i]+
    ', hits in order. '+g.darts.map(s=>bedName(s.hit)).join(', ')+'"></canvas><b>'+g.hits+'/6 on '+bedName(run.target)+'</b>'+
    '<span>Group <strong>'+mm(g.spread)+'</strong></span><span>Off mark <strong>'+mm(g.offset)+'</strong></span></div>';
  return shell('Your two groups',
    '<div class="pace-result"><div>'+section(heading)+
    '<div class="pace-sides">'+paceGroups(run).map(card).join('')+'</div>'+
    '<div class="pace-key">+ Aim &nbsp; ◇ Group centre &nbsp; · &nbsp; Same scale. Dots can overlap.</div></div>'+
    '<div><p><b>Group</b> is the average distance from each dot to its own group centre. Smaller means tighter.</p>'+
    '<p><b>Off mark</b> is the distance from that centre to your aim. A tight group can still be off target.</p>'+
    '<p>'+(choice==='skip'?'':('You preferred <b>'+name(run.styles[choice==='A'?0:1])+'</b>. '))+
    'Just six darts each. Try the other order.</p>'+
    button('pace-swap','Try the reverse order',go)+
    '<div class="hp-links">'+button('pick-pace','New trial')+button('pace-free','Free Throw')+'</div></div></div>');
}

// Both crops use the same mark, orientation and extent. An outside
// miss can enlarge both charts. It must never disappear off an edge.
export function plotPaces(panel,run,texture){
  const plots=panel.querySelectorAll('.pace-side canvas');
  if(!plots.length)return;
  const {mark}=run;
  const edge=Math.max(12*BOARD_MM,...run.darts.map(({point})=>
    Math.max(Math.abs(point.x-mark.x),Math.abs(point.y-mark.y))*1.18));
  const groups=paceGroups(run);
  plots.forEach((canvas,i)=>{
    const g=groups[i],ctx=canvas.getContext('2d'),n=canvas.width,mid=n/2,scale=mid/edge;
    if(!ctx)return;
    ctx.fillStyle='#081c1c';ctx.fillRect(0,0,n,n);
    if(texture){
      const k=texture.width/(2*R_BOARD_EDGE);
      ctx.drawImage(texture,(R_BOARD_EDGE+mark.x-edge)*k,(R_BOARD_EDGE-mark.y-edge)*k,edge*2*k,edge*2*k,0,0,n,n);
      ctx.fillStyle='rgba(0,12,14,.42)';ctx.fillRect(0,0,n,n);
    }
    ctx.translate(mid,mid);
    const x=p=>(p.x-mark.x)*scale,y=p=>(mark.y-p.y)*scale;
    ctx.lineJoin=ctx.lineCap='round';
    const tint=i?'#92ffe0':'#ffdb86';
    for(const {point} of g.darts){
      ctx.beginPath();ctx.arc(x(point),y(point),10,0,Math.PI*2);
      ctx.lineWidth=6;ctx.strokeStyle='#061e21';ctx.stroke();ctx.fillStyle=tint;ctx.fill();
    }
    const line=(colour,draw)=>{
      ctx.beginPath();draw();ctx.lineWidth=12;ctx.strokeStyle='#001a1cea';ctx.stroke();
      ctx.lineWidth=6;ctx.strokeStyle=colour;ctx.stroke();
    };
    line('#fff',()=>{ctx.moveTo(-15,0);ctx.lineTo(15,0);ctx.moveTo(0,-15);ctx.lineTo(0,15);});
    ctx.translate(x(g.centre),y(g.centre));
    line(tint,()=>{ctx.moveTo(-22,0);ctx.lineTo(0,-22);ctx.lineTo(22,0);ctx.lineTo(0,22);ctx.closePath();});
  });
}
