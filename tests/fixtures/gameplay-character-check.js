export async function checkGameplayCharacters(){
 const {prepareNativeCharacter,NativeGameplayCharacter,nativeWeaponMuzzle}=await import('/src/characters/NativeGameplayCharacters.js');
 const {modelSprites}=await import('/src/model3d/ModelSprites.js');
 const {DEFAULT_ACTOR_EQUIPMENT}=await import('/src/characters/ActorEquipment.js');
 const T=await import('/src/vendorBridge/three.js');
 const results=[];
 for(const ref of ['Rob Lab Coat','Cait Classic']){
  const asset=await prepareNativeCharacter(ref),actor=new NativeGameplayCharacter(asset);
  const base={model:{ref},time:0,animationState:'idle',locomotion:'idle',equipment:structuredClone(DEFAULT_ACTOR_EQUIPMENT),weaponMode:'chainsaw',h:34,w:22,x:0,y:0,facing:1,aimX:1,aimY:0};
  actor.update(base);actor.update({...base,weaponMode:'ignitir'});
  for(let n=0;n<80&&actor.attachments.size===0;n++){await new Promise(r=>setTimeout(r,50));actor.update({...base,weaponMode:'ignitir'});}
  const ignitir=actor.attachments.values().next().value?.model.name;
  actor.update({...base,time:.1});const saw=actor.attachments.values().next().value?.model;
  actor.update({...base,time:.2,weaponMode:'flamethrower'});const shared=saw===actor.attachments.values().next().value?.model;
  const leg=actor.rig.bones.get('upperleg01_L'),before=leg.quaternion.clone();
  for(let i=1;i<=20;i++)actor.update({...base,animationState:'crouch',locomotion:'crouch',time:.2+i*.05});
  const crouchAngle=before.angleTo(leg.quaternion);
  const a=nativeWeaponMuzzle({...base,weaponMode:'flamethrower'}),equipment=structuredClone(base.equipment);equipment[0].position[2]=.2;
  const b=nativeWeaponMuzzle({...base,equipment,weaponMode:'flamethrower'});
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;const ctx=canvas.getContext('2d');
  const pixels=(clip,time)=>{ctx.clearRect(0,0,320,240);ctx.drawImage(modelSprites.image({ref,clip},time,{width:320,height:240}),0,0);return ctx.getImageData(0,0,320,240).data;};
  const idle=pixels('idle',.3),duck=pixels('crouch',.3);let changed=0;for(let i=0;i<idle.length;i+=4)if(idle[i+3]!==duck[i+3])changed++;
  const walkA=pixels('run',.1),walkB=pixels('run',.4);let running=0;for(let i=0;i<walkA.length;i+=4)if(walkA[i+3]!==walkB[i+3])running++;
  actor.update({...base,animationState:'fall',locomotion:'fall',time:2,velocityX:250});
  actor.update({...base,animationState:'run',locomotion:'run',time:2.1,velocityX:250});
  if(actor.state!=='landRun')throw Error('Running landing did not stagger');
  actor.update({...base,time:2.15,velocityX:0});
  if(actor.state!=='landBrace')throw Error('Stopping did not cancel running landing');
  actor.update({...base,animationState:'jump',locomotion:'jump',time:2.2});
  if(actor.state!=='jump')throw Error('Jump did not interrupt landing');
  actor.update({...base,animationState:'fall',locomotion:'fall',time:3,velocityX:0});
  actor.update({...base,time:3.1});
  if(actor.state!=='landBrace')throw Error('Stationary landing did not brace');
  actor.update({...base,time:3.8});
  if(actor.state!=='idle')throw Error('Landing did not recover');
  actor.update({...base,animationState:'dash',locomotion:'dash',time:4,velocityX:380});
  actor.update({...base,animationState:'run',locomotion:'run',time:4.05,velocityX:300});
  if(actor.state!=='brake')throw Error('Deceleration did not brake');
  actor.update({...base,time:4.15,velocityX:0});
  if(actor.state!=='brake')throw Error('Braking was cut short');
  actor.update({...base,time:4.4,velocityX:0});
  if(actor.state!=='idle')throw Error('Braking did not recover');
  actor.update({...base,animationState:'run',locomotion:'run',time:5,velocityX:250});
  actor.update({...base,time:5.1,velocityX:0});
  actor.update({...base,animationState:'run',locomotion:'run',time:5.15,velocityX:250});
  if(actor.state!=='run')throw Error('Movement did not cancel braking');
  results.push({ref,ignitir,shared,crouchAngle,changed,running,muzzleMoved:Math.hypot(a.x-b.x,a.y-b.y),finite:[...actor.rig.bones.values()].every(b=>b.matrixWorld.elements.every(Number.isFinite))});actor.dispose();
 }return results;
}
