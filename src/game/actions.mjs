// Choreography, in the player's local throwing frame. These ranges describe
// visible differences. The AI decides what to aim for in tactics.mjs and the
// simulation already owns the hit. No animation can influence the score.
// body turn, lean, elbow, set angle, wrist roll, follow, spare hand, flight.
// Angles are degrees. A positive set angle raises the point.
const variations={
  riff:         [10, 5, 3,  7, -4, 17,-52,'hold'],
  sid:          [17, 4, 4,  9,-12, 19,-48,'hold'],
  rory:         [22, 9,-6, 15,  9, 25,-47,'kick'],
  len:          [26, 2, 6,  3, -5, 10,-54,'hold'],
  mo:           [15, 1, 5,  8, -6, 16,-60,'hold'],
  nell:         [ 2, 7,-8, 11, 16, 28,-42,'dip'],
  marge:        [ 4, 4,-6, 16, 12, 27,-54,'lob'],
  pip:          [21, 3, 1, 12,  6, 17,-65,'check'],
  brock:        [32, 3, 4,  6,  0, 13,-61,'hold'],
  ida:          [15, 0, 6,  3,-14, 21,-30,'push'],
  reg:          [ 2, 1, 9,  2, 13, 18,-40,'push'],
  vera:         [18, 0, 5, -3, -3, 10,-54,'hold'],
  basil:        [ 3, 8, 3, 16, 15, 27,-40,'lob'],
  ezra:         [32, 5,-3,  2, -9, 17,-63,'check'],
  dino:         [23, 9, 1, 14, 12, 30,-30,'kick'],
  nora:         [26, 4, 8, -2, -5,  9,-54,'push'],
  eli:          [ 4, 6,-6, 17, 17, 32,-80,'kick'],
  pearl:        [ 6, 0, 6, 18,-12, 24,-55,'lob'],
  rhea:         [30,10, 1, -3, -3, 30,-38,'fast'],
  frank:        [22, 5, 1,  7, -6, 11,-52,'check'],
  gus:          [11, 9, 2, 11,  9, 30,-51,'kick'],
  ada:          [28, 2, 8, -5, -4, 17,-56,'push'],
  raf:          [14, 7,-2,  3, 12, 26,-32,'fast'],
  pat:          [19, 1, 4,  6, -9,  6,-53,'hold'],
  stan:         [27, 6,-3,  1,  3, 26,-41,'fast'],
  ivy:          [ 9, 2, 8,  2,-13, 13,-45,'hold'],
  vito:         [ 4, 8,-4, 14, 18, 28,-53,'kick'],
  flo:          [11, 0, 5,  9, -7, 14,-65,'hold'],
  tess:         [29, 3, 6, -3, 10, 24,-42,'fast'],
  alf:          [18, 6,-5, 19,  4, 31,-58,'lob'],
  joy:          [ 1, 6, 3, 10,  6, 30,-42,'kick'],
  lex:          [19, 2, 7,  1, -2, 11,-54,'check'],
  remy:         [ 8, 5, 2, -4,-12, 16,-34,'push'],
  zap:          [29, 8,-5, 11, 11, 25,-43,'fast'],
  sal:          [ 1, 1,-3, 17,-12,  7,-65,'lob'],
  silk:         [15, 6, 5,  7, -6, 27,-61,'dip'],
  dot:          [ 8, 3,-3, 10, -3, 19,-67,'check'],
  flash:        [24, 9, 1, -4,  7, 25,-33,'fast'],
  kit:          [12, 7,-4, 14, 16, 29,-47,'kick'],
  ice:          [27, 1, 8, -1, -4,  7,-55,'hold'],
  gauge:        [16, 2, 2,  0,  0, 12,-60,'push'],
  chip:         [ 4, 7, 4,  9, 16, 24,-40,'fast'],
  big_dave:     [ 2, 8,-9, 14, 15, 27,-51,'lob'],
  steady_eddie: [17, 1, 3,  3, -3, 12,-56,'hold'],
  nervy_nigel:  [ 4, 8,-6, 17, 17, 30,-36,'dip'],
  treble_hunter:[28, 5, 3,  5, -4, 16,-61,'push'],
  pub_shark:    [23, 3, 8, -3, -9, 21,-59,'fast']
};

// The delivery speed and the time between darts are separate. A player
// can wait at full draw and still drive the dart flat. Factors act only
// around release and keep the spread of speeds near 5.1–6.4 m/s.
const pace={lob:.862,dip:.92,hold:.956,check:.944,kick:.998,push:1.023,fast:1.036};

// A return, collection and complete forward stroke must fit between
// releases, even when the player switches to a quick scoring rhythm.
// A short draw in front of glasses leaves room for the flight.
// Other players take the dart well back beside the cheek.
const clearance={riff:9,sid:5,vera:12,basil:6,joy:7,remy:5,sal:13,big_dave:4,chip:3,
  nell:8,pearl:4,gus:3,ivy:3,silk:3};
export function actionFor(id){
  const [turn,lean,elbow,set,roll,follow,spares,type]=variations[id]||variations.steady_eddie;
  const drive=pace[type]-.0012*(set-7);
  const shoulder=21+turn*.80+(id==='remy'?8:id==='gus'?6:0);
  const line=17.4+.077*set+.098*(14-elbow)+(clearance[id]||0);
  // Forward translation in the planted stance, in rig coordinates.
  // Hinge over the front foot. A shorter reach leaves room for a long
  // looping backswing. Quicker darts come from farther over the oche.
  const reach=(type==='hold'?14:type==='push'?16:type==='fast'?13:type==='lob'?8:11)+.068*turn;
  const hinge=id==='dot'?8:Math.max(3,8.5-.29*lean);
  // Let the back of the flight pass the beard on Sid’s draw.
  // His arm rejoins the usual throwing line before release.
  const drawRoom=id==='sid'?7:0;
  const style={turn,lean,elbow,set,roll,follow,spares,type,drive,line,shoulder,reach,hinge,drawRoom};
  // Ronnie stands 7.5 cm right of centre, front toe almost straight.
  // Keep the board fixed. The dart has to travel back across that lane.
  if(id==='riff')Object.assign(style,{offset:16.65,toe:.126,shortDraw:12.05});
  return style;
}
// A quick thrower is already bringing the next dart up as a measured
// player settles into the follow-through. Leave the forward swing and
// the time of flight alone. The difference is in preparation.
export const turnBeat=tempo=>.98+1.08*tempo;
export const firstDart=tempo=>.674+.51*tempo;
// The neutral arm crosses the lane in about a third of a second.
// Drive scales the release speed. A forward shoulder and lean shorten
// the remaining distance. Quantise once for the score and audio clocks.
export function rivalLaunch(id,tempo,hand=-1){
  const {elbow,lean,type,turn,drive,reach,hinge,offset=0}=actionFor(id);
  const time=(336-.75*reach-hinge)/drive+.3*(16-turn)+.6*(5-lean);
  const duration=Math.round(Math.max(300,Math.min(375,time)))/1000;
  const lofted=type==='lob'||type==='dip';
  const direct=type==='push'||type==='fast';
  const strength=lofted?.93:direct?.09:Math.min(.8,tempo);
  return {
    x:hand*(.29+offset/22.2),y:(elbow-lean)*.031+.12,z:6.2,
    delivery:{
      loft:.27+.48*strength,
      duration,
      pitch:.043+.12*strength
    }
  };
}

// A measured dart makes about one damped oscillation over its flight.
// One normalised cycle makes a quicker throw oscillate faster in time.
export function flightSway(time,stability,phase) {
  const omega=2*Math.PI;
  const decay=Math.exp(-.11*omega*time);
  const strength=(1-stability)*decay;
  return {yaw:strength*Math.sin(omega*time+phase)*.182,
    pitch:strength*Math.sin(omega*time+phase+1.25)*.263};
}
