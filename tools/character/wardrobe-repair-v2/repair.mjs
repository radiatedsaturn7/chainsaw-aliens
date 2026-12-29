import {sleeveCoverage} from './close-coverage.mjs';import {finishDetails} from './finish-details.mjs';import fs from 'node:fs';import * as T from '../../../src/ui/characterStudio/vendor/three.module.js';import {load} from './glb.mjs';import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';import {clipGarment as clip} from '../../../src/ui/characterStudio/casual-two.js';import {nearestSurfaceBVH,repairWardrobeFit} from '../../../src/ui/characterStudio/wardrobe-fit-repair.js';
const dir='artifacts/caits-wardrobe-repair-2',doc=load('artifacts/caits-castle-lod-repair/original-full.glb'),{meshes,g}=doc,find=n=>meshes.find(m=>m.name===n),changed=new Set(),report=[];
const mark=m=>changed.add(m),smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
function normal(m){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(m.position,3));geo.setIndex(m.index);geo.computeVertexNormals();m.normal=Array.from(geo.attributes.normal.array);const groups=new Map();for(let i=0;i<m.position.length;i+=3){const key=m.position.slice(i,i+3).map(v=>Math.round(v*1e5)).join(',');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(i);}for(const ids of groups.values()){const n=new T.Vector3();for(const i of ids)n.add(new T.Vector3(...m.normal.slice(i,i+3)));n.normalize();for(const i of ids)m.normal.splice(i,3,...n.toArray());}geo.dispose();}
function replace(m,source){for(const k of ['position','normal','uv','skinIndex','skinWeight','index','color']){if(source[k])m[k]=source[k].slice();else delete m[k];}mark(m);}
function merge(ms){let p=[],ix=[];for(const m of ms){ix.push(...m.index.map(i=>i+p.length/3));p.push(...m.position);}return {position:p,index:ix};}
function weights(m,h){const map=new Map();h.ids.forEach((id,j)=>{for(let k=0;k<4;k++){const b=m.skinIndex[id*4+k];map.set(b,(map.get(b)||0)+m.skinWeight[id*4+k]*h.weights[j]);}});const w=[...map].sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const sum=w.reduce((a,b)=>a+b[1],0)||1;return [w.map(v=>v[0]),w.map(v=>v[1]/sum)];}
// Preserve the already-reviewed Classic and Julia corrections.
for(const c of repairWardrobeFit(meshes.filter(m=>!/^Floral|^Ivory/.test(m.name)))){const m=find(c.mesh);if(c.removed)m.remove=true;mark(m);report.push(c);}
// Belt must surround the current waistband, including its front and side bulges.
const band=find('Classic_waistband'),belt=find('Classic_belt'),beltQ=radialSurface(band,.025);
for(const m of meshes.filter(m=>/^Classic_belt(?:$|_loop)/.test(m.name))){for(let i=0;i<m.position.length;i+=3){const [x,y,z]=m.position.slice(i,i+3),a=Math.atan2(x,z-.025),h=beltQ(a,Math.min(.969,Math.max(.933,y))),r=Math.hypot(x,z-.025);if(!h)continue;const target=h.distance+.006+(m===belt?0:.002);m.position[i]=Math.sin(a)*target;m.position[i+2]=.025+Math.cos(a)*target;}normal(m);mark(m);}
// Keep the buckle on the belt rather than buried in the replaced waistband.
for(const m of meshes.filter(m=>/^Classic_(buckle|belt_buckle)/.test(m.name))){for(let i=2;i<m.position.length;i+=3)m.position[i]+=.012;mark(m);}
// Restore actual chest anatomy under the open Reporter neckline.
replace(find('Reporter_body'),find('Casual_body'));
replace(find('Reporter2_body'),find('Casual_body'));
const cb=find('Cowgirl_boots');for(let i=0;i<cb.position.length;i++)cb.position[i]+=cb.normal[i]*.003;mark(cb);
// The claimed missing faces are often skin intersecting cloth. Move only covered
// skin inward, retain the garment and its UVs, and exclude its exposed cut edges.
function cover(body,cloth,{bounds=()=>true,margin=.010,clearance=.004}={}){
 const shell=merge(cloth),query=nearestSurfaceBVH(shell),edges=new Map(),keys=shell.position.map((_,i)=>i%3===0?shell.position.slice(i,i+3).map(v=>Math.round(v*1e5)).join(','):null),boundary=[];
 for(let i=0;i<shell.index.length;i+=3)for(let k=0;k<3;k++){const a=shell.index[i+k],b=shell.index[i+(k+1)%3],key=[keys[a*3],keys[b*3]].sort().join('|');if(edges.has(key))edges.get(key).count++;else edges.set(key,{a,b,count:1});}
 for(const e of edges.values())if(e.count===1)boundary.push(new T.Line3(new T.Vector3().fromArray(shell.position,e.a*3),new T.Vector3().fromArray(shell.position,e.b*3)));
 let moved=0;const pnt=new T.Vector3(),near=new T.Vector3();for(let i=0;i<body.position.length;i+=3){const p=body.position.slice(i,i+3);if(!bounds(p))continue;const h=query(p,.028);if(!h)continue;pnt.fromArray(h.point);if(boundary.some(e=>e.closestPointToPoint(pnt,true,near).distanceTo(pnt)<margin))continue;
 let n=new T.Vector3(...h.normal),bn=new T.Vector3(...body.normal.slice(i,i+3));if(n.dot(bn)<0)n.negate();const signed=new T.Vector3(...p).sub(pnt).dot(n);if(signed< -clearance||signed>.024)continue;const amount=signed+clearance;for(let k=0;k<3;k++)body.position[i+k]-=n.getComponent(k)*amount;moved++;}
 if(moved){mark(body);report.push({body:body.name,coveredVertices:moved});}
}
// Slightly separate tight nightwear from anatomy before restoring edge clearance.
for(const [pattern,d] of [[/^Night2_(shorts|shorts_piping|waistband|side_piping)$/,.004],[/^Night3_(briefs|waist_binding|leg_binding|top|top_lace|underband)$/,.004]])for(const m of meshes.filter(m=>pattern.test(m.name))){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;mark(m);}
for(const [bodyNames,clothes]of [[['Night2_legs','Night2_body'],['Night2_shorts','Night2_tank']],[['Night3_torso_legs','Night3_body'],['Night3_briefs','Night3_top']],[['Nightgown_body','Nightgown_feet','Nightgown_undershorts'],['Nightgown_skirt','Nightgown_bodice']],[['Reporter_body'],['Reporter_blouse']],[['Reporter2_body'],['Reporter2_dress']],[['Cowgirl_legs','Cowgirl_body'],['Cowgirl_boots']]])for(const n of bodyNames){const body=find(n),cloth=clothes.map(find).filter(Boolean);if(body&&cloth.length)cover(body,cloth);}
// Smooth large jacket panels coherently, then refit them to the shirt and body.
function relax(m,iterations=8){const neighbors=Array.from({length:m.position.length/3},()=>new Set()),groups=new Map();for(let i=0;i<m.position.length;i+=3){const key=(m.reference||m.position).slice(i,i+3).map(v=>Math.round(v*1e5)).join(',');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(i/3);}for(let i=0;i<m.index.length;i+=3)for(let j=0;j<3;j++){const a=m.index[i+j],b=m.index[i+(j+1)%3];neighbors[a].add(b);neighbors[b].add(a);}for(const ids of groups.values()){const all=new Set(ids.flatMap(i=>[...neighbors[i]]));for(const i of ids)neighbors[i]=all;}for(let iter=0;iter<iterations;iter++){const next=m.position.slice();for(let i=0;i<neighbors.length;i++){const p=m.position.slice(i*3,i*3+3);if(!neighbors[i].size)continue;const f=.35;for(let k=0;k<3;k++){let sum=0;for(const j of neighbors[i])sum+=m.position[j*3+k];next[i*3+k]=p[k]+f*(sum/neighbors[i].size-p[k]);}}m.position=next;}normal(m);mark(m);}
for(const prefix of ['Ivory','Floral']){const coat=find(prefix==='Ivory'?'Ivory_jacket':'Floral_blazer'),body=find(prefix+'_body'),under=find(prefix==='Ivory'?'Ivory_burgundy_top':'Floral_top');relax(coat,10);const shell=merge([body,under]),query=nearestSurfaceBVH(shell);
 const original=coat.position.slice(),displacement=original.map(()=>0);for(let i=0;i<coat.position.length;i+=3){const p=coat.position.slice(i,i+3),h=query(p,.12);if(!h)continue;const ax=Math.abs(p[0]),clearance=ax>.24?.018:.020,amount=Math.max(-.01,Math.min(.022,(h.distance-clearance)*.65));for(let k=0;k<3;k++)displacement[i+k]=(h.point[k]-p[k])*amount/(h.distance||1);}
 const field={position:displacement,index:coat.index,reference:original};relax(field,30);changed.delete(field);for(let i=0;i<coat.position.length;i++)coat.position[i]=original[i]+field.position[i];
 normal(coat);mark(coat);
 // Attached components inherit displacement from the original coat, not anatomy.
 const reference={position:original,index:coat.index},ref=nearestSurfaceBVH(reference);
 for(const m of meshes.filter(m=>m.name.startsWith(prefix+'_')&&m!==coat&&/(lapel|collar|cuff|inner_panel|zip)/.test(m.name))){for(let i=0;i<m.position.length;i+=3){const h=ref(m.position.slice(i,i+3),.12);if(!h)continue;for(let k=0;k<3;k++)m.position[i+k]+=h.ids.reduce((v,id,j)=>v+(coat.position[id*3+k]-original[id*3+k])*h.weights[j],0);}normal(m);mark(m);}
 cover(body,[coat,under],{margin:.012});cover(under,[coat],{margin:.01});
}
// Ivory's old Hitomi-derived shell has cutout cuffs and intersecting closure panels.
// Use the fitted blazer pattern with its continuous sleeves for this jacket.
replace(find('Ivory_jacket'),find('Floral_blazer'));
for(const m of meshes.filter(m=>/^Ivory_(collar|cuff|inner_panel|zip)/.test(m.name))){m.remove=true;mark(m);}
for(const sign of [-1,1]){const dst=find('Ivory_lapel_'+sign),src=find('Floral_lapel_'+sign);if(dst&&src)replace(dst,src);}
cover(find('Ivory_burgundy_top'),[find('Ivory_jacket')],{margin:.008});
// Refit the shearling torso to the clean shirt silhouette and retain coat allowance.
const shear=find('Shearling_coat'),sfront=find('Shearling_front_panel'),shirtQ=radialSurface(find('Casual_shirt'),.025),hipsQ=radialSurface(find('Casual_jeans'),.025),coatQ=radialSurface(merge([shear,sfront]),.025,{outermost:false});
for(const m of meshes.filter(m=>/^Shearling_(coat|front_panel|zipper|zip_pull|belt|pocket|flap|panel_seam|fur_hem)/.test(m.name))){for(let i=0;i<m.position.length;i+=3){const [x,y,z]=m.position.slice(i,i+3);if(Math.abs(x)>.24||y>1.40||y<.84)continue;const a=Math.atan2(x,z-.025),h=(y>.935?shirtQ:hipsQ)(a,Math.min(1.39,Math.max(.87,y))),c=coatQ(a,y);if(!h||!c)continue;const fade=smooth((.24-Math.abs(x))/.06)*smooth((1.41-y)/.08),r=Math.hypot(x,z-.025),delta=(h.distance+.018-c.distance)*fade; m.position[i]=Math.sin(a)*(r+delta);m.position[i+2]=.025+Math.cos(a)*(r+delta);}if(m===shear||m===sfront)relax(m,12);normal(m);mark(m);}
// A soft cowl follows the neck and dips at the front, replacing the rigid stacked rings.
for(const m of meshes.filter(m=>/^Shearling_scarf_/.test(m.name))){if(m.name!=='Shearling_scarf_0'){m.remove=true;mark(m);}}
const cowl={position:[],uv:[],skinIndex:[],skinWeight:[],index:[]},neckSource=find('Casual_body'),neckQuery=nearestSurfaceBVH(neckSource);
for(let row=0;row<=16;row++)for(let col=0;col<=96;col++){const a=col/96*Math.PI*2,b=row/16*Math.PI*2,r=.020+.002*Math.sin(a*9+b*3),p=[Math.sin(a)*(.081+r*Math.cos(b)),1.435-.035*Math.max(0,Math.cos(a))+r*Math.sin(b),.025+Math.cos(a)*(.066+r*Math.cos(b))],h=neckQuery(p,.2),w=weights(neckSource,h);cowl.position.push(...p);cowl.uv.push(col/96,row/16);cowl.skinIndex.push(...w[0]);cowl.skinWeight.push(...w[1]);if(row&&col){const n=row*97+col;cowl.index.push(n-98,n,n-97,n-98,n-1,n);}}
normal(cowl);replace(find('Shearling_scarf_0'),cowl);const fur=find('Shearling_fur_collar');for(let i=0;i<fur.position.length;i+=3){fur.position[i]*=.85;fur.position[i+1]=1.42+(fur.position[i+1]-1.42)*.55-.015;fur.position[i+2]=.025+(fur.position[i+2]-.025)*.85;}normal(fur);mark(fur);
replace(find('Shearling_body'),find('Casual_body'));sleeveCoverage(find('Shearling_body'));cover(find('Shearling_body'),[shear,sfront]);cover(find('Shearling_sweater'),[shear,sfront]);
// Join the satin dress at the waist; its old top ring left a skin slit at the back.
for(const m of meshes.filter(m=>/^Nightgown_(skirt|hem_lace)/.test(m.name))){for(let i=0;i<m.position.length;i+=3){const y=m.position[i+1],f=smooth((y-.91)/.03);m.position[i+1]+=f*.012;const x=m.position[i],z=m.position[i+2]-.025,r=Math.hypot(x,z);if(r){m.position[i]+=x/r*f*.003;m.position[i+2]+=z/r*f*.003;}}normal(m);mark(m);}
// Transparent robes must not render coincident inward shells on top of themselves.
for(const m of meshes.filter(m=>/^Night(gown|3)_robe_.*_(lining|edge)$/.test(m.name))){m.remove=true;mark(m);}
for(const mat of g.materials)if(/^Night(gown|3)_robe_/.test(mat.name)&&mat.alphaMode==='BLEND')mat.extras={...mat.extras,surfaceDepthWrite:false};
// Apply the repaired denim atlas only to materials using the jeans image.
const jeans=find('Casual_jeans'),oldTexture=g.materials[jeans.material].pbrMetallicRoughness.baseColorTexture.index,newTexture=doc.texture(dir+'/jeans-patched.png');
for(const mat of g.materials)if(mat.pbrMetallicRoughness?.baseColorTexture?.index===oldTexture){mat.pbrMetallicRoughness.baseColorTexture={...mat.pbrMetallicRoughness.baseColorTexture,...newTexture};delete mat.normalTexture;report.push({texture:mat.name,repair:'removed painted dark pocket band'});}
for(const m of finishDetails(doc))mark(m);for(const m of changed)doc.update(m);doc.save(dir+'/candidate.glb');fs.writeFileSync(dir+'/repair-report.json',JSON.stringify({changed:[...changed].map(m=>m.name),report},null,2));console.log('Repaired',changed.size,'parts');
