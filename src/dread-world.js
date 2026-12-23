// A secluded grove with a cul-de-sac and an adjacent narrow passage.
export const GROVE={x:-500,z:250};
export const RAVE={x:280,z:650};
export function inGroveLayout(x,z){return Math.abs(x-GROVE.x)<23&&Math.abs(z-GROVE.z)<31;}
export function makeGroveTrees(ground){const out=[];const put=(x,z)=>out.push({x,z,y:ground(x,z),height:16+((Math.abs(Math.round(x+z)))%7)});
 // Dense trunks form two walls and a closed end; the southern end stays open.
 for(let z=GROVE.z-20;z<=GROVE.z+20;z+=2.5){put(GROVE.x-7,z);put(GROVE.x+7,z);}
 for(let x=GROVE.x-4.5;x<=GROVE.x+4.5;x+=2.25)put(x,GROVE.z-20);
 // Adjacent tight, but traversable, route.
 for(let z=GROVE.z-16;z<=GROVE.z+18;z+=2.5){put(GROVE.x+14,z);put(GROVE.x+18.2,z);}
 return out;
}
