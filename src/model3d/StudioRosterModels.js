import {decodeStudioRosterPair} from './StudioRosterPack.js';
import {studioRoster} from './studio-roster/index.js';
import {validateModelDocument} from './ModelDocument.js';

const parts=new Map(studioRoster.flatMap(entry=>[
 [entry.bodyRef,{entry,key:'body'}],[entry.wheelRef,{entry,key:'wheel'}]
]));
export const STUDIO_ROSTER_CACHE_PAIRS=8;
const validated=new WeakSet();
export const isValidatedStudioPackModel=model=>validated.has(model);
export const studioRosterEntry=ref=>parts.get(ref)?.entry;

const enabled=typeof location==='undefined'||new URLSearchParams(location.search).get('studioRoster')!=='legacy';
export const studioRosterModelUrl=ref=>enabled?parts.get(ref)?.entry.pack??null:null;

export const isStudioRosterWheel=(model,ref)=>{
 const route=parts.get(ref);
 return route?.key==='wheel'&&model?.name===route.entry.label+' · Studio wheel';
};

// Explicit LEAF-only geometry trial. Keep the reviewed stock pack as the normal
// route and as the fallback, and do not change the stored editor genome.
const leafCornerTrial=typeof location!=='undefined'&&
 new URLSearchParams(location.search).get('leafCorner')==='trial';
const leafCornerPack=new URL('./studio-roster/nissan-leaf-sv-ze0-2011-us-corner-trial.pack',import.meta.url);

export function createStudioRosterLoader({fetchPair=readPair,tryLeafCorner=leafCornerTrial}={}){
 const pending=new Map(),ready=new Map();
 return async ref=>{
  const route=parts.get(ref);
  if(!route||!enabled)return null;
  const {entry,key}=route;
  let pair=ready.get(entry.id);
  if(pair){
   ready.delete(entry.id);ready.set(entry.id,pair);
   return pair[key];
  }
  if(!pending.has(entry.id))pending.set(entry.id,Promise.resolve().then(async()=>{
   const read=async url=>{
    const pair=await fetchPair(url);
    if(pair?.body?.kind!=='rtg-model'||pair?.wheel?.kind!=='rtg-model'
      ||pair.body.name!==entry.label+' · Studio body'||pair.wheel.name!==entry.label+' · Studio wheel')
     throw Error('Invalid Studio roster pair');
    const documents=[pair.body,pair.wheel,...(pair.wheel.rearAxleModel?[pair.wheel.rearAxleModel]:[])];
    documents.forEach(validateModelDocument);
    documents.forEach(model=>validated.add(model));
    return pair;
   };
   let pair;
   if(tryLeafCorner&&entry.id==='nissan-leaf-sv-ze0-2011-us'){
    try{pair=await read(leafCornerPack);}catch{/* An unavailable or invalid trial must not replace the stock model. */}
   }
   pair??=await read(entry.pack);
   ready.set(entry.id,pair);
   while(ready.size>STUDIO_ROSTER_CACHE_PAIRS)ready.delete(ready.keys().next().value);
   return pair;
  }).catch(()=>null).finally(()=>pending.delete(entry.id)));
  return (await pending.get(entry.id))?.[key]??null;
 };
}

async function readPair(url){
 if(typeof DecompressionStream!=='function')return null;
 const response=await fetch(url,{signal:globalThis.AbortSignal?.timeout?.(12000)});
 if(!response.ok||!response.body)return null;
 return decodeStudioRosterPair(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json());
}

export const loadStudioRosterModel=createStudioRosterLoader();
