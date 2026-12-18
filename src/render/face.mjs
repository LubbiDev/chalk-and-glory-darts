// Model-space silhouettes, eyelids and mouth contours are fitted to the
// individual, original face studies. Skin, lashes and eyes share the rig.
import * as T from '../../vendor/three/three.module.min.mjs?v=183';
import { paintFor } from './paint.mjs?v=183';
import { skull,faces } from './scans.mjs?v=183';
import { unpack, subdivide, headRadius, falloff as g, sat, mix } from './form.mjs?v=183';
import { neckSection,collarShade } from './jersey.mjs?v=183';
import { sculptFor } from './persona.mjs?v=183';

const half=Math.PI*.5;
const smooth=x=>{const t=sat(x);return t*t*(3-2*t);};
const nudge=(arr,n)=>arr[(n+arr.length)%arr.length];
const C=c=>new T.Color(c);
// The first five values on each line are landmarks on the painted brow,
// from the inner end to the temple. Phases follow the physical gesture:
// walk-on, study the board, score, miss, take the leg, concede, recover.
// A final expression can take over after checking a prop. The tempo
// puts the strongest expression on the gesture's downbeat.
const cast={
  riff:         [[16,23,28,30,17],1.08,-1,'sly','still','approve','bemused','smirk','fairPlay','wry','soundcheck'],
  sid:          [[20,31,37,35,19], .98, 1,'cheeky','reckon','grin','puzzled','delight','admit','gracious','pepper'],
  big_dave:     [[17,24,28,26,18],1.18, 1,'toast','reckon','grin','puzzled','laugh','chew','fairPlay'],
  steady_eddie: [[19,22,25,24,20],1.12,-1,'smug','still','approve','glance','salute','blink','still'],
  nervy_nigel:  [[35,32,29,23,16], .83, 1,'jitters','reckon','spark','oops','delight','tragic','admit'],
  treble_hunter:[[14,17,21,24,22],1.09,-1,'swagger','fixed','smirk','grimace','bravo','sneer','salute'],
  pub_shark:    [[14,17,23,28,27], .91, 1,'razor','measure','smug','inspect','taunt','cold','hint'],

  sal:   [[19,23,27,30,26],1.16, 1,'triumph','reckon','wink','aghast','delight','pout','salute'],
  silk:  [[17,23,29,34,30],1.15,-1,'smug','dare','smug','offended','wink','sneer','smug'],
  dot:   [[17,21,26,24,22],1.22,-1,'inspect','study','approve','inspect','approve','puzzled','salute','salute'],
  flash: [[23,27,32,30,24], .76,-1,'laugh','rush','grin','grimace','laugh','shrug','admit'],
  kit:   [[17,21,27,29,22], .97, 1,'tease','inspect','spark','puzzled','grin','stung','inspect'],
  ice:   [[17,22,27,30,27],1.27,-1,'cool','fixed','hint','blink','smirk','cold','hint'],
  gauge: [[17,23,29,35,29],1.09,-1,'inspect','measure','approve','squint','level','grimace','reckon'],
  chip:  [[23,25,26,27,20], .82,-1,'cheeky','dare','delight','aghast','roar','oops','admit'],

  rory:  [[23,27,32,31,27], .89,-1,'howl','rush','roar','oops','roar','aghast','admit'],
  len:   [[15,20,21,26,26],1.11, 1,'order','measure','order','offended','declare','cold','approve'],
  mo:    [[21,24,29,32,29],1.20,-1,'hint','still','hint','glance','warm','blink','approve'],
  nell:  [[20,24,28,29,24], .96,-1,'raffle','bid','spark','oops','delight','puzzled','grin'],
  marge: [[19,23,27,27,21], .94, 1,'laugh','rush','laugh','sneer','roar','admit','salute'],
  pip:   [[24,31,34,31,23],1.16,-1,'knowing','study','wink','puzzled','invite','wilt','approve'],
  brock: [[12,12,15,19,17],1.09,-1,'order','fixed','declare','grimace','bravo','offended','salute'],
  ida:   [[21,25,33,34,25],1.04, 1,'approve','study','smirk','cold','delight','glance','salute'],

  reg:   [[15,21,28,32,29],1.18,-1,'sneer','dare','smug','aghast','taunt','tragic','wink'],
  vera:  [[19,26,31,35,31],1.03, 1,'inspect','reckon','approve','glance','smirk','puzzled','inspect','laugh'],
  basil: [[18,22,24,26,19],1.12, 1,'peals','study','invite','pout','laugh','tragic','salute'],
  ezra:  [[16,18,19,24,22],1.33,-1,'glance','squint','hint','offended','hint','tragic','blink'],
  dino:  [[26,32,37,36,27], .81, 1,'disco','rush','laugh','oops','delight','deflate','wink'],
  nora:  [[19,23,27,27,24],1.10,-1,'smirk','measure','smug','squint','taunt','sneer','approve'],
  eli:   [[23,26,29,28,26],1.23,-1,'invite','still','grin','blink','salute','pout','admit'],
  pearl: [[20,24,29,28,22],1.05, 1,'cackle','measure','spark','puzzled','laugh','winded','invite'],

  rhea:  [[13,17,22,27,23], .77,-1,'grin','rush','roar','snarl','roar','grimace','salute'],
  frank: [[27,30,29,29,27],1.10,-1,'salute','study','approve','puzzled','smirk','pout','admit'],
  gus:   [[13,17,22,26,20], .82, 1,'roar','fixed','laugh','blink','roar','tragic','cold'],
  ada:   [[19,24,29,31,22], .93, 1,'sly','measure','wink','inspect','delight','squint','hint'],
  raf:   [[19,22,24,28,24], .95,-1,'spark','rush','delight','pout','roar','puzzled','admit'],
  pat:   [[13,16,22,26,23],1.17, 1,'order','study','approve','glance','warm','cold','salute'],
  stan:  [[27,29,33,31,25], .91,-1,'wink','reckon','smug','squint','approve','offended','smirk'],
  ivy:   [[19,22,27,29,26],1.07, 1,'spark','inspect','smirk','blink','wink','oops','salute'],

  vito:  [[18,22,26,26,23], .89,-1,'flourish','glance','wink','grimace','wink','tragic','smug'],
  flo:   [[23,27,32,34,29],1.31, 1,'drowsy','drowsy','spark','aghast','spark','puzzled','drowsy'],
  tess:  [[14,21,27,31,29], .90,-1,'dare','fixed','order','cold','count','snarl','approve'],
  alf:   [[21,26,29,28,23],1.05,-1,'peals','reckon','grin','oops','wink','squint','admit'],
  joy:   [[13,16,24,26,21], .94, 1,'grin','snarl','roar','grimace','roar','blink','invite'],
  lex:   [[22,26,31,36,32],1.00,-1,'glance','measure','spark','puzzled','delight','offended','reckon','grin'],
  remy:  [[14,16,21,25,24], .99,-1,'wink','dare','smirk','glance','roar','puzzled','wink'],
  zap:   [[19,23,32,34,26], .76, 1,'offer','rush','spark','aghast','dazzle','pout','grin']
};

// Eye height, brow weight, lip volume, lip pigment, smile line, cheek
// projection and chin projection. Each recurs throughout the player's
// performance, including when the painted study is smiling and they are not.
const planes={
  riff: [ .83,1.26,.79,0x93442c,1.16,.51,1.13],
  sid:  [1.55,1.41,.94,0xb45343,1.19,.91,.53],
  sal:  [1.03,1.2,1.24,0xa61f23,1.21, .83, .19],
  silk: [ .84,1.2, .83,0x9c4f3b,1.17, .42, .68],
  dot:  [ .83,.89,1.21,0x8e3140, .88, .07, .42],
  flash:[1.02,1.14,.86,0xc56950,1.14,.51,.38],
  kit:  [ .78,1.29,.87,0xab5342,1.19,.89,.91],
  ice:  [ .88,.88,1.45,0x9b4b52, .92, .55, .43],
  gauge:[ .88,1.4, .72,0x914839, .73, .48, .98],
  chip: [ .94,1.4, .94,0xbf6655,1.28, .84, .24],

  rory: [ .83,1.34,.89,0xad4d38,1.26, .85,1.13],
  len:  [ .89,1.5, .88,0x773021, .77, .41, .78],
  mo:   [ .89,.89,1.38,0xa3413f,1.03, .67, .44],
  nell: [1.06,.74,1.03,0xbc4942,1.28, .24,-.28],
  marge:[ .92,1.1,1.25,0x992c39,1.18, .41, .19],
  pip:  [ .72,1.58,.73,0x983e2f,1.19,1.13,1.32],
  brock:[ .81,1.5, .88,0x984338, .72, .79,1.03],
  ida:  [ .78,1.12,1.13,0x981932,.84,.98,1.08],

  reg:  [ .86,1.3,1.07,0x81412e, .89, .48, .78],
  vera: [ .97,.78, .99,0xa53449, .84, .32, .75],
  basil:[ .92,1.5,1.07,0x974436,1.09, .23, .28],
  ezra: [ .78,1.2,1.09,0x9d5141, .79, .94,1.09],
  dino: [ .84,1.32,.92,0xb85b42,1.26,1.12,.88],
  nora: [ .83,1.1,1.45,0x973742, .87, .61, .71],
  eli:  [1.04,1.4,1.02,0xc26c53,1.31, .27, .05],
  pearl:[ .87,1.19,1.18,0xb81e1e,1.17,.84,.44],

  rhea: [ .91,1.2,1.27,0x8d2731,1.07, .75, .31],
  frank:[ .92,1.2, .96,0xc2775f, .98, .44, .71],
  gus:  [ .81,1.5,1.14,0x974337, .94, .83,1.12],
  ada:  [ .86,1.12,1,0xb03933,1.17,.59,.53],
  raf:  [ .99,1.2, .95,0x9d5038,1.18, .22, .77],
  pat:  [ .91,1.2,1.26,0x8d4244, .78, .23, .87],
  stan: [1.03,1.1, .89,0xb86151,1.27, .68, .61],
  ivy:  [1.02,.83,1.06,0xb83029,1.22, .41,-.18],

  vito: [ .98,1.4,1.21,0x8e3230,1.11, .64, .38],
  flo:  [ .92,.85,1.38,0xb2444a,1.09, .57,-.22],
  tess: [ .84,.95,1.28,0x9e3433, .74, .81, .45],
  alf:  [ .78,1.38,1.02,0x964536,1.16,.76,.77],
  joy:  [ .98,1.1,1.17,0xa22d36,1.14, .62, .02],
  lex:  [ .95,1.4, .95,0xb36047,1.02, .52, .89],
  remy: [ .92,1.5,1.24,0x8a483a, .83, .63,1.06],
  zap:  [ .89,1.27,1.13,0xb51b30,1.26,.91,.67],

  big_dave:     [ .86,1.63,1.02,0xb45547,1.15,.58,.98],
  steady_eddie: [ .95,1.1, .99,0xb9684b, .81, .54, .48],
  nervy_nigel:  [1.19,1.3, .87,0xba624e,1.07, .02,-.42],
  treble_hunter:[ .84,1.5,1.07,0x964938, .91, .73, .91],
  pub_shark:    [ .81,.79,1.22,0x9a1630,1.17, .55, .53],
  des:          [ .97,1.3,1.17,0x803f32, .92, .68, .72],
  monty:        [ .939,1.4, .95,0xbf6049,1.11, .31, .37]
};

// Drop below lip, depth of chin, retrusion below cheek, stubble.
const jawStudy={
  riff:  [1.47,1.12,1.71,.72],
  sid:   [1.88,1.02,.48,0],
  flash:[2.87,2.27,1.18,.69],
  rory: [3.39,2.51,1.38,.91],
  kit:  [1.92,2.47,1.43,.93],
  zap:  [2.39,1.27,1.02,0],
  pip:  [3.44,2.91,1.72,.26],
  ida:  [3.12,1.94,.67,0],
  dino: [1.89,1.82,1.31,.41],
  alf:  [2.12,1.29,.35,.19],
  pearl:[2.15,.72,.28,0],
  ada:  [1.43,.41,.21,0],
  big_dave:[3.27,1.84,1.1,.75]
};
const smileWidth={sid:.99,alf:1.16,ida:1.12,kit:1.085,flash:1.044,sal:1.087,nell:1.047,big_dave:1.092};
const bigLaugh={sid:.73,sal:1,pearl:1,alf:.91,basil:1,nell:.89,gus:.69,dino:.77,vera:.76,rory:.88,big_dave:.63};
const freckles={rory:.81,zap:.94,rhea:.52,chip:.74,frank:.51,pip:.43,flash:.53,vera:.63,ada:.41,monty:.61,des:.22};

// Upper lid, brow lift, one-sided arch, inner brow, lip seal, jaw,
// smile, one-sided curl, purse, horizontal and vertical glance, wink.
// Distinct poses can share a gesture, e.g. a bow through a dry smile.
const facesOnStage={
  soundcheck:[ .172,.31,.586,.08,.998,.008,.312,.716,.049,-.039,.029],
  pepper:   [ .035,.72,.63,-.12,.027,.724,.94,.29,.025,-.15,.035],
  swagger:  [ .17,-.31,.91,-.49,.95,.02,.84,.69,.02,.11,-.13],
  razor:    [ .23,.03,-.92,-.56,.94,.01,.73,-.78,.025,-.34,-.18],
  jitters:  [-.46,.29,.09,1.21,.017,.24,-.42,-.64,.02,.25,-.22],
  peals:    [ .32,.82,.29,.18,.026,.98,.91,.184,0,-.08,.19],
  raffle:   [ .06,.55,-1.14,.01,.036,.937,.97,.63,0,-.89,.32,.71],
  bid:      [ .025,.46,-1.35,.08,.98,.038,.73,.65,.036],
  cackle:   [ .48,.84,.13,-.31,.026,1,.86,.13,.037,.41,.25],
  cool:     [ .46,.07,.53,-.32,1,0,.55,.31,0,-1.01,.11],
  triumph:  [ .063,.17,.49,.07,.043,.904,.97,.17,0,.09,.18],
  toast:    [-.16, .51,-.78, .37,.027,.39,.981,.73,0,-.26,.17],
  cheers:   [-.13,.41,-.91,-.14,.02,.53,.93,.43,0,-.42,.04],
  cheeky:   [ .22,.41,.99,.08,.02,.37,.91,.31,0,-1.53,.08],
  sly:      [ .19, .31, .97,-.34,1,.0,.56,.48,.05,.17,.045],
  knowing:  [ .42, .43,-1.11,-.31,1,.0,.42,.24,.08,-.06,.086],
  offer:    [-.04, .53, .57,-.12,.01,.32,.94,-.27,.03,0,.16],
  disco:    [ .14, .52,-.91,-.22,.01,.99,.93,.37,.04,.17,.08,.82],
  tease:    [ .17, .42,-.79,-.18,.0,.19,.83,.59,0,.17,.08,.99],
  dazzle:   [ .25, .57, .98,-.25,.01,.22,.95,-.43,.03,0,.16,-.98],
  howl:     [ .33, .21, .96,-.57,.017,1,.89,.37,.0,0,.16,.41],
  shrug:    [-.02, .44, .65, .55,.98,.18,-.42, .57, .04,.17,.33],
  stung:    [ .13,-.29, .92, .37,1,0,-.89,.24,.09,.62,-.6],
  chew:     [ .19, .06,-.69, .94,1,0,-.83,-.36,-.92,-.64,-.37],
  deflate:  [ .51, .19,-.48,1.18,.98,.15,-.91,-.18,.31,.03,-.53],
  wilt:     [-.11, .72, .41, .81,1,.04,-.67,.06,.43,.44,-.07],
  winded:   [ .05, .92, .24, .79,.98,.39,-.61,-.24,.32,-.54,.03],
  flourish: [-.42,1.13,.66,.43,.14,.99,.21,.21,.69,-.11,.04],
  still:    [ .10,-.17, .03,-.09,1,0,  0, 0,0],
  fixed:    [ .23,-.58, .12,-.81,1,0,-.29,.02,.24],
  study:    [ .23,-.44,-.18,-.11,.96,0,-.13,.07,.29],
  reckon:   [ .13, .32, .55, .35,.91,.09,-.05,.28,.43],
  measure:  [ .32,-.37, .48,-.49,1,0,-.42,-.28,.19,0,0,.56],
  rush:     [ .066,-.38, .069,-.57,.94,.057,.039,.17,.088],
  drowsy:   [ .55, .12,-.18, .18,.98,.07,.07,-.02,.46,0,-.09],
  dare:     [ .19,-.19, .7,-.56,.93,.008,.29,.57,.03,.069,.064],
  inspect:  [ .21, .1, .83, .096,.98,.014,-.094,.39,.29,.19,-.13,.22],
  cold:     [ .31,-.64, .17,-.28,1,0,-.48,.08,.14,-.11,.03],
  order:    [ .094,-.46, .3,-.61,.97,.26,-.34,.19,.16,0,.061],
  snarl:    [ .28,-.86, .14,-.98,.95,.62,-.63,.37,.16,0,.08],
  wink:     [ .06, .51,-.98, .03,.19,.19,.64,.64,0,.17,.08,1],
  smug:     [ .27, .22, .95,-.32,.81,.06,.35,.76,.16,.21,.21],
  hint:     [ .12, .14, .49, .03,.95,.008,.43,.34,.015,.02,.07],
  // Big Dave purses his lips, then gives his opponent a grudging nod.
  fairPlay: [ .14, .21,-.36, .25,.99,.005,-.26,.24,-.14,-.11,.06],
  warm:     [ .16, .69, .36, .48,.58,.34,.93,.12,.02,-.08,.12],
  bravo:    [-.09, .65, .39,-.46,.52,.82,.81,.12,.08,.12,.15,.77],
  taunt:    [ .11, .49,1.07,-.29,.39,.47,.94,.61,.03,.24,.19,.39],
  declare:  [-.19, .54,-.22,-.82,.41,.93,.52,-.14,.18,.13,.19],
  count:    [-.09, .14,-.85, .13,.78,.28,.71,.51,.16,.29,-.24],
  level:    [-.01, .61,-.71, .42,.71,.25,.66,.34,.08,.09,-.09,.64],
  smirk:    [ .19, .19, .81,-.13,.65,.072,.56,.55,.06,.17,.045],
  approve:  [ .17, .23, .46, .23,.9,.043,.59,.18,.052,-.07,.05],
  salute:   [ .079, .53, .29, .27,.9,.03,.73,.21,.04,-.06,.086],
  invite:   [-.08, .84, .46, .07,.12,.32,.77,.31,.08,.13,.23],
  spark:    [-.19,1.22, .24, .29,.18,.39,.63,.14,.25,0,.25],
  grin:     [ .13, .43, .55,-.11,.03,.39,.88,.35,0,-.12,.07],
  delight:  [ .064,.93, .34, .13,.06,.56,.87,.14,.05,0,.16],
  laugh:    [ .344, .55, .18, .24,.035,.7,.92,.148,0,-.09,.17],
  // Joy opens her face to the room, then gives the other player
  // a look across the oche. Rhea holds one cheek higher as she turns.
  cheer:    [ .21, .67,.14, .64,.08,.98,.57,.084,.02,.08,.16],
  beam:     [ .24, .41,.16, .32,.069,.84,.68,.12,.093,-.16,.041],
  glow:     [ .09, .53,.22, .76,.29,.394,.61,.216,.025,-.03,.048],
  resolve:  [ .21, .19,-.41,.49,.93,.078,.66,.25,.03,-.17,.036],
  wry:      [ .19, .29,-.31, .31,.73,.13,.37,.31,.11,-.13,-.11],
  pleased:  [ .17, .44,.43, .72,.44,.268,.57,.27,.02,-.06,.07],
  proud:    [ .15, .54,-.24, .64,.54,.18,.51,-.25,.07,.096,.09],
  rueful:   [ .21, .41,-.21, .79,.94,.06,.06,.27,.17,.34,-.11],
  grinBack: [ .133, .48,-.29, .26,.26,.31,.69,.32,0,.15,-.061],
  heartened:[ .19, .68, .39, .46,.14,.87,.78,.37,.013,-.19,.06],
  relieved: [ .11, .62,-.22, .94,.12,.78,.87,.16,.008,.1,.06],
  coy:      [ .15, .41,-.54, .34,.7,.285,.82,.49,.01,-.22,.032],
  gracious: [ .109, .58,.23, .8,.17,.54,.74,.23,.02,.08,.142],
  bemused:  [ .18, .49, .51, .47,.985,.026,-.253,.14,.16,-.29,-.18],
  roar:     [ .115,-.28,-.18,-.71,.06,.99,.56,.071,.17,.04,.24],
  blink:    [1.02, .42, .05, .17,.99,0,-.28,-.17,.29,0,-.22],
  glance:   [ .12, .32, .73, .18,.99,0,-.14,.19,.24,.48,-.18],
  pout:     [ .26, .36, .17, .88,1,0,-.85,-.21,.77,.11,-.28],
  grimace:  [ .52,-.61, .51,-.64,.99,.17,-.82,-.56,.28,.05,-.26,.74],
  squint:   [ .46,-.54, .62,-.46,.97,0,-.53,.19,.39,.08,-.04,.42],
  bite:     [ .071, .49, .88, .61,.99,.054,-.75,-.13,.73,.18,-.12],
  puzzled:  [ .073, .47, .83, .24,.97,.159,-.39,.27,.38,.25,-.12],
  oops:     [-.09, .96,-.12, .46,.99,.61,-.17,.14,.85,-.22,.07],
  aghast:   [-.193,1.14, .25, .25,.99,.97,-.22,-.09,.94,0,.16],
  offended: [ .14, .22,1.09,-.39,.98,.04,-.74,.39,.22,.39,.26],
  sneer:    [ .25,-.13, .99,-.78,.97,.12,-.45,.67,.27,.36,.23],
  tragic:   [ .27, .19, .16,1.18,.99,.34,-.96,-.08,.53,0,-.32],
  admit:    [ .24, .60,-.61, .64,.94,.08,.17,.52,.09,.16,-.16]
};
// The first win can be a yell. The face that stays in the result
// frame follows the gesture when the shoulders drop again.
const responses=new Map([
  [cast.riff,['pleased','soundcheck','wry']],
  [cast.sid,['laugh','pepper','gracious']],
  [cast.joy,['cheer','glow','rueful']], [cast.rhea,['beam','proud','wry']],
  [cast.dot,['salute','gracious','bemused']], [cast.stan,['approve','smug','bemused']],
  [cast.rory,['roar','grinBack']], [cast.gus,['roar','relieved','wry']],
  [cast.remy,['beam','relieved','wry']], [cast.flash,['laugh','grinBack']],
  [cast.ice,['resolve','coy','fairPlay']], [cast.vito,['wink','glow','wry']],
  [cast.pearl,['laugh','delight','admit']], [cast.vera,['knowing','grinBack']],
  [cast.big_dave,['laugh','grinBack']], [cast.chip,['roar','grinBack']],
  [cast.len,['declare','gracious','bemused']], [cast.brock,['bravo','heartened','wry']],
  [cast.tess,['count','pleased']], [cast.zap,['dazzle','grin','wry']],
  [cast.nell,['delight','spark','admit']], [cast.raf,['roar','cheers']],
  [cast.ada,['delight','gracious','fairPlay']], [cast.ezra,['hint','smirk','fairPlay']]
]);
// Preserve the tooth line when an open smile settles. These four
// expressions keep a little more of their jaw opening through the nod.
const releaseScale={glow:.63,gracious:.63,relieved:.39,heartened:.33};
const pulse=(t,peak,half)=>smooth(1-Math.abs(t-peak)/half);

// All cues depend on elapsed stage time. A scrub, a replay and a
// repeated frame therefore produce the same expression, with no queue.
function playFace(profile,cue,seconds,strength,anim,affect,focus,mime,accent,smile,pressure=0){
  const [,pace,side,walk,think,hit,miss,win,lose,recover,present]=profile;
  if(strength<=0)return 0;
  const t=seconds/pace;
  let first,second,blend=0,k=strength,beat=0,look=1;
  const won=cue==='win'||cue==='turnUp',lost=cue==='lose';
  // Joy grits her teeth on an ordinary single. Save the raised
  // brows and incredulous look for a called miss at the double.
  const grit=cue==='single'&&profile===cast.joy;
  const wire=cue==='wire'||cue==='left'||(cue==='single'&&!grit);
  const scored=cue==='score'||cue==='call';
  const reply=wire||grit||scored||cue==='bed';
  if(cue==='walk'){
    first=walk;
    // The watch, clipboard and medal get the first look, then the room.
    if(present){second=present;blend=smooth((seconds-1.7)/.83);}
    // Chip is already grinning on his first step.
    const rise=mix(walk==='cheeky'?.52:0,1,smooth((seconds-.14)/1.06));
    beat=pulse(seconds,1.49+.19*pace,.44)+.77*pulse(seconds,2.19+.23*pace,.37);
    k*=rise*(.73+.27*beat);
    look=.52;
  }else if(won||lost){
    const result=responses.get(profile);
    first=won?result?.[0]||win:lose;
    second=won?result?.[1]||hit:result?.[2]||recover;
    blend=won?smooth((t-.56)/.83):smooth((t-.72)/1.53);
    beat=pulse(t,.49,.42)+.73*pulse(t,1.12,.39);
    k*=smooth((t-.017)/.23)*(.91+.09*beat);
    look=.82;
  }else if(reply){
    first=grit?think:wire?(profile===cast.big_dave?'bite':miss):hit;
    // Let the surprise pass before the player takes stock of a miss.
    // A quiet wince on the next dart becomes disbelief at the end.
    if(cue==='left'){
      second=lose;
      blend=.66*smooth((t-.33)/.391);
    }else if(scored){
      second=win;
      blend=.42*smooth((t-.37)/.393);
    }
    beat=.68+.32*pulse(seconds,.297+.08*pace,.201);
    look=cue==='left'?.66:wire?.193:.09;
  }else if(cue==='miss'||cue==='hit'){
    first=think;second=cue==='miss'?miss:hit;
    blend=smooth((t-.013)/.133)*strength;
    k=.96*mix(.61,1,strength);
    beat=pulse(t,.235,.21);
    look=blend;
  }else if(cue==='think'){
    first=think;look=0;beat=.64;
    // Nell keeps one eyebrow up as she settles on the target.
    k=.96*(think==='bid'?Math.sqrt(k):k);
  }else return 0;
  if(k<=0)return 0;
  const a=facesOnStage[first],b=second?facesOnStage[second]:a;
  const at=i=>mix(a[i]||0,b[i]||0,blend);
  // A good call on a missed bed still gets a smile. Use the jaw
  // opening to temper a shout while keeping a quiet smirk visible.
  if(cue==='call')k*=.824-.364*smooth((at(5)-.036)/.78);
  const early=wire?pulse(seconds,.221+.036*pace,.166):0;
  const late=wire?smooth((seconds-.24)/.144)*(1-smooth((seconds-.532)/.289)):0;
  const sharp=first==='grimace'||first==='snarl'||first==='squint';
  const gasp=first==='puzzled'||first==='aghast'||first==='oops';
  let eye=at(0)*.81;
  // Lifting the cheek draws the lower lid up in a smile.
  eye+=.135*Math.max(0,at(6))*sat(at(5)*2.1);
  const lid=anim.x;
  // During the first address the player draws breath. Later in the
  // throw a smaller opening is just the jaw easing off the grip.
  const inhale=cue==='think'?smooth((anim.w-.078)/.132):0;
  // Release a wince before the second beat of a held pose.
  const wince=(first==='blink'?1-blend:0)+(second==='blink'?blend:0);
  if(wince>0)eye+=wince*(-.64+.87*smooth((beat-.31)/.57));
  if(wire&&first==='blink')eye=.17+.78*pulse(t,.302,.132);
  const blink=smooth((lid-.4)/.57);
  anim.x=Math.min(1,mix(lid,eye+.14*lid,k*(1-blink)));
  anim.y=mix(anim.y,at(1)+.16*beat,k*.94);
  anim.z=mix(anim.z,at(4),k);
  // Shape the gasp before blending back into concentration.
  // Otherwise an open jaw briefly returns halfway through the fade.
  const jaw=wire&&gasp?(first==='puzzled'?.21+.17*early:.159+.394*early):at(5)*(.69+.31*beat);
  anim.w=mix(anim.w,jaw,k*.94);
  if(!lost){
    affect.x=mix(affect.x,at(6),k);
    affect.y=mix(affect.y,at(7)*side,k);
  }
  const wink=at(11)*k*(wire&&sharp?.33:1)*(first==='measure'&&look===0?.85:smooth((beat-.29)/.53));
  const arch=at(2)*side;
  // Carry the measuring squint and uneven brow into the reaction,
  // and back out of it as the hand comes up alongside the eye.
  const rest=(reply?1:pressure)*(1-k);
  mime.set(rest*mime.x+side*wink,rest*mime.y+k*arch,
    rest*mime.z+k*at(3),rest*mime.w+k*at(5)*beat);
  accent.set(rest*accent.x+k*at(8),rest*accent.y+k*(.33+.67*beat),
    rest*accent.z+k*at(6),rest*accent.w+k);
  focus.x+=at(9)*side*k*look;
  focus.y+=at(10)*k*look;
  if(cue==='think'){
    // Keep the lips under pressure as the hand leaves the cheek.
    // Releasing the sculpt's full smile before a score is read
    // can make a dart on the wire look like a win.
    const firm=first==='rush'||first==='fixed'||first==='snarl';
    const soft=first==='reckon'||first==='study';
    const holdFace=smooth(strength/.104);
    const jaw=first==='snarl'?.27:firm?.63:soft?.74:.84;
    const hold=smooth(-anim.y*1.28);
    anim.w*=mix(1,jaw,holdFace);
    anim.z+=holdFace*(1-anim.z)*.54;
    const grin=Math.max(0,smile+affect.x);
    const press=firm?.84:soft?.76:first==='dare'?.49:.58;
    // Let a hint of the walk-on smile linger until the hand rises.
    affect.x-=holdFace*grin*press*(1-.69*inhale);
    affect.y+=side*holdFace*(soft?.092:firm?.117:.049)*(.66+.34*hold);
    const edge=first==='snarl'||profile===cast.rhea;
    const stretch=holdFace*(1-smooth((anim.x-.33)/.44));
    anim.x-=stretch*(first==='measure'||first==='drowsy'?.019:.069)*(.29+.71*hold);
    anim.y+=holdFace*(edge?.47:firm?.29:.154)*(.94-.41*hold);
    mime.z+=holdFace*(edge?.77:firm?.27:.19)*(.92-.27*hold);
    mime.y+=side*holdFace*(soft?.466:firm?.261:.094)*(.99-.24*hold);
    // Keep each player's own arch when the generic frown is strongest.
    const pressure=holdFace*(1-k)*hold;
    if(edge){
      anim.y+=holdFace*inhale*.36;
      mime.y+=side*holdFace*inhale*.54;
    }
    anim.y+=pressure*(.46+.49*a[1]);
    mime.y+=pressure*side*.63*a[2];
    mime.z+=pressure*.53*a[3];
  }
  if(cue==='walk'){
    // Let the greeting land on the prop or salute. By the last step
    // the lips have relaxed and the brow has gone back to work.
    const plant=smooth((seconds-2.41-.18*pace)/.81);
    const quiet=1-smooth((seconds-.59)/.96);
    const weight=(plant+.57*quiet)*(walk==='jitters'?.42:1);
    const wry=walk==='sly'||walk==='invite'||walk==='cheeky'||walk==='tease';
    const greet=Math.max(0,affect.x+smile);
    anim.z=mix(anim.z,.96,weight);
    anim.w*=1-.94*weight;
    affect.x-=weight*((wry?.5:.86)*greet+.043);
    affect.y*=1-.49*weight;
    anim.x+=(1-anim.x)*(.092*greet*(1-weight)+.048*plant)+plant*Math.max(0,-anim.x)*.92;
    anim.y=mix(anim.y,-.094,plant*.71);
    mime.y*=1-.38*plant;
    mime.z-=.23*plant;
  }
  if(lost){
    // Take in the double, drop the eyes, then acknowledge the shot.
    // Dave shuts his eyes under the peak of the cap as his head dips.
    const dave=profile===cast.big_dave;
    const dry=first==='cold'||first==='sneer'||first==='snarl'||first==='offended';
    const wry=second==='admit'||second==='wry'||second==='wink';
    const down=smooth((t-.17)/.56)*(1-smooth((t-1.01)/.64));
    const sigh=pulse(t,.93,.47),nod=pulse(t,1.65,.48);
    const hold=smooth((t-1.28)/1.21),aside=pulse(t,3.16+.36*pace,.57);
    const shut=dave?smooth((seconds-.51)/.31)*(1-smooth((seconds-1.15)/.27)):(dry?.12:.24)*sigh;
    // The cheek can still read as a smile after the lips close.
    // Take more lift out on those broader faces, including in the
    // smaller Match Night shot. Let only one corner rise with the nod.
    const weight=sat(k/.74),broad=smooth((smile-.21)/.19);
    const start=Math.min(-.32,a[6]*.64)-(dave?.12:0)-.17*broad;
    const ease=(dry?-.24:wry?-.097:-.174)-.21*broad;
    const corner=mix(start,ease,blend)-smile-.12*sigh+(wry?.092:.041)*nod;
    const curl=mix(a[7]*.58,b[7]*(wry?.66:.48),blend)+(dave?.28:wry?.18:.071)*nod;
    affect.x=mix(affect.x,corner,weight);
    affect.y=mix(affect.y,curl*side,weight);
    accent.z=k*corner;
    anim.x+=(1-anim.x)*(weight*shut+k*(.081*nod+.066*aside+.04*hold));
    anim.y+=k*((dave?.44:.17)*nod-.22*down-(dry?.16:.07)*hold);
    anim.z+=weight*(1-anim.z)*(.94*blend+.04*sigh);
    anim.w*=1-weight*(.94*blend+.08*sigh);
    mime.y+=side*k*((wry?.47:.29)*nod-.12*aside);
    mime.z+=k*(.41*down+(second==='rueful'?.69:dave?.32:.16)*blend);
    focus.x+=side*k*(.22*nod-.29*aside);
    focus.y+=k*(-.51*down+.091*nod-.072*hold-.11*aside);
    // A missed chance can leave the mouth open. The lips meet as
    // the chin drops, before the player's acknowledgement.
    const close=weight*smooth((t-.32)/.48);
    anim.w*=1-.83*close;
    anim.z+=close*(1-anim.z)*.76;
    mime.x*=1-.84*close;
    if(profile===cast.flash){
      const flinch=weight*pulse(t,.63,.31);
      anim.x+=(1-anim.x)*.64*flinch;
      anim.y-=k*(.39*flinch+.22*hold);
      mime.z+=k*(.66*flinch+.28*hold);
      affect.x-=weight*(.28*flinch+.22*hold+.094);
      focus.y-=.34*flinch;
    }else if(profile===cast.dot){
      const peer=weight*pulse(t,.83,.46);
      anim.x+=(1-anim.x)*.31*peer;
      mime.y+=side*k*(.34*peer-.26*nod);
      focus.y-=.33*peer;
      accent.x+=.28*peer;
    }else if(profile===cast.chip||profile===cast.nell){
      // Keep the lip below the dimple when they pull the offer back.
      const count=weight*pulse(t,1.31,.45);
      affect.x-=weight*(profile===cast.chip?.46:.19);
      mime.z+=.51*count;
      anim.y-=.37*count;
      anim.x+=(1-anim.x)*.33*count;
    }
    affect.y*=1-.26*close;
  }else if(won){
    // Lead the turn with a short glance. The collar and the hand
    // finish their movement as the player catches the other eye.
    const loud=a[5]>.76;
    const dry=a[4]>.65;
    const check=pulse(t,loud?.74:1.21,loud?.28:.52);
    const glance=pulse(t,2.12+pace*.46,.57);
    const breath=pulse(t,1.39,.36);
    const release=smooth((t-1.31)/1.18);
    const amount=sat((at(5)-.077)*3.32);
    const sit=release*amount*(releaseScale[second]??1);
    const hold=pulse(seconds,3.37+pace,.89);
    const shift=loud?.73:dry?.47:.29;
    focus.x+=side*k*(shift*check-.51*glance+.23*hold);
    focus.y+=k*((loud?.14:-.2)*check-.16*glance-.083*hold);
    anim.y+=k*((loud?.24:dry?.36:.14)*check-.091*breath-.036*sit);
    const pinch=(loud?.29:dry?.05:.13)*pulse(t,.48,.219);
    anim.x+=k*(1-anim.x)*(pinch+.11*breath+.048*glance);
    anim.z+=k*(1-anim.z)*(.59*sit+.063*breath);
    anim.w*=1-k*(.64*sit+.14*breath);
    affect.x+=k*(.033*check-.16*sit+.083*hold);
    affect.y+=side*k*(.107*breath+.091*glance-.096*check+.041*sit);
    mime.y+=side*k*(.23*check-.17*glance-.23*hold+.09*sit);
    mime.z+=k*((loud?.09:dry?.17:.13)*breath+.043*sit);
    // Keep the first laugh. As the shoulders come down, soften
    // the same cheek and let the lower lip catch the next breath.
    const ease=k*smooth((t-.81)/.64);
    const exhale=pulse(t,1.23,.39);
    const soften=ease*(releaseScale[second]??1);
    anim.z+=(1-anim.z)*.21*soften;
    anim.w*=1-.215*soften;
    affect.x-=soften*Math.max(0,smile+affect.x)*(dry?.05:.125);
    affect.y*=1-.21*ease;
    anim.x+=(1-anim.x)*k*(dry?.097:.19)*exhale;
    anim.y=mix(anim.y,.15,.29*ease);
    mime.z+=ease*.19;
    if(profile===cast.nora||profile===cast.reg){
      // Keep the sidelong glance. Release the challenge in the brow
      // before the hand drops or the win can look like a defeat.
      affect.x+=ease*.23;
      affect.y*=1-.78*ease;
      mime.z+=ease*.87;
      mime.y+=ease*1.21;
    }else if(profile===cast.pat||profile===cast.gauge){
      // A reserved acknowledgement from above the spectacles.
      affect.x+=ease*.29;
      anim.y+=ease*.31;
      mime.z+=ease*.36;
    }
    if(cue==='turnUp'){
      // His eyebrow gives it away first. Wait for the reply from
      // the room before the grin cracks open into a second laugh.
      const ask=pulse(t,1.31,.27),answer=pulse(t,1.672,.31);
      const grin=smooth((t-.74)/.49)*(1-smooth((t-1.77)/.54))*sat(k/.74);
      anim.x+=grin*(1-anim.x)*(.07+.28*answer+.19*pulse(t,1.77,.136));
      anim.y+=grin*(.21+.28*ask);
      anim.z*=1-.97*grin;
      anim.w+=grin*(1-anim.w)*(.44+.31*ask+.41*answer);
      affect.x=mix(affect.x,.995,grin);
      affect.y*=1-.82*grin;
      focus.x-=grin*side*(.19*ask+.29*answer);
      focus.y+=grin*.22*ask;
      mime.y+=side*.68*pulse(t,.84,.27)*k;
      mime.w+=grin*(.72*ask+.93*answer);
    }
    if(loud){
      // The laugh closes around the eyes for an instant at its peak,
      // then the gaze drops ahead of a second, much smaller nod.
      const laugh=pulse(t,.462,.159);
      const nod=pulse(t,1.58,.27);
      anim.x+=k*(1-anim.x)*(.29*laugh+.10*nod);
      focus.y-=k*(.33*nod-.087*laugh);
      focus.x-=k*side*.34*nod;
    }
  }
  if(wire){
    anim.y+=k*(.25*early-(sharp?.21:.109)*late);
    affect.x-=k*(.097*early+.19*late);
    if(first==='bite'){
      // Dave bites back an answer, then chews over the new leave.
      accent.x-=k*.94*late;
    }else if(sharp){
      const squeeze=pulse(t,.322,.126);
      const twice=cue==='left'&&profile===cast.flash?pulse(t,.666,.14):0;
      anim.x+=k*(1-anim.x)*Math.max(.66*squeeze,twice);
      anim.w+=k*(1-anim.w)*(.139*early+.079*late);
      if(first==='squint')mime.x+=side*k*.29*late;
      // The brow releases first. Then the eyes narrow and the
      // lips press together as the player takes in the miss.
      mime.z+=k*(1.42*early+.64*late);
      anim.y+=k*(.83*early+.39*late);
      anim.x*=1-.65*k*early;
      anim.w*=1-k*(.23*early+.17*late);
      if(first==='snarl')anim.w*=1-.39*k;
      if(profile===cast.joy){
        mime.y+=side*k*(.61*early-.29*late);
        anim.y+=k*.44*early;
        mime.z+=k*.72*early;
      }
    }else if(gasp){
      const take=first==='puzzled';
      mime.y+=k*side*(take?.198:.13)*late;
      accent.x+=k*(take?.14:.03)*late;
    }
    affect.x-=k*(.76-.17*late)*Math.max(0,smile+affect.x+.13);
    anim.x=sat(anim.x);
  }
  return Math.min(.77,k*look*(1.43*Math.abs(at(9))+.82*Math.abs(at(10))));
}
// Lid pressure builds as the arm comes up. Hold it through release.
// The spare hand is the cue to let the jaw go. Both controls come
// from the visible pose, without a score, target or result.
function settleFace(profile,anim,affect,mime,accent,smile,set,reset,weight){
  const [,,,walk,think]=profile;
  const soft=think==='reckon'||think==='study'||think==='bid';
  const firm=think==='fixed'||think==='snarl'||think==='rush';
  const dry=think==='measure'||think==='dare'||think==='drowsy';
  const collect=smooth((reset-.24)/.71);
  // When the call replaces concentration, let the last trace of
  // pressure leave the cheek and brow with it.
  const press=(.42+.58*set)*(1-collect)*weight;
  const smileLine=smile+affect.x;
  const narrow=walk==='order'||think==='snarl'||think==='squint';
  // Set the lower lid and the brow first. A second full squint here
  // would cover the pupil at address, especially behind glasses.
  const sid=profile===cast.sid;
  const shut=sid?.184:think==='drowsy'?.031:narrow?.044:soft?.068:firm?.061:.052;
  anim.x+=(1-anim.x)*(shut*press+.014*(1-collect)*weight);
  anim.y+=.14*collect*weight-(narrow?.09:soft?.44:firm?.13:.23)*press;
  mime.z-=press*(narrow?.08:soft?.59:firm?.12:.28);
  mime.y*=1-(dry?.12:.39)*press;
  // Keep Nell's raised brow and the challenge in Vic's, but let
  // the lip and a broad painted cheek relax beneath them.
  affect.x-=Math.max(0,smileLine)*(think==='dare'?.39:.79)*weight;
  affect.x-=press*(think==='bid'?.22:smile>.16?.102:.018);
  affect.y*=1-(dry?.21:think==='bid'?.67:.43)*press;
  anim.z+=(1-anim.z)*.6*press;
  anim.w*=1-.58*press;
  anim.w+=weight*collect*(think==='snarl'?.068:firm?.127:soft?.082:.051);
  accent.x+=press*(soft?.113:.053);
  return press*(sid?.527:soft?.41:firm?.31:.22);
}
function browAt(row,x){
  const t=Math.max(0,Math.min(4,(x-14)*.1));
  const i=Math.min(3,Math.floor(t));
  return mix(row[i],row[i+1],t-i);
}

// Walk the rings of the original cage from each opening out into skin.
// One edge is shared by the coloured lining, the lip and the cheek.
function orbit(raw,start,count,visit){
  let row=start,previous=[];
  for(let k=0;k<count;k++){
    row.forEach((id,j)=>visit(id,j,k));
    if(k===count-1)break;
    const next=row.map(i=>{
      for(const link of raw.touch[i]){
        const [a,b]=raw.edges[link],j=i===a?b:a;
        if(!previous.includes(j)&&!row.includes(j))return j;
      }
    });
    previous=row;
    row=next;
  }
}

// The commissures close to a common point. Give the vermilion a rolled
// edge, let the bottom of a smile describe a U and move the two corners
// independently. Ease the outside of the roll into the cheek and chin.
function dressLips(raw,pts,closed,wide,r,p,gap){
  const top=[0,.164,.32,.466,.59,.711,.803,.868,.914,.955,.986,1];
  const bottom=[0,.169,.339,.499,.661,.792,.896,.961,1];
  const [,,fullness,,smile]=planes[p.id];
  const laugh=bigLaugh[p.id]||0;
  const opening=Math.min(3.27,gap*.671);
  const depth=pts[skull.lips[0]][0]-.65;
  const extent=wide*(gap>2?.93:.966);
  const left=pts[skull.lips[11]][2],right=pts[skull.lips[27]][2];
  const centre=(left+right)*.31;
  orbit(raw,skull.lips,6,(idx,n,k)=>{
    const j=Math.min(n,38-n),d=n>19?1:-1;
    const down=j>11;
    const t=down?bottom[19-j]:top[j];
    const v=pts[idx];
    const ease=[1,1,1,.92,.62,.24][k];
    const width=extent+[0,.38,.84,1.41,2.08,2.91][k];
    const z=centre+d*t*width;
    const turn=t*t;
    const arc=1-t**2.71,corner=1-t**3.87;
    const bow=(p.female?.438:.237)*g((t-.283)/.201)+.53*r.smile*turn;
    const dimple=turn*turn*turn*(.73*r.smile+.21);
    const lift=(down?-.848:.152)*opening*arc;
    const h=(down?[.094,1.31,2.51,3.26,3.92,4.35]:[.094,.98,1.92,2.67,3.29,3.87])[k];
    const contour=(1-.533*turn-.23*t**6)*(p.female?1.11:1);
    const y=closed+bow+lift+dimple+(down?-1:1)*h*fullness*(k===0?arc:contour);
    const bulge=(down?[-.15,.93,.54,-.43,-1.17,-1.42]:[0,1.04,.67,-.16,-.86,-.99])[k];
    const x=depth+bulge*corner*fullness-(3.49+.11*k)*turn-.32*t**8;
    v[0]=mix(v[0],x,ease);
    v[1]=mix(v[1],y,ease);
    v[2]=mix(v[2],z,ease);
    v[5]=mix(v[5],3.39*smile*turn,ease);
    // At the top of a laugh the upper lip arches over the teeth.
    // The corner weight is shared by both lips so they stay joined.
    const arch=down?-5.25-.81*laugh:1.09+2.19*laugh;
    v[6]=mix(v[6],arch*arc-(.37+2.38*laugh)*turn,ease);
    v[7]=mix(v[7],.079*(z-centre),ease);
    v[8]=mix(v[8],down?.66:.22,ease);
    v[9]=(down?-1:1)*[1,.79,.38,.087,0,0][k];
    v[13]*=[0,.015,.072,.19,.42,.73][k];
    v[14]=mix(v[14],[.53,.86,.968,.94,.957,.97][k]-.26*turn*turn,ease);
    v[16]*=1-.17*corner;
    v[17]*=1-.041*corner;
    v[19]=mix(v[19],-lift,ease);
    v[20]=mix(v[20],-.083*(z-centre),ease);
  });
  // Fan the pull from the lip rim out through the cheek. Anchor the
  // wet line and the two rolls and continually ease the outer rings.
  const patch=[];
  orbit(raw,skull.lips,7,(idx,n,k)=>{
    if(k<2)return;
    const neighbors=raw.touch[idx].map(e=>raw.edges[e][0]===idx?raw.edges[e][1]:raw.edges[e][0]);
    const t=k===2?.21:k===6?.297:.568;
    patch.push([pts[idx],neighbors,t]);
  });
  smoothPatch(pts,patch,[0,1,2,5,6,7,19,20],4);
}

function smoothPatch(pts,patch,axes,count){
  const temp=new Float64Array(patch.length);
  for(const axis of axes)for(let i=0;i<count;i++){
    for(let j=0;j<patch.length;j++){
      const [v,links,f]=patch[j];
      let sum=0;
      for(const q of links)sum+=pts[q][axis];
      temp[j]=mix(v[axis],sum/links.length,f);
    }
    for(let j=0;j<patch.length;j++)patch[j][0][axis]=temp[j];
  }
}

// Wrap the canthi over a convex cornea. The tall arc of an upper lid
// flattens at the temple. The lower edge stays flatter near the tear
// duct. Continue the same displacement through the socket to the brow.
function dressEyes(raw,pts,eyeY,eyeZ,r,p,studio){
  for(const loop of skull.lid){
    const sign=Math.sign(pts[loop[0]][2]);
    const w0=Math.abs(pts[loop[18]][2]),w1=Math.abs(pts[loop[7]][2]);
    const tilt=r.tilt??.26;
    const scale=p.id==='sid'?1.121:studio?1.006:p.female?1.069:1.049;
    const circle=(p.female?1.04:1)*planes[p.id][0];
    const height=(studio?2.09:2.37)*circle*(1-.052*r.age);
    const delta=loop.map((i,j)=>{
      const v=pts[i],top=j>=7&&j<=18;
      const w=Math.abs(v[2]);
      const u=sat((w-w0)/(w1-w0));
      const arc=Math.max(0,4*u*(1-u));
      const x=(u-.5)*2;
      const corners=eyeY-.271+x*(.46+.73*tilt);
      const shape=height*(top?1.16*arc**.73*(1-.17*x):-.796*arc**.86*(1+.17*x));
      const y=mix(v[1],corners+shape,studio?.55:.622);
      return [y-v[1],(w-eyeZ)*(scale-1)];
    });
    orbit(raw,loop,4,(idx,j,k)=>{
      const v=pts[idx],s=[1,.93,.73,.43][k];
      const top=j>=7&&j<=18;
      v[1]+=delta[j][0]*s;
      v[2]+=sign*delta[j][1]*s;
      const dz=Math.abs(v[2])-10.45,dy=v[1]-eyeY;
      const globe=18.66+Math.sqrt(Math.max(.09,52.2-dz*dz-dy*dy));
      v[0]=mix(v[0],globe+[0,.28,.19,-.16][k],s*(studio?.45:.64));
      v[3]=[1,top?.83:.61,top?.42:.26,.095][k]*(eyeY-.984+.07*(Math.abs(v[2])-eyeZ)-v[1]);
      if(k===0)v[4]=v[5]=v[7]=0;
      v[14]=[top?.45:.68,top?.87:.94,.97,.94][k];
      if(!studio){
        // Eyelid skin folds towards the upper socket. The fold rides
        // behind the rim and narrows out at the corners of the eye.
        const hood=top?smooth((j-7)/4)*smooth((18-j)/3):0;
        const hooded=p.id==='riff'||p.id==='sid'||p.id==='ice';
        const cover=hood*(hooded?1:.67);
        v[0]+=cover*[0,.48,-.28,.11][k];
        v[14]*=1-cover*[.12,.16,.36,.14][k];
        v[8]*=1-cover*.74;
        if(top)v[9]=[1,.53,.141,0][k];
      }
      v[13]*=[.61,.48,.67,.81][k];
    });
  }
}

function blendSkin(shader,paint,anim,emotion,focus,iris,restGap,lipLine,lipTint,features,mime,accent,complexion,stubble,cheek){
  Object.assign(shader.uniforms,{
    expression:{value:anim},affect:{value:emotion},sight:{value:focus},mime:{value:mime},accent:{value:accent},
    irisTint:{value:iris},restGap:{value:restGap},lipLine:{value:lipLine},lipTint:{value:lipTint},portrait:paint.map,
    cell:paint.cell,coverage:paint.amount,features:{value:features},complexion:{value:complexion},stubble:{value:stubble},
    muzzle:{value:new T.Vector2(0,lipLine.y)},press:{value:0},cheekLift:cheek
  });
  const common=`
    uniform vec4 expression;
    uniform vec2 affect;
    uniform vec4 mime;
    uniform vec4 accent;
    uniform float restGap;
    varying vec4 sampleFace;
    varying vec3 optic;
    varying vec3 liveP;
    varying vec3 restP;
    varying vec4 jawBall;
    varying vec3 shift;`;
  shader.vertexShader=common+`
    uniform vec4 lipLine;
    uniform float cheekLift;
    attribute vec2 closeLip;
    attribute vec4 stroke;
    attribute vec4 move;
    attribute vec4 glaze;
  `+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    sampleFace=glaze;
    restP=position;
    optic=stroke.yzw;
    float side=clamp(position.z*.153,-1.,1.);
    float inner=clamp((11.66-abs(position.z))*.137,-1.,1.);
    float eye=expression.x+(1.-expression.x)*max(0.,mime.x*sign(position.z));
    float lift=expression.y+side*mime.y+inner*mime.z;
    if(accent.w>0.)lift=clamp(lift,-1.19,1.68);
    if(optic.z>.5)optic.y+=move.x*eye+move.y*lift;
    float smirk=affect.x+affect.y*clamp(position.z*.106,-1.,1.);
    float gape=expression.w;
    transformed.yz+=closeLip*expression.z;
    transformed.y+=move.x*eye+move.y*lift+move.z*smirk+move.w*gape;
    transformed.x+=.22*min(0.,move.w*gape)+.22*move.z*smirk+.045*move.y*lift;
    transformed.z+=stroke.x*smirk;
    // Lift the lower lid from the cheek. Roll the skin forward, and
    // keep the cornea and the lash on the same edge during a blink.
    if(cheekLift>.0){
      float arc=1.-smoothstep(2.,10.,abs(abs(position.z)-11.9));
      float front=smoothstep(12.,20.,position.x);
      float lower=smoothstep(19.,27.,position.y)*(1.-smoothstep(29.,33.5,position.y));
      float rise=cheekLift*arc*front*lower*(1.-.97*eye);
      transformed.y+=rise;
      transformed.x+=rise*.34;
      if(optic.z>.5)optic.y+=rise;
    }
    if(accent.x>.0){
      float purse=accent.x*smoothstep(9.,20.,position.x);
      purse*=1.-smoothstep(3.1,12.5,abs(position.y-lipLine.x));
      purse*=1.-smoothstep(.91,2.05,abs(position.z)/lipLine.y);
      transformed.x+=1.16*purse;
      transformed.z*=1.-.32*purse;
    }
    // A negative purse slides the closed jaw sideways. Move both lips
    // together at their live height so the closed seam stays sealed.
    if(accent.x<0.){
      float chin=smoothstep(12.,24.,position.x)*smoothstep(-11.,-2.,position.y);
      chin*=1.-smoothstep(lipLine.x-3.,lipLine.x+6.,transformed.y);
      transformed.z+=1.96*chin*accent.x;
    }
    liveP=transformed;
  `).replace('#include <project_vertex>',`
    #include <project_vertex>
    shift=mat3(modelViewMatrix)*(transformed-position);
    jawBall=vec4((modelViewMatrix*vec4(16.8,8.6-1.5*expression.w,0.,1.)).xyz,
      16.2*length(modelViewMatrix[0].xyz));
  `);
  shader.fragmentShader=common+`
    uniform vec4 lipLine;
    uniform vec4 features;
    uniform vec4 complexion;
    uniform float stubble;
    uniform vec2 muzzle;
    uniform float press;
    float falloff(vec2 q){return exp(-dot(q,q));}
    float grainAt(vec3 v){
      vec3 p=fract(floor(v)*vec3(.1031,.1030,.0973));
      p+=dot(p,p.yxz+33.33);
      return fract((p.x+p.y)*p.z);
    }
    uniform vec3 lipTint;
    uniform vec4 sight;
    uniform vec3 irisTint;
    uniform sampler2D portrait;
    uniform vec3 cell;
    uniform float coverage;
  `+shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',`
    #include <shadowmap_pars_fragment>
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      // Keep the shadow of hair and spectacles close to the skin.
      // A raised hand is further from the cheek. Only that more distant
      // shadow uses a wider penumbra, within the same 16 map reads.
      float closeShade(sampler2D map,vec2 uv,float z){
        float d=z-unpackRGBAToDepth(texture2D(map,uv));
        return smoothstep(.0,.00043,d)*(1.-smoothstep(.012,.041,d));
      }
      float farShade(sampler2D map,vec2 uv,float z){
        float d=z-unpackRGBAToDepth(texture2D(map,uv));
        return smoothstep(.012,.041,d);
      }
      float faceShadow(sampler2D map,vec2 size,float bias,vec4 pos){
        vec3 p=pos.xyz/pos.w;
        if(p.x<.0||p.y<.0||p.x>1.||p.y>1.||p.z>1.)return 1.;
        vec2 uv=p.xy,px=1./size;
        float z=p.z+bias;
        float close=closeShade(map,uv,z)+
          closeShade(map,uv+px*vec2( .94, .37),z)+
          closeShade(map,uv+px*vec2(-.37, .94),z)+
          closeShade(map,uv+px*vec2(-.94,-.37),z)+
          closeShade(map,uv+px*vec2( .37,-.94),z);
        float spread=farShade(map,uv+px*vec2( 1.24,  .77),z)+
          farShade(map,uv+px*vec2(-2.18,  .84),z)+
          farShade(map,uv+px*vec2( 1.19,-3.22),z)+
          farShade(map,uv+px*vec2( 1.39, 4.24),z)+
          farShade(map,uv+px*vec2(-4.48,-2.44),z)+
          farShade(map,uv+px*vec2( 6.09,-1.25),z)+
          farShade(map,uv+px*vec2(-4.12, 5.56),z)+
          farShade(map,uv+px*vec2(-1.12,-7.55),z)+
          farShade(map,uv+px*vec2( 6.81, 5.32),z)+
          farShade(map,uv+px*vec2(-9.21,  .71),z)+
          farShade(map,uv+px*vec2( 6.78,-7.52),z);
        return 1.-min(1.,.197*close+.046*spread);
      }
      // The jaw casts a broad penumbra on the throat. Use the distance
      // of the key light ray from the moving chin for the soft part,
      // retaining the real shadow map for the collar and contact.
      float skinShadow(sampler2D map,vec2 size,float bias,float radius,vec4 pos){
        if(optic.x>=0.&&abs(optic.z)<.5&&features.x<.5)return faceShadow(map,size,bias,pos);
        float light=getShadow(map,size,bias,radius,pos);
        if(optic.x>=0.||optic.z<-.5||optic.z>.5)return light;
        vec3 offset=jawBall.xyz+vViewPosition;
        vec3 ray=directionalLights[0].direction;
        float reach=max(0.,dot(offset,ray));
        float d=length(offset-reach*ray)-jawBall.w;
        float spread=3.13+.189*reach;
        float soft=smoothstep(-spread,spread,d);
        float weight=smoothstep(.0,.57,-optic.x)*(1.-smoothstep(1.,2.25,d/spread));
        return mix(light,soft,weight*.89);
      }
    #endif
  `).replace('#include <lights_fragment_begin>',`
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      #define getShadow skinShadow
    #endif
    #include <lights_fragment_begin>
    #undef getShadow
  `).replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 texpt=cell.xy+cell.z*clamp(sampleFace.xy,.006,.994);
    vec3 pigment=texture2D(portrait,texpt).rgb;
    vec3 ground=vColor.rgb;
    // Compress the deepest shadows baked into the portrait. Hold the
    // darkest ink at brow, nostril and lash, soften the cheeks.
    float paintWeight=clamp(sampleFace.z,0.,1.);
    vec2 plane=vec2(abs(restP.z),restP.y);
    float nose=falloff((plane-vec2(3.66,19.37))/vec2(4.73,2.95));
    float eye=smoothstep(24.,28.,plane.y)*(1.-smoothstep(38.,43.,plane.y));
    float smudge=1.-smoothstep(1.9,10.,abs(plane.y-lipLine.x+1.3));
    float mouthRegion=smudge*(1.-smoothstep(15.,23.,plane.x));
    float cheekBone=smoothstep(6.,16.,plane.x)*smoothstep(14.,21.,plane.y)*(1.-smoothstep(25.,31.,plane.y));
    float dark=1.-smoothstep(.03,.24,pigment.r);
    float definition=max(eye,max(smoothstep(.19,.737,nose),features.x*mouthRegion));
    float contrast=smoothstep(.041,.16,ground.r-pigment.r);
    float pigmentWeight=mix(.476+.157*contrast,.859+.129*dark,definition);
    pigmentWeight*=1.-.676*(1.-features.x)*mouthRegion;
    pigmentWeight*=1.-.271*cheekBone;
    // Keep the individual cheek colour, freckles and small creases
    // from the original studies. Painted lips stay off the moving jaw.
    float relief=(1.-features.x)*(1.-mouthRegion)*(1.-definition);
    pigmentWeight+=relief*(.189+.151*features.z+.098*cheekBone);
    pigmentWeight+=features.w*(.059+.024*cheekBone)*(1.-definition)*(1.-.93*mouthRegion);
    pigmentWeight=min(1.,pigmentWeight);
    vec3 clean=texture2D(portrait,texpt,1.61).rgb;
    pigment=mix(pigment,clean,.753-.53*definition-.184*features.w*(1.-definition)-.41*relief);
    // Preserve the texture of the original study in the middle values.
    // Stay clear of the moving eye, painted lips and hairline.
    pigment+=clamp(pigment-clean,-.09,.09)*(.52*relief*paintWeight);
    // Keep the broad planes of the cheek warm. Avoid baking the red
    // bounce or specular hotspot from the painted study into the skin.
    float baseRed=ground.r+.006;
    vec2 hue=ground.gb/baseRed;
    float protection=(1.-definition)*smoothstep(13.,20.,plane.y);
    pigment.gb=mix(pigment.gb,hue*pigment.r,(.42-.34*relief)*protection);
    #ifdef SID_PORTRAIT
      // The illustration has a strong amber rim and a dark floor.
      // Take the small drawn creases, leaving both lights to the arena.
      float lightness=dot(pigment,vec3(.39,.49,.12));
      float reliefLuma=clamp(.93*lightness-.119,-.24,.23);
      float returnLight=smoothstep(.19,.48,pigment.g);
      pigment=ground*(1.+reliefLuma*(1.-returnLight))+
        clamp(pigment-ground,vec3(-.031),vec3(.031))*.19;
      paintWeight*=1.-smoothstep(.25,.69,pigment.g);
    #endif
    diffuseColor.rgb=mix(ground,pigment,coverage*paintWeight*pigmentWeight);
    // Drive the lip border from the moving jaw and its corners.
    float studio=features.x;
    float age=features.z;
    float w=abs(liveP.z)/(lipLine.y*(1.-.32*max(0.,accent.x)));
    float shut=expression.x+(1.-expression.x)*max(0.,mime.x*sign(restP.z));
    float rest=smoothstep(.12,.93,expression.z)*(1.-smoothstep(.03,.39,expression.w));
    float shine=.0,vermilion=.0;
    // On the Tour the colour follows the actual lip loops. The skin
    // between the mouth and the nostrils retains its own undertone.
    if(studio<.5 && optic.z>-.5 && optic.z<.5 && restP.y<24.){
      float band=abs(optic.y);
      float line=smoothstep(.894,.997,band);
      vermilion=smoothstep(.02,.391,band);
      float lower=1.-step(.0,optic.y);
      float lip=smoothstep(.104,.427,band)*(1.-smoothstep(.9,1.22,w));
      float light=1.-smoothstep(.41,.92,band);
      float corner=smoothstep(.73,1.,w);
      vec3 natural=vColor.rgb*vec3(.81,.406,.483);
      vec3 colour=mix(lipTint,natural,.26-.085*lipLine.w+.13*rest);
      // The upper lip turns away from the key. A soft roll on the lower
      // edge picks up a fine line of reflected light.
      float roll=exp(-54.*(band-.56)*(band-.56));
      float shade=(.86+.31*lower+.15*light-.24*corner)*(.83+.26*roll);
      colour*=shade;
      colour=mix(colour,vec3(.031,.005,.008),line*(.78-.29*rest));
      colour*=1.+.036*sin(5.74*restP.z+2.23*band)*lower;
      float lowerFold=(1.-smoothstep(.015,.17,abs(band-.119)))*lower;
      float crease=smoothstep(.73,.99,w)*(1.-smoothstep(1.,1.27,w));
      diffuseColor.rgb*=1.-.142*lowerFold-.53*crease*smoothstep(.007,.42,band);
      diffuseColor.rgb=mix(diffuseColor.rgb,colour,max(lip,line));
      shine=(1.-smoothstep(.012,.107,abs(band-.593)))*lower*lip*(1.-smoothstep(.23,.67,w));
      shine*=.74+.49*cos(2.41*restP.z);
    }
    // The fitted aperture carries the cornea. Project a circular iris
    // into a shallow ellipse when it turns, and shadow its top edge
    // independently of the pupil so it travels under the lid.
    vec2 gazePoint=vec2(0.);
    float socket=1.;
    float wet=clamp(optic.x,0.,1.);
    float tooth=grainAt(3.9*restP);
    float footprint=length(fwidth(restP));
    float detail=1.-smoothstep(.25,.89,footprint);
    if(optic.z>.5){
      vec2 target=sight.xy*mix(vec2(2.49,2.25),vec2(2.85,1.98),studio);
      target.x=clamp(target.x,-2.48,2.48)-sign(restP.z)*mix(.089,-.063,studio);
      target.y=clamp(target.y,-1.19,1.36)+mix(.117,.193,studio);
      target.x+=sign(restP.z)*studio*features.y*.259*smoothstep(.15,1.3,-target.y);
      // At full draw the lid rests against the upper iris. Keep the
      // pupil readable through the narrowing opening as the chin dips.
      target.y-=(1.-studio)*(.187+.61*shut);
      #ifdef SID_PORTRAIT
        target.x+=sign(restP.z)*.25;
        target.y+=.204+.207*shut;
      #endif
      target+=sign(restP.z)*sight.zw;
      gazePoint=optic.xy-target;
      gazePoint.x*=1.+.012*target.x*target.x;
      float d=length(gazePoint)*mix(.791-.029*lipLine.w,.754,studio);
      #ifdef SID_PORTRAIT
        d*=1.09;
      #endif
      float aa=clamp(.49*fwidth(d),.019,.38);
      float theta=atan(gazePoint.y,gazePoint.x);
      float spokes=sin(theta*32.+.52*cos(theta*25.))+cos(theta*53.+sin(d*8.));
      float lower=1.-smoothstep(-1.7,.94,gazePoint.y);
      vec3 tint=irisTint*mix(vec3(1.),mix(vec3(.76,.63,.43),vec3(.43,.49,.62),features.y),studio);
      vec3 iris;
      if(studio<.5){
        float pupil=1.-smoothstep(1.014-aa,1.106+aa,d-.074*mime.w);
        float rim=1.-smoothstep(1.59,2.093,d);
        float gold=falloff(vec2((d-1.29)*4.43,0.));
        float rays=spokes*detail*(1.-smoothstep(.054,.174,aa));
        vec3 colour=tint*(.46+1.51*lower+.16*rays);
        colour+=vec3(.055,.029,.015)*(.59+.63*lower+.13*rays)*gold;
        colour+=vec3(.103,.084,.049)*falloff((gazePoint-vec2(-.82,-1.63))/vec2(1.26,.76));
        iris=mix(vec3(.009,.006,.012),colour,rim);
        iris=mix(iris,vec3(.003,.002,.004),pupil);
      }else{
        float limbus=1.-smoothstep(1.56,2.057,d);
        vec3 hue=tint*(.39+.165*spokes*detail+1.65*lower);
        hue+=vec3(.074,.041,.012)*falloff(vec2(4.6*(d-1.28),0.));
        hue+=vec3(.25,.153,.078)*falloff((gazePoint-vec2(-.48,-1.89))/vec2(1.69,.65));
        iris=mix(vec3(.007,.008,.01),hue,limbus);
        iris=mix(vec3(.003,.001,.002),iris,smoothstep(1.029+.14*mime.w-aa,1.114+.14*mime.w+aa,d));
      }
      float f=sampleFace.x;
      float hood=smoothstep(-.31,1.81,sampleFace.y);
      socket=(1.-.51*f*f*f)*(1.-.61*hood)*(1.-.43*shut);
      float fold=smoothstep(.75,1.,f)*smoothstep(.0,.4,sampleFace.y);
      socket*=1.-.54*fold;
      float duct=abs(optic.x)/5.1;
      vec3 white=mix(vec3(.681,.625,.612),vec3(.427,.293,.252),smoothstep(.53,1.03,duct));
      white*=.758+.091*studio+.038*tooth*detail-.177*hood;
      float corner=smoothstep(3.79,5.11,-sign(restP.z)*optic.x);
      white=mix(white,vec3(.37,.128,.121),corner*.81);
      diffuseColor.rgb=mix(iris,white,smoothstep(2.11-aa,2.24+aa,d))*socket;
    }else{
      diffuseColor.rgb*=sampleFace.w;
      if(optic.z>-.5){
        vec3 skin=vColor.rgb;
        vec2 q=vec2(abs(restP.z),restP.y);
        float cheek=falloff((q-vec2(15.,23.))/vec2(9.,5.3))*smoothstep(10.,23.,restP.x);
        float lowerLid=falloff((q-vec2(11.5,29.))/vec2(7.,1.3))*smoothstep(15.,23.,restP.x);
        // As a lid shuts, replace the stretched outer lash pigment by
        // the flesh crease. Leave a damp lip along the lower eyelid.
        float blink=smoothstep(.13,.94,shut);
        float edge=(abs(liveP.z)-11.45)/5.64;
        float dh=liveP.y-30.32-.42*edge;
        float edgeY=dh/max(.73,4.1-3.24*edge*edge);
        float lid=smoothstep(-.16,.21,dh)*(1.-smoothstep(.61,1.01,edgeY));
        lid*=smoothstep(15.,22.,restP.x)*(1.-smoothstep(.75,1.,abs(edge)));
        float eyeBand=smoothstep(22.,25.,q.y);
        float hide=max(lid,smoothstep(.0,.43,optic.y)*eyeBand);
        // The lower rim of a painted eye carries some of the sclera.
        // As the lids meet it falls under the lash, in warm shadow.
        float edgeHeight=dh+lipLine.w*1.09;
        float margin=smoothstep(-2.03,-.89,edgeHeight)*(1.-smoothstep(-.11,.13,edgeHeight));
        margin*=smoothstep(14.,22.,restP.x)*(1.-smoothstep(.69,1.06,abs(edge)));
        float lowerEdge=(1.-studio)*eyeBand*max(.94*margin,smoothstep(.09,.61,-optic.y));
        hide=max(hide,lowerEdge);
        vec3 lidTint=skin*vec3(.834,.68,.71)*(.56+.35*sin(clamp(edgeY,.0,1.)*3.2));
        diffuseColor.rgb=mix(diffuseColor.rgb,lidTint,hide*blink*.98);
        // A narrow fold sits a little way above the lashes. Its two
        // edges travel together even when only one eye is closing.
        float pleat=1.-smoothstep(.034,.133,abs(optic.y-.247));
        float hood=eyeBand*(1.-studio)*(1.-smoothstep(.62,1.,abs(edge)));
        diffuseColor.rgb*=1.-pleat*hood*(.38-.22*blink)*(.66+.34*detail);
        wet+=.25*lowerLid+.31*max(.0,-optic.y)*max(studio,eyeBand);
        wet*=1.-.95*lowerEdge*blink;
        float pore=grainAt(restP*1.7);
        // The grain on the chest stays in shoulder space during a turn.
        if(optic.x<0.){
          tooth=mix(tooth,grainAt(vec3(sampleFace.xy*5.31,.41)),-optic.x);
          pore=mix(pore,grainAt(vec3(sampleFace.xy*2.68,3.4)),-optic.x);
        }
        float fine=(.033*(tooth-.5)+.024*(pore-.5))*detail*(1.+1.31*(1.-studio));
        vec3 blush=vec3(1.015,.974,.983);
        diffuseColor.rgb*=mix(vec3(1.),blush,.76*cheek);
        if(studio<.5){
          // The cheek swells as the corners turn. Keep the crease and
          // the short lines at each temple attached to its upper edge.
          float front=smoothstep(9.,19.,restP.x);
          float smile=clamp(.84*affect.x+.24*expression.w,.0,1.);
          float offset=q.y-lipLine.x;
          float t=clamp((offset+1.4)/8.5,.0,1.);
          float ridge=mix(lipLine.y+2.2,6.2,t)+1.78*sin(3.14*t);
          float fold=falloff(vec2((q.x-ridge)/.91,(offset-2.11)/5.1));
          float lift=falloff(vec2((q.x-ridge-1.72)/1.88,(offset-2.7)/4.73));
          vec2 outer=q-vec2(16.92,30.12);
          float line=sin(3.57*outer.y-.46*outer.x+.31*outer.x*outer.y);
          float crinkle=falloff(outer/vec2(5.24,2.76));
          float flush=falloff((q-vec2(14.35,22.))/vec2(12.73,7.47));
          float tone=front*max(max(features.w,.68*complexion.x),.31+.59*age);
          // The underside of a round chin turns back towards the jaw.
          // Carry its narrow shadow with the jaw as the mouth opens.
          if(complexion.x>.0){
            vec2 chin=(q-vec2(0.,1.32))/vec2(10.43,6.51);
            float turn=length(chin);
            float underside=smoothstep(20.,26.,restP.x)*(1.-smoothstep(-2.19,3.11,q.y));
            float groove=falloff(vec2((turn-1.)/.162,0.));
            float roll=falloff(vec2((turn-.726)/.192,0.));
            diffuseColor.rgb*=1.+complexion.x*underside*(.091*roll-.454*groove);
          }
          // Keep the small beauty spot on the same texel as Sal's
          // painted study, including at the walk-on camera distance.
          if(complexion.w>.5){
            float mark=falloff((sampleFace.xy-vec2(.2687,.3916))/.0072);
            diffuseColor.rgb*=1.-.86*mark;
          }
          float bulb=falloff((q-vec2(2.,21.7))/vec2(5.7,3.91))*smoothstep(27.,32.,restP.x);
          diffuseColor.gb*=1.-vec2(.34,.238)*complexion.y*bulb;
          diffuseColor.rgb*=1.+tone*(.21+1.16*smile)*(.17*lift-.61*fold);
          diffuseColor.rgb*=1.+tone*crinkle*(.47+smile+shut)*(.114*line*detail-.08);
          diffuseColor.rgb*=mix(vec3(1.),vec3(1.006,.964,.969),tone*flush);
          wet+=.18*flush*tone;
          if(age>.35){
            // A soft lower lid with a fine crease at its turning edge.
            float mature=smoothstep(.35,1.,age)*front;
            vec2 socket=q-vec2(11.6,26.2);
            float lid=socket.y-.074*socket.x-.051*socket.x*socket.x;
            float seam=falloff(vec2(socket.x/6.24,lid/.48));
            float swell=falloff(vec2(socket.x/5.9,(lid+.84)/.68));
            // One lifted fold above the arch, a shorter return above it.
            // The two skin folds fan out independently with the brow.
            float arch=1.-exp(-.025*q.x*q.x);
            float pull=expression.y+mime.y*sign(restP.z);
            float height=q.y-44.23-arch*(1.86+.69*pull)+.013*q.x*q.x-.17*sin(.71*restP.z);
            float high=height-2.97-.69*sin(.27*restP.z-2.);
            #ifdef SID_PORTRAIT
              height-=1.18+.87*arch;
              high-=1.76+.69*arch;
            #endif
            float foldWidth=clamp(.43+.17*pull,.36,.67);
            float line=falloff(vec2(q.x/15.2,height/foldWidth));
            float crest=falloff(vec2(q.x/13.8,(height+.59)/.43));
            float fineLine=falloff(vec2(q.x/10.1,high/.43));
            float ridgeLight=.117*crest-.341*line-.21*fineLine;
            float pressure=clamp(.91+.32*pull,.46,1.22);
            #ifdef SID_PORTRAIT
              pressure*=1.74;
            #endif
            diffuseColor.rgb*=1.+mature*ridgeLight*pressure*(.34+.66*detail);
            #ifdef JAW_STUDY
              if(age>.62){
                // Furrows fan out as the cheek rises and fall away
                // before the temple. A soft half-tone borders each line.
                float tail=outer.y-.11*outer.x;
                float fan=3.91*tail/(1.+.21*max(0.,outer.x));
                float edge=falloff(vec2((outer.x-2.91)/3.57,(tail+.32)/3.04));
                float furrow=sin(fan)+.19*sin(2.*fan);
                float valley=falloff(vec2((q.x-ridge)/.51,(offset-2.1)/6.8));
                float trough=falloff(vec2(socket.x/6.27,(lid+2.63)/.62));
                float lines=edge*furrow*(.21+.16*smile+.14*shut);
                diffuseColor.rgb*=1.+mature*(lines-.43*valley-.21*trough)*(.42+.58*detail);
              }
            #endif
            diffuseColor.rgb*=1.+mature*(.067*swell-.31*seam)*(.57+.43*detail);
          }
        }
        #ifdef JAW_STUDY
          // Short growth stays attached to the skin as the lower lip
          // rolls back. The undertone survives beyond the grain's range.
          float jawEdge=4.6+.026*q.x*q.x;
          float beard=(1.-smoothstep(jawEdge-4.,jawEdge+5.,q.y))*smoothstep(10.,22.,restP.x)*smoothstep(-15.,-8.,q.y);
          float moustache=falloff((q-vec2(5.7,15.6))/vec2(6.1,2.3))*smoothstep(23.,28.,restP.x);
          vec2 roots=vec2((restP.z+sign(restP.z)*(31.-restP.x)*.39)*1.83,restP.y*1.38);
          roots+=vec2(sin(roots.y*.97),sin(roots.x*1.7))*.28;
          vec2 offset=fract(sin(vec2(dot(floor(roots),vec2(12.53,37.03)),dot(floor(roots),vec2(52.17,2.89))))*1153.);
          float salt=grainAt(vec3(roots,.52));
          float bristle=falloff((fract(roots)-.24-.52*offset)*vec2(3.82,3.06));
          float rootsOnly=(1.-vermilion)*smoothstep(-.92,-.02,optic.x);
          float shade=max(beard,.91*moustache)*stubble*rootsOnly;
          #ifdef SID_PORTRAIT
            // A short copper fade connects the bare patch under the
            // lower lip to the combed beard. It rolls with the jaw.
            float beardLine=6.4-1.37*smoothstep(.5,5.,q.x)+7.1*smoothstep(5.,13.,q.x);
            float fade=1.-smoothstep(beardLine-.53,beardLine+1.79,q.y+.53*(salt-.53));
            // Continue the roots round the jaw so a profile shows a
            // gradual temple fade under the ends of the copper locks.
            float growth=smoothstep(1.,7.,restP.x)*(1.-smoothstep(11.,23.,restP.x));
            float top=32.4-.61*max(0.,restP.x-5.)-1.1*(salt-.5);
            float sideburn=growth*smoothstep(5.7,12.7,q.y)*(1.-smoothstep(top-1.,top+1.,q.y));
            shade=.73*max(sideburn,fade*smoothstep(8.,23.,restP.x))*rootsOnly;
            diffuseColor.rgb*=mix(vec3(1.),vec3(.82,.53,.28)-vec3(.72,.51,.24)*bristle*salt*detail,shade);
          #else
            diffuseColor.rgb*=mix(vec3(1.),vec3(.761,.806,.84)-vec3(.88,.79,.71)*bristle*salt*detail,shade);
          #endif
          wet*=1.-.76*shade;
          float grin=clamp(affect.x+.13*affect.y*restP.z,0.,1.);
          float ridge=lipLine.y+1.75-.18*(q.y-lipLine.x);
          float fold=falloff(vec2((q.x-ridge)/.68,(q.y-lipLine.x-1.49)/3.76));
          float apple=falloff(vec2((q.x-ridge-1.36)/1.72,(q.y-lipLine.x-3.3)/4.81));
          diffuseColor.rgb*=1.+grin*(.19*apple-.69*fold)*smoothstep(18.,25.,restP.x);
        #endif
        diffuseColor.rgb*=1.+fine;
        if(accent.w>0.){
          float side=sign(restP.z);
          float brow=expression.y+side*mime.y;
          float bridge=falloff((q-vec2(3.4,38.3))/vec2(3.1,4.4))*smoothstep(15.,23.,restP.x);
          float worry=clamp(-mime.z-.37*brow,.0,1.08);
          float lines=sin(3.04*q.x+.81*sin(q.y*.71));
          diffuseColor.rgb*=1.+bridge*worry*(.064*lines-.079);
          float crease=falloff((q-vec2(17.19,30.2))/vec2(3.42,2.65))*smoothstep(13.,23.,restP.x);
          float crinkle=sin(q.y*3.41+.26*q.x*q.y-.64*q.x);
          diffuseColor.rgb*=1.+crease*shut*(.126*crinkle-.049);
          float flush=accent.y*(.77+.31*abs(accent.z));
          diffuseColor.rgb*=mix(vec3(1.),vec3(1.022,.964,.969),cheek*flush);
          diffuseColor.rgb*=1.-.14*lowerLid*max(shut,0.);
        }
        if(lipLine.z>.0){
          // Individual pigment, anchored to the skin's rest frame.
          vec2 freckles=restP.zy*1.14+vec2(sin(3.*restP.x),cos(1.12*restP.z))*.076;
          float dots=grainAt(vec3(freckles,.37));
          float spot=falloff(mix(2.88,3.8,studio)*(fract(freckles)-.5));
          float freckle=smoothstep(.814,.961,dots)*mix(.37+.63*detail,detail,studio)*cheek*spot;
          diffuseColor.rgb*=1.-lipLine.z*freckle;
        }
        if(studio>.5){
          float front=smoothstep(13.,23.,restP.x);
          float jowl=falloff((q-vec2(17.,13.5))/vec2(10.,9.7))*front;
          float t=clamp((q.y-10.)*.1,0.,1.);
          float line=12.6-3.9*t+1.51*sin(t*3.16);
          float dimple=falloff(vec2((q.x-line)/.64,(q.y-14.5)/5.15))*front;
          float border=max(.0,-optic.y)*(1.-smoothstep(16.,22.,q.y));
          diffuseColor.rgb*=mix(vec3(1.),vec3(.94,.54,.61),border);
          wet+=.37*border;
          float fold=falloff(vec2((q.x-line-.94)/1.14,(q.y-14.7)/4.11))*front;
          diffuseColor.rgb*=1.-.101*jowl-.096*dimple+.047*fold;
          vec2 corner=q-vec2(17.,30.2);
          float mark=sin(3.21*corner.y+.24*corner.x*corner.y+sin(corner.x*1.4)*.23-.74*corner.x);
          float creases=falloff(corner/vec2(4.3,2.46))*front;
          diffuseColor.rgb*=1.+detail*(.055+.089*age)*mark*creases;
          // The short waves at the temple, fine forehead creases
          // and the shadow of the fringe occupy the skin's rest frame.
          float fringe=mix(47.6+.47*cos(q.x*.43),50.1+.71*sin(q.x*.24),features.y);
          float hairLine=smoothstep(fringe-6.4,fringe+.71,q.y);
          float temple=smoothstep(18.6,26.,q.x)*smoothstep(28.,39.,q.y);
          float recess=front*max(hairLine,.81*temple);
          float wave=q.y+.014*(q.x-8.)*(q.x-8.)+.26*sin(.49*restP.z);
          float furrow=falloff((q-vec2(6.,43.9))/vec2(9.7,3.7))*front;
          float lineMark=sin(2.43*wave+.43*sin(q.x*.94)+.81*expression.y);
          diffuseColor.rgb*=1.-.47*recess+lineMark*furrow*detail*(.016+.039*age);
          diffuseColor.rgb*=mix(vec3(.82,.94,1.016),vec3(.81,1.01,1.09),features.y);
          wet*=1.-.7*recess;
        }
      }
    }
  `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    if(optic.z>-.5 && optic.z<.5)roughnessFactor=clamp(.724-.219*wet+.128*detail*(tooth-.5),.424,.79);
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    // Retain smooth shading on a moving jaw. The change in triangle
    // normal follows both the expression and the speech deformation.
    vec3 here=-vViewPosition;
    vec3 then=here-shift;
    vec3 oldFace=cross(dFdx(then),dFdy(then));
    vec3 pu=dFdx(here),pv=dFdy(here);
    vec3 newFace=cross(pu,pv);
    // The change in normal per unit of skin catches a rounded cheek
    // and softens its light inside the smile. Measure before applying
    // the motion correction below to keep all derivatives first-order.
    float curve=clamp(1.72*(dot(pu,dFdx(normal))+dot(pv,dFdy(normal)))/max(.001,dot(pu,pu)+dot(pv,pv)),-1.,1.);
    oldFace*=inversesqrt(max(dot(oldFace,oldFace),1.e-13));
    newFace*=inversesqrt(max(dot(newFace,newFace),1.e-13));
    float moving=smoothstep(.0,.79,length(shift));
    normal=normalize(normal+clamp(newFace-oldFace,-.32,.32)*moving*.67);
  `).replace('#include <opaque_fragment>',`
    vec3 viewDir=normalize(vViewPosition);
    float facing=clamp(dot(normal,viewDir),0.,1.);
    float rim=pow(1.-facing,3.);
    if(optic.z>.5){
      // Primary catchlight and its softer companion from the
      // studio's warm key and the high, cool window on the right.
      vec2 shinePt=studio<.5?
        gazePoint-vec2(.95,.52)+sight.xy*vec2(.24,.29)+vec2(.0,.41*shut):
        gazePoint-vec2(.71,.68)+.25*sight.xy;
      float aa=clamp(.41*length(fwidth(shinePt)),.031,.32);
      float light;
      float gleam=1.-smoothstep(.12-aa,.235+aa,length(gazePoint+vec2(1.26,1.31)));
      float glaze=pow(max(.0,dot(normal,normalize(vec3(-.31,.46,1.)))),18.);
      if(studio<.5){
        float key=length(shinePt*vec2(.81,1.17));
        light=.89*(1.-smoothstep(.134-aa,.417+aa,key));
        light+=.29*(1.-smoothstep(.093-aa,.196+aa,length(shinePt-vec2(-.81,.09))));
        light+=.023*(1.-smoothstep(.19,.91,key));
        gleam*=.61;
      }else{
        light=1.-smoothstep(.306-aa,.51+aa,length(shinePt*vec2(.91,1.11)));
        light+=.63*(1.-smoothstep(.089-aa,.186+aa,length(shinePt-vec2(-.79,.174))));
      }
      light*=1.-smoothstep(.57,.89,shut);
      vec3 cornea=vec3(.008,.014,.019)*glaze;
      outgoingLight=diffuseColor.rgb+sqrt(socket)*(cornea+vec3(2.46,2.13,1.8)*light+vec3(.13,.24,.31)*gleam);
    }else if(optic.z< -1.5){
      // Upper incisors stay in the maxilla as the jaw drops. A narrow
      // meniscus at the lip and warm occlusion at the corners keep the
      // enamel and tongue behind the moving contour at every vowel.
      float u=abs(restP.z-muzzle.x)/muzzle.y;
      float k=optic.y;
      float edge=1.-smoothstep(mix(.532,.419,studio),mix(.925,.877,studio),u);
      float phase=fract(3.06*u+1.17*u*u);
      float valley=abs(phase-.5)*2.;
      float ridge=1.-smoothstep(.65,.999,valley);
      float gap=1.-.43*valley*valley;
      #ifdef JAW_STUDY
        gap-=.47*smoothstep(.76,1.,valley);
      #endif
      float depth=mix(.706-.385*expression.w-.111*restGap,.466-.228*expression.w,studio);
      depth-=.124*complexion.z*expression.w;
      depth+=.067*(1.-studio)*smoothstep(.09,.82,affect.x);
      depth*=mix(1.,1.-.948*expression.z,studio);
      depth=depth*(1.-.18*smoothstep(.31,.79,u))-.029*pow(valley,2.9)+.004*ridge-.022*smoothstep(.26,.34,u);
      depth-=.038*u*u+.011*sin(1.17*restP.z);
      float aa=clamp(.63*fwidth(k),.011,.11);
      float gum=1.-smoothstep(depth-aa,depth+aa,k);
      float shine=.159+.667*smoothstep(.0,.179,k);
      float shade=mix(.61,1.,gap)*(.146+.854*edge);
      vec3 tooth=vec3(.669,.561,.455)*shine*shade*(.797+.203*ridge);
      if(studio<.5){
        float edgeLight=smoothstep(.16,.61,k+.26*expression.w);
        tooth*=vec3(1.15,1.04,.93)*(.81+.35*edgeLight+.12*ridge-.127*u);
      }
      float red=falloff(vec2(u*1.72,(k-.923)*3.93));
      float tongue=red*smoothstep(.57,.767,k+.06*edge+.101*complexion.z*expression.w);
      float fold=1.-smoothstep(.015,.127,u);
      float sideWall=smoothstep(.21,.82,u);
      float moist=1.-smoothstep(.0,.105,min(k,1.-k));
      vec3 throat=vec3(.024,.003,.003)*(.73+.48*sideWall+.94*moist);
      vec3 rose=vec3(.181,.028,.036)*(.93-.29*fold);
      rose*=1.+(1.-studio)*(.77+.29*k);
      vec3 mouth=mix(throat,rose,tongue*(1.-.34*expression.z));
      mouth+=vec3(.039,.006,.004)*moist*smoothstep(.36,.94,k);
      mouth+=vec3(.174,.072,.051)*(1.-studio)*tongue*falloff(vec2((u-.219)*4.18,(k-.849)*17.));
      // A closed-mouth smile on a Tour portrait leaves a tiny seam.
      // Shadow the enamel as that slit narrows, including during speech.
      float aperture=restGap*(1.-expression.z)+.68*expression.w;
      float visible=studio>.5?smoothstep(.06,.25,expression.w)*(1.-press):
        (1.-rest)*smoothstep(.065,.25,aperture);
      visible*=1.-smoothstep(.51,.97,expression.z)*studio;
      outgoingLight=mix(mouth,tooth,gum*edge*visible*(1.-smoothstep(.22,.78,accent.x)));
      outgoingLight*=.67+.33*smoothstep(.0,.096,min(k,1.-k));
    }else if(optic.z< -1.1){
      float strand=1.-abs(2.*optic.y-1.);
      outgoingLight=totalDiffuse*.48+diffuseColor.rgb*(.41+.18*strand)+totalSpecular*.34;
      if(optic.z< -1.31){
        // Ridged eyebrows have a common root, then break into finer
        // warm hairs at the crest and the outer end of each arch.
        float angle=optic.x*151.-optic.y*(8.4+13.7*optic.x)+1.96*sin(optic.y*4.+optic.x*23.);
        float hairs=(sin(angle)+.71*cos(2.63*angle+.67*sin(angle)))*detail;
        float tips=smoothstep(.41,.99,abs(optic.y*2.-1.));
        vec3 tuft=diffuseColor.rgb*(.64+.29*strand+.21*hairs)+.56*totalDiffuse;
        outgoingLight=tuft+vec3(.13,.071,.041)*tips*(.68+.35*hairs);
      }
    }else if(optic.z<-.5 && optic.x<-.5){
      float water=1.-smoothstep(.0,.24,abs(optic.y-.43));
      outgoingLight=mix(totalDiffuse,diffuseColor.rgb*.52,.57);
      outgoingLight+=vec3(.151,.081,.057)*water;
      outgoingLight*=1.-.59*(1.-studio)*smoothstep(.31,.97,shut);
    }else if(optic.z<-.5){
      // The dark upper rim sits in the shade of the lid. Keep
      // Faye’s turquoise liner, even under a grazing white light.
      outgoingLight=.48*totalDiffuse+.48*diffuseColor.rgb+.076*totalSpecular;
    }else if(optic.z>-.5){
      // Apply soft, red-biased bounce in the shade. Keep the white
      // reflection separate from the diffuse wash on the cheek.
      vec3 ink=diffuseColor.rgb;
      vec3 key=totalDiffuse/(vec3(.96)+.324*totalDiffuse);
      float shade=1.-smoothstep(.0,.35,totalDiffuse.r);
      float warm=clamp(.4-.59*normal.y,0.,1.);
      vec3 bounce=ink*(vec3(.159,.181,.214)+shade*vec3(.126,.136,.142));
      float direction=dot(normal,vec3(-.51,.47,.72));
      float exposure=.69+.39*smoothstep(-.04,.8,direction);
      vec3 colour=key*mix(.922,exposure,studio)+bounce*(.75+.41*warm);
      float turn=smoothstep(-.29,.736,direction);
      colour*=mix(vec3(.846,.746,.753),vec3(1.081,1.002,.957),turn);
      // The short scan loops meet much longer rows at the collar.
      // Keep curvature accents on the face. On the throat they trace
      // the change in spacing as a hard line across otherwise smooth skin.
      float throat=smoothstep(.0,1.,-optic.x);
      curve*=1.-throat*(1.-studio);
      float planeScale=.179+.113*wet;
      colour*=1.+planeScale*curve;
      float cheekRoll=smoothstep(.12,.81,cheekBone)*smoothstep(12.,22.,restP.x);
      // Light the broad planes as if with two studio cards. Keep the
      // reflected wash on the neck, and leave the underlying skin,
      // stubble and temple marks visible through both highlights.
      float portrait=(1.-throat)*smoothstep(-3.,17.,restP.x);
      portrait*=smoothstep(-1.,8.,restP.y);
      float lit=smoothstep(.081,.733,direction);
      float rollLight=portrait*(.18+.82*smoothstep(-.51,.43,normal.y));
      colour*=mix(vec3(1.),mix(vec3(.817,.796,.829),vec3(1.096,1.057,1.026),lit),portrait);
      float blush=cheekRoll*(1.-smoothstep(.01,.399,normal.y));
      colour*=1.-blush*vec3(.041,.081,.071);
      float side=1.-smoothstep(.012,.84,sampleFace.z);
      vec3 fill=ink*vec3(.57,.51,.55)*(.86+.31*normal.y);
      colour=mix(colour,fill,side*(.19+.12*shade)*(1.-.91*rim));
      colour*=1.+(.044*(tooth-.5)*detail)*side;
      float muzzleShade=smoothstep(10.,21.,restP.x)*(1.-smoothstep(17.,25.,restP.y));
      float corner=falloff(vec2((w-1.)*5.,(liveP.y-lipLine.x-2.73*affect.x)/2.31));
      float contour=muzzleShade*max(vermilion,corner);
      colour=mix(colour,ink,contour*.37);
      colour+=vec3(.036,.013,.007)*rim*(1.-contour);
      // Negative oil weights mark the neck loops. Return some
      // diffuse warmth under the chin without filling the collar.
      vec3 returnLight=ink*vec3(.91,.765,.691)*(.614+.439*turn);
      float underJaw=smoothstep(2.,23.,sampleFace.x);
      // Reflected light falls away smoothly as the moving jaw
      // approaches the throat. Use the same jaw as the soft key.
      float shelter=1.-smoothstep(.96,1.74,length(jawBall.xyz+vViewPosition)/jawBall.w);
      colour=mix(colour,returnLight*(1.-.21*underJaw),.602*throat);
      colour*=1.-vec3(.274,.31,.315)*throat*shelter;
      float wrap=smoothstep(.47,.96,1.-facing);
      vec3 sky=mix(vec3(.23,.084,.026),vec3(.024,.072,.102),smoothstep(-.13,.42,normal.x));
      colour+=sky*wrap*max(0.,.41+.54*normal.y)*(.094+.906*side)*(1.-contour);
      float middle=(1.-.83*side)*smoothstep(12.,22.,restP.x);
      // Keep light from the cyan window on the silhouette, with a
      // warmer indirect fill between the bridge and each eye.
      vec2 cap=colour.rr*mix(vec2(.667,.531),vec2(.507,.402),side)+vec2(.017,.016);
      // Across the round of the head the cyan backlight can otherwise
      // push warm skin through green. Keep the cool outer silhouette.
      float preserve=max(middle,side*(.964-.731*rim));
      if(features.w>0.){
        float tint=features.w*(1.-.71*rim);
        colour.gb*=1.-vec2(.148,.11)*tint*smoothstep(.38,.94,side);
        cap=mix(cap,min(cap,colour.rr*vec2(.507,.389)+vec2(.012,.011)),tint);
      }
      colour.gb=mix(colour.gb,min(colour.gb,cap),preserve);
      float gloss=(.27+.391*wet+.16*detail*(tooth-.5))*(1.-.42*portrait*(1.-studio));
      vec3 spark=totalSpecular*gloss*(1.-.77*vermilion);
      spark=mix(spark,min(spark,vec3(1.,.92,.85)*(spark.r+.02)),preserve);
      // Keep the cool rim off the inward fold beneath the chin.
      float fold=(1.-studio)*smoothstep(.0,4.,-restP.y)*smoothstep(.03,.4,-curve);
      spark*=1.-.974*fold;
      colour+=spark/(vec3(1.)+.43*spark);
      // Avoid bright rim fragments near a moving seam.
      colour=mix(colour,min(colour,ink*.931+vec3(.012,.004,.003)),contour);
      float catchLight=max(.0,dot(normal,normalize(vec3(-.33,.41,.88))));
      colour*=mix(1.,.784+.247*smoothstep(-.02,.87,direction),max(features.w,(1.-studio)*(.71+.27*age)));
      // The face and the chest share one broad key. Keep the tighter
      // reflection on the oiliest parts of the bridge and brow only.
      float high=smoothstep(23.,39.,restP.y)*(1.-smoothstep(44.,51.,restP.y));
      float temple=smoothstep(12.,19.,restP.x)*high*(1.-studio);
      float plane=smoothstep(.27,.66,normal.y)*smoothstep(17.,27.,restP.x)*(1.-contour);
      float warmSpot=pow(catchLight,26.);
      float pearl=pow(catchLight,117.);
      float pore=1.+.74*(tooth-.5)*detail;
      float oil=wet*(.62+.31*nose+.13*temple);
      // Reserve the brightest part of the key for the brow ridge
      // and bridge. Turn the cheek into a broad, softer reflection.
      float bone=cheekRoll*smoothstep(-.24,.31,normal.y);
      float brush=(1.-studio)*portrait*(1.-contour);
      float sidePlane=smoothstep(.22,.87,abs(normal.x));
      // Ease the downward-facing shadow above the cheeks so the
      // eye sockets keep some of their warm reflected light.
      float jaw=smoothstep(.02,.53,-normal.y)*(1.-temple);
      float browPlane=temple*(1.-sidePlane);
      float lift=.191*lit+.112*bone-.167*jaw-.157*sidePlane;
      colour*=1.+brush*(lift-.149+.043*temple*(1.-lit));
      colour+=brush*sidePlane*(.158+.373*rim)*sky;
      float roll=mix(1.,.34+.32*browPlane+.508*nose+.259*bone,brush);
      float panel=warmSpot*(.121*oil+.041*plane+.052*temple)*roll;
      float glint=pearl*(.131*oil+.078*nose+.047*cheekRoll)*pore*roll;
      colour+=brush*warmSpot*vec3(.078,.039,.021)*bone;
      float coolSpot=pow(max(.0,dot(normal,normalize(vec3(.63,.24,.76)))),35.);
      colour+=vec3(.043,.027,.012)*plane*(.41+.42*nose+.56*cheekRoll);
      colour+=vec3(1.,.81,.66)*(panel+glint*1.31)*(1.-contour);
      vec3 low=mix(vec3(1.33,.52,.064),vec3(.046,.113,.941),smoothstep(-.55,.46,normal.x));
      float kick=rim*(1.-facing)*smoothstep(-.61,.22,normal.y)*smoothstep(.41,.817,abs(normal.x));
      kick*=1.-.83*throat;
      colour+=low*(.398*side+.034)*kick*(1.-contour);
      // Grazing light from the gallery catches the temple as the
      // player turns. Let it fall away under the chin.
      float graze=smoothstep(.71,.985,abs(normal.x))*smoothstep(-.38,.21,normal.y);
      colour+=low*graze*(.066+.197*rim)*brush*side;
      float ridges=smoothstep(.06,.46,curve)*(.37+.63*lit);
      colour+=vec3(.063,.038,.019)*rollLight*pore*ridges*(1.-contour);
      colour+=vec3(.14,.19,.27)*coolSpot*(.31*temple+.23*wet)*(1.-contour);
      if(temple>.02&&detail>.01){
        vec2 tile=vec2(restP.z,restP.y)*vec2(.271,.229);
        vec2 zone=floor(tile);
        float k=fract(sin(dot(zone,vec2(141.7,116.59)))*1738.53);
        vec2 dropUV=fract(tile)-vec2(.18+.59*k,.18+.64*fract(k*33.167));
        float r=length(dropUV*vec2(1.,.72));
        float drop=smoothstep(.84,.974,k)*temple*detail;
        float bead=falloff((dropUV-vec2(.008,.035))*vec2(15.,20.));
        colour*=1.-.47*drop*(1.-smoothstep(.012,.143,r));
        colour+=drop*bead*vec3(.29,.267,.246)*(.64+.79*max(warmSpot,coolSpot));
      }
      #ifdef SID_PORTRAIT
        // Keep the dome warm under the overhead key. Its highlight
        // follows the stage lights as Sid turns with the ticket.
        float dome=smoothstep(32.,51.,restP.y);
        float glimmer=pow(max(0.,dot(normal,normalize(vec3(-.29,.74,.62)))),101.);
        colour*=mix(vec3(1.),vec3(.883,.487,.406),dome);
        // A broad warm wash carries the crown into the cooler edge.
        float crown=smoothstep(.782,.996,dot(normal,normalize(vec3(-.52,.62,.61))));
        colour+=vec3(.897,.575,.282)*dome*(.673*glimmer+.166*crown);
      #endif
      outgoingLight=colour+vec3(.189,.139,.103)*shine;
    }
    #include <opaque_fragment>
  `);
}

// The strands start on the measured brow in the paint study. Retain
// the barycentric skin weights at the roots and tips, including the
// independent left and right lifts of the commentator rig.
function browSurface(faces,stage=false){
  const triangles=[];
  for(const [a,b,c,,low,high] of faces){
    if(stage?(high<32.5||low>47.1||a[0]<12):(high<33.5||low>46.1||a[0]<14))continue;
    const ax=a[11]-c[11],ay=a[12]-c[12],bx=b[11]-c[11],by=b[12]-c[12];
    const det=ax*by-ay*bx;
    if(Math.abs(det)<1e-12)continue;
    triangles.push([a,b,c,by/det,bx/det,ax/det,ay/det,Math.min(a[11],b[11],c[11]),Math.max(a[11],b[11],c[11])]);
  }
  return (u,v)=>{
    for(const [a,b,c,xx,xy,yy,yx,lo,hi] of triangles){
      if(u<lo||u>hi)continue;
      const dx=u-c[11],dy=v-c[12];
      const s=xx*dx-xy*dy,t=yy*dy-yx*dx;
      if(s<-.001||t<-.001||s+t>1.001)continue;
      const at=i=>s*a[i]+t*b[i]+(1-s-t)*c[i];
      return [at(0),at(1),at(2),at(4),u,v];
    }
  };
}

// The Tour portraits have different pitches and thicknesses. Root
// small tufts in the painted brow, taking the lift directly from the
// underlying triangle so the ends travel through a one-sided arch.
function rivalBrows(p,row,uv,faces,point,patch,freeBrow){
  const attach=browSurface(faces,true);
  const [cx,cy,du,dv]=uv;
  const pale=['alf','len','dot','ida','pip','ezra','gauge','frank'].includes(p.id);
  const ink=C(p.hair).lerp(C(pale?'#84604e':'#341a1a'),.916);
  const bulk=planes[p.id][1]*(p.female?.81:pale?.91:1);
  if(p.id==='riff'){
    // A short, level brow and a much higher arch on the hoop side.
    // The fine line at the outer end stays rooted during the double take.
    for(const side of [-1,1]){
      const row=side>0?[16,17,19,18,12]:[15,23,30,29,14];
      patch(62,8,(t,k)=>{
        const x=10.8+42.9*t,thick=.28+.76*Math.sin(3.14*Math.pow(t,.67));
        const y=.26*browAt(row,x-6)+.48*browAt(row,x)+.26*browAt(row,x+6);
        const height=thick*(1-.42*smooth((t-.6)/.4));
        const fibre=.52*Math.sin(197*t-6*k)+.29*Math.cos(86*t-3*k);
        const mark=y+(k-.5)*9.97*height+fibre;
        const [fx,fy,fz,lift]=attach(cx-side*x*du,cy+mark*dv);
        const volume=Math.sin(k*Math.PI);
        const shade=(.88+.26*volume)*(1+.13*Math.sin(176*t-5*k)+.13*Math.sin(313*t-8*k));
        const h=point(fx+.09+.49*volume*height,fy,fz,C('#432317'),shade);
        h[4]=lift;h[8]=t;h[9]=k;h[10]=-1.39;
        return h;
      },side<0);
    }
    return;
  }
  if(p.id==='sid'){
    // Broad, swept brows. The whole arch follows the forehead mesh.
    for(const side of [-1,1])patch(52,7,(t,k)=>{
      const x=12+41*t,trim=1-smooth((t-.52)/.51);
      const crown=.2*(browAt(row,x-6)+browAt(row,x-3)+browAt(row,x)+browAt(row,x+3)+browAt(row,x+6));
      const width=(.55+.45*smooth(t/.159))*(.14+.86*trim);
      const y=crown-1.79+.92*Math.sin(2.76*t)+(k-.5)*7.81*bulk*width+.33*Math.sin(t*123-5*k);
      const [fx,fy,fz,lift]=attach(cx-side*x*du,cy+y*dv);
      const body=Math.sin(k*Math.PI);
      const grain=.94+.12*Math.sin(122*t-5*k)+.17*Math.sin(59*t-2*k);
      const h=point(fx+.044+.43*body*width,fy,fz,C('#4b2312'),grain*(.7+.3*body));
      h[4]=lift;h[8]=t;h[9]=k;h[10]=-1.39;
      return h;
    },side<0);
    return;
  }
  for(const side of [-1,1])for(let i=0;i<28;i++){
    const noise=Math.sin(i*57.61+i*i*.1+side);
    const t=(i+.22*noise)/27,crest=Math.sin(2.91*t);
    const root=13+37*t;
    const run=3+4.6*crest+noise;
    const height=bulk*(6.88+1.44*crest-4.22*t**3+1.36*noise);
    const width=bulk*(1.54+.42*Math.cos(1.78*i))*(freeBrow?1.32:1);
    const curve=Array.from({length:5},(_,k)=>{
      const f=k/4;
      const x=root+run*f-1.12*(1-t)*Math.sin(f*2.96);
      const y=browAt(row,x)+(f-.5)*height+.79*Math.sin(f*2.96)+noise*.97;
      return attach(cx-side*x*du,cy+y*dv);
    });
    if(curve.some(v=>!v))continue;
    const tint=ink.clone().multiplyScalar(.79+.37*noise+(i%7===0?.56:0));
    patch(2,4,(u,f,j,k)=>{
      const [x,y,z,lift,tu,tv]=curve[k];
      const h=Math.sin(f*3.01);
      const spread=(u-.5)*width*(.17+1.12*h)*.36/Math.hypot(height,run);
      const rise=-.019+(.31+.091*noise)*h+(j===1?.046:0);
      const v=point(x+rise,y-spread*run,z+side*spread*height,tint,.76+.23*h);
      v[4]=lift;v[8]=f;v[9]=u;v[10]=-1.26;
      v[11]=tu;v[12]=tv;v[13]=freeBrow?0:.61;
      return v;
    },side<0);
  }
}

function eyebrows(des,faces,point,patch){
  const sample=browSurface(faces);
  const attach=(x,y)=>sample((x+(des?0:512))/1024,1-y/512);
  const dark=des?['#35282a','#392825','#57433c','#695853','#ab9988']:
    ['#9b3c13','#b44813','#ba5211','#a43b0c','#e58d44'];
  for(const side of [-1,1])for(let i=0;i<43;i++){
    const t=(i+.32*Math.sin(i*21.77))/42,scatter=Math.sin(i*97.09+i*i*.19+side);
    const arch=Math.sin(2.42*t);
    const x0=(des?230:236)-(des?82:85)*t;
    const y0=(des?153.1:159.8)-(des?12.7:19.1)*arch+7.42*t**6;
    const reach=7.4+9.2*arch+scatter*3.74;
    const height=9.51+10.7*arch+2.37*scatter-18.9*t**5;
    const width=1.86+1.43*Math.abs(Math.cos(i*3.78));
    const curve=Array.from({length:6},(_,j)=>{
      const f=j/5;
      const bend=Math.sin(2.93*f);
      const x=x0-reach*f+3.35*bend*(1-t);
      const y=y0+height*(.49-f)-2.48*bend+scatter*2.83;
      return attach(side>0?x:524-x,y+(side>0?.4:-1.29));
    });
    if(curve.some(q=>!q))continue;
    const col=C(dark[i%9===2?4:(i*3)%4]);
    patch(2,5,(u,f,j,k)=>{
      const [x,y,z,lift,tu,tv]=curve[k];
      const h=Math.sin(2.93*f);
      const rise=-.063+(.42+.16*scatter)*h+(j===1?.069:0);
      const delta=(u-.5)*width*(.23+1.21*h)*(1.17-.29*f)*.16/Math.hypot(reach,height);
      const v=point(x+rise,y-delta*reach,z+side*delta*height,col,.86+.18*h);
      v[4]=lift;v[8]=f;v[9]=u;v[10]=-1.26;
      v[11]=tu;v[12]=tv;v[13]=.57;
      return v;
    },side<0);
  }
}

// The inner lining and the lip boundary have different tessellation.
// Sample the voice weights along the two subdivision loops, then span
// them to keep the corners sealed even at the roundest vowel.
function voiceLining(geometry,offset,rim,skin){
  // Spread the change of direction at the corners into the cheeks.
  // Preserve the ring itself, the upper teeth and the moving mandible.
  const {position,move,closeLip,phonation}=geometry.attributes;
  const border=new Set(rim),field=new Map();
  for(let i=0;i<skin;i++){
    const x=position.getX(i),y=position.getY(i),z=Math.abs(position.getZ(i));
    if(!border.has(i)&&x>15&&y>3&&y<21&&z<21)field.set(i,new Set());
  }
  const triangles=geometry.index.array;
  for(let i=0;i<triangles.length;i+=3){
    const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
    if(a>=skin)break;
    field.get(a)?.add(b).add(c);field.get(b)?.add(a).add(c);field.get(c)?.add(a).add(b);
  }
  const left=position.getZ(rim[22]),right=position.getZ(rim[54]);
  const center=(left+right)/2,span=(right-left)/2;
  const hinge=move.getW(rim[22]),jaw=move.getW(rim[38]);
  for(const [j,i] of rim.entries()){
    const u=Math.abs((position.getZ(i)-center)/span);
    const lower=j>22&&j<54;
    const seal=(lower?.068:-.068)*(1-Math.min(1,u*u));
    phonation.setY(i,1.22*phonation.getY(i)+seal);
    if(lower){
      // The lip commissure follows the descending upper corner. Keep
      // the round vowel unchanged as the mouth opens into a smile.
      const profile=Math.pow(Math.max(0,1-u**2.12),1.01);
      const follow=move.getW(i)-mix(hinge,jaw,profile);
      move.setW(i,move.getW(i)-follow);
      phonation.setX(i,phonation.getX(i)+follow);
    }
  }
  const channels=[move,closeLip,phonation];
  const weights=Array.from(field.keys(),i=>.848*g((Math.abs(position.getZ(i))-10.9)/6.14,(position.getY(i)-12)/5.91));
  const next=new Float32Array(field.size);
  for(const data of channels){
    const first=data===move?3:0;
    for(let channel=first;channel<data.itemSize;channel++)for(let pass=0;pass<7;pass++){
      let k=0;
      for(const [i,neighbors] of field){
        let sum=0;
        for(const j of neighbors)sum+=data.array[j*data.itemSize+channel];
        next[k]=mix(data.array[i*data.itemSize+channel],sum/Math.max(1,neighbors.size),weights[k]);
        k++;
      }
      k=0;
      for(const i of field.keys())data.array[i*data.itemSize+channel]=next[k++];
    }
  }
  const along=(data,n,i)=>{
    const lo=Math.floor(n),s=n-lo,w=data.itemSize;
    const a=nudge(rim,lo)*w+i,b=nudge(rim,lo+1)*w+i;
    return mix(data.array[a],data.array[b],s);
  };
  for(const side of [1,-1]){
    for(let j=0;j<=88;j++){
      const top=side*22*j/88,bottom=side*(38-16*j/88);
      for(const data of channels)for(let i=0;i<data.itemSize;i++){
        const a=along(data,top,i),b=along(data,bottom,i);
        for(let k=0;k<=8;k++)data.array[(offset+k*89+j)*data.itemSize+i]=mix(a,b,k/8);
      }
    }
    offset+=89*9;
  }
}

// Join the open neck loop to the bare chest inside a spread collar.
// Keep the throat fixed in shoulder space while the chin turns. Both
// halves of the seam share vertex normals and the same skin shading.
function joinThroat(parent,shape,raw,pts,tris,point,skin,studio){
  const {position:pos,scale}=parent;
  // The cut at the base of the shared cage is an oriented boundary.
  const next=new Map(),base=raw.a.length/3+raw.quads.length;
  let v=-1;
  for(const [edge,[a,b,,right]] of raw.edges.entries()){
    if(right!=null||raw.a[3*a+1]>=-130*64)continue;
    next.set(a,[b,base+edge]);
    if(v<0||raw.a[3*a+2]>raw.a[3*v+2])v=a;
  }
  const loop=[];
  for(let k=0;k<next.size;k++){
    const [j,mid]=next.get(v);
    loop.push(v,mid);v=j;
  }
  const tau=Math.PI*2;
  const angle=h=>Math.atan2(h[2]*scale.z,h[0]*scale.x+pos.x+.61);
  const bottom=shape(0,.5)[1],depth=shape(1,.5)[1]-bottom;
  const sample=(y,a)=>shape((y-bottom)/depth,a/tau+.5);
  const neck=(h,x,y,z,shade,t=1)=>{
    h[0]=mix(h[0],(x-pos.x)/scale.x,t);
    h[1]=(y-pos.y)/scale.y;
    h[2]=mix(h[2],z/scale.z,t);
    h[8]=-t;h[10]=0;h[11]=y;h[12]=z;h[13]*=1-t;
    const cords=g((Math.abs(z)-3.21-.31*y)/2.11,(y-12.9)/10.73);
    const hollow=g(z/3.1,(y-7.1)/6.34);
    const valley=g((Math.abs(z)-6.24-.31*y)/2.43,(y-13)/12.53);
    const tone=1+.164*cords-.079*hollow-.117*valley;
    h[14]=mix(h[14],shade*1.2*tone,t);
    h[15]=mix(h[15],skin.r*.98,t);
    h[16]=mix(h[16],skin.g*.81,t);
    h[17]=mix(h[17],skin.b*.81,t);
    h[18]=mix(h[18],1,t);
    return h;
  };
  // Smooth the angle of the four corners in the open cage before
  // joining the ring. Otherwise two edges double back below each ear.
  const step=tau/loop.length;
  const offsets=loop.map((i,j)=>{
    const d=angle(pts[i])+step*j;
    return Math.atan2(Math.sin(d),Math.cos(d));
  });
  const span=loop.map((i,j)=>{
    const b=-step*j;
    let d=0;
    for(let k=-2;k<=2;k++)d+=nudge(offsets,j+k);
    return [b+mix(offsets[j],d*.2,smooth((Math.abs(Math.sin(b*.5))-.61)/.18)),b];
  });
  const edge=new Map(loop.map((i,j)=>[i,span[j][0]]));
  // The studio shirt already shapes the turn beneath Monty’s jaw.
  // A second tuck there folds the skin across the top of the collar.
  const broad=studio?0:smooth((sample(20,0)[0]-10)/7);
  // Reserve the original lower edge for the shirt stand. Compress
  // its irregular border into the last four units below the jaw.
  const wrap=a=>a< -Math.PI?a+tau:a;
  for(let i=0;i<pts.length;i++){
    const p=pts[i],y=p[1]*scale.y+pos.y;
    if(!p[18])continue;
    if(y<22&&p[18]>=.1){
      const h=17.66+.137*y+1.326*sat((y-17)/5)**3;
      const [x,,z,,,,shade]=sample(h,wrap(edge.get(i)??angle(p)));
      neck(p,x,h,z,shade,smooth((21.91-h)/2.37));
    }
    // Some of the fuller chins turn sharply back into a wide
    // throat. Round the hidden fold without moving either end.
    const w=p[18];
    const fold=4*w*(1-w)*broad*smooth((p[0]+4)/12)*smooth((38-y)/7);
    if(fold>0){
      const az=angle(p),r=5.24*(.46-w)*fold;
      p[0]+=r*Math.cos(az);
      p[1]-=1.56*fold;
      p[2]+=r*Math.sin(az);
    }
    // The rig weight is continuous across the scan and the shoulder
    // rings. Let the grain and the indirect light follow that weight.
    if(w>.33){
      p[8]=-smooth((w-.33)/.67);
      p[11]=p[1]*scale.y+pos.y;p[12]=p[2]*scale.z;p[13]=0;
    }
  }
  // Match the 88 subdivision edges at the top, then steadily
  // re-space the loops to follow the V of the shirt.
  let top=loop;
  for(let k=30;k>=0;k--){
    const low=[],y=mix(bottom,17,k/30);
    for(const [a,b] of span){
      const az=mix(a,b,smooth((20-y)/12));
      const [x,,z,,,,shade]=sample(y,wrap(az));
      low.push(pts.length);
      pts.push(neck(point(0,0,0,skin),x,y,z,shade));
    }
    for(let j=0;j<loop.length;j++){
      const n=(j+1)%loop.length;
      tris.push(top[j],low[j],low[n],top[j],low[n],top[n]);
    }
    top=low;
  }
}

export function modelFace(parent,p) {
  const r=p.sculpt||sculptFor(p),{age,nose,jaw,fullness=0,flush=0}=r;
  const des=p.id==='des',monty=p.id==='monty',studio=des||monty;
  const pearl=p.id==='pearl',laugh=pearl?1:p.id==='sal'?.72:p.id==='big_dave'?.41:0;
  const pigment=p.paint=p.paint||paintFor(p.id,r),skin=C(p.skin);
  const profile=cast[p.id];
  const freeBrow=profile===cast.reg||profile===cast.nora;
  const roots=profile&&p.id!=='sid'&&p.id!=='alf'&&p.id!=='gauge'&&!p.has?.('bald');
  const portrait=jawStudy[p.id];
  const fit=p.scan||faces[p.id],raw=unpack(skull),{a}=raw;
  const delta=atob(fit.shape);
  const signed=i=>((delta.charCodeAt(i*2)|(delta.charCodeAt(i*2+1)<<8))<<16)>>16;
  const at=i=>a[i]/64+signed(i)/96;
  const [u,v,du,dv]=fit.uv;
  const [,,,,,cheekPlane,chinPlane]=planes[p.id];
  const [chin,top,bottom,noseY,noseX,mr,ml,yr,yl,width]=fit.bounds;
  const size=(p.id==='dot'?.898:p.full?.952:p.width<.96?.892:.922)*p.fit.crown;
  parent.scale.set(size,r.length*size*(monty?1.046:1),r.width*size*(monty?.951:1));
  const eyeY=p.female?30.4:31.5,eyeZ=11.47;
  const sx=.36*(1-.36*(width/132-1)),sy=Math.max(.30,Math.min(.39,-35.7/chin));
  const vtx=[],rim=new Map(),edge=new Map(),lips=new Map();
  skull.lid.forEach(list=>list.forEach((i,j)=>rim.set(i,j)));
  skull.edge.forEach(list=>list.forEach((i,j)=>edge.set(i,j)));
  skull.lips.forEach((i,j)=>lips.set(i,j));
  // [point, blink, brow, smile, aperture, width, eye, texture, colour].
  const point=(x,y,z,colour,ao=1)=>[x,y,z,0,0,0,0,0,0,0,-1,0,0,0,ao,colour.r,colour.g,colour.b,0,0,0];
  const opening=Math.min(2.38,(top-bottom)*sy*.59);
  for(let i=0;i<a.length;i+=3){
    const idx=i/3,X=at(i),Y=at(i+1),Z=at(i+2);
    const w=Math.abs(X),side=Math.sign(X),front=smooth((Z+39)/49);
    const radius=Y<0?sy:mix(sy,.337,smooth(Y/66));
    const cheek=front*g((w-43)/21,(Y+24)/17);
    const muzzle=front*g(X/29,(Y-(bottom+top)*.5)/19);
    const tip=g((X-noseX)/12,(Y-noseY)/10)*front;
    const chinF=g(X/31,(Y-chin-6)/16)*front;
    const lower=g((Y-chin*.79)/24)*smooth((Z+55)/44);
    const ear=smooth((w-71)/7)*smooth((-Z-38)/22);
    let x=21.6+.301*Z+cheek*(studio?1.7:1.14)+muzzle*1.1+tip*(nose-1)*6+chinF*(.92+jaw*2.18);
    let y=eyeY+Y*radius;
    let z=-X*sx*(1+jaw*.135*lower+.051*cheek+.013*ear);
    // Continue the original topology from the ear down to the collar.
    // The nape rolls in sooner than the chin, leaving the jawline free.
    const A=a[i+1]/64,B=a[i+2]/64;
    const nape=smooth((-B-16)/57);
    const tuck=smooth((-A-111+55*nape)/(24+32*nape))*smooth((-B+3)/33);
    const floor=eyeY+chin*sy-.81+.0092*z*z+.83*smooth((22-x)/11);
    const under=smooth((chin+9-Y)/12)*smooth((Z+45)/36);
    y=mix(y,Math.max(floor,y),under);
    z*=1+.071*chinF+.068*lower;
    y+=smooth((-Y-57)/42)*sat((Z+6)/26)*(-.86+1.86*chinF);
    if(studio){
      // Keep the mouth mobile over a rounded chin, then roll the
      // masseter back into the cheek in front of the ear cushions.
      const hollow=g((w-57)/22,(Y+52)/29)*front;
      const outer=smooth((w-36)/29);
      const taper=g((Y+78)/47)*outer*smooth((Z+87)/42);
      z*=1-(monty?.083:.062)*taper+.064*chinF;
      x-=hollow*(monty?.63:1.14)+muzzle*(monty?.94:.58);
      x+=tip*(monty?1.17:.54)+cheek*.46;
      x+=.76*front*g((w-32)/19,(Y-18)/8);
      // Raise the inner ends slightly. The outer tips settle into the
      // temple and leave space between the lid and the eyebrow.
      const arch=g((Y-21)/15)*front;
      y+=arch*(1.65*g((w-14)/18)-1.31*g((w-48)/13));
      y+=.87*taper+.15*chinF;
    }
    // Keep a strong outer plane through the cheek, a recessed temple
    // and a defined break under the lip. Keep the crown and collar fixed.
    if(p.id==='sal')y-=1.38*front*g((w-34)/25,(Y-22)/12)*smooth((Y-7)/9);
    const ridge=g((w-43)/19,(Y+19)/12)*front;
    const jowl=g((w-56)/17,(Y+46)/24)*smooth((Z+47)/58);
    const jawTip=g(X/26,(Y-chin-8)/14)*front;
    x+=cheekPlane*(.83*ridge-.29*jowl)+chinPlane*jawTip;
    if(laugh){
      // The cheeks rise in front of the ear. The crease is cut back
      // from the lip so the mouth can close over the extended chin.
      const fold=front*g((w-30+.41*(Y+44))/5.7,(Y+44)/14);
      const hollow=front*g((w-55)/15,(Y+43)/23);
      x+=tip*(pearl?1.61:1.33)+.59*front*g(X/13,(Y-noseY-12)/12);
      x+=cheek*.61+chinF*(pearl?.91:.58)-muzzle*.69;
      x-=.64*hollow+fold*(pearl?1.10:.82);
      y-=1.13*front*g((Y-(bottom+top)*.5)/22,X/41)+jawTip*(pearl?1.14:.86);
      z*=1-.051*jowl-.038*lower+.049*chinF;
    }
    z*=1+cheekPlane*(.025*ridge-.029*jowl)+.04*chinPlane*jawTip;
    if(portrait){
      // Extend the jaw below the smile, keeping the sockets, hairline,
      // ear and collar in their original positions.
      const [drop,depth,hollow]=portrait;
      const forward=smooth((x-6)/16)*(1-tuck);
      const j=forward*smooth((16-y)/17)*smooth((y+16)/10);
      const hollowFace=g((Math.abs(z)-18)/7.4,(y-13)/7.1)*forward;
      const pad=g(z/13.8,(y-.9)/7.7)*forward;
      const fold=g((Math.abs(z)-10.6+.46*(y-14))/2,(y-14)/4.7)*forward;
      x+=depth*pad-.61*hollow*hollowFace-.84*fold;
      // A second ridge below the eye turns down at the inner corner.
      // Keep its edge clear of the eye rim even in a squint.
      if(age>.62){
        const outer=Math.abs(z)-11.5;
        const socket=y-eyeY+6.1-.091*outer-.043*outer*outer;
        const mature=smooth((age-.62)/.34)*forward*g(outer/6.8)*smooth((eyeY-y-2)/2);
        x+=mature*(.91*g(socket/1.93)-.84*g((socket+2.38)/1.01));
      }
      y-=drop*j*(.56+.44*g(z/10.3))+.34*fold;
      z*=1-.037*hollow*hollowFace+.042*j;
    }
    if(fullness){
      // Carry the apple of the cheek round to the jaw. Give the chin
      // a soft pad with a second, lower arc into the throat. The weight
      // falls away before the ear, socket and fixed collar vertices.
      const breadth=Math.abs(z);
      const apple=g((breadth-15.4)/7.25,(y-20.1)/6.3)*smooth((x-12)/11);
      const pad=g((breadth-17.3)/10.4,(y-8.1)/11.2)*smooth((x-4)/15);
      const mass=g((y-5)/14.7)*smooth((x+5)/16)*smooth((breadth-5)/10);
      const tipOfChin=g(z/8.4,(y+.21)/4.35)*smooth((x-20)/8);
      const roll=g((x-19.8+.021*z*z)/5.32,(y+5.6)/7.8,z/19)*(1-tuck);
      const bulb=front*g((X-noseX)/11.5,(Y-noseY+2)/7.7);
      x+=fullness*(1.11*apple+2.31*pad+2.88*tipOfChin+2.94*roll+.86*bulb);
      // Pearl draws beside the jaw. Round the fullness down under the
      // chin while keeping the front of the jaw inside her draw.
      if(pearl)x-=1.77*g((Math.abs(z)-11.1)/9.8,(y-4.2)/9.3)*smooth((x-11)/14);
      z*=1+.17*fullness*bulb;
      y-=fullness*.64*bulb;
      z*=1+fullness*(.041*mass+.038*pad+.177*roll);
      y-=fullness*(3.12*mass+5.83*roll+.43*tipOfChin);
    }
    if(p.id==='sid'){
      // The apples of his cheeks lift beside the grin and narrow
      // under the rims. A second soft plane turns into the beard.
      const arc=smooth((x-3)/15)*smooth((24-y)/5);
      const apple=arc*g((Math.abs(z)-18)/9.4,(y-18)/7.9);
      const pad=arc*g((Math.abs(z)-14)/10.6,(y-6.8)/9.3);
      x+=1.27*apple+.62*pad;
      z*=1+.076*apple+.049*pad;
    }
    // The helix catches the light, with a warm hollow under the ridge.
    // Leave the ear lobe in place for jewellery and the headset.
    const pinna=smooth((w-69)/13)*smooth((-Z-48)/27)*g((Y+13)/36);
    const bowl=g((Z+83)/10.1,(Y+21)/14.2)*smooth((w-61)/9);
    x+=pinna*(.83+.51*cheekPlane);
    z*=1+.028*pinna-.018*bowl;
    let collar=0,neckAO=1;
    if(tuck>0){
      const H=p.fit.chin+(A+98)*.36-.108*Math.max(-A-115,0)+3.1*nape;
      const az=Math.atan2(z,x+4);
      const [bx,,bz,,,,value]=neckSection(p.fit,p.female,p.full,H,az,-1+.5*smooth((H-18)/5));
      const {scale,position}=parent;
      x=mix(x,(bx-position.x)/scale.x,tuck);
      y=mix(y,(H-position.y)/scale.y,tuck);
      z=mix(z,bz/scale.z,tuck);
      collar=tuck*(1-smooth((H-17)/27));
      neckAO=value;
    }
    const ao=(1-.36*ear)*(.97-.39*smooth((-Y+chin-3)/11))*
      (.68+.32*smooth((Z+116)/124))*(1-.23*g((Y+82)/36,(Z+21)/36));
    const h=point(x,y,z,skin,mix(ao,Math.max(.35,neckAO),tuck));
    const underJaw=g((y-1.7)/5.9,(x-9.8)/18.37)*smooth((Math.abs(z)-8)/11);
    h[14]*=1-.26*underJaw;
    h[18]=collar;
    h[14]*=1-.27*g((y-1)/6,(x-12)/11)-.18*g((y-22)/10,(x+7)/6);
    h[10]=0;
    // Oil on the nose and cheekbone catches a tighter highlight than
    // the temples. The mask moves with the face, including the lips.
    h[8]=front*sat(tip*1.54+.75*cheek+.57*g(X/12,(Y+15)/26)+
      .54*g(X/22,(Y-bottom+6)/4.1)+.27*chinF+.36*g(X/49,(Y-23)/25));
    if(p.id==='sid')h[8]=Math.max(h[8],.71*smooth((y-41)/17));
    if(studio){
      const mass=g((w-60)/27,(Y+44)/36);
      const under=smooth((17-y)/22)*smooth((24-x)/22);
      h[14]*=(1-.115*mass)*(1-.31*under*(1-.83*tuck));
      h[14]*=1-.21*g((w-65)/23,(Y-3)/42)*smooth((2-Z)/54);
      h[14]*=1-.16*g((w-29)/26,(Y-3)/12)*front;
    }
    h[11]=u+du*X;h[12]=v+dv*Y;
    const temple=smooth((Z+83)/91)*(1-smooth((w-46)/26))*(1-smooth((Y-36-(studio?0:age*14))/37));
    h[13]=temple*smooth((Y-chin+6)/16)*(1-tuck);
    // Alf's painted forehead ends below the crest of his bare scalp.
    // Blend into the underlying skin before the edge of the study.
    if(p.id==='alf'){
      h[13]*=1-smooth((h[12]-.688)/.137);
      h[8]=Math.max(h[8],.56*smooth((y-39)/18));
    }

    if(lips.has(idx)||rim.has(idx))h[13]=1;
    // Cool the jaw, warm the cheek and deepen the fold under the ear.
    const blush=g((w-59)/19,(Y+22)/32)*smooth((Z+86)/68);
    const hollow=smooth((-Z-35)/55)*g((Y+54)/23,(w-61)/17);
    const jawline=g((w-45)/20,(Y+69)/13)*smooth((-Z+7)/56);
    h[15]*=.95+.06*blush-.2*hollow-.04*jawline;
    h[16]*=.946-.063*blush-.28*hollow-.065*jawline;
    h[17]*=.976-.071*blush+.13*jawline;
    if(portrait){
      const warmth=smooth((x-4)/16)*g((y-14)/23);
      h[15]*=1-.093*warmth;
      h[16]*=1-.19*warmth;
      h[17]*=1-.163*warmth;
      h[14]*=1-.18*g((Math.abs(z)-16)/6,(y-11)/8)*front;
      h[14]*=1-.28*smooth((.5-y)/7)*smooth((x-10)/15);
      if(fullness)h[13]*=1-.51*g(z/7.9,(y-.54)/5.3)*front;
    }
    if(flush){
      const rose=flush*front*sat(g((w-43)/25,(Y+29)/21)+1.11*tip+.24*chinF);
      const warmth=flush*smooth((Z+79)/65)*g((Y+28)/73);
      h[15]*=1-.043*warmth+.037*rose;
      h[16]*=1-.15*warmth-.23*rose;
      h[17]*=1-.10*warmth-.181*rose;
    }
    if(fullness){
      const crease=g((x-26.8+.072*z*z)/1.87,(y+6.3-.051*z*z)/2.48,z/14);
      h[14]*=1-.62*fullness*crease;
      h[8]+=fullness*(.34*cheek+.32*chinF);
    }
    h[14]*=(1-.52*bowl)*(1+.71*pinna);
    h[15]*=1+.19*pinna;
    h[16]*=1-.21*bowl-.14*pinna;
    h[17]*=1-.09*bowl-.05*pinna;
    const lid=rim.get(idx),hood=edge.get(idx);
    const above=front*g((w-31)/22,(Y-18)/11);
    h[4]=above*(2.6-.052*(w-32));
    if(profile){
      const delta=Y-browAt(profile[0],w);
      const shape=front*g(delta/(delta>0?15.9:12.3))*smooth((w-2)/13)*(1-smooth((w-49)/17));
      h[4]=shape*(3.41-.016*(w-25));
      if(freeBrow){
        // The two raised arches in these studies sit above the moving
        // tufts. Leave a soft hollow for the articulated brow.
        const arch=smooth((Y-5)/11)*(1-smooth((Y-36)/13))*smooth((w-3)/9);
        h[13]*=1-.89*arch;
      }
      // Keep the shadow attached to the lower edge of a moving brow.
      const recess=front*g((w-29)/23,(delta+6.1)/8.8);
      h[14]*=1-.32*recess;
      h[16]*=1-.14*recess;
      h[17]*=1-.087*recess;
      if(roots){
        // Blend the scalp into the first row of roots. The shadow
        // eases down the temples but stops at the ears and eyebrows.
        const temple=smooth((w-38)/23);
        const shade=smooth((y-44+7*temple)/11)*smooth((Z+65)/56);
        h[14]*=1-.46*shade;
        h[8]*=1-.72*shade;
      }
    }
    const corner=front*g((w-24)/15,(Y-(yr+yl)*.5)/14);
    h[5]=profile?corner*2.57+cheek*(1.29+.58*fullness):corner*2.19+cheek*.85;
    if(fullness)h[5]*=1-.77*fullness*front*g((w-17)/9.4,(Y-noseY)/9.7);
    h[7]=-side*(corner*1.1+cheek*.16);
    const onLip=lips.get(idx);
    h[6]=-4.3*(1-tuck)*lower*smooth((bottom+3-Y)/13)*smooth((Z+10)/23);
    if(fullness)h[6]*=1-.29*fullness*g((y+3)/6,z/12);
    if(onLip!==undefined){
      h[6]=(onLip>11&&onLip<27?-4.3:.76)*(1-.68*smooth(w/25));
      h[14]*=.76;
      if(studio)h[9]=-1;
    }
    if(lid!==undefined||hood!==undefined){
      const j=lid??hood,upper=j>=7&&j<=18;
      const f=lid!==undefined?1:upper?.73:.51;
      if(studio){
        // Round the opening over the eyeball. Preserve the tear duct
        // and the two canthi while widening the arch above the pupil.
        const c=g((w-32)/11.8);
        const stretch=monty?.23:.15;
        h[1]+=f*c*(upper?stretch:-stretch*.47);
        h[2]*=1+f*.053*(w-31)/Math.max(w,1);
        const dz=Math.abs(h[2])-10.25,dy=h[1]-eyeY;
        const globe=18.7+Math.sqrt(Math.max(.09,49.7-dz*dz-dy*dy));
        h[0]=mix(h[0],globe,f*f*.72);
      }
      const dy=(eyeY-1.17+.103*(Math.abs(h[2])-eyeZ))-h[1];
      h[3]=f*dy;
      h[4]=upper&&lid===undefined?.61*above:0;
      // Both halves meet on the same sloping line, even when a brow
      // rises through a complete blink or the cheek is smiling.
      if(lid!==undefined)h[5]=h[7]=0;
      h[13]*=lid!==undefined?.2:.84;
      h[14]*=lid!==undefined?(upper?.22:.44):upper?.80:.92;
      h[12]+=dv*(upper?1.7:-1.2);
      h[9]=(upper?1:-1)*(lid!==undefined?1:.39);
    }
    vtx.push(h);
  }
  // The y and z offsets of the two lip loops vary considerably
  // across the portraits. Press them to one lip line, then carry the
  // displacement outwards into the cheeks along the actual skin.
  const widthOfSmile=smileWidth[p.id]||1;
  const wide=Math.max(4,(mr-ml)*sx*.5)*widthOfSmile;
  const closed=eyeY+(.74*top+.26*bottom)*sy-1.39*laugh-(p.id==='alf'?1.96:0);
  const left=vtx[skull.lips[11]][2],right=vtx[skull.lips[27]][2];
  for(const [idx,pos] of lips){
    const v=vtx[idx],u=sat(Math.abs(v[2])/wide);
    const lower=pos>11&&pos<27;
    const bow=.34*g((u-.26)/.15)+.3*r.smile*u*u;
    const seam=(lower?-.12:.12)*(1-u**3);
    v[19]=(closed+bow+seam-v[1])*(top-bottom<2?.49:1);
    v[20]=(top-bottom<2?-.055:-.15)*v[2];
    if(profile){
      // A painted smile can extend to the cheek. Pair the corners on
      // a common curve so a losing player can drop or purse both of them.
      const t=sat(Math.abs((2*v[2]-left-right)/(right-left)));
      const fullness=1-t**3;
      const bow=.26*g((t-.26)/.175)+.22*r.smile*t*t;
      v[5]=(2.64+.77*laugh)*t*t;
      v[6]=(lower?-5.16-1.61*laugh:.83)*fullness;
      v[7]=.117*v[2];
      v[9]=lower?-1:1;
      v[19]=closed+bow+(lower?-.115:.115)*fullness-v[1];
      v[20]=(top-bottom<2?-.066:-.161)*v[2];
    }
  }
  for(let i=0;i<16;i++){
    const next=[];
    for(let j=0;j<vtx.length;j++){
      if(lips.has(j)||vtx[j][0]<8||vtx[j][1]>29)continue;
      const ring=raw.touch[j];
      if(!ring.length)continue;
      let down=0,inward=0,gape=0,curl=0;
      for(const link of ring){
        const [a,b]=raw.edges[link],other=vtx[j===a?b:a];
        down+=other[19];inward+=other[20];
        gape+=other[6];curl+=other[5];
      }
      const n=ring.length;
      next.push(j,.943*down/n,.914*inward/n,gape/n,curl/n);
    }
    for(let k=0;k<next.length;k+=5){
      const v=vtx[next[k]];
      v[19]=next[k+1];
      v[20]=next[k+2];
      if(profile&&v[1]<23){
        const keep=smooth((21-v[1])/8)*smooth((v[1]+3)/8);
        v[6]=mix(v[6],next[k+3],.58*keep);
        v[5]=mix(v[5],next[k+4],.41*keep);
      }
    }
  }
  // Round the transition under the masseter and into the throat.
  // The lowest vertices of the neck still match the wardrobe exactly.
  const jawline=[];
  vtx.forEach((v,i)=>{
    const weight=smooth((7.3-v[1])/5.6)*smooth((v[1]+8)/8)*smooth((v[0]-2)/12);
    const rounding=fullness*smooth((18-v[1])/13)*smooth((v[1]+12)/9)*smooth((Math.abs(v[2])-11)/7);
    // Broader jaws turn in a softer arc from chin to neck.
    const roll=portrait&&fullness?smooth((9-v[1])/9)*smooth((v[1]+13)/8)*smooth((v[0]-3)/12):0;
    const blend=Math.max(.63*weight,.87*rounding,.81*roll);
    if(blend>0&&!lips.has(i)){
      const links=raw.touch[i].map(e=>raw.edges[e][0]===i?raw.edges[e][1]:raw.edges[e][0]);
      jawline.push([v,links,blend]);
    }
  });
  smoothPatch(vtx,jawline,[0,1,2,14],6);
  if(profile)dressLips(raw,vtx,closed,wide,r,p,Math.max(0,top-bottom)*sy);
  dressEyes(raw,vtx,eyeY,eyeZ,r,p,studio);
  const pts=vtx;
  const tris=subdivide(raw,pts);
  const skinCount=pts.length,radius=headRadius(pts,tris);

  const frontFaces=[];
  for(let i=0;i<tris.length;i+=3){
    const [a,b,c]=[pts[tris[i]],pts[tris[i+1]],pts[tris[i+2]]];
    if(Math.max(a[0],b[0],c[0])<1)continue;
    const den=(b[1]-c[1])*(a[2]-c[2])+(c[2]-b[2])*(a[1]-c[1]);
    if(Math.abs(den)<1e-7)continue;
    frontFaces.push([a,b,c,1/den,Math.min(a[1],b[1],c[1]),Math.max(a[1],b[1],c[1]),
      Math.min(a[2],b[2],c[2]),Math.max(a[2],b[2],c[2])]);
  }
  if(p.throat)joinThroat(parent,p.throat,raw,pts,tris,point,skin,studio);
  const contact=collarShade(parent.parent?.geometry,studio);
  for(const h of pts){
    if(h[18]<=.18)continue;
    const x=h[0]*parent.scale.x+parent.position.x;
    const y=h[1]*parent.scale.y+parent.position.y;
    const z=h[2]*parent.scale.z;
    const jaw=smooth((y-8)/11)*smooth((h[18]-.21)/.68)*smooth((x+2)/9);
    h[14]=mix(h[14],.473+.111*g((Math.abs(z)-3.12-.33*y)/3.42),.43*jaw);
    h[14]*=1-.48*smooth((h[18]-.18)/.65)*contact(x+.73,y+.61,z);
  }
  function surface(y,z,fallback=0){
    let x=-Infinity;
    for(const face of frontFaces){
      if(y<face[4]||y>face[5]||z<face[6]||z>face[7])continue;
      const [a,b,c,k]=face;
      const s=((b[1]-c[1])*(z-c[2])+(c[2]-b[2])*(y-c[1]))*k;
      const t=((c[1]-a[1])*(z-c[2])+(a[2]-c[2])*(y-c[1]))*k;
      if(s>=-.001&&t>=-.001&&s+t<=1.001)x=Math.max(x,a[0]*s+b[0]*t+c[0]*(1-s-t));
    }
    return isFinite(x)?x:fallback;
  }
  function patch(cols,rows,fn,invert=false){
    const off=pts.length;
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const k=pts.length;
      pts.push(fn(j/cols,i/rows,j,i));
      if(i&&j){
        const a=k-cols-2,b=a+1,c=k,d=k-1;
        if(invert)tris.push(a,c,b,a,d,c);
        else tris.push(a,b,c,a,c,d);
      }
    }
    return off;
  }

  // Follow the subdivision edges exactly. Closing a lid also closes
  // its corneal patch. The irises stay on the sphere during a blink.
  const curve=loop=>loop.flatMap((id,j)=>{
    const k=nudge(loop,j+1),e=raw.touch[id].find(e=>raw.edges[e][0]===k||raw.edges[e][1]===k);
    return [pts[id],pts[a.length/3+raw.quads.length+e]];
  });
  const lash=p.id==='sal'?1.83:p.id==='zap'?1.79:p.id==='ice'?1.76:p.id==='pearl'||p.id==='nell'?1.38:1;
  for(let side=0;side<2;side++){
    const ring=curve(skull.lid[side]),sign=side===0?-1:1;
    const cx=25.968,cy=eyeY-.031,cz=sign*eyeZ;
    const q=i=>nudge(ring,i),n=ring.length;
    patch(n,9,(u,k,j)=>{
      const v=q(j),f=1-k;
      const x=mix(cx,v[0]-.018,f)+.43*Math.sin(k*Math.PI);
      const y=mix(cy,v[1],f),z=mix(cz,v[2],f);
      const h=point(x,y,z,C(0xffffff));
      const dz=Math.abs(z)-10.45,dy=y-eyeY;
      const globe=18.66+Math.sqrt(Math.max(.09,52.2-dz*dz-dy*dy));
      h[0]=mix(x,globe,.79*smooth(k*3.6));
      h[11]=f;h[12]=f*(v[1]-cy);
      h[3]=mix(-.953,v[3],f);
      h[4]=v[4]*f;
      h[8]=z-cz;h[9]=y-cy;h[10]=1;
      return h;
    },side===0);
    patch(n,4,(u,k,j)=>{
      const v=q(j),upper=j>=14&&j<=36;
      const t=sat((j-14)/22);
      const wing=p.id==='ice'?.46*(1-t)**3:0;
      const taper=upper?(.18+.78*Math.sin(2.9*t)+.31*(1-t)+wing):1;
      const m=taper*(.25+.75*Math.sin(half*k))*(upper?(p.female?.85*lash:.58):.29);
      const signY=upper?1:-1;
      const dark=C(upper?0x1d0a17:0x7c4842);
      if(upper&&p.id==='ice'&&k>.41)dark.set(0x117faa);
      const rise=k*m-.075;
      const h=point(v[0]+.07+.19*Math.sin(k*Math.PI)+(upper?.32*(lash-1):0),
        v[1]+signY*rise,v[2]+(upper?sign*1.91*k*wing:0),dark);
      h[3]=v[3];h[4]=v[4];h[5]=v[5];h[8]=upper?1:-1;h[9]=k;
      return h;
    },side!==0);
    // Stagger the roots along the moving lid and turn the ends as a
    // group through a blink. There is no separate eyelash animation.
    const lashes=p.female?23:17;
    for(let i=0;i<lashes;i++){
      const t=i/(lashes-1),at=15.1+15.9*t;
      const j=Math.floor(at),a=q(j),b=q(j+1);
      const base=n=>mix(a[n],b[n],at-j);
      const sweep=.91+.21*Math.cos(i*2.83);
      const len=(p.female?1.21*lash:.57)*sweep*(.58+.51*Math.sin(.54+t*2.77));
      patch(2,3,(f,k)=>{
        const tip=k*len,reach=.37+.85*(1-t);
        const fan=tip*reach+(f-.5)*.63*(1-k*k);
        const h=point(base(0)+.09+tip,base(1)+.083+len*(.43*k+.73*k*k),base(2)+sign*fan,C('#21121b'));
        h[3]=base(3)-1.41*tip;h[4]=base(4);h[9]=k;
        h[10]=-1.26;
        return h;
      },side!==0);
    }
  }
  if(studio)eyebrows(des,frontFaces,point,patch);
  else if(profile)rivalBrows(p,profile[0],fit.uv,frontFaces,point,patch,freeBrow);
  // Sid tips his head in the painting. Register that pose after the
  // brow anchors have been found in the level, forward-facing mesh.
  // Use the painted planes of the face, keeping the frames and the
  // open mouth entirely in the rig so neither leaves a second image.
  if(p.id==='sid')for(let i=0;i<skinCount;i++){
    const h=pts[i];
    if(h[8]<0)continue; // Shoulder-space grain, outside the portrait.
    const X=(h[11]-u)/du,Y=(h[12]-v)/dv;
    // The left-handed stage turns the head frame over. Re-project the
    // level eye line through the tilt and turn of the painted portrait.
    const tx=-X+(5+4*g((Y+38)/18)+7*g((Y+116)/25))*g(X/37);
    const ty=Y*(1.029+.034*smooth((12-Y)/28));
    const tz=Math.max(-47,Math.min(42,(h[0]-21.6)/.301));
    h[11]=u+du*(.9302*tx-.2477*ty+.2708*tz);
    h[12]=v+dv*(.2378*tx+.9688*ty+.0692*tz);
    const glasses=smooth((Y+34)/10)*(1-smooth((Y-31)/9));
    const smile=1-smooth((Y+47)/9);
    const orbit=g((Math.abs(X)-29)/22,(Y-2)/20);
    h[14]*=1-.39*orbit;
    const flush=g((Math.abs(X)-42)/35,(Y+29)/33);
    const line=g((Math.abs(X)-31)/22,(Y+12)/9.1);
    h[14]*=1-.31*line;
    h[16]*=1-.25*flush;
    h[17]*=1-.19*flush;
    h[16]*=1-.24*orbit;
    h[17]*=1-.21*orbit;
    h[13]*=.79*(1-.986*glasses)*(1-.975*smile)*(1-smooth((Math.abs(X)-44)/17));
  }
  // Register the tilted study after construction of the upright brows.
  // Leave the soul patch, eyebrow, lid and lip movement to the mesh.
  if(p.id==='riff')for(let i=0;i<skinCount;i++){
    const h=pts[i];
    if(h[8]<0)continue; // Shoulder-space grain, outside the portrait.
    const X=(h[11]-u)/du,Y=(h[12]-v)/dv;
    const tx=X+(1.37*smooth((-Y-5)/22)+3.66*smooth((-Y-42)/64))*g(X/71);
    const tz=Math.max(-42,Math.min(41,(h[0]-21.6)/.301));
    h[11]=u+du*(.9765*tx-.2101*Y+.0483*tz);
    h[12]=v+dv*(.2099*tx+.9777*Y+.0104*tz);
    const brow=smooth((Y+11)/13)*(1-smooth((Y-29)/17))*smooth((Math.abs(X)-9)/11);
    const beard=smooth((-Y-41)/22)*(1-smooth((Math.abs(X)-12)/22));
    const upper=g((Math.abs(X)-32)/22,(Y-8)/7.6);
    const cheek=g((Math.abs(X)-41)/22,(Y+26)/17);
    h[14]*=1-.24*upper;
    const orbit=g((Math.abs(X)-31)/20,(Y+13)/11);
    h[14]*=1-.43*orbit;
    h[16]*=1-.16*orbit;
    h[15]*=1-.067*cheek;
    h[16]*=1+.17*cheek;
    h[17]*=1+.13*cheek;
    h[13]*=.86*(1-.34*cheek)*(1-.97*brow)*(1-.95*beard)*(1-smooth((Math.abs(X)-43)/21));
  }
  const lip=curve(skull.lips),lining=pts.length;
  const boundary=studio?lip.map(q=>pts.indexOf(q)):null;
  // Pair the two contours by their distance to each corner. The upper
  // teeth follow the maxilla, the tongue and inner lip ride with the jaw.
  const sample=(n)=>{
    const low=Math.floor(n),f=n-low;
    const v=nudge(lip,low),w=nudge(lip,low+1);
    return v.map((x,j)=>mix(x,w[j],f));
  };
  for(const side of [1,-1]){
    patch(88,8,(u,k)=>{
      const a=sample(side*22*u),b=sample(side*(38-16*u));
      const h=a.map((x,j)=>mix(x,b[j],k));
      h[0]-=.89*Math.sin(k*Math.PI)*smooth((1-u)*4);
      h[8]=side*u;h[9]=p.id==='nervy_nigel'?.59*k:k;h[10]=-2;
      h[13]=0;h[14]=1;
      return h;
    });
  }
  const geo=new T.BufferGeometry();
  for(const [name,i,n] of [['position',0,3],['move',3,4],['stroke',7,4],['glaze',11,4],['color',15,3],['closeLip',19,2]]){
    const arr=new Float32Array(pts.length*n);
    for(let a=0;a<pts.length;a++)for(let j=0;j<n;j++)arr[a*n+j]=pts[a][i+j];
    geo.setAttribute(name,new T.BufferAttribute(arr,n));
  }
  geo.setIndex(tris);geo.computeVertexNormals();
  const {nape,settle}=neckRig(pts,geo,parent);
  const anim=new T.Vector4(),affect=new T.Vector2(),focus=new T.Vector4(0,0,0,0),beard={value:0};
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.61,metalness:0,side:T.DoubleSide});
  material.forceSinglePass=true;
  if(portrait)material.defines.JAW_STUDY=1;
  if(p.id==='sid')material.defines.SID_PORTRAIT=1;
  const features=new T.Vector4(studio?1:0,des?1:0,age,laugh);
  const mime=new T.Vector4(0,0,0,0),accent=new T.Vector4(0,0,0,0);
  let glance=0;
  const cheek={value:0};
  const lipLine=new T.Vector4(closed,wide*.888,freckles[p.id]||0,p.female?1:0);
  const lipTint=C(planes[p.id][3]);
  // Jaw volume, cheek warmth, laugh arch and Sal's beauty spot.
  const complexion=new T.Vector4(fullness,flush,bigLaugh[p.id]||0,p.id==='sal'?1:0);
  material.onBeforeCompile=s=>blendSkin(s,pigment,anim,affect,focus,C(r.iris),opening/4.35,lipLine,lipTint,features,mime,accent,complexion,portrait?.[3]||0,cheek);
  const face=new T.Mesh(geo,material);
  // Depth must follow the very same blink, smirk and jaw as the
  // colour pass. Otherwise an old smile casts its shadow on a pout.
  const shadow=face.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  shadow.onBeforeCompile=shader=>{
    const pass=shader.fragmentShader;
    material.onBeforeCompile(shader);
    shader.fragmentShader=pass;
  };
  shadow.customProgramCacheKey=()=>material.customProgramCacheKey();
  material.addEventListener('dispose',()=>shadow.dispose());
  parent.add(face);
  // Natural lift at the lip corner, in units of the smile control.
  const smile=profile?(1.26*r.smile+.21)/(3.39*planes[p.id][4]):0;
  return {face,nape,r,radius,surface,eyeY,eyeZ,beard,
    bindSpeech:studio?()=>{
      voiceLining(geo,lining,boundary,skinCount);
      settle();
    }:null,
    animate(shut,lift,rest,z,y,aperture=0,corners=0,smirk=0,cue){
      cheek.value=0;
      anim.set(sat(shut),lift,sat(rest),sat(aperture));
      if(profile){
        mime.set(0,cue?.arch||0,cue?.inner||0,0);
        accent.set(0,0,0,0);
        // A held glance can resist the next eye-line target.
        glance=cue?.hold||0;
      }
      focus.set(z,y,0,0);affect.set(corners,smirk);
      beard.value=aperture*3.51-sat(rest)*opening*.61;
    },
    emote:profile?(cue,seconds,strength=1,set,reset=0)=>{
      // Carry the set brow and cheek into the first hint of a result.
      const pressure=cue==='win'||cue==='lose'?set||0:0;
      const cheekAtSet=cheek.value*pressure;
      glance=playFace(profile,cue,seconds,sat(strength),anim,affect,focus,mime,accent,smile,pressure);
      // Let the lower lid release before the eye seeks the other
      // player. Keep a small rise under a reserved, lopsided smile.
      if(cue==='win'||cue==='turnUp')cheek.value=sat(strength)*sat(.21+affect.x)*(.31+.96*smooth((anim.w-.09)/.59));
      else if(cue==='walk')cheek.value=.74*sat(affect.x+.26)*sat(.29+anim.w*1.26);
      // A score can overlay a pose. Fade the cheek along with the lids.
      else if(cue==='think'&&set!==undefined){
        cheek.value=settleFace(profile,anim,affect,mime,accent,smile,set,reset,smooth(strength/.086));
      }else cheek.value*=1-sat(strength);
      if(pressure)cheek.value=cue==='lose'?cheekAtSet:Math.max(cheekAtSet,cheek.value);
      if(cue==='lose'&&set!=null&&profile===cast.sid){
        // His gaze drops under the lenses. Move both eyes together
        // and let the upper lids and pressed lip follow him down.
        const low=smooth((seconds-.176)/.238)*(1-.69*smooth((seconds-.92)/.62));
        anim.x+=low*(1-anim.x)*.391;
        anim.y-=.244*low;
        anim.w*=1-.7*low;
        anim.z+=low*(1-anim.z);
        focus.x-=low*.303;
        focus.y+=low*.179;
      }else if(cue==='win'&&set!=null&&profile===cast.flash){
        // One corner starts the grin. Raise the cheek before the
        // teeth show, then release into the existing celebration.
        const grin=smooth(seconds/.067)*(1-smooth((seconds-.15)/.078));
        const lift=.26+.52*smooth(seconds/.195);
        cheek.value=Math.max(cheek.value,lift*smooth(seconds/.034)*(1-smooth((seconds-.17)/.132)));
        affect.x*=1-.16*grin;
        affect.y+=.078*grin;
        anim.x+=.056*grin*(1-anim.x);
        anim.w*=1-.113*grin;
      }else if(cue==='left'&&profile===cast.ice){
        // Ice blinks at the miss. A small press follows on one side.
        const press=sat(strength/.53)*smooth((seconds-.414)/.208);
        anim.x+=press*(1-anim.x)*.222;
        anim.y-=.296*press;
        affect.x-=.092*press;
        affect.y-=.372*press;
      }
      beard.value=anim.w*3.51-anim.z*opening*.61;
    }:null,
    // Keep the expression at board contact. The eyes can leave the
    // wire before the head turns and the lower lids catch the smile.
    fromRelease(){
      const controls=[anim,affect,mime,accent,focus];
      const held=controls.map(v=>v.clone()),lift=cheek.value,look=glance;
      return (weight,eyes)=>{
        controls.forEach((v,i)=>v.lerp(held[i],v===focus?eyes:weight));
        cheek.value+=weight*(lift-cheek.value);
        glance+=eyes*(look-glance);
        beard.value=anim.w*3.51-anim.z*opening*.61;
      };
    },
    track(dir,weight,distance=0){
      weight*=1-glance;
      let z=dir.z*1.96,y=dir.y*1.71,dz=0,dy=0;
      if(distance){
        // One ray from each socket to the same board point. Pack the
        // centre and half the difference into the existing sight uniform.
        const radius=Math.sqrt(52.2),offset=eyeZ/distance;
        const negative=radius/Math.sqrt(1+offset*offset+2*offset*dir.z);
        const positive=radius/Math.sqrt(1+offset*offset-2*offset*dir.z);
        const left=negative*(dir.z+offset),right=positive*(dir.z-offset);
        // The upper lid follows a raised gaze. The iris stays put
        // as the lid closes, including on a one-sided squint.
        anim.x=sat(anim.x-.52*weight*dir.y*(1-anim.x));
        const sid=p.id==='sid',drop=sid?.403:.61;
        const wink=.5*drop*(1-anim.x)*mime.x;
        const lid=drop*(anim.x-(sid?.36:.265))+Math.abs(wink);
        z=(right+left)*.5/2.49;
        y=((positive+negative)*.5*dir.y+lid)/2.25;
        dz=(right-left)*.5+.089;
        dy=(positive-negative)*.5*dir.y+wink;
      }
      // A quick glance can reach the board before the chin turns back.
      const limit=distance ? .94 : .78;
      focus.x=mix(focus.x,Math.max(-limit,Math.min(limit,z)),weight);
      focus.y=mix(focus.y,Math.max(-.68,Math.min(.68,y)),weight);
      focus.z=mix(focus.z,dz,weight);
      focus.w=mix(focus.w,dy,weight);
    }
  };
}


// The face is in head space, the collar in shoulder space. Undo the
// part of the head turn below each vertex using its rest-frame weight.
// Rotating through an arc preserves the neck volume on broad gestures.
function neckRig(pts,geo,head){
  const linked=[],pos=geo.attributes.position,norm=geo.attributes.normal;
  const v=new T.Vector3(),q=new T.Quaternion(),inv=new T.Quaternion();
  const scale=head.scale;
  let lo=pos.count,hi=0;
  for(let i=0;i<pts.length;i++){
    const w=pts[i][18];
    if(!w)continue;
    const x=new T.Vector3().fromBufferAttribute(pos,i).multiply(scale);
    const n=new T.Vector3().fromBufferAttribute(norm,i).divide(scale);
    // Use a broad throat plane where short jaw loops run into the
    // longer shoulder rows. The slope recedes gradually towards the jaw.
    if(pts[i][8]<0){
      const h=x.y+head.position.y;
      const a=Math.atan2(x.z,x.x+head.position.x+3.43);
      const front=smooth((Math.cos(a)+.23)/.67);
      const weight=front*smooth((w-.39)/.51)*smooth((h-4.43)/8.19);
      const ridge=(Math.abs(x.z)-3.19-.33*h)/3.17;
      const slope=.167*ridge*g(ridge,(h-13.91)/12.34);
      const arc=a+slope*Math.sign(x.z);
      const tilt=1.03*(1-smooth((h-6.38)/16.32))-.33*slope;
      const normal=v.set(Math.cos(arc),tilt,Math.sin(arc));
      n.normalize().lerp(normal.normalize(),weight*.81).normalize();
    }
    linked.push([i,w,x,n]);
    lo=Math.min(lo,i);hi=i;
  }
  for(const attr of [pos,norm])attr.setUsage(T.DynamicDrawUsage);
  // A dropped jaw transmits progressively less motion to the throat.
  function settle(){
    const {move}=geo.attributes;
    for(const [i,w] of linked)move.setW(i,move.getW(i)*(1-smooth(w)));
  }
  function nape(){
    inv.copy(head.quaternion).invert();
    for(const [i,w,x,n] of linked){
      const turn=w===1?inv:q.identity().slerp(inv,w);
      v.copy(x).applyQuaternion(turn).divide(scale);
      pos.setXYZ(i,v.x,v.y,v.z);
      v.copy(n).applyQuaternion(turn).multiply(scale).normalize();
      norm.setXYZ(i,v.x,v.y,v.z);
    }
    for(const attr of [pos,norm]){
      attr.clearUpdateRanges();
      attr.addUpdateRange(3*lo,3*(hi-lo+1));attr.needsUpdate=true;
    }
  }
  return {nape,settle};
}
