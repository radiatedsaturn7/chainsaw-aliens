// Compact diagnostics use dimensions/typed-array lengths only, never walk
// pixel data or retain canvases. Distinguish actual canvas work from waiting
// for the next task on a loaded browser main thread.
function assetInfo(asset){
 const frames=Array.isArray(asset?.frames)?asset.frames:[];
 let pixels=0,bytes=0;const buffers=new Set();
 const include=data=>{
  const buffer=data?.buffer;
  if(buffer&&!buffers.has(buffer)){buffers.add(buffer);bytes+=buffer.byteLength||0;}
 };
 for(const frame of frames){pixels+=(frame?.pixels?.length||0)/4;include(frame?.pixels);}
 for(const level of asset?.texture?.mipLevels||[])include(level?.data);
 for(const level of asset?.texture?.terrainMipLevels||[])include(level?.data);
 return {ref:String(asset?.artRef||'unknown').slice(0,100),width:Number(asset?.width)||0,height:Number(asset?.height)||0,frames:frames.length,pixels,bytes};
}
const round=n=>Math.round(Math.max(0,Number(n)||0));
// Critical artwork is converted in responsive task slices rather than
// waiting for a complete loading-screen repaint before every asset.
export function adoptRaceArtInBatches(assets,adopt,{
 missingArtRefs=[],append=false,timeoutMs=15000,shouldContinue=()=>true,
 schedule=callback=>setTimeout(callback,0),
 now=()=>globalThis.performance?.now?.()??Date.now(),
 // Startup is covered by the loading screen. Yield by actual CPU time,
 // not after every four tiny sprites: a heavily loaded main thread can
 // take seconds to dispatch each task. Keep smaller batches during play.
 startupCritical=false,
 maxBatch=startupCritical?64:4,budgetMs=startupCritical?24:6
}={}){
 const queue=Array.isArray(assets)?assets.slice():[];
 if(!queue.length)return Promise.resolve().then(()=>{
  if(!shouldContinue())throw cancelled();
  return adopt([],{missingArtRefs,append});
 });
 const info=queue.map(assetInfo);
 const totals=info.reduce((a,v)=>({frames:a.frames+v.frames,pixels:a.pixels+v.pixels,bytes:a.bytes+v.bytes}),{frames:0,pixels:0,bytes:0});
 const largest=info.slice().sort((a,b)=>b.pixels-a.pixels).slice(0,5);
 const started=now(),wallStarted=Date.now();
 return new Promise((resolve,reject)=>{
  let first=true,assetCount=0,frameCount=0,textureCount=0,settled=false,index=0,last=null;
  let slices=0,scheduledAt=started,firstTaskWait=null,maxTaskWait=0,totalConversion=0,worst=null,completed=0,completedPixels=0,lastAsset=null,activeAsset=null;
  const recent=[];
  function diagnostics(){
   return {elapsedMs:round(now()-started),wallElapsedMs:round(Date.now()-wallStarted),assets:completed,totalAssets:queue.length,
    frames:frameCount,totalFrames:totals.frames,framePixelsCompleted:completedPixels,totalFramePixels:totals.pixels,packedBytes:totals.bytes,
    textures:textureCount,slices,firstTaskWaitMs:firstTaskWait===null?null:round(firstTaskWait),maxTaskWaitMs:round(maxTaskWait),
    waitingMs:round(now()-scheduledAt),conversionMs:round(totalConversion),maxAsset:worst,lastAsset,activeAsset,nextAsset:info[index]||null,
    pendingRefs:info.slice(index,index+8).map(a=>a.ref),largest,recent:[...recent]};
  }
  const timeout=setTimeout(()=>{
   const d=diagnostics();
   const error=new Error(`Required race artwork conversion timed out (${d.assets}/${d.totalAssets} assets, ${d.frames}/${d.totalFrames} frames; last ${d.lastAsset?.ref||'none'}; next ${d.activeAsset?.ref||d.nextAsset?.ref||'none'})`);
   error.code='RACE_ART_ADOPTION_TIMEOUT';finish(error,null,d);
  },Math.max(1,Number(timeoutMs)||15000));
  timeout?.unref?.();
  function finish(error=null,result=null,d=null){
   if(settled)return;
   settled=true;clearTimeout(timeout);
   if(error){
    if(error.code!=='RACE_ART_ADOPTION_CANCELLED')error.raceArtworkDiagnostics=d||diagnostics();
    reject(error);
   }else resolve(result);
  }
  function step(){
   if(settled)return;
   try{
    if(!shouldContinue()){finish(cancelled());return;}
    const start=now();
    const waited=Math.max(0,start-scheduledAt);
    if(firstTaskWait===null)firstTaskWait=waited;
    maxTaskWait=Math.max(maxTaskWait,waited);slices++;
    let count=0;
    do{
     if(!shouldContinue()){finish(cancelled());return;}
     const asset=queue[index];activeAsset=info[index++];
     const assetStarted=now();
     const result=adopt(asset?[asset]:[],{missingArtRefs:index<queue.length?[]:missingArtRefs,append:append||!first});
     const elapsed=Math.max(0,now()-assetStarted);totalConversion+=elapsed;
     const entry={...activeAsset,ms:round(elapsed),adoptedFrames:Number(result?.frameCount||0)};
     if(!worst||entry.ms>worst.ms)worst=entry;
     recent.push(entry);if(recent.length>4)recent.shift();
     completed++;completedPixels+=activeAsset.pixels;
     lastAsset=entry;activeAsset=null;
     first=false;count++;
     assetCount+=Number(result?.assetCount||0);frameCount+=Number(result?.frameCount||0);textureCount+=Number(result?.textureCount||0);last=result;
    }while(index<queue.length&&count<maxBatch&&now()-start<budgetMs);
    if(index<queue.length){scheduledAt=now();schedule(step);return;}
    finish(null,{assetCount,frameCount,textureCount,missingArtRefs:last?.missingArtRefs||[]});
   }catch(error){finish(error instanceof Error?error:new Error(String(error||'Race artwork conversion failed')));}
  }
  try{schedule(step);}catch(error){finish(error instanceof Error?error:new Error(String(error||'Race artwork scheduling failed')));}
 });
}
function cancelled(){const error=new Error('Race artwork conversion cancelled');error.code='RACE_ART_ADOPTION_CANCELLED';return error;}

// Optional art may arrive before the required-art await finishes. Keep it
// out of that promise and do not publish it into a previous race's frames.
export function createDeferredRaceArtStream({adopt,isActive=()=>true,onError=()=>{}}){
 const pending=[],pendingMissing=[];
 let released=false,draining=false,complete=false,cache=null;
 function remember(asset){
  if(cache?.artAssets)cache.artAssets.push(asset);
 }
 function drain(){
  if(!released||draining||!isActive()||(!pending.length&&!pendingMissing.length))return;
  const batch=pending.splice(0),missingArtRefs=pendingMissing.splice(0);
  draining=true;
  Promise.resolve().then(()=>{
   if(!isActive())throw cancelled();
   return adopt(batch,{append:true,missingArtRefs,shouldContinue:isActive});
  }).catch(error=>{if(error?.code!=='RACE_ART_ADOPTION_CANCELLED')onError(error);})
   .finally(()=>{draining=false;drain();});
 }
 return {
  accept(asset){if(!asset)return;pending.push(asset);remember(asset);drain();},
  finish(missing=[]){complete=true;pendingMissing.push(...(Array.isArray(missing)?missing:[]));if(cache)cache.deferredComplete=true;drain();},
  release(runtimeCache=null){
   if(released)return;
   released=true;cache=runtimeCache;
   if(cache?.artAssets)cache.artAssets.push(...pending);
   if(cache)cache.deferredComplete=complete;
   drain();
  }
 };
}
