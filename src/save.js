import {validStory,NPC_IDS} from './npcs.js';
import {PROTECTED_PREY} from './prey.js';
import {createBonds,validBonds,copyBonds} from './bonds.js';
import {createTalk,validTalk,copyTalk} from './talk.js';
import {createWounds,copyWounds,validWounds} from './injury.js';
// Checkpoint-based save format. The game never serializes transient combat states.
import {START} from './world.js';
import {weatherSnapshot,restoreWeather} from './weather.js';
import {MISSION_FLAGS,MISSION_IDS,createMissionState} from './missions.js';
import {validPin,MAX_PINS} from './map-pins.js';
import {MISSION_SCENE_IDS} from './mission-horror.js';
export const SAVE_KEY='caucasus-incident-save-v1';
const clueIds=new Set(['abandoned_bag','camera','tower_note']);
const countKeys=['medkit','energy','water','stones','battery'];
function finite(v,min,max){return typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;}
function storageOrNull(){try{return globalThis.localStorage||null;}catch{return null;}}
export function snapshotGame(game){
 const camp=game.objects.find(o=>o.kind==='checkpoint'&&Math.hypot(o.x-game.checkpoint.x,o.z-game.checkpoint.z)<.1);
 const s=game.survival;return {version:1,primaryDefeated:game.monsters?.[0]?.state==='dead',victims:[...(game.victims||[])],story:{...(game.story||{})},bonds:copyBonds(game.bonds||createBonds()),talk:copyTalk(game.talk||createTalk()),missions:game.missions?{flags:[...game.missions.flags],completed:[...game.missions.completed],pendingScenes:[...(game.missions.pendingScenes||[])],seenScenes:[...(game.missions.seenScenes||[])]}:createMissionState(),pins:(game.pins||[]).map(p=>({...p})),weather:game.weather?weatherSnapshot(game.weather):null,checkpoint:camp?.id||'start',camera:game.camera==='third'?'third':'first',clues:game.clues.filter(x=>clueIds.has(x)),collected:game.objects.filter(o=>o.kind==='item'&&o.collected).map(o=>o.id),survival:{health:s.health,stamina:s.stamina,armLost:!!s.armLost,wounds:copyWounds(s.wounds),battery:s.battery,lightUpgraded:s.lightUpgraded,climbingGear:s.climbingGear,mapFragment:s.mapFragment,inventory:Object.fromEntries(countKeys.map(k=>[k,s.inventory[k]]))}};
}
export function validateSnapshot(data,objects){
 if(!data||data.version!==1||typeof data.survival!=='object'||!data.survival||!Array.isArray(data.clues)||!Array.isArray(data.collected))return null;
 const camp=objects.find(o=>o.kind==='checkpoint'&&o.id===data.checkpoint);if(data.checkpoint!=='start'&&!camp)return null;
 const s=data.survival,inv=s.inventory;if(s.armLost!==undefined&&typeof s.armLost!=='boolean')return null;const wounds=s.wounds===undefined?createWounds():s.wounds;if(!validWounds(wounds))return null;if(!inv||!finite(s.health,1,100)||!finite(s.stamina,0,100)||!finite(s.battery,0,100)||!countKeys.every(k=>Number.isInteger(inv[k])&&finite(inv[k],0,99)))return null;
 if(!['lightUpgraded','climbingGear','mapFragment'].every(k=>typeof s[k]==='boolean'))return null;
 const missions=data.missions===undefined?createMissionState():data.missions,pins=data.pins===undefined?[]:data.pins,story=data.story===undefined?{}:data.story,victims=data.victims===undefined?[]:data.victims;
 if(data.primaryDefeated!==undefined&&typeof data.primaryDefeated!=='boolean')return null;
 if(!Array.isArray(victims)||new Set(victims).size!==victims.length||!victims.every(id=>NPC_IDS.includes(id)&&!PROTECTED_PREY.has(id)))return null;
 if(!validStory(story))return null;
 const bonds=data.bonds===undefined?createBonds():data.bonds;if(!validBonds(bonds))return null;
 const talk=data.talk===undefined?createTalk():data.talk;if(!validTalk(talk))return null;
 if(!missions||!Array.isArray(missions.flags)||!Array.isArray(missions.completed)||!missions.flags.every(x=>MISSION_FLAGS.includes(x))||!missions.completed.every(x=>MISSION_IDS.includes(x))||!Array.isArray(pins)||pins.length>MAX_PINS||!pins.every(validPin)||new Set(pins.map(p=>p.id)).size!==pins.length)return null;
 const pendingScenes=missions.pendingScenes??[],seenScenes=missions.seenScenes??[];
 if(!Array.isArray(pendingScenes)||!Array.isArray(seenScenes)||pendingScenes.length>MISSION_SCENE_IDS.length||seenScenes.length>MISSION_SCENE_IDS.length||!pendingScenes.every(id=>MISSION_SCENE_IDS.includes(id))||!seenScenes.every(id=>MISSION_SCENE_IDS.includes(id))||new Set([...pendingScenes,...seenScenes]).size!==pendingScenes.length+seenScenes.length)return null;
 const itemIds=new Set(objects.filter(o=>o.kind==='item').map(o=>o.id));
 if(!data.clues.every(x=>clueIds.has(x))||!data.collected.every(x=>itemIds.has(x)))return null;
 const pos=camp?{x:camp.x,z:camp.z}:{...START};
 return {version:1,primaryDefeated:data.primaryDefeated===true,victims:victims.filter(id=>data.bonds!==undefined||id!=='trail_horse'),story:{...story},bonds:copyBonds(bonds),talk:copyTalk(talk),missions:{flags:[...new Set(missions.flags)],completed:[...new Set(missions.completed)],pendingScenes:[...pendingScenes],seenScenes:[...seenScenes]},pins:pins.map(p=>({...p})),weather:restoreWeather(data.weather),checkpoint:data.checkpoint,pos,camera:data.camera==='third'?'third':'first',clues:[...new Set(data.clues)],collected:[...new Set(data.collected)],survival:{health:s.health,stamina:s.stamina,armLost:s.armLost===true,wounds:copyWounds(wounds),battery:s.battery,lightUpgraded:s.lightUpgraded,climbingGear:s.climbingGear,mapFragment:s.mapFragment,inventory:Object.fromEntries(countKeys.map(k=>[k,inv[k]]))}};
}
export function readSave(objects,storage=storageOrNull()){try{const raw=storage?.getItem(SAVE_KEY);return raw?validateSnapshot(JSON.parse(raw),objects):null;}catch{return null;}}
export function writeSave(game,storage=storageOrNull()){try{if(!storage)return false;storage.setItem(SAVE_KEY,JSON.stringify(snapshotGame(game)));return true;}catch{return false;}}
export function clearSave(storage=storageOrNull()){try{if(!storage)return false;storage.removeItem(SAVE_KEY);return true;}catch{return false;}}
export function applySnapshot(game,saved,heightAt){
 game.victims=[...(saved.victims||[])];for(const o of game.objects)if(o.predatorId)o.predatorId=null;if(saved.primaryDefeated&&game.monsters?.length){Object.assign(game.monsters[0],{state:'dead',health:0,deathRemaining:0});if(game.horrorDirector)game.horrorDirector.remaining=120;}game.story={...(saved.story||{})};game.bonds=saved.bonds?copyBonds(saved.bonds):createBonds();game.talk=saved.talk?copyTalk(saved.talk):createTalk();if(saved.weather&&game.weather)game.weather=saved.weather;game.missions={flags:[...saved.missions.flags],completed:[...saved.missions.completed],pendingScenes:[...saved.missions.pendingScenes],seenScenes:[...saved.missions.seenScenes]};game.pins=saved.pins.map(p=>({...p}));game.checkpoint={...saved.pos};game.x=saved.pos.x;game.z=saved.pos.z;game.y=heightAt(game.x,game.z)+1.75;game.vy=0;game.grounded=true;game.camera=saved.camera;game.clues=[...saved.clues];
 for(const o of game.objects)if(o.kind==='item')o.collected=saved.collected.includes(o.id);
 Object.assign(game.survival,saved.survival);game.survival.inventory={...saved.survival.inventory};game.survival.wounds=copyWounds(saved.survival.wounds);game.survival.lightMode=0;game.survival.healing=0;game.survival.hydration=0;
}
