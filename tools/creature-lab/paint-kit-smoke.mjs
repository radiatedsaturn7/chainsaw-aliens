import fs from 'node:fs';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:1100,deviceScaleFactor:1,mobile:false});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const links=await page.evaluate(()=>{const select=document.querySelector('#creature');return [...select.options].map(o=>{select.value=o.value;select.dispatchEvent(new Event('change'));return {id:o.value,url:document.querySelector('#paintKit').href};});});assert.equal(links.length,15);
 for(const link of links){assert(link.url.endsWith('/'+link.id+'-lod0.zip'));const response=await fetch(link.url,{method:'HEAD'});assert(response.ok);}
 const archive=execFileSync('python',['-c','import json,zipfile\nfrom pathlib import Path\nresult=[]\nfor p in Path("assets/creatures/paint-kits").glob("*.zip"):\n with zipfile.ZipFile(p) as z:\n  assert z.testzip() is None\n  m=json.loads(z.read("manifest.json"));result.append({"id":p.stem,"islands":len(m["islands"]),"files":len(z.namelist())})\nprint(json.dumps(result))'],{encoding:'utf8'});
 const svg=execFileSync('python',['-c','import zipfile\nwith zipfile.ZipFile("assets/creatures/paint-kits/caretaker-lod0.zip") as z: print(z.read("island-reference.svg").decode())'],{encoding:'utf8'});
 await page.call('Page.navigate',{url:'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')});await new Promise(r=>setTimeout(r,250));const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('artifacts/creature-lab/caretaker-uv-islands.png',Buffer.from(capture.data,'base64'));
 const report={links:links.length,archives:JSON.parse(archive),note:'Development paint-kit export only; no baked texture or final UV quality acceptance.'};fs.writeFileSync('artifacts/creature-lab/paint-kit-smoke.json',JSON.stringify(report,null,2));console.log(JSON.stringify({links:links.length,archives:report.archives.length}));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
