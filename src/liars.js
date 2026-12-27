// Four people tell four versions of the same winter. Three of them are lying, each
// about the part that they cannot bear. Filip collects what they say, shows them what
// he has found, and in the end decides whom he believes; that person looks after him.
// What really happened is in CLAUDE.md (Story).
const FOUND=['winter_table','winter_scale','winter_letter','winter_sledge','winter_cross','winter_drawing','winter_graves','winter_seat','left_page_1','left_ledger'];
/** He has seen enough of that winter to ask about it. */
export const mayAsk=flag=>FOUND.some(flag);
const NIGHT='“What happened to the man from the plane?”';
/** What each of them says when he asks. Added to their questions in talk.js. */
export const VERSIONS={
 nino:{id:'night',first:true,when:c=>mayAsk(c.flag),label:NIGHT,flag:'say_nino',text:'“He fell asleep,” says Nino. She says it at once, the way you say a grace.\n\n“The first night, beside our stove. I was singing to him. He was not in any pain.” She smooths the front of her apron. “He never saw a second morning, poor thing. So there was nothing that anybody could have done.”',note:'she says that the man from the plane fell asleep the first night, and never woke up.'},
 vakho:{id:'night',first:true,when:c=>mayAsk(c.flag),label:NIGHT,flag:'say_vakho',text:'“He was dead when we found him,” says Vakho. “I closed his eyes myself.”\n\nHe is looking at yours. “Hunger is not a sin, Filip. And there is no sin in what hungry people do with the dead. I have asked. I have asked everybody there is.”',note:'he says that the man from the plane was dead when they found him.'},
 dato:{id:'night',first:true,when:c=>mayAsk(c.flag),label:NIGHT,flag:'say_dato',text:'“I was not there,” says Dato. “I was up on the ridge that whole month, looking for my brother. I never even saw him.”\n\nHe has not looked at your face since you asked. “Nobody told me what he looked like, either.”',note:'he says that he was on the ridge that whole month, and never saw the man from the plane.'},
 tamar:{id:'night',first:true,when:c=>mayAsk(c.flag),label:NIGHT,flag:'say_tamar',text:'“He lived for nine days,” says Tamar. “I changed his bandages in the morning and in the evening. He used to ask me how everybody was.”\n\nShe pours the second cup. “Ask the others. Each of them will tell you something kinder. But ask them all, and then put it next to what is still lying about up here. We were never any good at clearing up.”',note:'she says that he lived for nine days. The others will tell me something kinder, and I should put it next to what is lying about.'},
};
export const EVIDENCE=[
 {id:'winter_sledge',label:'The sledge, and what is written on it'},
 {id:'winter_letter',label:'The letter about the ninth day'},
 {id:'shot_table',label:'The photograph of the table'},
 {id:'winter_scale',label:'The numbers on the sheep scale'},
 {id:'left_ledger',label:'The page cut from the book'},
];
export const LIARS={
 nino:{flag:'lie_nino',proof:['winter_letter'],
  text:'“Nine,” says Nino. She sits down on the step.\n\n“I sang to him on the ninth evening, so that he would not hear Dato at the whetstone. He asked me for the second line, the one that we do not sing to children. So I sang him that as well. It sends one back.”\n\nShe looks up at you, and she is quite calm. “You see. I asked for you myself.”',
  no:'She looks at it politely. “Yes,” says Nino. “That was a terrible winter. But he was asleep by then, you know. He slept through all of it.”'},
 vakho:{flag:'lie_vakho',proof:['winter_sledge','left_ledger'],
  text:'He takes off his hat.\n\n“He wrote that lying on his back, with one finger. I was the one who was pulling. I heard him do it.” Vakho turns the hat round and round. “My Levan was already gone when we did it. Gio was already gone. I could write those two down. The third one thanked me for the cushion.”\n\n“He came back in the thaw,” he says. “Of course he did. Somebody had to tell me what I am.”',
  no:'“That is my handwriting, or it may as well be,” says Vakho. “I have never hidden what we ate. I have told you that he was dead. What you have there does not say otherwise.”'},
 dato:{flag:'lie_dato',proof:['shot_table'],
  text:'Dato holds the photograph a long way from his eyes.\n\n“That is my good knife,” he says.\n\nAnd after a long time: “They all looked at the floor. I thought, let it be me. I have already lost my brother, I have nothing left to be ashamed in front of. He held his collar down for me, so that I could see what I was doing.”\n\n“Since then we have never harmed one of you. We only give you what there is. It is always the same pot, Filip. Do not let them fill your plate.”',
  no:'“Mutton,” says Dato. “Or whatever it was. How would I know? I have told you that I was not there.” He hands it back without having looked.'},
};
export const WHO=Object.keys(LIARS),LIAR_FLAGS=['liars_open',...Object.values(VERSIONS).map(v=>v.flag),...Object.values(LIARS).map(l=>l.flag),'lies_known','trusted','trust_nino','trust_vakho','trust_dato','trust_tamar'];
const has=(game,id)=>game.missions.flags.includes(id);
/** Can he be spoken to at all any more? */
const about=(game,who)=>!(game.victims||[]).includes(who)&&!(who==='vakho'&&game.bonds.stage.vakho==='refused')&&!(who==='tamar'&&game.bonds.stage.vakho==='named');
const count=game=>EVIDENCE.filter(e=>has(game,e.id)).length;
/** What he could put in front of this person, or nothing if there is no point yet. shown: how much he had when it last failed. */
export function doubts(game,who,shown={}){const l=LIARS[who];if(!l||!has(game,VERSIONS[who].flag)||has(game,l.flag)||count(game)<=(shown[who]||0))return [];return EVIDENCE.filter(e=>has(game,e.id));}
export const DOUBT='“That is not what happened.”';
/** Shows it to them. The right thing ends the lie; anything else, and they will want to see something new. */
export function confront(game,who,evidence,shown={}){
 const l=LIARS[who];if(!l||!has(game,evidence))return null;
 if(l.proof.includes(evidence))return {right:true,flag:l.flag,text:l.text};
 shown[who]=count(game);return {right:false,text:l.no+'\n\n(You need to find something that says otherwise.)'};
}
/** Two lies are enough, or fewer when there is nobody left to ask. */
export function liesKnown(game){const broken=WHO.filter(w=>has(game,LIARS[w].flag)).length,open=WHO.filter(w=>!has(game,LIARS[w].flag)&&about(game,w)).length;return broken>=2||broken>0&&!open;}
// Whom he believes. The help is real, and so is what each of them wants for it.
export const TRUST={
 nino:{label:'Nino. She told me that she asked for me.',text:'“Then we will eat what Nino gives us,” says Luka slowly, “and we will look at it first.”\n\nBy the evening somebody has been to every shelter in the valley. There are clean bandages on the shelf, and something to eat, wrapped and labeled. NOT FROM THE POT, it says on the label, in her handwriting. She has underlined it.'},
 vakho:{label:'Vakho. He wrote all of it down.',text:'“The one with the book,” says Luka. “Good. Then at least we will know when.”\n\nThat night there is a light on the ridge until morning. Vakho is walking up and down between you and the trees, and calling them by their name, one after the other, and asking them to wait.'},
 dato:{label:'Dato. He is the only one who warned me.',text:'“He has a bell,” says Luka. “That is worth something.”\n\nIn the village the rope is taken down, and mended, and hung up again. From now on somebody sits beneath it all night long, listening for you. When you run, he pulls it. Twice, so that you will know it is people.'},
 tamar:{label:'Tamar. She never lied about it.',text:'“The one by the lake.” Luka looks at your boots. “You know that she does not let people go.”\n\n“No,” you say. “She does not.”\n\nAcross the valley a small fire is moved a little closer to the trail. There are two cups beside it. She will not let go of you. That is what you have asked her for.'},
};
export const DECIDE={title:'WHOM DO YOU BELIEVE?',text:'“Four people,” says Luka, “and four different stories.” You have told him all of it. He has stopped winding the tape.\n\n“It will snow soon. There are twelve of us here, and we will have to go to one of them for help. You have talked to them all. So have I, but they do not cry when they are talking to me.”\n\nHe waits. “Whom do we believe?”'};
export function trustChoices(game){return Object.entries(TRUST).filter(([who])=>has(game,VERSIONS[who].flag)&&about(game,who)).map(([who,t])=>({who,label:t.label,text:t.text}));}
export const mayDecide=game=>has(game,'lies_known')&&!has(game,'trusted')&&trustChoices(game).length>0;
export function trusted(game){return Object.keys(TRUST).find(w=>has(game,'trust_'+w)&&about(game,w))||null;}
export const TOLD='Tell him what they told you';
// --- What the trust is worth --------------------------------------------------
export const RING_AFTER=7,RING_EVERY=210,SHELF_EVERY=300,CUP_EVERY=600;
export function createHelp(){return {hunted:0,rest:0,shelf:0,cup:0};}
/** Every step. hunted: something is after him. Returns 'ring' when Dato pulls the rope. */
export function advanceHelp(h,game,dt,hunted){
 h.rest=Math.max(0,h.rest-dt);h.shelf=Math.max(0,h.shelf-dt);h.cup=Math.max(0,h.cup-dt);h.hunted=hunted?h.hunted+dt:0;
 if(trusted(game)==='dato'&&h.hunted>RING_AFTER&&!h.rest){h.rest=RING_EVERY;h.hunted=0;return 'ring';}
 return null;
}
/** On entering a shelter: has Nino been here? */
export function onShelf(h,game){if(trusted(game)!=='nino'||h.shelf||game.survival.inventory.medkit>=4)return false;h.shelf=SHELF_EVERY;return true;}
/** When he falls: does Tamar pick him up? */
export function catches(h,game){if(trusted(game)!=='tamar'||h.cup)return false;h.cup=CUP_EVERY;return true;}
/** Vakho asks them to wait: they come a third less often. */
export const waits=game=>trusted(game)==='vakho'?.67:1;
