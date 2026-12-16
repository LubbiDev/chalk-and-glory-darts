// Analysis runs on a completed visit. It only needs recorded shots.
// A mark in a different bed tells us nothing about the tail by itself.
import {BOARD_MM,bedToXY,resolveMatchDart,xyToBed,R_BOARD_EDGE} from '../engine.mjs?v=160';
import {angleText,elevation} from './entry.mjs?v=160';
import {retainedDart} from './review.mjs?v=160';
import {lineOfSight} from './footwork.mjs?v=160';

const finite=Number.isFinite;
const valid=p=>finite(p?.x)&&finite(p?.y);
const spread=list=>list.length>1?Math.max(...list)-Math.min(...list):null;
const same=(a,b)=>Math.abs(a-b)<1e-6;
const count=s=>s?.inVisit??(s?.lab?s.ordinal-1:3-s?.left);
const position=x=>!finite(x)?0:Math.min(1,Math.max(-1,x));
export function visitAt(log,index){
  const shot=log[index],used=count(shot);
  if(!shot||shot.model||!Number.isInteger(used)||used<0||used>2)return [];
  // Do not borrow a marker from another visit, even after a one-dart bust.
  let n=index;
  while(n>0&&count(log[n])>0&&count(log[n-1])===count(log[n])-1)n--;
  return log.slice(n,index+1);
}
// Restore the lie *before* a particular dart. A scoreboard can be valid
// without a record of the flight. Keep the arithmetic, never invent a
// marker, a contact angle or a previous visit to fill a gap in a save.
export function practicePosition(log,index){
  const shot=log[index];
  const side=[-1,0,1].includes(shot?.spot)?{startingSide:shot.spot}:{};
  if(!shot||shot.special||shot.model||shot.opening||shot.lab)return {};
  const used=3-shot.left,group=visitAt(log,index);
  if(![1,2].includes(used)||group.length!==used+1)return side;
  const visitStart=group[0].from,previous=[],pins=[];
  if(!Number.isInteger(visitStart)||visitStart<2||visitStart>170)return side;
  let from=visitStart,complete=true;
  for(let i=0;i<used;i++){
    const s=group[i],f=s.flight;
    if(s.special||s.model||s.lab||s.won||s.bust||s.left!==3-i||s.from!==from||
      s.ordinal!==shot.ordinal+i-used||!(/^(MISS|25|BULL|[SDT]([1-9]|1\d|20))$/).test(s.hit))return side;
    const r=resolveMatchDart(from,s.hit,{doubleIn:!!s.opening,isIn:!s.opening,visitStartScore:visitStart});
    if(r.bust||r.doubledOut||r.newScore!==s.after)return side;
    from=s.after;
    previous.push(s.hit);
    if(f?.embedded===false)continue;
    if(!retainedDart(s)){
      if(s.hit!=='MISS')complete=false;
      continue;
    }
    const {end,entryPitch,entryYaw,entryRoll}=f;
    if(![entryPitch,entryYaw,entryRoll].every(finite)||Math.hypot(end.x,end.y)>R_BOARD_EDGE||
      (xyToBed(end.x,end.y)?.code||'MISS')!==s.hit){
      complete=false;continue;
    }
    pins.push({kind:s.hit,x:end.x,y:end.y,entryPitch,entryYaw,entryRoll,setId:s.setId});
  }
  if(shot.from!==from)return side;
  return {...side,visitStart,previous,pins:complete?pins:[],scoreOnly:!complete};
}

export function lieRows(shots){
  return shots.slice(-3).map((shot,i)=>{
    const f=shot.flight;
    const resumed=shot.lab&&[1,2].includes(shot.resumed)?shot.resumed:0;
    const end=f?.end,number=count(shot)+resumed;
    const order=Number.isInteger(number)&&number>=0&&number<=2?number+1:i+1;
    const row={order,hit:shot.hit||'–',side:position(shot.spot),aim:shot.aim};
    // Darts placed before a retry can hide the mark. They count for
    // the view, never for the measured spread of the new throws.
    if(resumed&&Array.isArray(shot.placed)){
      row.markers=shot.placed.slice(0,resumed)
        .filter(p=>valid(p)&&[p.entryPitch,p.entryYaw,p.entryRoll].every(finite))
        .map(p=>({landed:true,end:{x:p.x,y:p.y},entryPitch:p.entryPitch,
          entryYaw:p.entryYaw,entryRoll:p.entryRoll,setId:p.setId}));
    }
    if(!f||shot.model||!valid(end)||!finite(f.entryPitch)||!finite(f.entryYaw))
      return {...row,label:'No angle'};
    if(!retainedDart(shot))return {...row,label:'Out'};
    const degree=elevation(f);
    const contact=f.contact==='flight'||f.contact==='barrel'?f.contact:null;
    const free=finite(f.freePitch)&&finite(f.freeYaw)?
      elevation({entryPitch:f.freePitch,entryYaw:f.freeYaw}):null;
    const dart={landed:true,end,entryPitch:f.entryPitch,entryYaw:f.entryYaw,
      entryRoll:f.entryRoll||0,setId:shot.setId,rivalId:shot.rivalId,visitNumber:shot.visitNumber};
    const aim=shot.aimPoint||shot.mark||shot.aimedXY;
    const point=valid(aim)?aim:typeof shot.aim==='string'&&/^(?:[TSD](?:[1-9]|1\d|20)|25|BULL)$/.test(shot.aim)
      ?bedToXY(shot.aim,{rng:()=>.5}):end;
    return {...row,point,dart,degree,free,contact,label:angleText(degree),preferred:f.preferred};
  });
}
export function lieSummary(rows){
  const placed=rows.filter(r=>r.dart);
  const span=spread(placed.map(r=>r.degree));
  const before=spread(placed.map(r=>r.free).filter(finite));
  let width=null;
  for(const {dart:{end:a}} of placed)for(const {dart:{end:b}} of placed)
    width=Math.max(width||0,Math.hypot(a.x-b.x,a.y-b.y)/BOARD_MM);
  if(placed.length<2)width=null;
  const targets=placed.map(r=>r.point);
  const steady=targets.every(p=>same(p.x,targets[0].x)&&same(p.y,targets[0].y));
  const mixed=new Set(placed.map(r=>r.preferred).filter(finite)).size>1;
  const touched=placed.some(r=>r.contact);
  let cue;
  if(!placed.length)cue='No dart stayed in the board with a recorded angle.';
  else if(span==null)cue='Compare two or three darts at the same spot to see how closely the tails line up.';
  else if(mixed)cue='You changed your usual angle. Try a visit with one setting to see what repeats.';
  else if(!steady)cue='You moved your aim. Try three at one spot to compare your grouping and your angles separately.';
  else if(touched&&finite(before)&&span>before+1)cue='The darts touched. Their tails settled further apart than the releases alone would suggest.';
  else if(span<=2)cue=width<=12?'Tight points and similar angles. See if you can repeat both on the next visit.':
    'Similar angles, points further apart. Keep your rhythm and pick a smaller mark.';
  else cue='The tails vary. Try the same pause and follow-through three times. See if the angle range narrows.';
  return {span,width,before,cue,touched,mixed,steady};
}
export function viewOf(rows,index,side){
  const row=rows[index];
  if(!row?.dart)return null;
  // Show the board as it was after this dart. Darts still in the hand
  // must never occlude the marker, even in a paused match replay.
  const darts=[...(row.markers||[]),...rows.slice(0,index+1).filter(r=>r.dart).map(r=>r.dart)];
  return {darts,point:row.point,side,lay:lineOfSight(darts,row.point,side)};
}
export function contactText(row){
  if(!row.dart)return row.label==='Out'?'No settled angle. The dart came out.':'No settled angle was recorded.';
  if(row.contact){
    const hit=row.contact==='flight'?'Flight contact':'Darts touched';
    return finite(row.free)&&angleText(row.free)!==row.label?
      hit+'. Before contact, '+angleText(row.free).toLowerCase()+'.':hit+'. The angle shown is where it settled.';
  }
  if(!finite(row.preferred))return 'This replay has a recorded lie but no intended angle.';
  return 'Usual lie · '+angleText(row.preferred)+'. No contact with another dart.';
}
