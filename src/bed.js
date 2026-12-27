// The bed in the shelter. From the second shelter on, somebody has been there first
// and made it. Each time he comes back it has been slept in again.
import {BUNKERS} from './bunkers.js';
export const NIGHTS=[
 {flag:'bed_1',text:'Somebody has made the bed. The sheet is folded down at one corner, the way your mother does it. On the stool there is a bowl of soup, and it is still steaming.\n\nA card leans against the bowl. FILIP, it says.\n\nThere is already a hollow in the mattress. It is exactly as long as you are.'},
 {flag:'bed_2',text:'Somebody has slept here since you were last inside. The blanket is warm. There is a wet place on the pillow, where he lay with his mouth open.\n\nThe bowl has been filled again. There are two spoons now.\n\nOn the back of the card, in your handwriting: I TOOK THE LEFT SIDE.'},
 {flag:'bed_3',text:'A pair of boots stands under the bed, side by side. They are yours. You look down. You are wearing them.\n\nWhen you fold back the blanket, the sheet has been scratched to ribbons, four and four and four, all round the shape of somebody who was lying very still.\n\nThere is a new card. FILIP, DO EAT SOMETHING. LOOK AT YOUR ARMS.'},
 {flag:'bed_4',text:'Somebody is asleep in the bed, with his face to the wall. He has pulled the blanket up over a black jacket.\n\nHe is breathing in time with you. When you hold your breath, he holds his.\n\nThen, without waking, he moves over to make room.'},
];
export const EAT={label:'Eat the soup and lie down',effects:{heal:true,hours:5,flag:'ate'},text:'It is the best thing that you have ever eaten. You do not ask what it is.\n\nYou sleep without dreaming. Once, toward morning, somebody tucks in your feet.'};
export const SHARE={label:'Lie down beside him',effects:{heal:true,hours:5,watched:1},text:'You lie down on the very edge. After a while an arm is laid across you, carefully, so as not to wake you. It goes all the way round you, and its fingers rest on the floor on your side of the bed.\n\nIt is a long time since you slept so well.\n\nIn the morning the bed is empty. You are holding the pull of a zip. Yours is still on your jacket.'};
export const LEAVE={label:'Leave it as it is',text:'You put the spoon back where it was.\n\nBehind you, as you turn away, something in the bed springs sighs.'};
export const TURN_BACK={label:'Go away quietly',text:'You are almost at the door.\n\n“As you like,” he says, in your voice, without turning round.'};
export const BED_FLAGS=['bed_made',...NIGHTS.map(n=>n.flag),'ate'];
export const BEDS=BUNKERS.map((b,i)=>({id:'bed_'+b.id,kind:'bed',requires:'bed_made',hidden:true,inside:true,x:b.x-1.75,z:b.z-1.75,title:'THE BED',visual:'supper'}));
export function createBed(){return {ready:false};}
const has=(game,id)=>game.missions.flags.includes(id);
/** Called when he comes in from outside. Returns the flag to record the first time, if any. */
export function enterShelter(bed,game){const first=!has(game,'bunker');bed.ready=!first;return !first&&!has(game,'bed_made')?'bed_made':null;}
/** What is to be found there: a new night if he has been away, otherwise nothing new. */
export function lookAtBed(bed,game){
 const night=NIGHTS.find(n=>!has(game,n.flag));if(!bed.ready||!night)return {text:night?'The hollow in the mattress is still warm. It is a little deeper than you are heavy.':'The bed is empty, and it has been made again. There is no card any more. They know that you know which one is yours.',choices:null};
 bed.ready=false;return {flag:night.flag,text:night.text,choices:night===NIGHTS.at(-1)?[SHARE,TURN_BACK]:[EAT,LEAVE]};
}
