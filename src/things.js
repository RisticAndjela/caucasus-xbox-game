import {groundHeightAt} from './world.js';
import {HOUSES} from './buildings.js';
import {BUNKERS} from './bunkers.js';
import {CAMP_LAMP} from './lights.js';
// Ordinary things that people left: scanned models in assets/things/, packed by tools/forest/kit.py.
// Nothing here is ever explained. Some of the chairs face the wall.
const Q=Math.PI/2;
/** What an object of the game looks like: model, size, height above the ground, second things beside it. */
export const LOOKS={medical:[['medical',1.15,0,0,0]],water:[['thermos',1.35,0,0,0]],supply:[['cans',1.6,0,0,0]],camera:[['camera',1.7,0,0,0]],lamp:[['torch',1.5,0,0,0]],
 radio:[['radio',1.25,.34,0,0],['crate',1,0,0,0]],gear:[['crate',1.05,0,0,0],['axe',1,.0,.62,.1]],note:[['book',1.25,.44,0,0],['stool',1,0,0,0]],photo:[['cards',1.9,.02,0,0]],bag:[['bag',1.15,0,0,0]],supper:[['stool',1,0,0,0],['plate',1,.44,.04,0],['candle',.9,.44,-.13,.10]],packs:[['bag',1.15,0,0,0],['bag',1.05,-.14,.9,-1.1],['bag',.95,-.27,-.7,-1.7]],map:[['book',1.4,.02,0,0]]};
const furniture=i=>[
 ['bed',-3.0,-2.25,0,1],['rack',3.18,-1.2,-Q,1],['stove',2.95,2.9,.7,1],['chest',-3.15,1.7,Q,1],
 ...[[['table',2.9,.9,Q,1],['lantern',2.8,.6,.4,1.2,.8],['cans',3.0,1.2,1,1.3,.8],['chair',2.0,.9,-Q,1]],
     [['chair',2.85,-2.85,Math.PI*.75,1],['bucket',-2.0,-3.0,.4,1],['candle',-3.05,1.4,0,1.3,.46]],
     [['table',2.85,.9,Q,1],['plate',2.75,.7,0,1,.8],['plate',2.95,1.2,0,1,.8],['chair',2.0,.6,-Q,1],['chair',2.0,1.3,-Q-.2,1]]][i%3],
 ['mask',3.15,-1.1,-Q,1,.56],['basket',3.15,-1.55,-Q,1,1.02]];
const yard=i=>[
 ['barrel',7.9,7.0,i,1.05],i%2?['barrel',7.0,7.05,i*2,1]:['bucket',7.0,7.0,.3+i,1.1],['chest',-3.4,7.0,.05,1],['axe',-2.2,6.75,.4,1.2],
 ['chair',-5+i*1.7%3,7.35,i%3===1?0:Math.PI,1,4.34],['basket',3.4,7.3,.2,1.2,4.34],['stool',1.9,6.95,.5,1],...(i%3===0?[['spade',2.6,6.75,.1,1.15]]:[]),...(i%4===1?[['ladder',-7.4,7.2,.4,1]]:[])];
/** How much of a thing is bare metal under its dirt and rust. */
export const METAL={lantern:.7,stove:.75,bucket:.7,barrel:.45,cans:.8,axe:.35,spade:.4,plate:.25,thermos:.8,torch:.6,camera:.35,radio:.3};
/** Every standing thing: model, place, turn and size. */
export const THINGS=[...[['barrel',0,0,.4,1.1,-.03],['lantern',0,0,.9,1.35,1.02]].map(([name,x,z,turn,scale,up])=>({name,x:CAMP_LAMP.x+x,z:CAMP_LAMP.z+z,y:groundHeightAt(CAMP_LAMP.x,CAMP_LAMP.z)+up,turn,scale})),
 ...HOUSES.flatMap((h,i)=>{const floor=groundHeightAt(h.x,h.z);return yard(i).map(([name,x,z,turn,scale,up])=>({name,x:h.x+x,z:h.z+z,y:up?floor+up:groundHeightAt(h.x+x,h.z+z)-.03,turn,scale}));}),
 ...BUNKERS.flatMap((b,i)=>furniture(i).map(([name,x,z,turn,scale,up=0])=>({name,x:b.x+x,z:b.z+z,y:groundHeightAt(b.x+x,b.z+z)+up-.02,turn,scale,inside:true})))];
/** The barrels and chests by the house walls are solid too. */
export const THING_SOLIDS=THINGS.filter(t=>!t.inside&&(t.name==='barrel'||t.name==='chest')).map(t=>({x:t.x,z:t.z,halfX:t.name==='chest'?.6:.38,halfZ:t.name==='chest'?.26:.38,height:.9}));
export const placeOf=t=>[t.x,t.y,t.z,t.scale,Math.cos(t.turn),Math.sin(t.turn),1,0];
