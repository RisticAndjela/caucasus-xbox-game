import {surfaceHeightAt} from './climbing.js';
import {BUNKERS} from './bunkers.js';
import {insideLandmark} from './landmarks.js';
// Local pathfinding for creatures. It walks straight while the way is clear and
// searches a 1 m grid (A*) only when something solid is in between. The movement
// code in chase-physics.js still has the last word on every step.
const LOOK_AHEAD=24;      // metres of straight line checked before going direct
const PLAN_RANGE=45;      // farthest point one search aims for
const MAX_EXPANSIONS=2800;// bounds the cost of a search that cannot reach its goal
const REPLAN_SECONDS=.5;
const STEP_UP=.55;        // rock step the movement code accepts
const SLOPE=3;            // open ground, just under the movement limit of 3.4
// Radii that chase-physics.js enforces. Routes keep MARGIN more, so that a body
// brushing along a wall is never mistaken for one that is already inside it.
const TREE_RADIUS=1.15,COVER_RADIUS=2.5,LANDMARK_PAD=.3,BUNKER_HALF=4.28,MARGIN=.15,TOUCH=.03;
const BUCKET=8,OFFSET=4096,SPAN=8192;
const NEIGHBOURS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const cellKey=(x,z)=>(x+OFFSET)*SPAN+z+OFFSET;

function createHeap(){
 const keys=[],costs=[];
 return {get size(){return keys.length;},
  push(key,cost){let i=keys.length;while(i>0){const p=(i-1)>>1;if(costs[p]<=cost)break;keys[i]=keys[p];costs[i]=costs[p];i=p;}keys[i]=key;costs[i]=cost;},
  pop(){const top=keys[0],key=keys.pop(),cost=costs.pop(),n=keys.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&costs[c+1]<costs[c])c++;if(costs[c]>=cost)break;keys[i]=keys[c];costs[i]=costs[c];i=c;}keys[i]=key;costs[i]=cost;}return top;}
 };
}

/** getCollision is a function because the rock map is rebuilt as models load. */
export function createNavigator({terrain,getCollision,trees=[],covers=[],bunkers=BUNKERS}){
 const buckets=new Map(),bucketKey=(x,z)=>cellKey(Math.floor(x/BUCKET),Math.floor(z/BUCKET));
 const circles=[...trees.map(t=>({x:t.x,z:t.z,r:TREE_RADIUS})),...covers.filter(o=>o.kind==='cover').map(o=>({x:o.x,z:o.z,r:COVER_RADIUS}))];
 for(const c of circles)for(let x=Math.floor((c.x-c.r-MARGIN)/BUCKET);x<=Math.floor((c.x+c.r+MARGIN)/BUCKET);x++)for(let z=Math.floor((c.z-c.r-MARGIN)/BUCKET);z<=Math.floor((c.z+c.r+MARGIN)/BUCKET);z++){const k=cellKey(x,z);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(c);}
 const states=new WeakMap();let samples=new Map(),sampledCollision=null;

 // 2: inside something solid, 1: within the margin around it, 0: open ground.
 // Bunkers count as solid all the way through, so no route uses their doorway.
 function solidity(x,z){
  let level=0;
  for(const c of buckets.get(bucketKey(x,z))||[]){const d=Math.hypot(x-c.x,z-c.z);if(d<c.r-TOUCH)return 2;if(d<c.r+MARGIN)level=1;}
  for(const b of bunkers){const d=Math.max(Math.abs(x-b.x),Math.abs(z-b.z));if(d<BUNKER_HALF-TOUCH)return 2;if(d<BUNKER_HALF+MARGIN)level=1;}
  return insideLandmark(x,z,LANDMARK_PAD-TOUCH)?2:insideLandmark(x,z,LANDMARK_PAD+MARGIN)?1:level;
 }
 function sample(x,z){return {solid:solidity(x,z),ground:terrain(x,z),height:surfaceHeightAt(x,z,terrain,getCollision())};}
 // Grid nodes and the midpoints between them share one cache on a half-metre lattice.
 function gridSample(hx,hz){const k=cellKey(hx,hz);let s=samples.get(k);if(!s){s=sample(hx/2,hz/2);samples.set(k,s);}return s;}
 function canStep(a,b,distance){
  if(b.solid>a.solid)return false;
  if(b.ground-a.ground>distance*SLOPE)return false;
  const rise=b.height-a.height;
  return rise<=STEP_UP||(b.height-b.ground<.05&&rise<=distance*SLOPE);
 }
 function lineClear(x0,z0,x1,z1){
  const length=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(length/.4));let from=sample(x0,z0);
  for(let i=1;i<=n;i++){const to=sample(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n);if(!canStep(from,to,length/n))return false;from=to;}
  return true;
 }
 // The closest grid node that is really reachable from a point, not one that
 // rounding happens to place on the other side of a wall.
 function nearestNode(x,z){
  const here=sample(x,z),cx=Math.round(x),cz=Math.round(z);let best={x:cx,z:cz},range=Infinity;
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const d=Math.hypot(cx+dx-x,cz+dz-z),node=gridSample((cx+dx)*2,(cz+dz)*2);if(d<range&&canStep(here,node,Math.max(d,.1))){range=d;best={x:cx+dx,z:cz+dz};}}
  return best;
 }
 function search(x0,z0,x1,z1,avoid){
  const {x:sx,z:sz}=nearestNode(x0,z0),{x:gx,z:gz}=nearestNode(x1,z1);
  const estimate=(x,z)=>{const dx=Math.abs(x-gx),dz=Math.abs(z-gz);return Math.max(dx,dz)+.4142*Math.min(dx,dz);};
  const start=cellKey(sx,sz),cost=new Map([[start,0]]),parent=new Map(),closed=new Set(),open=createHeap();open.push(start,estimate(sx,sz));
  let best=start,bestLeft=estimate(sx,sz);
  while(open.size&&closed.size<MAX_EXPANSIONS){
   const key=open.pop();if(closed.has(key))continue;closed.add(key);
   const x=Math.floor(key/SPAN)-OFFSET,z=key%SPAN-OFFSET,left=estimate(x,z);
   if(left<bestLeft){best=key;bestLeft=left;}
   if(left===0)break;
   const here=gridSample(x*2,z*2);
   for(const [dx,dz] of NEIGHBOURS){
    const next=cellKey(x+dx,z+dz);if(closed.has(next)||avoid.has(next))continue;
    const length=dx&&dz?1.4142:1,g=cost.get(key)+length;if(g>=(cost.get(next)??Infinity))continue;
    const middle=gridSample(x*2+dx,z*2+dz);
    if(!canStep(here,middle,length/2)||!canStep(middle,gridSample((x+dx)*2,(z+dz)*2),length/2))continue;
    cost.set(next,g);parent.set(next,key);open.push(next,g+estimate(x+dx,z+dz));
   }
  }
  const cells=[];for(let k=best;k!==start;k=parent.get(k))cells.push({x:Math.floor(k/SPAN)-OFFSET,z:k%SPAN-OFFSET});
  return {cells:cells.reverse(),reached:bestLeft===0};
 }
 // Drop waypoints that can be skipped in a straight line.
 function straighten(x,z,cells){
  const out=[];let from={x,z},i=0;
  while(i<cells.length){let far=i;for(let step=8;step>=1;step>>=1)while(far+step<cells.length&&lineClear(from.x,from.z,cells[far+step].x,cells[far+step].z))far+=step;out.push(cells[far]);from=cells[far];i=far+1;}
  return out;
 }
 function plan(s,m,tx,tz){
  s.age=0;s.goalX=tx;s.goalZ=tz;
  // Once on a detour, look farther before leaving it, or the two choices alternate.
  const distance=Math.hypot(tx-m.x,tz-m.z),near=Math.min(1,(s.path?.length?PLAN_RANGE:LOOK_AHEAD)/(distance||1)),reach=Math.min(1,PLAN_RANGE/(distance||1));
  if(!s.avoid.size&&lineClear(m.x,m.z,m.x+(tx-m.x)*near,m.z+(tz-m.z)*near)){s.path=null;return;}
  s.path=null;
  const found=search(m.x,m.z,m.x+(tx-m.x)*reach,m.z+(tz-m.z)*reach,s.avoid);
  if(!found.cells.length)return;
  s.path=straighten(m.x,m.z,found.cells);
  if(found.reached&&reach===1)s.path[s.path.length-1]={x:tx,z:tz};
 }
 // If the body has barely moved, the cells ahead are not passable after all.
 function watchProgress(s,m,dt){
  s.avoidLeft=Math.max(0,s.avoidLeft-dt);if(!s.avoidLeft)s.avoid.clear();
  s.window+=dt;if(s.window<.5)return;
  const moved=Math.hypot(m.x-s.markX,m.z-s.markZ),stuck=moved<s.window*.8;s.window=0;s.markX=m.x;s.markZ=m.z;
  if(!stuck||!s.aim)return;
  const dx=s.aim.x-m.x,dz=s.aim.z-m.z,d=Math.hypot(dx,dz);if(d<.6)return;
  for(const reach of [1,1.7])s.avoid.add(cellKey(Math.round(m.x+dx/d*reach),Math.round(m.z+dz/d*reach)));
  s.avoid.delete(cellKey(Math.round(m.x),Math.round(m.z)));s.avoidLeft=4;s.age=Infinity;
 }
 /** Next point to walk toward; detour says that the straight way is blocked. */
 return function steer(m,tx,tz,dt){
  const collision=getCollision();if(collision!==sampledCollision||samples.size>120000){samples=new Map();sampledCollision=collision;}
  let s=states.get(m);
  // A long gap in time or place means a new pursuit, a teleport or a respawn.
  if(!s||Math.hypot(m.x-s.lastX,m.z-s.lastZ)>3){s={path:null,age:Infinity,goalX:tx,goalZ:tz,avoid:new Set(),avoidLeft:0,window:0,markX:m.x,markZ:m.z,aim:null};states.set(m,s);}
  s.lastX=m.x;s.lastZ=m.z;s.age+=dt;watchProgress(s,m,dt);
  const goalMoved=Math.hypot(tx-s.goalX,tz-s.goalZ);
  if(s.age>=REPLAN_SECONDS||goalMoved>6)plan(s,m,tx,tz);
  while(s.path?.length&&Math.hypot(s.path[0].x-m.x,s.path[0].z-m.z)<.35)s.path.shift();
  s.aim=s.path?.length?s.path[0]:{x:tx,z:tz};
  return {x:s.aim.x,z:s.aim.z,detour:!!s.path?.length};
 };
}
