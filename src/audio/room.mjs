// Original procedural layers and playback helpers. Keep gameplay randomness
// independent of audio playback and preserve the dry vocal chain.
const TAU=Math.PI*2;
const seedNoise=seed=>()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/2147483648-1;
};
const cache=new WeakMap();
function material(ctx,id,length,make,seed=id.length*227+83) {
  let buffers=cache.get(ctx);
  if(!buffers){buffers=new Map();cache.set(ctx,buffers);}
  if(buffers.has(id))return buffers.get(id);
  const rate=24000,b=ctx.createBuffer(1,Math.ceil(rate*length),rate);
  const x=b.getChannelData(0);
  const random=seedNoise(seed);
  make(x,rate,random);
  buffers.set(id,b);return b;
}
// One scheduled source per sound. Stop at the source-frame boundary even
// when playing a short section at a different pitch (e.g. slow motion).
export function play(ctx,b,target,{time=0,level=1,pan=0,rate=1,start=0,length,attack=0,fade=0}={}){
  if(!b||!target||level<=0||start>=b.duration)return;
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=b;src.playbackRate.value=rate;
  const when=ctx.currentTime+time;
  const seconds=Math.min(b.duration-start,length??b.duration)/rate;
  if(attack>0){
    gain.gain.setValueAtTime(0,when);
    gain.gain.linearRampToValueAtTime(level,when+Math.min(attack,seconds*.4));
  }else gain.gain.value=level;
  if(fade>0){
    gain.gain.setValueAtTime(level,when+seconds-Math.min(fade,seconds*.59));
    gain.gain.linearRampToValueAtTime(0,when+seconds);
  }
  const channel=(pan||b.numberOfChannels===1)?ctx.createStereoPanner?.():null;
  src.connect(gain);
  if(channel){channel.pan.value=pan;gain.connect(channel).connect(target);}
  else gain.connect(target);
  src.start(when,start,seconds*rate);
  src.onended=()=>{src.disconnect();gain.disconnect();channel?.disconnect();};
  return src;
}

// Follow the board on display, including a one-off practice visit. The
// stage boards share hardware but have different room responses. These
// are artistic settings for each set: mount, delay (ms), decay (ms), level.
const houses={
  pub:     ['pub',     9, 276, .139],
  local:   ['local',  13, 212, .122],
  county:  ['county', 24, 442, .175],
  club:    ['club',   17, 339, .146],
  pavilion:['stage',  22, 362, .161],
  forum:   ['stage',  29, 527, .182],
  palace:  ['stage',  41, 684, .214],
  ballroom:['stage',  34, 591, .195],
  tower:   ['stage',  26, 472, .173],
  marquee: ['stage',  16, 248, .115],
  arena:   ['stage',  44, 724, .213],
  show:    ['stage',  32, 546, .187]
};
const moodHouse={boozer:'pub',sunday:'local',league:'county',ally_pally:'palace'};
export function boardRoom(ground,mood){
  if(Object.hasOwn(houses,ground))return houses[ground];
  return houses[Object.hasOwn(moodHouse,mood)?moodHouse[mood]:'pub'];
}

// Only used while both recordings are unavailable. Three pairs of hands
// with different palm sizes and timing. Render once, with no gameplay RNG.
function tableClaps(ctx){
  return material(ctx,'table-claps',1.49,(x,s,noise)=>{
    for(let seat=0;seat<3;seat++){
      for(let at=seat*.071;at<1.34;at+=.22+.036*seat+.05*noise()){
        const offset=Math.floor(s*at),level=.16*(1-.55*at)*(1+.34*noise());
        let lo=0,hi=0;
        for(let i=0;i<s*.094;i++){
          const t=i/s,sample=noise();
          lo+=(sample-lo)*(.16+.026*seat);hi+=(sample-hi)*.72;
          const strike=Math.exp(-t*112)+.49*Math.exp(-Math.abs(t-.006)*144);
          x[i+offset]+=level*((hi-lo)*strike+.34*lo*Math.exp(-t*42))*Math.min(1,t*2100);
        }
      }
    }
  });
}

// One close handclap. A short puff before contact, then the base of
// the palm, two groups of fingers and a small return off the table.
function palm(ctx,hand){
  return material(ctx,'applause-'+hand,.193,(x,s,noise)=>{
    const {exp,sin,abs,min}=Math;
    const cup=2*sin((1083+134*hand+201*noise())*Math.PI/s);
    const fingers=.0053+.0021*noise(),tips=.011+.003*noise();
    const edge=1.00+.34*noise(),quick=1+.34*noise();
    let low=0,mid=0,body=0,high=0,ring=0,heel=0,air=0,bass=0,soft=0;
    for(let i=0;i<x.length;i++){
      const t=i/s-.025,n=noise();
      mid+=.69*(n-mid);low+=.27*(n-low);body+=.071*(n-body);
      if(t<0){x[i]=.077*(low-body)*(1+t*40);continue}
      const shape=t>.037?0:exp(-t*626*quick)+.8*exp(-abs(t-fingers)*1353)+.4*exp(-abs(t-tips)*677);
      const strike=(mid-low)*shape;
      high+=cup*ring;ring+=cup*(strike-high-.43*ring);
      bass+=.18*heel;heel+=.18*((low-body)*shape-bass-.36*heel);
      const slap=edge*(.34*strike+.24*(n-mid)*shape)+.934*ring+.79*heel;
      const seat=i-282;
      air+=.046*slap*slap-.00159*air;
      const cloth=(.226*(low-body)+.227*(mid-low))*exp(-t*87);
      const sample=slap+cloth+.26*(low-body)*Math.sqrt(air)+.091*(mid-body)*Math.sqrt(air)+.12*x[seat]-.058*x[seat-97];
      soft+=.49*(sample-soft);
      x[i]=Math.tanh(.53*sample+1.37*soft)*min(1,t*2024,(x.length-1-i)/606);
    }
  },3341+hand*9143);
}

// A few listeners start at different times and gradually slow down.
// Reuse their hand shapes at slightly different speeds and pressures.
function frontHands(ctx,people,take){
  return material(ctx,'hands-'+people+'-'+take,2.65,(x,s,noise)=>{
    for(let j=0;j<people;j++){
      const period=.317+.054*noise(),level=.71+.13*noise();
      const first=(j+2*take)%6;
      let time=j?.124+.073*noise()+.058*j:.014;
      for(let k=0;time<2.41;k++){
        const hand=palm(ctx,(first+(k%3===0?1:0))%6).getChannelData(0);
        const speed=1+.082*noise(),pressure=level*(.86+.24*noise())*(k===1?1.14:1-k*.021);
        const start=Math.round(time*s);
        for(let i=0,n=0;n<hand.length-1;i++,n+=speed){
          const sample=n|0;
          x[start+i]+=pressure*(hand[sample]+(n-sample)*(hand[sample+1]-hand[sample]));
        }
        time+=period*(1+.12*noise()+.018*k);
      }
    }
  },8715+take*3421+people*6211);
}

const tableSize=kit=>kit==='local'?2:kit==='pub'?3:4;

// Prime at most one small row per idle callback when the player first
// steps up. These are only buffers. Nothing here schedules a sound.
export function prepareTable(ctx,kit){
  if(kit==='stage'||!globalThis.requestIdleCallback)return;
  const people=tableSize(kit);
  if(cache.get(ctx)?.has('hands-'+people+'-2'))return;
  let take=0;
  const fill=()=>{
    if(ctx.state==='closed')return;
    frontHands(ctx,people,take++);
    if(take<3)globalThis.requestIdleCallback(fill);
  };
  globalThis.requestIdleCallback(fill);
}

// The pub can hear a neighbour starting the applause. A county match
// has another row behind them, while stage boards use their own stands.
function tableVisit(ctx,bus,kit,terrace,hands,cue,take){
  const pub=kit==='pub',quiet=kit==='local',county=kit==='county'||kit==='club';
  const rate=[.97,1.035,.958,1.006][take%4],side=take%2?.36:-.27;
  if(cue==='miss'||cue==='retry'||cue==='bust'){
    // Small groups shift, quieten down or take a breath at different
    // times. A quick second try does not get the same gasp again.
    const retry=cue==='retry',bust=cue==='bust';
    const span=bust?1.16:retry?.62:.91;
    const pick=retry?[3.25,5.41,5.93,2.68,3.71][take%5]:bust?4.78:2.52;
    const scale=county?.149:pub?.091:.053;
    play(ctx,terrace,bus,{start:pick,length:span,time:.147,rate:rate*(bust?.92:1),
      level:scale*(retry?.44:1),pan:side*.51,attack:retry?.17:.083,fade:span*.54});
    if(!retry||take%2===0)play(ctx,filmFoley(ctx,'breath'),bus,{
      time:.112+.03*(take%3),level:bust?.35:.28,rate:rate*(retry?1.29:.94),pan:side});
    return;
  }
  const chance=cue==='chance',peak=cue==='maximum',finish=peak||cue==='finish';
  const scale=county?.71:pub?.48:.28;
  const lift=county?.71:pub?.554:.36;
  const rise=finish?1.81+scale:chance?1.75:1.16;
  // Keep the stir of the room when two trebles land. On the third
  // dart the release takes this whole send down before the board.
  play(ctx,terrace,bus,{start:finish?7.10:14.45+.19*(take%4),length:rise,
    time:finish?.126:.108,rate,pan:-side*.71,
    level:finish?(peak?.66:.382)*lift:(chance?.34:.21)*scale,
    attack:finish?.096:.201,fade:rise*.51});
  if(cue==='single')return;
  const people=tableSize(kit);
  const length=peak?2.51:finish?2.06:chance?.83+.43*scale:1.13+.41*scale;
  const level=peak?.797:finish?.67:chance?.393:.403;
  play(ctx,frontHands(ctx,people,take%3),bus,{
    length,rate:1/rate,pan:side,time:(finish?.093:.158)+.019*(take%3),
    level:level*(county?.71:quiet?.86:.936),fade:length*(peak?.28:.46)});
  if(!quiet||!terrace||peak)play(ctx,hands,bus,{
    start:finish?4.3+1.31*(take%4):16.51+.39*(take%4),length,
    rate:rate*.97,pan:-side*.66,time:peak?.553:finish?.276:.308,level:finish?(peak?.59:.48)*lift:.174*scale,
    attack:peak?.344:.095,fade:length*(peak?.35:.48)});
}

// Table hands arrive separately from the far stand. A local room is
// close enough to hear individual claps. On stage a larger group answers
// after the front rail. Follow the board's actual room, including the club
// and the open marquee, without reading the bed, score or game RNG.
export function playVisitCrowd(ctx,bus,room,terrace,hands,cue,take,atTable=false){
  const [kit,,decay]=room;
  const size=kit==='local'?.10:kit==='pub'?.21:kit==='club'?.42:Math.min(1,decay/680);
  const side=take%2?.23:-.19;
  const rate=[.98,1.012,.948,1.04][take%4];
  if(!terrace&&!hands){
    if(cue==='finish'||cue==='visit'||cue==='maximum'){
      play(ctx,tableClaps(ctx),bus,{time:.147,rate,pan:side,level:cue==='finish'?.82:.48,
        length:cue==='finish'?1.48:1.05,attack:.065,fade:.43});
    }
    return;
  }
  if(atTable&&kit!=='stage'&&cue!=='handover')return tableVisit(ctx,bus,kit,terrace,hands,cue,take);
  if(cue==='handover'){
    // The stand shifts as the next player walks up. No applause or
    // score cue. Small rooms already have their own close pub chatter.
    if(size>.45)play(ctx,terrace,bus,{start:14.32+.13*(take%3),length:1.79,time:.046,
      rate:rate*.93,pan:side,level:size*.44,attack:.61,fade:.84});
    return;
  }
  if(cue==='miss'||cue==='retry'||cue==='bust'){
    // Both breaths fall away in pitch. A second try gets a shorter,
    // more distant intake. Leave the metal and the first heartbeat clear.
    const retry=cue==='retry',bust=cue==='bust';
    // On successive missed doubles, let different groups respond. Stay
    // on the two existing falling reactions and away from the applause.
    if(atTable&&retry){
      const [start,span,level]=[
        [5.26,.86,.087],[2.53,1.06,.116],[3.07,.77,.055],
        [4.87,.98,.109],[2.74,.94,.086],[5.64,.72,.064]
      ][take%6];
      play(ctx,terrace,bus,{start,length:span,time:.132+.038*(take%3),
        rate:rate*.981,pan:side,level:level*size,attack:.134,fade:span*.57});
      return;
    }
    const second=bust||take%2===0;
    const span=(bust?1.15:retry?.61:.83)+size*(bust?.78:.49);
    play(ctx,terrace,bus,{start:(second?4.72:2.43)+.058*(take%3),length:span,
      time:retry?.148:.107,rate:rate*(bust?.925:retry?.975:1.047),pan:side*.48,
      level:(.049+.24*size)*(bust?1.12:retry?.43:1),attack:retry?.16:.106,fade:span*.57});
    return;
  }
  if(cue==='single'||cue==='chance'){
    // An opening treble stirs just one table. Let the murmur build
    // on two in the same bed. Nobody cheers the third before it lands.
    const chance=cue==='chance';
    const span=chance?2.14:1.08;
    play(ctx,terrace,bus,{start:chance?14.77:14.75+.24*(take%4),length:span,
      time:.116,rate,pan:-side*.48,level:(chance?.133:.062)+(chance?.224:.141)*size,
      attack:chance?.235:.17,fade:chance?.75:.56});
    if(chance||!terrace||take%3===0){
      play(ctx,hands,bus,{start:chance?17.47:18.68+.12*(take%4),length:chance?1.54:.85,
        time:.18+.025*(take%3),rate:2-rate,pan:side,level:chance?.176:.127,attack:.089,fade:chance?.82:.39});
    }
    return;
  }
  const finish=cue==='finish';
  const span=finish?1.91+size*1.03:1.20+size*.62;
  const delay=(finish?.068:.096)+.011*(take%3);
  play(ctx,terrace,bus,{start:finish?7.15:7.07,length:Math.min(span,2.82),
    time:delay,rate,pan:-side*.42,level:finish?.066+.404*size:.025+.133*size,attack:.112,fade:span*.51});
  const cuts=finish?[3.87,8.51,10.33,5.25]:[15.36,16.51,13.86,17.08];
  play(ctx,hands,bus,{start:cuts[take%4],length:span+.23,time:delay+(finish?.043:.082),rate:2-rate,
    pan:side,level:finish?.316:.209,attack:finish?.091:.154,fade:span*.54});
  if(finish&&size>.5){
    play(ctx,terrace,bus,{start:10.83,length:2.79,time:.87,rate:rate*.94,pan:side*.88,
      level:.218*size,attack:1.08,fade:1.41});
  }
}

// Keep the back rows on the same fade as the public reaction. A quick
// release or a cut to replay ends both perspectives together.
export function playBackRows(ctx,bus,room,terrace,hands,cue,take){
  const [kit,,decay]=room;
  if(kit!=='stage'||decay<350)return;
  const scale=Math.min(1,decay/680),side=take%2?-.55:.52;
  const rate=[.979,1.017,.943,1.039][take%4];
  if(cue==='chance'){
    // Two trebles are in. A few groups settle at different speeds.
    // Stay on the quiet portion of the crowd take, before it rises.
    for(let i=0;i<3;i++)play(ctx,terrace,bus,{
      start:14.42+.09*((take+2*i)%3),length:1.43,time:.88+.78*i,
      rate:rate*(.89+.052*i),pan:i===1?-side:side*.7,
      level:[.199,.132,.076][i]*scale,attack:.56,fade:.82
    });
    return;
  }
  // The late wave shares headroom with the first line of the call.
  play(ctx,terrace,bus,{start:10.04+.15*(take%3),length:3.82,time:.21+.039*(take%3),
    rate,pan:side,level:.18*scale,attack:.59,fade:1.89});
  play(ctx,hands,bus,{start:[.68,5.47,10.08,7.53][take%4],length:3.83,time:1.03,
    rate:2-rate,pan:-side*.77,level:.124*scale,attack:.91,fade:1.94});
}

// Both films use cuts from the same hall. Follow the public action on
// the board, with the near claps and the back rows arriving separately.
// The offsets stay within individual takes, including on the long walk.
export function playFilmCrowd(ctx,bus,terrace,hands,cue){
  const bank=(start,length,time,level,attack,fade,rate,pan)=>
    play(ctx,terrace,bus,{start,length,time,level,attack,fade,rate,pan});
  const clap=(start,length,time,level,attack,fade,rate,pan)=>
    play(ctx,hands,bus,{start,length,time,level,attack,fade,rate,pan});
  if(!terrace&&!hands){
    if(['maximum','answer','six','both','win','nine'].includes(cue)){
      play(ctx,tableClaps(ctx),bus,{time:.14,rate:.94,level:.75,attack:.1,fade:.64});
    }
    return;
  }
  if(cue==='pair'||cue==='five'||cue==='setup'){
    // Anticipation only. No scored visit, checkout or miss is known yet.
    const five=cue==='five',setup=cue==='setup';
    bank(five?14.64:setup?14.37:14.62,setup?2.58:2.34,.105,five?.35:setup?.26:.324,.39,.78,five?1.01:.952,.17);
    if(five)clap(17.05,1.69,.196,.11,.22,.83,.95,-.27);
  }else if(cue==='maximum'){
    bank(7.09,2.81,.107,.405,.17,1.42,1.041,.087);
    clap(13.28,3.52,.26,.206,.24,1.96,.976,-.23);
  }else if(cue==='answer'){
    bank(10.19,3.64,.082,.437,.26,1.97,1.065,-.11);
    clap(9.47,3.86,.165,.232,.28,1.93,1.027,.22);
  }else if(cue==='six'){
    bank(7.18,2.75,.078,.515,.147,1.27,.971,.12);
    bank(10.51,3.32,.59,.31,.83,1.99,.947,-.26);
    clap(5.23,3.74,.211,.252,.24,1.68,1.02,-.17);
  }else if(cue==='both'){
    // The last two 19s keep both players in it. Come down towards
    // the board microphone, then lift again as Mick takes the line.
    bank(10.21,3.54,.085,.473,.176,2.1,1.037,-.105);
    bank(7.49,2.13,.447,.23,.59,1.25,1.055,.33);
    clap(3.91,4.82,.23,.192,.44,2.8,.961,.19);
    bank(14.34,2.65,3.06,.291,.93,.96,.867,.12);
    clap(15.67,3.27,3.84,.141,.85,1.58,1.032,-.28);
  }else if(cue==='seven'||cue==='eight'){
    const eight=cue==='eight';
    bank(eight?7.15:10.43,eight?2.74:2.32,.096,eight?.428:.327,.235,eight?1.54:1.12,eight?.983:1.02,eight?.095:-.11);
    clap(eight?11.13:16.12,eight?2.88:2.21,.205,eight?.265:.185,.36,eight?1.54:1.11,.968,-.22);
  }else if(cue==='miss'){
    bank(4.734,2.17,.122,.44,.115,.96,.983,.034);
    bank(14.34,2.57,1.51,.153,.84,1.37,.934,-.18);
  }else if(cue==='win'){
    bank(7.1,2.27,.076,.62,.132,.81,1.017,.063);
    bank(10.61,1.76,.47,.304,.65,.81,.96,-.228);
    clap(.168,2.23,.198,.348,.28,.87,1.029,.21);
  }
}

// The two cabinets have different hollow notes. A clipped-on hoop stirs
// briefly at the club. A padded stage mount leaves the face in front.
const mounts={
  pub:   {base:101,box:311,weight:.238,loss:44,skin:.82,rattle:.063},
  local: {base:124,box:406,weight:.235,loss:50,skin:.95,rattle:.047},
  county:{base:141,box:459,weight:.247,loss:53,skin:1.04,rattle:.019},
  club:  {base:125,box:430,weight:.226,loss:57,skin:.98,rattle:.071},
  stage: {base:152,box:527,weight:.262,loss:55,skin:1.09,rattle:.011}
};
export function sisal(ctx,kit,take){
  const {base,box,weight,loss,skin,rattle}=mounts[kit];
  return material(ctx,'sisal-'+kit+take,.166,(x,s,rand)=>{
    const {exp,sin,abs,min,tanh}=Math;
    const bite=1+.06*rand(),tap=.0091+.003*rand(),flex=kit==='club';
    const hinge=.010+tap;
    // How far the fibres give before the barrel comes to rest. A
    // steel note dies in felt. It is strongest on the shorter stops.
    const depth=[.89,1.29,.78,1.13,.995][take],give=.0034*depth;
    const steel=[.082,.021,.095,.034,.051][take];
    const ring=3010+715*rand(),grain=.005+.0024*rand();
    const stiffness=1.12-.47*(depth-.8),fibre=[.89,.4,.98,.61,.85][take];
    const support=kit==='stage'?.108:kit==='county'?.082:0;
    let mid=0,low=0,body=0;
    for(let i=0;i<x.length;i++){
      const t=i/s,n=rand(),u=t*TAU;
      mid+=.56*(n-mid);low+=.213*(n-low);body+=.061*(n-body);
      // A pin, then a rough two-stage squeeze as the weave closes on it.
      const stop=exp(-t*790)+.46*exp(-abs(t-give)*1060);
      const point=(.61*(mid-low)+.22*(n-mid)+.101*sin(2617*u*bite))*stop;
      const rub=exp(-abs(t-grain)*269)+.61*exp(-abs(t-2.7*grain)*224);
      const brush=(.90*(low-body)+.45*body)*exp(-t*(71/depth))+
        ((mid-low)*.46+(n-mid)*.056)*rub*fibre;
      const stem=steel*(sin(ring*u)+.43*sin(1.61*ring*u))*exp(-t*76*depth)*min(1,t*1410);
      const face=.138*sin(505*u*bite)*exp(-t*138)+.12*sin(881*u*depth)*exp(-t*166);
      const hit=skin*(point+brush+face+stem);
      // Load reaches the mounting just behind the face. Keep the modes
      // inharmonic and short to avoid a pitched electronic drum sound.
      const d=Math.max(0,t-give),v=d*TAU*stiffness;
      const back=weight*(sin(base*v)+(.9+.26*(1-depth))*sin(box*v)*exp(-d*33)+
        .48*sin(2.17*base*v+.38)*exp(-d*32));
      const wall=support*sin(base*.734*v)*exp(-d*34);
      const mount=((back+.54*body)*exp(-d*loss/depth)+wall)*min(1,d*1200);
      const lift=Math.max(0,t-tap),a=lift*TAU;
      const wire=sin((flex?1139:1861)*a)+.55*sin((flex?1995:3167)*a);
      const fitting=rattle*min(1,lift*2700)*exp(-lift*(flex?48:102))*(wire+1.68*(mid-low));
      // A loose cabinet door closes the last fraction behind the impact.
      const knock=kit==='pub'?(.116*sin(637*u)+.071*sin(889*u)+.32*low)*exp(-abs(t-hinge)*302):0;
      x[i]=min(1,i/5,(x.length-1-i)/128)*tanh(1.25*(hit+mount+fitting+knock));
    }
  },base*1921+take*7789);
}

// The point draws a line of compressed fibres out with it. Friction
// builds before the last few fibres release and the face springs back.
// A double pull has two slightly staggered releases and a barrel touch.
function liftPoints(ctx,pair){
  return material(ctx,pair?'take-pair':'take-one',.146,(x,s,noise)=>{
    const {abs,exp,min,sin}=Math;
    for(const offset of pair?[0,.013]:[0]){
      const snap=pair?(offset?.055:.044):.049;
      let low=0,mid=0,body=0;
      for(let i=Math.ceil(s*offset);i<x.length;i++){
        const t=i/s-offset,n=noise(),d=t-snap;
        mid+=.52*(n-mid);low+=.22*(n-low);body+=.048*(n-body);
        const grip=min(1,t*68)*exp(-abs(d)*(d>0?119:12));
        const rough=1+.37*sin(t*476)+.21*sin(t*1361+sin(t*807));
        const draw=grip*rough*(.177*(mid-low)+.39*(low-body)+.027*(n-mid));
        const tip=exp(-abs(d)*455)*(.355*(mid-low)+.088*(n-mid));
        const u=TAU*d;
        const face=d<0?0:min(1,d*902)*exp(-d*106)*(.091*sin(u*511)+.124*sin(u*213)+.28*low);
        const metal=offset&&d>0?(.031*sin(u*2638)+.013*sin(u*4043))*exp(-d*84):0;
        x[i]+=(pair?.78:1)*(draw+tip+face+metal)*min(1,(x.length-1-i)/98);
      }
    }
  });
}

// Short close-mic sounds. The softer parts of the walk are in the
// rolling sole rather than the heel. Vary both between the two shoes.
export function filmFoley(ctx,kind,rate=1){
  if(kind==='one'||kind==='pair')return liftPoints(ctx,kind==='pair');
  const breath=kind==='breath',right=rate>=1;
  return material(ctx,breath?'film-breath':right?'shoe-r':'shoe-l',breath?.68:.278,(x,s,noise)=>{
    const {exp,min,sin,abs}=Math;
    let low=0,mid=0,body=0;
    for(let i=0;i<x.length;i++){
      const t=i/s,n=noise(),u=TAU*t;
      mid+=.45*(n-mid);low+=.16*(n-low);body+=.058*(n-body);
      let sound;
      if(breath){
        sound=sin(min(1,t*4)*1.57)*(1-t/.68)**1.57*(.128*(low-body)+.033*(mid-low));
      }else{
        const sole=t-(right?.049:.067);
        const heel=.148*sin((right?99:92)*u)+.067*sin(u*178)*exp(-t*54)+.381*low+.102*(mid-low);
        const roll=sole<0?0:sole*178*exp(-sole*34)*(.082*low+.065*body+.015*(mid-low));
        const brush=exp(-abs(sole-.007)*27)*(.032*(mid-low)+.031*low+.007*(n-mid));
        sound=heel*exp(-t*43)+roll+brush;
      }
      x[i]=sound*min(1,t*696,(x.length-1-i)/261);
    }
  },breath?43:right?338:793);
}

// A short stereo return for the stage microphone. The isolated send
// meets the dry hit before the SFX fader, so speech also ducks the tail.
const returns=new WeakMap();
export function boardReturn(ctx,bus,room){
  const current=returns.get(ctx);
  if(current?.room===room&&current.bus===bus)return current.node;
  current?.node.disconnect();
  const [,lag,decay,level]=room,s=ctx.sampleRate;
  const offset=Math.round(lag*.001*s),n=Math.ceil(decay*.001*s),pole=1-Math.exp(-13000/s);
  const ir=ctx.createBuffer(2,n+offset,s);
  for(let side=0;side<2;side++){
    const x=ir.getChannelData(side),noise=seedNoise(decay+37*side);
    let lp=0,power=0;
    for(let i=0;i<n;i++){
      lp+=pole*(noise()-lp);
      const envelope=1-i/n;
      const v=lp*envelope**3*Math.min(1,i/(s*.018));
      x[offset+i]=v;power+=v*v;
    }
    // Match diffuse energy across lengths, then add three early reflections.
    const scale=level*.53/Math.sqrt(power);
    for(let i=offset;i<x.length;i++)x[i]*=scale;
    x[offset+Math.round(side*s*.0013)]+=level*.34;
    x[offset+Math.round((.0083-side*.0021)*s)]-=level*.21;
    x[offset+Math.round((.0162+side*.0031)*s)]+=level*.16;
  }
  const node=ctx.createConvolver();
  node.normalize=false;node.buffer=ir;node.connect(bus);
  returns.set(ctx,{room,bus,node});
  return node;
}

// Lower knocks used for the initial wire rebound and the floor clatter.
// Settled darts use the score-independent sisal layer above.
export function impactBuffer(ctx,kind='S') {
  const base=({BULL:88,T:108,D:124,MISS:83})[kind]||99;
  return material(ctx,'board-'+base,.245,(x,s,hiss)=>{
    let low=0,mid=0,slow=0;
    for(let i=0;i<x.length;i++){
      const t=i/s,n=hiss(),u=t*TAU;
      low+=.24*(n-low);mid+=.62*(n-mid);slow+=.052*(n-slow);
      const point=(.61*(mid-low)+.34*(n-mid))*Math.exp(-t*335);
      const grain=(.57*(low-slow)+.86*slow)*Math.exp(-t*62);
      const motion=base*u+1.57*(1-Math.exp(-t*113));
      const core=.35*Math.sin(motion)*Math.exp(-t*39);
      const rim=.167*Math.sin(2.12*motion+.41)*Math.exp(-t*58);
      const box=.079*Math.sin(429*u)*Math.exp(-t*74)+.039*Math.sin(807*u)*Math.exp(-t*102);
      const flex=t>.014?(mid-low)*.14*Math.sin(u*27)*Math.exp(-t*36):0;
      x[i]=Math.min(1,i/8)*Math.tanh(1.25*(point+core+grain+rim+box+flex));
    }
  });
}

// The front microphone catches a much shorter event. A shaft glancing
// off a flight makes two papery ticks. A barrel excites ringing steel.
export function playContact(ctx,target,kind,x,variation=0,pickup=null){
  if(kind!=='barrel'&&kind!=='flight')return;
  const metal=kind==='barrel';
  const b=material(ctx,kind,.18,(data,s,rand)=>{
    let low=0,slow=0;
    for(let i=0;i<data.length;i++){
      const t=i/s,n=rand(),u=TAU*t;
      low+=.41*(n-low);slow+=.15*(n-slow);
      const slap=Math.exp(-t*385)+.61*Math.exp(-Math.abs(t-.013)*426);
      if(metal){
        const ring=.142*Math.sin(2641*u)*Math.exp(-t*51)+.076*Math.sin(4817*u)*Math.exp(-t*78);
        data[i]=ring+.2*(n-low)*slap+.036*Math.sin(1275*u)*Math.exp(-t*42);
      }else{
        const brush=.26*(low-slow)*Math.exp(-t*45)*Math.sin(t*351);
        data[i]=(.19*(n-low)+.3*low)*slap+brush+.075*Math.sin(1592*u)*Math.exp(-t*89);
      }
    }
  });
  // A dart grazes its neighbour just before it seats. The two hits
  // arrive from the same point on the board, inside a single frame.
  if(pickup)return play(ctx,b,pickup.input,{time:metal?.003:0,pan:pickup.pan,level:pickup.trim*(metal?.83:1.05),rate:1+variation*.023});
  return play(ctx,b,target,{time:metal?.007:.012,level:metal?.84:1,pan:Math.max(-.7,Math.min(.7,x*.33)),rate:1+variation*.023});
}

// The wall, backboard and compressed sisal ring for different lengths
// after the same short pressure pulse. Settling grain keeps exciting the
// faster modes for a few milliseconds as the point runs out of travel.
function homeFace(ctx,take){
  return material(ctx,'home-'+take,.174,(x,s,noise)=>{
    const {exp,sin,cos,min,abs,tanh}=Math;
    const mode=(hz,loss)=>{
      const f=TAU*hz/s,d=exp(-loss/s),a=2*d*cos(f),b=d*d,c=sin(f);
      let last=0,before=0;
      return drive=>{
        const next=a*last-b*before+drive*c;
        before=last;last=next;
        return next;
      };
    };
    const wall=mode(156+8*noise(),49),box=mode(382+52*noise(),65);
    const back=mode(532+51*noise(),91),face=mode(766+84*noise(),137);
    const bar=mode(258+14*noise(),62),brass=mode(1178+114*noise(),162);
    const tap=mode(2505+353*noise(),178),point=mode(3711+510*noise(),183);
    const depth=.0046+.00197*noise(),seat=Math.round(depth*s),pin=.00081+.00027*noise();
    const bracket=depth+.0104+.0045*noise(),weight=.72+.21*noise();
    let low=0,mid=0,body=0,air=0,felt=0,drift=0;
    for(let i=0;i<x.length;i++){
      const t=i/s,n=noise(),u=TAU*t,late=t-bracket;
      mid+=.53*(n-mid);low+=.164*(n-low);body+=.036*(n-body);felt+=.14*(low-felt);
      const bite=exp(-abs(t-pin)*843)+.56*exp(-abs(t-depth)*926);
      const tip=(.19*(n-mid)+.35*(mid-low))*bite;
      const steel=.008*tap(n*bite)+.005*point(n*bite);
      const press=exp(-abs(t-depth)*(t<depth?386:81));
      const grain=.95+.21*sin(u*169)+.24*sin(u*86);
      const rub=(1.09*(low-body)+.31*(mid-low)+.64*felt)*grain*press;
      const knock=exp(-abs(late)*(late<0?412:135));
      const strike=i===seat?1:0,drive=strike+.104*n*press;
      const load=drive+weight*.102*n*knock;
      const mount=.152*wall(.23*load+.77*strike)+.159*box(load)+.137*back(load)+
        .086*face(drive)+.112*bar(load)+.036*brass(drive);
      // Close walls and a low ceiling, with early returns at 6–33 ms.
      air+=.32*(x[i-157]||0)-.51*air;
      const early=air*.33-.115*(x[i-252]||0)+.092*(x[i-426]||0)
        -.074*(x[i-313]||0)+.062*(x[i-613]||0)+.042*(x[i-798]||0);
      const pressure=tanh(1.61*(tip+steel+rub+mount+(.61*low+.44*felt)*knock)+early);
      drift+=.021*(pressure-drift);
      x[i]=min(1,i/6,(x.length-1-i)/217)*(pressure-drift);
    }
  },5809+9361*take);
}

// A single wall bracket and a rug. The short grip cues still mark the
// timing window. Closing this feed also silences pending bounces.
export function homeBoard(ctx,master){
  const bus=ctx.createGain();
  bus.gain.value=.88;
  bus.connect(master);
  let hand=0,land=0;
  const rates=[1.023,.987,.956,1.041,.998,.976,1.009];
  const side=x=>Math.max(-.13,Math.min(.13,x*.09));
  return {
    bus,
    close(){bus.gain.setTargetAtTime(0,ctx.currentTime,.008);},
    hold(pan){play(ctx,atLine(ctx,'lock',hand%3),bus,{rate:[.86,.93,.98][hand%3],level:.46,pan});},
    tick(pan,sweet,late){
      play(ctx,atLine(ctx,'lift',0),bus,{start:.011,length:.048,attack:.003,fade:.017,
        rate:late?.53:sweet?1.15:.79,level:sweet?.73:.46,pan:pan*.61});
    },
    release(pan){
      hand=(hand+1)%42;
      play(ctx,foley(ctx,'release',hand%7),bus,{rate:[1.03,.955,1.11,.92,1.07,.987][hand%6],
        level:.34,pan:pan*.61,attack:.007});
      play(ctx,atLine(ctx,'lift',hand%3),bus,{rate:1.07,level:.41,pan});
    },
    strike(x){
      // Keep contact just ahead of the point. Never encode ring or score.
      land=(land+1)%56;
      play(ctx,homeFace(ctx,land%8),bus,{time:.007,rate:rates[land%7],pan:side(x),level:.964});
    },
    graze(kind,x){
      playContact(ctx,bus,kind,x,land%5-2,{input:bus,trim:1.05,pan:side(x)});
    },
    wire(bounce){
      if(!bounce)return;
      const rate=rates[hand%7],flick=foley(ctx,'wire');
      play(ctx,flick,bus,{level:.91,rate});
      play(ctx,homeFace(ctx,hand%8),bus,{time:.005,level:.51,rate:1.12*rate});
      // The shaft lands on carpet and the point follows. No second clang.
      play(ctx,filmFoley(ctx,'step',rate),bus,{time:.37+.019*rate,pan:.13,rate:1.97*rate,level:.48});
      play(ctx,flick,bus,{time:.429,pan:.15,rate:.88*rate,level:.157});
    }
  };
}

// At the line the hand is almost against the microphone. Small dry
// contacts stay to one side. Air and the vane pass closer to centre.
// The same noises must be available before any files have arrived.
export function atLine(ctx,kind,variant=0){
  const breath=kind==='breath',lock=kind==='lock',tick=kind==='tick';
  return material(ctx,'line-'+kind+variant,breath?1.04:lock?.145:tick?.088:.204,(x,s,noise)=>{
    const {sin,exp,min,max,abs}=Math;
    let low=0,mid=0,body=0,high=0;
    // Two low-Q resonances track the moving mouth shape. No oscillators.
    const formant=()=>{
      let lp=0,bp=0;
      return (sample,hz,q)=>{
        const f=2*sin(Math.PI*hz/s);
        lp+=f*bp;
        bp+=f*(sample-lp-bp/q);
        return bp;
      };
    };
    const throat=formant(),mouth=formant();
    for(let i=0;i<x.length;i++){
      const t=i/s,n=noise(),u=TAU*t;
      body+=.049*(n-body);low+=.151*(n-low);mid+=.38*(n-mid);high+=.76*(n-high);
      const air=low-body,cloth=mid-low,edge=high-mid;
      let v;
      if(breath){
        // A short draw through the nose and one longer, open exhale.
        const intake=sin(Math.PI*min(1,t/.285))**1.62;
        const out=max(0,t-.279),a=out*6.3;
        const flow=a*exp(1-a)*(1+.049*sin(7.4*u)+.025*sin(18.3*u));
        const open=exp(-2.45*out);
        const floor=throat(n,315+250*open-184*intake,1.8);
        const airBand=mouth(n,741+418*open+763*intake,2.43);
        v=(.029*cloth+.017*floor+.033*airBand)*intake+
          (.085*floor+.019*body+.027*airBand*open+.013*cloth*open)*flow;
      }else if(tick){
        // A fingertip shifts at the timing mark. Keep the high and low
        // passes distinct, without another hard attack next to the release.
        const glide=t*124*exp(1-t*124);
        v=(.056*air+.052*cloth+.023*edge+.022*sin(u*774)+.011*sin(u*1265))*glide;
      }else if(lock){
        const rib=t*46*exp(1-t*46)*(.83+.17*sin(u*(196-650*t+9*variant)));
        const touch=t*183*exp(1-t*183);
        v=(.063*cloth+.059*air+.019*edge)*rib+
          (.023*sin(448*u)+.019*sin(1143*u)+.068*cloth+.052*air)*touch;
      }else{
        // A padded grip near the ear. Leave space for the air
        // falling away in the independent vane pass.
        const glide=t*(37+12*variant),press=glide*exp(1-glide);
        const roll=exp(-abs(t-.017-.007*variant)*233);
        v=(.109*body+.087*air+.012*cloth)*press+
          (.074*edge+.093*cloth+.082*air)*roll;
      }
      x[i]=v*min(1,t*(breath?60:530),(x.length-1-i)/(breath?2800:110));
    }
  },1471+variant*194+(lock?112:tick?228:0));
}

// The thumb slips first. Most of the sound is a short rush of air
// past the ear and a later, quieter fold in the sleeve. Vary their
// spacing independently of pitch, without touching gameplay RNG.
function releasePass(ctx,take){
  return material(ctx,'release-'+take,.232,(x,s,noise)=>{
    const {min}=Math;
    const {pad,tip,sleeve,shape,level}=[
      {pad:.013,tip:.032,sleeve:.088,shape:.68,level:.94},
      {pad:.009,tip:.041,sleeve:.064,shape:.45,level:1.14},
      {pad:.022,tip:.067,sleeve:.109,shape:.21,level:.82},
      {pad:.011,tip:.024,sleeve:.057,shape:.94,level:1.09},
      {pad:.019,tip:.063,sleeve:.130,shape:.44,level:.97},
      {pad:.012,tip:.031,sleeve:.074,shape:.86,level:.78},
      {pad:.013,tip:.054,sleeve:.098,shape:.54,level:1.08}
    ][take];
    // Densely spaced knurling and then the broader, soft-edged
    // puff of the flights. The cuff moves once the arm is open.
    const bell=t=>1/(1+t*t);
    let low=0,mid=0,high=0,body=0,air=0,silk=0;
    for(let i=0;i<x.length;i++){
      const t=i/s,n=noise();
      low+=.141*(n-low);mid+=.37*(n-mid);high+=.757*(n-high);body+=.042*(n-body);
      const grain=mid-low,edge=high-mid;
      const touch=bell((t-pad)*373)+.62*bell((t-pad-.005-shape*.006)*467);
      const lift=bell((t-tip)*(t<tip?93:49));
      const flutter=bell((t-sleeve)*54)+.41*bell((t-sleeve-.033)*96);
      // A lightly damped, sliding noise band gives direction to the
      // pass without a pitched whistle.
      const width=.48-.31*shape-.51*t;
      silk+=width*air;
      air+=width*(n-silk-air*.79);
      const slip=touch*(.211*edge+.169*grain)*shape;
      const vane=lift*(.134*air+.15*(low-body)+.114*body);
      const cloth=flutter*(.165*body+.104*(low-body)+.045*grain);
      x[i]=level*(slip+vane*(.54+.36*shape)+cloth*(1.13-.81*shape))*
        min(1,i/64,(x.length-i-1)/380);
    }
  },144221+take*13817);
}

export function foley(ctx,kind,take=0) {
  if(kind==='release')return releasePass(ctx,take);
  const duration=({chalk:.208,wire:.292,pulse:.405,bell:.6})[kind]||.136;
  return material(ctx,'hand-'+kind,duration,(x,s,noise)=>{
    const {sin,exp,min,abs}=Math;
    let mid=0,low=0,body=0;
    for(let i=0;i<x.length;i++){
      const t=i/s,u=t*TAU,n=noise();
      mid+=.68*(n-mid);low+=.28*(n-low);body+=.072*(n-body);
      const fibre=mid-low,air=low-body,snap=n-mid;
      let v;
      if(kind==='chalk'){
        const stroke=exp(-abs(t-.034)*43)+.71*exp(-abs(t-.111)*37);
        const grain=.66+.21*sin(u*79+sin(u*39))+.16*sin(u*109);
        const rub=.059*fibre+.045*air+.03*snap;
        v=stroke*grain*(rub+.009*sin(u*(1195+180*t)))+.11*air*exp(-t*274);
      }else if(kind==='pulse'){
        const heart=t<.175?t:t-.175;
        const beat=heart*85*exp(1-heart*85)*(t<.175?1:.61);
        v=beat*(.158*sin(heart*369+.42)+.046*sin(heart*752)+.029*body);
      }else if(kind==='wire'){
        // Inharmonic partials are shortest at the top of the spectrum.
        const scrape=exp(-abs(t-.014)*125)+.61*exp(-abs(t-.036)*206);
        v=(.34*fibre+.31*snap+.23*low)*exp(-t*304)+.128*sin(164*u)*exp(-t*76)
          +.116*sin(2562*u)*exp(-t*63)+.058*sin(4286*u)*exp(-t*81)
          +(.057*sin(1954*u)+.127*fibre+.096*air)*scrape;
      }else if(kind==='bell'){
        const rim=(.062*sin(u*880)+.029*sin(u*888))*exp(-t*10.4);
        v=rim+.04*sin(u*1759)*exp(-t*16)+.025*sin(u*2449)*exp(-t*23)+.11*fibre*exp(-t*218);
      }else{
        // Thumb against the grip, then a smaller, brighter timing cue.
        const tick=kind==='tick';
        const pitch=tick?783:470;
        v=(.11*low+.173*fibre+.054*snap)*exp(-t*225)+
          (.061*sin(u*pitch)+.048*sin(u*pitch*1.984)+.035*sin(u*pitch*3.35))*exp(-t*(tick?81:59));
      }
      x[i]=v*min(1,i/6,(x.length-1-i)/120);
    }
  });
}

// Shoe taps on the wood floor. Each has an initial heel, a softer sole
// and a breath of reflected noise from the back of the room.
export function walkSound(ctx,kind){
  return material(ctx,'entrance-'+kind,kind==='bell'?1.12:.47,(x,s,noise)=>{
    let low=0,mid=0;
    for(let i=0;i<x.length;i++){
      const t=i/s,n=noise(),e=t*TAU;
      low+=.12*(n-low);mid+=.43*(n-mid);
      const transient=(n-mid)*Math.exp(-t*300),attack=Math.min(1,932*t);
      let sound=0;
      if(kind==='step'){
        const heel=.18*Math.sin(96*e)*Math.exp(-41*t)+.47*low*Math.exp(-57*t)+.18*transient;
        const sole=t<.055?0:(.22*low+.041*(mid-low))*Math.exp(-33*(t-.055));
        sound=heel+sole+.025*mid*Math.exp(-Math.abs(t-.086)*31);
      }else if(kind==='bell'||kind==='china'){
        const bell=kind==='bell',w=bell?1340:1765;
        sound=.11*transient+.137*Math.sin(w*e)*Math.exp(-t*(bell?6.2:20))+
          .066*Math.sin(w*e*1.0064)*Math.exp(-t*(bell?9:23))+
          .043*Math.sin(2.69*w*e)*Math.exp(-19*t)+.021*Math.sin(4.31*w*e)*Math.exp(-45*t);
      }else if(kind==='cloth'){
        sound=.093*(mid-low)*Math.min(1,t*13)*Math.exp(-t*9.2);
      }else if(kind==='token'){
        sound=.13*transient+.076*Math.sin(2398*e)*Math.exp(-18*t)+.041*Math.sin(3585*e)*Math.exp(-16*t);
      }else if(kind==='wood'){
        sound=.32*transient+.24*Math.sin(e*893)*Math.exp(-145*t)+.095*Math.sin(e*1323)*Math.exp(-113*t);
      }else{
        sound=.28*transient+.19*Math.sin(e*3293)*Math.exp(-226*t)+.12*Math.sin(e*4535)*Math.exp(-197*t);
      }
      x[i]=sound*attack;
    }
  });
}

function stageSounds(ctx,bus,id,pace,stride){
  const at=(kind,time,level,rate=1,pan=.24)=>play(ctx,walkSound(ctx,kind),bus,{time,level,pan,rate});
  for(let i=1;i<=3;i++)at('step',.46*i*stride-.029,.38+i*.11,.95-.035*stride+.07*(i%2),.22+.15*(i%2));
  if(id==='dot'||id==='lex'||id==='frank'){
    const metronome=id==='frank';
    const period=metronome?pace:.5;
    for(let i=1;i*period<2.55;i++){
      if(i*period>1)at(metronome?'wood':'tick',period*i,.53,i%2?.91:1.05);
    }
  }else if(id==='riff'){
    at('cloth',1.63,.57,.86,-.12);
  }else if(id==='sid'){
    // A two-note bus bell, then a paper bag against his sleeve.
    at('bell',1.46,.47,.66);at('bell',1.66,.43,.885);at('cloth',2.13,.83,1.18);
  }else if(id==='pip')at('bell',1.66,.69);
  else if(id==='big_dave'||id==='silk'||id==='nora')at('china',id==='nora'?2.21:1.65,.48,id==='big_dave'?.65:1.04);
  else if(id==='flash')for(const t of [1.64,2.23])at('wood',t,.69,1.29);
  else if(['ida','pat','raf','zap','kit','pearl'].includes(id)){
    at('token',1.43,.45);at('token',1.485,.38,1.21);
  }else at('cloth',1.22,.91);
}


// Same club tune arranged for six line-ups. A break in the phrase
// leaves room for the watch, bell or other accent on the entrance.
const sections={
  keys:'dot steady_eddie pub_shark mo ida frank pat vera',
  organ:'big_dave len brock basil alf pip nell silk',
  horns:'sal gus treble_hunter marge remy raf chip sid',
  guitar:'rory flash rhea joy kit nervy_nigel vito riff',
  synth:'zap dino pearl ada stan ivy tess',
  glass:'flo nora ice gauge reg ezra eli lex'
};
const chair=new Map(Object.entries(sections).flatMap(([part,list])=>list.split(' ').map(id=>[id,part])));
const phrases=[
  [0,7,10,12], [7,10,15,12], [0,5,10,7], [12,10,7,0],
  [0,3,5,12], [0,10,7,12], [7,5,3,0], [0,7,5,10]
];
export function walkScore(id,beat=.45,stride=1){
  const key=[...String(id)].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
  const speed=Math.max(.155,Math.min(.26,beat*.33+.067));
  return {id,part:chair.get(id)||'keys',pace:beat,stride,phrase:(id==='dot'?0:id==='flash'?4:key%8),
    bright:key%3===1,beat:speed,tonic:[98,110,123.47,130.81][(key>>>3)%4]};
}

export function instrument(ctx,part){
  return material(ctx,'live-'+part,1.34,(x,s,r)=>{
    const {sin,exp,min,tanh}=Math;
    for(let i=0;i<x.length;i++){
      const t=i/s,u=TAU*t,w=u*220;
      const edge=exp(-7.6*t);
      const attack=min(1,t*(part==='horns'?39:169));
      const pluck=r()*.022*exp(-185*t);
      let a;
      if(part==='horns'){
        const v=w-.18*sin(14*t)-2.65*(1-exp(-45*t))+.115*sin(34*t);
        const brass=sin(v)+.73*sin(v*2)+.56*sin(v*3)+.42*sin(v*4)+.26*sin(v*5)+.16*sin(v*6);
        a=.145*tanh(.86*brass)*exp(-3.5*t)*min(1,1.64*exp(-4*t))+.043*sin(v*.501)*exp(-4*t);
      }else if(part==='organ'){
        const v=w+.094*sin(41.3*t);
        const drawbar=sin(v)+.56*sin(1.5*v)+.53*sin(2*v)+.3*sin(3*v)+.22*sin(4*v);
        a=.091*drawbar*(.94+.12*sin(29.1*t))*exp(-4.2*t)+sin(6*v)*.039*exp(-21*t);
      }else if(part==='glass'){
        const reed=sin(w)+.51*sin(w*2.002)+.27*sin(3.014*w)*edge;
        a=.124*reed*exp(-3.62*t)+.047*sin(w*4.009)*exp(-12.42*t)+.043*sin(w*7.02)*exp(-27*t);
      }else if(part==='guitar'){
        const v=w+.14*sin(30*t)+.51*(1-exp(-22*t));
        const chord=.87*sin(v)+.63*sin(v*1.5+.1)+.39*sin(2.002*v)+.26*sin(v*2.99);
        a=.18*tanh(chord*(1.17+.85*edge))*exp(-4.83*t)+.071*edge*edge*r();
      }else if(part==='synth'){
        const v=w+.044*sin(23*t);
        const wide=sin(.994*v)+sin(1.011*v)+.49*sin(2.001*v)+.31*sin(3.03*v)*edge;
        a=.144*tanh(.61*wide)*exp(-3.4*t)+.065*sin(v*2+.68*edge*sin(5*v))*exp(-11*t);
      }else if(part==='bass'){
        const v=w+.66*(1-exp(-33*t));
        a=.222*tanh(.92*sin(v)+.43*sin(2*v)+edge*.24*sin(3*v))*exp(-6.09*t);
      }else{
        const tine=w+.44*sin(2*w)*exp(-23*t);
        a=.137*(sin(tine)+.38*sin(2.005*w)+.23*sin(3*w)*edge)*exp(-4.9*t);
      }
      x[i]=a*attack+pluck;
    }
  });
}
// Excite three lengths of string with the pick in a different place on
// each one. Damping at the bridge gradually takes the edge off the bite.
function roadieAmp(ctx){
  return material(ctx,'amp-take',1.36,(x,s,noise)=>{
    const {exp,tanh,min,round}=Math;
    for(const [frequency,delay,relative,pickup] of [[82.41,0,1,.169],[123.33,.005,.82,.207],[164.64,.009,.71,.238]]){
      const len=round(s/frequency-.34),pick=round(len*pickup),loop=new Float32Array(len);
      let loss=0,mid=0;
      for(let k=0;k<len;k++){
        mid+=.87*(noise()-mid);
        loop[k]=mid+.53*Math.sin(TAU*k/len)+.37*Math.sin(TAU*k*2/len);
      }
      for(let i=round(delay*s),k=0;i<x.length;i++){
        const now=loop[k],next=loop[(k+1)%len];
        const signal=now-loop[(k+pick)%len]*.79;
        x[i]+=relative*signal;
        loss+=.73*(.82*now+.18*next-loss);
        loop[k]=.996*loss;
        k=(k+1)%len;
      }
    }
    // Clip above the cabinet resonance, then roll off towards 4 kHz.
    let bass=0,bias=0,cone=0,cap=0,body=0,edge=0;
    for(let i=0;i<x.length;i++){
      const t=i/s,v=x[i]+noise()*(.14*exp(-97*t)+.012*exp(-9*t));
      bass+=.049*(v-bass);
      const pre=tanh(2.27*(v-.46*bass)+.09);
      bias+=.105*(pre-bias);
      const drive=tanh(4.3*pre-2.42*bias+.11);
      edge+=.021*(drive-edge);
      cone+=.71*(drive-edge-cone);
      cap+=.62*(cone-cap);body+=.081*(cap-body);
      x[i]=.176*(cap-.23*body)*min(1,t*847)*exp(-.87*t);
    }
  });
}
function levelCheck(ctx,bus,bass,drum,palms,cymbal){
  const amp=roadieAmp(ctx);
  // Two short muted notes, a low answer, then a ringing E that
  // the player turns down between 1.95 and 2.34 on the film clock.
  const cable=ctx.createGain(),now=ctx.currentTime;
  cable.connect(bus);
  cable.gain.setValueAtTime(1,now+1.94);
  cable.gain.linearRampToValueAtTime(.033,now+2.32);
  for(const [t,n,hold,force] of [
    [.021,0,.128,.97],[.193,0,.124,.71],[.364,3,.216,.96],
    [.697,0,.132,.98],[.869,0,.116,.74],[1.042,5,.272,1],
    [1.377,0,1.23,1.06]
  ]){
    const rate=2**(n/12);
    for(const side of [-1,1]){
      const lag=side===1?.0084:0;
      play(ctx,amp,cable,{time:t+lag,length:hold*rate,rate:rate*(1+.003*side),pan:.62*side,
        level:force*.63,attack:.001,fade:hold<.2?.048:.069});
    }
    play(ctx,bass,cable,{time:t+.008,rate:rate*.376,length:hold*.48,level:force*.62,fade:.047});
    play(ctx,drum,cable,{time:t-.002,level:.73*force});
  }
  for(const time of [.365,1.048]){
    play(ctx,palms,bus,{time,level:.94,pan:-.23});
    play(ctx,cymbal,bus,{time,level:.61,rate:.72,pan:.43});
  }
  play(ctx,cymbal,bus,{time:1.38,level:.97,rate:.51,pan:.19});
  for(const time of [2.008,2.120,2.212,2.292]){
    play(ctx,walkSound(ctx,'tick'),bus,{time,level:.25+.47*(time-2),rate:.79,pan:-.27});
  }
}
export function playTheme(ctx,out,{phrase,bright,beat,tonic,id,pace,stride,part},volume=1){
  const bus=ctx.createGain(),start=ctx.currentTime;
  bus.gain.value=volume;bus.connect(out);
  const note=instrument(ctx,part);
  const bass=instrument(ctx,'bass');
  const drum=material(ctx,'kick',.31,(x,s,r)=>{
    for(let i=0;i<x.length;i++){
      const t=i/s;x[i]=.28*Math.sin(TAU*(58*t+1.26*(1-Math.exp(-65*t))))*Math.exp(-21*t)+.13*r()*Math.exp(-190*t);
    }
  });
  const palms=material(ctx,'clap',.28,(x,s,r)=>{
    let lp=0;
    for(let i=0;i<x.length;i++){
      const t=i/s,n=r();lp+=.75*(n-lp);
      const env=Math.exp(-t*46)+Math.exp(-Math.abs(t-.024)*133)+Math.exp(-Math.abs(t-.043)*78);
      x[i]=.18*(n-lp)*env;
    }
  });
  const cymbal=material(ctx,'brush',.34,(x,s,r)=>{
    let prior=0;
    for(let i=0;i<x.length;i++){
      const t=i/s,n=r();x[i]=.071*(n-prior)*Math.min(1,t*261)*Math.exp(-28*t);prior=n;
    }
  });
  if(id==='riff')levelCheck(ctx,bus,bass,drum,palms,cymbal);
  else playClub(ctx,bus,{note,bass,drum,palms,cymbal,part,phrase,bright,beat,tonic});
  if(id)stageSounds(ctx,bus,id,pace,stride);
  bus.gain.setTargetAtTime(0,start+2.6,.1);
  return ()=>{
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setTargetAtTime(0,ctx.currentTime,.021);
  };
}
function playClub(ctx,bus,{note,bass,drum,palms,cymbal,part,phrase,bright,beat,tonic}){
  const soul=part==='keys'||part==='organ',solo=part==='glass';
  const hard=part==='guitar'||part==='horns';
  const pattern=soul?[.03,1.59,2,3.63]:solo?[0,1,2,4.11]:hard?[0,.98,2,3.04]:[0,1.5,2.5,3.5];
  const rate=pitch=>tonic*Math.pow(2,pitch/12)/110;
  const strike=(pitch,time,level,pan=0,octave=1)=>{
    play(ctx,note,bus,{time:beat*time,rate:octave*rate(pitch),level,pan});
  };
  const notes=phrases[phrase];
  notes.forEach((value,i)=>{
    const when=pattern[i],pan=(i-1.5)*.15;
    strike(value,when,i===3?.89:.79,pan);
    if(solo||part==='synth')strike(value,when+1.04,.21,-pan*1.8,1.006);
    if(part==='horns')strike(value,when+.05,.4,.37,.748);
    if(i===3&&soul)strike(value-12,when+.09,.56,-.22);
  });
  // The low strings give the attack some weight on speakers. The octave
  // double lets the same root come through a phone's small driver.
  const roots=soul?[[0,0],[7,3.55],[10,4.62],[0,6]]:
    solo?[[0,0],[7,4],[0,6]]:[[0,0],[0,1.5],[7,3],[0,4],[7,5.53],[0,6.51]];
  for(const [p,t] of roots){
    play(ctx,bass,bus,{time:t*beat,rate:rate(p)*.5,level:solo?.53:.79});
    play(ctx,bass,bus,{time:t*beat+.008,rate:rate(p),level:.32,pan:.18});
  }
  const last=soul?6:solo?6.03:6.52;
  const chord=[0,7,10,bright?16:15];
  chord.forEach((p,i)=>strike(p,last+i*.052,.44-i*.034,i*.31-.44,i===0?.5:1));
  if(part==='synth'){
    for(let i=0;i<7;i++)strike([12,15,19,22][i%4],4+.5*i,.37,.36*Math.sin(i*1.6));
  }
  const kicks=solo?[0,4]:soul?[0,3.56,6]:[0,1.56,3.5,4,6.5];
  for(const p of kicks)play(ctx,drum,bus,{time:beat*p,level:solo?.39:.71});
  for(const p of [2,6])play(ctx,palms,bus,{time:beat*p+.012,level:solo?.24:hard?.92:.64,pan:p===2?-.23:.27});
  for(let i=0;i<7;i++){
    const time=beat*(i+(soul&&i%2?.16:0));
    play(ctx,cymbal,bus,{time,rate:1+.18*(i%2),level:(solo?.21:.51)*(i%2?1:.56),pan:-.34});
  }
}
