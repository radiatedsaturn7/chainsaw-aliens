// Separate scrap-handling claw and welding/feed tool, fitted to the existing
// fabrication sockets and tool contact volumes.
export function sculptAssemblerTools({joint,sweep,section:S,rod:R,housing:H,hose,detail}){
 const left='fabricatorLTip',right='fabricatorRTip';
 H([-.4,1.40,.81],.21,.13,.17,left,'arm-left','steel');
 for(let i=0;i<3;i++){
  const x=-.4+(i===0?-.075:i===1?.075:0),z=i===2?.73:.84,name='gripL'+i;
  joint(name,[x,1.37,z],left);
  const endx=i===0?-.445:i===1?-.355:-.4;
  const points=[[x,1.37,z],[x+(i===0?-.02:i===1?.02:0),1.30,.92],[endx,1.23,.99],[endx,1.215,1.015]];
  sweep('steel',points.map((p,n)=>S(p,[[.029,.027],[.028,.022],[.020,.015],[.009,.009]][n],.4)),name,'arm-left',detail);
  if(detail>6){
   R([x-.033,1.37,z],[x+.033,1.37,z],.035,'steel',name,'arm-left');
   R([endx,1.24,.98],[endx,1.22,1.01],.018,'rubber',name,'arm-left');
  }
 }
 // Wire-feed head narrows to an exposed welding tip at the launch socket.
 sweep('steel',[[[.4,1.43,.76],[.07,.07]],[[.4,1.40,.81],[.095,.08]],[[.4,1.34,.90],[.065,.06]],[[.4,1.30,.96],[.032,.032]],[[.4,1.28,1],[.020,.020]]].map(([p,r])=>S(p,r)),right,'arm-right',detail+4);
 for(const z of [.82,.86,.90])R([.34,1.39-(z-.82)*.6,z],[.46,1.39-(z-.82)*.6,z],.018,'rubber',right,'arm-right');
 // Feed reel belongs to the upper arm; its service cable terminates at wrist.
 R([1.00,1.91,.2],[1.08,1.91,.2],.13,'rubber','fabricatorR','arm-right');
 for(const x of [.99,1.09])R([x,1.91,.2],[x+.012,1.91,.2],.15,'steel','fabricatorR','arm-right');
 const route=[[.99,1.91,.2],[.90,1.74,.43],[.67,1.54,.65],[.4,1.41,.80]];
 sweep('rubber',route.map((p,i)=>({...S(p,[.022,.022]),weights:[['fabricatorR',1-i/3],[right,i/3]].filter(([,w])=>w>0)})),right,'arm-right',8);
}
export function keyAssemblerGrip(key,clip,time,closure=0){
 key(clip,'gripL0',time,[0,0,.20*closure]);key(clip,'gripL1',time,[0,0,-.20*closure]);key(clip,'gripL2',time,[-.15*closure,0,0]);
}
