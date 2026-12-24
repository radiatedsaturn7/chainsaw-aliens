// Stable geometry identity across editor/runtime ID allocation and material
// changes. Quantize to 1e-8 to ignore cross-engine trig roundoff. Only data affecting a neutral-pose geometry bake belongs here.
export function creatureBakeIdentity(model){
 const indices=new Map(model.vertices.map((vertex,index)=>[vertex.id,index]));
 return JSON.stringify({version:2,positions:model.vertices.map(v=>v.position),triangles:model.faces.map(f=>({vertices:f.vertices.map(id=>indices.get(id)),uv:f.uv,normals:f.cornerNormals||null}))},(key,value)=>typeof value==='number'?Math.round(value*1e8)/1e8:value);
}
