import {readFile,writeFile} from 'node:fs/promises';
import {clusteredGuides as old} from '../../artifacts/hair-curvature/baseline/hair-clusters.js';
import {clusteredGuides as current} from '../../src/ui/characterStudio/hair-clusters.js';
import {outerLayerGuides} from '../../src/ui/characterStudio/hair-outer-layer.js';
const preset=JSON.parse(await readFile('artifacts/hair-curvature/baseline/preset.json')),before=structuredClone(preset),hair=preset.hairstyle,c=hair.clusters,scale=((1+c.overlap)/c.count)**2;
for(const g of hair.guides){if(g.width<c.minWidth||['detail','flyaway'].includes(g.layer))continue;g.thickness=Math.min(g.thickness??.0001,.00012)/scale;g.widthProfile=[Math.min(g.widthProfile?.[0]??.5,.5),g.widthProfile?.[1]??1,g.widthProfile?.[2]??.65,Math.min(g.widthProfile?.[3]??.1,.1)];g.taper=Math.max(g.taper??.45,.45);}
const a=old([...before.hairstyle.guides,...outerLayerGuides(before.hairstyle)],c),b=current([...hair.guides,...outerLayerGuides(hair)],c),round=x=>JSON.stringify(x,(_,v)=>typeof v==='number'?Math.round(v*1e12)/1e12:v);
if(round(a)!==round(b))throw Error('Legacy fixture differs from the old expanded guides');
await writeFile('artifacts/hair-curvature/candidates/legacy-equivalent.json',JSON.stringify(preset,null,2)+'\n');
await writeFile('artifacts/hair-curvature/legacy-fixture-check.json',JSON.stringify({expandedGuides:a.length,matchingAtPrecisionMeters:1e-12,scope:'Expanded guide definitions; renders use the same unchanged sheet builder. Explicit values reproduce the former hidden cluster clamps for comparison only.'},null,2));
console.log('Legacy expanded guide definitions match:',a.length);
