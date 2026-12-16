// A card lives only as long as its caller keeps it. A blank must be logged
// deliberately. Never treat an untouched visit or release time as zero.
const lock=Object.freeze,source=Symbol(),card=Symbol();
const options=labels=>lock(labels.map((label,i)=>lock([i,label])));
const pick=(key,label,labels)=>lock({key,label,kind:'pick',options:options(labels)});
const count=(key,label,n=3)=>pick(key,label,Array.from({length:n+1},(_,i)=>String(i)));
const hits=count('hits','Hits on target');
const darts=options(['Blank','1st','2nd','3rd']);
const visits=(n,field)=>Array.from({length:n},(_,i)=>field('v'+(i+1),'Visit '+(i+1)));
const fields={
  head:[count('shifts','Darts with a head shift'),hits],
  elbow:[count('matches','Darts matching the first',2),hits],
  rhythm:[lock({key:'marks',label:'Mark three releases',kind:'marks'}),hits],
  grouping:[count('pairs','Close pairs'),hits],
  doubles:visits(2,(key,label)=>lock({key,label,kind:'hits',options:darts})),
  scoring:visits(2,(key,label)=>lock({key,label,kind:'score',min:0,max:180})),
  checkouts:visits(3,(key,label)=>pick(key,label,['No out','Out only','As called'])),
  neutral:[lock({key:'first',label:'First hit',kind:'pick',options:darts})]
};
Object.values(fields).forEach(lock);
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const hitLine=n=>n+'/3 hits';
function result(focus,v){
  const h=v.hits;
  switch(focus){
    case 'head':return [v.shifts,h,v.shifts+'/3 with a shift · '+hitLine(h)];
    case 'elbow':return [v.matches,h,v.matches+'/2 matches · '+hitLine(h)];
    case 'grouping':return [v.pairs,h,v.pairs+'/3 close pairs · '+hitLine(h)];
    case 'rhythm':{
      const [a,b,c]=v.marks,x=b-a,y=c-b,d=Math.abs(x-y);
      return [d,h,'Gaps of '+x+' and '+y+' ms · '+d+' ms difference · '+hitLine(h)];
    }
    case 'doubles':{
      const n=v.v1.length+v.v2.length,p=n+Number(v.v1.includes(1))+Number(v.v2.includes(1));
      return [p,n,p+'/8 points · '+n+'/6 hits'];
    }
    case 'scoring':{
      const low=Math.min(v.v1,v.v2);
      return [low,0,'Lower visit '+low];
    }
    case 'checkouts':{
      const visits=[v.v1,v.v2,v.v3],p=sum(visits),n=visits.filter(Boolean).length;
      return [p,n,p+'/6 points · '+n+'/3 out · '+(p-n)+' as called'];
    }
    case 'neutral':{
      const p=v.first?4-v.first:0;
      return [p,0,p+(p===1?' point':' points')];
    }
  }
}
function delta(n,word){
  const unit=word+(/(ch|sh)$/.test(word)?'es':'s');
  if(!n)return 'Same number of '+unit+'.';
  return Math.abs(n)+(n>0?' more ':' fewer ')+(Math.abs(n)===1?word:unit)+'.';
}
function compare(focus,sets){
  const [[a,h],[b,k],[c]=[]]=sets.map(s=>result(focus,s.values));
  if(focus==='neutral')return a+' → '+b+' → '+c+'. '+(a+b+c)+'/9 points overall.';
  const change=(what,unit)=>what+(a===b?' stayed at '+b:(a<b?' rose by ':' fell by ')+Math.abs(b-a))+unit+'.';
  if(focus==='scoring')return change('The lower visit','');
  const word={head:'head shift',elbow:'match',grouping:'close pair'}[focus]||'point';
  const first=focus==='rhythm'?change('The gap difference',' ms'):delta(b-a,word);
  return first+' '+delta(k-h,focus==='checkouts'?'finish':'hit');
}
function makeSet(focus,index,values){
  const label=focus==='neutral'?'Try '+(index+1):index?'After':'Before';
  const complete=fields[focus].every(({key,kind})=>kind==='marks'?values[key]?.length===3:values[key]!==null);
  return lock({label,values:lock(values),complete,summary:complete?result(focus,values)[2]:''});
}
export function boardTracker(focus){
  const valid=typeof focus==='string'&&Object.hasOwn(fields,focus);
  if(!valid)focus='neutral';
  const values=Object.fromEntries(fields[focus].map(f=>[f.key,null]));
  const sets=Array.from({length:focus==='neutral'?3:2},(_,i)=>makeSet(focus,i,values));
  return lock({[card]:true,focus,fields:fields[focus],sets:lock(sets),complete:false,comparison:'',
    error:valid?'':'Choose an observation.'});
}

// Absolute times within a single clip, in whole milliseconds. An opaque
// per-load token ties marks to their clip without retaining any video data.
function addMark(prior,other,index,value,{clip,duration}){
  if(!(typeof clip==='symbol'||Number.isSafeInteger(clip)||typeof clip==='string'&&clip.trim())||
    !Number.isSafeInteger(duration)||duration<2)return 'Load a clip and wait for its duration.';
  if(!Number.isSafeInteger(value)||value<0||value>duration)return 'Mark a time inside the clip.';
  if(prior&&prior[source].clip!==clip)return 'Keep one clip per set or clear those marks first.';
  const shared=other?.[source].clip===clip;
  if((prior||shared)&&(prior||other)[source].duration!==duration)return 'Check the clip duration.';
  if(prior?.length===3)return 'All three releases are marked. Clear the marks to start again.';
  if(prior&&value<=prior.at(-1))return 'Mark a later release.';
  if(shared&&(index?value<=other.at(-1):value>=other[0]))return 'Mark the second set after the first.';
  const marks=[...(prior||[]),value];
  Object.defineProperty(marks,source,{value:lock({clip,duration})});
  return lock(marks);
}
// Carry a complete visit forward without losing its clip identity. The
// caller can still offer Undo by retaining the previous immutable card.
export function nextRound(state){
  if(!state?.[card]||!state.complete||state.error)return state;
  const fresh=boardTracker(state.focus);
  if(state.focus==='neutral')return fresh;
  const first=makeSet(state.focus,0,state.sets[1].values);
  return lock({...fresh,sets:lock([first,fresh.sets[1]])});
}

// Zero-based set. null clears a field. A doubles row takes a dart number
// to toggle (1, 2 or 3), or an explicit 0 to record no hits.
export function logBoard(state,index,key,value,meta){
  if(!state?.[card])return boardTracker();
  const {sets,fields,focus}=state,field=fields.find(f=>f.key===key);
  const fail=error=>lock({...state,error});
  if(!Number.isInteger(index)||index<0||index>=sets.length||!field)return fail('Choose a field on this card.');
  const {values}=sets[index],prior=values[key];
  if(value!==null){
    if(field.kind==='marks'){
      value=addMark(prior,sets[1-index].values[key],index,value,meta||{});
      if(typeof value==='string')return fail(value);
    }else if(field.kind==='score'){
      if(!Number.isInteger(value)||value<0||value>180||[163,166,169,172,173,175,176,178,179].includes(value))
        return fail('Enter a possible three-dart total from 0 to 180.');
    }else{
      if(!field.options.some(([n])=>n===value))return fail('Choose one of the buttons.');
      if(field.kind==='hits'){
        const next=!value?[]:prior?.includes(value)?prior.filter(d=>d!==value):[...(prior||[]),value].sort();
        value=value&&!next.length?null:lock(next);
      }
    }
  }
  const updated=sets.map((s,i)=>i===index?makeSet(focus,i,{...values,[key]:value}):s);
  const complete=updated.every(s=>s.complete);
  return lock({...state,sets:lock(updated),complete,comparison:complete?compare(focus,updated):'',error:''});
}
