import {test,expect} from '@playwright/test';
test('Rob and Cait animate visibly, blend joints, swap weapons and follow edited sockets',async({page})=>{
 test.setTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/tests/fixtures/level-scene3d.html');
 const results=await page.evaluate(async()=>{const {checkGameplayCharacters}=await import('/tests/fixtures/gameplay-character-check.js');return checkGameplayCharacters();});
 for(const r of results){expect(r.shared).toBe(true);expect(r.ignitir).toBe('Ignitir Device');expect(r.crouchAngle).toBeGreaterThan(.2);expect(r.changed).toBeGreaterThan(200);expect(r.running).toBeGreaterThan(100);expect(r.muzzleMoved).toBeGreaterThan(.1);expect(r.finite).toBe(true);}expect(errors).toEqual([]);
});
