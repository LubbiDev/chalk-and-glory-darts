// Same measured chart in the chalk cabinet and in the visit review.
// The numbers move away from one another. The tip marks never move.
const colours=['#80f3cf','#ffd68a','#ffa9b2'];
const cream='#fff5dc',gold='#e9c377',mint='#80edc0';
const fmt=mm=>mm.toFixed(1)+' mm';

function line(ctx,x,y,a,b,colour,width=2){
  ctx.beginPath();
  ctx.moveTo(x,y);ctx.lineTo(a,b);
  ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke();
}
function circle(ctx,x,y,r,colour,fill=false,width=2){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
  if(fill){ctx.fillStyle=colour;ctx.fill();}
  else {ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke();}
}
function title(ctx,txt,x,y,size,colour=cream,align='center',family='Barlow Condensed',max=424){
  ctx.font='700 '+size+'px "'+family+'",sans-serif';
  ctx.textAlign=align;
  ctx.fillStyle=colour;ctx.fillText(txt,x,y,max);
}

export function plotVisit(ctx,dots,model=false,tag=18){
  const far=Math.max(...dots.flatMap(({hit,line})=>[Math.hypot(hit.x,hit.y),Math.hypot(line.x,line.y)]));
  const radius=[5,10,15,20,30,40,50,75,100,150,200,250,300,350,400,450].find(n=>n>=far)||Math.ceil(far);
  const scale=164/radius;
  ctx.save();
  circle(ctx,0,0,164,'#051c1a82',true);
  for(const n of [41,82,123,164])circle(ctx,0,0,n,n===164?'#dfedd297':'#c2ffdd3d');
  for(let i=0;i<24;i++){
    const c=Math.cos(i*Math.PI/12),s=Math.sin(i*Math.PI/12),near=i%6?157:0;
    line(ctx,c*near,s*near,c*164,s*164,i%6?'#d4efc550':'#fffae465');
  }
  line(ctx,-13,0,13,0,cream,3);line(ctx,0,-13,0,13,cream,3);
  const xy=dots.map(d=>{
    const p=model?d.line:d.hit;
    return {x:p.x*scale,y:-p.y*scale};
  });
  const used=[{x:0,y:0}];
  const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  // Place legible identifiers even when all three points coincide.
  xy.forEach((p,i)=>{
    const c=colours[i];
    let best,cost=Infinity;
    for(const r of [37,59,81,104])for(let j=0;j<24;j++){
      const a=(j/12+i*2/3-.54)*Math.PI;
      const q={x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)};
      const edge=Math.max(0,Math.abs(q.x)-177,Math.abs(q.y)-170);
      const gap=Math.min(...used.map(k=>length(k,q)),...xy.map(k=>length(k,q)+10));
      const penalty=r+j*.1+edge*1000+Math.max(0,2*tag+3-gap)*300;
      if(penalty<cost){cost=penalty;best=q;}
    }
    const {x,y}=best;
    used.push(best);
    line(ctx,p.x,p.y,x,y,c,2.4);
    circle(ctx,x,y,tag,'#031616',true);
    circle(ctx,x,y,tag-1,c,false,3);
    title(ctx,i+1,x,y+tag/2,tag*1.5,c);
  });
  xy.forEach(({x,y},i)=>{
    circle(ctx,x,y,6.5,'#061317',true);
    circle(ctx,x,y,5,colours[i],true);
  });
  ctx.restore();
  return radius;
}

export function visitSlates(contexts,transform,backdrop,shots,summary){
  const {total,hits,dots,span,mean}=summary;
  contexts.forEach((ctx,i)=>{
    ctx.save();transform(ctx);backdrop(ctx);
    ctx.strokeStyle='#e3cda677';ctx.lineWidth=2.5;ctx.strokeRect(18,18,476,732);
    ctx.lineWidth=1;ctx.strokeStyle='#ffc78057';ctx.strokeRect(25,25,462,718);
    title(ctx,i?(span==null?'FROM EACH AIM POINT':'YOUR GROUP'):'YOUR VISIT',256,93,52,gold);
    line(ctx,50,119,462,119,'#f8e4a884');
    if(i===0){
      title(ctx,'AIM',124,181,40,gold);
      title(ctx,'HIT',260,181,40,gold);
      title(ctx,'PTS',392,181,40,gold);
      for(const [j,d] of shots.entries()){
        const y=258+j*84;
        title(ctx,d.aim,124,y,62,cream,'center','Caveat',137);
        title(ctx,d.hit,260,y,62,d.hit===d.aim?mint:gold,'center','Caveat',137);
        title(ctx,d.points,394,y,64,cream,'center','Caveat');
        line(ctx,52,y+23,458,y+23,'#f7dcab3d',1);
      }
      line(ctx,52,457,458,457,'#f7dcabb8',2);
      title(ctx,total,256,598,143,cream,'center','Caveat');
      title(ctx,hits+' of 3 on target',256,684,52,mint,'center','Caveat');
    }else{
      ctx.save();ctx.translate(256,343);
      const radius=plotVisit(ctx,dots,false,23);ctx.restore();
      title(ctx,'OUTER RING   '+radius+' MM',256,570,39,cream);
      line(ctx,50,598,462,598,'#f8e4a884');
      title(ctx,span==null?'MEAN ERROR':'WIDEST GAP',256,646,39,gold);
      title(ctx,fmt(span??mean),256,712,64,mint,'center','Caveat');
    }
    ctx.restore();
  });
}
