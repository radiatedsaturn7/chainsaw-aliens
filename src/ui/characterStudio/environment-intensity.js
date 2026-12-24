// Older game renderers control environment strength on each material rather
// than Scene. Preserve authored intensity and avoid multiplying it repeatedly.
export function characterEnvironmentIntensity(scene){
 const native='environmentIntensity' in scene,materials=new Map();let intensity=1;
 const update=m=>{
  if(native||!('envMapIntensity' in m))return;
  if(!materials.has(m)){const release=()=>{materials.delete(m);m.removeEventListener?.('dispose',release);};materials.set(m,{base:m.envMapIntensity,release});m.addEventListener?.('dispose',release);}
  m.envMapIntensity=materials.get(m).base*intensity;
 };
 return {set(value){intensity=value;if(native)scene.environmentIntensity=value;for(const m of materials.keys())update(m);},register(mesh){for(const m of [].concat(mesh.material||[]))update(m);},dispose(){for(const [m,{base,release}]of materials){m.envMapIntensity=base;m.removeEventListener?.('dispose',release);}materials.clear();}};
}
