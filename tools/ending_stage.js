// The film stage: runs inside the game (tools/film_ending.mjs puts it there) and takes
// over what is drawn. A shot says where the eye is, what the weather does and who stands
// where; see tools/ending_shots.js. Headings are the same everywhere: 0 looks north
// (towards smaller z), and they turn like the eye does.
const {createPose,readClip,mixPose,stand,bend,reach,about,joined}=await import('/src/skeleton.js');
let S={};const TURN=q=>Math.PI-q,ground=(x,z)=>groundHeightAt(x,z),high=o=>o.y??ground(o.x,o.z)+(o.up||0);
document.getElementById('ui').style.display='none';
game.mode='film';game.camera='first';game.monsters=[];game.objects=game.objects.filter(o=>o.kind==='cover');
drawFirstPersonSabre=()=>{};loadNeighbours=()=>{};wantFallen=()=>{};feastCandles=()=>[];winterCandles=()=>S.lights||[];hearth=()=>null;handLamp=()=>null;visibleFlash=()=>S.flash||0;
if(flockTriangles){const old=drawPlain;drawPlain=(kind,points,vp,color,size)=>{if(S.crows||kind!==gl.TRIANGLES)old(kind,points,vp,color,size);};}
const lensOf=perspective;perspective=(fov,aspect,near,far)=>lensOf((S.fov||50)*Math.PI/180,aspect,S.near||near,far);
// --- Filip's poses ----------------------------------------------------------
const filip=()=>actorAssets.filip.skeleton;let own=null,other=null;
const POSES={
 idle(k,p,o){readClip(k,'idle',(o.t||0)/k.clips.idle.seconds,p);},
 walk(k,p,o){readClip(k,'idle',0,p);readClip(k,'walk',o.phase||0,other);mixPose(p,other,o.share??1);},
 run(k,p,o){readClip(k,'run',o.phase||0,p);},
 creep(k,p,o){readClip(k,'creep',o.phase||0,p);},
 crouch(k,p,o){readClip(k,'crouch',(o.t||0)/k.clips.crouch.seconds,p);},
 fall(k,p,o){readClip(k,'fall',((o.t||0)/2)%1,p);stand(k,p);const t=o.t||0;
  bend(k,p,'upperarm_l',about(0,.3,1,.45+.35*Math.sin(t*4.1)));bend(k,p,'upperarm_r',about(0,.3,1,-(.45+.35*Math.sin(t*3.7+1.7))));bend(k,p,'thigh_l',about(1,0,0,.30*Math.sin(t*3.1)));bend(k,p,'thigh_r',about(1,0,0,.30*Math.sin(t*3.5+2.1)));stand(k,p);},
 // Hands on his knees or on the table, back a little round.
 sit(k,p,o){readClip(k,'idle',(o.t||0)/k.clips.idle.seconds,p);p.at[1]=.56;stand(k,p);const lean=o.lean||.10;bend(k,p,'spine_01',about(1,0,0,lean));stand(k,p);
  for(const [s,x] of [['l',1],['r',-1]]){reach(k,p,'thigh_'+s,'calf_'+s,'foot_'+s,[x*.15,.09,.50],{pole:[x*.1,.6,1]});const hands=o.hands||[.20,.86,.52];reach(k,p,'upperarm_'+s,'lowerarm_'+s,'hand_'+s,[x*hands[0],hands[1],hands[2]],{pole:[x*.9,-.4,-.3]});}},
 // Lying straight on his back; the model is laid down by `lie`.
 still(k,p,o){readClip(k,'idle',0,p);stand(k,p);for(const [s,x] of [['l',1],['r',-1]])reach(k,p,'upperarm_'+s,'lowerarm_'+s,'hand_'+s,[x*.13,1.16,.20],{pole:[x*.9,-.2,-.1]});},
 wave(k,p,o){readClip(k,'idle',(o.t||0)/k.clips.idle.seconds,p);stand(k,p);const w=Math.sin((o.t||0)*5)*.16;reach(k,p,'upperarm_r','lowerarm_r','hand_r',[-.46+w,2.02,.12],{pole:[-.9,-.4,0]});},
 // Bent over, the hands nearly at the ground: 0 is standing, 1 is on all fours.
 bent(k,p,o){const w=o.share??1;readClip(k,'crouch',(o.t||0)/k.clips.crouch.seconds,other);readClip(k,'idle',0,p);mixPose(p,other,w);p.at[1]-=.10*w;stand(k,p);bend(k,p,'spine_01',about(1,0,0,.55*w));stand(k,p);bend(k,p,'spine_03',about(1,0,0,.35*w));stand(k,p);bend(k,p,'neck_01',about(1,0,0,-.75*w));stand(k,p);
  for(const [s,x] of [['l',1],['r',-1]])reach(k,p,'upperarm_'+s,'lowerarm_'+s,'hand_'+s,[x*.30,.14+(1-w)*.8,.78],{pole:[x*.9,.1,-.4],share:w});},
 // The light held in front of him.
 torch(k,p,o){readClip(k,o.phase===undefined?'idle':'walk',o.phase??(o.t||0)/k.clips.idle.seconds,p);stand(k,p);reach(k,p,'upperarm_r','lowerarm_r','hand_r',[-.30,1.34,.42],{pole:[-.8,-.7,-.2]});},
};
function drawFilip(o){const mesh=actorAssets.filip,k=filip();own||=createPose(k);other||=createPose(k);(POSES[o.pose||'idle'])(k,own,o);stand(k,own);
 if(o.look){bend(k,own,'neck_01',joined(about(0,1,0,-o.look[0]*.45),about(1,0,0,-o.look[1]*.45)));stand(k,own);bend(k,own,'head',joined(about(0,1,0,-o.look[0]*.55),about(1,0,0,-o.look[1]*.55)));stand(k,own);}
 layPose(gl,mesh);let at=model(o.x,high(o),o.z,TURN(o.heading||0),o.wide||1,o.tall||1,o.wide||1);if(o.lie)at=multiply(at,rotateX((o.slope||0)-Math.PI/2));if(o.tip)at=multiply(at,multiply(model(0,1,0),multiply(rotateX(o.tip[0]),multiply(rotateZ(o.tip[1]),model(0,-1,0)))));
 gl.uniform1f(loc.material,0);actorMaterial(0);gl.uniform1f(loc.outfit,1);showWounds(FRESH);gl.uniform1f(loc.silhouette,o.shade||0);draw(posedPart(mesh,'whole'),at);gl.uniform1f(loc.silhouette,0);gl.uniform1f(loc.outfit,0);}
// --- Everybody and everything else --------------------------------------------
const things3=new Map();
function thing(o){let t=things3.get(o.key||o.name+o.x+'/'+o.z);if(!t)things3.set(o.key||o.name+o.x+'/'+o.z,t={});Object.assign(t,{name:o.name,x:o.x,z:o.z,y:high(o),turn:o.turn||0,scale:o.scale||1});const list=thingLists.get(t);if(list)scene.fill(list,placeOf(t));withThings(()=>{gl.uniform1f(loc.metal,o.metal||0);drawThing(t);gl.uniform1f(loc.metal,0);});}
const DRAW={
 filip:drawFilip,thing,
 person(o){const asset=actorAssets[o.name];if(!asset)throw Error('not here: '+o.name);const walks=o.phase!==undefined,c=walks?((o.phase%1)+1)%1*8:8+((o.t||0)*.8)%4,i=Math.floor(c),f=walks?{frame:i%8,nextFrame:(i+1)%8,blend:c-i}:{frame:i,nextFrame:8+(i-7)%4,blend:c-i},s=o.size||1;
  gl.uniform1f(loc.material,0);actorMaterial(0);gl.uniform1f(loc.outfit,0);gl.uniform1f(loc.silhouette,o.shade||0);gl.uniform3fv(loc.tint,o.tint||NO_TINT);if(asset.neck){gl.uniform3fv(loc.neck,asset.neck);gl.uniform1f(loc.gaze,o.gaze||0);}
  drawActor(asset,f,o,multiply(multiply(model(o.x,high(o),o.z,TURN(o.heading||0),s,s,s),rotateZ(o.lean||0)),rotateX(o.bow||0)));gl.uniform1f(loc.silhouette,0);gl.uniform1f(loc.gaze,0);gl.uniform3fv(loc.tint,NO_TINT);},
 creature(o){const base=o.low?12:0,walks=o.phase!==undefined,c=walks?((o.phase%1)+1)%1*8:((o.t||0)*.8)%4,i=Math.floor(c),f=walks?{frame:base+i%8,nextFrame:base+(i+1)%8,blend:c-i}:{frame:base+8+i,nextFrame:base+8+(i+1)%4,blend:c-i},s=1.12*(o.size||1);
  gl.uniform1f(loc.material,0);gl.uniform1f(loc.wetSkin,1);gl.uniform1f(loc.silhouette,o.shade||0);actorMaterial(0);drawActor(actorAssets.creature,f,o,multiply(multiply(model(o.x,high(o),o.z,TURN(o.heading||0),s*(o.wide||1),s,s*(o.wide||1)),rotateZ(Math.sin((o.t||0)*3)*.015)),rotateX(o.bow||0)));gl.uniform1f(loc.wetSkin,0);gl.uniform1f(loc.silhouette,0);},
 prop(o){if(o.visual==='graves')gl.uniform1f(loc.material,2);else crafted();draw(winterMeshes[o.visual],multiply(model(o.x,high(o),o.z,o.turn||0),rotateX(o.bow||0)));gl.uniform1f(loc.material,0);},
 card(o){gl.uniform1f(loc.material,0);draw(paperMesh,multiply(model(o.x,high(o),o.z,o.turn||0),multiply(rotateX(o.bow||0),model(0,0,0,0,o.w,o.h,.004))));},
 pane(o){gl.uniform1f(loc.material,10);gl.uniform3fv(loc.tint,NO_TINT.map(()=>o.glow));draw(litPane,model(o.x,high(o),o.z,0,o.w,o.h,.08));gl.uniform3fv(loc.tint,NO_TINT);gl.uniform1f(loc.material,0);},
 plane(o){const at=multiply(model(o.x,o.y,o.z,-o.heading),multiply(rotateZ(o.roll||0),rotateX(o.nose||0)));actorMaterial(0);gl.uniform1f(loc.material,0);draw(hullMesh,at);if(loc===scene.world)S.nav={at,power:o.lights??1};},
};
drawWildlife=()=>{for(const o of S.cast||[])DRAW[o.is](o);};
const weather3D=drawWeather3D;drawWeather3D=vp=>{const n=S.nav;if(S.flare){const f=S.flare;for(const [k,a] of [[1,.10],[.45,.22],[.16,.95]])drawPlain(gl.POINTS,f.at,vp,[.93,.97,1,a],canvas.height*f.size*k*4);}if(n&&n.power>0){for(const l of NAV_LIGHTS)if(l.color[0]<1||l.color[1]<1||S.blink)drawPlain(gl.POINTS,[0,1,2].map(i=>n.at[i]*l.at[0]+n.at[4+i]*l.at[1]+n.at[8+i]*l.at[2]+n.at[12+i]),vp,[...l.color.slice(0,3),l.color[3]*n.power],canvas.height*.9);}weather3D(vp);};
const begin=scene.begin;scene.begin=(view,air,...rest)=>{const t=Math.tan((S.fov||50)*Math.PI/360),l=S.lamp;let lamp=null;if(l){const d=l.to.map((v,i)=>v-l.at[i]),n=Math.hypot(...d);lamp={power:l.power,pos:l.at,dir:d.map(v=>v/n)};}
 if(S.air)Object.assign(air,typeof S.air==='function'?S.air(air):S.air);air.exposure*=S.exposure||1;
 return begin.call(scene,{...view,lens:[t*canvas.width/canvas.height,t],lamp,boost:S.boost||1,focus:S.focus||view.focus,black:S.black||null},air,...rest);};
window.__ground=ground;wantPeaks();
for(const name in closeUps){if(!actorAssets[name])await wantActor(name);actorAssets[name].close=await loadCloseUp(gl,name,actorAssets[name]).catch(e=>console.warn('No close-up:',name,e.message));}
const covers=game.objects;
window.__film=(shot,now,dt=1/24)=>{S=shot;game.objects=shot.bare?[]:covers;const w=shot.weather||{};game.weather={...game.weather,hour:23.6,type:w.snow?'snow':'cloudy',cloud:.4,rain:0,snow:0,wind:.3,flash:0,...w};game.fog.strength=shot.fog||0;
 const [x,up,z]=shot.eye;Object.assign(game,{x,z,y:shot.high?up:ground(x,z)+up,yaw:shot.yaw,pitch:shot.pitch||0,inBunker:false});if(shot.to){const [tx,ty,tz]=shot.to,h=shot.high?ty:ground(tx,tz)+ty;game.yaw=Math.atan2(tx-x,-(tz-z))+(shot.yaw||0);game.pitch=Math.atan2(h-game.y,Math.hypot(tx-x,tz-z))+(shot.pitch||0);}
 game.survival.lightMode=0;updateAir(dt);frame(now);};
