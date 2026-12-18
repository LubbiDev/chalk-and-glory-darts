import { firstVisitReview } from '../game/first-visit.mjs?v=175';
import { R_BOARD_EDGE } from '../engine.mjs?v=175';

// Each crop looks straight at the board. Both marks are in world units,
// never moved to the centre of a scoring segment or rotated to face 20.
function picture(canvas,texture,{mark,impact}){
  const c=canvas.getContext('2d'),width=canvas.width,height=canvas.height;
  const gap=Math.hypot(mark.x-impact.x,mark.y-impact.y);
  const k=height/Math.max(.55,gap*1.36);
  const cx=width/2-k*(mark.x+impact.x)/2;
  const cy=height/2+k*(mark.y+impact.y)/2;
  const r=R_BOARD_EDGE*k;
  c.fillStyle='#13342f';c.fillRect(0,0,width,height);
  c.imageSmoothingQuality='high';
  c.drawImage(texture,cx-r,cy-r,r*2,r*2);
  const wash=c.createLinearGradient(0,0,0,height);
  wash.addColorStop(0,'#06171464');wash.addColorStop(.48,'#0414100c');wash.addColorStop(1,'#06171468');
  c.fillStyle=wash;c.fillRect(0,0,width,height);
  const dot=(point,rad,fill,line,size)=>{
    c.beginPath();c.arc(cx+point.x*k,cy-point.y*k,rad,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}
    if(line){c.strokeStyle=line;c.lineWidth=size;c.stroke();}
  };
  dot(mark,24,null,'#08110a',10);
  dot(mark,24,null,'#ffda75',5);
  dot(impact,12,'#fff9db','#071b18',7);
  dot(impact,4,'#073730');
}
export function firstVisitCard(panel,texture,shots,startLeg,slow=null){
  const {rows,advice,total,hits,clean}=firstVisitReview(shots);
  const ready=hits===3&&clean===3&&slow&&shots.every(s=>s.halfSpeed);
  const row=(r,i)=>{
    const shot=shots[i];
    // An unqualified "Right" reads as praise even when the line missed.
    const line=r.start==='Right'||r.start==='Left'?'Off '+r.start.toLowerCase():r.start;
    const release=r.end==='On time'?'Lift on time':r.end==='Held'?'Long hold':
      shot.execution?.stroke?r.end+(shot.execution.stick?' push':' flick'):r.end;
    return `<button data-lab="shot-${i}" type="button"
      aria-label="Dart ${i+1} from ${r.side.toLowerCase()}. Aimed ${r.aim}. Hit ${r.hit}. ${line}. ${release}.${shot.halfSpeed?' Half speed.':''} Inspect release.">
      <small>${i+1} · ${r.side}${shot.halfSpeed?'<em>½×</em>':''}</small><canvas width="440" height="270" aria-hidden="true"></canvas>
      <b class="${r.matched?'fw-match':''}">${r.aim} <i>→</i> ${r.hit}</b>
      <span class="${r.pressed?'fw-match':''}">${line}</span>
      <span class="${r.lifted?'fw-match':''}">${release}</span>
    </button>`;
  };
  panel.innerHTML=`<section class="fw-report">
    <div class="lab-x"><small>Warm-up · Unscored</small><button type="button" data-lab="angles" aria-haspopup="dialog">Angles</button><button type="button" data-lab="close" aria-label="Back to the board">Close ×</button></div>
    <h2>${hits===3?'Three on target':'Your three darts'}</h2>
    <div class="fw-stats"><span>${hits}/3 on target</span> <span>${clean}/3 clean releases</span></div>
    <div class="fw-cards">${rows.map(row).join('')}</div>
    <div class="fw-key"><span>◯ Aim</span><span>● Tip</span><span>Choose a dart to inspect</span></div>
    <div class="fw-sum"><strong>${rows.map(r=>r.points).join(' + ')} = ${total}</strong><span>${ready?'Try the same three targets at full speed.':advice}</span></div>
    <div class="fw-actions">
      <button type="button" data-lab="replay">Replay</button>
      <button type="button" data-lab="again">Again</button>
      ${slow===null?'':`<button type="button" data-lab="repeat-pace" aria-label="Another warm-up at ${slow?'full':'half'} speed">${slow?'Full speed':'½ speed'}</button>`}
      <button type="button" class="lab-go" data-lab="continue">${startLeg?'Start leg':'Free practice'} ›</button>
    </div></section>`;
  panel.querySelectorAll('.fw-cards canvas').forEach((c,i)=>picture(c,texture,shots[i]));
}
