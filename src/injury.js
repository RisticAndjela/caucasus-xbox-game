// Injuries persist for the rest of this expedition and are distinct from health.
export function loseLeftArm(s){if(s.armLost)return false;s.armLost=true;return true;}
export function rockClimbGrips(s){return s.armLost?7:5;}
export function rockGripCost(s){return s.armLost?4:3;}
export function applyClimbGrip(climb,s,side){
 if(!climb||climb.type!=='rock'||(side!==-1&&side!==1)||climb.expectedSide===side||s.stamina<rockGripCost(s))return false;
 s.stamina-=rockGripCost(s);climb.expectedSide=side;climb.grips=(climb.grips||0)+1;climb.targetElapsed=climb.grips>=rockClimbGrips(s)?climb.duration:Math.min(climb.duration,(climb.targetElapsed||0)+climb.duration/rockClimbGrips(s));return true;
}
