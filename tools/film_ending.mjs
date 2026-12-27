// Films the end of the game, inside the game itself.
// Usage: node tools/film_ending.mjs OUTPUT_FOLDER [scene,scene,...] [step] [width] [height]
// Needs Playwright. Scenes: tools/ending_shots.js. Sound and the finished file: tools/score_ending.py.
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname,join} from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const ROOT=new URL('..',import.meta.url).pathname,[out='film',wanted='',step=1,width=1920,height=800]=process.argv.slice(2);
const TYPES={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp'};
// The game is served with a way in, and with its own clock stopped.
const server=createServer(async(q,r)=>{try{const path=decodeURIComponent(q.url.split('?')[0]),file=path==='/'?'/index.html':path;let body=await readFile(join(ROOT,file));if(file==='/src/game.js')body=body+'\nwindow.__in=code=>eval(code);';r.writeHead(200,{'Content-Type':TYPES[extname(file)]||'application/octet-stream'});r.end(body);}catch{r.writeHead(404);r.end();}}).listen(0);
await new Promise(done=>server.on('listening',done));await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await browser.newPage({viewport:{width:+width,height:+height}});
page.on('pageerror',e=>console.error(e.message));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.error(m.text());});
await page.addInitScript(()=>{window.requestAnimationFrame=f=>{window.__next=f;return 1;};});
await page.goto(`http://localhost:${server.address().port}/?weather=night&quality=high`);
await page.waitForFunction(()=>window.__in&&window.__in('actorAssetsLoading')===false,null,{timeout:180000,polling:200});await page.waitForTimeout(2500);
const stage=await readFile(new URL('./ending_stage.js',import.meta.url),'utf8');
await page.evaluate(code=>window.__in('(async()=>{'+code+'\n})()'),stage);
await page.addScriptTag({type:'module',content:await readFile(new URL('./ending_shots.js',import.meta.url),'utf8')});
await page.waitForFunction(()=>window.SCENES,null,{polling:200});
await page.evaluate(()=>window.__in(`Promise.all(PEOPLE.map(wantActor)).then(()=>{const none=PEOPLE.filter(n=>!actorAssets[n]);if(none.length)throw Error('not loaded: '+none);})`));await page.waitForTimeout(1500);
const scenes=await page.evaluate(()=>SCENES.map(s=>({name:s.name,seconds:s.seconds})));
const wants=wanted?wanted.split(','):scenes.map(s=>s.name);let first=0;
for(const s of scenes){
 const count=Math.round(s.seconds*24),from=first;first+=count;if(!wants.includes(s.name))continue;
 // The wind, the snow and the trees around the eye settle before the scene begins.
 await page.evaluate(name=>{for(let i=0;i<5;i++)__film(shotAt(name,0),1e5+i*40);},s.name);
 for(let i=0;i<count;i+=+step){
  const data=await page.evaluate(([name,i,at,step])=>{const s=shotAt(name,i/24);__film(s,1.01e5+at*1000/24,step/24);const c=window.__out||(window.__out=document.createElement('canvas')),from=document.getElementById('world');c.width=from.width;c.height=from.height;const g=c.getContext('2d');g.filter=s.grade||'none';g.drawImage(from,0,0);g.filter='none';if(s.dark>0){g.fillStyle=`rgba(0,0,0,${s.dark})`;g.fillRect(0,0,c.width,c.height);}return c.toDataURL('image/jpeg',.93);},[s.name,i,from+i,+step]);
  await writeFile(join(out,String(from+i).padStart(4,'0')+'.jpg'),Buffer.from(data.split(',')[1],'base64'));
 }
 console.log(s.name,from,count);
}
await browser.close();server.close();
