// Presentation time must not inherit the physics update's 33 ms cap.
export class MenuAnimationClock {
 sample(screen,flowTime,now,hidden=false){
  if(this.screen!==screen||flowTime<this.flowTime){this.screen=screen;this.time=flowTime;this.now=now;this.flowTime=flowTime;this.hidden=hidden;return this.time;}
  if(!hidden&&!this.hidden&&flowTime>this.flowTime)this.time+=Math.max(0,(now-this.now)/1000);
  this.now=now;this.flowTime=flowTime;this.hidden=hidden;return this.time;
 }
}
