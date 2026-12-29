import {readFile,writeFile} from 'node:fs/promises';
import {validateTextureRegistration} from '../../src/ui/characterStudio/texture-registration.js';
const out='artifacts/cait-eye-balance',c=JSON.parse(await readFile('artifacts/cait-lower-liner-gap/candidate.json'));
await writeFile(out+'/before.json',JSON.stringify(c,null,2));
// The lower atlas eye is the left eye in the rendered image. Move only that
// outer makeup target farther inward, sampling the same original artwork.
c.textureRegistration.face.find(r=>r.name==='outer smoky makeup lower atlas eye').to[1]=.588;
const gap=c.textureRegistration.face.find(r=>r.kind==='pigment'&&r.name==='image-right lower eyeliner gap');gap.radius=[.016,.0185];
c.name='Cait — balanced outer makeup and continuous lower liner';validateTextureRegistration(c.textureRegistration.face);
await writeFile(out+'/candidate.json',JSON.stringify(c,null,2));
