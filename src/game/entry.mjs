// The scored point is already known. This module has no access to it or
// the score. Signed elevation is from point to flight, in degrees. A
// positive figure always means tail up, for either throwing hand.
const rad=Math.PI/180;
const clip=(n,a,b)=>Math.max(a,Math.min(b,n));
const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;
const unit=n=>clip(finite(n),-1,1);
export const entryOptions=Object.freeze({
  natural:'By throw',high:'Tail up',level:'Level',low:'Tail down'
});
export const entryChoice=id=>Object.hasOwn(entryOptions,id)?id:'natural';
export const baseAngle=(key,pitch=.105)=>({high:15,level:0,low:-8})[entryChoice(key)]??finite(pitch,.105)/rad;
export const angleText=n=>Math.abs(n)<.5?'Level':Math.round(Math.abs(n))+'° '+(n>0?'up':'down');
export const angleClass=n=>Math.abs(n)<2?'level':n>0?'high':'low';

export function elevation({entryPitch,entryYaw=0}){
  return Math.asin(-Math.sin(entryPitch)*Math.cos(entryYaw))/rad;
}
export function angles(degrees,yaw=0,roll=0){
  const entryYaw=clip(finite(yaw),-.24,.24);
  const rise=Math.sin(clip(finite(degrees),-16.5,24)*rad);
  return {entryPitch:Math.asin(-rise/Math.cos(entryYaw)),entryYaw,entryRoll:finite(roll)};
}

// Each fictional player has a familiar resting angle, their own amount of
// variation, and a small bias across the line. These are art directions,
// not estimates of real throwing angles. Fast and slow deliveries occur in
// every family. A repeatable low tail is as valid as a repeatable high one.
const profiles={
  riff:[3.3,.56,1.92],
  sal:[16,.92,1],silk:[13,1.5,-1.8],dot:[8,.58,.4],flash:[-4,2,-1.2],
  kit:[10,1.65,1.6],ice:[.6,.7,-.2],gauge:[-6,.53,.3],chip:[17,1.14,-.9],
  rory:[7,2,2.2],len:[.4,.88,1.6],mo:[6,.8,.2],nell:[14,1.33,1.1],
  marge:[18,1.05,.55],pip:[7,1.17,-1.5],brock:[-1,.91,.7],ida:[1,1.2,-.8],
  reg:[-.7,1.75,1.6],vera:[.2,.68,-.72],basil:[18.5,1.3,2],ezra:[1,.76,-.65],
  dino:[9,1.65,1.4],nora:[11,.96,.9],eli:[8,1.8,-2.5],pearl:[15,.78,-.4],
  rhea:[-.5,.87,-.9],frank:[6,.95,-.7],gus:[11,1.95,1.7],ada:[-4.5,.65,-.24],
  raf:[-5,1.33,1.1],pat:[.2,.6,-.9],stan:[0,.89,.8],ivy:[1,1.04,.4],
  vito:[10,1.8,1.9],flo:[8,.74,-.8],tess:[-.4,.68,1.3],alf:[19,1,-1.25],
  joy:[12,1.32,-.5],lex:[.7,.66,-1],remy:[-6.5,.92,.45],zap:[.6,1.5,2.25],sid:[5.25,1.36,-1.7],
  big_dave:[14,2.78,1.54],steady_eddie:[.17,.74,.76],pub_shark:[-4,1.1,-.5],
  nervy_nigel:[12,3.1,-1.2],treble_hunter:[1,1.47,.65]
};
export function rivalEntry(id,visit=1,ordinal=0){
  if(!Object.hasOwn(profiles,id))return null;
  const [target,spread,lean]=profiles[id];
  const turn=Number.isSafeInteger(visit)&&visit>0?visit:1;
  // Only one player deliberately changes equipment. A visit-level drift
  // and a much smaller dart-level variation replace three unrelated rolls.
  const equip=id==='kit'?[0,-8,4][(turn-1)%3]:0;
  const seed=turn*2.409+id.charCodeAt(0)*.371+id.length*7+lean;
  const phase=seed*1.97+ordinal*1.752;
  const form=.51*Math.sin(seed)+.29*Math.cos(seed*1.373);
  const variance=spread*(1+.86*Math.max(0,Math.cos(seed*.869)-.5));
  const effect=target+equip+spread*form+variance*Math.sin(phase);
  const yaw=(lean+spread*(.57*Math.cos(phase)+.23*Math.sin(seed)))*rad;
  const roll=(seed*1.77+.47*Math.sin(phase*1.38))%(Math.PI/2);
  return {...angles(effect,yaw,roll),preferred:target+equip};
}

// Model a personal release using the line and height that the player
// actually committed. A controlled green stroke only nudges the tail.
// One late dart does not spoil the next one. No score random numbers or
// personal history are needed, and a slow pause carries no penalty.
function releaseAxis(value,width){
  const v=unit(value);
  const inside=clip(finite(width,.25),.02,.64);
  return Math.sign(v)*(.09*Math.min(1,Math.abs(v)/inside)+.91*Math.max(0,Math.abs(v)-inside)/(1-inside));
}
export function entrySample({key,pitch,u,v,hSweet,vSweet,side,slope,beat,left,precise}){
  return {
    key:entryChoice(key),preferred:baseAngle(key,pitch),
    across:releaseAxis(u,hSweet),height:releaseAxis(v,vSweet),
    step:unit(side)*finite(slope),hand:left?-1:1,
    hurried:beat?.label==='RUSHED',groove:beat?.streak===2,precise:!!precise
  };
}
export function playerEntry(sample,noise=0,lateral=0,roll=0){
  const {key,preferred,across,height,hand,step,groove,hurried,precise}=sample;
  const loose=Math.hypot(across,height);
  const slip=precise?0:(groove?.46:.8)+Math.min(1,loose)*2.1+(hurried?1.5:0);
  const degrees=preferred-8.2*height+1.55*across*hand+slip*unit(noise);
  const yaw=Math.atan(step)+rad*(hand*.4-4.9*across+slip*unit(lateral));
  return {...angles(degrees,yaw,roll),preferred,entryStyle:key};
}
