// Measured on the subdivided foreground hand. The three bends of each
// finger and its spread and roll stay in the same rig as the cast hands.
// A pressure finger never gets the decorative curl of a free finger.
const grips={
  2:{
    slide:[-.17,-.055,.086],
    angles:[
      [-2.3,-1.7,71.215,51,13.4],
      [-5.8,6.5,67.7,38.4,7.1],
      [-10.3,14,66.5,43.9,1],
      [-15.4,22.8,56.6,39.1,-3.9],
      [32,31.902,56,30,113]
    ],
    pads:[[.517,102,-.0048,.205,.22],[.475,-45,.0097,.154,.06]]
  },
  3:{
    slide:[-.065,0,.104],
    angles:[
      [-3.1,-1.7,72.177,49,14.5],
      [-3.6,9.8,82.618,50,10],
      [-8.5,15,67,42.5,-2.46],
      [-15.85,19.5,56.85,37.5,-4.28],
      [32.155,32.284,54.593,33.806,114.97]
    ],
    pads:[[.506,97,-.005,.18,.25],[.302,71,-.0059,.398,.396],[.479,-42,.0101,.081,.032]]
  },
  4:{
    // Three fingertips side by side use nearly the whole barrel.
    // Keep the ring pad behind the shoulder and the index off the stem.
    slide:[.071,.111,.152],
    angles:[
      [-3.3,-1.3,72.082,49,15.65],
      [-4.15,11.5,80.311,52,8.5],
      [-9.2,21,77.122,47,-5.6],
      [-16.7,18.6,56.7,34.4,-4.7],
      [32,33.498,62,24,113]
    ],
    pads:[[.499,95,-.0051,.17,.267],[.309,70,-.0057,.392,.374],
      [.166,48,-.0053,.11,.53],[.441,-46,.0093,.173,.04]]
  }
};

// On a forward grip the thumb supports the gap between the first two
// pads. Slide it back under the index at the stem end of a wide grip.
const forward={angles:[30,34.728,63,26,114],pad:[.402,-45,.00924,.082,.016]};
const back={angles:grips[2].angles[4],pad:grips[2].pads[1]};

// Read each turned metal mesh once. Different sets taper and scallop at
// different heights. The face of a soft pad rests on several ridges.
const shapes=new WeakMap();
function rings(geometry){
  const p=geometry?.attributes?.position;
  if(!p)return [];
  if(shapes.has(geometry))return shapes.get(geometry);
  const rows=new Map();
  // Each triangle of the merged lathe spans a pair of adjacent
  // rings. Keep the face between them, including the broad centre band.
  const radius=i=>Math.hypot(p.getX(i),p.getY(i));
  for(let i=0;i<p.count;i+=3){
    let a=i,b=i;
    for(let j=i+1;j<i+3;j++){
      if(p.getZ(j)<p.getZ(a))a=j;
      if(p.getZ(j)>p.getZ(b))b=j;
    }
    const z=p.getZ(a),w=p.getZ(b);
    if(z<.207||w>.689||w-z<1e-6||rows.has(z))continue;
    rows.set(z,[z,radius(a),w,radius(b)]);
  }
  const result=Array.from(rows.values());
  shapes.set(geometry,result);
  return result;
}

// The final pair in each pad row is the slope of the skin on either
// side of contact. Middle and ring each have a second, flatter facet.
function rise(i,count,pad,dz){
  const d=Math.abs(dz),lift=d*pad[dz<0?3:4];
  if(i===1&&dz>0){
    const [base,width]=count===3?[.004,.03]:[.00242,.023];
    return Math.min(lift,base+.49*Math.max(0,d-width));
  }
  if(i===2&&dz<0)return Math.min(lift,d<.025?.03*(.025-d):.41*(d-.025));
  if(i===4)return lift+.15*Math.max(0,d-.02);
  return lift;
}

// Each row starts with axial position, azimuth and change in radius per
// degree of flexion. Fit once on changing grip or dart. A second pass
// accounts for the small axial movement as the fingertip curls. The
// reference pad sits .031 off axis at rest, pressed .0014 into a ridge.
export function fitPinch(count,position,metal){
  const grip=grips[count],profile=rings(metal);
  const slide=grip.slide[position==='front'?0:position==='rear'?2:1];
  const angles=grip.angles.map(row=>row.slice()),pads=[];
  const support=count>2&&position==='front'?forward:count===4&&position==='rear'?back:null;
  if(support)angles[4]=support.angles.slice();
  for(let k=0;k<count;k++){
    const thumb=k===count-1,i=thumb?4:k;
    const pad=thumb&&support?support.pad:grip.pads[k];
    const [height,azimuth,rate]=pad;
    let flex=0,z=height+slide,radius=.0324;
    for(let pass=0;pass<2&&profile.length;pass++){
      const seat=height+slide+(thumb?.0035:-.00117)*flex;
      let best=0;
      for(const [a,ra,b,rb] of profile){
        if(a>seat+.04||b<seat-.04)continue;
        for(const at of [a,b,Math.max(a,Math.min(b,seat))]){
          if(Math.abs(at-seat)>.04)continue;
          const r=ra+(rb-ra)*(at-a)/(b-a);
          const contact=r-rise(i,count,pad,at-seat);
          if(contact>best){best=contact;radius=r;z=at;}
        }
      }
      if(best)flex=(best-.0324)/rate;
    }
    angles[i][thumb?1:2]+=flex;
    const a=azimuth*Math.PI/180;
    pads.push({key:thumb?'thumb':['index','middle','ring'][i],
      x:radius*Math.cos(a),y:radius*Math.sin(a),z:-z});
  }
  // The two-finger hold has a more open hand. Turn those loose
  // fingertips out a little so they also clear the low numbers.
  const roll=(count===2?.095:0)+.57*Math.max(0,-slide);
  return {count,position,metal,slide,angles,pads,roll};
}
