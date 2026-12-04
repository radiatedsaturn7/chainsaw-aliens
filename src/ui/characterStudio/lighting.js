import {characterEnvironmentIntensity} from './environment-intensity.js';
// Shared photometric intent; accepts the host's Three instance to avoid duplicate engines.
export const lightingPresets = Object.freeze({
 portrait:{label:'Warm frontal portrait',sky:'#e6edfa',ground:'#39343b',fill:.65,key:'#ffe1b9',intensity:2.4,position:[-1,2.355880937,4],rim:.7,environment:.22,background:'#272d32'},
 neutral:{label:'Neutral studio',sky:'#e6edfa',ground:'#39343b',fill:.8,key:'#fff3e3',intensity:2.4,position:[2.5,4,3],rim:.7,environment:.22,background:'#272d32'},
 daylight:{label:'Fallout-inspired outdoor daylight',sky:'#b5d2ff',ground:'#544536',fill:.38,key:'#fff0cb',intensity:3.8,position:[-3,5,2.5],rim:.12,environment:.17,background:'#52677a'},
 interior:{label:'Fallout-inspired interior',sky:'#8397b2',ground:'#30251d',fill:.18,key:'#ffcf92',intensity:2.7,position:[-2,2.8,2],rim:.5,environment:.12,background:'#262323'},
 overcast:{label:'Overcast daylight',sky:'#d4e3f7',ground:'#565552',fill:.85,key:'#f1f5ff',intensity:1.3,position:[1,5,2],rim:.2,environment:.3,background:'#606b75',radius:5},
 raking:{label:'Raking surface inspection',sky:'#c2cede',ground:'#222222',fill:.12,key:'#ffffff',intensity:3,position:[-4,2,1],rim:0,environment:.08,background:'#202329'},
 unlit:{label:'Unlit material inspection',sky:'#ffffff',ground:'#ffffff',fill:0,key:'#ffffff',intensity:0,position:[2,4,3],rim:0,environment:0,background:'#333333'}
});
export function validateLighting(c={}){
 if(c.preset!==undefined&&!lightingPresets[c.preset])throw Error('Unknown lighting preset');
 for(const [k,min,max] of [['exposure',.25,3],['ambientFill',0,2]])if(c[k]!==undefined&&(!Number.isFinite(c[k])||c[k]<min||c[k]>max))throw Error('Invalid lighting '+k);
 if(c.quality!==undefined&&!['low','high'].includes(c.quality))throw Error('Invalid lighting quality');
 return c;
}
export function createCharacterLighting(T,renderer,scene,{environment=true}={}){
 const environmentIntensity=characterEnvironmentIntensity(scene);
 let environmentTarget=null;if(environment&&!scene.environment){const studio=new T.Scene();studio.background=new T.Color('#24262a');for(const [x,y,z,w,h,power]of [[-3,2,2,2,3,3],[3,2,1,1.2,2.5,2],[0,4,-2,3,2,2]]){const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color('white').multiplyScalar(power),side:T.DoubleSide}));p.position.set(x,y,z);p.lookAt(0,1,0);studio.add(p);}const pm=new T.PMREMGenerator(renderer);environmentTarget=pm.fromScene(studio,.04,.1,20);scene.environment=environmentTarget.texture;pm.dispose();studio.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}
 const group=new T.Group();group.name='Character lighting';scene.add(group);
 const fill=new T.HemisphereLight(),key=new T.DirectionalLight(),rim=new T.DirectionalLight('#c8dcff');group.add(fill,key,key.target,rim);
 key.target.position.set(0,.9,0);rim.position.set(1,3,-3);key.castShadow=true;
 Object.assign(key.shadow.camera,{left:-1.2,right:1.2,top:1.5,bottom:-1.5,near:.1,far:12});
 key.shadow.bias=-.00005;key.shadow.normalBias=.001;key.shadow.camera.updateProjectionMatrix();
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 let config;
 function apply(c={}){validateLighting(c);config={preset:'neutral',exposure:1,ambientFill:1,quality:'high',...c};const p=lightingPresets[config.preset];fill.color.set(p.sky);fill.groundColor.set(p.ground);fill.intensity=p.fill*config.ambientFill;key.color.set(p.key);key.intensity=p.intensity;key.position.set(...p.position);rim.intensity=p.rim;key.shadow.radius=p.radius||2;const size=config.quality==='high'?2048:1024;if(key.shadow.mapSize.x!==size){key.shadow.map?.dispose();key.shadow.map=null;key.shadow.mapSize.set(size,size);}environmentIntensity.set(p.environment);scene.background=new T.Color(p.background);renderer.toneMappingExposure=config.exposure;return {...config};}
 function tuneTextures(mesh){environmentIntensity.register(mesh);const max=Math.min(config?.quality==='low'?4:8,renderer.capabilities.getMaxAnisotropy());for(const m of [].concat(mesh.material||[]))for(const k of ['map','normalMap','roughnessMap','metalnessMap','aoMap','bumpMap','alphaMap']){const t=m[k];if(t&&t.anisotropy!==max){t.anisotropy=max;t.needsUpdate=true;}}}
 apply();return {apply,tuneTextures,get config(){return {...config};},dispose(){environmentIntensity.dispose();group.removeFromParent();key.shadow.map?.dispose();environmentTarget?.dispose();}};
}
