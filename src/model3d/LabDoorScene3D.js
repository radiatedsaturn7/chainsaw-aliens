import * as T from '../vendorBridge/three.js';
import {AUTHORED_ATLAS_SIZE,authoredAtlasRGBA} from './AuthoredSceneryAtlas.js';

// Door housing and rails share terrain's world coordinates and tile depth.
// Leaves retract into the housing rather than sliding as a screen-space overlay.
export class LabDoorScene3D {
 constructor(scene){this.scene=scene;this.entries=new Map();this.maps=new Map();}
 surface(profile){
  if(!this.maps.has(profile)){
   const tex=new T.DataTexture(authoredAtlasRGBA(profile),AUTHORED_ATLAS_SIZE,AUTHORED_ATLAS_SIZE,T.RGBAFormat);
   tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
   tex.generateMipmaps=true;tex.needsUpdate=true;this.maps.set(profile,tex);
  }return this.maps.get(profile);
 }
 create(size,depth,h){
  const group=new T.Group(), meshes=[], materials=[];
  const material=(color,roughness=.7,metalness=.22,profile=null)=>{
   const m=new T.MeshStandardMaterial({color,roughness,metalness,...(profile?{map:this.surface(profile)}:{})});materials.push(m);return m;
  };
  const shell=material('#343b3e',.83,.18,'paintSteel'), face=material('#59605a',.72,.32,'rustIron'), seam=material('#141b1e',.86,.08,'rubber');
  const accent=material('#68d9fa',.5,.05);
  const box=(parent,m,w,height,d,x,y,z)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(w,height,d),m);
   mesh.position.set(x,y,z);parent.add(mesh);meshes.push(mesh);return mesh;
  };
  const z=depth/2;
  box(group,shell,size+2,4,depth,0,2,0);
  box(group,face,size+2,3,2,0,2,z);
  box(group,shell,size+2,3,depth,0,-h-1,0);
  for(const sign of [-1,1]){
   const x=sign*(size/2-1);
   box(group,shell,2,h,depth,x,-h/2,0);
   box(group,face,4,h,3,x,-h/2,z);
   box(group,accent,1.1,h-12,1,x,-h/2,z+2);
  }
  const hazard=material('#a17e46',.81,.09);
  box(group,seam,size-5,5,1.4,0,2,z+1.7);
  for(let k=-1;k<=1;k++){
   const stripe=box(group,hazard,4.5,2,1,k*6,2,z+2.65);stripe.rotation.z=Math.PI/6;
  }
  for(const sign of [-1,1])for(const t of [.16,.85])
   box(group,seam,2.6,3,1,sign*(size/2-.9),-h*t,z+1.65);
  const leaves=[0,1].map(i=>{
   const leaf=new T.Group();group.add(leaf);
   leaf.position.set(0,i?-h:0,z-12);
   const sign=i?1:-1, half=h*.5;
   box(leaf,shell,size-4,half,Math.min(12,depth),0,sign*half/2,0);
   box(leaf,face,size-7,half-3,1.8,0,sign*half/2,6);
   for(let k=7;k<half-8;k+=10)box(leaf,seam,size-7,1.3,1,0,sign*k,7);
   box(leaf,seam,size-4,3,3,0,sign*(half-1.5),7);
   box(leaf,accent,size-9,1.3,1,0,sign*(half-1.5),9);
   return leaf;
  });
  this.scene.add(group);
  return {group,leaves,accent,size,depth,h,meshes,materials};
 }
 update(world,view,settings){
  const live=new Set(), size=world?.tileSize||32;
  for(const door of settings.showDoors===false?[]:world?.labDoors||[]){
   const x=door.x*size, y=door.y*size, h=door.h*size, depth=settings.tileDepth||80;
   if(x<view.x-4*size||x>view.x+view.width+4*size)continue;
   live.add(door.id);
   let e=this.entries.get(door.id);
   if(!e||e.size!==size||e.depth!==depth||e.h!==h){
    this.release(door.id);e=this.create(size,depth,h);this.entries.set(door.id,e);
   }
   e.group.position.set(x+size/2,-y,0);
   e.accent.color.set(door.accent);e.accent.emissive.set(door.accent);e.accent.emissiveIntensity=.35;
   const p=Math.max(0,Math.min(1,door.progress||0)), openness=p*p*(3-2*p);
   for(const [i,leaf] of e.leaves.entries()){
    leaf.visible=openness<.999;
    leaf.position.y=(i?-h:0)+(i?-1:1)*h*.5*openness;
   }
  }
  for(const id of this.entries.keys())if(!live.has(id))this.release(id);
 }
 release(id){
  const e=this.entries.get(id);if(!e)return;
  this.scene.remove(e.group);
  for(const mesh of e.meshes)mesh.geometry.dispose();
  for(const material of e.materials)material.dispose();
  this.entries.delete(id);
 }
 dispose(){for(const id of this.entries.keys())this.release(id);for(const t of this.maps.values())t.dispose();this.maps.clear();}
}
