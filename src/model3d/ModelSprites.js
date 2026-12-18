import {ModelSpriteFrameCache,modelSpriteFrame} from './ModelSpriteFrameCache.js';
import {nativeCharacterDescriptor} from '../characters/GameplayCharacterCatalog.js';
import {NativeCharacterSprites} from '../characters/NativeGameplayCharacters.js';
import {textureLoadRevision} from './EncodedTexture.js';
import {ModelCanvasRenderer,getModelFrame} from './ModelRender.js';
import {modelAssets} from './ModelAssets.js';
import {normalizeModelBinding} from './ModelBinding.js';

// Level actors share one WebGL context. Render into the existing 2D pipeline,
// preserving its facing, damage effects, camera and collision dimensions.
export class ModelSpriteRenderer {
  constructor({library=modelAssets,renderer=new ModelCanvasRenderer({cacheSize:16,authoredVehiclePreview:true,gameplaySkinning:true})}={}){
    this.library=library;this.renderer=renderer;this.frames=new WeakMap();this.canvas=null;this.snapshots=new Map();this.frameCache=new ModelSpriteFrameCache();this.nativeSprites=new NativeCharacterSprites();
  }
  image(binding,time=0,{width=256,height=256,equipment,visual}={}){
    if(nativeCharacterDescriptor(binding?.ref))return this.nativeSprites.image(binding,time,{width,height,equipment,visual},ref=>this.library.get(ref));
    const transform=normalizeModelBinding(binding);if(!transform)return null;
    // Side-view camera looks along -X; +Z-forward enemies need a half-turn
    // to face screen-right. Scene placements already apply their world yaw.
    if(transform.ref.startsWith('rtg-enemy-'))transform.rotation[1]+=Math.PI;
    const model=this.library.get(transform.ref);if(!model||typeof document==='undefined')return null;
    const w=Math.max(1,Math.min(512,Math.round(width))),h=Math.max(1,Math.min(512,Math.round(height)));
    const clip=model.animations.find(c=>c.id===transform.clip||c.name===transform.clip);
    const shared=transform.ref.startsWith('rtg-enemy-')&&!visual?.pose&&!visual?.componentDamage;
    const frame=shared?modelSpriteFrame(clip,time*transform.speed):null;
    const key=shared?JSON.stringify([textureLoadRevision(),transform,w,h,frame.frame,visual?.alpha??1]):null;
    if(shared){const cached=this.frameCache.get(key,model);if(cached)return cached;}
    if(!this.canvas)this.canvas=document.createElement('canvas');
    if(this.canvas.width!==w)this.canvas.width=w;if(this.canvas.height!==h)this.canvas.height=h;
    const ctx=this.canvas.getContext('2d');ctx.clearRect(0,0,w,h);
    if(!this.frames.has(model))this.frames.set(model,model.gameplayFrame||getModelFrame(model));
    this.renderer.framing=visual?.modelBounds?{center:visual.modelBounds.min.map((v,i)=>(v+visual.modelBounds.max[i])/2),extent:Math.max(.5,Math.hypot(...visual.modelBounds.min.map((v,i)=>visual.modelBounds.max[i]-v)))}:this.frames.get(model);
    const alpha=Number.isFinite(visual?.alpha)?Math.max(0,Math.min(1,visual.alpha)):1;
    let drawn;ctx.save();ctx.globalAlpha=alpha;
    try{drawn=this.renderer.draw(ctx,{x:0,y:0,w,h},model,{view:'x',clip:clip?.id||null,time:frame?frame.time:time*transform.speed,transform,visual,pose:visual?.pose||null});}finally{ctx.restore();}
    if(!drawn)return null;
    if(shared){
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      canvas.getContext('2d').drawImage(this.canvas,0,0);this.frameCache.set(key,model,canvas);return canvas;
    }
    return this.canvas;
  }
  snapshot(binding,time=0,dimensions={}){
    const normalized=normalizeModelBinding(binding);if(!normalized)return null;
    const model=this.library.get(normalized.ref);if(!model)return null;
    const animated=Boolean(normalized.clip&&normalized.speed);
    const key=JSON.stringify([textureLoadRevision(),normalized,dimensions,animated?Math.floor(time*30):0]);
    const previous=this.snapshots.get(key);if(previous?.model===model)return previous.canvas;
    const source=this.image(normalized,animated?Math.floor(time*30)/30:0,dimensions);if(!source)return null;
    const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;canvas.getContext('2d').drawImage(source,0,0);
    this.snapshots.set(key,{model,canvas});while(this.snapshots.size>64)this.snapshots.delete(this.snapshots.keys().next().value);
    return canvas;
  }
  dispose(){this.nativeSprites.dispose();this.snapshots.clear();this.frameCache.clear();this.renderer.dispose();this.canvas=null;this.frames=new WeakMap();}
}
export const modelSprites=new ModelSpriteRenderer();
