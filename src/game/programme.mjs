// A fictional, repeatable tour. Order is also the points-expiry clock and
// save-file order. Keep each code stable across years, including the August slot.
export const divisionNames=['Pub league','County league','Regional Pro','Championship','Premier Division'];
export const leagueSizes=[8,8,10,10,10];
export const pointsPerWin=[1,1,1,2,3];
export const acts=['Opening nights','Spring roadshow','Summer festival','The run-in'];
export const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const gateScores=[61,81,100,121,132,141,170];
export const tracks={
  league:'League',major:'Major',euro:'European Tour',pairs:'World Pairs',team:'Teams',
  weekly:'Premier League',special:'Special',qualifier:'Qualifier'
};
export const steel='Score down to zero. Finish on a double or the bull.';
const schedules=[];
export function programme(year=1,tourFormat,proFrom=0){
  if(tourFormat===1)return professional(year,proFrom);
  const cycle=year%2;
  if(schedules[cycle])return schedules[cycle];
  const events=[];
  function add(code,md,venue,title,track,format,rules,story,options={}){
    const m=Math.floor(md/100)-1,day=md%100,month=months[m];
    const date=day+' '+month.slice(0,3),index=events.length;
    events.push(Object.freeze({code,index,venue,title,date,month,md,track,format,rules,story,
      act:code==='final'?3:m<2?0:m<5?1:m<8?2:3,
      mood:track==='major'||track==='weekly'?'ally_pally':'league',game:'501',
      kind:'cup',size:8,points:0,legs:1,sets:1,gate:'Open entry',...options}));
  }
  function block(number,md,venue){
    add('l'+number,md,venue,'League weekend '+number,'league','Three matches · 501',
      'Three days, three rivals. Win two legs for a match and two table points. Leg difference breaks ties. Your final position decides promotion and relegation.',
      ['Three days off work. They think I’ve gone fishing.','You win your matches. I’ll watch the other boards.','Halfway through. Been going since January, this pencil.',
       'New chalk. Same table.','Two weekends left. Now’s the time to nick a leg.','No favours today. You earn your place on that board.'][number-1],
      {kind:'block',number,legs:2,size:leagueSizes.reduce((sum,n)=>sum+n),gate:'All five divisions'});
  }
  function et(number,md,venue,title){
    add('e'+number,md,venue,title,'euro','Straight knockout · 501',
      'One leg per round. Win two legs in the final. Every match won adds a point to your European total. The best eight after six stops go to Dortmund.',
      ['First trip abroad. Kev’s been practising his nine.','All this way and they’ve got the same doubles.','You get the points. I’ll get the tram.',
       'Might stay another night if you get through.','We’re running out of fridge magnets.','Last chance for Dortmund. No pressure.'][number-1],
      {kind:'euro',number,size:16,points:35});
  }
  function pairs(number,md,venue){
    add('p'+number,md,venue,'Friday Pairs '+number,'pairs','Pairs · 701',
      'One leg of 701 per round. Share a score and alternate visits. You lead for your pair. Each win earns one pairs point. The top four after four Fridays play for the world title.',
      ['Find someone who likes the doubles you hate.','There’s only one chalkboard. You can share it.','Don’t tell your partner you’ve left one.','Four places in the final. Two hands on the cup.'][number-1],
      {game:'701',kind:'pairs',number});
  }
  const cities=['Belfast','Glasgow','Newcastle','Exeter','Brighton','Dublin','Nottingham','Berlin','Manchester','Rotterdam','Sheffield','The O₂ · London'];
  function night(number,md){
    const name=number<9?'Premier League '+number:number===9?'Judgement Night':['Quarter-finals','Semi-finals','Final'][number-10];
    const title=number>9?'Premier League · '+name:name;
    add('n'+number,md,cities[number-1],title,'weekly',number<=9?'League night · 501':'Knockout · 501',
      number<=9?'First to two legs earns two points. Play every rival once. After nine nights the bottom two go out. Points, leg difference, legs won, then entry order decide the cut.':
      'One match. '+(number<12?'Win two legs to book next Thursday.':'First to three legs takes the trophy.'),
      number===9?'Two off the bus tonight. Make sure it’s not you.':number===12?'You’ve played since February for this. Enjoy it.':'Thursday night. I’ve saved you a seat at the front.',
      {kind:'night',number,size:number<=9?10:2**(13-number),legs:number===12?3:2,
        gate:number<=9?'Eight invites + two play-in winners':number===10?'Top eight on Judgement Night':'Win last Thursday'});
  }
  add('masters',119,'Milton Keynes','World Masters','major','Short sets · 501',
    'Win two legs to take a set. First to two sets goes through. A fresh draw of eight opens your season.',
    'First match of the year. Kev’s sharpened both ends of his pencil.',{sets:2,legs:2,points:100});
  block(1,126,'The Copper Arms');
  add('playin',203,'Cardiff','Premier League Play-In','qualifier','Two tickets · 501',
    'Four players. Two matches. Win two legs to join the ten-player Premier League. Lose and your Thursdays are free until next season.',
    'I told them you’d be a handful. Don’t make me look daft.',{kind:'playin',size:4,legs:2,gate:'Four wild cards'});
  add('fish',211,'Weymouth','Big Fish Classic','special','170 sprint',
    'Both start on the biggest finish. First to two legs wins. If you miss, play on from your new score. Finish on a double or the bull.',
    'Bev’s got us a lovely little B&B. Brings it all back.',{game:'170',size:4,legs:2,mood:'sunday'});
  night(1,218);
  night(2,225);
  add('open',302,'Minehead','UK Open','major','Open draw · 501',
    'Sixteen names in the pot. A fresh draw after every round. One leg to get through, then first to two in the final.',
    'Watch that bloke in the flip-flops. He took out 156 in the bar.',{kind:'redraw',size:16,points:100});
  night(3,304);
  pairs(1,305,'Wieze');
  et(1,307,'Wieze','Belgian Darts Open');
  night(4,311);
  block(2,312,'Leeds');
  night(5,318);
  et(2,321,'Göttingen','European Darts Trophy');
  night(6,325);
  add('lake',327,'Lakeside · Frimley Green','Lakeside Open','major','501 · First to two',
    'Win two legs per round. The champion earns a place in the Grand Slam, whatever their world ranking.',
    'A proper stage. If the floorboards creak, that’ll be me sneaking in.',{legs:2,points:60});
  night(7,401);
  et(3,404,'Munich','German Grand Prix');
  night(8,408);
  pairs(2,409,'Graz');
  night(9,415);
  et(4,418,'Graz','Austrian Darts Open');
  night(10,422);
  block(3,423,'Aberdeen');
  night(11,429);
  et(5,502,'Rosmalen','Dutch Darts Championship');
  night(12,506);
  et(6,509,'Prague','Czech Darts Open');
  add('cricket',522,'Las Vegas','World Cricket Championship','special','Cricket · 20 to bull',
    'Hit each of 20 to 15 and the bull three times. Extra marks score until your rival closes that number. Close them all and at least tie on points. Win a Grand Slam place.',
    'Three marks. No bats. I did explain that to Kev.',{game:'cricket',mood:'ally_pally'});
  add('salzburg',604,'Salzburg','European Open','major','Swiss draw · 501',
    'Three rounds, one leg each. Face players near your record, with no rematches. Top four on wins, opponents’ wins, then draw order reach the semis. Win two legs in the final.',
    'Lose your first? Keep your coat off. You’ve got two more.',{kind:'swiss',points:100});
  add('cup',617,'Frankfurt','World Cup of Darts','team','Four-player squads',
    'First to three games. Start with singles 501, pairs 701, triples 701 and team 1001. At 2–2 the captains play 501. Lead each game, then rotate within your side.',
    'One score between four. You do the adding. I’ll mind the coats.',{kind:'squad',legs:3,mood:'ally_pally'});
  add('club',626,'Birmingham','Super Counties','team','Club cup · 1001',
    'Four people to a side. One leg of 1001 per tie. Throw first for your side, then share the score with three teammates in order.',
    'You’re playing for the whole pub. Even that bloke who never gets a round in.',{game:'1001',kind:'club'});
  add('seaside',709,'Blackpool','Winter Gardens Play-In','qualifier','Last eight places · 501',
    'The top eight on 9 July qualify directly. Win one best-of-three match for a place alongside them in Blackpool.',
    'Kev’s got the tickets. You’ve got to get us through the door.',{kind:'playin',size:16,legs:2,mood:'sunday',gate:'Eight seeds sit out'});
  add('matchplay',717,'Winter Gardens · Blackpool','World Matchplay','major','Two clear · 501',
    'First to three legs, but win by two. At 5–5 the next leg decides it. No sets. No easy way home.',
    'A stick of rock for every double you hit. Bev’s a bit worried now.',{legs:3,size:16,kind:'clear',points:100,gate:'Top eight + eight qualifiers'});
  add('women',725,'Winter Gardens · Blackpool','Women’s World Matchplay','major','Invitational · 501',
    'Seven of the tour’s best women and a guest place for you. First to two legs goes through. The winner books a place in the Grand Slam.',
    'They remember every single double you’ve left them. Especially Dot.',{legs:2,gate:'Seven invites + guest spot'});
  add('skills',731,'Morecambe','All-Star Weekend','special','Quadro 240',
    'The blue and gold ring scores four times the number. Add up three visits each. Highest total wins. Play extra visits if level.',
    'Four times twenty. I’ve checked it twice. It’s still eighty.',{game:'quad',mood:'sunday'});
  add('august',819,cycle?'Bristol':'Singapore',cycle?'Atlantic Cup':'World Darts Games',cycle?'team':'special',cycle?'Pairs and singles':'Three disciplines',
    cycle?'Win two of three games. Start as a pair from 701, then split for singles 501. Captains race from 170 if level.':
    'Win two games. Play 501, then Cricket. If level, a Quadro 240 shootout settles the match.',
    'Two weeks with no darts. I’ve forgotten what day it is.',{kind:cycle?'atlantic':'games',legs:2,mood:'ally_pally'});
  add('queue',828,'East End · London','The Queue','special','Winner stays on',
    'Eight names. One leg against each new arrival. Win to stay at the board. Each new leg starts higher, from 61 up to 170. The last player standing takes the pot.',
    'Seven coins on the table. And Kev’s only got a note.',{kind:'queue',game:'61',mood:'boozer'});
  block(4,903,'Cardiff');
  pairs(3,910,'Dublin');
  add('pub',918,'The Copper Arms','Pub Grand Prix','qualifier','Double in · 301',
    'The top seven on 18 September go straight to Leicester. Win three one-leg matches to join them. Open and finish on a double or bull. The opening double scores.',
    'The first one’s got to be a double. Bev’s got that in writing.',{game:'301di',mood:'boozer',gate:'Outside the top seven'});
  add('gp',1003,'Leicester','World Grand Prix','major','Double in · Sets',
    '501. Hit a double or the bull to start scoring and again to finish. Two legs to a set. Win two sets to go through.',
    'Half that room have still got 501 on the board.',{game:'501di',legs:2,sets:2,points:100,gate:'Top seven + pub champion'});
  pairs(4,1008,'Amsterdam');
  block(5,1015,'Dublin');
  add('dortmund',1022,'Dortmund','European Championship','major','European finals · 501',
    'Eight players seeded by their European Tour wins. First to two legs per match. The winner qualifies for the Grand Slam.',
    'Six weekends on the road. Now they find out who’s best.',{legs:2,points:100,gate:'Top eight on the European Tour'});
  add('clash',1030,'Tokyo','Dual-Code Clash','special','Steel and marks',
    'Win two games. Play 501 and Cricket, then a 170 decider if needed. Take the trophy to earn a Grand Slam place.',
    'We’ve just landed and Kev’s already marked three twenties.',{kind:'mix',legs:2});
  add('slam',1106,'Wolverhampton','Grand Slam of Darts','major','Groups then knockout',
    'Four groups of four. One leg against each rival. The top two in each group by wins, then draw order, go through. Knockouts are first to two legs.',
    'Three chances. Try not to need the third.',{kind:'groups',size:16,points:100,gate:'Tour champions, then world rank'});
  add('duos',1113,'Rotterdam','World Pairs Championship','pairs','Pairs finals · 701',
    'First to two legs in the semis and final. Share 701 and alternate visits with your season partner. You lead for your pair.',
    'Two winners. One trophy. Sort that out on the train.',{kind:'pairs',game:'701',size:4,legs:2,gate:'Top four in Friday Pairs',mood:'ally_pally'});
  block(6,1119,'Manchester');
  add('playoffs',1127,'Coventry','Promotion Play-offs','league','Division decider',
    'Third plays third from bottom in the division above. Win two legs of 501 to start next year in the higher division. The loser plays in the lower division.',
    'This time next year we could be in the big room.',{kind:'playoffs',legs:2,gate:'Third up against third from bottom'});
  add('last',1204,'Barnsley','Last Chance Qualifier','qualifier','Eight places · 501',
    'The top 24 on 4 December qualify directly. Win two legs in one match to reach the World Championship.',
    'Miss this train and we’re watching it on the telly.',{kind:'playin',size:16,legs:2,gate:'Outside the top 24'});
  add('world',1215,'Alexandra Palace · London','World Championship','major','32 players · Pure sets',
    'The top 24 on 4 December join eight qualifiers. Two legs to a set. Win two sets each round. Survive four matches to return for the January final.',
    'They’ve put lights on the hill. You can see them from our kitchen.',{kind:'world',size:32,legs:2,sets:2,points:250,gate:'Top 24 + eight qualifiers'});
  add('final',103,'Alexandra Palace · London','World Championship Final','major','Best of five sets',
    'Two legs to win a set. First to three sets is world champion. Win the title, then enjoy a fortnight off.',
    'There’s one empty chair at the table. It’s for the cup.',{size:2,legs:2,sets:3,points:250,gate:'Win a world semi-final'});
  return schedules[cycle]=Object.freeze(events);
}

// Keep the published programme above as the replay contract for unmarked
// calendars and film fixtures. Fresh pro draws retain these fields and cuts,
// with distances matched to each surviving round of the smaller draws.
const proDates=[];
function distances(e){
  const legs=(values,rules,format=e.format)=>({distances:Object.freeze(values),legs:values[0],rules,format});
  const sets=(values,length,rules,format=e.format)=>({...legs(values,rules,format),sets:values[0],legs:length});
  switch(e.kind){
    case 'block':return legs([6,6,6],'Three league matches. First to 6 legs earns two points. Leg difference, legs won and draw order break ties.');
    case 'night':{
      const n=e.number,target=n===12?11:n===11?10:6;
      return legs([target],n<=9?'First to 6 legs earns two points. Top eight after nine nights advance on points, leg difference, legs won and entry order.':
        'First to '+target+' legs '+(n===12?'wins the Premier League.':'reaches next Thursday’s '+(n===10?'semi-final.':'final.')));
    }
    case 'euro':return legs([6,6,7,8],'First to 6 legs through the quarters, 7 in the semis and 8 in the final. Each match win earns one European point. Top eight go to Dortmund.');
    case 'pairs':return e.number?legs([2,3,4],'Share 701 and alternate visits. First to 2 legs in the quarters, 3 in the semis and 4 in the final. One point per win. Top four reach Rotterdam.'):
      legs([5,6],'First to 5 legs in the semis and 6 in the final. Share 701 with your season partner and alternate visits. You lead.');
  }
  switch(e.code){
    case 'masters':return sets([4,5,6],2,'First to 4 sets in the quarters, 5 in the semis and 6 in the final. Two legs win a set. At 1–1 the next leg takes the set.');
    case 'playin':return legs([6],'Four players, two places. Win 6 legs to reach the Premier League. Lose and your Thursdays are free until next season.');
    case 'open':return legs([10,10,11,11],'Redraw after every round. First to 10 legs in the last 16 and quarters, 11 in the semis and final.');
    case 'lake':return sets([4,5,6],3,'First to 4 sets in the quarters, 5 in the semis and 6 in the final. Three legs win a set. The champion qualifies for the Grand Slam.','Sets · 501');
    case 'cricket':return legs([2,3,4],'Close 20 to 15 and bull with three marks each. Extra marks score until your rival closes. Close all seven level or ahead to win. First to 2 games, then 3 and 4.');
    case 'salzburg':return legs([6,6,6,11,11],'Three Swiss matches to 6 legs. Top four on wins, opponents’ wins and draw order advance. First to 11 legs in the semis and final.');
    case 'seaside':return legs([6],'The top eight on 9 July qualify directly. Win 6 legs in one match to join them at Blackpool.');
    case 'matchplay':return legs([11,16,17,18],'First to 11 legs, then 16, 17 and 18. Win by two. If level two legs beyond the target, one last leg decides it.');
    case 'women':return legs([4,5,6],'Seven invitations and your guest place. First to 4 legs in the quarters, 5 in the semis and 6 in the final. Win a Grand Slam place.');
    case 'pub':return legs([2,2,3],'Outside the top seven on 18 September? Win 2 legs in the quarters and semis, then 3 in the final for Leicester. Begin and finish on a double or bull.');
    case 'gp':return sets([3,5,6],3,'Double or bull to start and finish every leg. The opening double scores. Three legs win a set. First to 3 sets in the quarters, 5 in the semis and 6 in the final.');
    case 'dortmund':return legs([10,11,11],'Eight European qualifiers. First to 10 legs in the quarters and 11 in the semis and final. The winner qualifies for the Grand Slam.');
    case 'slam':return legs([5,5,5,16,16,16],'Three group matches to 5 legs. Top two advance on wins, leg difference, legs won and draw order. First to 16 legs from the quarters.');
    case 'playoffs':return legs([6],'Third plays third from bottom in the division above. First to 6 legs earns a place in the higher division next year.','Division decider · 501');
    case 'last':return legs([6],'Top 24 qualify directly. Win 6 legs in one match for one of eight remaining World Championship places.');
    case 'world':return sets([4,4,5,6],3,'First to 4 sets in the last 32 and last 16, 5 in the quarters and 6 in the semis. Three legs per set. Win the deciding set by two, with sudden death at 5–5.','32 players · 501 sets');
    case 'final':return sets([7],3,'First to 7 sets wins the world title. Three legs win a set. At 6–6 in sets win by two legs, with sudden death at 5–5.','Best of 13 sets · 501');
    default:return {};
  }
}
// proFrom counts *original* dates to replay verbatim. Never renumber a
// result or an interval card. Only the as-yet-unplayed suffix may shrink.
function professional(year,proFrom){
  const key=proFrom*2+year%2;
  return proDates[key]??=Object.freeze(programme(year)
    .filter(e=>e.index<proFrom||e.code!=='fish'&&e.code!=='queue')
    .map((e,index)=>e.index<proFrom?e:Object.freeze({...e,...distances(e),index,tourFormat:1,...(proFrom?{proFrom}:{})})));
}
