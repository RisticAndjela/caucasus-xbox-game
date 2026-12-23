import {writeSave} from './save.js';
const MODES=new Set(['day','sunset','night','storm','snow']);
export function getPreviewMode(search){try{const value=new URLSearchParams(search||'').get('weather');return MODES.has(value)?value:null;}catch{return null;}}
export function applyWeatherPreview(w,mode){
 const values={day:{hour:14,type:'clear',index:4,stage:5,cloud:.12,rain:0,snow:0,wind:.12},sunset:{hour:18,type:'cloudy',index:0,stage:5,cloud:.3,rain:0,snow:0,wind:.2},night:{hour:23,type:'cloudy',index:0,stage:5,cloud:.3,rain:0,snow:0,wind:.2},storm:{hour:23,type:'storm',index:2,stage:2,cloud:1,rain:1,snow:0,wind:1},snow:{hour:12,type:'snow',index:3,stage:3,cloud:.9,rain:0,snow:1,wind:.8}};
 if(!values[mode])return false;Object.assign(w,values[mode],{remaining:60,flash:0,flashAge:-1,flashIn:3,thunderDelay:-1,apparitionSeen:false});return true;
}
export function saveProgress(game,previewMode,storage){if(previewMode)return false;return storage===undefined?writeSave(game):writeSave(game,storage);}

export function getScarePreview(search){try{return new URLSearchParams(search||'').get('scare')==='transformation';}catch{return false;}}
export function prepareScarePreview(game,groundHeightAt,createEnemy){
 game.x=0;game.z=520;game.y=groundHeightAt(game.x,game.z)+1.75;game.yaw=0;game.pitch=-.05;game.camera='first';game.story={...(game.story||{}),hiker:'approach'};
 const m=createEnemy({id:'preview_impostor',x:0,z:512});Object.assign(m,{state:'transforming',timer:4,transformDuration:4,transformRole:'hiker',transformNpcId:'hiker',heading:0,vanishCooldown:8});game.monsters.splice(0,game.monsters.length,m);game.monster=m;if(game.horrorDirector)game.horrorDirector.remaining=99999;return m;
}
