import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {atmosphere,moonDirection,sunDirection} from '../src/atmosphere.js';
import {createWeather} from '../src/weather.js';
import {CONIFERS,LITTER,unpackTrees,makeFern,makeBents,makeFirPicture,makeBareTree,makeGrass,makePebble,prepareTrees,treesNear,tileSprouts,TILE} from '../src/nature.js';
import {treesInSight} from '../src/view.js';
import {makeFoliage} from '../src/foliage.js';
import {createGovernor,drawnShare,governQuality,recallLevel,rememberLevel,screenSize,startingLevel,QUALITY,sunMatrix,lampMatrix} from '../src/renderer.js';
import {createUnease,advanceUnease,findEyes,flockTriangles,mistCards} from '../src/unease.js';
import {insideLandmark} from '../src/landmarks.js';
import {cragAt,distanceToTrail,LANDMARKS,START} from '../src/world.js';import {makeSabreGeometry} from '../src/sabre.js';
const weather=(hour,extra={})=>({...createWeather(1),hour,...extra}),bright=c=>c[0]+c[1]+c[2];
test('light is finite at every hour, dark at night, and never jumps between sun and moon',()=>{
 let last=null;for(let h=0;h<24;h+=.05){const a=atmosphere(weather(h));for(const v of [...a.dir,...a.color,...a.sky,...a.fog,...a.zenith,a.density,a.exposure])assert.ok(Number.isFinite(v)&&(v>=0||a.dir.includes(v)));assert.ok(a.dir[1]>0,'light must come from above');
  if(last&&last.dir[2]*a.dir[2]<0)assert.ok(bright(a.color)<.08&&bright(last.color)<.08,'sun and moon swap only when both are dark');last=a;}
 assert.ok(bright(atmosphere(weather(23)).sky)<bright(atmosphere(weather(13)).sky)*.2);assert.ok(sunDirection(12)[1]>0&&moonDirection(0)[1]>0);
});
test('the black fog zones close in far tighter than ordinary weather',()=>{const w=weather(23);assert.ok(atmosphere(w,1).density>atmosphere(w,0).density*3);assert.ok(bright(atmosphere(w,1).fog)<bright(atmosphere(w,0).fog));});
test('trees, grass and stones are finite geometry',()=>{for(const [g,n] of [[makeFern(),11],[makeGrass(),11],[makeBents(),11],[makeBareTree(3),9],[makePebble(),9]]){assert.equal(g.data.length%(n*3),0);assert.ok(g.data.length>n*15);assert.ok(g.data.every(Number.isFinite));}});
test('every tree that blocks the way is also drawn, exactly where it stands',()=>{const trees=makeFoliage(),ready=prepareTrees(trees);assert.equal(ready.length,trees.length);ready.forEach((t,i)=>{assert.deepEqual([t.place[0],t.place[2]],[trees[i].x,trees[i].z]);assert.ok(Math.abs(t.place[1]-trees[i].y)<.2);});
 const near=treesNear(ready,-300,180,2600),drawn=new Set(Object.values(treesInSight(near,-300,180,95,()=>true)).flatMap(a=>a.flatMap((v,i)=>i%8?[]:[v+','+a[i+2]]))).size;assert.equal(drawn,near.length);assert.equal(near.filter(t=>Math.hypot(t.x+300,t.z-180)<170).length,trees.filter(t=>Math.hypot(t.x+300,t.z-180)<170).length,'no tree close by is left out');assert.ok(Math.max(...near.map(t=>Math.hypot(t.x+300,t.z-180)))>1500,'the forest goes on into the distance');for(let i=1;i<near.length;i++)assert.ok(Math.hypot(near[i].x+300,near[i].z-180)>=Math.hypot(near[i-1].x+300,near[i-1].z-180));});
test('new woods leave the trails and the start open',()=>{for(const t of makeFoliage())if(!(Math.abs(t.x+500)<23&&Math.abs(t.z-250)<31))assert.ok(distanceToTrail(t.x,t.z)>=13||Math.hypot(t.x-START.x,t.z-START.z)>20);});
test('undergrowth is the same on every visit and stays out of buildings',()=>{for(const kind of ['near','far']){const s=TILE[kind].size,i=Math.floor(-1000/s),j=Math.floor(260/s);let count=0;for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const t=tileSprouts(kind,a,b);assert.deepEqual(t,tileSprouts(kind,a,b));for(const list of Object.values(t.lists))for(let k=0;k<list.length;k+=8){count++;assert.ok(!insideLandmark(list[k],list[k+2]));assert.ok(Math.abs(list[k+1]-t.y)<=t.rise);}}assert.ok(count>300,kind);}});
test('picture quality drops after steady slowness, never for one hitch, and respects a chosen level',()=>{const g=createGovernor();for(let i=0;i<600;i++)governQuality(g,16);governQuality(g,400);for(let i=0;i<60;i++)governQuality(g,16);assert.equal(g.level,0);for(let i=0;i<2000;i++)governQuality(g,60);assert.equal(g.level,QUALITY.length-1);const fixed=createGovernor(0,true);for(let i=0;i<2000;i++)governQuality(fixed,60);assert.equal(fixed.level,0);
 // Smooth again: it tries finer, at most twice. A browser held at 30 frames keeps a good picture.
 const calm=createGovernor(3);for(let i=0;i<12000;i++)governQuality(calm,16.7);assert.equal(calm.level,1);const capped=createGovernor();for(let i=0;i<2000;i++)governQuality(capped,33.3);assert.equal(capped.level,1);
 const weak=createGovernor();for(let i=0;i<2000;i++)governQuality(weak,[70,55,42,32][weak.level]);assert.equal(weak.level,3);
 const card=name=>startingLevel({getExtension:()=>({}),getParameter:()=>name});assert.equal(card('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)'),2);assert.equal(card('ANGLE (Intel, Intel(R) Arc(TM) A750 Graphics Direct3D11)'),1);assert.equal(card('ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11)'),1);assert.equal(card('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)'),0);assert.equal(card('Google SwiftShader'),3);assert.equal(startingLevel({getExtension:()=>({}),getParameter:()=>'AMD Radeon(TM) Graphics'},null,'Mozilla/5.0 (Windows NT 10.0; Win64; x64; Xbox; Xbox Series X) Edge/44'),0,'the full look on Xbox');assert.equal(startingLevel({getExtension:()=>null},2),2);});
test('loading and menus never lower the picture, and only a slow game does',()=>{const g=createGovernor(1);for(let i=0;i<500;i++)governQuality(g,120,false);assert.equal(g.level,1);
 // The first moments after them are still full of loading.
 for(let i=0;i<30;i++)governQuality(g,120);assert.equal(g.level,1);for(let i=0;i<300;i++)governQuality(g,60);assert.ok(g.level>1);});
test('the picture is drawn in enough lines, however far the desktop is enlarged',()=>{
 for(const [w,h,ratio] of [[1920,1080,1],[1536,864,1.25],[1280,720,1.5],[960,540,2]]){const [cw,ch]=screenSize(w,h,ratio);assert.deepEqual([cw,ch],[1920,1080]);assert.deepEqual(QUALITY.map((q,i)=>Math.floor(ch*drawnShare(i,ch)+1e-6)),[1080,920,720,600]);}
 const [,tall]=screenSize(1920,1080,2);assert.equal(tall,1440);assert.ok(tall*drawnShare(0,tall)<=1350.01);
 const [,small]=screenSize(1366,768,1);assert.ok(small*drawnShare(3,small)>540);});
test('a quality level is remembered for one graphics card, and never on Xbox',()=>{const text=rememberLevel(3,'Intel UHD (0x1)');assert.equal(recallLevel(text,'Intel UHD (0x1)'),3);assert.equal(recallLevel(text,'NVIDIA GeForce'),null);assert.equal(recallLevel(null,'x'),null);assert.equal(recallLevel('3','x'),null);
 assert.equal(startingLevel({getExtension:()=>null},3,'Mozilla/5.0 (Windows NT 10.0; Win64; x64; Xbox; Xbox Series X) Edge/44'),0);});
test('shadow projections put the focus in the middle and what is ahead inside',()=>{const at=(m,p)=>{const v=[0,1,2,3].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r]);return v.slice(0,3).map(x=>x/v[3]);};
 const s=at(sunMatrix([.3,.5,-.8],[40,12,-7],52,2048),[40,12,-7]);assert.ok(s.every(v=>Math.abs(v)<.002));const higher=at(sunMatrix([.3,.5,-.8],[40,12,-7],52,2048),[40,20,-7]);assert.ok(higher[2]<s[2],'nearer the light means less depth');
 const l=at(lampMatrix([1,2,3],[0,0,-1]),[1,2,-7]);assert.ok(Math.abs(l[0])<1e-5&&Math.abs(l[1])<1e-5&&l[2]>-1&&l[2]<1);});
const player=()=>({x:0,z:0,y:1.75,yaw:0,inBunker:false,weather:{hour:23,rain:0},survival:{lightMode:1},monsters:[],watcher:{figure:null}});
const trees=[{x:0,z:-32},{x:4,z:-35}],cabins=[{x:150,z:0}];
test('eyes appear only in torchlight, close when stared at, and are gone before Filip arrives',()=>{const g=player(),u=createUnease();g.survival.lightMode=0;for(let i=0;i<4000;i++)advanceUnease(u,g,.05,{trees,cabins:[]});assert.equal(u.eyes,null);
 g.survival.lightMode=1;for(let i=0;i<800&&!u.eyes;i++)advanceUnease(u,g,.05,{trees,cabins:[],random:()=>.4});assert.ok(u.eyes);let t=0;while(u.eyes&&t<20){advanceUnease(u,g,.05,{trees,cabins:[]});t+=.05;}assert.ok(t<8,'they do not hold a stare');
 u.eyes=findEyes(g,trees,()=>.4);u.eyes.open=1;g.z=u.eyes.z+12;for(let i=0;i<5;i++)advanceUnease(u,g,.05,{trees,cabins:[]});assert.equal(u.eyes,null);assert.equal(findEyes(g,[]),null);});
test('the cabin light burns far away and goes out as Filip approaches',()=>{const g=player(),u=createUnease();for(let i=0;i<600;i++)advanceUnease(u,g,.05,{trees:[],cabins});assert.equal(u.window.level,1);g.x=100;for(let i=0;i<20;i++)advanceUnease(u,g,.05,{trees:[],cabins});assert.equal(u.window,null);const day=player();day.weather.hour=12;const v=createUnease();for(let i=0;i<2000;i++)advanceUnease(v,day,.05,{trees,cabins});assert.equal(v.window,null);assert.equal(v.eyes,null);});
test('crows leave and trees fall still while something stands near, then both return',()=>{const g=player(),u=createUnease(),run=n=>{for(let i=0;i<n;i++)advanceUnease(u,g,.05,{trees:[],cabins:[]});};g.weather.hour=12;run(1500);assert.ok(u.birds>.9&&u.stillness<.1);assert.ok(flockTriangles(g,3,u.birds).length%9===0);g.watcher.figure={x:30,z:0};run(600);assert.ok(u.birds<.05&&u.stillness>.95);assert.equal(flockTriangles(g,3,0).length,0);g.watcher.figure=null;run(1500);assert.ok(u.stillness<.05);});
test('mist stays around the player, farthest first',()=>{const c=mistCards(500,-200,40,.5,20);assert.equal(c.length,20);c.forEach((m,i)=>{assert.ok(Math.abs(m.x-500)<=65.001&&Math.abs(m.z+200)<=65.001);if(i)assert.ok(m.d<=c[i-1].d);});assert.equal(mistCards(0,0,0,0,20).length,0);});
test('scanned trees and forest litter unpack into whole shapes, and every picture they need is there',()=>{
 const file=n=>readFileSync(new URL('../assets/nature/'+n,import.meta.url)),open=n=>{const b=file(n);return unpackTrees(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));},trees=open('trees.bin'),litter=open('litter.bin');
 for(const k of CONIFERS)for(const part of ['','_trunk','_lite','_trunk_lite']){const d=trees[k+part].data;assert.ok(d.length>3000&&d.length%33===0&&d.every(Number.isFinite),k+part);for(let i=1;i<d.length;i+=11)assert.ok(d[i]>-.08&&d[i]<1.06,k+part);}
 // The copy that lighter computers draw close by keeps every limb and all of its cards, so a fir stays as full as its picture.
 for(const k of CONIFERS){const full=trees[k].data,mid=trees[k+'_mid'].data;assert.equal(full.length%(102*11),0,k);assert.equal(mid.length/(36*11),full.length/(102*11),k);const size=d=>{let m=0;for(let i=0;i<d.length;i+=33){const e=(p,q)=>[0,1,2].map(n=>d[i+q*11+n]-d[i+p*11+n]),[a,b]=[e(0,1),e(0,2)];m+=Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);}return m;};assert.ok(size(mid)>size(full)*.9,k+' keeps its surface');}
 for(const k of CONIFERS)assert.ok(trees[k+'_lite'].data.length<trees[k].data.length*.3,'shadows use a light copy');
 for(const k of [...LITTER,'stone0','stone1','stone2','stone3','boulderA'])assert.ok(litter[k].data.length%33===0&&litter[k].data.length>3000,k);
 for(const n of ['limbs','limbs_n','under','under_n','far','far_n','trail','trail_nh','floor','floor_nh','meadow','meadow_nh','stones','stones_n',...CONIFERS.flatMap(k=>['bark_'+k,`bark_${k}_n`])])assert.equal(file(n+'.webp').subarray(8,12).toString(),'WEBP',n);
});
test('stones, the distant fir and the sabre are whole shapes',()=>{
 for(const data of [makePebble().data,makePebble(2,47).data,makeSabreGeometry().data])assert.ok(data.length>900&&data.length%9===0&&data.every(Number.isFinite));
 assert.ok(makeFirPicture().data.every(Number.isFinite));
});
test('trails and landmarks stay clear of the sharp crags',()=>{
 let sharp=0;for(let x=-1400;x<1400;x+=23)for(let z=-1400;z<1400;z+=23){
  const crag=Math.abs(cragAt(x,z,150));if(distanceToTrail(x,z)<=38||LANDMARKS.some(l=>Math.hypot(l.x-x,l.z-z)<=80))assert.equal(crag,0);else sharp=Math.max(sharp,crag);}
 assert.ok(sharp>20);
});
