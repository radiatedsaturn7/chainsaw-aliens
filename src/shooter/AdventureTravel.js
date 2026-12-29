import {loadShooterEnvironment} from './ShooterEnvironment.js';
import {hydrateProjectFilePayload,loadProjectFile} from '../ui/projectFiles.js';
import {normalizeLevel,resolveShooterAssets} from './shooterData.js';
import {ShooterSimulation} from './ShooterSimulation.js';
import {normalizeTravelDestination,captureFlightEquipment,restoreFlightEquipment} from './TravelDestination.js';
import {getEmbeddedCutsceneMusic} from '../audio/MusicAsset.js';

export class AdventureTravel {
  constructor(game){this.game=game;this.origin=null;this.parked=null;this.equipment=new Map();this.busy=false;this.parameters={};}
  captureOrigin(){
    if(this.origin)return;
    const g=this.game,session=g.state==='race-editor'?g.raceTravelSession:null;
    const state=session?.originState||g.state;
    this.origin={state,playtest:session?session.originPlaytestActive:g.playtestActive,race:null,menuFlow:session?.menuFlow||g.menuPlayer?.flow,
      world:structuredClone(g.buildWorldData?.()),player:session?.playerSnapshot||g.captureRaceTravelPlayerState?.(),gameMode:g.gameMode,storyData:g.storyData,simulationActive:g.simulationActive};
  }
  async document(folder,ref){if(!ref)throw Error(`Choose a ${folder} destination`);const payload=await hydrateProjectFilePayload(folder,ref);if(!payload?.data)throw Error(`Missing ${folder}: ${ref}`);return payload.data;}
  async movie(ref){
    if(!ref)return;const g=this.game,p=g.shooterPlayer,doc=await this.document('cutscenes',ref),assets=doc.assets||[],refs=new Map();
    const add=(folder,ref)=>{if(folder&&ref)refs.set(`${folder}:${ref}`,{folder,ref});};
    for(const a of assets){add({art:'art',music:'music',sfx:'sfx',actor:'actors'}[a.type],a.ref);add('actors',a.actorRef);}
    for(const clip of doc.clips||[])if(['music','sfx'].includes(clip.type)){const asset=assets.find(a=>a.id===clip.assetId);if(clip.type==='music'&&getEmbeddedCutsceneMusic(asset))continue;add(clip.type,asset?.ref||clip.assetId);}
    await Promise.all([...refs.values()].map(a=>this.document(a.folder,a.ref)));await g.prepareCutsceneAudioResources?.(doc);
    p.shooterAudio.stop();g.transitionTo('shooter-player',{forceCleanup:true});
    await new Promise(resolve=>p.cinematic.play(doc,{onDone:resolve,skippable:true}));
  }
  async preview(document){return this.go({type:'shooter',targetShooter:document.name},{},structuredClone(document));}
  async start(ref,parameters={}){return this.go({type:'shooter',targetShooter:ref},parameters);}
  async go(value,parameters=this.parameters,documentOverride=null){
    if(this.busy)return false;this.busy=true;const g=this.game,p=g.shooterPlayer,from=g.state,d=normalizeTravelDestination(value),hadOrigin=!!this.origin;
    const previousParked=this.parked;let committed=false;
    try{
      // Resolve before leaving the source so missing documents can be corrected/retried.
      const folder={shooter:'shooter-levels',race:'races',level:'levels'}[d.type],ref={shooter:d.targetShooter,race:d.targetRace,level:d.targetLevel}[d.type];
      const document=documentOverride||(folder?await this.document(folder,ref):null);
      let sim=null;
      if(d.type==='shooter'){
        const level=normalizeLevel(document);await p.hydrateAssets(level);const assets=resolveShooterAssets(level,(f,n)=>loadProjectFile(f,n));assets.environment=await loadShooterEnvironment(level,g);sim=new ShooterSimulation(level,assets);
        if(sim.laser.kind!=='laser'||sim.bomb.kind!=='bomb')throw Error('Ship requires a laser and a Mega Crush item');
      }
      if(d.type==='return-to-ship'&&!this.parked)throw Error('No suspended rail mission to resume');
      if(g.state!==from)throw Error('Travel canceled because the source changed');
      committed=true;this.captureOrigin();this.parameters=structuredClone(parameters||{});g.menuParameters=structuredClone(this.parameters);
      if(from==='shooter-player'&&p.sim){
        p.shooterAudio.stop();
        if(p.sim.status!=='lost')this.equipment.set(p.sim.level.shipRef,captureFlightEquipment(p.sim));
        if(['race','level'].includes(d.type))this.parked={sim:p.sim,checkpoint:p.checkpoint,preflight:p.preflight};
      }
      if(from==='menu-player')g.menuPlayer?.cleanupScreen?.();
      await this.movie(d.cutsceneRef);
      if(d.type==='continue'){g.transitionTo(from,{forceCleanup:true});p.playControls.reset();p.suppressFlightButtons=true;return true;}
      if(d.type==='return-to-origin'){this.returnToOrigin();return true;}
      if(d.type==='return-to-ship'){this.returnToShip();return true;}
      if(d.type==='shooter'){
        await this.movie(sim.level.introCutsceneRef);g.menuPlayer?.cleanupScreen?.();
        p.failedTravel=null;p.sim=sim;p.preflight=!restoreFlightEquipment(sim,this.equipment.get(sim.level.shipRef));p.savedPlaytestUpgrades=structuredClone(sim.ship.upgrades);p.checkpoint=captureFlightEquipment(sim);p.pauseSelection=0;p.suppressFlightButtons=true;p.playControls.reset();
        g.raceTravelSession=null;g.transitionTo('shooter-player',{forceCleanup:true});return true;
      }
      if(d.type==='race'){
        await this.movie((document.race||document).raceStart?.cutsceneRef);
        // The race remembers the actual departure mode, not the cutscene presentation.
        g.transitionTo(from,{forceCleanup:true});
        const carRef=d.carRef||this.parameters.carRef||g.raceTravelSession?.carRef;
        const ok=await g.startRaceTravel({raceName:d.targetRace,carSelection:carRef?'specific':'choose',carRef,menuConfiguration:this.parameters});
        if(!ok)throw Error(g.lastRaceTravelError||'Race could not start');return true;
      }
      if(d.type==='level'){
        g.applyWorldData(document);
        if(d.spawnX!==null&&d.spawnY!==null&&d.spawnX>=0&&d.spawnY>=0&&d.spawnX<g.world.width&&d.spawnY<g.world.height){g.world.spawn={x:d.spawnX,y:d.spawnY};g.world.spawnPoint={x:(d.spawnX+.5)*g.world.tileSize,y:(d.spawnY+.5)*g.world.tileSize};g.spawnPoint={...g.world.spawnPoint};}
        g.gameMode='story';g.storyData=g.buildWorldData();g.simulationActive=false;g.resetRun({playtest:g.playtestActive,startWithEverything:true});g.raceTravelSession=null;g.transitionTo('playing',{forceCleanup:true});g.startSpawnPause();return true;
      }
      if(d.type==='menu'){await g.openMenuDestination({...value,...d});this.clear();return true;}
      return false;
    }catch(error){this.parked=previousParked;if(!hadOrigin)this.origin=null;if(committed)g.transitionTo(from,{forceCleanup:true});if(from==='shooter-player'&&p.sim)p.sim.paused=true;if(committed&&from==='menu-player')g.menuPlayer?.enterScreen?.();throw error;}
    finally{this.busy=false;}
  }
  returnToShip(){
    const parked=this.parked;if(!parked)return false;const g=this.game,p=g.shooterPlayer;
    p.failedTravel=null;p.sim=parked.sim;p.checkpoint=parked.checkpoint;p.preflight=parked.preflight;p.sim.paused=false;p.pauseSelection=0;p.suppressFlightButtons=true;p.playControls.reset();this.parked=null;g.raceTravelSession=null;g.transitionTo('shooter-player',{forceCleanup:true});return true;
  }
  returnToOrigin(){
    const g=this.game,origin=this.origin;if(!origin)return false;
    g.shooterPlayer.shooterAudio.stop();g.shooterPlayer.playControls.reset();
    if(origin.world){g.applyWorldData(origin.world);g.resetRun({playtest:origin.playtest});g.restoreRaceTravelPlayerState(origin.player,{restorePosition:true});g.snapCameraToPlayer();}
    g.raceTravelSession=origin.race;g.playtestActive=origin.playtest;g.gameMode=origin.gameMode;g.storyData=origin.storyData;g.simulationActive=origin.simulationActive;
    const state=origin.state==='pause'?'playing':origin.state;
    g.transitionTo(state,{forceCleanup:true});if(state==='menu-player'&&g.menuPlayer.flow===origin.menuFlow)g.menuPlayer.enterScreen();
    this.clear();return true;
  }
  clear(){this.origin=null;this.parked=null;this.equipment.clear();this.parameters={};}
}
