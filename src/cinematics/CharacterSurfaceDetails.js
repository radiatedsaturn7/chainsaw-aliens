import * as T from '../ui/characterStudio/vendor/three.module.js';
// Small, shared, tileable relief maps. Existing facial/eye/hair maps stay intact.
export function surfaceKind(name=''){
 if(name==='Winter_fur_collar')return 'fur';
 if(/^(winterLeather|Winter_boots|Winter_boot_strap_|goggleStrap)/.test(name))return 'leather';
 if(/^(winterPants|Winter_cargo_)/.test(name))return 'twill';
 if(/^(winterScarf|Winter_scarf_|winterDark|Winter_sweater|Winter_fingerless_gloves)/.test(name))return 'knit';
 if(/^(winterJacket|winterRed|Winter_jacket|Winter_pocket_chest_|Winter_flap_)/.test(name))return 'canvas';
 return null;
}
export function createCharacterSurfaceDetails(){
 const maps=new Map(),owned=new Set();
 function relief(kind){
  if(maps.has(kind))return maps.get(kind);
  const size=256,height=new Float32Array(size*size),normal=new Uint8Array(size*size*4),rough=new Uint8Array(size*size*4),tau=Math.PI*2;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size*tau,v=y/size*tau;
   height[y*size+x]=kind==='fur'?.31*Math.sin(u*31+.9*Math.sin(v*9)+.6*Math.sin(u*7+v*5))+
    .17*Math.cos(u*49+v*11+.7*Math.sin(v*13))+.08*Math.sin(u*13-v*17):kind==='leather'?.24*Math.sin(u*11+Math.sin(v*7))+.15*Math.sin(v*17+Math.sin(u*13))+.08*Math.cos(u*31+v*23):kind==='knit'?.45*Math.sin(u*16+Math.sin(v*16)*.7)+.14*Math.cos(v*32):kind==='twill'?.35*Math.sin((u+v)*16)+.16*Math.sin(u*32)*Math.cos(v*32):.3*Math.sin(u*32)+.3*Math.sin(v*32)+.13*Math.cos(u*16)*Math.cos(v*16);
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const i=y*size+x,dx=height[y*size+(x+1)%size]-height[y*size+(x+size-1)%size],dy=height[((y+1)%size)*size+x]-height[((y+size-1)%size)*size+x],n=new T.Vector3(-dx,-dy,1).normalize();
   normal.set([Math.round((n.x*.5+.5)*255),Math.round((n.y*.5+.5)*255),Math.round((n.z*.5+.5)*255),255],i*4);
   const r=Math.round(235+height[i]*16);rough.set([r,r,r,255],i*4);
  }
  const texture=data=>{const t=new T.DataTexture(data,size,size,T.RGBAFormat);t.name='Character '+kind+' relief';t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind==='fur'?5:kind==='knit'?6:10,kind==='fur'?3:kind==='knit'?6:10);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=2;t.needsUpdate=true;owned.add(t);return t;};
  const result={normal:texture(normal),roughness:texture(rough)};maps.set(kind,result);return result;
 }
 return {
  apply(root){
   const seen=new Set();root.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.uv)return;for(const m of (Array.isArray(o.material)?o.material:[o.material])){
    if(seen.has(m))continue;seen.add(m);const kind=surfaceKind(m.name);
    if(kind){const detail=relief(kind);if(!m.normalMap){m.normalMap=detail.normal;m.normalScale.setScalar(kind==='fur'?.26:kind==='knit'?.24:kind==='leather'?.18:.20);}if(!m.roughnessMap)m.roughnessMap=detail.roughness;m.needsUpdate=true;}
    // Rob already has authored maps; make the coat weave and boot grain readable.
    if(m.name==='labCoat'&&m.normalMap)m.normalScale.setScalar(.16);
    if(m.name==='labBoots'&&m.normalMap)m.normalScale.setScalar(.10);
   }});
  },
  owns(texture){return owned.has(texture);},
  dispose(){for(const m of maps.values()){m.normal.dispose();m.roughness.dispose();}maps.clear();owned.clear();}
 };
}
