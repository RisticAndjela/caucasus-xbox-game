import {RAVE,FALLEN_SPEAKER} from './dread-world.js';
import {groundHeightAt,LANDMARKS} from './world.js';
import {HIDEOUT_SOLIDS} from './hiding.js';
import {WINTER_SOLIDS} from './winter.js';
import {HOUSES,TOWER_DOOR} from './buildings.js';
import {THING_SOLIDS} from './things.js';
import {RAMPS} from './sled-run.js';
import {BUNKERS,bunkerWalls} from './bunkers.js';
// Simple solid footprints matching the new landmark meshes; the chapel is decorative, not enterable.
// height is how far each one rises above the ground, for sight lines and the camera.
export const LANDMARK_SOLIDS=[{x:-1085,z:205,halfX:6,halfZ:6,height:29},{x:-925,z:235,halfX:6,halfZ:6,height:29},{x:-1080,z:355,halfX:9,halfZ:6},
 // Solid stage backdrop, deck console, speaker stacks and truss supports.
 {x:RAVE.x,z:RAVE.z-10,halfX:29,halfZ:.275,height:12},{x:RAVE.x,z:RAVE.z+1,halfX:4.5,halfZ:1.25,height:1.35},
 ...[-1,1].map(side=>({x:RAVE.x+side*23,z:RAVE.z+1,halfX:2,halfZ:1.5,height:5.8})),
 ...[-28,-20,20,28].flatMap(dx=>[-9,9].map(dz=>({x:RAVE.x+dx,z:RAVE.z+dz,halfX:.35,halfZ:.35,height:15}))),
 // The box that fell from the left stack, and the two lengths of rail that still stand.
 {x:FALLEN_SPEAKER.x,z:FALLEN_SPEAKER.z,halfX:1.8,halfZ:.85,height:1.4},{x:RAVE.x-19.2,z:RAVE.z+13.75,halfX:2.5,halfZ:.12,height:1.1},
 // Cabins at the camp, village and weather station: the footprints of the houses in buildings.js.
 ...HOUSES.map(h=>({x:h.x,z:h.z,halfX:9,halfZ:6.5,height:10})),
 // Old tower: four walls around an open floor, with its doorway to the south.
 {x:-620,z:-773,halfX:15,halfZ:2,height:48},...[-1,1].flatMap(side=>[{x:-620+side*13,z:-760,halfX:2,halfZ:13,height:48},{x:-620+side*(15+TOWER_DOOR)/2,z:-747,halfX:(15-TOWER_DOOR)/2,halfZ:2,height:48}]),
 // Wooden signposts beside the named places, and the summit cross. The village
 // signpost stands inside a cabin, so that cabin already covers it.
 ...LANDMARKS.filter(p=>p.type!=='tower'&&p.type!=='summit'&&p.type!=='ruins').map(p=>({x:p.x+20,z:p.z,halfX:.5,halfZ:.5,height:9})),
 {x:0,z:-1160,halfX:.85,halfZ:.85,height:22},
 // The laid table, the scale, the wreck beyond the ridge and the two cellars.
 // The boards on the way down from the ridge.
 ...RAMPS.map(r=>({x:r.x-r.dx*.4,z:r.z-r.dz*.4,halfX:1.7,halfZ:1.7,height:.9})),
 ...WINTER_SOLIDS,...HIDEOUT_SOLIDS,...THING_SOLIDS];
export function insideLandmark(x,z,pad=.3){return LANDMARK_SOLIDS.some(b=>Math.abs(x-b.x)<b.halfX+pad&&Math.abs(z-b.z)<b.halfZ+pad);}
export function resolveLandmarkMotion(x,z,dx,dz){const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15)),sx=dx/count,sz=dz/count;let px=x,pz=z,blocked=false;
 // Someone already inside may move along or out, never deeper.
 const depth=(b,a,c)=>Math.min(b.halfX+.3-Math.abs(a-b.x),b.halfZ+.3-Math.abs(c-b.z));
 const allows=(nx,nz)=>LANDMARK_SOLIDS.every(b=>{const next=depth(b,nx,nz);return next<=0||next<=depth(b,px,pz)+1e-9;});
 for(let i=0;i<count;i++){if(allows(px+sx,pz+sz)){px+=sx;pz+=sz;}else{blocked=true;if(allows(px+sx,pz))px+=sx;if(allows(px,pz+sz))pz+=sz;}}return {x:px,z:pz,blocked};}

// The same buildings and bunkers as upright boxes, for sight lines and the camera.
export const SOLID_BOXES=[
 ...LANDMARK_SOLIDS.map(b=>{const y=groundHeightAt(b.x,b.z);return {minX:b.x-b.halfX,maxX:b.x+b.halfX,minY:y-6,maxY:y+b.height,minZ:b.z-b.halfZ,maxZ:b.z+b.halfZ};}),
 ...BUNKERS.flatMap(b=>[...bunkerWalls(b).map(w=>({...w,minY:b.y-1,maxY:b.y+3.5})),{minX:b.x-4.35,maxX:b.x+4.35,minY:b.y+3.5,maxY:b.y+4,minZ:b.z-4.35,maxZ:b.z+4.35}])];
/** How far along a-b (0 to 1) the first solid box is hit; 1 when nothing is in the way. */
export function firstSolidHit(a,b,boxes=SOLID_BOXES,pad=0){
 let hit=1;
 for(const box of boxes){let enter=0,leave=1;
  for(const [from,to,min,max] of [[a.x,b.x,box.minX-pad,box.maxX+pad],[a.z,b.z,box.minZ-pad,box.maxZ+pad],[a.y,b.y,box.minY-pad,box.maxY+pad]]){
   const d=to-from;if(Math.abs(d)<1e-9){if(from<=min||from>=max){enter=2;break;}continue;}
   const t0=(min-from)/d,t1=(max-from)/d;enter=Math.max(enter,Math.min(t0,t1));leave=Math.min(leave,Math.max(t0,t1));if(enter>leave)break;
  }
  if(enter<=leave&&enter<hit)hit=enter;
 }
 return hit;
}
