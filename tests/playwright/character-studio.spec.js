import {test,expect} from '@playwright/test';
test.setTimeout(240000);
test('Character Designer opens from Graphics with mobile controls and preserved wardrobe',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/index.html?hideFullscreenForTesting=1');
 await page.waitForFunction(()=>window.__gameReady&&window.__game.state!=='loading');
 expect(await page.evaluate(()=>window.__game.title.folderOrders.graphics.includes('character-studio'))).toBe(true);
 await page.evaluate(()=>window.__game.enterCharacterStudio());const f=page.frameLocator('#character-studio-frame');
 await expect(f.locator('#host-actions')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>document.querySelector('#character-studio-frame')?.contentWindow.designer?.ready),{timeout:180000}).toBe(true);
 await page.evaluate(()=>document.querySelector('#character-studio-frame').contentWindow.designer.select('cait'));
 for(const name of ['Menu','Undo','Redo','Play'])await expect(f.locator('#host-actions').getByRole('button',{name,exact:true})).toBeVisible();
 await f.locator('#host-hotbar').getByRole('button',{name:'Clothes'}).click();await expect(f.locator('#outfit')).toBeVisible();
 await f.locator('#outfit').selectOption('casual');await f.locator('#motion').selectOption('walk');
 await f.locator('#host-play').click();await expect(f.locator('#paused')).not.toBeChecked();await expect(f.locator('#neutral')).not.toBeChecked();
 await f.locator('#host-inspector-close').click();await f.locator('#host-menu').click();await expect(f.locator('#host-sheet')).toBeVisible();
 await expect(f.getByRole('button',{name:'Apply Pixel Editor texture',exact:true})).toBeVisible();
 await f.getByRole('button',{name:'Exit to Graphics',exact:true}).click();await expect(page.locator('#character-studio-frame')).toHaveCount(0);
});
test('bundled Cait passes through production importer, animated normals and model renderer',async({page})=>{
 await page.goto('/tools/character/import.html');await page.waitForFunction(()=>window.ready);
 const result=await page.evaluate(()=>verify());expect(result.triangles).toBe(130133);expect(result.clips.map(c=>c.name)).toEqual(['idle','walk','wave','tpose']);expect(result.clips.find(c=>c.name==='walk').posesDiffer).toBe(true);
 expect(await page.evaluate(()=>modelRenderer.root.children.some(m=>m.userData.authoredNormals?.length))).toBe(true);
 for(const clip of ['idle','walk','wave','tpose'])expect(await page.evaluate(c=>draw(c,.6),clip)).toBe(true);
});
test('lossless imported texture can be expanded for pixel painting',async({page})=>{
 await page.goto('/tools/character/import.html');
 const result=await page.evaluate(async()=>{
  const {encodeTexture,editableTexture}=await import('/src/model3d/EncodedTexture.js');
  const bytes=new Uint8Array(64*64*4);for(let i=0;i<bytes.length;i+=4)bytes.set([37,89,121,255],i);
  const encoded=encodeTexture(64,64,bytes);let decoded;
  for(let i=0;i<100&&!decoded;i++){decoded=editableTexture(encoded);if(!decoded)await new Promise(r=>setTimeout(r,20));}
  return {encoded:encoded.png.startsWith('data:image/png;base64,'),pixel:decoded?.pixels[0],size:decoded?.pixels.length};
 });expect(result).toEqual({encoded:true,pixel:'#255979ff',size:4096});
});
