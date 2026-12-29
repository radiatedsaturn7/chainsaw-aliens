// Preserve the exact all-art roster. Only refs present exclusively in a
// vehicle's optional smoke source may enter the existing deferred stream.
export function splitTravelCarArtRefs(entries,collect){
 const all=new Set(),required=new Set();
 const add=(set,refs)=>{for(const value of Array.isArray(refs)?refs:[]){const ref=String(value||'').trim();if(ref)set.add(ref);}};
 for(const {car,fallback} of entries){
  const every=collect?.(car,{includeSmoke:true})||fallback||[];
  const essential=collect?.(car,{includeSmoke:false})||every;
  add(all,every);add(required,essential);
 }
 return {artRefs:[...all],deferredArtRefs:[...all].filter(ref=>!required.has(ref))};
}
export function addRequiredTravelArtRefs(critical,refs,deferred){
 const optional=new Set(Array.isArray(deferred)?deferred:[]);
 for(const value of Array.isArray(refs)?refs:[]){
  const ref=String(value||'').trim();
  if(ref&&!optional.has(ref))critical.add(ref);
 }
 // Never remove an already-required route asset sharing an optional ref.
 return critical;
}
