import {test,expect} from '@playwright/test';
for(const viewport of [{width:1280,height:800},{width:390,height:844}])test(`creature rules lab ${viewport.width}: heat, anchor, reset and diagnostics`,async({page})=>{
 await page.setViewportSize(viewport);const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/tools/creature-lab/index.html');await expect(page.locator('#creature option')).toHaveCount(15);
 await expect(page.locator('.notice')).toContainText('No finished creature models');
 await page.locator('#creature').selectOption('watcher');await page.locator('#component').selectOption('optics');
 await page.getByRole('button',{name:'Flame contact',exact:true}).click();await page.getByRole('button',{name:'Flame contact',exact:true}).click();
 await expect(page.locator('#phase')).toContainText('grounded');await expect(page.locator('#eligibility')).toHaveText('No eligible humanoid finishers.');
 await page.getByRole('button',{name:'Save state',exact:true}).click();await page.locator('#component').selectOption('legs');await page.getByRole('button',{name:'Chainsaw contact',exact:true}).click();
 await page.getByRole('button',{name:'Restore state',exact:true}).click();await expect(page.locator('#components')).toContainText('4.00');
 await page.locator('#creature').selectOption('residual');await page.getByRole('button',{name:'Cut revealed anchor',exact:true}).click();await expect(page.locator('#result')).toContainText('revealed first');
 await page.getByRole('button',{name:'Flame contact',exact:true}).click();for(let i=0;i<3;i++)await page.getByRole('button',{name:'Cut revealed anchor',exact:true}).click();await expect(page.locator('#phase')).toContainText('NEUTRALIZED');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export diagnostics',exact:true}).click();expect((await download).suggestedFilename()).toBe('residual-rules-diagnostic.json');
 await page.getByRole('button',{name:'Reset creature',exact:true}).click();await expect(page.locator('#phase')).not.toContainText('NEUTRALIZED');
 await expect(page.getByRole('button',{name:'Step 1/60 s'})).toBeInViewport();expect(errors).toEqual([]);
});
