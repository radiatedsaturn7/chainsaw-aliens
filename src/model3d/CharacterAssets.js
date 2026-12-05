export const CAIT_MODEL_NAME='Cait Benchmark';
export const CAIT_MODEL_URL=new URL('../ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb',import.meta.url);
let pending;
export async function loadBundledCharacter(){
  if(!pending)pending=(async()=>{
    const [response,presetResponse,{importGLTFFiles}]=await Promise.all([fetch(CAIT_MODEL_URL),fetch(new URL('../ui/characterStudio/benchmark/candidate.json',import.meta.url)),import('./ModelGLTF.js')]);
    if(!response.ok||!presetResponse.ok)throw Error('Bundled character assets could not be loaded');
    const model=await importGLTFFiles([new File([await response.arrayBuffer()],'Cait.glb')]);
    model.name=CAIT_MODEL_NAME;model.characterPreset=await presetResponse.json();return model;
  })().catch(error=>{pending=null;throw error;});
  return pending;
}
