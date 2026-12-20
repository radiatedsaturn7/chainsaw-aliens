import * as T from '../vendorBridge/three.js';
export const LAB_TERRAIN_TILES=new Set(['#','^','v']);
export function levelTileProfile(tile,size=32){return tile==='^'?[[0,-size],[size,-size],[size,0]]:tile==='v'?[[0,0],[0,-size],[size,-size]]:[[0,0],[0,-size],[size,-size],[size,0]];}
// Surface appearance follows the authored room; collision remains the tile profile.
const BIOME_SURFACES={
 'ice-cave':{colors:[0x314657,0x557384,0xbde5ef,0x759cba],detail:'ice'},
 'destroyed-city':{colors:[0x413b37,0x5d554d,0x9c8472,0x665651],detail:'concrete'},
 interstate:{colors:[0x33383c,0x484d4e,0xb79d65,0x696d6b],detail:'asphalt'},
 'rooftop-skyline':{colors:[0x444950,0x697483,0x9daab7,0x596473],detail:'concrete'},
 tundra:{colors:[0x4e5861,0x778795,0xe2eff7,0xb6ccd8],detail:'snow'}
};
function terrainDetail(profile){
 const n=32,pixels=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=(y*n+x)*4,noise=((Math.imul(x+11,73428767)^Math.imul(y+17,912931))>>>4)%23-11;
  let v=226+noise;
  if(profile==='ice')v+=12*Math.sin((x+y)*.45)+7*Math.sin(y*.8);
  if(profile==='snow')v=242+noise*.55;
  if(profile==='asphalt')v=205+noise*2-(noise>8?21:0);
  if(profile==='concrete')v-=Math.abs(x-15-2*Math.sin(y*.31))<.55?27:0;
  pixels[k]=pixels[k+1]=pixels[k+2]=Math.max(0,Math.min(255,v));pixels[k+3]=255;
 }
 const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
export class LevelTerrain3D{
 constructor(scene){this.scene=scene;this.group=new T.Group();scene.add(this.group);this.entries=new Map();this.geometries=new Map();
  this.biomes=new Map(Object.entries(BIOME_SURFACES).map(([id,{colors,detail}])=>{
   const materials=colors.map(color=>new T.MeshStandardMaterial({color,roughness:.91,metalness:0}));
   materials[1].map=terrainDetail(detail);
   return [id,materials];
  }));
  this.shell=new T.MeshStandardMaterial({color:0x28536d,metalness:.6,roughness:.43});this.panel=new T.MeshStandardMaterial({color:0x356880,metalness:.5,roughness:.5});this.trim=new T.MeshStandardMaterial({color:0x76b4c4,metalness:.7,roughness:.3});this.light=new T.MeshStandardMaterial({color:0x9edfeb,emissive:0x237b97,emissiveIntensity:.7,roughness:.35});
 }
 clear(){for(const e of this.entries.values())this.group.remove(e);this.entries.clear();for(const g of this.geometries.values())g.dispose();this.geometries.clear();}
 geometry(tile,size,depth){const key=tile+':'+size+':'+depth;if(!this.geometries.has(key)){const shape=new T.Shape();levelTileProfile(tile,size).forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();const g=new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:true,bevelSegments:1,bevelThickness:.45,bevelSize:.45,curveSegments:1});g.translate(0,0,-depth/2);this.geometries.set(key,g);}return this.geometries.get(key);}
 box(w,h,d){const key=[w,h,d].join(':');if(!this.geometries.has(key))this.geometries.set(key,new T.BoxGeometry(w,h,d));return this.geometries.get(key);}
 update(world,view,settings){
  const enabled=settings.tileStyle==='lab-blue'&&world;this.group.visible=Boolean(enabled);if(!enabled){if(this.entries.size)this.clear();return;}
  const size=world.tileSize||32,depth=settings.tileDepth||80,signature=size+':'+depth;if(this.signature!==signature){this.clear();this.signature=signature;}
  const active=new Set(),left=Math.max(0,Math.floor(view.x/size)-3),right=Math.min(world.width-1,Math.ceil((view.x+view.width)/size)+3),top=Math.max(0,Math.floor(view.y/size)-3),bottom=Math.min(world.height-1,Math.ceil((view.y+view.height)/size)+3);
  const rooms=(world.data?.combatTest?.rooms??[]).filter(r=>this.biomes.has(r.id));
  const zoneByColumn=new Map();
  for(let x=left;x<=right;x++){
   const room=rooms.find(r=>x*size>=r.minX&&(x*size<r.maxX||(r===rooms.at(-1)&&x*size===r.maxX)));
   if(room)zoneByColumn.set(x,room);
  }
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   const tile=world.getTile(x,y);if(!LAB_TERRAIN_TILES.has(tile))continue;const room=zoneByColumn.get(x),biome=this.biomes.get(room?.id),edge=room&&x*size===room.minX&&y>=1&&y<=15;const key=x+':'+y+':'+tile+':'+world.getTile(x,y-1)+':'+(room?.id??'')+':'+Boolean(edge);active.add(key);if(this.entries.has(key))continue;
   const group=new T.Group();group.position.set(x*size,-y*size,0);group.add(new T.Mesh(this.geometry(tile,size,depth),biome?.[0]??this.shell));
   if(tile==='#'){
    const natural=room?.id==='ice-cave'||room?.id==='tundra'||room?.id==='interstate';
    const panel=new T.Mesh(this.box(natural?size-.05:size-3,natural?size-.05:size-3,.6),biome?.[1]??this.panel);panel.position.set(size/2,-size/2,depth/2+.8);group.add(panel);
    if(!LAB_TERRAIN_TILES.has(world.getTile(x,y-1))){
     const snow=room?.id==='ice-cave'||room?.id==='tundra', highway=room?.id==='interstate';
     const lipHeight=snow?5+(x%3)*1:1.5;
     const lip=new T.Mesh(this.box(size-1,lipHeight,depth-1),highway?biome[0]:biome?.[2]??this.trim);
     lip.position.set(size/2,-lipHeight/2,0);group.add(lip);
     if(snow){const bank=new T.Mesh(this.box(size-.05,lipHeight,1.2),biome[2]);bank.position.set(size/2,-lipHeight/2,depth/2+1.3);group.add(bank);}
     if(highway&&x%4!==0){const stripe=new T.Mesh(this.box(size-2,2,1.2),biome[2]);stripe.position.set(size/2,-6,depth/2+1.25);group.add(stripe);}
     if(!biome&&x%4===1){const light=new T.Mesh(this.box(size*.5,1.5,1),this.light);light.position.set(size/2,-4,depth/2+1.4);group.add(light);}
    }
   }
   // Low-relief rocky ice face stays above the door clearance. The collision
   // wall is unchanged and the door jamb uses its original tile depth.
   if(biome&&edge&&(room.id==='ice-cave'||room.id==='tundra')){
    const k='expedition-crag:'+size;
    if(!this.geometries.has(k))this.geometries.set(k,new T.DodecahedronGeometry(size*.55,0));
    const rock=new T.Mesh(this.geometries.get(k),biome[3]);
    rock.position.set(size*(y%2?.35:.7),-size*.5,depth/2+size*.03);
    rock.rotation.set(y*.57,y*.41,y*.19);rock.scale.set(1.35+y%3*.18,1.65,.85);group.add(rock);
    // A second, deeper rock face carries the left cliff into the vista
    // without invading the player's route or the lower door opening.
    const shoulder=new T.Mesh(this.geometries.get(k),biome[0]);
    shoulder.position.set(size*1.42,-size*.5,-depth*.20);
    shoulder.rotation.set(y*.39,y*.47,-.51);shoulder.scale.set(1.6+y%4*.12,1.6,.95);group.add(shoulder);
   }
   this.group.add(group);this.entries.set(key,group);
  }
  for(const [key,entry]of this.entries)if(!active.has(key)){this.group.remove(entry);this.entries.delete(key);}
 }
 dispose(){this.clear();for(const m of [this.shell,this.panel,this.trim,this.light,...[...this.biomes.values()].flat()]){m.map?.dispose();m.dispose();}this.group.removeFromParent();}
}
