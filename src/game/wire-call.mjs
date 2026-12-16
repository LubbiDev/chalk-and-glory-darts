// A location is the question. The scoring engine decides what it counts.
import {BOARD_MM,R_DOUBLE_IN,R_TREBLE_OUT,R_INNER_BULL,xyToBed} from '../engine.mjs?v=148';

const radial=['S20','T20','D20'];
const neighbours=['S5','S20','S1'];
const centre=['25','BULL'];

export function wireName(code){
  if(code==='25')return 'Outer bull';
  if(code==='BULL')return 'Centre bull';
  return ({S:'Single',T:'Treble',D:'Double'})[code[0]]+' '+code.slice(1);
}

// Each partner crosses the very same wire. The nearest point is still
// well clear of the raised blade, even on the narrow side of the bull.
export function wireDeck(random=Math.random,side=random()<.5?-1:1){
  const deck=[];
  function pair(view,choices,draw){
    const first=random()<.5?-1:1;
    for(const sign of [first,-first]){
      const [radius,angle,description]=draw(sign);
      deck.push({view,choices:[...choices],x:radius*Math.sin(angle),y:radius*Math.cos(angle),description});
    }
  }
  const gap=()=>BOARD_MM*(3.65+.62*random());
  const pitch=()=>(random()-.5)*.056;
  pair('treble',radial,s=>[R_TREBLE_OUT+s*gap(),pitch(),s<0?
    'Between the wires of the narrow middle ring in the 20.':
    'Wide part of the 20, just above the middle ring.']);
  pair('double',radial,s=>[R_DOUBLE_IN+s*gap(),pitch(),s>0?
    'Between the wires of the narrow outer ring in the 20.':
    'Wide part of the 20, just below the outer ring.']);
  const wire=side<0?-1:1;
  pair('sector',neighbours,s=>{
    const r=1.32+random()*.042;
    const a=wire*Math.PI/20+s*Math.asin(BOARD_MM*(5.6+random()*.84)/r);
    const edge=wire<0?'5 and 20':'20 and 1';
    return [r,a,'Wide bed, just '+(s<0?'left':'right')+' of the wire between '+edge+'.'];
  });
  pair('bull',centre,s=>[R_INNER_BULL+s*BOARD_MM*(2.86+.39*random()),3.55+random()*.26,s<0?
    'Inside the small circle at the very centre.':
    'Between the two circular wires at the centre.']);
  return deck;
}

export function judgeWire(shot,call){
  const bed=xyToBed(shot.x,shot.y);
  if(!bed||!shot.choices.includes(call)||!shot.choices.includes(bed.code))return null;
  const {code,value,ring,sector}=bed;
  const factor=ring==='T'?3:ring==='D'?2:1;
  const sum=factor>1?sector+' × '+factor+' = '+value:value+(value===1?' point':' points');
  const reason=ring==='BULL'?'Inside the smallest circle.':ring==='25'?'Between the two centre wires.':
    ring==='T'?'The middle ring trebles the number.':
    ring==='D'?'The outer ring doubles the number.':
    shot.view==='sector'?'Follow this wedge out to the '+sector+'.':
    'The wide bed scores the number once.';
  return {correct:code===call,code,value,sum,reason};
}
