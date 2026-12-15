// All distances are in the same board-plane units as the mesh.
// The scoring point is immutable. Close groups displace the tails alone.
const clamp=(v,limit)=>Math.max(-limit,Math.min(limit,v));
const dxAt=(d,z)=>d.end.x+z*Math.sin(d.entryYaw);
const dyAt=(d,z)=>d.end.y-z*Math.sin(d.entryPitch)*Math.cos(d.entryYaw);
const vane=(d,a)=>.132*Math.max(Math.abs(Math.cos(d.entryRoll-a)),Math.abs(Math.sin(d.entryRoll-a)));

export function spacing(a,b) {
  const barrel=Math.hypot(dxAt(a,.43)-dxAt(b,.43),dyAt(a,.43)-dyAt(b,.43));
  const x=dxAt(a,1.25)-dxAt(b,1.25),y=dyAt(a,1.25)-dyAt(b,1.25);
  const tail=Math.hypot(x,y);
  const angle=Math.atan2(y,x);
  const overlap=vane(a,angle)+vane(b,angle)-tail;
  const contact=barrel<.067?'barrel':overlap>0?'flight':'clear';
  return {contact,barrel,overlap,angle,tail};
}

// Search a short fan of entry angles. Prefer the smallest correction that
// clears both shafts, then the least compressed flights. No rescore or drift.
export function fitGroup(d,earlier) {
  const peers=earlier.filter(o=>!o.ephemeral&&!o.wireTink&&Math.hypot(o.end.x-d.end.x,o.end.y-d.end.y)<.56);
  if(!peers.length||d.ephemeral||d.wireTink)return 'clear';
  const cost=c=>{
    let penalty=0;
    for(const o of peers){
      const {barrel,overlap}=spacing(c,o);
      penalty+=Math.max(0,.067-barrel)**2*12+Math.max(0,overlap)**2;
    }
    return penalty;
  };
  const initial=peers.map(o=>spacing(d,o).contact);
  const contact=initial.includes('barrel')?'barrel':initial.includes('flight')?'flight':'clear';
  let best=cost(d);
  if(best<.00004)return contact;
  let pitch=d.entryPitch,yaw=d.entryYaw;
  const probe={...d};
  for(let i=0;i<20;i++){
    const angle=i*Math.PI/10;
    for(const amp of [.035,.075,.12,.165,.205]){
      probe.entryYaw=clamp(d.entryYaw+amp*Math.cos(angle),.24);
      probe.entryPitch=Math.max(-.34,Math.min(.07,d.entryPitch+amp*Math.sin(angle)));
      const v=cost(probe)+.05*amp*amp;
      if(v<best){best=v;pitch=probe.entryPitch;yaw=probe.entryYaw;}
    }
  }
  d.entryPitch=pitch;d.entryYaw=yaw;
  return contact;
}

// Distance from the shoulder of a pressed flight, half span. The
// renderer and the four-vane sight test use the same outline.
export const vaneProfile=[
    [0,.00035],[.005,.011],[.018,.032],[.04,.066],[.063,.097],[.081,.116],[.09,.119],
    [.11,.122],[.13,.124],[.15,.126],[.17,.128],[.19,.130],[.21,.132],[.23,.133],
    [.25,.134],[.27,.135],[.29,.1352],[.31,.135],[.33,.134],[.342,.133],[.35,.132],
    [.357,.127],[.37,.110],[.4,.069],[.424,.034],[.429,.028],[.43,.024]
  ];
