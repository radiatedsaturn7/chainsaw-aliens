const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const b=await chromium.connectOverCDP('http://127.0.0.1:9236'),ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),page=await ctx.newPage();
try{
 await page.route('**/designer-entry.js',r=>r.fulfill({contentType:'text/javascript',body:`window.designer={ready:true,character:{},snapshot:()=>({id:'test',name:'Test'}),exportEngineGLB:async()=>new ArrayBuffer(0),togglePlayback(){},pan(){},zoomBy(){}};window.calls=[];window.characterHost={publish:async(...args)=>{window.calls.push(args.slice(2));return 'Linked Test';},exit(){}};`}));
 await page.goto('http://127.0.0.1:8099/src/ui/characterStudio/designer.html');
 await page.locator('#host-menu').click();await page.getByRole('button',{name:'Save to project',exact:true}).click();
 await page.waitForFunction(()=>window.calls.length===1);
 await page.locator('#host-menu').click();await page.getByRole('button',{name:'Save As',exact:true}).click();
 await page.waitForFunction(()=>window.calls.length===2);
 await page.locator('#save').dispatchEvent('click');await page.waitForFunction(()=>window.calls.length===3);
 const calls=await page.evaluate(()=>window.calls);if(JSON.stringify(calls)!=='[[false,false],[false,true],[false,false]]')throw Error(JSON.stringify(calls));
 await page.locator('#host-menu').click();await page.screenshot({path:'artifacts/character-link-save-portrait.png'});
 console.log('Character Save / Save As / workspace Save routes passed',calls);
 await page.goto('http://127.0.0.1:8099/index.html?hideFullscreenForTesting=1');
 await page.waitForFunction(()=>window.__gameReady&&window.__game.state!=='loading',null,{timeout:90000});
 await page.evaluate(()=>{window.__game.enterActorEditor();const e=window.__game.actorEditor;e.setActorDesktopRoot('visuals');e.openDesktopDropdownRootId='visuals';e.mobileDrawer='menu';e.render();});
 const linked=await page.evaluate(()=>{const e=window.__game.actorEditor;return {hasAction:typeof e.assignSavedCharacter==='function',text:document.body.innerText.includes('Link Character')};});console.log('Actor link',linked);if(!linked.hasAction)throw Error('Link action missing');
 await page.screenshot({path:'artifacts/character-link-actor-portrait.png'});
}finally{await ctx.close();await b.close();}
