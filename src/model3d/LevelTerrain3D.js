import * as T from '../vendorBridge/three.js';
import {AUTHORED_ATLAS_SIZE,authoredAtlasRGBA} from './AuthoredSceneryAtlas.js';
export const LAB_TERRAIN_TILES=new Set(['#','^','v','=','s']);
export function levelTileProfile(tile,size=32){return tile==='^'?[[0,-size],[size,-size],[size,0]]:tile==='v'?[[0,0],[0,-size],[size,-size]]:[[0,0],[0,-size],[size,-size],[size,0]];}
// Surface appearance follows the authored room; collision remains the tile profile.
const BIOME_SURFACES={
 'digital-graveyard':{colors:[0x42555b,0x8da5a8,0xc9eef0,0x6a8891],detail:'steel'},
 'office-interior':{colors:[0x42423e,0x68645b,0xb7a381,0x73695c],detail:'concrete'},
 'industrial-lab':{colors:[0x30393b,0x526164,0xa38458,0x54606a],detail:'steel'},
 'ice-cave':{colors:[0x314657,0x557384,0xbde5ef,0x566c78],detail:'ice'},
 'destroyed-city':{colors:[0x413b37,0x5d554d,0x9c8472,0x665651],detail:'concrete'},
 interstate:{colors:[0x33383c,0x484d4e,0xb79d65,0x696d6b],detail:'asphalt'},
 'rooftop-skyline':{colors:[0x444950,0x697483,0x9daab7,0x596473],detail:'concrete'},
 tundra:{colors:[0x4e5861,0x778795,0xe2eff7,0xb6ccd8],detail:'snow'}
};
function terrainDetail(profile){
 const key=({steel:'paintSteel',concrete:'concrete',asphalt:'asphalt',ice:'ice',snow:'snow',rock:'rock'})[profile],pixels=authoredAtlasRGBA(key);
 if(pixels){
  const tex=new T.DataTexture(pixels,AUTHORED_ATLAS_SIZE,AUTHORED_ATLAS_SIZE,T.RGBAFormat);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
 }
 const n=32,fallbackPixels=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=(y*n+x)*4,noise=((Math.imul(x+11,73428767)^Math.imul(y+17,912931))>>>4)%23-11;
  let v=226+noise;
  if(profile==='ice')v+=12*Math.sin((x+y)*.45)+7*Math.sin(y*.8);
  if(profile==='snow')v=242+noise*.55;
  if(profile==='asphalt')v=205+noise*2-(noise>8?21:0);
  if(profile==='steel'){
   const grain=((x+3)*17)%11-5, pit=(x*13+y*29)%167===0?54:0;
   const edge=Math.min(x,y,n-1-x,n-1-y), slots=(x%7<=2&&y>=7&&y<=22);
   v=210+grain+noise*.9-pit+(edge===1?10:edge===0?-32:0)-(slots?72:0);
  }
  if(profile==='concrete')v-=Math.abs(x-15-2*Math.sin(y*.31))<.55?27:0;
  fallbackPixels[k]=fallbackPixels[k+1]=fallbackPixels[k+2]=Math.max(0,Math.min(255,v));fallbackPixels[k+3]=255;
 }
 const tex=new T.DataTexture(fallbackPixels,n,n,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
// Separate tread plates from vertical painted steel. The slot shadows and
// edges are baked at tile scale; ramps and collision surfaces are untouched.
function serviceDeckTexture(){
 const n=64,pixels=new Uint8Array(n*n*4),steel=authoredAtlasRGBA('paintSteel');
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  const i=(z*n+x)*4,g=steel?.[(((z*2+17)%AUTHORED_ATLAS_SIZE)*AUTHORED_ATLAS_SIZE+(x*2+2))*4]??200;
  const rim=x<3||x>=61||z<8||z>=56||z===31||z===32;
  const slit=x%6===2||x%6===3, lip=x%6===4;
  const seam=x===0||z===1||z===62;
  const v=seam?g*.22:rim?g*.50:slit?g*.22:lip?g*.79:g*.56;
  const stripe=(z===4||z===5||z===58||z===59)&&((x+z)%18<10);
  pixels.set(stripe?[166,128,68,255]:[v,v*.99,v*.94,255],i);
 }
 const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
// Adjacent slices share contour samples: one fitted escarpment, not a
// vertical stack of unrelated rocks. Hard ridges taper above the doorway.
function cliffSlice(row,size,depth,cave){
 const positions=[], triangles=[],uv=[];
 for(let i=0;i<=3;i++){
  const y=row+i/3, taper=Math.min(1,Math.max(0,(16-y)/2.5));
  const drift=.17*Math.sin(y*.58)+.08*Math.cos(y*1.39);
  const width=(.85+taper*(.56+.42*Math.sin(y*.43+.6)+.13*Math.sin(y*2.6)))*size;
  const front=depth/2+size*.10;
  // The cave shoulder rolls into the vista, away from the play plane.
  // Preserve the original tundra profile and the clearance at the lintel.
  const shoulder=cave?taper*Math.max(0,Math.min(1,(14.5-y)/6.2))*(2.55+.26*Math.sin(y*.91)):0;
  const ridge=[
   [-.28,front-size*.50],
   [-.04+drift,front+size*(.34+.09*Math.sin(y*1.8))],
   [.31+drift,front+size*(.17+.12*Math.cos(y*1.2))],
   [.64+drift,front+size*(.22+.14*Math.sin(y*.8+.8))],
   [width/size+shoulder*.36,front-size*.13-(cave?depth*.18:0)],
   [width/size+.27*taper+shoulder,-depth*(cave?.57:.20)]
  ];
  for(const [x,z] of ridge){positions.push(x*size,-i*size/3,z);uv.push(x*.65,y*.25);}
  if(i>0)for(let k=0;k<ridge.length-1;k++){
   const a=(i-1)*ridge.length+k,b=i*ridge.length+k;
   triangles.push(a,b,a+1,a+1,b,b+1);
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(triangles);geometry.computeVertexNormals();
 return geometry;
}
export class LevelTerrain3D{
 constructor(scene){this.scene=scene;this.group=new T.Group();scene.add(this.group);this.entries=new Map();this.geometries=new Map();
  this.biomes=new Map(Object.entries(BIOME_SURFACES).map(([id,{colors,detail}])=>{
   const materials=colors.map(color=>new T.MeshStandardMaterial({color,roughness:.91,metalness:0}));
   materials[1].map=terrainDetail(detail);
   if(id==='ice-cave'||id==='tundra'){materials[3].flatShading=true;materials[3].map=terrainDetail('rock');materials[3].map.wrapS=materials[3].map.wrapT=T.RepeatWrapping;}
   return [id,materials];
  }));
  this.shell=new T.MeshStandardMaterial({color:0x2d3f47,metalness:.34,roughness:.73});this.panel=new T.MeshStandardMaterial({color:0x596567,metalness:.24,roughness:.76,map:terrainDetail('steel')});this.serviceDeck=new T.MeshStandardMaterial({color:0xb7b9b5,roughness:.82,metalness:.18,map:serviceDeckTexture()});this.trim=new T.MeshStandardMaterial({color:0x8c8e7f,metalness:.38,roughness:.59});this.light=new T.MeshStandardMaterial({color:0xffcd93,emissive:0xf29d56,emissiveIntensity:.92,roughness:.35});
 }
 clear(){for(const e of this.entries.values())this.group.remove(e);this.entries.clear();for(const g of this.geometries.values())g.dispose();this.geometries.clear();}
 geometry(tile,size,depth){const key=tile+':'+size+':'+depth;if(!this.geometries.has(key)){const shape=new T.Shape();levelTileProfile(tile,size).forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();const g=new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:true,bevelSegments:1,bevelThickness:.68,bevelSize:.68,curveSegments:1});g.translate(0,0,-depth/2);this.geometries.set(key,g);}return this.geometries.get(key);}
 box(w,h,d){const key=[w,h,d].join(':');if(!this.geometries.has(key))this.geometries.set(key,new T.BoxGeometry(w,h,d));return this.geometries.get(key);}
 // A texture spans four world tiles on the face, producing larger
 // nonrepetitive chips/stone strata without changing a tile's profile.
 panelGeometry(w,h,d,x,y){
  const ox=((x%4)+4)%4,oy=((y%4)+4)%4,key='authored-panel:'+w+':'+h+':'+d+':'+ox+':'+oy;
  if(!this.geometries.has(key)){
   const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+ox)/4,(uv.getY(i)+3-oy)/4);
   this.geometries.set(key,g);
  }return this.geometries.get(key);
 }
 update(world,view,settings){
  const enabled=settings.tileStyle==='lab-blue'&&world;this.group.visible=Boolean(enabled);if(!enabled){if(this.entries.size)this.clear();return;}
  const size=world.tileSize||32,depth=settings.tileDepth||80,signature=size+':'+depth;if(this.signature!==signature){this.clear();this.signature=signature;}
  const active=new Set(),left=Math.max(0,Math.floor(view.x/size)-3),right=Math.min(world.width-1,Math.ceil((view.x+view.width)/size)+3),top=Math.max(0,Math.floor(view.y/size)-3),bottom=Math.min(world.height-1,Math.ceil((view.y+view.height)/size)+3);
  const rooms=world.data?.frozenCoreCampaign?.rooms??world.data?.combatTest?.rooms??[];
  const zoneByColumn=new Map();
  for(let x=left;x<=right;x++){
   const room=rooms.find(r=>x*size>=r.minX&&(x*size<r.maxX||(r===rooms.at(-1)&&x*size===r.maxX)));
   if(room)zoneByColumn.set(x,room);
  }
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   const tile=world.getTile(x,y);if(!LAB_TERRAIN_TILES.has(tile))continue;const room=zoneByColumn.get(x),biome=this.biomes.get(room?.id),edge=room&&x*size===room.minX&&y>=1&&y<=15;const key=x+':'+y+':'+tile+':'+world.getTile(x,y-1)+':'+(room?.id??'')+':'+Boolean(edge);active.add(key);if(this.entries.has(key))continue;
   const group=new T.Group();group.position.set(x*size,-y*size,0);
   if(tile==='='||tile==='s'){
    // Thin real deck, top exactly at the one-way collision boundary. The
    // open underside reads as jump-through rather than a solid wall.
    const deckDepth=Math.max(size*.8,depth*.58),thickness=size*.14;
    const piece=(w,h,d,px,py,pz,m)=>{const mesh=new T.Mesh(this.box(w,h,d),m);mesh.position.set(px,py,pz);group.add(mesh);return mesh;};
    piece(size,thickness,deckDepth,size/2,-thickness/2,0,this.shell);
    const tread=piece(size-.3,.7,deckDepth-2,size/2,-.35,0,this.serviceDeck);tread.userData.oneWayDeck=true;
    for(const sign of [-1,1]){
     const z=sign*(deckDepth/2-1);
     piece(size,thickness+1,2.2,size/2,-(thickness+1)/2,z,this.trim);
     for(const bx of [size*.17,size*.83])piece(2.1,1.5,2,bx,-thickness*.5,z+sign,this.shell);
    }
    piece(size*.19,size*.12,deckDepth*.85,size/2,-thickness-size*.06,0,this.shell);
    if(tile==='s')piece(size*.7,1.3,1.4,size/2,-thickness*.5,deckDepth/2+1.2,this.light);
    this.group.add(group);this.entries.set(key,group);continue;
   }
   group.add(new T.Mesh(this.geometry(tile,size,depth),biome?.[0]??this.shell));
   if(tile==='#'){
    const natural=room?.id==='ice-cave'||room?.id==='tundra'||room?.id==='interstate';
    const panel=new T.Mesh(this.panelGeometry(natural?size-.05:size-3,natural?size-.05:size-3,.6,x,y),biome?.[1]??this.panel);panel.position.set(size/2,-size/2,depth/2+.8);group.add(panel);
    // A welded frame and bolt pads break the industrial panel grid. Only
    // the silhouette row gets the extra geometry; surrounding bulk tiles
    // keep the textured face alone for inexpensive scrolling.
    if(!biome&&!['#','^','v'].includes(world.getTile(x,y-1))){
     const frame=new T.Mesh(this.box(size-3,2.4,3.3),this.trim);frame.position.set(size/2,-2,depth/2+1.4);group.add(frame);
     const bolt=new T.Mesh(this.box(2.5,2.5,1.6),this.shell);bolt.position.set(x%2?5:size-5,-size+5,depth/2+1.85);group.add(bolt);
    }
    if(!['#','^','v'].includes(world.getTile(x,y-1))){
     const snow=room?.id==='ice-cave'||room?.id==='tundra', highway=room?.id==='interstate';
     const lipHeight=snow?5+(x%3)*1:1.5;
     const lip=new T.Mesh(this.box(size-1,lipHeight,depth-1),highway?biome[0]:biome?.[2]??this.trim);
     lip.position.set(size/2,-lipHeight/2,0);group.add(lip);
     // Keep the top face in the exact existing floor plane and add surface
     // character to the visible deck behind the leading lip.
     const grated=(room?.id==='reactor'||room?.id==='dock')&&y*size===(room.floorY??21*size);
     const deckDepth=Math.max(1,depth-5);
     const deck=new T.Mesh(grated?this.box(size-1,.35,deckDepth):this.panelGeometry(size-1,.35,deckDepth,x,0),grated?this.serviceDeck:biome?.[1]??this.panel);
     deck.position.set(size/2,grated ? .86 : .12,0);group.add(deck);
     if(snow){const bank=new T.Mesh(this.box(size-.05,lipHeight,1.2),biome[2]);bank.position.set(size/2,-lipHeight/2,depth/2+1.3);group.add(bank);}
     if(highway&&x%4!==0){const stripe=new T.Mesh(this.box(size-2,2,1.2),biome[2]);stripe.position.set(size/2,-6,depth/2+1.25);group.add(stripe);}
     if(!biome&&x%4===1){const light=new T.Mesh(this.box(size*.5,1.5,1),this.light);light.position.set(size/2,-4,depth/2+1.4);group.add(light);}
    }
   }
   // A texture cap and low edge strip follow the same slope as collision.
   // Keep the strip at the front face, never in the character's walk plane.
   if(tile==='^'||tile==='v'){
    const angle=(tile==='^'?1:-1)*Math.PI/4, length=Math.SQRT2*size;
    const tread=new T.Mesh(this.box(length-.5,.34,Math.max(1,depth-5)),biome?.[1]??this.serviceDeck);
    tread.rotation.z=angle;tread.position.set(size/2,-size/2+.91,0);
    tread.userData.labRampTread=true;group.add(tread);
    const edge=new T.Mesh(this.box(length-.7,1.55,2.2),biome?.[2]??this.trim);
    edge.rotation.z=angle;edge.position.set(size/2,-size/2-1.8,depth/2+.65);
    edge.userData.labRampEdge=true;group.add(edge);
   }
   // Low-relief rocky ice face stays above the door clearance. The collision
   // wall is unchanged and the door jamb uses its original tile depth.
   if(biome&&edge&&(room.id==='ice-cave'||room.id==='tundra')){
    const cave=room.id==='ice-cave',k='expedition-cliff:'+size+':'+depth+':'+y+(cave?'':':tundra');
    if(!this.geometries.has(k))this.geometries.set(k,cliffSlice(y,size,depth,cave));
    const cliff=new T.Mesh(this.geometries.get(k),biome[3]);cliff.userData.expeditionCliff=true;group.add(cliff);
   }
   this.group.add(group);this.entries.set(key,group);
  }
  for(const [key,entry]of this.entries)if(!active.has(key)){this.group.remove(entry);this.entries.delete(key);}
 }
 dispose(){this.clear();for(const m of [this.shell,this.panel,this.serviceDeck,this.trim,this.light,...[...this.biomes.values()].flat()]){m.map?.dispose();m.dispose();}this.group.removeFromParent();}
}
