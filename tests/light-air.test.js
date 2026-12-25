import test from 'node:test';
import assert from 'node:assert/strict';
import {LAMPS,burning,brightest,flicker} from '../src/lights.js';
import {KIND,createParticles,feedFire,breathe,kick,patter,advanceParticles,packParticles} from '../src/particles.js';
import {atmosphere,grade} from '../src/atmosphere.js';
import {QUALITY} from '../src/renderer.js';
import {BUNKERS} from '../src/bunkers.js';
import {groundHeightAt} from '../src/world.js';
import {insideLandmark} from '../src/landmarks.js';
import {rng} from '../src/world.js';
const weather={hour:23,cloud:.3,rain:0,snow:0,wind:.2};
test('every shelter has something burning inside its own walls, and the camp lamp stands clear of the houses',()=>{
 for(const b of BUNKERS){const l=LAMPS.filter(l=>l.shelter===b);assert.equal(l.length,1);assert.ok(Math.abs(l[0].x-b.x)<3.55&&Math.abs(l[0].z-b.z)<3.55);assert.deepEqual(l[0].room,[b.x,b.z,1]);}
 const camp=LAMPS.find(l=>!l.shelter);for(const [dx,dz] of [[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]])assert.ok(!insideLandmark(camp.x+dx,camp.z+dz));assert.ok(insideLandmark(camp.x,camp.z),"the barrel under it is solid");assert.ok(camp.y>groundHeightAt(camp.x,camp.z)+1);});
test('only the strongest lights are sent on, without a jump when two change places',()=>{
 const make=(x,power)=>({x,y:0,z:0,color:[1,1,1],power,reach:9,seed:0,steady:true}),at=x=>brightest([make(-10,2),make(10,2),make(40,2)],[x,0,0],1,0);
 assert.equal(at(0).length,1);const left=at(-.001)[0],right=at(.001)[0];assert.ok(left.at[0]<0&&right.at[0]>0);assert.ok(left.tint[0]<.05&&right.tint[0]<.05,'each has faded out where the other takes over');assert.ok(at(9)[0].tint[0]>1.9);});
test('a flame never goes out and never flashes',()=>{for(let t=0;t<400;t++){const v=flicker(t*.05,3,1);assert.ok(v>=.35&&v<1.35);}});
test('light from a shelter lights the mist only for somebody inside it',()=>{const b=BUNKERS[0],list=burning(b.x,b.z,{far:20});assert.equal(brightest(list,[b.x,b.y+1.7,b.z],4,0,{inside:b})[0].tint[3]>0,true);assert.equal(brightest(list,[b.x,b.y+1.7,b.z+12],4,0)[0].tint[3],0);});
test('particles stay within their limit, die, and are packed far to near',()=>{
 const p=createParticles(120,rng(5));for(let i=0;i<300;i++){feedFire(p,{x:0,y:0,z:0},.05);patter(p,0,0,()=>0,1,.05);advanceParticles(p,.05,[1,0]);assert.ok(p.list.length<=120);}
 const data=packParticles(p,[0,1.7,6]);assert.equal(data.length,p.list.length*8);let last=Infinity;for(let i=0;i<data.length;i+=8){const d=Math.hypot(data[i],data[i+1]-1.7,data[i+2]-6);assert.ok(d<=last+1e-4);last=d;assert.ok(data[i+3]>0&&data[i+5]<=1);}
 for(let i=0;i<200;i++)advanceParticles(p,.05);assert.equal(p.list.length,0);});
test('a fire gives as much at any frame rate',()=>{const count=dt=>{const p=createParticles(1e4,rng(1));let n=0;for(let t=0;t<10;t+=dt){const before=p.list.length;feedFire(p,{x:0,y:0,z:0},dt);n+=p.list.length-before;}return n;};assert.ok(Math.abs(count(.016)-count(.05))<12);});
test('feet throw up water in rain and grit when it is dry; breath goes where he looks',()=>{
 const wet=createParticles(500,rng(2)),dry=createParticles(500,rng(2));for(let i=0;i<20;i++){kick(wet,0,0,0,0,{wet:1});kick(dry,0,0,0,0);}
 assert.ok(wet.list.some(o=>o.kind===KIND.splash));assert.ok(dry.list.every(o=>o.kind===KIND.mud));const p=createParticles(50,rng(3));breathe(p,[0,1.7,0],[0,0,-1]);assert.ok(p.list.every(o=>o.kind===KIND.breath&&o.vz<0));});
test('each weather has its own grade, and none is colorful',()=>{
 const night=grade(weather,0,0),storm=grade({...weather,rain:.9},0,0),snow=grade({...weather,snow:1},1,0),dread=grade(weather,0,0,1);
 assert.ok(storm.color<night.color&&dread.color<storm.color);assert.ok(snow.contrast<night.contrast);for(const g of [night,storm,snow,dread])assert.ok(g.color<.9&&g.shade[0]<g.shade[2]);
 assert.ok(atmosphere({...weather,cloud:0}).shafts>atmosphere({...weather,cloud:1}).shafts);});
test('the lighter levels draw fewer particles, less bloom and no far shadows',()=>{for(let i=1;i<QUALITY.length;i++){assert.ok(QUALITY[i].puffs<QUALITY[i-1].puffs&&QUALITY[i].air<QUALITY[i-1].air&&QUALITY[i].bloom<QUALITY[i-1].bloom);}assert.ok(QUALITY[0].far&&!QUALITY[2].far&&!QUALITY[3].far);});
