import test from 'node:test';import assert from 'node:assert/strict';
import * as Legacy from '../../src/vendorBridge/three.js';
import * as Current from '../../src/ui/characterStudio/vendor/three.module.js';
import {characterEnvironmentIntensity} from '../../src/ui/characterStudio/environment-intensity.js';
test('legacy environment intensity preserves authored factors across repeated tuning and preset changes',()=>{
 const scene=new Legacy.Scene(),m=new Legacy.MeshPhysicalMaterial({envMapIntensity:.7}),c=characterEnvironmentIntensity(scene);c.set(.22);c.register({material:m});assert.equal(m.envMapIntensity,.7*.22);c.register({material:m});assert.equal(m.envMapIntensity,.7*.22);c.set(.12);assert.equal(m.envMapIntensity,.7*.12);c.dispose();assert.equal(m.envMapIntensity,.7);assert.equal('environmentIntensity' in scene,false);
 const d=characterEnvironmentIntensity(scene);d.register({material:m});m.dispose();d.set(.1);assert.equal(m.envMapIntensity,.7);d.dispose();
});
test('current renderer retains native scene intensity without double scaling materials',()=>{
 const scene=new Current.Scene(),m=new Current.MeshPhysicalMaterial({envMapIntensity:.7}),c=characterEnvironmentIntensity(scene);c.set(.22);c.register({material:m});assert.equal(scene.environmentIntensity,.22);assert.equal(m.envMapIntensity,.7);
});
