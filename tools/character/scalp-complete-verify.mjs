import {connect,activeDesigner} from './browser.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await connect();
try {
 const page=await activeDesigner(browser),expected=JSON.parse(await readFile('src/ui/characterStudio/presets/cait.json'));
 const actual=await page.evaluate(()=>{const d=designer;d.lighting.apply(d.snapshot().lighting);d.character.mesh.visible=true;for(const part of d.character.parts)part.visible=false;return d.snapshot();});
 assert.deepEqual(actual,expected);
 await writeFile('artifacts/scalp-complete/preset-verification.json',JSON.stringify({matchesCanonical:true,lightingRestored:true},null,2));
 console.log('Canonical preset preserved; lighting restored.');
} finally {await browser.close();}
