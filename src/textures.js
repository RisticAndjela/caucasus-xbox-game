import {loading} from './loading.js';
// Pictures are unpacked away from the game loop and handed to the graphics card
// one per frame, so a picture that arrives in the middle of play causes no hitch.
const direct=url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Picture unavailable: '+url));img.src=url;});
// Graphics built into the processor share the computer's memory, so there the
// largest pictures are halved. Set before anything loads.
let limit=Infinity;export function limitPictures(size){limit=size;}
const OPTIONS={premultiplyAlpha:'none',colorSpaceConversion:'none'};
async function unpack(url){
 const r=await fetch(url);if(!r.ok)throw Error('Picture unavailable: '+url);const blob=await r.blob();
 try{const whole=await createImageBitmap(blob,OPTIONS);if(whole.width<=limit||whole.height<=limit)return whole;
  const small=await createImageBitmap(whole,{...OPTIONS,resizeWidth:limit,resizeHeight:Math.round(whole.height*limit/whole.width),resizeQuality:'high'});whole.close();return small;}catch{return direct(url);}}
let turn=Promise.resolve();const nextFrame=()=>new Promise(done=>setTimeout(done,16));
/** Resolves with a picture ready for texImage2D, never two in the same frame. They take turns in
 * the order they arrive, so a slow one holds up nobody. `urgent` does not wait for Filip to come first. */
export function loadPicture(url,urgent=false){if(typeof createImageBitmap!=='function')return loading.track(direct(url));
 return loading.track((urgent?Promise.resolve():loading.opened).then(()=>unpack(url)).then(picture=>{const mine=turn.then(()=>picture);turn=mine.then(nextFrame);return mine;}));}
