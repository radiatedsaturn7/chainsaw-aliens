import test from 'node:test';import assert from 'node:assert/strict';
import {captureCreaturePerformance,summarizeCreaturePerformance} from '../../tools/creature-lab/performance-capture.js';
function fixture(){
 let clock=0,next=0;const callbacks=new Map(),events=new Map(),timers=new Map();
 const win={performance:{now:()=>clock},navigator:{userAgent:'test'},devicePixelRatio:1,document:{hidden:false,addEventListener:(n,f)=>events.set(n,f),removeEventListener:n=>events.delete(n)},requestAnimationFrame:f=>{callbacks.set(++next,f);return next;},cancelAnimationFrame:id=>callbacks.delete(id),setTimeout:f=>{timers.set(++next,f);return next;},clearTimeout:id=>timers.delete(id)};
 const game={state:'playing',canvas:{width:800,height:600},update(){clock+=2;return 'updated';},draw(){clock+=4;return 'drawn';}};
 return {win,game,events,timers,tick(now,execute=true){clock=now-6;if(execute){game.update();game.draw();}clock=now;const entries=[...callbacks.values()];callbacks.clear();for(const cb of entries)cb(now);},callbacks};
}
test('live capture records actual update/draw CPU and frame intervals, then restores methods',()=>{
 const f=fixture(),update=f.game.update,draw=f.game.draw;let report;
 captureCreaturePerformance(f.game,f.win,{durationMs:50,onComplete:r=>report=r});
 for(const now of [16,32,48,64])f.tick(now);
 assert.equal(report.reason,'completed');assert.equal(report.summary.frames,3);assert.equal(report.summary.averageFps,62.5);assert.equal(report.summary.updateCpuMs.p95,2);assert.equal(report.summary.drawSubmissionCpuMs.p95,4);assert.equal(f.game.update,update);assert.equal(f.game.draw,draw);assert.equal(f.events.size,0);assert.equal(f.timers.size,0);assert.equal(f.callbacks.size,0);
});
test('hidden, paused, cancelled and inactive sessions cannot masquerade as a full gameplay measurement',()=>{
 for(const reason of ['hidden','not-playing','cancelled','timeout']){
  const f=fixture(),original=f.game.update;let report,calls=0;const capture=captureCreaturePerformance(f.game,f.win,{onComplete:r=>{report=r;calls++;}});
  if(reason==='hidden'){f.win.document.hidden=true;f.events.get('visibilitychange')();}else if(reason==='not-playing'){f.game.state='paused';f.tick(16);}else if(reason==='cancelled')capture.cancel();else [...f.timers.values()][0]();
  capture.cancel();assert.equal(calls,1);assert.equal(report.reason,reason);assert.equal(report.summary.frames,0);assert.equal(report.summary.averageFps,null);assert.equal(f.game.update,original);
 }
 const f=fixture();let report;captureCreaturePerformance(f.game,f.win,{durationMs:50,onComplete:r=>report=r});for(const now of [16,32,64])f.tick(now,false);assert.equal(report.summary.frames,0);
});
test('summary retains slow frames and reports percentiles without a readiness verdict',()=>{
 const s=summarizeCreaturePerformance([10,20,40,100].map(frameMs=>({frameMs,updateMs:2,drawMs:3})));
 assert.equal(s.frameMs.p95,100);assert.equal(s.over33ms,2);assert.equal(s.frameMs.p50,20);assert.equal(s.frames,4);
});
