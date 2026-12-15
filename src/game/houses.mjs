// A venue's look follows the actual event through entrances, visits and
// results. The room preference is an explicit player override.
const moods={boozer:'pub',sunday:'local',league:'county',ally_pally:'palace'};
const halls={
  l1:'local',queue:'local',pub:'pub',fish:'pavilion',skills:'pavilion',
  masters:'forum',lake:'club',open:'pavilion',cricket:'marquee',gp:'club',
  matchplay:'ballroom',women:'ballroom',seaside:'ballroom',clash:'tower',
  cup:'forum',slam:'forum',duos:'arena',world:'palace',final:'palace',
  dortmund:'forum',salzburg:'forum',playin:'arena',last:'county',
  n10:'arena',n11:'arena',n12:'arena'
};
export function houseFor(mood,automatic,event,exhibition=false){
  const house=moods[mood]||moods.boozer;
  if(!automatic)return house;
  if(!event)return exhibition?'show':house;
  if(event.kind==='games')return 'tower';
  return halls[event.code]||(
    event.kind==='euro'?'forum':event.kind==='pairs'?'club':
    event.kind==='block'?'county':event.track==='weekly'?'arena':house);
}

// The board stays neutral. These are the side camera's three fill colours,
// separately from the facial key, so kit, skin and wire colours still read.
export const houseLights={
  pub:     ['#40cabf','#ffc47d','#ff9234'],
  local:   ['#b0d9e5','#ffdbaa','#f9ad59'],
  county:  ['#63bfd2','#ffe1a7','#e29555'],
  club:    ['#d4424d','#ffd99f','#e99747'],
  pavilion:['#70cbff','#fceeb7','#76e8bf'],
  forum:   ['#637cff','#c2f7ff','#3cd9db'],
  palace:  ['#51ccd5','#ffe9c8','#ffc157'],
  ballroom:['#3b98ff','#ffda9d','#edbd76'],
  tower:   ['#3beafa','#e8cfff','#db52de'],
  marquee: ['#27bfc0','#ffd198','#ff663f'],
  arena:   ['#669aff','#ffd9f2','#fb62c8'],
  show:    ['#996cff','#ffe9cf','#ff66ca']
};
