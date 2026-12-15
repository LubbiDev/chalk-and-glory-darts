// Facts are supplied after a player has called a total. Never infer a
// score from the intended bed, the opponent's plan or a bust.
const trev=(txt,clipId)=>({who:'trev',txt,clipId});
const bev=(txt,clipId)=>({who:'bev',txt,clipId});
const kev=txt=>({who:'kev',txt});
export const pubBook={
  breakfast:{title:'Bed & breakfast',mark:'26',example:'20 + 5 + 1',note:'A single twenty and its two neighbours. Round here, any twenty-six earns a trip to Weymouth.',
    scenes:[
      [trev('He’s gone to Weymouth!'), trev('I went to a lovely little bed and breakfast down in Weymouth!','trev_weymouth_1'), bev('God, we don’t have nights like Weymouth any more.')],
      [trev('I stayed in a lovely little B&B in Weymouth with Bev when we were first dating.'),bev('I booked a sea view. He spent the whole weekend facing the dartboard.')],
      [trev('Bloody hell, he loves it down in Weymouth!','trev_weymouth_2'),kev('Another twenty-six. Do we get a season ticket?')],
      [bev('Weymouth again, Trev?'),trev('They’ve kept our table, love.'),bev('It was a folding one. In the car park.')],
      [trev("Full English twenty-six, pal — sausage, egg, and beans! Every pub player's favourite score. Shake it off!",'breakfast_2'),bev('He promised me a four-poster in Weymouth. It was four posters of him.')],
      [kev('Twenty-six. That’s five, twenty and one if you split it the usual way.'),trev('He’s got the numbers. I’ve got the number of that B&B in Weymouth.')],
      [trev('Weymouth! Do us a favour, Bev. Pass us the little suitcase.'),bev('It’s still packed, Trev.')],
    ]},
  nine:{title:'Nein!',mark:'9',example:'3 + 3 + 3',note:'Nine for the whole visit. Trev’s entire German vocabulary.',
    scenes:[[trev('Nein!')],[trev('Nein, nein, nein!'),kev('Just the one nine, Dad.')],[kev('Nine.'),trev('You’re learning German, son!')]]},
  nails:{title:'Bag of nails',mark:'3',example:'1 + 1 + 1',note:'Traditionally three single ones. Trev uses it for any visit worth three.',
    scenes:[[trev('Oh! A bag of nails, they call that!')],[trev('Three. Anyone need a bag of nails?'),bev('Handy. That picture’s been leaning against the wall since Easter.')],[kev('Three points.'),trev('That’s the nails. Who’s got the hammer?')]]},
  fish:{title:'The Big Fish',mark:'170',example:'T20 + T20 + Bull',note:'The highest three-dart checkout on a standard board. The inner bull counts as double 25.',
    scenes:[[bev('Here fishy, fishy!','bev_voice_big_fish')],[bev('A hundred and seventy! Where’s the net, Trevor?')]]},
  lipstick:{title:'In the lipstick',mark:'T',example:'T20 = 60',note:'Trev means the red treble 20 at the top. A treble scores three times the number.',
    scenes:[[trev("Oh, that's filthy — right in the lipstick, mate!",'praise_01')],[trev('That’s right in the lipstick!'),bev('That shade’s discontinued, by the way.')]]},
  dough:{title:'Doubles for dough',mark:'D',example:'D20 = 40',note:'Big trebles get the noise. An exact double or the inner bull wins the leg.',
    scenes:[[trev("Trebles for show, doubles for dough, mate! They can hit all the tons they like — it's the outer ring that buys the pints!",'trev_doubles_dough')],[bev('Doubles for dough, Trevor. Yours is in the bread bin.')]]},
  champagne:{title:'Champagne breakfast',mark:'78',example:'T5 + T20 + T1',note:'All three trebles in the breakfast beds, in any order. A plain 78 won’t do.',
    scenes:[[trev('Champagne breakfast! Get the good glasses out, Bev.'),bev('You’re having it in a mug like everyone else.')],[kev('Three times twenty-six. Even breakfast comes in trebles.')]]},
  bull:{title:'Bull finish',mark:'50',example:'Bull = 2 × 25',note:'The bull can finish a double-out leg. The green outer ring scores 25 and cannot.',
    scenes:[[bev('Straight in the bull! I felt that one in my earrings.')],[trev('Bull to win! That’s a proper way to sign the card.')]]},
  nelson:{title:'Nelson',mark:'111',example:'T19 + T18',note:'Three ones standing in a row. A useful two-dart score, too.',
    scenes:[[trev('Nelson! Both feet off the floor, Bev.'),bev('One of us has to hold the ladder.')]]},
  shanghai:{title:'Shanghai',mark:'120',example:'20 + T20 + D20',note:'A single, double and treble in the same number. If you want it for a checkout, save the double for last.',
    scenes:[[kev('One single, one treble, one double. Six times the number.'),trev('Shanghai! Furthest I’ve been since Weymouth.')]]},
  maximum:{title:'Maximum',mark:'180',example:'T20 + T20 + T20',note:'Three treble twenties. The most you can score with three darts on a standard board.',
    scenes:[[trev("One hundred and eighty! Roof's coming off the boozer!",'trev_spec_180'),bev('Leave it on, Trevor. I only had it done Tuesday.')]]},
  madhouse:{title:'The madhouse',mark:'2',example:'D1 = 2',note:'Double one. A single leaves one and busts your whole visit. Aim a shade outside if you need room to miss.',
    scenes:[[trev('Out of the madhouse!'),bev('Shut the door on your way out. We’ve got the heating on.')]]},
};
export function visitSaying(total,codes=[],bust=false){
  if (bust) return null;
  if(total===26)return 'breakfast';
  if(total===9)return 'nine';
  if(total===3)return 'nails';
  if(total===78 && [...codes].sort().join('/')==='T1/T20/T5')return 'champagne';
  return null;
}
export function sceneFor(id,count=0,{checkout=false}={}){
  // A visit of 170 isn't a checkout, and the winner has no next visit.
  if(checkout&&id==='fish')return [trev('The Big Fish! A hundred and seventy out!'),bev('I told you to bring the big net.')];
  if(checkout&&id==='breakfast')return [trev('Twenty-six and the leg!'),bev('Check out before eleven. Breakfast included.')];
  if(checkout&&id==='nine')return [trev('Nine and out!'),kev('That’s a yes, Dad.')];
  if(checkout&&id==='nails')return [trev('Three and out! Nailed it.')];
  const choices=pubBook[id]?.scenes;
  return choices?.[(Number.isSafeInteger(count)&&count>=0?count:0)%choices.length]||[];
}
export function readSayings(raw={}){
  return Object.fromEntries(Object.keys(pubBook).map(id=>[id,Number.isSafeInteger(raw?.[id])&&raw[id]>0?Math.min(raw[id],9999999):0]));
}
