// A session-only estimate of input durations. No hit, score or aim is read.
// Keep this history outside shot exports. Its stamps are on the input clock.
const labels={timed:'Draw to pause',digital:'Press to release',flick:'Flick return',stick:'Stick push'};
const minimum=3,windowSize=6,capacity=96;
const finite=Number.isFinite;

// The trace mixes input events and paint frames. Repeated coordinates during
// a hold provide no new motion evidence. Require a point inside the return.
function returnMs(path,push){
  if(!Array.isArray(path)||path.length<3||path.length>192)return null;
  let peak=0;
  for(let i=0;i<path.length;i++){
    const p=path[i];
    if(!Array.isArray(p)||!finite(p[0])||p[0]<0||!finite(p[2])||i&&p[0]<=path[i-1][0])return null;
    if(p[2]>path[peak][2])peak=i;
  }
  const [end,,y]=path.at(-1);
  if(push!==undefined){
    // Use the controller's two interpolated crossings, never the arm animation.
    if(!finite(push)||push<=0||push>320||path[0][0]>end-push+1)return null;
    return path.some(([t,,h],i)=>i>0&&t>end-push&&t<end&&h>y&&h<path[i-1][2])?push:null;
  }
  const [bottom,,depth]=path[peak];
  // samplePath preserves point zero but evicts the next-oldest point at
  // capacity. Its first retained movement could already be mid-return.
  if(!peak||path.length===192&&peak===1||depth<=0||depth-y+1<.45*depth)return null;
  let last=peak,steps=0;
  for(let i=peak+1;i<path.length;i++){
    if(path[i][2]>=path[last][2])continue;
    // A gap without measured progress could be a pause or missing samples.
    if(path[i][0]-path[last][0]>240)return null;
    last=i;steps++;
  }
  return steps>=2?path[last][0]-bottom:null;
}

// Call only for a committed human Lab dart. 'end' is the lift event stamp,
// never the drawing frame, animation completion or later impact timestamp.
export function tempoSample(shot,{start,lock,end,interrupted=false,touch=false,secondPass=false}={}){
  if(!shot?.lab||shot.model||shot.bot||shot.cancelled||interrupted||!shot.execution)return null;
  if(!finite(start)||!finite(end)||start<0||end<=start||end-start>12000)return null;
  const {execution:e,input,delivery,hand}=shot;
  if(!delivery||!hand||e.release==='Held'||e.release==='Short pull')return null;
  let kind,elapsed;
  if(input==='Timed'||input==='Space'||input==='Button'){
    if(!finite(lock)||lock<=start||lock>end||e.stroke)return null;
    kind=input==='Timed'?'timed':'digital';
    // Digital draw to PAUSE is automatic, so measure the whole press.
    elapsed=(kind==='digital'?end:lock)-start;
    if(kind==='digital'&&elapsed<76)return null;
  }else if(input==='Flick'&&e.stroke&&!e.stick){
    kind='flick';elapsed=returnMs(shot.path);
  }else if(input==='Stick'&&e.stick&&finite(e.pushMs)){
    kind='stick';elapsed=returnMs(shot.path,e.pushMs);
  }else return null;
  if(!finite(elapsed)||elapsed<16||elapsed>end-start+1)return null;
  const device=kind==='timed'||kind==='flick'?touch?'touch':'pointer':input;
  const key=[kind,device,delivery,hand,!!shot.halfSpeed,kind==='digital'&&!!secondPass].join('/');
  return {kind,key,start,end,ms:Math.round(elapsed)};
}

function accepts(prev,s){
  return !!s&&Object.hasOwn(labels,s.kind)&&typeof s.key==='string'&&finite(s.start)&&finite(s.end)&&
    s.start>=0&&s.end>s.start&&s.end-s.start<=12000&&Number.isInteger(s.ms)&&s.ms>=16&&s.ms<=s.end-s.start+1&&
    (!prev||s.start-prev.end>=120);
}

// The shortest existing flight is 204 ms. Ignore an overlap, repeated
// delivery callback or second press in the first 120 ms after release.
export function addTempo(samples=[],sample){
  return accepts(samples.at(-1),sample)?[...samples.slice(1-capacity),sample]:samples;
}

function matching(samples,requireLatest=false){
  const valid=[];
  let accepted=false;
  for(const s of samples){
    accepted=accepts(valid.at(-1),s);
    if(accepted)valid.push(s);
  }
  if(requireLatest&&!accepted)return [];
  return valid.filter(s=>s.key===valid.at(-1).key).slice(-windowSize-1);
}
function summary(group){
  const kind=group.at(-1)?.kind??null;
  const sorted=group.map(s=>s.ms).sort((a,b)=>a-b);
  const count=sorted.length,needed=Math.max(0,minimum-count),mid=Math.floor(count/2);
  const ms=needed?null:Math.round((sorted[mid]+sorted[Math.floor((count-1)/2)])/2);
  return {kind,label:labels[kind]??'',count,needed,ms,spreadMs:needed?null:sorted.at(-1)-sorted[0]};
}

export function tempoReport(samples=[]){
  return summary(matching(samples).slice(-windowSize));
}

export function tempoCompare(samples=[]){
  const group=matching(samples,true);
  const latest=group.pop();
  if(group.length<minimum)return null;
  const {kind,label,count,ms}=summary(group);
  return {kind,label,count,priorMs:ms,latestMs:latest.ms,deltaMs:latest.ms-ms};
}
