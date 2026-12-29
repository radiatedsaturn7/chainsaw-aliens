// The project model is the character's shared asset, not an exported copy.
// Its editable preset and runtime geometry/animations are saved together.
export class CharacterProject {
 constructor({chooseName,build,save,adopt}){Object.assign(this,{chooseName,build,save,adopt});this.name=null;this.presetId=null;}
 opened(name,preset){this.name=name;this.presetId=preset.id;}
 async publish(preset,buffer,{saveAs=false}={}){
  const same=this.name&&this.presetId===preset.id;
  const name=!saveAs&&same?this.name:await this.chooseName(preset);
  if(!name)return null;
  const model=await this.build(preset,buffer);model.name=name;model.characterPreset=structuredClone(preset);
  await this.save(name,model);
  this.adopt(name,model);this.opened(name,preset);
  return {name,model};
 }
}
