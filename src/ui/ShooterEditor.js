import {loadShooterEnvironment} from '../shooter/ShooterEnvironment.js';
import {editTravelDestination,projectChoice} from './shared/travelDestinationForm.js';
import {resolveGamepadMenuState,buildLandscapeTouchEditorShellPlan,buildGamepadSlideOutMenuPlan,canRenderEditorPlanSurface} from './shared/editorMenuLayout.js';
import {ShooterStageWorkspace} from './ShooterStageWorkspace.js';
import {SURFACE_MOUNTS} from '../shooter/SurfaceEnemies.js';
import {UPGRADE_CHOICES,PLAYTEST_TYPES,playtestUpgrades,upgradeName} from '../shooter/PowerupCatalog.js';
import {ShooterAudio} from '../shooter/ShooterAudio.js';
import {shipModel} from '../shooter/ShipGeometry.js';
import {editShooterRoute} from './ShooterRouteForm.js';
import {ShooterControls} from '../shooter/ShooterControls.js';
import {drawInGameTextMenu} from './shared/inGameTextMenu.js';
import {createMenuRepeatState,getMenuRepeatDirection,resetMenuRepeatState} from './shared/menuRepeat.js';
import ItemEditor from './ItemEditor.js';
import {openEditorForm,chooseEditorFiles} from './shared/editorForm.js';
import {openProjectBrowser} from './ProjectBrowserModal.js';
import {ensureProjectFileIndex,loadProjectFile,hydrateProjectFilePayload,saveProjectFileAndConfirm,sanitizeProjectFileName} from './projectFiles.js';
import {drawSharedPanel,drawSharedPortraitActionRail,getSharedMobilePortraitEditorLayout,drawSharedDesktopRibbon,UI_SUITE,resetSharedThumbstickState} from './uiSuite.js';
import {getStandardEditorActionRailIds,getEditorTouchRootMenuEntries} from './shared/editorMenuSpec.js';
import {SHIPS,ACTORS,WEAPONS,normalizeShip,normalizeLevel,sampleLevel,resolveShooterAssets,clamp} from '../shooter/shooterData.js';
import {ShooterSimulation} from '../shooter/ShooterSimulation.js';
import {drawShipPreview,drawShooter} from '../shooter/ShooterRenderer.js';
const field=(id,label,value,type='text')=>({id,label,value,type});
const choice=(id,label,value,values)=>({id,label,value,options:values.map(v=>({value:v,label:v}))});
const labels={environment:'Environment',flow:'Mission Flow','journey-preview':'Play Journey',select:'Select / Move',duplicate:'Duplicate',browse:'Project Asset',stamp:'Place at Cursor',mesh:'Edit 3D Mesh',regenerate:'Rebuild Parametric Mesh',route:'Flight Route',new:'New',save:'Save','save-as':'Save As',open:'Open',export:'Export',import:'Import','exit-main':'Exit to Main Menu',undo:'Undo',redo:'Redo','zoom-fit':'Fit View',properties:'Properties',add:'Place Asset',edit:'Edit Selected',remove:'Delete Selected',sample:'Load Sample',playtest:'Playtest',templates:'Ship Designs',actor:'Edit Enemy Actor',weapon:'Edit Player Weapon'};
export default class ShooterEditor extends ItemEditor {
  constructor(game,{ship=false}={}){super(game);this.shipMode=ship;this.doodad=ship?normalizeShip(SHIPS[0]):sampleLevel();this.landscapeRootId='tools';this.mobileRootId='file';this.sim=null;this.preflight=false;this.playControls=new ShooterControls(game);this.shooterAudio=new ShooterAudio(game.audio);this.pauseSelection=0;this.pauseRepeat=createMenuRepeatState();this.stage=new ShooterStageWorkspace(this);if(!ship){this.previewZoom=2;this.stage.time=3;}}
  get editorId(){return this.shipMode?'spaceship':'shooter';}
  get editorTitle(){return this.shipMode?'Spaceship Editor':'Rail Shooter Editor';}
  get folder(){return this.shipMode?'spaceships':'shooter-levels';}
  normalize(value){return this.shipMode?normalizeShip(value):normalizeLevel(value);}
  registerButton(ctx,b,action){super.registerButton(ctx,b,{...action,disabled:action.disabled||(action.id==='undo'&&!this.undoItems.length)||(action.id==='redo'&&!this.redoItems.length)});}
  drawDesktopDropdown(ctx,shell){super.drawDesktopDropdown(ctx,{...shell,dropdown:{...shell.dropdown,items:shell.dropdown.items.map(a=>({...a,disabled:a.disabled||(a.id==='undo'&&!this.undoItems.length)||(a.id==='redo'&&!this.redoItems.length)}))}});}
  getQuickAction(){return {id:'playtest',label:'Playtest',onClick:()=>this.run(()=>this.startPlaytest())};}
  async change(task){const before=structuredClone(this.doodad);await task();this.doodad=this.normalize(this.doodad);if(JSON.stringify(before)!==JSON.stringify(this.doodad)){this.undoItems.push(before);if(this.undoItems.length>100)this.undoItems.shift();this.redoItems=[];this.status='Unsaved changes';}}
  newDoodad(){void this.run(()=>this.change(()=>{this.doodad=this.normalize({});this.currentDocumentName='';this.selectedEffect=0;}));}
  loadDoodadDocument(raw,name=''){const data=raw?.data||raw;if(data.kind!==(this.shipMode?'spaceship':'shooter-level'))throw Error(`This is not a ${this.editorTitle} document`);this.doodad=this.normalize(data);this.currentDocumentName=name;this.undoItems=[];this.redoItems=[];this.selectedEffect=0;this.zoomFit();this.stage.time=this.doodad.events?.[0]?.time||0;this.stage.tool='select';this.stage.gesture=null;this.status='Loaded';}
  async openItem(){const picked=await openProjectBrowser({mode:'open',fixedFolder:this.folder,initialFolder:this.folder,title:`Open ${this.editorTitle}`});if(picked?.payload)this.loadDoodadDocument(picked.payload,picked.name);}
  async saveDoodad({forceSaveAs=false}={}){let name=this.currentDocumentName;if(forceSaveAs||!name){const p=await openProjectBrowser({mode:'saveAs',fixedFolder:this.folder,initialFolder:this.folder,initialName:this.doodad.name,title:'Save'});if(p?.action!=='saveAs')return;name=p.name;}await saveProjectFileAndConfirm(this.folder,sanitizeProjectFileName(name),this.normalize(this.doodad),{timeoutMs:60000});this.currentDocumentName=name;this.status='Saved';}
  exportItem(){const url=URL.createObjectURL(new Blob([JSON.stringify(this.normalize(this.doodad),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=sanitizeProjectFileName(this.doodad.name)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  async importItem(){const [f]=await chooseEditorFiles('.json,application/json');if(!f)return;const data=JSON.parse(await f.text());if(data.kind!==(this.shipMode?'spaceship':'shooter-level'))throw Error('Wrong document type');this.doodad=this.normalize(data);this.currentDocumentName='';this.selectedEffect=0;}
  async properties(){const d=this.doodad;const fields=this.shipMode?[field('name','Name',d.name),field('color','Hull color (#rrggbb)',d.color),...['hull','wings','sweep','engines','speed','health'].map(k=>field(k,k,d[k],'number')),field('weaponRef','Laser item filename',d.weaponRef),field('bombRef','Mega Crush item filename',d.bombRef),...Object.entries(UPGRADE_CHOICES).map(([key,choices])=>({id:`upgrade_${key}`,label:`${key} upgrade`,value:d.upgrades[key],options:choices.map(([value,label])=>({value,label}))}))]:[field('name','Name',d.name),field('shipRef','Player spaceship filename',d.shipRef),field('duration','Mission duration (seconds)',d.duration,'number'),field('speed','Rail speed',d.speed,'number'),choice('world','3D scenery',d.world,['city','canyon','space'])];const result=await openEditorForm(this.editorTitle,fields,{description:this.shipMode&&d.model?'This ship uses a custom mesh. Edit 3D Mesh changes its geometry. Rebuild Parametric Mesh replaces it using the dimensions below.':''});if(result){if(this.shipMode)for(const key of Object.keys(UPGRADE_CHOICES)){d.upgrades[key]=result[`upgrade_${key}`];delete result[`upgrade_${key}`];}Object.assign(d,result);}}
  async editEnvironment(){const d=this.doodad.environment;const result=await openEditorForm('Mission Environment',[{id:'type',label:'Source',value:d.type,options:[{value:'preset',label:'Scenery preset'},{value:'level',label:'Saved level geometry'},{value:'race',label:'Saved race road'}]},await projectChoice('levelRef','Level',d.type==='level'?d.ref:'','levels'),await projectChoice('raceRef','Race',d.type==='race'?d.ref:'','races'),{id:'scale',label:'World scale',type:'number',value:d.scale}],{description:'Reuses level wall geometry and native 3D placements, or the race route and native 3D placements. Tile artwork, terrain paint, traffic and level actors stay in their original mode. Rail encounters remain editable on this timeline.'});if(result)this.doodad.environment={type:result.type,ref:result.type==='race'?result.raceRef:result.levelRef,scale:Number(result.scale)};}
  async editMissionFlow(){const selected=await openEditorForm('Mission Flow',[{id:'section',label:'Configure',value:'finishBehavior',options:[{value:'intro',label:'Intro cutscene'},{value:'finishBehavior',label:'On mission success'},{value:'failureBehavior',label:'On ship lost'}]}]);if(!selected)return;if(selected.section==='intro'){const result=await openEditorForm('Mission Intro',[await projectChoice('introCutsceneRef','Cutscene',this.doodad.introCutsceneRef,'cutscenes')]);if(result)Object.assign(this.doodad,result);}else{const next=await editTravelDestination(this.doodad[selected.section],selected.section==='finishBehavior'?'Mission Success':'Ship Lost');if(next)this.doodad[selected.section]=next;}}
  async editEvent(add=false){if(this.shipMode)return this.properties();const e=add?{id:`event-${Date.now()}-${Math.random().toString(36).slice(2)}`,time:5,type:'enemy',actorRef:'Vespid Scout',x:0,y:0}:this.doodad.events[this.selectedEffect];if(!e)return;if(e.type==='control'){const result=await openEditorForm('Timeline Trigger',[choice('action','Action',e.control.action,['time-scale','rail-speed','finish']),field('value','Speed: multiplier (0.1–4) or scroll units/second (1–160)',e.control.value,'number')],{description:'Game speed scales flight, enemies, projectiles and timeline time. Scroll speed changes forward motion only. Complete mission uses the mission success destination; value is ignored.'});if(result)e.control=result;return;}if(e.type==='travel'){const destination=await editTravelDestination(e.destination,'Transition / Cutscene Trigger',{allowContinue:true});if(destination)e.destination=destination;return;}const r=await openEditorForm('Encounter',[choice('type','Type',e.type,['enemy','asteroid','powerup','health','scenery']),field('time','Spawn time (seconds)',e.time,'number'),...(e.type==='scenery'?[field('sceneryRef','Scenery model',e.sceneryRef),field('scale','Scenery size',e.scale||1,'number')]:[field('actorRef','Enemy Actor filename',e.actorRef)]),choice('surface','Mounting surface',e.surface??'actor default',['actor default',...SURFACE_MOUNTS]),choice('red','Capsule carrier',e.red===null||e.red===undefined?'actor default':e.red?'red':'normal',['actor default','red','normal']),field('x','Horizontal position (-6 to 6)',e.x,'number'),field('y','Vertical position (-4 to 4)',e.y,'number')]);if(r){r.surface=r.surface==='actor default'?null:r.surface;r.red=r.red==='actor default'?null:r.red==='red';Object.assign(e,r);if(add)this.doodad.events.push(e);this.doodad.events.sort((a,b)=>a.time-b.time);this.selectedEffect=this.doodad.events.indexOf(e);this.stage.time=e.time;}}
  editMesh(){const model=structuredClone(shipModel(this.doodad));this.game.modelEditor.loadModel(model);this.game.modelEditor.status='Edit ship geometry; File → Apply & Return applies it to the spaceship. Save the spaceship afterward.';this.game.modelEditorReturn=()=>{const result=structuredClone(this.game.modelEditor.model);void this.change(()=>{this.doodad.model=result;});this.game.transitionTo('spaceship-editor');};this.game.enterModelEditor();}
  async templates(){const r=await openEditorForm('Ship Designs',[choice('name','Design',SHIPS[0].name,SHIPS.map(s=>s.name))]);if(r){this.doodad=structuredClone(SHIPS.find(s=>s.name===r.name));this.currentDocumentName='';}}
  async editLinked(kind){await ensureProjectFileIndex();if(kind==='actor'){const ref=this.doodad.events?.[this.selectedEffect]?.actorRef||ACTORS[0].name;const raw=loadProjectFile('actors',ref)?.data||ACTORS.find(a=>a.name===ref);if(!raw)throw Error(`Missing actor: ${ref}`);this.game.actorEditor.activeMenuSection='linked-parts';this.game.actorEditor.currentDocumentRef={folder:'actors',name:ref};this.game.actorEditor.setActor(structuredClone(raw.actor||raw));this.game.enterActorEditor();}else{const ship=this.shipMode?this.doodad:resolveShooterAssets(this.doodad,(f,n)=>loadProjectFile(f,n)).ships[this.doodad.shipRef];const raw=loadProjectFile('items',ship.weaponRef)?.data||WEAPONS.find(w=>w.name===ship.weaponRef);if(!raw)throw Error('Missing weapon item');this.game.itemEditor.loadDoodadDocument(raw,loadProjectFile('items',ship.weaponRef)?ship.weaponRef:'');this.game.transitionTo('item-editor');}}
  getDesktopActionHandlers(){const edit=fn=>()=>this.run(()=>this.change(fn));return {environment:edit(()=>this.editEnvironment()),flow:edit(()=>this.editMissionFlow()),'journey-preview':()=>this.run(()=>this.game.journey.preview(this.doodad)),...Object.fromEntries(this.stage.palette.map(asset=>[asset.actionId,()=>{this.stage.choose(asset);this.mobileMenuOpen=false;this.landscapeRootDrawerOpen=false;this.gamepadSubmenuOpen=false;}])),select:()=>{this.stage.tool='select';},duplicate:()=>this.stage.duplicate(),browse:()=>this.run(()=>this.stage.pickProjectAsset()),stamp:()=>this.stage.place(this.stage.time),mesh:()=>this.editMesh(),regenerate:edit(()=>{this.doodad.model=null;}),route:edit(async()=>{const e=this.doodad.events[this.selectedEffect];if(e){const route=await editShooterRoute(e.route);if(route)e.route=route;}}),new:()=>this.newDoodad(),open:()=>this.run(()=>this.openItem()),save:()=>this.run(()=>this.saveDoodad()),'save-as':()=>this.run(()=>this.saveDoodad({forceSaveAs:true})),export:()=>this.exportItem(),import:edit(()=>this.importItem()),'exit-main':()=>this.exitToMainMenu(),undo:()=>this.undo(),redo:()=>this.redo(),'zoom-fit':()=>this.zoomFit(),properties:edit(()=>this.properties()),add:()=>{this.stage.tool='place';this.mobileMenuOpen=false;this.landscapeRootDrawerOpen=false;this.gamepadSubmenuOpen=false;this.status=`Place ${this.stage.asset.label}: tap stage or timeline`;},edit:edit(()=>this.editEvent()),remove:edit(()=>{this.doodad.events?.splice(this.selectedEffect,1);this.selectedEffect=Math.max(0,this.selectedEffect-1);}),sample:edit(()=>{this.doodad=this.shipMode?normalizeShip(SHIPS[0]):sampleLevel();this.currentDocumentName='';this.selectedEffect=0;}),templates:edit(()=>this.templates()),playtest:()=>this.run(()=>this.startPlaytest()),actor:()=>this.run(()=>this.editLinked('actor')),weapon:()=>this.run(()=>this.editLinked('weapon')),'item-effect-edit':()=>this.stage.tool==='place'?this.stage.place(this.stage.time):edit(()=>this.editEvent())(),'item-effect-add':()=>this.stage.place(this.stage.time)};}
  getMenuItems(root=this.landscapeRootId){if(root==='assets')return [...this.stage.palette.map(asset=>({id:asset.actionId||asset.key,label:asset.label,onClick:()=>{this.stage.choose(asset);this.mobileMenuOpen=false;this.landscapeRootDrawerOpen=false;this.gamepadSubmenuOpen=false;}})),{id:'browse',label:'Project Asset',onClick:()=>this.run(()=>this.stage.pickProjectAsset())}];const groups={file:['new','save','save-as','open','export','import','sample','exit-main'],edit:this.shipMode?['undo','redo']:['undo','redo','duplicate','edit','remove'],view:['zoom-fit'],tools:this.shipMode?['properties','templates','mesh','regenerate','weapon']:['properties','flow','environment','select','add','stamp','route','actor','weapon'],play:this.shipMode?['playtest']:['playtest','journey-preview']};const handlers=this.getDesktopActionHandlers();return (groups[root]||[]).map(id=>({id,label:labels[id],onClick:handlers[id],disabled:(id==='undo'&&!this.undoItems.length)||(id==='redo'&&!this.redoItems.length)||(['edit','remove','duplicate','route'].includes(id)&&!this.doodad.events?.length)}));}
  drawPortraitMenuSheet(ctx,layout){drawSharedPanel(ctx,layout.menuSheet,{});this.drawActionRows(ctx,layout.rootRail,getEditorTouchRootMenuEntries(this.editorId).map(e=>({...e,onClick:()=>{this.mobileRootId=e.id;}})),5);this.drawActionRows(ctx,layout.subRail,this.getMenuItems(this.mobileRootId),2);}
  drawDesktopLeftPanel(ctx,ribbon,panel){drawSharedDesktopRibbon(ctx,ribbon,{title:this.editorTitle,subtitle:this.doodad.name});this.drawEffects(ctx,panel);}
  drawEffects(ctx,b){if(!this.shipMode){this.stage.drawInspector(ctx,b);return;}const rows=this.shipMode?['hull','wings','sweep','engines','speed','health'].map(k=>({id:k,label:`${k}: ${this.doodad[k]}`,onClick:this.getDesktopActionHandlers().properties})):(this.doodad.events||[]).map((e,i)=>({id:`effect:${i}`,label:`${e.time.toFixed(1)}s · ${e.type==='enemy'?e.actorRef:e.type}${e.surface&&e.surface!=='air'?' · '+e.surface:''}`,active:i===this.selectedEffect,onClick:()=>{this.selectedEffect=i;}}));this.drawActionRows(ctx,b,rows);}
  drawPortrait(ctx,w,h){const l=getSharedMobilePortraitEditorLayout(w,h,{middleRailHeight:50,maxBottomRailHeight:92}),b={...l.workSurface,h:Math.max(40,l.actionRail.y-l.workSurface.y-48)};this.drawPreview(ctx,b);const actions=this.getDesktopActionHandlers();this.drawStageHotbar(ctx,{x:b.x,y:l.actionRail.y-42,w:b.w,h:36});const byId={menu:{id:'menu',label:'Menu',onClick:()=>this.toggleMobileMenu()},undo:{id:'undo',label:'Undo',disabled:!this.undoItems.length,onClick:actions.undo},redo:{id:'redo',label:'Redo',disabled:!this.redoItems.length,onClick:actions.redo},context:{id:'context',label:'Playtest',onClick:actions.playtest}};const rail=drawSharedPortraitActionRail(ctx,l.actionRail,this.panJoystick,getStandardEditorActionRailIds('context').map(id=>byId[id]),{reserveThumbstick:true,drawButton:(b,a)=>this.registerButton(ctx,b,a)});if(rail?.thumbstickCenter)Object.assign(this.panJoystick,{center:rail.thumbstickCenter,radius:rail.thumbstickRadius,knobRadius:rail.knobRadius});if(this.mobileMenuOpen)this.drawPortraitMenuSheet(ctx,l);}
  drawStageHotbar(ctx,b){const actions=this.getDesktopActionHandlers(),hot=this.shipMode?['properties','templates','mesh']:['select','add','duplicate','edit','remove'];hot.forEach((id,i)=>this.registerButton(ctx,{x:b.x+i*b.w/hot.length,y:b.y,w:b.w/hot.length-4,h:b.h},{id,label:({select:'Move',add:'Place',duplicate:'Copy',edit:'Details',remove:'Delete'})[id]||labels[id],active:!this.shipMode&&(id==='select'?this.stage.tool==='select':id==='add'&&this.stage.tool==='place'),disabled:['duplicate','edit','remove'].includes(id)&&!this.doodad.events?.length,onClick:actions[id]}));}
  drawWideTouch(ctx,w,h){
    if(this.shipMode)return super.drawWideTouch(ctx,w,h);
    const pad=resolveGamepadMenuState({viewportWidth:w,viewportHeight:h,gamepadConnected:Boolean(this.game.input?.isGamepadConnected?.()||this.game.gamepadConnected),isMobile:Boolean(this.game.deviceIsMobile||this.game.isMobile),menuActive:Boolean(this.landscapeRootDrawerOpen||this.gamepadSubmenuOpen),activeMenuId:this.gamepadSubmenuOpen?this.landscapeRootId:null});
    const shell=buildLandscapeTouchEditorShellPlan(this.editorId,{viewportWidth:w,viewportHeight:h,bottomRailHeight:pad.isLandscapeMenuMode?40:52,reserveRightRail:!pad.isLandscapeMenuMode,reserveThumbstickSpace:!pad.isLandscapeMenuMode,capRightRailToLeftRailHeight:true});
    ctx.fillStyle=UI_SUITE.colors.bg;ctx.fillRect(0,0,w,h);
    const work={...shell.surfaces.workSurface},inset=pad.isLandscapeMenuMode?0:Math.max(0,shell.thumbstick.center.x+shell.thumbstick.radius+8-work.x);work.x+=inset;work.w-=inset;this.stage.zoomBounds=pad.isLandscapeMenuMode?null:shell.surfaces.zoom;
    this.drawPreview(ctx,work);this.stage.zoomBounds=null;this.drawLandscapeCommandRail(ctx,shell.surfaces.compactCommandRail,pad);
    if(pad.isLandscapeMenuMode){
      const plan=buildGamepadSlideOutMenuPlan(this.editorId,{rootOpen:this.landscapeRootDrawerOpen,activeRootId:this.landscapeRootId,focusedItemId:this.gamepadFocusedItemId});
      if(this.landscapeRootDrawerOpen)this.drawLandscapeRootDrawer(ctx,shell.surfaces.rootDrawer,{entries:plan.rootEntries,gamepad:true,headerHint:plan.headerHint});
      else if(this.gamepadSubmenuOpen)this.drawLandscapeSubmenu(ctx,shell.surfaces.rootDrawer,{items:plan.submenu?.items||[],gamepad:true,headerHint:plan.headerHint});
      if(shell.surfaces.toolOptions)this.drawGamepadHintBar(ctx,shell.surfaces.toolOptions,this.editorTitle);resetSharedThumbstickState(this.panJoystick);return;
    }
    if(shell.surfaces.toolOptions)this.drawLandscapeStatusRail(ctx,{...shell.surfaces.toolOptions,x:work.x,w:work.w});
    if(this.landscapeRootDrawerOpen&&canRenderEditorPlanSurface(shell,'left-overlay-drawer'))this.drawLandscapeRootDrawer(ctx,shell.surfaces.rootDrawer);
    if(canRenderEditorPlanSurface(shell,'right-drawer'))this.drawLandscapeSubmenu(ctx,shell.surfaces.submenu);
    this.drawLandscapeThumbstick(ctx,shell);
  }
  drawLandscapeStatusRail(ctx,b){if(this.shipMode)return super.drawLandscapeStatusRail(ctx,b);this.drawStageHotbar(ctx,{...b,y:b.y+4,h:Math.min(36,b.h-8)});}
  drawPreview(ctx,b){if(!this.shipMode){this.stage.draw(ctx,b);return;}this.workspace={...b,h:b.h-44};ctx.save();ctx.beginPath();ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();ctx.fillStyle='#0a1228';ctx.fillRect(b.x,b.y,b.w,b.h);ctx.font='14px sans-serif';ctx.fillStyle='#d1eafa';ctx.textAlign='left';ctx.fillText(this.doodad.name,b.x+12,b.y+22,b.w-24);
    if(this.shipMode){drawShipPreview(ctx,{x:b.x+8,y:b.y+30,w:b.w-16,h:Math.max(30,b.h-108)},this.doodad,{yaw:.7+this.previewPan.x*.008,pitch:clamp(.35+this.previewPan.y*.008,-1.4,1.4),zoom:this.previewZoom,time:performance.now()/1000});ctx.fillStyle='#d1eafa';ctx.fillText(this.doodad.model?'Custom 3D mesh · Edit Mesh to change geometry':'3D hull · thumbstick or right-drag to orbit',b.x+12,b.y+b.h-58,b.w-24);}

    ctx.restore();this.drawZoom(ctx,{x:b.x+6,y:b.y+b.h-42,w:b.w-12,h:34});}
  async hydrateAssets(level){
    const ships=new Set([level.shipRef]),items=new Set();
    for(const ref of new Set(level.events.filter(e=>e.type==='scenery').map(e=>e.sceneryRef)))await hydrateProjectFilePayload('models',ref);
    for(const ref of new Set(level.events.filter(e=>e.type==='enemy').map(e=>e.actorRef))){const raw=await hydrateProjectFilePayload('actors',ref);const a=(raw?.data?.actor||raw?.data||ACTORS.find(a=>a.name===ref))?.shooter;if(a){ships.add(a.shipRef);items.add(a.weaponRef);}}
    for(const ref of ships){const raw=this.shipMode&&ref===this.doodad.name?{data:this.doodad}:await hydrateProjectFilePayload('spaceships',ref);const ship=raw?.data||SHIPS.find(s=>s.name===ref);if(ship){items.add(ship.weaponRef);items.add(ship.bombRef);}}
    await Promise.all([...items].map(ref=>hydrateProjectFilePayload('items',ref)));
  }
  async startPlaytest(){this.stage.cancelGesture();this.shooterAudio.unlock();this.shooterAudio.stop();await ensureProjectFileIndex();const level=this.shipMode?{...sampleLevel(),shipRef:this.doodad.name}:this.doodad;await this.hydrateAssets(level);const assets=resolveShooterAssets(level,(folder,name)=>this.shipMode&&folder==='spaceships'&&name===this.doodad.name?this.doodad:loadProjectFile(folder,name));if(assets.weapons[assets.ships[level.shipRef].weaponRef].kind!=='laser'||assets.weapons[assets.ships[level.shipRef].bombRef].kind!=='bomb')throw Error('Loadout requires a laser item and a Mega Crush bomb item');assets.environment=await loadShooterEnvironment(level,this.game);this.sim=new ShooterSimulation(level,assets);this.preflight=true;this.savedPlaytestUpgrades=structuredClone(this.sim.ship.upgrades);this.suppressFlightButtons=false;this.mobileMenuOpen=false;this.playControls.reset();this.pauseSelection=0;resetMenuRepeatState(this.pauseRepeat);this.game.input?.reset?.();}
  stopPlaytest(){this.shooterAudio.stop();this.preflight=false;this.sim=null;this.playControls.reset();this.pauseSelection=0;resetMenuRepeatState(this.pauseRepeat);this.game.input?.reset?.();}
  cancel(){if(this.sim)this.stopPlaytest();else if(this.stage.gesture)this.stage.cancelGesture();else super.cancel();}
  exitToMainMenu(){this.stopPlaytest();super.exitToMainMenu();}
  history(redo=false){const from=redo?this.redoItems:this.undoItems,to=redo?this.undoItems:this.redoItems;if(!from.length)return;to.push(structuredClone(this.doodad));this.doodad=this.normalize(from.pop());this.selectedEffect=Math.max(0,Math.min(this.selectedEffect,(this.doodad.events?.length||1)-1));if(!this.shipMode){this.stage.time=this.doodad.events[this.selectedEffect]?.time||0;this.stage.gesture=null;}this.status='Unsaved changes';}
  getSelectionEntries(){return this.doodad.events||[];}
  update(input,dt){if(!this.sim){const selected=this.selectedEffect;super.update(input,dt);if(!this.shipMode&&selected!==this.selectedEffect)this.stage.select(this.selectedEffect);if(!this.shipMode&&!this.mobileMenuOpen&&!this.desktopDropdown&&!this.landscapeRootDrawerOpen&&!this.gamepadSubmenuOpen){const direction=input?.wasPressedCode?.('ArrowRight')||input?.wasGamepadPressed?.('dpadRight')?1:input?.wasPressedCode?.('ArrowLeft')||input?.wasGamepadPressed?.('dpadLeft')?-1:0;this.stage.time=clamp(this.stage.time+direction,0,600);}const axes=input?.getGamepadAxes?.()||{};if(!this.mobileMenuOpen&&!this.gamepadSubmenuOpen&&!this.landscapeRootDrawerOpen)this.previewZoom=clamp(this.previewZoom*Math.exp(((axes.rightTrigger||0)-(axes.leftTrigger||0))*dt),.25,4);const step=input?.wasGamepadPressed?.('aimDown')?1:input?.wasGamepadPressed?.('aimUp')?-1:0;if(step){const roots=this.shipMode?['file','edit','view','tools','play']:['file','edit','view','assets','tools','play'];this.landscapeRootId=roots[(Math.max(0,roots.indexOf(this.landscapeRootId))+step+roots.length)%roots.length];this.landscapeRootDrawerOpen=false;this.gamepadSubmenuOpen=true;this.gamepadFocusedItemId=this.getMenuItems()[0]?.id;}return;}this.updatePlaytest(input,dt);}
  syncPlaytestControls(w=this.game.viewport?.width||this.game.canvas?.width||960,h=this.game.viewport?.height||this.game.canvas?.height||540){return this.playControls.sync(w,h);}
  getLoadoutRows(){return [...PLAYTEST_TYPES.map((type,index)=>({id:`loadout-${type.id}`,label:type.label,onClick:()=>this.launchPlaytest(index)})),{id:'return',label:'Return to Editor',onClick:()=>this.stopPlaytest()}];}
  launchPlaytest(typeIndex=0){if(!this.sim||!this.preflight)return;this.sim.ship.upgrades=playtestUpgrades({upgrades:this.savedPlaytestUpgrades},typeIndex);this.preflight=false;this.suppressFlightButtons=true;this.pauseSelection=0;this.playControls.reset();resetMenuRepeatState(this.pauseRepeat);this.game.input?.reset?.();}
  getPauseRows(){return [
    ...(this.sim.status==='playing'?[{id:'resume',label:'Resume',onClick:()=>{this.sim.paused=false;}}]:[]),
    {id:'retry',label:'Retry',onClick:()=>{const s=this.sim;this.shooterAudio.stop();this.sim=new ShooterSimulation(s.level,s.assets);this.playControls.reset();this.pauseSelection=0;}},
    {id:'return',label:'Return to Editor',onClick:()=>this.stopPlaytest()}
  ];}
  updatePlaytest(input,dt){
    if(this.sim.pendingTravel){this.sim.pendingTravel=null;this.sim.paused=true;this.status='Use Play → Play Journey to test transition triggers';}
    this.syncPlaytestControls();
    const controls=this.playControls.read(input);
    if(controls.shoot||controls.powerup||controls.confirm)this.shooterAudio.unlock();
    if(controls.exit){this.stopPlaytest();return;}
    if(this.preflight){
      const rows=this.getLoadoutRows(),direction=getMenuRepeatDirection(this.pauseRepeat,{up:controls.navUp||controls.y<-.5,left:controls.x<-.5,down:controls.navDown||controls.y>.5,right:controls.x>.5},dt);
      if(direction)this.pauseSelection=(this.pauseSelection+(['up','left'].includes(direction)?-1:1)+rows.length)%rows.length;
      if(controls.back||controls.pause){this.stopPlaytest();return;}
      if(controls.confirm)rows[this.pauseSelection]?.onClick();return;
    }
    if(controls.pause&&this.sim.status==='playing'){
      this.sim.paused=!this.sim.paused;this.shooterAudio.stop();this.suppressFlightButtons=true;this.pauseSelection=0;resetMenuRepeatState(this.pauseRepeat);return;
    }
    if(this.sim.paused||this.sim.status!=='playing'){
      if(this.sim.paused)this.shooterAudio.stop();this.suppressFlightButtons=true;
      const rows=this.getPauseRows();
      const direction=getMenuRepeatDirection(this.pauseRepeat,{up:controls.navUp||controls.y<-.5,down:controls.navDown||controls.y>.5},dt);
      if(direction)this.pauseSelection=(this.pauseSelection+(direction==='up'?-1:1)+rows.length)%rows.length;
      if(controls.back&&this.sim.status==='playing'){this.sim.paused=false;return;}
      if(controls.confirm)rows[this.pauseSelection]?.onClick();
      return;
    }
    if(this.suppressFlightButtons){if(!controls.shoot&&!controls.powerup)this.suppressFlightButtons=false;controls.shoot=false;controls.powerup=false;}
    this.sim.update(dt,controls);this.shooterAudio.flush(this.sim);
  }
  draw(ctx,w,h){
    if(!this.sim){super.draw(ctx,w,h);return;}
    this.buttons=[];this.listRegions=[];this.sliderRegions=[];
    const layout=this.syncPlaytestControls(w,h),screen=layout?.screen||{x:0,y:0,w,h};
    ctx.fillStyle='#050807';ctx.fillRect(0,0,w,h);
    if(layout){const drawShell=h>=w?this.game.drawPortraitHandheldShell:this.game.drawLandscapeHandheldShell;drawShell?.call(this.game,ctx,layout);}
    drawShooter(ctx,screen,this.sim,{showStatus:false});
    if(this.preflight){
      const rows=this.getLoadoutRows(),loadout=playtestUpgrades({upgrades:this.savedPlaytestUpgrades},this.pauseSelection),summary=`${upgradeName(loadout,'double')} / ${upgradeName(loadout,'laser')} · Unlock with capsules`;
      const menu=drawInGameTextMenu(ctx,{bounds:screen,title:'Choose type & launch',compact:Boolean(layout),rows,selectedIndex:this.pauseSelection,footer:this.pauseSelection<PLAYTEST_TYPES.length?summary:(this.loadoutReturnHint||'R/B: Return to editor')});
      menu.rowBounds.forEach((bounds,i)=>this.buttons.push({...rows[i],bounds}));
    }else if(this.sim.paused||this.sim.status!=='playing'){
      const rows=this.getPauseRows(),menu=drawInGameTextMenu(ctx,{bounds:screen,title:this.sim.status==='won'?'Mission Complete':this.sim.status==='lost'?'Ship Lost':'Paused',rows,selectedIndex:this.pauseSelection,footer:`${this.sim.score} pts · D-pad: Navigate · G/A: Select · R/B: Back`});
      menu.rowBounds.forEach((bounds,i)=>this.buttons.push({...rows[i],bounds}));
    }
    if(layout)this.playControls.draw(ctx);
    else if(!this.preflight&&!this.sim.paused&&this.sim.status==='playing'){
      const bounds={x:w-100,y:6,w:88,h:28};this.registerButton(ctx,bounds,{id:'pause',label:'Pause',onClick:()=>{this.sim.paused=true;this.pauseSelection=0;}});
    }
    this.playArea=screen;
  }

  handlePointerDown(p){
    if(this.sim)this.shooterAudio.unlock();if(this.busy)return;
    if(this.sim){this.syncPlaytestControls();const b=this.buttons.find(b=>this.inside(p,b.bounds));if(b)b.onClick?.();else this.playControls.pointerDown(p);return;}
    const menu=this.mobileMenuOpen||this.desktopDropdown||this.landscapeRootDrawerOpen||this.gamepadSubmenuOpen;
    if(!menu&&this.workspace&&this.inside(p,this.workspace)&&[1,2].includes(p.button)){this.previewDrag={x:p.x,y:p.y,origin:{...this.previewPan},id:p.id};return;}
    if(!this.shipMode&&this.stage.down(p))return;super.handlePointerDown(p);
  }
  handlePointerMove(p){
    if(this.previewDrag){if(this.previewDrag.id!==undefined&&p.id!==this.previewDrag.id)return;this.previewPan={x:this.previewDrag.origin.x+p.x-this.previewDrag.x,y:this.previewDrag.origin.y+p.y-this.previewDrag.y};return;}
    if(this.sim){this.playControls.pointerMove(p);return;}if(!this.shipMode&&this.stage.move(p))return;super.handlePointerMove(p);
  }
  handlePointerUp(p){
    if(this.previewDrag){if(this.previewDrag.id===undefined||p.id===this.previewDrag.id)this.previewDrag=null;return;}
    if(this.sim){this.playControls.pointerUp(p);return;}if(!this.shipMode&&this.stage.up(p))return;super.handlePointerUp(p);
  }
  handleWheel(p){if(this.sim)return;if(this.workspace&&this.inside(p,this.workspace)&&!this.desktopDropdown&&!this.mobileMenuOpen&&!this.landscapeRootDrawerOpen&&!this.gamepadSubmenuOpen){this.previewZoom=clamp(this.previewZoom*Math.exp(-(p.deltaY||0)*.001),.25,4);return;}super.handleWheel(p);}
}
