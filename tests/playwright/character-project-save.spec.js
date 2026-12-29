import {test,expect} from '@playwright/test';
test('character project Save and Save As share the existing portrait workspace',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 // Isolate the host commands from the expensive anatomical mesh build.
 await page.route('**/designer-entry.js',route=>route.fulfill({contentType:'text/javascript',body:`window.designer={ready:true,character:{},snapshot:()=>({id:'test',name:'Test'}),exportEngineGLB:async()=>new ArrayBuffer(0),togglePlayback(){},pan(){},zoomBy(){}};window.calls=[];window.characterHost={publish:async(...args)=>{window.calls.push(args.slice(2));return 'Linked Test';},exit(){}};`}));
 await page.goto('/src/ui/characterStudio/designer.html');
 for(const id of ['host-pan','host-menu','host-undo','host-redo','host-play','host-hotbar','host-zoom'])await expect(page.locator('#'+id)).toBeVisible();
 await page.locator('#host-menu').click();await page.getByRole('button',{name:'Save to project',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.calls.length)).toBe(1);
 await page.locator('#host-menu').click();await page.getByRole('button',{name:'Save As',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.calls.length)).toBe(2);
 await page.locator('#save').dispatchEvent('click');
 await expect.poll(()=>page.evaluate(()=>window.calls)).toEqual([[false,false],[false,true],[false,false]]);
 await expect(page.locator('#status')).toContainText('linked actors now use this version');
});
