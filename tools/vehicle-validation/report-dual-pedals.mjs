// Complete corrected-car, two-mode matrix. Never silently drop failed cases.
import {readFileSync,writeFileSync} from 'node:fs';
import {CARS} from './calibrate-digital-pedals.mjs';
import {RACE_SURFACES} from '../../src/racing/raceData.js';
const folder=process.argv[2]||'artifacts/digital-pedals-dual';
const read=stage=>['a','b'].flatMap(part=>JSON.parse(readFileSync(`${folder}/${stage}-${part}.json`)).rows);
const before=read('baseline'),after=read('final');
const key=r=>[r.car,r.surface,r.aids,r.throttleStyle,r.kind,r.grade].join('/');
const expected=[];
for(const car of CARS)for(const {id:surface} of RACE_SURFACES)for(const aids of [false,true])for(const throttleStyle of ['traction','aggressive'])for(const [kind,grade] of [['straight',0],['braking',0],['slalom',0],['slalom',.07],['slalom',-.07]])expected.push(key({car,surface,aids,throttleStyle,kind,grade}));
for(const [stage,rows] of [['baseline',before],['final',after]]){
 const keys=new Set(rows.map(key));
 if(rows.length!==expected.length||keys.size!==expected.length||expected.some(k=>!keys.has(k)))throw Error(`${stage}: incomplete or duplicate matrix (${rows.length}/${expected.length})`);
 for(const r of rows)for(const f of ['seconds','distanceM','spinSeconds','lockSeconds','maxBetaDeg','rmsErrorM'])if(!Number.isFinite(r[f]))throw Error(`${stage}: invalid ${key(r)} ${f}`);
}
const baseline=new Map(before.map(r=>[key(r),r]));
const pairs=after.map(a=>{const b=baseline.get(key(a));const flags=[];
 if(a.quarterSeconds!==b.quarterSeconds)throw Error('Brake-only final unexpectedly changed acceleration: '+key(a));
 if(b.completed&&!a.completed)flags.push('lost completion');
 if(a.maxBetaDeg>Math.max(15,b.maxBetaDeg+5))flags.push('sideslip');
 if(a.rmsErrorM>b.rmsErrorM+.5)flags.push('path error');
 if(b.quarterSeconds&&a.quarterSeconds>b.quarterSeconds*1.03)flags.push('quarter mile >3% slower');
 if(a.kind==='braking'&&b.completed&&a.brakeDistanceM>b.brakeDistanceM*1.05)flags.push('stopping >5% farther');
 return {key:key(a),flags,before:b,after:a};
});
const mean=(rows,f)=>{const nums=rows.map(r=>r[f]).filter(Number.isFinite);return nums.length?nums.reduce((a,b)=>a+b,0)/nums.length:null;};
const grouped=[];
for(const kind of ['straight','braking','slalom'])for(const throttleStyle of ['traction','aggressive'])for(const aids of [false,true]){
 const rows=pairs.filter(p=>p.after.kind===kind&&p.after.throttleStyle===throttleStyle&&p.after.aids===aids);
 const summarize=which=>{const rs=rows.map(r=>r[which]);return {completed:rs.filter(r=>r.completed).length,quarterSeconds:mean(rs,'quarterSeconds'),brakeDistanceM:mean(rs,'brakeDistanceM'),spinSeconds:mean(rs,'spinSeconds'),lockSeconds:mean(rs,'lockSeconds'),rmsErrorM:mean(rs,'rmsErrorM')};};
 grouped.push({kind,throttleStyle,aids,count:rows.length,before:summarize('before'),after:summarize('after')});
}
const summary={expected:expected.length,unchangedBranchReuse:after.filter(r=>r.equivalentControllerReuse?.startsWith('non-ABS')).length,priorEquivalentCandidateRuns:after.filter(r=>r.equivalentControllerReuse&&!r.equivalentControllerReuse.startsWith('non-ABS')).length,completedBefore:before.filter(r=>r.completed).length,completedAfter:after.filter(r=>r.completed).length,grouped,regressions:pairs.filter(p=>p.flags.length).map(p=>({case:p.key,flags:p.flags})),incomplete:pairs.filter(p=>!p.after.completed).map(p=>({case:p.key,wasCompleted:p.before.completed,seconds:p.after.seconds,distanceM:p.after.distanceM,rmsErrorM:p.after.rmsErrorM,maxBetaDeg:p.after.maxBetaDeg}))};
writeFileSync(`${folder}/summary.json`,JSON.stringify(summary,null,2));
writeFileSync(`${folder}/comparison.csv`,['case,completed_before,completed_after,quarter_before,quarter_after,stop_m_before,stop_m_after,spin_s_before,spin_s_after,rms_before,rms_after,flags',...pairs.map(p=>[p.key,p.before.completed,p.after.completed,p.before.quarterSeconds,p.after.quarterSeconds,p.before.brakeDistanceM,p.after.brakeDistanceM,p.before.spinSeconds,p.after.spinSeconds,p.before.rmsErrorM,p.after.rmsErrorM,p.flags.join(';')].join(','))].join('\n')+'\n');
console.log(JSON.stringify(summary,null,2));
