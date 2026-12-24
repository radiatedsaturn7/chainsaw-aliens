import {AUTHORED_ATLAS_SIZE,authoredAtlasPixels,authoredAtlasNormalPixels} from './AuthoredSceneryAtlas.js';
// Small deterministic detail maps for editable scenery. Native pixel textures
// are kept on the material (not baked per room), so save/reopen and painting
// use the same data as the model and level renderers.
const SIZE=32,cache=new Map();
const profiles={
 shell:'enamel',steel:'brushed',dark:'rubber',glow:'lens',energy:'lens',warning:'sign',
 concrete:'concrete',paint:'enamel',wood:'wood',cloth:'cloth',linen:'cloth',rust:'rust',red:'lens',
 shutter:'brushed',shutterLip:'brushed',blind:'enamel',glassNight:'glass',
 concreteDistant:'concrete',concreteRubble:'gravel',concreteAsphalt:'gravel',linenSnow:'snow',linenIceCap:'snow',glassIce:'ice'
};
const hex=n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0');
const noise=(x,y,s)=>{
 let n=Math.imul(x+17,0x1b873593)^Math.imul(y+s,0x85ebca6b);
 n=Math.imul(n^n>>>13,0xc2b2ae35);return ((n^n>>>16)>>>0)/4294967295;
};
const detail=(profile,x,y)=>{
 const grain=noise(x,y,3), speck=noise(x,y,37), patch=noise(x>>2,y>>2,13);
 const mottled=10*(patch-.5)+8*(grain-.5);
 switch(profile){
  case 'concrete': {
   const runs=[6,16,25].reduce((sum,k,i)=>sum+Math.max(0,2.5-Math.abs(x-k-.7*Math.sin(y*.24+i)))*Math.max(0,(22-y)/23),0);
   const grit=speck>.90?-24:0;
   return [226+1.5*mottled-13*runs+grit,0,-3];
  }
  case 'gravel': return [224+18*(grain-.5)+18*(patch-.5)-(speck>.86?22:0),0,-2];
  case 'snow': return [245+8*(grain-.5)+10*(patch-.5)-(speck>.92?11:0),-2,2];
  case 'ice': return [233+15*Math.sin((x*.6+y*.8)+Math.sin(y*.3))+mottled/2,-4,5];
  case 'enamel': {
   const wipe=Math.abs(y-23-.34*x)<.9&&x>3&&x<26;
   const chip=((x<3||y>29)&&grain>.70)||speck>.992;
   return [238+mottled+8*Math.sin((x+y)*.37)-(wipe?20:0)-(chip?37:0),chip?8:1,chip?-11:-2];
  }
  case 'brushed': {
   const line=noise(0,y,19),scratch=(y===7&&x>13)||(y===21&&x>4&&x<19);
   return [232+22*(line-.5)+8*(grain-.5)+(scratch?12:0),-1,2];
  }
  case 'wood': {
   const strand=Math.sin(y*1.36+2.4*Math.sin(x*.19+y*.08))+.5*Math.sin(y*.44+x*.32);
   return [225+12*strand+14*(grain-.5)-(Math.abs(y-16)<.55?33:0),3,-10];
  }
  case 'cloth': {
   const cross=(x%4===0)+(y%4===0),fray=(y<2||x>29)&&speck>.69;
   return [236+9*cross+4*mottled/3-(fray?20:0),0,-2];
  }
  case 'rust': return [218+24*(patch-.5)+21*(grain-.5)-(speck>.86?26:0),7,-16];
  case 'rubber': return [230+(x%4===0&&y%4===0?12:0)+mottled,0,1];
  case 'sign': return [240+mottled-(speck>.95?32:0),2,-5];
  case 'glass': return [232+14*Math.max(0,1-Math.abs(x-y*.62-3)/3)+mottled/2,-1,3];
  case 'lens': return [240+8*Math.sin(x*Math.PI/2)+5*Math.sin(y*.21),0,1];
 }
 throw Error('Unknown scenery surface '+profile);
};
function pixelsFor(profile){
 if(!cache.has(profile))cache.set(profile,Array.from({length:SIZE*SIZE},(_,i)=>{
  const [v,r,b]=detail(profile,i%SIZE,Math.floor(i/SIZE));
  return '#'+hex(v+r)+hex(v)+hex(v+b);
 }));
 return cache.get(profile);
}
const fallbackProfile=id=>/glass|optic|lamp|light|screen/.test(id)?'lens':
 /cloth|fiber|linen|strap/.test(id)?'cloth':
 /dark|rubber|seal/.test(id)?'rubber':
 /rust|wear/.test(id)?'rust':/shell|paint|plate/.test(id)?'enamel':'brushed';
// Expedition materials are generated from a stable seed: no extra image
// payload or per-level texture copies. Variation represents surface
// construction (mineral lamination, asphalt aggregate, masonry runoff, frost).
const BIOME_SIZE=64,biomeDetailCache=new Map();
function biomeProfile(id){
 if(/asphalt|roadtar/.test(id))return 'asphalt';
 if(/snow|icecap|windcrust|salt/.test(id))return 'snow';
 if(/glassice/.test(id))return 'ice';
 if(/slate|quartz|rubble|gneiss|glacial/.test(id))return 'rock';
 if(/concrete/.test(id))return 'masonry';
 return null;
}
function terrainTexel(profile,x,y){
 const a=noise(x,y,47),b=noise(x>>2,y>>2,81),c=noise(x>>3,y>>3,119);
 const coarse=(b-.5)*.65+(c-.5)*.35;
 switch(profile){
  case 'rock':{
   const layer=Math.sin(y*.36+Math.sin(x*.13)*2.4+.5*Math.sin(x*.41)+.6*Math.sin(y*.12));
   const vein=Math.max(0,1-Math.abs(Math.sin(y*.22+x*.06+.7*Math.sin(x*.21)))*5);
   return [225+layer*17+coarse*40+(a-.5)*19-vein*25, layer*.35+coarse*.7+(a-.5)*.14, 2, 8];
  }
  case 'snow':{
   const drift=Math.sin(y*.26+1.8*Math.sin(x*.10));
   return [242+drift*6+coarse*18+(a-.5)*8,drift*.18+coarse*.35,-2,4];
  }
  case 'ice':{
   const seam=Math.max(0,1-6*Math.abs(Math.sin(x*.13+y*.21+.7*Math.sin(y*.18))));
   return [227+seam*18+coarse*26+(a-.5)*15,seam*.24+coarse*.4,-4,8];
  }
  case 'asphalt':{
   const patch=Math.sin(x*.12+y*.036)*Math.cos(y*.13);
   return [209+coarse*23+patch*12+(a-.5)*38-(a>.95?16:0),coarse*.2+(a-.5)*.8,1,2];
  }
  case 'masonry':{
   const streak=noise(x>>1,1,23),runoff=Math.max(0,streak-.6)*(1-y/BIOME_SIZE)*90;
   const chips=noise(x,y,18)>.96?25:0;
   return [230+coarse*35+(a-.5)*18-runoff-chips,coarse*.3+(a-.5)*.3-chips*.012,1,-3];
  }
 }
}
function biomeMaps(profile){
 if(!biomeDetailCache.has(profile)){
  const n=BIOME_SIZE,p=Array.from({length:n*n},(_,i)=>terrainTexel(profile,i%n,Math.floor(i/n)));
  const get=(x,y)=>p[((y+n)%n)*n+((x+n)%n)][1];
  const color=p.map(([v,h,r,b])=>'#'+hex(v+r)+hex(v)+hex(v+b));
  const normals=p.map((_,i)=>{
   const x=i%n,y=Math.floor(i/n),dx=(get(x+1,y)-get(x-1,y))*.42,dy=(get(x,y+1)-get(x,y-1))*.42;
   const length=Math.hypot(dx,dy,1);
   return '#'+hex(127.5*(1-dx/length))+hex(127.5*(1+dy/length))+hex(127.5*(1+1/length));
  });
  biomeDetailCache.set(profile,{color,normals});
 }
 return biomeDetailCache.get(profile);
}
function applyExpeditionMaterialDetail(model){
 if(!model.name?.startsWith('Expedition —'))return;
 const used=new Set(model.faces.map(f=>f.material));
 for(const m of model.materials){
  if(!used.has(m.id))continue;
  const profile=biomeProfile(m.id.toLowerCase());if(!profile)continue;
  const {color,normals}=biomeMaps(profile);
  m.texture={width:BIOME_SIZE,height:BIOME_SIZE,pixels:[...color],sampling:'linear-mipmap'};
  if(!m.automotive?.normal&&!m.surfaceMaps?.normalMap)m.automotive={preset:'gltf-pbr',doubleSided:true,normalStrength:.72,...m.automotive,normal:{width:BIOME_SIZE,height:BIOME_SIZE,pixels:[...normals],sampling:'linear-mipmap'}};
 }
}

// Map original semantic material IDs, not vertex positions. Authored
// paint colors and original character/robot maps are retained.
function rasterProfile(id,modelName){
 const key=id.toLowerCase(),name=modelName.toLowerCase();
 if(/Glow|Energy|Light|Warning|Lens|Label|Optic|Red|emiss|glassnight|blind|wood|cloth|fabric/.test(id)||/glow|energy|light|warning|lens|label|optic|^red$|emiss|glassnight|blind|wood|cloth|fabric/.test(key))return null;
 if(/glassice/.test(key))return 'ice';
 if(/icecap|snow|windcrust|salt/.test(key))return 'snow';
 if(/asphalt|roadtar/.test(key))return 'asphalt';
 if(/slate|quartz|gneiss|glacial|concreterubble/.test(key))return 'rock';
 if(/concrete/.test(key))return /ice cave|tundra/.test(name)?'rock':'concrete';
 if(/plaster|undercoat/.test(key))return 'plaster';
 if(/rust|oxide|steel|shutter|duct|servicetrim/.test(key))return 'rustIron';
 if(/shell/.test(key))return 'paintSteel';
 if(/paint|servicecladding|serviceward|enamel/.test(key))return 'enamel';
 if(/rubber|seal/.test(key)||key==='dark'&&!name.startsWith('expedition'))return 'rubber';
 if(/linen/.test(key))return null;
 return null;
}
function authoredRasterDetail(model){
 const used=new Set(model.faces.map(f=>f.material));
 for(const m of model.materials){
  if(!used.has(m.id)||!m.texture?.pixels||m.texture.sampling!=='linear-mipmap')continue;
  const profile=rasterProfile(m.id,model.name||'');if(!profile)continue;
  const pixels=authoredAtlasPixels(profile);if(!pixels)continue;
  m.texture={width:AUTHORED_ATLAS_SIZE,height:AUTHORED_ATLAS_SIZE,pixels,sampling:'linear-mipmap',authoredAtlas:profile,wrap:'repeat'};
  const structural=/Scenery|Expedition|Blue Lab — (Wall|Reactor|Solid|Ramp)|Frozen Core — Glacial shaft lining/.test(model.name||'');
  if(structural&&!m.surfaceMaps?.normalMap){
   const normal=authoredAtlasNormalPixels(profile);
   m.automotive={preset:'gltf-pbr',doubleSided:true,...m.automotive,
    normalStrength:.65,normal:{width:64,height:64,pixels:normal,sampling:'linear-mipmap',wrap:'repeat'}};
  }
 }
}
export function textureSceneryModel(model){
 const used=new Set(model.faces.map(f=>f.material));
 for(const material of model.materials){
  if(!used.has(material.id)||material.texture)continue;
  const profile=profiles[material.id]??fallbackProfile(material.id);
  // Do not share a mutable pixel array between stock models or material slots.
  material.texture={width:SIZE,height:SIZE,pixels:[...pixelsFor(profile)],sampling:'linear-mipmap'};
 }
 applyExpeditionMaterialDetail(model);
 authoredRasterDetail(model);
 return model;
}
