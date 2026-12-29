import {clipGarment} from '../../../src/ui/characterStudio/casual-two.js';
import {cleanShoulders} from './shoulders.mjs';
export function cleanNeckline(mesh,anatomy){
 // Replace the straight, raised collar with a shallow rounded neck opening.
 const clipped=clipGarment(mesh,p=>Math.abs(p[0])>=.095?1:1.415+.030*(Math.abs(p[0])/.095)**2-p[1]);
 Object.assign(mesh,clipped);
 return cleanShoulders(mesh,anatomy,{clearance:.0025,region:p=>Math.max(0,Math.min(1,(p[1]-1.365)/.035))*Math.max(0,Math.min(1,(.095-Math.abs(p[0]))/.025))});
}
