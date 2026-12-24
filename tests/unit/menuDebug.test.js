import test from 'node:test';
import assert from 'node:assert/strict';
import {installMenuDebug,menuDebugRows,runMenuDebug,refreshMenuDebug} from '../../src/menus/MenuDebug.js';
import {createMenuDocument,normalizeMenuDocument} from '../../src/menus/MenuDocument.js';
import MenuPlayer from '../../src/menus/MenuPlayer.js';
import {MenuFlow} from '../../src/menus/MenuFlow.js';

test('Options gains Debug without overlapping Cheat Codes; installing twice is safe',()=>{
 const doc=createMenuDocument();installMenuDebug(doc);installMenuDebug(doc);
 const screen=normalizeMenuDocument(doc).screens.find(s=>s.id==='settings');
 const cheat=screen.elements.find(e=>e.id==='cheats'),debug=screen.elements.find(e=>e.id==='menu-debug');
 assert.equal(screen.elements.filter(e=>e.id==='menu-debug').length,1);
 assert(cheat.x+cheat.w<debug.x);assert(debug.x+debug.w<=.95);assert.equal(debug.action.type,'menu-debug');
});
test('opening Debug is inert; Record uses selected mode; Back preserves recording',async()=>{
 const player=Object.create(MenuPlayer.prototype);player.screenFocus=new Map();let starts=0;
 player.startPerformanceCapture=async options=>{starts++;assert.equal(options.detailed,true);player.performanceCapture={active:true,detailed:true,frames:[]};};
 player.stopPerformanceCapture=()=>{player.performanceCapture.active=false;};
 player.flow=new MenuFlow(createMenuDocument(),{menuDebug:target=>runMenuDebug(player,target)});
 player.flow.goTo('settings');
 await player.flow.run({type:'menu-debug',target:'open'});
 assert.equal(starts,0);assert.equal(player.flow.screenId,'menu-debug');
 await player.flow.run({type:'menu-debug',target:'record'});assert.equal(starts,1);
 assert.equal(menuDebugRows(player).find(e=>e.id==='menu-perf-record').disabled,true);
 await player.flow.run({type:'back'});assert.equal(player.flow.screenId,'settings');assert.equal(player.performanceCapture.active,true);
 await player.flow.run({type:'menu-debug',target:'open'});
 player.performanceCapture.active=false;player.performanceCapture.uploadState='saved';refreshMenuDebug(player);
 assert.match(player.flow.screen.elements.find(e=>e.id==='menu-perf-status').label,/saved/);
 assert.equal(player.flow.screen.elements.find(e=>e.id==='menu-perf-stop').disabled,true);
});
test('failed upload offers retry and protects the unsaved report',async()=>{
 let uploaded=0;const player={performanceCapture:{active:false,frames:[{}],uploadState:'failed'},uploadPerformanceCapture:async()=>uploaded++};
 const rows=menuDebugRows(player);assert(rows.find(e=>e.id==='menu-perf-record').disabled);
 assert.equal(rows.find(e=>e.id==='menu-perf-upload').disabled,false);
 await runMenuDebug(player,'upload');assert.equal(uploaded,1);
});
