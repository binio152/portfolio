/** Mobile profile is stable for one WebGL context, including orientation
 * changes. Narrow mouse-only desktop windows keep full desktop quality. */
export function mobileRenderProfile(){
 return matchMedia("(pointer: coarse) and (max-width: 1100px)").matches||
  (navigator.maxTouchPoints>0&&matchMedia("(max-width: 800px)").matches);
}
/** Pixel-budget reduction only: layout and screen rays always use CSS px.
 * Moving-frame downshifts are monotonic within a session; stationary
 * views restore the normal phone cap, not blurry at rest. */
export class MobileRenderBudget{
 private limit=1.2;
 private slow=0;
 private prior=0;
 pixelRatio(width:number,height:number,device:number,moving=true){
  return Math.min(device,moving?this.limit:1.2,Math.sqrt(470000/Math.max(1,width*height)));
 }
 resetTiming(){this.prior=0;this.slow=0}
 observe(now:number,cpuMs:number){
  const interval=this.prior?now-this.prior:0;this.prior=now;
  // Observe only continuous gesture/flight renders. >50ms or substantial
  // JS/WebGL submission time across several samples, not one stutter.
  // Two exceptionally slow (>100ms) frames may trigger a step sooner.
  if(!interval)return false;
  if(interval>100)this.slow+=3;else if(interval>50||cpuMs>27)this.slow++;else this.slow=Math.max(0,this.slow-2);
  if(this.slow>=6&&this.limit>.85){
   this.limit=Math.max(.85,this.limit-.15);this.slow=0;return true;
  }
  return false;
 }
}
