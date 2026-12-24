import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,statSync} from 'node:fs';
import {advanceNpcMotion,attend} from '../src/npc-motion.js';import {actorFrame,packedLayout,packed} from '../src/actor-assets.js';import {createMotion,advanceMotion,motionPose,advanceCreature,creatureStands,CREATURE_CRAWL} from '../src/actor-motion.js';import {createEnemy,updateEnemy} from '../src/enemy.js';
test('NPCs walk within a small neighborhood, face their movement and respect obstacles',()=>{const n={id:'test',x:0,z:0,role:'hiker'};let walked=false;for(let i=0;i<1200;i++){advanceNpcMotion(n,.05,(x,z,dx,dz)=>({x:Math.max(-1,x+dx),z:z+dz}));if(n.motion.walking)walked=true;assert.ok(n.x>=-1);assert.ok(Math.hypot(n.x,n.z)<=4.01);}assert.ok(walked);assert.ok(Number.isFinite(n.motion.heading));});
test('walk and idle use separate frames and blend between adjacent poses',()=>{const mesh={frameBytes:100};let a=actorFrame(mesh,true,.0625);assert.equal(a.frame,0);assert.equal(a.nextFrame,1);assert.equal(a.blend,.5);a=actorFrame(mesh,false,0);assert.equal(a.frame,8);assert.equal(a.nextFrame,9);});
test('a transformation completes before the creature starts chasing and does no instant damage',()=>{const m=createEnemy({id:'t',x:5,z:0});m.state='transforming';m.timer=2.8;m.transformDuration=2.8;const p={x:0,z:0};let events=updateEnemy(m,p,{visible:true},1);assert.equal(m.state,'transforming');assert.deepEqual(events,[]);events=updateEnemy(m,p,{visible:true},1.8);assert.equal(events.filter(e=>e.type==='transform_break').length,1);assert.equal(m.state,'chase');assert.ok(events.some(e=>e.type==='pursuit'));assert.ok(!events.some(e=>e.type==='damage'));});
test('every person and farm animal is a complete packed model that walks and looks round',()=>{for(const [name,low,high] of [['dato',1.6,1.8],['vakho',1.7,1.85],['nino',1.6,1.75],['tamar',1.5,1.7],['luka',1.75,1.9],['ana',1.6,1.75],['maia',1.6,1.75],['irakli',1.7,1.9],['elene',1.2,1.4],['stranger',1.7,1.9],['cow',1.4,1.6],['horse',1.9,2.1],['saddled',1.9,2.1]]){
 const base=new URL(`../assets/actors/${name}/`,import.meta.url),meta=JSON.parse(readFileSync(new URL('actor.json',base))),raw=readFileSync(new URL('actor.bin',base)),layout=packedLayout(meta);
 assert.equal(meta.frames,12);assert.equal(raw.length,layout.total);assert.ok(meta.vertices<65536);assert.ok(packed[name]);
 for(const f of [0,3,8]){let bottom=9,top=0;for(let v=0;v<meta.vertices;v++){const y=raw.readFloatLE(f*layout.frame+v*16+4);bottom=Math.min(bottom,y);top=Math.max(top,y);}assert.ok(Math.abs(bottom)<.03,`${name} ${f} stands on the ground`);assert.ok(top>low&&top<high,`${name} is ${top} m tall`);}
 assert.notDeepEqual(raw.subarray(0,layout.frame),raw.subarray(3*layout.frame,4*layout.frame),`${name} walking pose must change`);
 for(const texture of [packed[name].texture,'normal.jpg'])assert.ok(statSync(new URL(texture,base)).size>1000);
 const neck=packed[name].neck;if(neck)assert.ok(neck[0]<neck[1]&&neck[1]<high);
}});
test('people turn their head to Filip before their body, and let go when he leaves',()=>{const n={id:'nino',x:0,z:0,role:'villager'};advanceNpcMotion(n,.01);Object.assign(n.motion,{wait:20,walking:false,heading:0});
 attend(n,{x:4,z:0},.2);assert.ok(n.motion.gaze>.2);assert.ok(n.motion.heading<.3);for(let i=0;i<60;i++)attend(n,{x:4,z:0},.1);assert.ok(Math.abs(n.motion.heading-Math.PI/2)<.1);
 for(let i=0;i<80;i++)attend(n,{x:90,z:0},.1);assert.ok(Math.abs(n.motion.gaze)<.01);});

test('Filip and the creature are complete packed models',()=>{for(const [name,frames,textures] of [['filip',12,['color.png','normal.jpg']],['creature',24,['color.jpg','normal.jpg']]]){
 const base=new URL(`../assets/actors/${name}/`,import.meta.url),meta=JSON.parse(readFileSync(new URL('actor.json',base))),raw=readFileSync(new URL('actor.bin',base)),layout=packedLayout(meta);
 assert.equal(meta.frames,frames);assert.equal(raw.length,layout.total);assert.equal(meta.count%3,0);assert.ok(meta.vertices<65536);
 for(let i=0;i<meta.count;i++)assert.ok(raw.readUInt16LE(layout.index+i*2)<meta.vertices);
 for(let f=0;f<frames;f++){let low=9,high=0;for(let v=0;v<meta.vertices;v++){const y=raw.readFloatLE(f*layout.frame+v*16+4);low=Math.min(low,y);high=Math.max(high,y);}assert.ok(low>-.02&&low<.05,`${name} ${f} stands on the ground`);if(name==='filip')assert.ok(high>1.9);else assert.ok(f<12?high>1.8:high<1.7);}
 for(const texture of textures)assert.ok(statSync(new URL(texture,base)).size>1000);
 if(name==='filip'){assert.equal(meta.grip.length,12);const {whole,armLost}=meta.parts;assert.equal(whole[0],0);assert.ok(armLost[0]>0&&armLost[0]+armLost[1]===meta.count);}
}});
test('changing pose or posture blends from the pose that was shown',()=>{const m=createMotion();advanceMotion(m,{},1);const shown=motionPose(m),before=shown.blend<.5?shown.frame:shown.nextFrame;
 advanceMotion(m,{base:CREATURE_CRAWL,walking:true,cycles:.1},.01);let p=motionPose(m);assert.equal(p.frame,before);assert.ok(p.blend<.01);assert.ok(p.nextFrame>=CREATURE_CRAWL&&p.nextFrame<CREATURE_CRAWL+8);
 const target=p.nextFrame;advanceMotion(m,{base:CREATURE_CRAWL,walking:true,cycles:.1},.52);p=motionPose(m);assert.equal(p.nextFrame,target);assert.ok(p.blend>.98);
 advanceMotion(m,{base:CREATURE_CRAWL,walking:true,cycles:.01},.05);p=motionPose(m);assert.equal(p.frame,target);assert.ok(p.blend<.1);});
test('the creature stands to watch, hunts on all fours and does not stride in place',()=>{assert.ok(creatureStands('watch'));assert.ok(!creatureStands('chase'));
 const m=createEnemy({id:'t',x:0,z:0});m.state='chase';for(let i=0;i<40;i++){m.x+=.1;advanceCreature(m,.05);}assert.equal(m.motion.walking,true);assert.equal(m.motion.base,CREATURE_CRAWL);
 m.x+=80;advanceCreature(m,.05);assert.equal(m.motion.walking,false);m.state='watch';for(let i=0;i<40;i++)advanceCreature(m,.05);assert.equal(m.motion.base,0);assert.ok(motionPose(m.motion).frame>=8);
 for(let i=0;i<400;i++){m.x+=.03;m.state=i%90<45?'watch':'chase';advanceCreature(m,.02);const p=motionPose(m.motion);assert.ok(p.frame<24&&p.nextFrame<24&&p.blend>=0&&p.blend<=1);}});
