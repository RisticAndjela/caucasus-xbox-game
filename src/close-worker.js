import {buildCloseUp} from './close-cuts.js';
self.onmessage=async({data:{base,meta,layout,spec}})=>{
 try{
  const get=file=>fetch(base+file).then(r=>{if(!r.ok)throw Error('Missing: '+file);return r;}),[bytes,hairBytes,picture]=await Promise.all([get('actor.bin').then(r=>r.arrayBuffer()),spec.hair?get('hair.bin').then(r=>r.arrayBuffer()):null,spec.relief?get(spec.relief).then(r=>r.blob()).then(pixels):null]);
  const made=buildCloseUp({meta,bytes,layout,spec,picture,hairBytes});self.postMessage(made,Object.values(made).flatMap(p=>[p.poses.buffer,p.uv.buffer,p.index.buffer]));
 }catch(e){self.postMessage({error:e.message});}
};
async function pixels(blob){const img=await createImageBitmap(blob),c=new OffscreenCanvas(img.width,img.height).getContext('2d');c.drawImage(img,0,0);return c.getImageData(0,0,img.width,img.height);}
