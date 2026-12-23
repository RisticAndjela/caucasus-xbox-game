// 'follow' beats are never announced: only steps behind Filip and a distant figure.
// Short, one-time story beats. They are queued during interactions and play only
// after the inspection screen closes. The queue is persisted with missions.
export const MISSION_SCENES={
 bag:{type:'ambush',message:'The torn strap moves. There is no wind.',sound:'footstep',fog:5},
 camera:{type:'shadow',message:'Something moves in the last frame.',sound:'static',fog:5},
 bunker:{type:'bunker',message:'Something scratches at the door.',sound:'knock',fog:0},
 station_map:{type:'fog',message:'The station has gone quiet.',sound:'static',fog:7},
 station_gear:{type:'follow',message:'',sound:'',fog:0},
 tower_log:{type:'follow',message:'',sound:'low',fog:5},
 tower_radio:{type:'ambush',message:'The static stops. Something answers.',sound:'static',fog:5},
 ridge:{type:'ambush',message:'The rope shifts. It is holding someone else’s weight.',sound:'footstep',fog:5},
 memory:{type:'follow',message:'',sound:'low',fog:0},
};
export const MISSION_SCENE_IDS=Object.keys(MISSION_SCENES);
export function queueMissionScene(missions,id){
 if(!MISSION_SCENES[id]||missions.seenScenes.includes(id)||missions.pendingScenes.includes(id))return false;
 missions.pendingScenes.push(id);return true;
}
export function createSceneTimer(){return {remaining:1.5};}
// A bunker scene waits until the player is inside; outside threats wait until
// the player is outside, and never interrupt a climb, grab, menu or inspection.
export function advanceMissionScene(missions,timer,game,dt){
 if(game.mode!=='playing'||game.climb||game.grab||!missions.pendingScenes.length)return null;
 const index=missions.pendingScenes.findIndex(id=>MISSION_SCENES[id].type==='bunker'?game.inBunker:!game.inBunker);
 if(index<0)return null;
 timer.remaining-=Math.max(0,dt);if(timer.remaining>0)return null;
 const [id]=missions.pendingScenes.splice(index,1);missions.seenScenes.push(id);timer.remaining=4;
 return {id,...MISSION_SCENES[id]};
}
