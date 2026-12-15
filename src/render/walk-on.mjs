// Shoulder turn and sideways weight transfer are relative to the straight
// walk. Positive lean tips the body forward. Angles are in radians.
// Each arm describes the wrist's forward offset, swing, reach and extra
// clearance outside the hip. A short reach bends the elbow. Timing is the
// advance of the swinging foot, as a fraction of one step.
const easy=[11,30,136];
const walk=(turn,rock,lean,chin,gaze,smile,lead=easy,free=lead,timing=0)=>
  ({turn,rock,lean,chin,gaze,smile,lead,free,timing});
const straight=walk(1,1,0,0,0,0);
const delivery={
  hold: walk(.61,.68,-.04,.065,-.09,.04,[10,19,137]),
  push: walk(.81,.84,-.02,.02,-.18,.12,[19,23,132]),
  lob:  walk(1.09,1.24,-.025,.081,-.27,.21,[13,34,135]),
  kick: walk(1.31,1.15,.044,.091,-.36,.37,[29,37,117],[14,39,134]),
  check:walk(.71,.91,.031,-.067,.09,-.21,[20,21,126],easy),
  fast: walk(1.15,.79,.071,.055,-.14,.24,[34,37,112],[27,31,119]),
  dip:  walk(.93,1.14,.046,-.028,-.27,.12,[14,27,133],[26,23,123])
};
const entrance={
  // Ronnie watches the back of the room. Keep one hand half ready.
  riff: walk(.48,.77,-.011,.054,-.22,.09,[26,13,122,6],[11,23,134,8],-.041),
  sid:  walk(.66,.77,.026,.077,-.19,.47,[35,14,96],[25,18,102],-.036),
  // Mick keeps the timepiece up. Rhea drives both elbows as she walks.
  flash:walk(1.21,.68,.072,.08,-.36,.57,[23,43,120],[52,16,89],.051),
  rhea: walk(1.46,.81,.118,.103,-.11,-.29,[41,40,92],[38,43,94],.071),
  rory: walk(1.45,1.38,.015,.164,-.44,.69,[42,21,101],[11,48,133],-.052),
  marge:walk(1.38,1.52,-.017,.131,-.49,.59,[21,43,125],[13,32,132],-.073),
  sal:  walk(.54,.84,-.061,.105,-.36,.4,[38,13,107],[12,14,136],-.027),
  ice:  walk(.42,.54,-.047,.051,-.12,-.54,[12,13,136],[29,13,113],.023),
  chip: walk(.74,1.26,.045,.078,-.42,.51),
  vera: walk(.52,.78,-.044,-.042,-.35,-.48),
  treble_hunter:walk(.91,.85,-.035,.121,-.29,-.18,easy,[13,23,135,6]),
  // Start with the supporting elbow bent to clear the side seam.
  big_dave:{...delivery.lob,free:[20,22,127,14]},
  gus:{...delivery.kick,lead:[29,37,115,8]},
  basil:{...delivery.lob,lead:[13,34,131,16],free:[13,34,132,11]},
  alf:{...delivery.lob,free:[13,34,132,14]},
  len:{...delivery.hold,lead:[10,19,133,16],free:[10,19,134,14]},
  stan: straight
};
export const walkOn=(id,type)=>entrance[id]||delivery[type]||straight;
