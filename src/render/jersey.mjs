// Screen-printed match shirts in cloth coordinates. The fabric bends at the
// placket, belt, pockets and seams and the entire print follows those folds.
import * as T from '../../vendor/three/three.module.min.mjs?v=160';
const {PI,sin,cos}=Math;
const indigo='#11234b',oat='#e7cfa2';
const ink='#141723',gold='#fcc756',cream='#fff0d9';

export function printShirt(p){
  const {id,cloth:c,trim:t,has}=p;
  const alt=p.contrast||ink;
  const canvas=document.createElement('canvas');
  // Keep the small 119 legible in the portrait film without raising
  // the texture budget for phones or for anyone else's kit.
  const density=typeof matchMedia!=='function'?1:matchMedia('(min-width: 960px)').matches?2:
    id==='sid'&&matchMedia('(min-width: 720px)').matches?1.5:1;
  canvas.width=1024*density;canvas.height=512*density;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(512*density/(PI*42),0,0,4*density,512*density,72*density);
  ctx.lineJoin='round';ctx.lineCap='round';
  function path(col,width,...ps){
    ctx.beginPath();
    for(const [i,[x,y]] of ps.entries())if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    if(!width){ctx.fillStyle=col;ctx.fill();}
    else{ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke();}
  }
  function rect(col,x,y,w,h){ctx.fillStyle=col;ctx.fillRect(x,y,w,h);}
  function circle(col,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fillStyle=col;ctx.fill();}
  const stripe=(col,y,h)=>rect(col,-134,y,268,h);
  const pin=(col,x,w)=>rect(col,x,-18,w,130);
  const repeat=84*PI;
  const spacing=step=>repeat/(2*Math.round(repeat/(2*step)));
  const tile=(dx,dy,fn)=>{
    dx=spacing(dx);
    for(let i=-Math.ceil(156/dx);i<=156/dx;i++)for(let j=-1;j<=132/dy;j++)fn(i*dx,j*dy,i,j);
  };
  const star=(x,y,r,c)=>{
    const pts=Array.from({length:8},(_,j)=>[x+cos(j*PI/4)*r*(j%2?.21:1),y+sin(j*PI/4)*r*(j%2?.21:1)]);
    path(c,0,...pts);
  };
  function tartan(){
    stripe('#14367b',-18,132);
    for(let i=-8;i<=8;i++){
      const x=i*17;
      for(const [off,width,col] of [[-4.31,8.62,'#081428a9'],[-2.13,4.26,'#892841c7'],[5.37,.87,'#90aecc8e']]){
        pin(col,x+off,width);stripe(col,x+off,width);
      }
    }
  }
  function hibiscus(x,y,size,rot,hue){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(size,size);
    for(let i=0;i<8;i++){
      ctx.rotate(PI/4);
      const bloom=ctx.createLinearGradient(0,0,0,2);
      bloom.addColorStop(0,'#003441');bloom.addColorStop(1,i%2?'#0a979b':'#5cbaa5');
      for(let j=0;j<7;j++){
        const h=j*.21+.36;
        for(let s of [-1,1])path(bloom,0,[0,h],[s*.31,h+.16],[s*(.36-.028*j),h+.67],[.02*s,h+.22]);
      }
      path('#aee6bc',.022,[0,.1],[0,2.2]);
    }
    for(let i=0;i<5;i++){
      ctx.rotate(2*PI/5);
      const petals=ctx.createLinearGradient(0,0,.1,1);
      petals.addColorStop(0,'#5a103b');petals.addColorStop(.68,hue);petals.addColorStop(1,'#ffa591');
      ctx.fillStyle=petals;
      ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-.6,.34,-.69,1.08,-.18,.96);
      ctx.bezierCurveTo(.01,1.15,.53,.91,.44,.76);ctx.bezierCurveTo(.64,.57,.21,.12,0,0);ctx.fill();
      for(let j=-2;j<=2;j++)path('#fed3b77a',.035,[0,.17],[j*.121,.45],[j*.15,.79]);
    }
    path('#ffeaa9',.077,[0,0],[.15,.35],[.38,.61]);
    for(let n=0;n<6;n++)circle('#ffcf4c',.36+.1*cos(n),.59+.11*sin(n),.068);
    ctx.restore();
  }
  function bolt(x,y,mag,side,colour,shadow){
    const pts=[[21,-14],[-4,31],[6,28],[-18,79],[12,24],[-1,25],[26,-11]];
    const xy=(k,h)=>pts.map(([u,v])=>[side*(x+u*mag+k),y+v*mag+h]);
    path(shadow,0,...xy(1,2));path(colour,0,...xy(0,0));
    path('#fff4cbac',.82,...xy(0,0).slice(0,4));
  }
  // Mirror only the cut, never the lettering. Mark distances along a
  // curve in the flat pattern so the lines bend with the garment.
  function curved(points){
    const [a,b,c,d]=points;
    return Array.from({length:33},(_,i)=>{
      const t=i/32,w=1-t;
      return [0,1].map(k=>a[k]*w**3+3*b[k]*w*w*t+3*c[k]*w*t*t+d[k]*t**3);
    });
  }
  function flank(col,r,s,points){
    path(col,r,...points.map(([x,y])=>[s*x,y]));
  }
  function laurel(x,y,s,colour){
    for(let i=0;i<9;i++){
      const k=i/8,xc=x+s*(3.1*sin(k*3.4)-1.9*k),h=y-5*i;
      const swing=2.3*cos(k*3.4);
      path(colour,.39,[xc,h],[xc+s*.56*swing,h-5.2]);
      for(const side of [-1,1]){
        const edge=s*(side*3.5+swing);
        path(colour,0,[xc,h],[xc+.52*edge,h-1.2],[xc+edge,h-4.71],[xc+.49*edge,h-3.42]);
        path('#fff7c54c',.21,[xc,h],[xc+.83*edge,h-3.26]);
      }
    }
  }
  stripe(c,-18,132);
  if(id==='kit'){
    stripe('#341040',-18,132);
    for(let j=0;j<33;j++){
      const x=(j*73%273)-135,y=(j*111%144)-23;
      const hue=['#e81466','#ef2978','#d80b67','#9f2265'][j%4];
      for(const centre of [x-repeat,x,x+repeat]){
        if(Math.abs(centre)<172)hibiscus(centre,y,9.7+sin(j*3.9)*3.4,j*1.61,hue);
      }
    }
    hibiscus(-22,19,13,.32,'#ff3695');hibiscus(22,41,14,-.73,'#f5217b');
    hibiscus(-23,75,16,1.26,'#d70e64');
  }else if(id==='sal'||id==='vera'||id==='dino'){
    // Keep each sequin on a fixed yarn intersection under the highlights.
    tile(1.81,1.93,(x,y,i,j)=>{
      const n=Math.abs(sin(i*94.54+41.83*j)*1732.5)%1;
      const value=id==='sal'?(n>.963?'#fff4ac':n>.87?'#ffce61':n>.47?'#d88a27':n>.11?'#bb7019':'#925020'):
        id==='dino'?(n>.91?'#ffc7f3':n>.56?'#872499':'#502466'):(n>.79?'#84b2e4':'#18458f');
      const cx=x+.77*(j%2);
      circle(value,cx,y,id==='sal'?.91:.84);
      if(id==='sal'){
        // A folded facet catches a needle of light across the sequin.
        const tilt=n>.54?.38:-.38;
        path(n>.86?'#ffffc998':'#ffe8884d',0,[cx-.87,y+tilt],[cx-.31,y-.89],[cx+.59,y-.68],[cx+.87,y-tilt]);
      }else circle('#07112283',cx,y,.26);
    });
    if(id==='vera')for(const s of sides){
      flank('#7dbdeb',6.31,s,curved([[31,-6],[24,17],[23,37],[31,103]]));
    }
    if(id==='dino')for(const s of sides)bolt(22,5,.89,s,'#ffe490','#8e1c43');
  }else if(id==='dot'||id==='gus'){
    const d=spacing(id==='dot'?6.3:5.8);
    for(let i=-28;i<=28;i++){
      pin('#0004',i*d-.44,.52);pin(id==='gus'?'#f7a281':'#f6d9a4',i*d,.47);
    }
  }else if(id==='riff'){
    // A guitar pickup running round a black, brushed satin jersey.
    // The quieter second channel makes room for the volume control.
    const ridge=ctx.createLinearGradient(-29,-4,22,92);
    for(const [at,tone] of [[0,'#292538'],[.36,c],[.68,'#232130'],[1,'#0f101a']])ridge.addColorStop(at,tone);
    rect(ridge,-134,-18,268,132);
    for(let i=-18;i<=21;i++){
      const y=i*8.16;
      for(const s of sides)path('#f4d8c006',.56,[s*84,y-91],[s*9,y+3],[s*9,y+6],[s*69,y+75]);
    }
    const trace=[[-58,0],[-42,0],[-39,-2],[-37,3],[-34,-4],[-32,1],[-30,0],[-26,.2],
      [-24,-1.6],[-23,2.1],[-21,-5.1],[-19,8.6],[-15,-16],[-12,14.3],[-10,-6],[-8,5],
      [-6,-1],[-4,1],[-3,0],[3,0],[5,-2],[6,2],[8,-6],[10,9.8],[12,-3.6],[14,2.2],
      [15,-1],[16,0],[19,0],[20,-1],[21,3],[23,-1.7],[24,0],[28,0],[29,-2],
      [31,2.6],[33,-3],[34,1],[36,0],[58,0]].map(([x,d])=>[x,32+d]);
    // The waveform fades at the side seams. Keep the bright edge fine
    // so the black yarn still shows through under the front spot.
    const signal=ctx.createLinearGradient(-47,0,47,0);
    for(const [p,tone] of [[0,'#5a1021'],[.29,'#a8071d'],[.5,'#981125'],[.78,'#a20a1e'],[1,'#5a1021']])signal.addColorStop(p,tone);
    path('#3d0b18',2.04,...trace);path(signal,1.55,...trace);path('#ea22329a',.42,...trace);
    // Negative space on the back, with a second signal across the yoke.
    for(const s of sides){
      for(let i=0;i<32;i++){
        const x=s*(repeat/2-1.13-2.24*i),h=(1-.029*i)*(9+6*sin(1.04*i)+3*sin(1.2*i));
        path(i<7?'#df2631':'#84172a',1.33,[x,15-h],[x,15+h]);
      }
    }
    ctx.save();ctx.translate(21,18);
    circle('#0f0e14',0,.86,6.71);
    for(let i=0;i<=10;i++){
      const a=(i-5)*PI*.154;
      const at=k=>[sin(a)*k,-cos(a)*k];
      path(i===10?'#f83c29':'#efd58c',i%5===0?.68:.45,at(7.51),at(i%5===0?9.44:8.91));
    }
    circle('#fae3a5',0,0,5.4);
    // Printed sectors give the dial a machined highlight in the cloth.
    for(let i=0;i<72;i++){
      const a=i*PI/36,f=.5+.5*cos(4*a-.58),l=.57+.4*f;
      const pt=k=>[5.15*cos(k),5.15*sin(k)];
      path('rgb('+Math.round(l*255)+','+Math.round(l*201)+','+Math.round(l*115)+')',0,[0,0],pt(a),pt(a+.112));
    }
    path('#3b1c13',.89,[.73,-.72],[3.62,-3.52]);
    ctx.restore();
  }else if(id==='brock'){
    const gap=18.82;
    for(let i=0;i<6;i++)stripe(cream,6+gap*i,gap*.478);
  }else if(id==='big_dave'){
    // The hoops are dyed into a brushed cotton knit. A fine contrasting
    // thread at each colour change keeps the edge soft on the turn.
    stripe(indigo,-18,132);
    for(let y=3.86;y<110;y+=32.4){
      stripe(oat,y,15.61);
      stripe('#a18766',y,.29);stripe('#dcc39a',y+.46,.29);
      stripe('#d3b88e',y+15.2,.28);stripe('#334464',y+15.6,.34);
    }
    ctx.beginPath();
    for(let i=-346;i<165;i+=.77){ctx.moveTo(i,-18);ctx.lineTo(i+98,110);}
    ctx.strokeStyle='#ffce930f';ctx.lineWidth=.25;ctx.stroke();
    ctx.beginPath();
    for(let i=0;i<370;i++){
      const y=sin(i*149.89)*64+46,x=sin(i*7.31)*132;
      ctx.moveTo(x,y);ctx.lineTo(x+1.53+3.19*sin(i*.57),y+.15);
    }
    ctx.strokeStyle='#ffffe020';ctx.lineWidth=.31;ctx.stroke();
  }else if(id==='sid'){
    // Dyed-in night bus routes. The five lines continue at the back,
    // with transfers under the crest, across the chest and at the hip.
    const navy='#050826',bands=['#bd1a29','#e69305','#068e9c'];
    stripe(navy,-18,132);
    // Bind all three shoulder ribbons as one strip. The point and the
    // backstitch at its foot sit inside the outer shirt seam.
    const ribbon=k=>{
      const x=22.69+k*3.05;
      const end=5.06+1.56*Math.min(k,3-k);
      return curved([[x+2,-18],[x+1.36,-8],[x-1.4,-2],[x+1.32,end]]);
    };
    const point=[28.585,7.4];
    const stripeEnd=k=>[...ribbon(0),...(k>=2?[point]:[]),...ribbon(k).reverse()];
    for(const s of sides){
      const edge=stripeEnd(3);
      flank('#080a1a',1.02,s,edge);
      for(let k=3;k;k--)flank(bands[k-1],0,s,stripeEnd(k));
      flank('#61282b7a',.28,s,edge);
      ctx.setLineDash([.46,.29]);
      flank('#a97e457a',.24,s,[[24.13,4.67],[28.58,6.95],[32.99,4.67]]);
      ctx.setLineDash([]);
    }
    const route=(...pts)=>path('#182855',.42,...pts);
    route([-132,17],[-92,17],[-80,5],[-53,5],[-40,18],[-40,28],[-29,28],[-17,40],[-7,40],
      [0,33],[14,33],[27,20],[43,20],[62,1],[87,1],[103,17],[132,17]);
    route([-132,38],[-101,38],[-90,27],[-62,27],[-34,55],[-11,55],[0,44],[20,44],
      [30,34],[51,34],[61,24],[82,24],[96,38],[132,38]);
    for(let i=0;i<3;i++){
      const h=i*21+61;
      route([-132,h],[-82,h],[-62,h-20],[-37,h+5],[-16,h+5],[-7,h-4],[24,h-4],
        [32,h-12],[54,h-12],[73,h+7],[89,h+7],[96,h],[132,h]);
    }
    route([9,-18],[9,15],[14,20],[27,20]);
    route([9,15],[9,24],[3,30],[3,33]);
    route([-11,55],[-11,68],[-19,76],[-19,87],[-10,96],[-10,112]);
    route([0,33],[0,44],[8,52],[8,67],[18,77],[18,112]);
    route([20,44],[20,54],[27,61],[27,75],[49,97],[49,112]);
    for(const [x,y] of [[9,15],[27,20],[3,33],[0,44],[-11,55],[-19,87],[8,57],[18,78],[27,75],
      [-40,28],[-32,55],[-31,66],[44,49],[63,24],[89,68],[103,17],[-90,27],[-62,41],[-82,82]]){
      circle('#26396a',x,y,1.32);circle(navy,x,y,.84);
    }
    // On Sid's mirrored rig this is his right chest. Offset the gold
    // thread against a darker return around both decks and the wheels.
    ctx.save();ctx.translate(-19.48,17.85);ctx.transform(.2,-.017,-.011,.184,0,0);
    const shadow='#5c2809',seat='#060919',brass='#a5620e',rim='#f5a629',ochre='#a05a09';
    const sew=(width,...p)=>{
      path(shadow,width+1.22,...p);path(brass,width,...p);path(rim,.81,...p);
      ctx.setLineDash([.39,1.68]);path('#ffe19378',.88,...p);ctx.setLineDash([]);
    };
    const roof=[[-48,-11],[-47,-19],[-44,-24],[-41,-26],[3,-38],[8,-39],[21,-39],
      [32,-37],[37,-34],[40,-29],[42,-19],[43,-2]];
    const shell=[...roof,[38,-1],[38,13],[46,16],[49,20],[50,29],[40,32],[19,32],
      [9,30],[-48,23],[-48,-11]];
    path(seat,0,...shell);path('#010414',6,...shell);sew(2.46,...shell);
    path(ochre,0,[-42,-24],[4,-37],[20,-38],[33,-36],[38,-31],[6,-33]);
    sew(1.92,[-45,-23],[6,-33],[38,-30]);
    sew(2.32,[-48,-12],[7,-23.5],[41,-21.2]);
    sew(2.61,[-48,0],[8,-4],[43,-2]);
    sew(2.04,[-48,12],[9,11],[38,11]);
    for(const x of [-39,-30,-20,-10,1]){
      if(x<0)path(brass,1.64,[x,-23-(x+45)*.18],[x+.31,-12-(x+48)*.18]);
      path(brass,1.81,[x,.4-(x+48)*.074],[x,11]);
    }
    sew(2.26,[4,-35],[8,-4],[9,11]);sew(2.12,[-5,-2],[-5,23]);
    // Draw 119 as strokes so the tiny destination blind needs no font.
    for(const x of [14.83,22.31])path(rim,2.54,[x-2.74,-15.2],[x,-18.49],[x,-7.42]);
    path(rim,2.46,[36.38,-13],[34,-12],[30,-12],[28.6,-13.4],[28.6,-16.5],[31,-18.1],
      [34,-18.1],[36.38,-16.52],[36.38,-9.56],[34.12,-7.2],[29.4,-7.2]);
    for(const [x,y,r] of [[-37,23,6.22],[41,29,7.25],[4,28,9.3]]){
      circle(shadow,x,y,r+1.7);circle(brass,x,y,r+.65);circle(seat,x,y,r-1.15);
      circle(ochre,x,y,r*.48);circle(rim,x-.04*r,y-.07*r,r*.32);
    }
    path(brass,1.77,[-5,23],[-4,19],[0,16],[6,16]);
    const bonnet=[[6,16],[15,12],[36,12],[44,15],[48,18],[49,27],[39,30],[23,31],
      [14,28],[12,21],[6,16]];
    path(ochre,0,...bonnet);sew(2.26,...bonnet);
    path(brass,0,[8,16],[16,12],[35,13],[41,15],[23,18]);
    rect(seat,23,16.7,16.3,14);
    sew(2.37,[23,30],[23,17],[39.3,17],[39.3,30],[23,30]);
    path(brass,1.83,[31,17],[31,29]);
    for(const x of [17.8,44.2]){
      circle(shadow,x,22.2,3.36);circle(rim,x,22,1.92);
    }
    ctx.restore();
  }else if(id==='zap'){
    for(const s of sides)for(let j=0;j<2;j++)for(let i=0;i<16;i++){
      const n=i*3.88;
      rect((j+i)%2?'#f23285':'#c8f637',s*(n+7),31-.43*n+4*j,4*s,4.14);
    }
  }else if(id==='alf'){
    // Single sweeping quill, with the barbs fanning towards the tip.
    const quill=curved([[22,79],[-8,67],[6,36],[-21,9]]);
    for(const s of sides){
      const vane=i=>{
        const u=(i-4)/28,[x,y]=quill[i];
        const width=(s<0?10.46:11.98)*Math.pow(Math.max(0,sin(PI*u)),.73);
        return [x+s*width,y-.42*s*width-2.61*sin(2*PI*u)];
      };
      const fill=ctx.createLinearGradient(-17,9,18,79);
      fill.addColorStop(0,'#ffcadc');fill.addColorStop(.5,s<0?'#ee3b7c':'#ff80b2');
      fill.addColorStop(1,s<0?'#ad1046':'#da2f66');
      const edge=quill.slice(4).map((_,j)=>vane(j+4));
      path(fill,0,...quill.slice(4),...edge.reverse());
      for(let j=7;j<=32;j++){
        const [x,y]=quill[j-4],[a,b]=vane(j),[u,v]=vane(j-1);
        const cut=s<0?j===14||j===25:j===12||j===20;
        path(cut?c:j%4?'#ffebe553':'#b8115167',0,[a+s*.45,b],[x+s*.69,y],[u+s*.36,v]);
      }
      // Downy, separated barbs flare out just above the stem.
      for(const i of [3,5]){
        const [x,y]=quill[i],tip=[x-6+s*(i+3),y-5-s*3];
        path(fill,0,...curved([[x,y],[x+s*3-4,y-1],[x+s*6-6,y-2],tip]),quill[i+2]);
      }
    }
    path('#a613495e',1.86,...quill.slice(1));path('#ffe1e4',1.25,...quill);
    path('#fff4ed',.54,...quill.slice(3,27));
  }else if(id==='ivy'){
    // A single ceramic rosette. Petals of terracotta lock into a
    // broken ring of ivory tesserae around a scarlet centre.
    ctx.save();ctx.translate(0,43.1);ctx.scale(1.06,1);
    const glaze='#fff1cc',red='#dc3124',clay='#ad261b',grout='#053e48';
    circle(grout,0,0,26.46);circle(glaze,0,0,25.68);circle(grout,0,0,24.83);
    for(let j=0;j<36;j++){
      ctx.rotate(PI/18);
      path(j%3?glaze:red,0,[-1.58,20.94],[1.58,20.94],[1.87,24.27],[-1.87,24.27]);
    }
    circle(glaze,0,0,20.38);circle(clay,0,0,18.86);
    for(let j=0;j<12;j++){
      ctx.rotate(PI/6);
      path(glaze,0,[-3.78,14.33],[0,19.77],[3.78,14.33],[0,6.11]);
      path('#028b83',0,[-1.88,14.43],[0,17.89],[1.88,14.43],[0,10.2]);
      path(j%2?red:'#ec6140',0,[0,7.21],[2.14,7.93],[4.13,14.24],[5.11,10.85],[4.01,6.62]);
    }
    circle(grout,0,0,8.12);
    for(let j=0;j<12;j++){
      ctx.rotate(PI/6);
      path(glaze,0,[-1.81,7.47],[1.81,7.47],[1.01,4.64],[-1.01,4.64]);
    }
    circle(red,0,0,4.16);circle('#ffab65',-.59,-.71,1.27);
    ctx.restore();
  }else if(has('checks')||id==='chip'){
    const col=['nell','pat'].includes(id)?cream:id==='vito'||id==='chip'?t:alt;
    if(id==='stan'){
      // Long harlequin checks. The satin is cut on the bias and
      // enclosed by the same black side panels as the collar.
      stripe('#101526',-18,132);
      tile(25,37,(x,y,i,j)=>{
        const blue=ctx.createLinearGradient(x-12,y-13,x+12,y+14);
        blue.addColorStop(0,'#143488');
        blue.addColorStop(.45,(i+j)%2?'#326ed8':'#2f63be');
        blue.addColorStop(1,'#183a9c');
        const dx=repeat/20;
        path(blue,0,[x-dx,y],[x,y-18.5],[x+dx,y],[x,y+18.5]);
        path('#78aeff83',.32,[x-dx,y],[x,y-18.5],[x+dx,y]);
      });
    }else if(id==='pat'){
      tile(26,26,(x,y)=>{
        path(col,0,[x-repeat/20,y],[x,y-13],[x+repeat/20,y],[x,y+13]);
        path('#ffe6b575',.75,[x-repeat/20,y-6.5],[x+repeat/20,y+19.5]);
        path('#ffe6b575',.75,[x-repeat/20,y+6.5],[x+repeat/20,y-19.5]);
      });
    }else{
      if(id==='vito')stripe('#144939',-18,132);
      tile(11.9,12.45,(x,y,i,j)=>{if((i+j)%2)rect(col,x,y,repeat/22+.07,12.55);});
    }
    if(id==='nell'){
      for(const s of sides)for(const d of sides)circle('#075a37',-21+s*2.81,18+d*2.86,3.29);
      path('#103420',.86,[-21,18],[-21,22],[-19,26]);
    }
  }else if(id==='marge'){
    // The stripes fan out like the fluted roof on Marge's carousel.
    // Broad curved pieces keep the rhythm at a distance.
    for(const s of sides){
      for(const [end,w] of [[13.6,7.1],[44,7.8],[87,14],[161,29]]){
        const ray=width=>curved([[1.16,14.8],[end*.31,26],[end*.65+width,74],[end+width,107]]);
        const l=ray(-w),r=ray(w);
        flank(alt,0,s,[...l,...r.reverse()]);
        flank('#51164680',.84,s,l);
        flank('#ffbaa865',.47,s,r);
      }
      flank(alt,0,s,[[1,15],[24,-11],[39,-12]]);
    }
  }else if(id==='basil'){
    for(const s of sides){
      pin('#f7d9ab',s*19,3.81*s);pin('#ffe7c9',s*27,1.92*s);
    }
  }else if(has('discs')){
    // Stagger the gold records around the placket. The grooves and
    // radial highlights belong to the print, including on the reverse.
    stripe('#006867',-18,132);
    for(const [x,y,r] of [[-22,22.5,13.2],[19,47,14.6],[-15,69,12.3],[-48,52,9.8],
      [39,79,11.3],[81,56,13],[-75,79,11],[-97,18,12],[101,90,12],[-119,50,11]]){
      const vinyl=ctx.createConicGradient(.69,x,y);
      for(let i=0;i<=8;i++)vinyl.addColorStop(i/8,['#e99910','#fff480','#cf800b','#faba12'][i%4]);
      circle('#051f2f',x+.61,y+.91,r+.46);
      circle(vinyl,x,y,r);
      for(let q=5;q<r;q+=.86){
        ctx.beginPath();ctx.arc(x,y,q,0,2*PI);
        ctx.strokeStyle='#95552570';ctx.lineWidth=.21;ctx.stroke();
      }
      circle('#e3831b',x,y,.438*r);circle(ink,x,y,.393*r);circle('#fff2b1',x,y,.068*r);
    }
  }else if(has('moon')){
    for(let i=0;i<91;i++){
      const x=(i*53)%256-128,y=(i*107)%135-21;
      star(x,y,i%5===0?2.9:1.28,gold);
    }
    circle(gold,20,21,11.2);circle(c,16,17.2,9.61);
    const trail=curved([[25,26],[39,51],[8,27],[5,83]]);
    path(gold,.83,...trail);
    for(let i=1;i<=3;i++)star(32-i*5,24+i*10,4.17,gold);
  }else if(has('sun')){
    for(let i=0;i<21;i++){
      const a=i*PI*2/21;
      path(t,0,[0,63],[113*cos(a),63+113*sin(a)],[113*cos(a+.14),63+113*sin(a+.14)]);
    }
    circle(t,0,63,11.43);
  }else if(has('split')){
    pin(alt,-134,134);
  }else if(id==='frank'){
    path(cream,2.13,...Array.from({length:281},(_,i)=>{
      const t=(i-140)/276;
      return [t*repeat,24+sin(t*28*PI)*(4.67+3.19*cos(t*26*PI))];
    }));
  }else if(id==='flo'){
    // The waves travel all the way round the shirt and meet at the
    // back seam. A pale half sun sits behind the first bank of clouds.
    const sky=ctx.createLinearGradient(0,-8,0,84);
    sky.addColorStop(0,c);sky.addColorStop(.45,'#102773');sky.addColorStop(1,alt);
    stripe(sky,-18,132);
    const sun=ctx.createLinearGradient(0,17,0,42);
    sun.addColorStop(0,'#fff0ae');sun.addColorStop(1,'#ffc05b');
    const horizon=steps(320,u=>[(u-.5)*repeat,39.5+2.6*sin(u*PI*12)+.91*sin(u*PI*24-.47)]);
    ctx.save();ctx.beginPath();ctx.moveTo(-133,-18);ctx.lineTo(133,-18);
    for(const [x,y] of horizon.slice().reverse())ctx.lineTo(x,y);
    ctx.closePath();ctx.clip();circle(sun,0,39.5,20.18);
    for(const s of sides)for(let i=1;i<4;i++){
      const a=.15+i*.319;
      path(sun,0,[s*22.1*cos(a-.053),39.5-22.1*sin(a-.053)],
        [s*27.43*cos(a),39.5-27.43*sin(a)],[s*22.1*cos(a+.053),39.5-22.1*sin(a+.053)]);
    }
    ctx.restore();
    for(const [y,col] of [[0,'#f8fcff'],[9.27,'#90d8ff'],[18.54,'#e6f9ff']]){
      const wave=horizon.map(([x,h])=>[x,h+y+.27*y*sin(x/10.5)]);
      path('#12317e',8.39,...wave);path(col,5.3,...wave);
      path('#ffffffb0',.74,...wave.map(([x,h])=>[x,h-1.9]));
    }
  }else if(id==='rory'){
    // A muted tartan yoke across each shoulder, picked up at the
    // sleeve head. A single spring winds up across the blue chest.
    for(const s of sides){
      const edge=curved([[11,-18],[14,8],[31,11],[74,16]]);
      ctx.save();ctx.beginPath();
      for(const [x,y] of edge)ctx.lineTo(x*s,y);
      ctx.lineTo(76*s,-18);ctx.closePath();ctx.clip();
      tartan();ctx.restore();flank(cream,.78,s,edge);
    }
    ctx.save();ctx.translate(0,42.8);ctx.scale(1.15,1);ctx.rotate(.73);
    const spiral=u=>[-30+60*u/3.5+7.47*sin(u*2*PI),-11.39*cos(u*2*PI)];
    const coil=steps(168,u=>spiral(u*3.5));
    path('#092368',6.59,...coil);path('#c1a799',4.88,...coil);
    for(let i=0;i<4;i++){
      const lap=steps(24,u=>spiral(i+u*.5));
      path('#092368',6.88,...lap);path(cream,5.27,...lap);
      path('#fffef5',.77,...lap.map(([x,y])=>[x-.91,y-.69]));
    }
    ctx.restore();
  }else if(id==='rhea'){
    const mark=[[32,20],[15,4],[21,18],[6,11],[13,26],[-5,22],[4,39],[-16,32],[-1,57],
      [-5,42],[14,48],[7,31],[24,38],[17,21],[32,28]];
    path('#431926',1.07,...mark);path(ink,0,...mark);path('#ffbf52',.63,...mark.slice(0,9));
    // Reserve the strip below the hem for both sleeve panels.
    for(const x of [84,-53]){
      rect('#fff3d6',x+1.5,101,17,9);rect(ink,x+3.26,101,13,9);
    }
  }else if(id==='flash'){
    for(const s of sides){
      const points=[[40,-7],[29,17],[36,15],[21,42],[28,39],[7,82],[15,50],[8,53],[22,25],[15,28],[27,-7]];
      const edge=(dx,dy)=>points.map(([x,y])=>[(x+dx)*s,y+dy]);
      path('#750e21',0,...edge(1.47,2));
      path('#ffcd21',0,...edge(0,0));
      path('#fff5a4',.89,...edge(0,0).slice(3));
      // The raglan panel cuts over the top edge of both bolts.
      const peak=steps(20,t=>{
        const x=14+44*t;
        return [x,-11.73+.021*(x-17)**2];
      });
      flank('#941327',0,s,[...peak,[58,-21],[14,-21]]);
      flank('#430e2288',1.48,s,peak);
      flank('#efae35',.81,s,peak.map(([x,y])=>[x,y-.81]));
      flank('#410d26',1.83,s,peak.map(([x,y])=>[x,y-2.14]));
    }
  }else if(id==='raf'){
    for(let i=0;i<3;i++)flank('#d8f5df',0,1,[[30,30+i*9],[1,19+i*9],[1,16+i*9],[-12,20+i*9],[0,26+i*9],[0,23+i*9]]);
  }else if(id==='silk'){
    for(const s of sides){
      const outer=curved([[6,94],[9,44],[29,16],[48,1]]);
      const inner=curved([[6,94],[5,30],[17,11],[42,-7]]);
      flank('#791635',0,s,[...outer,...inner.slice().reverse()]);
      for(let i=3;i<32;i+=2)flank('#db9b38',.51,s,[outer[i],inner[i]]);
      for(const edge of [outer,inner])flank('#edb649',.97,s,edge);
    }
  }else if(id==='eli'){
    for(const s of sides){
      rect('#210f1a',s*15,-7.1,19*s,119.1);
      rect('#edb359',s*15,-7.1,.81*s,119.1);pin('#edb359',s*33.7,.84*s);
      for(const y of [39,86])laurel(24*s,y,s,'#edac41');
    }
  }else if(id==='ida'){
    for(const s of sides)laurel(26*s,61,s,'#d5a461');
  }else if(id==='lex'){
    for(const s of sides){
      pin(t,23*s,.81);ctx.setLineDash([1.09,.71]);flank(t,.41,s,[[25,-18],[25,106]]);ctx.setLineDash([]);
    }
  }else if(id==='reg'){
    // A pair of satin ribbons cut on the bias, with narrow gold piping.
    for(const s of sides){
      const ribbon=curved([[33,-13],[29,15],[14,37],[5,69]]);
      const hem=curved([[53,-15],[42,23],[19,47],[5,69]]);
      flank('#b9cb21',0,s,[...ribbon,...hem.slice().reverse()]);
      flank('#f8ec73',.98,s,ribbon);
      flank('#928421',.82,s,hem);
      flank('#e8da62',.62,s,hem.map(([x,y])=>[x+2.8,y]));
      const flankCut=curved([[56,12],[39,36],[25,79],[21,102]]);
      flank('#94ac21',0,s,[...flankCut,[30,104],[38,65],[56,12]]);
      flank('#f1ef75',.63,s,flankCut);
    }
  }else if(id==='mo'){
    for(const s of sides)for(let i=0;i<3;i++){
      flank('#dac8ee',1.47,s,curved([[25+i*7,-8],[16+i*4,14],[5+i*4,37],[4+i*4,101]]));
    }
  }
  // Athletic cuts use curved gussets extending from the front yoke
  // around the side. The ink follows the same warp as the shoulder.
  const inserts={
    ada:['#202045','#ffd630',22,23,18],tess:['#201728','#ffb325',27,23,15],
    joy:['#e3922f','#ffe977',31,28,16],
    len:['#103826',cream,25,31,28],frank:['#236ba3','#d9ebf6',35,28,26]
  };
  if(inserts[id])for(const s of sides){
    const [color,piping,start,mid,hip]=inserts[id];
    const cut=curved([[start,-15],[mid-6,18],[mid+7,53],[hip,103]]);
    const under=curved([[55,-15],[49,19],[58,72],[44,103]]);
    flank(color,0,s,[...cut,...under.reverse()]);
    flank(piping,id==='len'?1.12:.77,s,cut);
    if(id==='ada'||id==='tess'||id==='joy')flank(piping,1.21,s,cut.slice(0,18).map(([x,y])=>[x+3.3,y]));
    if(id==='joy')for(let j=0;j<4;j++)star(s*(29.4-.88*j),59+8.3*j,3.33,'#ffe4ac');
  }
  if(id==='ice'||id==='stan'||id==='flash')for(const s of sides){
    const edge=curved([[46,-16],[37,11],[40,45],[26,99]]);
    const back=curved([[67,-14],[45,29],[53,78],[47,99]]);
    const panel=id==='ice'?'#0a215d':id==='flash'?'#6d0c21':'#121526';
    flank(panel,0,s,[...edge,...back.reverse()]);
    flank('#0a091b73',.95,s,edge);
    if(id==='ice'){
      for(let j=0;j<2;j++){
        const offset=6*j;
        const start=46+offset;
        const panel=[[start,-18],[16+offset,23],[22+offset,101]];
        flank('#091836',5.02,s,panel);
        flank(j?'#27c7e0':'#c3e6ff',3.82,s,panel);
        flank('#fafaff9a',.62,s,[[start-.93,-18],[15+offset,22],[21+offset,101]]);
      }
    }
    if(id==='flash')flank('#fab830',1.13,s,edge);
  }
  if(id==='rhea')for(const s of sides){
    const cut=curved([[19,-12],[35,11],[35,45],[23,99]]);
    const outer=curved([[29,-12],[52,15],[53,42],[36,99]]);
    flank('#211a29',0,s,[...cut,...outer.slice().reverse()]);
    flank(cream,1.18,s,cut);
    flank('#e79446',.71,s,outer);
    flank('#f8ac43',.86,s,cut.map(([x,y])=>[x+3.81,y]));
  }
  if(['zap','lex','ada','tess','reg','dino','vera','silk'].includes(id))for(const s of sides){
    const p=curved([[18,-8],[31,-2],[38,2],[40,8]]);
    flank('#0d18254a',.83,s,p);
    ctx.setLineDash([.91,.73]);flank('#ffdfcf92',.41,s,p);ctx.setLineDash([]);
  }
  if(id==='sal')for(const s of sides){
    const seam=curved([[44,-19],[49,18],[24,78],[12,102]]);
    const back=curved([[92,-19],[91,14],[88,61],[106,102]]);
    flank('#20192c',0,s,[...seam,...back.reverse()]);
    flank('#100f1c',3.48,s,seam);
    flank('#ffc866',1.14,s,seam);
    flank('#f69c37',.46,s,seam.map(([x,y])=>[x+2.3,y]));
    const sun=curved([[61,24],[44,32],[42,88],[21,102]]);
    flank('#3b2940',0,s,[...sun,[39,102]]);
  }
  if(id==='vera')for(const s of sides){
    const left=curved([[39,-11],[27,17],[22,44],[23,110]]);
    const right=curved([[73,-9],[46,18],[49,67],[69,109]]);
    flank('#14265b',0,s,[...left,...right.reverse()]);
    flank('#a9e1fd',1.26,s,left);
  }
  // Soft shadow in the seam and a row of backstitches on either side.
  for(const s of sides){
    const edge=curved([[36,-12],[32,31],[35,54],[34,98]]);
    flank('#10091045',.79,s,edge);
    ctx.setLineDash([.86,.56]);
    for(const d of [-.82,.82])flank('#fff8dc43',.29,s,edge.map(([x,y])=>[x+d,y]));
    ctx.setLineDash([]);
  }
  // The back of the garment wraps at U=0. Stamp either side of that
  // seam and reverse the cut for left-handed players. The lettering
  // is in the weave, so it follows the scapulae and folds at the belt.
  const formal=['dot','gauge','steady_eddie','treble_hunter','pat','stan'].includes(id);
  for(const s of [-1,1]){
    ctx.save();ctx.translate(s*42*PI,19.8);ctx.scale(has('left')?1:-1,1);
    const name=(p.name||id).replaceAll('"','').trim();
    const script=formal||['sal','silk','basil','reg','pearl','vera','ida','lex','flo'].includes(id);
    const fabric=formal?gold:cream,shadow='#0d1020';
    if(formal){
      // A small embroidered monogram on a waistcoat.
      ctx.translate(0,-4);
      const mark=name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
      ctx.fillStyle=fabric;ctx.strokeStyle=shadow;ctx.lineWidth=1.16;
      ctx.font='italic 900 9px Georgia,serif';ctx.textAlign='center';
      ctx.strokeText(mark,0,2.9);ctx.fillText(mark,0,2.9);
      for(const d of [-1,1]){
        path(shadow,1.74,[d*6,4],[0,6]);path(fabric,.51,[d*6,4],[0,6]);
        path(shadow,1.74,[d*6,-5],[0,-7]);path(fabric,.52,[d*6,-5],[0,-7]);
      }
    }else{
      const short=name.split(' ').at(-1);
      const first=name.slice(0,name.length-short.length).trim().toUpperCase();
      const bold=script?short:short.toUpperCase();
      ctx.textAlign='center';
      ctx.save();
      ctx.transform(1,script?-.078:0,script?.014:-.13,1,0,0);
      ctx.font=script?'italic bold 17px Georgia,serif':'900 17px Arial,sans-serif';
      const scale=Math.min(1,51/ctx.measureText(bold).width);
      ctx.scale(scale,1);
      for(const [col,y,stroke] of [[shadow,7.9,3.72],[t,7.84,1.65],[shadow,6.73,1.67],[fabric,6.63,0]]){
        ctx.lineWidth=stroke;
        if(stroke){ctx.strokeStyle=col;ctx.strokeText(bold,0,y);}
        else{ctx.fillStyle=col;ctx.fillText(bold,0,y);}
      }
      ctx.restore();
      ctx.fillStyle=cream;ctx.font='900 4.63px Arial,sans-serif';ctx.strokeStyle=shadow;ctx.lineWidth=1.52;
      ctx.strokeText(first,0,-9.33,29);ctx.fillText(first,0,-9.33,29);
      for(const x of [-8,0,8]){
        const offset=x?0:1.48;
        const flight=[[x-2.8,13+offset],[x,14.22+offset],[x+2.8,13+offset],[x,17.38+offset],[x-2.8,13+offset]];
        path(shadow,1.62,...flight);path(x?fabric:t,0,...flight);
      }
    }
    ctx.restore();
  }
  // The two short sleeves share the spare space below this shirt's hem.
  // Follow their actual unwrapped grain, including the shorter sports cuff.
  if(id==='ivy'||id==='rory'||id==='flo'){
    // The two mirrored sleeve panels sit below the hem, packed into
    // one fifth of their worn height. The cuff is bound separately.
    for(const s of sides){
      ctx.save();ctx.translate(s*.247*repeat,100.4);ctx.scale(1,.2048);
      rect(c,-31,-13,62,56);
      if(id==='ivy'){
        rect('#073d46',-30,17,60,14);
        const breaks=[-31,-26,-19,-15,-8,-2,3,11,17,21,28,32];
        for(let i=0;i<breaks.length-1;i++){
          const a=breaks[i],b=breaks[i+1],y=23.7+1.7*sin(i*4.12);
          const red=i%2?'#e43223':'#c12a1f';
          path([cream,red,'#18b5a9'][i%3],0,[a+.3,17.64],[b-.2,17.64],[b+1.6,y+.48],[a+2.15,y-1.23]);
          path([red,'#12a69d',cream,red][i%4],0,[a+1.68,y-.31],[b+.8,y+1.44],[b-.42,30],[a+.35,30]);
        }
      }else if(id==='rory'){
        ctx.beginPath();ctx.rect(-30,-13,60,28);ctx.clip();tartan();
        rect(cream,-30,13.8,60,1.2);
      }
      ctx.restore();
    }
  }else if(id==='pearl'){
    // Turn the solid satin sleeve up into a wide canary cuff. The
    // records are cut into the front panels only, clear of the pit.
    stripe('#007c76',97.42,12.58);
    stripe('#004743',105.86,1.08);
    stripe('#ffc229',106.14,3.86);
    stripe('#ffec79',106.19,.23);
  }else if(id==='ice'||id==='stan'){
    const frost=id==='ice';
    stripe(frost?'#102c88':'#121627',97.42,12.58);
    for(const s of sides){
      ctx.save();ctx.translate(s*.247*repeat,100.4);ctx.scale(1,.2048);
      if(frost){
        ctx.save();ctx.translate(0,10.9);
        for(let j=0;j<6;j++){
          ctx.rotate(PI/3);
          path('#89c2ec',1.99,[0,0],[0,12.7]);
          path('#ebfaff',.92,[0,0],[0,12.7]);
          for(const k of [5.1,8.6])path('#c8f9ff',1.25,[-3.44,k+3.2],[0,k],[3.44,k+3.2]);
        }
        ctx.restore();
      }
      const y=frost?24.35:20.71;
      rect(frost?'#133994':'#225eb4',-30,y,60,14);
      for(const h of [y+.74,y+6.76])rect('#dbeeff',-30,h,60,2.09);
      ctx.restore();
    }
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  texture.wrapS=T.RepeatWrapping;
  return texture;
}


const sat=x=>Math.max(0,Math.min(1,x));
const soft=(v,w=1)=>Math.exp(-Math.pow(v/w,2));
const tint=(c,k)=>new T.Color(c).multiplyScalar(k);
const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function sheet(part,color,rows,cols,point,flip=false,topology=null){
  const pos=[],uv=[],finish=[],index=[],paint=[];
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const [x,y,z,u=0,v=0,style=0,shade=1]=point(i/rows,j/cols,i,j);
    pos.push(x,y,z);uv.push(u,v);finish.push(u,v,style);paint.push(shade);
    if(!topology&&i&&j){
      const k=i*(cols+1)+j,a=k-cols-2,b=k-cols-1,d=k-1;
      if(flip)index.push(a,b,d,d,b,k);
      else index.push(a,d,b,b,d,k);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('finish',new T.Float32BufferAttribute(finish,3));
  g.setAttribute('shade',new T.Float32BufferAttribute(paint,1));
  g.setIndex(topology||index);g.computeVertexNormals();part(g,color);
}

// The cut of each shirt changes where the collar sits against the
// sternum. Bake the soft contact into the existing vertex colours once,
// using the three-dimensional stand, piping and leaves as sewn. The
// temporary grid is in shoulder space and never goes to the renderer.
export function collarShade(geometry,studio){
  if(!geometry?.attributes.finish)return ()=>0;
  const {position,color,finish}=geometry.attributes;
  const side=42,layer=side*side,field=new Float32Array(layer*side);
  // A cell covers 2.27 model units. Round off the penumbra over
  // three and a half cells so its edge crosses the low-poly front.
  const unit=.44,r=3.5,fall=1/(r*r);
  const distance=new Float64Array(7);
  for(let i=0;i<position.count;i++){
    const h=position.getY(i),type=finish.getZ(i);
    if(h< -21||h>31)continue;
    if(studio?type!==24.25:type<23||type>28)continue;
    const x=position.getX(i)*unit+16,y=h*unit+18,z=position.getZ(i)*unit+21;
    if(x<4||x>37||z<4||z>37)continue;
    // Seven cells span the diameter. Each row has the same
    // horizontal falloff, including rows crossing the centre.
    const start=Math.ceil(x-r),bottom=Math.ceil(y-r);
    for(let b=0;b<7;b++)distance[b]=fall*(start+b-x)*(start+b-x);
    for(let k=Math.ceil(z-r);k<=z+r;k++){
      const row=1-fall*(k-z)*(k-z);
      for(let j=bottom;j<bottom+7;j++){
        const plane=row-fall*(j-y)*(j-y);
        if(plane<=0)continue;
        const base=layer*k+side*j+start;
        for(let b=0;b<7;b++){
          const value=plane-distance[b];
          field[base+b]=Math.max(field[base+b],value);
        }
      }
    }
  }
  function shade(x,y,z){
    x=x*unit+16;y=y*unit+18;z=z*unit+21;
    const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);
    if(a<0||a>=side-1||b<0||b>=side-1||c<0||c>=side-1)return 0;
    const at=layer*c+side*b+a;
    const line=i=>blend(field[i],field[i+1],x-a);
    const slice=i=>blend(line(i),line(i+side),y-b);
    const weight=blend(slice(at),slice(at+layer),z-c);
    return weight*weight;
  }
  for(let i=0;i<position.count;i++){
    const h=position.getY(i);
    if(h< -27||h>28)continue;
    const type=finish.getZ(i),x=position.getX(i),z=position.getZ(i);
    const ground=studio?type>=20&&type<=24:type>=8&&type<=11;
    let depth=ground?(studio?.56:.67)*shade(x+1.06,h+1.64,z):0;
    if(type>=23&&type<=28){
      const chin=soft(z,16.71)*soft(h-(studio?19:22.3),9.12);
      depth+=.41*chin*ease((x+4)/13);
    }
    if(depth>0){
      const gain=Math.max(.19,1-depth);
      color.setXYZ(i,color.getX(i)*gain,color.getY(i)*gain,color.getZ(i)*(gain+.076*depth));
    }
  }
  return shade;
}

// A common shoulder-space section for the shirt, upper chest and throat.
export function neckSection(fit,female,full,h,a,front=-1){
  const side=Math.abs(a),c=cos(a),s=sin(a);
  const sternum=1.13*soft(h-14,9)*soft(side,.48);
  const cords=1.23*soft(side-.54-.026*(h-20),.212)*soft(h-27,12);
  const flare=female?1.83:full?1.24:1.57;
  const r=fit.neck+.45+cords-sternum+flare*soft(h-40,8.5)
    -2.34*sat((h-44)/11)**2+3.27*soft(h-15,6.32)-.72*soft(h-26,7);
  const out=Math.pow(sat((27-h)/17),2.59)+.012*soft(h-24,7);
  const nape=.73+2.38*soft(h-32,7);
  const tuck=3.85*soft(h-16.9,6.01)*sat(-c)**1.68;
  const x=(fit.studio?-.61:-3.68)+(fit.studio?4.93:2.66)*sat((h-20)/19)+(r+.46+front+nape*sat(-c))*c+tuck,z=(r+front)*s;
  const ao=.84+.09*cords-.46*soft(h-37,10.6)-.14*soft(side-1.42,.7);
  return [x,h,z,0,0,-2,ao,out];
}

// A bound edge goes through the cloth, rolls around the cut and returns
// underneath. All three are attached to the same points as the print.
const blend=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=sat(t);return t*t*(3-2*t);};
const sides=[-1,1];

// Drop, side vent or rib height, rib thickness and two yarn colours.
// A zero thickness gives the shirt a turned edge with short side vents.
const patterns={
  chip:[112.9,4.1,0,'#95192a','#ffd74a'],
  pearl:[111.6,5.1,0,'#084b4c','#feca2e'],
  stan:[105,12.8,1.41,'#10172c','#66a5ed'],flash:[105,9.3,1.19,'#651328','#ffcf2d']
};
export function coversBelt(id){return !!patterns[id];}

// Each sleeve starts on an actual opening in the printed panel. Redistribute
// the rectangular patch under each shoulder into nested oval rings. Reuse
// its vertices, including the perimeter, so the grain and lighting continue
// uninterrupted across the join. One pattern is shared by the cast.
function setInPattern(){
  const width=101,rows=70,points=[],faces=[],holes={},rays=[],binding={};
  const centre=55,rx=9.19,ry=11.88,n=48;
  for(let i=0;i<=rows;i++)for(let j=0;j<width;j++){
    const k=i*width+j;
    const col=j-(j<50?25:75);
    if(!i||!j||i>38&&i<=69&&col> -14&&col<=15)continue;
    const a=k-width-1,b=a+1,d=k-1;
    faces.push(a,d,b,b,d,k);
  }
  for(const side of sides){
    const mid=side===1?25:75,perimeter=[],inside=[];
    for(let i=38;i<=69;i++)for(let j=mid-14;j<=mid+15;j++){
      const k=i*width+j,x=j-mid,y=i-centre;
      if(i===38||i===69||x===-14||x===15){
        const phi=Math.atan2(x/rx,y/ry);
        perimeter.push({k,phi:phi<0?phi+2*PI:phi,r:Math.hypot(x/rx,y/ry)});
      }else inside.push(k);
    }
    perimeter.sort((a,b)=>a.phi-b.phi);
    const rings=[];
    // Carry the arm's twist gradually from the sewn edge into the upper
    // arm. The relaxed support sleeve hangs with its seam further round.
    const shift=side>0?-3:7;
    const directions=new Map();
    function point(phi,r){
      const k=inside.pop();
      const {u,v,strength,ray}=trace(side,phi,r);
      if(!directions.has(phi)){
        directions.set(phi,rays.length);
        rays.push(ray);
      }
      points[k]=[u,v,r-1,directions.get(phi),strength];
      return {k,phi};
    }
    for(const r of [1,1.024,1.047,1.077,1.12]){
      rings.push(Array.from({length:n},(_,i)=>point(2*PI*i/n,r)));
    }
    holes[side]=Array.from({length:n},(_,i)=>rings[0][(i+n+shift)%n].k);
    binding[side]=rings.slice(1).map(loop=>loop.map(vertex=>vertex.k));
    for(let j=1;j<=5;j++)rings.push(perimeter.map(({phi,r})=>point(phi,blend(1.12,r,j/6))));
    rings.push(perimeter);
    // Walk both rings in angular order. Each inner edge and each outer
    // edge has exactly one face in the strip, even at a corner.
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      for(let u=0,v=0;u<a.length||v<b.length;){
        const l=a[u%a.length].k,m=b[v%b.length].k;
        if(v===b.length||u<a.length&&(a[u+1]?.phi??2*PI)<=(b[v+1]?.phi??2*PI)){
          faces.push(l,m,a[++u%a.length].k);
        }else faces.push(l,m,b[++v%b.length].k);
      }
    }
  }
  function trace(side,phi,r){
    const h=ry*cos(phi),w=rx*sin(phi),mid=side===1?25:75;
    const wall=Math.min((h>0?14:17)/Math.abs(h),(w>0?15:14)/Math.abs(w));
    const strength=1-ease((r-1)/Math.min(.67,wall-1));
    const ray=[(centre+h)/rows,(mid+w)/(width-1),side,cos(phi),-side*sin(phi)];
    return {u:(centre+h*r)/rows,v:(mid+w*r)/(width-1),strength,ray};
  }
  return {points,faces,holes,rays,trace,binding};
}
let sleevePattern;

export function tailored(p,{part,oval,line,loop,box}){
  const {id,full,female,cloth,trim,has,fit}=p;
  if(id==='sid')fit.badge=fit.sections(-18)[2]*sin(19.48/42);
  const cutHem=patterns[id],loose=cutHem?.[2]===0;
  const jumper=id==='stan',rib=!!cutHem&&!loose;
  const hooped=id==='big_dave';
  const clock=id==='dot',knitted=id==='steady_eddie',zip=id==='pub_shark',polo=id==='nervy_nigel';
  const formal=jumper||['dot','gauge','steady_eddie','treble_hunter','pat'].includes(id);
  // The quarter zip or short button placket ends under the stand.
  // Work in the same shoulder space as the yoke, so the band moves
  // with the lean but keeps its shape when either shoulder lifts.
  const sportBand={
    riff:['#161423','#a21223','#ead5ac'],
    remy:['#121d41','#891128','#ffa796'],
  }[id];
  const matchCollar=['riff','sid','vito','rory','ice','kit','ada','rhea','flash','tess','eli','lex','raf','joy','zap','remy','stan'].includes(id);
  const upright=['remy','flash','rhea'].includes(id);
  const tie=id==='gauge'||has('bowtie')||id==='silk';
  const sparkle=id==='sal'||id==='vera';
  const contrast={
    sid:'#052463',
    nora:'#552947',vito:'#263832',rory:cream,sal:ink,nervy_nigel:'#21334c',pat:'#61152c',
    pearl:'#f7c532',alf:'#e51333',rhea:'#25212e',chip:'#ad1326',ivy:cream,nell:cream,
    joy:'#a82a1f',frank:cream,ada:'#212044',flo:'#f9fcff',vera:'#72b5e1',len:'#14523e',
    silk:'#371629',raf:'#184338',ezra:'#14225a',kit:'#5b2c77',tess:'#1d1927',
    stan:'#e7f1f8',ice:'#112567',big_dave:indigo,flash:'#4e1323'
  };
  const lapel=contrast[id]||(formal?'#f6e6cb':cloth);
  const trimTone=id==='riff'?'#ffdfa3':id==='sid'?'#efa95d':id==='big_dave'||id==='len'?cream:trim;
  const bolt=id==='flash';
  const poloNeck=!sportBand&&!formal&&!zip&&!tie&&!upright;
  // Depth runs down from shoulder height. Mick zips his jersey up
  // above that line, nearly to the bottom of its knitted stand.
  const depth=bolt?-6.12:jumper?22.1:id==='vera'?17.7:id==='sal'?22.56:clock?21.5:knitted?18:formal?23:
    zip?15:tie?1:id==='riff'?13.21:id==='sid'?6.35:id==='ice'?12.24:polo||id==='kit'||id==='dino'?13:
    id==='len'?3:id==='nora'?8:hooped?11.04:id==='brock'?6:matchCollar?7:9;
  const neckLine=11.35,vTop=bolt?10.01:upright?10.35:neckLine;
  const gap=hooped?.348:jumper?.461:id==='vera'?.439:id==='sal'?.499:zip?.395:formal?.477:tie?.18:bolt?.08:upright?.217:id==='sid'?.169:poloNeck?.195:.303;
  const bound=poloNeck&&!sparkle;
  const halfZip=id==='sid'||id==='ice';
  const pendant=has('whistle')||has('chain')||id==='kit'||id==='ice';
  const width=fit.sections(vTop)[2]*sin(gap);
  const open=h=>{
    const t=sat((h+depth)/(vTop+depth));
    const curl=bound?.042*sin(PI*t)*sin(PI*(t-.41)):0;
    return width*(t**(formal?.96:poloNeck?.89:1.11)+curl);
  };
  const aperture=h=>Math.asin(sat(open(h)/fit.sections(h)[2]));
  const yoke=a=>vTop+7.11*ease((Math.abs(a)-gap)/1.52);
  // The shirt hangs between two fixed points, the armhole and the belt
  // loops. A stiff waistcoat holds a pressed side dart. A loose polo
  // turns over at the waist. The stretch kit keeps a longer, taut front.
  const stretch=matchCollar||zip,stiff=formal||knitted;
  const zipper=zip||id==='flash'||id==='sal';
  const easeAtWaist=stiff?.57:stretch?.79:full?1.26:1.07;
  const release=stiff?3.4:stretch?6.1:9.6;
  const bias=(fit.shoulder-fit.belt)*.23+(female?1:-1);
  // Two drop tails rise to meet a shorter welt at the side seam.
  function hemAt(a){
    const [length,side]=cutHem;
    const front=cos(a),lift=soft(Math.abs(a)-1.52,id==='pearl'?.64:.48);
    return loose?-length+side*lift+1.46*front+.71*sin(4*a+.73)+.58*sin(7*a):
      -length+(jumper?1.62:6.1)*sin(a)**2+.73*sin(3*a+.34)+.7*front;
  }
  const roll=(line,r=4.6)=>soft(line-r*.61,r)-.74*soft(line+r*.48,r*.57);
  const sideEase=bolt?4.9:id==='rory'?2.41:id==='rhea'?1.39:id==='joy'?1.57:0;
  // The outer cloth hangs from the rib cage. Keep the narrowest cut
  // on a fitted waistcoat, with more room beneath a loose shirt.
  const opening=fit.sections(-23)[2]-fit.sections(-66)[2]-sideEase;
  const pocket=has('pocket');
  // The side where a palm rests against the waist during a walk-on.
  const hipSide=['len','nell','marge','pearl','alf','ivy','ida','dino'].includes(id)?-1:
    id==='nora'||id==='flo'?1:0;
  const drape=clock?0:Math.max(0,opening-(female?3.19:2.84))*(female?.64:.69);
  // Use two points on the fitted front to carry the cloth over the
  // hollow below the chest, without changing the sleeve or waist.
  const frontLine=fit.easyFront?[fit.sections(-20)[0],fit.sections(-64)[0]]:null;
  function fabric(y,a,lift=0){
    const [frontX,rearX,width]=fit.sections(y);
    const centre=(frontX-rearX)*.5,r=.5*(frontX+rearX);
    const c=cos(a),s=sin(a),u=Math.abs(a);
    const side=soft(u-1.3,.72),lower=soft(y+84,18);
    const ripples=sin(15*a+.144*y)+.52*cos(23*a+.07*y)+.27*cos(41*a+.047*y);
    const liftHem=.65+.65*sin(a*6-.3)+.48*cos(13*a)+.52*sin(a*18-.6);
    const wrinkles=(.08+.36*side+.41*lower)*ripples*.61;
    const tuck=clock?soft(y+95,11.62)*(.65+.51*liftHem)+1.8*soft(y+104,8.1):
      soft(y+95,3.62)*(1.78+liftHem)-1.65*soft(y+99,1.65);
    const strain=y+36-23*(u-.89)+1.78*sin(3*a);
    const underarm=soft(u-.97,.52)*soft(y+31,27)*(1.28*soft(strain+4,4.77)-1.34*soft(strain,2.51)
      +.99*soft(strain-10+6*cos(a*2),6.52)-.81*soft(strain-6+6*cos(a*2),3.51));
    const dart=.59*soft(u-.32,.21)*soft(y+16,12)-.27*soft(u,.16);
    const contour=fit.chestFall(a,y);
    const yoke=y+43-32*(u-.92)+2.11*s;
    const hang=soft(u-.92,.48)*soft(y+47,23)*roll(yoke,5.72);
    // Long, uneven folds turn in at the two front belt loops. Their
    // slopes flatten across the button stand and steepen at the flanks.
    const press=(u-.59)*fit.belt+.163*(y+78)+2.1*s;
    const dartLine=soft(y+77,21)*soft(u-.72,.67)*roll(press,4.91);
    const diagonal=y+74-bias-17*s-9.1*sin(2*a-1.07);
    const rake=soft(a+.13,.86)*roll(diagonal,5.41);
    const fold=y+85-release*.44-4.47*sin(3*a+.46)-bias*cos(4*a);
    const stack=(.63-.09*side)*roll(fold,5.67)+.51*side*roll(fold-9.3+6.18*s,4.78);
    const easeOut=soft(y+85,11)*(1-.63*soft(u,.23));
    const flank=soft(u-1.47,.66);
    const waist=(1-.52*flank)*(1.61*stack+1.34*dartLine+1.72*rake)+1.32*easeOut;
    const eased=stiff?.64:stretch?.86:1;
    // The tape and teeth form a stiff strip. Ease gathers into each
    // side of that strip rather than bending the zip through a crease.
    const tape=zipper?soft(a,.31)*ease((-y-19)/21):0;
    const grain=(1-.52*flank)*wrinkles;
    const rumple=hooped?grain+.06*underarm+.28*hang:
      easeAtWaist*waist+eased*(grain+.68*underarm+1.21*hang)+.77*tuck;
    let bump=lift+(1-.97*tape)*rumple+dart+contour;
    if(id==='riff'){
      // Keep the grip on the dial and let the panel below it hang
      // straight to the belt. Catch it in the loop under the cuff.
      const drop=ease((-y-14)/54)*ease((y+95)/27);
      const chest=soft(y+11.95,10.32)*soft(a,1.06);
      const loop=soft(a+1.55,.35)*ease((-y-69)/16);
      bump+=drop*((c>0?11.9:5.8)*c*c+5*s*s-6.7*loop)-2.53*chest;
    }
    if(frontLine&&y< -13&&y> -85&&u<1.51){
      const panel=ease((1.51-u)/.62)*ease((-y-13)/18)*ease((y+85)/17);
      const pitch=blend(frontLine[0],frontLine[1],(-y-20)/44);
      const drop=ease((y+69)/19)*ease((1.17-u)/.64);
      const bridge=drop*(pitch-frontX-.91*(contour+dart)+1.29*soft(y+28,19));
      // A shallow fold falls from each collar point.
      // The two sides tilt differently into the raised arm and belt.
      const run=48*(u-.48)+.24*(y+34)+2.1*s+.002*(y+47)**2;
      const fall=soft(y+38,24)*soft(u-.51,.49)*roll(run,5.18);
      const pleat=soft(y+48,23)*soft(u-.78,.54)*roll(run-12-4.7*s,5.98);
      // A soft bias rises from the far hip towards the throwing arm.
      // Only one side catches in the belt, below the supporting hand.
      const biasCut=y+49.8-23*a+3.5*cos(3*a-.6);
      const gather=soft(a-.32,.68)*roll(biasCut,7.12);
      const kick=soft(a+.49,.48)*roll(y+58+15*s-4.9*cos(3*a-.4),7.71);
      // The longer folds take over from the short underarm creases.
      const shortFolds=eased*(.61*underarm+1.14*hang)+.71*easeAtWaist*waist;
      const draped=(stretch?1:1.17)*(1.31*fall+.87*pleat+1.18*gather+1.11*kick);
      bump+=panel*(bridge+draped-shortFolds);
    }
    // The tape pulls the cut into a raised lip. Let the strain
    // disperse in two short folds below the inside collar corner.
    if(y>-41&&u<1.43){
      const spread=u*(width+fit.shoulder*.07);
      const throat=soft(y+depth+3.72,14.21)*soft(spread-4.3,5.26);
      const relief=(formal?.54:zipper?.86:.74)*throat;
      const pull=y+depth+6.48-spread*(.81+.12*s)+.037*spread*spread;
      const draw=roll(pull,3.92)+.69*roll(pull+7.51-1.7*s,4.91);
      const cord=soft(u-Math.asin(sat(open(y)/width))-.13,.16)*soft(y-3,10.21);
      bump+=relief*draw*(1-.91*soft(spread,1.5))+.51*cord;
      // Ease the yoke into its seam, letting the fold shallow under the arm.
      if(!formal&&u>.27){
        const peak=y-11.73+.021*(42*u-17)**2;
        const seam=ease((u-.27)/.28)*ease((1.43-u)/.36);
        bump+=seam*((bolt?.85:.56)*soft(peak-2.17,3.21)-.54*soft(peak,1.21)+.41*soft(peak+2.83,2.79));
      }
    }
    if(!formal&&!hooped&&y< -7&&y> -90){
      // Long tension folds start below the armhole and release over
      // the ribs. A narrow counterfold tucks into the side seam.
      const load=ease((-y-7)/17)*ease((y+90)/27);
      // A raised sleeve pulls the bias up towards the arm. On the
      // relaxed side the same fold falls away towards the hip seam.
      const front=ease((u-.117)/.49)*ease((1.72-u)/.63);
      const lead=a>0;
      const line=lead?y+57.3-29.63*u+2.64*sin(3.21*a+.47):
        y+22.68+21.71*u+3.67*sin(2.83*u+.61);
      const crease=roll(line,6.76)+.71*roll(line+11.86-3.1*s,5.69);
      const rib=soft(u-.95,.41)*roll(line-8.14+2.91*s,4.69);
      const outer=soft(u-1.48,.45)*soft(y+54,26);
      const fall=roll(46*(u-1.28)+.17*(y+51)+3.21*s,5.52);
      const scale=fit.heavy?.88:stretch?.94:1.04;
      const rest=pocket?.78:hipSide<0&&!lead?.84:1;
      // The armhole is already gathered. Fade the lower fold into
      // the chest before it meets that seam, especially on loose cuts.
      const shoulder=lead?1-.74*soft(u-.84,.42)*soft(y+28,14.6):1;
      bump+=scale*load*(rest*front*shoulder*(1.98*crease+.84*rib)+1.26*outer*fall);
    }
    if(u>.21&&y< -16&&y> -94){
      // The tape keeps the centre straight while a shallow diagonal
      // turn travels from the raised side to the opposite waist dart.
      const span=ease((u-.21)/.39)*ease((1.76-u)/.58);
      const weight=ease((-y-16)/18)*ease((y+77)/17);
      const arm=y+48-(a>0?34:13)*(u-.61)-3.4*s;
      const crest=soft(u-.93,.47)*roll(arm,6.93);
      const drapeLine=soft(y+52,18)*soft(u-.72,.66);
      const foldLine=y+64-12.8*sin(2*a+.43)-5.1*cos(3*a);
      const turn=soft(a+.4,.78)*roll(foldLine,7.49);
      const bend=soft(a-.86,.5)*roll(y+69-21*(u-.81),7.46);
      const pull=frontLine?.07:stiff?.47:fit.heavy?.62:stretch?.83:.97;
      const relief=weight*span*((female?1.41:.83)*drapeLine+pull*(1.68*crest+1.83*turn+1.13*bend));
      const seam=soft(u-1.42,.78)*ease((u-.41)/.54);
      const sideCut=drape*seam*ease((-y-21)/39)*ease((y+94)/24);
      // Leave the cloth smooth where an open palm comes to rest.
      const hand=hipSide?ease((a*hipSide-.08)/.36)*ease((-y-33)/18):0;
      const flat=pocket?ease((-y-41)/16):1;
      bump+=(1-hand)*flat*(sideCut+relief);
    }
    if(sideEase){
      // Carry the ribs down into a panel that skims the flank. Leave
      // the tape, throwing shoulder, and supporting hand clear.
      const panel=ease((u-.48)/.74)*soft(u-1.51,.77);
      const easeOut=soft(y+59,23.1);
      const seam=roll(y+76.1-13.4*sin(a+.39),6.17);
      bump+=sideEase*panel*easeOut*(1+.243*seam);
      const plane=soft(y+61,21)*soft(u-.463,.47);
      const ribs=(.61*soft(y+48,22)+.91*soft(y+72,14))*soft(u-.76,.46);
      bump+=(.41*sideEase*plane+.73*ribs)*(1-.81*tape);
      bump-=(.63*hang+.84*rake)*plane;
    }else if(id==='brock'||id==='eli'){
      // The free hand settles against this pleat over the hip bone.
      const pleat=id==='brock'?2.79*soft(a+.738,.34):.83*soft(a+.821,.34);
      bump-=pleat*soft(y+80,11.31);
    }
    if(hooped){
      // One end of the jersey catches in the belt. The other side
      // blouses out over the hip, pulled up under the raised arm.
      const catchFold=y+79-13.8*sin(1.91*a+.38)-1.83*sin(4*a-.34);
      const overlap=roll(catchFold,5.28)+.62*roll(catchFold-10.29+2.93*c,5.47);
      const sideSeam=soft(u-1.39,.62);
      const sweep=soft(a-.17,1.17)*(1-.71*sideSeam);
      // Pull the side seams toward the belt loops. His spare hand
      // settles over the left one and his wrist crosses the right.
      const rest=4.96*soft(y+76.1,13.7)*soft(a+.66,.37);
      const gather=2.32*soft(y+80.1,12.7)*soft(a-1.46,.55);
      const hip=soft(y+86.1-2.14*sin(4*a),7.62);
      const crease=roll(y+84.1-6.26*sin(2*a-1.68),4.39);
      const drop=1.36*soft(a+.94,.42)*crease+.83*soft(u-1.97,.68)*dartLine;
      const lap=2.39*hip+.71*soft(y+88,18)*ripples;
      const tucked=ease((-y-89.3-2.29*s*s)/7.14);
      const belly=1.06*soft(y+68,19)*soft(a,.61);
      bump+=2.83*sweep*overlap+lap+belly+drop-rest-gather;
      bump=blend(bump,lift-2.94,tucked);
      return [centre+(r+bump)*c,y,(width+bump)*s];
    }
    if(cutHem){
      const spring=soft(u-.81,.58)*soft(y+66,26);
      const tuck=roll(y+65-21*s+13*cos(2*a+.71),5.88);
      const ridge=soft(u-1.37,.44)*soft(y+46,29)*roll(y+58+14*c+6*sin(3*a),6.1);
      const waist=soft(y+68,25);
      const bowling=id==='pearl';
      const spread=bowling?-.81:loose?1.39:jumper?1.47:-.83;
      const narrow=spread*waist*(.49+.51*s*s);
      bump+=narrow+(1-.94*tape)*((bowling?.87:loose?1.74:1.24)*spring*tuck+1.17*ridge);
      const rip=.67*sin(10*a-.013*y)+.33*sin(19*a+.033*y);
      if(loose){
        // Let the shirt hang from the ribs, above the trouser pleat.
        // The upper belly holds the front clear of the hips on the way down.
        const drop=ease((-y-(bowling?75:62))/(bowling?21:31));
        const end=ease((-y-93)/24);
        const rest=id==='chip'?2.33:1.29;
        // Drape the check into the apron tapes. The hand rests at the
        // two darts so the cloth needs to tuck into the waist here.
        const cinch=id==='chip'?4.03*soft(y+78.3,12.1)*soft(u-.702,.495):0;
        if(id==='chip'){
          // The double cloth bridges the small folds of the shirt.
          // Release it at the hip where the free hand comes to rest.
          const bib=ease((1.53-u)/.57)*ease((-y-21)/18)*ease((y+83)/21);
          const pull=1.61*soft(y+56.21,15.7)*soft(a-.712,.472);
          bump=blend(bump,lift+.48*rip-.54-pull,bib*.87);
        }
        bump-=cinch;
        const held=soft(y+92+7.4*sin(a*2+.23),16);
        const press=roll(y+91+11.9*sin(a*2+.23)+2.29*sin(a*3),5.71);
        const pull=roll(y+86-17.31*sin(a)+11.52*cos(a*2-.16),6.4);
        const fall=(bowling?.33:id==='chip'?.83:.57)*held*(1.81*press+1.23*pull);
        const load=lift+.97*rip+.66*sin(6*a+.51)+.73*sin(a*4-.31)+fall-cinch;
        const depth=fit.beltDepth+2.04+load+.62*end+rest*c*c*Math.max(0,c);
        const wide=fit.belt+2.4+load+.81*end+rest*.46;
        return [blend(centre+(r+bump)*c,fit.beltX+depth*c,drop),y,blend((width+bump)*s,wide*s,drop)];
      }
      const lap=y-hemAt(a)-cutHem[1],gather=ease((11-lap)/13);
      const turn=(jumper?2.32:1.61)*soft(lap-2.1,4.26)-1.12*soft(lap-7.5,2.08);
      bump=blend(bump,lift+turn*(1-.83*tape)+.39*rip,gather);
    }
    const belt=clock||cutHem?0:4.13*ease((-y-91.41+tape*9.44)/(5.67+tape*9.44))*soft(a,.36);
    return [centre+(r+bump)*c-belt,y,(width+bump)*s];
  }
  function at(h,z,d=0){
    const radius=fit.sections(h)[2];
    const a=Math.asin(Math.max(-.996,Math.min(.996,z/radius)));
    const [x,,out]=fabric(h,a);
    const delta=(z-out)/(radius*cos(a));
    return [Math.abs(delta)<.0004?x+d:fabric(h,a+delta)[0]+d,h,z];
  }
  const hem=a=>cutHem?hemAt(a)+(loose?0:cutHem[1]-2):
    clock?-92.2+9.8*soft(a,.21)-8.63*soft(Math.abs(a)-.468,.36)-3.7*soft(Math.abs(a)-2.62,.66):-96.9;
  // Run the panels from one lip of the V to the other via the back.
  // The two ends meet along the button stand, never down the spine.
  const cols=100;
  const pattern=sleevePattern??=setInPattern();
  const mark=(u,v)=>{
    const h=blend(-96.9,neckLine,u)+(vTop-neckLine)*ease((u-.61)/.39);
    const a0=aperture(h),theta=blend(a0,2*PI-a0,v);
    const a=theta>PI?theta-2*PI:theta;
    const y=h+(hem(a)+96.9)*(1-ease(u/.45))+(yoke(a)-vTop)*ease((u-.68)/.32);
    return {h,a0,theta,a,y};
  };
  // Cut the shoulder to a slightly forward-pitched oval. The outer
  // rows take up the difference between the flat pattern and the
  // player's individual shoulder width, chest and back.
  const openingOffset=([u,v,s,arc,front])=>{
    const {y,a}=mark(u,v),[x,,z]=fabric(y,a);
    const w=fit.sleeve;
    const high=12.13-.61*front+.52*front*front+
      ease((arc+.32)/1.16)*(.88+6.35*(w-.85));
    const sx=-.53-2.46*arc+(19.23+.94*arc)*w*front;
    const sy=high-(1-arc)*(17.86+5.19*(w-.85))-.54*front;
    const pit=ease((-arc-.06)/.86);
    const gather=(fit.heavy?.094:.053)*pit;
    const sz=s*fit.shoulder*(.865+.027*arc*arc+.017*arc-.012*front+gather);
    return [sx-x,sy-y,sz-z];
  };
  const offsets=pattern.rays.map(openingOffset);
  let patternUV;
  const joinFront=(g,color)=>{
    // Keep separate print coordinates at the wrap, but share the
    // normal below the opening so the key light crosses it cleanly.
    const {position,normal}=g.attributes;
    const a=new T.Vector3(),b=new T.Vector3();
    for(let i=0;i<position.count;i+=cols+1){
      const end=i+cols;
      if(position.getZ(i)!==position.getZ(end))break;
      a.fromBufferAttribute(normal,i).add(b.fromBufferAttribute(normal,end)).normalize();
      normal.setXYZ(i,a.x,a.y,a.z);normal.setXYZ(end,a.x,a.y,a.z);
    }
    if(jumper)patternUV=g.attributes.uv;
    const start=part(g,color);
    fit.armholes={start,points:pattern.points};
    for(const side of sides)fit.armholes[side]=pattern.holes[side].map(k=>k+start);
    return start;
  };
  // The stripes sag over the belly, then climb towards the lifted glass.
  const hoops=(y,a)=>{
    const chest=1.38*sin(3*a+.3)+.56*sin(6*a+.39);
    const sag=6.21*soft(a+.14,1.23)-2.21*soft(Math.abs(a)-1.29,.51);
    return y+chest+sag*ease((-y+21)/52)+3.69*sin(2*a+.28)*soft(y+61,29);
  };
  sheet(joinFront,'#ffffff',70,cols,(u,v,i,j)=>{
    const oval=pattern.points[i*(cols+1)+j];
    if(oval){u=oval[0];v=oval[1];}
    // Move only the upper rows when the neckline changes. The fit
    // of the waist and its clearance at the pickup remain unchanged.
    const {h,a0,theta,a,y}=mark(u,v);
    const ao=.97+.078*cos(a*4+y*.056)-.27*soft(Math.abs(a)-1.19,.36)*soft(y+26,23)
      -.25*soft(y-6,14)-.23*soft(y+100,3)+.043*cos(21*a+y*.06);
    const angle=Math.abs(a),facing=angle-a0;
    const edge=soft(facing-.06,.083)*ease((y+depth+4)/5);
    const arc=.41+1.36*ease((angle-gap)/1.13);
    const shadow=soft(angle-.51,.42)*soft(y-6.37,8.2);
    const weltShade=(upright?.29:.23)*soft(y-yoke(a),2.27)*(.54+.46*soft(angle-.37,1.19));
    const curl=soft(y-1.41-4.74*arc,4.74)*soft(angle-.71,.44);
    const seamShade=zipper?.25*soft(angle,.125)*ease((-y-depth+1)/11.5):0;
    const sample=hooped?hoops(y,a):loose?blend(y,h,ease((-y-57)/31)):y;
    const shade=cutHem?.18*soft(y-hem(a),3.7):0;
    const trap=soft(angle-1.18,.39)*soft(y+11,23);
    const underarm=soft(angle-1.32,.51)*soft(y+33,15);
    const turn=oval?oval[2]:1;
    const press=.21*soft(turn,.031)-.12*soft(turn-.06,.028);
    const seam=1.-.13*trap-.22*underarm-press;
    // Let the printed rows follow the folds. Keep checks aligned
    // at a pocket and leave the hooped cut on its own grain.
    const tug=(stiff?.42:.76)*soft(y+47,32)*soft(angle-.84,.73);
    const fall=4.38*sin(a+.22)-3.44*sin(3.1*a-.82);
    const weight=soft(y+65,24)*1.81*sin(5*a+.31);
    const slope=pocket?0:tug*(fall+weight)*ease((angle-.21)/.46)*ease((2.46-angle)/.46);
    const pt=fabric(y,a);
    if(oval){
      const [dx,dy,dz]=offsets[oval[3]],k=oval[4];
      pt[0]+=k*dx;pt[1]+=k*dy;pt[2]+=k*dz;
      if(jumper){
        // Raise the vest binding out of the shoulder panel itself.
        // The pale stitch follows the same rings as the white sleeve.
        const [,,s,arc,front]=pattern.rays[oval[3]];
        const rib=.66*soft(oval[2]-.065,.043)*ease(oval[2]/.036);
        pt[0]+=rib*front*.79;pt[1]+=rib*arc*.76;pt[2]+=rib*s*.86;
      }
    }
    return [...pt,.5+theta/(2*PI),(110+sample+(hooped?0:slope))/128,knitted?11:sparkle?9:8,Math.max(.19,seam*(ao-.19*edge-.132*shadow-shade-weltShade-.147*curl-seamShade))];
  },false,pattern.faces);
  // Trace in the flat pattern so the soft shadow stays on the cloth.
  // The atlas also feeds the sleeves. Keep these marks in the centre.
  const ctx=p.print?.image?.getContext?.('2d');
  const shadeBelow=(draw,intensity=1,breadth=1)=>{
    if(!ctx)return;
    ctx.save();
    ctx.beginPath();ctx.rect(-36.5,-18,73,123);ctx.clip();
    ctx.beginPath();
    for(let i=0;i<=32;i++){
      const [h,a]=draw(i/32);
      const y=hooped?hoops(h,a):h;
      ctx.lineTo(a*42,-y+.69*breadth);
    }
    ctx.globalCompositeOperation='multiply';
    ctx.strokeStyle='#110b22';
    for(const [w,b] of [[8,.056],[4.9,.086],[2.7,.166],[1.42,.1]]){
      ctx.globalAlpha=b*intensity;
      ctx.lineWidth=w*breadth;
      ctx.stroke();
    }
    ctx.restore();
  };
  const tube=(color,r,n,fn)=>line(color,r,...steps(n,t=>fn(t).slice(0,3)));
  if(cutHem){
    const [,span,thickness,ground,accent]=cutHem;
    // Woven turned edge for the shirts. The sweater and track tops gather
    // into a separate strip of close, elasticated rib below the loose cloth.
    function brim(u,v,off=0){
      const angle=(v-.5)*2*PI,h=hemAt(angle);
      if(loose){
        const turn=.31+.32*sin(u*PI)-1.09*soft(u,.092);
        return [...fabric(h+u*3.21,angle,turn+off),v*272,u,27,.71+.27*u];
      }
      const y=h+u*span,c=cos(angle),s=sin(angle);
      const r=fit.beltDepth+.33+thickness*.39,side=fit.belt+.41+.39*thickness;
      const load=off+.54*sin(PI*u)+.24*(1-u)+.19*sin(13*angle-.28);
      const [x,,z]=fabric(y,angle,off);
      const edge=ease((u-.66)/.34);
      const amount=.87+.19*sin(PI*u)-.32*soft(u-.984,.11);
      const lift=(.14+.54*sin(u*PI))*edge;
      return [blend(fit.beltX+(r+load)*c,x+(lift+.63)*c,edge),y,
        blend((side+load)*s,z+(lift+.63)*s,edge),v*263,u,28,amount];
    }
    sheet(part,ground,loose?5:11,92,(u,v)=>brim(u,v));
    const stripes=loose?[[.49,.69,accent]]:jumper?[[.145,.27,cream],[.39,.61,accent]]:[[.41,.56,accent]];
    for(const [a,b,colour] of stripes)sheet(part,colour,2,92,(u,v)=>brim(blend(a,b,u),v,.23));
    sheet(part,tint(ground,.61),2,92,(u,v)=>{
      const [x,h,z]=brim(0,v);
      const k=loose?.118:.11;
      return [blend(x,fit.beltX,u*k),h+u*.37,z*(1-u*k),0,0,0,.57-.31*u];
    },true);
  }
  if(id==='chip'){
    // A striped café apron, hanging from a pair of herringbone tapes.
    // Roll the lower corners and catch the sides in the waistband.
    const navy='#102448',paper='#fff1d8',grain='#354e72';
    fit.apron=true;
    const width=u=>.363+.719*ease((.978-u)/.486);
    const skirt=(u,v,d=0)=>{
      const a=(2*v-1)*width(u);
      const y=blend(-137.4+12.6*Math.abs(2*v-1)**4,-26.74-1.78*sin(v*PI),u);
      const pleat=1.36*cos(16*a+.044*y)+.64*cos(29*a-.031*y);
      const tuck=soft(y+77,7.9),hang=ease((-y-78)/37);
      const line=soft(y+71.16,17.71)*soft(a-.28,.386);
      const lift=1.54+.47*sin(v*PI)+(.09+.71*hang)*pleat-.22*tuck+1.47*hang+1.58*line+d;
      return [...fabric(y,a,lift),u*109,v*71,26,.96+.069*pleat-.17*tuck-.23*soft(u,.041)];
    };
    sheet(part,navy,47,48,(u,v)=>skirt(u,v));
    for(const e of [0,1]){
      tube(paper,.67,38,t=>skirt(t,e,.18));
      tube(paper,.61,37,t=>skirt(e,t,.18));
      const loop=(u,v,d=0)=>{
        const y=-31.2+41.86*u+v*.41;
        const a=(e?1:-1)*(.222+.163*u+.132*(v-.5));
        return [...fabric(y,a,1.32+.51*sin(v*PI)+d-2.79*ease((u-.61)/.39)),u*41,v,27,.91+.11*sin(v*PI)];
      };
      sheet(part,navy,18,6,(u,v)=>loop(u,v),e===0);
      for(const w of [0,1])tube(paper,.38,18,t=>loop(t,w,.29));
    }
    // The stripes hang straight from the bib. Trim each one to
    // the curved side instead of fanning them out into the waist.
    for(let k=1;k<16;k++){
      const band=(k-8)*.135;
      let edge=1;
      if(Math.abs(band)+.01>width(1)){
        let lo=0,hi=1;
        for(let j=0;j<10;j++){
          const mid=(lo+hi)*.5;
          if(width(mid)>Math.abs(band)+.01)lo=mid;
          else hi=mid;
        }
        edge=lo;
      }
      sheet(part,k%2?grain:'#3a5376',34,2,(u,v)=>{
        const h=u*edge;
        return skirt(h,.5+.5*(band+.009*v)/width(h),.26);
      });
    }
    for(const e of [.072,.11])tube(paper,e<.08?.57:1.27,39,t=>skirt(e,t,.46));
    // Keep the pocket rectangular above the free hand. Its
    // double welt and fish follow the curve of the full front.
    const pocket=(u,v,d=0)=>{
      const h=.669+.214*u;
      const edge=.381;
      return skirt(h,.5+edge*(v-.5)/width(h),d+1.14+.43*sin(v*PI));
    };
    sheet(part,navy,18,17,(u,v)=>pocket(u,v));
    for(const e of [0,1])tube('#577697',.39,15,t=>pocket(t,e));
    for(const e of [.89,1])tube(paper,.74,14,t=>pocket(e,t,.44));
    // A white fish sewn through the pocket with a little brass eye.
    const fish=(u,v,d=0)=>{
      const height=.229*sin(PI*v)**.79;
      return pocket(.456+height*(2*u-1),.318+.432*v,d+.41+.32*sin(Math.PI*u));
    };
    sheet(part,paper,6,16,(u,v)=>fish(u,v));
    sheet(part,paper,5,7,(u,v)=>pocket(.444+.194*(2*u-1)*v,.37-.229*v,.73),true);
    const [x,y,z]=fish(.66,.763,.61);
    oval(navy,x,y,z,.69,.92,.93);
    for(const s of [-1,1]){
      // The apron is tied just behind the waist, above the drop tail.
      const tape=(u,v,d=0)=>{
        const a=s*blend(1.018,PI,v),y=-82+7.94*u+5.66*v+.86*sin(a);
        return [...fabric(y,a,1.13+.61*sin(PI*u)+d),v*112,u,27,.86+.14*sin(PI*u)];
      };
      sheet(part,navy,5,31,(u,v)=>tape(u,v),s<0);
      for(const e of [0,1])tube(grain,.41,31,t=>tape(e,t,.18));
      const bow=(u,v)=>{
        const a=s*(PI-(.115*v+.273*u+.013));
        const h=-72-(s>0?20:16)*u-(1.61+1.17*s)*v;
        return [...fabric(h,a,1.69+.47*sin(PI*v)+1.78*u),u*24,v,27,.89+.14*sin(PI*v)];
      };
      sheet(part,navy,14,4,bow,s<0);
      tube(grain,.39,14,t=>bow(t,.97));
    }
    oval(navy,...fabric(-72.4,PI,2.31),3.9,5.26,5.41);
    for(const e of [.153,.847]){
      const [x,y,z]=skirt(.965,e,1.03);
      oval(gold,x,y,z,1.34,1.64,1.64);
    }
  }
  // One continuous underlayer from the sternum past the collarbones to
  // the moving neck. Draw the top edge back inside the head's own nape.
  const chest=(h,a)=>{
    // The shoulders rotate with the arm while the throat stays fixed
    // to the sternum. Leave room under the sleeve caps at full reach.
    // Tuck the hidden side under the pressure fold. Leave the V
    // and the back of the neck in their original positions.
    const lining=fit.heavy?9.3*ease((a-.412)/.38)*ease((1.82-a)/.52)*ease((12-h)/12):0;
    const insetSide=14.63*ease((Math.abs(a)-.389)/.622)*(1-ease((h-10.8)/6.17))+lining;
    // The lining must stay inside a deep V through the full breath
    // and shoulder turn, including the row below the slider.
    const lower=ease((-h-7)/12)*ease((-h-depth+6)/6);
    const turnIn=(bound||sportBand||upright||id==='vera')?1-ease((h-6.1)/11):0;
    const chestEase=id==='sal'?3.14*ease((1.62-h)/9.8):id==='ezra'?.87*soft(h+8.94,4.9):0;
    const [x,,z]=fabric(h,a,(formal||zip?-2.11:-1.27)-insetSide-2.18*lower-turnIn*1.39-chestEase);
    const inset=.92-.31*ease((h-17.6)/4);
    const [nx,,nz,,,,shade]=neckSection(fit,female,full,h,a,-inset);
    const turn=ease((h-7.96)/13.26);
    const V=Math.abs(z)-open(h);
    // Shade the hollow between the collarbones and feather the
    // shadow up into the moving neck, above the collar stand.
    const front=sat(cos(a));
    const cords=soft(Math.abs(z)-3.31-.282*h,2.84)*soft(h-13.3,9.19);
    const hollow=soft(h-6.78,4.46)*soft(z,3.45);
    const clavicle=soft(h-1.68-.38*Math.abs(z),2.61)*soft(Math.abs(z)-6.91,4.98);
    const form=(1.1*cords-1.19*hollow+.86*clavicle)*front;
    const shadow=.081*front*soft(h-11,8.61)*(1-ease((h-14)/5.21));
    const overlap=.19*soft(V+.19,2.43)+.16*soft(V+.23,4.28);
    const warmth=.18*soft(h-13.41,7.31)*soft(z,6.62);
    const ao=.597+.047*cords-.127*hollow+.091*clavicle-.59*overlap-.36*warmth;
    const lip=turnIn*front*soft(V+.68,2.19);
    const value=Math.max(.142,blend(ao,shade*.698,turn)*(1-shadow)*(1-.44*lip));
    return [blend(x+form,nx,turn),h,blend(z,nz,turn),0,0,-2,value];
  };
  p.throat=(u,v)=>chest(blend(formal||zip?-4:-depth-2.6,26.54,u),(2*v-1)*PI);

  if(hooped){
    // A few short curls, rooted in the exposed V below the collarbone.
    for(let i=0;i<76;i++){
      const t=(i*.34241)%1,side=sin(6.23+2.41*i);
      const h=-9.61+11.54*t*t;
      const a=aperture(h+2.41)*.91*side;
      sheet(part,i%3?'#663b20':'#814b26',4,1,(u,v)=>{
        const y=h+u*(2.09+.98*sin(68.51*i));
        const lift=u*side*(.009+.019*t)+.008*sin(u*4.61+i);
        const [x,,z]=chest(y,a+lift+.00386*(2*v-1)*Math.sqrt(sin(u*PI)));
        return [x+.21+.5*sin(u*PI),y,z];
      });
    }
  }

  // Each pair gives point height and a multiple of the neck radius.
  // Round club points echo the checks and spots. A long camp collar
  // opens over the shoulders. Match points stay clear of the placket.
  const club={
    nell:[1.24,.72],ivy:[.88,.76],flo:[1.56,.68],
    ida:[-.79,.81],pat:[1.41,.91],steady_eddie:[.18,.84]
  }[id];
  const camp={
    big_dave:[-6.11,1.49],dino:[-7.91,1.56],sal:[-12.92,1.83],alf:[-4.31,1.37],basil:[-3.24,1.24],pearl:[-4.63,1.39],
    vera:[-3.43,1.34],marge:[-4.72,1.38],kit:[-3.26,1.36]
  }[id];
  const sport=(matchCollar&&!camp)||zip;
  // Both halves use the same neck opening. The first row of the stand
  // and the last row of the shirt share their coordinates, including
  // the two endpoints where the piping on the V turns up the neck.
  const frontRise=id==='sid'?-3.1:bolt?-.61:id==='rhea'?-1.38:id==='rory'?-3.21:id==='ice'?-.96:id==='remy'?-1.77:camp?-1.22:club?-1.48:poloNeck?-1.37:0;
  const rise=a=>21.62+frontRise*soft(Math.abs(a)-gap,club?.22:.69)+
    3.66*ease((Math.abs(a)-gap)/1.48)+1.36*(1-cos(a))
    -(formal||tie?1.01*soft(Math.abs(a)-gap,.124):id==='sid'?1.62*soft(a-1.12,.53):0);
  const grain=a=>{
    const near=Math.abs(a)-gap;
    const pitch=formal?-.19:tie?-.11:camp?.16:bolt?.129:upright?.168:poloNeck?.364:.034;
    return a+Math.sign(a)*(pitch*(1-ease(near/1.48))+(formal||tie?.058*soft(near,.11):0));
  };
  const angleAt=v=>{
    const a=blend(gap,2*PI-gap,v);
    return a>PI?a-2*PI:a;
  };
  function stand(a,u,d=0){
    const base=yoke(a),top=rise(a);
    // Leave a finger of ease around the back of the turning neck.
    // On the front the two ends of the band sit close to the shirt.
    const easeBack=ease((Math.abs(a)-.612)/1.06);
    const rim=1.07+1.28*easeBack+(id==='sid'?1.17*soft(a-1.22,.44):0);
    const [x,,z]=fabric(base,a),[tx,,tz]=neckSection(fit,female,full,top,grain(a),rim);
    const throat=soft(Math.abs(a)-gap,.49);
    const rollOut=sin(u*PI);
    const softRib=(.56+.41*throat)*rollOut+.41*u*throat-.096*sin(3*u*PI);
    const bow=(upright?softRib*1.47:(poloNeck?.67:.23)*rollOut)+d;
    const t=u+u*(1-u)*.53*ease((Math.abs(a)-gap)/1.48);
    const roll=(upright?.21:camp?.84:0)*rollOut*soft(Math.abs(a)-gap,.32);
    return [blend(x,tx,t)+bow*cos(a),blend(base,top,u),blend(z,tz,t)+bow*sin(a)+Math.sign(a)*roll];
  }
  const band=(u,v,d=0)=>stand(angleAt(v),u,d);
  if(sportBand){
    const [face,inside,piping]=sportBand;
    const button=id==='remy';
    const tape=button?tint(face,1.46):inside;
    const foot=button?3.41:2.18;
    const neck=fit.neck,throat=neck*(button?.313:.324);
    const centre=u=>Math.asin(throat*u**(button?1.96:3.04)/fit.sections(blend(-depth,vTop,u))[2]);
    const start=centre(1),tapeWidth=1.97/(fit.sections(vTop)[2]*(2*PI-2*start));
    const angle=v=>{const a=blend(start,2*PI-start,v);return a>PI?a-2*PI:a;};
    // Ease the broad shoulder seam into a shorter inner curve. The
    // front corners drop and turn away from the hollow of the throat.
    const knit=(u,v,d=0)=>{
      const a=angle(v),dist=Math.abs(a)-start;
      const side=ease(dist/1.76),sway=1-ease(dist/1.31);
      const bottom=yoke(a),seat=bottom-.43*ease(dist/.29);
      const top=(button?21.42:19.84)+4.72*side+.73*(1-cos(a))-1.47*soft(dist,.254);
      const end=a+Math.sign(a)*((button?.435:.479)-start)*sway;
      const [x,,z]=fabric(bottom,a,.29),[tx,,tz]=neckSection(fit,female,full,top,end,2.71);
      const t=u+u*(1-u)*(.77*side-.18*sway);
      const curl=.79*sin(PI*u)-.24*sin(3*PI*u)+.53*soft(u-.94,.113);
      const facing=soft(dist-.19,.21)*sin(PI*u);
      const roll=.81*soft(dist-.52,.23)*sin(u*PI)*sin(a*5.3-1.14*u);
      const pitch=u-.41-.17*sin(3.7*a-.46);
      const pinch=soft(dist-.37,.39)*(.68*soft(pitch-.16,.21)-.54*soft(pitch,.129));
      const out=d+curl+(.15*sin(11*a-.28)+pinch)*sin(u*PI)+1.04*facing+roll;
      const tilt=blend(a,end,t),corner=soft(dist,.21)*u**5*1.31;
      return [blend(x,tx,t)+out*cos(tilt)-corner*sin(tilt)*Math.sign(a),blend(seat,top,u),
        blend(z,tz,t)+out*sin(tilt)+corner*cos(tilt)*Math.sign(a)];
    };
    sheet(part,face,12,100,(u,v)=>{
      const ao=.88+.12*sin(PI*u)-.46*soft(u-.085,.083)-.32*soft(u-.69,.077);
      return [...knit(u,v),v*neck*11.77,u,28,ao];
    });
    // Return the raised lip into a second layer of dyed jersey.
    sheet(part,inside,7,100,(u,v)=>[...knit(u,v,-1.64),v*104,u*8,26,.41+.48*u],true);
    sheet(part,inside,6,100,(t,v)=>{
      const [x,h,z]=knit(1,v,.82*(cos(PI*t)-1));
      return [x,h+.82*sin(PI*t),z,v*113,t*2,26,.98-.39*t];
    });
    sheet(part,piping,3,100,(t,v)=>{
      const u=.69+.076*t;
      return [...knit(u,v,.074+.11*sin(PI*t)),v*103,t,26,.88+.14*sin(PI*t)];
    });
    sheet(part,tint(face,.73),3,100,(t,v)=>{
      const u=.112+.067*t;
      return [...knit(u,v,.049+.18*sin(PI*t)),v*131,t,26,.86+.14*sin(PI*t)];
    });
    // Close the V with a pair of tapered facings. They meet at the
    // existing slider or button stand and roll in to the jersey.
    for(const s of sides){
      const facing=(u,v)=>{
        const h=blend(-depth,vTop,u);
        const turn=aperture(h)+blend(foot,2.63,u)/fit.sections(h)[2];
        const a=s*blend(centre(u),turn,v);
        const lift=.29+.31*sin(v*PI)-.71*ease((v-.86)/.14)+.17*soft(v-.17,.121);
        return fabric(h,a,blend(lift,.29,ease((u-.87)/.13)));
      };
      sheet(part,id==='sid'?cloth:face,25,10,(u,v)=>[...facing(u,v),u*(vTop+depth),v,27,.96-.31*soft(v-.09,.067)],s<0);
      shadeBelow(t=>{
        const h=blend(-depth,vTop,t);
        return [h,s*(aperture(h)+blend(foot,2.63,t)/fit.sections(h)[2])];
      },.57,.55);
      // A shadowed edge down the inside of the standing collar,
      // continuous with the opening on the front of the shirt.
      const seam=(u,t=0,d=0)=>{
        if(u<=.75){
          const q=u/.75,h=blend(-depth,vTop,q);
          const w=blend(button?1.32:1.63,1.97,q);
          return fabric(h,s*(centre(q)+t*w/fit.sections(h)[2]),.29+d);
        }
        const q=(u-.75)*4,v=t*blend(tapeWidth,.0116,q);
        return knit(q,s>0?v:1-v,d);
      };
      sheet(part,tint(inside,.63),36,6,(u,v)=>{
        const [x,h,z]=seam(u,0,.82*(cos(PI*v)-1));
        const turn=ease((u-.944)/.056);
        const fold=ease((u-.32)/.31)*(1-ease((u-.73)/.24));
        const room=Math.min(Math.abs(z)*.77,.27+.81*fold);
        return [x,h+.82*turn*sin(PI*v),z-s*room*sin(v*PI)*(1-turn),u*34,v*3,26.25,.94-.67*v];
      },s>0);
      // The facing turns the corner below the rolled top edge.
      // Carry a raised cord around the bend and into the rib stripe.
      const welt=(u,t)=>(.39+.31*sin(PI*t))*(1-ease((u-.911)/.089));
      sheet(part,tape,36,6,(u,v)=>{
        return [...seam(u,v,welt(u,v)),u*36,v,27,.86+.17*sin(PI*v)];
      },s<0);
      sheet(part,piping,36,4,(u,v)=>{
        const a=PI*.5*sat((u*9-7)/2),w=2*v-1;
        const h=.889*sat(u*9/7)+(.043-.0095*w)*sin(a);
        const t=1.07+(.119*w-.874)*cos(a);
        const lift=.073+.1*sin(PI*v)+welt(h,t)*(1-ease((t-.86)/.21));
        return [...seam(h,t,lift),36*u,v,26,.87+.13*sin(PI*v)];
      },s<0);
    }
  }else{
    sheet(part,lapel,10,100,(u,v)=>{
      const under=soft(u-.071,.126),reed=soft(u-.853,.117);
      return [...band(u,v),v*110,u*13,upright?23:26,upright?.92-.28*under-.15*reed:.52+.21*u];
    });
    // Back the two front edges. The far leaf is visible through the
    // opening when the throw comes out of the camera.
    sheet(part,tint(lapel,.52),4,100,(u,v)=>[...band(u,v,-.32),v*94,u*9,26.25,.63-.18*u],true);
    // Fold the lining into the neck. Leave no opening above the nape,
    // even with the camera looking over the throwing shoulder.
    sheet(part,tint(lapel,.62),4,100,(u,v)=>{
      const [x,h,z]=band(1,v),a=grain(angleAt(v));
      const seal=1.03+4.25*ease(Math.min(v,1-v)*25);
      return [x-seal*u*cos(a),h-.67*seal*u,z-seal*u*sin(a),v*94,u*4,26.25,.63-.41*u];
    });
  }
  const tip=clock?.36:zip?3.86:tie?8.67:jumper?3.61:2.14;
  if(formal||zip||tie){
    // Fill the opening with two real shirt fronts. Both pass under
    // the collar points and are tucked inside the vest seam.
    const inset=zip?ink:lapel;
    for(const s of sides){
      const low=-depth-1.58,high=rise(gap)+.18;
      const white=(u,v,d=0)=>{
        const h=blend(low,high,u);
        const q=sat((h-vTop)/(high-vTop));
        const edge=stand(s*gap,q);
        const w=zip?7.04:tie?0:jumper?5.89:6.47;
        const spread=w*sat((h-tip)/(high-tip))**(zip?.57:.91);
        const z=s*blend(spread,q?Math.abs(edge[2])+1.31:open(h)+1.31,v);
        const crease=.068*sin(h*.71+z)+.29*soft(Math.abs(z)-2.44,.72);
        const press=.34*soft(v,.17)+.19*soft(v-.45,.21);
        const shadow=.96-.31*soft(v-1,.23)-.37*soft(h-13,5)-.21*soft(v,.071);
        const [x]=at(h,z);
        const shape=blend(x,edge[0]+(1-v)*1.14-.49,ease(q*1.52));
        const tuck=1.43*ease((q-.78)/.22)+1.09*ease((2.41-h-depth)/4);
        const dart=jumper?soft(h-4.3,17.72)*roll(h+.36*z-2.64,4.17)*sin(v*PI):0;
        return [shape+d-.31+crease+press-tuck+.83*dart,h,z,z,h,24,shadow+.14*dart];
      };
      sheet(part,inset,32,12,(u,v)=>white(u,v),s<0);
      if(!tie){
        const q=(tip-low)/(high-low);
        sheet(part,tint(inset,.62),16,2,(u,v)=>white(blend(q,1,u),0,-2.6*v),s>0);
        if(jumper){
          // The two stitched edges of the Oxford shirt press back
          // into the fastening, under the points of the collar.
          const seam=(u,v,d=0)=>{
            const [x,h,z]=white(blend(q,1,u),v*.36,d);
            const lip=.12+.26*sin(v*PI);
            return [x+lip,h,z,u*18,v,27,.87+.16*sin(v*PI)];
          };
          sheet(part,'#ebf9ff',16,6,(u,v)=>seam(u,v),s<0);
          tube('#93b4cb',.18,13,t=>seam(t,.94,.064));
        }
        tube(tint(inset,.91),.26,16,t=>white(blend(q,1,t),0,-.035));
      }
    }
    if(formal&&!tie){
      const drop=tip-.2;
      sheet(part,tint(inset,1.21),19,7,(u,v)=>{
        const h=blend(-depth-.89,drop+(jumper?.41:0),u);
        const width=jumper?5.79:3.83;
        const shade=jumper?.84+.13*sin(v*PI)-.23*soft(v-.81,.071):.91;
        return [...at(h,(v-.5)*width,.32+.42*sin(v*PI)-1.63*ease((4.14-h-depth)/5)),h+depth,v,27,shade];
      });
      for(let h=drop-4;h>-depth+4;h-=8.74){
        const [x]=at(h,0,.83);
        const angle=-Math.atan((at(h+1,0)[0]-at(h-1,0)[0])*.5);
        oval(jumper?'#4d7093':'#bba488',x,h,0,.47,jumper?1.46:1.25,jumper?1.46:1.25,angle);
        oval('#fff5df',x+.29,h+.13,.05,.41,1.02,1.03,angle);
        for(const sign of sides)oval(jumper?'#193d7b':'#9f8876',x+.65,h,.33*sign,.09,.165,.15);
      }
    }
  }
  const bindWidth=jumper?6.34:id==='sal'?7.63:knitted?5.2:clock?3.6:formal?2.71:upright?4.47:3.05;
  const edgeColor=jumper?'#10162d':knitted?tint(cloth,1.29):formal?cloth:lapel;
  const welt=formal?(clock?trimTone:tint(lapel,.76)):matchCollar||zip||['sal','silk','nora','len','ezra'].includes(id)?trimTone:tint(lapel,1.42);
  if(!sportBand)for(const s of sides){
    // Each half is a single folded tape with a deep turned-under edge.
    // The tape ends on the same point as the front of the stand.
    const binding=(u,v,d=0)=>{
      const seam=blend(-depth,vTop,u);
      const mitre=jumper?1-ease(u/.49):0;
      const h=seam-11.44*v*mitre;
      const facingWidth=upright?bindWidth*(.48+.52*ease(u/.37)):id==='sal'?2.91+(bindWidth-2.91)*ease(u/.58):bindWidth;
      const a=s*(aperture(seam)+facingWidth*v*(1-mitre)/fit.sections(h)[2]);
      const crease=bound?sin(u*PI)*(.36+.39*soft(u-.64-.17*s,.204)):0;
      const lip=.43+.59*sin(PI*v)+d-.58*ease((v-.76)/.24)+crease*(1-.81*v);
      return fabric(h,a,lip);
    };
    const turn=(u,v,d=0)=>{
      const a=s*(gap+bindWidth*v/fit.sections(vTop)[2]);
      const lip=.43+.59*sin(PI*v)+d-.58*ease((v-.76)/.24);
      const cap=upright?.49*ease((u-.83)/.17)*ease(v/.15):formal||tie?.76*ease((u-.64)/.36):
        (id==='sal'?1.21:.63)*ease((u-.71)/.29);
      const pt=stand(a,u,lip-cap-(upright?.42:.16)*ease((u-.77)/.23));
      if(jumper){
        // The dark vest binding turns under the Oxford collar,
        // just behind the stitched edge of the shirt.
        const inset=ease((u-.66)/.34);
        pt[1]-=.61*inset;
        pt[2]+=.81*s*inset;
      }
      return pt;
    };
    const facing=(u,v)=>{
      // Sample the corner exactly. The lower 22 rows follow the V.
      const row=u*34,q=(row-22)/12;
      const h=q<=0?(depth+vTop)*row/22:depth+vTop+q*10;
      const pt=q<=0?binding(row/22,v):turn(q,v);
      return [...pt,h,v,knitted?28:27,.84+.22*sin(PI*v)-.27*ease(q)];
    };
    shadeBelow(t=>{
      const h=blend(-depth,vTop,t);
      return [h,s*(aperture(h)+bindWidth/fit.sections(h)[2])];
    },.57,.62);
    sheet(part,edgeColor,34,8,facing,s<0);
    if(id==='vera'){
      const notch=(u,v,d=0)=>{
        const distance=u**1.07;
        const relief=soft(u-.854,.037);
        const y=-37.44+46*u+v*(5.21*sin(u*PI)-9.82*distance-1.16*relief);
        const a=s*(.024+.393*distance+v*(.011+.24*sin(u*PI)+.13*distance-.051*relief));
        const lift=1.32+.31*v+1.02*sin(PI*v)+.72*(1-u)-2.26*ease((u-.741)/.259);
        return [...fabric(y,a,lift+d),u*55,v,27,.83+.16*sin(PI*v)+.22*v-.23*v*relief];
      };
      sheet(part,'#16295c',36,9,(u,v)=>notch(u,v),s<0);
      sheet(part,'#102044',36,3,(u,v)=>notch(u,v,-1.2),s>0);
      tube('#a8e4ff',.76,43,t=>notch(t,1,.11));
      tube('#6dabe8',.42,34,t=>notch(t,.054,.16));
    }
    if(jumper){
      tube('#eff8ff',.61,31,t=>binding(t,.21,.38));
      tube('#3e81d6',.81,31,t=>binding(t,.62,.29));
    }
    // Turn the lining all the way back to the chest.
    // When seen in profile there is room to see behind a high lapel.
    // Both halves share the same row where the placket meets the band.
    const returnTape=([x,h,z],a,v,tuck)=>{
      const y=h-v*(.145+.53*tuck+(bound?.97:jumper?.46:0)*tuck**3);
      const [tx,,tz]=chest(y,a);
      const curve=sin(PI*v);
      if(bound){
        // Roll the facing into the opening, then sink it behind the
        // lining. The inside of each tape takes a little more cloth
        // at its wide end where the cut turns up into the collar.
        const room=Math.min(1,Math.abs(z)*.97)*(1-ease((h-7.12)/11.98));
        const lip=room*curve*((halfZip?.66:.51)+.076*s);
        const back=ease((v-.63)/.37);
        return [blend(x,tx-1.34,v)-.11*curve,y,blend(z-lip*s,tz-.37*s,back)];
      }
      return [blend(x,tx-1.34,v)-.36*curve,y,blend(z,tz-.37*s,v)+.69*curve*s];
    };
    const tape=bound?tint(lapel,.62).lerp(tint(trimTone,.23),.124):tint(edgeColor,.56);
    sheet(part,tape,22,7,(u,v)=>{
      const a=s*aperture(blend(-depth,vTop,u));
      return [...returnTape(binding(u,0),a,v,0),u*(vTop+depth),v*5,bound?26.25:0,.81-.54*v+.22*soft(v-.27,.14)];
    },s>0);
    // Sew the facing to the stand. Stop the piping at the turn of the leaf.
    const outer=u=>u<=.75?binding(u/.75,.031,.04):turn(4*u-3,.031,.04);
    if(!formal)tube(welt,id==='sal'?.66:upright?.51:.24,25,t=>outer(id==='sal'?.82*t:t));
    if(upright){
      // A narrow outer roll stands proud of its inset stitching.
      const seam=t=>t<.68?binding(t/.68,.842,.12):turn((t-.68)/.32,.842,.19);
      tube(tint(lapel,.78),.18,17,seam);
      tube(welt,.521,3,t=>{
        const [x,h,z]=turn(.958+.042*t,.031,.04);
        return [x-.41*t,h-.06*t,z];
      });
    }
    const lining=(u,v)=>{
      const a=blend(s*gap,grain(s*gap),u);
      return [...returnTape(turn(u,0),a,v,ease(u/.89)),u*15,v*7,bound?26.25:26,.77-.56*v+.18*soft(v-.12,.1)];
    };
    sheet(part,bound?tape:tint(lapel,1.18),12,7,lining,s>0);
    sheet(part,bound?tape:tint(lapel,.78),12,7,lining,s<0);
    if(clock){
      const notch=(u,v)=>{
        const w=u**.92;
        const relief=soft(u-.741,.025);
        const y=-depth+(depth+16.92)*u+v*(1.43*sin(PI*u)-6.48*w-2.29*relief);
        const a=s*(.004+u**1.29*.477+.132*u**6+v*(.007+.15*sin(u*PI)+.277*w-.126*relief));
        return [...fabric(y,a,1.76+.31*v+.96*sin(PI*v)+.34*(1-u)-2.77*ease((u-.779)/.221)),u*37,v,27,
          .74+.26*sin(PI*v)+.23*v-.27*relief*v];
      };
      sheet(part,tint(cloth,1.29),48,9,notch,s<0);
      sheet(part,tint(cloth,.45),48,9,notch,s>0);
      tube('#081423',.58,48,t=>notch(t,1).map((x,j)=>j?x:x-.28));
      tube('#e4bc7a',.29,48,t=>notch(t,.94));
      tube('#e4bc7a',.29,33,t=>notch(t,.044));
    }
  }
  // A separate underlap backs the fastening at the foot of the V.
  // Leave the deep open camp collars, medals and pendants clear.
  if(bound&&!camp&&!pendant&&!has('medals')&&!has('scarf')){
    const colour=halfZip?tint(ink,1.14):tint(cloth,.36).lerp(tint(lapel,.27),.29);
    const length=(vTop+depth)*(halfZip?.311:club?.204:.179);
    const lap=(u,v)=>{
      const w=2*v-1;
      const top=length*(1+.16*w*w+.181*w);
      const h=-depth-.21+top*u;
      const z=w*(open(h)+.66);
      const roll=.28*soft(u-.91,.106)-.18*soft(u-.75,.14);
      const inset=-.82-.76*ease((Math.abs(w)-.48)/.52)-.21*w+.24*sin(v*PI);
      const shade=.71+.18*soft(u-.94,.095)-.42*soft(w-1,.44)-.31*soft(w+1,.41);
      return [...at(h,z,inset+roll),v*8,u,27,shade];
    };
    sheet(part,colour,11,12,lap);
    sheet(part,tint(colour,.59),3,12,(u,v)=>{
      const [x,h,z]=lap(1,v);
      return [x-2.4*u,h+.26*sin(PI*u)-.41*u,z,v*8,u,26.25,.93-.51*u];
    });
  }
  if(upright&&!sportBand){
    // Fold the bound crest over onto the lining. A narrow strip of
    // light catches the top while the understitch stays in the shade.
    if(bolt){
      sheet(part,'#ab1d29',4,79,(u,v)=>{
        const t=.14+.601*u+.066*cos(angleAt(v)*4);
        return [...band(t,v,.091+.111*sin(PI*u)),v*116,u*6,23,.76+.35*sin(PI*u)];
      });
      tube('#f39b26',.33,31,t=>band(.172+.066*cos(4*angleAt(t)),t,.14));
    }
    sheet(part,trimTone,5,74,(u,v)=>{
      const a=angleAt(v),[x,h,z]=band(1,v);
      const edge=PI*(u-.16),n=.63*cos(edge);
      const mitre=1-ease(Math.min(v,1-v)*54);
      return [x+n*cos(a),h+.71*sin(edge)-.29-.19*mitre,z+n*sin(a),v*113,u*2,26,.81+.33*sin(PI*u)];
    });
    if(!bolt)sheet(part,tint(lapel,.74),3,100,(u,v)=>{
      const a=.76+.081*u;
      return [...band(a,v,.19+.066*sin(PI*u)),v*116,u,26,.81];
    });
  }else if(!sportBand){
    // Frame Ada's yellow panels and leave the waistcoat lapels on show.
    const cut={
      rory:[.86,1.133],sid:[-2.83,1.141],ada:[-.76,1.33],tess:[.346,1.25],
      joy:[-1.74,1.36],raf:[-.81,1.37],eli:[.12,1.04],
      vito:[-4.16,1.35],brock:[-1.33,1.145],len:[4.11,1.06],nervy_nigel:[-2.22,.84],
      pip:[-3.26,1.16],nora:[.81,1.23],reg:[1.13,1.19],ice:[-.84,1.23]
    };
    const pressed={dot:[1.86,.78],gauge:[.45,.644],stan:[2.4,.84],treble_hunter:[1.74,.735],
      steady_eddie:club,pat:club,silk:[2.92,.96],lex:[2.6,.98]}[id];
    const [tipY,spread]=pressed||club||camp||cut[id]||(sport?[4.14,1.07]:tie?[1.38,.75]:[-1.12,1.04]);
    const tipAngle=Math.asin(sat(fit.neck*spread/fit.sections(tipY)[2]));
    const radius=pressed?.43:.5,rows=16,spans=cols;
    const softFall=pressed?.42:club?.61:camp?.74:1;
    const scarf=has('scarf');
    // A bias-cut leaf rolls back over the stand. The pinched end
    // near the throat relaxes into a broader roll at the shoulder.
    const crown=(u,v)=>{
      const a=2*Math.min(v,1-v);
      return u-.69-.131*ease(a/.26)-.064*sin(a*19+.45*Math.sign(.5-v))*soft(a,.28);
    };
    const turnWidth=v=>1.11+.79*ease(Math.min(v,1-v)*17);
    // Cut a long round fall from the nape to the points, with a
    // returning edge at the top of the stand. The fold springs outward
    // at the shoulder rather than tracing the neckline of the tee.
    const leaf=(u,v,d=0,trace=false)=>{
      const dist=2*Math.min(v,1-v),a=angleAt(v),s=Math.sign(a);
      const turn=ease((dist-.12)/.37);
      const phase=dist*blend(pressed?.31:.48,1,dist**1.66);
      const angle=s*blend(tipAngle,PI,phase);
      const point=1-ease(dist/.49);
      const shoulder=1-Math.pow(1-sat(dist/(pressed?.46:.51)),pressed?2.52:camp?1.61:2.09);
      // The point lies lower than the outside break, curving back
      // over the clavicle. The throwing side takes up more cloth.
      const outside=soft(dist-.142,.114);
      const corner=soft(dist-.061,.071);
      const sweep=camp?0:soft(dist,.082)-.69*soft(dist-.184,.081);
      const lower=(1.47*outside-.56*s*point+.83*corner*s-(.68-.36*s)*sweep)*softFall;
      const hemY=blend(tipY,yoke(angle)-1.7+1.21*turn,shoulder)-lower;
      const base=hemY+(club&&!pressed?1.67*(1-Math.sqrt(1-sat(1-dist/.078)**2)):0);
      const top=rise(a);
      const arc=blend(angle,a,u);
      const y=blend(base,top,u);
      const [bx,,bz]=fabric(base,angle);
      const [tx,,tz]=stand(a,1);
      const roll=sin(u*PI);
      const rim=soft(u-.928,.11);
      const bridge=(clock?4.39:formal?1.32:id==='vera'?2.61:tie?.49:0)*point*(1-u);
      const ridge=crown(u,v);
      const seam=soft(dist-.068-.114*u,.066);
      const under=soft(ridge+.27,.168),high=soft(ridge,.161);
      const curl=soft(dist,.052)*soft(u-.43-.096*s,.29);
      const bend=soft(dist-.05-.14*u,.069)*soft(u-.61,.33);
      const bridle=1.51*high-.66*under+1.31*seam*roll+.79*curl+.74*bend;
      const relief=(1.18+.39*s)*point*soft(u-.013,.197);
      const bias=.82*outside*soft(u-.24,.29)-.41*seam*soft(u-.28,.16);
      const shoulderPad=camp&&fit.heavy?(hooped?3.36:2.54)*soft(dist-.326,.181)*soft(u,.227):0;
      const returnFold=softFall*(.74*point+relief+bias+bridle)+shoulderPad;
      const flare=(1.16+.36*point)+1.05*roll+.81*rim+bridge+returnFold;
      const tuck=point*roll*(.91+.53*softFall);
      const trimRoom=id==='sal'?soft(dist,.142)*soft(u-.664,.273)*ease((1-u)/.218):0;
      const x=blend(bx,tx,u)+tuck*cos(arc)+5.16*trimRoom;
      const edge=(1.68*curl-1.37*corner+.81*point*high)*softFall;
      const z=blend(bz,tz,u)+((.24*point-1.41*turn+edge)*roll-2.42*trimRoom)*s;
      const release=softFall*point*soft(u-.42,.34)*roll;
      const h=y+roll*(1.04+.36*high-.57*under)+release*(.64-.76*s)+.64*shoulderPad;
      if(trace)return [h,arc];
      const seat=yoke(arc),r=(h-seat)/(rise(arc)-seat);
      const [sx,,sz]=stand(arc,sat(r));
      const [fx,,fz]=fabric(h,arc);
      const line=ease(.5+.31*(h-seat));
      const gapX=blend(fx,sx,line)-x;
      const gapZ=blend(fz,sz,line)-z;
      // Ease out to the surface under this point. A hard max leaves
      // a visible kink where the shoulder meets the undercollar.
      const push=gapX*cos(arc)+gapZ*sin(arc);
      let lift=flare+d+.5*(push+Math.sqrt(push*push+.75));
      // Reg's silk band presses the fold against its stand. Take up
      // the slack gradually above the points, keeping both plies.
      if(scarf)lift-=.74*ease((h-seat+5.2)/5.5)*Math.max(0,lift-d-push-2.54);
      // Turn the underside right into the top seam of the stand.
      // All three layers land on the same arc, including at the nape.
      const handle=ease((u-.694)/.306);
      const land=blend(lift,turnWidth(v)*(1+d/(2*radius)),handle);
      const spring=id==='sal'?4.94*soft(dist-.025,.113)*soft(u-.666,.271)*ease((1-u)/.13):0;
      return [x+land*cos(arc)+spring,h,z+land*sin(arc)];
    };

    // Turn the rim underneath on a half circle. Fade the radius at
    // each mitre so the front, lining and returns share the same edge.
    for(const side of [0,1]){
      shadeBelow(t=>leaf(0,side?1-t*.21:t*.21,0,true),camp?.49:.62,1.04);
      shadeBelow(t=>leaf(t,side,0,true),.55,.9);
      // The pocket of cloth between the stand and the leaf is
      // sheltered from the broad fill, even in a front-on view.
      if(ctx){
        ctx.save();
        ctx.beginPath();ctx.rect(-36.5,-18,73,84);ctx.clip();
        ctx.beginPath();
        const mark=(u,v)=>{
          const [h,a]=leaf(u,side?1-v:v,0,true);
          ctx.lineTo(a*42,-(hooped?hoops(h,a):h)+.61);
        };
        for(let i=0;i<=16;i++)mark(i/16,0);
        mark(1,.224);
        for(let i=16;i>=0;i--)mark(0,.224*i/16);
        ctx.globalCompositeOperation='multiply';
        ctx.fillStyle='#100e24';ctx.globalAlpha=camp?.13:.24;ctx.fill();
        ctx.restore();
      }
    }
    const under=q=>radius*(cos(PI*q)-1);
    const round=(q,t,n)=>radius*sin(PI*q)*ease(n*Math.min(t,1-t));
    const satin=sparkle||id==='dino'||id==='silk';
    const rugby=id==='brock';
    sheet(part,lapel,rows,spans,(u,v)=>{
      const fold=crown(u,v),side=Math.min(v,1-v);
      const lap=soft(2*side-.127-.071*u,.072)*sin(PI*u);
      // The narrow trough sits under the rolled edge. Run its
      // highlight into the mitre without bleaching the lapel.
      const shade=.73+.19*sin(PI*u)-.12*u+.25*soft(fold,.137)+.14*lap
        -.16*soft(u-.093,.044)+.08*soft(u-.22,.087)-.29*soft(fold+.232,.131)
        -.23*soft(u-1,.071)-.11*soft(side,.014);
      return [...leaf(u,v),v*133,satin?u*14:-u,satin?25:rugby?28:27,shade];
    });
    sheet(part,tint(lapel,.49),rows,spans,(u,v)=>leaf(u,v,under(1)),true);
    for(const end of [0,1]){
      sheet(part,tint(lapel,end?.9:.7),4,spans,(q,v)=>{
        const [x,y,z]=leaf(end,v,under(q));
        const lift=end?.43*turnWidth(v)/radius:-1;
        return [x,y+lift*round(q,v,44),z,v*133,q*2,26,.89-.51*q];
      },end===0);
      sheet(part,tint(lapel,.78),rows,4,(u,q)=>{
        const [x,y,z]=leaf(u,end,under(q));
        return [x,y,z+(end?1:-1)*round(q,u,rows),u*22,q*2,26,.79-.43*q];
      },end===0);
    }
    if(rugby||hooped){
      const tape=hooped?'#1e335b':trimTone;
      sheet(part,tape,3,88,(u,v)=>[...leaf(.082+u*.126,v,.12+.13*sin(PI*u)),v*133,u*2,26,.93]);
    }else if(id==='stan'||id==='marge'){
      const checks=id==='stan';
      sheet(part,checks?'#285eb6':'#811c56',4,88,(u,v)=>[...leaf(.051+u*.235,v,.15+.13*sin(PI*u)),v*133,u*3,26,.96]);
      if(checks)for(const k of [.11,.24])tube('#f8eeeb',.36,58,t=>leaf(k,t,.35));
    }else if(matchCollar||clock||zip||['nora','ezra','len','sal','silk'].includes(id)){
      tube(welt,id==='sal'?.73:id==='sid'?.269:zip?.59:matchCollar?.41:.24,57,t=>leaf(.085,t,.035));
    }
  }
  // Double welts have a recessed slit between the two folded edges.
  if(clock||id==='treble_hunter'||zip)for(const s of sides){
    const pocket=(u,v,d=0)=>{
      const h=(clock?-69.42:zip?-79.16:-61.88)-(zip?9.31:3.24)*v+(u-.5)*4.71;
      const a=s*(.263+(zip?.46:.52)*v);
      const h0=.58+.71*soft(u-.26,.18)+.43*soft(u-.79,.17)-.71*soft(u-.58,.086);
      const turn=-.94*ease((Math.abs(v-.5)-.41)/.09);
      return [...fabric(h,a,d+h0+turn),v*21,u,27,.78+.25*sin(PI*u)-.38*soft(u-.58,.11)];
    };
    sheet(part,tint(cloth,1.13),10,17,(u,v)=>pocket(u,v),s<0);
    tube(tint(cloth,.29),.34,17,v=>pocket(.56,v,.43));
  }
  if(has('pocket')){
    // Match the patch pocket to the underlying cloth. Nora keeps
    // a little chrome spanner behind the folded orange welt.
    const nora=id==='nora';
    const top=nora?-22.71:-18.96;
    const centre=nora?.49:-.51;
    const width=nora?.421:.386;
    const pocket=(u,v,d=0)=>{
      const corner=Math.abs(2*v-1);
      const a=centre+(v-.5)*width;
      const h=top-21.54*(1-u)+3.84*(1-u)*corner**4+.43*v;
      const lift=.39+.69*sin(PI*v)*sin(PI*u)+(nora?2.78:1.18)*u*u*sin(PI*v);
      const shade=.93+.13*sin(PI*v)-.15*soft(u-.81,.06);
      return [...fabric(h,a,lift+d),.5+a/(2*PI),(110+h)/128,8,shade];
    };
    sheet(part,'#ffffff',17,14,(u,v)=>pocket(u,v));
    sheet(part,tint(cloth,.38),3,14,(u,v)=>pocket(1,v,-u*(nora?3.44:1.71)));
    const edge=nora?trimTone:tint(cloth,.53);
    for(const side of [0,1])tube(edge,nora?.41:.31,12,t=>pocket(t,side,-.04));
    tube(edge,nora?.41:.31,14,t=>pocket(0,t,-.04));
    sheet(part,nora?trimTone:tint(cloth,1.31),5,14,(u,v)=>{
      return [...pocket(.87+.13*u,v,.24+.31*sin(PI*u)).slice(0,3),v*18,u,27,.79+.26*sin(PI*u)];
    });
    if(nora){
      const tool=(u,v,d=0)=>{
        const h=top+u-v*.29;
        const a=centre+(u*.29+v*.93-1.74)/fit.sections(h)[2];
        return fabric(h,a,.67+.91*ease((u+1.26)/3.17)+d);
      };
      const metal='#9899a8';
      const handle=[[-4,1.22],[8.6,1.48],[9.84,2.67],[10.63,3.81],[11.89,3.94]];
      sheet(part,metal,4,8,(u,v,i)=>{
        const [h,w]=handle[i];
        return [...tool(h,(v-.5)*2*w,.41*sin(v*PI)),0,0,0,.59+.57*sin(v*PI)];
      });
      for(const s of sides){
        const jaw=[[10.61,0,3.81],[12.4,1.61,4.56],[15.72,1.69,4.58],[16.74,1.69,3.34]];
        sheet(part,metal,3,6,(u,v,i)=>{
          const [h,left,right]=jaw[i];
          return [...tool(h,s*blend(left,right,v),.66*sin(PI*v)),0,0,0,.61+.41*sin(PI*v)];
        },s<0);
        tube('#797877',.31,4,t=>tool(blend(1,9,t),s*1.32));
        tube('#ecf2f9',.25,5,t=>tool(blend(12.29,16.68,t),s*1.68));
        tube('#696773',.31,4,t=>tool(blend(12.29,15.71,t),s*4.49,-.11));
      }
      tube('#655965',.45,8,t=>tool(8.77*t,0,.32));
      tube('#524f58',.51,5,t=>tool(11.67,(t-.5)*3.36,.67));
      oval('#52515e',...tool(9.94,0,.55),.34,.81,.79);
    }
  }
  if(id==='sal'){
    // A folded black side seam catches a narrow band of metallic braid.
    for(const s of sides){
      const cord=(t,v,d=0)=>{
        const h=-96.2+70.1*t;
        const u=1.2+.21*t+.144*sin(3.54*t)-.073*sin(7*t);
        return fabric(h,s*(u+(v-.5)*.101),.29+.46*sin(PI*v)+d);
      };
      sheet(part,lapel,44,6,(t,v)=>[...cord(t,v),t*74,v,27,.94+.13*sin(PI*v)],s<0);
      for(const v of [.04,.96])tube(gold,.33,45,t=>cord(t,v,.23));
    }
  }
  if(jumper&&ctx){
    // Follow the rings of the seam, including the sag in the print.
    // These are the same vertices as the raised rib. Keep both edges
    // of the blue stitch on the vest when the shoulder comes forward.
    const lining=ctx.createLinearGradient(0,-6,0,37);
    lining.addColorStop(0,'#dae5eb');lining.addColorStop(1,'#7f98b4');
    ctx.save();
    for(const s of sides){
      const loops=pattern.binding[s],tones=[lining,'#0b152b','#79baf3','#0b152b'];
      for(let j=loops.length-1;j>=0;j--){
        ctx.beginPath();
        for(const i of loops[j]){
          const u=patternUV.getX(i);
          ctx.lineTo((u-(u>1?1.5:.5))*84*PI,110-patternUV.getY(i)*128);
        }
        ctx.closePath();
        ctx.fillStyle=tones[j];ctx.fill();
      }
    }
    ctx.restore();
  }
  if(knitted||id==='treble_hunter'){
    // Bind the sweater to its own opening. The undershirt, print,
    // raised rib and piping all follow the same fitted oval.
    for(const s of sides){
      const arm=(u,v)=>{
        const phi=-s*2*PI*u,arc=cos(phi),front=sin(2*PI*u);
        const band=1.17-.072*arc+.053*front*front+.031*ease(-arc);
        const r=band+(v-.5)*(.132-.017*arc);
        const line=pattern.trace(s,phi,r);
        const {y,a}=mark(line.u,line.v);
        const [x,,z]=fabric(y,a);
        const [dx,dy,dz]=openingOffset(line.ray);
        const k=line.strength,fold=.12+1.19*sin(PI*v);
        return [x+k*dx+fold*front*.79,y+k*dy+fold*arc*.76,
          z+k*dz+fold*s*.86,u*169,v,knitted?28:27,.83+.17*sin(PI*v)];
      };
      sheet(part,tint(cloth,1.13),99,7,(u,v)=>arm(u,v),s<0);
    }
  }
  if(knitted){
    // A little enamel flight on the brass tie pin.
    const pin=(u,v,d=0)=>{
      const h=-22+.81*u+v,a=-.43+(-.79*u+.61*v)*.032;
      return fabric(h,a,.83+d);
    };
    tube('#33242c',.89,8,t=>pin(blend(-7,5,t),-.18,-.12));
    tube(gold,.81,8,t=>pin(blend(-7,5,t),0,.54));
    for(const s of sides){
      sheet(part,gold,6,4,(u,v)=>{
        const w=3.27*(1-(1-u)**2);
        return [...pin(2+u*4.62+v*.56,s*w*v,.54+sin(v*PI)*.66),0,0,-1,.91+.31*cos(PI*v)];
      },s<0);
      tube('#fee792',.38,4,t=>pin(6.61+t*.56,t*3.27*s,.53));
    }
  }else if(zipper||id==='riff'||id==='ice'||id==='sid'){
    const royal=id==='sal',golden=royal||id==='flash'||id==='sid',frost=id==='riff'||id==='ice'||id==='sid';
    const bottom=frost?27.71:rib?-hemAt(0)-cutHem[1]+.22:96.26,length=bottom-depth;
    const track=(u,v,d=0)=>{
      const h=-bottom+u*length;
      return at(h,(v-.5)*(royal||zip?5.82:4.36),d+.57+.31*sin(PI*v));
    };
    sheet(part,id==='sid'?'#10152b':royal||frost?lapel:'#311420',frost?12:61,10,(u,v)=>[...track(u,v),u*length,v,27,.92+.12*sin(PI*v)]);
    for(const s of sides)shadeBelow(t=>{
      const h=-bottom+t*length;
      return [h,s*(royal||zip?2.91:2.18)/fit.sections(h)[2]];
    },.71,.56);
    const zipAt=(t,d=0)=>track(1-t,.5,d);
    // Offset the two halves of a continuous chain by half a tooth.
    // Its darker troughs merge into a fine line in the wider views.
    const alloy=golden?'#c58129':id==='riff'?'#8b96a2':'#9caabd';
    const teeth=Math.max(1,Math.round((length-1.52)/.79)),band=royal||zip?5.82:4.36;
    for(const s of sides)sheet(part,alloy,teeth*2,3,(u,v,i,j)=>{
      const crown=i%2;
      const h=1.12+u*(length-1.52)+s*(length-1.52)/(4*teeth);
      const z=s*[.096-.22*crown,.32,.57,.646][j];
      const shadow=frost?.137+.863*sat((h-7.04)/1.93):1;
      const d=[.27,.36,.28,.025][j]+crown*.123;
      const shade=(crown?[.77,1.22,.81,.49]:[.089,.28,.34,.22])[j]*shadow;
      return [...track(1-h/length,.5+z/band,d),0,0,0,shade];
    },s>0);
    const tag=(h,z,d)=>[zipAt(h/length,d)[0],-depth-h,z];
    if(!bolt){
      // A pressed slider with a rounded crown and a narrower throat.
      const die=[[-.12,.06,.04],[.14,1.02,.44],[.51,1.42,.68],[1.29,1.49,.86],
        [2.21,1.34,.83],[3.51,1.02,.62],[3.97,.92,.46],[4.08,.06,.04]];
      sheet(part,alloy,die.length-1,16,(u,v,i)=>{
        const [h,w,r]=die[i],a=v*2*PI;
        return [...tag(h,w*cos(a),.71+r*sin(a)),0,0,golden?-1:0,(.75+.21*sin(a)+.14*sin(3*a))*(.74-.29*cos(2*a))];
      });
    }
    if(bolt){
      // Run the loop through the arch on the slider.
      for(const s of sides)tube('#83302d',.241,20,t=>tag(length*t,s*1.793,.26));
      oval('#55222b',...tag(1.88,0,1.039),1.02,2.82,2.14);
      oval(alloy,...tag(2.16,0,1.41),1.31,2.69,1.84);
      oval('#582622',...tag(2.37,0,2.23),.56,1.47,.95);
      line('#ffd984',.53,tag(1.04,0,1.68),tag(1.19,0,3.24),tag(3.92,0,3.35),tag(4.02,0,1.78));
      line(alloy,.44,tag(3.48,-1,2.56),tag(2.78,.1,2.41),tag(3.52,1,2.61),
        tag(7.84,1.63,3.41),tag(9.11,.26,3.35),tag(8.58,-1.26,3.71),tag(3.48,-1,2.56));
    }else if(frost){
      // Stamp a small eye for the bail and a second one near the end
      // of the paddle. Its folded edge casts a shadow on the chain.
      const eye=(shape,y,w,h,r)=>{
        shape.moveTo(-w+r,y);
        shape.lineTo(w-r,y);shape.quadraticCurveTo(w,y,w,y+r);
        shape.lineTo(w,y+h-r);shape.quadraticCurveTo(w,y+h,w-r,y+h);
        shape.lineTo(-w+r,y+h);shape.quadraticCurveTo(-w,y+h,-w,y+h-r);
        shape.lineTo(-w,y+r);shape.quadraticCurveTo(-w,y,-w+r,y);
        return shape;
      };
      const tab=eye(new T.Shape(),1.42,1.24,6.66,.29);
      tab.holes.push(eye(new T.Path(),2.24,.734,1.84,.28),eye(new T.Path(),5.54,.73,1.83,.241));
      const pull=new T.ExtrudeGeometry(tab,{depth:.27,bevelSegments:1,bevelThickness:.114,bevelSize:.077,curveSegments:2});
      const points=pull.attributes.position;
      const top=tag(1.42,0,2.34)[0],end=tag(8.08,0,1.24)[0],finish=[],shade=[];
      for(let i=0;i<points.count;i++){
        const h=points.getY(i),z=points.getX(i)*(.714+.043*h),d=points.getZ(i);
        points.setXYZ(i,blend(top,end,(h-1.42)/6.66)+d,-depth-h,z);
        finish.push(0,0,golden?-1:0);
        shade.push(d<.1?.46:d<.34?1.38:.91);
      }
      pull.computeVertexNormals();
      pull.setAttribute('finish',new T.Float32BufferAttribute(finish,3));
      pull.setAttribute('shade',new T.Float32BufferAttribute(shade,1));
      part(pull,alloy);
      line(golden?gold:'#cbd3df',.357,tag(.47,0,1.05),tag(.79,0,2.53),tag(1.31,0,3.11),
        tag(2.51,0,3.13),tag(3.11,0,2.64),tag(3.31,0,1.17));
    }else if(royal){
      const pull=(t,d=0)=>zipAt(.023+.104*t,2.53+d);
      line(gold,.64,tag(1.04,0,1.24),pull(.01),pull(.26,1.16),pull(.61,.73),pull(.81,.23));
      const [cx,cy]=pull(.92,.37);
      loop(gold,cx,cy,0,1.91,.63,PI/2);
      oval('#992032',cx+.36,cy,0,.73,1.23,1.19);
      for(const v of [.08,.92])tube(gold,.28,52,t=>track(t,v,.17));
    }else{
      const [x,y]=zipAt(.083,2.34);
      line('#cccdd7',.48,tag(1.42,0,1.27),tag(1.97,0,2.62),[x+1.06,y+2.67,0],
        [x+.8,y+1.11,0],[x-.52,y+1.03,0],tag(3.27,0,1.11));
      loop('#d7dde4',x,y,0,2.39,.55,PI/2);
      // The shield rolls over the shape of the jacket and has a dark rim.
      const patch=(u,v,d=0)=>{
        const h=-12.1-13.39*u-.76*sin(PI*v);
        const w=1-u**3;
        return [...fabric(h,.52+(2*v-1)*w*.136,.57+.66*sin(v*PI)+d),0,0,0,.91+.34*cos(v*PI)];
      };
      sheet(part,'#adb6c4',18,14,(u,v)=>patch(u,v),true);
      for(const edge of [0,1])tube('#eef1f5',.61,17,t=>patch(t,edge));
      tube(cream,.64,10,t=>patch(0,t));
    }
  }else if(!jumper){
    // Keep one button and a short placket above the four central prints.
    const frontMark=['alf','ivy','flo','rory'].includes(id);
    const short=frontMark||id==='sid'||polo||hooped||['len','brock','joy','chip','frank','ice','ada','rhea','tess','mo','marge','nell','raf','remy'].includes(id);
    const bottom=frontMark?-depth-7.04:id==='sid'?-28.4:short?-depth-(polo||hooped||id==='brock'?16.8:23.89):
      clock?-81.9:loose?hemAt(0)+2.74:-96.34;
    const half=frontMark?2.83:clock?4.08:hooped?4.19:short?3.41:3.14;
    const base=hooped?'#192b4c':short?lapel:cloth;
    const span=-depth+.51-bottom;
    const band=(u,v,d=0)=>{
      const h=bottom+u*span;
      const z=(2*v-1)*half+.09*sin(h*.26+.69);
      const press=soft(u-.031,.008)*.16;
      const pip=.41+.55*sin(PI*v)+.14*sin(v*PI*2)-press;
      return at(h,z,d+pip);
    };
    for(const s of sides)shadeBelow(t=>{
      const h=bottom+t*span;
      return [h,s*half/fit.sections(h)[2]];
    },.73,.6);
    const count=frontMark?9:short?22:54;
    sheet(part,base,count,10,(u,v)=>[...band(u,v),u*span,v,27,.94+.12*sin(v*PI)]);
    // Fold both long edges under and bury the lower end in the hem.
    for(const v of [0,1]){
      sheet(part,tint(base,.47),count,2,(u,d)=>[...band(u,v,-1.36*d),0,0,0,.76-.44*d],v===0);
    }
    if(short)sheet(part,tint(base,.48),2,10,(d,v)=>[...band(0,v,d-1),0,0,0,.92],false);
    // Each button is a dished disc set normal to its own piece of the
    // placket. Sink the shank through the cloth at the local slope.
    const button=id==='treble_hunter'?2.27:clock?1.97:formal?1.49:short?1.09:1.07;
    const jewel=id==='kit'||has('chain');
    for(let j=0;j<(clock?5:hooped?1:polo?2:short?3:6);j++){
      const h=-depth-(short?3.81:id==='gauge'?7.41:5.74)-(clock?13.2:short?7.72:14)*j;
      if(h<bottom+1.49)break;
      if(id==='ice'||id==='gauge'&&h>-26||jewel&&h>-23.81||
        has('medals')&&h>-52||has('scarf')&&h>-23)continue;
      const u=(h-bottom)/span;
      const [x,y,z]=band(u,.5);
      const angle=Math.atan((band(u+.85/span,.5)[0]-band(u-.85/span,.5)[0])/1.7);
      const c=cos(angle),s=sin(angle),r=button;
      const pin=(d,t,w)=>[x+r*(c*d+s*t),y+r*(c*t-s*d),z+r*w];
      const brass=clock||formal||id==='pearl'||id==='vera';
      const pearl=polo||id==='brock'||id==='nora'||id==='len';
      const color=brass?gold:pearl?cream:hooped?'#37416b':short?tint(base,1.71):tint(cloth,1.68);
      oval(tint(base,.24),...pin(-.43,-.22,0),.57*r,1.84*r,1.71*r,-angle);
      const rim=[[-.51,1.21,.48],[.12,1.54,.87],[.56,1.51,.98],[.79,1.31,1.11],
        [.88,1.04,1.22],[.62,.88,.81],[.59,.001,.92]];
      sheet(part,color,6,16,(u,v,i)=>{
        const [d,w,light]=rim[i],a=2*PI*v;
        return [...pin(d,w*cos(a),w*sin(a)),0,0,brass?-1:0,light];
      },true);
      if(short&&id!=='sid'||clock)loop(brass?'#fff498':pearl?'#f6dec1':trimTone,...pin(.84,0,0),1.22*r,.13*r,PI/2,angle);
      if(brass){
        oval('#fee792',...pin(.62,0,0),.23*r,.69*r,.69*r,-angle);
      }else{
        for(const sign of sides)oval(ink,...pin(.61,.16*sign,.37*sign),.067*r,.21*r,.21*r,-angle);
      }
      oval(cream,...pin(.78,.72,.74),.095*r,.21*r,.21*r,-angle);
    }
  }
  if(clock){
    const strap=v=>fabric(-63+1.7*sin(PI*v),PI-.51+v*1.02,1.23);
    line(tint(cloth,.74),2.44,...steps(36,strap));
    for(const x of [0,1])oval(gold,...strap(x).map((f,j)=>j?f:f-2.13),1.44,2.57,2.57);
  }
  if(has('medals')){
    // Ida's ribbons are folded under each point of the collar. Each
    // one threads through a small brass bar at the top of the medal.
    for(const index of [-1,0,1]){
      const h=index?-27.32:-34.18,a=index*.45;
      for(const side of index?[index]:sides){
        const ribbon=(u,v)=>{
          const y=blend(h,12.78,u);
          const theta=side*(index?.45+.084*u:.029+.358*u);
          const width=(index?6.16:4.12)*(v-.5)/fit.sections(y)[2];
          // Flatten the arched centre and both gold edges against the
          // shirt before the ribbon reaches the rounded collar point.
          const flat=ease((y+6.42)/6.84);
          const lift=blend(index?1.19:1.98,.81,flat)+.37*sin(PI*v)*(1-.75*flat);
          const d=lift+.14*soft(y-7.42,3.31);
          return [...fabric(y,theta+width,d),u*(12.78-h),v,27,.91+.18*sin(PI*v)];
        };
        sheet(part,'#115755',26,6,ribbon);
        for(const v of [.091,.909])tube('#dfb868',.21,17,t=>ribbon(t,v));
      }
      const top=(u,v)=>fabric(h+v,a+(u-.5)*.147,1.74+(index?.47:1.57));
      tube(gold,.66,5,t=>top(t,0));
      const scale=index?1.14:1.24,centre=h-8.31*scale;
      const [x,y,z]=fabric(centre,a,4.76);
      const slope=(fabric(centre+6,a)[0]-fabric(centre-6,a)[0])/12;
      const c=cos(a),s=sin(a),b=Math.atan(slope);
      const coin=(r,t,d)=>{
        r*=scale;
        const lift=d*cos(b)+r*cos(t)*sin(b);
        return [x+c*lift-s*r*sin(t),y-d*sin(b)+r*cos(t)*cos(b),z+s*lift+c*r*sin(t)];
      };
      for(const v of [-1,1])line(gold,.62,top(.5+.19*v,-.22),coin(6.97,.19*v,.7));
      const rim=[[.02,-.82,.64],[6.45,-.82,.67],[7.02,-.38,.87],[7.12,.38,.84],
        [6.77,1.23,1.02],[6.19,1.48,1.1],[5.73,.74,.76],[.02,.68,.91]];
      sheet(part,gold,7,28,(u,v,i)=>{
        const [r,d,l]=rim[i];
        return [...coin(r,v*2*PI,d),0,0,-1,l];
      },true);
      tube('#fee792',.27,24,t=>coin(5.19,t*2*PI,.94));
      sheet(part,'#fee792',2,10,(u,v,i,j)=>{
        return [...coin((j%2?2:4.24)*(1-u),2*PI*v,1.01+1.17*u),0,0,-1,.86+.16*(j%2)];
      },true);
    }
  }
  // Slip the chain under the turn of the collar, then follow the cloth
  // down to the bail and pendant.
  if(id==='ice'||has('chain')||has('whistle')||['sal','kit'].includes(id)){
    const whistle=has('whistle'),frost=id==='ice',sal=id==='sal';
    const n=sal?2:1;
    for(let i=0;i<n;i++){
      const drop=whistle?36.8:sal?2.44+i*10.41:frost?Math.min(2.41,depth-13.42):17.49;
      const atLink=(t,offset=0)=>{
        const u=2*t-1,w=Math.abs(u);
        // Follow the stand round the shoulder so Len's whistle cord
        // continues under both points even from the side of the stage.
        const wrap=whistle?w**16:0;
        const h=blend(-drop,14.89,w**(whistle?1.39:sal?1.75:1.84))+8*wrap;
        const slip=frost?.146*w*w*ease((w-.29)/.684):whistle?.132*w**6+0.49*wrap:0;
        const a=u*((whistle?.47:frost?.379:.445)+(i-1)*(sal?.048:0)+slip);
        const centre=1.37*soft(a,.148);
        // The short run at the neck tucks between the leaf and
        // the stand. Give each bead room on the sloping chest.
        let d;
        if(sal)d=.71+centre-1.37*ease((h-9.77)/4.1)-.97*ease((h-9)/4.63);
        else{
          const dy=(fabric(h+1.5,a)[0]-fabric(h-1.5,a)[0])/3;
          const lift=frost?.71+1.61*soft(h-4.64,3.32)+.69*soft(h-8.91,4.46):
            .47+(whistle?.96:1.09)*Math.sqrt(1+dy*dy);
          d=blend(lift+centre,whistle?1.4:.79,ease((h-10.37)/4.39));
        }
        if(h<=yoke(a))return fabric(h,a,d+offset);
        return stand(a,(h-yoke(a))/(rise(a)-yoke(a)),d+offset);
      };
      if(sal){
        // Two close-set curb chains. Distance along the curved cloth
        // sets link spacing, including where the collar turns back.
        const path=new T.CatmullRomCurve3(steps(37,t=>new T.Vector3(...atLink(t,2.58-5.81*ease((Math.abs(2*t-1)-.568)/.19)))));
        const count=Math.round(path.getLength()/4.14);
        // Follow the outer face of the tape around both shoulders.
        // The upper links fit into the fold beneath the collar leaf.
        const seat=(h,z)=>{
          const [x]=at(Math.min(h,vTop),z);
          if(h<=vTop)return x;
          const a=Math.sign(z)*gap;
          return x+stand(a,sat((h-vTop)/(rise(a)-vTop)))[0]-stand(a,0)[0];
        };
        const support=(h,z)=>new T.Vector3(1,(seat(h-1.5,z)-seat(h+1.5,z))/3,
          (seat(h,z-1.5)-seat(h,z+1.5))/3);
        for(const pt of path.points){
          const turn=ease((pt.y-5)/8.29);
          pt.z+=Math.sign(pt.z)*(6.61-1.87*i)*turn;
          const normal=support(pt.y,pt.z);
          const x=seat(pt.y,pt.z)+1.44+normal.length()*(3.57-1.96*turn);
          const side=ease((Math.abs(pt.z)-1.81)/9.52);
          const rest=.94*soft(pt.y+11.1,3.91)*ease((Math.abs(pt.z)-.31)/3.43);
          pt.x=blend(pt.x,x,side)+rest-.53*soft(pt.z,3.81)*soft(pt.y+11.92,3.36);
        }
        path.updateArcLengths();
        for(let j=1;j<count;j++){
          const u=j/count,tangent=path.getTangentAt(u),point=path.getPointAt(u);
          // Round the neck before slipping beneath the collar
          // fold. Keep the lower links fixed beneath Sal's hand.
          const under=ease((point.y-5.74)/6.61);
          const normal=support(point.y,point.z);
          const flat=ease((Math.abs(point.z)-.18)/3.86);
          normal.y*=flat;
          normal.z*=flat;
          const angle=.72-.41*under;
          const cross=normal.cross(tangent).normalize().applyAxisAngle(tangent,j%2?angle:-angle);
          const matrix=new T.Matrix4().makeBasis(tangent,cross,new T.Vector3().crossVectors(tangent,cross));
          matrix.setPosition(point);
          const taper=1-.26*under;
          const link=new T.TorusGeometry(2.53,1.21,7,16).scale(1.37,1.11*taper,taper);
          link.applyMatrix4(matrix);
          if(under>0){
            // The sloping edge of each lapel shades the metal below it.
            const pos=link.attributes.position,shade=new Float32Array(pos.count);
            for(let k=0;k<pos.count;k++){
              const edge=pos.getY(k)+Math.abs(pos.getZ(k));
              shade[k]=1-.89*ease((edge-17.9)/12.3);
            }
            link.setAttribute('shade',new T.BufferAttribute(shade,1));
          }
          part(link,j%2?gold:'#d88f2c');
        }
        continue;
      }
      tube(frost?'#bcfaff':gold,whistle?.61:.39,42,t=>atLink(t));
      if(!whistle)for(let j=0;j<=28;j++){
        const color=frost?(j%3?'#b6e9fa':'#f3ffff'):j%3?gold:cream;
        const r=frost?.43:j%3?.54:.83;
        oval(color,...atLink((j+2)/32),r,r*1.04,r);
      }
      const [cx,cy,cz]=atLink(.5,.08);
      const len=whistle?5.73:frost?5.14:3.31;
      const [x,y,z]=fabric(-drop-len,0,whistle?5.34:frost?3.16:3.31);
      const metal=frost?'#e3ffff':gold;
      line(metal,.42,[cx,cy,cz],[(cx+x)*.5+.24,cy-.9,(cz+z)*.5],[x,y+(frost?0:len*.54),z]);
      if(frost){
        // A jewelled six-pointed snowflake suspended from the chain.
        for(let j=0;j<6;j++){
          const a=j*PI/3;
          const arm=(r,k=0)=>[x+.16-r*.24*sin(a),y+r*sin(a)+k*cos(a),z+r*cos(a)-k*sin(a)];
          line(metal,.56,arm(0),arm(5.79));
          for(const side of sides)line(metal,.28,arm(3.92),arm(4.91,side*1.46));
          oval('#57cdff',...arm(4.21),.86,.96,.91);
        }
        oval('#97d9ff',x+.72,y,z,1.01,1.53,1.5);
        oval(cream,x+1.71,y+.46,z+.35,.24,.43,.47);
      }else if(whistle){
        box(gold,x,y,z,5.39,10.57,6.16,.16);
        box(ink,x+2.71,y+1.88,z,.37,2.76,3.38,.16);
        loop(gold,x,y+5,z,1.92,.44,PI/2);
      }else{
        oval(gold,x,y,z,1.11,2.71,2.23);
        loop(cream,x+.86,y,z,1.41,.21,PI/2);
      }
    }
  }
  if(id==='dot'||id==='treble_hunter'){
    for(let k=0;k<(id==='dot'?2:1);k++){
      const at=t=>clock?fabric(-61-8*t-11.7*sin(PI*t)*(1+k*.17),-.21-.54*t,2.13):
        fabric(-42.74-22*t-22*sin(PI*t),-.76*t,2.97);
      if(k===0)for(const t of [0,1]){
        const [x,y,z]=at(t);
        const angle=clock?-.21-.54*t:-.76*t;
        const c=cos(angle),s=sin(angle);
        line('#71431d',.77,[x-2.41*c,y,z-2.41*s],[x,y,z]);
        oval('#9c591c',x-c,y,z-s,1.44,1.79,1.79);
        loop(gold,x,y,z,1.33,.34,PI/2-angle);
        oval(gold,x+.47*c,y,z+.47*s,.98,1.22,1.22);
      }
      if(!clock){
        // The heavy fob hangs from the second button to the welt.
        line('#6b3516',.94,...steps(22,at));
        for(let j=0;j<21;j++){
          const t=(j+.5)/21,[x,y,z]=at(t);
          oval(j%2?gold:'#eb9d33',x+.44,y,z-.17,.95,1.37,1.25);
          oval('#ffed9f',x+1.03,y+.57,z-.23,.39,.59,.66);
        }
        continue;
      }
      line(gold,.44,...steps(24,at));
      for(let j=0;j<32;j++)oval(j%3===0?cream:gold,...at(j/32),.51,.61,.56);
    }
  }
  if(has('bowtie')||id==='silk'){
    const color=id==='silk'?'#da8f18':trim;
    const [neck]=at(12.54,0,6.17);
    for(const sign of sides){
      const end=(u,v,d=0)=>{
        const pleat=sin(4*PI*v+.33);
        const h=12.27+(v-.5)*(5.13+6.66*u)-.68*u;
        const z=sign*(2.34+u*11.72);
        const x=neck+2.3*sin(PI*u)+1.21*pleat*(1-.57*u)+.31*u*u+d;
        return [x,h,z,z,h,25,.86+.22*pleat-.28*soft(u,.14)];
      };
      sheet(part,color,12,14,(u,v)=>end(u,v),sign>0);
      sheet(part,tint(color,.59),12,14,(u,v)=>end(u,v,-1.7),sign<0);
      sheet(part,tint(color,.76),4,14,(u,v)=>end(1,v,-1.7*(1-u)),sign>0);
      tube(tint(color,1.31),.21,14,t=>end(1,t));
      for(const v of [0,1])tube(tint(color,.63),.34,7,t=>end(t,v,-.18));
    }
    sheet(part,color,10,22,(u,v)=>{
      const a=v*PI*2;
      return [neck+.72+(3.21+.59*sin(u*PI))*cos(a),8.86+7.21*u,3.77*sin(a),v*21,u*8,25,.83+.21*sin(u*PI)];
    });
    oval(tint(color,.77),neck,12.63,0,3.29,3.96,3.32);
  }
  if(id==='gauge'){
    // Cal's tie has a pressed knot, a dimple and a brass clip.
    const blade=(u,v)=>{
      const h=blend(-22.87,12.31,u);
      const z=(v-.5)*(3.88+5.76*(1-u));
      const ease=.84+1.13*sin(PI*v)-.91*soft(v-.5,.11)*soft(h-10,4.91);
      return [...at(h,z,ease-1.39*soft(u,.152)),z,h,25,.88+.19*sin(PI*v)];
    };
    sheet(part,'#162354',26,12,blade);
    sheet(part,'#26366a',16,24,(u,v)=>{
      const a=2*PI*v,h=9.41+12.61*u;
      const w=(3.06+2.09*u+.96*sin(PI*u))*(1-.89*soft(u-1,.09));
      const z=Math.sin(a)*w;
      return [...at(h,z,1.28+2.89*cos(a)+.64*sin(u*PI)-1.06*ease((u-.81)/.19)),a*4,h,25,.91-.17*u];
    });
    tube(gold,.59,6,t=>at(-5.47+.33*t,(t-.51)*8.2,2.33));
    oval(gold,...at(-5.18,3.83,2.18),.89,1.24,1.11);
  }
  if(id==='flo')for(const s of [-1,1]){
    // The pocket welt sits flush on the side panel and stops above
    // the belt, leaving room for the forearm when she takes a spare.
    const opening=(t,v,d=0)=>{
      const y=-68.8-23.8*t+1.26*(1-2*t)*sin(PI*v);
      const lip=.38+.58*sin(PI*v)-.5*soft(v-.39,.12);
      return fabric(y,s*(.765-.14*t+.107*(v-.5)),lip+d);
    };
    sheet(part,'#152251',22,8,(t,v)=>opening(t,v),s>0);
    tube('#a6cdfa',.56,17,t=>opening(t,.75,.12));
    tube('#e4f2fa',.19,17,t=>opening(t,.73,.6));
  }
  if(has('braces')||id==='gauge')for(const s of sides){
    const gauge=id==='gauge';
    // Suspenders continue across the shoulder, below the folded collar.
    // Hold lateral distance from the neck and find the corresponding
    // height on the sloping yoke between the two attachment points.
    const high=10.49;
    const w=gauge?5.62:id==='alf'?7.66:6.87;
    const ridge=v=>.66+.61*sin(v*PI);
    const angle=(u,v,h)=>{
      const radius=fit.sections(h)[2];
      const z=.667*fit.sections(-3.61)[2]+(v-.5)*w;
      const a=.68+.08*sin(PI*u)+(v-.5)*w/radius;
      return blend(a,Math.asin(sat(z/radius)),ease((h+16)/18));
    };
    const strap=(u,v,d=0,back=false)=>{
      const h=blend(-96.83,high,u);
      const a=angle(u,v,h);
      const lift=ridge(v)+d-1.29*(1-ease(u/.019));
      return [...fabric(h,s*(back?PI-a:a),lift),u*108,v,27,.91+.21*sin(PI*v)];
    };
    for(const back of [false,true])sheet(part,trim,48,6,(u,v)=>strap(u,v,0,back),(s<0)!==back);
    sheet(part,trim,22,6,(u,v)=>{
      const a0=angle(1,v,high),a=blend(a0,PI-a0,u);
      const width=sin(a0)*fit.sections(high)[2]/sin(a);
      let lo=high,hi=yoke(a);
      for(let j=0;j<11;j++){
        const h=(lo+hi)*.5;
        if(fit.sections(h)[2]>width)lo=h;
        else hi=h;
      }
      return [...fabric(lo,a*s,ridge(v)),108+u*33,v,27,.91+.21*sin(PI*v)];
    },s<0);
    if(gauge)for(let j=0;j<25;j++){
      const t=(j+.65)/26;
      tube(ink,.19,3,u=>strap(t,.09+u*(j%5?.29:.56),.06));
    }
    for(const back of [false,true]){
      const buckle=(u,v)=>strap(.247+u*.057,v,.32,back).slice(0,3);
      for(const i of [0,1]){
        tube(gold,.51,5,t=>buckle(i,t));
        tube(gold,.51,6,t=>buckle(t,i));
      }
    }
  }
  if(has('scarf')){
    const lime='#93ac1c',shade='#6e8016';
    // Bias-cut silk wrapped around the stand and doubled through the knot.
    const wrap=(u,v)=>{
      const a=PI*(2*v-1),t=sin(a);
      // Lift the lower edge with the shoulder seam. Give the folded
      // points room to slide beneath the hem when either arm rises.
      const seat=yoke(a)+.81-1.52*soft(a,.59);
      const h=blend(seat,24.41+5.63*ease((Math.abs(a)-.33)/1.78),u)+.69*sin(3*a+u*4);
      const [x,,z]=stand(a,sat((h-yoke(a))/(rise(a)-yoke(a))));
      const fold=1.43*soft(Math.abs(a)-.78,.53)*soft(u,.27);
      const gather=soft(a-.08,1.3)*sin(PI*u);
      const pinch=sin(16*u+2.4*t+.72*sin(3*a));
      const r=fold+3.72+.76*sin(9.42*u+2.27*t)+1.37*sin(u*PI)+1.63*soft(a,.72)
        +.83*gather*pinch-.79*soft(u-1,.149)-.83*soft(a-.08,.32);
      const shine=.86+.24*sin(9.42*u+1.71*t)+gather*(.37*pinch-.13);
      return [x+r*cos(a),h,z+r*sin(a),v*99,u*14,25,shine];
    };
    sheet(part,lime,16,72,wrap);
    for(const top of [0,1])sheet(part,shade,3,72,(u,v)=>{
      const [x,h,z]=wrap(top,v);
      // Turn the silk inwards, into the shade around the neck.
      const drop=top?.58+1.19*ease(u):2.47;
      return [x-5.82*u*cos(PI*(2*v-1)),h-drop*u,z-5.82*u*sin(PI*(2*v-1)),v*99,u*6,25,.91-.61*ease(u)];
    },top===0);
    tube(shade,.43,47,v=>wrap(0,v));tube('#d4da6d',.31,47,v=>wrap(1,v));
    for(const s of sides){
      const tail=(u,v)=>{
        const h=14.11-u*(s===1?44.53:27.44)+u*(10.67*Math.hypot(v-.52,.06)-.83+4.37*(v-.5));
        // The long tail crosses in front of the short one. Both gather
        // at the knot before the edges can relax against the shirt.
        const centre=.111+(s===1?.31*u:-.29*u+.09*sin(u*3.76));
        const w=.133+.046*u-.079*(1-ease(u/.29));
        const a=centre+(v-.5)*w*2;
        const ripple=sin(3*PI*v+u*1.97-.79*sin(u*PI));
        const layer=s===1?(4.21-1.42*ease(u/.34))*(1-ease((u-.296)/.378)):2.11*(1-ease((u-.03)/.23));
        const lift=layer+1.54+(1-u)**2*4.8+(.34+.88*ease(u/.28))*ripple
          +.61*sin(PI*u)+1.21*soft(h+7,4)+1.04*u**5;
        return [...fabric(h,a,lift),u*39,v*12,25,.81+.32*ripple-.29*soft(u-.09,.13)];
      };
      sheet(part,lime,24,18,tail,true);
      sheet(part,shade,24,18,tail);
      for(const v of [0,1])tube(v?shade:'#d2db49',.26,18,t=>tail(t,v));
    }
    sheet(part,lime,12,28,(u,v)=>{
      const a=2*PI*v;
      const h=8.79+13.21*u-1.78*sin(a)*sin(PI*u);
      const r=(.19+5.87*sin(u*PI)**.29)*(1+.09*sin(4*a+1.7*u));
      const z=r*sin(a)+4.01-2.39*u;
      const pleat=1.28*sin(14.27*u+1.89*sin(a))*ease(11*Math.min(u,1-u));
      return [...at(h,z,7.44+(r+pleat)*cos(a)),v*30,u*14,25,.75+.27*pleat+.16*sin(a*4+.63)];
    });
  }

}
