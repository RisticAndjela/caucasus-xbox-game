// Development only: ?location=... in the address starts the game at a chosen place.
// Nothing in the game mentions it, and like the other previews it never writes a save.
import {LANDMARKS,START,clampWorld} from './world.js';
import {BUNKERS,bunkerWalls,bunkerFurniture} from './bunkers.js';
import {insideLandmark} from './landmarks.js';
const simple=text=>String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');
// A game served from this same computer listens. Anywhere else it takes a secret word as well,
// of which only a slow fingerprint is kept here; without it this is an ordinary unknown address.
const OWN_COMPUTER=new Set(['localhost','127.0.0.1','[::1]']),ROUNDS=600000;
const FINGERPRINT={salt:'945d61ee26251f8e9823c9375ed930e5',hash:'0a21fc2cdea31cb9532f5027852a8e5120ff33901d6062cd22067e0ad3a042ff'};
const bytes=hex=>Uint8Array.from(hex.match(/../g),h=>parseInt(h,16));
export async function wordFingerprint(word,salt){const {subtle}=globalThis.crypto,key=await subtle.importKey('raw',new TextEncoder().encode(simple(word)),'PBKDF2',false,['deriveBits']);
 return [...new Uint8Array(await subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(salt),iterations:ROUNDS},key,256))].map(b=>b.toString(16).padStart(2,'0')).join('');}
/** What the address asks for, or null. */
export async function getLocationPreview(search,host,known=FINGERPRINT){try{const q=new URLSearchParams(search||''),place=(q.get('location')??q.get('exact-location'))?.trim();if(!place)return null;
 if(OWN_COMPUTER.has(host))return place;const word=q.get('word');return word&&await wordFingerprint(word,known.salt)===known.hash?place:null;}catch{return null;}}
/** The address once Filip is there: a drop-off point, used once and kept nowhere. Until he enters, the
 * page can be refreshed. The weather goes too, or a later refresh would look like a drop at the start. */
export function withoutLocation(href){const url=new URL(href);url.searchParams.delete('location');url.searchParams.delete('exact-location');url.searchParams.delete('word');url.searchParams.delete('weather');return url.pathname+url.search+url.hash;}
// How far to stand from what was asked for, so that it is in the picture.
const BACK={npc:3.5,passage:1.5,hideout:2.5,climb:2.5};
/** Everything that can be named: the player's own pins first, then the map, then things and people. */
export function namedPlaces(objects=[],pins=[]){return [
 ...pins.map(p=>({id:p.name,name:p.name,x:p.x,z:p.z,back:0})),
 {id:'start',name:'Start',...START,back:0},
 ...LANDMARKS.map(p=>({id:p.id,name:p.name,x:p.x,z:p.z,back:p.type==='summit'?8:22})),
 ...BUNKERS.map((b,i)=>({id:b.id,name:'Bunker '+i,x:b.x,z:b.z,back:9})),
 ...objects.filter(o=>o.id!=='bag_supplies').map(o=>({id:o.id,name:o.name||o.title||o.id,x:o.x,z:o.z,back:o.kind==='cover'?6:BACK[o.kind]??2}))];}
/** "120,-340" or a name: a pin, a place on the map, a person or a thing. Null when there is no such place. */
export function findLocation(text,objects,pins){
 const numbers=/^(-?\d+(?:\.\d+)?)\s*[\s,;]\s*(-?\d+(?:\.\d+)?)$/.exec(text||'');
 if(numbers){const x=clampWorld(+numbers[1]),z=clampWorld(+numbers[2]);return {name:`${x}, ${z}`,x,z,back:0};}
 const wanted=simple(text||'');if(!wanted)return null;
 const places=namedPlaces(objects,pins);
 return places.find(p=>simple(p.id)===wanted)||places.find(p=>simple(p.name)===wanted)||places.find(p=>simple(p.name).includes(wanted)||simple(p.id).includes(wanted))||null;
}
function inWall(x,z){return BUNKERS.some(b=>Math.abs(x-b.x)<5&&Math.abs(z-b.z)<5&&[...bunkerWalls(b),...bunkerFurniture(b)].some(w=>x>w.minX-.3&&x<w.maxX+.3&&z>w.minZ-.3&&z<w.maxZ+.3));}
// Somebody or something small is looked at a little past, or Filip's own back would hide it.
export const ASIDE=.32;
/** The nearest spot where a person can stand, looking at the place when it is a little way off. */
export function standAt(place,isFree=()=>true){
 const free=(x,z)=>clampWorld(x)===x&&clampWorld(z)===z&&!insideLandmark(x,z,.35)&&!inWall(x,z)&&isFree(x,z);
 for(let r=place.back;r<place.back+60;r+=.5){const n=r?Math.max(8,Math.ceil(r*3)):1;
  // From the south first, where doors are, then further and further round.
  for(let i=0;i<n;i++){const a=(i%2?-1:1)*Math.ceil(i/2)*Math.PI*2/n,x=place.x+Math.sin(a)*r,z=place.z+Math.cos(a)*r;if(free(x,z))return {x,z,yaw:r>1?Math.atan2(place.x-x,z-place.z)-(place.back<8?ASIDE:0):0};}}
 return {x:place.x,z:place.z,yaw:0};
}
