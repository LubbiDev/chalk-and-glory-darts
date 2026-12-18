import {CAST} from './exhibition.mjs?v=183';
import {BOT_PROFILES} from '../bots.mjs?v=183';

// Original performances. The spoken line and caption always use the
// same string. The scoreboard carries the precise beds and arithmetic.
const des=(beat,line)=>({speaker:'des',beat,line});
const monty=(beat,line)=>({speaker:'monty',beat,line});
// Hold the two-shot while Monty registers the last line and sits down.
export const replyHold=1.08;
export const voices={des:'Des Ledger',monty:'Monty Mullins'};
export const lines={
  ask:des('call','Fifty-six. Where you going, Monty?'),
  route:monty('route','Treble sixteen for double four. Catch the single and it’s tops.'),
  offNine:des('miss','The nine’s gone. There’s still a leg to win.'),
  lostRoute:monty('route','That target took the nine away. Count back from the double.'),
  missedNine:monty('miss','Oh, the ninth dart! I’d started getting out of my chair!'),
  seven:des('pressure','Seven treble twenties. How do you leave double twelve?'),
  twoLeft:monty('route','Treble nineteen! Single sixteen leaves sixty-five. With one dart, Des!'),
  backTops:des('pressure','Mick needs tops for the match.'),
  backSure:monty('call','Oh, he’ll be back.'),
  backAsk:des('call','Will he?'),
  backMatch:des('pressure','Stan for the match.'),
  backBull:monty('roar','Oh, bullseye!'),
  backTold:monty('roar','See? I told you he’d be back!'),
  backHands:des('call','To shake hands.'),
  wireAim:des('pressure','Double sixteen for the match.'),
  wireClose:monty('miss','Oh, I thought that was in!'),
  wireBoth:des('call','You and Mick both.'),
  wireSame:des('pressure','Same double for Stan.'),
  wireWin:monty('roar','That one is!'),
  legStart:des('roar','What a start!'),
  legStill:monty('pressure','Oh, don’t move a muscle!'),
  legSix:des('pressure','Six out of six!'),
  legEight:des('pressure','Eight perfect darts.'),
  legCall:des('pressure','Double twelve… for the perfect leg.'),
  legNine:monty('nine','He’s done it! In nine! I’m on my feet!'),
  setup:des('pressure','Eight perfect darts. Double twelve… for the perfect leg.'),
  door:des('call','You couldn’t ask for a better view.'),
  justSingle:des('call','Only the single. Fifty-two left.'),
  rescueTops:monty('route','Big twelve, then tops. Still two darts.'),
  bogeyStart:des('call','Twenty leaves one sixty-eight. No finish.'),
  coverTip:monty('route','Try eighteen. That leaves the big fish.'),
  riskPaid:monty('route','You’ve got away with it. The target would’ve left a bogey.'),
  twoReds:des('pressure','Two treble twenties. Now the bull.'),
  fishOut:monty('roar','One seventy! The big fish!'),
  chalk:des('call','Let’s have another look at that one.'),
  beyond:monty('route','Too much for one visit. Leave yourself a shot when you come back.'),
  split:monty('route','I want an even double. Catch the single and you’re still in business.'),
  safe:monty('route','I’d cover the single there. No point shutting the door on yourself.'),
  option:monty('route','I like that. There’s more than one way to skin this one.'),
  miss:des('miss','Just the wrong side. A costly miss.'),
  maximumAway:des('roar','A maximum from the other side. That’s thrown it wide open!'),
  opener:des('pressure','Out they come. Remember, you need a double to start scoring.'),
  regained:des('call','A new visit. Now, can they make the most of it?'),
  opening:des('call','First dart of the match. Here we go.'),
  stage:des('call','Full house. Two players. One way through.'),
  nextLeg:des('call','Back to the oche. It’s your throw.'),
  newSet:des('call','New set. First chance to put a leg on the board.'),
  lastSet:des('pressure','Into the last set. All that work, and they’re level.'),
  setBall:des('pressure','A leg here and the set is yours.'),
  saveSet:des('pressure','You’re throwing to stay in this set.'),
  setLevel:des('pressure','One leg for the set. You’ve got the darts.'),
  matchBall:des('pressure','Hold your throw here and the match is yours.'),
  stayAlive:des('pressure','Your throw. Lose this leg and it’s all over.'),
  titleBall:des('pressure','You’ve got the darts for the title.'),
  danger:des('pressure','You’re throwing to keep the final alive.'),
  fourAll:des('pressure','Four apiece. Win the next two or go to sudden death.'),
  lastGame:des('pressure','The last game. Winner takes the match.'),
  extra:monty('pressure','Level again. You still need two clear here.'),
  sudden:des('pressure','Five apiece. One last leg. Winner takes it.'),
  clear:monty('route','Win by two here. Get to five apiece and it’s sudden death.'),
  gamePoint:des('pressure','One more game takes the match. You throw first.'),
  needGame:des('pressure','You need this game to stay in the match.'),
  league:des('call','League points at stake. Every leg matters.'),
  team:des('call','One score between them. Leave your partner something nice.'),
  return:des('pressure','One visit can turn this match on its head.'),
  both:des('pressure','Both on a finish. Who blinks first?'),
  reprieve:monty('pressure','That was a dart for the match, Des. Now there’s a chance!'),
  waitingBull:des('pressure','Fifty waiting. You may not be back.'),
  waiting:des('pressure','A double waiting behind. This might be the last visit.'),
  title:des('pressure','Two darts in hand. One leg from the title.'),
  setDart:des('pressure','A chance to take the set.'),
  matchChance:des('pressure','For the match, then.'),
  titleDart:des('pressure','One dart from the title.'),
  matchBoth:monty('pressure','Match darts at both ends, Des.'),
  saveLeg:des('pressure','This one keeps you in it.'),
  setAgain:des('pressure','Still two for the set.'),
  matchAgain:des('pressure','Two more for the match.'),
  titleAgain:des('pressure','Two more for the title.'),
  setMiss:monty('miss','Oh, that was for the set!'),
  matchMiss:monty('miss','That was for the match, Des!'),
  titleMiss:monty('miss','That was the title, right there!'),
  decider:des('pressure','A deciding leg. There’s nowhere left to hide.'),
  fish:des('pressure','The biggest finish on the board. Listen to the room.'),
  fishDart:des('pressure','Two in. One dart at the big fish.'),
  live:monty('route','Right on the money. The finish is still there.'),
  barrel:monty('pressure','One more for the lot.'),
  last:des('pressure','Last dart.'),
  level:des('pressure','Scores level. Advantage to the player at the board.'),
  close:monty('miss','Oh, I’d given you that!'),
  plan:monty('miss','Right idea. The dart had other plans.'),
  narrow:monty('miss','Right double. A fraction the wrong side of the wire.'),
  recovery:monty('route','Forget the miss. There’s still a way out.'),
  switch:monty('route','That’s why I like the sixteens. Even the single leaves tops.'),
  cover:monty('route','That switch keeps a finish alive. Lovely thinking.'),
  bogey:monty('route','That’s a bogey. Even three perfect darts won’t do it.'),
  risk:monty('route','Watch the single. Miss the treble and you could lose the finish.'),
  outer:monty('route','The bull works. Watch the twenty-five, though. That leaves a bogey.'),
  bad:monty('route','Even if that goes in, the finish is gone. There’s a way round it.'),
  bull:monty('route','The bull counts as a double. That’s the way out here.'),
  odd:monty('route','One left is a bust. There’s no double for that.'),
  bust:monty('route','That target’s too big. A bust costs the whole visit.'),
  straight:monty('route','Right number, wrong bed. The last dart has to be a double.'),
  bail:monty('route','I’d have gone for the finish. You might not get another visit.'),
  double:monty('route','That leaves a double you can split. I like that.'),
  escape:des('roar','A second chance. Taken with both hands.'),
  witnesses:monty('roar','How d’you nick a leg with that many witnesses?'),
  inkOther:des('call','I had that down the other way!'),
  inkYou:des('call','I’d given you that leg!'),
  biro:monty('miss','So had I. In biro.'),
  shanghai:monty('roar','One twenty! All the way to Shanghai!'),
  local:des('call','And never left the twenties.'),
  movedIn:monty('roar','At last! Out of the madhouse!'),
  post:des('call','I’d just had my post redirected.'),
  in:des('call','Off the mark. That opening double counts.'),
  maximum:des('roar','One hundred and eighty!'),
  answer:monty('roar','Back-to-back maximums!'),
  big:monty('roar','Three figures, with a double on the end of it!'),
  bigfish:monty('roar','The big fish! Someone get the scales!'),
  race:des('pressure','They’re both on a nine!'),
  waitingNine:des('pressure','Six perfect darts from your opponent. You may not get another visit.'),
  awayNine:monty('roar','You can only applaud that. A nine-darter!'),
  perfect:des('pressure','Six perfect darts. Listen to this place.'),
  eight:des('pressure','Eight perfect darts. One more for history.'),
  nine:monty('nine',"They’ve done it! In nine! I’m on my feet, Des!"),
  reply:des('reply',"First time since lunch."),
  game:des('roar','Game shot. Clean as you like.'),
  away:des('miss','Game shot to your opponent.'),
  titleAway:des('roar','That’s the title gone. What a dart to take it.'),
  lostSet:des('miss','The set’s gone. There’s time yet.'),
  wonSet:des('roar','Game shot and the set. That’s a big double.'),
  lostMatch:des('miss','Game shot and the match to your opponent.'),
  wonMatch:des('roar','That’s the match. Look what that one means!'),
  breakAway:des('miss','A break of throw against you.'),
  breakHome:des('roar','You’ve broken the throw. What a time to find it!'),
  matchDart:des('miss','You had a dart for the match. Now it’s gone the other way.'),
  turnedMatch:monty('roar','They had a dart for it, Des. You’ve won the match!'),
  savedSet:des('roar','A match dart goes begging. The set is yours.'),
  stayed:monty('roar','They had a dart for the match. You’re still here!'),
  missed:monty('miss','You had a dart for that leg. That’ll sting.'),
  parked:monty('miss','Sat on a double. Never got the darts back.'),
  parkedBull:monty('miss','Fifty left. You never got another visit.'),
  awayTon:des('roar','Three figures to take the leg away from you.'),
  awayFish:monty('roar','Oh, the big fish! You’ve got to clap that.'),
  awayBull:des('roar','Right in the bull. That takes the leg off you.'),
  homeBull:monty('roar','Bull! I felt that one up here, Des!'),
  homeOne:monty('roar','Out of the madhouse! I can breathe again.'),
  awayOne:monty('miss','Double one. They’ve escaped the madhouse!'),
  halved:monty('route','Inside the double, straight down to its half. Lovely.'),
  halvedAway:monty('route','Single, then half the double. That’s why I like the even ones.'),
  scenic:monty('route','Forty the scenic way! Single sixteen, double twelve.'),
  topsRoute:monty('route','Big sixteen for tops. Look at the size of that single!'),
  fourRoute:monty('route','Treble sixteen leaves eight. Double four, thank you very much!'),
  lastChance:des('roar','Last dart in hand. That’s when you want it.'),
  behind:monty('roar','A double waiting and you’ve pinched the leg!'),
  trophy:des('roar','That’s the title! What a way to win it!'),
  rescue:monty('roar','Wrong bed. Right result!'),
  atonce:des('call','First time of asking. No fuss at all.'),
  high:des('call','A heavy score. The pressure goes straight back.'),
  cricket:monty('route','Three marks close a number. Then make it pay.'),
  quad:des('call','Four times the number in that extra ring. Mind the maths.'),
  winpoints:des('roar','That settles it! What a way to sign off.'),
  losepoints:des('miss','That’s the last dart. They’ve just got the better of you.'),
  intro:des('call','Des Ledger here, with Monty Mullins in the box.'),
  introduce:monty('route','I’ve got my pencil, my lucky socks and a cracking view.')
};
// A line ID always denotes one performance. Keep alternatives out of
// filmed, instructional and replay scripts. A live desk advances only
// after a call clears the score and speech gates. No gameplay RNG.
const alternatives={
  setDart:[monty('pressure','That’s the set if it goes.')],
  matchChance:[monty('pressure','One good dart and it’s over.')],
  titleDart:[des('pressure','For the trophy.')],
  matchBoth:[des('pressure','Both a dart from victory.')],
  saveLeg:[monty('pressure','A lifeline here, Des.')],
  setAgain:[monty('pressure','Two left. The set’s still on.')],
  matchAgain:[monty('pressure','Two left. It only takes one.')],
  titleAgain:[monty('pressure','Two darts. One trophy.')],
  setMiss:[des('miss','A set dart gone begging.')],
  matchMiss:[des('miss','A dart for the match goes by.')],
  titleMiss:[des('miss','A dart for the title goes by.')],
  reprieve:[des('pressure','A match dart gone begging. What can you do with this visit?')],
  stayed:[des('roar','One dart from defeat. You’ve snatched the leg!')],
  parkedBull:[des('miss','The bull was waiting. They’ve closed the door.')],
  extra:[des('pressure','All square. You can’t settle this in one leg.')],
  titleBall:[monty('pressure','Hold your throw and get your hands on that trophy!')],
  danger:[monty('pressure','Hold on to your throw or that trophy’s gone.')],
  matchBall:[des('pressure','You’re throwing for the match.')],
  stayAlive:[des('pressure','You’ve got to hold here to keep this going.')],
  opening:[des('call','The match starts here. You’ve got the darts.')],
  stage:[des('call','A hush at the front. Your throw.'),monty('call','Look at that crowd, Des. And now try to ignore it.')],
  opener:[monty('route','Find a double or the bull. Until then you’re stuck at the start.')],
  league:[des('call','Back on league duty. Points to play for.')],
  team:[monty('route','Share the score. Leave the next player a nice way out.')],
  nextLeg:[des('call','You’re back on throw. Make this one count.')],
  newSet:[monty('call','Fresh set. Get the first leg in the bag.')],
  setBall:[des('pressure','You’ve got the throw for the set.')],
  saveSet:[monty('pressure','Don’t let this set go yet. You’ve got first crack.')],
  setLevel:[des('pressure','It all comes down to this leg for the set.')],
  decider:[des('pressure','One leg to settle it. You’ve got first crack.')],
  waitingBull:[monty('pressure','Fifty waiting. I wouldn’t give them a go at it.')],
  waiting:[monty('pressure','A double behind you. I wouldn’t bank on coming back.'),des('pressure','They’re a dart away. What can you do here?')],
  both:[monty('pressure','Two finishes on the board. You get first bite.'),des('pressure','A chance at either end. Yours first.')],
  last:[monty('pressure','One left.'),des('pressure','One dart now. Listen to this.')],
  high:[monty('call','That’ll get the marker’s pencil moving.'),des('call','A big visit. Over to the other side.')],
  answer:[des('roar','Two visits. Three hundred and sixty points between them!'),monty('roar','One-eighty answered with a one-eighty!')],
  plan:[monty('miss','I’d have gone the same way. It just got away.'),des('miss','The route was on. The dart’s gone astray.')],
  recovery:[monty('route','Different route now. You can still get there.'),des('call','Still a finish. Time to change tack.')],
  bad:[monty('route','Count the darts in your hand. You had a way out here.')],
  bust:[monty('route','Too big, that target. You’d lose the lot.')],
  game:[monty('roar','That’ll do nicely. Game shot!'),des('call','There it is. A leg on the board.')],
  away:[monty('miss','They’ve got that one, Des.'),des('call','Your opponent takes the leg.')],
  atonce:[monty('roar','One look at a double. That’s all it took!'),des('call','One chance. Taken.')],
  escape:[monty('roar','They let you back in. You’ve nicked it!'),des('call','A missed double at the other end. You made them pay.')],
  behind:[des('pressure','They were waiting on a double. You got there first.')],
  scenic:[des('call','Sixteen, double twelve. Forty without hitting tops.')],
  topsRoute:[des('call','Single sixteen leaves forty. Tops for the leg.')],
  fourRoute:[monty('call','Treble sixteen, double four. Fifty-six in two.')],
  missed:[des('miss','You had a look at a double. They’ve punished the miss.'),monty('miss','I bet you’d love that dart at a double back.')],
  parked:[des('miss','Waiting on a double. They got there first.')],
  lostSet:[monty('miss','That set’s theirs. Shake it off now.')],
  wonSet:[des('roar','That last dart wins you the set.')],
  breakAway:[monty('miss','They’ve pinched it against the throw.'),des('call','The leg goes against the darts.')],
  breakHome:[des('call','Against the darts. That’s a lovely break.')],
  halved:[monty('route','Missed inside and halved it. A spare dart well spent.')],
  halvedAway:[des('call','They caught the single, halved the double and took the leg.')],
  lastChance:[monty('roar','Nothing left in the hand. Nothing left on the board!')],
  big:[des('roar','A three-figure finish. That’s a superb out!')],
  awayTon:[monty('roar','A ton or more to beat you. Take your hat off.')],
  homeBull:[des('roar','Game shot! Right in the heart of the board.')],
  homeOne:[des('roar','Double one. What a relief!')],
  awayOne:[des('call','That’s the leg gone on double one.')],
  awayBull:[monty('roar','They’ve done you on the bull. Look at that!')]
};
const choices=new Map();
for(const [key,more] of Object.entries(alternatives)){
  const group=[key];
  for(const take of more){
    const id=key+(group.length+1);
    lines[id]=take;
    group.push(id);
  }
  choices.set(key,group);
}
// Each filename names one fixed performance, including spoken scores.
// Use roster names only. User-entered text never becomes a commentary cue.
const small=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const tens=['','','twenty','thirty','forty','fifty','sixty','seventy'];
for(let out=100;out<=170;out++){
  if([159,162,163,165,166,168,169].includes(out))continue;
  const n=out-100;
  const rest=n===0?'hundred':n<10?'oh '+small[n]:n<20?small[n]:
    tens[Math.floor(n/10)]+(n%10?'-'+small[n%10]:'');
  lines[out===161?'stolen':'stolen'+out]=des('roar','One '+rest+'! What a steal!');
}
for(const {id,short} of [...CAST,...Object.values(BOT_PROFILES)]){
  const name=short[0]+short.slice(1).toLowerCase();
  lines[id==='flash'?'ink':'ink'+id]=des('call','I’d put '+name+' down for that leg!');
}

// Each exchange is indivisible. In a small room it is about the two
// scorecards on the desk. Only the big room gets the crowd reaction.
function dialogue(theme,{out,rival,arena}={}){
  if(theme==='steal'){
    const named=rival==='flash'?'ink':'ink'+rival;
    const card=[Object.hasOwn(lines,named)?named:'inkOther','biro'];
    return arena?[[out===161?'stolen':'stolen'+out,'witnesses'],card]:[card];
  }
  return theme==='shanghai'?[['shanghai','local']]:[['movedIn','post']];
}
export function exchange(theme,ordinary,story){
  const pairs=dialogue(theme,story);
  const priority=Math.max(8,ordinary.priority);
  const put=([lead,reply])=>call(lead,ordinary.detail,priority,{theme,ordinary,reply:call(reply,ordinary.detail,priority)});
  return {...put(pairs[0]),pairs:pairs.map(put)};
}

export function createCallSheet(){
  const cursor=new Map(),heard=new Map();
  let leg=0,last=-100;
  // Probe a line before layout and preparation. Only a line that reaches
  // the screen advances a variant, a result or an exchange cooldown.
  return (cue,finish=false,commit=true)=>{
    const at=leg+(finish||cue?.theme?1:0);
    if(commit)leg=at;
    if(cue?.theme){
      // At least two clear results between exchanges and eleven before
      // repeating a punchline, even if the names or scores have changed.
      if(at-last>=3){
        const next=cue.pairs.find(c=>at-(heard.get(c.reply.id)??-100)>=12);
        if(next){
          if(commit){last=at;heard.set(next.reply.id,at)}
          return next;
        }
      }
      cue=cue.ordinary;
    }
    const group=choices.get(cue?.id);
    if(!group)return cue;
    const index=cursor.get(cue.id)||0;
    if(commit)cursor.set(cue.id,(index+1)%group.length);
    const id=group[index];
    return index?{...cue,id,...lines[id]}:cue;
  };
}
export const call=(id,detail='',priority=1,more={})=>({id,...lines[id],detail,priority,...more});
