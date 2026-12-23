// A bank of black fog that comes with a creature and hides it. The player sees it
// roll in between the trees and knows that something is inside; nothing announces it.
import {onBunkerFootprint} from './bunkers.js';
const smooth=t=>t*t*(3-2*t),clamp=v=>Math.max(0,Math.min(1,v));
const RISE=2.5,FALL=5.5,DRIFT=8.5;
export function createBlackFog(){return {level:0,x:0,z:0,radius:34,wanted:34,source:null,remaining:0};}
/** Rolls in around a source, a creature or a bare spot, and stays with it. */
export function callBlackFog(fog,source,{seconds=25,radius=34}={}){
 if(fog.level<.02){fog.x=source.x;fog.z=source.z;fog.radius=radius;}
 fog.source=source;fog.remaining=seconds;fog.wanted=radius;return fog;
}
export function releaseBlackFog(fog){fog.remaining=0;fog.source=null;return fog;}
/** It reaches out from its source towards the player, faster than a man walks. */
export function advanceBlackFog(fog,player,dt){
 fog.remaining=Math.max(0,fog.remaining-dt);if(!fog.remaining)fog.source=null;
 fog.level=clamp(fog.level+dt*(fog.source?1/RISE:-1/FALL));if(!fog.source)return fog;
 fog.radius+=(fog.wanted-fog.radius)*Math.min(1,dt*.8);
 const gx=player.x-fog.source.x,gz=player.z-fog.source.z,gap=Math.hypot(gx,gz)||1,lean=Math.min(gap*.4,fog.radius*.55)/gap;
 const dx=fog.source.x+gx*lean-fog.x,dz=fog.source.z+gz*lean-fog.z,d=Math.hypot(dx,dz),step=Math.min(d,DRIFT*dt);
 if(d>0){fog.x+=dx/d*step;fog.z+=dz/d*step;}return fog;
}
/** 0 in clear air and in a bunker, 1 where one sees only a few meters. */
export function blackFogAt(fog,x,z){if(onBunkerFootprint(x,z))return 0;const d=Math.hypot(x-fog.x,z-fog.z)/fog.radius;return smooth(fog.level)*smooth(clamp((1.35-d)/.75));}
/** What the shaders need: the middle of the bank with its radius, and its density. */
export function blackFogLook(fog,ground){const s=smooth(fog.level);return {bank:[fog.x,ground+3,fog.z,fog.radius*(.45+.55*s)],thick:s*.34};}
