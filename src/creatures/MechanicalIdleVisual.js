import * as T from '../vendorBridge/three.js';
import {sampleAnimation} from '../model3d/ModelRig.js';

// Two recognizable mechanical masses rather than a universal wobble:
// the excavator's heavy bucket eases down and takes up hydraulic slack while
// the compact crusher jaw makes a small, quicker backlash tick.
const profiles = {
  excavator:{joint:'bucket', keys:[[0,0],[.22,.025],[.51,-.145],[.63,-.126],[.74,-.138],[1,0]]},
  compactor:{joint:'jaw', keys:[[0,0],[.27,0],[.39,-.12],[.47,.03],[.53,-.028],[.64,0],[1,0]]},
};
export function mechanicalIdleVisual(entity, visual) {
  const profile = profiles[entity.creatureId];
  if (!profile || visual?.model?.clip !== 'alternate-idle' || !(visual.time > 0 && visual.time < 2)) return visual;
  const model = entity.inspectionModel;
  const joint = model.joints.find(j => j.name === profile.joint);
  if (!joint) return visual;
  const time = visual.time/2, i = profile.keys.findIndex(k => k[0] > time);
  const [a,x] = profile.keys[i-1], [b,y] = profile.keys[i];
  const t = (time-a)/(b-a), w=t*t*t*(10+t*(-15+6*t)), angle=x+(y-x)*w;
  if (angle === 0) return visual;
  const pose = visual.pose || sampleAnimation(model,visual.model.clip,visual.time);
  const base = pose[joint.id] || joint;
  const pitch = new T.Quaternion().setFromEuler(new T.Euler(angle,0,0));
  const rotation = new T.Quaternion().fromArray(base.rotation).multiply(pitch).toArray();
  // The game collision path still uses the authored model visual, not this
  // post-selection render pose. The service-tool bones have no supports.
  return {...visual, pose:{...pose,[joint.id]:{...base,rotation}}};
}
