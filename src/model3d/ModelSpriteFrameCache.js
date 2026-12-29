// Share a cyclic animation's rendered poses rather than caching unbounded time.
// Sampling affects only visual playback, never gameplay/state clocks.
export function modelSpriteFrame(clip,time){
 if(!clip||!(clip.duration>0))return {frame:0,time:0};
 const duration=clip.duration,steps=Math.max(1,Math.ceil(duration*Math.min(24,Math.max(1,clip.fps||24))));
 const value=Number.isFinite(time)?time:0;
 const phase=clip.loop?((value%duration)+duration)%duration:Math.max(0,Math.min(duration,value));
 const frame=Math.min(steps,Math.floor(phase/duration*steps+1e-9));
 return {frame:clip.loop?frame%steps:frame,time:(clip.loop?frame%steps:frame)*duration/steps};
}
export class ModelSpriteFrameCache {
 constructor({maxBytes=64*1024*1024,maxEntries=512}={}){this.maxBytes=maxBytes;this.maxEntries=maxEntries;this.entries=new Map();this.bytes=0;}
 get(key,model){
  const entry=this.entries.get(key);if(!entry)return null;
  if(entry.model!==model){this.remove(key);return null;}
  this.entries.delete(key);this.entries.set(key,entry);return entry.canvas;
 }
 set(key,model,canvas){
  this.remove(key);const bytes=canvas.width*canvas.height*4;
  if(bytes>this.maxBytes||this.maxEntries<1)return;
  while(this.entries.size&&(this.bytes+bytes>this.maxBytes||this.entries.size>=this.maxEntries))this.remove(this.entries.keys().next().value);
  this.entries.set(key,{model,canvas,bytes});this.bytes+=bytes;
 }
 remove(key){const entry=this.entries.get(key);if(entry){this.bytes-=entry.bytes;this.entries.delete(key);}}
 clear(){this.entries.clear();this.bytes=0;}
}
