// Suspended dust in the pub's window light, or foil under the rig. The
// camera passes through the cloud on its way to the player's mark.
import * as T from '../../vendor/three/three.module.min.mjs?v=183';

import { terrace } from './terrace.mjs?v=183';

export function beam(scene){
  const crowd=terrace(scene);
  const position=[],phase=[];
  for(let i=0;i<262;i++){
    const t=i/262;
    position.push(-288+406*t,170*Math.sin(158.54*i+1.23),210*Math.cos(37.67*i));
    phase.push(24.33*i,.5+.5*Math.sin(5234.46*i));
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geometry.setAttribute('seed',new T.Float32BufferAttribute(phase,2));
  const uniforms={seconds:{value:0},arena:{value:0}};
  const material=new T.ShaderMaterial({
    transparent:true,uniforms,depthWrite:false,
    vertexShader:`
      attribute vec2 seed;
      varying vec3 glint;
      uniform float seconds;
      uniform float arena;
      void main(){
        float t=seconds*(1.33+seed.y*.5);
        vec3 p=position;
        p.z+=5.*sin(t*.4+seed.x);
        p.y=mod(p.y+200.-t*(1.+3.*seed.y+arena*2.5),400.)-200.;
        vec4 local=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*local;
        float sparkle=pow(.5+.5*cos(t+seed.x*11.31),6.);
        float outOfFocus=abs(local.z+390.)/670.;
        float sun=1.-smoothstep(.0,153.,abs(p.z+p.y*.76));
        glint=vec3(.08+.54*sun+.25*arena,sparkle,seed.y);
        gl_PointSize=(2.4+seed.y*3.1+outOfFocus*12.+arena*1.3)*min(1.,500./abs(local.z));
      }
    `,
    fragmentShader:`
      uniform float arena;
      varying vec3 glint;
      void main(){
        float d=length(gl_PointCoord-vec2(.5));
        float halo=1.-smoothstep(.08,.49,d);
        float spark=1.-smoothstep(.06,.21,d);
        vec3 colour=mix(vec3(1.,.71,.34),mix(vec3(.4,.65,1.),vec3(1.,.28,.6),glint.z),arena);
        float a=glint.x*(.32+.62*glint.y)*(.48*halo+.46*spark);
        gl_FragColor=vec4(colour,a);
      }
    `
  });
  const flecks=new T.Points(geometry,material);
  scene.add(flecks);flecks.frustumCulled=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function air(t,arena,shot,age,stands){
    crowd.cue(t,shot,age,stands);
    flecks.visible=Number.isFinite(t)&&!reduced.matches;
    if(!flecks.visible)return;
    uniforms.seconds.value=t;
    uniforms.arena.value=arena?1:0;
  }
  return Object.assign(air,{venue:crowd.venue,frame:crowd.frame});
}
