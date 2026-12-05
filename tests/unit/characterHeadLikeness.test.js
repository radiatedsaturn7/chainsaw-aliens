import test from 'node:test';import assert from 'node:assert/strict';
import {eyelidPigment,validateMakeup} from '../../src/ui/characterStudio/eyelid-makeup.js';
import {validateDefinition} from '../../src/ui/characterStudio/character-definition.js';
import {readFileSync} from 'node:fs';
const rows=[{x:.01,upper:[1.57,0],lower:[1.56,0]},{x:.03,upper:[1.575,0],lower:[1.557,0]},{x:.05,upper:[1.568,0],lower:[1.562,0]}];
test('angular smoky layer has an outer wing without extending the lash band',()=>{const c={angularShadow:1,shadowOuterWidth:.012,shadowFalloff:.004,shadowHeight:.01};const a=eyelidPigment(.056,1.573,rows,c);assert.ok(a.shadow>.1);assert.equal(a.liner,0);assert.equal(eyelidPigment(.08,1.573,rows,c).shadow,0);assert.deepEqual(a,eyelidPigment(-.056,1.573,rows,c));});
test('makeup follows measured eyelid movement and remains bounded',()=>{const c={angularShadow:1};const shifted=rows.map(r=>({...r,upper:[r.upper[0]+.004,0],lower:[r.lower[0]+.004,0]}));for(let x=.009;x<.065;x+=.002)for(let y=1.55;y<1.59;y+=.002){const a=eyelidPigment(x,y,rows,c),b=eyelidPigment(x,y+.004,shifted,c);for(const k of ['liner','shadow']){assert.ok(a[k]>=0&&a[k]<=1);assert.ok(Math.abs(a[k]-b[k])<1e-10);}}});
test('regional pigment and angular makeup reject invalid authoring inputs',()=>{assert.throws(()=>validateMakeup({shadowHeight:NaN}));assert.throws(()=>validateMakeup({shadowOuterWidth:.5}));const p=JSON.parse(readFileSync('src/ui/characterStudio/presets/cait.json'));p.appearance.upperLipColor='orange';assert.throws(()=>validateDefinition(p));p.appearance.upperLipColor='#985640';assert.doesNotThrow(()=>validateDefinition(p));});
import {clusteredGuides} from '../../src/ui/characterStudio/hair-clusters.js';
test('cluster expansion is deterministic, bounded and leaves source/flyaways intact',()=>{const g={name:'lock',width:.03,root:[0,1.7,0],controlPoints:[[0,1.7,0],[.06,1.65,.02],[.08,1.5,0]],layer:'primary'},fine={...g,name:'fly',layer:'flyaway'};const input=[g,fine],copy=structuredClone(input),cfg={count:3,minWidth:.014,overlap:.5,curvature:.002,tipVariation:.008};const a=clusteredGuides(input,cfg);assert.deepEqual(input,copy);assert.equal(a.length,4);assert.deepEqual(a,clusteredGuides(input,cfg));assert.equal(a[3],fine);for(const c of a.slice(0,3)){assert.deepEqual(c.root,g.root);assert.ok(c.width<g.width);assert.ok(c.widthProfile[3]<=.1);assert.ok(c.taper>=.45);assert.ok(c.controlPoints.flat().every(Number.isFinite));}assert.throws(()=>clusteredGuides(input,{...cfg,count:100}));});
import {fitReferenceCamera,projectReference} from '../../src/ui/characterStudio/reference-comparison.js';
test('portrait camera fit supports reference dimensions smaller than original screenshot',()=>{const anchors={a:[-.04,1.56,.12],b:[.04,1.56,.12],c:[0,1.50,.15],d:[.02,1.48,.1],e:[-.06,1.60,.08]};const config={width:355,height:500,fov:30,target:[0,1.555,.035],camera:{yaw:.15,pitch:.02,roll:.01,distance:.6,centerX:178,centerY:240}};config.points=Object.fromEntries(Object.entries(anchors).map(([k,p])=>[k,{xy:projectReference(p,config.camera,config),visible:true,uncertaintyPx:3}]));config.camera={...config.camera,centerX:190,centerY:260};const fitted=fitReferenceCamera(anchors,config);const errors=Object.entries(anchors).map(([k,p])=>Math.hypot(...projectReference(p,fitted,config).map((v,i)=>v-config.points[k].xy[i])));assert.ok(Math.max(...errors)<1);assert.ok(fitted.centerX<355);});
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {SurfaceDiagnostics} from '../../src/ui/characterStudio/surface-diagnostics.js';
test('base-color inspection exposes the iris beneath transmission-only cornea',()=>{const cornea=new T.MeshPhysicalMaterial({transmission:1,opacity:1});cornea.name='cornea';const iris=new T.MeshStandardMaterial();iris.name='eyes';const geometry=new T.BufferGeometry();geometry.setAttribute('color',new T.Float32BufferAttribute([1,1,1],3));const c={mesh:{material:[cornea,iris],geometry}};const d=new SurfaceDiagnostics();d.apply(c,'albedo');assert.equal(c.mesh.material[0].visible,false);assert.equal(c.mesh.material[1].visible,true);d.restore(c);assert.equal(c.mesh.material[0],cornea);geometry.dispose();cornea.dispose();iris.dispose();});
import {nondegenerateHairIndices} from '../../src/ui/characterStudio/guide-mesh.js';
test('projected hair roots discard collapsed float32 triangles without moving vertices',()=>{const p=[0,1.6,0,1e-12,1.6,0,.01,1.6,0,0,1.61,0],copy=p.slice();assert.deepEqual(nondegenerateHairIndices(p,[0,1,2,0,2,3]),[0,2,3]);assert.deepEqual(p,copy);});
import {meshFromGuides} from '../../src/ui/characterStudio/guide-mesh.js';
test('clustered hair retains authored cross-section curvature without extruding the card',()=>{
 const guide={name:'curved lock',width:.03,root:[0,1.7,0],rootOrientation:[0,0,1],rootTangent:[0,-.1,0],controlPoints:[[0,1.7,0],[0,1.6,0],[0,1.5,0]],layer:'primary',widthProfile:[1,1,1,1],thickness:.004,twist:0,taper:.1,strandDensity:.8,alphaCoverage:1,gravity:0,clump:0,rootColor:'#492620',tipColor:'#914d3b'};
 const cfg={count:2,minWidth:.014,overlap:.5,curvature:0,tipVariation:0},child=clusteredGuides([guide],cfg)[0],flat={...child,thickness:0};
 const curved=meshFromGuides([child],8),plane=meshFromGuides([flat],8);
 assert.equal(curved.position.length,plane.position.length);assert.equal(curved.index.length,plane.index.length);
 const row=16,cols=8,at=col=>(row*(cols+1)+col)*3;
 const displacement=col=>Math.hypot(...curved.position.slice(at(col),at(col)+3).map((v,k)=>v-plane.position[at(col)+k]));
 assert(displacement(cols/2)>.001,'authored bend must survive clustering instead of being flattened to 0.12 mm');
 assert(displacement(0)<1e-10&&displacement(cols)<1e-10,'bend keeps card edges on the guide frame');
 assert(curved.position.every(Number.isFinite));
});

test('cluster expansion honors authored taper and width profile instead of imposing pointed blades',()=>{
 const guide={name:'nape',width:.03,root:[0,1.7,0],controlPoints:[[0,1.7,0],[.06,1.65,.02],[.08,1.5,0]],layer:'primary',widthProfile:[.8,1,.7,.3],taper:.18};
 const children=clusteredGuides([guide],{count:2,minWidth:.014,overlap:.5,curvature:0,tipVariation:0});
 for(const child of children){assert.equal(child.taper,.18);assert.deepEqual(child.widthProfile,guide.widthProfile);assert.notEqual(child.widthProfile,guide.widthProfile);}
});
