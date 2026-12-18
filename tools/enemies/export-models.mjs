import fs from 'node:fs/promises';
import {builtinEnemyModel} from '../../src/characters/EnemyModels.js';
import {archiveModel,decodeModelAsset} from '../../src/model3d/ModelArchive.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
const dir=new URL('../../assets/enemies/',import.meta.url);await fs.mkdir(dir,{recursive:true});
for(const id of ['husk','husk-fast','couchrobot','head','head-dead']){
 const model=builtinEnemyModel('rtg-enemy-'+id),archive=await archiveModel(model);
 validateModelDocument(await decodeModelAsset(archive));
 await fs.writeFile(new URL(id+'.model.json',dir),JSON.stringify(archive));
 console.log(id,archive.summary);
}
