import {readFile,writeFile} from 'node:fs/promises';
import {validateTextureRegistration} from '../../src/ui/characterStudio/texture-registration.js';
const out='artifacts/cait-lower-liner-gap',c=JSON.parse(await readFile('artifacts/cait-outer-eye-makeup/candidate.json'));
await writeFile(out+'/before.json',JSON.stringify(c,null,2));
c.textureRegistration.face.push({kind:'pigment',name:'image-right lower eyeliner gap',center:[.566,.432],radius:[.015,.017],color:'#36251f',opacity:.96});
validateTextureRegistration(c.textureRegistration.face);c.name='Cait — continuous lower outer eyeliner';await writeFile(out+'/candidate.json',JSON.stringify(c,null,2));
