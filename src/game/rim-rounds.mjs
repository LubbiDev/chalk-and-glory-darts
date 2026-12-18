import {adjacentPairs,lessonPair,rimPairs} from './rim-lessons.mjs?v=175';
import {tryOpening} from './treble-bridges.mjs?v=175';

// Marks show the example in the explanation. Leave the board clear for
// questions about impossible pairs and scores that cannot be checked out.
function card(score,prompt,answers,correct,why,beds=[]){
  return Object.freeze({score,prompt,answers:Object.freeze(answers),correct,why,beds:Object.freeze(beds)});
}
function round(id,title,summary,advanced,cards){
  return Object.freeze({id,title,summary,advanced,cards:Object.freeze(cards)});
}
const rim=(score,sum)=>rimPairs(score).find(row=>row.sum===sum).pair;
const after=(score,hit)=>[hit,...tryOpening(score,hit).pair];

export const rounds=Object.freeze([
  round('same-treble','Stay on 18','Try three rim totals, then see what a single leaves.',false,[
    card(68,'On 68, T18 leaves D7. What do the two rim numbers add up to?',
      ['30','25','35'],1,
      '18 + 7 = 25. Count each twice for 50, then add the extra 18 for 68.',rim(68,25)),
    card(78,'On 78, T18 leaves D12. Which rim total fits this pair?',
      ['35','25','30'],2,
      '18 + 12 = 30. Twice 30 is 60. Add the extra 18 for 78.',rim(78,30)),
    card(88,'On 88, start with T18 and use the rule of 35. Which double finishes?',
      ['D17','D12','D7'],0,
      '35 − 18 = 17. T18 scores 54, leaving 34 for D17.',rim(88,35)),
    card(68,'On 68 you catch S18. What wins with your last dart?',
      ['Outer bull','D20','Red bull'],2,
      '68 − 18 = 50. The rule of 25 keeps the red bull in play if you hit the single.',['S18','BULL']),
    card(78,'On 78 you catch S18. Which single sets up tops for next visit?',
      ['S10','S20','S18'],1,
      '78 − 18 = 60. You can’t finish in one dart. S20 leaves 40 for D20.',['S18','S20']),
    card(88,'On 88 you catch S18. One dart left. Which treble sets up tops?',
      ['T10','T18','T20'],0,
      '88 − 18 = 70. You can’t finish in one dart. T10 takes off 30 to leave 40.',['S18','T10'])
  ]),
  round('gap','The gap from 81 to 84','Read the squares and triangles where all three rim rules run out.',false,[
    card(81,'On 81, which double follows T19?',
      ['D12','D16','D18'],0,
      '81 is a triangle, one of the trickier finishes. 81 − 57 = 24, so aim for D12.',lessonPair(81)),
    card(82,'The square on 82 uses tops. Which treble leaves 40?',
      ['T18','T16','T14'],2,
      'Keep 40 back. 82 − 40 = 42, so play T14 then D20.',lessonPair(82)),
    card(83,'The triangle on 83 uses D16. Which treble leaves 32?',
      ['T19','T17','T15'],1,
      '83 − 32 = 51. That’s T17, followed by D16.',lessonPair(83)),
    card(84,'On 84, take away 60 with T20. Which double finishes?',
      ['D18','D12','D14'],1,
      '84 is a square. T20 leaves 24, so finish on D12 just as you did on 81.',lessonPair(84)),
    card(81,'What’s the highest score the rule of 30 can reach?',
      ['70','90','80'],2,
      '60 + 20 = 80. You’d need a treble above 20 for 81 to 84. The rule of 25 stops at 70.'),
    card(84,'The rule of 35 gives T14 on 84. What double number would it need?',
      ['21','20','19'],0,
      '35 − 14 = 21. The rim stops at 20. The first pair that works is T15 then D20 on 85.')
  ]),
  round('choices','Pick your route','Choose between a rim rule, a favourite double and a safety shot.',false,[
    card(70,'Which two rim totals both work on 70?',
      ['25 and 35','25 and 30','30 and 35'],1,
      'T20 then D5 gives 20 + 5 = 25. T10 then D20 gives 10 + 20 = 30.',rim(70,25)),
    card(70,'On 70, which treble keeps a bull finish if you catch its single?',
      ['T20','T10','T18'],0,
      'S20 leaves 50 for the red bull. T10 would leave tops, but S10 leaves 60.',['S20','BULL']),
    card(73,'These all finish 73. Which one follows the rule of 30?',
      ['T19 then D8','T11 then D20','T13 then D17'],2,
      '13 + 17 = 30. T13 scores 39 and D17 adds 34. The chart uses T19 then D8.',rim(73,30)),
    card(73,'You fancy tops on 73. Which treble gets you there?',
      ['T13','T11','T19'],1,
      '73 − 40 = 33. Try T11 if you prefer tops to the D17 you get with the rule of 30.',
      adjacentPairs(73).find(pair=>pair[1]==='D20')),
    card(86,'On 86 you’d like to leave D16. Which treble would you choose?',
      ['T18','T16','T20'],0,
      'T18 leaves 32 for D16. The rule of 35 also works here, with T16 then D19.',lessonPair(86)),
    card(88,'You’re happy on T20 and hit it on 88. Which double comes next?',
      ['D17','D16','D14'],2,
      '88 − 60 = 28, so go for D14. T18 then D17 is the rule of 35 option.',lessonPair(88))
  ]),
  round('single-cover','Catch the single','Keep a finish in two if you catch the single in the same wedge.',true,[
    card(128,'On 128, which of these still leaves a finish in two if you hit its single?',
      ['T20','T19','T18'],2,
      'S18 leaves 110 for T20 and bull. S20 or S19 leaves 108 or 109. No dart scores 58 or 59 to leave bull.',after(128,'S18')),
    card(128,'On 128 you hit T18. Which two darts now finish on D16?',
      ['T14 then D16','T16 then D16','T12 then D16'],0,
      '128 − 54 = 74. Use the rule of 30. T14 scores 42 and leaves 32 for D16.',after(128,'T18')),
    card(122,'On 122 you hit S18. Which treble leaves the red bull?',
      ['T19','T18','T20'],1,
      'S18 leaves 104. Stay on 18. T18 takes off 54, leaving 50.',after(122,'S18')),
    card(126,'On 126, which of these singles leaves a finish in two darts?',
      ['S20','S18','S19'],2,
      'S19 leaves 107 for T19 and the red bull. The other two leave 106 or 108.',after(126,'S19')),
    card(127,'On 127 you catch S20. You’ve two darts left. Which pair wins?',
      ['T20 then D20','T19 then bull','T18 then bull'],1,
      '127 − 20 = 107. Take off 57 with T19, then aim for the red bull.',after(127,'S20')),
    card(129,'On 129, which of these singles leaves a finish with two darts left?',
      ['S19','S20','S18'],0,
      'S19 leaves 110. S18 leaves 111, too many. S20 leaves 109 and no dart scores 59 to leave bull.',after(129,'S19')),
    card(130,'On 130 you hit S20. What’s the biggest finish possible with two darts?',
      ['100','110','120'],1,
      'T20 is worth 60 and the red bull is the highest double at 50. Together they take out 110.',after(130,'S20'))
  ]),
  round('short-leaves','Short leaves and 99','Turn 41 to 59 into a shot at tops. Spot a trap with two darts left.',true,[
    card(101,'Start on 101 to 113 and hit T18, T19 or T20. What’s the full range left?',
      ['41 to 59','40 to 58','42 to 60'],0,
      '101 − 60 = 41 at one end. 113 − 54 = 59 at the other. Each leave has a single for tops.',after(101,'T20')),
    card(101,'On 101 you hit T20. Which single leaves tops?',
      ['S11','S9','S1'],2,
      '101 − 60 = 41. Take off the spare point with S1 to leave D20.',after(101,'T20')),
    card(113,'On 113 you hit T18. Which single leaves tops?',
      ['S17','S19','S13'],1,
      '113 − 54 = 59. S19 leaves 40 for D20.',after(113,'T18')),
    card(107,'On 107 you hit T19. What’s the quickest way to finish?',
      ['S10 then D20','Red bull','S18 then D16'],1,
      '107 − 57 = 50. All three routes work, but the red bull only takes one dart.',after(107,'T19')),
    card(101,'On 101 you hit S2. What can you finish on with the last two darts?',
      ['Tops','Red bull','Neither'],2,
      '99 needs 59 for tops or 49 for the bull. No dart scores either, and a smaller double needs more than 60.'),
    card(99,'You’re back on 99 with three darts. After T19, which single leaves D16?',
      ['S10','S12','S18'],0,
      '99 − 57 = 42. S10 leaves D16. You need three darts for 99 and now you’ve got them.',['T19','S10','D16'])
  ]),
  round('bogeys','Seven high bogeys','Find the seven scores from 159 to 170 that can’t go in three darts.',true,[
    card(159,'On 159, which double could win on your third dart?',
      ['Tops','Red bull','Neither'],2,
      'Only tops or bull could score enough. You’d need 119 or 109 from the first two darts. Both are impossible.'),
    card(160,'On 160 you hit two T20s. What wins with your last dart?',
      ['D20','D15','Red bull'],0,
      'Two T20s take off 120. That leaves 40 for tops, the biggest numbered double.',after(160,'T20')),
    card(161,'On 161 you hit T20. Which treble leaves the red bull?',
      ['T18','T17','T19'],1,
      '161 − 60 = 101. T17 leaves 50. Above 160, every three-dart finish ends on the red bull.',after(161,'T20')),
    card(162,'Which of 162 and 163 can you take out in three?',
      ['162 only','163 only','Neither'],2,
      'You need 112 or 113 before the bull. Above 110 you need two trebles. Neither total divides by three.'),
    card(164,'On 164, which treble can you hit twice to leave the red bull?',
      ['T20','T19','T18'],1,
      'Two T19s score 114. That leaves 50. T20 then T18 gives you the same chance.',after(164,'T19')),
    card(165,'Which two scores near 165 both need more than three darts?',
      ['165 and 166','164 and 165','166 and 167'],0,
      '165 and 166 need 115 or 116 before bull. Neither is a multiple of three, so two trebles won’t do it.'),
    card(167,'On 167 you’ve hit T20. Which pair finishes?',
      ['T20 then bull','T19 then bull','T18 then bull'],1,
      '167 − 60 = 107. T19 then the red bull takes it out. You could swap the two trebles.',after(167,'T20')),
    card(170,'Just below 170, which two scores are both bogeys?',
      ['167 and 169','167 and 168','168 and 169'],2,
      'On 168 or 169 you need 118 or 119 for bull. Two trebles can’t do that. On 170, two T20s leave bull.',after(170,'T20'))
  ])
]);
