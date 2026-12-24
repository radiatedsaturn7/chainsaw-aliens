// A geometry-only fit check. Compare each end to physical dimensions and
// compare body shape to independently traced photos, never to paint pixels.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';

const root=new URL('../../',import.meta.url);
export const referenceProfiles=JSON.parse(readFileSync(new URL('studio-profile-references.json',import.meta.url)));
const skins=new Set(['hood','frontFenders','frontBumper','doors','trunk','rearFenders','rearBumper','roof','pillars','glass','spoiler']);
const bodyPaint=new Set(['paint','stripePaint','roofPaint','glass','fascia-front','fascia-rear','lower-clad','bonnet-stripes']);
const median=ns=>{const a=[...ns].sort((a,b)=>a-b),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i]+a[i-1])*.5;};
const sideEdges=(body)=>{
 const vertices=new Map(body.vertices.map(v=>[v.id,v.position]));
 const edges=[];
 let front=-Infinity,rear=Infinity;
 for(const f of body.faces){
  if(!skins.has(f.component)||!bodyPaint.has(f.material.replace(/^studio-mat-/,'')??''))continue;
  const poly=f.vertices.map(v=>vertices.get(v));
  for(let i=0;i<poly.length;i++){
   const [,y,z]=poly[i],[,q,k]=poly[(i+1)%poly.length];
   edges.push([y,z,q,k]);front=Math.max(front,z);rear=Math.min(rear,z);
  }
 }
 if(!edges.length||!Number.isFinite(front+rear))throw Error('No closed body skin available for profile check');
 return {edges,front,rear};
};
export function measureSideProfile(body,heightsMm,{rearTireRadiusMm}={}){
 const {edges,front,rear}=sideEdges(body);
 const hub=end=>{
  const pair=['L','R'].map(side=>body.joints.find(j=>j.name==='WheelMount_'+end+side)?.position);
  if(!pair.every(p=>p?.length===3&&p.every(Number.isFinite)))throw Error('Profile check requires all four stock axle mounts');
  return pair[0].map((v,i)=>(v+pair[1][i])/2);
 };
 const frontHub=hub('F')[2],[,rearY,rearHub]=hub('R');
 const ground=Number.isFinite(rearTireRadiusMm)?rearY-rearTireRadiusMm/1000:0;
 if(frontHub<=rearHub)throw Error('Profile check expects the canonical +Z forward frame');
 const samples={};
 for(const h of heightsMm){
  const y=ground+h/1000;
  let aft=Infinity,fore=-Infinity;
  for(const [a,p,b,q] of edges){
   if(y<Math.min(a,b)||y>Math.max(a,b))continue;
   const t=a===b?p:p+(q-p)*(y-a)/(b-a);
   aft=Math.min(aft,t);fore=Math.max(fore,t);
  }
  samples[h]=Number.isFinite(aft+fore)?{rearAftMm:Math.round((rearHub-aft)*1000),rearSetbackMm:Math.round((aft-rear)*1000)}:null;
 }
 return {frontMm:Math.round((front-frontHub)*1000),rearMm:Math.round((rearHub-rear)*1000),samples};
}
export function shapeFingerprint(body){
 // Positions/topology only: rendering, surface normals and shaders do not
 // invalidate signed-off orthographic evidence. Quantize to 0.01 mm.
 const shape=body.vertices.map(v=>v.position.map(x=>Math.round(x*1e5)));
 return createHash('sha256').update(JSON.stringify([shape,body.faces.map(f=>[f.component,f.vertices])])).digest('hex');
}
export function checkCardinalReview(body,reference){
 const fingerprint=shapeFingerprint(body),r=reference.cardinalReview;
 const pending=[],failed=[];
 const distinct=new Set();
 for(const id of ['front','side','rear']){
  const v=r?.views?.[id],count=id==='side'?3:2;
  const ids=v?.references??[];
  if(v?.verdict==='fail')failed.push(id);
  else if(v?.verdict!=='pass'||ids.length<count||new Set(ids).size!==ids.length||!v.notes?.trim())pending.push(id);
  for(const evidence of ids){
   if(distinct.has(evidence))throw Error('Do not reuse a photograph as a different cardinal view: '+evidence);
   distinct.add(evidence);
  }
 }
 if(fingerprint!==r?.fingerprint)pending.push('fresh shape evidence');
 return {status:failed.length?'fail':pending.length?'unreviewed':'pass',fingerprint,failed,pending};
}
export function checkSideProfile(body,reference){
 const {stationsMm,photos,physical,photoToleranceMm,maxShoulderStepMm,lowerTailCheck}=reference;
 if(photos.length<3||new Set(photos.map(p=>p.id)).size!==photos.length)throw Error('Use at least three distinct side views for this measured fit');
 const stepHeights=reference.shoulderHeightsMm;
 const profile=measureSideProfile(body,[...new Set([...stationsMm,...stepHeights,lowerTailCheck.heightMm])],physical);
 const failures=[],stations=[];
 for(const [key,expected] of [['frontMm',physical.frontOverhangMm],['rearMm',physical.rearOverhangMm]]){
  if(Math.abs(profile[key]-expected)>physical.toleranceMm)failures.push({check:key,expected,measured:profile[key],toleranceMm:physical.toleranceMm});
 }
 for(const h of stationsMm){
  const values=photos.map(p=>p.setbackMm[h]);
  if(!values.every(Number.isFinite))throw Error('Missing independent silhouette trace at '+h+' mm');
  const expected=median(values),actual=profile.samples[h]?.rearSetbackMm??null;
  // Use the median, not an average of different views or a single hero frame.
  // Photo tolerance acknowledges perspective, trace and landmark error.
  if(actual===null||Math.abs(actual-expected)>photoToleranceMm)failures.push({check:'rear-outline',heightMm:h,expected,measured:actual,toleranceMm:photoToleranceMm});
  stations.push({heightMm:h,photoMedianSetbackMm:expected,modelSetbackMm:actual});
 }
 const stepValues=stepHeights.map(h=>profile.samples[h]?.rearSetbackMm);
 const shoulderStepMm=stepValues.every(Number.isFinite)?Math.max(...stepValues.slice(1).map((n,i)=>Math.abs(n-stepValues[i]))):null;
 if(shoulderStepMm===null||shoulderStepMm>maxShoulderStepMm)failures.push({check:'rear-shoulder-ledge',limitMm:maxShoulderStepMm,measured:shoulderStepMm});
 const lower=profile.samples[lowerTailCheck.heightMm]?.rearAftMm??null;
 if(lower===null||lower>lowerTailCheck.maxAftMm)failures.push({check:'lower-tail-bulk',heightMm:lowerTailCheck.heightMm,limitMm:lowerTailCheck.maxAftMm,measured:lower});
 return {status:failures.length?'fail':'pass',view:'side',...profile,stations,shoulderStepMm,failures};
}

const main=()=>{
 const [study,draft]=process.argv.slice(2);
 if(!study||!Object.hasOwn(referenceProfiles,study))throw Error('Usage: node tools/vehicle-validation/studio-profile-fit.mjs <registered-study> [draft-genome.json]\nMissing reference is UNREVIEWED, not a pass.');
 const source=draft?resolve(draft):new URL('src/ui/vehicleStudio/examples/'+study+'.json',root);
 const genome=loadVehicle(readFileSync(source,'utf8')),bundle=exportVehicle(genome,{quality:'drive'});
 const body=Object.values(bundle.models)[0],reference=referenceProfiles[study];
 const report=checkSideProfile(body,reference);
 const cardinal=checkCardinalReview(body,reference);
 console.log(JSON.stringify({report,cardinal},null,2));
 if(report.status!=='pass'||cardinal.status!=='pass')process.exitCode=1;
};
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main();
