import {isEncodedTexture} from './EncodedTexture.js';
// One pool per game scene. Materials stay instance-owned (damage, tint and
// opacity may differ); immutable encoded images are shared across roots/LODs.
export class ModelTexturePool {
 constructor(){this.images=new Map();}
 lease(){
  const pool=this,entries=new Set(),textures=new Set();let released=false;
  return {
   texture(source,dataMap,create){
    if(released)throw Error('Texture lease already released');
    if(!isEncodedTexture(source))return create();
    const key=(dataMap?'linear:':'srgb:')+source.width+'x'+source.height;
    let variants=pool.images.get(source.png),entry=variants?.get(key);
    if(!entry){
     const texture=create();if(!texture)return texture;
     if(!variants){variants=new Map();pool.images.set(source.png,variants);}
     entry={texture,owners:0,source:source.png,key};variants.set(key,entry);
    }
    if(!entries.has(entry)){entries.add(entry);textures.add(entry.texture);entry.owners++;}
    return entry.texture;
   },
   owns(texture){return textures.has(texture);},
   release(){
    if(released)return;released=true;
    for(const entry of entries)if(--entry.owners===0){
     const variants=pool.images.get(entry.source);variants.delete(entry.key);if(!variants.size)pool.images.delete(entry.source);
     entry.texture.dispose();
    }
    entries.clear();
   }
  };
 }
}
