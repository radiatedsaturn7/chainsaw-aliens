import fs from 'node:fs';
import {dialoguePage} from '../character/dialogue-cdp.mjs';
const targets=await(await fetch('http://127.0.0.1:9227/json/list')).json();
const target=targets.find(t=>t.url.includes('/tools/cinematics/preview.html'))||targets.find(t=>t.url==='about:blank');if(!target)throw Error('Create an empty review tab');
const p=await dialoguePage(target.id);await p.call('Page.navigate',{url:'http://localhost:8000/tools/cinematics/preview.html'});
let ready=false;for(let i=0;i<300;i++){if(await p.evaluate(()=>!!window.review)){ready=true;break;}await new Promise(r=>setTimeout(r,500));}if(!ready)throw Error('Scene preview failed to load');
await p.evaluate(()=>{review.paused=true;});fs.mkdirSync('artifacts/cinematics/review',{recursive:true});
for(const setting of await p.evaluate(()=>review.settings)){
 const png=await p.evaluate(setting=>review.renderer.render({...review.direction(setting,1.5),speaker:'cait'},960,540).toDataURL().split(',')[1],setting);
 fs.writeFileSync('artifacts/cinematics/review/'+setting+'.png',Buffer.from(png,'base64'));console.log('Captured',setting);
}
console.log(await p.evaluate(()=>({actors:[...review.renderer.actors].map(([name,a])=>({name,bones:a.bones.size,clips:a.clips.size})),errors:review.renderer.renderer.info.memory})));p.close();
