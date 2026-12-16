// The fibres follow the pattern pieces. Coordinates are cut in the
// shirt's rest pose, so a moving cuff doesn't slide through its weave.
// The derivative of the weave controls how much survives at TV distance.
export const shirtFinish=`
  #ifdef USE_MAP
    // Warm key on the upturned planes, cool fill from the gallery.
    // Keep the ink visible in the fold at the base of a lifted arm.
    float key=dot(n,vec3(-.343,.539,.769));
    float plane=smoothstep(-.13,.83,key);
    float sheen=smoothstep(.73,.985,key);
    float fold=smoothstep(.52,.91,n.y);
    vec3 dye=diffuseColor.rgb;
    float roll=smoothstep(-.38,.58,n.y);
    float dyeL=dot(dye,vec3(.33,.59,.08));
    float dark=1.-smoothstep(.019,.28,dyeL);
    float shape=smoothstep(.16,.66,cont);
    // Bound the white reflection on a dark, rough panel without
    // flattening the print or the cast shadow of the forearm.
    vec3 reflection=min(.74*outgoingLight,reflectedLight.directSpecular);
    outgoingLight-=reflection*(.37+.36*dark);
    float light=smoothstep(-.15,.84,n.y)*shape;
    float shade=1.-smoothstep(-.47,.12,n.y);
    outgoingLight*=(.579+.41*plane+.098*roll)*(.897+.208*plane);
    outgoingLight*=1.+.071*light-.111*shade;
    // A trace of the lights in the raised fibres turns with the cloth.
    float body=(.76+.18*roll+.16*plane);
    float nap=(1.+.15*detail*(tooth-.5))*(.84+.16*strokeLight);
    vec3 brush=(vec3(.016,.011,.009)+.32*dye)*nap;
    outgoingLight+=brush*shape*(.45*sheen+.84*light);
    float grazing=pow(1.-cont,2.)*(.41+.59*plane);
    outgoingLight+=vec3(.019,.027,.046)*(grazing+.44*fold+.44*sheen);
    outgoingLight+=vec3(.024,.017,.012)*fold*(.38+.22*n.x);
    outgoingLight+=dye*(.093+.1*light+.095*fold);
    outgoingLight+=.38*max(vec3(0.),dye*body*.54-outgoingLight);
    #if NUM_DIR_LIGHTS > 0 && !defined(PLAYER_ARM)
      // Restore a little of the broad studio key in the sleeve's
      // shadow. The normal still shapes the reflected light, even
      // when the forearm passes directly across the chest.
      vec3 panel=directionalLights[0].color*(RECIPROCAL_PI*.94)*max(0.,dot(n,directionalLights[0].direction));
      vec3 lost=max(vec3(.0),dye*panel-reflectedLight.directDiffuse);
      float cover=smoothstep(5.,23.,objectPt.x)*smoothstep(-8.,13.,-objectPt.y);
      float returnLight=.54*cover;
      outgoingLight+=returnLight*lost*(.76+.24*plane);
      vec3 wrap=dye*(.36+.43*plane+.17*roll);
      outgoingLight+=.326*cover*max(vec3(.0),wrap-outgoingLight);
      // The arm shields both the inside of the seam and the folds
      // just below. Keep the low fill in the dye on the front panel.
      float side=.5*abs(fract(2.*vMapUv.x)-.5);
      float pit=(1.-smoothstep(.037,.142,side))*(1.-smoothstep(8.,35.,abs(objectPt.y+22.)));
      outgoingLight*=1.-.53*pit;
      outgoingLight+=.056*cover*dye*(1.-pit);
      // Shadow in the returning fold of the front panel. Reserve the
      // bright grazing light for the outward turn of the cloth.
      float fall=smoothstep(.035,.251,-n.y);
      float under=cover*fall*(1.-.62*pit);
      outgoingLight*=1.-.26*under;
      outgoingLight+=dye*(.082*cover*smoothstep(.19,.64,n.y));
    #endif
    // Fixed yarn coordinates keep the knit on a moving torso and sleeve.
    vec2 fabric=vec2((vMapUv.x-.5)*263.894,110.-128.*vMapUv.y);
    float width=max(length(dFdx(fabric)),length(dFdy(fabric)));
    if(stroke.z<8.5){
      // Micromesh piqué in alternating rows. The derivative is
      // measured in pattern space to avoid fizz at playing distance.
      vec2 yarn=fabric*vec2(.786,1.19);
      float visibility=1.-smoothstep(.19,.69,width);
      float twill=cos(6.283*(yarn.x+.29*cos(3.142*yarn.y)));
      float lock=cos(6.283*yarn.y);
      outgoingLight*=.986+.078*visibility*(.78*twill+.47*lock);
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
  // On the collar the grain runs back towards the neck. Give the
  // fall its full length in yarn coordinates, separate from the tape.
  bool leaf=stroke.z>26.5&&stroke.y<0.;
  if(stroke.z>26.5)fabric.y*=leaf?-18.6:10.1;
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
    // The inner lining is shielded from the strong studio rim light.
    if(stroke.z>26.125)wool=mix(wool,diffuseColor.rgb*(.54+.16*pile),.88);
  }else{
    // Local cross-grain coordinates follow each turn of the facing.
    float atEdge=leaf?-stroke.y:min(stroke.y,1.-stroke.y);
    float aa=clamp(.56*fwidth(stroke.y),.012,.26);
    float point=1.-smoothstep(.008,.021+aa,abs(atEdge-.113));
    float loops=cos(5.28*fabric.x);
    float thread=.74+.26*sharp*loops;
    float ridges=1.-smoothstep(.014,.076+aa,atEdge);
    float ribs=stroke.z>27.5?.19*visible*cos(4.38*fabric.x):0.;
    wool*=.916+.62*pile+ribs-.27*ridges+.35*thread*point;
    wool+=vec3(.035,.033,.037)*graze;
    if(leaf){
      // Soft roll through the neck seam, with one row of stitches
      // near the hem. Keep the yarn diffuse even under the key light.
      float turn=dot(n,normalize(vec3(-.29,.64,.79)));
      float face=smoothstep(-.19,.78,turn);
      float roll=smoothstep(.72,1.,atEdge);
      // Return-stitch the leading edges. The stitch and the pressed
      // groove below it merge into one narrow turn at TV distance.
      float side=min(fabric.x,133.-fabric.x);
      float gate=1.-smoothstep(.32,1.18,grainWidth);
      float seam=1.-smoothstep(.057,.21+.73*grainWidth,abs(side-.91));
      float thread=.54+.36*sharp*cos(4.9*fabric.y);
      float fold=1.-smoothstep(.19,1.17,side);
      wool*=.83+.18*face-.18*roll-.19*fold+.11*gate*thread*seam;
      wool+=diffuseColor.rgb*(.064*face+.031*graze);
    }
    // A lock stitch takes the colour of its thread. Avoid a white
    // printed stripe on a dark placket, or blown-out shirt points.
    wool+=vec3(.017,.015,.013)*thread*point;
    float face=dot(wool,vec3(.33,.59,.08));
    wool/=(1.+.47*smoothstep(.39,1.37,face));
  }
  outgoingLight=wool;
`;
