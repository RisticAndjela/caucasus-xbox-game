import {HALF,WORLD_SIZE} from './world.js';
export const MAX_PINS=30,MAX_PIN_NAME=24;
export const MAP_KEYBOARD=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZČĆŽŠĐ0123456789','SPACE'];
export function mapLayout(width,height){const side=Math.min(height-38,width-60);return {side,left:(width-side)/2,top:(height-side)/2};}
export function worldToMap(x,z,width,height){const {side,left,top}=mapLayout(width,height);return {x:left+(x/WORLD_SIZE+.5)*side,y:top+(z/WORLD_SIZE+.5)*side};}
export function mapToWorld(x,y,width,height){const {side,left,top}=mapLayout(width,height);if(x<left||x>left+side||y<top||y>top+side)return null;return {x:Math.round(((x-left)/side-.5)*WORLD_SIZE),z:Math.round(((y-top)/side-.5)*WORLD_SIZE)};}
// Canvas uses object-fit:contain; account for letterboxing and CSS scaling.
export function clientToMap(clientX,clientY,rect,width,height){const scale=Math.min(rect.width/width,rect.height/height);if(!(scale>0))return null;const ox=(rect.width-width*scale)/2,oy=(rect.height-height*scale)/2;return mapToWorld((clientX-rect.left-ox)/scale,(clientY-rect.top-oy)/scale,width,height);}
export function cleanPinName(name){return typeof name==='string'?Array.from(name.replace(/[\u0000-\u001f\u007f]/g,'').trim()).slice(0,MAX_PIN_NAME).join(''):'';}
export function validPin(pin){return !!pin&&typeof pin.id==='string'&&/^p[0-9]{1,6}$/.test(pin.id)&&Number.isFinite(pin.x)&&Math.abs(pin.x)<=HALF&&Number.isFinite(pin.z)&&Math.abs(pin.z)<=HALF&&typeof pin.name==='string'&&pin.name===cleanPinName(pin.name)&&pin.name.length>0;}
export function closestPin(pins,x,z,radius=55){let closest=null,best=radius;for(const p of pins){const d=Math.hypot(p.x-x,p.z-z);if(d<best){best=d;closest=p;}}return closest;}
export function savePin(pins,coords,name,id=null){const clean=cleanPinName(name);if(!clean)return {error:'Enter a name for the pin.'};if(!Number.isFinite(coords.x)||!Number.isFinite(coords.z)||Math.abs(coords.x)>HALF||Math.abs(coords.z)>HALF)return {error:'Choose a point on the map.'};
 const existing=id&&pins.find(p=>p.id===id);if(id&&!existing)return {error:'Pin no longer exists.'};if(existing){existing.name=clean;return {pin:existing};}
 if(pins.length>=MAX_PINS)return {error:`Maximum ${MAX_PINS} pins.`};let n=1;while(pins.some(p=>p.id==='p'+n))n++;const pin={id:'p'+n,x:Math.round(coords.x),z:Math.round(coords.z),name:clean};pins.push(pin);return {pin};}
export function deletePin(pins,id){const i=pins.findIndex(p=>p.id===id);if(i<0)return false;pins.splice(i,1);return true;}
