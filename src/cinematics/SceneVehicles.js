import * as T from '../ui/characterStudio/vendor/three.module.js';
import {buildModelObject,disposeModelObject} from '../model3d/ModelRender.js';
import {decodeStudioRosterPair} from '../model3d/StudioRosterPack.js';
const jsonPack=async url=>{const r=await fetch(url);if(!r.ok)throw Error('Cinematic vehicle unavailable: '+r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();};
export async function createSceneVehicles(){
 const [m3,body,wheel,rtgBody,rtgWheel]=await Promise.all([
  jsonPack(new URL('../model3d/studio-roster/bmw-e92-m3.pack',import.meta.url)).then(decodeStudioRosterPair),
  jsonPack(new URL('../model3d/wrx/fit12-body.pack',import.meta.url)),jsonPack(new URL('../model3d/wrx/fit12-wheel.pack',import.meta.url)),jsonPack(new URL('./assets/RTG-001-body.pack',import.meta.url)),jsonPack(new URL('./assets/RTG-001-wheel.pack',import.meta.url))]);
 const cars=new Map();
 // Rebuild renderer-owned objects with the cinematic Three version. The editor
 // bridge uses a different revision; sharing its materials corrupts render state.
 const nativeModel=model=>{const source=buildModelObject(model),root=new T.Group();root.name=model.name;const materials=new Map();for(const mesh of source.children){let material=materials.get(mesh.material);if(!material){const m=mesh.material;let map=m.map;if(map?.image?.data){const image=map.image;map=new T.DataTexture(image.data.slice(),image.width,image.height,T.RGBAFormat);map.colorSpace=T.SRGBColorSpace;map.flipY=m.map.flipY;map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;map.needsUpdate=true;}material=new T.MeshStandardMaterial({color:m.color.getHex(),map,side:m.side,roughness:m.roughness,metalness:m.metalness,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,depthWrite:m.depthWrite});materials.set(mesh.material,material);}const geometry=new T.BufferGeometry().copy(mesh.geometry);const native=new T.Mesh(geometry,material);root.add(native);mesh.geometry.dispose();}root.userData.materials=[...materials.values()];for(const m of source.userData.materials){if(m.map?.image?.data)m.map.dispose();m.dispose();}return root;};
 for(const [name,pair] of [['rtg001',{body:rtgBody,wheel:rtgWheel}],['m3',m3],['subaru',{body,wheel}]]){
  const root=new T.Group();root.name='Cinematic '+name;root.add(nativeModel(pair.body));
  for(const mount of pair.body.joints.filter(j=>/^WheelMount_/i.test(j.name))){const wheel=nativeModel(pair.wheel);wheel.position.set(...mount.position);if(mount.position[0]<0)wheel.rotation.y=Math.PI;root.add(wheel);}
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});cars.set(name,root);
 }
 return cars;
}
export function disposeSceneVehicles(cars){for(const car of cars.values())for(const part of car.children)disposeModelObject(part);}
