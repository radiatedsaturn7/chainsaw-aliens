import {readFileSync,writeFileSync} from 'node:fs';
const [beforePath,afterPath,output='artifacts/digital-pedals/comparison.json']=process.argv.slice(2);
if(!beforePath||!afterPath)throw Error('Usage: node tools/vehicle-validation/summarize-digital-pedals.mjs before.json after.json [output.json]');
const before=JSON.parse(readFileSync(beforePath)).rows,after=JSON.parse(readFileSync(afterPath)).rows;
const key=r=>[r.car,r.drivetrain,r.surface,r.aids,r.kind,r.grade,r.throttleStyle||'legacy'].join('/');
const byKey=new Map(before.map(r=>[key(r),r]));
const paired=after.filter(r=>byKey.has(key(r))).map(a=>{
 const b=byKey.get(key(a));
 return {case:key(a),completedBefore:b.completed,completedAfter:a.completed,quarterBefore:b.quarterSeconds,quarterAfter:a.quarterSeconds,brakeBefore:b.brakeDistanceM,brakeAfter:a.brakeDistanceM,lockBefore:b.lockSeconds,lockAfter:a.lockSeconds,spinBefore:b.spinSeconds,spinAfter:a.spinSeconds,betaBefore:b.maxBetaDeg,betaAfter:a.maxBetaDeg,rmsBefore:b.rmsErrorM,rmsAfter:a.rmsErrorM,
 regression:!!(b.completed&&!a.completed || a.maxBetaDeg>Math.max(15,b.maxBetaDeg+5) || a.rmsErrorM>b.rmsErrorM+.5 || b.quarterSeconds&&a.quarterSeconds>b.quarterSeconds*1.03 || a.kind==='braking'&&b.completed&&a.brakeDistanceM>b.brakeDistanceM*1.05)};
});
const result={beforeCount:before.length,afterCount:after.length,pairedCount:paired.length,regressions:paired.filter(r=>r.regression),paired};
writeFileSync(output,JSON.stringify(result,null,2));console.log(JSON.stringify({...result,paired:undefined},null,2));
