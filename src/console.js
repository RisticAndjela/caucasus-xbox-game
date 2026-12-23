// Playing in Microsoft Edge on an Xbox, where the browser shares the controller:
// holding Menu switches between a cursor and game controls, View can take focus
// away from the page, and B may go back. Nothing here runs in other browsers.
export const isConsole=agent=>/\bXbox\b/i.test(agent||'');
// What the player has to do before the controller reaches the game, if anything.
export function consoleHint({onConsole,connected,focused}){
 if(!onConsole)return '';
 if(!focused)return 'The game lost the controller. Press the Xbox button twice to get it back';
 return connected?'':'Hold Menu ☰ and choose “Use game controls”, then press A';
}
// Pressing B in the game must not leave the page. The title screen can still be left.
export function keepPageOpen({onConsole,playing,history=globalThis.history,listen=globalThis.addEventListener}){
 if(!onConsole||!history?.pushState)return {hold(){}};
 let held=false;const hold=()=>{if(held)return;held=true;history.pushState({game:true},'');};
 listen?.call(globalThis,'popstate',()=>{held=false;if(playing())hold();});
 return {hold};
}
// The browser may turn controller buttons into key presses of its own.
export const isPadKey=event=>/^Gamepad/.test(event.key||'')||(event.keyCode>=195&&event.keyCode<=218);
