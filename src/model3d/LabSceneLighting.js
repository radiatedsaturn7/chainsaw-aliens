import * as T from '../vendorBridge/three.js';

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
export class LabSceneLighting {
 constructor(scene){
  this.scene=scene;this.skies=new Map(); this.fog=new T.Fog(0x102635,1000,2200);
  this.root=new T.Group();scene.add(this.root);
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
 }
 update(c,settings,ambient,key){
  const ownFog=this.scene.fog===this.fog, enabled=settings.tileStyle==='lab-blue'&&Boolean(settings.world?.data?.combatTest?.rooms);
  this.root.visible=enabled;
  if(!enabled){
   if(ownFog)this.scene.fog=null;
   if([...this.skies.values()].includes(this.scene.background))this.scene.background=new T.Color(settings.background);
   for(const lamp of this.bounces)lamp.intensity=0;
   ambient.color.set(0xddeeff);ambient.groundColor.set(0x524236);
   return;
  }
  const rooms=settings.world.data.combatTest.rooms;
  const zone=(x)=>ZONES[rooms.find(r=>x>=r.minX&&x<r.maxX)?.id]||LAB;
  const current=rooms.find(r=>c.x>=r.minX&&c.x<r.maxX)?.id;
  const palette=zone(c.x), openAir=Boolean(SKY[current])&&current!=='ice-cave';
  const sky=String(settings.background).toLowerCase()===DEFAULT_BLUE_LAB_SKY?SKY[current]??settings.background:settings.background;
  if(openAir&&String(settings.background).toLowerCase()===DEFAULT_BLUE_LAB_SKY){
   if(!this.skies.has(current))this.skies.set(current,skyTexture(sky));
   this.scene.background=this.skies.get(current);
  }else if(this.scene.background?.isColor)this.scene.background.set(sky);
  else this.scene.background=new T.Color(sky);
  ambient.color.set(palette[0]);ambient.groundColor.set(palette[1]);ambient.intensity=(openAir?2.45:1.92)*settings.light;
  key.color.set(palette[0]);key.intensity=2.2*settings.light;
  this.fog.color.set(sky);
  // Near plane and the full walkable floor stay crisp. Only deeper scenery fades.
  this.fog.near=c.distance+40;this.fog.far=c.distance+1500;
  this.scene.fog=this.fog;
  const size=settings.world.tileSize||32, floor=21*size;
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
  for(const [i,lamp] of this.bounces.entries()){
   const loc=nearest[i];
   if(!loc){lamp.intensity=0;continue;}
   lamp.color.set(loc.color);lamp.position.set(loc.x,-floor+size*(fixtureHeight-.22),-settings.tileDepth*.29);
   lamp.intensity=30000*settings.light*Math.max(0,1-Math.abs(loc.x-c.x)/450);
  }
 }
 dispose(){
  this.root.removeFromParent();if(this.scene.fog===this.fog)this.scene.fog=null;
  for(const [id,sky] of this.skies){if(this.scene.background===sky)this.scene.background=null;sky.dispose();}this.skies.clear();
  for(const f of this.fixtures)f.emissive.dispose();
  for(const item of [this.body,this.trim,this.diffuser,this.post,this.foot,this.arm,this.shell,this.rim])item.dispose();
 }
}
