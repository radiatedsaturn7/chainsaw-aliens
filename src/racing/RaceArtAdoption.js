// Critical artwork is converted in responsive task slices rather than
// waiting for a complete loading-screen repaint before every asset.
export function adoptRaceArtInBatches(assets,adopt,{
 missingArtRefs=[],append=false,timeoutMs=15000,shouldContinue=()=>true,
 schedule=callback=>setTimeout(callback,0),
 now=()=>globalThis.performance?.now?.()??Date.now(),
 maxBatch=4,budgetMs=6
}={}){
 const queue=Array.isArray(assets)?assets.slice():[];
 if(!queue.length)return Promise.resolve().then(()=>{
  if(!shouldContinue())throw cancelled();
  return adopt([],{missingArtRefs,append});
 });
 return new Promise((resolve,reject)=>{
  let first=true,assetCount=0,frameCount=0,textureCount=0,settled=false,index=0,last=null;
  const timeout=setTimeout(()=>finish(new Error('Required race artwork conversion timed out')),Math.max(1,Number(timeoutMs)||15000));
  timeout?.unref?.();
  function finish(error=null,result=null){
   if(settled)return;
   settled=true;clearTimeout(timeout);
   if(error)reject(error);else resolve(result);
  }
  function step(){
   if(settled)return;
   try{
    if(!shouldContinue()){finish(cancelled());return;}
    const start=now();
    let count=0;
    do{
     if(!shouldContinue()){finish(cancelled());return;}
     const asset=queue[index++];
     const result=adopt(asset?[asset]:[],{missingArtRefs:index<queue.length?[]:missingArtRefs,append:append||!first});
     first=false;count++;
     assetCount+=Number(result?.assetCount||0);frameCount+=Number(result?.frameCount||0);textureCount+=Number(result?.textureCount||0);last=result;
    }while(index<queue.length&&count<maxBatch&&now()-start<budgetMs);
    if(index<queue.length){schedule(step);return;}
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
