import {QUAD_IN,QUAD_OUT,numbers} from '../game/festival.mjs?v=176';
import {R_BOARD_EDGE} from '../engine.mjs?v=176';
// Preserve the underlying sisal pixels, including the subtle wear at the
// edges. The same canvas also feeds the player's magnifier.
export function fourthRing(texture){
  let restore=null;
  return function show(on,redrawn=false){
    if(redrawn)restore=null;
    if(!!restore===on)return;
    const canvas=texture.image,ctx=canvas.getContext('2d'),c=canvas.width/2,scale=c/R_BOARD_EDGE;
    const r=Math.ceil(QUAD_OUT*scale)+3;
    if(!on){
      ctx.putImageData(restore,c-r,c-r);restore=null;
    }else{
      restore=ctx.getImageData(c-r,c-r,2*r,2*r);
      ctx.save();ctx.translate(c,c);
      ctx.strokeStyle='#ede2b4';ctx.lineWidth=.009*scale;
      for(let i=0;i<20;i++){
        const a=(i-5.5)*Math.PI/10,b=a+Math.PI/10;
        ctx.beginPath();ctx.arc(0,0,scale*QUAD_OUT,a,b);
        ctx.arc(0,0,scale*QUAD_IN,b,a,true);ctx.closePath();
        ctx.fillStyle=i%2?'#ec9d1be8':'#0574c5ed';ctx.fill();ctx.stroke();
      }
      ctx.restore();
    }
    texture.needsUpdate=true;
  };
}
const marks=['–','/','×','⊗'];
export function cricketPanel(s,short){
  const line=i=>s.sides[i].marks.map((n,j)=>`<b aria-label="${numbers[j]} has ${n} marks">${marks[n]}</b>`).join('');
  return `<div class="marks-table" aria-label="Cricket score"><span>You</span>${line(0)}
    <span>Bed</span>${numbers.map((n,j)=>`<i class="${s.sides.every(p=>p.marks[j]===3)?'both':''}">${n===25?'Bull':n}</i>`).join('')}
    <span>${short}</span>${line(1)}</div>`;
}
export function cricketCall({code,marks,extra,points,blocked}){
  if(blocked&&!marks)return code+' · Both closed · 0 marks';
  const added=marks+' mark'+(marks===1?'':'s');
  if(blocked)return code+' · '+added+' · '+blocked+' blocked';
  if(extra)return (marks?'Closed':'Extra')+' · '+extra+' × '+(points/extra)+' = '+points+' pts';
  return marks?code+' · '+added:'No mark';
}
export function summerTask(s,left){
  if(s.kind==='quad'){
    const round=Math.min(...s.sides.map(p=>p.turns))+1;
    return (round<=3?'Visit '+round+'/3':'Tie-break')+' · '+left+' left. Blue & gold score 4×.';
  }
  if(s.won!==null)return s.won===0?'All seven closed · You win!':'All seven closed · They win.';
  const [me,them]=s.sides;
  const need=numbers.filter((_,i)=>me.marks[i]<3);
  if(!need.length)return 'Score extra hits on their open beds to catch up.';
  if(need.length===1){
    const bull=need[0]===25,n=3-me.marks[numbers.indexOf(need[0])];
    const target=n+(n===1?' mark':' marks')+' on '+(bull?'bull':need[0]);
    if(me.score<them.score)return target+' and catch up on points.';
    return target+(left*(bull?2:3)>=n?' to win.':' needed.');
  }
  return 'Close 20–15 & bull. Three marks each. Extras score.';
}
