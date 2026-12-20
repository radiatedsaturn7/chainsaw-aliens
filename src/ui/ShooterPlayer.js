import ShooterEditor from './ShooterEditor.js';
import {CutscenePlayer} from './CutsceneEditor.js';
import {ShooterSimulation} from '../shooter/ShooterSimulation.js';
import {captureFlightEquipment,restoreFlightEquipment} from '../shooter/TravelDestination.js';

// Runtime owns its document and simulation; editor documents are never replaced.
export default class ShooterPlayer extends ShooterEditor {
  constructor(game){super(game);this.cinematic=new CutscenePlayer(game);this.checkpoint=null;}
  get loadoutReturnHint(){return 'R/B: Leave journey';}
  getLoadoutRows(){return super.getLoadoutRows().map(row=>row.id==='return'?{...row,label:'Leave Journey'}:row);}
  launchPlaytest(index=0){super.launchPlaytest(index);this.checkpoint=captureFlightEquipment(this.sim);}
  stopPlaytest(){if(this.game.journey?.busy)return;this.game.journey?.returnToOrigin();}
  cancel(){if(this.cinematic.active)return;if(this.sim?.status==='playing'){this.sim.paused=!this.sim.paused;this.shooterAudio.stop();}else this.stopPlaytest();}
  getPauseRows(){
    const result=this.sim.status!=='playing';return [
      ...(!result&&this.failedTravel?[{id:'retry-travel',label:'Retry Travel',onClick:()=>this.travel(this.failedTravel)}]:[]),
      ...(result?[{id:'continue',label:this.game.journey.busy?'Traveling…':'Continue',disabled:this.game.journey.busy,onClick:()=>this.travel(this.sim.status==='won'?this.sim.level.finishBehavior:this.sim.level.failureBehavior)}]:[{id:'resume',label:'Resume',onClick:()=>{this.sim.paused=false;}}]),
      {id:'retry',label:'Retry',disabled:this.game.journey.busy,onClick:()=>{if(this.game.journey.busy)return;const s=this.sim;this.failedTravel=null;this.shooterAudio.stop();this.sim=new ShooterSimulation(s.level,s.assets);restoreFlightEquipment(this.sim,this.checkpoint);this.playControls.reset();this.pauseSelection=0;}},
      {id:'return',label:'Leave Journey',disabled:this.game.journey.busy,onClick:()=>this.stopPlaytest()}
    ];
  }
  travel(destination){if(this.game.journey.busy)return;void this.game.journey.go(destination).then(()=>{this.failedTravel=null;}).catch(error=>{this.failedTravel=destination;this.game.showSystemToast?.(error.message);});}
  update(input,dt){
    if(this.cinematic.active){this.syncPlaytestControls();this.cinematic.handleInput(input,dt,{skipHeld:this.playControls.read(input).shoot});this.cinematic.update(dt);this.game.updateActiveMusicPlayers?.(dt);return;}
    if(this.game.journey.busy)return;
    if(this.sim?.pendingTravel){const destination=this.sim.pendingTravel;this.sim.pendingTravel=null;this.travel(destination);return;}
    super.update(input,dt);
  }
  handlePointerDown(point){if(this.cinematic.active){this.syncPlaytestControls();this.shooterAudio.unlock();this.playControls.pointerDown(point);return;}if(this.game.journey.busy)return;super.handlePointerDown(point);}
  handlePointerMove(point){if(this.cinematic.active){this.playControls.pointerMove(point);return;}super.handlePointerMove(point);}
  handlePointerUp(point){if(this.cinematic.active){this.playControls.pointerUp(point);return;}super.handlePointerUp(point);}
  draw(ctx,w,h){if(this.cinematic.active){this.buttons=[];const layout=this.syncPlaytestControls(w,h),screen=layout?.screen||{x:0,y:0,w,h};ctx.save();ctx.translate(screen.x,screen.y);this.cinematic.draw(ctx,screen.w,screen.h);ctx.restore();if(layout)this.playControls.draw(ctx);return;}super.draw(ctx,w,h);}
}
