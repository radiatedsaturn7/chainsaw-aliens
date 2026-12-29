import {UI_SUITE,drawSharedPanel} from './uiSuite.js';
import {openProjectBrowser} from './ProjectBrowserModal.js';
import {loadProjectFile,hydrateProjectFilePayload} from './projectFiles.js';
import {stagePalette,STAGE_CATEGORIES,stageCategory,stageLabel,stageModel,stageActor,stageTimeAt,stagePositionAt,stagePoint,createStageEvent,drawStageIcon} from '../shooter/StageAuthoring.js';
import {normalizeLevel,clamp} from '../shooter/shooterData.js';

const colors=UI_SUITE.colors;
const lookup=(folder,name)=>loadProjectFile(folder,name,{allowSyncFetch:false});
export class ShooterStageWorkspace {
  constructor(editor){this.editor=editor;this.palette=stagePalette();this.category='Enemies';this.asset=this.palette[0];this.tool='select';this.time=0;this.page=0;this.models=new Map();this.assetHits=[];this.eventHits=[];}
  get selected(){return this.editor.doodad.events[this.editor.selectedEffect];}
  button(ctx,b,id,label,action,extra={}){this.editor.registerButton(ctx,b,{id,label,onClick:action,...extra});}
  text(ctx,label,x,y,w,color=colors.text){ctx.fillStyle=color;ctx.font=`12px ${UI_SUITE.font.family}`;ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillText(label,x,y,Math.max(1,w));}
  model(event){const key=event.type+':'+(event.type==='scenery'?event.sceneryRef:event.actorRef);if(!this.models.has(key))this.models.set(key,stageModel(event,lookup));return this.models.get(key);}
  icon(ctx,event,b){drawStageIcon(ctx,event,b,this.model(event));}
  async pickProjectAsset(){
    const scenery=this.category==='Scenery',folder=scenery?'models':'actors';
    const picked=await openProjectBrowser({mode:'open',fixedFolder:folder,initialFolder:folder,title:scenery?'Choose a 3D doodad':'Choose a shooter enemy'});
    if(!picked?.name)return;
    const raw=picked.payload||await hydrateProjectFilePayload(folder,picked.name),data=raw?.data||raw;
    if(scenery&&data?.kind!=='rtg-model')throw Error('Choose a native 3D model for this scenery piece');
    if(!scenery&&!(data?.actor||data)?.shooter)throw Error('This Actor needs Shooter Enemy settings first');
    const event=scenery?{type:'scenery',sceneryRef:picked.name}:{type:'enemy',actorRef:picked.name};
    if(!scenery)await hydrateProjectFilePayload('spaceships',(data.actor||data).shooter.shipRef);
    this.models.clear();const asset={key:`project:${folder}:${picked.name}`,label:picked.name,category:stageCategory(event,lookup),event};
    this.palette=this.palette.filter(a=>a.key!==asset.key);this.palette.push(asset);this.choose(asset);this.page=Math.floor((this.palette.filter(a=>a.category===asset.category).length-1)/(this.cardCount||3));
  }
  choose(asset){this.asset=asset;this.category=asset.category;this.tool='place';this.editor.status=`Place ${asset.label}: tap stage or timeline`;}
  select(index){this.editor.selectedEffect=index;this.time=this.selected?.time||0;this.tool='select';}
  commit(before,id){const e=this.editor;e.doodad=normalizeLevel(e.doodad);e.selectedEffect=Math.max(0,e.doodad.events.findIndex(v=>v.id===id));if(JSON.stringify(before)!==JSON.stringify(e.doodad)){e.undoItems.push(before);if(e.undoItems.length>100)e.undoItems.shift();e.redoItems=[];e.status='Unsaved changes';}}
  place(time,position){const e=this.editor;if(e.doodad.events.length>=1000){e.status='Stage limit: 1000 objects';return;}const before=structuredClone(e.doodad),event=createStageEvent(this.asset,time,position);e.doodad.events.push(event);e.doodad.duration=Math.max(e.doodad.duration,event.time);this.commit(before,event.id);this.time=event.time;}
  duplicate(){if(!this.selected)return;if(this.editor.doodad.events.length>=1000){this.editor.status='Stage limit: 1000 objects';return;}const e=this.editor,before=structuredClone(e.doodad),event=createStageEvent({event:this.selected},clamp(this.selected.time+1,0,600),{x:this.selected.x,y:this.selected.y});e.doodad.events.push(event);e.doodad.duration=Math.max(e.doodad.duration,event.time);this.commit(before,event.id);this.time=event.time;}
  refresh(){const e=this.editor,key=JSON.stringify([e.doodad.shipRef,e.doodad.events.map(v=>[v.type,v.actorRef,v.sceneryRef])]);if(key===this.assetKey)return;this.assetKey=key;void e.hydrateAssets(e.doodad).then(()=>this.models.clear()).catch(error=>{e.status=error.message;});}
  draw(ctx,b){
    this.refresh();this.bounds=b;this.assetHits=[];this.eventHits=[];
    drawSharedPanel(ctx,b,{fill:colors.panelAlt,border:colors.border});
    const compact=b.h<360;
    const paletteH=compact?84:112;
    this.drawPalette(ctx,{x:b.x+4,y:b.y+4,w:b.w-8,h:paletteH},compact);
    const content={x:b.x+8,y:b.y+paletteH+12,w:b.w-16,h:Math.max(80,b.h-paletteH-60)};
    if(compact){const split=Math.max(120,content.w*.46);this.drawStage(ctx,{...content,w:split-8});this.drawTimeline(ctx,{...content,x:content.x+split,w:content.w-split});}
    else {const timelineH=Math.min(208,content.h*.48);this.drawStage(ctx,{...content,h:content.h-timelineH-8});this.drawTimeline(ctx,{...content,y:content.y+content.h-timelineH,h:timelineH});}
    this.editor.workspace=content;
    this.editor.drawZoom(ctx,this.zoomBounds||{x:b.x+6,y:b.y+b.h-42,w:b.w-12,h:34});
  }
  drawPalette(ctx,b,compact){
    const gap=4,tabW=(b.w-(STAGE_CATEGORIES.length-1)*gap)/STAGE_CATEGORIES.length;
    STAGE_CATEGORIES.forEach((name,i)=>this.button(ctx,{x:b.x+i*(tabW+gap),y:b.y,w:tabW,h:32},`stage-category:${name}`,name,()=>{this.category=name;this.page=0;},{active:this.category===name}));
    const choices=this.palette.filter(a=>a.category===this.category),side=32;
    this.cardCount=Math.max(1,Math.floor((b.w-side*2)/100));const count=this.cardCount;
    this.page=clamp(this.page,0,Math.max(0,Math.ceil(choices.length/count)-1));const cardW=(b.w-side*2)/count;
    this.button(ctx,{x:b.x,y:b.y+36,w:28,h:b.h-40},'stage-prev','‹',()=>{this.page--;},{disabled:this.page===0});
    this.button(ctx,{x:b.x+b.w-28,y:b.y+36,w:28,h:b.h-40},'stage-next','›',()=>{this.page++;},{disabled:(this.page+1)*count>=choices.length});
    choices.slice(this.page*count,(this.page+1)*count).forEach((asset,i)=>{
      const card={x:b.x+side+i*cardW+2,y:b.y+36,w:cardW-4,h:b.h-40};
      this.button(ctx,card,`stage-asset:${asset.key}`,'',()=>this.choose(asset),{active:this.asset.key===asset.key&&this.tool==='place'});
      this.icon(ctx,asset.event,{x:card.x+4,y:card.y+2,w:card.w-8,h:compact?20:card.h-22});
      this.text(ctx,asset.label,card.x+4,card.y+card.h-6,card.w-8);this.assetHits.push({bounds:card,asset});
    });
  }
  drawStage(ctx,b){
    this.stageBounds=b;drawSharedPanel(ctx,b,{fill:colors.panel,border:colors.border});
    this.text(ctx,`${this.tool==='place'?'Place '+this.asset.label:'Starting positions'} · ${this.time.toFixed(1)}s`,b.x+8,b.y+17,b.w-16);
    // Orthographic front view: horizontal X and downward Y match flight controls.
    this.placement={x:b.x+24,y:b.y+32,w:Math.max(24,b.w-48),h:Math.max(24,b.h-58)};
    const p=this.placement;ctx.save();ctx.beginPath();ctx.rect(b.x,b.y+24,b.w,Math.max(1,b.h-24));ctx.clip();
    ctx.strokeStyle=colors.border;ctx.lineWidth=1;
    for(let i=0;i<=6;i++){const x=p.x+i*p.w/6;ctx.beginPath();ctx.moveTo(x,p.y);ctx.lineTo(x,p.y+p.h);ctx.stroke();}
    for(let i=0;i<=4;i++){const y=p.y+i*p.h/4;ctx.beginPath();ctx.moveTo(p.x,y);ctx.lineTo(p.x+p.w,y);ctx.stroke();}
    ctx.setLineDash([4,4]);ctx.strokeStyle=colors.accent;ctx.strokeRect(p.x,p.y,p.w,p.h);ctx.setLineDash([]);
    const e=this.editor,selected=this.selected;
    e.doodad.events.forEach((event,index)=>{
      if(Math.abs(event.time-this.time)>.5)return;
      const point=stagePoint(event,p),size=Math.min(64,Math.max(32,p.h*.4)),bounds={x:point.x-size/2,y:point.y-size/2,w:size,h:size};
      if(event===selected){ctx.fillStyle=colors.panelAlt;ctx.fillRect(bounds.x,bounds.y,bounds.w,bounds.h);ctx.strokeStyle=colors.accent;ctx.strokeRect(bounds.x,bounds.y,bounds.w,bounds.h);}
      this.icon(ctx,event,bounds);this.eventHits.push({bounds,index,surface:'stage'});
      if(event===selected)this.text(ctx,stageLabel(event),clamp(point.x-60,b.x+4,b.x+b.w-124),Math.min(b.y+b.h-4,point.y+size/2+14),120);
    });
    if(!e.doodad.events.length)this.text(ctx,'Pick an asset, then tap to place',p.x,p.y+p.h/2,p.w);
    ctx.restore();
  }
  drawTimeline(ctx,b){
    this.timelineBounds=b;const e=this.editor,duration=Math.max(e.doodad.duration,...e.doodad.events.map(v=>v.time));
    drawSharedPanel(ctx,b,{fill:colors.panel,border:colors.border});
    const labelW=b.w<280?48:68,header=28,rowH=Math.max(18,(b.h-header)/STAGE_CATEGORIES.length);
    this.timelineClip={x:b.x+labelW,y:b.y,w:b.w-labelW,h:b.h};
    e.previewPan.x=clamp(e.previewPan.x,-Math.max(0,(b.w-labelW)*e.previewZoom-(b.w-labelW)),0);
    this.plot={x:b.x+labelW+e.previewPan.x,y:b.y+header,w:Math.max(32,b.w-labelW)*e.previewZoom,duration,h:b.h-header};e.plot=this.plot;
    ctx.save();ctx.beginPath();ctx.rect(this.timelineClip.x,b.y,this.timelineClip.w,b.h);ctx.clip();
    const step=[1,2,5,10,20,30,60,120].find(v=>v/duration*this.plot.w>=48)||120;
    for(let t=0;t<=duration;t+=step){const x=this.plot.x+t/duration*this.plot.w;ctx.strokeStyle=colors.border;ctx.beginPath();ctx.moveTo(x,b.y);ctx.lineTo(x,b.y+b.h);ctx.stroke();this.text(ctx,`${t}s`,x+3,b.y+17,46,colors.muted);}
    e.doodad.events.forEach((event,index)=>{
      const lane=STAGE_CATEGORIES.indexOf(stageCategory(event,lookup)),x=this.plot.x+event.time/duration*this.plot.w,y=b.y+header+lane*rowH;
      const bounds={x:x-18,y:y+2,w:36,h:Math.max(16,rowH-4)};
      if(bounds.x+36<this.timelineClip.x||bounds.x>b.x+b.w)return;
      ctx.fillStyle=index===e.selectedEffect?colors.accent:colors.panelAlt;ctx.fillRect(bounds.x,bounds.y,bounds.w,bounds.h);ctx.strokeStyle=colors.border;ctx.strokeRect(bounds.x,bounds.y,bounds.w,bounds.h);
      this.icon(ctx,event,{x:bounds.x+2,y:bounds.y+2,w:32,h:bounds.h-4});this.eventHits.push({bounds:{...bounds,x:Math.max(bounds.x,this.timelineClip.x),w:Math.min(bounds.x+36,b.x+b.w)-Math.max(bounds.x,this.timelineClip.x)},index,surface:'timeline'});
    });
    const cursor=this.plot.x+this.time/duration*this.plot.w;ctx.strokeStyle=colors.accent;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cursor,b.y);ctx.lineTo(cursor,b.y+b.h);ctx.stroke();ctx.restore();
    STAGE_CATEGORIES.forEach((name,i)=>this.text(ctx,name,b.x+4,b.y+header+i*rowH+rowH/2+4,labelW-8,colors.muted));
  }
  drawInspector(ctx,b){
    drawSharedPanel(ctx,b,{fill:colors.panel,border:colors.border});
    const selected=this.selected;let y=b.y+24;
    for(const line of [this.editor.doodad.name,`${this.editor.doodad.duration}s · ${this.editor.doodad.events.length} objects`,`${this.tool==='place'?'Placing':'Selected'}: ${this.tool==='place'?this.asset.label:selected?stageLabel(selected):'none'}`]){this.text(ctx,line,b.x+12,y,b.w-24);y+=24;}
    if(selected){this.icon(ctx,selected,{x:b.x+24,y,w:b.w-48,h:96});y+=116;for(const line of [`Time: ${selected.time.toFixed(1)}s`,`Left / right: ${selected.x.toFixed(1)}`,`Up / down: ${selected.y.toFixed(1)}`,selected.type==='enemy'?`Mount: ${selected.surface||stageActor(selected,lookup)?.surface||'air'}`:selected.type==='scenery'?'Decorative · no collision':'Collectible / hazard']){this.text(ctx,line,b.x+12,y,b.w-24);y+=24;}}
    if(y+72<b.y+b.h){this.text(ctx,'Tap the ruler to choose a time.',b.x+12,y+16,b.w-24,colors.muted);this.text(ctx,'Drag cards to change timing.',b.x+12,y+40,b.w-24,colors.muted);this.text(ctx,'Drag stage objects to position.',b.x+12,y+64,b.w-24,colors.muted);}
  }
  cancelGesture(){if(this.gesture?.before)this.editor.doodad=this.gesture.before;this.gesture=null;}
  down(p){
    const e=this.editor;if(e.mobileMenuOpen||e.desktopDropdown||e.landscapeRootDrawerOpen||e.gamepadSubmenuOpen)return false;
    const asset=this.assetHits.find(h=>e.inside(p,h.bounds));
    if(asset){this.gesture={kind:'asset',asset:asset.asset,start:p,id:p.id};return true;}
    // Let registered controls (categories, zoom and paging) retain shared input.
    if(e.buttons.some(button=>e.inside(p,button.bounds)))return false;
    const hit=[...this.eventHits].reverse().find(h=>e.inside(p,h.bounds));
    if(hit){this.select(hit.index);this.gesture={kind:hit.surface,eventId:this.selected.id,before:structuredClone(e.doodad),start:p,id:p.id,original:{...this.selected}};return true;}
    if(this.timelineClip&&e.inside(p,this.timelineClip)){
      this.time=stageTimeAt(p,this.plot);const ruler=p.y<this.plot.y;
      if(!ruler&&this.tool==='place')this.place(this.time);
      else this.gesture={kind:'scrub',id:p.id};return true;
    }
    if(this.placement&&e.inside(p,this.placement)){if(this.tool==='place')this.place(this.time,stagePositionAt(p,this.placement));return true;}
    return false;
  }
  move(p){
    const g=this.gesture;if(!g)return false;if(g.id!==undefined&&p.id!==g.id)return true;
    const e=this.editor;
    if(g.kind==='scrub'){this.time=stageTimeAt(p,this.plot);return true;}
    if(g.kind==='asset')return true;
    if(Math.hypot(p.x-g.start.x,p.y-g.start.y)<4&&!g.moved)return true;g.moved=true;
    const event=e.doodad.events.find(v=>v.id===g.eventId);if(!event)return true;
    if(g.kind==='timeline'){event.time=clamp(Math.round((g.original.time+(p.x-g.start.x)/this.plot.w*this.plot.duration)*10)/10,0,600);this.time=event.time;}
    else {event.x=clamp(Math.round((g.original.x+(p.x-g.start.x)/this.placement.w*12)*10)/10,-6,6);event.y=clamp(Math.round((g.original.y+(p.y-g.start.y)/this.placement.h*8)*10)/10,-4,4);}
    return true;
  }
  up(p){
    const g=this.gesture;if(!g)return false;if(g.id!==undefined&&p.id!==g.id)return true;this.gesture=null;
    if(g.kind==='asset'){this.choose(g.asset);if(this.editor.inside(p,this.placement))this.place(this.time,stagePositionAt(p,this.placement));else if(this.editor.inside(p,this.timelineClip)){this.time=stageTimeAt(p,this.plot);this.place(this.time);}return true;}
    if(g.before){const event=this.editor.doodad.events.find(v=>v.id===g.eventId);if(event)this.editor.doodad.duration=Math.max(this.editor.doodad.duration,event.time);this.commit(g.before,g.eventId);}return true;
  }
}
