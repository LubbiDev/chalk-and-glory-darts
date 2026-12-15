// The fibres follow the pattern pieces. Coordinates are cut in the
// shirt's rest pose, so a moving cuff doesn't slide through its weave.
// The derivative of the weave controls how much survives at TV distance.
export const shirtFinish=`
  #ifdef USE_MAP
    // Warm key on the upturned planes, cool fill from the gallery.
    // Keep the ink visible in the fold at the base of a lifted arm.
    float key=dot(n,vec3(-.343,.539,.769));
    float plane=smoothstep(-.13,.83,key);
    float sheen=smoothstep(.868,.994,key);
    float fold=smoothstep(.52,.91,n.y);
    vec3 dye=diffuseColor.rgb;
    float roll=smoothstep(-.38,.58,n.y);
    // At grazing angles the weave scatters light along a fold.
    vec3 glint=min(.8*outgoingLight,max(vec3(.0),reflectedLight.directSpecular-vec3(.035)));
    outgoingLight-=glint*(1.-smoothstep(.07,.46,cont));
    outgoingLight*=.549+.308*plane+.163*roll;
    outgoingLight+=dye*(.043+.091*sheen+.15*fold);
    outgoingLight+=vec3(.009,.012,.019)*(sheen+.57*fold)*(.47+.53*cont);
    outgoingLight+=vec3(.004,.014,.022)*(1.-plane)*smoothstep(.21,.8,-n.x);
    outgoingLight+=vec3(.021,.034,.052)*rim*(.46+.81*plane);
    #if NUM_DIR_LIGHTS > 0 && !defined(PLAYER_ARM)
      // Restore a little of the broad studio key in the sleeve's
      // shadow. The normal still shapes the reflected light, even
      // when the forearm passes directly across the chest.
      vec3 panel=directionalLights[0].color*(RECIPROCAL_PI*.94)*max(0.,dot(n,directionalLights[0].direction));
      vec3 lost=max(vec3(.0),dye*panel-reflectedLight.directDiffuse);
      float cover=smoothstep(5.,23.,objectPt.x)*smoothstep(-8.,13.,-objectPt.y);
      float returnLight=.63*cover;
      outgoingLight+=returnLight*lost*(.76+.24*plane);
      vec3 wrap=dye*(.36+.43*plane+.17*roll);
      outgoingLight+=.44*cover*max(vec3(.0),wrap-outgoingLight);
    #endif
    // Fixed yarn coordinates keep the knit on a moving torso and sleeve.
    vec2 fabric=vec2((vMapUv.x-.5)*263.894,110.-128.*vMapUv.y);
    float width=max(length(dFdx(fabric)),length(dFdy(fabric)));
    if(stroke.z<8.5){
      float thread=sin(fabric.x*6.21)*sin(fabric.y*7.97);
      outgoingLight*=.966+.086*thread*(1.-smoothstep(.19,.41,width));
    }else{
      // The atlas places a sequin at every staggered yarn intersection.
      // Reflect a soft light from that same facet until a screen sample
      // spans the whole disc, then leave the average in the mipmap.
      vec2 point=fabric/vec2(1.8075,1.93);
      float row=floor(point.y+.5);
      point.x-=.426*sign(row)*mod(abs(row),2.);
      vec2 cell=floor(point+.5),q=point-cell;
      float seed=fract(52.982*fract(dot(cell,vec2(.06711,.00584))));
      float tilt=key+.71*(seed-.44);
      float reflection=smoothstep(.959,1.35,tilt);
      float gloss=1.-smoothstep(.011,.177,dot(q,q));
      float close=1.-smoothstep(.35,.94,width);
      vec3 light=mix(vec3(1.,.72,.34),vec3(.52,.81,1.),smoothstep(.0,.21,dye.b-dye.r));
      outgoingLight*=.884+.055*plane+.09*reflection*close;
      outgoingLight+=light*(.013*sheen+.53*gloss*reflection*close);
    }
  #endif
`;

export const tailoringFinish=`
  vec2 fabric=stroke.xy;
  if(stroke.z>26.5)fabric.y*=10.1;
  float grainWidth=max(length(dFdx(fabric)),length(dFdy(fabric)));
  float sharp=1.-smoothstep(.19,.71,grainWidth);
  float visible=1.-smoothstep(.49,1.31,grainWidth);
  vec2 yarn=fabric*vec2(1.04,1.43);
  vec2 tile=floor(yarn);
  float fleck=fract(52.982*fract(dot(tile,vec2(.06711056,.00583715))));
  float warp=cos(6.283*fract(yarn.x));
  float knit=sin(6.283*(yarn.y+.86*abs(fract(yarn.x)-.5)));
  float pile=sharp*(.15*knit+.072*warp)+visible*(fleck-.5)*.28;
  float sheen=pow(max(0.,dot(n,normalize(vec3(-.28,.71,.83)))),6.);
  float graze=.26*pow(1.-cont,1.44)+.21*max(0.,n.y);
  // Preserve deep navies and greens under the two studio kickers.
  vec3 wool=outgoingLight;
  if(stroke.z<21.5){
    // Herringbone on the fronts, chalk stripe on the inner waistcoat.
    float chevron=abs(fract(fabric.x*.2213)-.5)*4.5;
    float diagonal=sin(9.8*(chevron+fabric.y+.24*fleck));
    wool*=.82+visible*(.16*(fleck-.5))+.071*diagonal*sharp;
    wool+=vec3(.031,.032,.038)*(.04+graze+.14*sheen)*(.84+.43*fleck*visible);
    if(stroke.z>20.5){
      float dist=abs(fract((fabric.x+.11*sin(fabric.y*.21))/5.14)-.5)*5.14;
      float aa=clamp(.5*fwidth(fabric.x),.043,.971);
      float chalk=1.-smoothstep(.11-aa,.14+aa,dist);
      wool+=diffuseColor.rgb*vec3(3.85,2.72,1.26)*chalk*min(1.,.21/aa)*(.65+.34*fleck);
    }
  }else if(stroke.z<22.5){
    // Staggered diamond columns on a stockinette ground. Count in
    // courses from the V. The checks and the over-stitch share one cut.
    vec2 pos=(fabric+vec2(0.,22.6))/vec2(20.8,22.6);
    pos+=vec2(.0076,.019)*(knit+.71*warp)*sharp;
    vec2 cell=floor(pos+.5),local=pos-cell;
    float aa=clamp(.67*max(fwidth(pos.x),fwidth(pos.y)),.006,.14);
    float d=abs(local.x)+abs(local.y);
    float mask=1.-smoothstep(.501-aa,.501+aa,d);
    float turn=mod(cell.x+cell.y+20.,2.);
    float drop=mod(floor((cell.x-cell.y)*.5),2.);
    vec3 emerald=mix(vec3(.004,.042,.022),vec3(.012,.061,.037),turn);
    vec3 rust=mix(vec3(.48,.071,.014),vec3(.73,.291,.029),drop);
    vec3 dye=mix(emerald,mix(vec3(.016,.093,.058),rust,turn),mask);
    float thread=abs(abs(local.x)-abs(local.y));
    float stripe=1.-smoothstep(.009-aa,.012+aa,thread);
    float stitch=.79+.21*sharp*cos(74.*local.y);
    dye=mix(dye,vec3(1.,.66,.242),.88*stitch*stripe*min(1.,.027/aa));
    // Deep fibres, soft fuzz and the occasional bright strand.
    wool=wool*dye*(.86+1.31*pile)+(.42*graze+.012)*vec3(.029,.04,.038);
    wool+=.042*dye*sheen*(.35+visible*fleck);
  }else if(stroke.z<23.5){
    float rib=cos(4.19*fabric.x);
    wool*=.81+.19*visible*rib+pile;
    wool+=vec3(.021,.031,.024)*graze;
  }else if(stroke.z<24.5){
    float crossgrain=sin(fabric.x*15.)*sin(fabric.y*12.);
    wool*=.84+.07*crossgrain*sharp+.114*visible*(fleck-.5);
    wool+=vec3(.09,.081,.058)*graze;
  }else if(stroke.z<25.5){
    // Tight woven silk under the knot and pocket folds.
    float brocade=cos(6.1*(fabric.x+fabric.y))*cos(5.6*(fabric.x-fabric.y));
    wool*=.89+.21*sharp*brocade+.27*visible*(fleck-.5);
    float gloss=pow(max(0.,dot(n,normalize(vec3(-.33,.41,.78)))),19.);
    wool+=diffuseColor.rgb*(.64*gloss+.13*sheen);
    wool+=vec3(.096,.049,.042)*graze;
  }else if(stroke.z<26.5){
    // The standing collar uses the same fibre spacing as the shirt.
    wool*=.89+.65*pile;
    wool+=vec3(.066,.05,.033)*graze;
  }else{
    // Local cross-grain coordinates follow each turn of the facing.
    float atEdge=min(stroke.y,1.-stroke.y);
    float aa=clamp(.56*fwidth(stroke.y),.012,.26);
    float point=1.-smoothstep(.008,.021+aa,abs(atEdge-.113));
    float loops=cos(5.28*fabric.x);
    float thread=.74+.26*sharp*loops;
    float ridges=1.-smoothstep(.014,.076+aa,atEdge);
    float ribs=stroke.z>27.5?.19*visible*cos(4.38*fabric.x):0.;
    wool*=.91+.66*pile+ribs-.23*ridges+.26*thread*point;
    wool+=vec3(.035,.033,.037)*graze;
    wool+=vec3(.034,.028,.019)*thread*point;
  }
  outgoingLight=wool;
`;
