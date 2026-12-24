import fs from 'node:fs';
import {dialoguePage} from '../dialogue-cdp.mjs';
let tabs=await(await fetch('http://127.0.0.1:9227/json/list')).json();let tab=tabs.find(t=>t.url.includes('/self-portrait/materials.html'));if(!tab)tab=await(await fetch('http://127.0.0.1:9227/json/new?http://127.0.0.1:8000/tools/character/self-portrait/materials.html',{method:'PUT'})).json();const p=await dialoguePage(tab.id);await p.call('Page.reload',{ignoreCache:true});for(let i=0;i<60;i++){if(await p.evaluate(()=>window.ready))break;await new Promise(r=>setTimeout(r,500));}
const maps=await p.evaluate(()=>window.authoredMaps);p.close();if(!maps)throw Error('Maps not ready');
const dir='src/ui/characterStudio/characters/self-portrait/';fs.mkdirSync(dir+'textures',{recursive:true});
for(const [name,slots]of Object.entries(maps))for(const [slot,url]of Object.entries(slots))fs.writeFileSync(dir+'textures/'+name+'-'+slot+'.png',Buffer.from(url.split(',')[1],'base64'));
const d={schemaVersion:1,id:'self-portrait',name:'Rob',modelURL:'./characters/self-portrait/character.json',heightMetres:1.905,profile:{},appearance:{},outfit:'casual',wardrobe:['casual','classic'],outfitLabels:{casual:'Classic · blue shirt & cargo pants',classic:'Lab coat · goggles & blonde hair'},outfitMaterialOverrides:{classic:{spikyHair:{color:'#ffffff',vertexColors:true,roughness:.9,metalness:0},hairstrands:{color:'#eed598',vertexColors:false,normalStrength:0,roughness:.9,metalness:0}}},localSculpts:[],geometryQuality:'closeup',textureQuality:'balanced',materialTemplates:{portraitFace:'skin',cargo:'canvas',cargoPocket:'canvas',shortHair:'hairbase',spikyHair:'metal',labCoat:'cotton',labLapel:'cotton',labSeam:'cotton',labDenim:'canvas',labBoots:'shoes',labButton:'metal',goggleBlue:'metal',goggleBrass:'metal',goggleLens:'metal',goggleStrap:'metal'},materialOverrides:{},surfaceMaterials:{},hairstyle:{schemaVersion:1,name:'Short black sides / blue crown',guides:[]},iris:{centers:[[.5,.5]],radius:.17,pupilRatio:.36,color:'#756345',sclera:'#dedbd4',limbalColor:'#302c24',structure:.7,goldenVariation:.2,normalRelief:.12},notes:'Reference-informed adult male self portrait. Independent mesh and materials; shared 163-bone animation topology. Height 1.905m.'};
for(const k of ['oralPigment','pigmentation','noseRedness','browPigmentation','pores','eyeshadow','eyeliner','underEye','lipPigment','blush','freckles','weathering','freckleDensity'])d.appearance[k]=0;
d.appearance.skinRoughness=.6;
for(const [material,name]of Object.entries({portraitFace:'face',skin:'skin',cotton:'shirt',cargo:'cargo',cargoPocket:'pocket',shortHair:'scalp',hairstrands:'hair',shoes:'shoes',labCoat:'coat',labLapel:'coat',labSeam:'coat',labDenim:'cargo',labBoots:'shoes'})){
 const {heightMap,...slots}=maps[name];d.surfaceMaterials[material]={maps:slots,normalStrength:.4};d.materialOverrides[material]={color:'#ffffff',roughness:1,metalness:0};
}
d.surfaceMaterials.portraitFace.maps.map='data:image/png;base64,'+fs.readFileSync(dir+'face-albedo-source.png').toString('base64');
d.materialOverrides.portraitFace={color:'#ffffff',roughness:1,metalness:0,vertexColors:true,transparent:true,depthWrite:false};d.materialOverrides.hairstrands.specularIntensity=.08;d.materialOverrides.hairstrands.anisotropy=.15;d.materialOverrides.shortHair.specularIntensity=.08;d.surfaceMaterials.shortHair.normalStrength=.07;d.materialOverrides.hairstrands.alphaTest=.22;d.materialOverrides.eyes={color:'#ffffff'};
for(const [name,color,roughness,metalness]of [['goggleBlue','#1768b5',.28,.8],['goggleBrass','#bf9553',.32,.85],['goggleLens','#2483c5',.16,.15],['goggleStrap','#234e78',.9,0],['labButton','#5b6269',.4,.25]]){d.materialOverrides[name]={color,roughness,metalness};}
for(const name of ['labCoat','labLapel']){d.materialOverrides[name].doubleSided=true;d.surfaceMaterials[name].normalStrength=.035;}
d.materialOverrides.labSeam={color:'#b7bbb8',roughness:1};
d.materialOverrides.labBoots={color:'#ffffff',roughness:.65};
d.surfaceMaterials.labBoots.normalStrength=.045;
d.materialOverrides.goggleStrap.doubleSided=true;
const n=0;
d.materialOverrides.spikyHair={color:'#ffffff',vertexColors:true,roughness:.92,metalness:0,doubleSided:false};
d.surfaceMaterials.hairstrands.normalStrength=.025;d.surfaceMaterials.shortHair.normalStrength=.025;d.surfaceMaterials.skin.normalStrength=.08;d.surfaceMaterials.cotton.normalStrength=.20;d.surfaceMaterials.cargo.normalStrength=.22;
for(const [material,recipe]of Object.entries(d.surfaceMaterials))for(const [slot,url]of Object.entries(recipe.maps)){const filename=material+'-'+slot+'.png';fs.writeFileSync(dir+'textures/'+filename,Buffer.from(url.split(',')[1],'base64'));recipe.maps[slot]='./characters/self-portrait/textures/'+filename;}
fs.writeFileSync('src/ui/characterStudio/presets/self-portrait.json',JSON.stringify(d));console.log('Saved maps/preset; guides',n);
