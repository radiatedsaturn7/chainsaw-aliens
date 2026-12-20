import {test,expect} from '@playwright/test';
test.setTimeout(240000);
test('self portrait starts without loading other presets, animates and saves locally',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 const failures=[],presets=[];page.on('pageerror',e=>failures.push(e.message));page.on('request',r=>{if(r.url().includes('/presets/'))presets.push(new URL(r.url()).pathname);});
 await page.goto('/src/ui/characterStudio/designer.html?character=self-portrait');
 await page.waitForFunction(()=>window.designer?.ready,{},{timeout:180000});
 expect(failures).toEqual([]);expect(presets).toEqual(['/src/ui/characterStudio/presets/self-portrait.json']);
 await expect(page.locator('#status')).toContainText('163 bones');
 const before=await page.evaluate(()=>designer.character.bones.map(b=>b.quaternion.toArray()));
 await page.locator('#host-play').click();
 await expect.poll(()=>page.evaluate(old=>designer.character.bones.some((b,i)=>b.quaternion.toArray().some((v,k)=>Math.abs(v-old[i][k])>1e-5)),before)).toBe(true);
 await page.locator('#host-play').click();
 await page.evaluate(()=>document.getElementById('save').click());
 await expect(page.locator('#status')).toContainText('Saved');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('character-studio.library.v1')));
 expect(saved).toHaveLength(1);expect(saved[0].id).not.toBe('self-portrait');expect(saved[0].modelURL).toBe('./characters/self-portrait/character.json');
 expect(JSON.stringify(saved).length).toBeLessThan(100000);
});
test('a failed initial JSON request displays an actionable error',async({page})=>{
 await page.route('**/characterStudio/designer-fields.json',route=>route.fulfill({status:503,body:'Unavailable'}));
 await page.goto('/src/ui/characterStudio/designer.html?character=self-portrait');
 await expect(page.locator('#status')).toContainText('HTTP 503');
 await expect(page.locator('#status')).toContainText('local server');
});
test('default editor opens empty without character downloads and can select a character',async({page})=>{
 await page.setViewportSize({width:390,height:844});const assetRequests=[];
 page.on('request',r=>{if(/\/presets\/|\/benchmark\/candidate.json|\/characters\/.*character.json/.test(r.url()))assetRequests.push(r.url());});
 await page.goto('/src/ui/characterStudio/designer.html');await page.waitForFunction(()=>window.designer?.ready);
 expect(await page.evaluate(()=>!!designer.character)).toBe(false);expect(assetRequests).toEqual([]);
 await expect(page.locator('#status')).toContainText('No character selected');await expect(page.locator('#host-play')).toBeDisabled();
 for(const id of ['host-menu','host-undo','host-redo','host-play'])await expect(page.locator('#'+id)).toBeVisible();
 await page.locator('#host-hotbar').getByRole('button',{name:'Character',exact:true}).click();
 await page.locator('#characters').selectOption('self-portrait');await page.waitForFunction(()=>window.designer?.character?.bones.length===163);
 await expect(page.locator('#host-play')).toBeEnabled();expect(assetRequests.filter(u=>u.includes('/presets/'))).toHaveLength(1);
});

for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
 test(`File Open Rob enables editing and previews every animation at ${viewport.width}px`,async({page})=>{
  await page.setViewportSize(viewport);
  await page.goto('/index.html?hideFullscreenForTesting=1');
  await page.waitForFunction(()=>window.__gameReady&&window.__game.state!=='loading');
  await page.evaluate(()=>window.__game.enterCharacterStudio());
  const editor=page.frameLocator('#character-studio-frame');
  await expect.poll(()=>page.evaluate(()=>document.querySelector('#character-studio-frame')?.contentWindow.designer?.ready)).toBe(true);
  await editor.locator(viewport.width<691?'#host-menu':'#host-file').click();
  await editor.locator('#host-sheet').getByRole('button',{name:'Open',exact:true}).click();
  await page.locator('.project-browser-row[data-name="Rob"]').getByRole('button',{name:'Open',exact:true}).click();
  await expect(editor.locator('#status')).toContainText('Rob · independent draft',{timeout:180000});
  await editor.locator('#host-hotbar').getByRole('button',{name:'Clothes',exact:true}).click();
  for(const id of ['motion','outfit','paused','name'])await expect(editor.locator('#'+id)).toBeEnabled();
  const clips=await editor.locator('#motion option').evaluateAll(options=>options.map(o=>o.value));
  expect(clips).toHaveLength(14);
  const bones=()=>page.evaluate(()=>document.querySelector('#character-studio-frame').contentWindow.designer.character.bones.flatMap(b=>[...b.quaternion.toArray(),...b.position.toArray()]));
  for(const clip of clips){
   await editor.locator('#motion').selectOption(clip);
   await expect(editor.locator('#neutral')).not.toBeChecked();
   await expect(editor.locator('#paused')).not.toBeChecked();
   await expect(editor.locator('#host-play')).toHaveText('Pause');
   if(clip!=='tpose'){
    const before=await bones();
    await expect.poll(async()=>{const after=await bones();return after.some((v,i)=>Math.abs(v-before[i])>1e-5);}).toBe(true);
   }
  }
  if(viewport.width<691)await editor.locator('#host-inspector-close').click();
  await editor.locator('#host-play').click();
  const paused=await bones();await page.waitForTimeout(300);expect(await bones()).toEqual(paused);
  await expect(editor.locator('#host-play')).toHaveText('Play');
  await editor.locator('#host-play').click();
  await expect.poll(async()=>{const after=await bones();return after.some((v,i)=>Math.abs(v-paused[i])>1e-5);}).toBe(true);
  // Opening/restoring a definition must release all controls, including history restores.
  await editor.locator('#host-hotbar').getByRole('button',{name:'Character',exact:true}).click();
  await editor.locator('#name').fill('Rob preview draft');await editor.locator('#name').press('Tab');
  await expect(editor.locator('#host-undo')).toBeEnabled();
  if(viewport.width<691)await editor.locator('#host-inspector-close').click();
  await editor.locator('#host-undo').click();
  await expect(editor.locator('#name')).toHaveValue('Rob',{timeout:180000});
  await expect(editor.locator('#motion')).toBeEnabled();
  await editor.locator('#host-redo').click();
  await expect(editor.locator('#name')).toHaveValue('Rob preview draft',{timeout:180000});
  await expect(editor.locator('#motion')).toBeEnabled();
 });
}
