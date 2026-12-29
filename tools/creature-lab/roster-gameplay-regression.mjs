// Sequential real-GameCore encounters. This is gameplay coverage, not FPS or
// complete production acceptance. Each case keeps its original assertions.
import fs from 'node:fs';import path from 'node:path';import {spawn,spawnSync} from 'node:child_process';import {createHash} from 'node:crypto';
const physical=['demolisher','watcher','excavator','caretaker','employee','loader','scroller','compactor','display','conduit','broadcaster','extinguisher','assembler'];
const cases=[...physical.map(id=>({id,script:id+'-survival-smoke.mjs'})),{id:'residual',script:'authored-residual-input-smoke.mjs'},{id:'unfinished',script:'authored-unfinished-history-smoke.mjs'}];
const recording=process.argv.includes('--record'),requested=process.argv.slice(2).filter(arg=>arg!=='--record');if(requested.some(id=>!cases.some(c=>c.id===id)))throw Error('Unknown roster case');
const reviewScripts={residual:'residual-review-recording.mjs',unfinished:'unfinished-review-recording.mjs'};
const selected=(requested.length?cases.filter(c=>requested.includes(c.id)):cases).map(c=>recording&&reviewScripts[c.id]?{...c,script:reviewScripts[c.id]}:c);
const out='artifacts/creature-lab/roster-regression';fs.mkdirSync(out,{recursive:true});
const files=['tools/creature-lab/component-contact-audit.js','src/game/GameCore.js','tools/creature-lab/frame-recorder.js','tools/creature-lab/verify-review-video.mjs',...cases.map(c=>'tools/creature-lab/'+c.script),...Object.values(reviewScripts).map(s=>'tools/creature-lab/'+s),'src/entities/Player.js','src/entities/Effect.js','src/entities/BuiltInActorVisuals.js','src/world/World.js','src/model3d/ModelRig.js',...['creatures','characters','combat','model3d'].flatMap(dir=>fs.readdirSync('src/'+dir).filter(f=>f.endsWith('.js')).map(f=>'src/'+dir+'/'+f))].sort();
const fingerprint=()=>{const hash=createHash('sha256');for(const file of files)hash.update(file).update(fs.readFileSync(file));return hash.digest('hex');};
const report={started:new Date().toISOString(),recording,scope:'13 physical defeat routes and two manifestation interaction routes; --record additionally captures and verifies each selected creature video; manually stepped browser, not real-time/mobile performance',sourceFiles:files,results:[]};
const reportPath=out+'/report'+(recording?'-recorded':'')+(requested.length?'-'+requested.join('-'):'')+'.json';
const save=()=>fs.writeFileSync(reportPath,JSON.stringify(report,null,2));save();
for(const item of selected){
 const start=Date.now(),row={...item,started:new Date(start).toISOString(),sourceHash:fingerprint(),status:'running'};report.results.push(row);save();console.log('START '+item.id);
 const log=fs.createWriteStream(path.join(out,item.id+'.txt'));
 const child=spawn(process.execPath,['tools/creature-lab/'+item.script],{env:{...process.env,RECORD_CREATURE:recording?'1':'0'},stdio:['ignore','pipe','pipe']});child.stdout.pipe(log,{end:false});child.stderr.pipe(log,{end:false});
 let timedOut=false;const timer=setTimeout(()=>{timedOut=true;child.kill('SIGTERM');},recording?3600000:300000);
 const result=await new Promise(resolve=>{child.once('error',error=>resolve({error:String(error)}));child.once('close',(code,signal)=>resolve({code,signal}));});clearTimeout(timer);await new Promise(resolve=>log.end(resolve));
 let verified=true;
 if(recording&&!timedOut&&result.code===0){
  const verification=spawnSync(process.execPath,['tools/creature-lab/verify-review-video.mjs',item.id],{env:process.env,encoding:'utf8',timeout:300000,maxBuffer:1024*1024});
  fs.writeFileSync(path.join(out,item.id+'-video-verification.txt'),(verification.stdout||'')+(verification.stderr||''));
  row.videoVerification={code:verification.status,signal:verification.signal,error:verification.error?String(verification.error):null};verified=verification.status===0;
 }
 Object.assign(row,result,{status:!timedOut&&result.code===0&&verified?'passed':'failed',timedOut,seconds:(Date.now()-start)/1000,finished:new Date().toISOString(),sourceHashAfter:fingerprint()});save();console.log(row.status.toUpperCase()+' '+item.id+' '+row.seconds+'s');
}
report.finished=new Date().toISOString();report.singleSourceVersion=new Set(report.results.flatMap(r=>[r.sourceHash,r.sourceHashAfter])).size===1;report.passed=report.singleSourceVersion&&report.results.every(r=>r.status==='passed'&&r.sourceHash===r.sourceHashAfter);save();console.log('REPORT '+reportPath);if(!report.passed)process.exitCode=1;
