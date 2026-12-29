import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {validateDefinition} from '../../src/ui/characterStudio/character-definition.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../src/ui/characterStudio/'+p,import.meta.url)));
const model=read('characters/self-portrait/character.json'),preset=read('presets/self-portrait.json');
test('self portrait is independent, physical height and skinning remain valid',()=>{
 assert.equal(validateDefinition(preset).heightMetres,1.905);assert.equal(model.bones.length,163);assert.equal(new Set(model.bones.map(b=>b.name)).size,163);
 for(const m of model.meshes){assert.equal(m.position.length/3,m.uv.length/2);assert.equal(m.skinWeight.length,m.position.length/3*4);assert(m.position.every(Number.isFinite));assert(m.uv.every(Number.isFinite));assert(m.index.every(i=>i>=0&&i<m.position.length/3));for(let i=0;i<m.skinWeight.length;i+=4){assert(Math.abs(m.skinWeight.slice(i,i+4).reduce((a,b)=>a+b,0)-1)<1e-5);assert(m.skinIndex.slice(i,i+4).every(j=>j>=0&&j<163));}}
 assert(model.meshes.some(m=>m.material==='cargoPocket'));assert(preset.surfaceMaterials.portraitFace.maps.normalMap.endsWith('.png'));
});
test('Rob uses closed volumetric hair rather than guide ribbons',()=>{
 assert.equal(preset.hairstyle.guides.length,0);
 assert(!model.meshes.some(m=>['Casual_scalp','Classic_scalp'].includes(m.name)),'No coarse overlapping hair cap');
 for(const name of ['Casual_spiky_hair','Classic_spiky_hair']){
  const mesh=model.meshes.find(m=>m.name===name);assert(mesh);
  const edges=new Map();for(let i=0;i<mesh.index.length;i+=3){const [a,b,c]=mesh.index.slice(i,i+3);for(const [u,v] of [[a,b],[b,c],[c,a]]){const key=[u,v].sort((a,b)=>a-b).join(',');edges.set(key,(edges.get(key)||0)+1);}}
  assert([...edges.values()].every(n=>n===2),'Hair shell has no open edges');
  const adj=new Map();for(const key of edges.keys()){const [a,b]=key.split(',').map(Number);if(!adj.has(a))adj.set(a,[]);if(!adj.has(b))adj.set(b,[]);adj.get(a).push(b);adj.get(b).push(a);}
  const seen=new Set(),stack=[mesh.index[0]];while(stack.length){const i=stack.pop();if(seen.has(i))continue;seen.add(i);stack.push(...adj.get(i));}
  assert.equal(seen.size,adj.size,'All spikes grow from one connected scalp shell');
  assert(mesh.position.filter((_,i)=>i%3===0).every(x=>Math.abs(x)<.115),'Hair follows the head width');
  assert(mesh.color.every(v=>v>=0&&v<=1));

 }
});

test('Rob keeps Cait’s complete exported animation library',()=>{
 const clips=path=>{
  const bytes=fs.readFileSync(new URL('../../src/ui/characterStudio/'+path,import.meta.url));
  const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString().trim());
  const settings=gltf.nodes.find(n=>n.extras?.animationSettings)?.extras.animationSettings;
  return gltf.animations.map(a=>({name:a.name,settings:settings?.[a.name],
   channels:a.channels.map(c=>({bone:gltf.nodes[c.target.node].name,path:c.target.path,
    duration:gltf.accessors[a.samplers[c.sampler].input].max})).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))}));
 };
 assert.equal(preset.name,'Rob');
 const cait=clips('benchmark/cait-benchmark-chainsaw.glb');
 assert.equal(cait.length,14);
 for(const file of ['self-portrait.glb','lab-coat.glb'])assert.deepEqual(clips('characters/self-portrait/'+file),cait);
});

test('Rob has a loose cargo outfit and a complete independent lab wardrobe',()=>{
 assert.deepEqual(validateDefinition(preset).wardrobe,['casual','classic']);
 assert.match(preset.outfitLabels.casual,/cargo/);
 assert.match(preset.outfitLabels.classic,/Lab coat/);
 for(const name of ['Classic_lab_coat','Classic_blue_undershirt','Classic_black_jeans','Classic_boots','Classic_goggle_lens_L','Classic_goggle_lens_R','Classic_goggle_strap','Classic_spiky_hair'])assert(model.meshes.some(m=>m.name===name),name);
 const width=name=>{
  const m=model.meshes.find(m=>m.name===name),x=[];
  for(let i=0;i<m.position.length;i+=3)if(m.position[i]>0&&m.position[i+1]>.4&&m.position[i+1]<.6)x.push(m.position[i]);
  return Math.max(...x)-Math.min(...x);
 };
 const ease=width('Casual_jeans')/width('Classic_black_jeans');assert(ease>1.02&&ease<1.2,'Cargo legs have restrained ease');
 assert.equal(preset.outfitMaterialOverrides.classic.spikyHair.color,'#ffffff');
 assert.equal(preset.outfitMaterialOverrides.casual,undefined,'Classic blue hair keeps its authored vertex tint');
 for(const name of ['labCoat','labLapel'])assert.equal(preset.materialOverrides[name].doubleSided,true);
 const invalid=structuredClone(preset);invalid.outfitMaterialOverrides.classic.hairstrands.color='invalid';
 assert.throws(()=>validateDefinition(invalid),/Material color/);
});

test('Lab coat torso and sleeves form one connected garment',()=>{
 const m=model.meshes.find(m=>m.name==='Classic_lab_coat'),adj=new Map();
 for(let i=0;i<m.index.length;i+=3){const [a,b,c]=m.index.slice(i,i+3);for(const [u,v] of [[a,b],[b,c],[c,a]]){if(!adj.has(u))adj.set(u,new Set());if(!adj.has(v))adj.set(v,new Set());adj.get(u).add(v);adj.get(v).add(u);}}
 const stack=[m.index[0]],seen=new Set();while(stack.length){const v=stack.pop();if(seen.has(v))continue;seen.add(v);stack.push(...adj.get(v));}
 assert.equal(seen.size,adj.size,'All coat faces connect through shared vertices');
 assert(!model.meshes.some(m=>/Classic_lab_(shoulders|sleeve)/.test(m.name)));
});

test('Lab hair keeps a separate blonde tint and fits beneath its goggle band',()=>{
 const casual=model.meshes.find(m=>m.name==='Casual_spiky_hair'),lab=model.meshes.find(m=>m.name==='Classic_spiky_hair');
 assert.deepEqual(lab.index,casual.index,'Both outfits keep the same connected topology');
 let compressed=0,blonde=0;
 for(let i=0;i<lab.position.length/6;i++){
  const y=lab.position[i*3+1];
  if(y>1.635&&y<1.655&&Math.hypot(lab.position[i*3],lab.position[i*3+2]-.025)<Math.hypot(casual.position[i*3],casual.position[i*3+2]-.025)-.0001)compressed++;
  if(y>1.65&&lab.color[i*4]>lab.color[i*4+2]&&casual.color[i*4]<casual.color[i*4+2])blonde++;
 }
 assert(compressed>100,'The strap compresses the hair underneath');assert(blonde>100,'Blonde and blue crowns remain distinct');
});

test('Lab coat has closed lining and restrained pelvis/thigh tail weights',()=>{
 const m=model.meshes.find(m=>m.name==='Classic_lab_coat'),edges=new Map();
 for(let i=0;i<m.index.length;i+=3){const [a,b,c]=m.index.slice(i,i+3);for(const [u,v] of [[a,b],[b,c],[c,a]]){const key=[u,v].sort((a,b)=>a-b).join(',');edges.set(key,(edges.get(key)||0)+1);}}
 assert([...edges.values()].every(n=>n===2),'Coat lining closes the cuffs, hem, collar and front edges');
 for(let i=0;i<m.position.length/3;i++)if(m.position[i*3+1]<.95){
  let thigh=0;for(let j=0;j<4;j++){const w=m.skinWeight[i*4+j];if(!w)continue;const name=model.bones[m.skinIndex[i*4+j]].name;assert(['spine05','upperleg01_L','upperleg01_R'].includes(name),'Tails cannot follow knees, arms or hands');if(name.startsWith('upperleg'))thigh+=w;}
  assert(thigh<=.321,'Tail movement remains mostly attached to the pelvis');
 }
});

test('Lab boots have one connected sole-to-cuff surface per foot',()=>{
 const boots=model.meshes.filter(m=>m.material==='labBoots');assert.equal(boots.length,1);
 const m=boots[0],adj=new Map(),edges=new Map();
 for(let i=0;i<m.index.length;i+=3){const [a,b,c]=m.index.slice(i,i+3);for(const [u,v] of [[a,b],[b,c],[c,a]]){if(!adj.has(u))adj.set(u,new Set());if(!adj.has(v))adj.set(v,new Set());adj.get(u).add(v);adj.get(v).add(u);const key=[u,v].sort((a,b)=>a-b).join(',');edges.set(key,(edges.get(key)||0)+1);}}
 const seen=new Set(),components=[];
 for(const start of adj.keys()){if(seen.has(start))continue;const stack=[start],part=[];while(stack.length){const i=stack.pop();if(seen.has(i))continue;seen.add(i);part.push(i);stack.push(...adj.get(i));}components.push(part);}
 assert.equal(components.length,2,'Exactly one continuous surface for each boot');
 for(const part of components){const y=part.map(i=>m.position[i*3+1]);assert(Math.min(...y)<.01&&Math.max(...y)>.21,'Sole and cuff share topology');}
 for(const [edge,count]of edges){assert(count<=2);if(count===1)for(const i of edge.split(',').map(Number))assert(m.position[i*3+1]>.18,'Only the interior cuff opening may have a boundary');}
});

test('Resting goggles fit the forehead with a matte blue attached band',()=>{
 const frames=model.meshes.filter(m=>m.name.startsWith('Classic_goggle_')&&m.name!=='Classic_goggle_strap');
 const x=frames.flatMap(m=>m.position.filter((_,i)=>i%3===0));assert(Math.max(...x)-Math.min(...x)<.132);
 const strap=model.meshes.find(m=>m.name==='Classic_goggle_strap');assert(strap.position.length/3>325,'Band includes connections from hair to frames');
 assert.equal(preset.materialOverrides.goggleStrap.color,'#234e78');assert.equal(preset.materialOverrides.goggleStrap.metalness,0);assert(preset.materialOverrides.goggleStrap.roughness>=.85);
});

test('Both Rob outfits have straight lower legs with hems outside the boots',()=>{
 const bone=name=>model.bones.find(b=>b.name===name).head;
 for(const name of ['Casual_jeans','Classic_black_jeans']){
  const m=model.meshes.find(m=>m.name===name),ease=name==='Casual_jeans'?1.05:1;
  let hem=0,calf=0;
  for(let i=0;i<m.position.length;i+=3){
   const [x,y,z]=m.position.slice(i,i+3);if(y>.5)continue;
   const side=x>0?'L':'R',foot=bone('foot_'+side),knee=bone('lowerleg01_'+side),t=(y-foot[1])/(knee[1]-foot[1]);
   const cx=foot[0]+t*(knee[0]-foot[0]),cz=foot[2]+t*(knee[2]-foot[2]);
   const radius=Math.hypot((x-cx)/(.066*ease),(z-cz)/(.072*ease));
   assert(radius>.97&&radius<1.03,'Knee-to-hem width stays constant apart from small fabric folds');
   if(y<.14){hem++;assert(Math.hypot((x-cx)/.044,(z-cz)/.047)>1.3,'Hem stays outside boot shaft');}
   if(y>.3)calf++;
  }
  assert(hem>10&&calf>10);
 }
});
