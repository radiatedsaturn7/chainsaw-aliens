import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.bringToFront');await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),level=createCreatureLabLevel();delete level.creatureLab;level.enemies=[];
  g.enterEditor();g.applyWorldData(level);delete g.world.data.creatureProgressScope;
  const editor=g.editor,items=editor.getPanelConfig('npcs').items.filter(i=>i.enemy?.id.startsWith('creature:'));
  const placed=[];for(let i=0;i<items.length;i++){items[i].onClick();editor.setEnemy(10+i*3,18,editor.enemyType.id);placed.push(g.world.enemyAt(10+i*3,18).type);}
  const exported=JSON.parse(JSON.stringify(g.buildWorldData()));g.applyWorldData(exported);
  const restored=g.buildWorldData();
  const actors=placed.map((type,i)=>g.spawnEnemyByType(type,(10+i*3+.5)*32,18.5*32));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  editor.setPanelTab('npcs');g.draw();
  return {choices:items.map(i=>({id:i.enemy.id,label:i.enemy.label})),placed,scope:restored.creatureProgressScope,noLab:!restored.creatureLab,restored:restored.enemies.map(e=>e.type),actors:actors.map(e=>({id:e.creatureId,type:e.type,respawn:e.respawnOnRoomEntry}))};
 });
 assert.equal(result.choices.length,15);assert.equal(new Set(result.placed).size,15);assert.deepEqual(result.restored,result.placed);assert(result.noLab);assert(result.scope.startsWith('creatures-'));assert(result.actors.every(e=>e.type==='creature:'+e.id&&e.respawn===false));
 fs.writeFileSync('artifacts/creature-lab/authored-editor.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
