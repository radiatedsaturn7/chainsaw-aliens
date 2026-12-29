import {readFile,writeFile} from 'node:fs/promises';
const out='artifacts/cait-outer-eye-makeup';const c=JSON.parse(await readFile(out+'/before.json'));
c.textureRegistration.face.push(...[{"name": "outer smoky makeup upper atlas eye", "from": [0.555, 0.395], "to": [0.555, 0.414], "radius": [0.033, 0.046]}, {"name": "outer smoky makeup lower atlas eye", "from": [0.555, 0.611], "to": [0.555, 0.592], "radius": [0.033, 0.046]}]);
c.name='Cait — outer-eye texture fitting, protected cheeks';
await writeFile(out+'/candidate.json',JSON.stringify(c,null,2));
