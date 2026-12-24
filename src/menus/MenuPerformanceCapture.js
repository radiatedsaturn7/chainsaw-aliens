// Instantiated only by an explicit startPerformanceCapture call. No global
// observers, clocks, hooks, or recording are installed by importing this module.
const clock=()=>globalThis.performance?.now?.()??Date.now();
const percentile=(values,p)=>values.length?[...values].sort((a,b)=>a-b)[Math.min(values.length-1,Math.floor(values.length*p))]:0;
const bounded=(value,fallback,max)=>Number.isFinite(value)?Math.max(1,Math.min(max,Math.floor(value))):fallback;
export class MenuPerformanceCapture {
 constructor(player,{now=clock,detailed=false,durationMs=detailed?60000:120000,maxFrames=8000,maxSpans=100000,observe=true,onStop=null,getRenderer=()=>null,layer=null}={}){
  this.editor=player;this.game=player.game;this.now=now;this.detailed=detailed;this.durationMs=bounded(durationMs,120000,120000);this.maxFrames=bounded(maxFrames,8000,8000);this.maxSpans=bounded(maxSpans,100000,200000);this.getRenderer=getRenderer;this.layer=layer;this.onStop=onStop;
  this.active=true;this.started=now();this.epochStarted=Date.now();this.frames=[];this.stack=[];this.restores=[];this.seen=new WeakMap();this.spans=[];this.names=[];this.nameIds=new Map();this.droppedSpans=0;this.longTasks=[];this.loads=[];this.gpuPending=[];this.gpuStatus='unavailable';
  this.metadata={kind:'menu',mode:detailed?'detailed':'standard',menu:player.flow?.document?.name,startedAt:new Date(this.epochStarted).toISOString(),epochStartedMs:this.epochStarted,device:{userAgent:globalThis.navigator?.userAgent||null,pixelRatio:globalThis.devicePixelRatio||1}};
  const capture=this;
  this.hook(this.game,'update',original=>function(...args){capture.begin();return capture.time('game.update',original,this,args);});
  this.hook(this.game,'draw',original=>function(...args){capture.begin();try{return capture.time('game.draw',original,this,args);}finally{capture.finish();}});
  this.wrap(player,'update','menu.update');this.wrap(player,'draw','menu.draw');
  this.wrap(player.resources,'stockCar','menu.carLookup');
  this.wrap(player.resources,'paintCatalogStill','menu.catalogStill');
  this.wrap(player.resources?.carPreview,'draw','menu.carPreview');
  this.wrap(player.resources?.carPreview,'drawSprite','menu.carSprite');
  this.wrap(player.screenTransition,'draw','menu.transitionDraw');
  this.hook(player.resources,'prepareScreen',original=>function(...args){
   const start=capture.now(),screen=args[1]?.id;
   const done=error=>{if(capture.active&&capture.loads.length<200)capture.loads.push({screen,startMs:start-capture.started,durationMs:capture.now()-start,error:error?String(error.message||error):null});};
   try{const result=original.apply(this,args);if(result?.then)result.then(()=>done(),done);else done();return result;}catch(error){done(error);throw error;}
  });
  this.wrap(this.game,'drawDisplayModeFilter','menu.displayFilter');
  this.wrap(layer,'present','menu.nativeLayer');this.wrap(layer,'snapshot','menu.transitionSnapshot');
  if(observe&&globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask'))try{
   this.observer=new PerformanceObserver(list=>{for(const e of list.getEntries())if(this.longTasks.length<200)this.longTasks.push({startMs:e.startTime-this.started,durationMs:e.duration});});this.observer.observe({type:'longtask',buffered:false});
  }catch{}
  this.deadline=setTimeout(()=>this.stop('duration'),this.durationMs);this.deadline.unref?.();
 }
 hook(object,key,make){
  if(!this.active||!object||typeof object[key]!=='function'||this.seen.get(object)?.has(key))return;
  let keys=this.seen.get(object);if(!keys)this.seen.set(object,keys=new Set());keys.add(key);
  const own=Object.hasOwn(object,key),original=object[key],wrapped=make(original);object[key]=wrapped;
  this.restores.push(()=>{if(object[key]===wrapped){if(own)object[key]=original;else delete object[key];}});
 }
 wrap(object,key,phase){const capture=this;this.hook(object,key,original=>function(...args){return capture.time(phase,original,this,args);});}
 time(name,fn,receiver,args){
  if(!this.active||!this.current)return fn.apply(receiver,args);
  const row=this.current,entry={at:this.now(),children:0},depth=this.stack.length;this.stack.push(entry);
  let span;
  if(this.detailed){if(this.spans.length<this.maxSpans){if(!this.nameIds.has(name)){this.nameIds.set(name,this.names.length);this.names.push(name);}span=[this.nameIds.get(name),entry.at-this.started,0,0,row.index,depth];this.spans.push(span);}else this.droppedSpans++;}
  try{return fn.apply(receiver,args);}finally{
   const elapsed=Math.max(0,this.now()-entry.at),self=Math.max(0,elapsed-entry.children);this.stack.pop();if(this.stack.length)this.stack.at(-1).children+=elapsed;
   const phase=row.phases[name]||={inclusiveMs:0,selfMs:0,calls:0};phase.inclusiveMs+=elapsed;phase.selfMs+=self;phase.calls++;
   if(span){span[2]=elapsed;span[3]=self;}
  }
 }
 begin(){
  if(!this.active)return;
  if(this.game.state!=='menu-player'){this.stop('menu-exited');return;}
  if(globalThis.document?.hidden||this.editor.paused){this.previousFrameAt=null;return;}
  if(this.current)return;
  const at=this.now();if(at-this.started>=this.durationMs){this.stop('duration');return;}
  if(this.previousFrameAt!=null&&this.frames.length)this.frames.at(-1).intervalMs=at-this.previousFrameAt;this.previousFrameAt=at;
  this.current={index:this.frames.length,atMs:at-this.started,wallClockMs:this.epochStarted+at-this.started,intervalMs:null,phases:{},gpuMs:null,gpuSamples:0,context:{screen:this.editor.flow?.screen?.id||null,menu:this.editor.flow?.document?.name||null,transition:!!this.editor.screenTransition?.active,preparing:!!this.editor.pendingScreenEntry}};
  const start=this.now();this.attach();this.current.recorderSetupMs=this.now()-start;
 }
 attach(){
  const scene=this.getRenderer();if(!scene)return;
  this.wrap(scene,'render','cinematic.scene');this.wrap(scene,'animateActor','cinematic.animation');
  const capture=this,r=scene.renderer;
  if(!this.metadata.graphics)try{const gl=r?.getContext?.(),ext=gl?.getExtension?.('WEBGL_debug_renderer_info');this.metadata.graphics={renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,vendor:ext?gl.getParameter(ext.UNMASKED_VENDOR_WEBGL):null,gpuTiming:'WebGL queries only; browser compositor excluded'};}catch{this.metadata.graphics={renderer:null};}
  this.hook(r,'render',original=>function(...args){return capture.time('webgl.submit',function(){if(capture.current)capture.current.webglSubmissions=(capture.current.webglSubmissions||0)+1;const query=capture.gpuBegin(r);try{return original.apply(r,args);}finally{capture.gpuEnd(query);}},null,[]);});
  if(this.detailed){
   this.wrap(scene.scene,'updateMatrixWorld','three.worldMatrices');
   for(const key of ['texImage2D','texSubImage2D','bufferData','bufferSubData','compileShader','linkProgram'])try{this.wrap(r?.getContext?.(),key,`webgl.${key}`);}catch{}
  }
 }
 gpuBegin(renderer){
  try{
   this.pollGPU();if(!this.current||this.gpuPending.length>=8)return null;
   const gl=renderer.getContext?.();if(!gl?.createQuery){this.gpuStatus='unsupported';return null;}
   if(this.gpuGL!==gl){this.clearGPU();this.gpuGL=gl;this.gpuExt=gl.getExtension('EXT_disjoint_timer_query_webgl2');this.gpuStatus=this.gpuExt?'available':'unsupported';}
   const ext=this.gpuExt;if(!ext||gl.isContextLost?.()||gl.getParameter(ext.GPU_DISJOINT_EXT)||gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY))return null;
   const query=gl.createQuery();if(!query)return null;gl.beginQuery(ext.TIME_ELAPSED_EXT,query);return {gl,ext,query,row:this.current};
  }catch{this.gpuStatus='query-error';return null;}
 }
 gpuEnd(item){if(!item)return;try{item.gl.endQuery(item.ext.TIME_ELAPSED_EXT);this.gpuPending.push(item);}catch{try{item.gl.deleteQuery(item.query);}catch{}this.gpuStatus='query-error';}}
 pollGPU(){try{
  if(!this.gpuPending.length)return;
  if(this.gpuGL.isContextLost?.()||this.gpuGL.getParameter(this.gpuExt.GPU_DISJOINT_EXT)){this.gpuStatus='disjoint-results-discarded';this.clearGPU();return;}
  this.gpuPending=this.gpuPending.filter(item=>{if(!item.gl.getQueryParameter(item.query,item.gl.QUERY_RESULT_AVAILABLE))return true;const ns=item.gl.getQueryParameter(item.query,item.gl.QUERY_RESULT);if(Number.isFinite(ns)){item.row.gpuMs=(item.row.gpuMs||0)+ns/1e6;item.row.gpuSamples++;}item.gl.deleteQuery(item.query);return false;});
 }catch{this.gpuStatus='query-error';this.clearGPU();}}
 clearGPU(){for(const item of this.gpuPending)try{item.gl.deleteQuery(item.query);}catch{}this.gpuPending=[];}
 finish(){
  if(!this.current)return;
  const scene=this.getRenderer(),info=scene?.renderer?.info?.render,row=this.current;
  if(this.detailed&&this.layer?.diagnostics&&row.atMs>=(this.nextLayerSample||0)){row.context.layers=this.layer.diagnostics();this.nextLayerSample=row.atMs+1000;}
  row.context.pendingResources=[...(this.editor.resources?.pending?.keys?.()||[])].slice(0,20);
  row.context.transitionHold=!!this.editor.screenTransition?.hold;
  row.context.setting=scene?.setting||null;row.context.native3D=!!this.layer?.isActive(this.game.canvas);row.context.renderTarget=scene?{width:scene.canvas.width,height:scene.canvas.height}:null;
  row.work={webglSubmissions:row.webglSubmissions||0,drawCalls:row.webglSubmissions?(info?.calls??null):0,triangles:row.webglSubmissions?(info?.triangles??null):0};this.frames.push(row);this.current=null;
  if(this.frames.length>=this.maxFrames)this.stop('frame-limit');
 }
 stop(reason='manual'){
  if(!this.active)return;this.active=false;this.reason=reason;this.stopped=this.now();clearTimeout(this.deadline);
  this.pollGPU();this.clearGPU();this.observer?.disconnect();for(const restore of this.restores.reverse())restore();this.restores=[];
  // A stop can occur inside an instrumented call. Publish its report after the
  // current synchronous frame has unwound, never midway through a timing span.
  if(this.onStop)queueMicrotask(()=>{try{this.onStop(this);}catch(error){this.uploadState='failed';this.uploadError=error.message;}});
 }
 report(){
  if(this.active)throw new Error('Stop menu capture before preparing a report');
  if(this.completedReport)return this.completedReport;
  const phases={},screens={};
  for(const row of this.frames){const key=row.context.screen||'unknown';(screens[key]||=[]).push(row);for(const [name,p] of Object.entries(row.phases)){const a=phases[name]||={inclusive:[],self:[],calls:0};a.inclusive.push(p.inclusiveMs);a.self.push(p.selfMs);a.calls+=p.calls;}}
  const intervals=rows=>{const values=rows.map(r=>r.intervalMs).filter(v=>Number.isFinite(v)&&v>0);return {samples:values.length,averageFps:values.length?1000*values.length/values.reduce((a,b)=>a+b,0):null,medianMs:percentile(values,.5),p95Ms:percentile(values,.95),p99Ms:percentile(values,.99),below32FpsFrames:values.filter(v=>v>1000/32).length};};
  return this.completedReport={version:1,metadata:this.metadata,active:false,stopReason:this.reason,durationMs:this.stopped-this.started,frameCount:this.frames.length,gpuStatus:this.gpuStatus,
   loads:this.loads,readyScreens:Object.fromEntries(Object.entries(screens).map(([key,rows])=>[key,intervals(rows.filter(r=>!r.context.preparing&&!r.context.transition))])),
   frameIntervals:intervals(this.frames),screens:Object.fromEntries(Object.entries(screens).map(([key,rows])=>[key,intervals(rows)])),
   phases:Object.fromEntries(Object.entries(phases).map(([key,p])=>[key,{calls:p.calls,totalSelfMs:p.self.reduce((a,b)=>a+b,0),p95InclusiveMs:percentile(p.inclusive,.95),p95SelfMs:percentile(p.self,.95)}])),
   trace:this.detailed?{format:'nested-spans-v1',columns:['nameId','startMs','durationMs','selfMs','frame','depth'],names:this.names,spans:this.spans,droppedSpans:this.droppedSpans}:null,
   limitations:['Frame intervals measure game-loop scheduling, not actual displayed FPS.','GPU timers measure WebGL work only; Canvas2D and browser compositing GPU work are not measured. Null GPU times mean unavailable or pending, not zero.','CPU phases overlap: self times exclude instrumented children; do not add inclusive times.','Detailed instrumentation adds overhead. Hidden-tab and paused gaps are excluded.'],longTasks:this.longTasks,frames:this.frames};
 }
}
