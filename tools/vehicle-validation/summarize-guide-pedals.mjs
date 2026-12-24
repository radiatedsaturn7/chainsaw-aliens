import {readFileSync,writeFileSync} from 'node:fs';
const root='artifacts/guide-pedal-validation/';
const read=name=>JSON.parse(readFileSync(root+name+'.json')).rows;
const baseline=read('abs-baseline'),candidate=read('abs-candidate'),slaloms=read('slaloms');
const key=r=>[r.car,r.surface,r.grade].join(':');
const comparisons=candidate.map(after=>{
 const before=baseline.find(r=>key(r)===key(after));
 return {car:after.car,surface:after.surface,grade:after.grade,
 before:before?{stopped:before.stopped,distance:before.brakeDistanceM,lockSeconds:before.lockSeconds}:null,
 after:{stopped:after.stopped,distance:after.brakeDistanceM,lockSeconds:after.lockSeconds},
 changePercent:before?.stopped&&after.stopped?100*(after.brakeDistanceM/before.brakeDistanceM-1):null};
});
const measured=comparisons.filter(r=>r.changePercent!==null);
const summary={baselineCount:baseline.length,candidateCount:candidate.length,completedComparisons:measured.length,
 meanStopDistanceChangePercent:measured.reduce((s,r)=>s+r.changePercent,0)/Math.max(1,measured.length),
 rangePercent:measured.length?[Math.min(...measured.map(r=>r.changePercent)),Math.max(...measured.map(r=>r.changePercent))]:[],
 slaloms:{count:slaloms.length,completed:slaloms.filter(r=>r.completed).length,unfinished:slaloms.filter(r=>!r.completed).map(({samples,...r})=>r)},comparisons};
writeFileSync(root+'summary.json',JSON.stringify(summary,null,2));console.log(JSON.stringify({...summary,comparisons:undefined},null,2));
