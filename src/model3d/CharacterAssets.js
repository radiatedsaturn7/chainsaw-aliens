export const CAIT_MODEL_NAME='Cait';
export const CAIT_MODEL_URL=new URL('../ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb',import.meta.url);
export const BUNDLED_CHARACTER_MODELS=[
 {name:CAIT_MODEL_NAME,aliases:['Cait Benchmark'],size:51290184,url:CAIT_MODEL_URL,presetURL:new URL('../ui/characterStudio/benchmark/candidate.json',import.meta.url)},
 {name:'Rob',aliases:['Self portrait — Subaru'],size:47539596,url:new URL('../ui/characterStudio/characters/self-portrait/self-portrait.glb',import.meta.url),presetURL:new URL('../ui/characterStudio/presets/self-portrait.json',import.meta.url)}
];
export const findBundledCharacter=name=>BUNDLED_CHARACTER_MODELS.find(asset=>asset.name===name||asset.aliases?.includes(name));
const pending=new Map();
export async function loadBundledCharacter(name=CAIT_MODEL_NAME){
 const asset=findBundledCharacter(name);if(!asset)throw Error('Unknown bundled character: '+name);
 name=asset.name;
 if(!pending.has(name))pending.set(name,(async()=>{
  const [response,presetResponse,{importGLTFFiles}]=await Promise.all([fetch(asset.url),fetch(asset.presetURL),import('./ModelGLTF.js')]);
  if(!response.ok||!presetResponse.ok)throw Error('Bundled character assets could not be loaded');
  const model=await importGLTFFiles([new File([await response.arrayBuffer()],name+'.glb')]);
  model.name=name;model.characterPreset=await presetResponse.json();return model;
 })().catch(error=>{pending.delete(name);throw error;}));
 return pending.get(name);
}
