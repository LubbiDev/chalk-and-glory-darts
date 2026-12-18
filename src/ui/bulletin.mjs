// Compact score lines shared by the result screen and the yearbook.
import {eventFor,groupTable,fixtureGame} from '../game/season.mjs?v=183';
import {divisionTable,pools,finalPlaces} from '../game/draws.mjs?v=183';
import {weeklyTable,movement,raceList,slamRoutes} from '../game/race.mjs?v=183';
import {divisionNames} from '../game/programme.mjs?v=183';
import {rivalById} from '../game/circuit.mjs?v=183';
import {dressVisit} from '../game/exhibition.mjs?v=183';
export const shortName=id=>id==='you'?'You':rivalById(id)?.short||'To play';
export const prizeText=n=>'£'+n.toLocaleString('en-GB');

// Use the same visit profile as the thrower. The picker can show both
// of Remy's preferences, the live hand-off shows just the upcoming one.
export function partnerDouble(id,visit){
  const bot=rivalById(id);
  if(visit)return dressVisit(bot,visit).favDouble;
  return [...new Set([1,2].map(n=>dressVisit(bot,n).favDouble))].join(' / ');
}
export function nextPartner(m,ch){
  const e=m.event;
  if(e?.kind!=='tour'||!e.partner||m.finished||m.festival||ch.phase!=='throw'||
      ch.onOche||ch.teamMate||ch.bust||ch.noPeekFdi||ch.replySaved)return null;
  // You lead your side. Reading the next name must never advance the order.
  const id=e.team?.[1]||e.partner,visit=(m.partnerForm?.[id]?.visits||0)+1;
  return {name:shortName(id),bed:partnerDouble(id,visit)};
}

// These are decisions already made on the boards. Do not simulate a future
// draw or use the current world ranking to decide an earlier invitation.
const places={
  playin:['Premier League','Cardiff'],seaside:['World Matchplay','Blackpool'],
  pub:['World Grand Prix','Pub Grand Prix'],last:['World Championship','Barnsley'],
  n9:['Rotterdam','Judgement Night'],n10:['Sheffield','Rotterdam'],n11:['London','Sheffield'],
  e6:['Dortmund','European Tour'],p4:['Rotterdam','Friday Pairs'],world:['World final','World semi-final']
};
export function qualification(s,d){
  if(!s?.campaign||!d)return null;
  const {code}=d.event;
  if(!places[code])return null;
  const [target,origin]=places[code];
  let booked=d.through,why=origin;
  if(code==='e6'||code==='p4'||code==='n9'){
    const key=code==='e6'?'euro':'pairs',cut=code==='p4'?4:8;
    // No later dates add points to these three tables.
    const rows=code==='n9'?weeklyTable(s):raceList(s,key);
    const n=rows.findIndex(r=>r.id==='you');
    if(n<0)return null;
    booked=n<cut;
    const neighbour=rows[booked?cut:cut-1];
    const tied=neighbour&&code!=='n9'&&rows[n][key]===neighbour[key];
    why=origin+' #'+(n+1)+(tied?' on seed':'');
  }else if(!d.entered){
    // Everyone without an invitation enters the play-in. Belfast's table
    // does not yet exist when an invited player first arrives in Weymouth.
    if(code==='playin'){booked=true;why='Invited';}
    else if(d.seeds.includes('you')){booked=true;why='World #'+(d.seeds.indexOf('you')+1)+' at the cut';}
    else return null;
  }
  return {source:d,booked,target,why};
}
export function entryStatus(s,e){
  if(!s?.campaign)return null;
  const source={matchplay:'seaside',gp:'pub',world:'last',final:'world',duos:'p4',dortmund:'e6'}[e.code];
  if(e.kind==='night'){
    const place=qualification(s,s.book.playin);
    if(!place?.booked||e.number<=9)return place;
    // A booked quarter-final tells us nothing about the semi-final yet.
    for(let n=9;n<e.number;n++){
      const previous=qualification(s,s.book['n'+n]);
      if(!previous?.booked||n===e.number-1)return previous;
    }
  }
  if(e.code==='slam'){
    const source=slamRoutes.map(k=>s.book[k]).find(d=>d?.win);
    if(source)return {source,booked:true,why:source.event.title+' winner',target:'Grand Slam'};
    const clash=s.book.clash,draw=s.book.slam||s.active;
    if(clash&&draw?.slamCut){
      const booked=(draw.field||draw.entries).includes('you');
      const why='World #'+clash.rank+' at the cut · Last place #'+draw.slamCut;
      return {source:clash,booked,why,target:'Grand Slam'};
    }
  }
  return qualification(s,s.book[source]);
}
// Evaluate all possible final scores on a long-distance board. Never
// promise the player a result based only on a best-of-three scoreline.
function requirement(lines,target,cut,prize){
  const wins=lines.filter(line=>line.score[0]===target);
  const needed=(test)=>wins.filter(line=>test(...line.places)<=cut).at(-1)?.score;
  const sure=needed(Math.max),possible=needed(Math.min);
  if(sure)return (sure[1]===target-1?'A win':'Win '+sure.join('–')+(sure[1]?' or better':''))+
    (sure[1]===target-1?' secures ':' for ')+prize;
  if(!possible)return 'Outside the cut · Play for world points';
  return (possible[1]===target-1?'Win':'Win '+possible.join('–')+(possible[1]?' or better':''))+' and wait for the other boards';
}
export function poolPrize(s){
  const lines=finalPlaces(s);
  if(!lines)return '';
  const swiss=s.active.event.kind==='swiss',cut=swiss?4:2;
  const next=swiss?'semi-finals':'quarter-finals';
  const [win,lose]=lines;
  const possible=lines.flatMap(line=>line.places);
  if(Math.max(...possible)<=cut)return 'Already through to the '+next;
  if(Math.min(...possible)>cut)return 'Out · A win still earns world points';
  if(!swiss&&s.active.event.tourFormat)return requirement(lines,s.next.rule.legs,cut,'a quarter-final place');
  if(Math.max(...win.places)<=cut)return 'Win to reach the '+next;
  if(Math.min(...lose.places)<=cut)return 'Your place depends on the other boards';
  return win.help?'You and '+rivalById(win.help).name+' both need to win':'Win and wait on the other boards';
}
function lastMatch(s,weekly,size){
  const lines=finalPlaces(s);
  const places=lines.flatMap(line=>line.places);
  const best=Math.min(...places),worst=Math.max(...places);
  function chase(cut,prize){
    if(s.active.event.tourFormat)return requirement(lines,s.next.rule.legs,cut,prize);
    const wins=lines.filter(line=>line.score[0]===2);
    const sure=line=>Math.max(...line.places)<=cut;
    const possible=line=>Math.min(...line.places)<=cut;
    if(wins.every(sure))return 'A win secures '+prize;
    if(wins.some(sure))return '2–0 secures '+prize+(wins.every(possible)?' · 2–1 needs help':' · 2–1 falls short');
    const name=prize.replace(/^a /,'');
    const label=name[0].toUpperCase()+name.slice(1);
    if(!wins.every(possible))return label+' · Need 2–0 and help elsewhere';
    if(!lines.some(line=>line.score[1]===2&&possible(line)))return label+' · Win and wait on the other boards';
    return label+' depends on the other boards';
  }
  if(weekly)return worst<=8?'Rotterdam place secured':best>8?'Outside the knockouts · Play for prize money':chase(8,'a Rotterdam place');
  const tier=s.division;
  if(tier<4){
    if(worst<=2)return 'Promotion secured · '+divisionNames[tier+1]+' next year';
    if(best<=2)return chase(2,'promotion');
    if(worst===3)return 'Promotion play-off booked · 27 Nov';
    if(best===3)return chase(3,'a promotion play-off');
  }else{
    if(worst<=6)return 'Top-six invite secured for next year';
    if(best<=6)return chase(6,'a top-six invite');
  }
  if(tier&&worst>=size-2){
    if(best<size-2)return chase(size-3,'safety');
    if(best>size-2)return 'Relegated · '+divisionNames[tier-1]+' next year';
    return worst===size-2?'Survival play-off booked · 27 Nov':chase(size-2,'a survival play-off');
  }
  if(!tier&&best===4&&worst===4)return 'Fourth place confirmed · A win earns a world point';
  return 'Staying in the '+divisionNames[tier]+' · Play for world points';
}
// The calendar must show the position after that weekend, even when the
// player comes back months later. Match day uses the live table instead.
export function tableBrief(s,weekly=false,until=s.league.length){
  const rows=weekly?weeklyTable(s):divisionTable(s,s.division,until);
  const n=rows.findIndex(r=>r.id==='you'),row=rows[n],rank=n+1;
  const division=weekly?'Premier League':divisionNames[s.division];
  // In the eight-player divisions the pools become fixed after match 14.
  // A player already too far back to reach the top four cannot go up.
  const split=rows.length===8&&n>=4&&(row.played>=14||row.points+2*(14-row.played)<rows[3].points);
  const danger=!weekly&&s.division>0&&(split||n>=rows.length-3);
  const cut=weekly?8:danger?rows.length-2:s.division===4?6:2;
  const goal=weekly?'Top eight go through':danger?'Bottom two go down':s.division===4?'Top six get invites':'Top two go up';
  if(!row.played)return {route:division+' · Opening match',prize:goal+(cut===2?'. Third goes to a play-off.':'.')};
  const gap=row.points-rows[n<cut?cut:cut-1].points;
  const margin=gap===0?'Level on points at the cut':gap<0?-gap+' pts behind #'+cut:gap+' pts clear of #'+(cut+1);
  // A tie can still turn on leg difference or draw order. Only announce a
  // clinch when even a perfect run by the chasing player cannot close it.
  const left=2*((weekly?9:18)-row.played);
  let prize=goal+' · '+margin;
  const live=s.active?.event;
  if(weekly?live?.code==='n9':live?.kind==='block'&&until===17&&s.league.length===17)prize=lastMatch(s,weekly,rows.length);
  else if(split&&!s.division)prize='Bottom four · A win still earns a world point';
  else if(weekly&&Math.abs(gap)>left)prize=gap>0?'Rotterdam place secured':'Outside the knockouts · Play for prize money';
  else if(cut===2&&gap>left)prize='Promotion secured · '+divisionNames[s.division+1]+' next year';
  else if(cut===2&&gap< -left){
    const behind=rows[2].points-row.points;
    prize=behind>left?'Promotion out of reach · World points still count':
      n===2?'Third place · Hold on for the play-off':(behind?behind+' pts behind third':'Level with third')+' · Third earns a play-off';
  }else if(cut===2&&n===2)prize='Promotion play-off place · '+margin;
  else if(danger&&n===cut-1)prize='Survival play-off place · '+margin;
  return {rank,route:division+' · #'+rank+' on '+row.points+' pts',prize};
}
function leagueFinish(s,d){
  const tier=s.division,table=divisionTable(s,tier);
  const n=table.findIndex(row=>row.id==='you');
  const rank='#'+(n+1)+' · ';
  if(d.event.kind==='block'){
    if(tier<4&&n===2)return ['Play-off next',rank+'Promotion play-off · 27 Nov'];
    if(tier>0&&n===table.length-3)return ['Play-off next',rank+'Survival play-off · 27 Nov'];
    if(tier===4&&n<6)return ['Invited',rank+'Premier League invite next year'];
  }
  const next=movement(s,'you'),division=divisionNames[next];
  if(next>tier)return ['Promoted',rank+division+' next year'];
  if(next<tier)return ['Relegated',rank+division+' next year'];
  return [d.event.kind==='playoffs'?(d.through?'Staying up':'Play-off lost'):'League complete',rank+'Staying in '+division];
}
export function consequences(s,d){
  if(!s?.campaign||!d)return '';
  const {kind,code,number}=d.event;
  if(kind==='block'&&number<6){
    const {rank,prize}=tableBrief(s,false,number*3);
    return '#'+rank+' · '+prize;
  }
  if(kind==='block'||kind==='playoffs'&&d.entered){
    const [headline,detail]=leagueFinish(s,d);
    return ['Promoted','Relegated'].includes(headline)?headline+' · '+detail:detail;
  }
  if(code==='world')return d.through?'3 Jan · '+shortName(s.next?.rival||s.book.final?.field.find(id=>id!=='you'))+' in the final':'';
  const place=qualification(s,d);
  if(place){
    const {booked,target,why}=place;
    if(!d.entered)return why+' · '+target+' place secured';
    if(code==='playin')return booked?'Premier League · 9 nights booked':'Premier League missed · 12 Thursdays free';
    if(['e6','p4','n9'].includes(code))return why+' · '+target+(booked?' booked':' missed');
    return target+(booked?' place secured':' missed');
  }
  if(d.win&&slamRoutes.includes(code))return 'Grand Slam place secured';
  return '';
}

export function dateResult(s,d){
  const e=d.event,{code}=e;
  if(!d.entered){
    if(code==='playin')return 'Invited';
    if(d.seeds.includes('you'))return 'Already qualified';
    if(code==='playoffs')return 'No play-off needed';
    return 'Didn’t qualify';
  }
  if(d.skip)return 'Withdrew';
  if(d.win)return 'Champion';
  if(e.kind==='block'){
    const w=d.awards.you.won;
    return w+'W · '+(3-w)+'L · +'+2*w+' league pts';
  }
  if(e.kind==='playoffs')return 'Next year · '+divisionNames[movement(s,'you')];
  if(e.kind==='night'&&e.number===9)return weeklyTable(s).slice(0,8).some(r=>r.id==='you')?'Through to Rotterdam':'Outside the top eight';
  if(e.kind==='night'&&e.number<9)return d.through?'Won · +2 pts':'Lost';
  if(!d.trophy&&(code!=='world'||d.through))return d.through?code==='world'?'Through to the final':e.kind==='night'?'Through':'Qualified':'Out';
  const personal=d.rounds.findLastIndex(round=>round.some(g=>g.players.includes('you')));
  const n=d.rounds[personal].length;
  if(e.kind==='queue')return 'Out in leg '+(personal+1);
  if(e.kind==='groups'&&personal<3)return 'Group stage';
  if(e.kind==='swiss'&&personal<3)return 'Swiss stage';
  return ({1:'Runner-up',2:'Semi-final',4:'Quarter-final'})[n]||'Last '+2*n;
}
export function matchScore(q){
  return [(q.rule.sets>1?'Sets '+q.sets.join('–'):''),
    q.rule.legs>1?(q.rule.multi||q.special?'Games ':'Legs ')+q.legs.join('–'):''].filter(Boolean).join(' · ');
}
// The walk-off line belongs to the end of the match. These shorter replies
// cover a rival dropping the opener, taking it and the first break between sets.
const replies={
  steady_eddie:['You’ve found your rhythm.','Same pace next time.','Time to straighten my flights.'],
  big_dave:['You’ve made me put my pint down.','Still got a bit left in the tank.','Someone mind my stool.'],
  pub_shark:['I saw that route too.','Count what I’ve left you.','I know your doubles now.'],
  nervy_nigel:['That made my knees go.','Did you see my hand stop shaking?','Any chance of a chair?'],
  treble_hunter:['I’ll give the 19s a go.','Plenty of board to choose from.','I’ve barely touched the 18s.'],
  sal:['A very small round of applause.','You may rise.','Give my crown a quick polish.'],
  silk:['All yours. For now.','Smooth enough for you?','I’ll just straighten my cuffs.'],
  dot:['Bit quick for my liking.','Worth the wait.','Plenty of evening left.'],
  flash:['I blinked. What happened?','Did anyone time that?','Quick one before the next set?'],
  kit:['Wrong flights. I knew it.','I’m keeping these.','Time for a different colour.'],
  ice:['You kept your cool.','Quiet enough to hear it land.','Two more ice cubes, please.'],
  gauge:['Bang on the mark.','Measured to perfection.','Where’s my tape measure?'],
  chip:['There go my chips.','Salt and vinegar with that?','Any news on my order?'],
  rory:['Nearly jumped out of my shirt.','Might try that shoulder again.','Give the light a minute to settle.'],
  len:['No appeal from me.','That one stands.','New balls? Wrong bag.'],
  mo:['Can I have a copy of that?','Got that on tape.','Turn the cassette over, Kev.'],
  nell:['Lucky number, was it?','Hang on to your ticket.','Don’t draw the hamper yet.'],
  marge:['Pick something off the bottom shelf.','House wins that one.','Time to put the cans back up.'],
  pip:['Room service for you, then.','Did you hear the bell?','Just nipping down to reception.'],
  brock:['That shook the windows.','Plain sailing.','Any change in the forecast?'],
  ida:['You can borrow a medal.','Another little one for the shelf.','Keep the engraver on the line.'],
  reg:['You’re stealing my scene.','Lovely booing. Keep it up.','Short interval. No refunds.'],
  vera:['How did that feel?','Back to the winner. That’s me.','A word from our sponsors.'],
  basil:['You took the high note.','Right on key.','Anyone got a throat sweet?'],
  ezra:['That woke the neighbourhood.','Best work after dark.','How long till sunrise?'],
  dino:['That’s put me out of step.','Still got the moves.','Keep the record spinning.'],
  nora:['Neat job, that.','That’ll hold.','Pass the little spanner.'],
  eli:['Take a bow. A short one.','I do requests.','Just tuning up.'],
  pearl:['Paid out first go.','Hear that money drop?','Leave a coin on the side.'],
  rhea:['Quick off the line.','Away we go.','Quick pit stop.'],
  frank:['That’s thrown my timing.','Right on the beat.','Count us back in, Kev.'],
  gus:['WELL PLAYED. Too loud?','HELLO, BACK ROW!','Saving my voice. HONEST.'],
  ada:['Sprung a leak there.','That’s the first job done.','Just checking the pressure.'],
  raf:['What was my average, though?','Put that in the figures.','Can I see the stats?'],
  pat:['I’ll let that one through.','No objections? Lovely.','Put that in the minutes.'],
  stan:['Show me that grip again.','Seen that somewhere before?','I’ve been watching your elbow.'],
  ivy:['Lovely finish on that.','First one laid straight.','Mind where you put the grout.'],
  vito:['Cut that bit out.','Did you get my good side?','Camera two. Stay with me.'],
  flo:['Did I sleep through that?','Good start. Can I sit down?','Set the alarm for two minutes.'],
  tess:['I’ll need a fresh bit of chalk.','First mark on the wall.','Leave room for a few more.'],
  alf:['Who left that window open?','Barely felt it leave my hand.','Hold these. Feel the weight?'],
  joy:['I’m still here.','Keep the towel where it is.','Listen for the bell.'],
  lex:['You beat me to it.','Just in time.','Who’s got the stopwatch?'],
  remy:['That goes on the other team’s tab.','I’ll take that one myself.','Is it my turn to sign in?'],
  sid:['You’re quick. I’m still taking orders.','First stop. Mind the doors.','One set gone. Anyone tipped the driver?'],
  riff:['That woke the drummer up.','Right. Same again, a touch louder.','Who’s unplugged me?'],
  zap:['I’ve got another credit.','Top of the screen.','Where’s the pause button?']
};
const locals={
  steady_eddie:['Couldn’t knock you out of that rhythm.','Same time next week?'],
  big_dave:['Fair play. What are you having?','Tell Bev I’m staying for one more.'],
  pub_shark:['You gave me nothing there.','I knew what I wanted to leave.'],
  nervy_nigel:['At least I can breathe again.','Look at that. Steady as a rock.'],
  treble_hunter:['You covered every angle.','It pays to move about.']
};
const levelLines=[
  ['You’ve dragged me back in.','All square. I felt that one.','That’s my lead gone.','Now we’re level again.','You weren’t letting me get away.'],
  ['Caught you.','Back level. Now then.','I needed that one.','Did you miss me?','We’re square again.']
];
const breaks=[
  ['I’ll need the next set.','No more room for mistakes.','You’ve left me a bit to do.'],
  ['One more set and we’re done.','I can see the finish now.','One set away.']
];
function reply(q,next,won,set,match){
  const line=rivalReply(q,next,won,set,match);
  if(q.edition===3&&/\b(?:Kev|Trev|Bev)\b/i.test(line)){
    if(q.rival==='big_dave')return 'I’ll give the next lad a go as well.';
    if(q.rival==='mo')return 'Rewind that. I want another look.';
    if(q.rival==='frank')return 'And a one, and a two, and a…';
    return won?'You read that well.':'Found my range.';
  }
  return line;
}
function rivalReply(q,next,won,set,match){
  const r=rivalById(q.rival),side=won?0:1;
  if(match)return (won?r.beaten:r.victory)||locals[r.id]?.[side];
  const sets=next.sets[0]+next.sets[1],legs=next.legs[0]+next.legs[1];
  const line=replies[r.id];
  if(set&&sets===1)return line?.[2];
  if(!set&&!sets&&legs===1)return line?.[side];
  const score=set?next.sets:next.legs;
  if(score[0]===score[1]){
    if(set)return score[0]+1===q.rule.sets?'One set for the match.':
      score[0]===1?'A set each. Long night ahead.':score[0]+' sets apiece. Back level.';
    if(q.rule.clear&&score[0]+1===(q.rule.limit??6))return (score[0]===5?'Five':score[0])+' each. Next leg takes it.';
    return levelLines[side][(q.month+sets+score[0])%levelLines[side].length];
  }
  if(set&&score[side]<score[1-side])return won?'You’re still in it, then.':'That’s one back. I’ll take it.';
  if(set&&score[side]+1<q.rule.sets)return won?'You’ve got the lead. Plenty of time yet.':'I’m ahead. Long way to go.';
  if(set)return breaks[side][(q.month+sets)%breaks[side].length];
  // Keep this deterministic across saves. A change of sets or an extended
  // Matchplay tie-break advances the rival’s usual on-stage remarks.
  const lines=r.lines||['Still plenty to play for.','Right. Another go.','Back to the board.'];
  return lines[(q.month+sets+legs)%lines.length];
}

// The next booking starts at zero. Count the winning dart on the old
// card instead. This also covers a Matchplay win at 6–5 or a mixed series.
function settledScore(q,won,bySets){
  const score=(bySets?q.sets:q.legs).slice();
  score[won?0:1]++;
  return score.join('–')+(bySets?' sets':q.rule.multi||q.special?' games':' legs');
}
// The settled draw gives the exact match length even in a short season.
// Use the player's log for the leg order because bracket sides can swap.
function setCards(q,log,day){
  if(!log||q.rule.sets<2)return '';
  const personal=g=>g.players.includes('you');
  const match=day.rounds.findLast(round=>round.some(personal))?.find(personal);
  const length=match?.legs??match?.count.reduce((a,b)=>a+b,0);
  if(!length)return '';
  const cards=[],legs=[0,0];
  for(const row of log.slice(q.index+1-length,q.index+1)){
    const deciding=q.rule.deciding&&cards.length===2*(q.rule.sets-1);
    if(++legs[row.won]>=q.rule.legs&&(!deciding||legs[row.won]>=legs[1-row.won]+2||legs[row.won]===q.rule.limit)){
      cards.push(legs.join('–'));
      legs.fill(0);
    }
  }
  return cards.length===q.sets[0]+q.sets[1]+1?cards.join(', '):'';
}

// The losing captain need not be the player who took the final shot.
export function sideName(ids){
  return ids.length>2?'Team '+shortName(ids[0]):ids.map(shortName).join(' & ');
}
function poolExit(s,d,e){
  // A last-round win can still leave a player below the cut. Reuse the
  // actual tie-breaks, including opposition strength in the Swiss draw.
  const swiss=e.kind==='swiss';
  if(!swiss&&!['group','groups'].includes(e.kind))return '';
  const round=d.rounds.findLastIndex(games=>games.some(g=>g.players.includes('you')));
  if(round!==2)return '';
  const a={event:e,entries:d.field,rounds:d.rounds};
  const index=swiss?0:Math.floor(a.entries.indexOf('you')/4);
  const rows=s.campaign?pools(a)[index]:groupTable(a,swiss?a.entries:a.entries.slice(index*4,index*4+4));
  const rank=rows.findIndex(r=>r.id==='you')+1;
  return (swiss?'Swiss':'Group')+' #'+rank+' · Out';
}
function eventNews(s,d,e,cards){
  const prize=d.awards.you;
  const points=(n,table)=>n&&'+'+n+' '+table+(n===1?' pt':' pts');
  const yours=[prize.purse&&prizeText(prize.purse),points(prize.points,'world'),
    e.kind==='pairs'&&e.number&&points(prize.won,'pairs'),
    e.kind==='euro'&&points(prize.won,'European'),
    'World #'+d.rank].filter(Boolean).join(' · ');
  // The month's rank is fixed before automatic non-entries advance the
  // points clock. A qualifier or a league match has no event champion.
  const winner=d.champion&&!d.win?(d.team.length>1?'Champions':'Champion')+' · '+sideName(d.team):'';
  let change=consequences(s,d)||poolExit(s,d,e);
  if(change.startsWith('#'))change='League '+change;
  if(e.kind==='night'&&e.number<9){
    change='Premier League #'+(weeklyTable(s).findIndex(r=>r.id==='you')+1)+(d.through?' · +2 pts':'');
  }
  return [cards&&'Legs '+cards,change,'You · '+yours,winner].filter(Boolean).join(' / ');
}

export function tourResult(booking,result,s,playerWon,log){
  const {completed:done,next}=result;
  const event=eventFor(booking);
  const final=s.campaign?event.code==='final':event.kind==='world';
  const set=!result.newRound&&booking.rule.sets>1&&next?.sets.some((n,i)=>n>booking.sets[i]);
  const unit=result.newRound?'Match':set?'Set':booking.rule.multi||booking.special?'Game':'Leg';
  let headline=unit+(playerWon?' won':' lost');
  const quote=booking.partner||event.track==='team'||event.kind==='pairs'?undefined:
    reply(booking,next,playerWon,set,result.newRound);
  const multi=booking.rule.sets>1||booking.rule.legs>1;
  const score=set||result.newRound&&multi?settledScore(booking,playerWon,!set&&booking.rule.sets>1):
    result.newRound&&!booking.special?(playerWon?'1–0':'0–1'):'';
  const cards=result.newRound?setCards(booking,log,done||s.active):'';
  const opponent=shortName(booking.rival);
  let news='';
  if(done){
    if(done.win)headline=final?'World champion':event.kind==='queue'?'Last at the oche':'Event won';
    news=eventNews(s,done,event,cards);
  }else if(result.newRound&&next){
    const fixture=next.rule.title+' vs '+sideName(next.opponents||[next.rival,next.other].filter(Boolean));
    news=(cards?'Legs vs '+opponent+' · '+cards+' · ':'')+'Next · '+fixture;
  }else if(set){
    news='Sets '+next.sets.join('–')+' vs '+opponent+' · Next · Set '+(next.sets[0]+next.sets[1]+1);
  }else if(next){
    news=[next.round,matchScore(next),next.rule.multi?fixtureGame(next):'vs '+shortName(next.rival)].filter(Boolean).join(' · ');
  }
  const pairWin=event.kind==='pairs'&&result.newRound&&playerWon;
  const report=done||pairWin?{type:'tour',where:'career',win:pairWin||done?.win,complete:!!done,
    pairs:pairWin,queue:event.kind==='queue',final}:null;
  return {news,headline,report,quote,total:score};
}
