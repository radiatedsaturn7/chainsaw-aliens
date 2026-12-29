import * as T from '../vendorBridge/three.js';
import {sampleAnimation} from '../model3d/ModelRig.js';

// Familiar servo behavior instead of a single smooth turn: prepare, snap,
// settle around a fixed bearing, sample the other side, then park. Values are
// *additive* radians over the existing alternate idle, not replacement keys.
const scan = [
  [0, 0, 0], [.15, .018, -.065], [.29, -.11, .27],
  [.36, -.07, .17], [.51, -.065, .19], [.63, .01, -.19],
  [.72, -.015, -.135], [.82, -.018, -.14], [1, 0, 0],
];
const smooth = t => t*t*t*(10+t*(-15+6*t));
function readScan(t) {
  const i = scan.findIndex(k => k[0] > t);
  if (i < 1) return [0, 0];
  const a = scan[i-1], b = scan[i], u = smooth((t-a[0])/(b[0]-a[0]));
  return [a[1]+(b[1]-a[1])*u, a[2]+(b[2]-a[2])*u];
}

export function watcherScanVisual(entity, visual) {
  // Only the rendered sensor head moves; the authored motion, component
  // proxies, attachment pads and attack/detection state remain authoritative.
  if (entity.creatureId !== 'watcher' || visual?.model.clip !== 'alternate-idle' ||
      entity.creatureState.posture !== 'ceiling' || !(visual.time > 0 && visual.time < 2)) return visual;
  const model = entity.inspectionModel;
  const optics = model.joints.find(j => j.name === 'optics');
  if (!optics) return visual;
  const pose = visual.pose || sampleAnimation(model, visual.model.clip, visual.time);
  const base = pose[optics.id] || optics;
  const [pitch, yaw] = readScan(visual.time/2);
  const extra = new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, 0));
  const rotation = new T.Quaternion().fromArray(base.rotation).multiply(extra).toArray();
  return {...visual, pose:{...pose, [optics.id]:{...base, rotation}}};
}
