import {Geometry,groundHeightAt} from './world.js';
import {block,dice,face,paint} from './buildings.js';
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
/** Furniture that a person cannot walk through, inside a shelter. */
export const bunkerFurniture=b=>[{minX:b.x-3.55,maxX:b.x-2.55,minZ:b.z-3.3,maxZ:b.z-1.2},{minX:b.x+2.9,maxX:b.x+3.55,minZ:b.z-1.7,maxZ:b.z-.7},{minX:b.x+2.6,maxX:b.x+3.55,minZ:b.z+2.55,maxZ:b.z+3.55},{minX:b.x-3.55,maxX:b.x-2.9,minZ:b.z+1.05,maxZ:b.z+2.35}];
export function insideBunker(x,z,bunkers=BUNKERS){return bunkers.find(b=>Math.abs(x-b.x)<3.4&&Math.abs(z-b.z)<3.4)||null;}
// The whole building, doorway included, with the clearance the walls keep.
export function onBunkerFootprint(x,z,bunkers=BUNKERS){return bunkers.some(b=>Math.abs(x-b.x)<4.27&&Math.abs(z-b.z)<4.27);}
export function nearBunker(x,z,bunkers=BUNKERS){return bunkers.some(b=>Math.abs(x-b.x)<6&&Math.abs(z-b.z)<6);}
/** Poured concrete that has stood for decades: a sunken look, a heavy lid with soil on it, a rusted frame. */
export function makeBunkerGeometry(bunkers=BUNKERS){const g=new Geometry();for(const [i,b] of bunkers.entries()){const r=dice(60+i*11),put=(x,y,z,w,h,d,o)=>block(g,b.x+x,b.y+y,b.z+z,w,h,d,{light:.62,shift:0,...o});
 for(const w of bunkerWalls(b)){const x=(w.minX+w.maxX)/2-b.x,z=(w.minZ+w.maxZ)/2-b.z,dx=w.maxX-w.minX,dz=w.maxZ-w.minZ;put(x,-1,z,dx,1.35,dz,{sky:.55,light:.42});put(x,.35,z,dx,2.3,dz,{sky:.9});put(x,2.65,z,dx,.9,dz,{sky:.6,light:.55});}
 // The lid, cast in slabs that no longer meet, and a lower step round the foot.
 for(let k=0;k<3;k++)put(-2.95+k*2.95,3.5+r()*.05,0,2.92,.42,8.9,{light:.5+r()*.15,shift:r()});put(0,2.65,3.8,2.62,.88,.55,{light:.55});
 for(const s of [-1,1]){put(s*1.42,-.6,4.02,.30,3.3,.62,{light:.5,shift:r()});put(s*4.05,-1,-.2,.45,1.35,7.2,{light:.45,shift:r()});put(s*2.6,.9,4.02,.12,1.2,.10,{light:.2});}
 // The floor follows the ground, which has moved under it.
 const at=(u,v)=>{const X=b.x+u,Z=b.z+v;return [X,groundHeightAt(X,Z)+.035,Z];};for(let u=-3.6;u<3.5;u+=1.2)for(let v=-3.6;v<4.1;v+=1.2){const m=(u>-3.7&&u<3.5)?.24+r()*.05:.24,q=(X,Z)=>paint(Math.min(1,.35+.65*Math.min(3.6-Math.abs(X),Z>2.4?1:3.6-Math.abs(Z))),m);face(g,at(u,v+1.2),at(u+1.2,v+1.2),at(u+1.2,v),at(u,v),q(u,v+1.2),q(u+1.2,v+1.2),q(u+1.2,v),q(u,v));}
 // Ribs under the ceiling and two pipes that lead nowhere.
 for(const z of [-2.2,0,2.2])put(0,3.24,z,7.1,.26,.26,{sky:.5,light:.45,shift:r()});for(const [z,y] of [[-3.38,2.7],[-3.40,2.45]])put(0,y,z,7.1,.11,.11,{sky:.5,light:.22});}
 return g;}
// Someone already inside a wall may move along or out, never deeper.
const wallDepth=(w,x,z)=>Math.min(x-w.minX,w.maxX-x,z-w.minZ,w.maxZ-z)+.28;
export function resolveBunkerMotion(x,z,dx,dz,bunkers=BUNKERS){
 const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15)),sx=dx/count,sz=dz/count;let px=x,pz=z,blocked=false;
 function allows(nx,nz){for(const b of bunkers){if(Math.abs(nx-b.x)>5||Math.abs(nz-b.z)>5)continue;for(const w of [...bunkerWalls(b),...bunkerFurniture(b)]){const next=wallDepth(w,nx,nz);if(next>0&&next>wallDepth(w,px,pz)+1e-9)return false;}}return true;}
 for(let i=0;i<count;i++){if(allows(px+sx,pz+sz)){px+=sx;pz+=sz;}else{blocked=true;if(allows(px+sx,pz))px+=sx;if(allows(px,pz+sz))pz+=sz;}}
 return {x:px,z:pz,blocked};
}
