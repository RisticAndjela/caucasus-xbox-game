import {resolveLandmarkMotion} from './landmarks.js';
import {resolveBunkerMotion,onBunkerFootprint} from './bunkers.js';
import {resolveTreeMotion} from './foliage.js';
import {moveAcrossSurface,surfaceHeightAt} from './climbing.js';
import {resolveCoverMotion,resolveCircleMotion} from './stealth.js';
// Monsters use the same solids as the player. Small sidesteps help around edges.
export function resolvePursuerMotion(x,z,dx,dz,{terrain,collision,trees,covers=[],airborne=false,height=0,keepOutOfBunkers=false,bodies=[]}){
 const feetY=surfaceHeightAt(x,z,terrain,collision)+Math.max(0,height);
 // Creatures stop at a shelter's open doorway. One that is already inside may leave.
 const sealed=keepOutOfBunkers&&!onBunkerFootprint(x,z);
 function attempt(ax,az){const b=resolveBunkerMotion(x,z,ax,az),landmark=resolveLandmarkMotion(x,z,b.x-x,b.z-z),tree=resolveTreeMotion(x,z,landmark.x-x,landmark.z-z,trees,1.15),rock=resolveCoverMotion(x,z,tree.x-x,tree.z-z,covers),cover=resolveCircleMotion(x,z,rock.x-x,rock.z-z,bodies);
  const result=moveAcrossSurface({x,z,feetY,grounded:!airborne,dx:cover.x-x,dz:cover.z-z,terrain,collision,canScramble:()=>true});
  if(sealed&&onBunkerFootprint(result.x,result.z))return {x,z,blocked:true};
  return {x:result.x,z:result.z,blocked:b.blocked||landmark.blocked||tree.blocked||rock.blocked||cover.blocked||result.blocked};}
 const direct=attempt(dx,dz),wanted=Math.hypot(dx,dz),travel=Math.hypot(direct.x-x,direct.z-z);
 if(!wanted||airborne||travel>wanted*.65)return direct;
 const c=.766,s=.643;let best=direct,bestDistance=travel;
 for(const sign of [-1,1]){const ax=(dx*c-dz*s*sign),az=(dx*s*sign+dz*c),candidate=attempt(ax,az),moved=Math.hypot(candidate.x-x,candidate.z-z);if(moved>bestDistance+.001){best=candidate;bestDistance=moved;}}
 return best;
}
