// A travel worker receives the same authored race snapshot used for roster
// selection. Browser postMessage owns the structured clone; no renderer,
// mutable main-thread state or transferred buffers enter this seam.
export async function resolveRaceTravelSource(sourceRace,raceName,hydrate){
 if(sourceRace && typeof sourceRace==='object')return sourceRace;
 // The worker hydrates typed scenery and artwork references itself.
 const payload=await hydrate('races',raceName||'',{hydrateDependencies:false});
 if(!payload?.data)throw new Error(`Race could not load: ${raceName||'unnamed race'}`);
 return payload.data;
}
