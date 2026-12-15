// Explicit branches avoid parsing presentation strings like "25/BULL"
// as though both beds leave the same score.
const bullPlans = {
  61: ['S3','D4'], 65: ['S7','D4'], 95: ['S13','D16'],
  125:['T15','D15'], 132:['BULL','D16'], 135:['T15','D20']
};
const outerPlans = {
  61:'D18', 65:'D20', 95:'T10 → D20', 125:'T20 → D20',
  132:'T19 → BULL', 135:'T20 → BULL'
};
function points(code) {
  return code==='BULL'?50:code==='25'?25:Number(code.slice(1))*(code[0]==='T'?3:code[0]==='D'?2:1);
}
export function modelPlan(card) {
  if (!card) return null;
  const {score,dartsLeft,proBed}=card;
  if (proBed==='BULL' && bullPlans[score]){
    return {beds:['BULL',...bullPlans[score]],cover:'Outer 25 leaves '+(score-25)+' · '+outerPlans[score]};
  }
  const leave=score-points(proBed);
  if(dartsLeft===1) return {beds:[proBed],cover:'Leaves '+leave+' for your next visit.'};
  if(leave<2 || leave>40 || leave%2) return null;
  const beds=[proBed,'D'+leave/2];
  const single=Number(proBed.slice(1)), rem=score-single;
  let cover='Single '+single+' leaves '+rem+'.';
  if (dartsLeft===3 && rem>40 && rem<=60) {
    const out=score===64?32:40;
    cover+=' Try S'+(rem-out)+' → D'+out/2+'.';
  }
  return {beds,cover};
}
