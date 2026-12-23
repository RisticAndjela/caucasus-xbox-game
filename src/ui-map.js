// The paper map: ink drawn from the real terrain, on a damp sheet, read by torchlight.
import {WORLD_SIZE,LANDMARKS,ROUTES,heightAt} from './world.js';
import {BUNKERS} from './bunkers.js';
import {mapLayout,worldToMap} from './map-pins.js';
export const MAP_RES=800;
const MAP_W=1000,MAP_H=720,INTERVAL=14;
const INK='#20282b',PENCIL='#8d2a20';
const HAND='"Kavkaz Hand","Kavkaz Hand Ext",cursive',PRINT='"Kavkaz UI",Arial,sans-serif';
const CHASING=['chase','windup','lunge','leap_prepare','leap_air'];

export function makeMapCache(createCanvas){
 const canvas=createCanvas();canvas.width=canvas.height=MAP_RES;const g=canvas.getContext('2d'),n=MAP_RES,img=g.createImageData(n,n),h=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]=heightAt((x/(n-1)-.5)*WORLD_SIZE,(y/(n-1)-.5)*WORLD_SIZE);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,a=h[i],r=x<n-1?h[i+1]:a,d=y<n-1?h[i+n]:a,level=Math.floor(a/INTERVAL),lr=Math.floor(r/INTERVAL),ld=Math.floor(d/INTERVAL);
  // Light from the north-west, as on printed relief maps.
  let tone=Math.max(.5,Math.min(1.06,.95+((a-r)+(a-d))*-.035));
  if(level!==lr||level!==ld){const major=Math.max(level,lr,ld)%5===0;tone*=major?.55:.78;}
  const p=i*4;img.data[p]=214*tone;img.data[p+1]=220*tone;img.data[p+2]=212*tone;img.data[p+3]=255;
 }
 g.putImageData(img,0,0);
 const s=n/WORLD_SIZE;g.strokeStyle='#1c2326a8';g.lineWidth=2;g.setLineDash?.([7,4]);
 for(const line of ROUTES){g.beginPath();line.forEach(([x,z],i)=>{const px=(x+WORLD_SIZE/2)*s,py=(z+WORLD_SIZE/2)*s;if(i)g.lineTo(px,py);else g.moveTo(px,py);});g.stroke();}
 return canvas;
}

// Where Filip has walked, one point every 14 m. Nothing tells the player it is kept.
export function recordTrail(trail,game){const last=trail[trail.length-1];if(last&&Math.hypot(last.x-game.x,last.z-game.z)<14)return;if(last&&Math.hypot(last.x-game.x,last.z-game.z)>60)trail.length=0;trail.push({x:game.x,z:game.z});if(trail.length>220)trail.shift();}
// Somebody has pencilled steps along the same way. They stop short of Filip,
// and stop closer the more attention he has drawn.
export function followingSteps(trail,game){const watched=game.bonds?.watched||0;if(!watched)return [];const gap=Math.max(3,11-watched);return trail.slice(0,Math.max(0,trail.length-gap));}

export function drawPaperMap({canvas,cache,paper,game,cursor,steps=[]}){
 const g=canvas.getContext('2d'),W=MAP_W,H=MAP_H,k=canvas.width/W,{side,left,top}=mapLayout(W,H);
 const pos=(x,z)=>{const p=worldToMap(x,z,W,H);return [p.x,p.y];};
 g.setTransform(k,0,0,k,0,0);g.globalCompositeOperation='source-over';g.setLineDash([]);
 g.fillStyle='#a3a8a0';g.fillRect(0,0,W,H);if(paper?.complete&&paper.naturalWidth)g.drawImage(paper,0,0,W,H);
 g.globalCompositeOperation='multiply';g.drawImage(cache,left,top,side,side);
 g.strokeStyle='#20282b30';g.lineWidth=.7;g.beginPath();for(let i=1;i<6;i++){const o=side*i/6;g.moveTo(left+o,top);g.lineTo(left+o,top+side);g.moveTo(left,top+o);g.lineTo(left+side,top+o);}g.stroke();
 g.strokeStyle=INK;g.lineWidth=1.4;g.strokeRect(left,top,side,side);g.lineWidth=.6;g.strokeRect(left-5,top-5,side+10,side+10);
 g.globalCompositeOperation='source-over';g.fillStyle=INK;g.textBaseline='middle';
 // Printed margin.
 g.textAlign='left';g.font='700 15px '+PRINT;g.fillText('CAUCASUS',26,34);g.font='400 12px '+PRINT;
 ['Mountain sheet','North is up',`Contours ${INTERVAL} m`].forEach((t,i)=>g.fillText(t,26,54+i*16));
 g.lineWidth=1.3;g.beginPath();g.moveTo(38,166);g.lineTo(38,122);g.moveTo(32,132);g.lineTo(38,120);g.lineTo(44,132);g.stroke();g.font='700 12px '+PRINT;g.fillText('N',50,128);
 const key=[['mark','Landmark'],['bunker','Bunker'],['trail','Trail'],['pin','Your pin'],['you','You']];
 g.font='400 12px '+PRINT;key.forEach(([type,label],i)=>{const y=H-120+i*20;g.fillStyle=INK;g.fillText(label,52,y);symbol(g,type,35,y);});
 for(const b of BUNKERS)symbol(g,'bunker',...pos(b.x,b.z));
 const placed=[];
 for(const p of LANDMARKS){const [x,y]=pos(p.x,p.z);symbol(g,'mark',x,y);g.font='700 13px '+PRINT;const text=p.name,w=g.measureText?.(text)?.width||text.length*7;
  // Try right, left, below, above until the name is clear of the others and the frame.
  const options=[[x+9,y],[x-9-w,y],[x-w/2,y+14],[x-w/2,y-14]];
  const spot=options.find(([lx,ly])=>lx>left+3&&lx+w<left+side-3&&!placed.some(q=>lx<q.x+q.w+4&&lx+w+4>q.x&&Math.abs(ly-q.y)<13))||options[0];
  placed.push({x:spot[0],y:spot[1],w});halo(g,text,spot[0],spot[1],INK);}
 if(game.survival.mapFragment){const a=pos(930,-550),b=pos(-600,-735);g.strokeStyle=PENCIL;g.lineWidth=2;g.setLineDash([9,6]);g.beginPath();g.moveTo(...a);g.quadraticCurveTo((a[0]+b[0])/2,Math.min(a[1],b[1])-34,...b);g.stroke();g.setLineDash([]);g.font='22px '+HAND;halo(g,'another way through',(a[0]+b[0])/2-60,Math.min(a[1],b[1])-34,PENCIL);}
 for(const pin of game.pins){const [x,y]=pos(pin.x,pin.z);symbol(g,'pin',x,y);g.font='22px '+HAND;const w=g.measureText?.(pin.name)?.width||60;halo(g,pin.name,x+10+w>left+side?x-10-w:x+10,y-8,PENCIL);}
 // A hunting creature is a damp blot soaking through the sheet, not an icon.
 for(const m of game.monsters){if(!CHASING.includes(m.state))continue;const [x,y]=pos(m.x,m.z),r=g.createRadialGradient(x,y,1,x,y,17);r?.addColorStop('0','#060809f2');r?.addColorStop('.45','#0a0d0ec0');r?.addColorStop('1','#0a0d0e00');g.fillStyle=r||'#060809';g.beginPath();g.arc(x,y,17,0,Math.PI*2);g.fill();}
 g.fillStyle='#1b2023b0';steps.forEach((p,i)=>{const [x,y]=pos(p.x,p.z),n=steps[i+1]||p,b=steps[i-1]||p,a=Math.atan2(n.z-b.z,n.x-b.x),side=i%2?1.7:-1.7;g.save();g.translate(x-Math.sin(a)*side,y+Math.cos(a)*side);g.rotate(a);g.fillRect(-1.5,-.7,3,1.4);g.restore();});
 const you=pos(game.x,game.z);symbol(g,'you',...you,game.yaw);
 // Torchlight follows the cursor; Filip's own position stays readable.
 const c=pos(cursor.x,cursor.z);g.globalCompositeOperation='multiply';const light=g.createRadialGradient(c[0],c[1],40,c[0],c[1],620);
 light?.addColorStop('0','#fffdf4');light?.addColorStop('.3','#e3e6e2');light?.addColorStop('.65','#a9b0b0');light?.addColorStop('1','#747d80');g.fillStyle=light||'#888';g.fillRect(0,0,W,H);
 g.globalCompositeOperation='source-over';g.strokeStyle='#0d1113';g.lineWidth=1.6;g.beginPath();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(c[0]+dx*8,c[1]+dy*8);g.lineTo(c[0]+dx*17,c[1]+dy*17);}g.stroke();
}
function halo(g,text,x,y,color){g.lineJoin='round';g.strokeStyle='#b9beb4d8';g.lineWidth=3.5;g.strokeText?.(text,x,y);g.fillStyle=color;g.fillText(text,x,y);}
function symbol(g,type,x,y,yaw=0){g.save();g.translate(x,y);g.fillStyle=INK;g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();
 if(type==='mark'){g.moveTo(0,-5);g.lineTo(5,4);g.lineTo(-5,4);g.closePath();g.fill();}
 else if(type==='bunker'){g.rect(-4,-4,8,8);g.fillStyle='#b4b9b0';g.fill();g.stroke();}
 else if(type==='trail'){g.setLineDash([5,3]);g.moveTo(-9,0);g.lineTo(9,0);g.stroke();}
 else if(type==='pin'){g.strokeStyle=PENCIL;g.lineWidth=2.2;g.moveTo(-5,-5);g.lineTo(5,5);g.moveTo(5,-6);g.lineTo(-5,5);g.stroke();}
 else{g.rotate(yaw);g.moveTo(0,-11);g.lineTo(7,8);g.lineTo(0,4);g.lineTo(-7,8);g.closePath();g.fillStyle='#f4f5ef';g.lineWidth=2;g.fill();g.stroke();}
 g.restore();}

export function drawSmallMap(canvas,cache,game,chasing){
 const g=canvas.getContext('2d'),size=160,range=650,s=MAP_RES/WORLD_SIZE,src=range*s,px=(game.x+WORLD_SIZE/2)*s,py=(game.z+WORLD_SIZE/2)*s,at=o=>[(o.x-game.x)*size/range,(o.z-game.z)*size/range];
 g.clearRect(0,0,size,size);g.save();g.beginPath();g.arc(80,80,79,0,Math.PI*2);g.clip();g.fillStyle='#6d7472';g.fillRect(0,0,size,size);g.drawImage(cache,px-src/2,py-src/2,src,src,0,0,size,size);g.fillStyle='#0b101299';g.fillRect(0,0,size,size);
 for(const pin of game.pins){const [x,y]=at(pin);if(Math.hypot(x,y)<78)symbol(g,'pin',80+x,80+y);}
 for(const m of chasing){let [x,y]=at(m);const r=Math.hypot(x,y);if(r>69){x*=69/r;y*=69/r;}g.fillStyle='#050708';g.beginPath();g.arc(80+x,80+y,6,0,Math.PI*2);g.fill();}
 symbol(g,'you',80,80,game.yaw);g.restore();g.font='700 12px '+PRINT;g.fillStyle='#fff';g.fillText('N',76,13);
}

// A thin bearing line. It shows north and your own pins, never what is behind you.
export function drawCompass(canvas,game){
 const g=canvas.getContext('2d'),W=420,H=34,view=Math.PI*.8;g.setTransform(canvas.width/W,0,0,canvas.width/W,0,0);g.clearRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';
 const offset=angle=>{let d=(angle-game.yaw)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d/view*W;};
 const fade=x=>Math.max(0,1-Math.pow(Math.abs(x)/(W/2),2.2));
 for(let i=0;i<24;i++){const x=offset(i*Math.PI/12);if(Math.abs(x)>W/2)continue;g.globalAlpha=fade(x);g.fillStyle='#fff';
  if(i%6===0){g.font='700 13px '+PRINT;g.fillText('NESW'[i/6],W/2+x,11);}else g.fillRect(W/2+x-.5,i%3?9:7,1,i%3?5:8);}
 for(const pin of game.pins){const x=offset(Math.atan2(pin.x-game.x,-(pin.z-game.z)));if(Math.abs(x)>W/2)continue;g.globalAlpha=fade(x);g.fillStyle='#d9dedd';g.font='17px '+HAND;g.fillText('×',W/2+x,25);}
 g.globalAlpha=1;
}
