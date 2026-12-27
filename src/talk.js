// What people tell Filip when he asks. Each answer is a piece of the story, and
// some answers give him something new to ask somebody else about.
//
// The thread that runs through all of it: Filip remembers falling last night.
// Everyone here remembers him from last autumn. The reason is that another Filip
// falls every year (years.js). Nobody says so before the end of the game.
//
// A topic: label (what Filip asks), text (the answer), note (what he writes
// down), when(c) (only offered if true), flag (mission progress), pin (marked on
// his map). Topics are asked once; "what next" is always there and follows the
// missions.
import {readyForBook,SUPPER} from './years.js';
import {VERSIONS} from './liars.js';
const LANE={x:-500,z:276},SUPPER_PIN={x:SUPPER.x,z:SUPPER.z,name:'The table'};
export const TALK={
 nino:{
  topics:[
   VERSIONS.nino,
   {id:'song',label:'Ask her about the song',text:'“It is what we sing so that children will stay indoors. The mountain keeps its own.” She sings it under her breath, without the end.\n\n“There is a second line. We do not sing that one to children.”',note:'the song about the mountain has a second line that she would not sing.'},
   {id:'second',when:c=>c.flag('other_seen'),label:'“It sends one back.” Ask her what that means',text:'Nino puts the lantern down.\n\n“Who sang you that?” She does not wait for an answer. “There was a year when a man walked down off the mountain by himself. Everyone was so happy. His mother had already buried him, you see. She set the table, and he sat down, and he knew all our names.”\n\n“He was very kind,” says Nino. “He was never once cold.”',note:'“it sends one back.” A man once walked down after his mother had buried him.',flag:'heard_sent'},
   {id:'plane',label:'Ask whether she saw the plane come down',text:'“Last night?” Nino shakes her head. “We heard a plane in the autumn. By the time the men could go up there, it had snowed.”\n\nShe looks at your boots, and then at your face, for slightly too long. “They did not find anybody to bring home.”',note:'no plane came down last night. One came down in the autumn.',flag:'heard_plane'},
   {id:'name',when:c=>c.heard('nino.plane')||c.heard('ana.plane'),label:'“How does everybody here know my name?”',text:c=>'“It is written down,” says Nino, and is sorry at once.\n\n'+(c.stage('vakho')==='refused'?'“The shepherd kept a book. He has gone, and he left it on my step.”':'“The shepherd on the trail keeps a book. Ask him to show you. No. Do not ask him. If he offers, look at the last page only.”'),note:'my name is written in the shepherd’s book.'},
   {id:'page',when:c=>c.heard('nino.name')&&c.stage('vakho')==='refused'&&!c.flag('heard_book'),label:'Ask to see the book',text:'She opens it for you at the ribbon. One name for every autumn, all in the same patient handwriting.\n\nLast autumn it is Filip.\n\n“It is a common name,” says Nino.',note:'the name for last autumn is Filip.',flag:'heard_book'},
   {id:'autumns',first:true,when:c=>!c.flag('year_book')&&c.flag('heard_book')&&readyForBook(c.flag),label:'“Who was it the autumn before that?”',text:'Nino turns back one page, and lays her hand flat across it. She is not quick enough.\n\nThe autumn before, it is Filip. The ink is browner.\n\n“You must be hungry,” says Nino. She has tears in her eyes, and she is smiling. “We have laid a place for you. Out there, where you came down. It will be warm. Everybody is going to be there.”',note:'the autumn before last, the name was Filip as well. They have laid a place for me, where I came down.',flag:'year_book',pin:SUPPER_PIN},
   {id:'winter',when:c=>c.flag('winter_table')||c.flag('winter_letter'),label:'Ask what they ate that winter',text:'Nino does not pretend not to understand. She only looks to see where the child is.\n\n“He was so kind about it,” she says. “The first night, he asked us if we had enough.”\n\nShe straightens your collar. “And when the thaw came, somebody knocked. Twice, like a person. What would you have done? We laid another place.”',note:'she did not deny what they ate. She said that he was kind about it, and that in the thaw he knocked.'},
   {id:'gio',when:c=>c.heard('dato.gio'),label:'Ask about Dato’s brother',text:'“Gio went up seven winters ago to look for the shepherd’s boy. He was the only one who offered.”\n\nShe lowers her voice. “Dato still cooks for two. We let him. Some mornings both plates are empty.”',note:'Gio went to look for the shepherd’s boy and did not return. Some mornings both of Dato’s plates are empty.'},
   {id:'home',when:c=>c.story('elene')==='safe',label:'Ask how Elene is',text:'“She is asleep. She sleeps with her eyes open now. Children do that, after a fright.”\n\nBehind her, the table is set for three. “She keeps asking me who the other girl is.”',note:'Elene sleeps with her eyes open, and asks about another girl.'}],
  next:[
   [c=>c.flag('table_laid')&&!c.flag('ended'),'“You will come, won’t you? It is getting cold.” She does not say whether she means the food.'],
   [c=>c.flag('heard_book')&&readyForBook(c.flag)&&!c.flag('year_book'),'She sees you looking at the book. “Ask me,” she says. “I would rather that you asked.”'],
   [c=>!c.flag('elene_found'),'“Look below the houses, on the side of the grove. When she is frightened she hides where she can still see our door.”'],
   [c=>!c.flag('nino_reunited'),'“You have seen her? Tell me. Please, say it.”'],
   [c=>!c.flag('camera'),'“A photographer left his camera on the ground between our houses. None of us will touch it. It still makes the sound.”'],
   [c=>!c.flag('frame_1'),'“He stood just there, behind the last houses, when he photographed us. Go and stand where he stood.”'],
   [c=>c.story('elene')==='safe'&&!c.flag('other_elene'),'“People say there is a child on the trail, past the grove. In a coat like hers.” She pulls the door shut behind her. “I am not going to go and look. Would you?”'],
   [c=>c.flag('winter')&&!c.flag('winter_seat'),'“Do not look for the plane,” says Nino. “It is beyond the summit, a little to the west. I am only telling you so that you will know where not to look.”'],
   [c=>!c.flag('walk_open'),'“If the shepherd by the trail speaks to you, be polite. We are all very polite to him.”']],
 },
 dato:{
  topics:[
   VERSIONS.dato,
   {id:'bell',label:'Ask who rang the bell the third time',text:'“We ring twice, so that people will know it is people. I pulled the rope twice, and I let go of it.”\n\nHe shows you his palms. The rope has burned them. “Then it went down again. Slowly. The way you do a thing when you are learning it.”',note:'people ring twice and knock twice. Something else is learning how.'},
   {id:'gio',label:'Ask about his brother',text:'“Gio. He is late, that is all. Seven winters.”\n\n“Some nights there are two knocks on the wall, and by the time I am on my feet he has gone. I am slow now. He goes from shelter to shelter.” He takes hold of your sleeve. “If you are in one of them, and it is two, please. You answer.”',note:'if there are two knocks at a shelter, it may be his brother Gio. He asked me to answer.'},
   {id:'mutton',when:c=>c.flag('winter_letter')||c.flag('winter_scale'),label:'“What was on the table, that winter?”',text:'“Mutton,” says Dato, before you have finished. “It was mutton.”\n\nHe says it to the bell, and to his hands, and to the second plate. He has evidently been saying it for a long time.\n\nThen he leans toward you, breathes in, and closes his eyes. “You still smell of the salt,” he says. He is ashamed at once. His mouth is watering.',note:'“It was mutton.” Then he said that I still smell of the salt.'},
   {id:'met',when:c=>c.flag('knock_two')&&c.heard('dato.gio'),label:'Tell him about the two knocks',text:'“Was he cold?” asks Dato. He is already putting out a second plate.\n\n“He did not have to come all that way,” he says after a while. “I can see him from here. He has been beside the chapel since the thaw. I dug it myself.”',note:'Gio is buried beside the chapel. Dato dug the grave himself, and still lays a place for him.'},
   {id:'photographer',label:'Ask whose camera is lying in the village',text:'“Irakli’s. A polite man. He photographed whatever was walking behind him.”\n\n“One morning he showed me a picture of himself, asleep. A good picture. He asked me which of us had taken it.” Dato listens for the bell. “He left his bag by the trail and ran.”',note:'the camera belonged to Irakli. Somebody had photographed him asleep.',pin:{x:-335,z:125,name:'Irakli’s backpack'},pinned:c=>c.flag('bag')},
   {id:'shepherd',when:c=>c.heard('nino.name')||!!c.stage('vakho'),label:'Ask about the shepherd',text:'“Every autumn he comes down and counts us. Every spring we are all still here. Nobody asks him how he does it.”\n\nHe turns his collar out to show you the stitching. “He mended my coat, the winter Gio went. He wept the whole time. I have never known what to do about that.”',note:'Vakho counts the village every autumn. He wept while he mended Dato’s coat.'},
   {id:'quiet',when:c=>c.stage('vakho')==='named',label:'Ask why it is so quiet now',text:'“Because it has been fed,” says Dato.\n\nHe turns to you with real gratitude, and then he understands who he is looking at. “Whose name was it?” And quickly: “No. Do not. Let me be grateful.”',note:'it is quiet because of the name I gave.'}],
  next:[
   [c=>!c.flag('year_marks'),'“If they knock from inside a house, knock back. The same number, no more and no fewer. They are only lonely.” He counts something on his fingers. “There are three of them.”'],
   [c=>c.flag('years')&&!c.flag('year_jackets'),'“Somebody does the washing, just outside the village, beside the trail. Every autumn there is one more jacket on the line.”'],
   [c=>!c.flag('bag'),'“Irakli dropped his bag by the trail, beyond the grove, near where the shepherd stands. There was medicine in it.”'],
   [c=>!c.flag('camera'),'“The camera is between the houses, a few steps from here. Look at the last picture. Then tell me it was only the light.”'],
   [c=>!c.flag('knock_three')||!c.flag('knock_two'),'“Sleep in a shelter. When somebody knocks, count before you answer. Count before you do anything.”'],
   [c=>c.flag('camera')&&!c.flag('frame_2'),'“Irakli took one lying down, on the trail beyond the grove. The grass has not stood up again since.”'],
   [c=>c.flag('winter')&&!c.flag('winter_scale'),'“Do not stop at the scale, on the trail beside the grove. It is for sheep.” He nods several times. “We used it for sheep.”'],
   [c=>!c.flag('dinner_out'),'“There is still a light in the last house, on the western edge of the village. Zaza and his people went down to the city that spring, and they never cleared the table.” He listens. “I still hear them sit down.”'],
   [c=>!c.flag('tower_log'),'“There was a man in the old tower, far to the north. He wrote everything down. Perhaps he wrote down what rang my bell.”']],
 },
 luka:{
  topics:[
   {id:'count',label:'Ask who is missing',text:'“We were twelve. Three went into the trees after the music, and they did not come back.”\n\nHe goes on winding the tape around his hand, long after it is covered. “I count us every night, in the dark. It is always twelve.”',note:'three of the twelve wrestlers are gone. When he counts in the dark, there are still twelve.'},
   {id:'music',label:'Ask about the music',text:'“Some people carried a stage up into the woods, down the trail from here, and played for three nights.”\n\n“On the last night nobody was dancing any more, but they still clapped. Three, and then a pause. Three, and then a pause.” He taps it on his knee, notices, and stops. “They were teaching it. They did not know.”',note:'on the last night at the stage, something in the trees learned to clap in threes.',pin:{x:280,z:662,name:'The stage'},pinned:c=>c.flag('rave')},
   {id:'board',when:c=>c.flag('winter_weights'),label:'Ask him about the weight board',text:'Luka lays down his fork. There is a great deal left on his plate.\n\n“The shepherd came to see us train. He said that we were fine, strong boys. He felt our arms.” He pushes the plate toward you. “I have lost eleven kilos. I do not think that he is going to choose me now.”\n\nHe watches you not eat. “You see,” he says. “You have thought of it, too.”',note:'he is starving himself, so that the shepherd will not choose him.'},
   {id:'wardrobes',label:'Ask about the wardrobes beside the trails',text:'“The village put them out. Bedroom wardrobes, with the clothes still in them. They say that it is only polite.”\n\n“If you have to get into one, do not let it see you do it. And when it stops walking, stop breathing. It is listening.” He winds more tape around his hand. “One of our boys stayed in there for a whole night. In the morning he said that somebody had been holding his hand.”',note:'the village left wardrobes beside the trails. Get in unseen, and hold my breath whenever it stops to listen.'},
   {id:'horse',label:'Ask about the saddled horse',text:'“Our cook’s boy used to ride it. It came back without him.”\n\n“People follow it, you know. It is a good horse. It takes them straight to a shelter, and then it comes back here, alone.” He watches it chew. “Have you noticed how well fed it is?”',note:'the horse takes people to shelter and always comes back alone.'},
   {id:'ana',when:c=>!c.victim('ana'),label:'Ask about Ana',text:'“She leaves a light on, for anybody who might come back.” He says this as if it were an illness.\n\n“I asked her to stop. Whoever comes back will see it. So will whatever comes back.”',note:'he is afraid of the light Ana leaves on.'},
   {id:'gone',when:c=>c.victim('ana'),label:'Ask where Ana is',text:'“In the trees,” says Luka. “She has been calling me since it got dark. She has thought of some very good reasons.”\n\nHe has pushed tape into his ears. He has been reading your lips.',note:'Ana is gone. He can hear her calling, and he will not answer.'},
   {id:'fight',label:'Ask how to fight one',text:'“Face it. Three quick cuts, or two with your whole weight. That puts it down. It does not keep it down. If it has hold of you, do not pull. Hit.”\n\n“If it leans back, it is about to jump to where you are going. So go somewhere else.” He nearly smiles. “And throw a stone. It cannot help looking. That is the only human thing about it.”',note:'three quick cuts or two heavy ones put it down for a while. It gets up again. When it leans back, change direction. A thrown stone always draws it.'}],
  next:[
   [c=>c.flag('liars_open')&&!c.flag('lies_known'),'“If somebody lies to you, do not argue with them,” says Luka. “Put something in front of them, and wait. It works on my mother.”'],
   [c=>c.flag('lies_known')&&!c.flag('trusted'),'“You have been talking to them,” says Luka. “Sit down. Tell me all of it, and tell me whom you believe.”'],
   [c=>c.flag('years')&&!c.flag('year_face'),'“If you want to see one from close by, put it down first. Or stand quite still when it stops. Sometimes they stop.” He frowns. “I do not know why they stop.”'],
   [c=>c.flag('years')&&!c.flag('year_bag'),'“That pack of yours. There is one just like it lying in the grass, along the trail to the west, past the stage. I thought that you had thrown it away.”'],
   [c=>!c.flag('camp'),'“Put your things down at the camp first. If something happens to you, this is where we would carry you.”'],
   [c=>!c.flag('horse_led'),'“If you need a shelter, calm the horse and let it lead you. Just do not follow it a second time.”'],
   [c=>!c.flag('bunker'),'“There is a concrete shelter just north of the camp. They never go inside. There is a low door at the back of it. One of our boys went down there after supper, and an hour later he walked out of a cellar in the village.”'],
   [c=>!c.flag('knock_three')||!c.flag('knock_two'),'“Stay one night in a shelter, and count the knocks. People knock twice.”'],
   [c=>c.flag('winter')&&!c.flag('winter_letter'),'“Somebody hid a letter beside the trail to the lake, inside a box. I read half of it. I have not been able to eat meat since.”'],
   [c=>c.flag('rave')&&!c.flag('rave_out'),'“If they clap for you, over there, I would not start. They do not know how to stop.”'],
   [c=>!c.flag('rave'),'“Go and look at the stage, west of here. See what is written on the records. Then you will stop whistling when you walk.”']],
 },
 ana:{
  topics:[
   {id:'plane',label:'Ask whether she saw the plane come down',text:'“I have seen it. It is on the far side of the ridge, under the snow. You can see the tail from the summit, on a clear day.”\n\n“We looked for the pilots. The seats were empty, and the belts were still fastened.” She frowns. “But that was in the autumn, Filip.”',note:'the plane has been lying beyond the ridge since autumn. The pilots’ belts were still fastened around nobody.',flag:'heard_plane'},
   {id:'you',when:c=>c.heard('ana.plane')||c.heard('nino.plane'),label:'“Have we met before?”',text:'She laughs, and then she sees that you are not joking.\n\n“You slept here for two nights. You hardly said a word. You mended this for me.” She turns her bag round to show you the strap.\n\nIt is your knot. Nobody else ties it that way. Your father invented it.',note:'she says I slept at the camp in the autumn. The knot on her bag is mine.'},
   {id:'light',label:'Ask about the light she leaves on',text:'“Somebody did come back to it once. In the morning there was a wet place on the floor beside my bed, in the shape of a person lying down.”\n\n“It had not touched anything. It had only wanted to be near somebody, I think.” She trims the wick. “I still leave it on. Is that very stupid?”',note:'something lay on the floor beside her bed until morning, and did her no harm.'},
   {id:'voice',when:c=>c.flag('knock_three'),label:'Tell her that you heard her outside the shelter',text:'“I have not left the camp.” She thinks about it longer than you would like.\n\n“What did I want?” she asks. And then, quietly: “Did I sound cold?”',note:'the voice outside the shelter was not hers. She asked me if it had sounded cold.'},
   {id:'luka',when:c=>c.heard('luka.count'),label:'Ask about Luka’s counting',text:'“He goes from bed to bed and touches every head. I pretend to be asleep.”\n\n“Last night he counted me, and then he went on to the bed next to mine. It has been empty for a week.” She will not look at it. “He said ‘twelve’, and he sounded so relieved.”',note:'at night Luka counts somebody in a bed that is empty.'},
   {id:'sledge',label:'Ask for a quicker way down from the ridge',text:'“There is the sledge,” says Ana. “It stands on the trail between the old tower and the summit. The children marked the way with strips of cloth, right down into the valley.”\n\nShe pulls the strap of her bag tight. “Look behind you once, before you go. Then do not look again. It is only fog, and it is not as fast as you are. Not if you steer.”',note:'a sledge stands on the trail between the old tower and the summit. The way down is marked with cloth. Steer, and do not look back.',pin:{x:-175.5,z:-1052,name:'The sledge'},pinned:c=>c.flag('sled_down')}],
  next:[
   [c=>c.flag('lies_known')&&!c.flag('trusted')&&c.victim('luka'),'“Tell me what they said to you,” says Ana. “All of it. And then tell me whom you believe.”'],
   [c=>!c.flag('camp'),'“Leave something of yours at the camp. That way we will know where to bring you back to.”'],
   [c=>!c.flag('gear'),'“You need climbing gear for the ridge. Ours is at the weather station, beside the trail north-east of here. We left in a hurry.”'],
   [c=>c.flag('ridge')&&!c.flag('winter_seat'),'“The plane is past the summit cross, a little to the west. Somebody has been taking it apart. Only the inside.”'],
   [c=>c.flag('ridge')&&!c.flag('sled_down'),'“You do not have to walk down from the ridge. There is a sledge on the trail, a little below the summit. Sit well back on it.”'],
   [c=>!c.flag('ridge'),'“The marked rope is below the northern summit. Go slowly. And do not worry if it moves before you have touched it.”'],
   [c=>!c.stage('tamar'),'“There is a woman by the lake, east of here, who heals people. She is lovely. Be careful to notice what time it is.”'],
   [c=>!c.flag('rave'),'“Three of ours went to that stage, west of the camp. If you go, listen before you walk in. If it goes quiet when you stop, come back.”']],
 },
 maia:{
  topics:[
   {id:'irakli',label:'Ask who she is travelling with',text:'“Irakli. He carried the camera, and I carried the food.”\n\n“He found out that it came nearer whenever he looked through the viewfinder. So he stopped looking. He held the camera behind his back, and went on pressing the button.” She folds the torn map along the wrong lines. “There were four pictures. He only showed me one.”',note:'Irakli photographed what followed him without looking at it. There were four pictures.'},
   {id:'bag',when:c=>c.flag('bag')&&c.heard('maia.irakli'),label:'Tell her about the torn backpack',text:'“The strap?” She nods several times. “Then he took it off himself. He used to say that if anything ever got hold of him, he would leave it the bag.”\n\n“He would have come here afterwards,” says Maia. “I have been standing where he can see me.”',note:'she is still standing where Irakli would be able to see her.'},
   {id:'fog',label:'Ask her about the fog',text:'“I measured it, from the station. It moves against the wind.”\n\n“Then I understood what it was moving toward. Whenever one of us shouted a name, it went there.” She has been speaking very softly the whole time. “So now I just say ‘you’.”',note:'the fog moves toward any place where a name has been called out.'},
   {id:'tower',label:'Ask about the old tower',text:'“We used to talk to it by radio. A man answered every evening. He was so glad of the company.”\n\n“In the end I walked over there. The dust on the stairs was years old. Nobody had been up.” She rubs her arms. “I came back here and told Irakli. And at seven o’clock the man answered, and asked me why I had not come all the way up.”',note:'the man who answered from the old tower had not been there for years.',pin:{x:-600,z:-735,name:'The old tower'},pinned:c=>c.flag('tower_log')},
   {id:'tables',when:c=>c.flag('winter_fog'),label:'Tell her that you found the last fog table',text:'“Then you know where it begins.” She is quiet for some time.\n\n“We ate with them once, in the village. It was a good stew. Irakli asked for the recipe, and they all laughed, and then nobody was laughing.” She presses both hands against her stomach. “It follows me. It has never followed Irakli. He was not hungry that evening.”',note:'she ate with them in the village once. The fog has followed her ever since.'},
   {id:'horn',label:'Ask who blows the horn',text:'“I do not know. When it sounds, they stop whatever they are doing and go.”\n\n“I used to think that somebody up there was saving us.” She listens for a moment. “My grandfather had a horn. He blew it when the food was ready.”',note:'the horn calls them away. Perhaps it does not save anybody. Perhaps it calls them to eat.'}],
  next:[
   [c=>!c.flag('map'),'“There is a piece of my map lying by the station, just south of it. I am not going back there for it. You could.”'],
   [c=>!c.flag('gear'),'“The climbing gear is on the west side of the station. If you hear steps while you are packing it, finish packing. They wait.”'],
   [c=>!c.flag('tower_log'),'“Read the log at the old tower, far to the west. Read it before you touch the radio.”'],
   [c=>!c.flag('radio'),'“If you have read the log, then try the radio next to it. Do not tell it your name.”'],
   [c=>!c.flag('signal_shelter'),'“It answered you? Then get inside a shelter. Any of them. It only knows where you were when you spoke.”'],
   [c=>!c.flag('ridge'),'“With that gear you can take the marked rope, below the northern summit.”'],
   [c=>c.flag('camera')&&!c.flag('frame_3'),'“Three pictures I never saw? One in the village and one on the trail, surely. And the last one…” She looks at you. “Where did you wake up?”']],
 },
 elene:{
  topics:[
   {id:'other',label:'Ask what she is hiding from',text:'“There is a girl. She has my coat.”\n\n“When I wave, she waves too,” says Elene. “But she is a little bit late.”',note:'there is a girl who copies her, a little bit late.'},
   {id:'dinner',when:c=>c.flag('winter_drawing')||c.flag('winter_table'),label:'Ask about the drawing',text:'“That was when you came to dinner,” says Elene. “I got to sit next to you.”\n\n“You were not hungry. You were very quiet.” She thinks about it. “Mama said that I must say thank you to you every night. I still do. Is that why you came back?”',note:'she says thank you to me every night, for the dinner.'},
   {id:'you',label:'Tell her your name',text:'“I know. You walked past our house in the snow. I called you, and you did not turn around.”\n\nShe studies you. “Your face was not finished then. It is much better now.”',note:'she says she saw me in the snow, before I had ever been here.'}],
  next:[
   [c=>c.story('elene')==='help','“Will you tell my mother? She is by the houses, with the lantern. If she asks you to come inside, look and see how many plates there are.”'],
   [()=>true,'“My mother has a lantern. She is up by the houses. Only tell her if there is just one of her.”']],
 },
 hiker:{
  topics:[
   {id:'name',label:'Ask him his name',text:'“Filip,” he says.\n\nAnd after a while, pleasantly, as if he had only just remembered that people do this: “What is yours?”',note:'a man on the trail told me that his name was Filip.'},
   {id:'cold',label:'Remark on the cold',text:'“Yes,” he says. “It is cold.”\n\nYour breath hangs in the air between you. Only yours.',note:'his breath did not show in the cold.'}],
  next:[],
 },
 vakho:{
  topics:[
   VERSIONS.vakho,
   {id:'dog',label:'Ask why his dog keeps away from you',text:'“Do not be offended. He is polite to strangers.” Vakho whistles. The dog lies down where it is.\n\n“He would not go near my son either. Afterwards.”',note:'his dog keeps away from me. It kept away from his son, too, afterwards.'},
   {id:'levan',when:c=>c.flag('walk_out'),label:'Ask what happened to his son',text:'“Levan. He comes to the fold on some nights, and asks me to let him in. He has not grown.”\n\n“He says all the right things. He remembers his mother.” Vakho looks after his sheep. “He knocks three times. I taught that boy to knock.”',note:'his son Levan still comes to him at night. He knocks three times.'},
   {id:'book',when:c=>c.heard('nino.name')&&!c.flag('heard_book'),label:'Ask to see the last page of his book',text:'He is not surprised. He holds it so that you have the light.\n\nOne name for every autumn, in the same patient handwriting. Last autumn it is Filip.\n\n“It is a common name,” says Vakho, and closes the book very gently, so as not to catch your fingers.',note:'the name for last autumn is Filip.',flag:'heard_book'},
   {id:'autumns',first:true,when:c=>!c.flag('year_book')&&c.flag('heard_book')&&readyForBook(c.flag),label:'“Turn back one page.”',text:'Vakho looks at you for a long time. Then he turns the page.\n\nThe autumn before, it is Filip. The handwriting is younger.\n\nHe does not let you turn the next one. “Not before you have eaten,” he says. “There is a place laid for you, where you came down. We always lay it there.” He straightens your collar with both hands. “You were such a polite boy. All of you.”',note:'he turned back one page in his book, and the name there was Filip, too. They have laid a place for me, where I came down.',flag:'year_book',pin:SUPPER_PIN},
   {id:'weights',when:c=>c.flag('winter_scale'),label:'“Why did you write down what they weighed?”',text:'“So that nobody can ever say that it was for nothing.” He finds the line without having to look for it.\n\n“Thirty-one. That was four days. I did not eat, those four days. I wrote it down.” His finger moves on. “Seventy-one. That lasted until March. There were nine children in the village, Filip, and in the spring there were still nine.”\n\nHe closes the book. “Would you like to know how many there are in the valley where nobody keeps a book?”',note:'the numbers beside the names are weights. He says that every child in the village lived.'},
   {id:'sent',when:c=>c.flag('heard_book')&&c.flag('heard_sent'),label:'“What am I?”',text:'He takes a long time over it. You can see that he would like to tell you the truth, and that he does not have it.\n\n“You walked down, and we were glad. Nobody wanted to be the one to ask.” He unwinds his scarf and puts it round your neck. “You are shivering. So you must be somebody.”',note:'I asked him what I am. He gave me his scarf.'},
   {id:'sister',when:c=>c.heard('tamar.brother'),label:c=>c.stage('vakho')==='named'?'“She was your sister.”':'“Tamar is your sister.”',text:c=>c.stage('vakho')==='named'?'“Yes,” says Vakho.\n\nHe waits, in case there is anything else that you would like to know.':'“My little sister. She could never bear to see anyone leave.” He smiles at some memory. “I send her the ones I cannot bring myself to write down.”\n\nThe smile stays where it is. “It has to be somebody’s name, Filip.”',note:'he knew what he was asking. Tamar is his sister.'}],
  next:[
   [c=>c.flag('table_laid')&&!c.flag('ended'),'“Go and sit down, Filip. Nobody is going to hurt you. Nobody ever has, not at the table.”',SUPPER_PIN],
   [c=>c.flag('heard_book')&&readyForBook(c.flag)&&!c.flag('year_book'),'“You want to see the page before,” says Vakho. “Then ask me for it. I will not offer.”'],
   [c=>c.flag('years')&&!c.flag('year_stone'),'“There is a stone beside the trail, on the way to where you woke up. I cannot read what it says. I have never dared to ask whose hand it is.”'],
   [c=>!c.stage('vakho'),'“Take the bell or do not take it. But decide.”'],
   [c=>['bell','nobell'].includes(c.stage('vakho')),'“First there is something that I have to ask of you,” says Vakho. “It is about my son. Hear me out, and then go wherever you like.”'],
   [c=>c.flag('walk_open')&&!c.flag('walk_out'),'“The mouth of the lane is on the south side of the grove. In, to the last tree, and out. Keep your eyes on where you are going.”',LANE],
   [c=>c.stage('vakho')==='walking'&&c.flag('walk_out'),'“You have done what I asked,” says Vakho. “Now it is your turn to ask. Go on. You have wanted to since the first day.”'],
   [c=>c.stage('vakho')==='debt'&&!!c.stage('tamar'),'“You have met her now. Give me the name, or do not give it. But decide.”'],
   [c=>c.stage('vakho')==='debt'&&!c.stage('tamar'),'“Go east, past the wrestlers, to the lake. Look for a small fire. Take your time there. Everyone does.”'],
   [c=>!c.flag('bunker'),'“There is a shelter close by, just south-east of here. I look in on it every morning. It is usually empty.”'],
   [c=>!c.flag('bag'),'“Somebody left a bag beside the trail, a few steps north of me. I have not touched it. I did tidy it.”'],
   [c=>!c.flag('elene_found'),'“There is a child hiding below the village. Find her before dark. There ought to be only one of her.”']],
 },
 tamar:{
  topics:[
   VERSIONS.tamar,
   {id:'others',when:c=>c.stage('tamar')==='drank'||c.stage('tamar')==='released',label:'Ask who the others are',text:'“A photographer. Three big boys from the camp, such good manners. A cook’s son.” She counts them on her fingers, fondly.\n\n“They are resting,” says Tamar. The lake is very still.',note:'Irakli, the three wrestlers and the cook’s boy all came to her fire. “They are resting.”'},
   {id:'brother',when:c=>!!c.stage('vakho'),label:'Ask whether she knows the shepherd',text:'“Vakho is my brother. He sends me the ones he likes.”\n\nShe pokes at the fire. “He tells everyone that he has no choice. I tell everyone that they can go whenever they want. We were raised very strictly. We do not like to lie.”',note:'Vakho is her brother. He sends her the people he likes.'},
   {id:'you',when:c=>!!c.stage('tamar'),label:'“Do you know me?”',text:'“Of course. You left your boots here in the autumn.” She looks down at the ones you are wearing. “I am so glad that you came back for them.”',note:'she says I left my boots with her in the autumn. I am wearing them.'},
   {id:'letter',when:c=>c.flag('winter_letter'),label:'Show her the letter that was not sent',text:'“That is my handwriting,” says Tamar. She is glad to have it back.\n\n“I nursed him. He mended so beautifully. That was the worst thing about it: I was good at it.” She folds the letter small. “Now I make everybody well, and I do not let them go home. Nobody has ever been eaten at my fire. You can say what you like about me, but you cannot say that.”',note:'she wrote the letter. She nursed the man from the plane until he was well enough.'},
   {id:'lake',label:'Ask why she lives by the lake',text:'“It does not freeze. Everything else does, up here, but not the lake. Put your hand in, it is quite warm.”\n\nYou do not put your hand in.\n\n“No,” says Tamar. “Good.”',note:'the lake never freezes. She was glad that I did not touch it.'}],
  next:[
   [c=>c.flag('say_tamar')&&!c.flag('lie_vakho')&&!c.flag('winter_sledge')&&c.stage('vakho')!=='refused','“My brother pulled the sledge,” says Tamar. “It is still lying up there, below the northern summit. Go and read what is written on it, and then ask him again whether the man was dead.”'],
   [c=>c.flag('say_tamar')&&!c.flag('lie_nino')&&!c.flag('winter_letter'),'“I wrote it all down once,” says Tamar, “and then I did not know whom to send it to. It is in a box, beside the trail to the camp. You may show it to Nino. She will not want to see it.”'],
   [c=>c.flag('say_tamar')&&!c.flag('lies_known')&&!c.flag('shot_table'),'“Dato was there,” says Tamar. “He will tell you that he was not. The photographer’s camera is still lying in the village. It has always seen more than people do. Take it to the table in the trees.”'],
   [c=>!c.flag('bunker'),'“There is a shelter a little to the south-west of me. It is dry. I would rather that you stayed here, but it is dry.”'],
   [c=>c.stage('vakho')==='debt','“My brother is waiting for you. Whatever he asks, he will be sorry about it. He is always sorry.”'],
   [c=>!c.flag('knock_three')||!c.flag('knock_two'),'“At night, in the shelter, count. Two is somebody. Three is not. If it is three, let it talk. It gets lonely, and then it goes.”'],
   [c=>!c.flag('camp'),'“The wrestlers’ camp is west of here, along the trail. Someone there will watch over your things.”']],
 },
 other_elene:{
  topics:[
   {id:'lane',label:'Ask where she came from',text:'“From the end of the lane.” She points back toward the grove. “You think that it is closed. It is only closed from your side.”',note:'she came from the closed end of the lane in the grove. It is only closed from our side.'},
   {id:'coat',label:'Ask her about the coat',text:'“Elene has the warm bed, and I have the coat. I think that is fair.” She does up the top button, a little too slowly.\n\n“For now,” she adds, politely.',note:'she thinks it is fair that Elene has the bed and she has the coat. For now.'},
   {id:'you',when:c=>c.flag('other_seen'),label:'“Do you know who I am?”',text:'“You are like me,” she says. It seems to make her happy.\n\nThen she sees your face, and pats your hand to comfort you. Her fingers are quite warm. “Did nobody tell you?”',note:'she said that I am like her.'}],
  next:[[()=>true,'“Ask my mother for the end of the song,” says the child. “She will not want to sing it. She knows somebody it happened to.”']],
 },
};
export const TOPIC_IDS=Object.entries(TALK).flatMap(([who,t])=>t.topics.map(x=>who+'.'+x.id));
const NAMES={nino:'Nino',dato:'Dato',luka:'Luka',ana:'Ana',maia:'Maia',elene:'Elene',hiker:'The man on the trail',vakho:'Vakho',tamar:'Tamar',other_elene:'The other Elene'};
export function createTalk(){return {heard:[]};}
export function validTalk(t){return !!t&&typeof t==='object'&&Array.isArray(t.heard)&&new Set(t.heard).size===t.heard.length&&t.heard.every(id=>TOPIC_IDS.includes(id));}
export function copyTalk(t){return {heard:[...t.heard]};}
export function talkContext(game){return {
 flag:id=>game.missions.flags.includes(id),heard:id=>game.talk.heard.includes(id),
 story:id=>game.story[id],stage:id=>game.bonds.stage[id],victim:id=>(game.victims||[]).includes(id),
};}
const said=(value,c)=>typeof value==='function'?value(c):value;
export const TOPICS_SHOWN=3;
/** What Filip can ask this person now: up to three questions, then "what next". */
export function talkTopics(game,who){
 const talk=TALK[who];if(!talk)return [];const c=talkContext(game);
 const list=talk.topics.filter(t=>!c.heard(who+'.'+t.id)&&(!t.when||t.when(c))).sort((a,b)=>!!b.first-!!a.first).slice(0,TOPICS_SHOWN).map(t=>({id:t.id,label:said(t.label,c)}));
 if(talk.next.some(([when])=>when(c)))list.push({id:'next',label:'Ask what to do next'});
 return list;
}
/** Asks one question. Remembers it, and returns the answer with anything it sets off. */
export function askTopic(game,who,id){
 const c=talkContext(game),talk=TALK[who];if(!talk)return null;
 if(id==='next'){const hint=talk.next.find(([when])=>when(c));return hint?{text:hint[1],pin:hint[2]?{name:'The lane',...hint[2]}:null}:null;}
 const topic=talk.topics.find(t=>t.id===id);if(!topic||c.heard(who+'.'+id)||(topic.when&&!topic.when(c)))return null;
 const answer={text:said(topic.text,c),flag:topic.flag,pin:topic.pin&&!topic.pinned?.(c)?topic.pin:null};
 game.talk.heard.push(who+'.'+id);return answer;
}
/** One paragraph for each person, in the order Filip first asked them. */
export function talkJournal(game){
 const people=new Map();
 for(const key of game.talk.heard){const [who,id]=key.split('.'),topic=TALK[who].topics.find(t=>t.id===id);if(!people.has(who))people.set(who,[]);people.get(who).push(topic.note);}
 const lines=[...people].map(([who,notes])=>NAMES[who]+': '+notes.map((n,i)=>i&&/^[a-z]/.test(n)?n[0].toUpperCase()+n.slice(1):n).join(' '));
 const remembered=['nino.plane','ana.plane','ana.you','elene.you','tamar.you'].filter(id=>game.talk.heard.includes(id)).length;
 if(remembered>=2)lines.push('I fell last night. Everyone I ask remembers me from the autumn.');
 return lines.join('\n');
}
