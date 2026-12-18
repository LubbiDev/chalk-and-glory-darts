// A signature gesture has a set-up, a single accent and a resting pose.
// Adjust the eye line and the palm in the same space as the prop.
import * as T from '../../vendor/three/three.module.min.mjs?v=176';
import { seat,pitch } from './hand.mjs?v=176';
import { cupSeat } from './mounts.mjs?v=176';
import { palmAt } from './keepsakes.mjs?v=176';

const {PI,sin,cos}=Math;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const angle=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const grips={
  thumb:[0,0,0,0,1],peace:[0,0,0,0,0,1],handle:[0,.73],wave:[.94],hand:[.42,.07],fist:[0,.98],
  pinch:[0,0,0,1],finger:[0,0,.96],relax:[.1,.27],hold:[0,0]
};
// A named empty gesture uses the same grip on the walk and at
// the end of a visit. Only the dial below has its own calibration.
export function entranceGrip(arm,open=0,curl=0,point=0,pinch=0){
  arm.act(open,curl,point,pinch);
}

// Measure this grip against the gold dial at (21,18) in Ronnie's
// shirt print. Both pads turn with the cloth's normal as their axis.
// Keep the elbow free to move around them, even with two spares.
export function turnDown(R,rise,reach,trim,breath,place,fold=0,leave){
  const dial=new T.Vector3(39+.27*breath,-17.59,24.71);
  const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(.966,-.064,.252).normalize(),.5*trim-.25);
  const target=new T.Vector3(10.8,-19.71,25.24).applyQuaternion(turn).add(dial).sub(R.upper.position);
  const palm=angle(.05,.73,-.62).slerp(turn.multiply(angle(-.328,1.431,.419)),reach);
  const wrist=[46+(target.x-46)*reach+9*sin(PI*reach),-72+(72+target.y)*reach,16+(target.z-16)*reach];
  if(fold){
    // Lift the fingers off the print before crossing the other arm.
    const arc=sin(PI*fold);
    wrist[0]+=(65.1-wrist[0])*fold+19*arc;
    wrist[1]+=(-43.2-wrist[1])*fold+4*arc;
    wrist[2]+=(-64-wrist[2])*fold;
    palm.slerp(angle(-.36,1.75,.34),fold);
  }
  // An exceptional finish takes the same grip in reverse. Lift
  // from the cloth first, then let the palm open above the elbow.
  const up=leave?.rise||0;
  if(up){
    const {at,pose}=leave;
    wrist[0]+=(at[0]-wrist[0])*up+12*sin(PI*up);
    wrist[1]+=(at[1]-wrist[1])*up;
    wrist[2]+=(at[2]-wrist[2])*up;
    palm.slerp(pose,up);
  }
  place(wrist);
  const local=R.upper.quaternion.clone().multiply(R.fore.quaternion).invert().multiply(palm);
  R.hand.quaternion.slerp(local,rise);
  // Open the thumb over the gold and take the index to its lower
  // edge. Curl the last three fingers back towards the palm.
  const touch=reach*(1-fold)*(1-up);
  const open=.37*(1-reach)+.74*fold+(up?leave.open*up:0);
  R.act(open,0,0,.92*touch,0,0,0,0,0,0,0,0,goal=>{
    if(up)for(let i=0;i<4;i++){
      goal[i][1]+=(16+5*i)*leave.curl;
      goal[i][2]+=(4+2*i)*leave.curl;
    }
    goal[0][0]+=3*touch;goal[0][1]+=5.3*touch;
    goal[1][0]-=1.6*touch;
    for(let i=1;i<4;i++){
      goal[i][1]+=(21+5*i)*touch;
      goal[i][2]+=8*touch;
    }
    goal[4][0]+=12*touch;
    goal[4][1]-=4.3*touch;
  });
}

// Fore-aft and lateral offsets. Where the fingers rest across the
// side of the jersey, also set the roll, turn and spread of the palm.
const handRest={
  len:[4,-1.3,0,1.2,.71],nell:[8.29,2.8,-.2,1.37,.55],marge:[-1.17,2.3,0,1.2,.91],
  pearl:[4.13,-1,-.2,1.2,.55],alf:[4.65,3.6,-.2,1.37,.98],ivy:[2.4,5.4,0,1.37,.71],
  ida:[4.2,1.9],nora:[2.3,0.9]
};
export function introduction({p,body,lead:R,free:L,head,spine,blink,props,arm,t,reduced,idle,pace,speed,stance}){
  const id=p.id;
  const clock=reduced?4:t;
  const rise=smooth((clock-.23)/(.52+.54*p.speed));
  const action=smooth((clock-1.03)/.48);
  const accent=reduced?0:sin(PI*smooth((clock-1.18)/.97));
  const second=reduced?0:sin(PI*smooth((clock-1.89)/.78));
  const glance=smooth((clock-1.56)/.84);
  const drift=reduced?0:sin(1.86*t+1.63*p.width);
  const {serve,handle,card,small,sign}=props.stage(rise,pace,speed);
  function pose(A,xyz,euler,grip='relax',amount=rise,bend=.83){
    arm(A.side,A,xyz,amount,bend);
    if(euler)palmAt(A,...euler,amount);
    if(grip==='fist'||grip==='finger'||grip==='pinch')entranceGrip(A,...grips[grip]);
    else A.act(...(Array.isArray(grip)?grip:grips[grip]));
  }
  // Place a particular fingertip or part of the palm on a mark in the
  // actor's chest space. Two hands can meet without depending on build.
  function touch(A,target,euler,part,grip='relax',amount=rise,bend=.83){
    const local=new T.Vector3(part[0],part[1],A.side*part[2]);
    const wrist=new T.Vector3(...target).sub(A.upper.position).sub(local.applyQuaternion(angle(...euler)));
    pose(A,wrist.toArray(),euler,grip,amount,bend);
  }
  const palm=[25,6,-3],knob=[24,1,-6.3],tips=[35.3,7.5,-5],index=[44,11,0];
  function hip(A=L,follow=0){
    // Let the palm travel around the widest part of the shirt before
    // it rests against the belt. The elbow stays outside the waist.
    const {belt,beltDepth,beltX,shoulder,heavy}=p.fit;
    const arc=sin(PI*rise);
    const [ahead,out,roll=.42,turn=1.17,open]=handRest[id]||[0,0];
    const front=ahead+10.13+.65*(beltDepth+beltX)-(heavy?2.5:0)+8*arc-follow;
    const side=out+9+Math.max(0,belt-shoulder+5)*.64+28*arc;
    // Keep the open palm in line with the forearm until the elbow has
    // swung clear of the belt. Finish with the fingers against the shirt.
    const inward=open?turn*(1-.4*arc):turn;
    const grip=open?[.42+(open-.42)*rise,.07-.05*rise]:'hand';
    pose(A,[front,-77+idle*.81,A.side*side],[-A.side*roll,A.side*inward,open?.01:-.41],grip,rise,.99);
  }
  function look(yaw,tilt,roll,lift=.38,eyes=0,y=-.07,rest=.08,squint=0){
    const base=.12*speed*pace;
    head.rotation.set(roll*rise+drift*.012,base+(yaw+.02*idle)*rise,
      -.04*speed+tilt*rise+.011*idle,'YXZ');
    const roar=['rory','gus','joy','chip','nell','marge','remy','zap'].includes(id);
    const smile=['ada','silk','nora','kit','pub_shark','ida','len','ice'].includes(id);
    const mouth=roar?.54*accent+.24*second:.035*second;
    blink(clock,rest+.42*(1-rise),rise*eyes+.054*idle,y,lift*rise+.055*drift,squint*rise,
      mouth,smile?.35*glance:roar?.13*glance:0,smile?.47*glance:.12*second);
  }
  // Draw the near shoulder back to show a prop beside the cheek.
  // Counter the turn at the neck to keep sight of the audience.
  function openShoulder(amount){
    spine.rotation.y-=amount;
    head.rotation.y+=.72*amount;
  }
  function playerDart(){
    R.dart.visible=true;
    R.dart.position.set(...seat);
    R.dart.rotation.set(0,0,pitch);
  }
  // Set the forearm roll before aiming the palm. The grip and steel
  // stay in the same local frame for each angle of presentation.
  function present(target,turn,bend,roll){
    arm(1,R,target,rise,bend);
    R.fore.rotateX(roll*rise);
    palmAt(R,...turn,rise);
    R.act(...grips.hold);
    playerDart();
  }
  R.dart.visible=false;
  spine.position.y=-110+idle*.74;
  switch(id){
    case 'riff':{
      // A check with the back row, one tiny turn of the level and a nod.
      const check=smooth((clock-.63)/.84)*(1-smooth((clock-1.99)/.68));
      const listen=sin(PI*smooth((clock-1.04)/1.16));
      const reach=smooth((clock-1.24)/.68);
      const tuck=smooth((clock-2.16)/.73),fold=smooth((clock-2.43)/.72);
      const arc=sin(PI*tuck);
      const trim=smooth((clock-1.95)/.39);
      const nod=sin(PI*smooth((clock-2.44)/.55));
      const stage=smooth((clock-.68)/.84);
      // Cup the palm just outside the silver hoop. After the check,
      // tuck this hand under the other elbow before crossing the arms.
      arm(-1,L,[42-16*check+14.5*tuck+38*arc,-86+115*check+19.9*tuck-2*arc,
        -21+12*check+72.3*tuck],stage,.86-.64*check-.11*tuck);
      palmAt(L,-.23-.09*check+.42*tuck-.43*arc,-.73+1.91*check-1.01*tuck+.23*arc,
        -.54+2.46*check+.98*tuck,stage*(1-.33*sin(PI*check)));
      // Open by the ear. As the hand drops, fold the little and
      // ring fingers ahead of the index and free the thumb.
      const relax=1-check;
      L.bend([
        [1.5-2.13*relax,5+14*relax-11*fold,19+15*relax+5*fold,11+11*relax,3.2],
        [.65,10+24*relax-26*fold,25+33*relax+5*fold,15+17*relax,2.3],
        [-.38+1.1*relax,19+34*relax-19*fold,34+38*relax,22+23*relax,-3.2],
        [-3.16+2.8*relax,26+34*relax,41+39*relax,24+24*relax,-6.4],
        [41-8*relax,15+15*relax,21+19*relax,13+4*relax,112]
      ]);
      turnDown(R,rise,reach,trim,idle,wrist=>arm(1,R,wrist,rise,.94+.29*fold),fold);
      look(-.41-.37*listen+.24*reach-.48*fold,.067+.094*listen-.19*reach-.16*nod+.223*fold,
        -.075-.147*check+.063*reach,.22+.36*check,.23*check-.31*reach,.08*check-.42*reach,.73,.055);
      openShoulder(.18*check+.29*fold);
      spine.rotation.z-=.054*check+.027*nod;
      break;
    }
    case 'sid':{
      // He offers the bag first. Wrong hand. Flash the ticket, call
      // the number across the room and let the bag rise in reply.
      const bag=sin(PI*smooth((clock-.57)/1.04));
      const show=smooth((clock-1.03)/.69);
      const call=sin(PI*smooth((clock-1.41)/.69));
      const answer=sin(PI*smooth((clock-2.19)/.67));
      const turn=sin(PI*smooth((clock-1.19)/.98));
      const laugh=sin(PI*smooth((clock-2.11)/.91));
      const turnBag=.54-.142*rise-.07*bag;
      const brace=1-bag;
      serve('paperBag',L,[77.5+12.5*bag,-81+idle+36*bag+11*answer,-55-7*bag],
        turnBag,.018*idle+.19*brace,.29*brace-.003*bag,1.207-turnBag);
      card('orderTicket',R,[33+9*call,52+idle+12*call-80*(1-show),80+5*call],
        -.7+.18*show,-.092+.126*call,-.046+.146*turn-.102*answer);
      look(-.42+.87*bag-.35*turn+.17*glance,.078-.46*bag+.123*call-.14*answer,
        .09+.09*turn-.17*bag+.091*laugh,.49+.27*bag+.44*call,
        .67*turn-.69*bag,-.59*bag+.12*call,.13+.39*bag,.11+.24*laugh);
      openShoulder(.14*rise*(1-glance));
      spine.rotation.z-=.046*bag-.043*laugh;
      break;
    }
    case 'dot':{
      const rise=reduced?1:smooth((t-.58)/.92);
      const invite=reduced?1:smooth((t-1.58)/.73);
      const glance=rise*(1-invite);
      spine.rotation.y=(.135*pace*speed)+.27*stance+idle*.027;
      spine.rotation.z=-.043*speed+.011*idle+.024*invite;
      head.rotation.set(-.12*invite-.015*idle,-.74*rise-.47*glance-.052*invite+idle*.027-.093*pace*speed,
        -.193*glance+.181*invite+.016*idle,'YXZ');
      const check=sin(PI*smooth((clock-1.83)/.43));
      const arched=sin(PI*smooth((clock-2.36)/.67));
      blink(clock,.61+.07*glance,.55*glance-.44*invite,-.25*glance-.15*invite,
        -.13*glance+.21*invite+arched*.23+idle*.07,.09+.22*glance+.27*invite+.21*check,.049*second,.14*invite,.33*invite);
      // Carry the watch low for the first step. Lift the elbow after
      // spotting the camera and rotate the dial to meet the audience.
      const arc=sin(PI*rise);
      arm(-1,L,[32+15*arc,-69.6,-15-28*arc],rise,1.32);
      palmAt(L,.37,-1.14,-.66,rise);
      L.act(.58);
      p.trinket.hang(R,clock,true);
      break;
    }
    case 'ezra':{
      const quiet=.5*accent+.6*second;
      touch(R,[41,57+2*quiet,1],[-.04,-.93,1.44],index,'finger',rise,.39);
      hip();
      look(-.63+.32*glance,.052-.11*accent,.13,-.63+.4*glance,.19,-.15,.19,.17);
      break;
    }
    case 'dino':{
      const swing=accent-.62*second;
      pose(R,[41,60+15*swing,79],[.04,-1.27,1.57-.31*swing],'finger',rise,.88);
      hip();
      spine.rotation.x-=.16*swing;
      spine.rotation.z+=.087*rise;
      look(-.86+.64*glance,.144+.16*swing,-.17+.151*swing,.81,.17,-.34,.09,.37+.32*accent);
      break;
    }
    case 'eli':{
      const bow=accent+.38*second;
      touch(R,[48.6,-12+4*idle,-16],[.16,1.24,.31],palm,'wave',rise,.34);
      props.drop('cloth',L,clock);
      spine.rotation.z+=.08*glance-.31*bow;
      spine.rotation.y+=.13*rise;
      look(-.64+.51*glance,.27-.45*bow,.27,.46,.28,-.21,.02,.42+.46*accent);
      break;
    }
    case 'rhea':{
      const s=accent-.7*second;
      pose(R,[72+15*s,-28+20*accent,43],[.56,.31,.66],'fist',rise,1);
      pose(L,[46-11*s,-23+36*second,-35],[-.13,-.79,.86],'fist',rise,.75);
      spine.rotation.y+=.27*rise+.26*s;
      spine.rotation.x-=.064*s;
      spine.rotation.z-=.136*rise;
      look(-.75+.21*glance,.17-.19*s,-.12,-.24+.57*accent,.24,-.06,.01,.28);
      break;
    }
    case 'frank':{
      const pulse=reduced?0:cos(PI*clock/p.tempo);
      const lean=1.33*pulse-.33*pulse**3;
      const base=serve('metronome',L,[77,-24+idle,-71],-.25);
      props.tick(base,lean);
      touch(R,[79,10+lean*3,-34],[.08,1.37,.37],index,'finger',rise,.38);
      look(-.27,-.05+.26*glance+.076*lean,-.14,.32,-.26,-.13,.04,.34+.57*glance);
      break;
    }
    case 'gus':{
      const shout=accent+.28*second;
      handle('megaphone',L,[76+8*second,8+16*shout,-73+25*shout],.58+.47*glance,-.23+.06*idle,.45-.16*shout,-6,.41);
      pose(R,[77+22*shout,-16+21*shout,51],[.33,.17,.54],'fist',rise,.67);
      look(-.43+.72*shout,.17+.14*second,.13,-.16+.5*shout,.12,-.16,.13-.13*shout,.19+.28*shout);
      spine.rotation.y+=.14*rise;
      break;
    }
    case 'ada':{
      handle('plunger',L,[72,7+idle,-67],-.26,-.32+.16*accent,.31,-7,.52);
      pose(R,[59,-52+idle,-65],[.41,1.26,.23],'hand',rise,.56);
      look(-.61+.46*glance,.169,-.22-.07*accent,.6,.18,-.07,.02,.17);
      break;
    }
    case 'raf':{
      const show=accent+.51*second;
      serve('cups',R,[77,-29+13*show+idle,48],-.26,.011*idle,.024*drift,.62);
      pose(L,[78+13*show,21+11*show,-27],[.04,-.51,.18],'thumb',rise,.34);
      look(-.63+.43*glance,.16,-.14,.63,.14,-.12,.09,.24+.16*show);
      break;
    }
    case 'pat':{
      serve('medals',L,[80,-33+idle,-71],-.18,-.016*drift,-.053,.47);
      pose(R,[67+20*second,-8+16*accent,32],[1.09,.52,.21],'wave',rise,.54);
      look(-.11-.53*glance,.014,-.21,-.39+.91*second,-.11,-.17,.03,.16);
      break;
    }
    case 'stan':{
      const turn=1-glance;
      const raise=smooth((clock-.82)/.72);
      // First check the quiff, then show the crowd. Keep the grip
      // fixed to the handle as his wrist turns the silver towards us.
      const yaw=.787+1.293*turn;
      handle('mirror',R,[46+12*turn,17+idle+12*accent-53*(1-raise),107-3*turn],
        yaw,.13-.08*turn,.084-.071*turn,-2,yaw-1.412);
      pose(L,[41,6+idle+17*second,-54],[-.14,1.01,1.46],'peace',rise,.91);
      look(-1.17+.56*glance,.16,.19,.71,.21,-.11,.02,.23);
      break;
    }
    case 'ivy':{
      const show=smooth((clock-.88)/.7);
      card('mosaic',R,[61+8*glance,24+9*accent+idle-39*(1-show),105-9*glance],
        -.55+.32*glance,.23,.05*drift);
      hip();look(-1.04+.53*glance,.17,.16,.72,.14,-.12,.08,.27);
      openShoulder(.19*rise*(1-glance));
      break;
    }
    case 'vito':{
      const turn=smooth((clock-1.1)/.69);
      spine.rotation.y-=.91*turn;
      spine.rotation.z-=.12*turn;
      for(const A of [R,L]){
        const s=A.side;
        pose(A,[50,36+5*s+5*accent,44*s+6*drift],[-.16*s,-1.36*s,1.32],'wave',rise,.67);
      }
      look(-.18+.77*turn,.11,.18,.93,.31,-.13,.09,.08);
      break;
    }
    case 'flo':{
      for(const A of [R,L]){
        const s=A.side;
        pose(A,[42.6,-67+2*idle,s*13],[-s*.45,s*1.18,-.39],'hand',rise,1);
      }
      const doze=1-glance;
      spine.rotation.y+=.14*rise;
      look(-.57+.26*glance,.15-.29*doze-.21*accent,.13+.14*doze,.19,.17,-.26,.07,.19+.8*doze);
      break;
    }
    case 'tess':{
      card('board',L,[77,-23+10*accent,-76],.18+.05*idle,-.085,-.06);
      small('chalk',R,[79,46+10*second+idle,79],second);
      look(-.21-.44*glance,.16,.13,-.46+.66*glance,.17,-.17,.06,.14);
      break;
    }
    case 'alf':{
      const lift=smooth((clock-.82)/.71);
      handle('feather',R,[67+10*lift,-27+47*lift+13*accent,104-11*lift],
        -.34,.29+.12*sin(5*clock)+.34*accent,.29,0,.46);
      hip();look(-1.09+.42*glance,.156+.13*accent,-.12,.7,.16,-.23,.09,.48+.43*second);
      break;
    }
    case 'joy':{
      pose(R,[45+17*accent,35+19*accent,75],[.12,.46,1.09],'fist',rise,1.5);
      pose(L,[64+13*second,-34+18*second,-15],[-.37,-.45,.77],'fist',rise,.68);
      spine.rotation.y+=.31*rise;
      spine.rotation.z-=.09*action;
      look(-.67-.21*accent,.12+.11*glance,.16,-.29+.45*glance,.14,-.12,.06,.24);
      break;
    }
    case 'lex':{
      p.trinket.hang(L,clock,true);
      touch(R,[41,28+idle,15],[.22,.78,1.12],knob,'fist',rise,.37);
      look(.27-.74*glance,.09,.13,-.41,.09,-.13,.03,.26);
      break;
    }
    case 'remy':{
      for(const hand of [R,L]){
        const s=hand.side;
        props.drop(s===1?'redPass':'bluePass',hand,clock);
      }
      look(-.86+.92*action-.52*glance,.174,.13,-.26+.64*second,-.21,-.18,.04,.21);
      openShoulder(.48*rise*(1-.72*glance));
      break;
    }

    case 'mo':{
      // Meet on the index pads and tips of the thumbs together.
      for(const hand of [R,L]){
        const s=hand.side;
        touch(hand,[57,23+9*accent+idle,s*(2.43+8*(1-action))],
          [.03,-1.57*s,2.314],[39,9,1],'wave',rise,.49);
      }
      spine.rotation.y+=.24*rise;
      look(-.64+.26*glance,.142+.09*accent,-.17,.35,.23,-.19,.05,.25);
      break;
    }
    case 'marge':{
      const flex=accent+.49*second;
      pose(R,[32,59+9*flex,107-9*flex],[.42,1.16,1.31-.21*flex],'fist',rise,3.42);
      // Follow the waistband as she rolls the shoulder over her hip.
      hip(L,4.58*glance*(.72+.28*glance));
      spine.rotation.y+=.24*rise;
      spine.rotation.x-=.14*glance;
      look(-1.25+.68*glance,.16+.14*glance,.29,.87,.28,-.29,.06,.46+.48*accent);
      break;
    }
    case 'nell':{
      props.drop('tickets',R,clock);
      hip();look(-1.16+.71*glance,.18,.19,.92,-.43,-.23,.06,.23);
      openShoulder(.41*rise*(1-smooth((clock-1.09)/.9)));
      break;
    }
    case 'rory':{
      const pop=accent+second*.73;
      pose(R,[35,13+18*pop,29],[.71,1.41,1.11],'hold');
      playerDart();
      pose(L,[46,-21+12*pop,49],[-.19,-1.51,.61],'hand');
      spine.rotation.x+=.18*pop+.12*rise;
      spine.rotation.z-=.12*pop;
      look(-.43+.15*glance,.091-.14*pop,-.21,.8,.11,-.21,.19-.16*pop,.26+.12*pop);
      break;
    }
    case 'pip':{
      serve('bell',L,[76,-6+5*accent+idle,-70],-.22,.017*idle);
      props.drop('cloth',R,clock);
      look(.13-.55*glance,-.17+.38*glance,-.18,.61,-.37,-.15,.07,.25);
      break;
    }
    case 'brock':{
      serve('lighthouse',L,[81,9+6*accent+idle,-86],-.56,.019*idle,.013*drift,.29);
      pose(R,[66,-42,-78],[.17,1.49,.23],'hand',rise,.58);
      look(.27,.21+.11*accent,-.06,-.64,-.42,-.24,.02,.49+.41*accent);
      break;
    }
    case 'ida':{
      hip();
      touch(R,[43,4+10*accent+idle,25],[.31,1.47,-.27],tips,'pinch',rise,1.65);
      look(-.46+.34*glance,.16+.19*glance,-.11,.26,.14,-.23,.056,.4+.41*glance);
      break;
    }
    case 'reg':{
      // One eye on the stalls. Lower the glasses, turn an ear to
      // the balcony and ask the back row for a louder round of boos.
      const peep=accent,listen=smooth((clock-1.7)/.74);
      handle('opera',R,[82-12*peep,25+9*peep-24*listen+idle,99-15*peep+4*listen],
        -.31,.22+.017*idle,.18-.09*peep,0,.58);
      const call=sin(PI*listen);
      pose(L,[34+21*call,31+2*second,-1.75-19*call],[-.018,1.16,1.89],'wave',listen,.34);
      L.act(.53*listen,.18-.08*listen);
      spine.rotation.x-=.08*listen;
      look(-.51-.12*peep-.52*listen,.121+.083*glance,.11-.39*listen,-.64+.47*peep+.99*listen,
        .17-.44*listen,-.16,.04,.22*glance);
      break;
    }
    case 'vera':{
      const check=glance*.73;
      const pad=card('clipboard',L,[74,-29+idle,-64],.27-.29*check,-.081-.11*check,-.13);
      sign(R,pad,clock,accent,glance);
      look(-.06-.47*glance,-.41+.48*glance,-.22,.41+.59*glance,-.19,-.51+.56*glance,.38-.36*glance,.13);
      break;
    }
    case 'basil':{
      const w=90+11*accent;
      for(const A of [R,L]){
        const s=A.side;
        pose(A,[72+8*s,-6+32*accent+11*glance-14*s,s*(w-33)],[s*1.025,s*.31,.75+.15*accent],'wave',rise,.29);
      }
      spine.rotation.y+=.21*rise;
      spine.rotation.z+=.13*action;
      look(-.62+.47*glance,.21+.15*accent,.16,.79,.08,-.18,.23-.21*action,.22+.47*second);
      break;
    }
    case 'len':{
      const tell=.28*second+.64*accent;
      pose(R,[55+tell*21,16+2.74*drift,76],[.09,-1.61,1.57-.27*tell],'finger',rise,.59);
      hip();
      look(-.18-.19*glance,.186-.097*accent,-.13,-.36+.47*glance,.09,-.18,.11,.14);
      spine.rotation.y+=.19*rise;
      break;
    }
    case 'sal':{
      const wave=accent*sin(12*clock);
      const settle=smooth((clock-2.23)/.79);
      const raise=[41,48+3*idle,54+wave*9];
      // A broad arc clears the polo, then the fingers settle along its
      // bias. The two wrists rest at different heights, as in the portrait.
      const waist=[25.96,-61.1+idle,18.34];
      const around=Math.sin(PI*settle);
      const lower=raise.map((v,i)=>v+settle*(waist[i]-v));
      lower[0]+=26*around;
      lower[2]+=5*around;
      pose(R,lower,
        [-.31+0.546*settle,1.37-0.811*settle,1.48+.25*wave-2.151*settle],'wave',rise,.99);
      R.act(.93-0.23*settle,.03*settle);
      const sweep=sin(PI*rise);
      pose(L,[20.85+7.1*sweep,-67.01+.89*idle,-18.076-25.6*sweep],
        [-0.244,-0.501,-0.72],'hand',rise,.99);
      L.act(0.8,.05);
      spine.rotation.y+=.31*rise;
      spine.rotation.z+=.062*glance;
      look(-.61+.34*glance,.14+.13*glance+.11*second,.18,.78,.05,-.13,
        .23*(1-action),.17+.48*glance+.17*second);
      break;
    }
    case 'flash':{
      // Count two quick taps on the button. Roll the whole forearm with
      // the fist and place the index in the moving watch's coordinates.
      const tap=accent+second;
      pose(L,[45+16*sin(PI*rise),28+3*drift,-28-14*sin(PI*rise)],null,'fist',rise,.22);
      L.fore.rotateX(-1.62*rise);
      const mark=new T.Vector3(38.38,-9.438-7*(1-tap),-12.72-7*(1-tap))
        .applyQuaternion(L.fore.quaternion).add(L.fore.position)
        .applyQuaternion(L.upper.quaternion).add(L.upper.position);
      mark.lerp(new T.Vector3(109,-8,20),1-smooth((rise-.61)/.39));
      touch(R,mark.toArray(),[.09,1.5,.41],[39.2,10.3,-1],'finger',rise,.96);
      look(-.18-.32*glance,.17-.23*(1-glance),-.16,.64,.26*glance,-.13,.04,.27+.2*second);
      spine.rotation.y-=.134*rise;
      break;
    }
    case 'ice':{
      pose(R,[38,3+2*accent,-2],[.03,.69,1.04],'fist',rise,.31);
      // Support the moving elbow on an upturned palm. Aim from the
      // opposite shoulder so the wrist follows the elbow on the nod.
      const elbow=R.fore.position.clone().applyQuaternion(R.upper.quaternion)
        .add(R.upper.position).sub(L.upper.position);
      const palm=new T.Vector3(47+16*sin(PI*rise),-55+idle,65);
      // Ease the fingertips under the elbow, then take its weight.
      const brace=smooth((rise-.74)/.26);
      palm.lerp(elbow.add(new T.Vector3(3,-4.343-3.56*sin(PI*brace),-24)),brace);
      pose(L,palm.toArray(),[-1.25,-1.57,.05],'hand',rise,.27);
      look(-.43-.38*glance,.14+.06*accent,.12,-.68+.51*glance,-.02,-.14,.03,.28);
      spine.rotation.y+=.09*rise;
      break;
    }
    case 'chip':{
      const offer=.84*second+.24*accent;
      handle('chipCone',L,[82,-23+12*offer,-65],.42,.023*idle,.061*drift,0,.29,
        cupSeat,'tumbler');
      small('chip',R,[85+19*offer,22+12*accent,72-25*offer],offer);
      look(-.33+.25*glance,.04,.19,.69+.47*accent,-.04,-.17,.04,.14);
      break;
    }
    case 'big_dave':{
      const toast=accent*13+2*idle;
      handle('pint',R,[91+12*accent,9+toast,84+28*accent],-.18,.048*drift,.052*idle,0,.26,
        cupSeat,'tumbler');
      // Keep the pint and spare dart in place. Point the supporting
      // elbow outside the broad seam of the striped jersey.
      pose(L,[64.8,-58+idle,4.5],[-.21,-1.11,.53],'hold',rise,1.2);
      props.spare(L,seat,pitch);
      look(-.21-.05*action,.037+.07*accent,.152,.65,.13,-.09,.27*(1-glance),.15+.16*accent);
      spine.rotation.z+=.052*accent;
      break;
    }
    case 'nora':
    case 'silk':{
      const high=id==='silk';
      const sip=high?accent:second*.31;
      const turns=high?-.17:-.05;
      const primary=high?R:L,s=primary.side;
      const cup=serve('tea',primary,[82-14*sip+2*idle,13+idle+9*sip,s*(74-19*sip)],
        -.29*s,.01*idle-.032*sip,.013-.011*sip,.41);
      cup.scale.z=s;
      hip(high?L:R);
      look(high?turns-.65*(1-glance):-.43+.44*(1-glance),.226-.29*sip,.14*(high?1:-1),
        high?.72:1.03,.41*(1-glance)+.16*glance,-.3+.13*glance,.05,high?.17:.235);
      break;
    }
    case 'kit':{
      // Keep the flights below the chin on the last stride. Sweep out
      // past the shoulder before presenting the colours with the wink.
      const lift=smooth((clock-.94)/.66),out=rise*(1-smooth((clock-1.34)/.81));
      handle('arrows',R,[81-13*out+9*second,5-56*(1-lift)+12*accent+idle,82+17*out],
        -.25-.18*out,.14+.1*accent+.075*out,.13,0,.44-.22*out);
      hip();look(-.67+.44*glance,.19,-.19,.83,.31,-.13,.05,.38+.19*accent);
      spine.rotation.x+=.089*second;
      break;
    }
    case 'pearl':{
      props.drop('cherries',R,clock);hip();
      look(-.91+.56*glance,.071+.11*accent,.187,.88,-.19*glance,-.21);
      openShoulder(.41*rise*(1-glance));
      break;
    }
    case 'gauge':{
      const adjust=.22*(1-action)+.18*accent-.095*second;
      serve('level',L,[84,15+2*idle,-70],-.21,adjust,.024,.45);
      hip(R);look(.07,.07-.045*accent,adjust+.04,-.71,-.34,-.3);
      break;
    }
    case 'zap':{
      small('token',R,[85,47+8*second,81],accent);
      serve('joystick',L,[76,-27+idle,-74],-.42,.061,.05,.44);
      look(-.91+.36*glance,.01,.137*rise,.37+.64*second,-.09,-.07);
      break;
    }
    case 'steady_eddie':{
      // Count the beats off the watch, then sight along the barrel.
      const count=sin(PI*smooth((clock-.77)/1.99));
      const check=smooth((clock-1.79)/.79);
      spine.rotation.y-=.33*rise;
      spine.rotation.z+=.071*rise-.11*count;
      present([71+6*count,-5+35*check+idle,24+19*check],[-.52+.47*check,-1.32,1.11+.59*check],.22,-.89);
      const turn=[.46+.91*count,-1.17,-.44+.73*count];
      arm(-1,L,[31+47*count,-77+66*count+idle,-11+63*count-21*sin(PI*rise)],rise,.56);
      L.fore.rotateX(1.29*count);
      palmAt(L,...turn,rise);
      entranceGrip(L,.44-.41*count,.08+.56*count);
      look(-.56+.49*count,.028-.48*count,-.09,.46,.13-.46*count,-.22-.6*count,.96,.15);
      break;
    }
    case 'nervy_nigel':{
      // Tug at the polo. Let the flight wobble through a second intake
      // of breath, then pin the shirt to the chest with a nervous grip.
      const gasp=.71*accent+second;
      const shake=reduced?0:sin(t*28.3)*(.36+gasp);
      spine.rotation.y-=.16*rise;
      spine.rotation.x+=.155*rise;
      spine.rotation.z-=.127*rise;
      R.upper.position.y+=rise*(8+4*gasp);
      L.upper.position.y+=rise*(13+5*gasp);
      present([56-6*gasp,-11+6*gasp+shake*3+idle,58+7*gasp],[.02,.96,.64+.09*shake],.28,.49);
      touch(L,[46.26+.25*gasp,-16+4*gasp,-5],[-.39,-1.33,.71],[25,4,-6],'fist',rise,1.02);
      look(-.70+.27*glance,-.043+.092*gasp,.033*shake+.075,1.21,.68,-.27,.026,0);
      break;
    }
    case 'treble_hunter':{
      // The Guv'nor takes the floor with his chin up and the point
      // straight down. Turn the waistcoat to the crowd on the last step.
      const turn=smooth((clock-.89)/1.29);
      spine.rotation.y-=(.23+.31*accent)*rise;
      spine.rotation.z+=.095*rise;
      present([72+9*turn,6+15*turn+9*accent+idle,52-17*accent],[-.14,.73,.47+.09*accent],.061,.28);
      pose(L,[41+8*sin(PI*rise),-83+idle,-16-17*sin(PI*rise)],[.47,-1.14,-.41],'fist',rise,.58);
      look(-.72+.17*turn,.051+.091*accent,.032,.21,-.47,-.12,.98,.19);
      break;
    }
    case 'pub_shark':{
      // A low sweep of the wrist, then a sideways look past the flight.
      const sweep=smooth((clock-.89)/1.06);
      spine.rotation.y-=.46*rise;
      spine.rotation.x-=.156*rise;
      present([68+10*accent,-23+34*sweep+idle,51+11*accent],[-.82+.34*accent,-.82,1.02+.11*sweep+.25*accent],.63,-.69);
      hip();
      look(-.72+.32*glance,.092+.028*accent,.191,-.21,-.64,-.14,.98,.26);
      break;
    }
    default:throw new Error('Missing entrance for '+id);
  }
}
