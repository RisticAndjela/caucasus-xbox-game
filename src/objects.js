import {NPCS} from './npcs.js';
import {WINTER_OBJECTS} from './winter.js';
import {HIDEOUTS} from './hiding.js';
import {LEFT_OBJECT} from './path.js';
import {YEAR_OBJECTS} from './years.js';
import {BEDS} from './bed.js';
import {DINNER} from './dinner.js';
// Story prototype locations. The narrative and placements can be edited independently of mechanics.
export const WORLD_OBJECTS=[
 {id:'rave_deck',kind:'trace',x:280,z:662,title:'THE LAST SET',text:'The DJ is dead beside the decks. A broken tape plays a few notes, then silence. Someone carved the same word into every record: LISTEN.\n\nThere are handprints all along the front edge of the stage, where the crowd stood. They were made from underneath.',visual:'radio'},
 {id:'svan_info',kind:'trace',x:-1070,z:218,title:'SVAN TOWERS',text:'These fictional towers are inspired by Upper Svaneti, Georgia, where medieval stone tower houses still stand among the mountains.',visual:'note'},
 {id:'chapel_info',kind:'trace',x:-1068,z:365,title:'MOUNTAIN CHAPEL',text:'This fictional stone chapel is inspired by Lamaria, the historic church above Ushguli in Svaneti. The village, chapel, and distances here are imagined.',visual:'note'},
 {id:'memory',kind:'trace',x:22,z:500,title:'GRAN PARADISO',text:'A photograph from the Gran Paradiso summit. 4,061 meters. A dark shape stands behind Filip, where no one stood that day.\n\nYou carried this in your wallet. You have not opened your wallet since the plane.',visual:'photo'},
 {id:'plane_door',kind:'trace',x:5,z:506,title:'THE DOOR OF THE PLANE',text:'Last night you held on to this with both hands.\n\nThere is moss on the handle. A young birch has grown up through the window, and it is taller than you are.\n\nBoot prints go from here toward the south-east, where a lamp is burning. They are fresh. They are your size.',visual:'door'},
 {id:'bandages',kind:'item',x:70,z:445,item:'medkit',title:'FIRST-AID KIT',visual:'medical'},
 {id:'trail_water',kind:'item',x:-110,z:700,item:'water',title:'WATER BOTTLE',visual:'water'},
 {id:'energy',kind:'item',x:480,z:745,item:'energy',title:'ENERGY BAR',visual:'supply'},
 {id:'phone',kind:'item',x:172,z:603,item:'phone',title:'PHONE',visual:'phone'},
 {id:'camp_checkpoint',kind:'checkpoint',x:550,z:725,title:'WRESTLING CAMP',visual:'camp'},
 {id:'abandoned_bag',kind:'trace',x:-335,z:125,title:'THE MISSING HIKER',text:'A torn backpack lies beside the trail. The strap has been pulled clean apart. A faint scraping comes from the trees, then stops.',visual:'bag'},
 {id:'bag_supplies',kind:'item',hidden:true,x:0,z:0,item:'medkit',title:'BACKPACK SUPPLIES',visual:'supply'},
 {id:'batteries',kind:'item',x:-965,z:245,item:'battery',title:'SPARE BATTERY',visual:'battery'},
 {id:'camera',kind:'trace',x:-1010,z:245,title:'BROKEN CAMERA',text:'The camera turns on despite its cracked screen. A rush of wings. In the last frame, something tall is standing closer than before.\n\nYou hang it round your neck. It still has film in it.',visual:'camera'},
 {id:'frame_1',kind:'trace',requires:'camera',hidden:true,x:-1030,z:300,title:'WHERE THE FIRST PHOTOGRAPH WAS TAKEN',text:'The frame matches this spot exactly. It shows the village, and a man bent over a broken camera.\n\nThe man is you. You did not hear a shutter.',visual:'photo'},
 {id:'frame_2',kind:'trace',requires:'camera',hidden:true,x:-640,z:190,title:'WHERE THE SECOND PHOTOGRAPH WAS TAKEN',text:'The trail, with your back in the middle of it. It was taken from very low down, by somebody lying in the grass, or by somebody who does not stand upright.\n\nThe grass here is still pressed flat. It is warm.',visual:'photo'},
 {id:'frame_3',kind:'trace',requires:'camera',hidden:true,x:12,z:512,title:'WHERE THE LAST PHOTOGRAPH WAS TAKEN',text:'This is where you woke up on the first morning. In the photograph you are still asleep. It is a careful picture, taken from close by, and somebody has pulled the blanket up over your shoulder.\n\nThere is one frame left on the film.',visual:'photo'},
 {id:'lamp_upgrade',kind:'item',x:-1030,z:270,item:'lamp',title:'BRIGHTER FLASHLIGHT',visual:'lamp'},
 {id:'map',kind:'item',x:930,z:-550,item:'mapFragment',title:'MAP FRAGMENT',visual:'map'},
 {id:'rope',kind:'item',x:890,z:-600,item:'climbingGear',title:'CLIMBING EQUIPMENT',visual:'gear'},
 {id:'tower_note',kind:'trace',x:-600,z:-735,title:'TOWER LOG',text:'Every evening, the same entry: “Spoke to the station. They sound tired. Told them that we can see them.”\n\nThe last entry is dated today. “A plane tonight, very low. Told him that he can let go now.”\n\nThe dust on the desk is years deep. The ink is wet.',visual:'note'},
 {id:'tower_radio',kind:'mission',x:-588,z:-735,title:'DAMAGED TOWER RADIO',visual:'radio'},
 {id:'tower_ladder',kind:'climb',x:-580,z:-700,toX:-618,toZ:-726,title:'TOWER APPROACH',requiresGear:false,visual:'climb'},
 {id:'summit_rope',kind:'climb',x:150,z:-990,toX:60,toZ:-1110,title:'NORTHERN RIDGE',requiresGear:true,visual:'climb'},
 {id:'cover_woods',kind:'cover',x:-280,z:350,title:'ROCK COVER',radius:9,visual:'cover'},
 {id:'cover_trail',kind:'cover',x:-440,z:-55,title:'ROCK COVER',radius:9,visual:'cover'},
 {id:'cover_village',kind:'cover',x:-1010,z:295,title:'ROCK COVER',radius:10,visual:'cover'},
 {id:'cover_tower',kind:'cover',x:-555,z:-710,title:'ROCK COVER',radius:9,visual:'cover'},
 {id:'stones',kind:'item',x:160,z:460,item:'stones',title:'STONE',visual:'stone'},
 // The long winter: clues that need nobody to be asked, and the low doors.
 ...WINTER_OBJECTS,
 ...HIDEOUTS,
 // What the earlier ones left, the table at the end, and the beds.
 ...YEAR_OBJECTS,LEFT_OBJECT,
 ...BEDS,
 DINNER,
];
export function makeObjects(){return [...WORLD_OBJECTS,...NPCS].map(x=>({...x,collected:false}));}
export function nearestInteractable(objects,x,z,range=7){let closest=null,best=range;for(const o of objects){if(o.kind==='cover'||o.collected||o.hidden)continue;let d=Math.hypot(x-o.x,z-o.z);if(o.kind==='climb')d=Math.min(d,Math.hypot(x-o.toX,z-o.toZ));if(d<best){best=d;closest=o;}}return closest;}
export function nearbyCover(objects,x,z){return objects.find(o=>o.kind==='cover'&&Math.hypot(x-o.x,z-o.z)<o.radius)||null;}
export function getClimbDestination(o,x,z){const nearStart=Math.hypot(x-o.x,z-o.z)<=Math.hypot(x-o.toX,z-o.toZ);return nearStart?{x:o.toX,z:o.toZ}:{x:o.x,z:o.z};}
