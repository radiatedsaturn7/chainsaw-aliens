import test from 'node:test';import assert from 'node:assert/strict';
import {strikeCreatureStructures} from '../../src/creatures/CreatureEnvironment.js';
import {createCreatureLabLevel} from '../../src/creatures/CreatureLabLevel.js';
const make=()=>{const data=createCreatureLabLevel();return {data,width:data.width,height:data.height,tileSize:32,getTile(x,y){return data.tiles[y]?.[x];},setTile(x,y,c){const r=data.tiles[y];data.tiles[y]=r.slice(0,x)+c+r.slice(x+1);}};};
const contact={x:23*32,y:19*32,w:32,h:64};
test('only an authorized creature and committed impact can destroy tagged supports',()=>{
 const w=make();assert.deepEqual(strikeCreatureStructures(w,{creatureId:'loader'},[contact],{attack:'charge'}),[]);
 assert.deepEqual(strikeCreatureStructures(w,{creatureId:'demolisher'},[contact],{attack:'stomp'}),[]);
 assert.deepEqual(strikeCreatureStructures(w,{creatureId:'demolisher'},[{x:0,y:0,w:10,h:10}],{attack:'overhead-impact'}),[]);
 assert.deepEqual(strikeCreatureStructures(w,{creatureId:'demolisher'},[contact],{attack:'overhead-impact'}),['demolisher-support']);
 assert.equal(w.getTile(23,19),'.');assert.equal(w.getTile(23,20),'.');assert.equal(w.getTile(23,21),'#');assert.equal(w.getTile(94,19),'#');
});
test('a single attack window cannot repeatedly damage the same support',()=>{
 const w=make();w.data.creatureLab.structures[0].health=2;const window={attack:'ball-sweep'};
 for(let i=0;i<60;i++)strikeCreatureStructures(w,{creatureId:'demolisher'},[contact],window);
 assert.equal(w.getTile(23,19),'#');assert.equal(w.data.creatureLab.structures[0].health,1);
 strikeCreatureStructures(w,{creatureId:'demolisher'},[contact],{attack:'ball-sweep'});assert.equal(w.getTile(23,19),'.');
});
test('tagged tiles replaced by different terrain are not destroyed; ordinary campaign data is untouched',()=>{
 const w=make();w.setTile(23,19,'M');strikeCreatureStructures(w,{creatureId:'demolisher'},[contact],{attack:'pendulum'});assert.equal(w.getTile(23,19),'M');
 delete w.data.creatureLab;assert.deepEqual(strikeCreatureStructures(w,{creatureId:'demolisher'},[contact],{attack:'pendulum'}),[]);
});

test('Excavator selects only still-authored barriers toward its stimulus',async()=>{
 const {excavatorDigTarget}=await import('../../src/creatures/CreatureEnvironment.js');
 const source={creatureId:'excavator',x:94*32-70,y:20*32,width:120,height:100,creatureState:{components:{'digging-arm':{failed:false}}}};
 const w=make(),ahead={x:source.x+250,y:source.y};
 assert.equal(excavatorDigTarget(w,source,ahead).id,'excavator-barrier');
 assert.equal(excavatorDigTarget(w,source,{x:source.x-200}),null);
 assert.equal(excavatorDigTarget(w,source,null),null);
 source.creatureState.components['digging-arm'].failed=true;assert.equal(excavatorDigTarget(w,source,ahead),null);
 source.creatureState.components['digging-arm'].failed=false;
 w.setTile(94,19,'M');w.setTile(94,20,'M');assert.equal(excavatorDigTarget(w,source,ahead),null);
});
test('Excavator commits a telegraphed dig when a designated wall hides the player',async()=>{
 const {createCreatureState}=await import('../../src/creatures/CreatureCombat.js');
 const {tickCreatureBehavior}=await import('../../src/creatures/CreatureBehavior.js');
 const s=createCreatureState('excavator');s.phase='idle';
 tickCreatureBehavior(s,.01,{visible:false,distance:200,digTarget:{id:'barrier',distance:60,direction:1}});
 assert.equal(s.phase,'anticipation');assert(['arm-sweep','overhead'].includes(s.attack));
 assert(!s.events.some(e=>e.type==='attack-window'));
 const broken=createCreatureState('excavator');broken.phase='idle';broken.components['digging-arm'].failed=true;
 tickCreatureBehavior(broken,.01,{visible:false,distance:200,digTarget:{id:'barrier',distance:60,direction:1}});
 assert.equal(broken.phase,'idle');assert.equal(broken.attack,null);
});

test('Excavator approaches within physical bucket reach before beginning a dig',async()=>{
 const {createCreatureState}=await import('../../src/creatures/CreatureCombat.js');
 const {tickCreatureBehavior}=await import('../../src/creatures/CreatureBehavior.js');
 const s=createCreatureState('excavator');s.phase='idle';
 tickCreatureBehavior(s,.01,{visible:false,distance:250,digTarget:{distance:112,contactRange:92,direction:1}});
 assert.equal(s.phase,'idle');assert(s.events.some(e=>e.type==='move'&&e.direction===1));
 tickCreatureBehavior(s,.01,{visible:false,distance:250,digTarget:{distance:91,contactRange:92,direction:1}});
 assert.equal(s.phase,'anticipation');
});
test('ordinary chainsaw attack noise reaches creature AI without legacy rev input',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');
 const e=new Creature('excavator',100,100);e.creatureState.phase='idle';
 e.update(.01,{x:250,y:100,revving:false},{canSeePlayer:()=>false,chainsawNoiseActive:()=>true,creaturePositionClear:()=>true});
 assert(e.creatureState.noiseMemory>0);assert(e.x>100);
 const quiet=new Creature('excavator',100,100);quiet.creatureState.phase='idle';
 quiet.update(.01,{x:250,y:100,revving:true},{canSeePlayer:()=>false,chainsawNoiseActive:()=>false});
 assert.equal(quiet.x,100);assert.equal(quiet.creatureState.noiseMemory,0);
});

test('designated floors require a lower disturbance and select only a downward strike',async()=>{
 const {excavatorDigTarget}=await import('../../src/creatures/CreatureEnvironment.js');
 const {createCreatureState}=await import('../../src/creatures/CreatureCombat.js');
 const {tickCreatureBehavior}=await import('../../src/creatures/CreatureBehavior.js');
 const w=make(),s=createCreatureState('excavator');s.phase='idle';
 const source={creatureId:'excavator',x:96*32-40,y:21*32-50,width:180,height:100,facing:1,creatureState:s};
 assert.equal(excavatorDigTarget(w,source,{x:99*32,y:source.y}),null);
 const dig=excavatorDigTarget(w,source,{x:99*32,y:26*32});assert.equal(dig.kind,'floor');
 tickCreatureBehavior(s,.01,{visible:false,digTarget:dig,distance:200});assert.equal(s.attack,'overhead');assert.equal(s.phase,'anticipation');
});
test('animated Excavator bucket breaks designated flooring only after anticipation',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');
 const w=make(),e=new Creature('excavator',96*32-40,600);w.data.creatureLab.structures.find(s=>s.id==='excavator-barrier').destroyed=true;e.y=21*32-e.height/2;e.creatureState.attack='overhead';
 const window={attack:'overhead'};e.attackClock=1.2;
 assert.deepEqual(strikeCreatureStructures(w,e,e.componentRects().filter(b=>b.component==='digging-arm'),window),[]);
 e.attackClock=1.4;assert.deepEqual(strikeCreatureStructures(w,e,e.componentRects().filter(b=>b.component==='digging-arm'),window),['excavator-floor']);
 assert.equal(w.getTile(96,21),'.');assert.equal(w.getTile(95,21),'#');assert.equal(w.getTile(96,27),'#');
});
test('Excavator does not attack a player on another floor solely because horizontal distance is small',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');
 const e=new Creature('excavator',100,100);e.creatureState.phase='idle';
 e.update(.01,{x:110,y:400},{canSeePlayer:()=>true,creaturePositionClear:()=>true});
 assert.equal(e.creatureState.phase,'idle');assert.equal(e.creatureState.attack,null);
});

test('breaking the Demolisher suspension cancels terrain contact before the next update',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');
 const e=new Creature('demolisher',100,100);e.creatureState.attack='overhead-impact';e.creatureState.phase='active';e.creatureState.phaseTime=.01;e.attackClock=1.41;e.window={attack:'overhead-impact',remaining:.24,damage:2};
 e.contactComponents=e.componentRects().filter(r=>r.component==='suspension');assert(e.contactComponents.length>0);e.damage(100,'chainsaw');
 let contacts=0;const cues=[];for(let i=0;i<20;i++)e.update(1/60,{x:900,y:100},{canSeePlayer:()=>false,strikeCreatureStructures:()=>contacts++,creatureCue:(_kind,cue)=>cues.push(cue)});
 assert.equal(contacts,0);assert.equal(e.window,null);assert(!cues.includes('overhead-impact-contact'));assert(e.creatureState.components.suspension.failed);
});
