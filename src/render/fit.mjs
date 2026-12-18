// Wardrobe measurements are taken in model space. Each horizontal section
// has separate front, back and side extents. The chest, waist and seat are
// independent, even for two players of the same shoulder width.
import {buildContour} from './body-block.mjs?v=176';
const slim=new Set(['pip','mo','gauge','eli','frank','stan','lex','nervy_nigel']);
const athletic=new Set(['rory','rhea','tess','ice','joy','kit','flash','brock','ezra','vito']);
const stocky=new Set(['sid','gus','chip','big_dave','remy','raf','nell','sal','pearl','dot','marge','treble_hunter','alf']);
const tall=new Set(['gauge','nora','tess','rory','pip','brock','silk','treble_hunter','eli','stan','joy','lex']);
const short=new Set(['sal','mo','ada','chip','dot','alf','pearl','steady_eddie','flash','frank','len','ida']);
const heavy=new Set(['sid','big_dave','remy','alf','gus','basil','len','chip','marge','sal']);
const soft=(x,w)=>Math.exp(-((x/w)**2));
// Garment pattern at eight heights from the armhole down to the belt.
// Front and side curves can peak at different heights. Each pattern
// sets the back ease and can include a sleeve allowance.
const madeToMeasure={
  sid:{front:[46.3,51.8,52.6,55.1,61.3,67.6,67.1,62.9],
        side:[54.1,55.1,55.4,57.2,60.6,64.2,64.4,62.8],
        rear:[41.2,40.5,39.2,38.1,37.7,38.7,40.2,41.4],arm:.143},
  big_dave:{front:[50.1,55.7,57.9,60.5,65.4,71.9,70.3,65.9],
             side:[60.1,61.4,62.2,63.8,67.2,71.3,69.7,65.1],back:2.1,arm:0.087},
  alf:{front:[46.2,51.2,53.9,57.6,62.8,66.7,63.4,59.4],
        side:[55.1,54.8,55.3,57.2,60.8,62.4,61.6,58.9],back:1.64,arm:0.038},
  basil:{front:[49.6,55.7,56.5,56.8,58.5,60.9,60.7,58.6],
          side:[55.9,56.7,56.6,57.4,58.9,60.1,59.6,58.3],back:2.79,arm:0.064},
  gus:{front:[47.2,53.7,55.1,56.8,59.1,61.3,60.8,58.2],
        side:[56.2,56.9,57.1,57.8,59.1,60.4,59.9,58.1],back:1.88,arm:0.095},
  remy:{front:[46.4,51.4,51.9,52.4,54.2,57.4,57.2,55.4],
         side:[54.3,55.6,55.4,54.8,55.1,56.3,56.4,55.4],back:0.41,arm:0.062},
  len:{front:[43.7,47.1,47.9,49.1,52.6,58.2,59.3,55.2],
        side:[50.9,50.3,50.4,51.1,52.9,56.8,57.6,55.7],back:1.98,arm:0.014},
  marge:{front:[47.3,55.6,56.8,55.8,55.6,58.5,58.7,58.1],
          side:[52.8,54.4,54.9,55.2,55.4,56.5,57.2,56.7],back:1.5,arm:0.146},
  pearl:{front:[44.2,51.6,52.9,51.6,51.4,52.8,50.7,44.8],
          side:[49.7,50.9,51.4,51.8,52.9,55.4,54.9,51.5],back:1.43,arm:0.089},
  nell:{front:[41.6,47.8,49.8,48.8,48.4,50.7,47.8,41.7],
         side:[46.7,48.1,48.6,48.8,49.8,52.4,51.1,48.5],back:1.51,arm:0.103},
  ada:{front:[40.8,46.3,47.5,46.2,45.2,45.7,44.9,40.1],
        side:[44.9,45.3,45.7,45.9,46.1,48,48.4,47.1],back:1.48,arm:0.095},
  // The slope below the chest eases into a long front panel. Spread
  // the flare over the side seam so the hem meets the belt gradually.
  zap:{front:[32.8,36.1,36.8,35.9,34.1,33.1,32.9,32.1],
        side:[38.2,37.9,37.2,35.8,33.7,32.9,35.4,37.0],back:1.1},
  ivy:{front:[37.3,42.4,43.8,43.5,42.2,40.9,39.6,37.0],
        side:[41.3,41.7,41.4,40.6,39.7,39.9,41.7,42.2],back:1.56},
  joy:{front:[38.5,42.6,43.5,42.2,40.6,39.3,39.1,38.1],
        side:[44.9,44.6,44.2,42.6,40.3,38.1,39.2,40.9],back:1.09},
  vera:{front:[40.8,46.4,47.4,47.0,46.1,45.8,44.3,41.6],
         side:[45.7,46.4,46.7,46.5,45.6,45.8,47.3,47.2],back:1.91},
  nora:{front:[36.5,40.7,41.7,41.1,39.9,38.1,37.5,36.1],
         side:[41.5,41.8,41.6,41.3,40.7,39.9,40.8,41.6],back:1.18},
  mo:{front:[34.7,38.5,39.1,38.3,36.7,35.2,35.5,34.8],
       side:[39.9,39.2,38.5,37.0,35.7,36.5,39.3,41.2],back:0.72},
  ida:{front:[37.6,42.6,44.1,44.0,43.6,44.1,41.6,38.1],
        side:[42.2,42.9,43.3,43.2,42.0,41.1,42.6,42.8],back:2.06},
  rhea:{front:[34.6,39.3,40.3,39.4,37.3,35.4,34.9,33.9],
         side:[41.6,41.8,41.5,39.6,37.0,34.1,34.9,36.0],back:0.94},
  pat:{front:[40.5,45.6,47.7,47.5,46.6,45.2,43.5,41.7],
        side:[46.7,47.1,47.2,46.4,44.8,43.1,45.0,46.5],back:1.84},
  flo:{front:[42.2,47.7,49.3,49.4,49.1,48.4,46.0,43.5],
        side:[47.7,48.3,48.5,47.9,46.7,45.6,47.2,48.7],back:2.18},
  tess:{front:[33.5,37.4,38.5,38.0,36.1,33.7,33.1,32.8],
         side:[40.9,40.1,38.9,37.3,35.8,34.2,35.1,36.0],back:0.71},
  ice:{front:[35.8,40.1,41.1,40.4,38.7,36.3,35.6,35.1],
        side:[42.2,41.1,40.3,39.4,37.7,35.8,36.4,37.6],back:0.85},
  pub_shark:{front:[36.6,40.9,42.2,42.1,40.7,39.2,38.4,36.6],
              side:[41.5,41.9,42.0,41.4,39.6,37.8,39.6,41.0],back:1.41},
  // Taper the ribs under the armholes without moving the shoulder seams.
  rory:{front:[34.1,36.1,35.1,33.4,31.2,29.6,30.3,31.0],
         side:[43.4,43.6,42.0,39.3,35.1,31.7,32.4,33.8],back:1.22},
  flash:{front:[35.6,37.3,36.9,35.6,34.4,32.1,32.8,33.7],
          side:[46.7,47.3,46.3,44.2,40.7,35.8,35.5,37.0],back:1.98},
  kit:{front:[36.1,37.8,37.6,36.7,35.8,35.1,34.9,34.1],
        side:[45.7,46.2,45.4,43.1,40.9,38.7,38.7,38.1],back:1.25},
  vito:{front:[35.7,38.8,38.7,36.2,32.9,30.2,31.1,32.6],
         side:[45.3,46.5,45.2,42.8,38.9,34.2,35.1,36.5],back:1.61},
  ezra:{front:[34.4,35.7,34.8,32.6,30.7,30.3,31.4,32.4],
         side:[44.7,44.3,42.9,40.1,36.2,33.3,34.4,35.7],back:0.63},
  brock:{front:[44.2,44.9,43.1,42.4,42.1,42.1,43.1,44.5],
          side:[57.4,58.1,57.0,54.6,51.8,47.7,48.1,49.5],back:2.86},
  // Split the narrow cuts between fitted sides and straighter uniforms.
  reg:{front:[35.7,37.9,37.5,35.6,32.4,30.7,31.5,32.3],
        side:[43.1,44.2,43.6,41.7,37.5,34.7,36.2,37.8],back:1.26},
  eli:{front:[32.8,32.1,29.8,28.3,27.0,27.2,29.3,30.6],
        side:[40.9,40.7,39.4,36.8,33.4,33.2,35.8,37.2],back:0.86},
  frank:{front:[31.6,32.2,31.9,31.0,29.7,29.0,29.3,29.9],
          side:[38.4,37.9,37.1,35.3,33.7,33.9,35.3,36.2],back:0.63},
  stan:{front:[33.1,34.4,34.9,34.7,34.1,33.1,32.2,31.2],
         side:[41.2,41.4,41.0,40.7,39.9,38.8,38.1,38.0],back:1.94},
  pip:{front:[33.5,34.9,35.2,34.8,34.4,35.2,34.3,32.2],
        side:[41.2,41.7,41.6,41.3,40.3,39.7,39.4,38.6],back:2.23},
  nervy_nigel:{front:[33.9,34.2,33.4,31.4,29.0,27.9,29.0,30.7],
                side:[40.2,39.5,38.4,36.5,34.5,33.1,35.9,37.7],back:1.64},
  lex:{front:[32.6,33.4,34.0,34.1,32.8,31.1,30.9,31.4],
        side:[40.9,40.5,40.3,39.9,38.4,36.2,37.2,38.4],back:1.03},
  silk:{front:[35.7,37.6,37.3,36.3,34.6,32.2,31.8,32.5],
         side:[42.9,43.9,43.5,42.1,39.1,36.5,37.2,38.3],back:1.35},
  gauge:{front:[34.3,35.8,35.9,35.3,34.4,33.2,32.7,33.2],
          side:[42.2,42.1,41.7,41.0,39.2,36.3,38.5,40.0],back:1.78},
  // Cut the larger shirts and waistcoats for depth as well as width.
  dino:{front:[37.1,40.4,41.1,40.4,38.9,36.3,33.8,34.1],
         side:[45.8,46.9,46.3,44.9,42.3,38.8,39.3,41.0],back:1.36},
  raf:{front:[40.6,43.9,44.2,43.8,43.1,42.6,41.0,38.7],
        side:[49.5,50.5,50.3,48.9,46.0,43.6,44.0,44.7],back:2.21},
  steady_eddie:{front:[38.5,40.1,40.3,39.4,38.4,37.6,36.8,36.6],
                 side:[46.6,46.7,46.3,45.2,42.5,39.8,41.8,43.6],back:1.8},
  treble_hunter:{front:[43.1,46.4,46.8,null,null,null,null,49.8],
                  side:[52.1,53.3,53.4,53.0,52.1,51.1,51.9,52.0],back:1.87},
};
export function fitFor(p){
  const {female:f,id,width:size}=p;
  const des=id==='des',monty=id==='monty',studio=des||monty;
  const d=id==='dot',b=size-1,l=slim.has(id),a=athletic.has(id),h=heavy.has(id),s=stocky.has(id);
  const pattern=madeToMeasure[id],bulk=pattern?.arm||0;
  // Keep the standard forearm and cuff unless the pattern sizes the sleeves.
  const tailored=pattern?.arm!=null;
  const stretch=id==='sid'?.953:tall.has(id)?1.066:short.has(id)?.967:1;
  const build=1+.74*b;
  const shoulder=des?46.83:monty?51.28:d?44:(f?38.9:42.7)*build+(a?2.1:0);
  const shoulderRise=d?2.6:a?3.6:l?-.7:1;
  const sleeve=des?1.029:monty?1.012:d?1.048:(f?.86:.958)*(1+.67*b)+(a?.044:s?.027:0)+bulk*.65;
  const arm=id==='sid'?1.157:des?.977:monty?.988:d?.998:(f?.869:.941)*(1+(tailored?.36:.65)*b)+(a?.037:0)+bulk*.29;
  const waist=id==='sid'?56.82:des?42.31:monty?59.7:d?39:(f?34.4:40.2)*size+(h?3.84:0)-(a?3.1:0);
  const belt=des?45.67:monty?57.5:d?49.1:waist+(f?6.6:1.26)+(l?1.1:0);
  const seat=des?51.28:monty?58.54:d?63.1:belt+(f?11.3:l?6.3:h?1.5:4.73);
  const seatDepth=des?36.51:monty?43.92:d?43.4:(f?35.65:33.31)*build+(h?4:0);
  const beltDepth=des?35.97:monty?43.49:d?38.83:(f?30.6:31.2)*size+(h?9.12:0);
  const beltX=des?2.89:monty?6.72:d?6.13:(h?5.3:2.52)*size;
  const leg=d?187.6:(f?186.8:193.9)*stretch;
  const floor=124+leg+21;
  const neck=id==='sid'?17.8:des?14.15:monty?15.85:d?15:(f?12.6:15.1)*build+(h?1.6:0);
  const chin=id==='sid'?32.8:d?35.9:(f?35.2:34)+(l?1.72:a?-.2:h?-2.27:0);
  const crown=id==='sid'?1.011:d?.901:l?.91:h?.967:.936;
  const hip=d?25.48:Math.min(seat*.442,25.9);
  // Sal keeps a short, measured step under the evening flare. Marge's
  // longer stride leaves more space to swing the deep trouser cuffs.
  const stride=d?92:id==='sal'?71:id==='marge'?97:(f?96:105)*(l?.93:a?1.056:h?.88:.98)*stretch;
  const breakAt=monty?-98:d?-94:-100;
  // Height relative to the shoulder joint, anterior, posterior, lateral.
  // Values around the neck run into the standing collar. Darts at the
  // shoulders and curved side seams are cut against these same sections.
  const W=waist,B=belt,D=beltDepth,E=beltX;
  const chest=des?49.14:monty?52.27:d?44.2:(f?39:43)*build+(a?1.85:s?.92:0);
  const bust=f?38*build:31*build,mid=f?34*build:32*build;
  const back=f?31.36*build:32.3*build;
  const belly=h?10:s?4:l?-1:0;
  const block=des?[
    [-119,37,34,51],[-103,38,32,48],[-95,38,31.4,46.6],[-88,37.5,30.2,44.42],
    [-72,36.6,28.5,43.14],[-58,36.7,29.2,42.36],[-48,36.5,30.1,43.17],
    [-39,37.3,31.37,45.2],[-30,39.63,32.7,47.86],[-21,40.2,33.2,49.14],
    [-12,37.54,33.96,49.1],[-2,31.8,32.3,48.6],[5,28.6,29.3,48.16],
    [10,24.9,26.46,45.1],[14,21.8,23.72,38.67],[17,18,20.8,30.21],[21,13.5,17.63,16.31]
  ]:monty?[
    [-119,46.2,35.3,59],[-104,48.34,35.5,57.12],[-95,48.3,35.8,56.81],
    [-90,50.84,36,57.52],[-82,55.91,35.4,59.16],[-74,58.44,35.1,59.8],
    [-64,58.16,34.36,58.92],[-54,55.29,34.37,57.3],[-42,51.58,34.83,55.61],
    [-31,48.16,35.44,53.2],[-23,47.76,35.52,52.27],[-14,43.8,35.24,52.74],
    [-3,36.82,34,52.61],[4,31.9,30.7,51.16],[10,26.97,26.81,45.58],
    [14,22.71,24.56,38.83],[17,19.27,21.64,29.38],[21,15.12,18.29,18.72]
  ]:d?[
    [-119,43,45,60],[-107,47,41,55],[-97,48,36,52],[-89,47,33,49.8],
    [-79,44,29,43.1],[-66,42,28,39.5],[-55,43.15,28.6,39.6],
    [-45,44,29.3,40.4],[-38,48.5,30.4,43.3],[-29,50.53,32,45.1],
    [-20,49.34,33.6,44.96],[-9,41.1,34.1,44],[0,31.5,32,43.8],
    [7,26.5,28.55,40.3],[13,20.16,24.3,31.1],[17,14,21.4,22.1],[21,11.4,18.6,15]
  ]:[
    [-119,D+E+1.7,D-E+3,B+3.3],[-104,D+E+1.5,D-E+1.3,B+1.34],
    [-97,D+E+.2,D-E+.37,B-.25],[-89,D+E+1.54,D-E+1.57,B+.47],
    [-80,mid+belly+1.2,back-3.38,W+.81],[-66,mid+belly,back-5.66,W-.42],
    [-51,mid+belly*.84,back-4.2,W+.78],[-40,mid+belly*.58+(f?.9:1.88),back-1.88,(chest+W)*.5],
    [-31,bust+belly*.54+(f?4:3),back,chest-1.44],[-23,bust+belly*.44+(f?4.29:4.65),back+1.4,chest],
    [-12,bust+belly*.27+(f?-1.63:5.23),back+2.75,chest+1.16],[0,29*build,back+1.9,shoulder+2.6],
    [7,24.33*build,back-1,shoulder+1],[13,19.73*build,neck+10,shoulder*.81],
    [17,neck+1.3,neck+7.25,shoulder*.6],[21,neck-2.17,neck+3.23,neck+.8]
  ];
  // Shape the whole run from shoulder to belt. On a fuller polo the
  // front clears the ribs and hangs from the sternum into the waistband.
  if(id==='sal'||id==='chip'){
    const cut=id==='sal'?[
      [-89,56.31,42.32,54.72],[-80,56.09,39.66,54.19],[-66,56.83,38.61,54.11],
      [-51,55.31,38.12,53.85],[-40,55.12,38.71,53.25],[-31,56.68,39.23,52.46],
      [-23,55.45,40.1,51.64],[-12,48.41,40.43,50.71]
    ]:[
      [-89,58.61,43.62,57.96],[-80,60.61,42.47,60.62],[-66,61.43,41.41,61.72],
      [-51,58.94,41.53,59.59],[-40,55.21,42.15,57.86],[-31,53.15,42.18,56.26],
      [-23,51.34,42.03,55.18],[-12,46.21,42.22,54.83]
    ];
    block.splice(block.findIndex(([h])=>h===cut[0][0]),cut.length,...cut);
  }
  // Leave the Guv'nor's rounded midsection in place under the waistcoat.
  // The four open measurements keep the same reach to collect a spare.
  if(id==='treble_hunter')for(const row of block){
    const round=soft(row[0]+65,25);
    row[1]+=16*round;
    row[3]+=7*round;
  }
  if(pattern){
    const top=block.findIndex(row=>row[0]===-12);
    for(let j=0;j<pattern.front.length;j++){
      const row=block[top-j];
      row[1]=pattern.front[j]??row[1];
      row[2]=pattern.rear?.[j]??row[2]+pattern.back*soft(row[0]+51,27);
      row[3]=pattern.side[j];
    }
  }
  // The fitted panels rest on a broad curve, then hang away from the
  // lower ribs. Keep the armhole, lower waist and belt measurements
  // unchanged so that the same fit still guides the handover.
  if(f){
    const depth=d?4.31:h?3.64:a?1.89:2.63;
    for(const row of block){
      const y=row[0];
      if(y< -8&&y>=-45){
        row[1]-=depth*soft(y+26,14.5);
        row[3]+=(d?1.89:h?.74:1.13)*soft(y+41,11.7);
      }
    }
  }
  const sections=y=>{
    const n=block.length;
    let hi=1;
    while(hi<n-1&&block[hi][0]<y)hi++;
    const lo=hi-1,x=block[lo],z=block[hi],a=block[Math.max(0,lo-1)],b=block[Math.min(n-1,hi+1)];
    const w=z[0]-x[0],t=Math.min(1,Math.max(0,(y-x[0])/w));
    const value=k=>{
      const m=(z[k]-a[k])/(z[0]-a[0]),u=(b[k]-x[k])/(b[0]-x[0]);
      return x[k]+(z[k]-x[k])*t*t*(3-2*t)+w*t*(1-t)*(m*(1-t)-u*t);
    };
    return [value(1),value(2),value(3)];
  };
  const outline=buildContour(f);
  const chestFall=(a,y)=>{
    const u=Math.abs(a);
    const pec=soft(u-.427,.27)-.62*soft(u,.22);
    const blade=soft(u-2.4,.38);
    return (studio?.46:f?.31:.59)*outline(y,a)*build+
      (f?.91:.79)*pec*soft(y+25,f?20:10)+.94*blade*soft(y+15,14)-
      .51*soft(u-Math.PI,.093)*soft(y+14,42);
  };
  // These shirts hang from the sternum to the high waist.
  const easyFront=id==='sid'||id==='len'||id==='riff';
  return {foldArms:id==='riff',easyFront,tailored,fittedShirt:!!pattern,shoulder,shoulderRise,sleeve,arm,waist,belt,beltX,beltDepth,breakAt,seat,seatDepth,hip,leg,floor,
    neck,chin,crown,stride,chest,sections,chestFall,studio,athletic:a,slim:l,heavy:h};
}
