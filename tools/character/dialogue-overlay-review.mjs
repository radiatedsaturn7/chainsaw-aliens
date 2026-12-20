import {dialoguePage} from './dialogue-cdp.mjs';import {writeFile} from 'node:fs/promises';
const page=await dialoguePage();const report=await page.evaluate(async()=>{
 const d=designer,T=await import('/src/ui/characterStudio/vendor/three.module.js');
 d.renderer.setAnimationLoop(null);d.renderer.setPixelRatio(1);d.renderer.setSize(420,640,false);d.camera.aspect=420/640;d.camera.position.set(.9,1.2,3.35);d.camera.lookAt(0,.9,0);d.camera.updateProjectionMatrix();
 const c=d.character;d.runtime.pose(c,'idle',2);c.byName.jaw.rotation.x=.1;c.byName.eye_L.rotation.y=.18;
 const before={root:c.byName.root.position.toArray(),foot:c.byName.foot_L.getWorldPosition(new T.Vector3()).toArray(),jaw:c.byName.jaw.quaternion.toArray(),eye:c.byName.eye_L.quaternion.toArray()};
 d.runtime.applyDialogueOverlay(c,'dialogue_explain_casual',1.6,{blend:.7,handedness:'left'});
 const after={root:c.byName.root.position.toArray(),foot:c.byName.foot_L.getWorldPosition(new T.Vector3()).toArray(),jaw:c.byName.jaw.quaternion.toArray(),eye:c.byName.eye_L.quaternion.toArray()};
 const stable=Object.keys(before).every(k=>before[k].every((v,i)=>Math.abs(v-after[k][i])<1e-10));
 const canvas=document.createElement('canvas');canvas.width=1680;canvas.height=670;const ctx=canvas.getContext('2d');ctx.fillStyle='#20252d';ctx.fillRect(0,0,1680,670);
 const capture=(column,label)=>{d.renderer.render(d.scene,d.camera);ctx.drawImage(d.renderer.domElement,column*420,30);ctx.font='17px sans-serif';ctx.fillStyle='white';ctx.fillText(label,column*420+8,22);};
 capture(0,'Left-handed overlay · separate jaw/gaze');d.runtime.pose(c,'dialogue_arms_crossed',3);capture(1,'Classic · arms crossed');d.runtime.pose(c,'dialogue_arms_crossed',3,{handedness:'left'});capture(2,'Classic · mirrored arms crossed');
 const casual=d.runtime.makeCharacter('casual');d.scene.add(casual.root);c.root.visible=false;d.runtime.pose(casual,'dialogue_arms_crossed',3);capture(3,'Casual wardrobe · arms crossed');c.root.visible=true;d.scene.remove(casual.root);for(const g of new Set([casual.mesh.geometry,...casual.parts.map(p=>p.geometry)]))g.dispose();for(const m of new Set([...Object.values(casual.mats),...casual.mesh.material]))m.dispose();
 window.dialogueOverlaySheet=canvas.toDataURL().split(',')[1];d.runtime.pose(c,'dialogue_idle_relaxed',0);return {stable,before,after};
});await writeFile('artifacts/dialogue-animations/overlay-wardrobe.png',Buffer.from(await page.evaluate(()=>window.dialogueOverlaySheet),'base64'));await writeFile('artifacts/dialogue-animations/overlay-validation.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));page.close();
