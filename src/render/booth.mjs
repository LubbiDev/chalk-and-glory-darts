// A two-shot driven entirely by the line clock. The caller owns playback,
// mounting, sizing and replays. No controls or timers live in the set.
import * as T from '../../vendor/three/three.module.min.mjs?v=122';
import {announcer} from './booth-cast.mjs?v=122';
import {direct} from './booth-action.mjs?v=122';
import {furniture,pencil,nib} from './booth-set.mjs?v=122';

function stage(scene){
  scene.background=new T.Color('#061c22');
  scene.add(new T.HemisphereLight(0xe2eefe,0x7387aa,.69));
  function light(hex,strength,x,y,z){
    const l=new T.DirectionalLight(hex,strength);
    l.position.set(x,y,z);scene.add(l);return l;
  }
  // Keep the main light above the desk so a gesture on the left
  // doesn’t cast a hand silhouette across the other caller’s forearm.
  const key=light(0xffe8d5,3.19,434,362,144);
  key.target.position.set(0,6,0);scene.add(key.target);
  Object.assign(key.shadow.camera,{left:-234,right:234,top:189,bottom:-182,near:182,far:942});
  key.shadow.camera.updateProjectionMatrix();
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  key.shadow.bias=-.00039;key.shadow.normalBias=.41;
  light(0xffc275,4.99,-4,2.31,3.1);
  light(0x78ccf6,4.94,-3.67,2.8,-2.9);
  light(0xcce7ff,.54,3.2,1.1,-3.3);
  light(0xffc690,.27,2.7,-2.1,-.31);
  const hall=new T.Mesh(new T.PlaneGeometry(1,1,16,1),new T.MeshBasicMaterial({toneMapped:false}));
  // Let the distant lights drift through the panes on a pullback.
  // Feather the projection at the two edges of the seating bowl.
  hall.material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vMapUv.x=mix(uv.x,vMapUv.x,4.*uv.x*(1.-uv.x));
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.001,.004,.005),smoothstep(.997,1.045,vMapUv.y));
    `);
  };
  scene.add(hall);
  return {key,hall,...furniture(scene)};
}

export function createBooth(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,16/9,5,1100);
  const gl=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});
  const canvas=gl.domElement;canvas.setAttribute('aria-hidden','true');
  gl.toneMapping=T.ACESFilmicToneMapping;
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  gl.info.autoReset=false;
  const {key,hall,hands,seat}=stage(scene);
  const images=new T.TextureLoader();
  let disposed=false;
  const atlas={map:{value:null},amount:{value:0}};
  const faces=new Promise(resolve=>{
    const texture=images.load('./assets/matchroom/booth/pair.webp?v=122',()=>{
      atlas.amount.value=1;resolve(true);
    },null,()=>resolve(false));
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    atlas.map.value=texture;
  });
  const venue=new Promise(resolve=>{
    const texture=images.load('./assets/matchroom/booth/gallery.webp?v=122',()=>{
      hall.visible=true;resolve(true);
    },null,()=>resolve(false));
    texture.colorSpace=T.SRGBColorSpace;
    hall.visible=false;hall.material.map=texture;
  });
  const cast=[announcer(scene,atlas,true),announcer(scene,atlas,false)];
  pencil(cast[0].arms[0].hand,hands);
  cast[1].seat=seat;
  const arms=cast.flatMap(actor=>actor.arms);
  // Local centres of the finger pads and the heel of the hand.
  // Des's writing hand is curled around the pencil throughout.
  const heel=[8.8,7.7,-7.2];
  const pads=[null,
    [[38.1,11.54,-2.55],[39.8,4.08,-2.21],[38.39,-.87,-2.2],[33.84,-6.23,-2.2],heel],
    [[38.16,10.7,-2],[40.42,4.51,-1.29],[38.72,-1.09,-1.15],[34.63,-5.5,-1.43],heel],
    [[37.98,11.2,-2.77],[39.7,4,-2.11],[38.59,-1.05,-1.54],[34.31,-6.5,-1.19],heel]
  ];
  const grip=[null,[24.1,8,-10],[23.3,4.1,-8.4],[17,-5.1,-5.3],heel];
  const ready=Promise.all([faces,venue]).then(([success])=>success&&!disposed);
  function frame({width=640,height=360,speaker='des',beat='call',time=0,duration=2.6,mouth=0,
    reduced=false,id='',continuing=false,line='',round,press,voiced=true,riseAt=0}={}){
    if(disposed||gl.getContext().isContextLost())return 0;
    if(width!==canvas.width||height!==canvas.height)gl.setSize(width,height,false);
    camera.aspect=width/height;
    direct(cast,camera,speaker,beat,time,duration,mouth,reduced,id,continuing,line,round,press,voiced,riseAt);
    for(let i=0;i<arms.length;i++){
      const {hand,side}=arms[i];
      hand.updateWorldMatrix(true,false);
      if(i===0)hands[0].copy(nib).applyMatrix4(hand.matrixWorld);
      for(let j=i===0?1:0;j<5;j++){
        const [x,y,z]=i===0?grip[j]:pads[i][j];
        hands[5*i+j].set(x,y,z*side).applyMatrix4(hand.matrixWorld);
      }
    }
    // The distant gallery always covers the back of the set, even at
    // the top of the crane move. The window frame has real parallax.
    // Preserve the horizontal two-shot on a tall phone overlay.
    // Keep the scenery zoom tied to the director's lens.
    const lens=camera.fov;
    if(camera.aspect<16/9-.003){
      camera.fov=Math.atan(Math.tan(lens*Math.PI/360)*16/(9*camera.aspect))*360/Math.PI;
    }
    const h=2*842*Math.tan(camera.fov*Math.PI/360)*Math.max(1,camera.aspect*9/16);
    hall.position.set(0,0,-820).applyQuaternion(camera.quaternion).add(camera.position);
    hall.quaternion.copy(camera.quaternion);
    hall.scale.set(h*16/9,h,1);
    const zoom=(lens-22.35)/6.81;
    hall.material.map.repeat.set(1+.094*zoom,1+.058*zoom);
    hall.material.map.offset.set(-.047*zoom-.00054*camera.position.z,.004*zoom);
    camera.updateProjectionMatrix();
    gl.info.reset();gl.render(scene,camera);
    return gl.info.render.calls;
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    const assets=new Set([atlas.map.value,key.shadow]);
    scene.traverse(o=>{
      if(o.isMesh){
        assets.add(o.geometry);assets.add(o.material);
        if(o.material.map)assets.add(o.material.map);
      }
    });
    for(const r of assets)r.dispose();
    scene.clear();gl.dispose();gl.forceContextLoss();
  }
  return {canvas,ready,frame,dispose,get draws(){return gl.info.render.calls;}};
}
