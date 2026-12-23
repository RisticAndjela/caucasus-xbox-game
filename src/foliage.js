import {GROVE,inGroveLayout,makeGroveTrees} from './dread-world.js';
import {WORLD_OBJECTS} from './objects.js';
import {NPCS} from './npcs.js';
import {BUNKERS} from './bunkers.js';
import {rng,groundHeightAt,distanceToTrail,START,LANDMARKS} from './world.js';
// Lightweight close-range 3D fir placements. Broad paths and landmarks stay open.
export function makeFoliage(){
 const fixed=[[-27,470,18],[30,465,20],[-49,420,23],[43,412,18],[-70,383,22],[64,380,21]];
 const result=fixed.map(([x,z,h])=>({x,z,height:h,y:groundHeightAt(x,z)}));const random=rng(1774);
 for(let i=0;i<700;i++){
  const x=(random()-.5)*2700,z=(random()-.5)*2700,h=groundHeightAt(x,z);
  if(inGroveLayout(x,z)||WORLD_OBJECTS.some(o=>Math.hypot(o.x-x,o.z-z)<7)||NPCS.some(o=>Math.hypot(o.x-x,o.z-z)<7)||BUNKERS.some(b=>Math.hypot(b.x-x,b.z-z)<10)||h>140||distanceToTrail(x,z)<24||Math.hypot(x-START.x,z-START.z)<80||LANDMARKS.some(p=>Math.hypot(x-p.x,z-p.z)<45))continue;
  result.push({x,z,height:15+random()*12,y:h});
 }
 // Off-trail stands add density in the woods without covering the mountain skyline.
 for(let i=0;i<220;i++){const x=GROVE.x+(random()-.5)*420,z=GROVE.z+(random()-.5)*380,h=groundHeightAt(x,z);if(inGroveLayout(x,z)||h>110||distanceToTrail(x,z)<19||WORLD_OBJECTS.some(o=>Math.hypot(o.x-x,o.z-z)<8)||NPCS.some(o=>Math.hypot(o.x-x,o.z-z)<8)||BUNKERS.some(b=>Math.hypot(b.x-x,b.z-z)<12)||LANDMARKS.some(p=>Math.hypot(p.x-x,p.z-z)<45))continue;result.push({x,z,height:16+random()*11,y:h});}
 // Deep stands along the trails: thick patches with gaps, so paths run between dark trunks.
 const deep=rng(50211);for(let i=0;i<9000;i++){const x=(deep()-.5)*2700,z=(deep()-.5)*2700,pick=deep(),size=deep(),stand=.5+.5*Math.sin(x*.013+Math.sin(z*.009)*2.1)*Math.cos(z*.012+Math.sin(x*.008)*1.7),d=distanceToTrail(x,z);
  if(d<13||pick>(d<70?1.0:.34)*stand**1.3||Math.hypot(x-START.x,z-START.z)<60)continue;const h=groundHeightAt(x,z);
  if(inGroveLayout(x,z)||h>105||WORLD_OBJECTS.some(o=>Math.hypot(o.x-x,o.z-z)<8)||NPCS.some(o=>Math.hypot(o.x-x,o.z-z)<8)||BUNKERS.some(b=>Math.hypot(b.x-x,b.z-z)<13)||LANDMARKS.some(p=>Math.hypot(p.x-x,p.z-z)<62))continue;result.push({x,z,height:17+size*15,y:h});}
 return result.concat(makeGroveTrees(groundHeightAt));
}
export function resolveTreeMotion(x,z,dx,dz,trees,radius=1.5){
 const hit=(nx,nz)=>trees.find(tree=>{if(Math.abs(nx-tree.x)>=radius||Math.abs(nz-tree.z)>=radius)return false;const after=Math.hypot(nx-tree.x,nz-tree.z);return after<radius&&after<Math.hypot(x-tree.x,z-tree.z)-1e-9;});
 const tree=hit(x+dx,z+dz);if(!tree)return {x:x+dx,z:z+dz,blocked:false};
 // Slide around the trunk instead of sticking to it.
 const rx=x-tree.x,rz=z-tree.z,r=Math.hypot(rx,rz)||1,along=(dz*rx-dx*rz)/r,sx=-rz/r*along,sz=rx/r*along;
 return hit(x+sx,z+sz)?{x,z,blocked:true}:{x:x+sx,z:z+sz,blocked:true};
}
