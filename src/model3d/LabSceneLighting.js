import * as T from '../vendorBridge/three.js';
import {AUTHORED_ATLAS_SIZE,authoredAtlasRGBA} from './AuthoredSceneryAtlas.js';

// Small fixed light pool. Fixtures are tied to world coordinates, never to
// the camera, so scrolling doesn't drag the light across the set.
const ZONES={
 tower:[0xb9d6ea,0x404955,0xc6d7e2,0x87a8c3],
 'ice-cave':[0xa3d9ff,0x34445e,0x9ddfff,0x6ca9ff],
 'destroyed-city':[0xf6d6b7,0x514238,0xffb372,0xd09266],
 interstate:[0xd3dff2,0x403e40,0xfac783,0xe1a14f],
 'rooftop-skyline':[0xbcd5ff,0x474151,0xffad72,0xcb91e6],
 tundra:[0xd1e6ff,0x475b63,0xc5dcfa,0x98d3ef]
};
const LAB=[0xd2e5ed,0x4c3f38,0xffce9b,0x60c5e4];
const SKY={
 tower:0x495f73,
 'ice-cave':0x15283b, 'destroyed-city':0x605654, interstate:0x4b6477,
 'rooftop-skyline':0x344b69, tundra:0x638397
};
const DEFAULT_BLUE_LAB_SKY='#091723';
// Small texture with overcast cloud bands and horizon haze. Only stock
// open-air lab rooms get this; custom sky colors remain exact.
function skyTexture(code){
 const n=64,bytes=new Uint8Array(n*n*4),base=[(code>>16)&255,(code>>8)&255,code&255];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const t=y/(n-1),cloud=.033*Math.sin(x*.13+y*.32)+.026*Math.sin(x*.047-y*.20)+.015*Math.cos(x*.24+y*.10);
  const factor=1.15-.36*t+cloud;
  const i=(y*n+x)*4;
  for(let c=0;c<3;c++)bytes[i+c]=Math.max(0,Math.min(255,Math.round(base[c]*factor)));
  bytes[i+3]=255;
 }
 const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex;
}
const BAY=256;
const fixtureHeight=5.15;
const ROOM_RIGS={
 reactor:{span:254,elevation:432,depth:1.20,steel:0x42535b,accent:0x9e7b43,light:0xffd6a5},
 dock:{span:298,elevation:429,depth:1.35,steel:0x3a4746,accent:0x8e7948,light:0xffc184},
 office:{span:256,elevation:419,depth:1.10,steel:0x414745,accent:0x667775,light:0xe2d9ba},
 hospital:{span:272,elevation:416,depth:1.18,steel:0x4a5350,accent:0x58756e,light:0xdeebd8}
};
const roomRig=id=>Object.hasOwn(ROOM_RIGS,id)?ROOM_RIGS[id]:null;
const MAX_RIGS=7;
// Recessed ceiling bays: thin front flange, deep rear deck and transverse ribs.
// Above the action plane, presentation only, pooled and locked to room coordinates.
class RoomCeilings {
 constructor(root){
  this.box=new T.BoxGeometry(1,1,1);
  const steel=authoredAtlasRGBA('paintSteel');
  this.map=new T.DataTexture(steel,AUTHORED_ATLAS_SIZE,AUTHORED_ATLAS_SIZE,T.RGBAFormat);
  this.map.colorSpace=T.SRGBColorSpace;this.map.magFilter=T.LinearFilter;
  this.map.minFilter=T.LinearMipmapLinearFilter;this.map.generateMipmaps=true;this.map.needsUpdate=true;
  this.bays=Array.from({length:MAX_RIGS},()=>{
   const group=new T.Group(),steel=new T.MeshStandardMaterial({roughness:.84,metalness:.26,map:this.map}),
    accent=new T.MeshStandardMaterial({roughness:.88,metalness:.21}),
    dark=new T.MeshStandardMaterial({color:0x151b1c,roughness:.91}),
    lens=new T.MeshStandardMaterial({roughness:.48});
   const beams=[steel,dark,steel,steel,accent,dark,lens,steel].map(m=>new T.Mesh(this.box,m));
   group.add(...beams);root.add(group);
   return {group,beams,steel,accent,dark,lens};
  });
 }
 update(c,rooms,tileDepth,tileSize){
  const width=c.width||800,min=c.x-width/2-320,max=c.x+width/2+320;
  const visible=[];
  for(const r of rooms){
   const style=roomRig(r.id);if(!style||r.maxX<min||r.minX>max)continue;
   for(let x=r.minX+40;x+104<r.maxX;x+=style.span){
    const span=Math.min(style.span,r.maxX-x-30);
    if(x+span>min&&x<max)visible.push({x,span,r,style});
   }
  }
  visible.sort((a,b)=>Math.abs(a.x+a.span/2-c.x)-Math.abs(b.x+b.span/2-c.x));
  for(let i=0;i<this.bays.length;i++){
   const {group,beams,steel,accent,lens}=this.bays[i],bay=visible[i];group.visible=Boolean(bay);
   if(!bay)continue;
   const {x,span,r,style}=bay,depth=tileDepth*style.depth;
   const floor=Number.isFinite(r.floorY)?r.floorY:21*tileSize;
   group.position.set(x+span/2,-floor+style.elevation*tileSize/32,-tileDepth*.75);
   steel.color.set(style.steel);accent.color.set(style.accent);lens.color.set(style.light);
   lens.emissive.set(style.light);lens.emissiveIntensity=1.45;
   const place=(j,w,h,d,x,y,z)=>{beams[j].scale.set(w,h,d);beams[j].position.set(x,y,z);};
   place(0,span-12,13,depth,0,9,0); // ceiling deck
   place(1,span-20,4,depth*.81,0,.5,-depth*.045); // recessed underside
   place(2,16,38,depth+5,-span/2+8,8,0); // cross rib
   place(3,span-25,16,10,0,-2,depth/2-4); // near flange
   place(4,span-28,2.4,3,0,-10,depth/2+1); // flange trim
   place(5,span*.46,8,21,0,-7,-depth*.02); // flush light housing
   place(6,span*(r.id==='hospital'?.33:.40),2,r.id==='office'?17:12,0,-12,-depth*.02);
   place(7,r.id==='hospital'?28:20,70,22,-span/2+8,43,-depth*.35); // back hanger to plenum
  }
  return visible;
 }
 dispose(){this.box.dispose();this.map.dispose();for(const b of this.bays){for(const key of ['steel','dark','accent','lens'])b[key].dispose();}}
}
export class LabSceneLighting {
 constructor(scene){
  this.scene=scene;this.skies=new Map(); this.fog=new T.Fog(0x102635,1000,2200);
  this.root=new T.Group();scene.add(this.root);this.ceilings=new RoomCeilings(this.root);
  this.shell=new T.MeshStandardMaterial({color:0x414446,roughness:.81,metalness:.18});
  this.rim=new T.MeshStandardMaterial({color:0x141b20,roughness:.85});
  this.post=new T.BoxGeometry(10,1,11);this.foot=new T.BoxGeometry(20,5,21);this.arm=new T.BoxGeometry(9,4,26);
  this.body=new T.BoxGeometry(47,8,12);this.trim=new T.BoxGeometry(55,2,16);this.diffuser=new T.BoxGeometry(38,2,9);
  this.fixtures=Array.from({length:5},()=>{
   const group=new T.Group(), emissive=new T.MeshStandardMaterial({roughness:.5});
   const body=new T.Mesh(this.body,this.shell), trim=new T.Mesh(this.trim,this.rim), lens=new T.Mesh(this.diffuser,emissive);
   const post=new T.Mesh(this.post,this.shell), foot=new T.Mesh(this.foot,this.rim), arm=new T.Mesh(this.arm,this.rim);
   // Cantilever lamp on a rigid utility column. The ballast plates sit
   // flush on the existing floor at the rear edge of the gameplay slab.
   trim.position.y=4;lens.position.y=-4.5;
   post.position.set(0,0,-22);foot.position.set(0,0,-22);arm.position.set(0,1,-14);
   group.add(post,foot,arm,body,trim,lens);this.root.add(group);
   return {group,emissive,post,foot};
  });
  this.bounces=Array.from({length:2},()=>{
   const lamp=new T.PointLight(0xffce9b,0,330,2);this.root.add(lamp);return lamp;
  });
  this.downlights=Array.from({length:3},()=>{
   const spot=new T.SpotLight(0xffd6a5,0,618,.53,.75,2);
   this.root.add(spot,spot.target);return spot;
  });
 }
 update(c,settings,ambient,key){
  const ownFog=this.scene.fog===this.fog, enabled=settings.tileStyle==='lab-blue'&&Boolean(settings.world?.data?.combatTest?.rooms);
  this.root.visible=enabled;
  if(!enabled){
   if(ownFog)this.scene.fog=null;
   if([...this.skies.values()].includes(this.scene.background))this.scene.background=new T.Color(settings.background);
   for(const lamp of [...this.bounces,...this.downlights])lamp.intensity=0;
   ambient.color.set(0xddeeff);ambient.groundColor.set(0x524236);
   key.target.position.set(0,0,0);key.target.updateMatrixWorld();
   return;
  }
  const rooms=settings.world.data.combatTest.rooms;
  const size=settings.world.tileSize||32;
  const ceilings=this.ceilings.update(c,rooms,settings.tileDepth,size);
  const zone=(x)=>ZONES[rooms.find(r=>x>=r.minX&&x<r.maxX)?.id]||LAB;
  const current=rooms.find(r=>c.x>=r.minX&&c.x<r.maxX)?.id;
  const palette=zone(c.x),indoor=Boolean(roomRig(current)), openAir=Boolean(SKY[current])&&current!=='ice-cave';
  const sky=String(settings.background).toLowerCase()===DEFAULT_BLUE_LAB_SKY?SKY[current]??settings.background:settings.background;
  if(openAir&&String(settings.background).toLowerCase()===DEFAULT_BLUE_LAB_SKY){
   if(!this.skies.has(current))this.skies.set(current,skyTexture(sky));
   this.scene.background=this.skies.get(current);
  }else if(this.scene.background?.isColor)this.scene.background.set(sky);
  else this.scene.background=new T.Color(sky);
  ambient.color.set(palette[0]);ambient.groundColor.set(palette[1]);ambient.intensity=(openAir?2.45:indoor?1.36:1.92)*settings.light;
  key.color.set(palette[0]);key.intensity=(indoor?1.25:2.2)*settings.light;
  // Directional target otherwise stayed at world origin: the fill grazed the
  // walls increasingly hard the farther right a bay was built.
  key.target.position.set(indoor?c.x:0,indoor?-(c.y??0):0,0);
  key.target.updateMatrixWorld();
  this.fog.color.set(sky);
  // Near plane and the full walkable floor stay crisp. Only deeper scenery fades.
  this.fog.near=c.distance+40;this.fog.far=c.distance+1500;
  this.scene.fog=this.fog;
  const floor=21*size;
  const anchor=Math.floor(c.x/BAY);
  const locations=this.fixtures.map(({group,emissive,post,foot},i)=>{
   const k=anchor-2+i, x=k*BAY+BAY/2, color=zone(x)[2];
   const current=rooms.find(r=>x>=r.minX&&x<r.maxX)?.id;
   const tile=Math.floor(x/size), support=fixtureHeight*size;
   const indoor=current==='reactor'||current==='dock'||current==='office'||current==='hospital';
   group.visible=indoor&&settings.world.getTile?.(tile,21)==='#';
   group.position.set(x,-floor+support,-settings.tileDepth*.32);
   post.scale.y=support;post.position.y=-support/2;
   foot.position.y=-support+2.5;
   emissive.color.set(color);emissive.emissive.set(color);emissive.emissiveIntensity=1.2;
   return {x,color,visible:group.visible};
  });
  const nearest=locations.filter(l=>l.visible).sort((a,b)=>Math.abs(a.x-c.x)-Math.abs(b.x-c.x));
  // Light reflected from the ice lane, below the dark ceiling. Use the
  // existing point-light pool: no extra fixtures or draw calls, and lights
  // stay at fixed locations as the camera scrolls. Adjacent pools overlap
  // while the entrance remains dark on the service-yard side.
  const cave=rooms.find(r=>r.id==='ice-cave'&&c.x>=r.minX&&c.x<r.maxX);
  const ice=[];
  const reach=8*size;
  if(cave){
   for(let x=cave.minX+reach;x<=cave.maxX-reach;x+=10*size){
    const dx=Math.abs(x-c.x);
    if(dx<reach)ice.push({x,dx});
   }
   ice.sort((a,b)=>a.dx-b.dx);
  }
  // A low, localized sodium glow near the rooftop service lane. The
  // background stays cold and the pool is at a fixed world coordinate.
  const rooftop=rooms.find(r=>r.id==='rooftop-skyline'&&c.x>=r.minX&&c.x<r.maxX);
  const roofReach=10*size, roofLight=rooftop?[.32,.676].map(t=>{
   const x=rooftop.minX+(rooftop.maxX-rooftop.minX)*t;
   return {x,dx:Math.abs(x-c.x)};
  }).filter(l=>l.dx<roofReach).sort((a,b)=>a.dx-b.dx):[];
  for(const [i,lamp] of this.bounces.entries()){
   lamp.distance=cave?reach:rooftop?roofReach:330;
   if(rooftop){
    const loc=roofLight[i];
    if(!loc){lamp.intensity=0;continue;}
    const edge=Math.max(0,Math.min(1,(roofReach-loc.dx)/(3*size)));
    lamp.color.set(0xffc38f);
    lamp.position.set(loc.x,-(rooftop.floorY??floor)+2.1*size,settings.tileDepth*.46);
    lamp.intensity=21400*(size/32)**2*settings.light*edge*edge*(3-2*edge);
    continue;
   }
   if(cave){
    const loc=ice[i];
    if(!loc){lamp.intensity=0;continue;}
    lamp.color.set(0xb8daeb);
    lamp.position.set(loc.x,-(cave.floorY??floor)+1.75*size,settings.tileDepth*.48);
    const t=Math.max(0,Math.min(1,(reach-loc.dx)/(size*2)));
    lamp.intensity=16500*(size/32)**2*settings.light*t*t*(3-2*t);
    continue;
   }
   const loc=nearest[i];
   if(!loc){lamp.intensity=0;continue;}
   lamp.color.set(loc.color);lamp.position.set(loc.x,-floor+size*(fixtureHeight-.22),-settings.tileDepth*.29);
   lamp.intensity=22000*settings.light*Math.max(0,1-Math.abs(loc.x-c.x)/450);
  }
  for(const [i,spot] of this.downlights.entries()){
   const loc=ceilings[i], x=loc&&loc.x+loc.span/2;
   const reach=loc?.style.span*1.10;
   if(!loc||Math.abs(x-c.x)>=reach){spot.intensity=0;continue;}
   const top=Number.isFinite(loc.r.floorY)?loc.r.floorY:floor;
   spot.color.set(loc.style.light);
   spot.position.set(x,-top+loc.style.elevation*size/32-18,-settings.tileDepth*.78);
   spot.target.position.set(x+27,-top,-settings.tileDepth*.27);
   spot.intensity=550000*settings.light*Math.max(0,1-Math.abs(x-c.x)/reach);
  }
 }
 dispose(){
  this.ceilings.dispose();this.root.removeFromParent();if(this.scene.fog===this.fog)this.scene.fog=null;
  for(const [id,sky] of this.skies){if(this.scene.background===sky)this.scene.background=null;sky.dispose();}this.skies.clear();
  for(const f of this.fixtures)f.emissive.dispose();
  for(const item of [this.body,this.trim,this.diffuser,this.post,this.foot,this.arm,this.shell,this.rim])item.dispose();
 }
}
