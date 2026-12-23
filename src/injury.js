// Injuries persist for the rest of this expedition and are distinct from health.
export function loseLeftArm(s){if(s.armLost)return false;s.armLost=true;return true;}
// What a creature's heavy blow leaves on Filip's body for the rest of the game.
// First aid only ties a rag over it. Each place is painted in src/shaders.js.
export const WOUND_PLACES=['shoulder','thigh','forearm','head','side','shin'],HEAVY_BLOW=20,MAX_BLOWS=9;
export function createWounds(){return {blows:0,marks:[]};}
/** A new place while there is one; after that the oldest bandage is torn off again. */
export function takeWound(s,amount){
 if(amount<HEAVY_BLOW)return null;const w=s.wounds||(s.wounds=createWounds());w.blows=Math.min(MAX_BLOWS,w.blows+1);
 const at=WOUND_PLACES.find(p=>!w.marks.some(m=>m.at===p));if(at){w.marks.push({at,dressed:false});return at;}
 const i=w.marks.findIndex(m=>m.dressed);if(i<0)return null;const [mark]=w.marks.splice(i,1);w.marks.push({at:mark.at,dressed:false});return mark.at;
}
export function dressWounds(s){for(const m of s.wounds?.marks||[])m.dressed=true;}
export function copyWounds(w){return {blows:w?.blows||0,marks:(w?.marks||[]).map(m=>({at:m.at,dressed:m.dressed}))};}
export function validWounds(w){return !!w&&Number.isInteger(w.blows)&&w.blows>=0&&w.blows<=MAX_BLOWS&&Array.isArray(w.marks)&&w.marks.every(m=>m&&WOUND_PLACES.includes(m.at)&&typeof m.dressed==='boolean')&&new Set(w.marks.map(m=>m.at)).size===w.marks.length;}
/** For the shader: 0 whole, 1 open, 2 bandaged, one per place; and how dirty he is. */
export function woundLook(s){const marks=s.wounds?.marks||[];return {places:WOUND_PLACES.map(p=>{const m=marks.find(m=>m.at===p);return m?m.dressed?2:1:0;}),grime:Math.min(1,(s.wounds?.blows||0)*.14+(s.armLost?.2:0)),stump:s.armLost?1:0};}
export function rockClimbGrips(s){return s.armLost?7:5;}
export function rockGripCost(s){return s.armLost?4:3;}
export function applyClimbGrip(climb,s,side){
 if(!climb||climb.type!=='rock'||(side!==-1&&side!==1)||climb.expectedSide===side||s.stamina<rockGripCost(s))return false;
 s.stamina-=rockGripCost(s);climb.expectedSide=side;climb.grips=(climb.grips||0)+1;climb.targetElapsed=climb.grips>=rockClimbGrips(s)?climb.duration:Math.min(climb.duration,(climb.targetElapsed||0)+climb.duration/rockClimbGrips(s));return true;
}
