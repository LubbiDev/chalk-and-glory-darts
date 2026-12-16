// Separate from the pub ladder. Every choice is fed into the standard
// throw model. A character can choose a target, never choose what lands.
import { BOT_PROFILES } from '../bots.mjs?v=152';
import { VISITORS } from './visitors.mjs?v=152';
const cards = [
  {
    id:'sal', name:'Sovereign Sal', short:'SAL', archetype:'Queen of the oche', era:'Palace variety',
    portrait:'./assets/exhibition/sal.webp?v=152', colour:'#f7bd53', pace:.52, base:'big_dave',
    favDouble:'D20', bullAggression:1, sigmaU:.55, doubleSigmaU:.215, tacticalIQ:.90,
    strategy:'Plays to the balcony. Leaves the bull even when a double is easier.',
    quote:'I asked for a light. They gave me the chandelier.',
    lines:['One for the balcony!','Is the crown straight? Never mind the darts.','That’s real gold. Both layers.'],
    missQuip:'The rings put me off. Mine, obviously.', beaten:'Best of three? I’ve only just paid for the entrance.', victory:'Bring on the footmen. I need these necklaces carried.'
  },
  {
    id:'silk', name:'Vic Velvet', short:'VIC', archetype:'The little finger', era:'Back room royalty',
    portrait:'./assets/exhibition/silk.webp?v=152', colour:'#ff7055', pace:.31, base:'steady_eddie',
    favDouble:'D20', favoriteDoubles:[40,20,10,32,16], tacticalIQ:.93, sigmaU:.52, doubleSigmaU:.214,
    strategy:'Loves tops. On 50 with a dart left he’ll lay up if your finish needs three darts and starts above 130.',
    quote:'Two sugars, please. I’m sweet enough at doubles.',
    lines:['Want me to leave you a map?','You take your time. I’ve booked the table for eight.','I’ll sign the board when we’re done.'],
    missQuip:'Checking which side of the wire you prefer.', beaten:'You’re in my seat. Fair play.', victory:'Give us a shout when the warm-up’s over.'
  },
  {
    id:'dot', name:'Dot Clock', short:'DOT', archetype:'The timekeeper', era:'The long game',
    portrait:'./assets/exhibition/dot.webp?v=152', colour:'#35ceb8', pace:.79, base:'steady_eddie',
    favDouble:'D16', favoriteDoubles:[32,16,8,40,20], tacticalIQ:.98, sigmaU:.49, doubleSigmaU:.194, streakiness:.025,
    strategy:'Takes an age. Splits awkward doubles early to stay on the D16 chain.',
    quote:'I was going to throw then. Didn’t like the minute hand.',
    lines:['Plenty of time. It’s only Tuesday.','Best let the board settle.','That one was a touch hasty.'],
    missQuip:'Should’ve given it another fortnight.', beaten:'Same time next leap year?', victory:'Quick one, that. Still daylight.'
  },
  {
    id:'flash', name:'Mick Flash', short:'MICK', archetype:'The fast forward', era:'Speed trial',
    portrait:'./assets/exhibition/flash.webp?v=152', colour:'#ff6044', pace:.145, base:'nervy_nigel',
    favDouble:'D18', favoriteDoubles:[36,40,32,20,16], tacticalIQ:.88, sigmaU:.48, doubleSigmaU:.209, streakiness:.19,
    strategy:'Three darts in a blur. Stays upstairs after a stray. Count the whole visit before you answer.',
    quote:'Are we playing or waiting for the bus?',
    lines:['You blinked. That was all three.','My stopwatch just asked for a breather.','Can I throw next week’s as well?'],
    missQuip:'I arrived before the dart.', beaten:'Rematch? Too late. Already in the cab.', victory:'Finished before the kettle boiled.'
  },
  {
    id:'kit', name:'Kit Chaos', short:'KIT', archetype:'The quick change', era:'Technicolour',
    portrait:'./assets/exhibition/kit.webp?v=152', colour:'#98ea91', pace:.35, base:'treble_hunter',
    favDouble:'D16', tacticalIQ:.96, sigmaU:.43, doubleSigmaU:.183,
    strategy:'New flights every visit. Watch the flights. Pink targets 20, blue 19 and lime 18 until he’s in range.',
    quote:'Just the three sets today. Per pocket.',
    lines:['These match the left eyebrow.','Back in a second. Changing my flights.','I’ve had a new idea. And a new haircut.'],
    missQuip:'Wrong shade of treble.', beaten:'I’ve got a set at home that would’ve won.', victory:'Found my forever darts. Until Thursday.'
  },
  {
    id:'ice', name:'Faye Frost', short:'FAYE', archetype:'The silencer', era:'Giant killer',
    portrait:'./assets/exhibition/ice.webp?v=152', colour:'#7fe8ff', pace:.38, base:'nervy_nigel',
    favDouble:'D18', favoriteDoubles:[36,32,40,16,20], tacticalIQ:1, sigmaU:.435, doubleSigmaU:.184, nerveBoost:0,
    strategy:'Cooler when you’re on a double. Goes for the bull under pressure. Don’t give her another visit.',
    quote:'Love a loud room. Particularly the bit when it stops.',
    lines:['They’ve gone a bit quiet at the back.','Keep the confetti handy.','Big finish? Lovely.'],
    missQuip:'Still got your attention, though.', beaten:'That deserved a louder room.', victory:'I can hear the ice melting.'
  },
  {
    id:'gauge', name:'Cal I. Bray', short:'CAL', archetype:'The measuring man', era:'Machine shop',
    portrait:'./assets/exhibition/gauge.webp?v=152', colour:'#76baff', pace:.29, base:'pub_shark',
    favDouble:'D16', tacticalIQ:1, sigmaU:.40, doubleSigmaU:.165, streakiness:.035,
    strategy:'Uses the first treble as a marker. Each dart that follows it groups tighter.',
    quote:'That’s not a gap. That’s room for two more.',
    lines:['Same hole, save the board.','Half a millimetre. Sloppy.','Check it with the spirit level.'],
    missQuip:'Somebody’s moved the building.', beaten:'I’ll need the measurements on that one.', victory:'Three in a bed. Hospital corners.'
  },
  {
    id:'chip', name:'Chip Butty', short:'CHIP', archetype:'The takeaway kid', era:'New guard',
    portrait:'./assets/exhibition/chip.webp?v=152', colour:'#ff8558', pace:.22, base:'pub_shark',
    favDouble:'D20', favoriteDoubles:[40,20,32,36,16], tacticalIQ:1, sigmaU:.352, doubleSigmaU:.16, streakiness:.08,
    strategy:'Plays double-double from 72 to 80. If you’re ahead, keep scoring. He’ll give himself a chance.',
    quote:'Ordered a double. Might as well make it two.',
    lines:['What’s the Wi-Fi? My driver’s outside.','Any sauce with that finish?','Two portions, twice the trouble.'],
    missQuip:'Bit of vinegar on the flight.', beaten:'All right, you can have a chip. One.', victory:'Won that before my order number came up.'
  }
];
export const BILL = cards.map((card,i)=>Object.freeze({
  ...BOT_PROFILES[card.base], ...card, number:i+1, flightHex:parseInt(card.colour.slice(1),16),
  tier:i<2?'Warm-up':i<5?'Contender':'Expert',
  taunt:card.quote, unlockDartId:null, signature:card.id, ladderOrder:0, recommendedFormat:'301',
  avgLabel:card.archetype, accuracyLabel:card.archetype, tagline:card.strategy,
}));
export const CAST=[...BILL,...VISITORS];
// Sporting registration is independent of the venue, season draw and
// throw model. The five pub regulars play for their local.
const registrations=new Map();
for(const [code,country,ids] of [
  ['ENG','England','sal silk dot flash ice gauge chip len mo nell marge brock ida reg ezra dino nora eli ada raf pat stan vito flo tess alf joy sid riff'],
  ['SCO','Scotland','kit rory frank remy'],
  ['NED','Netherlands','basil rhea lex'],
  ['WAL','Wales','gus ivy'],
  ['AUS','Australia','pearl'],
  ['CAN','Canada','vera'],
  ['JPN','Japan','zap'],
  ['SGP','Singapore','pip']
]){
  const association=Object.freeze({code,country});
  for(const id of ids.split(' '))registrations.set(id,association);
}
export const playsFor=id=>registrations.get(id);
export const rivalCount=CAST.length+Object.keys(BOT_PROFILES).length;
export const performer=id=>CAST.find(p=>p.id===id);

// Tour progression plays out the rest of a draw after you go out.
// The event champion may have beaten you several rounds earlier.
export function titleOnThisBoard(completed,rival){
  const round=completed?.rounds?.at(-1);
  return !!(completed?.champion && round?.length===1 &&
    round[0].players.includes('you') && completed.team?.includes(rival));
}

// Only the last thrower can have unused darts in the result shot.
// A partner has our starting score, an opponent has the away score.
// A single exceptional visit or the title can draw the big reaction.
export function resultPose(opts,round,ch,regular){
  const id=opts.rival?.id;
  const last=id&&round?.finished&&!round.festival&&ch?.kind==='match501'&&
    (opts.teamMate||opts.won===false)&&(ch.actorId||regular)===id;
  const used=last&&(ch.onOche?.length||ch.rivalCount);
  const from=opts.teamMate?ch?.startScore:ch?.rivalFrom;
  const ton=Number.isInteger(from)&&from>=100&&from<=170;
  return {visitNumber:last?ch.actorVisit:undefined,spares:used===1||used===2?3-used:0,
    encore:!!(last&&id==='riff'&&(ton||opts.tookTitle))};
}
export function dressVisit(bot,n) {
  if(bot.guest){
    if(bot.id==='remy'){
      // Two teams, two plans, one case of darts.
      const even=n%2===0;
      return {...bot,visitNumber:n,
        favDouble:even?'D16':'D20',firstBed:even?'T19':'T20',
        favoriteDoubles:even?[32,16,8,40,20]:[40,20,10,32,16]};
    }
    return {...bot,visitNumber:n};
  }
  if(bot.signature!=='kit') return bot.signature?{...bot,visitNumber:n}:bot;
  const set=Math.max(0,n-1)%3;
  return {...bot,visitNumber:n,flightHex:[0xff38aa,0x16caff,0xaff235][set], firstBed:['T20','T19','T18'][set]};
}
export function cupRecord(data,id){
  const r=data.exhibition?.[id];
  const num=v=>Number.isSafeInteger(v)&&v>0?v:0;
  return {wins:num(r?.wins),losses:num(r?.losses),best:num(r?.best)};
}
export const scalps=data=>BILL.filter(p=>cupRecord(data,p.id).wins>0).length;
export const nextAct=data=>BILL.find(p=>!cupRecord(data,p.id).wins);
export function signCard(data,id,won,darts){
  if(!BILL.some(p=>p.id===id)) throw new Error('Unknown exhibition player');
  const r=cupRecord(data,id);
  const first=won&&!r.wins;
  if(won) {r.wins++; if(darts>0 && (!r.best||r.best>darts)) r.best=darts;}
  else r.losses++;
  data.exhibition={...data.exhibition,[id]:r};
  return {first,record:r,total:scalps(data),next:nextAct(data)};
}

// React only to public scores before the visit. No advance tells about the hit.
const replies = {
  sal:['My kingdom for a bull.','Would the front row kindly curtsey?'],
  silk:['One dart at the double? Pinky out.','Someone iron that top wire.'],
  dot:['You can wait. My minute hand’s on a break.','Right on time. Give or take Thursday.'],
  flash:['Still doing the sums? I’m on tomorrow.','Blink twice. That’s the replay.'],
  kit:['A finish already? I’ve only brought six outfits.','Even the wires match my shoes.'],
  ice:['Hear that? Neither do I.','Get my coat. The cold one.'],
  gauge:['Keep still. You’re shifting the floor.','That’s within my tolerances. Yours?'],
  chip:['You’re on a finish. I’m on hold to the chippy.','Two doubles and a side of gravy.']
};
export function walkUpLine(rv,visit,home,away) {
  const onDouble=n=>n===50 || (n>=2 && n<=40 && n%2===0);
  const response=rv.replies||replies[rv.id];
  if(rv.id==='riff'&&away===40)return 'That’s tops. Nobody touch a thing.';
  if(rv.id==='sid'&&away===119)return 'One one nine? Don’t shout it out. I’ll go and get the bag.';
  if(onDouble(home))return response[0];
  if(onDouble(away) || (rv.id==='chip' && away>=72 && away<=80 && !(away%2)))return response[1];
  return rv.lines[(visit-1)%rv.lines.length];
}

// A reply is a one-off reaction, never a permanent subtitle. Once a
// player's material is exhausted, give the crowd the next visit.
const heard=new WeakMap();
export function freshReply(match,...lines){
  const used=heard.get(match)||new Set();
  const line=lines.find(item=>typeof item==='string'&&item.trim()&&!used.has(item));
  if(!line)return '';
  used.add(line);
  heard.set(match,used);
  return line;
}

// Two impacts are public. A change of target is visible too, but the
// visit's value and the third dart still belong to the marker.
export function switchLine(id,from,first,second) {
  // Above 290 even two T20s cannot take the score below 171.
  if(!Number.isInteger(from)||from<=290)return '';
  if(second==='S19'||second==='T19'){
    if(id==='vera'&&first==='T20')return 'Lovely guide on 20. So I go for 19!';
    if(first==='S20'){
      if(id==='vera')return '20’s busy. Cut to the 19.';
      if(id==='dot')return 'More room on 19. No rush.';
      if(id==='flo')return 'Nineteen. I’m awake now.';
      if(id==='tess')return '20’s busy. Clear lane on 19.';
    }
    if(id==='rory'&&/^[ST][15]$/.test(first))return 'Lost it upstairs. Found it on 19.';
    if(id==='dino'&&/^[ST]20$/.test(first))return '20 to 19. Mind the step.';
  }
  if(/^[ST]18$/.test(second)){
    if(id==='nell'&&first==='S20')return 'Ticket 18. Anyone for the hamper?';
    if(id==='ada'&&['S1','S5'].includes(first))return 'Mind the wiring. I’ll try 18.';
  }
  if(/^[ST]20$/.test(second)){
    if(id==='ivy'&&first==='S19')return 'Bottom tile, top tile. Mind the grout.';
    if(id==='zap'&&first==='S19')return 'Nineteen to twenty. Level up!';
    if(id==='ice'&&/^[ST]18$/.test(first))return 'Cold on 18. Back upstairs.';
  }
  if(id==='alf'&&first==='S5'&&/^[ST]18$/.test(second))return 'Blew into 5. Calmer by the 18.';
  return '';
}
