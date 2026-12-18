// Showtime's deciding leg. Use the World Tour format and the same board,
// handover clock and double-out resolution as a live game. No seeded
// opponent or saved leg is advanced by watching, seeking or calling it.
import {call as lineFor} from './calls.mjs?v=180';
import {programme} from './programme.mjs?v=180';
import {seriesState} from './draws.mjs?v=180';
import {reviewVisit,reviewPlan,reviewClock,REVERSE_TO_MICK} from './film.mjs?v=180';
import {nineDartLine,layoutVisitDartCoords,xyToBed,resolveMatchDart,BOARD_MM} from '../engine.mjs?v=180';

const cast=['flash','stan'];
const max=['T20','T20','T20'];
const beds=[max,max,max,['T20','T19','T19'],['T20','T19','D12']];
const offsets={4:[.003,.005]};
// Measured in millimetres about the bull. Stagger a group across the
// treble so the point of every dart reads along the director's lens.
const groups=[
  [[-11.2,104.3],[10.7,103.5],[-2.3,100.5]],
  [[11.8,100.8],[-9.2,101.3],[2.7,104.9]],
  [[-6.4,101.0],[12.3,104.6],[-13.1,104.9]],
  [[-.3,102.1],[-19.6,-101.1],[-43.8,-94]]
];
// Authored wrist variation in degrees per second at release, not new
// positions at impact. The trajectory solves the damped angular motion
// while keeping every tip on the ledger and the camera clock intact.
// Columns are barrel roll, yaw rate and change in nose-down rate.
const turns=[
  [[58,228,-56],[212,-181,56],[92,-11,-247]],
  [[-192,-197,-82],[-27,241,-20],[-201,-22,214]],
  [[197,-36,-260],[297,-153,82],[71,157,59]],
  [[-74,41,-21],[-38,26,-19],[-285,23,-22]],
  [[161,-38,28],[123,26,-41],[202,-33,9]]
];
const mark=n=>Math.round(n*1000)/1000;
const centre=()=>.5;
const cheer=4.95,reply=1.07;

// All cue points come from public impacts. The same edit survives a
// frame step, a change of camera or a different pace at the oche.
function callTrack(plans){
  const at=(id,turn,dart,delay,span)=>{
    const start=mark(plans[turn].impacts[dart]+delay);
    return {...lineFor(id),turn,dart,start,span,end:mark(start+span)};
  };
  return [
    at('legStart',0,2,.122,1.109),
    at('legStill',2,1,.21,1.436),
    at('legSix',2,2,.18,1.285),
    at('race',3,2,.40,1.597),
    at('legCall',4,1,.275,2.798),
    at('legNine',4,2,.252,3.184),
    at('reply',4,2,3.61,1.419)
  ];
}

export function decidingLeg(pace){
  const rule=programme().find(e=>e.code==='final');
  const legs=[0,1,0, 1,0,1, 0,1,1, 1,0,0, 0,1].map(won=>({won}));
  const score=seriesState(legs,rule),result=seriesState([...legs,{won:0}],rule);
  if(rule.game!=='501'||score.won!==null||result.won!==0||
    seriesState([...legs,{won:1}],rule).won!==1)throw Error('Expected a World Tour decider');
  const players=cast.map(id=>reviewVisit(id).bot);
  const left=[501,501],log=[];
  const chapters=[],plans=[];
  let start=0;
  for(const [idx,targets] of beds.entries()){
    const who=idx%2,id=cast[who],other=1-who,bot=players[who],tempo=pace(bot);
    const plan=reviewPlan(tempo,id),from=left[who],away=left[other];
    const sights=layoutVisitDartCoords(targets,{rng:centre,jitter:0});
    const darts=sights.map((s,i)=>{
      if(groups[idx]){
        const [u,v]=groups[idx][i];
        s.x=u*BOARD_MM;s.y=v*BOARD_MM;
      }else{
        const [x,y]=offsets[idx];
        s.x+=x*(i===1?-1:1);s.y+=y;
      }
      s.releaseRates=turns[idx][i];
      const bed=xyToBed(s.x,s.y),before=left[who];
      const hit=resolveMatchDart(before,bed,{visitStartScore:from});
      if(hit.bust||bed.code!==targets[i]||hit.doubledOut!==(idx===4&&i===2))throw Error('Invalid deciding dart');
      left[who]=hit.newScore;
      if(!who)log.push({from:before,hit:bed.code,after:hit.newScore,left:3-i,won:hit.doubledOut});
      return {aimed:bed,bed,before,left:hit.newScore,isMatchDart:hit.doubledOut};
    });
    const last=idx===4;
    // Open in the walk-on and leave a breath before the last double.
    const setup=idx===0?1.72:0;
    const gaps=[...plan.gaps],at=[...plan.at];
    if(last||idx===2){
      gaps[2]=last?3.48:1.87;
      at[2]=at[1]+gaps[2];
    }
    const release=at.map(t=>start+setup+plan.lead+t);
    const impacts=release.map(t=>t+plan.travel);
    const end=mark(impacts[2]+(last?.64:idx===3?5.48:1.52));
    const replay=plan.visit+end-start-setup+.3;
    chapters.push([last?'Finish':(who?'Stan':'Mick')+' '+(1+Math.floor(idx/2)),start]);
    plans.push({...plan,from,away,darts,sights,start,end,setup,tempo,who,id,idx,gaps,at,release,impacts,
      legs:score.legs,opponent:players[other].short,setLine:'SET '+(score.sets[0]+score.sets[1]+1)+'    •    '+score.sets.join('–'),
      winningLine:'SETS    •    '+result.sets.join('–'),cheer,reply,replay,reaction:replay+1});
    start=end;
  }
  const finish=plans.at(-1);
  // On the change of throw the scoreboard switches to Mick before
  // Stan is back at his mark. Keep the outgoing visit for that walk.
  finish.arrival=plans[3];
  plans[3].incoming={lead:finish.lead,sight:finish.sights[0]};
  const line=nineDartLine({startScore:501,totalScored:501,dartsThrown:log.length,review:log});
  if(!line||line.finish!==finish.from||finish.away!==147)throw Error('Invalid 501 film');
  const call=(turn,shot,question,answers,explain,double=false)=>{
    const visit=plans[turn],d=visit.darts[shot];
    const correct=double?'D'+d.left/2:String(d.left);
    if(!answers.includes(correct))throw Error('Correct leave not offered');
    // Stop before this dart leaves the fingers. Even the in-world
    // scoreboards must show only what has already happened.
    const time=mark(turn===2?visit.impacts[shot-1]+.107:visit.release[shot]-.215);
    return {time,question,answers,correct,explain,
      ordinal:turn/2*3+shot+1,turn,shot};
  };
  const questions=[
    call(0,2,'Mick started on 501. If he hits a third treble 20, what will he have left?',['311','321','331','381'],
      'Three treble 20s score 180. Subtract 200, then add 20 back. 501 − 180 = 321.'),
    call(2,2,'Mick started this visit on 321. What will another maximum leave?',['161','140','151','141'],
      '321 − 180 = 141. Two maximums have taken 360 off his original 501.'),
    call(4,0,'Mick needs 141. What would a treble 20 leave?',['81','91','101','121'],
      '141 − 60 = 81. The finish is still on with two darts in hand.'),
    call(4,1,'From 81, which double would treble 19 leave?',['D16','D11','D12','D14'],
      'Treble 19 scores 57. Subtract 60 and add 3 back. 81 − 57 = 24, so double 12 wins it.',true)
  ];
  return {plans,score,result,players,chapters,finish,duration:mark(start+cheer+reply+1.43),questions,calls:callTrack(plans)};
}

export function legFrame(film,t){
  const index=Math.max(0,film.plans.findLastIndex(p=>p.start<=t));
  const p=film.plans[index],win=t>=p.end;
  // Subtract before adding the reel offset. A chapter seek exactly at
  // the new thrower's start must not land a fraction before address.
  const local=win?p.reaction+(t-p.end):p.visit+(t-p.start)-p.setup;
  const state=reviewClock(local,p.tempo,p.id,p);
  const {landed,throws,travel}=state;
  const active=Math.min(2,landed),last=p.darts[landed-1];
  const left=last?last.left:p.from;
  // Cut on extension, hold the close-up through a grouped third dart.
  // A new target earns a look back at the face or the player's eye.
  const bed=throws.findLastIndex(s=>s.t>=travel-.128);
  const impact=bed>=0&&throws[bed].t<travel+.53;
  let lens='director';
  if(film.back){
    // Leave the miss on screen, then follow both players through
    // the change of throw. The eye gets one clear look at the bull.
    if(index===0){
      const since=t-p.impacts[2];
      lens=since>=.766?'change':since>=.15?'wire':since>=-.128?'bed':'close';
    }else if(t<6.79)lens='duel';
    else if(t>=p.impacts[2]+.13)lens='wire';
    else if(impact)lens='bed';
    else lens=landed===1?'front':'close';
  }else if(film.wire){
    const since=t-p.impacts.at(-1);
    if(index===0){
      // Stay with the outside miss long enough to read the daylight
      // between the point and the wire. Cut back to the player who
      // thought it had gone in, then to his waiting opponent.
      if(since>=2.37)lens='waiting';
      else if(since>=1.21)lens='rue';
      else if(since>=.18)lens='wire';
      else if(impact)lens='bed';
      else if(landed===0)lens='duel';
      else if(landed===1)lens='front';
      else lens='close';
    }else lens=since>=.12?'wire':since>=-.13?'bed':'close';
  }else if(state.segment===1){
    // Leave the last reverse shot the moment the dart clears the
    // fingers. In portrait the point reaches the edge in about 40 ms.
    const away=index===4&&active===0&&t>=p.release[0]+.024;
    if(away||impact||bed===2||bed===1&&p.sights[2].code===p.sights[1].code&&index===0)lens='bed';
    else if(active===0)lens=['oche','duel','player','side','duel'][index];
    else if(active===1)lens=index===3?'side':index===4?'reverse':'front';
    else lens=index===4||index===1?'close':index===2?'front':index===3?'side':throws[2].t< -1.32?'player':'side';
  }
  // Come off the last pair of 19s and show the handover in full.
  if(index===3&&t>=p.impacts[2]+.63)lens='change';
  // Give the thrower the first reaction. His celebration keeps
  // running while the other player takes in the result.
  if(win)lens=t>=mark(p.end+p.cheer)&&t<mark(p.end+p.cheer+p.reply)?'witness':'victor';
  if(film.back&&t>=film.respect)lens='respect';
  // The reverse shot follows Mick before the first dart of his visit.
  // Keep Stan's contact clock for the collection and the cabinet.
  const incoming=index===3&&t>=p.impacts[2]+REVERSE_TO_MICK;
  return {index,p,win,local,landed,left,last,lens,bed,incoming,segment:state.segment};
}
