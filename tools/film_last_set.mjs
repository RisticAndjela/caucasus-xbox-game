// Films "The last set", the video on the phone, inside the game's own stage.
// Usage: node tools/film_last_set.mjs OUTPUT_FOLDER [first frame] [last frame] [step]
// Needs Playwright. Sound and the finished file: tools/score_last_set.py.
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname,join} from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const ROOT=new URL('..',import.meta.url).pathname,[out='film',first=0,last=483,every=1]=process.argv.slice(2);
const TYPES={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp'};
// The game is served with a way in, and with its own clock stopped.
const server=createServer(async(q,r)=>{try{const path=decodeURIComponent(q.url.split('?')[0]),file=path==='/'?'/index.html':path;let body=await readFile(join(ROOT,file));if(file==='/src/game.js')body=body+'\nwindow.__in=code=>eval(code);';r.writeHead(200,{'Content-Type':TYPES[extname(file)]||'application/octet-stream'});r.end(body);}catch{r.writeHead(404);r.end();}}).listen(0);
await new Promise(done=>server.on('listening',done));await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:720,height:1280}});
page.on('pageerror',e=>console.error(e.message));
await page.addInitScript(()=>{window.requestAnimationFrame=f=>{window.__next=f;return 1;};});
await page.goto(`http://localhost:${server.address().port}/?weather=night&quality=high`);
await page.waitForFunction(()=>window.__in&&window.__in('actorAssetsLoading')===false,null,{timeout:90000,polling:200});await page.waitForTimeout(2500);
await page.evaluate(()=>window.__in(`(()=>{
 const floor=groundHeightAt(RAVE.x,RAVE.z)+.05,X=RAVE.x,Z=RAVE.z;window.__shot={};
 $('ui').style.display='none';game.mode='film';game.camera='first';game.monsters=[];game.objects=game.objects.filter(o=>o.id==='rave_deck');game.weather={...game.weather,hour:1.6,type:'cloudy',cloud:.6,rain:0,snow:0,wind:.3,flash:0};
 drawFirstPersonSabre=()=>{};drawWildlife=()=>{};
 const lying=drawRaveDJ;
 drawRaveDJ=()=>{const s=window.__shot;actorMaterial(0);gl.uniform1f(loc.material,0);gl.uniform1f(loc.outfit,0);
  gl.uniform3fv(loc.tint,[.60,.60,.62]);if(s.dj==='stands'&&actorAssets.stranger){const f=actorFrame(actorAssets.stranger,false,0),b=s.beat||0;draw({...f,frame:s.beat===undefined?8:0,nextFrame:s.beat===undefined?9:4,blend:b},multiply(model(X+.1,floor+.42-.07*b,Z-1.25,s.turn||0),multiply(rotateZ((s.sway||0)),rotateX(.10*b))));}
  if(s.dj==='lies')lying();gl.uniform3fv(loc.tint,NO_TINT);
  if(s.thing&&actorAssets.creature){const t=s.thing,stand=t.stands!==false;gl.uniform1f(loc.outfit,0);gl.uniform1f(loc.wetSkin,1);draw({...actorAssets.creature,frame:(stand?8:12)+(t.pose||0),nextFrame:(stand?8:12)+(t.pose||0)+1,blend:t.blend||0},model(X+t.x,floor,Z+t.z,t.heading||0,1.36,1.36,1.36));gl.uniform1f(loc.wetSkin,0);}
  if(s.self&&actorAssets.filip){gl.uniform1f(loc.outfit,1);draw({...actorPart(actorAssets.filip,'whole'),frame:8,nextFrame:9,blend:s.self.blend||0},model(X+s.self.x,floor,Z+s.self.z,s.self.heading));gl.uniform1f(loc.outfit,0);}
 };
 const ground=(x,z)=>Math.max(floor,groundHeightAt(X+x,Z+z)),dj=drawRaveDJ;
 drawRaveDJ=()=>{dj();for(const p of window.__shot.people||[]){const mesh=actorAssets[p.who];if(!mesh)continue;gl.uniform3fv(loc.tint,p.tint);draw({...mesh,frame:p.frame,nextFrame:p.next,blend:p.blend},multiply(model(X+p.x,ground(p.x,p.z)+(p.up||0),Z+p.z,p.heading,p.size,p.size,p.size),rotateZ(p.lean||0)));
   if(p.phone&&loc===scene.world){gl.uniform1f(loc.outfit,0);gl.uniform1f(loc.material,10);gl.uniform3fv(loc.tint,[.07,.10,.14]);draw(screenMesh,model(X+p.x+.12,ground(p.x,p.z)+1.86*p.size+(p.up||0),Z+p.z-.15,0,.075,.13,.012));gl.uniform1f(loc.material,0);}}
  gl.uniform1f(loc.outfit,0);gl.uniform3fv(loc.tint,NO_TINT);};
 // The stage has its own light, from above the crowd, so nobody's back is in the way.
 const begin=scene.begin;scene.begin=(view,...rest)=>{const r=window.__shot.rig;if(r&&view.lamp){const pos=[X+r.from[0],floor+r.from[1],Z+r.from[2]],to=[X+r.to[0],floor+r.to[1],Z+r.to[2]],d=to.map((v,i)=>v-pos[i]),n=Math.hypot(...d);view={...view,lamp:{power:r.power,pos,dir:d.map(v=>v/n)}};}return begin.call(scene,view,...rest);};
 window.__film=(t,s)=>{window.__shot=s;game.x=X+s.x;game.z=Z+s.z;game.y=floor+s.y;game.yaw=s.yaw;game.pitch=s.pitch;game.survival.lightMode=s.light?1:0;game.survival.battery=100;game.survival.lightUpgraded=!!s.bright;frame(1e5+t*1000);};
})()`));
await page.addScriptTag({content:await readFile(new URL('./last_set_shots.js',import.meta.url),'utf8')});
// The game loads people only when Filip is near them; here all of them are at the party.
await page.evaluate(()=>window.__in('loadNeighbours=()=>{};Promise.all(WHO.map(wantActor)).then(()=>{const none=WHO.filter(n=>!actorAssets[n]);if(none.length)throw Error("not loaded: "+none);})'));await page.waitForTimeout(1500);
await page.evaluate(()=>{for(let i=0;i<4;i++)__film(0,shotAt(0));});
for(let i=+first;i<=+last;i+=+every){
 const data=await page.evaluate(i=>{const t=i/24,s=shotAt(t);__film(t,s);const w=540,h=960,c=window.__out||(window.__out=Object.assign(document.createElement('canvas'),{width:w,height:h})),g=c.getContext('2d');g.globalCompositeOperation='source-over';g.filter=s.grade||'none';const from=document.getElementById('world'),k=s.zoom||1,cw=from.width/k,ch=from.height/k;g.drawImage(from,(from.width-cw)/2,(from.height-ch)*(s.lift??.5),cw,ch,0,0,w,h);g.filter='none';paintLights(g,t,s,w,h);return c.toDataURL('image/jpeg',.93);},i);
 await writeFile(join(out,String(i).padStart(4,'0')+'.jpg'),Buffer.from(data.split(',')[1],'base64'));
}
await browser.close();server.close();
