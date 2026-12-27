// Two-faced characters. Each one sincerely helps Filip and sincerely harms him;
// the text never says which side is the real one, because both are.
// A node is what a character says next. Choices apply effects and move to a node.
import {GROVE} from './dread-world.js';
const EFFECT_KEYS=['give','heal','hours','bell','flag','follow','watched','ambush','calm','sound'];
const has=(game,flag)=>game.missions.flags.includes(flag);
const stageOf=(game,id)=>game.bonds.stage[id]||'start';

export const BONDS={
 vakho:{
  start:{text:'A shepherd is standing beside the trail. He says your name before you have given it.\n\n“You walk loudly, Filip. I have a bell for you. It rings when they are near. Carry it and you will always know where they are.” He thinks about this. “And I will know where you are.”',choices:[
   {id:'take',label:'Take the bell',to:'bell',text:'He ties it to your pack himself. His hands are warm and careful, the way you would dress a child.\n\n“Good. Now you will hear them.”\n\nHe does not say who else will hear it.',effects:{bell:true,sound:'bell'}},
   {id:'refuse',label:'Refuse the bell',to:'nobell',text:'“As you like.” He sets the bell down on the path, exactly where your next step would have been.'}]},
  bell:{same:'task'},nobell:{same:'task'},
  task:{text:'“There is a lane in the silent grove, to the west. It is closed at the far end. My son walked into it.\n\nWalk to the last tree. Then walk out again. Someone will be behind you, all the way. Do not turn around. Not even if I ask you to.”',choices:[
   {id:'accept',label:'Agree to walk the lane',to:'walking',text:'“Good boy,” he says. He has already begun to look sorry.',effects:{flag:'walk_open'}},
   {id:'why',label:'“Why would you ask me to turn around?”',to:'walking',text:'“I would not. I will be standing here.”\n\nHe stamps once on the ground, as if to show you how solid it is. “So you will know that it is not me.”',effects:{flag:'walk_open'}}]},
  walking:{text:g=>has(g,'walk_out')?walkedText(g):'“The silent grove. The lane between the two walls of trees. To the last tree, and out.” He does not blink. “I will be standing here.”',when:g=>has(g,'walk_out'),choices:[
   {id:'ask',label:'Ask what he gets out of this',to:'debt',text:'“Every autumn the mountain is given a name, and then the village is left alone until spring. I choose the name. Somebody has to.”\n\nHe breaks his bread and gives you the larger half.\n\n“I helped you so that you would trust me. I also helped you because I like you. Go and meet Tamar, by the lake. She is kind. Then come back.”',effects:{give:{energy:1},flag:'debt_open'}},
   {id:'son',label:'Ask about his son',to:'debt',text:'“He turned around,” says Vakho. “Of course he did. It was my voice.”\n\nHe gives you a clean bandage. There are eleven more in his bag, each folded with great care. “The mountain wants another name now. Go and meet Tamar, by the lake. Then come back and we will talk about names.”',effects:{give:{medkit:1},flag:'debt_open'}}]},
  debt:{text:g=>g.bonds.stage.tamar?'Vakho is holding a small book open. The names in it go back a long way, and the handwriting is always his.\n\n“You have met Tamar. So have the others, the ones who stay. Nobody would come looking for her. Give me her name, and it will leave you alone for a long time.”':'“You have not been to see Tamar yet. By the alpine lake. She will be kind to you.” He turns a page. “It is easier when you have met them.”',when:g=>!!g.bonds.stage.tamar,choices:[
   {id:'name',label:'Give him Tamar’s name',to:'named',text:'He writes it down slowly and blows on the ink.\n\n“Thank you, Filip.” He means it. He presses supplies into your arms, more than he can spare.\n\nFor a long while afterwards the mountain is completely quiet. That is how you know it was accepted.',effects:{give:{medkit:1,battery:1},calm:600,flag:'debt'}},
   {id:'refuse',label:'Refuse to give a name',to:'refused',text:'“No,” he repeats, and seems glad of it. “Nobody says no.”\n\nHe writes for a moment anyway, then closes the book so that you cannot see the page. “Go to a shelter tonight. I have always liked you.”',effects:{give:{water:1},ambush:true,flag:'debt'}}]},
  named:{text:'“You will sleep well,” says Vakho. “I always do.”\n\nThe book is closed. There is a new ribbon in it.'},
  refused:{gone:true,text:''},
 },
 tamar:{
  start:{text:'A woman is standing by a very small fire. Two cups have been poured. Both are still steaming.\n\n“You are hurt somewhere,” says Tamar. “Everyone who gets this far is. Stay a while. Drink.”',choices:[
   {id:'drink',label:'Drink with her',to:'drank',text:'It tastes of honey and iron. Nothing hurts. It is the first time in days that nothing hurts.\n\nWhen you put the cup down, the light has moved. She is holding your hand. You do not remember giving it to her.\n\n“You slept so well,” says Tamar. “You were talking to the others.”',effects:{heal:true,hours:5,watched:1}},
   {id:'decline',label:'Leave the cup where it is',to:'declined',text:'She drinks hers, and then yours.\n\n“I will keep it warm for you.” She says it without any anger. “Listen, then. If you sleep in a shelter: people knock twice. We were all taught to knock twice. It has only learned that knocking is what we do, and it knocks three times.”'}]},
  declined:{text:'The second cup is full again, and still steaming. “You look tired,” says Tamar. She is right.',choices:[
   {id:'drink',label:'Drink it',to:'drank',text:'It tastes of honey and iron. When you put the cup down the light has moved, and somebody has taken off your boots and set them neatly by the fire.\n\nNothing hurts any more.',effects:{heal:true,hours:5,watched:1}},
   {id:'leave',label:'Not yet',to:'declined',text:'“No,” she agrees. “Not yet.”'}]},
  drank:{text:'There is a row of boots beside her fire. You had not noticed them before. The last pair is your size.\n\n“I heal everyone who comes here,” says Tamar. “I have never lied about that. I only do not like it when they leave.”',choices:[
   {id:'again',label:'Drink again',to:'drank',text:'It is easier the second time.\n\nWhen you open your eyes it is later than it should be. She has mended your jacket. She has been counting your breaths out loud, and does not stop at once when she sees that you are awake.',effects:{heal:true,hours:7,watched:1}},
   {id:'boots',label:'Take back your own boots',to:'released',text:'You are wearing your boots. You look down twice to be sure of it.\n\nWhen you look up, she is crying a little, and smiling. “Go quickly, then. While I am still being good.” She has packed something for you.',effects:{give:{medkit:1},follow:35}}]},
  released:{text:'“You should not have come back,” says Tamar. She has already poured the second cup.\n\nShe holds it out to you, and then, with what looks like a great effort, tips it into the fire.'},
 },
 trail_horse:{
  start:{text:'A tired mountain horse is standing at the edge of the camp. There is a saddle on its back, with the stirrups set for somebody much smaller than you.\n\nIt looks past you, at the trees, and then at you again.',choices:[
   {id:'calm',label:'Stand with it until it is calm',to:'leading',text:'Its breathing slows. After a while it walks a few steps, stops, and looks round to see whether you are following.',effects:{flag:'horse_open'}},
   {id:'leave',label:'Leave it alone',to:'start',text:'One of its ears follows the sound of your steps for as long as you can see it.'}]},
  leading:{text:g=>has(g,'horse_led')?'The horse led you to a shelter, and it was a good one. Now it is waiting for you to follow it again.\n\nIt is trembling. It keeps looking at the trees and then, quickly, away from them.':'It wants to be followed. It waits whenever you fall behind.',when:g=>has(g,'horse_led'),choices:[
   {id:'follow',label:'Follow it again',to:'known',text:'You take one step toward it. It takes one step back, out from between you and the trees.\n\nIt did lead you to the shelter. It has led other people there as well. While something is following you, nothing is following the horse.',effects:{ambush:true,flag:'horse_known'}},
   {id:'hold',label:'Hold the bridle and wait',to:'known',text:'You hold on. It pulls once, hard, and then leans its whole weight against you.\n\nUnder the saddle there is a row of small marks, one for each rider. It was never leading them away from anything. While something follows you, nothing follows the horse. It is only an animal, and it wants to live. It seems truly sorry.',effects:{give:{water:1},follow:30,flag:'horse_known'}}]},
  known:{text:'The horse lets you put your hand on its neck. It is looking over your shoulder.'},
 },
 cow:{
  start:{text:'A cow is grazing near the stone houses, its bell barely audible in the wind. It raises its head and looks at you for a long time.',choices:[
   {id:'stay',label:'Lean against it for a while',to:'bonded',text:'It is very warm. You stay until you are breathing at the same speed.\n\nFor a moment the mountain feels ordinary.',effects:{sound:'bell'}},
   {id:'leave',label:'Continue on your way',to:'start',text:'It goes on looking at you. It has stopped chewing.'}]},
  bonded:{text:'The cow has turned to face you. Whenever you come here, it has already turned to face you.'},
  taken:{gone:true,text:''},
 },
 other_elene:{
  start:{text:'Elene is standing on the path with her hands folded. You left her in the village, with her mother.\n\n“You took the wrong one home,” she says.',choices:[
   {id:'song',label:'Ask her for the end of the song',to:'sung',text:'“The mountain keeps its own,” she says at once, in a child’s voice. And then, in Nino’s voice, kindly: “and it sends one back.”',effects:{flag:'other_seen'}},
   {id:'pass',label:'Walk past her',to:'sung',text:'She lets you pass. Ten steps later she is singing. She is still singing at the same distance twenty steps after that.',effects:{flag:'other_seen',follow:45}}]},
  sung:{text:'“I am not her,” says the child. “I do not want you to be eaten, though. There is food under that stone. I put it there for you.”\n\nIt is true. There is food under the stone.\n\n“You only have to say my name.”',choices:[
   {id:'name',label:'Call her Elene',to:'named',text:'She closes her eyes, as if it were something warm.\n\n“Filip,” she says back. It is your voice. She has it exactly.',effects:{give:{medkit:1,energy:1},watched:2,flag:'other_elene'}},
   {id:'refuse',label:'Leave the food. Say nothing',to:'unnamed',text:'She nods, as though you had passed something. Or failed it.\n\n“Then take this. It was in the pocket of the last one.” She holds out a battery, and is careful not to touch your hand.',effects:{give:{battery:1},flag:'other_elene'}}]},
  named:{gone:true,text:''},unnamed:{gone:true,text:''},
 },
};
function walkedText(g){return g.bonds.walk==='looked'?'“You looked,” says Vakho. He is not angry. He takes your chin and turns your face to the light, gently, like a doctor. “Well. Now it has seen yours, too.”':'“You did not turn around,” says Vakho. He counts something on his fingers and stops one short. “I asked so nicely, too.”';}
export const BOND_IDS=Object.keys(BONDS);
export const KNOCKS={
 three:{title:'THREE KNOCKS',voice:'“Filip? It is Ana. Please. It is so cold.”',text:'You say her name into the dark.\n\nNobody is standing outside. In the mud there is one line of footprints, and it leads away from the shelter. The boots are yours.\n\n“Thank you,” says Ana’s voice, from inside, behind you.',effects:{watched:2,follow:40,flag:'knock_three'},silence:'“Good,” it says. Still in Ana’s voice.'},
 two:{title:'TWO KNOCKS',voice:'“Is someone there? My name is Gio. I am Dato’s brother.”',text:'A man leans on the wall outside, grey with cold. He will not come in.\n\n“Is he still keeping my place by the fire?” He weeps when you tell him, and gives you everything in his pockets. “Three winters I have been knocking. You are the first one who answered.”\n\nHe walks off toward the village. He leaves no footprints at all.',effects:{give:{medkit:1,battery:1},flag:'knock_two'},silence:'The footsteps go away. Someone is crying.'},
};
export function createBonds(){return {stage:{},bell:false,watched:0,walk:''};}
export function validBonds(b){return !!b&&typeof b==='object'&&!Array.isArray(b)&&!!b.stage&&typeof b.stage==='object'&&!Array.isArray(b.stage)&&Object.entries(b.stage).every(([id,s])=>Object.hasOwn(BONDS,id)&&Object.hasOwn(BONDS[id],s))&&typeof b.bell==='boolean'&&Number.isInteger(b.watched)&&b.watched>=0&&b.watched<=MAX_WATCHED&&['','kept','looked'].includes(b.walk);}
export function copyBonds(b){return {stage:{...b.stage},bell:b.bell,watched:b.watched,walk:b.walk};}
export const MAX_WATCHED=6;
export function nodeFor(game,id){const tree=BONDS[id];if(!tree)return null;let node=tree[stageOf(game,id)];while(node?.same)node=tree[node.same];return node;}
export function bondView(game,id){const node=nodeFor(game,id);if(!node)return null;const open=node.choices&&(!node.when||node.when(game));return {text:typeof node.text==='function'?node.text(game):node.text,choices:open?node.choices:null};}
// Whether somebody has more to ask at once, after a choice that moved the talk on from `before`.
export function moreToSay(game,id,before){return nodeFor(game,id)!==before&&!!bondView(game,id)?.choices;}
// Applies the choice to saved state; the caller performs its effects in the world.
export function chooseBond(game,id,index){const choice=bondView(game,id)?.choices?.[index];if(!choice)return null;game.bonds.stage[id]=choice.to;return choice;}
export function bondPresent(game,id){
 if(nodeFor(game,id)?.gone)return false;
 if(id==='tamar')return game.bonds.stage.vakho!=='named';
 if(id==='other_elene')return game.story.elene==='safe';
 return true;
}
// Objects that exist only once the story reaches them.
export function objectPresent(game,o){if(o.bond)return bondPresent(game,o.id);if(o.requires)return has(game,o.requires);return true;}
export function syncPresence(game){for(const o of game.objects)if(o.bond||o.requires)o.hidden=!objectPresent(game,o);}
export function raiseWatched(bonds,n){bonds.watched=Math.min(MAX_WATCHED,bonds.watched+n);}
// Lines in the journal that Filip did not write, in the order they appear.
export const OTHER_HAND=['GEORGIA, FILIP?','he stops when i stop. he reads this when he sleeps','do not look up from the page yet'];
export function bondJournal(game){
 const s=game.bonds.stage,notes=[];
 if(game.bonds.bell)notes.push('Vakho’s bell is on my pack. It rings when they are near. They have been near more often since he gave it to me.');
 if(s.vakho==='walking'&&!has(game,'walk_out'))notes.push('Vakho: walk the closed lane in the silent grove to the last tree and out again. Do not turn around.');
 if(s.vakho==='debt')notes.push('Vakho wants to talk about a name, after I have met Tamar by the lake.');
 if(s.vakho==='named')notes.push('Tamar’s fire is out. Nobody at the lake remembers a woman there.');
 if(s.vakho==='refused')notes.push('Vakho is no longer beside the trail. He left the bread.');
 if(s.tamar==='drank'&&s.vakho!=='named')notes.push('Tamar can heal anything. I keep losing hours.');
 if(s.tamar==='declined')notes.push('Tamar: people knock twice. It knocks three times.');
 if(s.trail_horse==='leading')notes.push('The horse by the camp wants to be followed.');
 if(s.trail_horse==='known')notes.push('The horse leads people to shelter so that something will follow them there instead.');
 if(s.cow==='bonded')notes.push('The cow in the village always faces me.');
 if(s.cow==='taken')notes.push('I should have died. It took the cow instead. I heard the bell again this morning.');
 if(s.other_elene)notes.push('There is a second Elene, on the trail near the grove.');
 // Lines that Filip did not write.
 OTHER_HAND.forEach((line,i)=>{if(game.bonds.watched>=2*(i+1))notes.push(line);});
 return notes.join('\n');
}
// Filip's one free death: the animal that trusted him goes in his place.
export function cowTakesPlace(game){if(game.bonds?.stage.cow!=='bonded'||(game.victims||[]).includes('cow'))return false;game.bonds.stage.cow='taken';raiseWatched(game.bonds,1);return true;}

// --- The lane -------------------------------------------------------------
const LANE={half:6,end:GROVE.z-15,mouth:GROVE.z+22};
export const WALK_LINES=[[.12,null],[.38,'“Filip. You dropped something.”'],[.66,'“Wait. I cannot walk so fast. It is Vakho.”'],[.88,'“Please. Just let me see your face.”']];
export function createWalk(){return {phase:'idle',armed:false,line:0};}
export function advanceWalk(w,game){
 const events=[];
 if(game.bonds.stage.vakho!=='walking'||has(game,'walk_out')){w.phase='idle';return events;}
 const inside=Math.abs(game.x-GROVE.x)<LANE.half&&game.z>GROVE.z-21&&game.z<LANE.mouth;
 if(w.phase==='idle'){if(inside&&game.z<LANE.end){w.phase='back';w.armed=false;w.line=0;events.push({type:'touch'});}return events;}
 if(!inside&&game.z<LANE.mouth){w.phase='idle';return events;}
 const south=-Math.cos(game.yaw);if(south>.6)w.armed=true;
 if(w.armed&&south<-.1){finish('looked');return events;}
 const t=(game.z-LANE.end)/(LANE.mouth-LANE.end);
 while(w.armed&&w.line<WALK_LINES.length&&t>=WALK_LINES[w.line][0])events.push({type:'line',text:WALK_LINES[w.line++][1]});
 if(game.z>=LANE.mouth)finish(w.armed?'kept':'looked');
 return events;
 function finish(result){w.phase='idle';game.bonds.walk=result;events.push({type:result});}
}
// --- Knocking ---------------------------------------------------------------
export function createKnock(){return {phase:'idle',kind:null,timer:12,left:0};}
export function advanceKnock(k,game,dt){
 const events=[],night=game.weather.hour>=18.5||game.weather.hour<5.5;
 if(!game.inBunker){if(k.phase!=='idle'){k.phase='idle';k.timer=12;}else k.timer=Math.max(k.timer,12);return events;}
 if(k.phase==='idle'){
  const kind=!has(game,'knock_three')?'three':!has(game,'knock_two')?'two':null;
  if(!kind||(!night&&game.missions.completed.length<3))return events;
  k.timer-=dt;if(k.timer>0)return events;
  k.phase='knocking';k.kind=kind;k.left=kind==='three'?3:2;k.timer=0;
 }
 k.timer-=dt;if(k.timer>0)return events;
 if(k.phase==='knocking'){if(k.left>0){k.left--;k.timer=k.left?.85:2.6;events.push({type:'knock'});}else{k.phase='waiting';k.timer=22;events.push({type:'voice',text:KNOCKS[k.kind].voice});}}
 else if(k.phase==='waiting'){const kind=k.kind;k.phase='idle';k.timer=60;events.push({type:'silence',text:KNOCKS[kind].silence,flag:'knock_'+kind});}
 return events;
}
export function answerKnock(k){if(k.phase!=='waiting')return null;const scene=KNOCKS[k.kind];k.phase='idle';k.timer=60;return scene;}
export function validEffects(e){return Object.keys(e||{}).every(k=>EFFECT_KEYS.includes(k));}
// --- The horse that leads ---------------------------------------------------
export const HORSE_SHELTER={x:618,z:636};
export function horseLeadStep(game,horse,dt){
 if(game.bonds.stage.trail_horse!=='leading'||has(game,'horse_led'))return null;
 const dx=HORSE_SHELTER.x-horse.x,dz=HORSE_SHELTER.z-horse.z,d=Math.hypot(dx,dz);
 if(d<4)return {arrived:true};
 if(Math.hypot(game.x-horse.x,game.z-horse.z)>15)return {waiting:true};
 const step=Math.min(d,5*dt);return {dx:dx/d*step,dz:dz/d*step};
}
