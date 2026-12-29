import * as T from './vendor/three.module.js';

const BASE_MORPHS = new WeakMap();
const LEGACY_DIRECTIONS = new Set(['back','front','left','right']);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function validateSecondaryMotion(value = {}) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid hair or cloth motion settings.');
  const settings = {
    enabled: value.enabled === true,
    parts: Array.isArray(value.parts) ? [...new Set(value.parts)] : [],
    direction: value.direction || 'back',
    amplitude: Number(value.amplitude ?? .012),
    looseness: Number(value.looseness ?? .58),
    collision: value.collision !== false,
    baseMotion: value.baseMotion || 'walk',
  };
  if (settings.parts.length > 8 || settings.parts.some(n => typeof n !== 'string' || n.length > 100)) throw Error('Choose at most eight hair or cloth parts.');
  if (!LEGACY_DIRECTIONS.has(settings.direction)) throw Error('Invalid legacy movement direction value.');
  if (!Number.isFinite(settings.amplitude) || settings.amplitude < 0 || settings.amplitude > .06) throw Error('Movement response must be between 0 and 6 cm.');
  if (!Number.isFinite(settings.looseness) || settings.looseness < 0 || settings.looseness > 1) throw Error('Looseness must be between 0 and 1.');
  if (!['idle','walk','run'].includes(settings.baseMotion)) throw Error('Choose idle, walk, or run as the bake motion.');
  if (value.outfits !== undefined) {
    if (!value.outfits || typeof value.outfits !== 'object' || Array.isArray(value.outfits) || Object.keys(value.outfits).length > 64) throw Error('Invalid per-outfit motion settings.');
    settings.outfits = Object.fromEntries(Object.entries(value.outfits).map(([outfit, config]) => {
      if (!outfit || outfit.length > 100) throw Error('Invalid outfit name in motion settings.');
      return [outfit, validateSecondaryMotion(config)];
    }));
  }
  return settings;
}

export function secondaryMotionForOutfit(value, outfit) {
  if (value?.outfits) return validateSecondaryMotion(value.outfits[outfit] || {enabled:false,parts:[]});
  return validateSecondaryMotion(value || {});
}

export function secondaryMotionCandidates(character) {
  return (character?.parts || []).filter(part => {
    return isSecondaryMotionSurface(part.name,part.material?.name || '');
  }).map(part => ({ name:part.name, material:part.material?.name || '', vertices:part.geometry?.attributes?.position?.count || 0 }));
}

export function isSecondaryMotionSurface(name='',material='') {
  const label=`${name} ${material}`;
  return /hair|coat|dress|skirt|cape|cloak|robe|tunic|jacket|shirt|blouse|sweater|trousers?|pants|jeans|shorts?|capris?|leggings?|socks?|stockings?|sleeves?|vest|tops?|tank|bodice|jersey|scarf|hood|gown|briefs|underwear|fringe|tie/i.test(label) &&
    !/body|exposed|scalp|feet?|foot|toes?|beads?|jewelry|binding|loop|stitch|trim|button|zipper?|hardware|pocket|stripe|seam|patch|fray|lace|sole|boots?|shoes?|buckle|medallion|strap|band|cuff|hem|piping|lining|edge/i.test(name);
}

function pointSegmentDistance(point, start, end, out) {
  const span = end.clone().sub(start), lengthSq = span.lengthSq();
  const t = lengthSq ? clamp(point.clone().sub(start).dot(span) / lengthSq, 0, 1) : 0;
  out.copy(start).addScaledVector(span, t);
  return point.distanceTo(out);
}

function capsules(character, hair) {
  const root = character.root, names = hair
    ? [['head','neck03',.075],['neck03','neck01',.055]]
    : [['upperleg01_L','lowerleg01_L',.073],['lowerleg01_L','foot_L',.047],['upperleg01_R','lowerleg01_R',.073],['lowerleg01_R','foot_R',.047],['root','spine01',.09]];
  const out = [];
  for (const [aName,bName,radius] of names) {
    const a=character.byName[aName], b=character.byName[bName]; if (!a || !b) continue;
    out.push({a:root.worldToLocal(a.getWorldPosition(new T.Vector3())),b:root.worldToLocal(b.getWorldPosition(new T.Vector3())),radius});
  }
  return out;
}

function poseToBindDelta(mesh, boneIndex, rootDelta, inverseByBone) {
  const inverse = inverseByBone[boneIndex]?.elements;
  if (!inverse) return rootDelta;
  return new T.Vector3(
    inverse[0]*rootDelta.x + inverse[4]*rootDelta.y + inverse[8]*rootDelta.z,
    inverse[1]*rootDelta.x + inverse[5]*rootDelta.y + inverse[9]*rootDelta.z,
    inverse[2]*rootDelta.x + inverse[6]*rootDelta.y + inverse[10]*rootDelta.z,
  );
}

function restoreMorphBase(geometry) {
  const saved=BASE_MORPHS.get(geometry);
  if (saved) { geometry.morphAttributes=saved.attributes; geometry.morphTargetsRelative=saved.relative; BASE_MORPHS.delete(geometry); }
}

// Bake a resting drape and a movement-driven lag pass into glTF morph
// animation. The game receives ordinary animation tracks; no cloth solver is
// required at runtime.
export function bakeSecondaryMotion(character, value, pose) {
  const settings=secondaryMotionForOutfit(value,character?.outfit), mesh=character?.mesh;
  if (!settings.enabled) return [];
  if (!mesh?.isSkinnedMesh || typeof pose!=='function') throw Error('The current character has no editable skinned mesh.');
  const geometry=mesh.geometry, position=geometry.attributes.position, skinIndex=geometry.attributes.skinIndex, skinWeight=geometry.attributes.skinWeight;
  if (!position || !skinIndex || !skinWeight) throw Error('The current character is missing skin weights required for a baked motion.');
  const existingNames=new Set((character.parts||[]).map(p=>p.name)), selected=settings.parts.filter(n=>existingNames.has(n));
  if (!selected.length) throw Error('Select at least one hair, coat, dress, or skirt surface first.');
  if (geometry.morphAttributes.position?.length && !BASE_MORPHS.has(geometry)) throw Error('This character already has morph targets; secondary motion cannot replace them.');
  restoreMorphBase(geometry);
  if (geometry.morphAttributes.position?.length) throw Error('This character already has morph targets; secondary motion cannot replace them.');
  const ranges=new Map((mesh.userData.materialParts||[]).map(p=>[p.name,p]));
  const chosen=selected.map(name=>{const range=ranges.get(name);if(!range)throw Error('Could not map '+name+' into the rendered character mesh.');const part=character.parts.find(p=>p.name===name),hair=/hair/i.test(name+' '+part?.material?.name),p=part.geometry.attributes.position;let minY=Infinity,maxY=-Infinity;for(let i=0;i<p.count;i++){minY=Math.min(minY,p.getY(i));maxY=Math.max(maxY,p.getY(i));}return {...range,part,hair,minY,maxY,height:Math.max(.05,maxY-minY)};});
  const vertexCount=position.count, frameCount=12;
  if(vertexCount*frameCount>2_400_000) throw Error('This outfit is too dense for a safe baked motion pass. Select fewer garment parts or use a reduced-detail model.');
  const duration=settings.baseMotion==='idle'?1.2:settings.baseMotion==='walk'?1.3:1.3/1.7, dt=duration/frameCount;
  const looseness=settings.looseness, stiffness=36-25*looseness, damping=8-4.5*looseness;
  const indices=[];
  for(const range of chosen)for(let i=range.vertexOffset;i<range.vertexOffset+range.vertexCount;i++){
    const y=position.getY(i),t=clamp((range.maxY-y)/range.height,0,1),weight=smooth(range.hair?.08:.10,range.hair?.7:.72,t);
    if(weight<.012)continue;
    let dominant=0,dominantWeight=-1;
    for(let k=0;k<4;k++){const w=skinWeight.getComponent(i,k);if(w>dominantWeight){dominantWeight=w;dominant=skinIndex.getComponent(i,k);}}
    indices.push({i,weight,boneIndex:dominant,hair:range.hair,offset:new T.Vector3(),velocity:new T.Vector3(),base:new T.Vector3(),previousBase:new T.Vector3(),previousVelocity:new T.Vector3()});
  }
  if(!indices.length) throw Error('The selected parts have no vertices suitable for motion.');
  const saved=character.bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()}));
  const bindBase=geometry.morphAttributes.position||[];BASE_MORPHS.set(geometry,{attributes:Object.fromEntries(Object.entries(geometry.morphAttributes).map(([name,targets])=>[name,[...targets]])),relative:geometry.morphTargetsRelative});
  const output=[];const steps=frameCount*3, inverseByBone=[];
  const samplePose=(elapsed)=>{
    const speed=settings.baseMotion==='run'?1.7:1;
    pose(character,settings.baseMotion==='run'?'walk':settings.baseMotion,elapsed*speed);
    character.root.updateMatrixWorld(true);mesh.skeleton.update();
    for(let i=0;i<mesh.skeleton.bones.length;i++){
      const transform=new T.Matrix4().copy(mesh.bindMatrixInverse).multiply(mesh.skeleton.bones[i].matrixWorld).multiply(mesh.skeleton.boneInverses[i]).multiply(mesh.bindMatrix);
      inverseByBone[i]=transform.invert();
    }
    return settings.collision?[...capsules(character,true),...capsules(character,false)]:[];
  };
  const applyCollision=(p,list)=>{
    const near=new T.Vector3();
    for(const cap of list){const distance=pointSegmentDistance(p,cap.a,cap.b,near),minimum=cap.radius+.006;if(distance<minimum){let n=p.clone().sub(near);if(n.lengthSq()<1e-10)n.set(p.x<0?-1:1,.12,0);n.normalize();p.copy(near).addScaledVector(n,minimum);}}
  };
  try {
    for(let step=0;step<steps;step++){
      const elapsed=step*dt,caps=samplePose(elapsed);
      const frame=step>=frameCount*2?new Float32Array(vertexCount*3):null;
      for(const item of indices){
        const i=item.i,bind=new T.Vector3().fromBufferAttribute(position,i),base=mesh.applyBoneTransform(i,bind.clone());
        if(step===0)item.base.copy(base);
        const baseVelocity=base.clone().sub(item.previousBase).multiplyScalar(1/dt),baseAcceleration=baseVelocity.clone().sub(item.previousVelocity).multiplyScalar(1/dt);
        const target=baseAcceleration.multiplyScalar(-.035*looseness*item.weight);
        if(!item.hair)target.y-=.004*looseness*item.weight;
        const acceleration=target.sub(item.offset).multiplyScalar(stiffness).addScaledVector(item.velocity,-damping);
        item.velocity.addScaledVector(acceleration,dt);item.offset.addScaledVector(item.velocity,dt);
        const maxOffset=settings.amplitude*(item.hair?1.5:1.25)*item.weight;
        if(item.offset.length()>maxOffset)item.offset.setLength(maxOffset);
        if(caps.length){const point=base.clone().add(item.offset);applyCollision(point,caps);item.offset.copy(point.sub(base));}
        item.previousVelocity.copy(baseVelocity);item.previousBase.copy(base);
        if(frame){const delta=poseToBindDelta(mesh,item.boneIndex,item.offset,inverseByBone);frame[i*3]=delta.x;frame[i*3+1]=delta.y;frame[i*3+2]=delta.z;}
      }
      if(frame)output.push(frame);
    }
  } finally {
    for(const {b,p,q} of saved){b.position.copy(p);b.quaternion.copy(q);}character.root.updateMatrixWorld(true);mesh.skeleton.update();
  }
  const restArray=new Float32Array(vertexCount*3);
  for(const item of indices)if(!item.hair)restArray[item.i*3+1]=-.004*looseness*item.weight;
  const restTarget=new T.Float32BufferAttribute(restArray,3);restTarget.name='secondaryRest';
  const targets=output.map((array,i)=>{const attr=new T.Float32BufferAttribute(array,3);attr.name='secondaryMotion_'+String(i).padStart(2,'0');return attr;});
  geometry.morphAttributes.position=[...bindBase,restTarget,...targets];geometry.morphTargetsRelative=true;mesh.updateMorphTargets();
  const makeTrack=(name,active)=>{
    const times=[],values=[];
    for(let frame=0;frame<=frameCount;frame++){
      times.push(frame*(active==='rest'?1:duration)/frameCount);
      const index=active==='rest'?0:frame%frameCount+1;
      for(let i=0;i<=frameCount;i++)values.push(i===index?1:0);
    }
    return new T.NumberKeyframeTrack(mesh.name+'.morphTargetInfluences',times,values);
  };
  const restClip=new T.AnimationClip('secondary-rest',1,[makeTrack('secondary-rest','rest')]);
  restClip.userData={bakedSecondaryMotion:true,mode:'rest',parts:selected};
  const movementClip=new T.AnimationClip('secondary-motion',duration,[makeTrack('secondary-motion','movement')]);
  movementClip.userData={loop:true,bakedSecondaryMotion:true,mode:'movement',baseMotion:settings.baseMotion,parts:selected};
  return [restClip,movementClip];
}
