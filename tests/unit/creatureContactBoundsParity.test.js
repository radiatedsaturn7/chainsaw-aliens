import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleAnimation} from '../../src/model3d/ModelRig.js';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {creatureComponentRects,creatureSocketPoint} from '../../src/creatures/CreatureContacts.js';
import {corners} from '../helpers/creatureContactCorners.js';

for(const id of Object.keys(CREATURE_CATALOG))test(id+': collision bounds match corner transforms across attacks, facing and nonuniform scale',()=>{
 const model=creatureInspectionModel(id);
 const clips=model.animations.filter(c=>['idle','locomotion','defeat'].includes(c.id)||c.id.startsWith('attack-'));
 for(const clip of clips)for(const facing of [-1,1])for(const fraction of [0,.43,.91]){
  const visual={x:-123,y:87,w:170,h:230,facing,time:clip.duration*fraction,model:{clip:clip.id,rotation:[.14,-.27,.08],scale:[1.2,.8,-1.1],position:[.3,-.1,.2]}};
  // Explicit poses cover procedural overlays as well as clip sampling.
  if(fraction===.43)visual.pose=sampleAnimation(model,clip.id,visual.time);
  const actual=creatureComponentRects(model,visual),expected=corners(model,visual,model.collision.shapes);
  assert.equal(actual.length,expected.length);
  for(let i=0;i<actual.length;i++)for(const key of ['x','y','w','h'])assert(Math.abs(actual[i][key]-expected[i][key])<1e-8,`${id}/${clip.id}/${facing}/${fraction}/${key}`);
 }
 const socket=Object.values(model.interactionSockets||{})[0];
 if(socket){const visual={x:10,y:20,w:80,h:150,facing:-1,model:{clip:'idle'},time:.3},expected=corners(model,visual,[{joint:socket.joint,center:socket.position,size:[0,0,0]}])[0],point=creatureSocketPoint(model,visual,socket);assert(Math.abs(point.x-expected.x)<1e-8);assert(Math.abs(point.y-expected.y)<1e-8);}
});
