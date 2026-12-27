import {wornByRunners} from './sled-run.js';
// A secluded grove with a cul-de-sac and an adjacent narrow passage.
export const GROVE={x:-500,z:250};
export const RAVE={x:280,z:650},FALLEN_SPEAKER={x:RAVE.x-14.5,z:RAVE.z+12.9};
export const onStage=(x,z)=>Math.abs(x-RAVE.x)<29.2&&Math.abs(z-RAVE.z)<11.2;
/** How trodden the ground is, 0 to 1: the way the sledge goes, and at the stage bare mud where they danced, and where they ran to both sides. */
export function trodden(x,z){const dx=Math.abs(x-RAVE.x),dz=z-RAVE.z;if(dx>48||dz<-16||dz>48)return wornByRunners(x,z);const soft=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
 return Math.max(onStage(x,z)?1:0,soft(1.7*(1-Math.hypot(dx/27,(dz-15)/17))),.8*soft(2.2*(1-Math.hypot((dx-24)/22,(dz-15-(dx-10)*.35)/8))));}
export function inGroveLayout(x,z){return Math.abs(x-GROVE.x)<23&&Math.abs(z-GROVE.z)<31;}
export function makeGroveTrees(ground){const out=[];const put=(x,z)=>out.push({x,z,y:ground(x,z),height:16+((Math.abs(Math.round(x+z)))%7)});
 // Dense trunks form two walls and a closed end; the southern end stays open.
 for(let z=GROVE.z-20;z<=GROVE.z+20;z+=2.5){put(GROVE.x-7,z);put(GROVE.x+7,z);}
 for(let x=GROVE.x-4.5;x<=GROVE.x+4.5;x+=2.25)put(x,GROVE.z-20);
 // Adjacent tight, but traversable, route.
 for(let z=GROVE.z-16;z<=GROVE.z+18;z+=2.5){put(GROVE.x+14,z);put(GROVE.x+18.2,z);}
 return out;
}
