import {WINTER_FLAGS} from './winter.js';
import {YEAR_FLAGS,YEAR_NEEDS} from './years.js';
import {DOOR_FLAGS} from './doors.js';
import {BED_FLAGS} from './bed.js';
import {LEFT_FLAGS} from './path.js';
import {LIAR_FLAGS,VERSIONS,liesKnown} from './liars.js';
import {SHOT_FLAGS} from './viewfinder.js';
import {DINNER_FLAGS,DINNER_MISSION} from './dinner.js';
import {SLED_FLAGS} from './sled.js';
// Independent objectives; discoveries may happen in any order.
export const MISSION_FLAGS=['bag','camera','camp','bunker','map','gear','tower_log','radio','signal_shelter','ridge','memory','elene_found','nino_reunited','rave','walk_open','walk_out','frame_1','frame_2','frame_3','knock_three','knock_two','debt_open','debt','horse_open','horse_led','horse_known','other_seen','other_elene','heard_plane','heard_book','heard_sent','station_out','rave_out',...WINTER_FLAGS,'plane_door',...YEAR_FLAGS,...DOOR_FLAGS,...BED_FLAGS,'wardrobe_shared',...LEFT_FLAGS,...LIAR_FLAGS,...SHOT_FLAGS,...DINNER_FLAGS,...SLED_FLAGS];
export const MISSIONS=[
 {id:'last_night',title:'LAST NIGHT',description:'I fell from a plane last night. Look around the place where I woke up, then ask somebody whether they saw it come down. A lamp is burning at the camp in the south-east.',needs:['plane_door','heard_plane'],reward:{energy:1}},
 {id:'family',title:'A VOICE IN THE FOG',description:'Find Elene near the village and let Nino know where she is. The voices in the fog are not all human.',needs:['elene_found','nino_reunited'],reward:{medkit:1}},
 {id:'missing',title:'THE MISSING HIKER',description:'Follow a torn backpack strap toward the abandoned village. Inspect the camera before whatever follows finds you.',needs:['bag','camera'],reward:{medkit:1}},
 {id:'shelter',title:'SHELTER IN THE MOUNTAINS',description:'Activate the wrestling camp checkpoint, then get inside a bunker. The sound at the door is not the wind. In the back wall there is a low door, and it comes out a long way from there.',needs:['camp','bunker'],reward:{water:1}},
 {id:'route',title:'THE LOST ROUTE',description:'Recover the map and climbing equipment from the silent weather station. Whoever worked there left in the middle of a sentence. When you have both, get away from the station, and do not go to anybody who calls you.',needs:['map','gear','station_out'],reward:{energy:1}},
 {id:'signal',title:'THE SIGNAL',description:'Read the tower log, inspect the damaged radio, then reach a bunker after something answers in the static.',needs:['tower_log','radio','signal_shelter'],reward:{battery:1}},
 {id:'ridge',title:'ACROSS THE RIDGE',description:'Cross the northern ridge with the climbing equipment. The plane is on the far side, below the summit, to the west. Find the seat you sat in.',needs:['ridge','winter_seat'],reward:{medkit:1}},
 {id:'rave',title:'THE LAST SET',description:'Find the abandoned stage in the woods and inspect the silent decks. Something kept listening after the music stopped. It was taught to clap in threes, and it is still waiting for somebody to do it back.',needs:['rave','rave_out'],reward:{battery:1}},
 {id:'memory',title:'A MOUNTAIN REMEMBERED',description:'A photograph from Gran Paradiso lies near the place where you woke up. Leave it where it is, and it turns up again further on. Something in it moves closer every time: here, on the trail to the village, and on the summit.',needs:['memory','memory_2','memory_3'],reward:{energy:1}},
 {id:'walk',title:'DO NOT TURN AROUND',description:'A shepherd on the trail to the village knows your name. He wants you to walk a lane in the silent grove, and to come out again without looking back.',needs:['walk_open','walk_out'],reward:{battery:1}},
 {id:'horse',title:'THE HORSE THAT WAITS',description:'A riderless horse at the wrestling camp wants to be followed. It knows where the shelters are. Speak to it again when it has shown you.',needs:['horse_led','horse_known'],reward:{energy:1}},
 {id:'knocks',title:'COUNT THE KNOCKS',description:'Spend some of the night in a bunker. You may answer, or you may stay quiet until it goes away. Find out first who knocks twice, and what knocks three times.',needs:['knock_three','knock_two'],reward:{energy:1}},
 {id:'frames',title:'THE LAST FRAME',opens:'camera',description:'There were three more photographs on the broken camera. Find where each was taken: among the village houses, on the trail past the silent grove, and beside the place where you began.',needs:['frame_1','frame_2','frame_3'],reward:{medkit:1}},
 {id:'other',title:'THE OTHER ELENE',opens:'nino_reunited',description:'Elene is safe with her mother in the village. Someone has seen Elene standing on the trail beyond the silent grove.',needs:['other_seen','other_elene'],reward:{water:1}},
 {id:'debt',title:'A NAME FOR THE MOUNTAIN',opens:'debt_open',description:'Vakho keeps the village safe, and he told you how. Meet Tamar by the alpine lake, then go back to him and decide.',needs:['debt'],reward:{battery:1}},
 {id:'remember',title:'THE MAN WHO CAME BACK',opens:'heard_plane',description:'I fell last night, but they say the plane came down in the autumn. Keep asking. Nino knows why everybody here has heard my name, and there is a line in her song that she would not sing to me.',needs:['heard_plane','heard_book','heard_sent'],reward:{medkit:1}},
 {id:'winter',title:'THE LONG WINTER',opens:'winter',description:'Somebody has been laying things out along the trails, very tidily, with my name on them. A table, a scale, a letter, a seat. Find out what they ate here, the winter after the plane came down.',needs:['winter_table','winter_scale','winter_letter','winter_seat'],reward:{medkit:1,energy:1}},
 {id:'years',title:'ONE EVERY AUTUMN',opens:'years',description:'I keep finding my own things, and they are older than I am. A backpack east of where I woke up, washing near the village, a stone on the trail to the silent grove. Somebody is knocking inside the empty houses, too; knock back as many times. And one of those creatures had something on it. I have to see its face from close by. When I have enough, I will ask to see the shepherd’s book again.',needs:YEAR_NEEDS,reward:{medkit:1,battery:1}},
 {id:'liars',title:'FOUR STORIES',opens:'liars_open',description:'Everybody here has a different story about the man from the plane. Ask Nino, Dato, the shepherd, and Tamar by the lake. Then show them what I have found, one thing at a time, and see who stops talking. When I know enough, Luka at the camp will want to hear whom I believe.',needs:['lies_known','trusted'],reward:{medkit:1}},
 {id:'supper',title:'A PLACE AT THE TABLE',opens:'table_laid',description:'They have laid a place for me, beside the spot where I woke up. I do not have to go. Everybody has been so kind about it.',needs:['ended'],reward:{energy:1}},
 {id:'sledge',title:'THE QUICK WAY DOWN',opens:'winter_sledge',description:'The sledge on the northern ridge is pointing downhill. The way has been marked with strips of cloth, all the way into the valley. It would be much faster than walking. I would only have to sit down on it.',needs:['sled_down'],reward:{energy:1}},
 DINNER_MISSION,
];
// Later stories stay out of the journal until something has led to them.
export function missionKnown(m,state){return !m.opens||state.flags.includes(m.opens)||state.completed.includes(m.id);}
export const MISSION_IDS=MISSIONS.map(m=>m.id);
export function createMissionState(){return {flags:[],completed:[],pendingScenes:[],seenScenes:[]};}
export function recordMissionFlag(game,id){if(!MISSION_FLAGS.includes(id))return false;const flags=game.missions.flags;if(flags.includes(id))return false;flags.push(id);return true;}
export function syncMissions(game){
 const flags=game.missions.flags,done=game.missions.completed,items=game.objects;
 const add=(condition,id)=>{if(condition&&!flags.includes(id))flags.push(id);};
 add(game.clues.includes('abandoned_bag'),'bag');add(game.clues.includes('camera'),'camera');add(game.clues.includes('tower_note'),'tower_log');
 add(items.some(o=>o.id==='camp_checkpoint'&&Math.hypot(game.checkpoint.x-o.x,game.checkpoint.z-o.z)<.1),'camp');
 add(YEAR_NEEDS.some(id=>flags.includes(id)),'years');add(flags.includes('year_book'),'table_laid');
 add(Object.values(VERSIONS).some(v=>flags.includes(v.flag)),'liars_open');add(flags.includes('liars_open')&&!!game.bonds&&liesKnown(game),'lies_known');
 add(game.survival.mapFragment,'map');add(game.survival.climbingGear,'gear');
 const newly=[];for(const mission of MISSIONS){if(done.includes(mission.id)||!mission.needs.every(id=>flags.includes(id)))continue;
  done.push(mission.id);for(const [item,count] of Object.entries(mission.reward))game.survival.inventory[item]=Math.min(99,game.survival.inventory[item]+count);newly.push(mission);
 }
 return newly;
}
export function missionLines(state){return MISSIONS.filter(m=>missionKnown(m,state)).map(m=>`${state.completed.includes(m.id)?'[DONE]':'[ ]'} ${m.title} (${state.completed.includes(m.id)?m.needs.length:m.needs.filter(x=>state.flags.includes(x)).length}/${m.needs.length})\n${m.description}\nReward: ${Object.entries(m.reward).map(([k,v])=>`+${v} ${k.toUpperCase()}`).join(', ')}`).join('\n\n');}
