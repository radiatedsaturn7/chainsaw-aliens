import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),p=await dialoguePage(target.id);
try{
 await p.call('Page.enable');await p.call('Page.bringToFront');await p.call('Network.enable');await p.call('Network.setCacheDisabled',{cacheDisabled:true});await p.call('Emulation.setDeviceMetricsOverride',{width:1100,height:850,deviceScaleFactor:1,mobile:false});
 await p.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/creature-lab/play.html?encounter=single'});
 let ready=false;for(let i=0;i<240;i++){ready=await p.evaluate(()=>document.querySelector('#measurePerformance')?.disabled===false);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 await p.evaluate(()=>{const make=URL.createObjectURL;URL.createObjectURL=function(blob){if(blob.type==='application/json')blob.text().then(s=>window.__performanceExport=JSON.parse(s));return make.call(this,blob);};const click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(!this.download.startsWith('creature-performance-'))return click.call(this);};document.querySelector('#measurePerformance').click();});
 let done=false;for(let i=0;i<120;i++){done=await p.evaluate(()=>document.querySelector('#exportPerformance').disabled===false);if(done)break;await new Promise(r=>setTimeout(r,250));}assert(done,'Capture did not finish');
 await p.evaluate(()=>document.querySelector('#exportPerformance').click());let report;for(let i=0;i<50;i++){report=await p.evaluate(()=>window.__performanceExport);if(report)break;await new Promise(r=>setTimeout(r,100));}
 assert(report);assert.equal(report.reason,'completed');assert(report.summary.frames>10);assert(report.summary.measuredMs>10000);assert(report.summary.updateCpuMs.p95>=0);assert(report.summary.drawSubmissionCpuMs.p95>=0);assert.equal(report.metadata.encounter,'single');
 fs.writeFileSync('artifacts/creature-lab/live-performance-local-browser.json',JSON.stringify(report,null,2));
 await p.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
 const layout=await p.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,status:document.querySelector('#performanceStatus').textContent}));assert(layout.width<=layout.viewport);
 await p.evaluate(()=>document.querySelector('#performanceStatus').scrollIntoView({block:'center'}));const image=await p.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('artifacts/creature-lab/live-performance-portrait.png',Buffer.from(image.data,'base64'));
 console.log(JSON.stringify({reason:report.reason,summary:report.summary,layout,scope:'Live local browser integration only; not physical mobile or GPU acceptance.'}));
}finally{p.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
