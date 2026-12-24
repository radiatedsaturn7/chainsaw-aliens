import {connect,activeDesigner} from './browser.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b),actual=await p.evaluate(()=>designer.snapshot()),expected=JSON.parse(await readFile('artifacts/hair-curvature/final/preset.json'));
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const same=JSON.stringify(canonical(actual))===JSON.stringify(canonical(expected));
await writeFile('artifacts/hair-curvature/final/live-snapshot-check.json',JSON.stringify({same},null,2));
await b.close();if(!same)throw Error('Live snapshot differs from accepted preset');console.log('Live snapshot matches accepted preset');
