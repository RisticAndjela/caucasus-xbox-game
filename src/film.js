// The film that tells everything, after the part that is played as the creature. It was
// filmed inside the game (tools/film_ending.mjs) and is one file; what is said over it is
// written here, so that it stays sharp and can be read. The village speaks.
export const FILM='./assets/ending/film.webm',FPS=24;
/** Scene after scene, and how long each lasts. tools/ending_shots.js films them in this order. */
export const SCENES=[['sky',8],['wreck',8],['sledge',7],['nine',6.5],['scale',6.5],['supper',11],['spring',5],['tower',9],['fall',6],['second',7],['welcome',9],['window',13],['graves',6],['autumns',13.5],['jackets',5.5],['fog',6],['warning',8.5],['remembers',6.5],['eighth',8],['everybody',9.5],['again',7],['listen',9]];
export const FILM_SECONDS=SCENES.reduce((sum,[,seconds])=>sum+seconds,0);
/** When a scene begins. */
export const sceneAt=name=>{let at=0;for(const [other,seconds] of SCENES){if(other===name)return at;at+=seconds;}throw Error('No such scene: '+name);};
// Scene, when it is said within the scene, for how long, and the words.
const SAID=[
 ['sky',2.2,4.6,'“It begins with a plane.”'],
 ['wreck',.6,3.3,'“It came down in a hungry winter.”'],
 ['wreck',4.2,3.3,'“There was one man alive in it.”'],
 ['sledge',.5,5.8,'“We brought him home on a child’s sledge. His name was Filip. He thanked us, all the way down.”'],
 ['nine',.5,5.4,'“There were nine children in the village. By then we had eaten our own dead.”'],
 ['scale',.5,5.4,'“For nine days we were kind to him. Then we asked him to stand beside the scale.”'],
 ['supper',.8,3.8,'“He asked why nobody would look at him.”'],
 ['supper',5.2,3.9,'“He was the first one who had been alive.”'],
 ['spring',.5,4,'“In the spring there were still nine children.”'],
 ['tower',.7,3.6,'“We buried what was left, and we were sorry.”'],
 ['tower',4.7,4,'“So we called his name from this tower, every evening, all that summer.”'],
 ['fall',.7,4.9,'“In the autumn we heard the plane again. It was still lying on the mountain.”'],
 ['second',1,2.5,'“And there he was.”'],
 ['second',3.8,2.9,'“It was Filip. He thought that it was the first time.”'],
 ['welcome',.6,3.9,'“We were so happy. We gave him the best chair, and we fed him.”'],
 ['welcome',5,3.5,'“We gave him what we eat.”'],
 ['window',.4,3,'“No man can eat that and stay a man.”'],
 ['window',3.7,2.5,'“First he forgot the word for bread.”'],
 ['window',6.7,2.3,'“Then his arms grew.”'],
 ['window',9.6,3,'“After that he could not come in any more.”'],
 ['graves',.5,5,'“We buried him beside the first one. They did not stay there.”'],
 ['autumns',.4,3,'“Every autumn the mountain sends us Filip.”'],
 ['autumns',3.75,2.5,'“Every winter he eats with us.”'],
 ['autumns',6.55,1.8,'“Every spring there is one more of them.”'],
 ['autumns',8.65,1.3,'“Filip.”'],['autumns',10.25,.9,'“Filip.”'],['autumns',11.45,.75,'“Filip.”'],['autumns',12.45,.7,'“Filip.”'],
 ['jackets',.5,4.6,'“We wash his jackets. There are seven.”'],
 ['fog',.5,5.2,'“The black fog is our hunger. It got up from the table one night, and it has never sat down again.”'],
 ['warning',.5,4,'“They do not hate you. They are trying to tell you not to come to us.”'],
 ['warning',4.9,1.4,'“They have one word left.”'],
 ['remembers',.6,5.2,'“If you stand still, sometimes one of them remembers his own face.”'],
 ['eighth',.6,3.2,'“You are not the man who was on that plane.”'],
 ['eighth',4.3,3.3,'“You are the eighth time that we called him.”'],
 ['everybody',.8,3.8,'“So sit down. Nobody here is angry with you.”'],
 ['everybody',5.1,3.9,'“They are all you, and they have kept your chair.”'],
 ['again',.6,3.2,'“We know that we ought to stop calling.”'],
 ['again',4,2.6,'“But we are so sorry.”'],
 ['listen',5.4,2.8,'“And it is autumn.”'],
];
/** From when to when each line stands, in seconds of the whole film. */
export const LINES=SAID.map(([scene,at,hold,text])=>({from:sceneAt(scene)+at,to:sceneAt(scene)+at+hold,text}));
export const lineAt=time=>LINES.find(l=>time>=l.from&&time<l.to)?.text||'';
