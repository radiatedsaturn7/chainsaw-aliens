import {createModelDocument,addPrimitive} from '../model3d/ModelDocument.js';
import * as T from '../vendorBridge/three.js';
export const WEAPON_MODEL_NAMES=['Flame Saw','Ignitir Device'];
const cache=new Map();
export function builtinWeaponModel(name){
 if(!WEAPON_MODEL_NAMES.includes(name))return null;if(cache.has(name))return cache.get(name);
 const model=createModelDocument(name);model.materials=[{id:'body',name:'Painted housing',color:name==='Flame Saw'?'#393c35':'#354b66'},{id:'metal',name:'Steel',color:'#909aa3'},{id:'rubber',name:'Rubber handle',color:'#20262b'},{id:'glow',name:'Ignitir energy cell',color:'#66ddff'}];
 const part=(material,position,scale,type='box',rotation=[0,0,0])=>{
  const added=addPrimitive(model,type),vertices=new Set(added.vertices),faces=new Set(added.faces),turn=new T.Euler(...rotation);
  for(const v of model.vertices)if(vertices.has(v.id))v.position=new T.Vector3(...v.position).multiply(new T.Vector3(...scale)).applyEuler(turn).add(new T.Vector3(...position)).toArray();
  for(const f of model.faces)if(faces.has(f.id))f.material=material;
 };
 // Grip at local origin, barrel/bar along +Z; dimensions are character meters.
 part('rubber',[0,0,0],[.055,.16,.055]);
 if(name==='Flame Saw'){
  // Reference: saved player-idle-art. Engine and propane cylinder sit behind
  // a long brass-edged chain bar; the burner runs separately above the bar.
  model.materials.push(
   {id:'brass',name:'Brass burner and bar rails',color:'#a77d32'},
   {id:'tank',name:'Red propane tank',color:'#a62d1e'},
   {id:'chain',name:'Dark chain links',color:'#30332b'},
   {id:'pilot',name:'Pilot flame',color:'#448dff'},
   {id:'pilot-core',name:'Pilot flame core',color:'#c9f4ff'});
  part('body',[0,.055,.105],[.205,.18,.27]);
  part('metal',[-.115,.055,.10],[.035,.145,.20]);
  part('chain',[.115,.055,.10],[.035,.145,.20]);
  for(let z=.025;z<.21;z+=.03)for(const x of [-.137,.137])part('metal',[x,.055,z],[.012,.115,.01]);
  part('chain',[-.14,.055,.10],[.115,.025,.115],'cylinder',[0,0,Math.PI/2]);
  part('brass',[-.156,.055,.10],[.035,.012,.035],'cylinder',[0,0,Math.PI/2]);
  // Red cylinder with rounded shoulders, retaining bands and a brass valve.
  part('tank',[.025,.19,.09],[.105,.23,.105],'cylinder',[Math.PI/2,0,0]);
  for(const z of [-.025,.205])part('tank',[.025,.19,z],[.105,.105,.075],'sphere');
  for(const z of [.015,.165])part('chain',[.025,.19,z],[.114,.019,.114],'cylinder',[Math.PI/2,0,0]);
  part('brass',[.025,.19,.253],[.04,.055,.04],'cylinder',[Math.PI/2,0,0]);
  part('brass',[.025,.225,.25],[.065,.012,.065],'cylinder');
  // Continuous rounded chain rail, inset plate, rivets, individual cutters.
  part('chain',[0,.075,.69],[.048,.145,.96]);
  part('chain',[0,.075,1.17],[.145,.048,.145],'cylinder',[0,0,Math.PI/2]);
  part('brass',[0,.075,.69],[.052,.115,.96]);
  part('brass',[0,.075,1.17],[.115,.052,.115],'cylinder',[0,0,Math.PI/2]);
  for(const x of [-.029,.029]){
   part('body',[x,.075,.70],[.008,.071,.86]);
   for(let z=.30;z<1.15;z+=.12)part('metal',[x*1.15,.075,z],[.018,.010,.018],'cylinder',[0,0,Math.PI/2]);
  }
  for(let z=.23;z<1.18;z+=.038)for(const y of [-.006,.156])part('metal',[0,y,z],[.065,.023,.022],'box',[.25,0,0]);
  for(let i=0;i<7;i++){const angle=-Math.PI/2+i*Math.PI/6;part('metal',[0,.075+Math.sin(angle)*.081,1.17+Math.cos(angle)*.081],[.065,.022,.022],'box',[angle,0,0]);}
  // Brass gas line, perforated burner, and its blue-white pilot.
  part('brass',[.075,.18,.385],[.035,.30,.035],'cylinder',[Math.PI/2,0,0]);
  part('metal',[.075,.18,.49],[.065,.085,.065],'cylinder',[Math.PI/2,0,0]);
  part('chain',[.075,.18,.534],[.039,.005,.039],'cylinder',[Math.PI/2,0,0]);
  for(const z of [.46,.485,.51])part('brass',[.075,.18,z],[.071,.008,.071],'cylinder',[Math.PI/2,0,0]);
  part('pilot',[.075,.18,.572],[.035,.078,.035],'cone',[Math.PI/2,0,0]);
  part('pilot-core',[.075,.18,.55],[.020,.038,.020],'cone',[Math.PI/2,0,0]);
  // Insulated underside fore-end for the hip-ready rifle support grip.
  part('rubber',[0,-.025,.38],[.20,.045,.20]);
  // Keep the authored two-hand sockets at the rear and crossbar grips.
  for(const x of [-.11,.11])part('metal',[x,.145,.13],[.022,.11,.025]);
  part('rubber',[0,.20,.13],[.25,.035,.035]);
 }else{
  part('body',[0,.09,.12],[.17,.15,.26]);part('metal',[0,.11,.32],[.11,.1,.25]);part('glow',[0,.12,.13],[.12,.12,.11]);part('metal',[0,.11,.47],[.14,.14,.025]);
 }
 cache.set(name,model);return model;
}
