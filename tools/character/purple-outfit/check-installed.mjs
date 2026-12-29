import fs from 'node:fs';
import {connect,wait,shot} from '../../../artifacts/caits-castle-lod-fix/cdp.mjs';
const c=await connect();
try{
 await c.cmd('Page.enable');await c.cmd('Emulation.setDeviceMetricsOverride',{width:900,height:900,deviceScaleFactor:1,mobile:false});
 await c.cmd('Page.navigate',{url:'http://127.0.0.1:8080/?v=purple-outfit-1'});
 await wait(c,"!!document.getElementById('start')&&!document.getElementById('start').disabled");
 await c.ev("(()=>{const select=document.getElementById('outfitSelect');select.value='purple';select.dispatchEvent(new Event('change',{bubbles:true}));})()");
 const result=await c.ev("({selected:document.getElementById('outfitSelect').value,saved:localStorage.getItem('cait-outfit'),ready:!document.getElementById('start').disabled,loading:document.getElementById('loading').textContent})");
 if(result.selected!=='purple'||result.saved!=='purple'||!result.ready||result.loading)throw Error(JSON.stringify(result));
 await new Promise(r=>setTimeout(r,2000));await shot(c,'artifacts/purple-outfit/installed-game.png');
 fs.writeFileSync('artifacts/purple-outfit/live-check.json',JSON.stringify(result,null,2));console.log(result);
}finally{await c.close();}
