import {readFileSync,writeFileSync} from 'node:fs';
const root=process.argv[2]||'artifacts/digital-pedals';
const read=n=>JSON.parse(readFileSync(`${root}/${n}.json`)).rows;
const before=[...read('baseline-full'),...read('baseline-drivetrains')];
const after=[...read('final-full'),...read('final-drivetrains')];
const key=r=>[r.car,r.drivetrain,r.surface,r.aids,r.kind,r.grade].join('/');
for(const [label,rows] of [['before',before],['after',after]]){
 if(rows.length!==480||new Set(rows.map(key)).size!==480)throw Error(`${label}: expected 480 unique cases, got ${rows.length}. Sweep is incomplete.`);
 for(const r of rows)for(const name of ['seconds','distanceM','maxBetaDeg','rmsErrorM','spinSeconds','lockSeconds'])if(!Number.isFinite(r[name]))throw Error(`${key(r)} invalid ${name}`);
}
const map=new Map(before.map(r=>[key(r),r]));
const rows=after.map(a=>{const b=map.get(key(a));if(!b)throw Error('Unpaired '+key(a));return {case:key(a),before:b,after:a};});
const finite=v=>v===null?'':Number(v).toFixed(3);
const csv=['case,completed_before,completed_after,quarter_s_before,quarter_s_after,braking_m_before,braking_m_after,spin_s_before,spin_s_after,lock_s_before,lock_s_after,max_beta_deg_before,max_beta_deg_after,rms_error_m_before,rms_error_m_after'];
for(const {case:id,before:b,after:a} of rows)csv.push([id,b.completed,a.completed,...['quarterSeconds','brakeDistanceM','spinSeconds','lockSeconds','maxBetaDeg','rmsErrorM'].flatMap(k=>[finite(b[k]),finite(a[k])])].join(','));
writeFileSync(`${root}/comparison.csv`,csv.join('\n')+'\n');
const stops=rows.filter(r=>r.after.kind==='braking'&&!r.after.aids&&r.before.completed&&r.after.completed);
if(rows.some(r=>r.before.quarterSeconds!==r.after.quarterSeconds))throw Error('Launch timing changed despite retaining throttle calibration');
const absStops=rows.filter(r=>r.after.kind==='braking'&&r.after.aids);
if(absStops.some(r=>r.before.brakeDistanceM!==r.after.brakeDistanceM))throw Error('ABS-on fixed-speed braking changed; inspect test/controller parity');
const summary={pairedCases:rows.length,individualRuns:before.length+after.length,
 reusedEquivalentABSResults:after.filter(r=>r.equivalentControllerReuse).length,
 quarterMilePairsUnchanged:rows.filter(r=>r.after.kind==='straight').length,
 completedBefore:before.filter(r=>r.completed).length,completedAfter:after.filter(r=>r.completed).length,
 newNoncompletions:rows.filter(r=>r.before.completed&&!r.after.completed).map(r=>r.case),
 recoveredCompletions:rows.filter(r=>!r.before.completed&&r.after.completed).map(r=>r.case),
 completedStops:stops.map(r=>({case:r.case,beforeM:r.before.brakeDistanceM,afterM:r.after.brakeDistanceM,changePercent:100*(r.after.brakeDistanceM/r.before.brakeDistanceM-1),maxBetaBefore:r.before.maxBetaDeg,maxBetaAfter:r.after.maxBetaDeg})),
 absStopPairsUnchanged:absStops.length,
 limitations:['Saved original cars all currently AWD/374 hp; additional FWD/RWD cases are explicit drivetrain-only RTG fixtures.','Saved tires used, including poor snow/mud suitability; no grip/tuning changes.','Headless analytic course stages with isolated starts, not a rendered track or exact human-driver replay.','Completion does not imply stable handling; inspect sideslip/path-error and failed cases in comparison.csv.']};
writeFileSync(`${root}/summary.json`,JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary,null,2));
