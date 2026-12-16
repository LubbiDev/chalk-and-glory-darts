// Practice examples are independent of the current question and save file.
// The marker track, worked score and the two choices all belong to one drill.
export const lessons = {
  LEVEL_0: {
    title:'Read a wedge', goal:'Find the bed named above the board. A bed is one scoring area.',
    steps:[['S12','Single','The wide cream or black areas score the number once. Both singles here score 12.'],
      ['T12','Treble','The thin coloured ring nearer the middle scores three times the number. T12 scores 36.'],
      ['D12','Double','The thin outer coloured ring scores twice the number. D12 scores 24. The outer bull scores 25 and the centre scores 50.']],
    check:['Which 14 scores 28?','D14','T14','14 × 2 = 28. A treble adds another 14.']
  },
  LEVEL_1: {
    title:'Find the double', goal:'On the keypad, enter the points. On the board, select the thin outer ring.',
    steps:[['D16','Call the points','Twice the number. Double 16 scores 32. To find the bed worth 32, halve the points.'],
      ['S16','Miss inside','You need 32 but land inside the double. Single 16 scores 16. Subtract it to get 16 left.'],
      ['D8','Recover','With 16 left, D8 wins. Only halve an even leave. S5 inside D5 leaves 5, so take S1 for D2. S1 inside D1 busts.']],
    check:['You have 24 left. Pick the double.','D6','D12','24 ÷ 2 = 12. D6 would score only 12.']
  },
  LEVEL_2: {
    title:'Triple the number', goal:'Pick the thin inner ring for the points shown. On the keypad, total every dart. Three in the same treble score nine times the number.',
    steps:[['S19','Start with one','Find 19 on the rim. The wide bed scores 19.'],
      ['D19','Double it','Two lots of 19 make 38. Use this as a stepping stone.'],
      ['T19','Add one more','38 + 19 = 57. Divide 57 by 3 to find 19. Two darts in T19 score 114. Three score 171.']],
    check:['One dart in T18. How many points?','54','162','One T18 is 3 × 18 = 54. Two score 108. Three score 162.']
  },
  LEVEL_3: {
    title:'Count the visit', goal:'A visit is one turn. Add the darts that landed. If asked for a pair, enter just those two before adding the last dart.',
    steps:[['T20','Start high','T20 scores 60. In throwing rounds, pick the gold target first. Always count what landed.'],
      ['S5','Make a pair','Add the 5 next door. For a pair question, enter 65.'],
      ['T19','Count on','Add 57 to 65. Add 60, take back 3. Enter 122 for the whole visit.']],
    check:['T20 + S5 + S19. Call the visit.','122','84','60 + 5 + 19 = 84. A single scores the number just once.']
  },
  LEVEL_4: {
    title:'Score and subtract', goal:'Aim three times. Call the total, then work out what remains. If a smaller sum appears, answer that step first.',
    steps:[['T20','Add your visit','Imagine you start on 301. A treble 20 scores 60.'],
      ['S20','Count the hits','Add 20 to get 80. Use the actual hit even when you aimed elsewhere.'],
      ['S7','Bridge through 100','Call 87. To subtract it, find 100 − 87 = 13. Drop 100 from 301 to get 201. Put 13 back for 214.']],
    check:['From 301, what remains after 97?','204','194','97 is 3 short of 100. Take 100 off 301 and add back 3.']
  },
  CHALKER_301: {
    title:'Mark a leg', goal:'You keep score for both players. Watch the darts, call the visit and enter the new score when asked.',
    steps:[['T18','Watch the throw','Start on 101. The first dart scores 54. Keep a running total.'],
      ['S10','Check the leave','54 + 10 = 64. With 37 left, throwing 36 would leave 1.'],
      ['D18','Call Bust','1 cannot be finished with a double. Choose Bust. The entire visit scores zero and 101 is restored.']],
    check:['On 18, the player hits S18. Your call?','Bust','Game shot','Zero only wins on a double or the inner bull. A single here wipes out the turn.']
  },
  LEVEL_5: {
    title:'Leave a double', goal:'Select a setup bed, then hit the double. If a specific double is requested, practise that route.',
    steps:[['D16','Work backwards','Imagine 47 left and a request for D16. That double scores 32.'],
      ['S15','Choose a single','47 − 32 = 15. Select either wide part of 15 to leave exactly 32.'],
      ['D16','Take it out','Select D16 for 32. It is a useful target because an inside miss still leaves D8.']],
    check:['You want D20 from 53. Start with…','S20','S13','D20 scores 40. 53 − 40 = 13.']
  },
  LEVEL_6: {
    title:'Link two darts', goal:'From 60 up, 44 scores can go in two darts. In a ring hunt, pick the rim numbers. For a checkout, hit the beds and end on a double or bull.',
    steps:[['T17','Find the treble','Try 67. Put a 1 before the final 7 for treble 17. It scores 51.'],
      ['D8','Find its partner','For this shortcut the two rim numbers add to 25. 17 + 8 = 25. The points are 51 + 16 = 67.'],
      ['S17','Rehearse a miss','If the treble lands single, subtract 17 from 67. You still have a shot at the bull for 50.']],
    check:['On 68, T18 lands. What remains?','14','7','68 − 54 = 14 points. The double that scores them is D7.']
  },
  LEVEL_7: {
    title:'Build a big finish', goal:'Choose a first dart that leaves a two-dart finish. After a slip, subtract the actual hit from the score before that dart.',
    steps:[['T20','Find a bridge','Start on 147. T20 scores 60. Drop the first 1 and add 40 to 47 for the same leave, 87.'],
      ['T17','Leave a double','Subtract 51 from 87 for 36. If T17 had landed S17 instead, you would have 70 left.'],
      ['D18','Finish exactly','60 + 51 + 36 = 147. The gauntlet may now ask what a different second dart would have left.']],
    check:['From 128, T20 then S18. What is left?','14','50','128 − 60 − 18 = 50. Count the single that landed.']
  },
  LEVEL_8: {
    title:'Plan for a miss', goal:'Read the darts left. Practise the suggested safety play, compare neighbouring singles, or leave a finish for next visit.',
    steps:[['T20','Check both sides','With 101 left, aiming here risks S1 or S5. Both 100 and 96 can be finished in two darts.'],
      ['25','Spot a bogey','New example, 188 with one dart. Outer 25 leaves 163. A bogey is a score below 170 with no three-dart finish.'],
      ['S18','Leave a route','From 188, the big single leaves 170. That gives you T20, T20, bull next visit.']],
    check:['From 188, the inner bull lands. What remains?','138','163','The bull scores 50. Only the outer 25 leaves 163.']
  },
  CHALKER_501: {
    title:'Call the finish', goal:'Press Bust for a bust. Otherwise call the visit, then enter what’s left. Use Call + Finish if that score can go in three darts, even if the player might miss. Use Call for all other scores.',
    steps:[['T20','Start on 170','The first 60 leaves 110. This is the highest possible two-dart finish.'],
      ['T20','Watch the centre','A second 60 leaves 50. The outer 25 cannot win the leg.'],
      ['BULL','Check the last dart','The inner bull counts as double 25. The visit scores 170 and leaves exactly zero.']],
    check:['Can 169 be finished in three darts?','Yes','No','With a bull last, the first two would need 119. With D20 last, they would need 129. Neither is possible.']
  },
  LEVEL_9: {
    title:'Win a leg', goal:'Reach exactly zero before your opponent. In Double In, hit a double or bull to start scoring. It counts too.',
    steps:[['T20','Aim and throw','Select a bed and follow your throw controls. Once you’re in, count the bed you hit even if you aimed elsewhere.'],
      ['S20','Call and subtract','Count what landed. From 120, T20 and S20 score 80 and leave 40. When marking your rival, read whose score is requested.'],
      ['D20','Win on a double','Hit D20 to win. Going below zero, leaving 1 or reaching zero without a double or bull wipes out this visit.']],
    check:['Double In. S20, D10, T20. Score?','80','100','The opening single does not count. D10 opens the scoring with 20, then T20 adds 60.']
  }
};

// Index 0 or 1 of the correct option. Kept apart from the text for keyboard and screen readers.
export const keys = {LEVEL_0:0,LEVEL_1:1,LEVEL_2:0,LEVEL_3:1,LEVEL_4:0,CHALKER_301:0,
  LEVEL_5:1,LEVEL_6:0,LEVEL_7:1,LEVEL_8:0,CHALKER_501:1,LEVEL_9:0};

// Event rules live outside the twelve-station Academy and never change its
// pass conditions. Worked examples use the same board image as the match.
export const festivalLessons={
  cricket:{
    title:'Close the board',goal:'Hit 20, 19, 18, 17, 16, 15 and bull in any order. Close each with three marks. Singles mark one, doubles two and trebles three.',
    pass:'Close all seven and have at least as many points as your rival.',
    steps:[['T20','Close 20','One treble makes three marks. Your row goes from a dash to ⊗. A slash is one mark and × is two.'],
      ['D20','Score extras','If your rival still has 20 open, this double adds 40 points. Once both players close 20 it scores nothing.'],
      ['BULL','Two bull marks','Outer bull marks one. The centre marks two. Each spare mark scores 25 if their bull is open. Call only the extra points.']],
    check:['Two marks on 18. They have one. You hit T18. Points?','54','36','One of your three hits closes 18. The other two score 36.'],answer:1
  },
  quad:{
    title:'Find ring four',goal:'Score the most points in three visits each. Add up your three darts after every visit. There is no double finish.',
    pass:'The higher score wins. At a tie, both sides get another visit. Repeat until one leads.',
    steps:[['Q20','Four times','Find the blue and gold ring between the bull and the trebles. Q20 scores 4 × 20 = 80.'],
      ['T19','A treble is still a treble','The next thin ring out scores three times the bed number. Add 57 to 80 for 137.'],
      ['S1','Call the visit','Finish with a single one. Your three darts score 80 + 57 + 1 = 138. Call 138, even if you had points already.']],
    check:['Q18, D14 and S20. Call the visit.','120','102','The blue and gold ring scores four times 18. Add 72 + 28 + 20.'],answer:0
  },
  pairs:{
    title:'Share the score',goal:'Your side has one total. You throw first for your side. After each visit the other side throws, then your next teammate. Tap to skip ahead. The throws still count.',
    pass:'Any teammate can check out. Leave a useful double for the next player.',
    steps:[['T20','Make a start','With 121 to go, start on treble 20. Subtract 60 to leave 61.'],
      ['S19','Switch','Single 19 leaves 42. There is no double 21.'],
      ['S10','Set a double','Hit 10 to leave double 16 for your partner. A bust would send you back to 121.']],
    check:['Your partner leaves 32. What wins it?','S16','D16','A double or the bull has to bring your joint score to zero.'],answer:1
  }
};

// Deal without replacement. Where a stamp has only a few possible cards,
// take the oldest successful answer if the whole pool is still recent.
export function trialPicker(recent=[],rng=Math.random){
  const used=new Set();
  const random=pool=>pool[Math.floor(rng()*pool.length)];
  return (pool,key=it=>it.id,choose=random)=>{
    const priority=it=>{
      const id=key(it);
      if(used.has(id))return -1;
      const i=recent.indexOf(id);
      return i<0?recent.length:i;
    };
    const best=Math.max(...pool.map(priority));
    const item=choose(pool.filter(it=>priority(it)===best));
    used.add(key(item));
    return item;
  };
}

// Reserve the checkout before asking for two different rings. Leave a
// different example for the parity question from either accepted neighbour.
export function boardTrial(items,rng=Math.random,recent=[]){
  const draw=trialPicker(recent,rng);
  // A different question can still point straight back to the same bed.
  const familiar=new Set(items.filter(it=>recent.includes(it.id)).map(it=>it.target));
  const pick=pool=>{
    const fresh=pool.filter(it=>!familiar.has(it.target)&&!it.acceptSectors?.some(n=>familiar.has('S'+n)));
    return draw(fresh.length?fresh:pool);
  };
  const win=pick(items.filter(it=>it.act===3&&it.mode==='exact'));
  const open=items.filter(it=>it.act===1&&it.target!==win.target);
  const rings=open.filter(it=>/^[DT]/.test(it.target));
  const first=pick(rings.length?rings:open);
  const other=open.filter(it=>it.target[0]!==first.target[0]);
  const next=pick(other.length?other:open);
  const leave=pick(items.filter(it=>it.mode==='odd_even'));
  const locations=items.filter(it=>it.act===2);
  const different=locations.filter(it=>!it.acceptSectors.includes(Number(leave.target.slice(1))));
  const map=pick(different.length?different:locations);
  return [first,next,map,leave,win].map(item=>({
    kind:'board_basics',item,speedMs:item===leave?8000:7000
  }));
}

// Location drills score a choice of bed, even when it was the wrong one.
// Keep the arithmetic in the ribbon and the reaction in the coach's voice.
export function locationAnswer(ch,bed){
  const it=ch.item;
  if(ch.kind!=='board_basics')return bed.code===ch.target;
  if(it.mode==='sector')return it.acceptSectors.includes(bed.sector);
  if(it.mode==='exact')return (it.accept||[it.target]).includes(bed.code);
  if(it.mode!=='odd_even')return false;
  const left=it.score-bed.value;
  return bed.ring==='S'&&bed.value%2===1&&left>=2&&left<=40&&left%2===0;
}
function scoreBed(bed){
  if(bed.ring==='25')return 'Outer bull = 25';
  if(bed.ring==='BULL')return 'Bull = 50';
  if(bed.ring==='MISS')return 'Off the board';
  if(bed.ring==='D'||bed.ring==='T')return bed.code+' · '+(bed.ring==='D'?2:3)+' × '+bed.sector+' = '+bed.value;
  return 'Single '+bed.sector+' = '+bed.value;
}

export function boardTip(ch){
  const item=ch.item;
  if(item?.mode==='sector'){
    const [a,b]=item.acceptSectors;
    return b?'Either wedge counts. Look for '+a+' or '+b+'.':'Find '+a+' on the rim and follow its wedge inwards.';
  }
  if(item?.mode==='odd_even')return 'Start on a single. '+item.score+' − '+item.target.slice(1)+' = '+(item.score-Number(item.target.slice(1)))+'.';
  const code=item?.target||ch.target;
  if(code==='25')return 'Find the green ring around the red bull.';
  if(code==='BULL')return 'Find the red centre. It counts as double 25.';
  if(!code)return ch.cue||item?.cue||'';
  const n=code.slice(1);
  if(ch.kind==='halving'){
    const n=Number(ch.start.slice(1));
    if(n===1)return 'S1 inside D1 leaves 1 and busts the visit.';
    if(n%2)return 'S'+n+' inside '+ch.start+' leaves '+n+'. Use an odd single below '+n+' to set up a double.';
    return 'S'+n+' inside '+ch.start+' leaves '+n+'. Aim for '+code+'.';
  }
  if(code[0]==='D')return 'Find the thin outer ring on '+n+'.';
  if(code[0]==='T')return 'Find the thin inner ring on '+n+'.';
  return 'Either wide bed on '+n+' scores '+n+'.';
}

export function boardResult(ch,bed,correct){
  const it=ch.item;
  if(it?.mode==='odd_even'){
    const leave=it.score-bed.value;
    if(correct)return it.score+' − '+bed.value+' = '+leave+'. Finish on D'+leave/2+'.';
    const status=leave<2?'Bust.':it.score+' − '+bed.value+' = '+leave+'.';
    return status+' Try an odd single below '+it.score+'.';
  }
  const result=scoreBed(bed);
  if(!correct&&ch.isIntroDemo&&ch.kind==='board_basics'&&it?.target==='D20'){
    const hit=bed.code==='T20'?'Treble 20 = 60':result;
    return hit+'. Try the red outer ring for 40.';
  }
  if(!correct)return result+'. '+boardTip(ch);
  if(bed.ring==='BULL')return result+'. That wins from 50.';
  if(bed.ring==='25')return result+'. The green ring can’t finish a leg.';
  if(it?.mode==='sector')return result+'. Right wedge!';
  return result+'.';
}
