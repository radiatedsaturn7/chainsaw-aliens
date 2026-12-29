import fs from 'node:fs';

const path = 'artifacts/purple-outfit/purple.glb';
const source = fs.readFileSync(path);
const jsonLength = source.readUInt32LE(12);
const gltf = JSON.parse(source.subarray(20, 20 + jsonLength));
const binaryStart = 28 + ((jsonLength + 3) & ~3);
const binaryLength = source.readUInt32LE(20 + ((jsonLength + 3) & ~3));
const binary = source.subarray(binaryStart, binaryStart + binaryLength);
let binarySize = binary.length;
const appended = [];
const componentTypes = { 5121: [1, 'getUint8'], 5123: [2, 'getUint16'], 5125: [4, 'getUint32'], 5126: [4, 'getFloat32'] };
const typeSizes = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

function readAccessor(id) {
  const accessor = gltf.accessors[id];
  const view = gltf.bufferViews[accessor.bufferView];
  const [bytes, getter] = componentTypes[accessor.componentType];
  const components = typeSizes[accessor.type];
  const stride = view.byteStride || bytes * components;
  const start = (view.byteOffset || 0) + (accessor.byteOffset || 0);
  const data = new DataView(binary.buffer, binary.byteOffset, binary.byteLength);
  return Array.from({ length: accessor.count * components }, (_, index) =>
    data[getter](start + Math.floor(index / components) * stride + (index % components) * bytes, true));
}

function appendAccessor(values, components) {
  const data = Buffer.alloc(values.length * 4);
  for (let i = 0; i < values.length; i++) data.writeFloatLE(values[i], i * 4);
  const padding = (-binarySize) & 3;
  if (padding) { appended.push(Buffer.alloc(padding)); binarySize += padding; }
  const bufferView = gltf.bufferViews.length;
  gltf.bufferViews.push({ buffer: 0, byteOffset: binarySize, byteLength: data.length });
  appended.push(data);
  binarySize += data.length;
  const accessor = gltf.accessors.length;
  gltf.accessors.push({ bufferView, componentType: 5126, count: values.length / components, type: components === 1 ? 'SCALAR' : `VEC${components}` });
  return accessor;
}

const targetCount = 8;
const restTarget = targetCount;
const candidates = new Set(['Hair_guided_cards', 'Purple_lace_drape_-1', 'Purple_lace_drape_1']);
let deformedVertexCount = 0;
for (const mesh of gltf.meshes) {
  for (const primitive of mesh.primitives) {
    const name = gltf.materials[primitive.material]?.name;
    if (!candidates.has(name)) continue;
    const positions = readAccessor(primitive.attributes.POSITION);
    const count = positions.length / 3;
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < count; i++) { minY = Math.min(minY, positions[i * 3 + 1]); maxY = Math.max(maxY, positions[i * 3 + 1]); }
    const height = Math.max(.01, maxY - minY);
    const hair = name.startsWith('Hair_');
    primitive.targets = [];
    for (let frame = 0; frame < targetCount; frame++) {
      const phase = frame / targetCount * Math.PI * 2;
      const deltas = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2];
        // Hair roots are at the top: keep them anchored and put the sway at
        // the lower loose ends. Garment hems use the same top-to-bottom ramp.
        const t = (maxY - y) / height;
        const ramp = Math.max(0, Math.min(1, (t - .08) / .72));
        const weight = ramp * ramp * (3 - 2 * ramp);
        const amplitude = hair ? .006 : .012;
        const wave = Math.sin(phase + x * 7 + z * 4 + y * 2.5);
        deltas[i * 3] = amplitude * weight * wave;
        deltas[i * 3 + 2] = amplitude * weight * Math.cos(phase + x * 4 + y * 3) * .28;
      }
      primitive.targets.push({ POSITION: appendAccessor(deltas, 3) });
    }
    const rest = new Float32Array(count * 3);
    if (!hair) for (let i = 0; i < count; i++) {
      const y = positions[i * 3 + 1], t = Math.max(0, Math.min(1, (maxY - y) / height));
      const weight = t * t * (3 - 2 * t);
      rest[i * 3 + 1] = -.004 * weight;
    }
    primitive.targets.push({ POSITION: appendAccessor(rest, 3) });
    deformedVertexCount += count;
  }
}
if (!deformedVertexCount) throw new Error('No Purple drape or hair-card primitives matched the bake list.');

// glTF requires equal target counts across a mesh's primitives. Share zero
// delta accessors by vertex count on the parts that stay rigid.
const zeroAccessors = new Map();
for (const primitive of gltf.meshes[4].primitives) {
  if (primitive.targets) continue;
  const count = gltf.accessors[primitive.attributes.POSITION].count;
  let zero = zeroAccessors.get(count);
  if (zero === undefined) { zero = appendAccessor(new Float32Array(count * 3), 3); zeroAccessors.set(count, zero); }
  primitive.targets = Array.from({ length: targetCount + 1 }, () => ({ POSITION: zero }));
}

// GLTF weights are animated on the mesh node. Other primitives keep matching
// zero targets so every primitive on the skinned mesh remains well-formed.
const motionWeights = [];
for (let frame = 0; frame <= targetCount; frame++) {
  for (let i = 0; i <= targetCount; i++) motionWeights.push(i === frame % targetCount ? 1 : 0);
}
const motionTimes = Array.from({ length: targetCount + 1 }, (_, i) => i * .16);
const motionTimeAccessor = appendAccessor(motionTimes, 1);
const motionWeightAccessor = appendAccessor(motionWeights, 1);
const restTimeAccessor = appendAccessor([0, 1], 1);
const restWeights = Array(targetCount + 1).fill(0); restWeights[restTarget] = 1;
const restWeightAccessor = appendAccessor([...restWeights, ...restWeights], 1);
const animations = [{
  name: 'secondary-motion-purple',
  samplers: [{ input: motionTimeAccessor, output: motionWeightAccessor, interpolation: 'LINEAR' }],
  channels: [{ sampler: 0, target: { node: 181, path: 'weights' } }],
}, {
  name: 'secondary-rest-purple',
  samplers: [{ input: restTimeAccessor, output: restWeightAccessor, interpolation: 'LINEAR' }],
  channels: [{ sampler: 0, target: { node: 181, path: 'weights' } }],
}];
gltf.animations.push(...animations);
gltf.meshes[4].weights = Array(targetCount + 1).fill(0);
gltf.buffers[0].byteLength = binarySize;

const json = Buffer.from(JSON.stringify(gltf));
const paddedJsonLength = (json.length + 3) & ~3;
const paddedBinaryLength = (binarySize + 3) & ~3;
const output = Buffer.alloc(28 + paddedJsonLength + paddedBinaryLength);
output.writeUInt32LE(0x46546c67, 0); output.writeUInt32LE(2, 4); output.writeUInt32LE(output.length, 8);
output.writeUInt32LE(paddedJsonLength, 12); output.writeUInt32LE(0x4e4f534a, 16); output.fill(0x20, 20, 20 + paddedJsonLength); json.copy(output, 20);
const binaryHeader = 20 + paddedJsonLength;
output.writeUInt32LE(paddedBinaryLength, binaryHeader); output.writeUInt32LE(0x004e4942, binaryHeader + 4);
binary.copy(output, binaryHeader + 8);
let cursor = binary.length;
for (const chunk of appended) { chunk.copy(output, binaryHeader + 8 + cursor); cursor += chunk.length; }
fs.writeFileSync(path, output);
console.log(JSON.stringify({ animations: animations.map(a => a.name), targetCount: targetCount + 1, deformedVertexCount, addedBytes: output.length - source.length, parts: [...candidates] }));
