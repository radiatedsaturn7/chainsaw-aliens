// Keep the library menu lightweight; fetch only the character selected by the user.
export const bundledCharacters=[
 {id:'cait',name:'Cait',presetURL:'./presets/cait.json'},
 {id:'rowan',name:'Rowan',presetURL:'./presets/rowan.json'},
 {id:'self-portrait',name:'Rob',presetURL:'./presets/self-portrait.json'}
];
export async function readCharacterJSON(url,fetcher=fetch){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
 try{const response=await fetcher(url,{signal:controller.signal});if(!response.ok)throw Error('HTTP '+response.status);return await response.json();}
 catch(error){throw Error('Could not load '+url+': '+(error.name==='AbortError'?'request timed out':error.message)+'. Check that the local server is running, then reload.');}
 finally{clearTimeout(timer);}
}
export async function resolveCharacterPreset(value,fetcher=fetch){
 if(!value)throw Error('Character was not found in the library');
 return value.presetURL?readCharacterJSON(value.presetURL,fetcher):value;
}
export function isSurfaceMapURL(url){
 return typeof url==='string'&&(/^data:image\/(png|jpeg|webp);base64,/.test(url)||/^\.\/characters\/[a-z0-9-]+\/(?:textures\/)?[a-zA-Z0-9_-]+\.(?:png|jpg|jpeg|webp)$/.test(url));
}
// JSON downloads remain portable even when the installed preset uses image files.
export async function embedSurfaceMaps(definition,fetcher=fetch){
 const copy=structuredClone(definition),cache=new Map();
 for(const recipe of Object.values(copy.surfaceMaterials||{}))for(const [slot,url]of Object.entries(recipe.maps||{})){
  if(url.startsWith('data:'))continue;
  if(!isSurfaceMapURL(url))throw Error('Unsupported surface map URL');
  if(!cache.has(url)){
   const response=await fetcher(url);if(!response.ok)throw Error('Could not export texture '+url+' (HTTP '+response.status+')');
   const bytes=new Uint8Array(await response.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
   const type=/\.webp$/.test(url)?'webp':/\.jpe?g$/.test(url)?'jpeg':'png';cache.set(url,'data:image/'+type+';base64,'+btoa(binary));
  }
  recipe.maps[slot]=cache.get(url);
 }
 return copy;
}
