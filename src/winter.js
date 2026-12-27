// What the world itself tells, without anybody being asked: the long winter
// after the plane came down, and the low doors that join the shelters.
//
// The village was starving and somebody was carried down from the plane alive.
// He was called Filip. Nobody says that he is this Filip, and no line may.
// Nothing here is ever described in the act; it is laid out afterwards, tidily.
import {BUNKERS} from './bunkers.js';
export const FINDS=[
 {id:'winter_rules',x:85,z:554.5,visual:'post',title:'NAILED TO A POST',text:'For when it goes black.\n\nIf it walks around you, stand still.\nIf it calls you, it is not where the voice is.\nIf it breathes behind you, do not turn.\nIf it sings, put out your light. It only wants to see your face.\nIf it is eating, let it eat.\n\nThe last line is in a different hand. “If it takes hold of you, let it. It is feeling whether you are warm.”'},
 {id:'winter_cross',x:-153,z:351.5,visual:'cross',title:'A CROSS WITH A NAME',text:'Two lengths of yellow railing, bound into a cross. FILIP, it says, and last autumn’s date.\n\nThe cord is tied with your father’s knot. You try it with your own fingers, to be certain, and it comes undone the way it always does.\n\nThe ground in front is level. It has never been dug. But somebody still brings a plate here every day, and every day somebody licks it clean.'},
 {id:'winter_table',x:-265,z:223.5,visual:'table',winter:true,title:'A TABLE IN THE TREES',text:'A table has been laid beside the trail, with a white cloth and six chairs. The soup is warm.\n\nSix names on six cards, in a child’s best handwriting. Nino. Dato. Vakho. Tamar. Elene. Gio is crossed out, and written again.\n\nThere is a seventh card. FILIP. It is not at any of the chairs. It is leaning against the large dish in the middle.'},
 {id:'winter_scale',x:-425,z:141,visual:'scale',winter:true,title:'THE SHEEP SCALE',text:'An iron scale for weighing sheep hangs beside the trail, at the height of a man’s shoulders. The hook has been wrapped in a clean towel, so that it will not hurt.\n\nChalked on the post: LEVAN 31. GIO 84. FILIP 71.\n\nBefore a flight as small as yours they weigh you, for the fuel. Last night you weighed seventy-one.'},
 {id:'winter_drawing',x:-757,z:213,visual:'post',title:'A CHILD’S DRAWING',text:'Everybody in the village is sitting at a long table. They have all been given smiles, and very large hands.\n\nThere is a man lying down along the middle of the table, among the plates. He has a smile too.\n\nUnderneath, in crayon: FILIP CAME TO DINNER.'},
 {id:'winter_weights',x:417,z:700.5,visual:'post',title:'THE WEIGHT BOARD',text:'A board from the wrestlers’ gymnasium. Twelve names, and twelve weights.\n\nThe three heaviest have been underlined in pencil, by somebody with patient, old-fashioned handwriting. Next to them it says: after New Year.\n\nLuka’s name is the fourth. Next to it is a question mark, and next to that, in another hand: he has started eating less.'},
 {id:'winter_letter',x:780,z:658.5,visual:'letter',winter:true,title:'A LETTER THAT WAS NOT SENT',text:'“I am writing it down so that there is one place where it is true.\n\nIt was not mutton. We all knew that it was not. Nobody had had a sheep since November.\n\nHe thanked us when we carried him in. He told us his name, so that we would know whom to ask for if we needed anything. On the ninth day he asked why nobody would look at him.\n\nThe worst of it is that it was the first time in weeks that the children slept.”'},
 {id:'winter_sledge',x:-175.5,z:-1052,visual:'sledge',title:'A CHILD’S SLEDGE',text:'Two belts have been cut out of an aeroplane and nailed across a child’s sledge, to hold somebody down. There is a cushion at one end, for the head.\n\nThe runners have worn right through the paint. It is a long way from the ridge to the village, and by the look of them this has been pulled over it more than once.\n\nThey stopped here to rest. Somebody lying on his back has written in the frost on the rail, with one finger: THANK YOU.'},
 {id:'winter_graves',x:70.5,z:-690,visual:'graves',title:'FOUR OPEN GRAVES',text:'Four graves beside the trail. The earth lies in a ring around each of them, thrown outward.\n\nNext to every grave there is a folded towel, a set of clean clothes, and a pair of shoes with the laces already loosened. They have been here for some time. They are expected.\n\nThree of the piles are untouched. From the fourth, only the jacket is missing. You do up your collar.'},
 {id:'winter_fog',x:538.5,z:-406,visual:'letter',title:'THE LAST PAGE OF THE FOG TABLES',text:'Wind speed, direction, density, in neat columns. Then the columns stop.\n\n“I was wrong to call it a front. A front arrives. This comes home.\n\nI have drawn a line back from every place where it was seen. They all begin at a kitchen. It is always one step from somebody’s table, waiting to be asked to sit down.\n\nI do not think that it is hunting us. I think that we taught it what people do to each other when they are hungry, and it is trying to be one of us.”'},
 {id:'winter_seat',x:-50.5,z:-1250.5,visual:'wreck',winter:true,title:'THE PASSENGER SEAT',text:'The plane has been lying here for a long time. The snow has moved in. Through the gap where the door was you can see both pilots’ belts, fastened around nobody.\n\nThere was one passenger. His belt has been cut, from the front, by somebody else.\n\nThe list still hangs on its cord. RETURNED is ticked beside your name. Under it, in pencil: 19 days.\n\nThere are teeth marks along the armrest, deep and even, with the line of a thin wire running through them. You put your tongue against your own braces, and find the place that is bent.'},
];
export const FIND_IDS=FINDS.map(f=>f.id);
export const PHOTOS=[
 {id:'memory_2',kind:'trace',requires:'memory',hidden:true,x:-209.5,z:289.5,title:'GRAN PARADISO, AGAIN',text:'It is the same photograph. You left it lying near the place where you woke up.\n\nThe summit, 4,061 meters. Filip is smiling with his mouth closed, because of the braces. The dark shape has come up beside him, and has put its arm around his shoulders, the way that he once told it people do.\n\nThere is a wet thumbprint on the back.',visual:'photo'},
 {id:'memory_3',kind:'trace',requires:'memory_2',hidden:true,x:20.5,z:-1163.5,title:'GRAN PARADISO, FROM THE SUMMIT',text:'The photograph is standing against a stone, facing the way you would come up.\n\nThere is only one person in it now. It has your jacket on, and has done it up wrong. It is smiling as widely as it can. It has counted how many teeth there should be, and it is nearly right.\n\nOn the back, in your handwriting: Mum, I am fine. I will be home soon. Keep my dinner warm.',visual:'photo'},
];
// Things too large to walk through stand a little way from where Filip looks at
// them. half is the solid footprint, height how far it rises above the ground.
export const PROPS={
 winter_table:{dx:0,dz:-2.6,halfX:2.1,halfZ:.75,height:.95},
 winter_scale:{dx:0,dz:-1.6,halfX:.2,halfZ:.2,height:2.7},
 winter_seat:{dx:-5.4,dz:1.2,halfX:1.5,halfZ:6,height:2.6},
 way_7:{dx:0,dz:-1.9,halfX:1.5,halfZ:1.2,height:1.7},
 way_8:{dx:0,dz:-1.9,halfX:1.5,halfZ:1.2,height:1.7},
 way_9:{dx:0,dz:-1.9,halfX:1.5,halfZ:1.2,height:1.7},
};
// --- The low doors ----------------------------------------------------------
// One in every shelter, one in the village, one at the weather station and one at the old tower. All
// the walking between places already seen can be done down there instead.
const CELLARS=[{x:-955,z:300},{x:860.5,z:-536.5},{x:-610,z:-718}];
export const WAYS=[
 ['the shelter near the shepherd'],['the shelter behind the silent grove'],['the shelter under the northern ridge'],
 ['the shelter in the middle of the valley'],['the shelter west of the camp'],['the shelter by the lake'],['the shelter above the camp'],
].map(([name],i)=>({id:'way_'+i,name,x:BUNKERS[i].x,z:BUNKERS[i].z,inside:true}))
 .concat([{id:'way_7',name:'the cellar in the village',...CELLARS[0]},{id:'way_8',name:'the cellar at the weather station',...CELLARS[1]},{id:'way_9',name:'the cellar under the old tower',...CELLARS[2]}]);
export const WAY_IDS=WAYS.map(w=>w.id);
export const PASSAGES=[
 'The steps go down for much longer than the hill is high. A groove has been worn in the wall, at the height of a hand.',
 'There are jars on both sides, hundreds of them, each with a date and a first name. You notice that you are looking for the letter F.',
 'Someone is coming the other way. You both turn sideways, to let the other pass. He is wearing your jacket.',
 'Halfway along there is a table and a lamp. The chair is warm. Something smells wonderful, and your mouth waters before you can stop it.',
 'Children are singing behind the wall. When you stop, they stop. One of them stops a little late.',
 'You count your steps, so as not to think. Another voice is counting too. It corrects you, once.',
 'There is a bed down here, and somebody has made it. On the pillow lies a school photograph of you.',
];
export const PASSAGE_IDS=PASSAGES.map((_,i)=>'passage_'+i);
export const KNOWN_PASSAGE='The passage knows you by now. It seems shorter.';
export const WINTER_FLAGS=['winter',...FIND_IDS,'memory_2','memory_3',...WAY_IDS,...PASSAGE_IDS];
export const WINTER_OBJECTS=[
 ...FINDS.map(f=>({...f,kind:'trace'})),...PHOTOS,
 ...WAYS.map(w=>({id:w.id,kind:'passage',x:w.x,z:w.z-(w.inside?2.7:0),inside:!!w.inside,title:'A LOW DOOR',visual:w.inside?'hatch':'cellar'})),
];
const known=(flags,id)=>flags.includes(id);
const place=id=>FINDS.find(f=>f.id===id)||CELLARS[+id.slice(4)-7];
export const WINTER_SOLIDS=Object.entries(PROPS).map(([id,p])=>({x:place(id).x+p.dx,z:place(id).z+p.dz,halfX:p.halfX,halfZ:p.halfZ,height:p.height}));
// Where an unknown passage comes out: places that are a long walk away come first.
const UNKNOWN=[7,8,9,3,5,2,4,6,1,0];
export function waysFrom(flags,here){
 const list=WAYS.filter(w=>w.id!==here&&known(flags,w.id)).map(w=>({way:w,label:'Go to '+w.name}));
 const next=UNKNOWN.map(i=>WAYS[i]).find(w=>w.id!==here&&!known(flags,w.id));
 if(next)list.unshift({way:next,label:'Take the passage that you do not know'});
 return list;
}
/** The next line for a walk underground, with the flag that keeps it from coming twice. */
export function passageLine(flags){const i=PASSAGE_IDS.findIndex(id=>!known(flags,id));return i<0?{text:KNOWN_PASSAGE,flag:null}:{text:PASSAGES[i],flag:PASSAGE_IDS[i]};}
/** Where somebody comes out: in the middle of a shelter, or in front of a cellar door. */
export function wayOut(way){return way.inside?{x:way.x,z:way.z}:{x:way.x,z:way.z+1.2};}
