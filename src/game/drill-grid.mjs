// A line must cross the middle. Losing an attempt never locks a square,
// so taking an early risk on the centre cannot make a board unwinnable.
import {leg,dart} from './drill-checkout.mjs?v=176';
import {canFinish} from './academy.mjs?v=176';

const layouts={
  club:[25,48,96,56,116,64,72,32,41],
  first:[8,12,16,20,32,24,26,36,40],
  big:[100,104,108,110,121,132,140,161,170]
};
const lines=[[0,4,8],[1,4,7],[2,4,6],[3,4,5]];
const aim=(s,index)=>({...s,index,leg:leg(s.numbers[index])});
function start(variant){
  return aim({numbers:layouts[variant],won:[],lives:5,line:null},4);
}
function select(s,index){
  if(s.line||!s.lives||s.index===index||s.won.includes(index)||s.leg.darts)return s;
  return aim(s,index);
}
function land(s,hit,ctx){
  const shot=dart(s.leg,hit,ctx),{won,bust}=shot;
  if(!shot.end&&canFinish(shot.leg.left,ctx.left-1))return {data:{...s,leg:shot.leg}};
  const {index,numbers}=s;
  if(!won){
    const lives=s.lives-1;
    const fail=bust?'Bust':shot.end?'No checkout':'Out of reach';
    return {data:aim({...s,lives},index),end:true,bust,notice:fail+' · '+(lives?'one life lost':'last life gone')};
  }
  const marks=[...s.won,index];
  const held=i=>marks.includes(i);
  const line=lines.find(l=>l.every(held));
  if(line)return {data:{...s,line,won:marks,leg:shot.leg},won,end:true,notice:'Three through the centre!'};
  const next=!held(4)?4:
    lines.find(l=>l.filter(held).length===2)?.find(i=>!held(i))??numbers.findIndex((_,i)=>!held(i));
  return {data:aim({...s,won:marks},next),won,end:true,notice:numbers[index]+' claimed · '+numbers[next]+' next'};
}
function view(s,ctx){
  const outcome=s.line?'win':!s.lives?'loss':null;
  const count=s.won.length;
  const tries=ctx.turn-Number(!!outcome);
  const completes=lines.some(l=>l.includes(s.index)&&l.every(i=>i===s.index||s.won.includes(i)));
  const grid=s.numbers.map((n,i)=>[n,s.won.includes(i),!!s.line?.includes(i)]);
  return {lead:outcome?'Checkout Grid':s.leg.left+' left · '+(completes?'for the line':s.index===4?'centre':'square '+(s.index+1)),
    cue:outcome?(s.line?'Three in a line through the centre.':'All five lives used. Try a fresh grid.'):ctx.visit.length?'Reach zero on a double or red bull.':
      completes?'Finish for three in a row through the centre.':'Double out, or choose a square before throwing.',
    stats:[['Squares',count+'/9'],['Lives',s.lives]],
    rows:[['Visit',tries],['Darts',ctx.attempts]],
    target:null,...(outcome?{}:{remaining:s.leg.left}),grid,index:s.index,outcome,
    result:s.line?'Three in a row · '+ctx.attempts+' darts':outcome?count+' of 9 squares · out of lives':'',
    ...(s.line?{record:ctx.attempts}:{})};
}
export const cards=[{
  id:'checkout-grid',title:'Tic-Tac-Toe Finishes',group:'finish',house:true,lower:true,
  summary:'Choose a finish. Claim three squares in a line through the centre.',
  variants:[['club','Club · 25–116'],['first','First doubles · 8–40'],['big','Big outs · 100–170']],
  rules:[
    'Take three squares in a straight line through the middle. Both diagonals count. A row along an edge doesn’t.',
    'Play the highlighted finish or choose a free square before throwing. You get one visit of up to three darts. Reach zero on a double or the red bull.',
    'A bust, a missed visit or leaving no possible finish costs one of five lives. The square stays open. Claim the line in as few darts as you can.'
  ],
  start,land,view,choose:select
}];
