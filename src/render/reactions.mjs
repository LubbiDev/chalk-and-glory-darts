// Each row is the rival winning, the rival conceding, and their timing.
// The call comes after a dart has counted. No predicted results reach here.
import * as T from '../../vendor/three/three.module.min.mjs?v=121';
import {exchange} from './stroke.mjs?v=121';
import {palmAt} from './keepsakes.mjs?v=121';

const book={
  sal:['wave','curtsy',1.16],silk:['velvet','seat',1.15],
  dot:['clock','leap',1.22],flash:['record','cab',.76],
  kit:['forever','pockets',.97],ice:['silence','louder',1.27],
  gauge:['level','gap',1.09],chip:['order','oneChip',.82],
  rory:['bounce','slow',.89],len:['appeal','decision',1.11],
  mo:['archive','rewind',1.2],nell:['hamper','biscuit',.96],
  marge:['flex','prize',.94],pip:['bell','late',1.16],
  brock:['harbour','sunk',1.09],ida:['joist','polish',1.04],
  reg:['encore','tragedy',1.18],vera:['onAir','interview',1.03],
  basil:['chorus','solo',1.12],ezra:['orbit','dawn',1.33],
  dino:['dance','floor',.81],nora:['torque','approved',1.1],
  eli:['recital','yield',1.23],pearl:['cherries','payout',1.05],
  rhea:['finish','bend',.77],frank:['take','groove',1.1],
  gus:['foghorn','echo',.82],ada:['valve','freebie',.93],
  raf:['shelf','average',.95],pat:['vote','carried',1.17],
  stan:['glasses','repeat',.91],ivy:['tile','pattern',1.07],
  vito:['crowdShot','thumbnail',.89],flo:['sleep','alarm',1.31],
  tess:['tally','reset',.9],alf:['feather','weigh',1.05],
  joy:['roar','thursday',.94],lex:['buzzer','sliver',1],
  remy:['twoNames','otherHalf',.99],zap:['grabber','initials',.76],
  big_dave:['cheers','outplayed',1.02],steady_eddie:['tick','inspect',1.21],
  nervy_nigel:['surprise','drama',.88],treble_hunter:['pump','salute',1.12],
  pub_shark:['slice','edge',1.04]
};
const grips={
  loose:[.31,.13],open:[.89],fist:[0,1],thumb:[0,0,0,0,1],point:[0,0,1],
  flat:[.63],curl:[.03,.42],pinch:[0,0,0,1]
};
// Room beneath the heel of the hand for a raised collar or placket.
const chestEase={reg:13,eli:13,frank:10.7};
const {sin,PI}=Math;
const ease=v=>{const x=Math.max(0,Math.min(1,v));return x*x*(3-2*x);};
const bell=(x,a,d)=>sin(PI*ease((x-a)/d));

// Stan taps the hinge with his index pad as his head turns. Curl the
// finger into a fist once it clears the rim.
function adjustGlasses(R,head,t,release){
  const point=ease((t-.09)/.34)*(1-ease((t-.98)/.27));
  const lift=ease((t-.02)/.56),out=ease((t-.92)/.56),touch=lift-out;
  const arc=sin(PI*touch);
  const mark=new T.Vector3(28.58,32.45,23.76).multiply(head.scale)
    .applyQuaternion(head.quaternion).add(head.position).sub(R.upper.position);
  const pad=new T.Vector3(39.25,10.36,-.83);
  mark.sub(pad.applyEuler(new T.Euler(-.57,1.5,.63,'YXZ')));
  R.reach(63*(1-lift)+mark.x*touch+61*out+16*arc,
    -69*(1-lift)+mark.y*touch+(21-12*release)*out,
    34*(1-lift)+mark.z*touch+47*out+13*arc,.55+.73*out);
  R.fore.rotateX(-.94*out);
  palmAt(R,-.57,1.5,.63,touch);
  R.act(0,1-point,point);
}

export function reaction({p,frame,spine,lead:R,free:L,head,blink,seconds,rivalWon,big,
                          rack,pocket,clearance,spares=0}){
  const [victory,defeat,pace]=book[p.id]||['cheers','nod',1];
  const act=rivalWon?victory:defeat;
  const t=seconds/pace, sign=frame.scale.z;
  const start=ease((t-.04)/.49),turn=ease((t-.19)/.72),release=ease((t-1.57)/.93);
  const kick=bell(t,.14,.68),counter=bell(t,.77,.72);
  const breath=sin(seconds*2.52+.25), rhythm=sin(seconds*3.7)*.015;
  const weight=rivalWon?(big?1.22:1):.76;
  const pulse=weight*(kick+.58*counter);
  const hold=start*(1-.36*release);
  const beat=sin((t-.22)*10.76)*bell(t,.22,1.35);
  let yaw=-.68+.41*turn,tilt=.04,roll=.035*sign,look=-.29+.24*turn;
  let lift=rivalWon?.53:.05, closed=rivalWon?.05:.64, squint=.036, gazeY=.04;
  let pitch=-.027+.04*weight*pulse, bodyTurn=.18*turn, sway=.019*breath;
  R.dart.visible=false;
  R.upper.position.y=L.upper.position.y=-1;
  // Rebuild the final pinch after resetting both shoulders. A direct
  // seek can start from the raised shoulders of a previous reaction.
  const carry=rivalWon&&(spares===1||spares===2);
  if(carry)exchange(R,L,rack,{height:pocket,count:spares,
    willTake:false,wave:0,reset:0,watch:0,waiting:0,build:p.width,clearance});
  else for(const dart of rack)dart.visible=false;
  frame.position.set(0,(5*pulse+1.4*breath)*weight,0);
  frame.rotation.set(0,-.09,0);
  spine.position.y=-110+breath*.53;
  const {sections,shoulder,belt,seat}=p.fit;
  // Allow for Dot's double watch chain along the lower edge.
  const [hipDepth,,width]=sections(p.id==='dot'?-80:-75);
  const lane=Math.max(14,seat-shoulder+15,2*(width-shoulder)+13);
  // Keep the spares pinched as the arm lifts into the cheer. Turn
  // the wrist along with the forearm so the flights stay clear.
  const room=13*Math.max(0,p.width-1),liftBeat=kick+.47*counter;
  function liftSpares(x,y,z,angles,strength,bend,alignment=0){
    const bones=[L.upper,L.fore,L.hand],from=bones.map(n=>n.quaternion.clone());
    const palm=new T.Quaternion().setFromEuler(new T.Euler(...angles,'YXZ'));
    L.reach(x,y,z,bend,palm,alignment);
    if(act==='record')L.fore.rotateX(-1.08);
    L.hand.quaternion.copy(L.upper.quaternion).multiply(L.fore.quaternion).invert().multiply(palm);
    bones.forEach((bone,i)=>bone.quaternion.slerp(from[i],1-strength));
  }
  function arm(A,coords,angles,gesture='loose',strength=hold,bend=.86){
    const s=A.side;
    const [x,y,z]=coords;
    if(carry&&A===L)return liftSpares(x,y,-z,
      [act==='record'?-.35:-.16,-.79,Math.min(1.26,.96+y*.009)],strength,bend);
    // Take the wrist out around the shirt before bringing the palm in.
    const arc=z<20?sin(PI*strength):0;
    A.reach(18+(x-18)*strength+(18+8*strength)*arc,-124+(y+124)*strength,
      s*(lane+(z-lane)*strength+13*arc),.54+strength*(bend-.54));
    if(angles)palmAt(A,s*angles[0],s*angles[1],angles[2],strength);
    A.act(...grips[gesture]);
  }
  function hip(A){
    if(carry&&A===L){
      const chest=act==='glasses'?14:0;
      return liftSpares(57+room+2*liftBeat,-52+chest+9*liftBeat+1.2*breath,-9-4*liftBeat,
        [-.17,-.99,-.08+.1*liftBeat],start,.29,.24);
    }
    // The fingers touch the curved front panel about 32 units inside
    // the wrist. Follow the belt as the upper body tips or bows.
    const side=11+Math.max(0,belt-shoulder+3)*.6;
    const tuck=.6*(shoulder+side-32)**2/width;
    const follow=28*pitch+A.side*(2.4-35*sway)+1.7*kick;
    arm(A,[hipDepth-tuck+2.3+follow,-76+breath*.7,side],[-.42,1.17,-.41],'loose',start,.98);
  }
  function chest(A,g='flat'){
    if(carry&&A===L)return liftSpares(57+room,-32+4*liftBeat,-7,[-.16,-1.14,.27],start,.62,.13);
    const allowance=act==='wave'?11.25:chestEase[p.id]||(g==='curl'?12:10);
    arm(A,[sections(-27)[0]+allowance,-22,-12],[-.06,1.66,.33],g,start,.82);
  }
  switch(act) {
    case 'buzzer':
    case 'leap':
    case 'clock':{
      const check=ease((t-.17)/.31)*(1-ease((t-1.32)/.45));
      // A second glance at the actual watch, then turn the dial out
      // to show the other player. The chain hangs from the moving pinch.
      const open=ease((t-1.15)/.73);
      p.trinket.hang(R,seconds,false);
      if(act==='buzzer'){
        // Lex stops the clock with a click of the opposite thumb.
        const click=bell(t,.84,.56);
        if(carry)arm(L,[59,-18+31*click,27+11*click],null,'loose',hold,1.08);
        else{
          arm(L,[61,8+29*click,34],[.15,.71,.87+.33*click],'thumb',hold,1.03);
          L.act(0,click,0,0,1-click);
        }
      }else if(act==='leap'){
        // Dot checks the date too. Same time next leap year?
        const when=ease((t-.62)/.59);
        arm(L,[62,-17+42*when,36],[.09,.78,.48+.59*when],'open',hold,1.08);
        L.fore.rotateX(-1.19*hold);
      }else hip(L);
      tilt=-.21*check+.1*turn; yaw=-.63-.37*check+.32*open;
      look=.21*check-.16*open;gazeY=-.39*check;lift=.33+.54*counter;
      roll=.09*turn;closed=rivalWon?.12:.15+.62*check;
      if(act==='buzzer'){tilt+=.24*counter;yaw+=.32*counter;lift+=.21*counter;}
      else if(act==='leap'){roll-=.2*counter;yaw+=.49*counter;lift+=.27*counter;}
      else {tilt+=.17*open;gazeY+=.26*open;}
      break;
    }
    case 'record':{
      // Mick turns out the dial then signals number one to the room.
      const claim=ease((t-.43)/.41);
      const dial=ease((t-.025)/.57)*(1-.36*release);
      arm(L,[48,20+8*kick,26],null,'fist',dial,.22);
      if(!carry)L.fore.rotateX(-1.62*dial);
      arm(R,[61,18+45*claim+6*counter,57],[.08,.67,1.38+.15*claim],'point',hold,1.29);
      bodyTurn-=.19*turn;pitch+=.074*claim;
      tilt+=.12*claim-.143*kick;roll=-.13*turn;
      yaw+=.37*kick-.22*counter;look-=.26*kick;gazeY-=.36*kick;
      lift+=.34*claim;
      break;
    }
    case 'finish':{
      // Rhea punches through the line with the opposite arm leading.
      const drive=bell(t,.39,.92);
      const exhale=bell(t,.03,.76);
      arm(L,[57,48+15*kick-29*drive,43],[.09,.88,1.29],'fist',ease((t-.02)/.58)*(1-.36*release),1.03);
      arm(R,[79-24*kick,-49+32*drive,12],[.1,.89,.71],'fist',start,.68);
      squint+=exhale;tilt-=.21*exhale;
      bodyTurn+=.23*turn-.24*drive;pitch-=.117*drive;
      sway-=.12*turn;tilt+=.19*kick-.09*drive;roll=.18*turn;
      frame.position.y-=8*drive;
      break;
    }
    case 'bend':{
      // Rhea dips for the line anyway. A look sideways tells her who got there.
      const lean=bell(t,.13,.89),see=ease((t-.61)/.48);
      arm(R,[78,-36+41*lean,28],[.04,.57,.44+.31*lean],'fist',hold,.94);
      arm(L,[51,-43+42*see,26],[.12,.68,.56+.29*see],'open',hold,.91);
      pitch-=.24*lean;tilt-=.12*lean;roll+=.17*see;
      bodyTurn+=.27*lean-.29*see;yaw+=.57*see;look+=.26*see;
      frame.position.y-=9*lean;lift+=.58*see;
      break;
    }
    case 'take':{
      // Frankie counts in, then cuts the band off after one take.
      const stop=ease((t-.77)/.38),tap=bell(t,.26,.39)+bell(t,.61,.36);
      hip(L);
      arm(R,[69+9*stop,7-25*tap+25*stop,28+19*stop],
        [.06,.67,.79-.32*tap+.38*stop],'point',hold,1.01);
      R.act(.88*stop,0,1-stop);
      tilt-=.14*tap-.13*stop;gazeY-=.28*tap;roll-=.15*stop;
      yaw+=.23*stop;lift+=.42*stop;
      break;
    }
    case 'groove':{
      // He is already nodding along to the winner's number.
      const back=bell(t,.67,1.04);
      chest(L);
      arm(R,[61,13+19*beat-23*back,45-18*back],
        [.21,.67,1.1+.22*beat-.43*back],'pinch',hold,1.03);
      tilt+=.16*beat-.1*back;roll-=.14*back;lift+=.44*back;
      bodyTurn+=.14*beat;
      break;
    }
    case 'foghorn':{
      // Gus remembers the neighbours one bellow too late.
      const sorry=ease((t-.72)/.51);
      arm(R,[56,38+13*kick-45*sorry,48-25*sorry],
        [.19,.83,1.22-.68*sorry],'fist',hold,1.21);
      R.act(.83*sorry,1-sorry);
      arm(L,[58,29+17*kick-51*sorry,41],[.14,.82,1.24-.81*sorry],'fist',hold,1.11);
      tilt+=.29*kick-.17*counter;roll+=.18*sorry;
      yaw+=.42*counter;look+=.32*counter;lift+=.51*counter;
      frame.position.y+=7*kick-7*counter;
      break;
    }
    case 'echo':{
      // Checks both sides of the hall. That noise wasn't him.
      const listen=ease((t-.55)/.61);
      for(const A of [R,L]){
        const hear=A===R?1-listen:listen;
        arm(A,[51,3+34*hear,31-10*hear],[.11,.93,1.02+.31*hear],'open',hold,1.02);
      }
      roll+=.23*(kick-counter);yaw+=.51*(counter-kick);look+=.19*(counter-kick);
      tilt+=.12*turn;lift+=.69*turn;
      break;
    }
    case 'valve':{
      // Ada closes the tap, waits for a drip, then gives it a final nip.
      const down=ease((t-.55)/.38),nip=bell(t,1.24,.49);
      hip(L);
      arm(R,[63,38-52*down-9*nip,36-13*down],
        [.29-.79*down-.4*nip,.66,1.19-.48*down],'fist',hold,1.18);
      tilt+=.11*kick-.19*down-.087*nip;gazeY-=.19*down;
      roll+=.21*counter;lift+=.34*nip;pitch-=.063*down;
      break;
    }
    case 'freebie':{
      // She was going to charge for that. Waves the call-out fee away.
      const waive=ease((t-.61)/.5);
      hip(L);
      arm(R,[61+28*waive,-3+29*waive,24+23*waive+5*beat],
        [.11,.67,.65+.54*waive+.15*beat],'pinch',hold,1.02);
      R.act(.82*waive,0,0,1-waive);
      tilt-=.17*kick;roll+=.14*waive;yaw+=.18*beat;
      lift+=.39*waive;
      break;
    }
    case 'shelf':{
      // Raf needs a bigger shelf. Check how much room is left at each end.
      const wide=ease((t-.56)/.57);
      arm(R,[76-16*wide,4-16*wide,18+39*wide],[-.43,.64,.6-.46*wide],
        'flat',hold,1.12);
      if(carry)arm(L,[64,-22+14*wide,22+17*wide],null,'loose',hold,1.13);
      else arm(L,[72-14*wide,4-16*wide,11+33*wide],[-.42,.54,.58-.44*wide],
        'flat',hold,1.13);
      yaw+=.47*(counter-kick);look+=.22*(counter-kick);tilt-=.17*wide;
      roll-=.16*counter;lift+=.47*wide;
      break;
    }
    case 'average':{
      // One small request for the engraver. Put the average on there.
      const engrave=ease((t-.52)/.73);
      arm(L,[66,-26+16*engrave,19],[.19,.79,.63],'flat',hold,.88);
      L.fore.rotateX(-1.18*hold);
      arm(R,[56+15*engrave,28-18*engrave,31-35*engrave],
        [.13,.76+.53*engrave,1.25-1.22*engrave],'point',hold,.95);
      tilt+=.17*kick-.23*engrave;gazeY-=.34*engrave;yaw+=.51*engrave;
      lift+=.46*kick;
      break;
    }
    case 'vote':{
      // Pat calls a vote. For a moment both hands are in favour.
      const count=ease((t-.67)/.47);
      arm(R,[52,52-38*count,39],[.19,.82,1.27-.36*count],'open',hold,1.18);
      R.act(.87*(1-count),0,count);
      if(carry||!big)hip(L);
      else arm(L,[58,4+36*kick-23*count,34],[.19,.78,.96+.31*kick],'open',hold,1.02);
      tilt+=.12*kick-.24*counter;roll-=.09*count;lift+=.37*kick;
      break;
    }
    case 'carried':{
      // The chairwoman's hand takes its time going up for the opposition.
      const agree=ease((t-.68)/.65);
      hip(L);
      arm(R,[63-12*agree,-17+49*agree,31],[.21,.72,.61+.61*agree],
        'loose',hold,1.13);
      R.act(.21+.53*agree,.23*(1-agree));
      tilt+=.09*kick-.16*bell(t,1.22,.69);yaw-=.33*kick;
      roll-=.17*agree;lift+=.48*agree;
      break;
    }
    case 'repeat':{
      // Stan asks for another demonstration with two matching short strokes.
      const again=bell(t,.44,.76)+bell(t,1.14,.71);
      hip(L);
      arm(R,[51+39*again,27-19*again,28],[.09,.78-.42*again,1.21-.86*again],
        'flat',hold,1.04);
      tilt-=.16*again;pitch-=.078*again;roll+=.13*turn;lift+=.51*turn;
      break;
    }
    case 'tile':{
      // Ivy seats the last corner, holds it there, then peels her hand back.
      const press=ease((t-.57)/.42)*(1-ease((t-1.22)/.4));
      hip(L);
      arm(R,[61+46*press,21-17*press,31],[.13,.61-.32*press,1.09-.46*press],
        'flat',hold,1.01);
      roll+=.21*press;tilt-=.12*press;pitch-=.092*press;
      yaw-=.21*press;lift+=.32*counter;
      break;
    }
    case 'pattern':{
      // Two palms trace the edges. She tips her head to check the pattern.
      const trace=ease((t-.52)/.68);
      for(const A of [R,L]){
        arm(A,[76,4+A.side*(21-39*trace),21+9*trace],
          [.14,.63,.87+.36*A.side*(1-2*trace)],'flat',hold,1.12);
      }
      tilt-=.11*turn;yaw+=.41*(counter-kick);roll+=.26*counter-.16*kick;
      lift+=.57*turn;
      break;
    }
    case 'bounce':{
      // Rory catches the first shout low, then springs back off it.
      const spring=bell(t,.64,.91);
      arm(R,[58,9+51*spring,56],[.13,.86,1.04+.31*spring],'fist',hold,1.41);
      arm(L,[63,-31+25*kick-9*spring,30],[.07,.86,.43],'open',hold,1.15);
      bodyTurn+=.26*beat;pitch+=.158*spring-.1*kick;
      tilt+=.26*spring-.18*kick;roll=.23*beat;
      frame.position.y+=11*spring-13*kick;
      tilt-=.18*bell(t,1.23,.63);lift+=.33*kick;
      break;
    }
    case 'flex':{
      // Marge keeps the strong arm up while beckoning for a cheer.
      const cheer=ease((t-.32)/.48);
      arm(R,[44,49+8*kick-21*counter,56-8*kick],[.32-.56*cheer,.91,1.31-.18*counter-.13*kick],'fist',hold,1.52);
      R.act(.92*cheer,1-.92*cheer);
      arm(L,[74,-11+22*counter,13],[.18,.54,.51+.29*counter],'open',hold,1.08);
      sway-=.112*turn;bodyTurn+=.04*turn;
      yaw-=.24*turn;tilt+=.14*pulse;roll=.19*turn;
      roll-=.19*counter;lift+=.37*kick;
      break;
    }
    case 'slow':{
      // Rory asks to see the stroke again at half speed.
      const play=ease((t-.58)/1.03);
      arm(L,[52,19-28*play,31],[.13,.72,1.21-.65*play],'flat',hold,1.01);
      arm(R,[48+63*play,27-19*play,37-17*play],[.11,.73-.47*play,1.13-.97*play],
        'point',start*(1-.39*release),.89);
      yaw+=.24*kick-.34*play;roll-=.19*turn;tilt+=.17*kick-.18*play;
      pitch-=.113*play;lift+=.55*kick;gazeY-=.14*play;
      break;
    }
    case 'appeal':{
      // Len waits an excruciating beat to raise his umpire’s finger.
      const up=ease((t-.63)/.43);
      hip(L);
      arm(R,[73-24*up,3+51*up,31],[.04,.77,.36+1.04*up],'point',hold,1.11);
      R.act(0,1-up,up);
      tilt-=.17*kick-.12*up;roll-=.11*turn;
      yaw+=.17*up;lift+=.36*up;
      break;
    }
    case 'decision':{
      // The same umpire's call, reluctantly given the other way.
      const giveIt=ease((t-.71)/.56);
      hip(L);
      arm(R,[55+45*giveIt,31-33*giveIt,29+12*giveIt],
        [.13,.75-.47*giveIt,1.18-.88*giveIt],'point',hold,1.17);
      R.act(.71*giveIt,0,1-giveIt);
      bodyTurn-=.19*giveIt;tilt+=.14*kick-.23*counter;
      yaw-=.17*kick+.14*giveIt;roll+=.18*turn;lift+=.41*kick;
      break;
    }
    case 'archive':{
      // Mo holds the freeze frame, then files it on the good shelf.
      const file=ease((t-.62)/.49);
      chest(L);
      arm(R,[64+12*file,-18+59*file,23+16*file],[.12,.68,.51+.56*file],'pinch',hold,1.01);
      R.act(.64*file,0,0,1-file);
      tilt+=.27*file-.18*kick;gazeY+=.24*file-.16*kick;
      yaw-=.21*file;lift+=.34*file;pitch+=.05*file;
      break;
    }
    case 'rewind':{
      // Watch it back. Her eyes follow a little circle in reverse.
      const rewind=2*PI*ease((t-.32)/1.37);
      hip(L);
      arm(R,[63,16+17*sin(rewind),36+15*sin(rewind+PI/2)],
        [.09,.63,1+.18*sin(rewind)],'point',hold,1.12);
      yaw-=.19*sin(rewind+.8);tilt+=.16*sin(rewind);
      roll-=.13*turn;lift+=.44*counter;
      break;
    }
    case 'hamper':{
      // Cup. And the hamper. Nell adds a second finger for the second prize.
      const both=ease((t-.68)/.4);
      if(carry)hip(L);else arm(L,[66,-17-19*counter,29],[.15,.7,.47],'curl',hold,1.09);
      arm(R,[56-8*both,19+9*kick+32*both,29+25*both],[.1,.42,1.16+.15*both],'point',hold,1.15);
      // Count the prizes palm out to the room.
      R.fore.rotateX(-1.69*start);
      R.act(0,0,1-both,0,0,both);
      roll+=.19*kick-.15*counter;tilt+=.17*both-.14*kick;
      yaw+=.24*both;lift+=.4*both;
      break;
    }
    case 'biscuit':{
      // She'll part with a biscuit. One.
      const one=ease((t-.72)/.48);
      hip(L);
      arm(R,[92-37*one,-11+42*one,42-17*one],
        [.16,.35+.45*one,.38+.86*one],'open',hold,1.16);
      R.act(.85*(1-one),0,one);
      bodyTurn-=.21*kick;roll-=.17*one;tilt-=.2*counter;
      yaw+=.17*one;lift+=.55*one;
      break;
    }
    case 'prize':{
      // Marge indicates the biggest bear, then the smallest.
      const small=ease((t-.68)/.57);
      for(const A of [R,L]){
        arm(A,[62,1-14*small,54-66*small],[.13,.58+.67*small,.82+.31*small],
          'open',hold,1.13);
        A.act(.84*(1-small),0,0,small);
      }
      tilt+=.15*kick-.19*counter;roll-=.13*small;lift+=.53*small;
      sway+=.087*kick;bodyTurn-=.16*small;
      break;
    }
    case 'bell':{
      // Pip taps the desk bell first. Then a properly deferential bow.
      const ding=bell(t,.32,.47),bow=bell(t,.78,.86);
      hip(L);
      arm(R,[81-18*bow,2-27*ding-17*bow,26-18*bow],
        [-.59+.5*bow,.36+.74*bow,.32-.42*ding+.09*bow],'flat',hold,.97);
      pitch-=.27*bow;tilt-=.14*ding+.16*bow;squint+=.33*bow;
      frame.position.y-=9*bow;gazeY-=.27*ding;lift+=.42*turn;
      break;
    }
    case 'late':{
      // A late checkout. Pip consults the watch on his other wrist.
      const extra=ease((t-.68)/.47);
      arm(L,[72,-11-34*extra,2],[.04,.83,.38],'curl',start,.78);
      arm(R,[56+35*extra,-17+41*extra,21+16*extra],
        [.11,.73,.76+.37*extra],'open',hold,1.02);
      tilt-=.29*kick-.09*extra;look+=.36*kick;gazeY-=.33*kick;
      yaw+=.69*kick-.14*extra;pitch-=.06*kick;roll+=.15*extra;
      break;
    }
    case 'harbour':{
      // Brock rides out the swell before pulling a fist into safe harbour.
      const haul=ease((t-.66)/.53);
      hip(L);
      arm(R,[72-12*haul,27-51*haul,42-34*haul],[.11,.63+.34*haul,1.21-.67*haul],'fist',hold,1.08);
      sway+=.14*kick-.11*counter;roll-=.19*kick-.12*counter;
      pitch+=.053*kick-.096*counter;tilt+=.19*kick-.11*counter;
      yaw-=.28*kick;lift+=.21*turn;
      break;
    }
    case 'sunk':{
      // A steady salute sinks below the waterline. The head follows last.
      const sink=ease((t-.56)/.79),after=bell(t,1.03,.89);
      hip(L);
      arm(R,[60,31-87*sink,32],[.03,.64,1.02-.83*sink],'flat',start,1.02);
      tilt-=.31*after;gazeY-=.26*after;roll+=.16*sink;lift+=.61*after;
      pitch-=.11*after;frame.position.y-=7*after;
      break;
    }
    case 'joist':{
      // Ida props up the mantelpiece. It starts to sag again.
      const heave=bell(t,.28,1.39);
      hip(L);
      arm(R,[66-12*heave,-4+61*heave,33],[.09,.77,.69+.5*heave],'flat',hold,1.08);
      R.fore.rotateX(1.07*hold);
      tilt+=.27*heave-.18*kick;gazeY+=.26*heave;
      yaw-=.16*heave;lift+=.47*counter;sway-=.09*heave;
      frame.position.y-=8*bell(t,1.23,.72);
      break;
    }
    case 'polish':{
      // A last inspection and a little buff before handing it over.
      const wipe=sin(11*t)*bell(t,.18,.97),pass=ease((t-.92)/.52);
      hip(L);
      arm(R,[67+27*pass,1+14*wipe-16*pass,32+12*wipe+12*pass],
        [.19,.81-.54*pass,1.07+.2*wipe-.68*pass],'flat',hold,1.05);
      tilt-=.17*kick+.12*counter;roll+=.08*wipe;look-=.2*wipe;
      yaw-=.21*pass;lift+=.47*pass;
      break;
    }
    case 'wave':{
      // A royal wave for each side of the room.
      const sweep=sin(8*t)*bell(t,.29,1.74),balcony=ease((t-.62)/.55);
      chest(L);
      arm(R,[55,38+11*kick-8*balcony,48+9*sweep],[-.25,1.12,1.28+.25*sweep],'open',hold,1.09);
      bodyTurn+=.23*kick-.17*balcony;
      pitch+=.064*turn-.145*kick;tilt+=.12*turn-.14*kick;
      yaw+=.23*counter;look-=.24*counter;roll=.14*turn;
      lift=.64;closed=.22;
      break;
    }
    case 'encore':{
      // Reg leans in for a better class of boo. With two darts in hand
      // he makes a particularly extravagant business of taking the bow.
      const listen=bell(t,.21,.87),bow=bell(t,.81,1)*(spares===2?1:.7);
      const sweep=ease((t-.71)/.6);
      hip(L);
      arm(R,[37+20*sweep,26+13*listen-18*bow,21+41*sweep],
        [.14,1.25-.82*sweep,1.32-.55*sweep],'open',hold,1.07);
      tilt+=.094*listen-.22*bow;roll+=.29*listen;look+=.21*listen;
      yaw+=.39*listen-.24*bow;pitch-=.29*bow;sway+=.14*listen;
      frame.position.y-=11*bow;
      break;
    }
    case 'tragedy':{
      // A tragic ending, until he peeks to see if anyone is watching.
      const swoon=bell(t,.14,1.19),peek=bell(t,1.06,.69);
      chest(R);
      arm(L,[45+18*peek,4+44*swoon,35-21*swoon],
        [-.23,.88+.41*swoon,1.05-.52*peek],'flat',hold,1.06);
      pitch+=.17*swoon;tilt+=.34*swoon-.1*peek;roll-=.19*swoon;
      squint+=.94*swoon;look+=.42*peek;yaw+=.36*peek;lift+=.79*peek;
      break;
    }
    case 'onAir':{
      // Vera has a point to make, checks it against the board, and signs off.
      const check=bell(t,.55,.73),done=ease((t-1)/.43);
      hip(L);
      arm(R,[57+31*done,28+8*kick-24*done,23+15*check],
        [.16,.83-.52*done,1.28-.83*done],'point',hold,1.08);
      yaw-=.43*check;look-=.23*check;tilt+=.13*check-.18*bell(t,1.1,.6);
      roll-=.16*kick;lift+=.36*kick;
      break;
    }
    case 'interview':{
      // One very short question, then hold the floor open for the winner.
      const pass=ease((t-.66)/.75);
      hip(L);
      arm(R,[59+53*pass,18-20*pass,3+31*pass],[.22,.71-.39*pass,1.08-.55*pass],
        'fist',start*(1-.23*release),.86);
      R.act(.71*pass,1-pass);
      lift+=.88*kick;bodyTurn-=.32*pass;yaw+=.34*kick-.23*pass;
      tilt-=.127*kick;roll+=.19*pass;look-=.19*pass;
      break;
    }
    case 'chorus':{
      // Basil brings the balcony in late and cuts everyone off together.
      const up=bell(t,.37,.83),cut=ease((t-1.18)/.31);
      arm(R,[73-21*up,6+58*up+15*counter,43-24*cut],
        [-.19,.84,1.02+.37*up-.45*cut],'open',hold,1.16);
      R.act(.89*(1-cut),cut);
      if(carry)hip(L);
      else arm(L,[68,8+31*counter-17*cut,55],[.02,.74,1.14-.79*cut],'open',hold,1.22);
      yaw+=.28*up-.19*counter;tilt+=.24*up-.17*cut;gazeY+=.26*up;
      pitch+=.07*up-.103*counter;lift+=.31*up;
      break;
    }
    case 'solo':{
      // The choir master joins in quietly behind the new soloist.
      const lead=bell(t,.33,1.05);
      chest(L);
      arm(R,[65+23*lead,16+15*kick-38*lead,29+27*lead],
        [-.75,.37,.94-.72*lead],'open',hold,1.12);
      yaw-=.28*lead;tilt+=.144*kick-.22*lead;roll-=.11*turn;
      pitch-=.084*lead;lift+=.4*counter;bodyTurn-=.14*turn;
      break;
    }
    case 'orbit':{
      // Ezra waits for the room to catch up, then lets out one long breath.
      const rise=bell(t,.23,1.16),exhale=bell(t,.88,1.23),lower=ease((t-.92)/.67);
      hip(L);
      arm(R,[69-18*rise,12+47*rise-21*lower,32+14*rise],
        [.05,.66,.67+.77*rise],'point',hold,1.12);
      R.act(.34*lower,.27*lower,1-lower);
      tilt+=.33*rise-.21*exhale;gazeY+=.39*rise-.17*exhale;
      yaw-=.22*rise;pitch-=.121*exhale;squint+=.43*exhale;
      frame.position.y-=13*exhale;
      break;
    }
    case 'dawn':{
      // He has seen this sort of light before. Sunrise.
      const shade=bell(t,.19,1.45);
      hip(L);
      arm(R,[52,21+51*shade,18-19*shade],[-.16,1.09+.31*shade,.94-.79*shade],
        'flat',hold,.91);
      yaw+=.38*shade;tilt+=.23*shade-.15*counter;roll-=.17*counter;
      gazeY+=.32*shade;squint+=.75*shade;pitch+=.09*shade;
      break;
    }
    case 'dance':{
      // Two quick accents, a freeze, then the shoulder comes in a beat late.
      const up=bell(t,.49,.58),pop=bell(t,1.36,.47);
      arm(R,[54,17+43*up-32*kick+19*pop,48+13*up],
        [.13,.67,.92+.39*up],'point',hold,1.14);
      if(carry)hip(L);else arm(L,[64,-34+21*kick,24],[.16,.74,.65],'fist',start);
      R.upper.position.y+=10*pop;
      sway+=.18*kick-.18*up+.12*pop;bodyTurn+=.27*kick-.28*up;
      roll-=.24*kick-.21*up+.17*pop;tilt+=.19*up-.14*pop;
      frame.position.y+=9*up-8*kick;
      break;
    }
    case 'floor':{
      // Dino starts the routine anyway, catches himself, clears the floor.
      const stop=ease((t-.57)/.51);
      arm(R,[63,16+27*kick-51*stop,45+19*stop],[.13,.67,1.2-1.23*stop],'point',hold,1.14);
      R.act(.83*stop,0,1-stop);
      arm(L,[57,-37+20*kick,24],[.16,.74,.64],'fist',start);
      tilt+=.14*kick-.29*counter;gazeY-=.3*counter;bodyTurn+=.3*kick-.27*stop;
      pitch-=.154*counter;roll-=.17*turn;lift+=.35*kick;
      break;
    }
    case 'torque':{
      // Nora puts two short turns on the left wrist. That will hold.
      const turnKey=bell(t,.37,.59)+bell(t,.9,.49);
      hip(L);
      arm(R,[66-16*turnKey,23-31*turnKey,39-13*turnKey],
        [.49-1.37*turnKey,.76,1.12-.41*turnKey],'fist',hold,.89);
      tilt-=.13*turnKey+.2*bell(t,1.31,.59);roll+=.14*turn;
      yaw-=.17*turnKey;look+=.23*turnKey;pitch-=.056*turnKey;
      break;
    }
    case 'approved':{
      // Checks the clearance with a pinch. Can't fault the workmanship.
      const pass=ease((t-.72)/.47);
      hip(L);
      arm(R,[52+29*pass,27-9*pass,33+9*pass],[.32,.45+.37*pass,1.14-.71*pass],'pinch',hold,1.08);
      R.act(0,0,0,1-pass,pass);
      yaw-=.33*kick;roll+=.21*kick;tilt-=.14*kick+.18*counter;
      squint+=.23*kick;lift+=.46*pass;look+=.34*kick;
      break;
    }
    case 'recital':{
      // Eli receives the applause, takes a bow and squeezes in an encore.
      const first=bell(t,.18,.84),again=bell(t,1.07,.58),dip=first+.57*again;
      hip(L);
      arm(R,[58,23-52*dip,57-38*dip],[-.32,.61+.35*dip,.99-.79*dip],'open',hold,1.07);
      pitch-=.31*dip;tilt-=.23*dip;roll+=.11*again;squint+=.54*dip;
      frame.position.y-=12*dip;lift+=.44*counter;
      break;
    }
    case 'yield':{
      // Starts to play himself off, then gives up the keyboard.
      const leave=ease((t-.86)/.54);
      for(const A of [R,L]){
        const note=bell(t,A===R?.23:.53,.49);
        arm(A,[89-16*leave,-13-21*note+8*leave,9+25*leave],
          [-.59+.67*leave,.21,.12-.39*note+.62*leave],'open',hold,.98);
      }
      tilt-=.23*kick+.09*counter;gazeY-=.31*kick;
      yaw+=.34*kick-.24*leave;lift+=.64*leave;roll+=.16*leave;
      break;
    }
    case 'cherries':{
      // Pearl counts off three imaginary cherries, then breaks into a grin.
      const stop=bell(t,.27,.43)+bell(t,.65,.41)+bell(t,1.02,.38);
      const grin=ease((t-1.2)/.48);
      hip(L);
      arm(R,[59-7*stop,23-34*stop+30*grin,46-18*stop],
        [.21,.83,1.16-.51*stop+.15*grin],'fist',hold,1.12);
      tilt-=.17*stop-.135*grin;roll+=.21*grin;
      yaw+=.32*grin;look-=.22*grin;lift+=.43*grin;pitch-=.044*stop;
      break;
    }
    case 'payout':{
      // The winnings have gone. Pearl checks both empty hands to be sure.
      const offer=ease((t-1.09)/.52);
      for(const A of [R,L]){
        const check=A===R?kick:counter;
        arm(A,[66+21*offer,-23+28*check+18*offer,19+12*offer],
          [.08,.54,.49+.24*check],'open',hold,1.13);
        A.fore.rotateX(1.21*A.side*hold);
      }
      tilt-=.24*(kick+counter);gazeY-=.25*(kick+counter);
      yaw+=.44*(counter-kick);look+=.29*(counter-kick);roll-=.15*offer;
      lift+=.51*offer;
      break;
    }
    case 'crowdShot':{
      // Vito gets his close-up, then asks for the whole room in shot.
      const wider=ease((t-.52)/.72);
      arm(R,[69-8*wider,7+12*kick-16*wider,39+21*wider],
        [.11,.68-.33*wider,.79-.44*wider],'point',hold,1.11);
      R.act(.82*wider,0,1-wider);
      if(carry)hip(L);
      else arm(L,[65,-41+45*wider,24+22*wider],[.1,.69,.64],'open',hold,1.07);
      bodyTurn+=.21*kick-.21*wider;roll-=.17*turn;
      yaw+=.36*kick-.37*wider;tilt+=.21*wider;lift+=.34*wider;
      break;
    }
    case 'thumbnail':{
      // Frames one profile, tries the other, likes that one too.
      const change=ease((t-.62)/.56);
      for(const A of [R,L]){
        const near=A===R?1-change:change;
        arm(A,[53,8+26*near,23+13*near],[.11,.76,.71+.42*near],
          'thumb',hold,1.07);
      }
      yaw+=.54*(change-kick);roll+=.2*(kick-counter);lift+=.6*turn;
      tilt+=.14*turn;bodyTurn-=.23*change;
      break;
    }
    case 'sleep':{
      // Back to the pillow. Flo opens one eye for the applause.
      const nap=ease((t-.54)/.48),peek=bell(t,1.45,.58);
      hip(L);
      arm(R,[56-16*nap,-7+38*nap,23-8*nap],[.03,1.14,.65+.54*nap],
        'flat',hold,.98);
      tilt-=.14*nap;roll+=.39*nap-.14*peek;
      yaw+=.31*nap;lift+=.49*peek;squint+=.88*nap-.74*peek;
      sway+=.081*nap;
      break;
    }
    case 'alarm':{
      // Her head wakes up a beat before her hands.
      const wake=ease((t-.44)/.38),startle=bell(t,.55,.82);
      for(const A of [R,L]){
        arm(A,[62,-48+61*wake+15*startle,28+7*A.side*startle],
          [.09,.72,.41+.78*wake],'open',hold,1.01);
        A.upper.position.y+=6*startle;
      }
      tilt-=.25*kick-.24*startle;roll+=.17*kick;
      squint+=.77*(1-wake);lift+=.94*wake;yaw+=.32*counter;
      frame.position.y+=9*startle;
      break;
    }
    case 'tally':{
      // Tess adds another neat stroke and moves one place along.
      const chalk=ease((t-.57)/.35),next=ease((t-.98)/.32);
      hip(L);
      arm(R,[76,26-45*chalk+18*next,33+23*next],
        [.16,.62,1.12-.67*chalk+.59*next],'point',hold,1.1);
      tilt+=.083*kick-.18*chalk+.12*next;roll-=.09*next;
      yaw-=.21*next;look-=.17*next;
      break;
    }
    case 'reset':{
      // Wipes the slate. Already on the next one.
      const wipe=ease((t-.43)/.49),one=ease((t-.86)/.36);
      hip(L);
      arm(R,[74-15*one,9+23*one,9+42*wipe-22*one],
        [-.37+.46*one,.71,1+.29*one],'flat',hold,1.02);
      R.act(.77*(1-one),0,one);
      bodyTurn+=.14*wipe;tilt-=.17*counter;
      yaw+=.32*(kick-counter);lift+=.51*one;
      break;
    }
    case 'feather':{
      // Alf opens his fingers and tracks a featherweight finish drifting up.
      const liftOff=ease((t-.57)/.67);
      hip(L);
      arm(R,[67-14*liftOff,-4+51*liftOff,26+11*liftOff],
        [.14,.68,.64+.47*liftOff],'pinch',hold,1.04);
      R.act(.86*liftOff,0,0,1-liftOff);
      tilt+=.29*liftOff-.13*kick;gazeY+=.36*liftOff;
      roll-=.19*liftOff;lift+=.33*liftOff;pitch+=.061*liftOff;
      break;
    }
    case 'weigh':{
      // Half a gram should do. The scales tip the other way.
      const tip=kick-counter;
      for(const A of [R,L]){
        arm(A,[69,-6+21*A.side*tip,33],[.09,.68,.66+.19*A.side*tip],
          'open',hold,1.04);
        A.fore.rotateX(1.33*A.side*hold);
      }
      yaw-=.51*tip;look-=.19*tip;tilt-=.14*turn;
      roll+=.17*tip;lift+=.46*counter;
      break;
    }
    case 'roar':{
      // Joy dips, catches her breath and surges back up.
      const surge=ease((t-.52)/.44);
      for(const A of [R,L])arm(A,[63-8*surge,-12+62*surge+A.side*9*beat,37+9*surge],
        [.15,.71,.72+.48*surge],'fist',hold,1.15);
      pitch-=.13*kick-.087*counter;tilt+=.17*counter-.13*kick;
      roll=.14*beat;lift+=.4*kick;bodyTurn+=.2*beat;
      frame.position.y+=10*counter-11*kick;
      break;
    }
    case 'thursday':{
      // A friendly fist bump, then a quick check that the rematch is on.
      const meet=bell(t,.24,.79),again=ease((t-.78)/.48);
      hip(L);
      arm(R,[66+46*meet,4+28*again,24],
        [.13,.59,.68-.34*meet+.31*again],'fist',hold,.96);
      R.act(0,1-again,0,0,again);
      pitch-=.12*meet;tilt-=.19*meet;roll+=.17*again;lift+=.51*again;
      break;
    }
    case 'sliver':{
      // Lex checks just how little time he was beaten by.
      const tick=ease((t-.62)/.59);
      hip(L);
      arm(R,[62,37-32*tick,22+22*tick],[.24,.71,1.27-.66*tick],
        'pinch',hold,1.07);
      yaw-=.39*tick;look-=.21*tick;tilt+=.11*kick-.17*tick;
      squint+=.31*counter;roll+=.24*tick;
      break;
    }
    case 'twoNames':{
      // Remy presents the two halves of his shirt in turn.
      const other=ease((t-.62)/.53);
      arm(R,[61,-8-15*other,34-38*other],[.18,.74+.39*other,1.02-.45*other],
        'thumb',hold,1.08);
      if(carry)hip(L);else arm(L,[58,-27+46*other,22],[.13,.72,.89],'thumb',hold,1.03);
      bodyTurn+=.24*kick-.35*other;roll+=.15*(kick-counter);
      yaw-=.39*kick-.43*other;tilt+=.14*turn;
      break;
    }
    case 'otherHalf':{
      // One half beaten. There is always the other half.
      const trade=ease((t-.51)/.69);
      for(const A of [R,L]){
        const side=A===R?trade:1-trade;
        arm(A,[67,-27+36*side,31+14*side],[.16,.71,.54+.46*side],
          'open',hold,1.12);
      }
      bodyTurn+=.24*trade-.18*kick;yaw+=.46*kick-.42*trade;
      tilt-=.11*turn;roll+=.17*trade;lift+=.61*counter;
      break;
    }
    case 'grabber':{
      // A bonus go at the grabber. Close the claw, hoist the prize.
      const grab=ease((t-.36)/.36),up=ease((t-.68)/.47);
      hip(L);
      arm(R,[81-26*up,16-24*grab+54*up,43],
        [-.39+.53*up,.63,.85-.44*grab+.83*up],'open',hold,1.14);
      R.act(.88*(1-grab),grab);
      tilt+=.21*up-.17*grab;roll+=.18*up;lift+=.42*up;
      bodyTurn-=.16*counter;frame.position.y+=7*counter;
      break;
    }
    case 'initials':{
      // Three quick taps to enter the winner's initials, then over to them.
      const tap=bell(t,.27,.42)+bell(t,.62,.38)+bell(t,.95,.38);
      const go=ease((t-1.13)/.47);
      hip(L);
      arm(R,[72+11*tap,17-13*tap+16*go,23+22*turn],
        [.11,.58,1-.31*tap+.18*go],'point',hold,.96);
      R.act(.81*go,0,1-go);
      tilt-=.12*tap;roll-=.12*go;yaw-=.31*turn;lift+=.57*go;
      break;
    }
    case 'velvet':{
      // Vic smooths his lapel and flicks away an imaginary speck of dust.
      const flick=ease((t-.74)/.42);
      hip(L);
      arm(R,[62+9*flick,-13+35*flick,5+37*flick],
        [.14,1.05-.47*flick,.58+.42*flick],'pinch',hold,.98);
      R.act(.71*flick,0,0,1-flick);
      tilt+=.13*flick-.15*kick;roll+=.17*turn;gazeY-=.23*kick;
      lift=.76*counter;closed=.23;
      break;
    }
    case 'seat':{
      // Vic checks that really was his seat and invites the winner to take it.
      const giveUp=ease((t-.57)/.72);
      chest(L);
      arm(R,[63+22*giveUp,7-44*giveUp,24+27*giveUp],
        [.11,.79-.55*giveUp,.89-1.04*giveUp],'open',hold,1.11);
      R.fore.rotateX(.87*giveUp*hold);
      bodyTurn-=.21*giveUp;tilt-=.19*kick+.11*counter;
      yaw+=.39*kick-.31*giveUp;roll-=.15*turn;lift+=.48*turn;
      break;
    }
    case 'cab':{
      // The call for a taxi comes before the shrug has even settled.
      const hail=ease((t-.47)/.48);
      arm(R,[59,4+51*hail,42],[.11,.82,.81+.46*hail],
        'open',hold,1.12);
      arm(L,[66,-9-33*hail,31],[.09,.71,.58],'loose',hold,1.08);
      R.upper.position.y=L.upper.position.y=6*kick-1;
      tilt+=.18*hail;roll-=.14*counter;yaw-=.41*hail;
      bodyTurn-=.17*hail;lift+=.77*kick;
      break;
    }
    case 'forever':{
      // Kit is sold on this set. A second look and he's less certain.
      const check=bell(t,.78,.87);
      if(carry)arm(L,[59,3+18*check,26],null,'loose',hold,1.07);
      else arm(L,[64,-17+22*check,24],[.14,.87,.71],'open',hold,1.06);
      arm(R,[54,34-35*check,39-25*check],
        [.16,.71+.24*check,1.19-.59*check],'point',hold,1.08);
      yaw+=.71*check;look+=.29*check;tilt-=.21*check;roll-=.16*check;
      squint+=.28*check;lift+=.39*kick;
      break;
    }
    case 'pockets':{
      // Searches one pocket, then the other. The winning set is at home.
      const left=ease((t-.61)/.44);
      for(const A of [R,L]){
        const search=A===R?1-left:left;
        arm(A,[51+18*(1-search),-19-39*search,13],
          [.14,.93,.32-.54*search],'loose',start,.82);
      }
      yaw+=.6*(counter-kick);tilt-=.21*turn;look+=.32*(counter-kick);
      roll+=.14*(kick-counter);lift+=.62*counter;pitch-=.08*turn;
      break;
    }
    case 'silence':{
      // A single palm lowers the volume. Faye waits for complete silence.
      const hush=ease((t-.58)/.64);
      hip(L);
      arm(R,[63+22*hush,19-37*hush,33],[-.39,.54,.99-.92*hush],
        'flat',hold,1.09);
      tilt+=.13*hush;roll-=.079*turn;lift=-.26;closed=.74;squint=.22;
      break;
    }
    case 'louder':{
      // The winner deserved a louder room. She brings the applause up.
      const up=ease((t-.53)/.67);
      for(const A of [R,L]){
        arm(A,[69,-22+49*up,31],[.08,.71,.47+.54*up],'open',hold,1.02);
        A.fore.rotateX(1.12*A.side*hold);
      }
      tilt+=.14*up-.19*kick;yaw+=.31*counter;lift+=.53*up;
      break;
    }
    case 'level':{
      // Cal runs his palm along the top of a perfectly level row.
      const along=ease((t-.56)/.67);
      hip(L);
      arm(R,[73,6,3+46*along],[-.46,.72-.31*along,.29],
        'flat',hold,1.05);
      yaw+=.26*kick-.32*along;look-=.31*along;tilt-=.12*turn;
      lift+=.34*turn;roll=0;
      break;
    }
    case 'gap':{
      // Cal opens up the gap and squints through it.
      const room=ease((t-.62)/.55);
      for(const A of [R,L]){
        arm(A,[73,-8+29*room,8+22*room],
          [.1,.63,1.13],'flat',hold,.97);
      }
      pitch-=.13*room;roll+=.18*room;tilt+=.13*room;
      squint+=.43*room;lift+=.34*kick;
      break;
    }
    case 'order':{
      // Chip checks the order number, then makes a very small offer.
      const offer=ease((t-.64)/.43);
      hip(L);
      arm(R,[53+35*offer,42-49*offer,47-18*offer],
        [.11,.69,1.16-.75*offer],'thumb',hold,1.17);
      R.act(0,0,0,offer,1-offer);
      yaw-=.36*kick;tilt+=.17*kick-.13*counter;
      roll+=.15*offer;lift+=.51*kick;
      break;
    }
    case 'oneChip':{
      // He nearly hands the lot over. One chip will do.
      const save=ease((t-.57)/.46);
      arm(L,[71-12*save,-21+6*save,24],[.07,.72,.57],'curl',hold,1.06);
      L.fore.rotateX(-1.16*hold);
      arm(R,[89-32*save,1+23*save,35],[.16,.56,.58+.49*save],
        'open',hold,1.03);
      R.act(.75*(1-save),0,0,save);
      tilt-=.21*kick;roll+=.2*save;lift+=.5*counter;
      break;
    }
    case 'glasses':{
      yaw+=.2*counter;
      pitch-=.105*counter;lift+=.32*turn;
      hip(L);
      roll=-.11*turn;tilt=.11*kick;
      break;
    }
    case 'curtsy':{
      // Mid-curtsy, Sal remembers to ask for another leg.
      const dip=bell(t,.17,1.19),again=ease((t-.77)/.58);
      chest(R);
      arm(L,[55+16*again,-42+62*again,22+17*again],
        [.12,.67,.51+.56*again],'open',hold,.98);
      pitch-=.31*dip;tilt=-.17*dip+.14*again;roll-=.14*again;
      frame.position.y-=13*dip;squint+=.58*dip;lift=.37*turn+.34*again;
      closed*=.47;
      break;
    }
    case 'cheers':{
      // Just the one? Dave changes his order to a round for the room.
      const round=ease((t-.56)/.55),laugh=sin(15*t)*bell(t,.8,1.2);
      arm(R,[70-17*round,12+48*round+6*laugh,37+22*round],
        [.1,.72-.29*round,.95+.41*round],'point',hold,1.22);
      R.act(.91*round,0,1-round);
      R.fore.rotateX(-1.4*round*hold);
      arm(L,[65,-32+29*round+4*laugh,22+19*round],
        [.14,.78-.21*round,.49+.32*round],'open',hold,1.07);
      if(!carry)L.fore.rotateX(-.96*round*hold);
      yaw-=.38*kick-.27*round;tilt+=.26*round-.19*kick+.057*laugh;
      pitch+=.11*round-.09*kick;roll+=.14*kick-.09*round;
      frame.position.y+=4*laugh;lift+=.43*kick;
      break;
    }
    case 'outplayed':{
      // Empty hands, cap over his eyes. He still gets a thumb up.
      const sigh=bell(t,.49,.91),drop=ease((t-.54)/.49),fair=ease((t-.97)/.46);
      const respect=bell(t,1.41,.54);
      arm(R,[68+25*fair,20-57*drop+58*fair,54-22*drop+27*fair],
        [.13,.58+.13*drop+.03*fair,1.02-.71*drop+.02*fair],'open',hold,1.08);
      R.fore.rotateX(1.12*(1-fair)*hold);
      // Close the fingers against the palm without folding the thumb.
      R.act(.88*(1-fair),0,0,0,fair,0,0,0,0,0,0,0,goal=>{
        for(let i=0;i<4;i++)goal[i][1]+=38*fair;
      });
      arm(L,[68-18*drop,20-91*drop,54-30*drop],
        [.13,.58+.38*drop,1.02-1.16*drop],'open',start,1.08);
      L.fore.rotateX(-1.12*(1-drop)*hold);
      L.act(.88-.62*drop,.14*drop);
      R.upper.position.y=L.upper.position.y=-1+4*kick-5*sigh;
      // The frame dip also draws the rugby shirt in. Slump at the shoulders.
      frame.position.y-=2.8*sigh+1.5*turn;
      pitch+=.062*kick-.18*sigh-.038*turn;
      yaw+=.17*turn-.22*sigh;
      tilt=.12*kick-.32*sigh-.21*respect-.03*turn;
      roll=-.084*turn+.02*breath;
      gazeY-=.21*sigh+.09*respect;
      lift=.71*kick-.29*sigh+.32*respect;closed=.97;
      break;
    }
    case 'tick':{
      // Eddie counts the darts back in a very precise three-four.
      const tick=sin((t-.58)*PI/.37)*bell(t,.26,1.43);
      const stop=ease((t-1.21)/.42);
      hip(L);
      arm(R,[66+12*stop,33+18*tick-45*stop,53-6*turn+23*tick],
        [.08,.71-.33*tick,1.2+.19*tick-.57*stop],'point',hold,1.05);
      R.act(.57*stop,0,1-stop);
      yaw-=.24*kick;look+=.21*tick;tilt-=.104*tick+.18*stop;
      roll=.063*tick;lift+=.22*stop;
      break;
    }
    case 'inspect':{
      // A missed beat. He starts counting again from one.
      const halt=bell(t,.47,.86),one=ease((t-.65)/.56);
      hip(L);
      arm(R,[77+15*one,-11+27*one,19+38*one],
        [.09,.86-.56*one,.43+.18*one],'flat',hold,1.05);
      R.act(.62*(1-one),0,one);
      yaw-=.37*kick-.16*one;tilt-=.21*kick-.09*one;
      roll+=.19*halt;look+=.31*halt;gazeY-=.34*kick;
      pitch-=.061*halt;lift+=.54*one;closed=.81;
      break;
    }
    case 'surprise':{
      // Nigel's hand is still. Stare at it. Now it starts again.
      const shake=sin(28*t)*bell(t,.7,1.47),go=ease((t-.61)/.47);
      arm(R,[62,9+43*go+4*shake,12+41*go+5*shake],
        [.1,1.08-.37*go,1.04+.31*go+.14*shake],'open',hold,.99);
      R.act(.89*(1-go),go);
      if(carry)hip(L);
      else arm(L,[64,-17+35*go,21+23*go],[.1,.71,.52+.53*go],'fist',hold,1.03);
      yaw-=.22*kick-.2*go;look+=.27*kick;tilt-=.16*kick-.29*go;
      pitch+=.14*go-.1*kick;roll-=.19*kick+.11*go;
      frame.position.y+=6*go+1.6*shake;lift+=.55*kick;closed=.05;
      break;
    }
    case 'drama':{
      // The twitch escapes. Nigel puts the offending hand away.
      const shake=sin(27*t)*bell(t,.11,.95),hide=ease((t-.67)/.54);
      const shrug=bell(t,.75,1.03);
      arm(R,[61-20*hide,34-126*hide+5*shake,35-11*hide+4*shake],
        [.11,.86-.39*hide,1.18-1.39*hide+.13*shake],'open',start,1.03);
      R.act(.88*(1-hide),.49*hide);
      arm(L,[63,-22+56*shrug,43],[.14,.67,.51+.72*shrug],'open',hold,1.07);
      L.fore.rotateX(-1.21*shrug);
      R.upper.position.y=L.upper.position.y=-1+5*shrug;
      yaw-=.32*kick-.39*shrug;tilt+=.14*kick-.29*hide;
      pitch-=.11*hide;roll+=.17*kick-.24*hide;lift=.73*kick;
      break;
    }
    case 'pump':{
      // The Guv'nor hauls himself up by his lapel. Keep going!
      const liftOff=ease((t-.55)/.49),show=bell(t,1.04,.77);
      arm(R,[62-8*liftOff,-18+85*liftOff-21*show,4+54*liftOff],
        [.09,1.22-.6*liftOff,.62+.81*liftOff-.21*show],'fist',hold,1.07);
      hip(L);
      frame.position.y+=9*liftOff-6*show;
      R.upper.position.y+=5*liftOff;
      bodyTurn+=.28*kick-.18*liftOff;pitch-=.17*kick-.116*liftOff;
      tilt-=.27*kick-.18*liftOff;roll-=.16*liftOff;
      yaw-=.34*kick-.19*liftOff;lift+=.34*show;
      break;
    }
    case 'salute':{
      // A salute becomes a formal introduction of the winner.
      const present=ease((t-.59)/.57),bow=bell(t,.78,1.08);
      hip(L);
      arm(R,[54+38*present,58-52*present,28+24*present],
        [.14,1.22-.95*present,.95-.67*present],'flat',hold,1.21);
      R.fore.rotateX(1.31*present*hold);
      R.act(.64+.22*present);
      yaw-=.23*present;tilt+=.16*kick-.15*bow;
      pitch-=.26*bow;roll+=.13*present;frame.position.y-=8*bow;
      lift=.6*kick+.33*bow;
      break;
    }
    case 'slice':{
      // Rita draws a line right through the score. Job done.
      const slash=ease((t-.57)/.37),tip=bell(t,.94,.7);
      hip(L);
      arm(R,[67+7*slash,17-9*slash,-17+78*slash],
        [.13,1.23-1.04*slash,.89-.19*slash],'flat',hold,1.13);
      R.fore.rotateX(-1.52*hold);
      bodyTurn+=.18*kick-.23*slash;yaw+=.24*kick-.34*slash;
      tilt+=.16*slash-.19*tip;roll-=.12*slash;lift+=.39*slash;
      break;
    }
    case 'edge':{
      // On the other side of that line by this much.
      const small=ease((t-.61)/.51),dip=bell(t,1.15,.53);
      hip(L);
      arm(R,[59+8*small,-17+54*small,12+45*small],
        [.11,1.02-.64*small,.52+.53*small],'flat',hold,1.06);
      R.fore.rotateX(-1.51*small*hold);
      R.act(.61*(1-small),0,0,small);
      yaw-=.32*small;tilt+=.14*small-.19*dip;roll-=.23*small;
      squint+=.31*small;lift+=.41*small;bodyTurn-=.08*small;
      break;
    }
    default:{
      hip(L);hip(R);
      tilt+=.035*turn-.265*kick-.149*counter;
      gazeY-=.12*pulse;
    }
  }
  if(rivalWon&&(act==='roar'||act==='record'||act==='finish')){
    // Let the eyes lead the triumphant shout into an acknowledgement.
    const crowd=bell(t,.48,.69);
    const other=bell(t,1.28,.94);
    const nod=bell(t,1.79,.59);
    const across=bell(t,2.14,.98);
    const side=act==='record'||act==='finish'?-1:1;
    yaw+=side*(.15*crowd-.115*other+.081*across);
    roll+=side*(.045*crowd-.071*other+.029*nod-.017*across);
    tilt+=.04*crowd-.13*other+.041*nod-.036*across;
  }
  spine.rotation.set(sway,bodyTurn,pitch+rhythm*.4,'XYZ');
  head.rotation.set(roll+breath*.014,yaw+rhythm,tilt+.015*breath,'YXZ');
  if(act==='glasses')adjustGlasses(R,head,t,release);
  p.sway.set(3*breath-12*beat,6*pulse,3*breath-14*beat);
  // Time the intake of breath to the first movement, and let a second
  // burst of applause draw out another syllable. The most reserved
  // players let the result show at one corner of the mouth.
  let open=0, corners=0, wry=0;
  if(rivalWon){
    const shout=act==='roar'||act==='pump'||act==='record'||act==='finish'||act==='bounce'||act==='foghorn';
    const greeting=act==='cheers'||act==='dance'||act==='chorus'||act==='encore'||act==='hamper'||act==='flex'||act==='shelf'||act==='crowdShot'||act==='twoNames'||act==='grabber'||act==='order';
    const held=act==='silence'||act==='slice'||act==='tick'||act==='level'||act==='velvet'||act==='torque'||act==='harbour'||act==='appeal'||act==='tile'||act==='sleep'||act==='tally';
    if(shout||greeting){
      const intensity=shout?1:.64;
      open=intensity*(kick*.95+counter*(act==='foghorn'?.24:.65)+.06*hold)*weight;
      corners=.39*turn-.24*kick;
      squint+=.22*kick;
      closed=.19-.14*turn;
    }else if(held){
      corners=(act==='silence'?.37:.57)*turn;
      wry=(act==='slice'||act==='velvet'?-.68:.36)*turn;
      squint+=.14*kick;
    }else{
      open=(act==='clock'||act==='buzzer'?.39:.24)*counter;
      corners=.37*turn+.12*counter;
      wry=.34*turn;
    }
  }else{
    const stung=['drama','cab','pockets','gap','inspect','slow','decision'].includes(act);
    const generous=['louder','oneChip','seat','solo','interview','approved','payout',
      'rewind','biscuit','prize','late','polish','echo','groove','freebie','pattern','thursday','otherHalf','initials','thumbnail'].includes(act);
    closed=Math.max(closed,.97-.57*turn*(generous?1:.04));
    corners=stung?-.75*hold:generous?-.21*kick+.59*turn:-.39*kick+.19*turn;
    wry=stung?.41*turn:generous?-.21*turn:.35*turn;
    open=(act==='drama'||act==='tragedy'?.78:act==='alarm'?.58:.14)*kick;
    if(stung){squint+=.18*counter;lift-=.66*counter;}
    if(generous)open+=.29*counter;
  }
  blink(seconds,closed,look,gazeY,lift+rhythm,squint,open,corners,wry);
  R.flex(); L.flex();
  return turn;
}
