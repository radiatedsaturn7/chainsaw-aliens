import {creaturePlayerHurtbox} from '../../src/creatures/CreatureContacts.js';
import test from 'node:test';import assert from 'node:assert/strict';
import CreatureEntity from '../../src/creatures/CreatureEntity.js';
import {beginCreatureRestraint,tickCreatureRestraint,releaseCreatureRestraint} from '../../src/creatures/CreatureRestraint.js';
import {applyCreatureHit} from '../../src/creatures/CreatureCombat.js';
const player=()=>({x:60,y:0,width:22,height:34,dead:false});
const input=(...held)=>({isDown:k=>held.includes(k)});
test('one grab at a time; no grab after appendage failure or during cooldown',()=>{
 const a=new CreatureEntity('caretaker',0,0),b=new CreatureEntity('compactor',0,0),p=player();
 assert(beginCreatureRestraint(a,p,'restrain'));assert(!beginCreatureRestraint(b,p,'collect'));assert.equal(p.creatureRestraint.owner,a);
 releaseCreatureRestraint(p);assert(!beginCreatureRestraint(a,p,'restrain'));a.grabCooldown=0;a.creatureState.components['restraint-arm'].failed=true;assert(!beginCreatureRestraint(a,p,'restrain'));
});
test('restraint release cancels only the owning attack cues and preserves damage tails',()=>{
 const owner=new CreatureEntity('compactor',0,0),p=player(),stopped=[];
 owner.context={stopCreatureAttackCues:id=>stopped.push(id)};
 assert(beginCreatureRestraint(owner,p,'collect'));
 owner.creatureState.events=[{type:'sound',cue:'collect-execution'},{type:'sound',cue:'collect-anticipation'},{type:'sound',cue:'component-failed'},{type:'component-failed',componentId:'collector'}];
 assert(releaseCreatureRestraint(p,'pulled-free'));assert.equal(releaseCreatureRestraint(p),false);
 assert.deepEqual(stopped,['creature:'+owner.id]);
 assert.deepEqual(owner.creatureState.events,[{type:'sound',cue:'component-failed'},{type:'component-failed',componentId:'collector'}]);
});
test('ordinary away movement frees the player with no new action or mandatory attack sequence',()=>{
 const a=new CreatureEntity('caretaker',0,0),p=player();beginCreatureRestraint(a,p,'restrain');
 for(let i=0;i<9;i++)tickCreatureRestraint(p,.1,input('right'),{playerPositionClear:()=>false});
 assert.equal(p.creatureRestraint,null);assert.equal(p.creatureMoveScale,1);assert.equal(p.creatureEscapeReason,'pulled-free');assert.equal(a.creatureState.phase,'recovery');
});
test('a hold times out and cannot become a permanent animation lock',()=>{
 const a=new CreatureEntity('conduit',0,0),p=player();beginCreatureRestraint(a,p,'constrict');
 for(let i=0;i<23;i++)tickCreatureRestraint(p,.1,input());assert.equal(p.creatureRestraint,null);assert(a.grabCooldown>0);
});
test('destroying the grabbing component releases immediately on the live damage path',()=>{
 const a=new CreatureEntity('caretaker',0,0),p=player();beginCreatureRestraint(a,p,'restrain');
 const r=a.componentRects().find(r=>r.component==='restraint-arm');a.canReceiveContact(r,p);a.damage(100);
 assert.equal(a.creatureState.components['restraint-arm'].failed,true);assert.equal(p.creatureRestraint,null);
});
test('owner removal or defeat releases a hold without leaving movement slowed',()=>{
 for(const cause of ['removed','dead']){const a=new CreatureEntity('compactor',0,0),p=player();beginCreatureRestraint(a,p,'collect');if(cause==='dead')a.dead=true;tickCreatureRestraint(p,.02,input(),{ownerPresent:cause!=='removed'});assert.equal(p.creatureRestraint,null);assert.equal(p.creatureMoveScale,1);}
});
test('Caretaker dragging stops at solid geometry instead of teleporting the player',()=>{
 const a=new CreatureEntity('caretaker',0,0),p=player();a.facing=1;a.context={creaturePositionClear:()=>true};beginCreatureRestraint(a,p,'drag');
 tickCreatureRestraint(p,.1,input(),{playerPositionClear:()=>false});assert.equal(a.x,0);assert.equal(p.x,60);
 tickCreatureRestraint(p,.1,input(),{playerPositionClear:()=>true});assert(Math.abs(a.x+1.8)<1e-8);assert(Math.abs(p.x-58.2)<1e-8);
});
test('a missed physical grab cannot restrain a distant player',()=>{
 const a=new CreatureEntity('caretaker',0,0),p={...player(),x:500,rect:{x:490,y:-17,w:22,h:34},takeDamage:()=>{throw Error('missed grab damaged player');}};
 a.creatureState.phase='active';a.creatureState.attack='restrain';a.window={attack:'restrain',damage:1,remaining:.3,range:75};a.update(.01,p);assert(!p.creatureRestraint);
});
test('screen failure prevents Scroller tracking and turning toward a distant player',()=>{
 const a=new CreatureEntity('scroller',0,0),p={x:-200,y:0};a.facing=1;applyCreatureHit(a.creatureState,{weapon:'chainsaw',componentId:'screen',power:100});
 a.creatureState.phase='idle';a.update(.1,p,{canSeePlayer:()=>true});assert.equal(a.x,0);assert.equal(a.facing,1);assert.equal(a.creatureState.attack,null);
});
test('Display wakes at close approach and remains dormant at a distance',()=>{
 const a=new CreatureEntity('display',0,0);a.update(.1,{x:200,y:0},{canSeePlayer:()=>true});assert.equal(a.creatureState.phase,'dormant');a.update(.1,{x:50,y:0});assert.equal(a.creatureState.phase,'activation');
});

test('creature contact covers the visible torso without expanding platform collision or weapon reach',()=>{
 const p={x:100,y:650,width:22,rect:{x:89,y:633,w:22,h:34}},before={...p.rect};
 const box=creaturePlayerHurtbox(p,{x:40,y:582,w:120,h:85});assert(box.y<610);assert.equal(box.y+box.h,667);assert.equal(box.w,27.5);assert.deepEqual(p.rect,before);assert.deepEqual(creaturePlayerHurtbox(p),before);
});

test('early restraint release fades from its current pose weight without snapping to full brace',()=>{
 const owner={creatureState:{},dead:false},player={creatureRestraint:{owner},creatureBraceWeight:.25};
 releaseCreatureRestraint(player);assert.equal(player.creatureReleaseRemaining,.045);
 tickCreatureRestraint(player,.009);assert(Math.abs(player.creatureBraceWeight-.2)<1e-8);
 tickCreatureRestraint(player,.1);assert.equal(player.creatureBraceWeight,0);
});

test('drag animation velocity reflects actual movement and clears on blocked motion or release',()=>{
 const owner={creatureId:'caretaker',x:0,y:0,height:80,facing:1,context:{creaturePositionClear:()=>true},creatureState:{components:{'restraint-arm':{failed:false}}}},player={x:40,y:0,height:40};
 beginCreatureRestraint(owner,player,'drag');tickCreatureRestraint(player,.1,{}, {playerPositionClear:()=>true});assert.equal(player.creatureDragVelocity,-18);
 tickCreatureRestraint(player,.1,{}, {playerPositionClear:()=>false});assert.equal(player.creatureDragVelocity,0);
 tickCreatureRestraint(player,.1,{}, {playerPositionClear:()=>true});releaseCreatureRestraint(player);assert.equal(player.creatureDragVelocity,0);
});

test('Scroller grab requires hand contact and anchors to the contacting digit rather than its screen',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js'),{creatureComponentRects}=await import('../../src/creatures/CreatureContacts.js');
 for(const target of ['hand','shoulder']){
  const e=new Creature('scroller',100,100);e.facing=1;e.creatureState.phase='active';e.creatureState.attack='grab';e.creatureState.phaseTime=.2;e.attackClock=.95;e.window={attack:'grab',range:65,damage:1,remaining:.2,hit:false};
  const m=e.inspectionModel,names=new Map(m.joints.map(j=>[j.id,j.name]));assert(m.attackCollision.grab.every(s=>/Hand|Finger|Thumb/.test(names.get(s.joint))));
  const boxes=creatureComponentRects(m,e.getModelSceneVisual(),target==='hand'?m.attackCollision.grab:m.collision.shapes.filter(s=>names.get(s.joint)==='armL'));
  const r=boxes[0],rect={x:r.x+r.w*.5,y:r.y+(target==='hand'?.5:.9)*r.h,w:.01,h:.01};
  const p={x:rect.x,y:rect.y,width:22,height:34,rect,takeDamage(){}};e.update(0,p,{canSeePlayer:()=>true,playerCreatureHurtbox:()=>rect});
  if(target==='hand'){
   assert(p.creatureRestraint);assert(/Hand|Finger|Thumb/.test(names.get(p.creatureRestraint.contactJoint)));
   e.contactComponents=e.componentRects().filter(r=>r.component==='screen');e.damage(100,'chainsaw');assert.equal(p.creatureRestraint,null);
  }else assert(!p.creatureRestraint,'an upper arm cannot initiate the hand grab');
 }
});
