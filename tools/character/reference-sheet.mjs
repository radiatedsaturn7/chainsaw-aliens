import {connect,baseURL} from './browser.mjs';
import {readdir,mkdir} from 'node:fs/promises';
const files=(await readdir('src/ui/characterStudio/references')).filter(x=>/\.(png|jpe?g)$/.test(x));
const browser=await connect(),page=await browser.contexts()[0].newPage();
await page.setViewportSize({width:1400,height:1100});
await page.setContent(`<body style="margin:0;background:#25282c;color:white;font:16px sans-serif;display:grid;grid-template-columns:repeat(5,280px)">${files.map(f=>`<figure style="margin:8px"><img style="width:264px;height:460px;object-fit:contain" src="${baseURL}/src/ui/characterStudio/references/${f}"><figcaption>${f}</figcaption></figure>`).join('')}</body>`);
await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
await mkdir('artifacts/render-fidelity',{recursive:true});await page.screenshot({path:'artifacts/render-fidelity/reference-sheet.png',fullPage:true});await page.close();await browser.close();
