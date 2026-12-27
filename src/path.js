// What is left on the path. When nothing has happened to Filip for a while and he is
// on his way somewhere, there is something beside the trail ahead, with a candle.
// Each thing asks him for a decision, and each one tells a little more of the story.
// Nothing here attacks. It is put down too far ahead to be seen arriving.
const has=(game,id)=>game.missions.flags.includes(id);
export const QUIET=20,AHEAD=74,LOST=110;
const keep=(text,effects)=>({label:'Take it with you',text,effects});
export const LEFT=[
 {id:'left_soup',visual:'supper',title:'A BOWL OF SOUP',text:'A stool has been put down beside the trail, with a bowl of soup on it and a clean spoon. It is hot. There is nobody in either direction.\n\nA card leans against the bowl. FILIP, it says. FOR THE ROAD. YOU MUST BE SO HUNGRY.',choices:[
  {label:'Eat it',text:'It is wonderful. You scrape the bowl, and then, because nobody can see you, you lick it.\n\nOnly afterwards do you notice that your sleeves are a little too short.',effects:{heal:true,watched:1,flag:'ate'}},
  {label:'Pour it out',text:'It is thicker at the bottom. Among the barley there is a button, the kind that a mountain rescue jacket has, boiled quite clean.\n\nSomewhere behind the trees, somebody puts down a spoon.',effects:{follow:25}}]},
 {id:'left_mirror',visual:'post',title:'A SHAVING MIRROR',text:'A shaving mirror hangs from a nail, turned to the post. A line has been scratched into the back of it.\n\nLOOK EVERY MORNING. START WITH THE HANDS.',choices:[
  {label:'Turn it round and look',text:'You are pale, and you need a shave. That is all.\n\nHe goes on looking at you for a moment after you have looked away.',effects:{watched:1}},
  {label:'Leave it turned to the post',text:'You leave it as it is. All the way up the nail, at different heights, there are other holes. Each of them had to be made for somebody taller.'}]},
 {id:'left_page_1',visual:'letter',title:'WEEK TWO',text:'A page from a notebook, folded into a tin.\n\n“Week two. They will not let me help with anything. Nino mends my jacket, and there is always more on my plate. I have never been looked after like this.\n\nI asked where the man was who came down before me. Everybody was suddenly very busy. The old man said: he is still with us.”\n\nIt is your handwriting.',choices:[
  keep('You fold it along the old folds. It fits your pocket exactly, as if it had always been kept there.'),
  {label:'Put it back for the next one',text:'You put it back into the tin. Underneath, somebody has kept count of everybody who did the same. Four lines, and then one crossing them out. And then one more.'}]},
 {id:'left_glove',visual:'letter',title:'A LEFT GLOVE',text:'A black glove. FILIP is sewn into the cuff, in your mother’s red thread. You are wearing yours. You check.\n\nThe fingers have burst open at the ends, all four of them. They were not torn. Something inside went on growing.',choices:[
  {label:'Try it on',text:'It is far too long for you.\n\nIt is still warm, right down at the end where your fingers do not reach.',effects:{give:{battery:1}}},
  {label:'Hang it where he can find it',text:'You hang it on a branch, at the height of your shoulder. When you look back it has been moved up, to a branch that you could not have reached.',effects:{follow:20}}]},
 {id:'left_sheep',visual:'letter',title:'A WOODEN SHEEP',text:'A small sheep, carved with a pocket knife. One of its ears has been chewed by somebody who was cutting his teeth.\n\nOn the belly: LEVAN. FOR WHEN YOU COME BACK IN.\n\nIt stands facing the grove. It has been put here again every evening. There is a little worn place where it goes.',choices:[
  {label:'Take it to his father',text:'It weighs nothing at all. The whole way, you have the feeling that somebody small is trying to keep up with you.',effects:{follow:30,flag:'left_toy'}},
  {label:'Turn it round, toward home',text:'You turn it to face the village.\n\nFrom the direction of the grove, a child says thank you. He says it three times.',effects:{calm:60}}]},
 {id:'left_radio',visual:'letter',title:'A RADIO',text:'A pocket radio, wrapped in a tea towel against the damp. It is switched on.\n\n“Filip,” it says, warmly. “This is the tower. Come home. We are so sorry. Come home.”\n\nThen the same again. It is not a recording. They are taking turns.',choices:[
  {label:'Say something to them',text:'“I am here,” you say.\n\nIt is quiet for so long that you think the battery has gone. Then somebody at the other end begins to cry, and somebody else says, further away: “Which one?”',effects:{watched:1}},
  {label:'Switch it off',text:'You switch it off, and put it into your pack for the batteries.\n\nFrom very far away, across the valley, without any radio, they go on calling you.',effects:{give:{battery:1}}}]},
 {id:'left_page_2',after:'left_page_1',visual:'letter',title:'WEEK SEVEN',text:'The same notebook, and the letters have grown larger.\n\n“Week seven. It is what they ate the first winter, Nino says, there is always some in the pot, she has never let it go empty. She cried. I said it was very good.\n\nMy boots do not fit. My teeth hurt where the wire is. Today I wanted to ask for the bread and I stood there and I did not have the word.”',choices:[
  keep('You put it with the first one. You try to think of the word for bread. It comes, after a moment.'),
  {label:'Put it back for the next one',text:'You put it back. At the bottom of the tin there is a piece of bread, with a label tied to it. BREAD.'}]},
 {id:'left_page_3',after:'left_page_2',visual:'letter',title:'NO WEEK',text:'There are only a few words on each side. They have been cut into the paper rather than written.\n\n“HE FELL. NEW ONE. MY FACE.\n\nI RUN TO TELL HIM DO NOT EAT.\n\nHE RUNS.\n\nI HAVE NO WORD I HAVE ONLY LOUD”',choices:[
  {label:'Say it aloud: “Do not eat.”',text:'You say it aloud, slowly, in the direction of the trees.\n\nNothing moves. And then, further away than you had thought, something lies down.',effects:{calm:120}},
  keep('You put it with the others. Your hands are shaking. You look at them for longer than you need to.')]},
 {id:'left_ledger',when:game=>has(game,'heard_book'),visual:'letter',title:'A PAGE CUT FROM A BOOK',text:'The shepherd’s handwriting, much younger. The page has been cut out with a knife, and then kept.\n\n“Levan. He was already gone.\nGio. He was already gone.\nFilip.”\n\nAfter the third name there is nothing. He pressed so hard that the pen went through.\n\nThen the ink changes, and it is another year. “Filip. We did not touch him. We gave him everything that we had. Let that be written down as well.”',choices:[
  keep('You take it. It is the only page in the book that he was ashamed of.'),
  {label:'Leave it for him to find',text:'You weigh it down with a stone. When you look back, a man is standing beside it with his hat in his hands.',effects:{watched:1}}]},
];
export const LEFT_FLAGS=[...LEFT.map(l=>l.id),'left_toy'];
export const LEFT_OBJECT={id:'left_here',kind:'left',hidden:true,x:0,z:0,title:'SOMETHING ON THE PATH',visual:'supper'};
export function createPath(){return {thing:null,quiet:0};}
/** What comes next. A page waits for the one before it. */
export function nextLeft(game){return LEFT.find(l=>!has(game,l.id)&&(!l.after||has(game,l.after))&&(!l.when||l.when(game)))||null;}
/** Something happened to him, or he did something. */
export function stirred(path){path.quiet=0;}
/** busy: something is going on. findSpot(distance): a clear place ahead beside the trail, or null. */
export function advancePath(path,game,dt,{busy=false,findSpot}){
 const o=game.objects.find(o=>o.id===LEFT_OBJECT.id);if(!o)return;
 if(path.thing){const d=Math.hypot(o.x-game.x,o.z-game.z);path.near=Math.min(path.near,d);if(d>LOST&&d>path.near+30||game.inBunker&&d>60)takeAway(path,game);return;}
 if(busy||game.inBunker){path.quiet=0;return;}
 if(game.moving)path.quiet+=dt;
 if(path.quiet<QUIET)return;
 const next=nextLeft(game);if(!next)return;
 const spot=findSpot(AHEAD);if(!spot){path.quiet=QUIET-2;return;}
 path.thing=next;path.near=Infinity;path.quiet=0;Object.assign(o,{x:spot.x,z:spot.z,hidden:false,visual:next.visual,title:next.title});
}
export function takeAway(path,game){const o=game.objects.find(o=>o.id===LEFT_OBJECT.id);path.thing=null;path.quiet=0;if(o)o.hidden=true;}
/** For the journal: what he has read or found, in the order it was left. */
export function leftNotes(game){return LEFT.filter(l=>has(game,l.id)).map(l=>({title:l.title,text:l.text}));}
