import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {creatureComponentRects} from '../../src/creatures/CreatureContacts.js';
import {corners} from '../../tests/helpers/creatureContactCorners.js';
const results=[],requested=process.argv.slice(2);
if(requested.some(id=>!CREATURE_CATALOG[id]))throw Error('Unknown creature');
for(const id of requested.length?requested:Object.keys(CREATURE_CATALOG)){
 const model=creatureInspectionModel(id),visual={x:10,y:20,w:160,h:230,facing:1,time:.43,model:{clip:'locomotion'}};
 for(let i=0;i<30;i++){corners(model,visual,model.collision.shapes);creatureComponentRects(model,visual);}
 const measure=fn=>{const start=performance.now();for(let i=0;i<200;i++){visual.time=i/60;fn(model,visual,model.collision.shapes);}return performance.now()-start;};
 const old=[],current=[];for(let pass=0;pass<7;pass++){if(pass%2){current.push(measure(creatureComponentRects));old.push(measure(corners));}else{old.push(measure(corners));current.push(measure(creatureComponentRects));}}
 old.sort((a,b)=>a-b);current.sort((a,b)=>a-b);results.push({id,components:model.collision.shapes.length,cornerMedianMs:old[3],affineMedianMs:current[3],speedup:old[3]/current[3]});
}
const report={scope:'Local Node CPU microbenchmark: median of seven batches of 200 animated queries, alternating order after warmup. Not whole-game or target-device performance.',results};
fs.writeFileSync('artifacts/creature-lab/contact-bounds-benchmark'+(requested.length?'-'+requested.join('-'):'')+'.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
