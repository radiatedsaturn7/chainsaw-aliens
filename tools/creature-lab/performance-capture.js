const percentile=(values,p)=>{if(!values.length)return null;const sorted=[...values].sort((a,b)=>a-b);return sorted[Math.min(sorted.length-1,Math.ceil(sorted.length*p)-1)];};
export function summarizeCreaturePerformance(samples){
 const intervals=samples.map(s=>s.frameMs),total=intervals.reduce((a,b)=>a+b,0),metric=key=>({p50:percentile(samples.map(s=>s[key]),.5),p95:percentile(samples.map(s=>s[key]),.95),max:samples.length?Math.max(...samples.map(s=>s[key])):null});
 return {frames:samples.length,measuredMs:total,averageFps:total>0?samples.length*1000/total:null,frameMs:metric('frameMs'),updateCpuMs:metric('updateMs'),drawSubmissionCpuMs:metric('drawMs'),over33ms:samples.filter(s=>s.frameMs>33.34).length};
}
export function captureCreaturePerformance(game,win,{durationMs=15000,metadata={},onComplete=()=>{}}={}){
 const samples=[],originalUpdate=game.update,originalDraw=game.draw,start=win.performance.now();let updateMs=0,drawMs=0,updates=0,draws=0,last=null,raf=null,ended=false,timer=null;
 const graphics=()=>{try{const gl=game.levelScene3D?.renderer?.getContext?.();if(!gl)return null;const debug=gl.getExtension('WEBGL_debug_renderer_info');return {renderer:gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER),vendor:gl.getParameter(debug?debug.UNMASKED_VENDOR_WEBGL:gl.VENDOR),version:gl.getParameter(gl.VERSION)};}catch{return null;}};
 const memory=()=>{const info=game.levelScene3D?.renderer?.info;return info?{resources:{...info.memory},lastDraw:{...info.render}}:null;},before=memory();
 function update(...args){const t=win.performance.now();try{return originalUpdate.apply(this,args);}finally{updateMs+=win.performance.now()-t;updates++;}}
 function draw(...args){const t=win.performance.now();try{return originalDraw.apply(this,args);}finally{drawMs+=win.performance.now()-t;draws++;}}
 function finish(reason='completed'){
  if(ended)return;ended=true;win.cancelAnimationFrame(raf);win.clearTimeout(timer);win.document.removeEventListener('visibilitychange',visibility);
  if(game.update===update)game.update=originalUpdate;if(game.draw===draw)game.draw=originalDraw;
  const report={version:1,kind:'creature-live-performance',reason,created:new Date().toISOString(),metadata,device:{userAgent:win.navigator.userAgent,devicePixelRatio:win.devicePixelRatio,graphics:graphics(),canvas:{width:game.canvas?.width,height:game.canvas?.height}},elapsedMs:win.performance.now()-start,summary:summarizeCreaturePerformance(samples),memoryBefore:before,memoryAfter:memory(),samples,limitations:['Browser animation-frame intervals and synchronous CPU timings only; GPU elapsed time is not measured.','Results describe this device, browser, viewport and encounter; no automatic mobile acceptance verdict.']};
  onComplete(report);return report;
 }
 function visibility(){if(win.document.hidden)finish('hidden');}
 function frame(now){
  if(ended)return;if(win.document.hidden){finish('hidden');return;}if(game.state!=='playing'){finish('not-playing');return;}
  if(last!==null&&updates&&draws){samples.push({frameMs:now-last,updateMs,drawMs,updates,draws});}
  last=now;updateMs=drawMs=updates=draws=0;
  if(now-start>=durationMs||samples.length>=3600){finish('completed');return;}raf=win.requestAnimationFrame(frame);
 }
 game.update=update;game.draw=draw;win.document.addEventListener('visibilitychange',visibility);raf=win.requestAnimationFrame(frame);timer=win.setTimeout(()=>finish('timeout'),durationMs+2000);
 return {cancel:()=>finish('cancelled')};
}
