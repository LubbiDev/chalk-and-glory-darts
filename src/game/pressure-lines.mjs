// Spoken by the rival. An empty reply leaves their usual result line in place.
// Only the last visit is known dart for dart. A bust can end an earlier visit
// after one dart, so three darts thrown needn't mean a first-visit finish.
export function pressureReply(id,{won,from,away,beds=[],awayDarts,homeDarts,opening,openingAway,repeat}={}){
  if(typeof won!=='boolean'||!Array.isArray(beds))return '';
  const route=beds.join(' '),last=beds.at(-1);
  const beforeReply=won&&awayDarts===0&&homeDarts===beds.length&&beds.length>0&&
    from===opening&&away===openingAway;
  // Alternate a few callbacks with the usual line. The count is total wins
  // or losses against this rival. It tells us nothing about consecutive legs.
  const again=Number.isInteger(repeat)&&repeat%2===1;
  switch(id){
    case 'sal':return won&&last==='BULL'?'You’ve nicked my bull. Want the crown too?':'';
    case 'silk':return beforeReply&&from===138&&away===32?'Can I change my mind about that bull?':'';
    case 'dot':return beforeReply?'Hang on. I hadn’t started the clock.':'';
    case 'flash':return won&&repeat===1?'Two wins for you. Sign here. And here.':'';
    case 'kit':return won&&again?'Right. New flights. New shirt. New arm.':'';
    case 'ice':return beforeReply&&route==='BULL'?'I’d only got one sleeve off.':'';
    case 'gauge':return won?'':beds.length===1?'How do I measure a group of one?':
      'Leave it there. I’m taking a reading.';
    case 'chip':
      if(won&&route==='S16 D20')return 'One single, one double. Open or wrapped?';
      return !won&&route==='D20 D18'?'Two doubles. Want chips with that?':'';
    case 'rory':return won&&away>=2&&away<=40&&away%2===0?'Anyone know how to unwind a shoulder?':'';
    case 'len':return won&&last==='D20'?'You’re out! That’s good news in here.':'';
    case 'mo':return won&&from===141?'I’ll wear the tape out watching that.':'';
    case 'nell':return won&&from===50?'Ticket fifty! Help yourself to the hamper.':'';
    case 'marge':return won&&again?'Another bear? Where do you put them all?':'';
    case 'pip':return beforeReply?'Out already? You’ve only just checked in.':'';
    case 'brock':return beforeReply&&route==='D17'?'I hadn’t even untied the boat.':'';
    case 'ida':return beforeReply?'I’d polished the cabinet and everything.':'';
    case 'reg':return beforeReply&&route==='D20'?'One dart? I’ve got two acts left!':'';
    case 'vera':return won&&last==='BULL'?'I did call that bull. My mic was off.':'';
    case 'basil':return won&&(route==='T20 S20 D20'||route==='S20 T20 D20')?
      'All three parts. You’re a choir on your own.':'';
    case 'ezra':return last==='BULL'?'Did that bull have to be so loud?':'';
    case 'dino':return won&&beds.length===3?'Three steps! Now do it to music.':'';
    case 'nora':return last==='D10'?'There’s my ten! Been looking for that.':'';
    case 'eli':return won&&route==='T20 T19 D12'?'That’s my tune. You got every note.':'';
    case 'pearl':return beforeReply&&from===100&&beds.length===2?'Two darts! I hadn’t pulled the lever.':'';
    case 'rhea':
      if(beforeReply&&from===86&&beds.length===2)return 'Two darts? I’m still in first gear.';
      return !won&&route==='T20 T20 D20'?'Flat out and I still made the bend!':'';
    case 'frank':return !won?'Keep that take. Lose the others.':
      from===92?'Ninety-two. That’s a lovely tempo.':'';
    case 'gus':return beforeReply?'WELL PLAYED! That was my whisper.':'';
    case 'ada':return beforeReply?'Just the call-out charge, then.':'';
    case 'raf':return !won?'That double gets a shelf of its own.':
      beforeReply&&away===32?'My thirty-two’s still on the shelf.':'';
    case 'pat':return beforeReply&&route==='D17'?'Straight in? I hadn’t called the vote.':'';
    case 'stan':return beforeReply&&route==='D18'?'Hold that pose. I’m nicking the grip.':'';
    case 'ivy':return won&&route==='S11 BULL'?'Eleven, bull. Do you lay tiles as well?':'';
    case 'vito':return won&&again?'Can I be in your winning photo this time?':'';
    case 'flo':return won&&homeDarts>0&&homeDarts<=6?'I only hit snooze once!':'';
    case 'tess':return repeat===4?(won?'Five for you. Go on, draw the diagonal.':
      'Five! I love that line through the four.'):'';
    case 'alf':return won&&again?'One of yours on the scales, please.':'';
    case 'joy':return !won&&!again&&openingAway-opening===100?'A ton behind. Just how I like to start.':'';
    case 'lex':return won?'You beat the clock. I’ll have it looked at.':
      beds.length===3?'Third dart. I like to use every second.':'';
    case 'remy':return won?'Both captains want your number.':
      last==='D16'?'Double sixteen. That’s one captain happy.':'Which team do I put that down for?';
    case 'zap':return won&&route==='BULL D16'?'Bull, double sixteen. Who gave you my code?':'';
    case 'sid':return won&&route==='T19 S12 BULL'?'Number twelve with a bull on the side.':'';
    case 'riff':return won&&from===141&&beds.filter(c=>c?.[0]==='T').length===2?
      'I said more treble. I didn’t mean two.':'';
    default:return '';
  }
}
