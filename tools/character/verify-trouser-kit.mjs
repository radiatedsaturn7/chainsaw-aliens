import{dialoguePage}from'./dialogue-cdp.mjs';import{writeFile}from'node:fs/promises';
const p=await dialoguePage(),out='artifacts/cait-trouser-authoring';
const report=await p.evaluate(async()=>{
 const T=await import('/src/ui/characterStudio/vendor/three.module.js'),{GLTFLoader}=await import('/src/ui/characterStudio/vendor/GLTFLoader.js');
 const gltf=await new GLTFLoader().loadAsync('/artifacts/cait-trouser-authoring/trousers_mesh.glb?verify='+Date.now()),data=await(await fetch('/artifacts/cait-trouser-authoring/atlas-data.json')).json(),materials=new Set(),meshes=[];let failures=[];
 gltf.scene.traverse(m=>{if(!m.isMesh)return;materials.add(m.material.uuid);const source=data.meshes.find(v=>v.name===m.name);if(!source){failures.push('Unexpected mesh '+m.name);return;}
 for(const key of ['position','normal','uv','skinIndex','skinWeight']){const expected=source.attributes[key].array,actual=m.geometry.attributes[key]?.array;if(!actual||actual.length!==expected.length){failures.push(m.name+': '+key+' count');continue;}for(let i=0;i<actual.length;i++)if(!Number.isFinite(actual[i])||Math.abs(actual[i]-expected[i])>1e-6){failures.push(m.name+': '+key+' mismatch');break;}}
 meshes.push({name:m.name,triangles:m.geometry.index.count/3,bones:m.skeleton?.bones.length});if(m.skeleton?.bones.length!==163)failures.push(m.name+': rig changed');
 });
 if(materials.size!==1)failures.push('Expected one material');
 const scene=new T.Scene();scene.background=new T.Color('#252b30');scene.add(gltf.scene);scene.add(new T.HemisphereLight('#e5edff','#41403a',1.1));const sun=new T.DirectionalLight('#fff2df',2.6);sun.position.set(-3,4,5);scene.add(sun);
 const box=new T.Box3().setFromObject(gltf.scene),center=box.getCenter(new T.Vector3()),span=box.getSize(new T.Vector3()).y*1.15,camera=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,.01,10);camera.position.copy(center).add(new T.Vector3(1.3,0,3));camera.lookAt(center);designer.renderer.setSize(1024,1024,false);designer.renderer.render(scene,camera);window.roundtripPNG=designer.renderer.domElement.toDataURL().split(',')[1];return {meshes,materials:materials.size,failures,uvAndSkinningTolerance:1e-6};
});await writeFile(`${out}/glb-roundtrip-validation.json`,JSON.stringify(report,null,2));await writeFile(`${out}/glb_reimport.png`,Buffer.from(await p.evaluate(()=>window.roundtripPNG),'base64'));console.log(report);p.close();if(report.failures.length)process.exitCode=1;
