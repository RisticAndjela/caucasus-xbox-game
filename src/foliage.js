import {GROVE,inGroveLayout,makeGroveTrees} from './dread-world.js';
import {WORLD_OBJECTS} from './objects.js';
import {NPCS} from './npcs.js';
import {insideLandmark} from './landmarks.js';import {BUNKERS} from './bunkers.js';import {WINTER_SOLIDS} from './winter.js';
import {RUN_HALF,RUN_FIRS,runDistance} from './sled-run.js';
import {rng,groundHeightAt,distanceToTrail,woodland,START,LANDMARKS} from './world.js';
const APART=5.0,KEEP_CLEAR=[[WORLD_OBJECTS,9],[NPCS,9],[BUNKERS,15],[LANDMARKS,62],[WINTER_SOLIDS,12]];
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
 // The forest itself: trunks a few steps apart nearly everywhere below the bare
 // slopes, with small clearings. Gaps stay wide enough for people and creatures.
 const wild=rng(90417),spot=(x,z)=>Math.floor(x/APART)+','+Math.floor(z/APART),near=new Map();for(const t of result)near.set(spot(t.x,t.z),t);
 const crowded=(x,z)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const t=near.get(spot(x+i*APART,z+j*APART));if(t&&Math.hypot(t.x-x,t.z-z)<APART)return true;}return false;};
 for(let i=0;i<42000;i++){const x=(wild()-.5)*2860,z=(wild()-.5)*2860,pick=wild(),size=wild(),glade=woodland(x,z);
  if(pick>.16+.95*glade**.7||crowded(x,z)||Math.hypot(x-START.x,z-START.z)<46)continue;const d=distanceToTrail(x,z);if(d<8.5||d<14&&pick>.6)continue;
  if(inGroveLayout(x,z)||insideLandmark(x,z,8)||KEEP_CLEAR.some(([list,r])=>list.some(o=>Math.hypot(o.x-x,o.z-z)<r)))continue;const h=groundHeightAt(x,z);if(h>118||Math.abs(groundHeightAt(x+3,z)-groundHeightAt(x-3,z))+Math.abs(groundHeightAt(x,z+3)-groundHeightAt(x,z-3))>9)continue;
  const tree={x,z,height:13+size*size*20,y:h};near.set(spot(x,z),tree);result.push(tree);}
 // The way the sledge goes is open, with only a few firs left in it. Taken out last, so that no other tree moves.
 return result.filter(t=>runDistance(t.x,t.z)>RUN_HALF).concat(makeGroveTrees(groundHeightAt),RUN_FIRS.map(f=>({x:f.x,z:f.z,height:f.height,y:groundHeightAt(f.x,f.z)})));
}
// Trees by square of the map, so that a thick forest costs no more to walk in.
const SQUARE=16,squares=new WeakMap();
function treeSquares(trees){let g=squares.get(trees);if(!g||g.count!==trees.length){g={count:trees.length,map:new Map()};for(const t of trees){const k=Math.floor(t.x/SQUARE)+','+Math.floor(t.z/SQUARE);if(!g.map.has(k))g.map.set(k,[]);g.map.get(k).push(t);}squares.set(trees,g);}return g.map;}
/** Every tree of a list that can stand within a box of the map, and a few more. */
export function treesIn(trees,x0,z0,x1,z1){
 const wide=(Math.floor(x1/SQUARE)-Math.floor(x0/SQUARE)+1)*(Math.floor(z1/SQUARE)-Math.floor(z0/SQUARE)+1);if(trees.length<64||wide>400)return trees;
 const map=treeSquares(trees),out=[];for(let i=Math.floor(x0/SQUARE);i<=Math.floor(x1/SQUARE);i++)for(let j=Math.floor(z0/SQUARE);j<=Math.floor(z1/SQUARE);j++){const list=map.get(i+','+j);if(list)out.push(...list);}return out;
}
export function treeWithin(trees,x,z,r){return treesIn(trees,x-r,z-r,x+r,z+r).some(t=>Math.hypot(t.x-x,t.z-z)<r);}
export function resolveTreeMotion(x,z,dx,dz,trees,radius=1.5){
 const far=radius+Math.abs(dx)+Math.abs(dz),close=treesIn(trees,x-far,z-far,x+far,z+far),hit=(nx,nz)=>close.find(tree=>{if(Math.abs(nx-tree.x)>=radius||Math.abs(nz-tree.z)>=radius)return false;const after=Math.hypot(nx-tree.x,nz-tree.z);return after<radius&&after<Math.hypot(x-tree.x,z-tree.z)-1e-9;});
 const tree=hit(x+dx,z+dz);if(!tree)return {x:x+dx,z:z+dz,blocked:false};
 // Slide around the trunk instead of sticking to it.
 const rx=x-tree.x,rz=z-tree.z,r=Math.hypot(rx,rz)||1,along=(dz*rx-dx*rz)/r,sx=-rz/r*along,sz=rx/r*along;
 return hit(x+sx,z+sz)?{x,z,blocked:true}:{x:x+sx,z:z+sz,blocked:true};
}
