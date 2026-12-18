// Native grounded blade trajectory and supported approach validation.
import {streamTouchesRect} from './CreatureContacts.js';
const finitePoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const validSegment=s=>s&&finitePoint(s.start)&&finitePoint(s.end)&&Number.isFinite(s.radius)&&s.radius>=0;
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function groundedCutAdvance(plan,time){return plan.advance*smooth(time/plan.impact);}
const shifted=(segment,dx)=>({start:{x:segment.start.x+dx,y:segment.start.y},end:{x:segment.end.x+dx,y:segment.end.y},radius:segment.radius});
// Clearance is supplied by the actual world. No target displacement, extra
// reach, immunity or animation eligibility is granted by this geometry helper.
export function planGroundedCut({samples,torsoRects,impact,facing,maxAdvance=24,approachClear,bladeClear}={}){
 if(!Array.isArray(samples)||samples.length<2||!Array.isArray(torsoRects)||!torsoRects.length||!(impact>0)||![1,-1].includes(facing)||!Number.isFinite(maxAdvance)||maxAdvance<0||maxAdvance>24||typeof approachClear!=='function'||typeof bladeClear!=='function')return null;
 if(samples[0].time!==0||samples.some((s,i)=>!Number.isFinite(s.time)||!validSegment(s.segment)||(i&&s.time<=samples[i-1].time)))return null;
 const contact=samples.find(s=>Math.abs(s.time-impact)<1e-8);if(!contact||samples.at(-1).time<impact)return null;
 if(torsoRects.some(r=>![r.x,r.y,r.w,r.h].every(Number.isFinite)||r.w<=0||r.h<=0))return null;
 for(let distance=0;distance<=maxAdvance;distance++){
  const plan={advance:distance*facing,impact};const hit=shifted(contact.segment,plan.advance);
  if(!torsoRects.some(r=>streamTouchesRect([hit.start,hit.end],hit.radius,r))||approachClear(plan)!==true)continue;
  let previous=null,clear=true;
  for(const sample of samples){
   const blade=shifted(sample.segment,groundedCutAdvance(plan,sample.time));
   const steps=previous?Math.max(1,Math.ceil(Math.max(Math.hypot(blade.start.x-previous.start.x,blade.start.y-previous.start.y),Math.hypot(blade.end.x-previous.end.x,blade.end.y-previous.end.y)))):1;
   for(let step=previous?1:0;step<=steps;step++){
    const u=step/steps,current=previous?{start:{x:previous.start.x+(blade.start.x-previous.start.x)*u,y:previous.start.y+(blade.start.y-previous.start.y)*u},end:{x:previous.end.x+(blade.end.x-previous.end.x)*u,y:previous.end.y+(blade.end.y-previous.end.y)*u},radius:Math.max(previous.radius,blade.radius)}:blade;
    if(bladeClear(current)!==true){clear=false;break;}
   }
   if(!clear)break;previous=blade;
  }
  if(clear)return plan;
 }
 return null;
}
