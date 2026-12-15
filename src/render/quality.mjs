// Budget scenery and render target cost only. The board texture, picking,
// throw simulation, release timestamps, HUD and replay do not change.
export const pixels=(dpr,level)=>Math.max(1,Math.min(Number(dpr)||1,[2,2,1.55,1.2,1][level]??2));
// CPU rasterisers can take several seconds to finish a multisampled
// full-screen frame. Don't wait for 120 of those frames to adapt. Keep
// the same canvas dimensions for hit testing. No renderer name is saved.
function cpuRaster(gl){
  try{
    const ext=gl?.getExtension('WEBGL_debug_renderer_info');
    return !!ext&&/SwiftShader|llvmpipe|softpipe|software rasterizer|basic render driver/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
  }catch{return false;}
}
export function budget(gl){
  const software=cpuRaster(gl);
  let level=software?4:0, strain=0, cool=0, next=0;
  return {
    software,
    get level(){return level;},
    sample(now,median,p95,safe){
      if(software||!Number.isFinite(now)||!safe||now<next||median<=0||median>100)return false;
      next=now+500;
      const slow=median>=21||p95>36;
      strain=slow?strain+1:Math.max(0,strain-1);
      cool=!slow&&median<=17.6&&p95<21?cool+1:0;
      const before=level;
      // Wait for sustained load. Return much more slowly to avoid oscillation.
      if(strain>=5&&level<4)level++;
      else if(cool>=48&&level>0)level--;
      if(level===before)return false;
      strain=cool=0;
      next=now+4000;
      return true;
    }
  };
}
