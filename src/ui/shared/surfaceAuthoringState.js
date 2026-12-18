export function validateSurfaceAuthoring(data){
 if(data===undefined)return; if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid surface authoring data');
 const scopes=data.scopes||{};if(Object.keys(scopes).length>64)throw Error('Too many surface authoring scopes');
 for(const scope of Object.values(scopes)){
  if(scope.topology!==undefined&&(typeof scope.topology!=='string'||scope.topology.length>80))throw Error('Invalid topology signature');
  if(Object.keys(scope.annotations||{}).length>200000)throw Error('Too many face tags');
  for(const a of Object.values(scope.annotations||{}))for(const k of ['tag','overlapGroup'])if(a[k]!==undefined&&(typeof a[k]!=='string'||a[k].length>80))throw Error('Invalid face annotation');
  for(const recipe of Object.values(scope.recipes||{})){
   if(recipe.sourceColor!==undefined&&recipe.sourceColor!==null&&(typeof recipe.sourceColor!=='string'||recipe.sourceColor.length>64*1024*1024||!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(recipe.sourceColor)))throw Error('Invalid source color layer');
   if(!['none','weave','leather'].includes(recipe.kind)||!/^#[0-9a-f]{6}$/i.test(recipe.color))throw Error('Invalid surface recipe');
   for(const [k,min,max]of [['roughness',0,1],['amount',0,1],['scale',1,128]])if(!Number.isFinite(recipe[k])||recipe[k]<min||recipe[k]>max)throw Error('Invalid surface '+k);
   if(!Array.isArray(recipe.stamps)||recipe.stamps.length>1024)throw Error('Too many surface marks');
   for(const s of recipe.stamps){if(s.anchor&&(typeof s.anchor.id!=='string'||s.anchor.id.length>200||!Array.isArray(s.anchor.weights)||s.anchor.weights.length!==3||s.anchor.weights.some(w=>!Number.isFinite(w)||w<-.0001||w>1.0001)||Math.abs(s.anchor.weights.reduce((a,b)=>a+b,0)-1)>.001))throw Error('Invalid surface anchor');if(s.kind==='stitch'&&(!Number.isFinite(s.stitchAngle)||Math.abs(s.stitchAngle)>Math.PI||!Number.isFinite(s.halfLength)||s.halfLength<=0||s.halfLength>50))throw Error('Invalid stitch');if(!['pigment','height','stitch'].includes(s.kind)||!Array.isArray(s.position)||s.position.length!==3||s.position.some(v=>!Number.isFinite(v))||!Number.isFinite(s.radius)||s.radius<=0||s.radius>100||!Number.isFinite(s.height)||Math.abs(s.height)>1||!/^#[0-9a-f]{6}$/i.test(s.color))throw Error('Invalid placed surface mark');}
  }
 }
}
