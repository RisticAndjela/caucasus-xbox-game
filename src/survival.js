import {createWounds,dressWounds} from './injury.js';
// Tunable, deterministic player resources. Time is measured in seconds.
export const MAX_STAT=100;
export function createSurvival(){return {health:100,stamina:100,armLost:false,wounds:createWounds(),healing:0,hydration:0,battery:100,lightMode:0,lightUpgraded:false,climbingGear:false,mapFragment:false,inventory:{medkit:1,energy:1,water:1,stones:5,battery:1}};}
export function healthStatus(s){return s.health>65?'HEALTHY':s.health>30?'INJURED':'CRITICAL';}
export function healthSpeed(s){return s.health>65?1:s.health>30?.84:.67;}
// Filip can always run. Wounds slow him instead, from full speed down to half.
export function runFactor(s){return .5+.5*Math.max(0,Math.min(1,s.health/MAX_STAT));}
export function damage(s,amount){s.healing=0;s.health=Math.max(0,Math.min(MAX_STAT,s.health-Math.max(0,amount)));return s.health<=0;}
export function useItem(s,id){
 if(id==='medkit'){
  if(s.healing>0||s.health>=MAX_STAT||s.inventory.medkit<1)return false;
  s.healing=2.5;return true;
 }
 if(!Object.hasOwn(s.inventory,id)||s.inventory[id]<1)return false;
 if(id==='energy'){if(s.stamina>=99)return false;s.inventory.energy--;s.stamina=Math.min(MAX_STAT,s.stamina+45);return true;}
 if(id==='water'){s.inventory.water--;s.hydration=45;s.stamina=Math.min(MAX_STAT,s.stamina+12);return true;}
 return false;
}
export function addItem(s,id){
 if(Object.hasOwn(s.inventory,id)){s.inventory[id]++;return true;}
 if(id==='lamp'){s.lightUpgraded=true;return true;}
 if(id==='climbingGear'){s.climbingGear=true;return true;}
 if(id==='mapFragment'){s.mapFragment=true;return true;}
 return false;
}
export function cycleLight(s){if(s.battery<=0&&s.inventory.battery<=0){s.lightMode=0;return false;}s.lightMode=(s.lightMode+1)%3;return true;}
export function advanceSurvival(s,dt,activity={}){
 const step=Math.max(0,Math.min(.1,dt));
 if(s.healing>0){s.healing=Math.max(0,s.healing-step);if(s.healing===0){s.inventory.medkit=Math.max(0,s.inventory.medkit-1);s.health=Math.min(MAX_STAT,s.health+50);dressWounds(s);}}
 // Stamina is spent on climbing and the sabre; it returns slowest while running.
 s.stamina=Math.min(MAX_STAT,s.stamina+(!activity.moving?11:activity.sprinting?3:6)*(s.hydration>0?1.5:1)*step);
 s.hydration=Math.max(0,s.hydration-step);
 if(s.lightMode){s.battery=Math.max(0,s.battery-(s.lightMode===2?.12:.06)*step);if(s.battery<=0){if(s.inventory.battery>0){s.inventory.battery--;s.battery=100;}else{s.lightMode=0;}}}
}
