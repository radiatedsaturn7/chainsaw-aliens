// Native WebGL background + transparent Canvas2D controls. The browser
// compositor combines the layers; ordinary menu frames never copy WebGL pixels.
export function menuLayerBounds(canvasRect,parentRect,canvasSize,bounds,transform={a:1,b:0,c:0,d:1,e:0,f:0}){
 if(transform.b||transform.c)return null;
 const sx=canvasRect.width/canvasSize.width,sy=canvasRect.height/canvasSize.height;
 return {x:canvasRect.left-parentRect.left+(bounds.x*transform.a+transform.e)*sx,
  y:canvasRect.top-parentRect.top+(bounds.y*transform.d+transform.f)*sy,
  w:bounds.w*transform.a*sx,h:bounds.h*transform.d*sy};
}
const modeFilter=mode=>mode==='color'?'none':mode==='night-vision'?'grayscale(1) sepia(1) hue-rotate(65deg) saturate(3) brightness(.85)':'sepia(1) saturate(.65) brightness(.94)';
export class Menu3DLayer {
 beginFrame(){this.used=false;}
 present(frame,ctx,bounds,mode='sepia'){
  const ui=ctx.canvas,parent=ui?.parentElement;
  if(!parent||!ui.isConnected||!ui.getBoundingClientRect||!ctx.getTransform)return false;
  const transform=ctx.getTransform(),rect=menuLayerBounds(ui.getBoundingClientRect(),parent.getBoundingClientRect(),ui,bounds,transform);
  if(!rect||rect.w<=0||rect.h<=0)return false;
  if(this.ui!==ui||this.frame!==frame){
   this.detach();this.ui=ui;this.frame=frame;this.savedStyle={background:ui.style.background,position:ui.style.position,zIndex:ui.style.zIndex,filter:ui.style.filter};
   ui.style.background='transparent';ui.style.position='relative';ui.style.zIndex='1';
   Object.assign(frame.style,{position:'absolute',pointerEvents:'none',zIndex:'0',display:'block',margin:'0',maxWidth:'none',maxHeight:'none'});
   frame.setAttribute('aria-hidden','true');parent.insertBefore(frame,ui);
   // Filter the two actual surfaces, not a backdrop overlay above them.
   // Mobile compositors can obscure the WebGL layer behind backdrop-filter.
  }
  const key=JSON.stringify([rect,mode]);
  if(this.layoutKey!==key){
   const style={left:`${rect.x}px`,top:`${rect.y}px`,width:`${rect.w}px`,height:`${rect.h}px`};Object.assign(frame.style,style);
   frame.style.filter=modeFilter(mode);ui.style.filter=modeFilter(mode);this.layoutKey=key;
  }
  this.used=true;this.mode=mode;
  this.pixelBounds={x:bounds.x*transform.a+transform.e,y:bounds.y*transform.d+transform.f,w:bounds.w*transform.a,h:bounds.h*transform.d};
  ctx.clearRect(bounds.x,bounds.y,bounds.w,bounds.h);return true;
 }
 endFrame(){if(!this.used)this.detach();}
 isActive(ui){return this.used&&this.ui===ui;}
 // Called only by the explicitly enabled detailed profiler, at most once/second.
 diagnostics(){
  const describe=node=>{
   if(!node)return null;
   const style=globalThis.getComputedStyle?.(node)||node.style,rect=node.getBoundingClientRect?.();
   return {connected:node.isConnected,display:style.display,visibility:style.visibility,opacity:style.opacity,
    background:style.backgroundColor||style.background,zIndex:style.zIndex,filter:style.filter,
    rect:rect?{x:rect.left,y:rect.top,w:rect.width,h:rect.height}:null};
  };
  const result={ui:describe(this.ui),scene:describe(this.frame),bounds:this.pixelBounds};
  try{
   const ctx=this.ui?.getContext('2d'),b=this.pixelBounds;
   result.alpha=ctx?.getContextAttributes?.().alpha;
   if(ctx&&b)result.overlaySamples=[.15,.5,.85].map(t=>Array.from(ctx.getImageData(
    Math.max(0,Math.min(this.ui.width-1,Math.floor(b.x+b.w*t))),
    Math.max(0,Math.min(this.ui.height-1,Math.floor(b.y+b.h*.5))),1,1).data));
  }catch(error){result.sampleError=error.message;}
  return result;
 }
 // Only screen transitions take a snapshot; there is no steady-state readback.
 snapshot(ui){
  if(this.ui!==ui||!this.frame||!this.pixelBounds)return ui;
  const out=ui.ownerDocument.createElement('canvas');out.width=ui.width;out.height=ui.height;const ctx=out.getContext('2d'),b=this.pixelBounds;
  ctx.drawImage(this.frame,b.x,b.y,b.w,b.h);ctx.drawImage(ui,0,0);
  if(this.mode!=='color'){const filtered=ui.ownerDocument.createElement('canvas');filtered.width=out.width;filtered.height=out.height;const c=filtered.getContext('2d');c.drawImage(out,0,0);ctx.save();ctx.beginPath();ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();ctx.filter=modeFilter(this.mode);ctx.clearRect(b.x,b.y,b.w,b.h);ctx.drawImage(filtered,0,0);ctx.restore();}
  return out;
 }
 detach(){
  if(this.ui&&this.savedStyle)Object.assign(this.ui.style,this.savedStyle);
  if(this.frame){this.frame.remove();this.frame.style.display='none';}
  this.ui=null;this.frame=null;this.layoutKey=null;this.used=false;
 }
}
export const menu3DLayer=new Menu3DLayer();
