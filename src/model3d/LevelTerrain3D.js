import * as T from '../vendorBridge/three.js';
export const LAB_TERRAIN_TILES=new Set(['#','^','v']);
export function levelTileProfile(tile,size=32){return tile==='^'?[[0,-size],[size,-size],[size,0]]:tile==='v'?[[0,0],[0,-size],[size,-size]]:[[0,0],[0,-size],[size,-size],[size,0]];}
export class LevelTerrain3D{
 constructor(scene){this.scene=scene;this.group=new T.Group();scene.add(this.group);this.entries=new Map();this.geometries=new Map();
  this.shell=new T.MeshStandardMaterial({color:0x28536d,metalness:.6,roughness:.43});this.panel=new T.MeshStandardMaterial({color:0x356880,metalness:.5,roughness:.5});this.trim=new T.MeshStandardMaterial({color:0x76b4c4,metalness:.7,roughness:.3});this.light=new T.MeshStandardMaterial({color:0x9edfeb,emissive:0x237b97,emissiveIntensity:.7,roughness:.35});
 }
 clear(){for(const e of this.entries.values())this.group.remove(e);this.entries.clear();for(const g of this.geometries.values())g.dispose();this.geometries.clear();}
 geometry(tile,size,depth){const key=tile+':'+size+':'+depth;if(!this.geometries.has(key)){const shape=new T.Shape();levelTileProfile(tile,size).forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();const g=new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:true,bevelSegments:1,bevelThickness:.45,bevelSize:.45,curveSegments:1});g.translate(0,0,-depth/2);this.geometries.set(key,g);}return this.geometries.get(key);}
 box(w,h,d){const key=[w,h,d].join(':');if(!this.geometries.has(key))this.geometries.set(key,new T.BoxGeometry(w,h,d));return this.geometries.get(key);}
 update(world,view,settings){
  const enabled=settings.tileStyle==='lab-blue'&&world;this.group.visible=Boolean(enabled);if(!enabled){if(this.entries.size)this.clear();return;}
  const size=world.tileSize||32,depth=settings.tileDepth||80,signature=size+':'+depth;if(this.signature!==signature){this.clear();this.signature=signature;}
  const active=new Set(),left=Math.max(0,Math.floor(view.x/size)-3),right=Math.min(world.width-1,Math.ceil((view.x+view.width)/size)+3),top=Math.max(0,Math.floor(view.y/size)-3),bottom=Math.min(world.height-1,Math.ceil((view.y+view.height)/size)+3);
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   const tile=world.getTile(x,y);if(!LAB_TERRAIN_TILES.has(tile))continue;const key=x+':'+y+':'+tile+':'+world.getTile(x,y-1);active.add(key);if(this.entries.has(key))continue;
   const group=new T.Group();group.position.set(x*size,-y*size,0);group.add(new T.Mesh(this.geometry(tile,size,depth),this.shell));
   if(tile==='#'){
    const panel=new T.Mesh(this.box(size-3,size-3,.6),this.panel);panel.position.set(size/2,-size/2,depth/2+.8);group.add(panel);
    if(!LAB_TERRAIN_TILES.has(world.getTile(x,y-1))){const lip=new T.Mesh(this.box(size-1,1.5,depth-1),this.trim);lip.position.set(size/2,-.8,0);group.add(lip);
     if(x%4===1){const light=new T.Mesh(this.box(size*.5,1.5,1),this.light);light.position.set(size/2,-4,depth/2+1.4);group.add(light);}
    }
   }
   this.group.add(group);this.entries.set(key,group);
  }
  for(const [key,entry]of this.entries)if(!active.has(key)){this.group.remove(entry);this.entries.delete(key);}
 }
 dispose(){this.clear();for(const m of [this.shell,this.panel,this.trim,this.light])m.dispose();this.group.removeFromParent();}
}
