// What Filip has worked out: the whole story in order, on the last pages of the
// journal. A line appears once anything that he has found, heard or been told proves
// it. Until then there is only a question, and the question says where to look.
const F=id=>({flag:id}),H=id=>({heard:id});
export const TRUTHS=[
 {by:[F('winter_table'),F('winter_scale'),F('winter_letter'),H('dato.mutton'),H('nino.winter')],line:'Seven autumns ago there was a hungry winter here. By November the village had nothing left.',ask:'What did they eat here, the winter after the plane came down? They have laid things out along the trail to the village.'},
 {by:[H('vakho.weights'),F('left_ledger'),F('lie_vakho')],line:'The shepherd’s boy, Levan, had died in the grove. He was the first that they ate. It lasted four days.',ask:'Whose are the other names on the sheep scale? The shepherd wrote the numbers down.'},
 {by:[F('left_ledger'),H('dato.met'),F('lie_vakho')],line:'Gio went out to look for the boy, and died too. Dato buried what was left of him beside the chapel.',ask:'What happened to Dato’s brother? If two knocks come at a shelter at night, I should answer, and then tell him.'},
 {by:[F('winter_sledge'),F('winter_letter'),F('lie_vakho'),H('tamar.letter'),F('say_tamar')],line:'Then they found a man in the plane. He was alive. They brought him down on a child’s sledge, and he thanked them.',ask:'Was the man in the plane really dead? There is a sledge below the northern summit, and a letter by the trail to the lake.'},
 {by:[F('lie_nino'),F('lie_dato'),F('shot_table')],line:'Tamar nursed him for nine days. On the ninth evening Nino sang, and Dato took the knife. He was the only one of the three who was not dead.',ask:'Who did it? Nobody will say. I could put what I have found in front of them. The broken camera from the village might show me.'},
 {by:[H('nino.winter'),H('nino.second'),F('lie_vakho')],line:'In the thaw he came back. He knocked twice, like a person. He was not a person any more.',ask:'What does the second line of the song mean? “It sends one back.” Nino knows, if I ask her about that winter.'},
 {by:[F('shot_tower'),F('left_radio')],line:'Since then they have called his name from the old tower every evening, to tell him that they are sorry.',ask:'Who is it that keeps calling me? It comes from the old tower.'},
 {by:[F('year_marks'),F('year_book'),F('year_jackets'),F('year_teeth')],line:'And every autumn since then a plane has come down, and somebody has walked out of the snow. Seven jackets, seven names. The name is always Filip.',ask:'Why does everybody remember me? There is washing on a line outside the village, and somebody is knocking inside the empty houses.'},
 {by:[F('left_ledger'),F('left_page_1'),F('lie_dato')],line:'They did not kill the others. They took them in and gave them everything that they had, out of the same pot as that winter.',ask:'What did they do with the ones who came later? Sometimes there is something on the path, with a candle.'},
 {by:[F('left_page_2'),F('year_drawings'),F('bed_3')],line:'Whoever eats from it grows long and thin, and loses his words.',ask:'What does the soup do? He kept a notebook. The pages are lying about beside the trails.'},
 {by:[F('left_page_3'),F('year_stone')],line:'They run after me because they want to warn me. All that is left of it is a roar. If I stand still, they stop.',ask:'Why do they run after me? One of them must have tried to say it. There is a stone on the trail to the silent grove.'},
 {by:[F('ended')],line:'I am the eighth.',ask:'Then who am I?'},
];
const knows=(game,p)=>p.flag?game.missions.flags.includes(p.flag):game.talk.heard.includes(p.heard);
export function truthLines(game){return TRUTHS.map(t=>t.by.some(p=>knows(game,p))?{known:true,text:t.line}:{known:false,text:t.ask});}
/** Only once there is something to put together; the last question comes when it is the only one left. */
export function truthPage(game){const lines=truthLines(game),known=lines.filter(l=>l.known).length;if(!known)return [];return lines.filter((l,i)=>i<lines.length-1||l.known||known===lines.length-1);}
