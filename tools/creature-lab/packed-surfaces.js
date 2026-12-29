import {creatureBakeIdentity} from '../../src/creatures/CreatureBakeIdentity.js';
import {PACKED_SURFACE_NAMES,applyPackedSurfaces,creatureSurfaceIdentity} from '../../src/creatures/CreaturePackedSurfaces.js';
const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(n=>n.toString(16).padStart(2,'0')).join('');
async function readJSON(url){const response=await fetch(url);if(!response.ok)throw Error('Packed surface bake unavailable');return response.json();}
async function readTexture(url,size){const response=await fetch(url);if(!response.ok)throw Error('Surface map unavailable: '+url);const bytes=new Uint8Array(await response.arrayBuffer());let binary='';for(const n of bytes)binary+=String.fromCharCode(n);return {width:size,height:size,png:'data:image/png;base64,'+btoa(binary)};}
export async function loadPackedSurfaces(id,source,packed){
 const dir='/assets/creatures/surface-maps/'+id+'-lod0/',aoDir='/assets/creatures/mesh-maps/'+id+'-lod0/';
 const [info,aoInfo,geometryHash,surfaceHash]=await Promise.all([readJSON(dir+'bake.json'),readJSON(aoDir+'bake.json'),hash(creatureBakeIdentity(packed)),hash(creatureSurfaceIdentity(source))]);
 if(info.meshHash!==geometryHash||aoInfo.meshHash!==geometryHash||info.surfaceHash!==surfaceHash)throw Error('Packed surfaces are stale; rebake current mesh/materials');
 const maps=Object.fromEntries(await Promise.all(PACKED_SURFACE_NAMES.map(async name=>[name,await readTexture(dir+name+'.png',info.size)])));maps.ao=await readTexture(aoDir+'ao.png',aoInfo.size);
 return applyPackedSurfaces(packed,maps);
}
