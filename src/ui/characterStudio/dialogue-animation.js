import library from './animations/dialogue-library.json' with {type:'json'};
export const dialogueAnimations=library.clips;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const mirrorBone=name=>name.endsWith('_L')?name.slice(0,-2)+'_R':name.endsWith('_R')?name.slice(0,-2)+'_L':name;
export function dialogueOptions(options={}){
 const intensity=options.intensity??1,speed=options.speed??1;
 if(!Number.isFinite(intensity)||intensity<0||intensity>1.5)throw Error('Gesture intensity must be 0–1.5');
 if(!Number.isFinite(speed)||speed<.25||speed>2)throw Error('Dialogue speed must be 0.25–2');
 if(options.handedness!==undefined&&!['right','left'].includes(options.handedness))throw Error('Unknown dialogue handedness');
 return {intensity,speed,handedness:options.handedness||'right',facialAccents:!!options.facialAccents,upperBodyOnly:!!options.upperBodyOnly};
}
// Data-driven direction targets and anatomical rotations; no Cait geometry or
// appearance dependencies. Gaze, facial accents and speech are separate layers.
export function sampleDialogue(name,time,options={}){
 const clip=dialogueAnimations.find(c=>c.name===name);if(!clip)return null;
 const settings=dialogueOptions(options);if(!Number.isFinite(time))throw Error('Dialogue time must be finite');
 const seconds=clip.loop?((time*settings.speed%clip.duration)+clip.duration)%clip.duration:clamp(time*settings.speed,0,clip.duration);
 const u=seconds/clip.duration,p=u*Math.PI*2;
 const weight=clip.loop?1:smooth(seconds/clip.phases.entry)*smooth((clip.duration-seconds)/clip.phases.exit);
 const mirror=settings.handedness==='left',result={clip,baseTime:clip.loop?u*6:0,arms:{},rotations:{},positions:{}};
 const add=(bone,amount,factor=1,position=false)=>{
  const key=mirror?mirrorBone(bone):bone,target=position?result.positions:result.rotations;
  const value=amount.map((v,i)=>v*factor*settings.intensity*(mirror?(position?(i===0?-1:1):(i===0?1:-1)):1));
  target[key]=(target[key]||[0,0,0]).map((v,i)=>v+value[i]);
 };
 const breath=library.breathing;add(breath.bone,breath.amount,Math.sin(p*breath.cycles));
 if(clip.loop){add('head',[.012,0,0],Math.sin(p*2));add('head',[0,.025,.008],Math.sin(p));}
 for(const r of clip.rotations)add(r.bone,r.amount,weight*(r.cycles?Math.sin(p*r.cycles+(r.phase||0)):1));
 for(const [side,a] of Object.entries(clip.arms)){
  const lower=a.lower.map((v,i)=>v+(a.beat?.[i]||0)*Math.sin(p*2));
  const dir=v=>v.map((x,i)=>mirror&&i===0?-x:x);
  result.arms[mirror?(side==='L'?'R':'L'):side]={upper:dir(a.upper),lower:dir(lower),palmUp:a.palmUp,open:a.open,weight:clamp(weight*settings.intensity,0,1)};
 }
 if(settings.facialAccents)for(const f of clip.facial){if(f.rotation)add(f.bone,f.rotation,weight);if(f.position)add(f.bone,f.position,weight,true);}
 return result;
}
// Standard quaternion/position tracks with no lower-body channels can be layered
// over a standing animation by AnimationMixer, glTF consumers or the model editor.
export function isDialogueUpperBone(name){return !/^(root|pelvis_|upperleg|lowerleg|foot_|toe)/.test(name);}
export function sequenceSample(time,names=dialogueAnimations.map(c=>c.name),options={}){
 const settings=dialogueOptions(options),clips=names.map(name=>dialogueAnimations.find(c=>c.name===name));
 if(!clips.length||clips.some(c=>!c))throw Error('Sequence must contain known dialogue clips');
 const total=clips.reduce((sum,c)=>sum+c.duration/settings.speed,0);let t=((time%total)+total)%total;
 for(let i=0;i<clips.length;i++){const duration=clips[i].duration/settings.speed;if(t<duration||i===clips.length-1)return {name:clips[i].name,time:t,index:i,total};t-=duration;}
}

export function isDialogueBodyBone(name){return /^(root|pelvis_|upperleg|lowerleg|foot_|toe|spine|neck|head$|clavicle|shoulder|upperarm|lowerarm|wrist|finger|metacarpal)/.test(name);}
// Blend a sampled gesture onto an already posed compatible character. Restore
// lower-body and facial transforms exactly so other animation layers keep control.
export function blendDialoguePose(character,poseGesture,{blend=1,facialAccents=false,facialBones=[]}={}){
 if(!Number.isFinite(blend)||blend<0||blend>1)throw Error('Dialogue blend must be 0–1');
 const before=character.bones.map(b=>({q:b.quaternion.clone(),p:b.position.clone()}));
 const anchor=character._idleAnchor?.clone(),anchorKey=character._idleAnchorKey;
 poseGesture();
 character.bones.forEach((b,i)=>{
  const weight=isDialogueUpperBone(b.name)&&(isDialogueBodyBone(b.name)||(facialAccents&&facialBones.includes(b.name)))?blend:0;
  b.quaternion.slerpQuaternions(before[i].q,b.quaternion.clone(),weight);b.position.lerpVectors(before[i].p,b.position,weight);
 });
 character._idleAnchor=anchor;character._idleAnchorKey=anchorKey;character.root.updateMatrixWorld(true);
}
