import {rng} from './world.js';
// A branching 3D lightning bolt. Rain and snow are placed by the graphics card (AIR_VS in shaders.js).
export function buildLightning(seed=164){const random=rng(seed),points=[],path=[];for(let i=0;i<=16;i++){const t=i/16;path.push([Math.sin(t*11)*1.5+(random()-.5)*2*t,t*70,Math.cos(t*8)*t*1.4]);}for(let i=1;i<path.length;i++){points.push(...path[i-1],...path[i]);if(i===8||i===12){const p=path[i];points.push(...p,p[0]+(random()-.5)*5,p[1]-7,p[2]+(random()-.5)*5);}}return new Float32Array(points);}
