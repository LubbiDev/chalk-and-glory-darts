// The room on the reverse camera is measured in metres. The two interiors
// each occupy the same draw as the stand they replace.
import * as T from '../../vendor/three/three.module.min.mjs?v=175';

const tau=Math.PI*2;
const unit=222;

// One 4 × 4 sheet of original signs, joinery and fabrics per venue.
function paper(pub){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)};
  const line=(x,y,a,b,ink,w=1)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=ink;c.stroke();
  };
  const disc=(x,y,r,ink)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=ink;c.fill()};
  function label(x,y,size,text,ink,font='Georgia, serif'){
    c.font='bold '+size+'px '+font;c.fillStyle=ink;c.textAlign='center';
    c.fillText(text,x,y,238);
  }
  const fade=(inks,h=false)=>{
    const g=c.createLinearGradient(0,0,h?256:0,h?0:256);
    inks.forEach((ink,i)=>g.addColorStop(i/(inks.length-1),ink));
    return g;
  };
  const light=(x,y,r,ink)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00');
    rect(x-r,y-r,r*2,r*2,g);
  };
  function tile(k,paint){
    if(pub?[7,8,9].includes(k):[3,4,6,10].includes(k))return;
    c.save();c.translate(k%4*256,Math.floor(k/4)*256);
    c.beginPath();c.rect(0,0,256,256);c.clip();paint();c.restore();
  }
  tile(0,()=>rect(0,0,256,256,'#ffffff'));
  tile(1,()=>{
    rect(0,0,256,256,fade(pub?['#140c11','#653227','#3a201d','#260f15']:
      ['#142436','#515555','#3a4952','#314149']));
    if(pub){
      for(let y=8;y<256;y+=16)for(let x=8;x<264;x+=16){
        const u=x+(y%32===8?8:0);
        for(const d of [-1,1])for(const h of [-1,1])disc(u+2.3*d,y+2.5*h,2.4,'#d696532b');
      }
      light(60,109,122,'#dc8c372e');
    }else{
      for(let i=0;i<12;i++){
        const x=256*i/12;
        const g=c.createLinearGradient(x,0,x+256/12,0);
        ['#112236','#30455b','#1c2f48','#091628','#0a192b'].forEach((t,k)=>g.addColorStop(k/4,t));
        rect(x,0,22,256,g);
      }
      light(86,52,150,'#95f6ff3b');
    }
  });
  tile(2,()=>{
    rect(0,0,256,256,fade(pub?['#190d10','#5b2719','#23100d','#0c090b']:['#191d28','#48565e','#292f3c','#09121c']));
    for(let i=0;i<8;i++){
      const x=i*32;
      rect(x,0,1.6,256,'#060508da');rect(x+2,0,1.4,256,'#ffd79b36');
      for(let j=2;j<18;j++)line(x+j*.81,0,x+j*.81+3,256,j%4===0?'#ffb14e0c':'#10080415');
    }
    rect(0,9,256,3,'#da9f553d');rect(0,17,256,5,'#00000064');
  });
  tile(3,()=>{
    // A leaded fanlight. Reverse views catch other panes of the same sash.
    rect(0,0,256,256,'#1e1010');
    c.beginPath();c.moveTo(15,251);c.lineTo(15,86);c.ellipse(128,86,113,74,0,Math.PI,tau);
    c.lineTo(241,251);c.closePath();
    c.strokeStyle='#be8043';c.lineWidth=5;c.stroke();c.clip();
    rect(0,0,256,256,fade(['#d58132','#ffd673','#3e8180','#21576a','#19314a','#0f1828']));
    for(let i=0;i<=10;i++){
      const a=i*Math.PI/10;
      line(128,92,128+163*Math.cos(a),92-104*Math.sin(a),'#351c19',5);
    }
    for(const [r,k] of [[48,'#462120'],[43,'#e6b75b'],[34,'#2d1719'],[27,'#b9561a'],[16,'#ffd475']])disc(128,91,r,k);
    rect(0,85,256,12,'#190f0e');rect(0,85,256,2,'#ee9652');
    for(let x=-185;x<442;x+=47){
      line(x,96,x+131,255,'#081926',2.4);line(x,96,x-131,255,'#081926',2.4);
    }
    for(const x of [31,81,167,217]){
      rect(x,96,8,160,'#0d1015');rect(x+7,96,2,160,'#f7c5667d');
    }
    light(176,106,118,'#62caff4c');
    // The cut surface of the glass catches short diagonal highlights.
    for(const x of [46,60,143,161,185])line(x,117,x-38,190,'#f8f9bd26',7);
    for(let i=0;i<13;i++){
      const x=i*21-3,y=207+14*Math.cos(i*6.15+3);
      rect(x,y,22,70,'#060f1d6d');
      rect(x+2,y-7,6.5,8,'#060f1d80');
      if(i%2===0)rect(x+5,y+8,5,7,'#ffc67380');
    }
    for(let i=0;i<13;i++){
      const x=i*16+26,y=192+Math.cos(i*4.661+4)*14;
      if(i%3===1)continue;
      light(x,y,18,'#ef9132a0');disc(x,y,2.8,'#ffe194');
    }
  });
  tile(4,()=>{
    rect(0,0,256,256,fade(['#301711','#824223','#48241a','#6a371e','#371512'],true));
    for(const [w,h] of [[6,'#d7a059'],[10,'#361509'],[13,'#c59947'],[16,'#351816']])rect(w,w,256-2*w,256-2*w,h);
    rect(17,17,222,222,fade(['#592213','#4a2114','#251415','#321516']));
    for(let i=0;i<72;i++)rect(16+224*Math.abs(Math.sin(i*7.2)),17,.72,222,'#ffc38411');
    label(128,44,15,'E A S T   E N D','#d9a466');
    label(128,91,38,'180 CLUB','#f2c677');
    for(const y of [53,103,109,220])rect(24,y,208,1.5,'#bd8449');
    const list=['A. DUNN','R. FLYNN','D. BOW','H. BELL','M. HOLT','P. BATES','F. REED','J. BOYLE'];
    for(const [i,name] of list.entries()){
      const x=75+106*(i%2),y=133+24*Math.floor(i/2);
      label(x,y,13,name,'#e7b977');
    }
    for(const x of [13,243])for(const y of [14,242])disc(x,y,3.4,'#fff9bc');
    light(66,42,167,'#f29c4234');
    // A pair of faded darts-club rosettes.
    for(const [x,y] of [[37,152],[201,196]]){
      line(x,y,x-7,y+31,'#b12d26',9);line(x+3,y,x+8,y+32,'#811f1b',8);
      for(let i=0;i<9;i++)disc(x+8*Math.cos(tau*i/9),y+8*Math.sin(tau*i/9),5,'#a73621');
      disc(x,y,8,'#e8ba59');disc(x,y,6,'#d3ba81');
    }
  });
  tile(5,()=>{
    rect(0,0,256,256,fade(['#744327','#754a2c','#422b23']));
    for(let k=0;k<8;k++){
      const x=k%3*76+52,y=Math.floor(k/3)*82+53;
      c.save();c.translate(x,y);c.rotate(.125*Math.sin(7.62*k+.9));
      rect(-37,-42,83,99,'#09080e6e');
      rect(-40,-47,80,95,['#e6d3b7','#a9bab1','#9a4032','#d9c69a'][k%4]);
      rect(-33,-39,66,13,k%4===2?'#ffda75':'#245054');
      for(let j=0;j<9;j++){
        rect(-31,-21+6.5*j,21+11*Math.abs(Math.sin(j*3.2+k)),2,'#28150fbd');
        rect(11,-21+6.5*j,19,2,'#28150f99');
      }
      disc(0,-43,4,k%3?'#833226':'#172930');c.restore();
    }
  });
  tile(6,()=>{
    rect(0,0,256,256,fade(['#281319','#771e1f','#52181a','#390f12','#2a0c0d']));
    for(let i=-8;i<18;i++)for(const s of [-1,1])line(i*50,0,i*50+s*256,256,'#1c080835',5);
    for(let j=0;j<10;j++)for(let i=0;i<6;i++){
      const x=50*i+j%2*25,y=j*25;
      disc(x,y+1,3.4,'#9f5544');disc(x,y,2.8,'#210d0a');
    }
  });
  tile(7,()=>{
    rect(0,0,256,256,fade(['#081729','#1b3958','#0b1c2e']));
    for(const x of [11,243])rect(x,0,2,256,'#e5b659');
    label(128,43,30,'COUNTY','#efe1bc','sans-serif');
    for(const [y,ink] of [[0,'#debb69'],[6,'#0f2948']]){
      c.beginPath();c.moveTo(49,60+y);c.lineTo(207,60+y);
      c.bezierCurveTo(207,130,211,158,128,194-y);c.bezierCurveTo(45,158,49,130,49,60+y);c.fillStyle=ink;c.fill();
    }
    for(const [y,col] of [[0,'#fbd774'],[24,'#cf3a35']]){
      line(61,132+y,128,96+y,col,16);line(128,96+y,195,132+y,col,16);
    }
    for(const x of [84,128,172])disc(x,79,6,'#f5e1a9');
    label(128,225,19,'LEAGUE','#d5c491','sans-serif');
  });
  tile(8,()=>{
    rect(0,0,256,256,'#97a68f');
    rect(0,0,256,48,'#293442');rect(125,0,5,256,'#223348');
    for(const [x,t] of [[61,'HOME'],[191,'AWAY']]){
      label(x,33,26,t,'#f5dba0','sans-serif');
      for(let i=0;i<7;i++){
        rect(x-53,56+i*28,106,2,'#374b55');
        if(i===6)continue;
        rect(x-49,67+i*28,32+29*Math.abs(Math.sin(i*64+x)),5,'#35495a');
        rect(x+37,66+i*28,12,8,i%2?'#445062':'#953327');
      }
    }
    light(24,73,191,'#fffdc834');
  });
  tile(9,()=>{
    rect(0,0,256,256,fade(['#2c807a','#085053','#0c4650','#093344']));
    for(let i=0;i<24;i++)rect(i*11,0,6.5,256,'#27404d42');
    rect(0,7,256,3,'#f7ce79');rect(0,239,256,5,'#808660');
    for(let i=0;i<4;i++){
      const x=32+64*i;
      rect(x,6,1,242,'#00000038');
      for(let j=0;j<2;j++){
        line(x,48+j*11,x+8,41+j*11,'#b7ae6f',5);
        line(x+8,41+j*11,x+16,48+j*11,'#b7ae6f',5);
      }
    }
  });
  tile(10,()=>{
    // A faded photograph in a mount. Two ranks of the old house team.
    rect(0,0,256,256,'#cfb08a');rect(15,23,226,195,fade(['#5c4d40','#b08c69','#514534','#242622']));
    for(const j of [0,1])for(let i=0;i<5;i++){
      const x=38+41*i+j*8,y=65+j*71+6*Math.sin(i*1.35+j*8);
      disc(x,y-6,15,'#3c2c1c');disc(x,y+1,14,(i+j)%4?'#dbb582':'#9a7050');
      rect(x-17,y+15,36,60,(i+j)%3?'#3e3527':'#e2d095');
      line(x-11,y+14,x,y+29,'#c9b695',4);
      line(x+13,y+13,x,y+29,'#c9b695',4);
    }
    label(128,240,13,'THE OLD SIDE    1994','#4e2f1b');
  });
  return new T.CanvasTexture(canvas);
}

export function backRoom(house,lights){
  const pub=house==='pub';
  const pos=[],tex=[],colour=[],index=[],chairs=[];
  const across=pub?2.48:3.06,back=pub?3.55:4.65,ceiling=pub?2.77:3.24;
  let origin=[0,0],cos=1,sin=0;
  function turn(x,z,a){
    origin=[x,z];cos=Math.cos(a);sin=Math.sin(a);
  }
  function quad(corners,ink,tile=0,level=1){
    const start=pos.length/3,s=tile%4,t=Math.floor(tile/4);
    for(let i=0;i<4;i++){
      const [x,y,z]=corners[i];
      pos.push(origin[0]+x*cos+z*sin,y,origin[1]-x*sin+z*cos);
      const l=(i<2?.985:.015),v=i===0||i===3?.015:.985;
      tex.push((s+v)/4,1-(t+l)/4,(s+1-v)/4);
      colour.push((ink>>16)/255*level,(ink>>8&255)/255*level,(ink&255)/255*level);
    }
    index.push(start,start+1,start+2,start+2,start+3,start);
  }
  // Facing the viewer. The back wall turns through a right angle.
  function face(x,y,z,w,h,ink,tile=0,tint=1){
    const a=x+w/2,b=x-w/2,l=y-h/2,r=y+h/2;
    quad([[a,l,z],[b,l,z],[b,r,z],[a,r,z]],ink,tile,tint);
  }
  function box(x,y,z,w,h,d,ink,tile=0){
    const a=x+w/2,b=x-w/2,l=y-h/2,r=y+h/2,u=z-d/2,v=z+d/2;
    face(x,y,u,w,h,ink,tile);
    face(x,y,v,w,h,ink,0,.63);
    for(const j of [a,b])quad([[j,l,v],[j,l,u],[j,r,u],[j,r,v]],ink,0,j===a?.81:.52);
    for(const k of [l,r])quad([[a,k,u],[b,k,u],[b,k,v],[a,k,v]],ink,0,k===r?1.27:.35);
  }
  function lathe(x,z,list,n=14){
    for(let i=0;i<n;i++){
      const a=tau*i/n,b=tau*(i+1)/n;
      const p=([y,w],r)=>[x+w*Math.cos(r),y,z+w*Math.sin(r)];
      const light=.77+.22*Math.cos(a+.91)+.26*Math.pow(Math.max(0,Math.sin(a*2.3)),8);
      for(let j=1;j<list.length;j++){
        const low=list[j-1],high=list[j];
        quad([p(low,a),p(low,b),p(high,b),p(high,a)],high[2],0,light);
      }
    }
  }
  const post=(x,z,y,top,r,ink)=>lathe(x,z,[[y,r],[top,r,ink]],9);
  function frame(x,y,w,h,tile,z=-.05){
    box(x,y,z,w+.055,h+.052,.062,0x743e20);
    box(x,y,z-.042,w+.022,h+.02,.029,pub?0xad7543:0xb4a783);
    face(x,y,z-.059,w,h,0xf0e7d6,tile);
  }
  function cup(x,z,base,height){
    const rim=0xfac46c;
    lathe(x,z,[[0,.056],[.032,.056,0x301615],[.063,.038,0x542518],[.074,.036,rim],
      [.148,.008,0x9c5e27],[.165,.038,rim],[.215,.059,0xb67425],[.237,.063,0xffdd78],
      [.239,.059,0xffedbf],[.22,0,0x6e3417]].map(([y,r,k])=>[base+y*height,r*height,k]));
  }
  function mug(x,y,z){
    post(x,z,y,y+.10,.038,0xf4e7c7);
    lathe(x,z,[[y+.099,.04],[y+.104,.035,0xffedce],[y+.104,0,0x4b2418]]);
    box(x+.046,y+.052,z,.026,.046,.012,0xcfbdac);
  }
  function tables(){
    for(let i=0;i<2;i++){
      const x=i?-2.85:-1.304,z=i?1.97:1.805;
      post(x,z,0,.711,.048,0x3e221a);
      lathe(x,z,[[0,.208],[.036,.193,0x452a1e],[.074,.035,0x542f1e],[.703,.05,0x583225],
        [.704,.36,0x291313],[.748,.357,0x764127],[.752,.356,0xd49a53],[.766,.334,0x7f4229],[.766,0,0xa96636]],24);
      for(const side of [-1,1]){
        const u=x+.153*side,v=z-.069*side-.044;
        box(u,.771,v,.123,.008,.123,0x9c7d52);
        lathe(u,v,[[.774,.031],[.782,.032,0xf2d19b],[.816,.036,0x512712],
          [.887,.044,0x994e11],[.911,.044,0xffe1a1],[.924,.045,0xc4c4a5],[.924,0,0xffdea5]]);
      }
    }
  }
  // Three walls enclose the return. Furniture stays outside the lane.
  let nearWall=0;
  for(const [x,z,angle,span] of [[0,across,0,back*2],[-back,0,-Math.PI/2,2*across],[0,-across,Math.PI,back*2]]){
    turn(x,z,angle);
    for(let i=0;i<4;i++){
      const u=(i-1.5)*span/4;
      face(u,.52,0,span/4,1.04,0xffffff,2);
      face(u,(ceiling+1.04)/2,0,span/4,ceiling-1.04,0xffffff,1);
    }
    for(const [h,d,w,ink] of [[1.02,.069,.072,0x46231b],[1.07,.037,.101,0xad6b3e],
      [ceiling-.123,.08,.067,0x2f1b19],[ceiling-.065,.056,.096,0x714627]]){
      box(0,h,-d/2,span,w,d,pub?ink:0x293645);
    }
    if(pub){
      for(const u of angle===0?[-2.951,-.56,1.31]:[1.015,-.67]){
        frame(u,1.878,1.056,1.507,3);
        box(u,1.107,-.089,1.19,.059,.178,0x9c5530);
      }
      if(angle===0){
        frame(-1.644,1.767,.861,.879,4);
        box(-1.662,1.13,-.11,.92,.049,.197,0x894922);
        for(const [x,h] of [[-1.45,.79],[-1.619,1.05],[-1.832,.64]])cup(x,-.137,1.154,h);
      }else{
        frame(2.025,1.611,.733,.624,10);
        frame(2.025,2.19,.736,.428,5);
      }
      if(angle===0)frame(.312,1.666,.731,.878,5);
      for(const x of [-2.224,-1.131])box(x,1.808,-.054,.047,1.463,.045,0x492519);
      box(0,.55,-.209,span,.199,.41,0x36141a);
      box(0,.801,-.066,span,.42,.124,0xb48271,6);
      box(0,1.019,-.114,span,.023,.128,0x6b3425);
    }else{
      for(const [u,y,w,h,k] of [[-4.23,1.94,.681,1.116,5],[-2.256,1.709,.986,.787,8],[-1.07,2.01,.818,1.302,7],[2.425,1.924,.862,1.177,7],[-.23,1.67,.62,.84,5],[.94,2.01,.818,1.302,7]]){
        if(Math.abs(u)+w/2>span/2)continue;
        if(k===7){
          box(u,y+h*.5+.026,-.128,w+.13,.037,.034,0xbd994f);
          face(u,y,-.125,w,h,0xe4ebe6,7);
          box(u,y-h*.5,-.118,w,.023,.017,0xa8823a);
          for(let j=0;j<23;j++)box(u+w*(j-11)/23,y-h*.5-.034,-.124,.019,.064,.01,0xcf9b50);
        }else frame(u,y,w,h,k);
      }
      for(let i=-2;i<=2;i++){
        box(i*1.85,2.86,-.083,1.66,.082,.109,0x5b6b74);
        box(i*1.85,2.817,-.101,1.618,.028,.106,0xd4e8dc);
      }
    }
    if(angle===0)nearWall=index.length;
  }
  turn(0,0,0);
  box(0,-.032,0,back*2,.06,across*2,pub?0x33211d:0x15262b);
  box(0,ceiling+.034,0,back*2,.067,across*2,pub?0x472d1f:0x5a686b);
  if(pub){
    tables();
    for(const [x,z,y] of [[-.956,1.934,2.14],[-3.02,1.98,2.11],[-3.02,-1.98,2.11],[-3.14,.417,2.06]]){
      post(x,z,y+.16,ceiling,.008,0x3b2216);
      lathe(x,z,[[y+.062,0],[y,.149,0xffde8c],[y+.016,.16,0xffb651],[y+.088,.077,0x346758],
        [y+.133,.084,0x183c38],[y+.148,.077,0xd29759],[y+.157,.037,0x294842],[y+.196,.035,0xab702d],[y+.196,0,0x45291d]],22);
      lathe(x,z,[[y-.048,0],[y-.027,.035,0xffe8a2],[y+.036,.038,0xffda77]]);
    }
    // Two friends share the near table. Leave a little room for
    // the elbow that drops back down on the farther side.
    chairs.push([-1.127,2.194,1.032,1.37,.98,5,1],[-1.725,2.206,1.012,1.83,.939,5,25],[-3.15,1.648,1.05,3.06,.911,5,31]);
  }else{
    turn(-1.81,1.742,-.71);
    box(0,.742,0,2.36,.045,.64,0xc6975b);
    box(0,.371,-.313,2.36,.714,.027,0xcdddda,9);
    box(0,.728,-.335,2.39,.027,.025,0xcba56a);
    for(let i=0;i<3;i++)box(i*.073-.081,.707,-.35,.043,.052,.016,0x825638);
    for(const d of [-.807,-.042,.489]){
      box(d,.781,0,.329,.033,.252,0x283445);
      box(d,.802,0,.299,.014,.236,0xffefd6);
      if(d!==.489)box(d,.813,.01,.124,.009,.012,0x244529);
      for(let j=0;j<4;j++)box(d-.055,.811,.059-.029*j,.089,.003,.008,0x8e8076);
      box(d+.106,.819,-.02,.015,.015,.148,0x283b53);
      box(d,.818,.107,.092,.019,.046,0x75654e);
      if(d!==.489)mug(d+.243,.772,-.063);
    }
    for(let i=0;i<3;i++){
      const x=-.318+i*.043;
      box(x,.888,.11,.041,.251,.174,i===2?0x286286:0x793931);
      box(x,.931,.019,.03,.08,.009,0xf0daab);
      box(x,.828,.019,.019,.013,.009,0x151f27);
    }
    const lamp=.821;
    post(lamp,.161,.773,1.142,.013,0x918765);
    box(lamp,.785,.161,.17,.023,.14,0x352f28);
    box(lamp,.799,.161,.12,.009,.081,0xb68752);
    lathe(lamp,.161,[[1.08,0],[1.084,.132,0xffde81],[1.107,.12,0xffaf38],[1.201,.047,0x224239],[1.21,0,0x90855a]]);
    for(const [u,t,n] of [[.461,2.011,2],[-.37,2.469,18],[-.95,2.981,31]]){
      chairs.push([origin[0]+u*cos+.521*sin,origin[1]-u*sin+.521*cos,1.041,t,.95,5,n]);
    }
  }
  const geometry=new T.BufferGeometry();
  for(const [k,a] of [['position',pos],['print',tex],['tint',colour]])geometry.setAttribute(k,new T.Float32BufferAttribute(a,3));
  geometry.setIndex(index);
  const flip={value:0};
  const material=new T.ShaderMaterial({
    defines:pub?{SALOON:1}:{},
    uniforms:{sheet:{value:paper(pub)},flip,beat:lights.beat,cheer:lights.cheer},side:T.DoubleSide,
    vertexShader:`
      attribute vec3 print,tint;
      uniform float flip;
      varying vec3 tone,local,eye;
      varying vec2 uvRoom;
      void main(){
        uvRoom=vec2(mix(print.x,print.z,flip),print.y);
        local=position;
        eye=position+(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*vec3(1.,1.,1.-flip*2.)/222.;
        tone=tint;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position.z=.98*gl_Position.w-60.;
      }`,
    fragmentShader:`
      varying vec3 tone,local,eye;
      varying vec2 uvRoom;
      uniform sampler2D sheet;
      uniform float beat,cheer;
      // A small pool on the table and a broader, softer pool on
      // adjacent joinery. Treat the bulb as a volume on the same ray.
      // A short, soft shadow under each object on the table.
      float contact(vec2 d,vec2 radius){
        vec2 uv=d/radius;
        float a=max(0.,1.-dot(uv,uv));
        return a*a;
      }
      vec3 lamp(vec3 at,vec3 ray,float size){
        vec3 q=at-local;
        float radius=size+max(0.,q.y)*.46;
        float down=smoothstep(-.12,.35,q.y);
        float light=exp(-dot(q.xz,q.xz)/(radius*radius))*(.54+.72*down);
        vec3 diff=at-eye;
        float reach=clamp(dot(ray,diff),.0,length(local-eye));
        vec3 gap=diff-ray*reach;
        float tight=dot(gap,gap)/(size*size);
        // The shade cuts off the spill above the bulb. A little
        // suspended dust catches the cone below the shade.
        float width=.4*size+.39*max(.0,gap.y);
        float beam=exp(-dot(gap.xz,gap.xz)/(width*width))*smoothstep(-.02,.14,gap.y);
        beam*=1.-smoothstep(.17,1.24,gap.y);
        return vec3(light,exp(-1.06*tight)+2.65*exp(-7.1*tight),beam);
      }
      void main(){
        vec3 c=texture2D(sheet,uvRoom).rgb*tone;
        vec3 ray=normalize(local-eye);
        vec2 edge=abs(local.xz);
        vec3 amber=vec3(1.,.61,.23);
        #ifdef SALOON
          vec3 a=lamp(vec3(-.956,2.14,1.934),ray,.314);
          // On the two returns only the nearer of the paired corner
          // pendants reaches the panelling.
          vec3 b=lamp(vec3(-3.02,2.11,local.z<0.?-1.98:1.98),ray,.27);
          vec3 d=lamp(vec3(-3.14,2.06,.417),ray,.274);
          vec3 pool=a+b+d;
          float corner=smoothstep(2.47,3.55,edge.x)*smoothstep(1.65,2.48,edge.y);
          float cool=exp(-1.27*pow(abs(edge.x-2.8),2.))*smoothstep(.83,2.,edge.y);
          vec3 wood=c;
          c*=vec3(.31,.269,.39)+pool.x*vec3(.91,.62,.29);
          if(uvRoom.x>.75&&uvRoom.y>.75){
            // The cooler leaded panes admit more light than the panelling.
            c=mix(c,wood*vec3(.77,.886,.92),.86);
          }
          c+=vec3(.004,.072,.135)*cool;
          c*=1.-.53*corner;
          c+=amber*(.224*pool.y+.076*pool.z);
          c+=vec3(.065,.028,.004)*pool.x*smoothstep(.4,.99,local.y);
          // Warm air around the pendant and a shallow shaft from the glass.
          float paneZ=abs(ray.z)<.015?.015:ray.z;
          vec3 pane=eye+ray*clamp((1.53-eye.z)/paneZ,.0,length(local-eye));
          float angle=pane.x-1.12*pane.y+3.59;
          float shaft=exp(-3.2*angle*angle)+.54*exp(-58.*(angle+.77)*(angle+.77));
          c+=vec3(.018,.068,.094)*shaft*smoothstep(.62,2.16,pane.y);
          c+=vec3(.052,.027,.013)*smoothstep(.2,2.48,local.y)*exp(-abs(pane.x+2.18));
          if(abs(local.y-.77)<.012){
            vec2 q=local.xz+vec2(1.304,-1.805);
            float a=contact(q-vec2(.128,-.122),vec2(.137,.136));
            float b=contact(q-vec2(-.181,.003),vec2(.137,.136));
            // Leave a soft mark under the resting wrists, fading
            // it as the nearer guest takes his hands off the wood.
            float clapping=cheer*smoothstep(.315,.82,beat)*(1.-smoothstep(1.93,3.26,beat));
            float palms=contact(q-vec2(.119,.136),vec2(.232,.12));
            float sleeve=contact(q-vec2(-.25,.064),vec2(.144,.116));
            c*=1.-.71*(a+b)-.54*palms*(1.-clapping)-.37*sleeve;
          }
        #else
          vec3 a=lamp(vec3(-1.292,1.084,2.399),ray,.218);
          float line=abs(local.y-2.82)*7.;
          float rise=2.82-local.y;
          // Pick up the next fluorescent when the throwing side flips.
          float offset=mod(local.x+.34*rise+.925,1.85)-.925;
          float pool=exp(-3.11*offset*offset);
          float wall=smoothstep(1.82,3.09,edge.y);
          c*=mix(vec3(.32,.43,.55),vec3(.78,.94,1.05),wall*(.38+.47*pool));
          c+=vec3(.16,.29,.33)*exp(-line)*wall*(.3+.71*pool);
          c+=vec3(.018,.125,.172)*pow(max(.0,(local.y-.84)*.51),2.)*wall*(.41+.7*pool);
          c+=vec3(.038,.084,.122)*exp(-5.28*abs(offset-.26))*wall;
          c+=amber*(.21*a.y+.11*a.z)+c*vec3(1.85,.98,.215)*a.x;
          c+=vec3(.12,.046,.009)*a.x;
          c*=1.-.3*smoothstep(1.8,3.11,edge.y)*smoothstep(3.37,4.65,edge.x);
          if(abs(local.y-.765)<.008){
            vec2 q=local.xz-vec2(-1.81,1.742);
            q=mat2(.758,-.652,.652,.758)*q;
            float a=contact(q-vec2(.177,-.077),vec2(.165,.148));
            float b=contact(q-vec2(.467,-.012),vec2(.313,.251));
            float d=contact(q-vec2(.826,.158),vec2(.197,.181));
            c*=1.-.68*(a+b+d);
          }
        #endif
        c*=.53+.47*smoothstep(0.,.82,local.y);
        gl_FragColor=vec4(c,1.);
      }
    `
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.frustumCulled=false;
  const seats=[];
  function arrange(hand,floor,walk){
    // The entrance track starts outside the room. Leave the wall
    // behind that camera open for the whole of its approach.
    geometry.setDrawRange(walk?nearWall:0,Infinity);
    mesh.visible=true;mesh.position.y=floor;
    mesh.scale.set(unit,unit,hand*unit);
    flip.value=hand<0?1:0;
    seats.length=0;
    for(const [x,z,y,a,s,style,n] of chairs){
      const dx=(pub?(x< -2?-3.02:-.956):-1.292)-x;
      const dz=hand*((pub?(x< -2?1.98:1.934):2.399)-z);
      const dy=(pub?2.14:1.084)-y-.139;
      const length=Math.hypot(dx,dy,dz),cos=Math.cos(a),sin=hand*Math.sin(a);
      const light=[(dz*cos-dx*sin)/length,dy/length,-(dx*cos+dz*sin)/length,
        pub?.74:.75/(1.+length*length*3.)];
      seats.push([x*unit,y*unit+floor+64,hand*z*unit,hand*a,s,style,n,light]);
    }
  }
  return {mesh,seats,arrange};
}

export function roomLens(lens){
  return new T.ShaderMaterial({
    transparent:true,premultipliedAlpha:true,depthWrite:false,
    uniforms:lens.uniforms,vertexShader:lens.vertexShader,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D stands;
      uniform vec2 texel;
      void main(){
        vec2 q=.663*texel;
        vec3 c=texture2D(stands,st).rgb*.28;
        c+=.18*(texture2D(stands,st+q).rgb+texture2D(stands,st-q).rgb);
        q.x=-q.x;
        c+=.18*(texture2D(stands,st+q).rgb+texture2D(stands,st-q).rgb);
        vec2 edge=4.*st*(1.-st);
        float shade=.41+.59*smoothstep(.0,.64,edge.x*edge.y);
        float a=smoothstep(.0,.42,edge.x)*smoothstep(.0,.21,edge.y);
        gl_FragColor=vec4(c*shade*a,a);
      }
    `
  });
}
