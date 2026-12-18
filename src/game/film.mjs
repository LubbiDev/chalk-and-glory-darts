// The live visit and the fifth-speed deciding dart share the same clock,
// sights, handovers and scoring. An example landing never enters a match.
import {visitPace} from './visit-pace.mjs?v=165';
import {rivalEntry} from './entry.mjs?v=165';
import {fitGroup} from './grouping.mjs?v=165';
import {firstDart,turnBeat,rivalLaunch} from './actions.mjs?v=165';
import {gapForShot} from './tactics.mjs?v=165';
import {performer,dressVisit} from './exhibition.mjs?v=165';
import {BOT_PROFILES,chooseBotAimBed} from '../bots.mjs?v=165';
import {layoutVisitDartCoords,parseBedCode,resolveMatchDart,getRealOcheAdvice} from '../engine.mjs?v=165';

// Seconds after Stan's last 19 in the decider. The reverse shot
// shows Mick walking in with 141. The score already belongs to him.
export const REVERSE_TO_MICK=3.43;

const mark=t=>Math.round(t*1000)/1000;
const visit=3.6;
// Seconds after separation, before time is expanded for the replay.
export const followThrough=.145;
// The opposition waits on tops. Each player chooses their actual route,
// recalculating after the occasional stray listed after the starting score.
// Zero means a direct hit. This includes the five regulars from the pub.
const scenes={
  steady_eddie:101,big_dave:112,pub_shark:128,nervy_nigel:[60,0,'S20'],treble_hunter:140,
  sal:167,silk:121,dot:[109,'S20'],flash:141,kit:154,ice:170,gauge:152,chip:[100,'S20'],
  rory:[98,'S1'],len:120,mo:141,nell:138,marge:116,pip:134,brock:104,ida:117,reg:145,
  vera:[121,'S20'],basil:153,ezra:164,dino:153,nora:[100,0,'S20'],eli:140,pearl:150,rhea:160,
  frank:144,gus:[120,'S20'],ada:146,raf:158,pat:98,stan:[101,'S20'],ivy:121,vito:156,
  flo:161,tess:[113,'S20'],alf:[99,'S5'],joy:155,lex:150,remy:143,zap:142,sid:119,riff:141
};
const films=new Map();
const centre=()=>.5;
export function reviewVisit(id){
  if(!Object.hasOwn(scenes,id))return;
  if(films.has(id))return films.get(id);
  const scene=scenes[id], [from,...hits]=Array.isArray(scene)?scene:[scene];
  const bot=dressVisit(performer(id)||BOT_PROFILES[id],id==='remy'?2:1);
  const priorDarts=[],darts=[],away=40;
  let rem=from;
  for(let i=0;i<3;i++){
    const aim=chooseBotAimBed(bot,{rem,dartsLeft:3-i,rivalScore:away,priorDarts,rng:centre});
    const bed=parseBedCode(hits[i]||aim.code);
    const result=resolveMatchDart(rem,bed,{doubleIn:false,isIn:true,visitStartScore:from});
    const left=result.newScore;
    if(result.bust||result.doubledOut!==(i===2))throw Error('Invalid exhibition visit for '+id);
    darts.push({aimed:aim,bed,before:rem,left,isMatchDart:aim.value===rem});
    rem=left;
    priorDarts.push(bed.code);
  }
  const sights=layoutVisitDartCoords(priorDarts,{jitter:0,rng:centre});
  const prior=[];
  for(const [i,sight] of sights.entries()){
    const {x,y}=sight;
    const pose=rivalEntry(id,bot.visitNumber,i);
    if(!pose)continue;
    const dart={end:{x,y},rivalId:id,visitNumber:bot.visitNumber,...pose};
    fitGroup(dart,prior);
    const {entryPitch,entryYaw,entryRoll}=dart;
    sight.placement={x,y,entryPitch,entryYaw,entryRoll};
    prior.push(dart);
  }
  const reel={from,away,darts,sights,bot};
  films.set(id,reel);
  return reel;
}

// Follow the demonstrated line only while the player is on the same
// leave. An inside miss in the film is never an instruction to miss.
export function compareFinish(id,used,remaining,favourite){
  if(used!==1&&used!==2)return null;
  if(id==='121'){
    // The single is a safety net. Never prescribe it as the route.
    if(used===1&&remaining===61)return {shown:['T11','D14'],other:['S11','BULL'],
      text:'Stan aims at treble 11 for double 14. Single 11 still leaves the bull.'};
    if(used===2&&[28,50].includes(remaining)){
      const bull=remaining===50,code=bull?'BULL':'D14';
      return {shown:[code],other:[code],text:bull?'Centre bull wins it. The outer bull scores 25.':'Double 14 wins it.'};
    }
    return null;
  }
  // A player taking over Mick’s 104 sees his intended double, even
  // though the television camera recorded the dart outside its wire.
  const visit=id==='wire'?{bot:reviewVisit('flash').bot,
    darts:[null,{before:44,aimed:parseBedCode('S12')},{before:32,aimed:parseBedCode('D16')}]
  }:reviewVisit(id);
  if(!visit||visit.darts[used].before!==remaining)return null;
  const show=visit.darts.slice(used),next=show[0].aimed;
  const shown=next.value===remaining?[next.code]:show.map(d=>d.aimed.code);
  const other=getRealOcheAdvice(remaining,3-used,favourite).route;
  const line=shown.join(' → '),alt=other.join(' → ');
  const name=visit.bot.short[0]+visit.bot.short.slice(1).toLowerCase();
  return {shown,other,text:name+' goes '+line+'.'+(line===alt?'':' Or '+alt+'.')};
}

export function reviewPlan(tempo,id){
  const {darts,sights,bot,from,away}=reviewVisit(id)||reviewVisit('sal');
  // Match Ronnie's first lift and Rhea's quick third dart to their
  // live timing, including the time to collect each spare.
  const pace=id==='riff'||id==='rhea'?visitPace(bot,tempo,darts.map(d=>({...d,landed:d.bed}))):null;
  const lead=pace?.[0].lead??firstDart(tempo),beat=turnBeat(tempo);
  const gaps=pace?pace.map(d=>d.beat):darts.map((dart,i)=>gapForShot(bot,beat,dart,i,sights.slice(0,i).map(s=>s.code)));
  const at=[0,gaps[1],gaps[1]+gaps[2]],travel=rivalLaunch(bot.id,tempo).delivery.duration;
  // Keep impact and the deciding release locked to the same delivery.
  const featured=darts.length-1;
  // Hold the live finish through the impact, then leave the last
  // score visible through the slow-motion impact before the reaction.
  const replay=Math.round((visit+lead+at[2]+Math.max(.65,travel+.31))*10)/10;
  const separation=mark(replay+2.7),reaction=mark(Math.max(replay+4.4,separation+5*travel+.68));
  const chapters=[['Walk-on',0],['Visit',visit],['Release',replay],['Reaction',reaction]];
  const grip={start:mark(visit+lead+.103*gaps[1]),end:mark(visit+lead+.508*gaps[1])};
  return {chapters,grip,duration:mark(reaction+2.5),visit,replay,separation,reaction,lead,beat,at,gaps,
    darts,sights,featured,travel,from,away,bot};
}

export function reviewClock(seconds,tempo,id,plan=reviewPlan(tempo,id)){
  const {replay,separation,reaction,lead,at,gaps,sights,featured,travel}=plan;
  const segment=seconds<visit?0:seconds<replay?1:seconds<reaction?2:3;
  const time=segment===2?(seconds-separation)/5:seconds-visit-lead;
  // A floating point difference on a seek must not change ownership.
  const age=Math.abs(time)<1e-10?0:time;
  const elapsed=segment===2?age+at[featured]:age;
  const throws=sights.map((sight,i)=>{
    const delta=elapsed-at[i];
    return {t:Math.abs(delta)<1e-10?0:delta,beat:gaps[i],lead,sight,duration:travel};
  });
  const landed=throws.filter(d=>d.t>=travel-1e-10).length;
  const detailEnd=at.length>2?at[1]+gaps[2]*.55:at.at(-1)+travel;
  return {...plan,throws,age,elapsed,landed,segment,detailEnd};
}
