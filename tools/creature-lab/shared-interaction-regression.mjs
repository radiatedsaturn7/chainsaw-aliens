import fs from 'node:fs';import {spawn} from 'node:child_process';import {createHash} from 'node:crypto';
const cases=[['binding','mechanical-binding-smoke'],['withdrawal','mechanical-withdrawal-smoke'],['thrust-recoil','mechanical-thrust-smoke'],['lift-right','mechanical-lift-smoke',{FACING:'1'}],['lift-left','mechanical-lift-smoke',{FACING:'-1'}],['flame-aim','flame-retreat-smoke'],['heavy-impact','heavy-impact-smoke'],['terrain-impact','terrain-reaction-smoke'],['intangible-miss','intangible-miss-smoke'],['startle','manifestation-startle-smoke']];
const files=['src/game/GameCore.js','src/entities/BuiltInActorVisuals.js',...['creatures','characters','combat'].flatMap(dir=>fs.readdirSync('src/'+dir).filter(f=>f.endsWith('.js')).map(f=>'src/'+dir+'/'+f))];
const fingerprint=()=>{const hash=createHash('sha256');for(const file of files)hash.update(file).update(fs.readFileSync(file));return hash.digest('hex');};
const report={started:new Date().toISOString(),sourceHash:fingerprint(),scope:'Existing actual-game interaction probes; individual fixture scope and assertions retained',results:[]};
const out='artifacts/creature-lab/shared-interactions';fs.mkdirSync(out,{recursive:true});const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));save();
for(const [id,script,env={}]of cases){
 console.log('START '+id);const log=fs.createWriteStream(out+'/'+id+'.txt');const child=spawn(process.execPath,['tools/creature-lab/'+script+'.mjs'],{env:{...process.env,...env},stdio:['ignore','pipe','pipe']});child.stdout.pipe(log,{end:false});child.stderr.pipe(log,{end:false});
 const result=await new Promise(resolve=>{child.once('error',error=>resolve({error:String(error)}));child.once('close',(code,signal)=>resolve({code,signal}));});await new Promise(resolve=>log.end(resolve));
 report.results.push({id,script,...result,passed:result.code===0,sourceHash:fingerprint()});save();console.log((result.code===0?'PASSED ':'FAILED ')+id);
}
report.finished=new Date().toISOString();report.passed=report.results.every(r=>r.passed&&r.sourceHash===report.sourceHash);save();if(!report.passed)process.exitCode=1;
