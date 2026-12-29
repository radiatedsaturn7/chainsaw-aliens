// Frozen Core set dressing follows the authored room's purpose rather than
// treating all 261 rooms as one blue laboratory. This is presentation only:
// the existing Level Editor tiles, models and gates are the authoritative map.
import * as T from '../vendorBridge/three.js';
import {AUTHORED_ATLAS_SIZE,authoredAtlasRGBA} from './AuthoredSceneryAtlas.js';

export const ROOM_ART_PALETTES=Object.freeze({
 industrial:{ambient:0xb7cfda,ground:0x3c3330,key:0xffdab4,background:0x111e26},
 office:{ambient:0xc2d2c3,ground:0x40372c,key:0xece1c2,background:0x262c2b},
 archive:{ambient:0xc5c1b2,ground:0x443b37,key:0xe7c59b,background:0x2b2926},
 ward:{ambient:0xc3e1dc,ground:0x354445,key:0xe3f3e1,background:0x263d40},
 sterile:{ambient:0xb1dad8,ground:0x253b3b,key:0xe3f3eb,background:0x1b3338},
 waiting:{ambient:0xc7d9cb,ground:0x404640,key:0xf5dfa9,background:0x23352e},
 network:{ambient:0x97c8da,ground:0x413549,key:0xb0dcf3,background:0x132535},
 thermal:{ambient:0xd0b49b,ground:0x3d2627,key:0xffbe82,background:0x302427},
 power:{ambient:0xb5b6cd,ground:0x392b40,key:0xe6cafc,background:0x201e31},
 freight:{ambient:0xacb8c2,ground:0x3b3732,key:0xf4cd94,background:0x1d252a},
 rail:{ambient:0xb6c4ca,ground:0x463d39,key:0xf1d8a7,background:0x222d33},
 cavern:{ambient:0x98c8e7,ground:0x263d54,key:0xaad8fa,background:0x121e2e},
 water:{ambient:0x82bfcb,ground:0x27374a,key:0xafdfe2,background:0x102a39},
 mineral:{ambient:0xa4bbd8,ground:0x39405b,key:0xd2d9fa,background:0x232a42},
 snow:{ambient:0xc3d8ea,ground:0x606f7e,key:0xe1eafb,background:0x6c8396,sky:'white'},
 road:{ambient:0xc2d5e4,ground:0x464c53,key:0xefdfbc,background:0x667688,sky:'storm'},
 rooftop:{ambient:0xc2d9f1,ground:0x495268,key:0xe8e2d1,background:0x4e627a,sky:'high'},
 desert:{ambient:0xcdd8e3,ground:0x67778b,key:0xf0e5d1,background:0x798a9c,sky:'dune'}
});

// External vistas are a deliberate whitelist: ice caves below ground and
// hospital rooms near the world surface must not inherit an exterior sky just
// because they share a biome or x coordinate.
const outdoor=new Map([
 ['high-rise radio tower','rooftop'],['east lookout','rooftop'],
 ['viaduct streetwalk','rooftop'],['rooftop utility stair','rooftop'],
 ['frozen wasteland','snow'],['thaw lock','snow'],
 ['abandoned interstate','road'],['tram incline','road'],
 ['frozen dune sea','desert'],['ice arch basin','desert']
]);
export function frozenArtStyle(name=''){
 const s=name.toLowerCase().trim();
 if(outdoor.has(s))return outdoor.get(s);
 // These named transit annexes are authored as ice-cave terrain, with
 // glacial wall/arch sets rather than railway infrastructure. Their shared
 // biome prefix must not override the natural foreground shelves.
 if(/^snowbound transit — (ice shelf|drift stair|buried escarpment|wind-scoured bedrock)$/.test(s))return 'cavern';
 if(s==='snowbound transit — frozen storm cistern')return 'water';
 if(/gas station|parking|metro|transit|rail|tram|viaduct|signal tower|brake house|snowed-in transfer hall|courier vestibule|masonry threshold/.test(s))return 'rail';
 if(/waiting|farewell lounge|family viewing|quiet room|memorial|eternity reception|consent & enrollment|donor registration|personal effects/.test(s))return 'waiting';
 if(/ward|first aid|hospital|refuge|shelter|surgical theatre|pharmacy|medical supply|imaging|unclaimed bodies/.test(s))return 'ward';
 if(/steril|decon|sample|culture|containment|observation hall|chemical|bioreactor|instrument cleaning|quarantine|isolation chamber/.test(s))return 'sterile';
 if(/offic|executive reception|personnel|reception hall|atrium|canteen|staff stairwell|records stairwell/.test(s)&&!/archive|vault|files|data hall|lift|basement/.test(s))return 'office';
 if(/archive|paper files|payroll|record|sealed documents|sorting|identity vault|personal archive|discharge/.test(s))return 'archive';
 if(/upload|connection|transfer status|network|memory|processor|telemetry|signal spine|data vault|priority processing/.test(s))return 'network';
 if(/thermal|geothermal|boiler|turbine|condenser|heat|exhaust|effluent/.test(s))return 'thermal';
 if(/machine core|switchboard|switchgear|relay|transformer|power|distribution|control/.test(s))return 'power';
 if(/freight|depot|cache|storage|cargo|elevator|lift|counterweight|supply/.test(s))return 'freight';
 if(/frozen|cave|glacial|\bice\b|fissure|crevasse|subglacial|rift|bedrock|whiteout|escarpment|snow/.test(s)){
  const feature=s.split(' — ').at(-1);
  // The biome name is context, not the feature. A Mineral Spring or Ice
  // Cathedral in Subglacial Sea isn't automatically another water room.
  if(/fossil|crystal|mineral|ribbon|pressure ridge|lens|strata|cathedral|needle/.test(feature))return 'mineral';
  if(/lake|sea|tide|spring|drain|blackwater|meltwater|cistern|spillway|water/.test(feature))return 'water';
  if(/^ice lenses — /.test(s))return 'mineral';
  if(/^subglacial sea — /.test(s)&&!/descent|crevasse|bore|rime|drift|ice|glacier|bedrock|thaw/.test(feature))return 'water';
  return 'cavern';
 }
 if(/water|coolant|pump|drain|reservoir|flooded|spillway/.test(s))return 'water';
 if(/\b(service|maintenance|utility|workshop)\b/.test(s))return 'freight';
 return 'industrial';
}
const cache=new WeakMap();
function index(world){
 const signature=world.roomIndexByTile??world.data;
 if(cache.has(signature))return cache.get(signature);
 const regions=(world.regions||[]).filter(r=>Array.isArray(r.rect)&&r.rect.length===4).map(r=>{
  const [x,y,w,h]=r.rect;return {...r,x,y,w,h,area:w*h,style:frozenArtStyle(r.name)};
 });
 const result={regions,roomStyles:new Map(),tileStyles:new Map()};
 if(signature&&typeof signature==='object')cache.set(signature,result);return result;
}
export function frozenRoomProfileAt(world,x,y){
 if(!world?.data?.frozenCoreCampaign)return null;
 const i=index(world),key=y*world.width+x;
 if(i.tileStyles.has(key))return i.tileStyles.get(key);
 // Small, bounded authored spaces take priority over shared shaft regions.
 const inside=i.regions.filter(r=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h).sort((a,b)=>a.area-b.area);
 const result=inside[0]??null;i.tileStyles.set(key,result);return result;
}
export function frozenRoomProfile(world,isolatedRoom,center){
 if(!world?.data?.frozenCoreCampaign)return null;
 const i=index(world),size=world.tileSize||32;
 const group=isolatedRoom?.rooms?.get(isolatedRoom.id);
 if(!group)return frozenRoomProfileAt(world,Math.floor(center.x/size),Math.floor(center.y/size));
 const nativeId=isolatedRoom.nativeId,native=nativeId!=null?world.getRoomBounds?.(nativeId):null;
 const room=native??group,key=native?'native:'+nativeId:'group:'+group.id;
 if(i.roomStyles.has(key))return i.roomStyles.get(key);
 let best=null,bestCount=0;
 // Native room ownership drives atmosphere, while the larger presentation
 // group remains the visibility mask across traversable one-way platforms.
 // Otherwise an outdoor tower's sky can appear deep in its service shaft,
 // or a flooded basement can recolour the entire dry concourse above it.
 const inside=native?(x,y)=>world.roomAtTile(x,y)===nativeId:(x,y)=>isolatedRoom.groupAt(x,y)===group.id;
 for(const r of i.regions){
  const a=Math.max(room.minX,r.x),b=Math.min(room.maxX+1,r.x+r.w),
   c=Math.max(room.minY,r.y),d=Math.min(room.maxY+1,r.y+r.h);
  if(a>=b||c>=d)continue;
  let count=0;for(let y=c;y<d;y++)for(let x=a;x<b;x++)if(inside(x,y))count++;
  if(count>bestCount||(count===bestCount&&count>0&&r.area<best?.area)){best=r;bestCount=count;}
 }
 // Native fragments created by short one-way decks can lie wholly outside
 // a coarse authored rectangle. Fall back to their containing group.
 if(!best&&native)best=frozenRoomProfile(world,{...isolatedRoom,nativeId:null},center);
 i.roomStyles.set(key,best);return best;
}
export function frozenSkyPixels(style,width=384,height=192){
 const colors={
  high:[[43,63,91],[115,141,163],[185,197,202]],
  storm:[[44,62,81],[103,126,145],[168,179,188]],
  white:[[76,104,133],[145,171,188],[213,226,230]],
  dune:[[82,103,132],[154,177,193],[229,227,214]]
 };
 if(!colors[style])return null;
 const [top,mid,bottom]=colors[style],bytes=new Uint8Array(width*height*4);
 const noise=(x,y)=>Math.sin(x*2.1+y*5.1)*.36+Math.sin(x*4.9-y*7.8)*.28+Math.sin(x*10.8+y*18.7)*.17+Math.cos(x*21.4-y*5.8)*.11;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  // Screen-facing distant atmosphere: no finite world-coordinate skyline
  // behind the near-room architecture. Existing authored 3D sets own the horizon.
  const u=x/(width-1),v=y/(height-1),from=v<.43?bottom:mid,to=v<.43?mid:top,t=v<.43?v/.43:(v-.43)/.57;
  const bands=.5+.5*Math.sin(v*25+noise(u*3,v*.55)*1.8);
  const wisps=Math.pow(Math.max(0,noise(u*4,v*1.7)+.3),1.6)*bands;
  const cloud=(style==='storm'?24:style==='dune'?12:18)*wisps*(.5+.5*Math.sin(v*Math.PI));
  const haze=style==='white'?8*Math.exp(-v*4):0;
  const k=(y*width+x)*4;
  const rgb=from.map((a,c)=>a*(1-t)+to[c]*t+cloud+haze);
  if(style==='high'||style==='storm'){
   // Atmospheric buildings at infinity beneath the near 3D skyline.
   // Perspective raises distant native model bases toward the horizon; a
   // quiet city silhouette prevents their ground from reading as floating
   // above a featureless bright sky.
   const scale=style==='high'?29:19;
   const block=Math.floor(u*scale),phase=u*scale-block;
   const hash=(j)=>.5+.5*Math.sin(j*12.9898);
   const far=.12+.085*hash(block)+.023*Math.sin(u*9.4);
   const near=.06+.055*hash(Math.floor(u*(scale*.71))+37);
   if(v<far&&phase>.05&&phase<.92){
    const edge=Math.min(1,(far-v)*height*.8);
    const shade=style==='high'?[95,120,141]:[114,136,151];
    for(let c=0;c<3;c++)rgb[c]=rgb[c]*(1-edge)+(shade[c]+8*hash(block+7))*edge;
   }
   if(v<near){
    const e=Math.min(1,(near-v)*height*.8),shade=style==='high'?[70,91,108]:[91,111,126];
    for(let c=0;c<3;c++)rgb[c]=rgb[c]*(1-e)+shade[c]*e;
   }
  }
  if(style==='white'||style==='dune'){
   // Distant frozen terrain at infinity below the haze: broad wind-scoured
   // ridges, faint bands of drifting snow and blue-shadow facets. This
   // supports the near 3D sets without reading as adjacent room scenery.
   const crest=[
    .22+.033*Math.sin(u*7.4+.9)+.015*Math.sin(u*16.1),
    .13+.035*Math.sin(u*10.4+2)+.011*Math.sin(u*29.8),
    .065+.022*Math.sin(u*14.2+.4)+.005*Math.sin(u*52.1)
   ],layers=style==='dune'?[[163,181,192],[145,167,183],[122,145,164]]:[[160,184,200],[130,160,176],[108,136,160]];
   for(let layer=0;layer<3;layer++){
    if(v>crest[layer])continue;
    const h=crest[layer]-v,edge=Math.min(1,h*height*0.8),light=Math.max(0,Math.cos(u*(layer+2)*9+v*17+layer));
    const wind=3*Math.sin(u*62+v*height*.18)+2*Math.sin(u*17-v*height*.27);
    for(let c=0;c<3;c++)rgb[c]=rgb[c]*(1-edge)+(layers[layer][c]+15*light+wind)*edge;
   }
  }
  for(let c=0;c<3;c++)bytes[k+c]=Math.max(0,Math.min(255,Math.round(rgb[c])));
  bytes[k+3]=255;
 }
 return bytes;
}
export class FrozenCoreRoomAtmosphere{
 constructor(){
  this.textures=new Map();this.walls=new Map();this.wall=null;this.wallGeometry=null;
 }
 rearWallTexture(style){
  if(this.walls.has(style))return this.walls.get(style);
  const family=['cavern','water','mineral'].includes(style)?'rock':
   ['office','archive','waiting','ward','sterile'].includes(style)?'concrete':
   ['rail','freight'].includes(style)?'concrete':'paintSteel';
  const pixels=authoredAtlasRGBA(family);if(!pixels)return null;
  const n=AUTHORED_ATLAS_SIZE;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=(y*n+x)*4;
   // Slightly shaded joins, not floating panels. Leave natural rock intact;
   // use the existing weathered diffuse art instead of math-only boxes.
   const seam=family==='rock'?1:(x<=1||x>=n-2?.62:y<=1||y>=n-2?.74:1);
   for(let c=0;c<3;c++)pixels[k+c]=Math.round(pixels[k+c]*seam);
  }
  const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  this.walls.set(style,tex);return tex;
 }
 updateRearWall(scene,settings,style,palette){
  const r=settings.isolatedRoom?.rooms?.get(settings.isolatedRoom.id);
  if(!r||palette.sky){if(this.wall)this.wall.visible=false;return;}
  const map=this.rearWallTexture(style);if(!map)return;
  if(!this.wall){
   this.wallGeometry=new T.PlaneGeometry(1,1);
   this.wall=new T.Mesh(this.wallGeometry,new T.MeshBasicMaterial({color:0x888888,map,depthWrite:true}));
   this.wall.userData.frozenRoomRearWall=true;scene.add(this.wall);
  }
  const n=settings.world.tileSize||32,w=Math.max(480,(r.maxX-r.minX+1)*n)*3.5,h=Math.max(480,(r.maxY-r.minY+1)*n)*3.5;
  this.wall.visible=true;
  this.wall.position.set((r.minX+r.maxX+1)*n*.5,-(r.minY+r.maxY+1)*n*.5,-600);
  this.wall.scale.set(w,h,1);if(this.wall.material.map!==map){this.wall.material.map=map;this.wall.material.needsUpdate=true;}this.wall.material.color.set(palette.background);
  // A world-space material, sized from the room (not the camera) so it
  // doesn't slide behind the foreground when the player runs.
  map.repeat.set(w/224,h/160);
 }
 
 apply(scene,camera,settings,ambient,key){
  const profile=frozenRoomProfile(settings.world,settings.isolatedRoom,camera);
  if(!profile){if(this.wall)this.wall.visible=false;return null;}
  const palette=ROOM_ART_PALETTES[profile.style]??ROOM_ART_PALETTES.industrial;
  ambient.color.set(palette.ambient);ambient.groundColor.set(palette.ground);key.color.set(palette.key);
  if(palette.sky){
   if(!this.textures.has(palette.sky)){
    const tex=new T.DataTexture(frozenSkyPixels(palette.sky),384,192,T.RGBAFormat);
    tex.colorSpace=T.SRGBColorSpace;tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
    this.textures.set(palette.sky,tex);
   }
   scene.background=this.textures.get(palette.sky);
  }else scene.background=new T.Color(palette.background);
  this.updateRearWall(scene,settings,profile.style,palette);
  return profile.style;
 }
 dispose(){
  this.wall?.removeFromParent();this.wall?.material.dispose();this.wallGeometry?.dispose();this.wall=null;this.wallGeometry=null;
  for(const tex of [...this.textures.values(),...this.walls.values()])tex.dispose();
  this.textures.clear();this.walls.clear();
 }
}
