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
export function textureSceneryModel(model){
 const used=new Set(model.faces.map(f=>f.material));
 for(const material of model.materials){
  if(!used.has(material.id)||material.texture)continue;
  const profile=profiles[material.id]??fallbackProfile(material.id);
  // Do not share a mutable pixel array between stock models or material slots.
  material.texture={width:SIZE,height:SIZE,pixels:[...pixelsFor(profile)],sampling:'linear-mipmap'};
 }
 return model;
}
