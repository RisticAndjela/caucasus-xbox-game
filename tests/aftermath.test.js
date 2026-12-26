import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {CELLS,FALLEN,floorAt,layFallen,makeDebris,makeRemains,makeStains,stainMesh,SHOES} from '../src/aftermath.js';
import {makeRaveGeometry} from '../src/rave.js';import {RAVE,onStage,trodden} from '../src/dread-world.js';import {unpackTrees} from '../src/nature.js';import {groundHeightAt} from '../src/world.js';import {insideLandmark} from '../src/landmarks.js';
const file=readFileSync(new URL('../assets/dead/fallen.bin',import.meta.url)),parts=unpackTrees(file.buffer.slice(file.byteOffset,file.byteOffset+file.length));
test('everybody at the stage lies on the ground, none inside something solid',()=>{
 for(const light of [false,true]){const {data}=layFallen(parts,light);assert.ok(data.every(Number.isFinite));assert.ok(data.length/33<(light?33000:56000));let high=0;for(let i=0;i<data.length;i+=11){const over=data[i+1]-floorAt(data[i],data[i+2]);assert.ok(over>-.06,'nobody is under the ground');high=Math.max(high,over);}assert.ok(high>.25&&high<.9,`${high}`);}
 for(const f of FALLEN){assert.ok(parts[f.name]&&parts[f.name+'_lite'],f.name);assert.equal(insideLandmark(RAVE.x+f.x,RAVE.z+f.z,.2),false,f.name);}
 assert.ok(SHOES.length>15);assert.deepEqual([FALLEN[0].name,FALLEN[0].x,FALLEN[0].z],['dj',8,8],'as in the film on the phone');
});
test('a mirrored body keeps its outside outside',()=>{const area=(name,mirror)=>{const spot=FALLEN.find(f=>f.name===name&&!!f.mirror===mirror),one=layFallen(parts,true).data;let at=0;for(const f of FALLEN){if(f===spot)break;at+=parts[f.name+'_lite'].data.length;}let agree=0,all=0;for(let i=at;i<at+parts[name+'_lite'].data.length;i+=33){const e=(q)=>[0,1,2].map(k=>one[i+q*11+k]-one[i+k]),[a,b]=[e(1),e(2)],n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];agree+=n[0]*one[i+3]+n[1]*one[i+4]+n[2]*one[i+5]>0;all++;}return agree/all;};
 assert.ok(area('trod',false)>.85);assert.ok(area('trod',true)>.85);});
test('blood lies flat on the ground and on the stage, and every mark is in the picture',()=>{const list=makeStains();for(const m of list){const c=CELLS[m.cell];assert.ok(c,m.cell);assert.ok(c[0]+c[2]<=4096&&c[1]+c[3]<=2048);}
 const {data}=stainMesh(list);assert.ok(data.length/33<9000);for(let i=0;i<data.length;i+=11){assert.ok(data[i+6]>=0&&data[i+6]<=1&&data[i+7]>=0&&data[i+7]<=1);if(data[i+4]>.8)assert.ok(Math.abs(data[i+1]-floorAt(data[i],data[i+2])-.012)<1e-3);}
 assert.ok(stainMesh(makeRemains(-335,125)).data.length>0);});
test('the crowd left mud and the stage is bare boards, away from it the ground is as it was',()=>{assert.ok(trodden(RAVE.x,RAVE.z+16)>.9);assert.equal(trodden(RAVE.x,RAVE.z+90),0);assert.ok(onStage(RAVE.x+20,RAVE.z));assert.ok(makeDebris().data.every(Number.isFinite));assert.ok(makeRaveGeometry().data.length/27<22000);assert.ok(floorAt(RAVE.x,RAVE.z)>=groundHeightAt(RAVE.x,RAVE.z));});
