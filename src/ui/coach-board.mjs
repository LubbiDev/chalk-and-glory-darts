import { R_BOARD_EDGE } from '../engine.mjs?v=160';
import { targetName } from './chase-phone.mjs?v=160';
const ink='#041411',gold='#ffdb81',mint='#75ffcf',ivory='#fffaf1';
const readable=p=>Number.isFinite(p?.x)&&Number.isFinite(p.y);

// A fixed orthographic crop of this board. All four outcomes use the
// same camera. The only moving elements are measured control readings.
export function coachBoard(root,texture,shot,tape){
  const get=q=>root.querySelector(q);
  const canvas=get('.kc-screen canvas'),ctx=canvas.getContext('2d');
  const {width:w,height:h}=canvas,control=shot.controls;
  const aim=shot.mark||shot.aimedXY;
  const choices={
    real:[shot.impact,shot.hit,'Landed'],
    raw:[shot.predicted,shot.centre,'No spread'],
    line:[control.linePoint,control.fixLine,'Line centred'],
    height:[control.heightPoint,control.fixHeight,tape.free?'Level':'Release centred']
  };
  const all=[aim,...Object.values(choices).map(row=>row[0])].filter(readable);
  const bounds=key=>{
    const v=all.map(p=>p[key]),a=Math.min(...v),b=Math.max(...v);
    return {range:b-a,mid:(a+b)/2};
  };
  const x=bounds('x'),y=bounds('y'),k=Math.min(w/(x.range+.51),h/(y.range+.38),h/.74);
  const cx=w/2-k*x.mid,cy=h/2+k*y.mid,r=R_BOARD_EDGE*k;
  // Do the expensive board sample once. Reuse pixels while scrubbing.
  const image=document.createElement('canvas');image.width=w;image.height=h;
  const g=image.getContext('2d');
  g.fillStyle=ink;g.fillRect(0,0,w,h);
  if(texture)g.drawImage(texture,cx-r,cy-r,r*2,r*2);
  const shade=g.createRadialGradient(w/2,h/2,h*.2,w/2,h/2,w*.59);
  shade.addColorStop(0,'#07141112');shade.addColorStop(1,'#01120feb');
  g.fillStyle=shade;g.fillRect(0,0,w,h);
  const point=p=>[cx+k*p.x,cy-k*p.y];
  function stroke(colour,width){
    ctx.lineWidth=width+6;ctx.strokeStyle=ink;ctx.stroke();
    ctx.lineWidth=width;ctx.strokeStyle=colour;ctx.stroke();
  }
  function reticle(p){
    ctx.save();ctx.translate(...point(p));ctx.beginPath();
    ctx.arc(0,0,28,0,Math.PI*2);
    for(let n=0;n<4;n++){ctx.moveTo(0,-23);ctx.lineTo(0,-41);ctx.rotate(Math.PI/2);}
    stroke(gold,5);ctx.restore();
  }
  function tip(p,ghost){
    ctx.save();ctx.translate(...point(p));ctx.beginPath();
    if(ghost){ctx.rotate(Math.PI/4);ctx.rect(-11,-11,22,22);}
    else ctx.arc(0,0,13,0,Math.PI*2);
    ctx.fillStyle=ink;ctx.fill();
    stroke(ghost?mint:ivory,5);
    ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);
    ctx.fillStyle=ghost?mint:ivory;ctx.fill();ctx.restore();
  }
  function paintBoard(choice,show){
    ctx.drawImage(image,0,0);
    const [p,code,label]=choices[choice],ghost=choice!=='real';
    if(show&&ghost&&readable(shot.impact)&&readable(p)){
      ctx.save();ctx.beginPath();ctx.moveTo(...point(shot.impact));ctx.lineTo(...point(p));
      ctx.setLineDash([10,9]);stroke(mint,3);ctx.restore();tip(shot.impact,false);
    }
    reticle(aim);
    if(show&&readable(p))tip(p,ghost);
    get('.kc-bed').textContent='Aim · '+shot.aim;
    const value=show?label+' · '+(code==='MISS'?'Miss':code):'';
    get('.kc-hit').textContent=value;
    get('.kc-hit').hidden=!show;
    canvas.setAttribute('aria-label','Gold sight on '+targetName(shot.aim)+'. '+
      (show?(ghost?'White tip at '+shot.hit+'. Mint diamond. ':'White tip. ')+value:'Before impact.'));
  }
  function instrument(role,value,width,active,good,held){
    const rail=get('[data-kc-meter="'+role+'"]');
    const spot=rail.querySelector('i');
    rail.style.setProperty('--sweet',Math.min(100,width*100)+'%');
    const visible=active&&Number.isFinite(value);
    spot.hidden=!visible;
    if(visible)spot.style.left=(Math.max(0,Math.min(1,(value+1)/2))*100)+'%';
    const readout=!visible?'—':held?'Held':good?'Green':
      role==='line'?value<0?'Left':'Right':value<0?'Low':'High';
    rail.querySelector('b').textContent=readout;
    rail.toggleAttribute('data-ok',good&&visible);
  }
  let last='';
  return function draw(frame,choice){
    const {t,stage,line,height,lineOK,heightOK,held,landed,heightActive}=frame;
    const key=choice+landed;
    if(last!==key){paintBoard(choice,landed);last=key;}
    get('.kc-read').textContent=stage+' · '+Math.round(t)+' ms';
    instrument('line',line,control.hSweet,true,lineOK,held);
    instrument('height',height,control.vSweet,heightActive,heightOK,held);
    for(const b of root.querySelectorAll('[data-kc-when]'))b.setAttribute('aria-pressed',String(b.textContent===stage));
    for(const b of root.querySelectorAll('[data-kc-model]'))b.setAttribute('aria-pressed',String(b.dataset.kcModel===choice));
    const slide=get('.kc-seek');
    slide.value=String(Math.round(t));
    slide.setAttribute('aria-valuetext',get('.kc-read').textContent);
    get('.kc-legend').textContent=choice==='real'?
      (landed?shot.flight?.embedded===false?'No score. The dart didn’t stay in.':
        'White tip · '+shot.deviation.toFixed(1)+' mm from the gold sight.':
        frame.release?'In flight. Watch the full arc in 3D.':tape.free?'Land both markers in green.':
        'Press on green for line. Release on green for height.'):
      choice==='raw'?'Mint diamond · Same throw without spread.':
        'Mint diamond · Only '+(choice==='line'?'line':'height')+' centred, spread off. Actual score stays the same.';
  };
}
