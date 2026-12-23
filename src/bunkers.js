import {Geometry,groundHeightAt} from './world.js';
// Compact shelters beside different routes, kept away from obstacles and landmarks.
export const BUNKERS=[[-238,199],[-519,124],[-286,-922],[43,-109],[400,729],[900,647],[618,623]].map(([x,z],i)=>({id:'bunker_'+i,x,z,y:groundHeightAt(x,z)}));
// Each building is 8x8m with an open, 2.6m-wide entrance on its south side.
export function bunkerWalls(b){return [
 {minX:b.x-4,maxX:b.x-3.55,minZ:b.z-4,maxZ:b.z+4},
 {minX:b.x+3.55,maxX:b.x+4,minZ:b.z-4,maxZ:b.z+4},
 {minX:b.x-4,maxX:b.x+4,minZ:b.z-4,maxZ:b.z-3.55},
 {minX:b.x-4,maxX:b.x-1.3,minZ:b.z+3.55,maxZ:b.z+4},
 {minX:b.x+1.3,maxX:b.x+4,minZ:b.z+3.55,maxZ:b.z+4}
];}
export function insideBunker(x,z,bunkers=BUNKERS){return bunkers.find(b=>Math.abs(x-b.x)<3.4&&Math.abs(z-b.z)<3.4)||null;}
// The whole building, doorway included, with the clearance the walls keep.
export function onBunkerFootprint(x,z,bunkers=BUNKERS){return bunkers.some(b=>Math.abs(x-b.x)<4.27&&Math.abs(z-b.z)<4.27);}
export function nearBunker(x,z,bunkers=BUNKERS){return bunkers.some(b=>Math.abs(x-b.x)<6&&Math.abs(z-b.z)<6);}
export function makeBunkerGeometry(bunkers=BUNKERS){const g=new Geometry();for(const b of bunkers){for(const w of bunkerWalls(b))g.box((w.minX+w.maxX)/2,b.y-1,(w.minZ+w.maxZ)/2,w.maxX-w.minX,4.5,w.maxZ-w.minZ,[.25,.28,.25]);g.box(b.x,b.y+3.5,b.z,8.7,.5,8.7,[.20,.23,.21]);g.box(b.x,b.y+2.65,b.z+3.98,2.6,.9,.45,[.24,.27,.24]);}return g;}
// Someone already inside a wall may move along or out, never deeper.
const wallDepth=(w,x,z)=>Math.min(x-w.minX,w.maxX-x,z-w.minZ,w.maxZ-z)+.28;
export function resolveBunkerMotion(x,z,dx,dz,bunkers=BUNKERS){
 const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15)),sx=dx/count,sz=dz/count;let px=x,pz=z,blocked=false;
 function allows(nx,nz){for(const b of bunkers){if(Math.abs(nx-b.x)>5||Math.abs(nz-b.z)>5)continue;for(const w of bunkerWalls(b)){const next=wallDepth(w,nx,nz);if(next>0&&next>wallDepth(w,px,pz)+1e-9)return false;}}return true;}
 for(let i=0;i<count;i++){if(allows(px+sx,pz+sz)){px+=sx;pz+=sz;}else{blocked=true;if(allows(px+sx,pz))px+=sx;if(allows(px,pz+sz))pz+=sz;}}
 return {x:px,z:pz,blocked};
}
