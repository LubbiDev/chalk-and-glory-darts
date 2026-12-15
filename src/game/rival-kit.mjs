// Display-only equipment. All dimensions share the side camera's local frame.
// X increases towards the point. Bands are [start X, end X, colour] on the
// surface of the revolved profile. Flight art is ordered, on the +Y vane.
const metal={
  mint:['Mint satin','#a7c7bf'],duck:['Turquoise gloss','#36b7aa'],amber:['Orange enamel','#ec9134'],
  sky:['Sky enamel','#6fabc6'],berry:['Cherry red','#a8244b'],cloud:['Opal white','#bddce4'],
  violet:['Violet glaze','#643574'],marine:['Deep ocean','#16516e'],oyster:['Pale gold','#dcb991'],
  chalk:['Pearl white','#eee8d6'],ice:['Ice silver','#d1e3ed'],steel:['Brushed steel','#989ea6'],
  bright:['Bright steel','#cdd0d3'],nickel:['Satin nickel','#b6ada1'],pewter:['Warm pewter','#94877a'],
  basalt:['Black oxide','#292831'],slate:['Gunmetal','#434754'],smoke:['Smoked grey','#686471'],
  graphite:['Soft graphite','#383946'],blue:['Blued steel','#45556c'],navy:['Midnight blue','#203452'],
  brass:['Satin brass','#c8a164'],honey:['Amber brass','#bc883e'],bronze:['Aged bronze','#997353'],
  rose:['Rose copper','#c77e6b'],gold:['Gilt','#eab45b'],wine:['Oxblood','#722a42'],
  ink:['Ink blue','#18233f'],teal:['Petrol blue','#1b6768'],plum:['Plum enamel','#562e65'],
  jade:['Bottle green','#195a47'],rust:['Burnt sienna','#ad5138'],pearl:['Pearl grey','#b9bdc1']
};
const round=x=>Math.round(x*1000)/1000;
const paint=k=>metal[k]?.[1]||k;
const material=(name,shape,k,profile,bands)=>({name,shape,finish:metal[k][0],colour:paint(k),profile,bands});
const strip=([a,w,k])=>[a,round(a+w),paint(k)];
const bevels={
  'Bell collar':[[10.22,.425],[10.55,.375],[10.86,.375],[11.12,.43],[11.44,.43],[11.74,.356],[18.28,.348],[19.45,.317],[20.64,.191]],
  'Low step':[[10.2,.432],[10.45,.39],[11.1,.39],[11.24,.407],[18.6,.361],[20.15,.329],[20.8,.233]],
  'Fine taper':[[10.23,.425],[11.1,.401],[17.5,.35],[19.4,.313],[20.6,.225],[20.92,.128]],
  'Short collar':[[10.28,.447],[10.6,.447],[10.78,.363],[16.55,.363],[19.8,.326],[20.75,.213]],
  'Long collar':[[10.27,.433],[12.12,.43],[12.43,.377],[15.3,.375],[19.9,.306],[20.83,.205]],
  'Soft shoulder':[[10.31,.41],[10.9,.367],[11.6,.355],[13.5,.385],[18.9,.366],[20.25,.297],[20.82,.182]],
  'Straight':[[10.21,.415],[10.36,.39],[19.56,.39],[20.12,.345],[20.55,.292],[20.94,.184]],
  'Double step':[[10.2,.442],[10.8,.442],[10.99,.398],[11.6,.398],[11.82,.353],[19.1,.337],[20.62,.285],[20.92,.145]],
  'Round neck':[[10.26,.432],[10.57,.36],[10.9,.339],[11.4,.362],[12.07,.404],[18.5,.374],[20.19,.315],[20.7,.242]]
};
function point([name,k,shape,...marks]){
  const knots=[[10,.441],...bevels[shape],[21,0]];
  const bands=marks.map(strip);
  // A shallow turned recess follows each coloured line, so an unpainted
  // profile still reads in silhouette under the stage lights.
  const profile=knots.slice();
  for(const [x,last] of bands){
    const at=t=>{
      const i=knots.findIndex(row=>row[0]>t),[a,r]=knots[i-1],[b,s]=knots[i];
      return round(r+(s-r)*(t-a)/(b-a));
    };
    const a=x-.045,b=last+.045;
    for(let i=profile.length-1;i>=0;i--)if(profile[i][0]>=a&&profile[i][0]<=b)profile.splice(i,1);
    profile.push([a,at(a)],[x,round(at(x)-.036)],[last,round(at(last)-.036)],[b,at(b)]);
  }
  return material(name,shape,k,profile.sort((a,b)=>a[0]-b[0]),bands);
}
// Shoulder curves on either side of the sixteen fixed finger lands.
const shoulders={
  'Two decks':[[[-11.08,.83],[-10.86,.96],[-10.23,.96],[-10.06,.892],[-9.77,.892],[-9.5,1.082],[-8.94,1.082]],[[8.42,1.195],[8.71,1.162],[8.98,1.006],[9.32,1.006],[9.71,.756]]],
  'Torpedo':[[[-10.87,.86],[-10.07,.95],[-9.45,1.06],[-8.91,1.11]],[[8.45,1.22],[8.9,1.14],[9.32,1.003],[9.74,.785]]],
  'Straight':[[[-11.12,.83],[-10.84,.975],[-10.53,1.09],[-10.37,1.12]],[[8.45,1.22],[9.14,1.152],[9.45,.982],[9.81,.675]]],
  'Pear':[[[-10.85,.788],[-10.26,.777],[-9.8,.819],[-9.25,.94],[-8.64,1.07]],[[8.47,1.222],[8.96,1.138],[9.43,1.021],[9.84,.813]]],
  'Twin shoulder':[[[-11.21,.82],[-10.88,1.09],[-10.29,1.09],[-10.17,.95],[-9.37,.95],[-9.1,1.117]],[[8.45,1.197],[8.65,1.01],[8.9,.987],[9.04,1.064],[9.36,.963],[9.7,.77]]],
  'Scallop':[[[-11.15,.89],[-10.86,1.025],[-10.48,1.041],[-10.03,.911],[-9.52,.854],[-9.11,.914],[-8.62,1.03]],[[8.55,1.187],[9.01,.966],[9.67,.715]]],
  'Taper':[[[-11.19,.804],[-10.23,.895],[-8.58,1.073]],[[8.31,1.146],[8.88,.962],[9.77,.67]]],
  'Round nose':[[[-11.06,.807],[-10.45,.811],[-10.01,.975],[-9.78,1.015],[-9.74,1.064]],[[8.48,1.18],[8.94,1.14],[9.39,1.046],[9.69,.91],[9.88,.753]]],
  'Flat shoulder':[[[-11.25,.762],[-10.85,.772],[-10.82,.916],[-10.44,.916],[-10.4,1.065],[-9.2,1.065]],[[8.37,1.182],[8.65,1.182],[8.75,1.012],[9.31,1.012],[9.45,.805],[9.8,.661]]]
};
// Recesses are listed from the trailing edge of each ring. Depth is
// measured down from its raised surface. Four letters describe four groups.
const cuts={
  a:[[.06,.14],[.42,.14],[.494,.066]],
  b:[[.07,.068],[.148,.205],[.309,.205],[.463,.082]],
  c:[[.054,.102],[.181,.102],[.219,.066],[.296,.066],[.338,.135],[.452,.135]],
  d:[[.07,.094],[.23,.192],[.38,.192],[.481,.095]],
  e:[[.121,.074],[.255,.097],[.388,.074]],
  f:[[.048,.214],[.248,.214],[.304,.126],[.462,.126]],
  g:[[.063,.093],[.214,.093],[.327,.208],[.428,.208]],
  h:[[.08,.175],[.183,.175],[.239,.071],[.423,.071]]
};
// The last two lands sit ahead of the middle finger. Carry the chosen
// shoulder back into them, leaving the fourteen contact lands unchanged.
const rake={'Two decks':-.061,'Torpedo':-.095,'Straight':-.022,'Pear':.012,'Twin shoulder':-.053,
  'Scallop':-.107,'Taper':-.145,'Round nose':.007,'Flat shoulder':-.079};
function barrel([name,k,shape,sequence,...enamel]){
  const [rear,nose]=shoulders[shape],delta=rake[shape];
  const profile=[[-11.4,.751],...rear,[-8.05,1.12]];
  const bands=[];
  for(let j=-8;j<8;j++){
    const r=1.25+.10*Math.sin(j*.32)+(j===6?delta*.45:j===7?delta:0),recess=cuts[sequence[Math.floor((j+8)/4)]];
    for(const [u,depth] of recess)profile.push([j+u,r-depth]);
    profile.push([j+.53,r],[j+1,r],[j+1.016,r-.044]);
    for(const [ring,colour] of enamel){
      if(ring!==j)continue;
      const [a]=recess[0],[b]=recess.at(-1);
      bands.push([round(j+a+.009),round(j+b-.009),paint(colour)]);
    }
  }
  profile.push([8.06,1.248+delta],[8.25,1.204+delta],
    ...nose.map(([x,r])=>[x,r+delta*(10-x)/1.75]),[9.985,.54],[10.045,.447]);
  return material(name,shape,k,profile,bands);
}
const sockets={
  'Spool':[[.035,.946],[.135,.946],[.213,.79],[.6,.742],[.664,.931],[.743,.931],[.836,.817]],
  'Plain':[[.02,.922],[.27,.895],[.9,.832]],
  'Beaded':[[.04,.857],[.18,.89],[.28,.99],[.37,.99],[.49,.9],[.82,.822]],
  'Flared':[[.06,1.01],[.17,1.008],[.42,.883],[.62,.829],[.86,.82]],
  'Slim':[[.04,.787],[.32,.783],[.68,.74],[.94,.804]],
  'Twin rim':[[.04,.896],[.14,.94],[.2,.94],[.24,.857],[.32,.857],[.38,.94],[.45,.94],[.49,.845],[.93,.819]],
  'Bell':[[.07,.987],[.27,.892],[.48,.789],[.68,.77],[.85,.803]],
  'Step':[[.09,.929],[.32,.929],[.375,.87],[.6,.87],[.638,.801],[.84,.801]],
  'Waisted':[[.04,.936],[.2,.9],[.35,.768],[.53,.706],[.72,.763],[.92,.803]]
};
function stem([name,k,shape,tail,stop,...marks]){
  const profile=[[-tail,0],[-tail,.71]];
  for(const [u,r] of sockets[shape])profile.push([round(-tail+u*(tail-17.6)),r]);
  profile.push([-17.6,.817],[-16.85,.807]);
  if(shape==='Flared')profile.push([-16.51,.852],[-16.19,.852],[-16.02,.81]);
  if(shape==='Bell')profile.push([-16.21,.723],[-15.26,.771]);
  if(shape==='Twin rim')profile.push([-16.58,.805],[-16.41,.848],[-16.26,.848],[-16.16,.791],[-15.83,.791],[-15.71,.838],[-15.53,.838],[-15.4,.789]);
  // The spare hand slides up to this shallow collar before the transfer.
  profile.push([-15,.785],[-14.68,.805],[-13.2,.788],[-12.39,.841],[-11.85,.841],[-11.4,.742],[-10,.724]);
  return material(name,shape,k,profile,[[-17.47,-17.04,paint(stop)],...marks.map(strip)]);
}
// A wing is traced from the slot, round the upper edge to the trailing
// corner. Coordinates are proportions of the chosen span and height.
const wings={
  'Speaker cab':[[.192,.706],[.27,.918],[.307,.972],[.472,.994],[.823,1],[.895,.971],[.946,.906],[.978,.267],[1,.166]],
  'Ticket punch':[[.214,.754],[.278,.918],[.33,.971],[.601,1],[.88,.992],[.924,.96],[.956,.865],[.973,.71],[.932,.645],[.918,.572],[.934,.493],[.983,.432],[1,.245],[.96,.147]],
  'Round':[[.22,.735],[.295,.846],[.435,.942],[.59,.992],[.704,1],[.81,.961],[.91,.853],[.974,.684],[1,.455],[.985,.269],[.917,.119]],
  'Square':[[.224,.766],[.301,.936],[.46,.979],[.648,1],[.9,.999],[.931,.966],[1,.154]],
  'Pear':[[.207,.631],[.297,.793],[.462,.93],[.633,.986],[.752,1],[.849,.962],[.935,.868],[.99,.68],[1,.539],[.986,.394],[.92,.228],[.804,.109]],
  'Crest':[[.23,.783],[.279,.873],[.443,.956],[.628,1],[.887,.98],[.907,.866],[1,.215],[.966,.134]],
  'Kite':[[.229,.708],[.328,.872],[.598,1],[.831,.886],[1,.467],[.944,.238],[.873,.127]],
  'Shield':[[.217,.714],[.306,.88],[.488,.968],[.67,1],[.863,.948],[.944,.76],[.975,.349],[1,.225],[.934,.135]],
  'Fan':[[.228,.708],[.3,.838],[.42,.944],[.535,.98],[.598,.942],[.688,1],[.78,.972],[.825,.895],[.894,.915],[.96,.755],[1,.24],[.935,.149]],
  'Swift':[[.234,.674],[.343,.833],[.527,.939],[.754,1],[.97,.907],[.933,.662],[1,.318],[.86,.146]],
  'Standard':[[.216,.757],[.248,.826],[.35,.897],[.56,.977],[.735,1],[.878,.985],[1,.166]]
};
function flight([name,shape,finish,width,height],colour,layers,shoulder=17.62){
  const xx=u=>round(-shoulder-width*u),yy=v=>round(.18+(height-.18)*v);
  const edge=wings[shape],foot=edge.at(-1)[0];
  const outline=[[xx(0),.18],...edge.map(([u,v])=>[xx(u),yy(v)]),[xx(foot===1?1:foot-.045),.18]];
  const art=layers.map(([ink,...coords])=>{
    const points=[];
    for(let j=0;j<coords.length;j+=2)points.push([xx(.815-.47*coords[j]/24),yy(.808-.588*coords[j+1]/12)]);
    return {colour:ink==='field'?colour:paint(ink),points};
  });
  return {name,shape,finish,colour,outline,art};
}
// Artwork occupies a 24 by 12 panel, with its top left at (0,0).
const sets={
  riff:soundcheck,
  sid:{
    name:'The 119 Home',
    story:'The 119 is Sid’s last bus home. Ask him for the stops and he’ll give you treble 19, treble 12, double 13.',
    point:['Exact Fare','slate','Bell collar',[11.14,.24,'gold'],[14.92,.2,'gold'],[15.45,.2,'gold']],
    barrel:['Double Decker','teal','Two decks','hagf',[-7,'#ffb928'],[-6,'#ffb928'],[-2,'#ff6753'],[2,'#ff6753'],[5,'#ffb928'],[6,'#ffb928']],
    stem:['Bell Cord','basalt','Spool',26.12,'#ffb928',[-16.52,.38,'#ff6753'],[-14.46,.87,'#ffb928'],[-12.73,.24,'#ffb928']],
    flight:['Order 119','Ticket punch','Saffron satin',15.21,6.08],colour:'#ffb928',
    art:[
      ['#054651',-4,-1.7,23.6,-1.7,27,12.5,-4,12.5],
      ['#ff6753',22,-1.7,23.6,-1.7,27,12.5,25.4,12.5],
      ['#fff0c9',-2,0,22,0,22,4,20.8,6,22,8,22,11,-2,11,-2,8,-.8,6,-2,4],
      ['#102428',.7,3,3,1.25,5,1.25,5,8,6,8,6,9.75,.8,9.75,.8,8,2.55,8,2.55,4,.7,5],
      ['#102428',7,3,9.3,1.25,11.3,1.25,11.3,8,12.3,8,12.3,9.75,7.1,9.75,7.1,8,8.85,8,8.85,4,7,5],
      ['#102428',13.5,2.6,15,1.25,18.6,1.25,20,2.6,20,8.1,18.35,9.75,13.75,9.75,13.75,8,17.6,8,17.6,6.6,14.8,6.6,13.5,5.3],
      ['#fff0c9',15.8,3,17.6,3,17.6,4.9,15.8,4.9]
    ]
  },
  big_dave:{
    name:'Closing Time',
    story:'Dave has rubbed the pewter smooth between two brass bands. The pint on the flight is still full at closing time.',
    point:['Cellar Line','slate','Low step',[11.54,.45,'brass'],[16.4,.3,'steel']],
    barrel:['The Last Round','pewter','Torpedo','beeb',[-7,'brass'],[-6,'basalt'],[4,'basalt'],[5,'brass']],
    stem:['Pub Smoke','smoke','Bell',26.35,'brass',[-15.1,.7,'navy'],[-14.1,.32,'chalk']],
    flight:['Full Measure','Round','Denim blue',15.25,6.08],colour:'#265685',
    art:[
      ['ink',3,3,16,3,15,12,5,12],
      ['gold',4,3,15,3,14,11,6,11],
      ['chalk',3,4,3,2,5,2,6,0,10,0,11,1,14,1,16,2,16,4],
      ['chalk',16,4,20,4,21,5,20,9,15,10,15,8,18,8,19,6,16,6],
      ['chalk',6,5,8,5,8,10,7,10]
    ]
  },
  steady_eddie:{
    name:'Four By Four',
    story:'Eddie groups every cut in fours and checks the spacing twice. Only the little bubble on his flight gets to move.',
    point:['Plumb Line','bright','Fine taper',[12,.18,'navy'],[12.45,.18,'navy']],
    barrel:['Even Temper','steel','Straight','cccc',[-7,'navy'],[-3,'ice'],[1,'ice'],[5,'navy']],
    stem:['White Shirt','chalk','Plain',25.5,'steel',[-15.82,.21,'navy'],[-15.37,.21,'navy'],[-13,.21,'navy'],[-12.55,.21,'navy']],
    flight:['Level Best','Square','Cobalt gloss',14.65,5.88],colour:'#2b6cb0',
    art:[
      ['ink',0,2,24,2,24,10,0,10],
      ['chalk',0,3,24,3,24,9,0,9],
      ['#83e7cf',7,3,17,3,17,9,7,9],
      ['ink',7,3,8,3,8,9,7,9],
      ['ink',16,3,17,3,17,9,16,9],
      ['ink',10,4,14,4,15,6,14,8,10,8,9,6]
    ]
  },
  nervy_nigel:{
    name:'A Bit of a Flutter',
    story:'Nigel asked for one steady stripe on the brass. The line on his flight heard the crowd.',
    point:['Deep Breath','basalt','Soft shoulder',[11.6,.38,'honey'],[12.28,.12,'gold'],[16,.22,'honey']],
    barrel:['One Nerve','honey','Pear','hedd',[2,'graphite']],
    stem:['Milk Glass','chalk','Flared',26.5,'gold',[-16.45,.24,'slate'],[-15.7,.5,'slate'],[-14.88,.23,'slate']],
    flight:['On the Pulse','Pear','Amber satin',14.82,5.72],colour:'#b57a28',
    art:[
      ['ink',0,6,5,6,7,3,10,8,13,0,17,7,18,5,24,5,24,8,20,8,17,11,14,6,10,12,7,7,6,9,0,9],
      ['chalk',0,6,5,6,7,3,10,8,13,0,17,7,18,5,24,5,24,6,19,6,17,9,13,3,10,10,7,5,6,7,0,7]
    ]
  },
  treble_hunter:{
    name:'By Order of the House',
    story:'His best waistcoat has two dark panels and a gold pin. The Guv’nor had the barrel turned to match.',
    point:['House Grey','steel','Long collar',[12.8,.35,'jade'],[13.5,.35,'jade'],[17.36,.36,'basalt']],
    barrel:['Sunday Best','nickel','Twin shoulder','feef',[-7,'graphite'],[-6,'graphite'],[0,'gold'],[4,'graphite'],[5,'graphite']],
    stem:['Evening Dress','basalt','Twin rim',25.7,'nickel',[-15.83,.55,'jade'],[-13.3,.25,'gold']],
    flight:['The Lapel Pin','Crest','Emerald satin',15.12,5.76],colour:'#246b55',
    art:[
      ['ink',2,0,22,0,19,10,12,12,5,10],
      ['chalk',6,0,18,0,12,10],
      ['gold',10,0,14,0,13,2,14,5,12,8,10,5,11,2],
      ['jade',2,0,6,0,12,10,4,5,6,4],
      ['jade',22,0,18,0,12,10,20,5,18,4],
      ['gold',17,6,19,5,20,7,18,8]
    ]
  },
  pub_shark:{
    name:'Read the Water',
    story:'Rita had a pair of violet nicks put behind the grip. By the time you spot the fin she’s already seen the way out.',
    point:['Silver Wake','ice','Short collar',[11.56,.25,'plum'],[12.16,.12,'plum'],[12.65,.25,'plum']],
    barrel:['Quiet Water','graphite','Scallop','gdha',[-7,'#cc88ff'],[-5,'#cc88ff']],
    stem:['Slipstream','bright','Slim',24.33,'plum',[-14.55,.16,'plum'],[-14,.4,'plum']],
    flight:['Just a Fin','Kite','Plum gloss',14.23,5.46],colour:'#6b2e75',
    art:[
      ['#f8c4fa',0,9,6,6,10,8,15,6,20,7,24,5,21,9,17,9,12,11,6,9,2,11],
      ['chalk',6,7,10,3,18,0,16,4,17,7,13,7,10,8],
      ['ink',3,11,8,10,13,11,19,9,23,10,16,12,8,12]
    ]
  },
  sal:{
    name:'Best Seats in the House',
    story:'Sal left a stretch of gold bare between two rows of rings. It catches the light all the way up in the balcony.',
    point:['House Lights','bright','Round neck',[11.88,.54,'gold'],[13.14,.26,'wine'],[17.9,.21,'gold']],
    barrel:['Royal Circle','brass','Straight','ceec',[-7,'wine'],[-6,'gold'],[5,'gold'],[6,'wine']],
    stem:['Opera Glass','smoke','Beaded',25.91,'gold',[-15.5,.66,'wine'],[-13.65,.66,'wine'],[-12.15,.2,'gold']],
    flight:['Crown Jewels','Square','Honey foil',15.35,6.02],colour:'#f7bd53',
    art:[
      ['wine',1,1,7,5,12,0,17,5,23,1,20,9,4,9],
      ['wine',4,10,20,10,20,12,4,12],
      ['chalk',12,3,14,6,12,8,10,6],
      ['gold',5,5,7,6,6,8],
      ['gold',19,5,17,6,18,8]
    ]
  },
  silk:{
    name:'The Good China',
    story:'Vic ordered silver to match the tea service. A coral cuff on the barrel lines up with his little finger.',
    point:['Earl Grey','graphite','Straight',[11.83,.15,'chalk'],[13.42,.15,'chalk'],[15.01,.15,'chalk']],
    barrel:['Coral Cuff','bright','Taper','cece',[-8,'#ee604a'],[-4,'smoke'],[0,'smoke'],[4,'smoke']],
    stem:['Porcelain','chalk','Waisted',25.23,'bright',[-14.7,.24,'#ee604a'],[-14.11,.24,'#ee604a'],[-12.9,.21,'gold']],
    flight:['Pinkie Up','Crest','Coral lacquer',14.8,5.65],colour:'#ff7055',
    art:[
      ['ink',2,3,17,3,16,8,13,10,6,10,3,8],
      ['chalk',3,4,16,4,15,8,12,9,7,9,4,7],
      ['ink',17,4,21,3,23,5,22,7,16,9,16,7,20,6,20,5,17,6],
      ['ink',0,10,20,10,17,12,3,12],
      ['chalk',6,2,5,0,7,0,8,2],
      ['chalk',11,2,10,0,12,0,13,2]
    ]
  },
  dot:{
    name:'A Minute to Spare',
    story:'Dot used a clock face for the flight and a row of minute marks for the grip. She still checks her watch before tops.',
    point:['Second Hand','steel','Fine taper',[11.13,.12,'ink'],[11.65,.12,'ink'],[12.17,.12,'ink'],[12.69,.12,'ink']],
    barrel:['The Minute Track','nickel','Round nose','cbcc',[-7,'teal'],[-4,'teal'],[-1,'teal'],[2,'teal'],[5,'teal']],
    stem:['Pendulum','teal','Bell',26.48,'gold',[-15.1,.35,'ice'],[-14.3,.15,'ice'],[-13.5,.35,'ice']],
    flight:['Half Past','Round','Mint enamel',15.07,5.94],colour:'#35ceb8',
    art:[
      ['ink',6,0,18,0,21,4,21,8,17,12,7,12,3,8,3,4],
      ['chalk',8,1,16,1,19,4,19,8,16,11,8,11,5,8,5,4],
      ['ink',11,2,13,2,13,5,17,7,16,9,11,7],
      ['wine',2,5,4,5,4,7,2,7],
      ['wine',20,5,22,5,22,7,20,7]
    ]
  },
  flash:{
    name:'Last Bus Out',
    story:'Three quick flashes of silver and a streak of orange. Mick had the laces painted on because tying them takes too long.',
    point:['Bus Lane','basalt','Straight',[11.1,.34,'bright'],[12.1,.34,'bright'],[13.1,.34,'bright']],
    barrel:['Express Line','graphite','Straight','cgea',[-7,'ice'],[-6,'bright'],[-2,'ice'],[1,'#ff6526'],[4,'bright'],[5,'ice']],
    stem:['Blacktop','basalt','Step',25.12,'ice',[-15.4,1.1,'#fa6048'],[-12.23,.31,'ice']],
    flight:['Laces Flying','Kite','Persimmon gloss',14.53,5.54],colour:'#ff6044',
    art:[
      ['ink',4,9,7,1,12,1,15,5,21,7,23,10,21,12,4,12],
      ['chalk',4,9,23,9,22,11,4,11],
      ['chalk',10,3,14,2,15,3,11,5],
      ['chalk',12,6,16,4,17,5,13,7],
      ['chalk',1,2,6,2,5,4,0,4],
      ['ink',0,6,4,6,3,8,0,8]
    ]
  },
  kit:{
    name:'Pocket Parade',
    story:'Kit keeps a fan of three colours on every flight. He changes the background for each visit so you know which pocket he’s used.',
    point:['Silver Lining','steel','Short collar',[11.32,.52,'teal'],[12.16,.26,'plum'],[16.25,.25,'teal']],
    barrel:['Quick Change','teal','Taper','hggh',[-7,'#ef68bd'],[-4,'#4ac7ed'],[0,'bright'],[4,'#b6f452']],
    stem:['Pocket Square','plum','Step',25.45,'#ee44a2',[-16.25,.5,'#ff38aa'],[-14.76,.5,'#16caff'],[-13.27,.5,'#aff235']],
    flight:['Three of a Kind','Fan','Colour shift',15.11,5.92],colour:'#ff38aa',
    art:[
      ['ink',0,4,6,1,9,4,9,0,15,0,15,4,18,1,24,4,16,12,8,12],
      ['#ff4ab5',2,4,6,3,10,9,8,10],
      ['#32cafa',10,1,14,1,13,9,11,9],
      ['#bbff39',18,3,22,4,16,10,14,9],
      ['chalk',10,10,14,10,14,12,10,12]
    ]
  },
  ice:{
    name:'The Quiet End',
    story:'Faye asked for silver with barely a line of colour. The little frost star is easier to spot when she holds still.',
    point:['First Frost','ice','Fine taper',[13.85,.22,'navy'],[17.31,.21,'bright']],
    barrel:['Snowdrift','ice','Torpedo','eeae',[-5,'#7ac8e3'],[3,'#7ac8e3']],
    stem:['Clear Sky','pearl','Slim',25.01,'ice',[-16.6,.24,'navy'],[-12.72,.24,'navy']],
    flight:['Frost Star','Standard','Glacier blue',13.84,5.02],colour:'#7fe8ff',
    art:[
      ['navy',11,0,13,0,14,4,20,1,22,3,17,6,22,9,20,11,14,8,13,12,11,12,10,8,4,11,2,9,7,6,2,3,4,1,10,4],
      ['chalk',9,6,12,3,15,6,12,9],
      ['navy',11,6,12,5,13,6,12,7]
    ]
  },
  gauge:{
    name:'Mind the Gap',
    story:'Cal measured the gaps between the blue rings twice. He wanted a smaller flight so he could see the first dart.',
    point:['Zero Mark','basalt','Double step',[11.25,.29,'ice'],[14.1,.29,'ice'],[17.01,.29,'ice']],
    barrel:['Gauge Block','steel','Torpedo','gffg',[-4,'#85c9ff'],[-2,'slate'],[-1,'slate'],[0,'slate'],[1,'slate'],[3,'#85c9ff']],
    stem:['Caliper','steel','Step',24.21,'navy',[-15.78,.48,'navy'],[-14.91,.48,'#85c9ff'],[-14.04,.48,'navy']],
    flight:['Fine Tolerance','Pear','Ice blue satin',11.88,4.62],colour:'#76baff',
    art:[
      ['ink',0,0,24,0,24,4,0,4],
      ['ink',3,3,7,3,7,9,11,9,9,12,3,12],
      ['ink',17,3,21,3,21,12,15,12,13,9,17,9],
      ['chalk',8,1,10,1,10,4,8,4],
      ['chalk',14,1,16,1,16,4,14,4],
      ['chalk',11,6,13,6,13,10,11,10]
    ]
  },
  chip:{
    name:'Twice Fried',
    story:'Chip wanted two scoops of grip and a single dash of gold. The chips on the flight come in a proper paper cone.',
    point:['Hot Oil','bronze','Long collar',[11.38,.38,'gold'],[13.85,.19,'basalt'],[14.39,.19,'basalt']],
    barrel:['Salt and Vinegar','basalt','Flat shoulder','ccgh',[-8,'bright'],[-7,'steel'],[-3,'pearl'],[2,'steel'],[4,'gold']],
    stem:['Paper Twist','rust','Twin rim',24.72,'bright',[-15.4,.65,'chalk'],[-13.71,.4,'chalk'],[-12.36,.27,'chalk']],
    flight:['One Portion','Shield','Tangerine edge',13.81,5.35],colour:'#ff8558',
    art:[
      ['wine',4,1,9,0,10,2,15,0,15,3,20,2,17,8,7,8],
      ['#ffe36c',6,2,8,2,10,6,8,6],
      ['#ffe36c',11,2,14,1,14,6,11,6],
      ['#ffe36c',16,4,19,3,17,6,15,6],
      ['chalk',3,5,21,5,12,12],
      ['wine',5,6,14,8,12,9]
    ]
  },
  rory:{
    name:'Second Bounce',
    story:'Rory’s shoulder gives the dart a kick of its own. The spring on the yellow flight has already come loose at one end.',
    point:['Workshop Grey','smoke','Straight',[12.12,.25,'wine'],[16.84,.51,'pewter']],
    barrel:['Loose Spring','steel','Twin shoulder','cgdc',[-6,'graphite'],[-5,'slate'],[2,'wine'],[5,'bronze']],
    stem:['Boot Polish','wine','Beaded',24.75,'pewter',[-16.24,.53,'steel'],[-14.49,.26,'brass'],[-12.26,.6,'steel']],
    flight:['Jump Start','Shield','Butter yellow',15.08,5.84],colour:'#ffd03a',
    art:[
      ['wine',0,8,3,8,7,2,10,2,6,8,9,8,13,2,16,2,12,8,15,8,19,2,22,2,17,10,0,10],
      ['ink',0,10,15,10,19,12,0,12],
      ['ink',18,1,20,0,24,1,23,4,21,2]
    ]
  },
  len:{
    name:'Play On',
    story:'Len allows himself one white line at each end of the grip. Anything beyond it is a matter for the whistle.',
    point:['White Line','bright','Straight',[10.96,.42,'jade'],[17.4,.42,'jade']],
    barrel:['The Boundary','pearl','Straight','beeb',[-6,'jade'],[-5,'chalk'],[4,'chalk'],[5,'jade']],
    stem:['Pavilion','jade','Plain',25.6,'chalk',[-15.74,.16,'gold'],[-15.32,.16,'gold'],[-12.86,.5,'chalk']],
    flight:['Final Whistle','Square','Warm ivory',14.81,5.79],colour:'#ffe4a1',
    art:[
      ['jade',0,1,24,1,24,5,16,5,12,11,5,11,1,8],
      ['gold',4,4,9,4,11,6,9,9,5,9,3,7],
      ['jade',6,5,8,5,9,7,7,8,5,7],
      ['field',13,1,16,1,16,3,13,3],
      ['jade',19,7,22,6,24,9,20,9]
    ]
  },
  mo:{
    name:'Side Two',
    story:'Mo records every leg on a fresh cassette. The one on her flight is cued up to the long pause before the double.',
    point:['Tape Head','graphite','Low step',[12.46,.69,'brass'],[15.63,.3,'pewter']],
    barrel:['The Spool','brass','Pear','effe',[-3,'graphite'],[-2,'bronze'],[-1,'graphite'],[0,'bronze'],[1,'graphite'],[2,'bronze']],
    stem:['Rewind','nickel','Flared',26.29,'navy',[-16.11,.32,'navy'],[-13.91,.47,'navy'],[-12.47,.2,'brass']],
    flight:['Home Recording','Round','Powder blue',15.31,5.82],colour:'#bddfff',
    art:[
      ['navy',1,0,23,0,23,12,1,12],
      ['chalk',3,1,21,1,21,8,3,8],
      ['navy',5,3,9,3,10,5,8,7,5,6],
      ['navy',15,3,19,3,20,5,18,7,15,6],
      ['wine',11,4,14,4,14,6,11,6],
      ['field',7,9,17,9,19,12,5,12]
    ]
  },
  nell:{
    name:'Winning Ticket',
    story:'Nell thought she’d won a hamper. She kept the silver darts and had her ticket number cut into the flight.',
    point:['Lucky Dip','steel','Soft shoulder',[11.35,.54,'rust'],[15.08,.21,'chalk'],[16.17,.36,'gold']],
    barrel:['Prize Draw','bright','Scallop','cfeb',[-7,'nickel'],[-5,'pewter'],[1,'#ed7123'],[4,'nickel'],[5,'nickel']],
    stem:['Ticket Roll','honey','Beaded',24.23,'bronze',[-15.37,.35,'#fae983'],[-13.26,.68,'rust']],
    flight:['Number Twelve','Kite','Lemon gloss',14.75,5.85],colour:'#ffdf60',
    art:[
      ['rust',0,1,24,1,24,4,22,6,24,8,24,11,0,11,0,8,2,6,0,4],
      ['chalk',4,4,7,2,9,2,9,10,6,10,6,5,4,6],
      ['chalk',11,2,19,2,19,7,14,7,14,8,19,8,19,10,11,10,11,5,16,5,16,4,11,4]
    ]
  },
  marge:{
    name:'Three for a Pound',
    story:'Marge wanted three grooves deep enough to find in the dark. There’s still one coconut standing on the flight.',
    point:['Black Treacle','basalt','Long collar',[11.63,.34,'bronze'],[12.29,.34,'bronze'],[12.95,.34,'bronze']],
    barrel:['Fairground Brass','bronze','Round nose','fdhe',[-8,'basalt'],[-6,'basalt'],[-4,'basalt']],
    stem:['Candy Floss','plum','Bell',25.69,'gold',[-15.66,.81,'#ff9c8c'],[-12.42,.4,'gold']],
    flight:['Last Coconut','Fan','Coral silk',15.27,6.05],colour:'#ff9c8c',
    art:[
      ['plum',1,10,23,10,23,12,1,12],
      ['plum',3,8,7,8,7,11,3,11],
      ['plum',17,8,21,8,21,11,17,11],
      ['plum',10,7,14,7,14,11,10,11],
      ['wine',10,0,15,0,18,3,16,7,12,8,8,7,6,3],
      ['chalk',9,2,13,1,10,4,8,4]
    ]
  },
  pip:{
    name:'Room Service',
    story:'Pip polished every other ring until it shone like the bell on his desk. The first dart gets its own wake-up call.',
    point:['Bell Silver','steel','Round neck',[11.3,.36,'wine'],[12.3,.36,'bright'],[13.3,.36,'wine']],
    barrel:['Reception','bright','Round nose','adad',[-6,'wine'],[-4,'wine'],[-2,'wine'],[0,'wine'],[2,'wine'],[4,'wine']],
    stem:['Guest Key','pearl','Beaded',25.34,'wine',[-15.5,.26,'gold'],[-14.58,.68,'wine'],[-13.24,.26,'gold']],
    flight:['Ring for Pip','Standard','Honey satin',14.59,5.7],colour:'#ffda73',
    art:[
      ['wine',2,9,4,5,8,3,16,3,20,5,22,9],
      ['wine',9,0,15,0,15,2,13,2,13,4,11,4,11,2,9,2],
      ['chalk',9,4,13,4,9,6,7,8,5,8],
      ['ink',0,10,24,10,24,12,0,12]
    ]
  },
  brock:{
    name:'Safe Harbour',
    story:'Brock counts the blue bands as he waits for the room to settle. The lamp on his flight stays lit through rough seas.',
    point:['Deep Water','blue','Fine taper',[11.31,.22,'chalk'],[14.45,.27,'navy'],[17.57,.27,'navy']],
    barrel:['Soundings','steel','Taper','bcbc',[-6,'navy'],[-4,'navy'],[-2,'navy'],[0,'navy'],[2,'navy'],[4,'navy']],
    stem:['High Water','navy','Slim',26.63,'chalk',[-16.6,.61,'chalk'],[-14.7,.31,'bright'],[-12.91,.31,'bright']],
    flight:['Harbour Light','Kite','Sea mist',13.99,5.11],colour:'#98c9ff',
    art:[
      ['navy',5,2,12,0,19,2,16,3,16,6,19,11,5,11,8,6,8,3],
      ['#ffe382',9,3,15,3,15,5,9,5],
      ['chalk',8,7,16,6,17,8,7,9],
      ['#fff9bc',1,2,7,3,7,5,0,6],
      ['#fff9bc',17,3,23,2,24,6,17,5],
      ['navy',0,12,4,9,11,11,17,10,22,10,24,12]
    ]
  },
  ida:{
    name:'Make Room for One',
    story:'Ida has a medal stamped on each amber flight. The copper rings on the barrel match the hooks above her fireplace.',
    point:['Bright Ribbon','bright','Soft shoulder',[12.77,.48,'rose'],[16.55,.48,'rose'],[17.4,.14,'teal']],
    barrel:['The Mantelpiece','nickel','Taper','deed',[-7,'rose'],[-6,'bright'],[-5,'rose'],[4,'bright'],[5,'rose'],[6,'bright']],
    stem:['Honours Board','teal','Twin rim',25.33,'rose',[-14.19,.26,'bright'],[-13.52,.26,'rose'],[-12.85,.26,'bright']],
    flight:['Another Medal','Shield','Amber foil',14.91,5.91],colour:'#ffbd60',
    art:[
      ['teal',2,0,8,0,14,6,10,7],
      ['navy',16,0,22,0,14,7,10,6],
      ['navy',9,4,15,4,18,7,16,11,12,12,8,11,6,7],
      ['chalk',10,5,14,5,16,8,14,11,10,11,8,8],
      ['bronze',10,7,12,6,13,6,13,10,11,10,11,8,10,8]
    ]
  },
  reg:{
    name:'Boo Box',
    story:'Reg’s dark glasses get their own place on the flight. He says the lime is for the hecklers in the cheap seats.',
    point:['Front Lights','ice','Low step',[10.92,.43,'graphite'],[13.12,.6,'#d6fa38'],[17.42,.39,'graphite']],
    barrel:['Box Office','slate','Flat shoulder','faff',[-7,'#d6fa38'],[-3,'basalt'],[1,'#d6fa38'],[5,'basalt']],
    stem:['Black Tie','basalt','Flared',24.41,'#d6fa38',[-16.02,.5,'slate'],[-13.54,1.1,'#d6fa38']],
    flight:['House Shades','Standard','Electric lime',15.31,5.94],colour:'#d6fa38',
    art:[
      ['ink',0,2,10,3,12,4,14,3,24,2,23,8,20,11,15,11,12,7,9,11,4,11,1,8],
      ['slate',3,4,9,5,7,9,4,9],
      ['slate',15,5,21,4,20,9,17,9],
      ['chalk',6,4,8,4,5,8,4,7],
      ['chalk',18,4,20,4,17,8,16,7]
    ]
  },
  vera:{
    name:'On the Record',
    story:'Vera had the studio microphone stamped on the flight. She can now commentate on her own cover shot from both ends.',
    point:['Talkback','steel','Double step',[11.44,.27,'sky'],[14.6,.12,'navy'],[15.49,.12,'navy']],
    barrel:['Two Takes','ice','Straight','beec',[-7,'navy'],[-6,'sky'],[5,'sky'],[6,'navy']],
    stem:['Sky Cable','sky','Step',25.54,'ice',[-16.1,.33,'navy'],[-15.2,.33,'navy'],[-12.38,.37,'ice']],
    flight:['Live Mic','Square','Sky blue',14.55,5.52],colour:'#8ddcff',
    art:[
      ['ink',10,0,14,0,16,2,16,5,14,7,10,7,8,5,8,2],
      ['ink',5,4,7,4,7,7,10,8,14,8,17,7,17,4,19,4,19,8,14,10,10,10,5,8],
      ['ink',11,9,13,9,13,11,17,11,17,12,7,12,7,11,11,11],
      ['chalk',9,2,14,2,14,3,9,3],
      ['chalk',9,4,13,4,13,5,9,5],
      ['wine',21,1,23,1,23,3,21,3]
    ]
  },
  basil:{
    name:'From the Balcony',
    story:'Basil only wears a bow tie on opening night. He puts one on every flight in case there’s a call for another chorus.',
    point:['Overture','slate','Soft shoulder',[11.8,.25,'gold'],[12.6,.25,'rose'],[13.4,.25,'brass']],
    barrel:['Three Part Harmony','oyster','Round nose','hach',[-6,'brass'],[-3,'wine'],[0,'nickel'],[3,'wine'],[6,'gold']],
    stem:['Red Velvet','wine','Waisted',25.46,'oyster',[-16.37,.4,'oyster'],[-14.82,.4,'oyster'],[-13.27,.4,'oyster']],
    flight:['First Night','Round','Champagne foil',15.28,5.98],colour:'#ffd699',
    art:[
      ['wine',1,1,10,4,14,4,23,1,22,12,14,8,10,8,2,12],
      ['ink',9,4,12,2,15,4,15,8,12,10,9,8],
      ['chalk',2,3,7,5,4,5],
      ['chalk',17,5,22,3,20,5],
      ['gold',11,4,13,4,13,7,11,7]
    ]
  },
  ezra:{
    name:'Half Past Dark',
    story:'Ezra ordered a moon with a bite out of it. He likes the moment when the room goes quiet before a dart at the bull.',
    point:['Moon Shadow','graphite','Long collar',[12.4,.14,'ice'],[18.04,.13,'teal']],
    barrel:['Midnight Hour','navy','Pear','bhee',[-6,'basalt'],[-4,'graphite'],[-2,'slate'],[6,'#76eafc']],
    stem:['Night Watch','ink','Plain',26.38,'teal',[-15.54,.17,'#76eafc'],[-12.58,.28,'blue']],
    flight:['Moonlight','Pear','Cyan gloss',15.17,5.59],colour:'#7deaff',
    art:[
      ['ink',7,0,16,0,21,3,21,8,16,12,7,12,2,8,2,3],
      ['chalk',9,1,14,1,10,4,11,7,15,9,18,8,15,11,9,11,5,8,5,4],
      ['gold',15,2,16,4,19,5,16,6,15,8,14,6,12,5,14,4]
    ]
  },
  dino:{
    name:'Extended Mix',
    story:'Dino put a mirror ball on the flight and three dance steps on the stem. He still takes requests between legs.',
    point:['Silver Shoes','bright','Low step',[11.3,.3,'plum'],[12.4,.3,'teal'],[13.5,.3,'rose']],
    barrel:['Dance Floor','violet','Straight','fced',[-7,'graphite'],[-6,'graphite'],[-4,'#f07fd2'],[0,'#73c8e3'],[4,'#e9b14d']],
    stem:['Three Steps','cloud','Beaded',24.68,'plum',[-16.05,.58,'#f07fd2'],[-14.65,.58,'#73c8e3'],[-13.25,.58,'#e9b14d']],
    flight:['Mirror Ball','Fan','Lemon foil',15.25,6.13],colour:'#ffd355',
    art:[
      ['plum',9,0,16,0,20,4,20,8,16,12,9,12,5,8,5,4],
      ['#67ddcf',8,2,11,2,11,5,7,5],
      ['chalk',13,2,16,2,18,5,13,5],
      ['#ef649c',7,7,11,7,11,10,9,10],
      ['#9eaaff',13,7,18,7,16,10,13,10],
      ['plum',1,0,3,3,5,4,3,5,2,8,1,5,0,4,1,3]
    ]
  },
  nora:{
    name:'Left-Hand Thread',
    story:'Nora’s spanner sits on the flight with its jaws facing left. She’s been asked twice if it’ll fit the pub taps.',
    point:['The Locknut','bright','Double step',[11.7,.54,'violet'],[12.66,.33,'slate'],[17.88,.54,'violet']],
    barrel:['Socket Set','slate','Straight','ccbc',[-7,'nickel'],[-2,'plum'],[-1,'violet'],[0,'plum'],[6,'nickel']],
    stem:['Grease Grey','smoke','Twin rim',25.86,'violet',[-14.79,1.1,'plum'],[-12.89,.37,'rust']],
    flight:['Left Turn','Standard','Tangerine satin',14.55,5.43],colour:'#ff903d',
    art:[
      ['ink',1,3,5,0,10,0,14,4,21,4,24,6,21,8,14,8,10,12,5,12,1,9,8,9,10,6,8,3],
      ['chalk',14,5,19,5,18,6,14,6],
      ['field',20,5,22,6,20,7,19,6]
    ]
  },
  eli:{
    name:'Play It By Ear',
    story:'Eli marked two notes on the flight. The first one is for the treble and the next comes in half a beat early.',
    point:['Bass Line','basalt','Fine taper',[11.76,.48,'berry'],[13.29,.25,'gold'],[14.73,.14,'chalk']],
    barrel:['Long Note','nickel','Straight','acbe',[-7,'wine'],[-5,'bright'],[4,'bright'],[6,'wine']],
    stem:['Cherry Wood','berry','Plain',25.98,'chalk',[-15.91,.44,'chalk'],[-13.2,.21,'gold'],[-12.61,.21,'gold']],
    flight:['Off the Beat','Kite','Custard cream',14.88,5.73],colour:'#fdd772',
    art:[
      ['ink',6,2,20,0,20,9,17,11,13,11,12,9,14,7,17,7,17,4,9,5,9,10,6,12,2,12,1,10,3,8,6,8],
      ['#ac333b',0,2,2,1,4,3,2,5],
      ['#ac333b',21,5,22,3,24,5,22,7]
    ]
  },
  pearl:{
    name:'Hold the Cherries',
    story:'Pearl wanted three cherries in a row on her flights. She’ll settle for three red centres on the board.',
    point:['Black Cherry','basalt','Round neck',[11.4,.31,'teal'],[14.4,.31,'teal'],[17.4,.31,'teal']],
    barrel:['Jackpot','brass','Scallop','affd',[-3,'teal'],[-2,'navy'],[-1,'basalt'],[0,'basalt'],[1,'navy'],[2,'teal']],
    stem:['Peacock','teal','Waisted',24.53,'gold',[-16.34,.34,'gold'],[-14.35,.34,'gold'],[-12.36,.34,'gold']],
    flight:['Three Cherries','Shield','Golden gloss',15.17,6.1],colour:'#ffd03d',
    art:[
      ['jade',2,6,5,3,11,1,12,0,14,1,20,3,22,6,19,6,17,4,13,3,13,6,11,6,11,3,6,4,4,6],
      ['#a92241',0,7,2,5,5,5,7,7,7,10,5,12,2,12,0,10],
      ['#a92241',8,7,10,5,14,5,16,7,16,10,14,12,10,12,8,10],
      ['#a92241',17,7,19,5,22,5,24,7,24,10,22,12,19,12,17,10],
      ['chalk',1,7,4,6,2,9],
      ['chalk',9,7,12,6,10,9],
      ['chalk',18,7,21,6,19,9]
    ]
  },
  rhea:{
    name:'Second Gear',
    story:'Rhea wanted the speed dial stuck on full. The fine line just before the nose is where she remembers to brake.',
    point:['Rolling Start','basalt','Short collar',[11.29,.3,'#ff983c'],[17.47,.14,'bright'],[18,.14,'bright']],
    barrel:['Brake Line','graphite','Straight','hhce',[-7,'steel'],[-6,'basalt'],[-1,'steel'],[0,'basalt'],[7,'#ff983c']],
    stem:['High Rev','graphite','Slim',24.26,'slate',[-15.92,.46,'#ff983c'],[-15.02,.22,'chalk'],[-14.34,.11,'chalk']],
    flight:['Full Speed','Swift','Flame gloss',13.11,5.25],colour:'#ff983c',
    art:[
      ['ink',0,10,2,5,6,1,11,0,17,1,22,4,24,10,20,10,18,6,15,4,9,4,5,6,4,10],
      ['ink',8,10,10,8,23,1,14,10,14,12,8,12],
      ['chalk',10,9,12,8,13,10,11,11],
      ['chalk',10,0,13,0,13,3,10,3],
      ['chalk',3,3,6,4,5,6,2,5]
    ]
  },
  frank:{
    name:'Count Me In',
    story:'Frankie sets the tempo with the little metronome on the wing. A dart into the next wedge puts the whole band on pause.',
    point:['First Beat','steel','Straight',[12.3,.13,'navy'],[13.91,.13,'navy'],[15.52,.13,'navy'],[17.13,.13,'navy']],
    barrel:['Four to the Bar','bright','Straight','heeh',[-7,'blue'],[-5,'blue'],[4,'blue'],[6,'blue']],
    stem:['Rest Bar','cloud','Plain',25.08,'sky',[-16.42,.28,'navy'],[-14.99,.28,'navy'],[-13.56,.28,'navy'],[-12.13,.28,'navy']],
    flight:['Metronome','Round','Clear sky',14.78,5.86],colour:'#c1eeff',
    art:[
      ['navy',3,11,7,1,13,1,17,11],
      ['chalk',7,9,9,3,11,3,13,9],
      ['wine',9,9,21,0,23,1,12,10],
      ['navy',16,2,20,5,18,7,14,4],
      ['navy',2,10,19,10,19,12,2,12]
    ]
  },
  gus:{
    name:'Can You Hear Me?',
    story:'Gus insisted on a little megaphone for every flight. Three of them together still can’t make themselves heard over him.',
    point:['Back Row','slate','Short collar',[11.8,.62,'wine'],[13.01,.57,'berry'],[14.6,.29,'bright']],
    barrel:['Carry the Sound','steel','Round nose','ccff',[-8,'wine'],[-7,'berry'],[-6,'wine'],[2,'slate'],[4,'slate'],[6,'slate']],
    stem:['Crimson Cable','berry','Flared',25.27,'bright',[-15.61,.95,'wine'],[-12.91,.95,'wine']],
    flight:['Little Loudspeaker','Square','Coral satin',15.24,6.11],colour:'#ff8a82',
    art:[
      ['wine',1,4,7,4,16,0,16,11,7,8,1,8],
      ['wine',4,8,7,8,9,12,5,12],
      ['chalk',7,4,9,3,9,9,7,8],
      ['ink',18,5,24,4,24,7,18,7],
      ['ink',18,2,21,0,23,1,19,4],
      ['ink',18,9,19,8,23,11,21,12]
    ]
  },
  ada:{
    name:'No Call-Out Fee',
    story:'Ada came to fix the taps and stayed for a leg. The drop on the flight is the only leak she’s ever left behind.',
    point:['Chrome Fitting','bright','Short collar',[11.12,.61,'brass'],[16.6,.61,'brass']],
    barrel:['Three Washers','nickel','Flat shoulder','dcbd',[-6,'navy'],[-5,'navy'],[-1,'brass'],[0,'brass'],[4,'navy'],[5,'navy']],
    stem:['Stop Tap','navy','Step',24.03,'brass',[-15.6,.4,'brass'],[-14.1,.4,'brass'],[-12.6,.4,'brass']],
    flight:['Last Drop','Crest','Butter gloss',14.09,5.64],colour:'#ffdf50',
    art:[
      ['navy',1,4,18,4,22,7,22,9,16,9,16,8,1,8],
      ['navy',7,0,16,0,16,2,13,2,13,5,10,5,10,2,7,2],
      ['navy',0,3,3,3,3,9,0,9],
      ['#236a9d',19,9,21,11,20,12,18,12,17,11],
      ['chalk',4,5,15,5,15,6,4,6]
    ]
  },
  raf:{
    name:'Top Shelf',
    story:'Raf drew a cabinet on each flight. There are three little cups on the shelf, one for each dart in the treble.',
    point:['Green Felt','basalt','Low step',[12.4,.52,'jade'],[15.77,.21,'ice'],[16.44,.21,'ice']],
    barrel:['Glass Cabinet','pearl','Straight','aacc',[-8,'bright'],[-5,'steel'],[-2,'bright'],[1,'jade'],[3,'teal'],[6,'jade']],
    stem:['Jade Inlay','jade','Twin rim',25.87,'ice',[-16.41,.21,'chalk'],[-16.01,.21,'chalk'],[-13.35,.6,'#a9d4c5']],
    flight:['Trophy Shelf','Round','Mint silk',15.23,6.09],colour:'#d3ffef',
    art:[
      ['navy',0,0,24,0,24,2,0,2],
      ['navy',0,10,24,10,24,12,0,12],
      ['teal',1,3,7,3,6,6,5,7,5,9,3,9,3,7,2,6],
      ['wine',9,3,15,3,14,6,13,7,13,9,11,9,11,7,10,6],
      ['teal',17,3,23,3,22,6,21,7,21,9,19,9,19,7,18,6]
    ]
  },
  pat:{
    name:'Carried Unanimously',
    story:'Pat put a gavel on the flight after a vote at the club. She proposed it, seconded it and signed the minutes.',
    point:['The Motion','bright','Long collar',[11.45,.39,'basalt'],[14.21,.34,'wine'],[17.02,.39,'basalt']],
    barrel:['Chair’s Table','nickel','Twin shoulder','aaaa',[-6,'wine'],[-1,'brass'],[4,'wine']],
    stem:['Black Pen','basalt','Beaded',25.64,'gold',[-15.93,.65,'wine'],[-14.01,.24,'chalk'],[-13.46,.24,'chalk']],
    flight:['Order Please','Standard','Ivory silk',14.34,5.57],colour:'#ffe2b6',
    art:[
      ['wine',2,5,11,0,17,6,8,11],
      ['wine',12,6,15,4,24,10,22,12],
      ['gold',4,4,6,3,12,9,10,10],
      ['gold',9,1,11,0,17,6,15,7],
      ['ink',0,10,13,10,15,12,0,12]
    ]
  },
  stan:{
    name:'Right Back at You',
    story:'Stan put two arrows on the flight, one coming back at the other. The second is a fraction bigger, by his own request.',
    point:['Echo Line','graphite','Soft shoulder',[11.5,.34,'sky'],[12.16,.17,'ice'],[16.21,.34,'sky'],[16.87,.17,'ice']],
    barrel:['Double Take','steel','Round nose','dhdh',[-6,'ice'],[-5,'sky'],[-1,'basalt'],[4,'ice'],[5,'sky']],
    stem:['Return Post','marine','Slim',25.6,'sky',[-15.91,.31,'bright'],[-15.25,.58,'ice'],[-13.04,.31,'bright'],[-12.38,.58,'ice']],
    flight:['Quick Reply','Swift','Azure foil',13.87,5.38],colour:'#7dbeff',
    art:[
      ['navy',0,2,10,2,10,0,17,3,10,6,10,4,0,4],
      ['wine',24,7,12,7,12,5,3,9,12,12,12,10,24,10],
      ['chalk',18,2,23,2,23,4,18,4]
    ]
  },
  ivy:{
    name:'One Tile Short',
    story:'Ivy says the gap in the mosaic is deliberate. She’s saving a place for the bull at the end of the pattern.',
    point:['Grout Line','graphite','Double step',[11.43,.23,'rose'],[12.24,.23,'rose'],[15.11,.23,'rose'],[15.92,.23,'rose']],
    barrel:['Copper Tiles','rose','Taper','cech',[-6,'bronze'],[-5,'teal'],[-1,'plum'],[0,'teal'],[5,'bronze'],[6,'teal']],
    stem:['Walnut Trim','bronze','Waisted',25.85,'teal',[-16.28,.27,'rose'],[-15.59,.27,'rose'],[-13.37,.27,'teal'],[-12.68,.27,'teal']],
    flight:['Missing Piece','Kite','Apricot silk',14.48,5.51],colour:'#ffd795',
    art:[
      ['teal',0,6,5,2,10,6,5,10],
      ['wine',6,2,10,0,14,2,10,5],
      ['navy',11,6,16,2,21,6,16,10],
      ['teal',6,10,10,7,14,10,10,12],
      ['teal',18,1,21,0,24,2,21,4],
      ['navy',18,11,21,8,24,10,21,12],
      ['field',14,6,16,4,18,6,16,8]
    ]
  },
  vito:{
    name:'Best Side',
    story:'Vito chose a camera for the flight so someone would watch the third dart. He’s usually facing the crowd by then.',
    point:['Flashbulb','bright','Round neck',[11.15,.61,'graphite'],[15.78,.4,'#ff67a8'],[16.58,.4,'slate']],
    barrel:['Camera Roll','graphite','Torpedo','gfag',[-6,'slate'],[-2,'#c32077'],[-1,'#ff67a8'],[0,'#ff67a8'],[1,'#c32077'],[5,'slate']],
    stem:['Smoked Lens','smoke','Twin rim',25.42,'jade',[-15.1,.27,'#ff67a8'],[-14.33,.44,'jade'],[-13.39,.27,'#ff67a8']],
    flight:['Good Side','Crest','Hot pink satin',13.99,5.31],colour:'#ff67a8',
    art:[
      ['ink',1,3,6,3,8,0,14,0,16,3,23,3,23,12,1,12],
      ['chalk',8,4,14,4,17,7,14,11,8,11,5,7],
      ['plum',9,5,13,5,15,7,13,10,9,10,7,7],
      ['chalk',11,5,13,6,11,8],
      ['gold',18,4,21,4,21,6,18,6]
    ]
  },
  flo:{
    name:'Five More Minutes',
    story:'Flo’s stem is the longest in the room. It gives the little alarm on the flight a head start on the rest of her.',
    point:['Silent Mode','graphite','Short collar',[13.5,.12,'sky'],[18.09,.12,'sky']],
    barrel:['Snooze Button','steel','Torpedo','aeae',[-7,'bright'],[-2,'pearl'],[2,'#2a63c1'],[6,'bright']],
    stem:['Long Sleep','cloud','Bell',26.99,'sky',[-16.36,.38,'#2a63c1'],[-14.32,.22,'chalk'],[-12.35,.12,'chalk']],
    flight:['Late Alarm','Round','Cloud blue',15.06,5.97],colour:'#b7eaff',
    art:[
      ['navy',6,3,12,1,18,3,20,7,18,10,20,12,16,12,15,11,9,11,8,12,4,12,6,10,4,7],
      ['plum',1,2,5,0,8,1,2,5],
      ['plum',16,1,19,0,23,2,22,5],
      ['chalk',9,4,15,4,17,6,16,9,8,9,7,6],
      ['navy',11,4,13,4,13,6,16,7,15,8,11,7],
      ['plum',10,0,14,0,14,1,10,1]
    ]
  },
  tess:{
    name:'Mark That Down',
    story:'Tess puts a mark on the barrel for each clean visit. Every fifth one goes across the other four on the flight.',
    point:['Silver Stroke','ice','Straight',[10.48,.19,'rust'],[10.91,.19,'rust'],[11.34,.19,'rust']],
    barrel:['Clean Sheet','nickel','Straight','chch',[-7,'rust'],[-3,'smoke'],[1,'smoke'],[5,'smoke']],
    stem:['Orange Pencil','amber','Plain',25.36,'rust',[-16.04,.18,'wine'],[-15.08,.18,'wine'],[-14.12,.18,'wine'],[-13.16,.18,'wine']],
    flight:['Five on the Spin','Square','Orange gloss',15.18,5.91],colour:'#ffb435',
    art:[
      ['wine',3,1,5,1,5,11,3,11],
      ['wine',8,1,10,1,10,11,8,11],
      ['wine',13,1,15,1,15,11,13,11],
      ['wine',18,1,20,1,20,11,18,11],
      ['ink',0,10,22,0,24,2,1,12]
    ]
  },
  alf:{
    name:'Dust It Off',
    story:'Alf asked for a single feather on his flights. He weighed the first proof and had the other half of it taken off.',
    point:['Fine Down','bright','Fine taper',[11.2,.17,'mint'],[12.42,.11,'#ff82ae'],[15.17,.12,'mint']],
    barrel:['The Weigh-In','mint','Taper','heee',[-7,'pearl'],[-6,'#fbaabc'],[6,'ice']],
    stem:['Pearl Dust','pearl','Slim',25.47,'mint',[-15.42,.16,'ice'],[-13.2,.26,'#ff82ae']],
    flight:['Half a Feather','Standard','Pink silk',13.5,4.75],colour:'#ff82ae',
    art:[
      ['plum',1,10,5,5,10,2,15,1,23,0,20,4,16,5,18,6,13,9,9,9,10,10,4,11],
      ['chalk',0,11,18,3,10,8,3,12],
      ['wine',14,10,20,6,19,9,16,11]
    ]
  },
  joy:{
    name:'One More Round',
    story:'Joy likes to see a way back, even a hundred behind. The arrow on the flight turns round at the very last moment.',
    point:['Turning Point','steel','Round neck',[10.85,.28,'gold'],[12.45,.43,'berry'],[13.64,.28,'gold']],
    barrel:['Second Wind','pewter','Taper','hcfc',[-7,'bright'],[-1,'berry'],[0,'wine'],[3,'berry'],[4,'wine'],[6,'bright']],
    stem:['Last Call','wine','Step',25.01,'bright',[-16.23,.32,'gold'],[-14.9,.58,'berry'],[-13.41,.83,'gold']],
    flight:['Round Again','Round','Amber silk',14.88,5.84],colour:'#ffd076',
    art:[
      ['wine',0,4,8,0,8,2,18,2,22,3,24,6,23,9,18,12,7,12,7,9,17,9,19,8,19,6,17,5,8,5,8,8],
      ['ink',0,4,8,0,8,8],
      ['chalk',14,2,20,3,21,5,18,4,14,4]
    ]
  },
  lex:{
    name:'Last Orders',
    story:'Lex likes a long dark point and a very short deadline. The top half of his hourglass is down to one grain.',
    point:['Extra Second','basalt','Fine taper',[10.35,.35,'gold']],
    barrel:['Time Signal','smoke','Straight','adad',[-8,'#ffe253'],[-4,'basalt'],[0,'basalt'],[4,'basalt']],
    stem:['Bedside Clock','basalt','Plain',24.21,'#ffd047',[-15.63,.2,'pearl'],[-14.91,.2,'pearl'],[-14.19,.2,'pearl'],[-13.47,.2,'pearl']],
    flight:['One Grain Left','Kite','Lemon foil',13.27,5.18],colour:'#ffd047',
    art:[
      ['ink',4,1,20,1,15,6,20,11,4,11,9,6],
      ['chalk',8,2,16,2,13,5,11,5],
      ['field',12,7,17,10,7,10],
      ['wine',2,0,22,0,22,2,2,2],
      ['wine',2,10,22,10,22,12,2,12],
      ['gold',11,3,13,3,12,4]
    ]
  },
  remy:{
    name:'Admit Twice',
    story:'One set, two pub teams. Remy put both tickets on the same flight so neither captain could claim the darts.',
    point:['Both Ends','slate','Fine taper',[10.8,.31,'#dc1d3d'],[11.36,.31,'#387eff']],
    barrel:['Two Captains','steel','Straight','deef',[-6,'#b61c39'],[-5,'#b61c39'],[-1,'bright'],[0,'bright'],[4,'#205bc0'],[5,'#205bc0']],
    stem:['Home and Away','navy','Step',25.86,'steel',[-16.25,.71,'#e62636'],[-14.71,.2,'chalk'],[-13.68,.71,'#467aff']],
    flight:['Two Tickets','Standard','Salmon gloss',14.26,5.48],colour:'#ff766c',
    art:[
      ['ink',0,1,24,1,24,11,0,11],
      ['#b61c39',1,2,11,2,11,5,9,6,11,7,11,10,1,10,1,7,3,6,1,5],
      ['#205bc0',13,2,23,2,23,5,21,6,23,7,23,10,13,10,13,7,15,6,13,5],
      ['chalk',5,3,7,3,7,9,5,9],
      ['chalk',16,3,20,3,20,6,17,7,17,8,20,8,20,9,16,9,16,6,19,5,19,4,16,4]
    ]
  },
  zap:{
    name:'One Credit Left',
    story:'Zara’s little joystick points straight at the bull. She says the extra button is for the friend who’s playing next.',
    point:['Free Play','ice','Long collar',[11.29,.15,'plum'],[11.91,.29,'duck'],[12.66,.54,'#cdf749']],
    barrel:['Bonus Round','violet','Taper','ehch',[-6,'chalk'],[-3,'mint'],[0,'ice'],[3,'mint'],[6,'bright']],
    stem:['Coin Slot','duck','Beaded',25.37,'ice',[-15.53,.76,'plum'],[-14.29,.33,'#cdf749'],[-12.41,.76,'plum']],
    flight:['Share a Credit','Standard','Lime gloss',14.95,5.96],colour:'#cdf749',
    art:[
      ['plum',1,8,23,8,23,12,1,12],
      ['ink',6,3,9,3,12,9,8,9],
      ['wine',3,0,9,0,11,2,10,5,4,5,2,3],
      ['chalk',4,1,8,1,5,3],
      ['wine',14,6,17,6,17,8,14,8],
      ['navy',19,6,22,6,22,8,19,8],
      ['chalk',4,9,9,9,9,10,4,10]
    ]
  }
};
// Ronnie's larger set uses the board mount's axial and radial scales.
// Keep the nose seated at x=21. The shoulders at -7.68 and 10.51 leave
// 51.9 mm of barrel and 29.9 mm of steel ahead of it before insertion.
function soundcheck(){
  const red='#ff4436',black='#171923',scarlet='#d8142b';
  // Riff's thumb and index close on the -8 land. His middle finger
  // rests on the 0 land and the spare hand uses the usual stem stops.
  const rear=1.25+.10*Math.sin(-8*.32);
  const profile=[[-7.68,.886],[-7.59,1.052],[-7.47,rear],[-7,rear],[-6.984,rear-.044]];
  const bands=[];
  // A narrow seat under the thumb gives way to a broad front shoulder.
  const lands=[1.171,1.527,1.696,1.711,1.695,1.514,1.249,1.25,
    1.389,1.733,1.862,1.884,1.884,1.884,1.884,1.73,1.45];
  for(const [i,r] of lands.entries()){
    const x=i-7,low=round(r-(i<6?.145:.15));
    profile.push([x+.07,low],[x+.30,low],[x+.37,round(r-.06)]);
    if([1,5,7,11,12,15].includes(i))bands.push([x+.055,x+.32,i===7||i===12?red:scarlet]);
    profile.push([x+.53,r],[x+1,r],[x+1.016,r-.044]);
  }
  profile.push([10.12,1.33],[10.28,1.17],[10.415,.825],[10.51,.446]);
  return {id:'riff',name:'Soundcheck 32',
    story:'Ronnie’s 32 g darts put the meters in the red. He asks for a little less treble and leaves tops.',
    point:{name:'Jack Plug',shape:'Long taper',finish:'Blued steel',colour:'#535868',
      profile:[[10.47,.441],[10.75,.441],[10.92,.389],[11.16,.389],[11.22,.437],[11.51,.437],[11.58,.39],
        [11.96,.39],[12.05,.427],[12.44,.427],[12.54,.388],[18.6,.363],[20.13,.306],[20.74,.165],[21,0]],
      bands:[[10.91,11.17,'#d5dce5'],[11.59,11.95,red],[12.12,12.32,'#bcc0ca']]},
    barrel:{name:'Gain Control',shape:'Knurled taper',finish:'32 g matte tungsten',colour:black,profile,bands},
    stem:{name:'Live Cable',shape:'Midi',finish:'Stage red',colour:scarlet,
      profile:[[-26.64,0],[-26.64,.71],[-26.48,.94],[-25.93,.94],[-25.84,.842],[-24.92,.814],
        [-23.2,.776],[-21.1,.778],[-20.9,.852],[-20.62,.852],[-20.5,.778],[-17.6,.817],[-16.85,.807],
        [-15,.785],[-14.68,.805],[-13.2,.788],[-12.39,.841],[-11.85,.841],[-11.4,.742],[-10,.724],
        [-8.84,.792],[-8.71,.852],[-8.24,.853],[-8.13,.768],[-7.99,.885],[-7.68,.885],[-7.52,.82]],
      bands:[[-17.47,-17.04,'#191927'],[-8.68,-8.26,'#141626'],[-7.76,-7.67,'#ecce96']]},
    // A red edge at match size, then a smoked face with a rising
    // level meter and a white gain dial on each folded vane.
    flight:flight(['Red Line','Speaker cab','Smoked black',12.23,6.10],red,[
      [black,-5.23,-1.92,-4.4,-2.6,22.52,-2.6,24.5,-1.65,27.84,4.88,24.5,11.9,22.52,13.35,-4.4,13.35,-5.23,13],
      ['#78ffbf',-3.65,11.9,-3.65,7.89,-0.8,7.89,-0.8,11.77,0.21,11.77,0.21,5.48,3.06,5.48,3.06,11.9],
      ['#fdea65',4.07,11.9,4.07,3.24,6.92,3.24,6.92,11.9],
      ['#ff9325',7.93,11.9,7.93,0.86,10.78,0.86,10.78,11.9],
      [red,11.79,11.9,11.79,-1.11,14.64,-1.11,14.64,11.9],
      ['#fff2d8',18.34,8.54,16.77,7.27,16.08,5.54,16.41,3.74,17.7,2.26,19.66,1.43,21.86,1.43,23.82,2.26,
        25.11,3.74,25.44,5.54,24.75,7.27,23.18,8.54,22.57,7.7,23.74,6.75,24.26,5.45,24.01,4.11,23.05,3,21.58,2.38,
        19.94,2.38,18.47,3,17.51,4.11,17.26,5.45,17.78,6.75,18.95,7.7],
      [red,19.53,5.36,23.69,2.63,21.51,6.21,20.18,6.21]
    ],20.69)};
}
const cache=new Map();
const wingsForKit=['#ff38aa','#16caff','#aff235'];
// A new shirt never changes the flights on an existing set. A score
// strip can ask for their colour without building every barrel profile.
export function rivalFlightColour(id,visit=1){
  if(typeof id!=='string'||!Object.hasOwn(sets,id))return null;
  const row=sets[id];
  if(typeof row==='function')return rivalKit(id).flight.colour;
  const turn=Number.isSafeInteger(visit)&&visit>0?visit-1:0;
  return id==='kit'?wingsForKit[turn%wingsForKit.length]:row.colour;
}
export function rivalKit(id,visit=1){
  if(typeof id!=='string'||!Object.hasOwn(sets,id))return null;
  const row=sets[id];
  if(typeof row==='function'){
    if(!cache.has(id))cache.set(id,row());
    return cache.get(id);
  }
  const colour=rivalFlightColour(id,visit);
  const key=id+colour;
  if(!cache.has(key))cache.set(key,{id,name:row.name,story:row.story,
    point:point(row.point),barrel:barrel(row.barrel),stem:stem(row.stem),
    flight:flight(row.flight,colour,row.art)});
  return cache.get(key);
}
