import assert from 'node:assert/strict';
import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'if(window.top!==window)window.requestAnimationFrame=()=>0;'});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/creature-lab/play.html?animationLab=1'});
 let ready=false;for(let i=0;i<300;i++){ready=await page.evaluate(()=>!!document.getElementById('visit')&&!document.getElementById('visit').disabled);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,await page.evaluate(()=>document.getElementById('status')?.textContent));
 const result=await page.evaluate(()=>{
  const game=document.getElementById('gameFrame').contentWindow.__game,bay=document.getElementById('bay');
  return game.world.data.combatTest.rooms.slice(1).map(room=>{bay.value='room:'+room.id;document.getElementById('visit').click();return {id:room.id,x:game.player.x,expected:room.visitX,companion:game.friendlyCompanion?.x};});
 });assert.equal(result.length,4);for(const room of result){assert.equal(room.x,room.expected);assert.equal(room.companion,room.x-60);}console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
