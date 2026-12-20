import {test,expect} from '@playwright/test';
for(const viewport of [{width:1280,height:800},{width:390,height:844}])test(`surface tools inspect, tag, export and preserve layers at ${viewport.width}`,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize(viewport);await page.goto('/tests/fixtures/surface-authoring.html');await page.waitForFunction(()=>window.ready);await page.getByRole('button',{name:'Open surface tools'}).click();
 await page.getByRole('button',{name:'Inspect UVs',exact:true}).click();await expect(page.getByText(/12 triangles ·/)).toBeVisible();
 await page.getByLabel('Face tag (e.g. boot_hardware)').fill('boot_hardware');await page.getByRole('button',{name:'Tag entire material',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>Object.values(editor.model.surfaceAuthoring?.scopes?.model.annotations||{}).length)).toBe(12);
 await page.getByRole('button',{name:'Generate Paint Kit',exact:true}).click();await expect.poll(()=>page.evaluate(()=>downloads.length)).toBe(1);
 const files=await page.evaluate(async()=>{const zip=await JSZip.loadAsync(new Uint8Array(downloads[0].buffer));return Object.keys(zip.files);});expect(files).toContain('masks/tag-boot_hardware.svg');expect(files).toContain('island-reference.svg');
 await page.getByText('Surface layers & placed details',{exact:true}).click();await page.getByLabel('Paint resolution',{exact:true}).selectOption('512');await page.getByLabel('Height detail',{exact:true}).selectOption('weave');await page.getByRole('button',{name:'Save layer settings',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>editor.model.surfaceAuthoring.scopes.model.recipes[editor.model.materials[0].id].kind)).toBe('weave');
 await page.getByRole('button',{name:'Apply generated maps',exact:true}).click();await expect.poll(()=>page.evaluate(()=>!!editor.model.materials[0].surfaceMaps?.normalMap)).toBe(true);
 const original=await page.evaluate(()=>editor.model.materials[0].texture.png);
 await page.getByRole('button',{name:'Apply generated maps',exact:true}).click();await expect(page.getByRole('button',{name:'Apply generated maps',exact:true})).toBeEnabled();expect(await page.evaluate(()=>editor.model.materials[0].texture.png)).toBe(original);
 const bounds=await page.getByRole('dialog').boundingBox();expect(bounds.x).toBeGreaterThanOrEqual(0);expect(bounds.x+bounds.width).toBeLessThanOrEqual(viewport.width);
 await page.getByRole('button',{name:'Close',exact:true}).click();await page.evaluate(()=>editor.handleMenuAction('undo'));expect(await page.evaluate(()=>editor.model.materials[0].surfaceMaps)).toBeUndefined();expect(errors).toEqual([]);
});
test('character surface picking addresses detached authoring parts and keeps marks as pigment',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:390,height:844});await page.goto('/tests/fixtures/character-surface-tools.html');await page.waitForFunction(()=>window.ready);
 await page.getByRole('button',{name:'Pick triangle on model',exact:true}).click();await page.locator('#stage canvas').click({position:{x:195,y:130}});await expect(page.locator('#status')).toContainText('test-skin');
 await page.getByText('Surface layers & placed details',{exact:true}).click();await page.getByRole('button',{name:'Place marks on model',exact:true}).click();await page.locator('#stage canvas').click({position:{x:195,y:130}});
 const mark=await page.evaluate(()=>api.surfaceAuthoring.scopes['fixture:closeup'].recipes.skin.stamps[0]);expect(mark.kind).toBe('pigment');expect(mark.anchor.weights.reduce((a,b)=>a+b,0)).toBeCloseTo(1);expect(errors).toEqual([]);
});
