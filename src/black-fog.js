// TEMPORARY stand-in for the graphics thread's module.
export const createBlackFog=()=>({level:0,source:null,left:0,radius:34});
export function callBlackFog(f,source,{seconds=25,radius=34}={}){f.source=source;f.left=seconds;f.radius=radius;}
export function releaseBlackFog(f){f.left=0;}
export function advanceBlackFog(f,dt){f.left=Math.max(0,f.left-dt);f.level=Math.max(0,Math.min(1,f.level+(f.left>0?dt/2.5:-dt/4)));}
export function blackFogAt(f,x,z){if(!f.source)return 0;const d=Math.hypot(x-f.source.x,z-f.source.z);return f.level*Math.max(0,Math.min(1,(f.radius-d)/10));}
