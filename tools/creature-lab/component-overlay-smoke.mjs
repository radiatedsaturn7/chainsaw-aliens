import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),p=await dialoguePage(target.id);
try{
 await p.call('Page.enable');await p.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await p.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/creature-lab/index.html'});
 let ready=false;for(let i=0;i<120;i++){if(await p.evaluate(()=>document.querySelector('#creature')?.options.length===15&&document.querySelector('#eligibility')?.textContent)){ready=true;break;}await new Promise(r=>setTimeout(r,250));}assert(ready);
 await p.evaluate(()=>{const select=document.querySelector('#creature');select.value='display';select.dispatchEvent(new Event('change'));document.querySelector('#component').value='joints';document.querySelector('#componentBounds').checked=true;document.querySelector('#mesh').scrollIntoView({block:'center'});});
 const waitStatus=async word=>{for(let i=0;i<120;i++){const status=await p.evaluate(()=>document.querySelector('#componentStatus').textContent);if(status.includes(word))return status;await new Promise(r=>setTimeout(r,100));}throw Error('Overlay did not show '+word);};
 const protectedStatus=await waitStatus('joints: protected');
 await p.evaluate(()=>{document.querySelector('#component').value='exterior';for(let i=0;i<4;i++)document.querySelector('#flame').click();document.querySelector('#component').value='joints';});
 const exposed=await waitStatus('joints: exposed');
 const shot=await p.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('artifacts/creature-lab/component-overlay-portrait.png',Buffer.from(shot.data,'base64'));
 await p.evaluate(()=>{document.querySelector('#component').value='exterior';});const disabled=await waitStatus('exterior: disabled');
 const result=await p.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,status:document.querySelector('#meshStatus').textContent}));
 assert(result.width<=result.viewport);assert(!result.status.includes('Renderer error'));
 await p.evaluate(()=>{const select=document.querySelector('#creature');select.value='residual';select.dispatchEvent(new Event('change'));});
 const intangible=await waitStatus('Intangible form');
 const report={protectedStatus,exposed,disabled,intangible,...result};fs.writeFileSync('artifacts/creature-lab/component-overlay-browser.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{p.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
