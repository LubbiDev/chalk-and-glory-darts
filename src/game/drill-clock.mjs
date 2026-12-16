// A running interval ends at release, before the flight and camera change.
// Keep the fraction of a millisecond across stops to avoid drift over a leg.
export function activeClock(now){
  let interval=null,stored=0;
  function read(t=now()){
    return stored+(interval===null?0:Math.max(0,t-interval));
  }
  function pause(){
    stored=read();
    interval=null;
    return Math.floor(stored);
  }
  function resume(){
    if(interval===null)interval=now();
  }
  function reset(ms=0){interval=null;stored=ms}
  function take(){
    const ms=pause();
    stored-=ms;
    return ms;
  }
  return {pause,resume,reset,take,get active(){return interval!==null},get ms(){return Math.floor(read())}};
}
export function clockText(ms){
  const s=Math.max(0,Math.ceil(ms/1000));
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
