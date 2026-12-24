// Use backing-store pixels, bounded as a pair so the camera aspect stays intact.
export function menuRenderSize(w,h,density=1,scale=1){
 const d=Math.max(1,Number(density)||1),limit=Math.min(1,1280/Math.max(w*d,h*d));
 return {width:Math.max(64,Math.round(w*d*limit*scale)),height:Math.max(64,Math.round(h*d*limit*scale))};
}
// Adapt only to sustained live-menu load. A healthy 60 Hz display can recover.
export class MenuFrameBudget {
 constructor(){this.scale=1;this.resetTiming();}
 resetTiming(){this.samples=0;this.average=0;this.fast=0;this.slow=0;this.lastFrameStarted=null;this.frameMilliseconds=null;}
 record(milliseconds,frameStarted){
  if(!Number.isFinite(milliseconds)||milliseconds<0)return;
  const interval=this.lastFrameStarted==null?null:frameStarted-this.lastFrameStarted;
  if(interval>=250){this.resetTiming();this.lastFrameStarted=frameStarted;return;}
  this.lastFrameStarted=frameStarted;
  if(interval>0){this.frameMilliseconds=this.frameMilliseconds?this.frameMilliseconds*.8+interval*.2:interval;milliseconds=Math.max(milliseconds,interval);}
  this.average=this.samples?this.average*.9+milliseconds*.1:milliseconds;this.samples++;
  if(this.samples<30)return;
  this.slow=this.average>28?this.slow+1:0;
  this.fast=this.average<20?this.fast+1:0;
  if(this.slow>=30){this.scale=Math.max(.75,this.scale-.05);this.resetTiming();}
  else if(this.fast>=90){this.scale=Math.min(1,this.scale+.05);this.resetTiming();}
 }
}
