import fs from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.connectOverCDP('http://127.0.0.1:9236');const context=await browser.newContext(),page=await context.newPage();
try{
 await page.goto('http://127.0.0.1:8000/assets/enemies/material-atlas.png');
 const textures=await page.evaluate(async()=>{const image=new Image();image.src='/assets/enemies/material-atlas.png';await image.decode();const result={};
 for(const [id,x,y] of [['blue',0,0],['gold',1,0],['cloth',0,1],['skin',1,1]]){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.drawImage(image,x*image.width/2+6,y*image.height/2+6,image.width/2-12,image.height/2-12,0,0,256,256);result[id]={width:256,height:256,png:c.toDataURL('image/png')};}return result;});
 fs.writeFileSync('assets/enemies/material-textures.js','// Generated from material-atlas.png by tools/enemies/bake-materials.mjs.\nexport const ENEMY_TEXTURES='+JSON.stringify(textures)+';\n');
 console.log('Baked four 256px material maps');
}finally{await context.close();await browser.close();}
