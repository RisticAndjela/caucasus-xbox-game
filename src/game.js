import {createTrailer} from './trailer.js';
import {consoleHint,isConsole,isPadKey,keepPageOpen} from './console.js';
import {RAVE,GROVE} from './dread-world.js';
import {makeRaveGeometry} from './rave.js';
import {layFallen,makeDebris,makeRemains,stainMesh} from './aftermath.js';
import {loseLeftArm,applyClimbGrip,takeWound,woundLook} from './injury.js';
import {CLOSE,closeUps,loadCloseUp,freeCloseUp} from './close-up.js';
import {loadPackedActor,freeActor,packed,actorPart,actorFrame,layPose,posedArm,posedPart} from './actor-assets.js';
import {motionPose,advanceCreature} from './actor-motion.js';
import {placeOf as jointAt} from './skeleton.js';
import {createFilipMoves,advanceFilipMoves,eyeMotion,climbingEyes,sabreHold,skyFall} from './filip-moves.js';
import {createWildlife,advanceWildlife,wildlifeNear,animalHeight} from './wildlife.js';
import {advanceNpcMotion,attend} from './npc-motion.js';
import {choosePrey,chasingBehind,updateGroundMist} from './prey.js';
import {resolveLandmarkMotion,insideLandmark,firstSolidHit} from './landmarks.js';
import {chooseStory,storyText,storyJournal,visibleNpc,canChooseStory} from './npcs.js';
import {THINGS,LOOKS,METAL,placeOf} from './things.js';
import {HOUSES,WINDOWS,PANE,block} from './buildings.js';
import {WORLD_SIZE, HALF, LANDMARKS, START, MONSTER_SPAWNS, ROUTES, heightAt, groundHeightAt, distanceToTrail, terrainColor, zoneName, fogStrengthAt, clampWorld, Geometry, makeTerrain, makeScenery} from './world.js';
import {createCombat, beginSwing, advanceSwing, sabreMotion, ATTACKS} from './combat.js';
import {makeSabreGeometry} from './sabre.js';
import {createSurvival,healthStatus,healthSpeed,runFactor,damage,useItem,addItem,cycleLight,advanceSurvival} from './survival.js';
import {makeObjects,nearestInteractable,nearbyCover,getClimbDestination} from './objects.js';
import {createEnemy,updateEnemy,resetEnemy} from './enemy.js';
import {WALK_SPEED,RUN_SPEED,CROUCH_SPEED} from './movement.js';
import {hasClearSight,resolveCoverMotion,resolveCircleMotion,bodiesNear} from './stealth.js';
import {resolvePursuerMotion} from './chase-physics.js';
import {createNavigator} from './navigation.js';
import {createHorrorDirector,advanceHorrorDirector,beginMissionAmbush} from './horror.js';
import {queueMissionScene,createSceneTimer,advanceMissionScene} from './mission-horror.js';
import {MISSIONS,createMissionState,recordMissionFlag,syncMissions,missionLines,missionKnown} from './missions.js';
import {MAP_KEYBOARD,MAX_PIN_NAME,worldToMap,clientToMap,closestPin,savePin,deletePin} from './map-pins.js';
import {BUNKERS,insideBunker,nearBunker,resolveBunkerMotion,makeBunkerGeometry} from './bunkers.js';
import {PROMPT_NAMES,loadSettings,saveSettings,adjust,loudness,promptStyle} from './settings.js';
import {createAudio} from './audio.js';
import {createUi,renderJournal,OPENING_CARDS,wakingLine} from './ui.js';
import {ALTITUDE,createPrologue,beginPrologue,endPrologue,advancePrologue,currentLesson,cabinEye,cabinRoll,cloudAt,cloudCards,airStreaks,lanterns} from './prologue.js';
import {NAV_LIGHTS,makeCabinGeometry,makeHullGeometry,makeDoorGeometry,makeOldDoorGeometry,makeYokeGeometry,makeLightsGeometry,makeDialsGeometry,makeClothGeometry,CARGO} from './plane.js';
import {createLessons,beginLessons,endLessons,lessonsActive,advanceLessons} from './lessons.js';
import {recordTrail,followingSteps,makeMapCache,drawPaperMap,drawSmallMap,drawCompass} from './ui-map.js';
import {createTalk,talkTopics,askTopic,talkJournal} from './talk.js';
import {OTHER_HAND,createBonds,bondView,chooseBond,nodeFor,moreToSay,bondJournal,syncPresence,raiseWatched,cowTakesPlace,createWalk,advanceWalk,createKnock,advanceKnock,answerKnock,horseLeadStep} from './bonds.js';
import {createWatcher,advanceWatcher,findWatcherSpot,placeWatcher,startFollowing,advanceFollower,bellInterval} from './watcher.js';
import {FILM,FILM_SECONDS,lineAt} from './film.js';
import {createPhone,openPhone,choosePhone,movePhone,backPhone,advancePhone,renderPhone,markPhone,takePicture,phoneGlow,BUZZ_EVERY,VIDEO} from './phone.js';
import {readSave,clearSave,applySnapshot} from './save.js';
import {getLocationPreview,withoutLocation,findLocation,standAt} from './arrival.js';
import {getPreviewMode,getScarePreview,prepareScarePreview,applyWeatherPreview,saveProgress} from './preview.js';
import {playerPose,modelHeadingForMovement} from './animation.js';
import {makeFoliage,resolveTreeMotion,treeWithin,treesIn} from './foliage.js';
import {makeSegment} from './models3d.js';
import {createRenderer,governQuality,startingLevel} from './renderer.js';
import {loadPicture,limitPictures} from './textures.js';
import {loading,updatedOn} from './loading.js';
import {atmosphere} from './atmosphere.js';
import {FIND_IDS,PROPS,WAYS,waysFrom,passageLine,wayOut} from './winter.js';
import {burning,brightest,LAMPS} from './lights.js';
import {KIND,createParticles,feedFire,breathe,kick,bleed,patter,advanceParticles,packParticles} from './particles.js';
import {createHiding,enterHideout,leaveHideout,advanceBreath,breathDots,lookOut,LONG_LINE,NEAR,GUEST} from './hiding.js';
import {WINTER_VISUALS,makeHearth} from './winter-geometry.js';
import {YEARS,YEAR_IDS,createCall,advanceCall,nextFace,canLookAt,meetsHim,FACE_AGAIN,LOOK_SECONDS} from './years.js';
import {LEFT_OBJECT,createPath,advancePath,takeAway,stirred,leftNotes} from './path.js';
import {EVIDENCE,DOUBT,DECIDE,TOLD,doubts,confront,mayDecide,trustChoices,createHelp,advanceHelp,onShelf,catches,waits} from './liars.js';
import {SHOTS,canShoot,takeShot,HOLD} from './viewfinder.js';
import {truthPage} from './truth.js';
import {createDoors,advanceDoors,canKnock,knockBack} from './doors.js';
import {createSled,beginSled,endSled,advanceSled,fogNear,lookBack,sledLesson,DOWN,AGAIN} from './sled.js';
import {runAt,RUN} from './sled-run.js';
import {makeRunBoards,makeRunLogs} from './sled-geometry.js';
import {createBed,enterShelter,lookAtBed} from './bed.js';
import {HOME,STEP,DINNER,DINNER_NOTE,ROOM,PLACES,LIFT,WICKS,createHouse,beginHouse,endHouse,advanceHouse,houseLesson,houseLamps,lookedAt,readClue,placeChoices,liftPlate,putCard,tryDoor,chairAt} from './dinner.js';
import {makeRoom,makeHearthWall,makeInnerDoor,makeNight,makeSilver,makeTableware,makeSeatThings,makeBedding,makeCoats,makeBigHook,makePipe,makeGlasses,makePapers,makeCardBox,makeNameCard,paintWriting,STANDING} from './dinner-geometry.js';
import {createEnding,beginEnding,endEnding,advanceEnding,endingLesson,WAITS,REFUGE,SEAT,GUESTS} from './ending.js';
import {createBlackness,panOf,beginVisit,advanceVisit,createClaps,advanceClaps,answerClaps} from './blackness.js';
import {createBlackFog,callBlackFog,releaseBlackFog,advanceBlackFog,blackFogAt,blackFogLook} from './black-fog.js';
import {CONIFERS,LITTER,isBare,unpackTrees,makeBareTree,makeGrass,makeDryGrass,makeBents,makeFern,makeShrub,makeNettles,makeClump,makeFirPicture,makeShadeFir,makePebble,prepareTrees,treesNear} from './nature.js';
import {frustum,chunkTerrain,visibleRanges,treesInSight,firReach,createMeadow} from './view.js';
import {createUnease,advanceUnease,flockTriangles,mistCards} from './unease.js';
import {buildLightning} from './weather-geometry.js';
import {WEATHER_SEQUENCE,createWeather,advanceWeather,dayLighting,clockText} from './weather.js';
import {ENVIRONMENT_ASSETS,makeEnvironmentProps,makeScannedSceneryRocks,loadEnvironmentMesh} from './environment.js';
import {createRockCollision,surfaceHeightAt,rockSurfaceAt,moveAcrossSurface,findRockLedge,steepTrailSpeedFactor} from './climbing.js';

const $ = id => document.getElementById(id);
const weatherMode=getPreviewMode(globalThis.location?.search),wantedLocation=getScarePreview(globalThis.location?.search)?null:await getLocationPreview(globalThis.location?.search,globalThis.location?.hostname);
if(wantedLocation)try{history.replaceState(null,'',withoutLocation(globalThis.location.href));}catch{}
const previewMode=getScarePreview(globalThis.location?.search)?'scare':wantedLocation?'location':weatherMode;
const ui=createUi($);
// Titles are stored in capitals; on screen they are spoken quietly.
const calmTitle=t=>['LUKA','ANA','NINO','DATO','ELENE','MAIA','TAMAR','VAKHO','GRAN PARADISO'].includes(t)?t.split(' ').map(w=>w[0]+w.slice(1).toLowerCase()).join(' '):t[0]+t.slice(1).toLowerCase().replace(/\bsvan\b/g,'Svan').replace(/\belene\b/g,'Elene');
// What a creature is about to do is felt; the words are kept for players who want everything shown.
function warn(text,secs){if(ui.full)message(text,secs);else ui.flinch(secs);}
const canvas=$('world'), gl=canvas.getContext('webgl',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});
if(!gl){$('start').classList.add('hidden');$('fatal').classList.remove('hidden');$('fatal-message').textContent='This browser cannot start WebGL. Try Microsoft Edge on a compatible device.';throw new Error('WebGL unavailable');}
const qualityChoice={high:0,medium:1,low:2}[new URLSearchParams(globalThis.location?.search||'').get('quality')];
// The level that suited this computer last time, so play starts smoothly.
const QUALITY_KEY='caucasus-quality',rememberedLevel=()=>{try{const v=localStorage.getItem(QUALITY_KEY);return v===null?null:+v;}catch{return null;}};
const scene=createRenderer(gl,{level:qualityChoice??startingLevel(gl,rememberedLevel()),locked:qualityChoice!==undefined});if(scene.governor.level>0)limitPictures(1024);
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));return s;}
// The uniforms of the pass being drawn: the world itself or one of its shadow maps.
let loc=scene.world;const program=scene.world.program;gl.useProgram(program);
// Local CC0 rock texture. Power-of-two texture with mipmaps; no network fetch is needed.
const rockTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,rockTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);let rockReady=false;
if(typeof Image!=='undefined')loadPicture('./assets/wet_rock.jpg').then(rockImage=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rockTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,rockImage);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);rockReady=true;}).catch(e=>console.warn(e.message));
// Local power-of-two image textures: offline, WebGL1-compatible.
const nature=(name,unit,relief=false)=>loadSurfaceImage(`./assets/nature/${name}.webp`,unit,relief);
// The three soils, then the pictures of twigs, undergrowth and distant trees, each with its relief.
const grassTexture=nature('trail',7),meadowTexture=nature('meadow',15),meadowRelief=nature('meadow_nh',14,true),forestFloor={color:nature('floor',1),normal:nature('floor_nh',5,true)};nature('trail_nh',6,true);
const limbs={color:nature('limbs',12),normal:nature('limbs_n',5,true)},under={color:nature('under',12),normal:nature('under_n',5,true)},farTrees={color:nature('far',4),normal:nature('far_n',9,true)},barks=Object.fromEntries(CONIFERS.map(k=>[k,{color:nature('bark_'+k,4),normal:nature(`bark_${k}_n`,9,true)}]));
const litterSkins=Object.fromEntries(['stones','branches','stump','stump2','roots','roots2'].map(k=>[k,{color:nature(k,4),normal:nature(k+'_n',9,true)}])),skinOf=name=>litterSkins[name.startsWith('stone')||name.startsWith('boulder')?'stones':name.startsWith('branch')?'branches':name];
function bindPair(pair,a,b){for(const [unit,t] of [[a,pair.color],[b,pair.normal]]){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t.texture);}}
function loadSurfaceImage(url,unit,isNormal=false){const texture=gl.createTexture(),out={texture,ready:false};gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(isNormal?[128,128,255,255]:[110,110,110,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(url&&typeof Image!=='undefined')loadPicture(url).then(img=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);out.ready=true;}).catch(e=>console.warn(e.message));return out;}
loadSurfaceImage('./assets/nature/rock_nor.jpg',8,true);
const surfaceSpecs={wall:['surfaces/wall',3],tower:['surfaces/tower',3.2],roof:['surfaces/roof',4],wood:['surfaces/wood',5],concrete:['concrete_wall_008',6],bark:['pine_bark',7]};
const surfaceTextures=Object.fromEntries(Object.entries(surfaceSpecs).map(([name,[asset,kind]])=>[name,{kind,diffuse:loadSurfaceImage(asset.includes('/')?`./assets/${asset}.webp`:`./assets/polyhaven/${asset}_diff_2k.jpg`,1),normal:loadSurfaceImage(asset.includes('/')?`./assets/${asset}_nh.webp`:`./assets/polyhaven/${asset}_nor_gl_1k.jpg`,5,true)}]));
function useSurface(name){const surface=surfaceTextures[name];gl.uniform1f(loc.material,surface.kind);if(loc!==scene.world)return;gl.activeTexture(gl.TEXTURE0+1);gl.bindTexture(gl.TEXTURE_2D,surface.diffuse.texture);gl.activeTexture(gl.TEXTURE0+5);gl.bindTexture(gl.TEXTURE_2D,surface.normal.texture);gl.uniform1f(loc.surfaceReady,surface.diffuse.ready?1:0);gl.uniform1f(loc.normalReady,surface.normal.ready?1:0);}

function loadActorTexture(url,unit){const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([60,60,60,255]));for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);if(typeof Image!=='undefined'){const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rockTexture);};img.src=url;}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rockTexture);return texture;}
const hikerTexture=loadActorTexture('./assets/hiker.png',2),creatureTexture=loadActorTexture('./assets/creature.png',3);
function upload(g){const data=new Float32Array(g.data),buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return {buffer,count:data.length/9};}
const sceneryColliders={rocks:[],trees:[]},sceneryRockGeometry=new Geometry(),sceneryLayers=Object.fromEntries(['wall','tower','roof','wood','bark','needles'].map(k=>[k,new Geometry()]));
const ground=chunkTerrain(makeTerrain().data),staticMeshes=[upload(ground),upload(makeScenery(sceneryColliders,sceneryRockGeometry,sceneryLayers))],raveDeckGeometry=new Geometry(),raveMesh=upload(makeRaveGeometry({wood:raveDeckGeometry})),raveDeckMesh=upload(raveDeckGeometry);
// Trees are drawn as instances, so their simple collision stand-ins stay off screen.
const sceneryLayerMeshes=Object.fromEntries(Object.entries(sceneryLayers).filter(([name])=>name!=='bark'&&name!=='needles').map(([name,geometry])=>[name,upload(geometry)]));
const CREATURE_STILL={frame:8,nextFrame:9,blend:0};const actorAssets={};let actorAssetsLoading=true;
const actorsWanted=new Set();
function wantActor(name){if(actorsWanted.has(name))return null;actorsWanted.add(name);return loading.track(loadPackedActor(gl,name)).then(mesh=>{actorAssets[name]=mesh;}).catch(err=>console.warn('Actor asset unavailable:',name,err.message));}
const actorLoads=typeof Image!=='undefined'&&typeof fetch==='function'?Object.keys(packed).filter(name=>!packed[name].near).map(wantActor):[];
// People and farm animals are loaded while Filip is in their part of the map, well before he can see them.
function loadNeighbours(at=game){if(typeof Image==='undefined'||typeof fetch!=='function')return;const nearest={};for(const n of game.objects)if(n.kind==='npc'){const name=actorAssetName(n);nearest[name]=Math.min(nearest[name]??Infinity,Math.hypot(n.x-at.x,n.z-at.z));}
 for(const s of SHOTS)if(game.missions.flags.includes('camera')&&!game.missions.flags.includes(s.id)&&Math.hypot(s.x-game.x,s.z-game.z)<140)for(const [who] of s.cast)if(who)nearest[actorAssetName(game.objects.find(o=>o.id===who))]=0;
 for(const [name,d] of Object.entries(nearest))if(packed[name].near){if(d<430)wantActor(name);else if(d>620&&actorAssets[name]){freeCloseUp(gl,actorAssets[name].close);freeActor(gl,actorAssets[name]);delete actorAssets[name];actorsWanted.delete(name);}}}
// The high rock drawn finer (src/peaks.js), counted beside the game and only for the best level.
let peaks=null,peaksWanted=false;
function wantPeaks(){if(peaksWanted||scene.governor.level||typeof Worker!=='function')return;peaksWanted=true;const worker=new Worker(new URL('./peaks-worker.js',import.meta.url),{type:'module'}),wide=gl.getExtension('OES_element_index_uint');
 worker.onmessage=({data:{data,index,chunks}})=>{worker.terminate();if(!wide)return;const mesh={buffer:gl.createBuffer(),indexBuffer:gl.createBuffer(),chunks};gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indexBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);peaks=mesh;};
 worker.onerror=()=>{worker.terminate();console.warn('Fine peaks unavailable');};worker.postMessage(0);}
wantPeaks();
// Whoever stands close gets a denser body and real strands of hair, on the best quality level only.
function loadCloseUps(){if(typeof Worker!=='function')return;const nearest={},best=scene.governor.level===0,see=(name,o)=>{nearest[name]=Math.min(nearest[name]??Infinity,Math.hypot(o.x-game.x,o.z-game.z));};
 for(const n of game.objects)if(n.kind==='npc'&&visibleNpc(n,game.story))see(actorAssetName(n),n);for(const m of game.monsters)see('creature',m);
 for(const name in closeUps){const asset=actorAssets[name],d=nearest[name]??Infinity;if(!asset)continue;
  if(best&&d<CLOSE.ready&&asset.close===undefined){asset.close=null;loadCloseUp(gl,name,asset).then(close=>{if(actorAssets[name]===asset)asset.close=close;else freeCloseUp(gl,close);}).catch(err=>console.warn('Close-up unavailable:',name,err.message));}
  else if(asset.close&&(!best||d>CLOSE.far)){freeCloseUp(gl,asset.close);asset.close=undefined;}}}
/** What to draw of somebody: the ordinary body, or the close one in the same pose. Shadows keep the ordinary one. */
function drawActor(asset,pose,at,mat){const {frame,nextFrame,blend}=pose,near=asset.close&&loc===scene.world&&Math.hypot(at.x-game.x,at.z-game.z)<CLOSE.near;for(const mesh of near?asset.close.parts:[asset])draw({...mesh,frame,nextFrame,blend},mat);}
Promise.all(actorLoads).then(()=>{actorAssetsLoading=false;if(previewMode==='scare'&&game.mode==='start')updateStartMenu();});
const environmentProps=[...makeEnvironmentProps(),...makeScannedSceneryRocks(sceneryColliders.rocks)],environmentMeshes={};
let rockCollision=createRockCollision([]);
const walkableHeight=(x,z)=>surfaceHeightAt(x,z,groundHeightAt,rockCollision);
const isScrambleRoute=(x,z)=>distanceToTrail(x,z)<12;
let rocksLoading=false;
if(typeof Image!=='undefined' && typeof fetch==='function') {
 rocksLoading=true;Promise.all(Object.keys(ENVIRONMENT_ASSETS).map(name=>loading.track(loadEnvironmentMesh(gl,name)).then(mesh=>{
  environmentMeshes[name]=mesh;
  // Never leave invisible blockers behind if a model or its texture failed to load.
  rockCollision=createRockCollision(environmentProps.filter(p=>environmentMeshes[p.asset]));
 }).catch(err=>console.warn('Environment asset unavailable:',name,err.message)))).then(()=>{rocksLoading=false;if(wantedLocation&&game.mode==='start')updateStartMenu();});
}
const foliage=makeFoliage();
const collisionTrees=[...foliage,...sceneryColliders.trees];
const forest=prepareTrees(collisionTrees),forestMeshes={bareA:upload(makeBareTree(3)),bareB:upload(makeBareTree(12)),...Object.fromEntries(Object.entries({grass:makeGrass,dry:makeDryGrass,bents:makeBents,fern:makeFern,shrub:makeShrub,nettle:makeNettles}).map(([k,make])=>[k,scene.leafMesh(make())])),clump:scene.leafMesh(makeClump()),...Object.fromEntries(Object.entries({grass:makeGrass,dry:makeDryGrass,bents:makeBents,clump:makeClump}).map(([k,make])=>[k+'_lite',scene.leafMesh(make(true))])),firPicture:scene.leafMesh(makeFirPicture()),...Object.fromEntries(CONIFERS.map((k,row)=>[k+'_broad',scene.leafMesh(makeShadeFir(row))])),stone:upload(makePebble(2,47)),bareAFar:upload(makeBareTree(3,3,true)),bareBFar:upload(makeBareTree(12,3,true)),pebble:upload(makePebble())};
if(typeof fetch==='function')for(const file of ['trees','litter'])loading.track(fetch(`./assets/nature/${file}.bin`).then(r=>{if(!r.ok)throw Error(file+' unavailable');return r.arrayBuffer();})).then(b=>{for(const [name,g] of Object.entries(unpackTrees(b)))forestMeshes[name]=scene.leafMesh(g);}).catch(e=>console.warn(e.message));
const SHADES=[...CONIFERS,'bare'],planted=Object.fromEntries([...CONIFERS,'bareA','bareB'].flatMap(k=>[k,k+'Far']).concat(SHADES.map(k=>'shade_'+k),CONIFERS.map(k=>'broad_'+k)).map(k=>[k,scene.instances()])),meadows={near:createMeadow('near',scene.planted),far:createMeadow('far',scene.planted)};let forestAt=null,undergrowth={near:[],far:[]},sees=()=>true,firEdge=[0,0,0];
function plantAround(x,z,vp){sees=frustum(vp);if(!scene.instanced)return;const q=scene.quality;
 if(!forestAt||Math.hypot(x-forestAt.x,z-forestAt.z)>8){forestAt={x,z,trees:treesNear(forest,x,z,2600)};const close=forestAt.trees.filter(t=>Math.hypot(t.x-x,t.z-z)<75).slice(0,q.shades);for(const k of SHADES)scene.fill(planted['shade_'+k],close.filter(t=>k==='bare'?isBare(t.kind):t.kind===k).flatMap(t=>t.place));if(q.far)for(const k of CONIFERS)scene.fill(planted['broad_'+k],forestAt.trees.filter(t=>t.kind===k&&Math.hypot(t.x-x,t.z-z)<q.far*1.35).flatMap(t=>t.place));}
 // The edge moves softly, so that no fir changes at once when he turns round.
 const {wish,limit}=firReach(forestAt.trees,x,z,q.near,sees,q.firs);firEdge=[x,z,Math.min(limit,firEdge[2]?firEdge[2]+(wish-firEdge[2])*.05:wish)];
 for(const [kind,list] of Object.entries(treesInSight(forestAt.trees,x,z,q.near,sees,firEdge[2])))scene.fill(planted[kind],list);
 undergrowth={near:meadows.near.update(x,z,q.grass),far:meadows.far.update(x,z,q.meadow,1)};}
// Things in the houses' yards, in the shelters, and those that can be picked up.
const things={color:loadSurfaceImage('./assets/things/things.webp',4),normal:loadSurfaceImage('./assets/things/things_n.webp',9,true)},thingMeshes={},thingLists=new Map();
if(typeof fetch==='function')loading.track(fetch('./assets/things/things.bin').then(r=>{if(!r.ok)throw Error('things unavailable');return r.arrayBuffer();})).then(b=>{for(const [name,g] of Object.entries(unpackTrees(b)))thingMeshes[name]=scene.leafMesh(g);}).catch(e=>console.warn(e.message));
function drawThing(t){let list=thingLists.get(t);if(!list){list=scene.instances();scene.fill(list,placeOf(t));thingLists.set(t,list);}scene.drawInstances(thingMeshes[t.name],list,{skin:things});}
function withThings(run){gl.uniform1f(loc.material,15);run();gl.uniform1f(loc.assetMode,0);gl.uniform1f(loc.assetNormalOn,0);gl.uniform1f(loc.material,0);}
// Everything of one kind goes to the graphics card in a single call.
const batches=new Map(),batch=key=>{let l=batches.get(key);if(!l)batches.set(key,l=scene.instances());return l;};
function drawThings(wanted){const groups={};for(const t of THINGS)if(thingMeshes[t.name]&&wanted(t))(groups[t.name]||=[]).push(...placeOf(t));withThings(()=>{for(const [name,data] of Object.entries(groups)){const list=batch(name);scene.fill(list,data);gl.uniform1f(loc.metal,METAL[name]||0);scene.drawInstances(thingMeshes[name],list,{skin:things});}gl.uniform1f(loc.metal,0);});}
function drawRocks(shadow,x,z,inView){const main=!shadow,far=shadow==='far',scan=scene.quality.scan,groups={};
 for(const p of environmentProps){const mesh=environmentMeshes[p.asset],d=Math.hypot(p.x-x,p.z-z);if(!mesh||d>=(main?1700:far?280:75+p.scale)||!inView(p.x,p.y+p.scale*.4,p.z,p.scale))continue;const fine=main&&d<(p.asset==='boulder_01'?scan:p.asset==='mountainside'?220:scan*1.6);(groups[p.asset+(fine?'':'_far')]||=[]).push(p.x,p.y,p.z,p.scale,Math.cos(p.angle),Math.sin(p.angle),1,0);}
 for(const [key,data] of Object.entries(groups)){const name=key.replace('_far',''),mesh=environmentMeshes[name],list=batch(key);scene.fill(list,data);gl.uniform1f(loc.material,name==='dead_tree_trunk_02'?0:2);scene.drawInstances(key===name?mesh:mesh.far,list);}
 gl.uniform1f(loc.assetMode,0);gl.uniform1f(loc.assetNormalOn,0);}
const objectLooks=new Map();
function drawLook(o,look){if(!scene.instanced||!thingMeshes[look[0][0]])return false;let parts=objectLooks.get(o.id);if(!parts||parts.x!==o.x||parts.z!==o.z){const turn=o.x*1.7%6.28,y=groundHeightAt(o.x,o.z);parts=look.map(([name,scale,up,dx,dz])=>({name,scale,x:o.x+dx,z:o.z+dz,y:y+up-.01,turn}));parts.x=o.x;parts.z=o.z;objectLooks.set(o.id,parts);}withThings(()=>parts.forEach(drawThing));return true;}
const unease=createUnease(),wildlife=createWildlife();
// Rain, snow, dust and needles are placed by the graphics card; lightning is a mesh.
const boltBuffer=(()=>{const data=buildLightning(),buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return {buffer,count:data.length/3};})();
const boltVS=`attribute vec3 a_position;uniform mat4 u_vp;uniform vec3 u_origin;void main(){gl_Position=u_vp*vec4(u_origin+a_position,1.0);}`;
const boltFS=`precision mediump float;uniform float u_strength;void main(){gl_FragColor=vec4(vec3(.76,.87,1.0)*${scene.hdr?'9.0':'1.0'},u_strength);}`;
const boltProgram=gl.createProgram();gl.attachShader(boltProgram,shader(gl.VERTEX_SHADER,boltVS));gl.attachShader(boltProgram,shader(gl.FRAGMENT_SHADER,boltFS));gl.linkProgram(boltProgram);if(!gl.getProgramParameter(boltProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(boltProgram));
function bindPositions(prog,mesh){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);const a=gl.getAttribLocation(prog,'a_position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);}
const AIR={rain:{kind:0,count:5200,seed:11,span:[30,15,30]},snow:{kind:1,count:3000,seed:23,span:[26,14,26]},dust:{kind:2,count:1500,seed:37,span:[10,5,10]},leaves:{kind:3,count:90,seed:51,span:[30,13,30]}};
for(const a of Object.values(AIR)){a.list=scene.specks(a.count,a.seed);a.shift=[0,0,0];a.drift=[0,-1,0];}
const particles=createParticles();let breathIn=2,lastSteps=0;
const windNow=()=>[game.weather.wind*4.6,game.weather.wind*1.7];
function hearth(){const o=game.objects.find(o=>o.id==='tamar');return o&&!o.hidden&&visibleNpc(o,game.story)&&!game.victims.includes(o.id)?{x:o.x+1.4,z:o.z+.4,y:groundHeightAt(o.x+1.4,o.z+.4)+.10}:null;}
function handLamp(){const o=game.objects.find(o=>o.id==='nino');if(!o||o.hidden||!visibleNpc(o,game.story)||game.victims.includes(o.id))return null;const q=o.motion?.heading||0;return {x:o.x-Math.cos(q)*.52+Math.sin(q)*.10,z:o.z+Math.sin(q)*.52+Math.cos(q)*.10,y:groundHeightAt(o.x,o.z)+.17};}
// The two candles on the laid table burn, as they have every time.
let tableWicks=null,feastWicks=null;
function feastCandles(){const o=game.objects.find(o=>o.id==='supper');if(!o||o.hidden&&!ending.active||ending.active&&(ending.stage!=='table'||ending.step==='said'&&ending.time>2.6))return [];const y=groundHeightAt(o.x,o.z);feastWicks||=[-.75,.75].map((dx,i)=>({x:o.x+dx,z:o.z,y:y+1.03,kind:'candle',color:[1,.55,.22],power:.55,reach:6,flame:.034,seed:i*4+2}));
 // While they talk he sees little more than the cloth. His own light shows him who has been talking.
 for(const w of feastWicks){w.power=ending.active?ending.light?.16:.05:.3;w.reach=ending.active&&!ending.light?2.6:6;}return feastWicks;}
function tableCandles(){const lists=[...winterCandles(),...feastCandles()],w=pathCandle();return w?[...lists,w]:lists;}
// Lanterns of people who are only there through the camera.
function shotLanterns(){const s=game.shot;return s?.shot.lanterns&&s.time>.35?s.figures.map((f,i)=>({x:f.x+.75,z:f.z+.7,y:groundHeightAt(f.x+.75,f.z+.7)+.5,kind:'lantern',color:[1,.6,.28],power:.09,reach:5,flame:.045,seed:20+i})):[];}
// A candle burns beside whatever has been left on the path.
const waxLight={kind:'candle',color:[1,.55,.22],power:.42,reach:6,flame:.034,seed:7};
function pathCandle(){const o=game.path?.thing&&game.objects.find(o=>o.id===LEFT_OBJECT.id);if(!o||o.hidden)return null;const tall=o.visual==='supper';return Object.assign(waxLight,{x:o.x+(tall?-.13:.42),z:o.z+(tall?.10:.2),y:groundHeightAt(o.x,o.z)+(tall?.66:.2)});}
function winterCandles(){if(tableWicks)return tableWicks;const o=game.objects.find(o=>o.id==='winter_table');if(!o)return tableWicks=[];const p=PROPS[o.id],x=o.x+(p?.dx||0),z=o.z+(p?.dz||0),turn=winterTurn(o),y=groundHeightAt(x,z);return tableWicks=[-.75,.75].map((dx,i)=>({x:x+dx*Math.cos(turn),z:z-dx*Math.sin(turn),y:y+1.03,kind:'candle',color:[1,.55,.22],power:.8,reach:7,flame:.034,seed:i*4+1}));}
// Flames sink when the black fog is about. Nothing says so.
const flameSink=()=>1-.62*Math.min(1,game.blackFog.level)*Math.max(0,1-Math.hypot(game.blackFog.x-game.x,game.blackFog.z-game.z)/130);
function lightsHere(eye,title){if(prologue.active)return prologue.stage==='fall'?[]:cabinLights();const phoneAt=game.objects.find(o=>o.visual==='phone'&&!o.hidden&&!o.collected),list=burning(eye[0],eye[2],{fire:hearth(),hand:handLamp(),window:title?null:unease.window,phone:phoneAt&&{x:phoneAt.x,z:phoneAt.z,y:groundHeightAt(phoneAt.x,phoneAt.z)+.35,glow:phoneGlow(worldTime)}});
 if(!title&&!game.missions.flags.includes('dinner_out'))list.push({x:HOME.x+5.6,y:groundHeightAt(HOME.x,HOME.z)+PANE.y+.6,z:HOME.z+7.1,kind:'pane',color:[1,.55,.22],power:1.6,reach:13,flame:0,seed:3});
 return brightest([...list,...tableCandles(),...shotLanterns()],eye,scene.lightCount,worldTime+swayClock*.001,{draught:game.weather.wind,sink:flameSink(),inside:insideBunker(eye[0],eye[2])||null});}
const cabinLights=()=>{const p=prologue,power=p.engine>.02?p.lights:0;return [[0,2.16,-2.6,.55,[1,.68,.36]],[0,2.16,.4,.55,[1,.68,.36]],[0,.98,-5.7,.05,[.45,.80,.45]],[0,2.16,3.2,.55,[1,.68,.36]]].map(([x,y,z,k,c])=>({at:[planeBase.x+x,planeBase.y+y,planeBase.z+z,4.5],tint:[...c.map(v=>v*k*power),.5],room:[0,0,0]}));};
/** Everything small that moves in the air, one step of the game at a time. */
function updateAir(dt){const w=game.weather,wind=windNow(),out=!game.inBunker,fire=hearth(),r=Math.hypot(...wind);
 for(const [name,a] of Object.entries(AIR)){a.drift=name==='rain'?[wind[0]*.8,-19,wind[1]*.8]:name==='snow'?[wind[0]*.7,-1.5-w.wind,wind[1]*.7]:name==='dust'?(out?[.10+wind[0]*.10,-.035,wind[1]*.10]:[.02,-.03,.01]):[.25+wind[0]*.45,-.85,.1+wind[1]*.45];const pace=name==='dust'||name==='leaves'?1-.97*unease.stillness:1;a.shift=a.shift.map((v,i)=>(v+a.drift[i]*dt*pace)%(a.span[i]*5));}
 particles.limit=scene.quality.puffs;const share=scene.quality.light?.5:1;
 if(fire&&Math.hypot(fire.x-game.x,fire.z-game.z)<120)feedFire(particles,fire,dt,{share,sink:flameSink(),rain:w.rain});
 if(w.rain>.08&&out)patter(particles,game.x,game.z,walkableHeight,w.rain*share,dt);
 const steps=filipMoves?.steps||0;if(steps!==lastSteps){lastSteps=steps;if(out&&game.grounded)kick(particles,game.x,game.y-1.75,game.z,game.playerHeading,{wet:Math.min(1,w.rain*1.4),snow:w.snow,force:(game.sprinting?1.3:game.crouched?.35:.75)*(filipMoves.land>.35?1.8:1)});}
 // Breath shows at night, in snow and in rain; quick and hard after running or when hurt.
 const cold=Math.max(w.snow,w.rain*.5,dayLighting(w.hour,w.cloud).night),hard=Math.max(game.sprinting?1:0,1-game.survival.stamina/60,1-game.survival.health/45,0);breathIn-=dt*(1+1.5*Math.min(1,hard));
 if(breathIn<=0){breathIn=3.5;if(cold>.35&&!hiding.spot&&!hiding.holding){const own=game.camera==='first',q=own?game.yaw:game.playerHeading,dir=[Math.sin(q),own?Math.sin(game.pitch)-.12:-.12,-Math.cos(q)],reach=own?.34:.20;breathe(particles,[game.x+dir[0]*reach,game.y-(game.crouched?.5:0)+(own?-.13:.06),game.z+dir[2]*reach],dir,Math.min(1,hard));}}
 advanceParticles(particles,dt,out?wind:[0,0]);}
function drawAirborne(eye){const w=game.weather,share=scene.quality.air,roofed=BUNKERS.find(b=>Math.hypot(b.x-eye[0],b.z-eye[2])<26),roof=roofed?[roofed.x,roofed.z,roofed.y+3.6]:null,steady=[],sink=flameSink(),put=(name,strength,time)=>scene.drawAir(AIR[name].list,{...AIR[name],strength,share,roof,...(time!==undefined&&{time})});
 for(const l of [...LAMPS,...tableCandles()]){const d=Math.hypot(l.x-eye[0],l.z-eye[2]);if(d>420||l.shelter&&d>90)continue;if(l.flame)steady.push({x:l.x,y:l.y+l.flame*.4,z:l.z,size:l.flame*(.55+.45*sink),kind:KIND.wick,seed:l.seed%1,strength:1});}
 const hand=handLamp();if(hand&&Math.hypot(hand.x-eye[0],hand.z-eye[2])<260)steady.push({x:hand.x,y:hand.y+.02,z:hand.z,size:.042*(.55+.45*sink),kind:KIND.wick,seed:.3,strength:1});
 const fire=hearth();if(fire&&Math.hypot(fire.x-eye[0],fire.z-eye[2])<260)for(const [dx,dz,s] of [[0,0,.24],[.10,.07,.17],[-.11,.05,.18]])steady.push({x:fire.x+dx,y:fire.y+.03+dz*.3,z:fire.z+dz,size:s,kind:KIND.coals,seed:s*3,strength:.9*sink});
 game.weatherRender.rain=w.rain>.01?AIR.rain.count:0;game.weatherRender.snow=w.snow>.01?AIR.snow.count:0;
 put('dust',.85*(1-.9*Math.min(1,game.blackFog.level))*(1-Math.min(1,w.rain*2))*(1-w.snow),swayClock);if(!game.inBunker)put('leaves',.95*(1-w.snow),swayClock);put('rain',Math.min(1,w.rain*1.25));put('snow',Math.min(1,w.snow*1.2));
 scene.drawPuffs(packParticles(particles,eye,steady));loc=scene.world;}
function drawWeather3D(vp){const w=game.weather;game.weatherRender={rain:0,snow:0,bolt:0,flash:visibleFlash()};gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 if(game.lightning&&w.flash>.08){gl.useProgram(boltProgram);bindPositions(boltProgram,boltBuffer);gl.uniformMatrix4fv(gl.getUniformLocation(boltProgram,'u_vp'),false,vp);gl.uniform3fv(gl.getUniformLocation(boltProgram,'u_origin'),[game.lightning.x,game.lightning.y,game.lightning.z]);gl.uniform1f(gl.getUniformLocation(boltProgram,'u_strength'),visibleFlash());gl.drawArrays(gl.LINES,0,boltBuffer.count);game.weatherRender.bolt=boltBuffer.count;}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.useProgram(program);
}
function boxMesh(color){const g=new Geometry();g.box(0,0,0,1,1,1,color);return upload(g);}
const shadowMesh=boxMesh([.035,.039,.037]),jacketMesh=boxMesh([.16,.19,.18]),skinMesh=boxMesh([.60,.47,.39]),hairMesh=boxMesh([.16,.11,.085]),packMesh=boxMesh([.09,.105,.095]),pantsMesh=boxMesh([.13,.15,.14]);
const stoneMesh=boxMesh([.37,.40,.38]),supplyMesh=boxMesh([.49,.40,.25]),medicalMesh=boxMesh([.68,.72,.65]),redMesh=boxMesh([.65,.20,.17]),waterMesh=boxMesh([.18,.36,.42]),paperMesh=boxMesh([.72,.68,.54]),gearMesh=boxMesh([.27,.30,.25]),batteryMesh=boxMesh([.60,.62,.48]),screenMesh=boxMesh([1,1,1]);
// Rounded, articulated placeholders preserve a humanoid silhouette instead of boxes.
function roundedMesh(color){const g=new Geometry(),N=12,R=8;for(let j=0;j<R;j++){const a=-Math.PI/2+j*Math.PI/R,b=-Math.PI/2+(j+1)*Math.PI/R;for(let i=0;i<N;i++){const u=2*Math.PI*i/N,v=2*Math.PI*(i+1)/N;const pt=(p,t)=>[.5*Math.cos(p)*Math.cos(t),.5+.5*Math.sin(p),.5*Math.cos(p)*Math.sin(t)];g.quad(pt(a,u),pt(a,v),pt(b,v),pt(b,u),color);}}return upload(g);}
const fleshRound=roundedMesh([.53,.40,.32]),hairRound=roundedMesh([.12,.085,.065]),jacketRound=roundedMesh([.13,.16,.15]),pantsRound=roundedMesh([.10,.12,.12]),packRound=roundedMesh([.08,.09,.085]),darkRound=roundedMesh([.025,.027,.025]),bootsRound=roundedMesh([.09,.085,.075]);
const jacketSegment=upload(makeSegment([.19,.21,.20])),pantsSegment=upload(makeSegment([.15,.16,.15])),skinSegment=upload(makeSegment([.62,.48,.39])),creatureSegment=upload(makeSegment([.09,.09,.085])),blackSegment=upload(makeSegment([.018,.021,.02]));
// Dark panes on the cabins; one may show a light far away (see unease.js).
const paneGeometry=new Geometry(),frameGeometry=new Geometry();
for(const c of HOUSES){const y=groundHeightAt(c.x,c.z)+PANE.y;for(const side of [-1,1])for(const dx of WINDOWS){const z=c.z+side*6.5,x=c.x+dx;paneGeometry.box(x,y,z,PANE.w,PANE.h,.06,[.030,.038,.042]);for(const k of [-1,0,1])block(frameGeometry,x+k*(PANE.w/2-.03),y,z+side*.03,k?.11:.05,PANE.h,.1,{light:.6,shift:dx+k});for(const k of [0,.5,1])block(frameGeometry,x,y+k*(PANE.h-.08),z+side*.03,PANE.w,k===.5?.05:.1,.1,{light:.6,shift:dx+k});}}
const paneMesh=upload(paneGeometry),frameMesh=upload(frameGeometry),litPane=boxMesh([1,.60,.27]);
// Points and plain triangles: eyes in the torchlight, crows against the cloud.
const plainVS=`attribute vec3 a_position;uniform mat4 u_vp;uniform float u_size;void main(){gl_Position=u_vp*vec4(a_position,1.0);gl_PointSize=max(2.4,u_size/gl_Position.w);}`,plainFS=`precision mediump float;uniform vec4 u_color;uniform float u_round;void main(){float a=1.0;if(u_round>.5)a=1.0-smoothstep(.15,.5,length(gl_PointCoord-vec2(.5)));gl_FragColor=vec4(u_color.rgb,u_color.a*a);}`;
const plainProgram=gl.createProgram();gl.attachShader(plainProgram,shader(gl.VERTEX_SHADER,plainVS));gl.attachShader(plainProgram,shader(gl.FRAGMENT_SHADER,plainFS));gl.linkProgram(plainProgram);if(!gl.getProgramParameter(plainProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(plainProgram));
const plainLoc=Object.fromEntries(['vp','size','color','round'].map(n=>[n,gl.getUniformLocation(plainProgram,'u_'+n)])),plainBuffer=gl.createBuffer();
function drawPlain(kind,points,vp,color,size=0){if(!points.length)return;gl.useProgram(plainProgram);gl.bindBuffer(gl.ARRAY_BUFFER,plainBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.DYNAMIC_DRAW);const a=gl.getAttribLocation(plainProgram,'a_position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);gl.uniformMatrix4fv(plainLoc.vp,false,vp);gl.uniform1f(plainLoc.size,size);gl.uniform1f(plainLoc.round,size?1:0);gl.uniform4fv(plainLoc.color,scene.asLight(color));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(kind,0,points.length/3);gl.disable(gl.BLEND);gl.useProgram(program);}
const sabreMesh=upload(makeSabreGeometry()),bunkerMesh=upload(makeBunkerGeometry());
function identity(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);}
function rotateX(angle){const c=Math.cos(angle),s=Math.sin(angle);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);}
function rotateZ(angle){const c=Math.cos(angle),s=Math.sin(angle);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);}
function model(x,y,z,rot=0,sx=1,sy=1,sz=1){let c=Math.cos(rot),s=Math.sin(rot);return new Float32Array([c*sx,0,-s*sx,0,0,sy,0,0,s*sz,0,c*sz,0,x,y,z,1]);}
function perspective(fovy,aspect,near,far){const f=1/Math.tan(fovy/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]);}
function lookAt(eye,center,up){let zx=eye[0]-center[0],zy=eye[1]-center[1],zz=eye[2]-center[2],n=Math.hypot(zx,zy,zz)||1;zx/=n;zy/=n;zz/=n;let xx=up[1]*zz-up[2]*zy,xy=up[2]*zx-up[0]*zz,xz=up[0]*zy-up[1]*zx;n=Math.hypot(xx,xy,xz)||1;xx/=n;xy/=n;xz/=n;let yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*eye[0]+xy*eye[1]+xz*eye[2]),-(yx*eye[0]+yy*eye[1]+yz*eye[2]),-(zx*eye[0]+zy*eye[1]+zz*eye[2]),1]);}
function multiply(a,b){const out=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return out;}
function draw(mesh,mat=IDENTITY){if(mesh.packed){drawPacked(mesh,mat);return;}gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);const stride=mesh.asset?32:36,offset=mesh.frameBytes?(mesh.frame||0)*mesh.frameBytes:0;gl.enableVertexAttribArray(loc.a_position);gl.vertexAttribPointer(loc.a_position,3,gl.FLOAT,false,stride,offset);gl.enableVertexAttribArray(loc.a_normal);gl.vertexAttribPointer(loc.a_normal,3,gl.FLOAT,false,stride,offset+12);if(mesh.frameBytes){const next=(mesh.nextFrame||0)*mesh.frameBytes;gl.enableVertexAttribArray(loc.a_nextPosition);gl.vertexAttribPointer(loc.a_nextPosition,3,gl.FLOAT,false,stride,next);gl.enableVertexAttribArray(loc.a_nextNormal);gl.vertexAttribPointer(loc.a_nextNormal,3,gl.FLOAT,false,stride,next+12);gl.uniform1f(loc.frameBlend,mesh.blend||0);}else{gl.disableVertexAttribArray(loc.a_nextPosition);gl.disableVertexAttribArray(loc.a_nextNormal);gl.vertexAttrib3f(loc.a_nextPosition,0,0,0);gl.vertexAttrib3f(loc.a_nextNormal,0,0,0);gl.uniform1f(loc.frameBlend,0);}if(mesh.asset){gl.disableVertexAttribArray(loc.a_color);gl.vertexAttrib3f(loc.a_color,1,1,1);gl.enableVertexAttribArray(loc.a_uv);gl.vertexAttribPointer(loc.a_uv,2,gl.FLOAT,false,stride,offset+24);const relief=mesh.normal?.ready;gl.uniform1f(loc.assetNormalOn,relief?1:0);if(relief){gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,mesh.normal.texture);}gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,mesh.texture);gl.uniform1f(loc.assetMode,1);}else{gl.enableVertexAttribArray(loc.a_color);gl.vertexAttribPointer(loc.a_color,3,gl.FLOAT,false,stride,24);gl.disableVertexAttribArray(loc.a_uv);gl.vertexAttrib2f(loc.a_uv,0,0);gl.uniform1f(loc.assetMode,0);gl.uniform1f(loc.assetNormalOn,0);}gl.uniformMatrix4fv(loc.model,false,mat);if(mesh.indexBuffer){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indexBuffer);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,mesh.first*4);}else gl.drawArrays(gl.TRIANGLES,mesh.first||0,mesh.count);}
function drawPacked(mesh,mat){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.body||mesh.buffer);const now=mesh.frame*mesh.frameBytes,next=mesh.nextFrame*mesh.frameBytes;
 for(const [at,size,type,offset] of [[loc.a_position,3,gl.FLOAT,now],[loc.a_normal,3,gl.BYTE,now+12],[loc.a_nextPosition,3,gl.FLOAT,next],[loc.a_nextNormal,3,gl.BYTE,next+12]]){gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,size,type,type===gl.BYTE,16,offset);}
 gl.bindBuffer(gl.ARRAY_BUFFER,mesh.uvBuffer);gl.enableVertexAttribArray(loc.a_uv);gl.vertexAttribPointer(loc.a_uv,2,gl.FLOAT,false,8,0);// Marks on Filip's body are placed on him as he stands, so they move with him.
 if(mesh.rest===undefined){gl.disableVertexAttribArray(loc.a_color);gl.vertexAttrib3f(loc.a_color,1,1,1);}else{gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);gl.enableVertexAttribArray(loc.a_color);gl.vertexAttribPointer(loc.a_color,3,gl.FLOAT,false,16,mesh.rest*mesh.frameBytes);}
 gl.uniform1f(loc.frameBlend,mesh.blend);gl.uniform1f(loc.assetMode,1);gl.uniform1f(loc.assetNormalOn,mesh.normal?1:0);if(mesh.normal){gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,mesh.normal.texture);}gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,mesh.texture);
 gl.uniform1f(loc.hairCut,mesh.hair?1:0);gl.uniformMatrix4fv(loc.model,false,mat);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indexBuffer);gl.drawElements(gl.TRIANGLES,mesh.count,mesh.wide?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,mesh.first*(mesh.wide?4:2));gl.uniform1f(loc.hairCut,0);}
const IDENTITY=identity(),NO_TINT=[1,1,1];gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);

const game={victims:[],mode:'start',camera:'third',x:START.x,z:START.z,y:groundHeightAt(START.x,START.z)+1.75,vy:0,yaw:0,pitch:-.08,grounded:true,playerHeading:0,moving:false,crouched:false,hidden:false,sprinting:false,monsters:MONSTER_SPAWNS.map(createEnemy),combat:createCombat(),survival:createSurvival(),objects:makeObjects(),clues:[],story:{},missions:createMissionState(),pins:[],fog:{strength:0,target:0,notified:false},weather:createWeather(),apparition:null,missionApparition:null,lightning:null,weatherRender:{rain:0,snow:0,bolt:0,flash:0},checkpoint:{...START},grab:null,climb:null,noise:null,distanceWalked:0,connected:false,frame:0};
const sounds=createAudio();let cabinStep=0,worldTime=0,noiseId=0,attackHeld=false,charge=0,chargePending=false,suppressAttackUntilRelease=false,towerSoundPlayed=false,lastStepDistance=0,lastAutosave=0;
let lastRaveAmbient=-30,lastGroveAmbient=-60;
let reduceFlashes=false;try{reduceFlashes=localStorage.getItem('caucasus-reduce-flashes')==='1';}catch{}function setReducedFlashes(value){reduceFlashes=!!value;$('reduce-flashes').checked=reduceFlashes;try{localStorage.setItem('caucasus-reduce-flashes',reduceFlashes?'1':'0');}catch{}}$('reduce-flashes').checked=reduceFlashes;$('reduce-flashes').addEventListener('change',()=>setReducedFlashes($('reduce-flashes').checked));
const ending=createEnding(),house=createHouse();
const prologue=createPrologue(),lessons=createLessons();game.prologue=prologue;game.lessons=lessons;
function visibleFlash(){return (prologue.active?prologue.flash*(prologue.stage==='fall'?.34:.4):game.weather.flash)*(reduceFlashes?.12:1);}
const encounterDirector=createHorrorDirector(),missionSceneTimer=createSceneTimer();
const steer=createNavigator({terrain:groundHeightAt,getCollision:()=>rockCollision,trees:collisionTrees,covers:game.objects});
game.horrorDirector=encounterDirector;game.missionSceneTimer=missionSceneTimer;
game.bonds=createBonds();game.talk=createTalk();game.watcher=createWatcher();game.walk=createWalk();game.knock=createKnock();
game.monster=game.monsters[0]; // First creature shortcut for the prototype's test harness.
window.__caucasus=game;game.unease=unease;game.wildlife=wildlife; // Inspectable state for development and automated input checks.
const keys=new Set(),edges=new Set(),prevButtons=[];
let jumpRequested=false,mapRequested=false,camRequested=false,pauseRequested=false, messageUntil=0;
const mapCursor={x:START.x,z:START.z};let pinEditing=false,pinSelected=null,pinKeyIndex=0,pinRepeat=0;
function message(s,secs=3){$('message').textContent=s;$('message').classList.add('show');messageUntil=performance.now()+secs*1000;}
// Once the player has used the mouse, it is taken back after every menu.
let mouseWanted=false,lockLostAt=-1e9,skipHeld=0,skipArmed=false;
const onConsole=isConsole(globalThis.navigator?.userAgent),page=keepPageOpen({onConsole,playing:()=>game.mode!=='start'});let focused=true,stickPress=-1;
const padShown=()=>game.connected||onConsole;
// The player's choices. The controls never change, only what they are called.
const settings=loadSettings();let settingsReturn='pause',padId='';
const SLIDERS={'set-look':'look','set-sound':'sound','set-nature':'nature','set-brightness':'brightness'};
const promptsNow=()=>promptStyle(settings.prompts,padShown(),padId);
function showSettings(){ui.prompts(promptsNow(),padShown());$('set-prompts-value').textContent=PROMPT_NAMES[settings.prompts];for(const [id,name] of Object.entries(SLIDERS)){$(id).value=settings[name];$(id+'-value').textContent=settings[name]+'%';}sounds.setLevels(loudness(settings.sound),loudness(settings.nature));}
sounds.setLevels(loudness(settings.sound),loudness(settings.nature));
function changeSetting(id,step){if(id==='hud-toggle')ui.setFull(!ui.full);else if(id==='reduce-flashes')setReducedFlashes(!reduceFlashes);else{const name=id==='set-prompts'?'prompts':SLIDERS[id];if(!name)return;adjust(settings,name,step);saveSettings(settings);showSettings();sampleSound(name);}}
// So a change can be heard at once.
function sampleSound(name){if(name==='sound')sounds.event('stone');if(name==='nature')sounds.event('gust',{volume:1.6});}
function openSettings(from){settingsReturn=from;sounds.init();setMode('settings');showSettings();}
const onTitle=()=>game.mode==='start'||(game.mode==='settings'&&settingsReturn==='start');
// The trailer stands before the game: the world is neither drawn nor heard while it runs.
const trailer=createTrailer({video:$('trailer'),root:$('trailer-screen'),onClose(failed){showSettings();setMode('start');$('watch-trailer').focus?.({preventScroll:true});if(failed)$('save-status').textContent='The trailer could not be loaded. Check the connection and try again.';}});
function openTrailer(){if(game.mode!=='start')return;sounds.setLevels(0,0);setMode('trailer');edges.clear();trailer.start(loudness(settings.sound));}
function updateTrailer(p,justOpened){if(!justOpened){if(btnEdge(p,1)||btnEdge(p,9)||btnEdge(p,11)||edges.has('Escape')||edges.has('Backspace'))trailer.close();else if(btnEdge(p,0)||edges.has('Space')||edges.has('Enter'))trailer.toggle();}trailer.update();}
$('watch-trailer').addEventListener('click',openTrailer);$('trailer').addEventListener('click',()=>trailer.toggle());$('trailer-pause').addEventListener('click',()=>{$('trailer-pause').blur();edges.delete('Enter');trailer.toggle();});$('trailer-close').addEventListener('click',()=>trailer.close());$('trailer-screen').addEventListener('mousemove',()=>trailer.wake());
function updateSettings(p,step){
 if(btnEdge(p,1)||btnEdge(p,9)||btnEdge(p,11)||edges.has('Escape')){setMode(settingsReturn);return;}
 ui.menuInput(step);const id=ui.marked,side=(btnEdge(p,15)||edges.has('ArrowRight')?1:0)-(btnEdge(p,14)||edges.has('ArrowLeft')?1:0),press=btnEdge(p,0);
 if(id==='settings-back'){if(press)setMode(settingsReturn);}
 else if(side||(press&&!SLIDERS[id])||(id==='reduce-flashes'&&edges.has('Enter')))changeSetting(id,side||1);
}
for(const from of ['start','pause'])$(from+'-settings').addEventListener('click',()=>openSettings(from));
$('settings-back').addEventListener('click',()=>setMode(settingsReturn));$('set-prompts').addEventListener('click',()=>changeSetting('set-prompts',1));
for(const [id,name] of Object.entries(SLIDERS))$(id).addEventListener('input',()=>{settings[name]=+$(id).value;saveSettings(settings);showSettings();sampleSound(name);});
{const list=document.querySelector?.('#pause-screen .controls');if(list)$('settings-controls').append(list.cloneNode(true));}
// A controller that stops answering must not leave Filip standing in the open.
function pauseWithoutPad(){if(['playing','intro','ending','house'].includes(game.mode))setMode('pause');}
window.addEventListener('blur',()=>{focused=false;if(padShown())pauseWithoutPad();});window.addEventListener('focus',()=>{focused=true;});
// Pressing the right stick pauses, because on a console the browser can keep Menu for itself. Held, it skips the intro.
function stickPause(p,dt){if(btnEdge(p,11))stickPress=0;else if(p?.buttons?.[11]?.pressed){if(stickPress>=0)stickPress+=dt;}else{const tap=stickPress>=0&&stickPress<.5;stickPress=-1;return tap;}return false;}
function grabMouse(){if(padShown()||!mouseWanted||!canvas.requestPointerLock||document.pointerLockElement===canvas)return;try{canvas.requestPointerLock()?.catch?.(()=>{});}catch{}}
// The browser keeps the first Esc for itself and only frees the mouse; treat that as a pause.
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===canvas){mouseWanted=true;return;}if(['playing','intro','ending','house'].includes(game.mode)&&mouseWanted){lockLostAt=performance.now();edges.delete('Escape');setMode('pause');}});
function setMode(mode){const previous=game.mode;if(['inspect','phone'].includes(mode)&&game.path)stirred(game.path);if(mode==='playing'&&ending.active)mode='ending';else if(mode==='playing'&&house.active)mode='house';else if(mode==='playing'&&prologue.active)mode='intro';skipArmed=false;skipHeld=0;if(mode==='pause'){$('skip-intro').classList.toggle('hidden',!filming()&&!prologue.active&&!lessonsActive(lessons));$('skip-intro').textContent=filming()?'Skip the film':prologue.active?'Skip the intro':'Skip the lessons';}if(mode==='pause')$('pause-phone').classList.toggle('hidden',!hasPhone());if(mode!=='phone')stopFilm();if(filming())holdLastFilm(mode!=='ending');if(pinEditing&&mode!=='map')closePinEditor();if(game.mode!==mode){chargePending=false;attackHeld=false;if(mode==='playing')suppressAttackUntilRelease=true;}game.mode=mode;$('start').classList.toggle('hidden',!onTitle());$('settings-screen').classList.toggle('hidden',mode!=='settings');$('trailer-screen').classList.toggle('hidden',mode!=='trailer');$('hud').classList.toggle('hidden',mode!=='playing');$('map-screen').classList.toggle('hidden',mode!=='map');$('pause-screen').classList.toggle('hidden',mode!=='pause');$('inspect-screen').classList.toggle('hidden',mode!=='inspect');$('journal-screen').classList.toggle('hidden',mode!=='journal');$('phone-screen').classList.toggle('hidden',mode!=='phone');ui.mode(mode);if(['playing','intro','ending','house'].includes(mode)){document.activeElement?.blur?.();document.body.focus();grabMouse();}if(mode==='map'){document.exitPointerLock?.();if(previous!=='journal'){mapCursor.x=game.x;mapCursor.z=game.z;}drawMap();}if(['pause','inspect','journal','phone','settings'].includes(mode))document.exitPointerLock?.();}
let journalReturn='playing';
// The phone: what is on it is in phone.js, this is only how it is held.
const phone=createPhone();let phoneReturn='playing',pictureDue=false,film=null;game.phone=phone;
// Heard before it is seen: it lies face up beside the trail to the stage.
function buzzPhone(dt){const o=game.objects.find(o=>o.id==='phone');if(!o||o.collected||Math.floor(worldTime/BUZZ_EVERY)===Math.floor((worldTime-dt)/BUZZ_EVERY))return;const dx=o.x-game.x,dz=o.z-game.z,d=Math.hypot(dx,dz);if(d<55)sounds.event('phone_buzz',{volume:Math.min(1,9/(d+4)),pan:(dx*Math.cos(game.yaw)+dz*Math.sin(game.yaw))/(d||1)*.8});}
function hasPhone(){return !prologue.active&&!!game.objects.find(o=>o.id==='phone')?.collected;}
const drawPhone=()=>{$('phone-clock').textContent=clockText(game.weather.hour);renderPhone($('phone-page'),phone,{distance:game.distanceWalked});};
function openThePhone(from){if(!hasPhone())return;phoneReturn=from;pictureDue=openPhone(phone);edges.delete('Enter');setMode('phone');drawPhone();}
function stopFilm(){const v=film;film=null;try{v?.pause?.();}catch{}}
// Fetched whole, so it can be watched again on servers that cannot seek.
let filmUrl=null;function filmSource(){return filmUrl||(filmUrl=fetch(VIDEO).then(r=>{if(!r.ok)throw Error('Video unavailable');return r.arrayBuffer();}).then(b=>URL.createObjectURL(new Blob([b],{type:'video/webm'}))).catch(e=>{filmUrl=null;throw e;}));}
function playFilm(){const v=$('phone-page').querySelector?.('#phone-film');if(!v)return;
 if(film===v&&v.src){if(v.ended)v.currentTime=0;if(v.paused)v.play().catch(()=>{});else v.pause();return;}
 film=v;v.volume=loudness(settings.sound);filmSource().then(url=>{if(film!==v)return;v.src=url;return v.play().catch(()=>{if(film!==v)return;v.muted=true;return v.play();});}).catch(e=>console.warn(e.message));}
function phoneDid(what){if(!what)return;if(what==='close'){setMode(phoneReturn);if(phone.opens===1&&phoneReturn==='playing')message(promptsNow()!=='keyboard'?'The phone stays in the pause menu':'Press P to look at the phone again',4);return;}
 if(what==='play'&&phone.page==='video'&&$('phone-page').querySelector?.('#phone-film')){playFilm();return;}
 if(what==='back')stopFilm();if(what==='dial')sounds.event('phone_ring');if(what==='no-signal')sounds.event('phone_dead');drawPhone();if(what==='play')playFilm();}
function updatePhone(p,dt){phoneDid(advancePhone(phone,dt));const dx=(btnEdge(p,15)||edges.has('ArrowRight')||edges.has('KeyD')?1:0)-(btnEdge(p,14)||edges.has('ArrowLeft')||edges.has('KeyA')?1:0),dy=(btnEdge(p,13)||edges.has('ArrowDown')||edges.has('KeyS')?1:0)-(btnEdge(p,12)||edges.has('ArrowUp')||edges.has('KeyW')?1:0);
 if(edges.has('KeyP'))phoneDid('close');else if(btnEdge(p,1)||edges.has('Escape')||edges.has('Backspace'))phoneDid(backPhone(phone));else if(btnEdge(p,0)||edges.has('Enter')||edges.has('KeyE')||edges.has('Space'))phoneDid(choosePhone(phone));else if(movePhone(phone,dx,dy))markPhone($('phone-page'),phone);}
$('phone-page').addEventListener('mousedown',e=>e.preventDefault());
$('phone-page').addEventListener('click',e=>{const at=e.target?.closest?.('[data-pick]');if(at&&game.mode==='phone')phoneDid(choosePhone(phone,+at.dataset.pick));});
$('phone-back').addEventListener('click',()=>{if(game.mode==='phone')phoneDid(backPhone(phone));});$('pause-phone').addEventListener('click',()=>openThePhone('pause'));
function openJournal(from){journalReturn=from;const truth=truthPage(game);const known=MISSIONS.filter(m=>missionKnown(m,game.missions)),people=[Object.keys(game.story).length||!game.talk.heard.length?storyJournal(game.story):'',talkJournal(game),bondJournal(game)].filter(Boolean).join('\n');const entries=game.objects.filter(o=>game.clues.includes(o.id)||(o.kind==='trace'&&(o.id==='plane_door'||FIND_IDS.includes(o.id)||YEAR_IDS.includes(o.id)||o.id.startsWith('memory'))&&game.missions.flags.includes(o.id)));if(game.missions.flags.includes('dinner_out'))entries.push(DINNER_NOTE);const notes=entries.length?entries.map(o=>o.title+'\n'+o.text).join('\n\n')+(leftNotes(game).length?'\n\n'+leftNotes(game).map(l=>l.title+'\n'+l.text).join('\n\n'):''):leftNotes(game).map(l=>l.title+'\n'+l.text).join('\n\n')||'No traces discovered yet.';$('journal-text').textContent='MISSIONS\n\n'+missionLines(game.missions)+(truth.length?'\n\nWHAT I HAVE WORKED OUT\n\n'+truth.map(t=>(t.known?'':'? ')+t.text).join('\n'):'')+'\n\nPEOPLE AND ENCOUNTERS\n\n'+people+'\n\nTRAIL NOTES\n\n'+notes;renderJournal($('journal-text'),{missions:known,state:game.missions,people:people.split('\n').filter(line=>line&&!OTHER_HAND.includes(line)),foreign:people.split('\n').filter(line=>OTHER_HAND.includes(line)),traces:[...entries,...leftNotes(game)],truth});setMode('journal');}
function closeJournal(){setMode(journalReturn);}
// Where the address asks to begin (arrival.js). Pins come from the save, which is only read.
const savedPins=wantedLocation?readSave(game.objects)?.pins||[]:[],startPlace=wantedLocation?findLocation(wantedLocation,game.objects,savedPins):null;
function arrive(){game.pins=savedPins.map(p=>({...p}));if(!startPlace)return;const spot=standAt(startPlace,(x,z)=>!treeWithin(collisionTrees,x,z,1.55)&&!game.objects.some(o=>o.kind==='cover'&&Math.hypot(o.x-x,o.z-z)<2.6)&&(!startPlace.back||walkableHeight(x,z)<groundHeightAt(x,z)+.6));
 Object.assign(game,{x:spot.x,z:spot.z,y:walkableHeight(spot.x,spot.z)+1.75,vy:0,grounded:true,yaw:spot.yaw,playerHeading:spot.yaw,checkpoint:{x:spot.x,z:spot.z}});}
// Under the map: the point below the mouse, or the light once it is moved with keys or a stick.
let mapPoint=null,lightAt='';
function showCoordinates(){const light=mapCursor.x+','+mapCursor.z;if(light!==lightAt){lightAt=light;mapPoint=null;}const at=mapPoint||mapCursor;$('pin-status').textContent=`This point: ${Math.round(at.x)},${Math.round(at.z)}. Filip: ${Math.round(game.x)},${Math.round(game.z)}`;}
function updateStartMenu(){if(wantedLocation){$('play').disabled=rocksLoading;$('play').textContent=rocksLoading?'Loading':'Start at '+(startPlace?.name||'the beginning');$('new-game').classList.toggle('hidden',true);$('save-status').textContent=(startPlace?'':`There is no place called "${wantedLocation}". `)+'Preview mode: saved progress is not changed.';return;}if(previewMode){$('play').disabled=previewMode==='scare'&&actorAssetsLoading;$('play').textContent=previewMode==='scare'?(actorAssetsLoading?'LOADING 3D MODELS…':'START SCARE PREVIEW'):'START WEATHER PREVIEW';$('new-game').classList.toggle('hidden',true);$('save-status').textContent='Preview mode: saved progress is not loaded or changed.';return;}const saved=readSave(game.objects);$('play').textContent=saved?'Continue':'Enter the mountains';$('new-game').textContent='New expedition';$('new-game').classList.toggle('hidden',!saved);$('replay-intro').classList.toggle('hidden',!saved);$('save-status').textContent=saved?'Your last checkpoint is saved on this device.':'Progress is saved on this device at checkpoints and discoveries.';}
// A new visit waits for the models; previews and tools do not.
let waiting=typeof Image!=='undefined'&&!previewMode&&!wantedLocation;const mustWait=()=>waiting&&!loading.mayEnter;
// The words are written once per change, so that nothing else said there is wiped away.
const LOADING_WORDS={wait:'The first visit takes the longest.',late:'Still loading. You can wait, or go in now.'};let loadingSays='';
function showLoading(){if(!waiting||game.mode!=='start')return;const wait=mustWait(),says=loading.ready?'':wait?'wait':'late';
 if(wait)$('play').textContent=`Loading ${loading.percent}%`;if(says===loadingSays)return;
 const mine=$('save-status').textContent===LOADING_WORDS[loadingSays];waiting=!!says;$('play').classList.toggle('waiting',wait);
 if(says==='late'||loadingSays==='wait'||mine)updateStartMenu();if(says)$('save-status').textContent=LOADING_WORDS[says];loadingSays=says;}
function startGame(){if(game.mode!=='start'||mustWait()||(previewMode==='scare'&&actorAssetsLoading)||(wantedLocation&&rocksLoading))return;mouseWanted=true;if(!previewMode&&!readSave(game.objects)){startIntro();return;}enterWorld();}
// A new expedition begins in the plane. The intro never touches saved progress,
// so it can also be watched again before continuing.
function startIntro(){if(game.mode!=='start'||previewMode||mustWait())return;mouseWanted=true;sounds.init();beginPrologue(prologue);endLessons(lessons);game.camera='first';game.yaw=0;game.pitch=-.04;game.survival.lightMode=0;placeInPlane();setMode('intro');ui.cards(OPENING_CARDS.slice(0,1),{hold:3,delay:.7});}
// He wakes looking toward the first thing worth finding.
function wakeFacing(){const o=game.objects.find(o=>o.id==='plane_door');return o?Math.atan2(o.x-START.x,START.z-o.z)-.2:0;}
function finishIntro(skipped){leaveHideout(hiding,game);endPrologue(prologue);sounds.endFlight();ui.say('');Object.assign(game,{x:START.x,z:START.z,y:groundHeightAt(START.x,START.z)+1.75,vy:0,yaw:wakeFacing(),pitch:-.08,grounded:true,playerHeading:0,moving:false});game.survival.lightMode=0;enterWorld(skipped?'skipped':'played');}
function skipLessons(){if(filming()){lastFilm.over=true;if(game.mode==='pause')setMode('playing');return;}if(prologue.active)finishIntro(true);else{endLessons(lessons);if(game.mode!=='playing')setMode('playing');}}
const planeBase={x:START.x,y:groundHeightAt(START.x,START.z)+ALTITUDE,z:START.z};
function placeInPlane(){if(prologue.stage==='fall'){game.x=planeBase.x+prologue.startX+prologue.driftX;game.z=planeBase.z+prologue.startZ+prologue.driftZ;game.y=planeBase.y+1.1-prologue.fallen;return;}const e=cabinEye(prologue);game.x=planeBase.x+e.x;game.y=planeBase.y+e.y;game.z=planeBase.z+e.z;}
function updateIntro(p,a,b,dt){
 turnEyes(a,dt);
 const axis=(more,less,stick)=>Math.max(-1,Math.min(1,(more.some(k=>keys.has(k))?1:0)-(less.some(k=>keys.has(k))?1:0)+stick));
 const turned=Math.abs(game.yaw-(prologue.yaw??game.yaw))+Math.abs(game.pitch-(prologue.pitch??game.pitch));prologue.yaw=game.yaw;prologue.pitch=game.pitch;
 sounds.setFlight(prologue.engine*(prologue.stage==='fall'?Math.exp(-prologue.stepTime):1),prologue.stage==='fall'?Math.min(1.5,.6+prologue.speed/60):prologue.open?.55:.10);
 if(ui.veiled)return;
 if(prologue.stage==='cabin'&&prologue.moving&&(cabinStep-=dt)<=0){cabinStep=.62;sounds.step('stone',false);}
 const input={forward:axis(['KeyW','ArrowUp'],['KeyS','ArrowDown'],-deadzone(a[1])),side:axis(['KeyD','ArrowRight'],['KeyA','ArrowLeft'],deadzone(a[0])),yaw:game.yaw,turned,light:btnEdge(p,7)||edges.has('KeyR'),use:btnEdge(p,5)||edges.has('KeyE'),height:prologue.stage==='fall'?game.y-groundHeightAt(game.x,game.z):Infinity};
 for(const e of advancePrologue(prologue,input,dt)){
  if(e.type==='sound')sounds.event(e.name);if(e.type==='say')ui.say(e.text,e.hold);if(e.type==='torch')game.survival.lightMode=1;
  if(e.type==='fall'){game.camera='third';game.survival.lightMode=0;prologue.startX=prologue.x;prologue.startZ=prologue.z;}
  if(e.type==='land'){finishIntro(false);return;}
 }
 // The eyes follow the ground on the way down, unless the player looks elsewhere.
 if(prologue.stage==='fall'&&!turned)game.pitch+=((prologue.ring?-1.0:-.76)-game.pitch)*Math.min(1,dt*(prologue.ring?1.6:.55)*Math.min(1,prologue.stepTime/2));
 placeInPlane();
}
// Enter or a press of the right stick, held for a moment, leaves the intro or the lessons.
function updateSkip(b,dt,lesson){const can=game.mode==='intro'||(game.mode==='ending'&&filming())||(game.mode==='playing'&&lessonsActive(lessons)),held=can&&(keys.has('Enter')||!!b[11]?.pressed);if(!held)skipArmed=can;skipHeld=held&&skipArmed?skipHeld+dt:0;ui.skipHint(can&&!ui.veiled&&(game.mode==='intro'||!!lesson||filming()&&(ending.time<6||skipHeld>0)),Math.min(1,skipHeld/.8));if(skipHeld>=.8)skipLessons();}
function updateLessons(dt){let lesson=null;
 if(house.active){ui.lesson(ui.veiled||game.mode!=='house'?null:houseLesson(house,game.yaw,game.pitch));return;}
 if(game.mode==='ending'){ui.lesson(ui.veiled?null:endingLesson(ending));updateSkip(readPad()?.buttons||[],dt,null);return;}
 if(sled.active){ui.lesson(ui.veiled||game.mode!=='playing'?null:sledLesson(sled));return;}
 if(game.mode==='intro'){lesson=ui.veiled?null:currentLesson(prologue);if(lesson?.key==='Mouse'&&!padShown()&&document.pointerLockElement!==canvas)lesson={...lesson,key:'Click',text:'Click, then move the mouse to look around'};}
 else if(!previewMode&&game.mode!=='start'){if(lessonsActive(lessons))encounterDirector.remaining=Math.max(encounterDirector.remaining,30);lesson=advanceLessons(lessons,game,dt,{quiet:ui.veiled||nearestThreat<90||!!game.grab||!!game.climb});}
 ui.lesson(lesson);updateSkip(readPad()?.buttons||[],dt,lesson);}
$('replay-intro').addEventListener('click',startIntro);$('skip-intro').addEventListener('click',skipLessons);
function enterWorld(intro=''){leaveHideout(hiding,game);const saved=previewMode?null:readSave(game.objects);if(saved)applySnapshot(game,saved,groundHeightAt);if(previewMode)applyWeatherPreview(game.weather,previewMode==='scare'?'sunset':weatherMode);game.camera='third';if(wantedLocation)arrive();if(previewMode==='scare')prepareScarePreview(game,groundHeightAt,createEnemy);const restoredRewards=syncMissions(game);if(restoredRewards.length)saveProgress(game,previewMode);sounds.init();setMode('playing');if(previewMode==='scare'){sounds.event('transform');message('Preview. Progress is not saved',2);}else if(intro==='played'){ui.hideHints();beginLessons(lessons);ui.cards(['You had no parachute',...OPENING_CARDS.slice(1)],{hold:3,delay:1.8});}else{if(intro)ui.cards([],{delay:.4});if(previewMode||saved)message(previewMode?'Preview. Progress is not saved':'You are back where you last stopped',5);}}
function startFresh(){if(game.mode!=='start'||previewMode||mustWait())return;if(!ui.confirmErase()){$('new-game').textContent='Erase progress and start over?';$('save-status').textContent='Choose it again to erase the saved expedition. This cannot be undone.';return;}if(!clearSave()){ $('save-status').textContent='Could not clear the saved progress in this browser.';return;}updateStartMenu();startGame();}
$('play').addEventListener('click',startGame);$('new-game').addEventListener('click',startFresh);$('close-map').addEventListener('click',()=>setMode('playing'));$('resume').addEventListener('click',()=>setMode('playing'));$('close-inspect').addEventListener('click',()=>setMode('playing'));$('close-journal').addEventListener('click',closeJournal);$('pause-journal').addEventListener('click',()=>openJournal('pause'));$('pause-map').addEventListener('click',()=>{edges.delete('Enter');setMode('map');});$('journal-prev').addEventListener('click',()=>ui.turnPage(-1));$('journal-next').addEventListener('click',()=>ui.turnPage(1));updateStartMenu();{const saved=!previewMode&&readSave(game.objects);if(saved)loadNeighbours(saved.pos);}showLoading();ui.mode('start');$('updated').textContent=updatedOn(globalThis.location?.hostname,globalThis.document?.lastModified);
window.addEventListener('keydown',e=>{if(isPadKey(e)){e.preventDefault();return;}if(pinEditing&&e.target?.id==='pin-name'){if(e.code==='Enter'){e.preventDefault();commitPin();}else if(e.code==='Escape'){e.preventDefault();closePinEditor();}return;}const newButtonFocused=['new-game','replay-intro','skip-intro','reduce-flashes','resume','pause-journal','pause-map','pause-phone','watch-trailer','start-settings','pause-settings','trailer-close'].includes(e.target?.id)||game.mode==='settings';if((['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)||(e.code==='Space'&&!newButtonFocused))||(e.code==='Tab'&&game.mode!=='start'&&game.mode!=='pause'&&game.mode!=='settings'))e.preventDefault();if(!keys.has(e.code)&&!(e.code==='Escape'&&performance.now()-lockLostAt<250))edges.add(e.code);keys.add(e.code);if(game.mode==='start'&&!newButtonFocused&&(e.code==='Enter'||e.code==='Space')){startGame();edges.delete(e.code);}});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();edges.clear();});
canvas.addEventListener('click',()=>{if(['playing','intro','ending','house'].includes(game.mode)&&!game.connected&&canvas.requestPointerLock)canvas.requestPointerLock();});
document.addEventListener('mousemove',e=>{if(['playing','intro','ending','house'].includes(game.mode)&&document.pointerLockElement===canvas){const speed=settings.look/100;game.yaw+=e.movementX*.0023*speed;game.pitch=Math.max(-1.03,Math.min(1.03,game.pitch-e.movementY*.002*speed));}});
function renderPinKeyboard(){let rows=[];for(let i=0;i<MAP_KEYBOARD.length;i+=8){rows.push(MAP_KEYBOARD.slice(i,i+8).map((key,j)=>i+j===pinKeyIndex?'['+key+']':' '+key+' ').join(''));}$('pin-keys').textContent=rows.join('\n');}
function openPinEditor(){if(game.mode!=='map')return;const selected=closestPin(game.pins,mapCursor.x,mapCursor.z);pinSelected=selected?.id||null;pinEditing=true;pinKeyIndex=0;pinRepeat=0;$('pin-title').textContent=selected?'Change this place':'Name this place';$('pin-name').value=selected?.name||'';$('pin-error').textContent='';$('pin-delete').classList.toggle('hidden',!selected);$('pin-editor').classList.remove('hidden');renderPinKeyboard();if(!game.connected)$('pin-name').focus?.();}
function closePinEditor(){pinEditing=false;pinSelected=null;$('pin-editor').classList.add('hidden');$('pin-name').blur?.();}
function commitPin(){if(!pinEditing)return;const result=savePin(game.pins,mapCursor,$('pin-name').value||'',pinSelected);if(result.error){$('pin-error').textContent=result.error;return;}const saved=saveProgress(game,previewMode);$('pin-status').textContent=saved?'Pin saved: '+result.pin.name:previewMode?'Pin added for this preview only':'Pin added, but it could not be saved';closePinEditor();drawMap();}
function removeSelectedPin(){if(!pinEditing||!pinSelected)return;if(deletePin(game.pins,pinSelected)){const saved=saveProgress(game,previewMode);$('pin-status').textContent=saved?'Pin deleted':previewMode?'Pin removed for this preview only':'Pin deleted, but the change could not be saved';}closePinEditor();drawMap();}
function updatePinEditor(p,a,dt){pinRepeat=Math.max(0,pinRepeat-dt);let dx=(btnEdge(p,15)||edges.has('ArrowRight')?1:0)-(btnEdge(p,14)||edges.has('ArrowLeft')?1:0),dy=(btnEdge(p,13)||edges.has('ArrowDown')?1:0)-(btnEdge(p,12)||edges.has('ArrowUp')?1:0);if(!dx&&!dy&&pinRepeat<=0){if(Math.abs(a[0]||0)>.65)dx=Math.sign(a[0]);else if(Math.abs(a[1]||0)>.65)dy=Math.sign(a[1]);if(dx||dy)pinRepeat=.22;}
 if(dx||dy){pinKeyIndex=(pinKeyIndex+dx+dy*8+MAP_KEYBOARD.length*2)%MAP_KEYBOARD.length;renderPinKeyboard();}
 if(btnEdge(p,0)){const value=$('pin-name').value||'',letter=MAP_KEYBOARD[pinKeyIndex]==='SPACE'?' ':MAP_KEYBOARD[pinKeyIndex];if(Array.from(value).length<MAX_PIN_NAME)$('pin-name').value=value+letter;}
 if(btnEdge(p,2))$('pin-name').value=Array.from($('pin-name').value||'').slice(0,-1).join('');
 if(btnEdge(p,4))removeSelectedPin();else if(btnEdge(p,3))commitPin();else if(btnEdge(p,1)||edges.has('Escape'))closePinEditor();
}
$('pin-save').addEventListener('click',commitPin);$('pin-delete').addEventListener('click',removeSelectedPin);$('pin-cancel').addEventListener('click',closePinEditor);
$('full-map').addEventListener('click',event=>{if(game.mode!=='map'||pinEditing)return;const c=$('full-map'),point=clientToMap(event.clientX,event.clientY,c.getBoundingClientRect(),1000,720);if(!point)return;mapCursor.x=point.x;mapCursor.z=point.z;openPinEditor();drawMap();});
if(wantedLocation)$('full-map').addEventListener('mousemove',event=>{if(game.mode!=='map'||pinEditing)return;const point=clientToMap(event.clientX,event.clientY,$('full-map').getBoundingClientRect(),1000,720);if(point){mapPoint=point;showCoordinates();}});
function readPad(){try{const pads=navigator.getGamepads?.();return pads&&Array.from(pads).find(p=>p&&p.connected)||null;}catch{return null;}}
function deadzone(v){return Math.abs(v||0)<.18?0:Math.sign(v)*(Math.abs(v)-.18)/.82;}
function turnEyes(a,dt){const speed=settings.look/100;game.yaw+=deadzone(a[2])*2.3*speed*dt;game.pitch=Math.max(-1.03,Math.min(1.03,game.pitch-deadzone(a[3])*1.65*speed*dt));}
function btnEdge(p,i){return !!p?.buttons?.[i]?.pressed&&!prevButtons[i];}
function startAttack(kind){const spec=ATTACKS[kind];if(game.grab||game.climb||game.survival.healing>0||game.survival.stamina<spec.cost||!beginSwing(game.combat,kind))return;game.survival.stamina-=spec.cost;sounds.event('swing');}
function announceMissions(){const completed=syncMissions(game);if(completed.length)message('Crossed out in the journal: '+completed.map(m=>calmTitle(m.title)).join(', '),4);return completed.length>0;}
function useSupply(id){if(useItem(game.survival,id)){message(id==='medkit'?'Hold still':id==='water'?'You drink':'You eat',2);sounds.event('pickup');if(id!=='medkit')saveProgress(game,previewMode);}else message(id==='medkit'?'No first aid needed, or none left':'Not now',1.4);}
function availableObjects(){return game.objects.filter(o=>o.kind==='passage'||o.kind==='bed'?!o.inside||game.inBunker:o.kind!=='npc'||(visibleNpc(o,game.story)&&!game.victims.includes(o.id)&&!o.predatorId));}
let currentStoryNpc=null;
function storyChoices(npc){return npc.bond?bondView(game,npc.id).choices:canChooseStory(game.story,npc.id)?npc.choices:null;}
// Consequences of a two-faced character's choice, or of answering a knock.
function applyEffects(e={}){
 for(const [item,count] of Object.entries(e.give||{}))for(let i=0;i<count;i++)addItem(game.survival,item);
 if(e.heal){game.survival.health=100;game.survival.stamina=100;}
 if(e.hours)game.weather.hour=(game.weather.hour+e.hours)%24;
 if(e.bell)game.bonds.bell=true;
 if(e.watched)raiseWatched(game.bonds,e.watched);
 if(e.follow)startFollowing(game.watcher,e.follow);
 if(e.calm){encounterDirector.active=null;encounterDirector.remaining=Math.max(encounterDirector.remaining,e.calm);}
 if(e.ambush)encounterDirector.remaining=Math.min(encounterDirector.remaining,14);
 if(e.sound)sounds.event(e.sound);
 if(e.flag)recordMissionFlag(game,e.flag);
}
function selectBond(index){const npc=currentStoryNpc,before=nodeFor(game,npc.id),choice=chooseBond(game,npc.id,index);if(!choice)return;applyEffects(choice.effects);$('inspect-text').textContent=choice.text;settled=true;goesOn=moreToSay(game,npc.id,before);showQuestions();announceMissions();saveProgress(game,previewMode);}
function answerShelterKnock(){const scene=answerKnock(game.knock);if(!scene)return false;currentStoryNpc=null;ui.voice(true);applyEffects(scene.effects);$('inspect-title').textContent=scene.title;$('inspect-text').textContent=scene.text;$('story-choices').classList.add('hidden');announceMissions();saveProgress(game,previewMode);setMode('inspect');return true;}
function openStory(npc){currentStoryNpc=npc;ui.voice(true);$('inspect-title').textContent=npc.title;$('inspect-text').textContent=npc.bond?bondView(game,npc.id).text:storyText(game.story,npc);settled=goesOn=false;setMode('inspect');showQuestions();}
// A decision, if one is open, stays on offer while Filip asks about other things.
// After it is made, `goesOn` offers the next one, so that nobody falls silent in the middle of a story.
let settled=false,goesOn=false,questions=[],questionIndex=-1;
const QUESTION_ROWS=['story-choice-a','story-choice-b','story-topic-0','story-topic-1','story-topic-2','story-topic-3'];
// After an answer the marker waits on the next question, never on the decision.
function showQuestions(asked=false){
 const npc=currentStoryNpc,choices=settled?goesOn?[{label:'Stay and listen',pick:()=>openStory(npc)}]:null:storyChoices(npc),topics=specialTopics(npc.id,talkTopics(game,npc.id));
 questions=[...(choices||[]).map((c,i)=>({row:QUESTION_ROWS[i],label:c.label,pick:c.pick||(()=>selectStory(i))})),...topics.map((t,i)=>({row:QUESTION_ROWS[i+2],label:t.label,pick:()=>askAbout(t.id)}))];
 for(const row of QUESTION_ROWS)$(row).classList.toggle('hidden',!questions.some(q=>q.row===row));
 questions.forEach((q,i)=>{$(q.row+'-text').textContent=q.label;if(q.row.startsWith('story-topic'))$(q.row+'-key').textContent=String(i+1);});
 $('story-choices').classList.toggle('hidden',!questions.length);$('story-choices').classList.toggle('asking',!choices);$('inspect-text').scrollTop=0;questionIndex=-1;document.activeElement?.blur?.();if(game.connected&&questions.length)markQuestion(asked?Math.max(0,questions.findIndex(q=>q.row.startsWith('story-topic'))):0);
}
// The low doors: where to come out, in place of what to ask. Longer lists turn over.
const PASSAGE={id:'passage'},WAYS_SHOWN=5;
function openPassage(o){
 if(nearestThreat<60){message('Not while it can see where you go',2.5);return;}
 currentStoryNpc=PASSAGE;ui.voice(true);recordMissionFlag(game,o.id);$('inspect-title').textContent=o.title;
 $('inspect-text').textContent=o.inside?'There is a door in the back wall, no higher than your chest. The handle has been polished by a great many hands.\n\nBehind it, steps go down. The air smells of salt.':'A cellar door. It is very clean. On the inside, at the height of a man sitting on the floor, somebody has scratched nineteen short lines, and under them: THEY ARE BEING SO KIND.\n\nBehind it, steps go down. The air smells of salt.';
 setMode('inspect');showWays(o,0);saveProgress(game,previewMode);}
function showWays(o,from){
 const all=waysFrom(game.missions.flags,o.id),shown=all.slice(from,from+WAYS_SHOWN);questions=shown.map((w,i)=>({row:QUESTION_ROWS[i],label:w.label,pick:()=>walkBelow(w.way)}));
 if(all.length>WAYS_SHOWN)questions.push({row:QUESTION_ROWS[questions.length],label:'Feel along the wall for another door',pick:()=>showWays(o,from+WAYS_SHOWN<all.length?from+WAYS_SHOWN:0)});
 for(const row of QUESTION_ROWS)$(row).classList.toggle('hidden',!questions.some(q=>q.row===row));
 questions.forEach((q,i)=>{$(q.row+'-text').textContent=q.label;if(q.row.startsWith('story-topic'))$(q.row+'-key').textContent=String(i+1);});
 $('story-choices').classList.toggle('hidden',!questions.length);$('story-choices').classList.toggle('asking',false);questionIndex=-1;document.activeElement?.blur?.();if(game.connected&&questions.length)markQuestion(0);
}
function walkBelow(way){
 const line=passageLine(game.missions.flags),out=wayOut(way);if(line.flag)recordMissionFlag(game,line.flag);recordMissionFlag(game,way.id);
 Object.assign(game,{x:out.x,z:out.z,y:groundHeightAt(out.x,out.z)+1.75,vy:0,grounded:true,yaw:Math.PI,pitch:0,noise:null});game.weather.hour=(game.weather.hour+.6)%24;trail.length=0;game.watcher.figure=null;
 encounterDirector.remaining=Math.max(encounterDirector.remaining,40);currentStoryNpc=null;ui.cards([line.text],{hold:5,delay:.8});sounds.event('hatch');setMode('playing');saveProgress(game,previewMode);}
function markQuestion(index){if(!questions.length)return;questionIndex=(index+questions.length)%questions.length;$(questions[questionIndex].row).focus?.({preventScroll:false});}
// What Filip can say to somebody whom he has caught lying, and to whoever wants to know whom he believes.
const shownTo={};
function specialTopics(who,topics){const first=mayDecide(game)&&(who==='luka'||who==='ana'&&game.victims.includes('luka'))?{id:'tell',label:who==='ana'?TOLD.replace('him','her'):TOLD}:doubts(game,who,shownTo).length?{id:'doubt',label:DOUBT}:null;
 if(!first)return topics;const list=[first,...topics];while(list.length>4)list.splice(list.length-2,1);return list;}
function showProof(npc){const held=doubts(game,npc.id,shownTo).slice(0,5);$('inspect-text').textContent='“No?” says '+calmTitle(npc.title)+'.\n\nWhat do you put in front of '+(['nino','tamar'].includes(npc.id)?'her?':'him?');
 showChoices(held.map(e=>({label:e.label,pick(){const answer=confront(game,npc.id,e.id,shownTo);$('inspect-text').textContent=answer.text;if(answer.flag){recordMissionFlag(game,answer.flag);sounds.event('low');}settled=true;goesOn=false;showQuestions(true);announceMissions();saveProgress(game,previewMode);}})));}
const byAna=text=>text.replace('He has stopped winding the tape.','She has let the lamp go out.').replace('He waits.','She waits.').replaceAll('Luka','Ana');
function showTrust(npc){const ana=npc.id==='ana',say=t=>ana?byAna(t):t;$('inspect-title').textContent=DECIDE.title;$('inspect-text').textContent=say(DECIDE.text);
 showChoices(trustChoices(game).map(t=>({label:t.label,pick(){$('inspect-title').textContent=npc.title;$('inspect-text').textContent=say(t.text);recordMissionFlag(game,'trust_'+t.who);recordMissionFlag(game,'trusted');settled=true;showQuestions(true);announceMissions();saveProgress(game,previewMode);}})));}
function askAbout(id){if(id==='doubt'){showProof(currentStoryNpc);return;}if(id==='tell'){showTrust(currentStoryNpc);return;}const answer=askTopic(game,currentStoryNpc.id,id);if(!answer)return;$('inspect-text').textContent=answer.text;if(answer.flag)recordMissionFlag(game,answer.flag);
 if(answer.pin&&!game.pins.some(p=>p.name===answer.pin.name)&&savePin(game.pins,answer.pin,answer.pin.name).pin)$('inspect-text').textContent+='\n\n(Marked on your map.)';
 showQuestions(true);announceMissions();saveProgress(game,previewMode);}
function questionInput(p,step){
 if(!currentStoryNpc)return false;
 if(step){markQuestion(questionIndex<0?(step>0?0:-1):questionIndex+step);return true;}
 const digit=questions.findIndex((_,i)=>edges.has('Digit'+(i+1))||edges.has('Numpad'+(i+1))),pick=digit>=0?digit:btnEdge(p,0)?Math.max(0,questionIndex):btnEdge(p,2)&&questions[1]?.row==='story-choice-b'?1:-1;
 if(!questions[pick])return false;questions[pick].pick();return true;
}
function selectStory(index){if(settled)return;if(currentStoryNpc?.bond){selectBond(index);return;}if(!currentStoryNpc||!canChooseStory(game.story,currentStoryNpc.id))return;const npc=currentStoryNpc,choice=chooseStory(game.story,npc.id,npc.choices[index]?.id);if(!choice)return;if(choice.reward)addItem(game.survival,choice.reward);$('inspect-text').textContent=storyText(game.story,npc);settled=true;if(!choice.transform)showQuestions();if(choice.transform){const enemy=createEnemy({id:'impostor_'+npc.id,x:npc.x,z:npc.z});enemy.state='transforming';enemy.timer=4;enemy.transformDuration=4;enemy.transformRole=npc.role;enemy.transformNpcId=npc.id;enemy.heading=Math.atan2(game.x-npc.x,game.z-npc.z);enemy.vanishCooldown=8;game.monsters.push(enemy);if(!encounterDirector.active)encounterDirector.active={age:0,horn:Math.random()<.1};setMode('playing');sounds.event('transform');}if(game.story.elene==='help'||game.story.elene==='safe')recordMissionFlag(game,'elene_found');if(game.story.elene==='safe')recordMissionFlag(game,'nino_reunited');announceMissions();saveProgress(game,previewMode);}
for(const row of QUESTION_ROWS)$(row).addEventListener('click',()=>questions.find(q=>q.row===row)?.pick());
// Boot prints lead from the plane door to the camp, where a lamp is kept burning.
const CAMP_LAMP={x:550,z:725,name:'Lamp'};
function interact(){
 if(game.inBunker&&answerShelterKnock())return;
 if(answerStage())return;
 if(game.shot)return;
 if(lookAtFace())return;
 if(raiseCamera())return;
 if(canKnock(doors,game)){knockBack(doors);sounds.event('knock',{volume:.8});return;}
 const o=nearestInteractable(availableObjects(),game.x,game.z);
 if(!o){message('There is nothing here',1);return;}
 if(o.kind==='npc'){openStory(o);return;}
 if(o.kind==='passage'){openPassage(o);return;}
 if(o.kind==='hideout'){hide(o);return;}
 if(o.kind==='bed'){openBed();return;}
 if(o.kind==='left'){openLeft();return;}
 if(o.kind==='supper'){sitDown();return;}
 if(o.kind==='dinner'){goInside();return;}
 if(o.id==='phone'){o.collected=true;saveProgress(game,previewMode);sounds.event('pickup');openThePhone('playing');return;}
 if(o.kind==='item'){if(addItem(game.survival,o.item)){o.collected=true;if(o.id==='map')queueMissionScene(game.missions,'station_map');if(o.id==='rope')queueMissionScene(game.missions,'station_gear');message(calmTitle(o.title),2);announceMissions();saveProgress(game,previewMode);sounds.event('pickup');}return;}
 if(o.kind==='trace'){currentStoryNpc=null;ui.voice(false);$('story-choices').classList.add('hidden');let reward='';if(o.id==='abandoned_bag'){const loot=game.objects.find(item=>item.id==='bag_supplies');if(loot&&!loot.collected){addItem(game.survival,'medkit');addItem(game.survival,'energy');loot.collected=true;reward='\n\nFOUND: +1 FIRST-AID KIT, +1 ENERGY BAR.';}else reward='\n\nThe supplies have already been collected.';} $('inspect-title').textContent=o.title;$('inspect-text').textContent=o.text+reward;if(['abandoned_bag','camera','tower_note'].includes(o.id)&&!game.clues.includes(o.id))game.clues.push(o.id);if(o.id==='plane_door'||o.id.startsWith('memory')||FIND_IDS.includes(o.id)||YEAR_IDS.includes(o.id))recordMissionFlag(game,o.id);if(o.winter)recordMissionFlag(game,'winter');if(o.id==='plane_door'&&!game.pins.some(p=>p.name===CAMP_LAMP.name))savePin(game.pins,CAMP_LAMP,CAMP_LAMP.name);if(o.requires==='camera'&&recordMissionFlag(game,o.id)){raiseWatched(game.bonds,1);startFollowing(game.watcher,30);}if(o.id==='rave_deck'){recordMissionFlag(game,'rave');sounds.event('rave_echo');}const sceneForTrace={abandoned_bag:'bag',camera:'camera',tower_note:'tower_log',memory:'memory'}[o.id];if(sceneForTrace)queueMissionScene(game.missions,sceneForTrace);announceMissions();saveProgress(game,previewMode);setMode('inspect');sounds.event('pickup');if(o.id==='winter_sledge')offerSled();return;}
 if(o.kind==='checkpoint'){game.checkpoint={x:o.x,z:o.z};message('If something happens, you will wake up here',3);announceMissions();const saved=saveProgress(game,previewMode);if(!saved&&!previewMode)message('Checkpoint set, but progress could not be saved',3);sounds.event('pickup');return;}
 if(o.kind==='mission'&&o.id==='tower_radio'){if(!game.clues.includes('tower_note')){message('There should be a tower log here. Read it first',3);return;}if(recordMissionFlag(game,'radio')){queueMissionScene(game.missions,'tower_radio');message('Static. A recording mentions the horn',3);sounds.event('radio');announceMissions();saveProgress(game,previewMode);}else message('Only static now',2);return;}
 if(o.kind==='climb'){
  if(o.requiresGear&&!game.survival.climbingGear){message('You need climbing equipment for this',2);return;}
  if(game.survival.stamina<16){message('You are too tired',2);return;}
  game.survival.stamina-=16;game.climb={id:o.id,from:{x:game.x,z:game.z,y:game.y},to:getClimbDestination(o,game.x,game.z),elapsed:0,duration:2.4/healthSpeed(game.survival)};message('Keep going up',3);return;
 }
}
function tryRockClimb(){const ledge=game.grounded?findRockLedge({x:game.x,z:game.z,feetY:game.y-1.75,yaw:game.yaw,terrain:groundHeightAt,collision:rockCollision}):null;if(!ledge)return false;if(game.survival.stamina<12){message('You are too tired',2);return true;}game.survival.stamina-=12;game.grounded=false;game.vy=0;game.playerHeading=game.yaw;game.climb={type:'rock',from:{x:game.x,z:game.z,y:game.y},to:{x:ledge.x,z:ledge.z,y:ledge.height+1.75},elapsed:0,targetElapsed:0,expectedSide:0,lastStickSide:0,duration:(1.4+ledge.rise*.35)/healthSpeed(game.survival)};message('Keep going up, one hand and then the other',3);return true;}
// Standing in a wardrobe. What can be heard from it, and what looks for it, is in hiding.js.
const hiding=game.hiding=createHiding();
function hide(o){
 if(game.survival.healing>0)return;const line=enterHideout(hiding,game,o,seesPlayer,game.missions.flags.includes('wardrobe_shared'));
 Object.assign(game,{x:o.inX,z:o.inZ,y:groundHeightAt(o.inX,o.inZ)+1.75,vy:0,grounded:true,yaw:lookOut(o),pitch:0,moving:false,sprinting:false,crouched:false,hidden:true});sounds.event('door_soft');message(line,4);if(hiding.guest){recordMissionFlag(game,'wardrobe_shared');sounds.event('breath_near',{pan:.7});}}
function comeOut(){const o=hiding.spot;if(!o)return;if(hiding.guest)message(GUEST.out,5);leaveHideout(hiding,game);Object.assign(game,{x:o.x,z:o.z,y:groundHeightAt(o.x,o.z)+1.75,vy:0,grounded:true,hidden:false});sounds.event('door_soft');}
const searcher=()=>game.monsters.reduce((near,m)=>['search','chase'].includes(m.state)?Math.min(near,Math.hypot(m.x-game.x,m.z-game.z)):near,Infinity);
let heartIn=0;
function stayHidden(p,b,a,dt){
 const o=hiding.spot,home=lookOut(o);game.yaw+=deadzone(a[2])*1.4*dt;game.pitch-=deadzone(a[3])*1.1*dt;
 const turn=Math.atan2(Math.sin(game.yaw-home),Math.cos(game.yaw-home));game.yaw=home+Math.max(-.62,Math.min(.62,turn));game.pitch=Math.max(-.30,Math.min(.22,game.pitch));
 Object.assign(game,{hidden:true,moving:false,sprinting:false,crouched:false,x:o.inX,z:o.inZ,y:groundHeightAt(o.inX,o.inZ)+1.75,vy:0,grounded:true});
 if(btnEdge(p,5)||btnEdge(p,1)||edges.has('KeyE')){comeOut();return;}
 if(btnEdge(p,7)||edges.has('KeyR')){cycleLight(game.survival);message(['Light off','Flashlight','Night vision'][game.survival.lightMode],1.5);}
 const hold=keys.has('ControlLeft')||keys.has('ControlRight')||!!b[6]?.pressed||(b[6]?.value||0)>.35,what=advanceBreath(hiding,dt,hold);
 if(what==='guest'){if(searcher()>40)message(GUEST.calm,5);else hiding.guest.said=false,hiding.age=0;}
 if(what==='coats'&&searcher()>40)message(LONG_LINE,5);
 if(what==='gasp'){sounds.event('gasp');for(const m of game.monsters)if(m.state==='search'&&Math.hypot(m.x-game.x,m.z-game.z)<9)m.suspicion=Math.min(1,(m.suspicion||0)+.35);}
 const near=searcher();heartIn-=dt;if(near<NEAR&&heartIn<=0){heartIn=hiding.holding?.95:.72;sounds.event('heart',{volume:Math.min(1.2,5/near)});}
}
function throwStone(){if(game.survival.inventory.stones<=0){message('No stones left',1.5);return;}game.survival.inventory.stones--;game.noise={id:++noiseId,x:clampWorld(game.x+Math.sin(game.yaw)*22),z:clampWorld(game.z-Math.cos(game.yaw)*22),fromX:game.x,fromZ:game.z,fromY:game.y-.35,flight:.65,remaining:6};saveProgress(game,previewMode);}
function damagePlayer(amount){if(hiding.spot)comeOut();if(game.climb){game.climb=null;game.y=groundHeightAt(game.x,game.z)+1.75;}game.grab=null;sounds.event('hurt');if(damage(game.survival,amount)&&cowTakesPlace(game)){game.survival.health=30;if(!game.victims.includes('cow'))game.victims.push('cow');for(const m of game.monsters)if(m.state!=='dead'){m.state='retreat';m.timer=25;m.leapHeight=0;m.targetX=clampWorld(m.x+(m.x-game.x||1)*20);m.targetZ=clampWorld(m.z+(m.z-game.z||1)*20);}encounterDirector.active=null;encounterDirector.remaining=Math.max(encounterDirector.remaining,180);sounds.event('bell');message('It lets go. Far away, a cow bell stops.',5);}else if(game.survival.health<=0&&catches(help,game)){game.survival.health=100;game.survival.stamina=100;game.weather.hour=(game.weather.hour+6)%24;sendThemOff(25);encounterDirector.active=null;encounterDirector.remaining=Math.max(encounterDirector.remaining,150);raiseWatched(game.bonds,1);ui.cards(['“Drink,” says Tamar.','You slept so well. She has mended your jacket.'],{hold:4,delay:.3});}else if(game.survival.health<=0){game.x=game.checkpoint.x;game.z=game.checkpoint.z;game.y=groundHeightAt(game.x,game.z)+1.75;game.vy=0;game.survival.health=75;game.survival.stamina=75;for(const m of game.monsters)resetEnemy(m);sounds.event('bite');trail.length=0;ui.cards([wakingLine(deaths++)],{hold:4.2,delay:1.1});}else message('You are hurt. Find somewhere safe',2);saveProgress(game,previewMode);}
const throughBuilding=(a,b)=>firstSolidHit(a,b)<1;
const solidNpcs=()=>game.objects.filter(n=>n.kind==='npc'&&visibleNpc(n,game.story)&&!game.victims.includes(n.id));
function seesPlayer(m,range=Math.hypot(m.x-game.x,m.z-game.z)){
 return range<150&&hasClearSight({x:m.x,z:m.z,y:walkableHeight(m.x,m.z)+2.3+(m.leapHeight||0)},{x:game.x,z:game.z,y:game.y-(game.crouched?.8:.1)},{terrain:groundHeightAt,rock:(x,z)=>rockSurfaceAt(x,z,rockCollision),trees:collisionTrees,covers:game.objects,blocked:throughBuilding});
}
function applyInput(dt){const opening=readPad();if(ui.veiled&&opening?.buttons.some((_,i)=>btnEdge(opening,i)))ui.lift();
 const climbBeforeInput=game.climb,p=readPad(),a=p?.axes||[],b=p?.buttons||[],lostPad=game.connected&&!p;game.connected=!!p;if(p)padId=p.id||'';ui.prompts(promptsNow(),padShown());if(lostPad)pauseWithoutPad();if(game.mode!=='start'){page.hold();if(b.some((_,i)=>btnEdge(p,i)))sounds.init();}const pauseTap=['playing','intro','ending','house'].includes(game.mode)?stickPause(p,dt):(stickPress=-1,false);ui.notice(consoleHint({onConsole,connected:!!p,focused}));$('input-status').textContent=p?'Controller connected':onConsole?'Waiting for the controller':'Keyboard and mouse';
 showLoading();const menuStep=(btnEdge(p,13)||edges.has('ArrowDown')?1:0)-(btnEdge(p,12)||edges.has('ArrowUp')?1:0);if(game.mode==='start'&&menuStep)ui.menuInput(menuStep);if(game.mode==='start'&&!previewMode&&btnEdge(p,3)&&readSave(game.objects))startFresh();const pressed=game.mode==='start'&&btnEdge(p,0),picked=pressed?ui.menuInput(0,true):null,wasStart=game.mode==='start';if(pressed){if(picked==='new-game')startFresh();else if(picked==='replay-intro')startIntro();else if(picked==='watch-trailer')openTrailer();else if(picked==='start-settings')openSettings('start');else startGame();}const started=wasStart&&game.mode!=='start';const initial=game.mode;
 if(initial==='journal'){if(btnEdge(p,1)||btnEdge(p,3)||edges.has('Escape')||edges.has('KeyJ'))closeJournal();else{const turn=(btnEdge(p,15)||btnEdge(p,5)||edges.has('ArrowRight')||edges.has('KeyD')?1:0)-(btnEdge(p,14)||btnEdge(p,4)||edges.has('ArrowLeft')||edges.has('KeyA')?1:0);if(turn)ui.turnPage(turn);}}
 else if(initial==='phone')updatePhone(p,dt);
 else if(initial==='settings')updateSettings(p,menuStep);
 else if(initial==='trailer')updateTrailer(p,wasStart);
 else if(initial==='inspect'){if(questionInput(p,menuStep)){}else if(btnEdge(p,1)||btnEdge(p,5)||edges.has('Escape')||edges.has('KeyE'))setMode('playing');}
 else if(initial==='map'){
  if(pinEditing)updatePinEditor(p,a,dt);
  else if(btnEdge(p,3)||edges.has('KeyJ'))openJournal('map');
  else if(btnEdge(p,1)||btnEdge(p,8)||btnEdge(p,12)||edges.has('KeyM')||edges.has('Tab')||edges.has('Escape'))setMode('playing');
  else{const mx=deadzone(a[0])+(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0),mz=deadzone(a[1])+(keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0);mapCursor.x=Math.max(-HALF,Math.min(HALF,mapCursor.x+mx*650*dt));mapCursor.z=Math.max(-HALF,Math.min(HALF,mapCursor.z+mz*650*dt));if(btnEdge(p,0)||edges.has('Enter'))openPinEditor();}
 }
 else if(initial==='pause'){if(btnEdge(p,3))setReducedFlashes(!reduceFlashes);else if(btnEdge(p,1)||btnEdge(p,9)||btnEdge(p,11)||edges.has('Escape'))setMode('playing');else{const choice=ui.menuInput(menuStep,btnEdge(p,0));if(choice==='pause-journal')openJournal('pause');else if(choice==='pause-map')setMode('map');else if(choice==='pause-phone')openThePhone('pause');else if(choice==='skip-intro')skipLessons();else if(choice==='pause-settings')openSettings('pause');else if(choice||btnEdge(p,0))setMode('playing');}}
 else if(initial==='intro'){if(btnEdge(p,9)||pauseTap||edges.has('Escape'))setMode('pause');else updateIntro(p,a,b,dt);}
 else if(initial==='ending'){if(btnEdge(p,9)||pauseTap||edges.has('Escape'))setMode('pause');else updateEnding(p,a,b,dt);}
 else if(initial==='house'){if(btnEdge(p,9)||pauseTap||edges.has('Escape'))setMode('pause');else updateHouse(p,a,b,dt);}
 else if(initial==='playing'){
  if(edges.has('KeyJ'))openJournal('playing');
  else if(edges.has('KeyP')&&!game.grab&&hasPhone())openThePhone('playing');
  else if(btnEdge(p,8)||btnEdge(p,12)||edges.has('KeyM')||edges.has('Tab'))setMode('map');
  else if(btnEdge(p,9)||(pauseTap&&!game.grab)||edges.has('Escape'))setMode('pause');
  else {
   if(btnEdge(p,3)||edges.has('KeyC')){game.camera=game.camera==='first'?'third':'first';message(game.camera==='first'?'First person':'Third person',1.4);}
   if(hiding.spot||sled.active){if(sled.active)steerSled(p,b,a,dt);else stayHidden(p,b,a,dt);attackHeld=false;chargePending=false;suppressAttackUntilRelease=true;for(let i=0;i<20;i++)prevButtons[i]=!!b[i]?.pressed;edges.clear();return;}
   const held=keys.has('KeyF')||!!b[2]?.pressed||!!b[1]?.pressed;
   if(suppressAttackUntilRelease){if(!held)suppressAttackUntilRelease=false;attackHeld=false;chargePending=false;}
   else if(game.grab){if(btnEdge(p,2)||btnEdge(p,1)||edges.has('KeyF'))game.grab.presses++;chargePending=false;}
   else {if(held&&!attackHeld){chargePending=true;charge=0;}if(held&&chargePending){charge+=dt;if(charge>=.55){startAttack('heavy');chargePending=false;}}if(!held&&attackHeld&&chargePending){startAttack('light');chargePending=false;}}
   attackHeld=held;
   if(!game.grab&&!game.climb){
    if(btnEdge(p,5)||edges.has('KeyE'))interact();
    if(btnEdge(p,4)||edges.has('KeyQ'))throwStone();
    if(btnEdge(p,7)||edges.has('KeyR')){cycleLight(game.survival);message(['Light off','Flashlight','Night vision'][game.survival.lightMode],1.5);}
    if(btnEdge(p,13)||edges.has('KeyH'))useSupply('medkit');
    if(btnEdge(p,14)||edges.has('KeyZ'))useSupply('energy');
    if(btnEdge(p,15)||edges.has('KeyV'))useSupply('water');
   }
   if(game.mode==='playing'){
    turnEyes(a,dt);
    let side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+deadzone(a[0]);
    let forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-deadzone(a[1]);
    let mag=Math.hypot(side,forward);if(mag>1){side/=mag;forward/=mag;mag=1;}
    game.crouched=keys.has('ControlLeft')||keys.has('ControlRight')||!!b[6]?.pressed||(b[6]?.value||0)>.35;
    const cover=nearbyCover(game.objects,game.x,game.z);
    game.hidden=!!(game.crouched&&cover&&game.monsters.every(m=>{if(m.state==='mimic')return true;const range=Math.hypot(m.x-game.x,m.z-game.z);return range>=80||(range>8&&!seesPlayer(m,range));}));
    let consumedJump=false;if(!game.climb&&!game.grab&&game.grounded&&game.crouched&&((btnEdge(p,0)&&!started)||edges.has('Space')))consumedJump=tryRockClimb();
    if(game.climb){const c=game.climb;if(c.type==='rock'){const stick=Math.abs(a[0]||0)>.48?Math.sign(a[0]):0,edgeSide=edges.has('KeyA')||edges.has('ArrowLeft')?-1:edges.has('KeyD')||edges.has('ArrowRight')?1:stick&&stick!==c.lastStickSide?stick:0;c.lastStickSide=stick;if(forward>.18&&edgeSide&&!applyClimbGrip(c,game.survival,edgeSide)&&game.survival.stamina<4)message('Your hands are slipping. Rest',1.3);}else c.advancing=forward>.18;
     const cancel=c===climbBeforeInput&&(c.type==='rock'?(btnEdge(p,1)||edges.has('Space')):(btnEdge(p,5)||edges.has('KeyE')));if(cancel){const start=c.from;game.x=start.x;game.z=start.z;game.y=start.y;game.vy=0;game.grounded=true;game.climb=null;consumedJump=true;suppressAttackUntilRelease=true;message('You climb back down',1.5);}}
    const blocked=!!game.shot||!!game.grab||!!game.climb||game.survival.healing>0;game.scrambling=false;
    game.moving=mag>.05&&!blocked;game.sprinting=game.moving&&!game.crouched&&(keys.has('ShiftLeft')||keys.has('ShiftRight')||!!b[10]?.pressed);
    if(!blocked){let speed=game.sprinting?RUN_SPEED*runFactor(game.survival):(game.crouched?CROUCH_SPEED:WALK_SPEED)*healthSpeed(game.survival);
     const fx=Math.sin(game.yaw)*forward+Math.cos(game.yaw)*side,fz=-Math.cos(game.yaw)*forward+Math.sin(game.yaw)*side;
     const gradX=(groundHeightAt(game.x+.4,game.z)-groundHeightAt(game.x-.4,game.z))/.8,gradZ=(groundHeightAt(game.x,game.z+.4)-groundHeightAt(game.x,game.z-.4))/.8;
     const slopeFactor=game.grounded&&isScrambleRoute(game.x,game.z)?steepTrailSpeedFactor(gradX,gradZ,fx,fz):1;
     game.scrambling=slopeFactor<1;if(game.scrambling){if(game.sprinting)speed=WALK_SPEED*healthSpeed(game.survival);speed*=slopeFactor;game.sprinting=false;}
     // A body needs a moment to get going.
     speed=game.pace=game.moving?Math.min(speed,Math.max(4,game.pace||0)+dt*75):0;
     const dx=fx*speed*dt,dz=fz*speed*dt;
     // Scripted relocation or a checkpoint may put the player below terrain.
     const terrainHere=groundHeightAt(game.x,game.z);if(game.y-1.75<terrainHere-.6){game.y=terrainHere+1.75;game.vy=0;game.grounded=true;}
     const oldX=game.x,oldZ=game.z,bunkerMove=resolveBunkerMotion(oldX,oldZ,dx,dz),landmarkMove=resolveLandmarkMotion(oldX,oldZ,bunkerMove.x-oldX,bunkerMove.z-oldZ),tree=resolveTreeMotion(oldX,oldZ,landmarkMove.x-oldX,landmarkMove.z-oldZ,collisionTrees),rockMove=resolveCoverMotion(oldX,oldZ,tree.x-oldX,tree.z-oldZ,game.objects),coverMove=resolveCircleMotion(oldX,oldZ,rockMove.x-oldX,rockMove.z-oldZ,bodiesNear(oldX,oldZ,solidNpcs(),game.monsters));
     const move=moveAcrossSurface({x:oldX,z:oldZ,feetY:game.y-1.75,grounded:game.grounded,dx:clampWorld(coverMove.x)-oldX,dz:clampWorld(coverMove.z)-oldZ,terrain:groundHeightAt,collision:rockCollision,canScramble:isScrambleRoute});
     game.x=move.x;game.z=move.z;if(move.stepped)game.y=move.feetY+1.75;
     const walked=Math.hypot(game.x-oldX,game.z-oldZ);game.distanceWalked+=walked;
     if(game.moving&&walked<.0001){game.moving=false;game.sprinting=false;}else if(game.moving)game.playerHeading=Math.atan2(game.x-oldX,-(game.z-oldZ));
     const ground=walkableHeight(game.x,game.z)+1.75;
     if(game.grounded&&game.y>ground+.12)game.grounded=false;
     if((btnEdge(p,0)&&!started||edges.has('Space'))&&game.grounded&&!consumedJump){game.vy=6.1;game.grounded=false;}
     game.vy-=16*dt;game.y+=game.vy*dt;
     // Only land on a surface approached from above; never teleport through a wall.
     if(game.y<=ground&&game.y-game.vy*dt>=ground-.35){game.y=ground;game.vy=0;game.grounded=true;}
    }
   }
  }
 }else {chargePending=false;attackHeld=false;}
 for(let i=0;i<20;i++)prevButtons[i]=!!b[i]?.pressed;edges.clear();
}
// --- Down the mountain on the child's sledge (src/sled.js) ---------------------
const sled=game.sled=createSled(),SLEDGE={id:'winter_sledge'},BANK=38;let sledView={cam:0,yaw:0,look:0,lean:0,spray:0};
const sledWay={height:groundHeightAt,random:Math.random,hit(x,z){const t=treesIn(collisionTrees,x-1,z-1,x+1,z+1).find(t=>Math.hypot(t.x-x,t.z-z)<.95);return t?{x:t.x,z:t.z,radius:.95}:null;}};
const offerSled=()=>{currentStoryNpc=SLEDGE;showChoices([{label:'Sit down on it',pick:rideSled},{label:'Leave it where it is',pick:()=>setMode('playing')}]);};
function rideSled(){
 showChoices([]);currentStoryNpc=null;setMode('playing');ui.hideHints();
 if(isHunted()||blackness.visit||game.grab||game.climb||game.survival.healing>0){message('Not now',2);return;}
 saveProgress(game,previewMode);atTheTop();
 // It snows on the way down. What it covers is covered at once: he is looking the other way.
 const w=game.weather;w.type='snow';w.index=WEATHER_SEQUENCE.indexOf('snow');w.remaining=Math.max(w.remaining,75);w.flash=0;w.flashAge=-1;
 encounterDirector.active=null;encounterDirector.fogRemaining=0;game.watcher.figure=null;}
function atTheTop(){beginSled(sled,sledWay);Object.assign(sledView,{cam:sled.heading+lookBack(sled),look:0,lean:0,spray:0});game.yaw=sledView.yaw=sledView.cam;game.pitch=0;seat();Object.assign(game.blackFog,{level:0,radius:BANK,wanted:BANK,source:null,remaining:0});}
/** He is where the sledge is. */
function seat(){Object.assign(game,{x:sled.x,z:sled.z,y:sled.y+1.75,vy:0,grounded:true,playerHeading:sled.heading,moving:false,sprinting:false,crouched:false,hidden:false});}
function leaveSled(){endSled(sled);sounds.setSled(0);releaseBlackFog(game.blackFog);trail.length=0;
 const h=sled.heading,side=[1.3,-1.3,2.2,-2.2].find(d=>!treeWithin(collisionTrees,sled.x+Math.cos(h)*d,sled.z+Math.sin(h)*d,1.55))??0;game.x=sled.x+Math.cos(h)*side;game.z=sled.z+Math.sin(h)*side;game.y=walkableHeight(game.x,game.z)+1.75;game.yaw=h;game.pitch=-.08;
 // Whoever was wandering down here keeps away for a while.
 for(const m of game.monsters)if(!['dead','mimic'].includes(m.state)&&Math.hypot(m.x-game.x,m.z-game.z)<130){const d=Math.hypot(m.x-game.x,m.z-game.z)||1;m.state='retreat';m.timer=25;m.leapHeight=0;m.targetX=clampWorld(m.x+(m.x-game.x)/d*110);m.targetZ=clampWorld(m.z+(m.z-game.z)/d*110);}
 encounterDirector.remaining=Math.max(encounterDirector.remaining,40);}
function steerSled(p,b,a,dt){
 if(ui.veiled)return;
 if(sled.phase==='look'&&(btnEdge(p,5)||edges.has('KeyE'))){leaveSled();return;}
 if(btnEdge(p,7)||edges.has('KeyR')){cycleLight(game.survival);message(['Light off','Flashlight','Night vision'][game.survival.lightMode],1.5);}
 const right=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+deadzone(a[0]),low=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-deadzone(a[1]),heels=keys.has('ControlLeft')||!!b[6]?.pressed||(b[6]?.value||0)>.35;
 for(const e of advanceSled(sled,{steer:right,lean:heels?-1:Math.abs(low)>.35?low:0,hop:btnEdge(p,0)||edges.has('Space')},sledWay,dt)){
  if(e.type==='push')sounds.event('sled_push');
  if(e.type==='hop')sounds.event('sled_hop');
  if(e.type==='land')sounds.event('sled_land',{volume:Math.min(1.5,.35+e.force/9)});
  const knock={volume:Math.min(1.3,.5+(e.force||0)/22)};if(e.type==='crash')sounds.event('sled_crash',knock);if(e.type==='graze')sounds.event('sled_graze',knock);if(e.type==='log')sounds.event('sled_log',knock);
  if(e.type==='crash'){sounds.event('hurt');bruise(4);}
  if(e.type==='steps')sounds.event('run_behind',{pan:Math.random()*1.4-.7,volume:.25+1.1*e.near});
  if(e.type==='breath')sounds.event('breath_near',{pan:Math.random()<.5?-.6:.6,volume:.4+.8*e.near});
  if(e.type==='caught')sounds.event('low');
  if(e.type==='taken'){sounds.setSled(0);sounds.event('breath_near',{pan:0,volume:1.3});ui.cards([e.text],{hold:4,delay:1.4});bruise(12);atTheTop();return;}
  if(e.type==='clear')releaseBlackFog(game.blackFog);
  if(e.type==='stopped'){leaveSled();message(e.first&&!game.missions.flags.includes('sled_down')?DOWN:AGAIN,6);recordMissionFlag(game,'sled_down');announceMissions();saveProgress(game,previewMode);return;}
 }
 seat();sounds.setSled(sled.phase==='look'?0:Math.min(1,sled.speed/24),sled.grounded);
 // The eyes go where the sledge goes; whoever looks aside is turned back slowly.
 const v=sledView,turned=Math.atan2(Math.sin(game.yaw-v.yaw),Math.cos(game.yaw-v.yaw)),want=sled.heading+lookBack(sled),k=1-Math.exp(-dt*(sled.phase==='look'?14:7));
 v.cam+=Math.atan2(Math.sin(want-v.cam),Math.cos(want-v.cam))*k;v.look=Math.max(-2.7,Math.min(2.7,(v.look+turned)*Math.exp(-dt*(Math.abs(deadzone(a[2]))>0?.2:1.5))));
 game.yaw=v.yaw=v.cam+v.look;game.pitch+=((sled.phase==='look'?.03:sled.pitch*.7-.10)-game.pitch)*(1-Math.exp(-dt*3));turnEyes(a,dt);v.lean+=(sled.turn*Math.min(1,sled.speed/14)-v.lean)*(1-Math.exp(-dt*6));
 sled.look=Math.atan2(Math.sin(game.yaw-sled.heading),Math.cos(game.yaw-sled.heading));
 if(sled.grounded&&sled.speed>4&&(v.spray-=dt)<0){v.spray=.06;kick(particles,sled.x,sled.y,sled.z,sled.heading,{snow:1,force:Math.min(2,.25+sled.speed*.03+Math.abs(sled.turn)*.7+sled.brake)});}
}
const bruise=amount=>{game.survival.health=Math.max(Math.min(game.survival.health,20),game.survival.health-amount);};
/** What the world does while he rides: the black fog follows the run, and everything else waits. */
function chaseSled(dt){
 const f=game.blackFog,near=fogNear(sled);if(sled.phase==='down'){advanceBlackFog(f,game,dt);nearestThreat=Infinity;return;}
 const at=runAt(sled.fog-BANK*1.05);f.x=at.x;f.z=at.z;f.radius=f.wanted=BANK;f.source=null;if(!ui.veiled)f.level=Math.min(1,f.level+dt/1.1);
 encounterDirector.remaining=Math.max(encounterDirector.remaining,45);game.watcher.figure=null;game.watcher.cooldown=Math.max(game.watcher.cooldown,20);}
const sledGap=()=>sled.active&&sled.phase==='ride'?Math.max(4,(sled.s-sled.fog)*2.2):Infinity;
function sledMatrix(s=sled){return multiply(model(s.x,s.active===false?groundHeightAt(s.x,s.z):s.y,s.z,-s.heading),multiply(rotateX(s.pitch),rotateZ(-s.roll)));}
/** The sledge under him, or where he left it until he has gone away. Then it is back on the ridge. */
function drawSled(near){const s=sled.active?sled:sled.parked&&{...sled.parked,active:false};if(!s||!near(s,90))return;crafted();draw(winterMeshes.sledge,sledMatrix(s));gl.uniform1f(loc.material,0);}
// --- Those who fell before (src/years.js), the houses (src/doors.js), the bed (src/bed.js) ---
const doors=game.doors=createDoors(),bed=game.bed=createBed();game.call=createCall();game.ending=ending;game.house=house;let hunts=0,looking=0;
/** Where a hand in the black fog would lead him: to the nearest thing he has not found. */
function nextClue(){const flags=game.missions.flags;return YEARS.filter(y=>!flags.includes(y.id)).sort((a,b)=>Math.hypot(a.x-game.x,a.z-game.z)-Math.hypot(b.x-game.x,b.z-game.z))[0]||null;}
const faceInReach=()=>looking>0||game.grab||game.climb||hiding.spot?null:game.monsters.find(m=>canLookAt(m,game))||null;
function lookAtFace(){const m=faceInReach();if(!m)return false;const next=nextFace(game);looking=LOOK_SECONDS;ui.say(next?next[1]:FACE_AGAIN,LOOK_SECONDS+.6);sounds.event('breath_near',{pan:0,volume:.7});if(next){recordMissionFlag(game,next[0]);announceMissions();saveProgress(game,previewMode);}return true;}
function openScene(title,text){currentStoryNpc=null;ui.voice(true);$('inspect-title').textContent=title;$('inspect-text').textContent=text;$('story-choices').classList.add('hidden');}
const BED={id:'bed'};
function showChoices(list){questions=list.map((c,i)=>({row:QUESTION_ROWS[i],label:c.label,pick:c.pick}));for(const row of QUESTION_ROWS)$(row).classList.toggle('hidden',!questions.some(q=>q.row===row));questions.forEach((q,i)=>{$(q.row+'-text').textContent=q.label;if(q.row.startsWith('story-topic'))$(q.row+'-key').textContent=String(i+1);});$('story-choices').classList.toggle('hidden',!questions.length);$('story-choices').classList.toggle('asking',false);questionIndex=-1;document.activeElement?.blur?.();if(game.connected&&questions.length)markQuestion(0);}
/** A page of text with a decision under it. */
function openChoice(title,text,choices){openScene(title,text);setMode('inspect');if(choices){currentStoryNpc=BED;showChoices(choices.map(c=>({label:c.label,pick(){$('inspect-text').textContent=c.text;applyEffects(c.effects);showChoices([]);announceMissions();saveProgress(game,previewMode);}})));}}
// --- What is left on the path when nothing else is happening (src/path.js) ---
const path=game.path=createPath();
function openLeft(){const thing=path.thing;if(!thing)return;recordMissionFlag(game,thing.id);takeAway(path,game);openChoice(thing.title,thing.text,thing.choices);saveProgress(game,previewMode);}
const HOLDS=new Set(['dinner','trace','npc','mission','checkpoint','item']),metBefore=o=>o.collected||o.kind==='dinner'&&game.missions.flags.includes('dinner_seen')||game.missions.flags.includes(o.id)||game.clues.includes(o.id)||!!game.story[o.id]||!!game.bonds.stage[o.id]||o.kind==='checkpoint'&&game.missions.flags.includes('camp')||o.kind==='npc'&&game.talk.heard.some(h=>h.startsWith(o.id+'.'));
/** Is he already on his way to something that he has not seen yet? */
function somethingAhead(){const fx=Math.sin(game.yaw),fz=-Math.cos(game.yaw);return game.objects.some(o=>{if(!HOLDS.has(o.kind)||o.hidden||metBefore(o))return false;const dx=o.x-game.x,dz=o.z-game.z,d=Math.hypot(dx,dz);return d<26||d<115&&(dx*fx+dz*fz)/d>.86;});}
function findPathSpot(ahead){let best=null;for(const far of [ahead,ahead+9,ahead-8])for(let turn=-.6;turn<=.61;turn+=.1){const a=game.yaw+turn,x=clampWorld(game.x+Math.sin(a)*far),z=clampWorld(game.z-Math.cos(a)*far),off=distanceToTrail(x,z),price=Math.abs(off-3)+Math.abs(turn)*(off<14?6:30);
  if(best&&price>=best.price||nearBunker(x,z)||insideLandmark(x,z,2)||walkableHeight(x,z)>groundHeightAt(x,z)+.3||treeWithin(collisionTrees,x,z,2)||game.objects.some(o=>!o.hidden&&Math.hypot(o.x-x,o.z-z)<9))continue;best={x,z,price};}return best;}
// --- Irakli's camera (src/viewfinder.js) ---
game.shot=null;
function raiseCamera(){const shot=isHunted()?null:canShoot(game);if(!shot)return false;game.shot=takeShot(shot,game);sounds.event('pickup');
 for(const f of game.shot.figures){const n=f.who&&game.objects.find(o=>o.id===f.who);f.body=n?{...n,x:f.x,z:f.z,hidden:false,shade:0,predatorId:null,motion:{heading:Math.atan2(shot.x+shot.look[0]-f.x,shot.z+shot.look[1]-f.z),phase:f.x,walking:false,gaze:0}}:{id:f.id,x:f.x,z:f.z,heading:Math.atan2(game.x-f.x,-(game.z-f.z)),phase:f.x*3,state:'watch',health:100};if(n)wantActor(actorAssetName(n));}
 return true;}
function lowerCamera(){const s=game.shot;game.shot=null;$('viewfinder').classList.add('hidden');$('hud').classList.remove('filming');return s;}
function updateShot(dt){const s=game.shot;if(!s)return;const before=s.time;s.time+=dt;
 const turn=Math.atan2(Math.sin(s.yaw-game.yaw),Math.cos(s.yaw-game.yaw));if(s.time<1.4){game.yaw+=turn*Math.min(1,dt*5);game.pitch+=((s.shot.pitch??-.04)-game.pitch)*Math.min(1,dt*5);}
 if(before<.35&&s.time>=.35){$('viewfinder').classList.remove('hidden');$('hud').classList.add('filming');}
 if(game.grab||isHunted()){lowerCamera();return;}
 for(const f of s.figures)if(!f.who){f.body.phase+=dt;advanceCreature(f.body,dt);}
 if(s.time<HOLD)return;
 const {shot}=lowerCamera();sounds.event('static');recordMissionFlag(game,shot.id);if(shot.flag)recordMissionFlag(game,shot.flag);openChoice(shot.title,shot.text,null);announceMissions();saveProgress(game,previewMode);}
// --- What the one he trusts does for him (src/liars.js) ---
const help=game.help=createHelp();
function sendThemOff(seconds=22){for(const m of game.monsters)if(!['dead','roam','mimic'].includes(m.state)){const dx=m.x-game.x||1,dz=m.z-game.z||1,d=Math.hypot(dx,dz);m.state='called';m.stunRemaining=0;m.timer=seconds;m.targetX=clampWorld(m.x+dx/d*190);m.targetZ=clampWorld(m.z+dz/d*190);}game.grab=null;}
function openBed(){
 const found=lookAtBed(bed,game);openScene('A bed',found.text);if(found.flag)recordMissionFlag(game,found.flag);
 setMode('inspect');if(found.choices){currentStoryNpc=BED;showChoices(found.choices.map(c=>({label:c.label,pick(){$('inspect-text').textContent=c.text;applyEffects(c.effects);showChoices([]);saveProgress(game,previewMode);}})));}
 announceMissions();saveProgress(game,previewMode);}
// Ahead of him and a little to one side, where he is not looking yet, and in plain sight once he does.
function findCallerSpot(){for(const dist of [34,40,28])for(const turn of [.75,-.75,1.05,-1.05,1.4,-1.4]){const a=game.yaw+turn,x=clampWorld(game.x+Math.sin(a)*dist),z=clampWorld(game.z-Math.cos(a)*dist);
  if(nearBunker(x,z)||insideLandmark(x,z,2)||walkableHeight(x,z)>groundHeightAt(x,z)+.4||treeWithin(collisionTrees,x,z,1.6))continue;
  if(hasClearSight({x:game.x,y:game.y,z:game.z},{x,y:groundHeightAt(x,z)+1.6,z},{terrain:groundHeightAt,rock:(p,q)=>rockSurfaceAt(p,q,rockCollision),trees:collisionTrees,covers:game.objects,blocked:throughBuilding}))return {x,z};}return null;}
const isHunted=()=>game.monsters.some(m=>!['dead','roam','mimic','investigate','retreat'].includes(m.state)&&Math.hypot(m.x-game.x,m.z-game.z)<90);
function updateYears(dt){
 updateShot(dt);
 if(advanceHelp(help,game,dt,isHunted())==='ring'){sounds.event('bell',{volume:1.4});setTimeout(()=>sounds.event('bell',{volume:1.4}),1100);sendThemOff();message('In the village somebody pulls the rope. Twice. They turn their heads.',5);}
 looking=Math.max(0,looking-dt);const hunted=isHunted()||!!game.grab;
 for(const e of advanceCall(game.call,game,dt,{start:START,busy:hunted||!!blackness.visit||lessonsActive(lessons)&&lessons.queue.length>4,findSpot:findCallerSpot})){
  if(e.type==='call')sounds.event('roar',{pan:panOf(game,e.x,e.z),volume:.55});
  if(e.type==='over'){recordMissionFlag(game,'first_call');saveProgress(game,previewMode);}
 }
 const something=hunted||!!blackness.visit||!!hiding.spot||!!game.call.figure||!!game.climb||doors.phase!=='idle';
 advancePath(path,game,dt,{busy:something||!path.thing&&path.quiet>12&&somethingAhead(),findSpot:findPathSpot});
 if(game.call.figure){advanceCreature(game.call.figure,dt);encounterDirector.remaining=Math.max(encounterDirector.remaining,30);}
 for(const e of advanceDoors(doors,game,dt,{quiet:!hunted&&!blackness.visit})){
  if(e.type==='knock')sounds.event('knock',{pan:panOf(game,e.x,e.z)*.8,volume:e.volume});
  if(e.text)message(e.text,4);
  if(e.type==='open'){sounds.event('hatch');openScene(e.room.title,e.room.text);recordMissionFlag(game,e.room.flag);applyEffects(e.room.effects);announceMissions();saveProgress(game,previewMode);setMode('inspect');}
 }
}
// --- The house with the table (src/dinner.js) ----------------------------------
const AT_TABLE={id:'dinner'};
function goInside(){
 if(game.missions.flags.includes('dinner_out')){message('It is locked. Inside, somebody is clearing the table',4);return;}
 if(isHunted()){message('Not while something is after you',2.5);return;}
 Object.assign(game,{x:STEP.x,z:STEP.z,vy:0,grounded:true,moving:false,sprinting:false,crouched:false});game.y=walkableHeight(game.x,game.z)+1.75;
 recordMissionFlag(game,'dinner_seen');saveProgress(game,previewMode);furnish();beginHouse(house);
 game.yaw=0;game.pitch=-.10;game.survival.lightMode=0;sounds.event('hatch');ui.cards([],{delay:1.1});setMode('house');ui.say('The door shuts behind you. The table is laid, and the soup plates are warm.',5);}
function leaveHouse(){
 endHouse(house);ui.say('');ui.lesson(null);recordMissionFlag(game,'dinner_out');Object.assign(game,{x:STEP.x,z:STEP.z+.6,yaw:Math.PI,playerHeading:Math.PI,pitch:0,vy:0,grounded:true});game.y=walkableHeight(game.x,game.z)+1.75;
 encounterDirector.remaining=Math.max(encounterDirector.remaining,45);sounds.event('door_soft');ui.cards([],{delay:1.1});setMode('playing');message('Behind you the door is closed gently, so as not to hurry you',5);announceMissions();saveProgress(game,previewMode);}
function useInHouse(){
 const o=lookedAt(house,game.yaw,game.pitch);if(!o)return;
 if(o.kind==='door'){if(house.open){leaveHouse();return;}ui.say(tryDoor(house),4.5);sounds.event('grip',{pan:0,volume:.7});return;}
 if(o.kind==='clue'){const s=readClue(house,o.id);openScene(s.title,s.text);showChoices([]);setMode('inspect');sounds.event('pickup');return;}
 const show=()=>{const s=placeChoices(house,o.id);openScene(s.title,s.text);currentStoryNpc=AT_TABLE;showChoices(s.choices.map(c=>({label:c.label,pick(){
  if(c.lift){$('inspect-title').textContent='UNDER THE PLATE';$('inspect-text').textContent=liftPlate(house);showChoices([]);sounds.event('cutlery',{volume:.5});return;}
  putCard(house,o.id,c.name);sounds.event('pickup');setMode('playing');}})));};
 show();setMode('inspect');}
function updateHouse(p,a,b,dt){
 turnEyes(a,dt);
 if(!ui.veiled){
  if(btnEdge(p,7)||edges.has('KeyR')){cycleLight(game.survival);message(['Light off','Flashlight','Night vision'][game.survival.lightMode],1.5);}
  if(btnEdge(p,5)||btnEdge(p,0)||edges.has('KeyE')){useInHouse();if(game.mode!=='house')return;}
 }
 const go=(plus,minus,axis)=>(plus.some(k=>keys.has(k))?1:0)-(minus.some(k=>keys.has(k))?1:0)+axis,still=ui.veiled;
 const events=advanceHouse(house,{side:still?0:go(['KeyD','ArrowRight'],['KeyA','ArrowLeft'],deadzone(a[0])),forward:still?0:go(['KeyW','ArrowUp'],['KeyS','ArrowDown'],-deadzone(a[1])),run:keys.has('ShiftLeft')||keys.has('ShiftRight')||!!b[10]?.pressed,yaw:game.yaw},dt);
 for(const v of events){
  if(v.type==='say')ui.say(v.text,v.hold);
  if(v.type==='step')sounds.event('house_step',{pan:0,volume:v.run?1.25:.9});
  if(v.type==='sound'){const from={x:house.x,z:house.z,yaw:game.yaw},d=v.x===undefined?1:Math.hypot(v.x-house.x,v.z-house.z);sounds.event(v.name,{pan:v.x===undefined?0:panOf(from,v.x,v.z)*.85,volume:(v.volume||1)*Math.min(1.2,2.4/(1.4+d))});}
 }
 worldTime+=dt;sounds.update(worldTime,100,100,Infinity,.3,0,{inside:1,night:1,black:0,pan:0});
}
// --- The end (src/ending.js) ---------------------------------------------------
const FRESH=createSurvival(),ENDING_WEATHER={hour:23.6,type:'cloudy',cloud:.34,rain:0,snow:0,wind:.3,flash:0};
let guests=[],endStep=0;const otherFilip={grounded:true,vy:0,crouched:false,climb:null,combat:null,survival:FRESH};
const stands=(x,z)=>groundHeightAt(x,z);
function sitDown(){
 if(isHunted()){message('Not while something is after you',2.5);return;}
 saveProgress(game,previewMode);const o=game.objects.find(o=>o.id==='supper');beginEnding(ending,{ate:game.missions.flags.includes('ate')});
 blackness.visit=null;game.blackFog.level=0;game.watcher.figure=null;game.call.figure=null;encounterDirector.fogRemaining=0;game.fog.strength=0;
 Object.assign(game,{x:o.x+SEAT.x,z:o.z+SEAT.z,vy:0,grounded:true,yaw:-Math.PI/2,pitch:-.12,moving:false,sprinting:false,crouched:false,camera:'first'});game.y=stands(game.x,game.z)+1.36;game.survival.lightMode=0;
 guests=GUESTS.map(([dx,dz],i)=>({id:'guest_'+i,x:o.x+dx,z:o.z+dz,heading:Math.atan2(game.x-o.x-dx,-(game.z-o.z-dz)),phase:i*1.7,state:'watch',health:100}));
 ui.cards([],{delay:1.2});setMode('ending');}
// The film that tells everything (src/film.js). If it cannot be shown, its words still come, over black.
const lastFilm={video:$('last-film'),source:null,playing:false,over:false,time:0};
function filming(){return ending.active&&ending.stage==='film';}
function fetchLastFilm(){return lastFilm.source||=fetch(FILM).then(r=>{if(!r.ok)throw Error('Film unavailable');return r.arrayBuffer();}).then(b=>URL.createObjectURL(new Blob([b],{type:'video/webm'}))).catch(e=>{lastFilm.source=null;throw e;});}
function runLastFilm(){const v=lastFilm.video;v.volume=loudness(settings.sound);return v.play().catch(()=>{if(!filming()||game.mode!=='ending')return;v.muted=true;return v.play();});}
function beginLastFilm(){const v=lastFilm.video;Object.assign(lastFilm,{playing:false,over:false,time:0,waiting:true});$('ui').classList.toggle('film',true);v.classList.toggle('hidden',false);v.onended=()=>{if(filming())lastFilm.over=true;};
 fetchLastFilm().then(url=>{if(!filming()||lastFilm.time>0)return;v.src=url;v.muted=false;v.currentTime=0;lastFilm.playing=true;lastFilm.waiting=false;if(game.mode==='ending')return runLastFilm();}).catch(e=>{lastFilm.playing=lastFilm.waiting=false;console.warn(e.message);});}
function holdLastFilm(still){if(!lastFilm.playing)return;if(still)lastFilm.video.pause();else runLastFilm()?.catch?.(()=>{lastFilm.playing=false;});}
function endLastFilm(){const v=lastFilm.video;lastFilm.playing=lastFilm.waiting=false;v.pause?.();v.removeAttribute?.('src');v.load?.();v.classList.toggle('hidden',true);$('ui').classList.toggle('film',false);ui.say('');ui.skipHint(false);lastFilm.source?.then(URL.revokeObjectURL,()=>{});lastFilm.source=null;}
function advanceLastFilm(dt){const f=lastFilm;
 // A slow connection gets a few seconds of darkness before the words begin without the pictures.
 if(f.waiting&&ending.time<20)return;f.waiting=false;f.time=f.playing?f.video.currentTime:f.time+dt;if(f.time>=FILM_SECONDS)f.over=true;const line=lineAt(f.time);ui.say(line,1);}
function hisLamp(now){const f=ending.filip,dx=Math.sin(f.heading),dz=-Math.cos(f.heading),shake=ending.calls?Math.sin(now*.019)*.035+Math.sin(now*.031)*.02:0,m=Math.hypot(1,.07);return {power:1.35,dir:[(dx-dz*shake)/m,-.07/m,(dz+dx*shake)/m],pos:[f.x+dx*.6-dz*.34,stands(f.x,f.z)+1.32,f.z+dz*.6+dx*.34]};}
function walkOther(who,x,z,speed,dt,route=true){const way=route&&steer(who,x,z,dt)||{x,z},dx=way.x-who.x,dz=way.z-who.z,d=Math.hypot(dx,dz);if(d<.01)return;const s=Math.min(d,speed*dt),to=resolvePursuerMotion(who.x,who.z,dx/d*s,dz/d*s,{terrain:groundHeightAt,collision:rockCollision,trees:collisionTrees,covers:game.objects});who.heading=Math.atan2(dx,-dz);who.x=to.x;who.z=to.z;}
function updateEnding(p,a,b,dt){
 const e=ending;if(e.stage==='film')advanceLastFilm(dt);else if(e.stage!=='plane')turnEyes(a,dt);
 if(e.stage==='table'){const home=-Math.PI/2,turn=Math.atan2(Math.sin(game.yaw-home),Math.cos(game.yaw-home));game.yaw=home+Math.max(-1.25,Math.min(1.25,turn));game.pitch=Math.max(-.5,Math.min(.45,game.pitch));for(const m of guests){m.phase+=dt;advanceCreature(m,dt);}
  // The light goes up from the cloth to their faces, once; after that he may look wherever he likes.
  if(e.step==='seen'&&e.time<2.4)game.pitch+=(.2-game.pitch)*Math.min(1,dt*1.6);}
 let moved=0;const me=e.me;
 if(me&&['woods','chase','wardrobe'].includes(e.stage)&&!ui.veiled){
  let side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+deadzone(a[0]),forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-deadzone(a[1]);const mag=Math.hypot(side,forward);
  if(mag>.05){const k=Math.min(1,mag)/mag,fx=(Math.sin(game.yaw)*forward+Math.cos(game.yaw)*side)*k,fz=(-Math.cos(game.yaw)*forward+Math.sin(game.yaw)*side)*k,x=me.x,z=me.z,speed=e.stage==='chase'?9.6:6.4;walkOther(me,x+fx*4,z+fz*4,speed*Math.min(1,mag),dt,false);moved=Math.hypot(me.x-x,me.z-z);}
  if(moved>0&&(endStep-=moved)<=0){endStep=1.5;sounds.event('bare_step',{pan:0,volume:.9});}
 }
 const events=advanceEnding(e,{use:btnEdge(p,5)||edges.has('KeyE'),light:btnEdge(p,7)||edges.has('KeyR'),moved,veiled:ui.veiled,filmOver:lastFilm.over},dt,(who,x,z,speed)=>walkOther(who,x,z,speed,dt));
 for(const v of events){
  if(v.type==='say')ui.say(v.text,v.hold);if(v.type==='sound')sounds.event(v.name,v);if(v.type==='roar')sounds.event('roar',{pan:0,volume:1});
  if(v.type==='torch')sounds.event('pickup');
  if(v.type==='cards'){ui.say('');ui.cards(v.lines,{hold:v.hold,delay:1.2});}
  if(v.type==='become'){game.camera='third';game.yaw=e.me.heading;game.pitch=-.02;otherFilip.vy=0;}
  if(v.type==='chase')fetchLastFilm().catch(()=>{});
  if(v.type==='film')beginLastFilm();
  if(v.type==='plane'){endLastFilm();beginPrologue(prologue);prologue.step='empty';prologue.stepTime=0;prologue.z=-2.4;game.camera='first';game.yaw=0;game.pitch=-.04;}
  if(v.type==='done'){finishEnding();return;}
 }
 if(e.filip&&e.stage!=='plane'){const f=e.filip;Object.assign(otherFilip,{x:f.x,z:f.z,y:stands(f.x,f.z)+1.75,moving:f.moving,sprinting:f.sprinting,playerHeading:f.heading,yaw:f.heading,pitch:0});if(actorAssets.filip){filipMoves||=createFilipMoves(actorAssets.filip.skeleton);advanceFilipMoves(filipMoves,otherFilip,dt,underFoot);filipLaid=false;}}
 if(e.me&&e.stage!=='plane'){e.me.phase+=dt;advanceCreature(e.me,dt);Object.assign(game,{x:e.me.x,z:e.me.z,y:stands(e.me.x,e.me.z)+1.75});}
 if(e.stage==='plane'&&prologue.active){for(const v of advancePrologue(prologue,{forward:0,side:0,yaw:0,turned:0},dt)){if(v.type==='sound')sounds.event(v.name);if(v.type==='say')ui.say(v.text,v.hold);}sounds.setFlight(prologue.engine,.1);placeInPlane();}
 else sounds.setFlight(e.stage==='woods'?Math.max(0,1-e.time/7)*.6:0,0);
 worldTime+=dt;sounds.update(worldTime,100,100,Infinity,.3,0,{inside:e.stage==='plane'||e.stage==='title'?1:0,night:1,black:e.stage==='film'?1:0,pan:0});updateAir(dt);
}
function finishEnding(){
 endPrologue(prologue);sounds.endFlight();ui.say('');ui.lesson(null);endEnding(ending);guests=[];recordMissionFlag(game,'ended');announceMissions();
 // He is back where he sat down, with everything he had; the title waits.
 const o=game.objects.find(o=>o.id==='supper');Object.assign(game,{x:o.x+6,z:o.z+6,vy:0,grounded:true});game.y=stands(game.x,game.z)+1.75;filipMoves=null;saveProgress(game,previewMode);updateStartMenu();setMode('start');}
let bellTimer=0,omenTimer=0;
// Dread that never announces itself: the figure, the steps, the bell, the lane and the knocking.
function updateDread(dt){
 syncPresence(game);const w=game.watcher;
 const living=game.monsters.filter(m=>!['dead','mimic'].includes(m.state)),nearest=Math.min(Infinity,...living.map(m=>Math.hypot(m.x-game.x,m.z-game.z)));
 const threat=living.some(m=>['chase','windup','lunge','leap_prepare','leap_air','transforming','watch'].includes(m.state)&&Math.hypot(m.x-game.x,m.z-game.z)<90);
 const clear=(x,z)=>Math.abs(x)<HALF-12&&Math.abs(z)<HALF-12&&!nearBunker(x,z)&&!insideLandmark(x,z,2)&&walkableHeight(x,z)<groundHeightAt(x,z)+.6&&!treeWithin(collisionTrees,x,z,1.8);
 const sight=(x,z)=>hasClearSight({x:game.x,y:game.y,z:game.z},{x,y:groundHeightAt(x,z)+1.6,z},{terrain:groundHeightAt,rock:(a,b)=>rockSurfaceAt(a,b,rockCollision),trees:collisionTrees,covers:game.objects,blocked:throughBuilding});
 advanceWatcher(w,game,dt,{threat,findSpot:()=>findWatcherSpot(game,{isClear:clear,hasSight:sight})});
 for(const s of advanceFollower(w,game,dt))sounds.event(s.type,s);
 if(game.bonds.bell){if(!threat)encounterDirector.remaining-=dt*.5;bellTimer-=dt;const every=bellInterval(nearest);if(every===Infinity)bellTimer=Math.min(bellTimer,.5);else if(bellTimer<=0){bellTimer=every;sounds.event('bell',{volume:nearest<35?1.3:.8});}}
 // Crows leave the trees some time before an encounter begins.
 omenTimer-=dt;if(omenTimer<=0&&!game.inBunker&&encounterDirector.remaining>0&&encounterDirector.remaining<9){omenTimer=60;sounds.event('wings',{pan:Math.random()*1.6-.8});}
 for(const e of advanceWalk(game.walk,game)){
  if(e.type==='touch'){sounds.event('low');message('The last tree. Now walk out.',3);}
  if(e.type==='line'){for(let i=0;i<2;i++)w.echo.push({in:.1+i*.5,pan:0,volume:1.2});if(e.text)message(e.text,3.5);}
  if(e.type==='looked'||e.type==='kept'){recordMissionFlag(game,'walk_out');if(e.type==='looked'){raiseWatched(game.bonds,1);
    // He is standing further down the lane. He was close enough to touch.
    const z=Math.max(231.5,game.z-9);if(game.z-z>3)placeWatcher(w,game,{x:-500,z},'man').stare=2;sounds.event('low');}
   else{startFollowing(w,20);message('The footsteps stop at the edge of the trees.',3);}announceMissions();saveProgress(game,previewMode);}
 }
 for(const e of advanceKnock(game.knock,game,dt)){
  if(e.type==='knock')sounds.event('knock');else message(e.text,e.type==='voice'?7:4);
  if(e.type==='silence'){recordMissionFlag(game,e.flag);announceMissions();saveProgress(game,previewMode);}
 }
}
// The black fog. What it looks like is in black-fog.js, what is in it is in
// blackness.js; this decides when it comes and performs what happens.
const blackness=game.blackness=createBlackness(),claps=game.claps=createClaps();game.blackFog=createBlackFog();
function summonBlackness(options={}){
 if(hiding.spot)return false;
 if(game.monsters.some(m=>!['dead','roam','mimic','retreat'].includes(m.state)&&Math.hypot(m.x-game.x,m.z-game.z)<90))return false;
 const visit=beginVisit(blackness,game,{lead:nextClue(),...options});if(!visit)return false;
 callBlackFog(game.blackFog,visit.id==='hand'?{x:game.x,z:game.z}:game,{seconds:40,radius:34});game.watcher.figure=null;sounds.event('low');return true;}
// A creature that arrives does so inside it, heard before it is seen.
function hideArrival(m){callBlackFog(game.blackFog,m,{seconds:11,radius:26});}
function updateBlackness(dt){
 if(blackness.visit){encounterDirector.remaining=Math.max(encounterDirector.remaining,45);game.watcher.cooldown=Math.max(game.watcher.cooldown,20);}
 for(const e of advanceVisit(blackness,game,dt)){
  if(e.type==='sound')sounds.event(e.name,e);
  if(e.type==='line')message(e.text,5);
  // The hand pulls, and the eyes follow it a little.
  if(e.type==='lead'){const want=Math.atan2(e.x-game.x,-(e.z-game.z)),turn=Math.atan2(Math.sin(want-game.yaw),Math.cos(want-game.yaw));game.yaw+=turn*Math.min(1,dt*1.5);}
  if(e.type==='touch'){message(e.text,6);sounds.event('low');sounds.event('breath_near',{pan:0,volume:1.4});game.survival.health=Math.max(Math.min(game.survival.health,12),game.survival.health-14);raiseWatched(game.bonds,1);}
  if(e.type==='end'){releaseBlackFog(game.blackFog);if(e.text)message(e.text,6);if(e.flag){recordMissionFlag(game,e.flag);announceMissions();}saveProgress(game,previewMode);}
 }
 // The weather station calls after whoever takes the map and the ropes.
 const flags=game.missions.flags;
 if(flags.includes('map')&&flags.includes('gear')&&!flags.includes('station_out')&&!blackness.visit&&!game.missions.completed.includes('route')){const d=Math.hypot(game.x-930,game.z+580);if(d>25&&d<150)summonBlackness({kind:'voice',calls:'station',flag:'station_out'});else if(d>=150){recordMissionFlag(game,'station_out');startFollowing(game.watcher,30);announceMissions();}}
 for(const e of advanceClaps(claps,game,dt)){
  if(e.type==='clap')sounds.event('clap',e);
  if(e.type==='refused'){message(e.text,5);recordMissionFlag(game,'rave_out');announceMissions();summonBlackness({kind:'many'});saveProgress(game,previewMode);}
 }
}
function answerStage(){const said=answerClaps(claps);if(!said)return false;for(let i=0;i<3;i++)setTimeout(()=>sounds.event('clap',{pan:0,volume:1.1}),i*430);
 if(said.scene){currentStoryNpc=null;ui.voice(true);$('inspect-title').textContent=said.scene.title;$('inspect-text').textContent=said.scene.text;$('story-choices').classList.add('hidden');raiseWatched(game.bonds,2);startFollowing(game.watcher,60);recordMissionFlag(game,'rave_out');announceMissions();saveProgress(game,previewMode);setMode('inspect');}
 return true;}
// These never wander: they stand where they are and turn to face Filip.
function keepsWatching(n,dt){if(!['vakho','tamar','other_elene'].includes(n.id)&&!(n.id==='cow'&&game.bonds.stage.cow==='bonded'))return false;const m=n.motion=n.motion||{homeX:n.x,homeZ:n.z,phase:0,seq:0,wait:1,targetX:n.x,targetZ:n.z,walking:false,heading:0};m.phase+=dt;m.walking=false;if(n.role==='cow')m.heading=Math.atan2(game.x-n.x,game.z-n.z);else attend(n,game,dt,{range:70,close:40});return true;}
function leadHorse(n,dt){const lead=horseLeadStep(game,n,dt);if(!lead)return false;n.motion=n.motion||{homeX:n.x,homeZ:n.z,phase:0,seq:0,wait:1,targetX:n.x,targetZ:n.z,walking:false,heading:0};const m=n.motion;m.phase+=dt;
 if(lead.arrived){Object.assign(m,{homeX:n.x,homeZ:n.z,targetX:n.x,targetZ:n.z,wait:3,walking:false});recordMissionFlag(game,'horse_led');addItem(game.survival,'energy');message('The horse stops beside a shelter. Someone left food here.',4);announceMissions();saveProgress(game,previewMode);return true;}
 if(lead.waiting){m.walking=false;m.heading=Math.atan2(game.x-n.x,game.z-n.z);return true;}
 const to=resolvePursuerMotion(n.x,n.z,lead.dx,lead.dz,{terrain:groundHeightAt,collision:rockCollision,trees:collisionTrees,covers:game.objects});m.walking=Math.hypot(to.x-n.x,to.z-n.z)>.0001;m.heading=Math.atan2(to.x-n.x,to.z-n.z);n.x=to.x;n.z=to.z;return true;}
let neighbourCheck=0;
function updateWorld(dt){
 if((neighbourCheck-=dt)<0){neighbourCheck=1;loadNeighbours();loadCloseUps();wantPeaks();wantFallen();}
 for(const n of game.objects){if(n.predatorId&&!game.monsters.some(m=>m.id===n.predatorId&&m.state==='prey_feed'&&m.preyId===n.id))n.predatorId=null;}
 for(const n of game.objects)if(n.kind==='npc'&&visibleNpc(n,game.story)&&!game.victims.includes(n.id)&&!n.predatorId&&!(n.id==='trail_horse'&&leadHorse(n,dt))&&!keepsWatching(n,dt)){advanceNpcMotion(n,dt,(x,z,dx,dz)=>resolvePursuerMotion(x,z,dx,dz,{terrain:groundHeightAt,collision:rockCollision,trees:collisionTrees,covers:game.objects,bodies:[{x:game.x,z:game.z,radius:.75}]}));if(n.role!=='cow'&&n.role!=='horse')attend(n,game,dt);}
 if(game.climb){const c=game.climb;if(c.type==='rock')c.elapsed=Math.min(c.targetElapsed||0,c.elapsed+dt*2.8);else if(c.advancing)c.elapsed+=dt;const t=Math.min(1,c.elapsed/c.duration);
  if(c.type==='rock'){
   // Rise beside the wall first, then move onto the ledge rather than through it.
   const vertical=Math.min(1,t/.65),forward=Math.max(0,(t-.65)/.35);
   game.x=c.from.x+(c.to.x-c.from.x)*forward;game.z=c.from.z+(c.to.z-c.from.z)*forward;
   game.y=c.from.y+(c.to.y+.25-c.from.y)*vertical-.25*forward;
   if(t===1){game.climb=null;game.y=walkableHeight(game.x,game.z)+1.75;game.vy=0;game.grounded=true;}
  }else{
   game.x=c.from.x+(c.to.x-c.from.x)*t;game.z=c.from.z+(c.to.z-c.from.z)*t;const targetY=groundHeightAt(c.to.x,c.to.z)+1.75;game.y=c.from.y+(targetY-c.from.y)*t+Math.sin(t*Math.PI)*1.4;if(t===1){game.climb=null;game.y=targetY;game.grounded=true;if(c.id==='summit_rope'){recordMissionFlag(game,'ridge');queueMissionScene(game.missions,'ridge');announceMissions();saveProgress(game,previewMode);}}
  }
 }
 if(game.missionApparition){game.missionApparition.remaining-=dt;if(game.missionApparition.remaining<=0)game.missionApparition=null;}
 const riding=sled.active;if(riding)chaseSled(dt);else{updateDread(dt);updateYears(dt);advanceBlackFog(game.blackFog,game,dt);updateBlackness(dt);}
 if(sled.parked&&Math.hypot(game.x-sled.parked.x,game.z-sled.parked.z)>160)sled.parked=null;
 const scene=riding?null:advanceMissionScene(game.missions,missionSceneTimer,game,dt);
 if(scene){if(scene.message)message(scene.message,3);sounds.event(scene.sound);if(scene.type==='follow'){startFollowing(game.watcher,50);game.watcher.cooldown=Math.min(game.watcher.cooldown,8);}if(scene.fog)encounterDirector.fogRemaining=Math.max(encounterDirector.fogRemaining,scene.fog);
  if(scene.type==='shadow'){const spot=findRevealSpot();if(spot)game.missionApparition={...spot,remaining:5,duration:5};}
  if(scene.type==='ambush'&&beginMissionAmbush(encounterDirector,game,findRevealSpot())){sounds.event('ambush');hideArrival(game.monsters[0]);}
  saveProgress(game,previewMode);
 }
 if(!riding)for(const event of advanceHorrorDirector(encounterDirector,game,dt*waits(game),{findSpot:()=>findEncounterSpot()||findRevealSpot(),canSpawn:(x,z)=>!nearBunker(x,z)&&!insideLandmark(x,z,2)&&walkableHeight(x,z)<groundHeightAt(x,z)+.6&&!treeWithin(foliage,x,z,2)})){if(event.type==='fog'){sounds.event('fog');if(summonBlackness())encounterDirector.fogRemaining=0;}if(event.type==='ambush'){if(!event.disguised&&!event.crossing)hideArrival(game.monsters[0]);saveProgress(game,previewMode);if(!event.disguised)sounds.event('ambush');}if(event.type==='horn'){sounds.event('horn');message('Far away, a horn. They stop to listen.',4);}}
 if(game.noise){const before=game.noise.flight||0;game.noise.flight=Math.max(0,before-dt);if(before>0&&game.noise.flight===0)sounds.event('stone');game.noise.remaining-=dt;if(game.noise.remaining<=0)game.noise=null;}
 if(game.grab){game.grab.remaining-=dt;if(game.grab.presses>=3){const m=game.grab.enemy;m.stunRemaining=2;m.state='stunned';game.grab=null;message('It lets go',2);}else if(game.grab.remaining<=0){const lost=loseLeftArm(game.survival);sounds.event('bite');takeWound(game.survival,50);damagePlayer(50);if(lost)message('Your left arm is gone. Climbing will be harder',5);}}
 const healingBefore=game.survival.healing;advanceSurvival(game.survival,dt,{moving:game.moving,sprinting:game.sprinting});if(healingBefore>0&&game.survival.healing===0)saveProgress(game,previewMode);
 let closest=sledGap(),visibleThreat=closest,nearestSide=0;
 moveFilip(dt);advanceWildlife(wildlife,game,dt,{findSpot:findVisitorSpot,danger:game.monsters.find(m=>!['dead','mimic','emerging'].includes(m.state)&&Math.hypot(m.x-game.x,m.z-game.z)<90),threat:!!game.watcher.figure||game.monsters.some(m=>m.state!=='dead'&&Math.hypot(m.x-game.x,m.z-game.z)<75),resolve:(x,z,dx,dz)=>resolvePursuerMotion(x,z,dx,dz,{terrain:groundHeightAt,collision:rockCollision,trees:collisionTrees,covers:game.objects})});
 if(!riding)for(const m of game.monsters){updateGroundMist(m,dt);advanceCreature(m,dt);const range=Math.hypot(m.x-game.x,m.z-game.z);if(!['mimic','dead','emerging','retreat','called'].includes(m.state)&&!(m.state==='transforming'&&m.timer>1.55)&&range<closest){closest=range;nearestSide=panOf(game,m.x,m.z);}if(['chase','windup','lunge','leap_prepare','leap_air'].includes(m.state))visibleThreat=Math.min(visibleThreat,range);if(game.grab&&game.grab.enemy===m)continue;
  const enemyX=m.x,enemyZ=m.z;
  const visible=seesPlayer(m,range);
  const canLeapTo=(x,z)=>!nearBunker(x,z)&&!insideLandmark(x,z,2)&&Math.hypot(x-game.x,z-game.z)>=5&&walkableHeight(x,z)<groundHeightAt(x,z)+.6&&!treeWithin(collisionTrees,x,z,1.6)&&!game.objects.some(o=>o.kind==='cover'&&Math.hypot(o.x-x,o.z-z)<3)&&Math.abs(groundHeightAt(x,z)-groundHeightAt(game.x,game.z))<7;
  for(const event of updateEnemy(m,{...game,lightMode:game.survival.lightMode,lightUpgraded:game.survival.lightUpgraded},{noise:game.noise&&game.noise.flight<=0?game.noise:null,fogStrength:game.fog.strength,visible,knows:meetsHim(hunts),canLeapTo,steer,findPrey:enemy=>choosePrey(enemy,game,game.objects,game,(e,n)=>visibleNpc(n,game.story)&&!insideBunker(n.x,n.z)&&hasClearSight({x:e.x,z:e.z,y:walkableHeight(e.x,e.z)+2},{x:n.x,z:n.z,y:walkableHeight(n.x,n.z)+1},{terrain:groundHeightAt,rock:(x,z)=>rockSurfaceAt(x,z,rockCollision),trees:collisionTrees,covers:game.objects,blocked:throughBuilding})),getPrey:id=>game.objects.find(n=>n.id===id&&!game.victims.includes(id)&&visibleNpc(n,game.story)&&(!n.predatorId||n.predatorId===m.id))},dt)){
   if(event.type==='transform_break')sounds.event('transform_break');if(['pursuit','reveal'].includes(event.type))sounds.event('roar');if(['spotted','windup','leap_warning'].includes(event.type))sounds.event('warning');
   if(event.type==='prey_attacked'){const n=game.objects.find(o=>o.id===event.id);if(n)n.predatorId=m.id;}
   if(event.type==='prey_eaten'){const n=game.objects.find(o=>o.id===event.id);if(n)n.predatorId=null;if(!game.victims.includes(event.id)){game.victims.push(event.id);saveProgress(game,previewMode);}if(range<65)sounds.event('bite');}
   if(event.type==='listen')sounds.event('sniff',{pan:panOf(game,m.x,m.z),volume:Math.min(1.5,6/Math.max(2,event.distance))});
   if(event.type==='listen'&&hiding.guest?.help===2){message(GUEST.listen,3.5);sounds.event('breath_near',{pan:.7,volume:.6});}
   if(event.type==='search_over'&&hiding.guest)message(GUEST.over,6);
   if(event.type==='pursuit')hunts++;
   if(event.type==='knows')sounds.event('breath_near',{pan:panOf(game,m.x,m.z),volume:1.3});
   if(event.type==='forgets')sounds.event('warning');
   if(event.type==='found')sounds.event('low');
   if(event.type==='dragged_out'){comeOut();if(!game.grab){game.grab={enemy:m,remaining:3.5,presses:0};sounds.event('door_torn');message('It opens the door. Break free!',2.5);}}
   if(event.type==='windup')warn('It is about to attack',1.1);
   if(event.type==='leap_warning')warn('It is about to leap',1.1);
   if(event.type==='damage'){takeWound(game.survival,event.amount);damagePlayer(event.amount);}
   if(event.type==='grab'&&!game.grab){game.grab={enemy:m,remaining:3,presses:0};message('Break free!',2);}
  }
  const enemyMove=resolvePursuerMotion(enemyX,enemyZ,m.x-enemyX,m.z-enemyZ,{terrain:groundHeightAt,collision:rockCollision,trees:collisionTrees,covers:game.objects,airborne:m.state==='leap_air',height:m.leapHeight||0,keepOutOfBunkers:true,bodies:m.state==='leap_air'?[]:bodiesNear(enemyX,enemyZ,[],game.monsters,m)});m.x=enemyMove.x;m.z=enemyMove.z;
 }
 nearestThreat=visibleThreat;{const fight=game.combat.remaining>0||game.combat.comboWindow>0;raised+=((fight||visibleThreat<32?1:0)-raised)*Math.min(1,dt*(fight?16:3.5));}$('danger').textContent=visibleThreat<90?(visibleThreat<32?'It is close':'Something is near'):'';worldTime+=dt;if(filipMoves?filipMoves.steps!==lastStep:game.moving&&game.grounded&&game.distanceWalked-lastStepDistance>(game.crouched?3:game.sprinting?1.65:2.2)){lastStep=filipMoves?.steps;lastStepDistance=game.distanceWalked;sounds.step(game.inBunker?'stone':game.weather.snow>.3?'snow':'dirt',game.sprinting,game.crouched);}if(worldTime-lastAutosave>20&&!riding&&!game.grab&&!game.climb&&game.survival.healing<=0){lastAutosave=worldTime;saveProgress(game,previewMode);}if(!towerSoundPlayed&&Math.hypot(game.x+600,game.z+735)<45){towerSoundPlayed=true;sounds.event('steps_above');message('Footsteps above',2);}buzzPhone(dt);if(Math.hypot(game.x-RAVE.x,game.z-RAVE.z)<135&&worldTime-lastRaveAmbient>28){lastRaveAmbient=worldTime;sounds.event('rave_echo');}if(Math.hypot(game.x-GROVE.x,game.z-GROVE.z)<120&&worldTime-lastGroveAmbient>50){lastGroveAmbient=worldTime;sounds.event('whisper');}sounds.update(worldTime,game.survival.health,game.survival.stamina,closest,game.weather.wind,game.weather.rain,{inside:game.inBunker?1:hiding.spot?.7:0,night:1-dayLighting(game.weather.hour).day,black:blackFogAt(game.blackFog,game.x,game.z),pan:nearestSide});
}
function findEncounterSpot(){const fx=Math.sin(game.yaw),fz=-Math.cos(game.yaw),rx=Math.cos(game.yaw),rz=Math.sin(game.yaw);for(const dist of [55,65,75])for(const side of [0,-8,8,-16,16]){const x=clampWorld(game.x+fx*dist+rx*side),z=clampWorld(game.z+fz*dist+rz*side),y=groundHeightAt(x,z);if(Math.abs(Math.atan2(y+2-game.y,dist)-game.pitch)>.5)continue;let blocked=false;for(let k=1;k<=8;k++){const t=k/9,px=game.x+(x-game.x)*t,pz=game.z+(z-game.z)*t,ray=game.y+(y+2-game.y)*t;if(groundHeightAt(px,pz)>ray-.1||treeWithin(foliage,px,pz,1.8)){blocked=true;break;}}if(!blocked&&!nearBunker(x,z)&&!insideLandmark(x,z,2)&&walkableHeight(x,z)<y+1&&!throughBuilding({x:game.x,y:game.y,z:game.z},{x,y:y+2,z}))return {x,z};}return null;}
// Prefer a visible, unobstructed spot for the scripted lightning silhouette.
function findRevealSpot(){const fx=Math.sin(game.yaw),fz=-Math.cos(game.yaw),rx=Math.cos(game.yaw),rz=Math.sin(game.yaw),eyeY=game.y;
 for(const dist of [16,20,26,32])for(const side of [0,-4,4,-7,7]){const x=clampWorld(game.x+fx*dist+rx*side),z=clampWorld(game.z+fz*dist+rz*side),y=groundHeightAt(x,z),targetY=y+2.0;if(Math.abs(Math.atan2(targetY-eyeY,dist)-game.pitch)>.42)continue;let blocked=false;
  for(let k=1;k<=5;k++){const t=k/6,px=game.x+(x-game.x)*t,pz=game.z+(z-game.z)*t,ray=eyeY+(targetY-eyeY)*t;if(groundHeightAt(px,pz)>ray-.15||treeWithin(foliage,px,pz,2.2)){blocked=true;break;}}
  if(!blocked&&!nearBunker(x,z)&&!insideLandmark(x,z,2)&&!throughBuilding({x:game.x,y:eyeY,z:game.z},{x,y:targetY,z})&&!game.objects.some(o=>o.kind==='cover'&&Math.hypot(o.x-x,o.z-z)<3)&&walkableHeight(x,z)<y+.6)return {x,y,z};
 }return null;
}
// Animals arrive behind Filip or to the side, on open ground.
function findVisitorSpot(){for(let i=0;i<8;i++){const a=game.yaw+(i%2?1:-1)*(1.25+Math.random()*1.4),d=34+Math.random()*16,x=clampWorld(game.x+Math.sin(a)*d),z=clampWorld(game.z-Math.cos(a)*d);
  if(!nearBunker(x,z)&&!insideLandmark(x,z,3)&&walkableHeight(x,z)<groundHeightAt(x,z)+.2&&Math.abs(groundHeightAt(x+2,z)-groundHeightAt(x-2,z))<1.6&&!treeWithin(collisionTrees,x,z,3))return {x,z};}return null;}
function updateEnvironment(dt){
 if(game.apparition){game.apparition.remaining-=dt;if(game.apparition.remaining<=0)game.apparition=null;}
 for(const event of advanceWeather(game.weather,dt)){
  if(event.type==='thunder')sounds.event('thunder');
  if(event.type==='lightning'){
   const spot=Math.abs(game.pitch)<.48?findRevealSpot():null;
   const x=clampWorld(game.x+Math.sin(game.yaw)*28),z=clampWorld(game.z-Math.cos(game.yaw)*28);
   game.lightning=spot||{x,z,y:groundHeightAt(x,z)};
   if(spot&&!game.weather.apparitionSeen){game.apparition={...spot,remaining:.65};game.weather.apparitionSeen=true;saveProgress(game,previewMode);}
  }
 }
}
function part(mesh,baseX,baseY,baseZ,heading,dx,dy,dz,w,h,d){const c=Math.cos(heading),s=Math.sin(heading);draw(mesh,model(baseX+dx*c+dz*s,baseY+dy,baseZ-dx*s+dz*c,heading,w,h,d));}
function actorMaterial(mode,u=0,v=0,w=1,h=1){gl.uniform1f(loc.actorMode,mode);gl.uniform3fv(loc.uvA,[u,v,0]);gl.uniform3fv(loc.uvB,[w,h,0]);}
// A rigid articulated limb, rotating around its upper joint in true 3D.
function limb(mesh,x,y,z,q,dx,dy,dz,width,length,depth,angle){const c=Math.cos(q),s=Math.sin(q),root=model(x+dx*c+dz*s,y+dy,z-dx*s+dz*c,q);const pivot=multiply(root,rotateX(angle));draw(mesh,multiply(pivot,model(0,-length,0,0,width,length,depth)));}
const groundMistGeometry=new Geometry();groundMistGeometry.quad([-.5,0,-.5],[-.5,0,.5],[.5,0,.5],[.5,0,-.5],[.02,.02,.02]);const groundMistMesh=upload(groundMistGeometry);
function drawGroundMist(m){if((m.groundFog||0)<.01||Math.hypot(m.x-game.x,m.z-game.z)>200)return;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);actorMaterial(0);gl.uniform1f(loc.material,0);gl.uniform1f(loc.groundMist,1);for(let i=0;i<3;i++){gl.uniform1f(loc.opacity,.42*m.groundFog);draw(groundMistMesh,model(m.x,groundHeightAt(m.x,m.z)+.12+i*.22,m.z,i*.9,26+i*4,1,26+i*4));}gl.uniform1f(loc.groundMist,0);gl.uniform1f(loc.opacity,1);gl.depthMask(true);gl.disable(gl.BLEND);}
function drawMonster(m,silhouette=false){if(!silhouette&&(m.state==='emerging'||(m.state==='dead'&&m.deathRemaining<=0)))return;const scale=m.state==='transforming'?Math.max(.001,Math.min(1,(1-m.timer/m.transformDuration-.20)/.8)):1;const p=(mesh,x,y,z,q,dx,dy,dz,w,h,d)=>part(mesh,x,y,z,q,dx*scale,dy*scale,dz*scale,w*scale,h*scale,d*scale);const l=(mesh,x,y,z,q,dx,dy,dz,w,h,d,a)=>limb(mesh,x,y,z,q,dx*scale,dy*scale,dz*scale,w*scale,h*scale,d*scale,a);const y=walkableHeight(m.x,m.z)+(m.leapHeight||0),q=m.heading||0,moving=['roam','investigate','distracted','chase','lunge','leap_air','prey_hunt'].includes(m.state)||(m.state==='search'&&!(m.search?.wait>0)),phase=(m.phase||0)*(m.state==='chase'?7:4),s=moving?Math.sin(phase)*.28:0;
 if(!silhouette&&(m.state==='mimic'||m.state==='revealing')){const reveal=m.state==='revealing'?Math.max(0,1-m.timer/.8):0,scale=3.4*(1-reveal*.75),mesh=environmentMeshes.rock_09||stoneMesh;actorMaterial(0);gl.uniform1f(loc.material,2);draw(mesh,model(m.x,y-.12,m.z,.4,scale,scale,scale));gl.uniform1f(loc.material,0);if(m.state==='mimic'||reveal<.5)return;}

 if(m.state==='transforming'){const t=1-m.timer/m.transformDuration;if(t<.96)drawNpc({id:m.transformNpcId,role:m.transformRole,x:m.x,z:m.z,motion:{heading:m.heading,phase:worldTime,walking:false}},t);actorMaterial(0);gl.uniform1f(loc.material,0);
  const cloud=Math.min(1,t*3)*Math.min(1,(1-t)*5);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(loc.opacity,.28*cloud);gl.uniform1f(loc.smoke,1);
  for(let i=0;i<22;i++){const a=i*2.4+worldTime*(1.7+(i%3)*.3),r=(.10+(i%4)*.09)*Math.min(1,t*3),h=.25+(i%6)*.37+Math.sin(worldTime*3+i)*.12,size=(.75+(i%3)*.18)*Math.min(1,t*4);part(darkRound,m.x,y,m.z,q,Math.cos(a)*r,h,Math.sin(a)*r,size,size*.85,size);}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(loc.opacity,1);gl.uniform1f(loc.smoke,0);
 }
 if(actorAssets.creature){const shiver=m.state==='transforming'?Math.sin((1-m.timer/m.transformDuration)*72)*.07:Math.sin((m.phase||0)*3)*.015,size=1.12*scale,fall=m.motion?.fall||0;
  gl.uniform1f(loc.material,0);gl.uniform1f(loc.wetSkin,1);gl.uniform1f(loc.silhouette,silhouette?1:0);actorMaterial(0);
  drawActor(actorAssets.creature,m.motion?motionPose(m.motion):CREATURE_STILL,m,multiply(multiply(model(m.x,y+.20*fall,m.z,Math.PI-q,size,size,size),rotateZ(shiver)),rotateX(-fall*fall*1.72+(m.state==='prey_feed'?.10+Math.sin((m.phase||0)*5)*.05:0))));
  gl.uniform1f(loc.wetSkin,0);gl.uniform1f(loc.silhouette,0);return;}
 gl.uniform1f(loc.silhouette,silhouette?1:0);actorMaterial(2,.28,.10,.44,.40);
 p(creatureSegment,m.x,y,m.z,q,0,1.57,0,.72,1.35,.38);p(creatureSegment,m.x,y,m.z,q,0,1.43,0,.43,.35,.35);
 actorMaterial(2,.38,.00,.25,.15);p(creatureSegment,m.x,y,m.z,q,0,2.78,-.03,.48,.55,.44);
 actorMaterial(2,.25,.45,.50,.53);for(const side of [-1,1]){const a=side*s;l(creatureSegment,m.x,y,m.z,q,side*.19,1.62,0,.23,.80,.22,a);l(creatureSegment,m.x,y,m.z,q,side*.20,.84,-Math.sin(a)*.55,.20,.78,.20,a*.55);p(blackSegment,m.x,y,m.z,q,side*.20,.02,-Math.sin(a)*.55-.10,.22,.18,.42);
  l(creatureSegment,m.x,y,m.z,q,side*.45,2.72,0,.19,1.08,.20,-a*.6);l(creatureSegment,m.x,y,m.z,q,side*.48,1.72,Math.sin(a)*.25,.15,1.00,.16,a*.3);p(blackSegment,m.x,y,m.z,q,side*.48,.53,Math.sin(a)*.25,.23,.28,.20);
  for(let finger=-1;finger<=1;finger++)l(blackSegment,m.x,y,m.z,q,side*.48+finger*.07,.58,Math.sin(a)*.25,.04,.30,.05,finger*.08);
 }
 actorMaterial(0);gl.uniform1f(loc.silhouette,0);
}
const OWN_MODEL={dato:'dato',vakho:'vakho',nino:'nino',tamar:'tamar',luka:'luka',ana:'ana',maia:'maia',hiker:'irakli',elene:'elene',other_elene:'elene',trail_horse:'saddled'},ROLE_MODEL={cow:'cow',horse:'horse',child:'elene'};
function actorAssetName(n){return OWN_MODEL[n.id]||ROLE_MODEL[n.role]||'stranger';}
function drawNpc(n,transform=0){const asset=actorAssets[actorAssetName(n)];if(!asset)return;
 const x=n.x,z=n.z,y=walkableHeight(x,z),walking=!!n.motion?.walking&&!transform&&!n.predatorId,q=n.motion?.heading||0,scale=1;
 const twitch=transform>0?Math.sin(transform*87)*.06:0,distort=transform>0?Math.max(.13,1-Math.max(0,transform-.50)*1.7):1;
 const sx=scale*distort*(1+transform*.20),sy=scale*distort*(1+transform*.42),sz=scale*distort;
 gl.uniform1f(loc.material,0);actorMaterial(0);gl.uniform1f(loc.silhouette,transform>0?Math.max(0,transform-.12)*.8:n.shade||0);gl.uniform1f(loc.outfit,0);if(asset.neck){gl.uniform3fv(loc.neck,asset.neck);gl.uniform1f(loc.gaze,transform||n.predatorId?0:n.motion?.gaze||0);}
 const tilt=transform>0?Math.sin(transform*45)*transform*.22:0;drawActor(asset,actorFrame(asset,walking,n.motion?.phase||worldTime),n,multiply(multiply(model(x+twitch,y,z,q,sx,sy,sz),rotateZ(tilt)),rotateX(n.predatorId?1.45:0)));gl.uniform1f(loc.silhouette,0);gl.uniform1f(loc.gaze,0);
}
// Those who lie at the stage, and the blood under them (src/aftermath.js). The file is fetched only on the way there.
const debrisMesh=upload(makeDebris());let fallen=null,bloodLoaded=null;const remains=new Map();
const bloodSkin=()=>bloodLoaded||={color:loadSurfaceImage('./assets/dead/blood.webp',4),normal:{ready:false}};
// Where somebody was taken in this game, and beside the bag of the missing hiker.
function drawRemains(){for(const o of game.objects){if(o.id!=='abandoned_bag'&&!game.victims.includes(o.id)||Math.hypot(o.x-game.x,o.z-game.z)>120||!sees(o.x,groundHeightAt(o.x,o.z),o.z,12))continue;const skin=bloodSkin();if(!skin.color.ready)continue;let r=remains.get(o.id);if(!r||r.x!==o.x||r.z!==o.z)remains.set(o.id,r={x:o.x,z:o.z,mesh:scene.leafMesh(stainMesh(makeRemains(o.x,o.z)))});scene.drawLaid(r.mesh,skin,18);}}
function wantFallen(){if(fallen||typeof fetch!=='function'||typeof Image==='undefined'||Math.hypot(game.x-RAVE.x,game.z-RAVE.z)>420)return;
 const skin={color:loadSurfaceImage('./assets/dead/fallen.webp',4),normal:loadSurfaceImage('./assets/dead/fallen_n.webp',9,true)},blood=bloodSkin();fallen={skin,blood,stains:scene.leafMesh(stainMesh())};
 fetch('./assets/dead/fallen.bin').then(r=>{if(!r.ok)throw Error('fallen unavailable');return r.arrayBuffer();}).then(b=>{const parts=unpackTrees(b);fallen.full=scene.leafMesh(layFallen(parts));fallen.lite=scene.leafMesh(layFallen(parts,true));}).catch(e=>console.warn(e.message));}
function drawRaveDJ(){if(Math.hypot(game.x-RAVE.x,game.z-RAVE.z)>260||!fallen?.full||!fallen.skin.color.ready)return;scene.drawLaid(scene.quality.light||loc!==scene.world?fallen.lite:fallen.full,fallen.skin,19);gl.uniform1f(loc.material,0);}
/** After the ground, laid over it. */
function drawStains(){const stage=fallen?.blood.color.ready&&Math.hypot(game.x-RAVE.x,game.z-RAVE.z)<220;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-8);if(stage)scene.drawLaid(fallen.stains,fallen.blood,18);drawRemains();gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(loc.material,0);}
// Filip wears a backpack and holds the sabre; without his left arm the sleeve is tied shut.
// Filip's body in motion: src/filip-moves.js decides the pose, once per step; it is laid over his skin only when he is drawn.
let filipMoves=null,filipLaid=false,lastStep=0;
const underFoot=(x,z)=>walkableHeight(x,z);
function moveFilip(dt){const body=actorAssets.filip;if(!body)return;filipMoves||=createFilipMoves(body.skeleton);advanceFilipMoves(filipMoves,game,dt,underFoot);filipLaid=false;}
function layFilip(){if(!filipLaid){layPose(gl,actorAssets.filip);filipLaid=true;}}
function drawWildlife(range,inView){gl.uniform1f(loc.material,0);actorMaterial(0);gl.uniform1f(loc.outfit,3);for(const a of wildlifeNear(wildlife,game,range)){const mesh=actorAssets[a.kind];if(mesh&&inView(a.x,animalHeight(a)+.6,a.z,1.6))draw({...mesh,...motionPose(a.motion)},model(a.x,animalHeight(a),a.z,a.heading));}gl.uniform1f(loc.outfit,0);}
function drawPlayer(who=game.survival){const body=actorAssets.filip;if(!body){drawPlayerFallback();return;}
 if(!filipMoves)moveFilip(0);layFilip();const at=filipMoves.place,riding=sled.active&&who===game.survival,stance=riding?multiply(sledMatrix(),model(0,0,0,Math.PI)):model(at.x,at.y,at.z,at.turn);
 gl.uniform1f(loc.material,0);actorMaterial(0);gl.uniform1f(loc.outfit,1);showWounds(who);draw(posedPart(body,who.armLost?'armLost':'whole'),stance);gl.uniform1f(loc.outfit,0);if(riding)return;
 gl.uniform1f(loc.material,12);draw(sabreMesh,multiply(multiply(stance,gripMatrix([sabreHold(filipMoves)],STILL)),model(0,0,0,0,.72,.72,.72)));gl.uniform1f(loc.material,0);
}
function showWounds(who=game.survival){const look=woundLook(who);gl.uniform1fv(loc.wounds,look.places);gl.uniform1f(loc.grime,look.grime);gl.uniform1f(loc.stump,look.stump);}
// The blade leaves the fist along the grip, its edge away from the palm.
const STILL={frame:0,nextFrame:0,blend:0};
function gripMatrix(grip,{frame,nextFrame,blend}){const at=k=>grip[frame][k].map((v,i)=>v+(grip[nextFrame][k][i]-v)*blend),unit=v=>{const n=Math.hypot(...v)||1;return v.map(c=>c/n);},[p,b,f]=[at(0),unit(at(1)),unit(at(2))],e=[b[1]*f[2]-b[2]*f[1],b[2]*f[0]-b[0]*f[2],b[0]*f[1]-b[1]*f[0]];return new Float32Array([...e,0,...b,0,...f,0,...p,1]);}
function rigidInverse(m){const t=[m[12],m[13],m[14]],row=k=>-(m[k*4]*t[0]+m[k*4+1]*t[1]+m[k*4+2]*t[2]);return new Float32Array([m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,row(0),row(1),row(2),1]);}
function drawPlayerFallback(){const y=game.y-1.75,q=modelHeadingForMovement(game.playerHeading),pose=playerPose(game,worldTime),step=Math.sin(pose.phase)*pose.motion*(game.sprinting?.62:.43),crouch=game.crouched?.22:0;
 actorMaterial(1,.27,.10,.46,.40);part(jacketSegment,game.x,y,game.z,q,0,.91-crouch,0,.66,.75,.38);part(jacketSegment,game.x,y,game.z,q,0,.83-crouch,0,.48,.18,.36);
 // Backpack, straps and collar are geometry and can be viewed from any direction.
 actorMaterial(1,.31,.12,.38,.36);part(packRound,game.x,y,game.z,q,0,.98-crouch,.27,.52,.60,.30);actorMaterial(0);part(packMesh,game.x,y,game.z,q,-.20,1.03-crouch,.43,.055,.56,.035);part(packMesh,game.x,y,game.z,q,.20,1.03-crouch,.43,.055,.56,.035);part(packMesh,game.x,y,game.z,q,0,1.29-crouch,.44,.42,.055,.03);
 part(jacketRound,game.x,y,game.z,q,0,1.57-crouch,0,.42,.20,.40);part(skinSegment,game.x,y,game.z,q,0,1.68-crouch,-.01,.31,.32,.30);part(hairRound,game.x,y,game.z,q,0,1.92-crouch,.01,.33,.12,.32);part(hairRound,game.x,y,game.z,q,0,1.75-crouch,.135,.30,.20,.08);for(const side of [-1,1])part(hairRound,game.x,y,game.z,q,side*.145,1.78-crouch,.035,.06,.18,.23);
 // Small 3D face details follow the character's heading.
 part(skinSegment,game.x,y,game.z,q,0,1.78-crouch,-.16,.08,.08,.09);for(const side of [-1,1]){part(skinSegment,game.x,y,game.z,q,side*.17,1.76-crouch,0,.055,.10,.07);part(hairRound,game.x,y,game.z,q,side*.065,1.83-crouch,-.157,.025,.023,.018);}
 for(const side of [-1,1]){const a=side*step;actorMaterial(1,.31,.49,.38,.42);limb(pantsSegment,game.x,y,game.z,q,side*.16,.96-crouch,0,.24,.45,.25,a);const kneeY=.96-crouch-.45*Math.cos(a),kneeZ=-.45*Math.sin(a);limb(pantsSegment,game.x,y,game.z,q,side*.16,kneeY,kneeZ,.21,.43,.22,a*.55);actorMaterial(0);part(bootsRound,game.x,y,game.z,q,side*.16,Math.max(.02,kneeY-.43),kneeZ-.08,.24,.16,.38);
 if(side===-1&&game.survival.armLost){actorMaterial(0);part(jacketSegment,game.x,y,game.z,q,side*.38,1.33-crouch,0,.20,.23,.22);continue;}actorMaterial(1,.18,.12,.24,.38);limb(jacketSegment,game.x,y,game.z,q,side*.39,1.55-crouch,0,.19,.42,.21,-a*.8);limb(jacketSegment,game.x,y,game.z,q,side*.40,1.15-crouch,Math.sin(a)*.2,.16,.34,.18,-a*.5);actorMaterial(0);part(skinSegment,game.x,y,game.z,q,side*.40,.73-crouch,Math.sin(a)*.2,.16,.18,.14);
 }
 actorMaterial(0);const motion=sabreMotion(game.combat),swing=motion.roll;const handX=game.x+Math.cos(q)*.46,handZ=game.z-Math.sin(q)*.46;draw(sabreMesh,multiply(model(handX,y+.76-crouch,handZ,q,.8,.8,.8),rotateZ(.2+swing)));
}
function drawFirstPersonSabre(projection){
 const motion=sabreMotion(game.combat);scene.beginHands(projection);actorMaterial(0);gl.uniform1f(loc.material,0);
 // While he climbs, his own arms: the same ones as seen from outside, with the eyes where his head is.
 if(game.climb){const body=actorAssets.filip;if(!body||!filipMoves||filipMoves.over>.3)return;layFilip();const [hx,hy,hz]=jointAt(body.skeleton,'head'),from=multiply(multiply(rotateX(-game.pitch),model(0,0,0,filipMoves.place.turn+game.yaw)),model(-hx,-hy-.14,.26-hz));
  gl.uniform1f(loc.outfit,1);showWounds();for(const side of game.survival.armLost?['r']:['l','r'])draw(posedArm(body,side),from);gl.uniform1f(loc.outfit,0);return;}
 const arm=actorAssets.filip?.arm;if(arm){
  // The same hand, sleeve and sabre as seen from outside, held in front of the eyes:
  // up when something is close, otherwise carried low and out of the way.
  const low=1-raised,step=(filipMoves?.phase||0)*Math.PI*4,hold=multiply(multiply(model(.32+low*.06+motion.x*.6+Math.sin(step*.5)*.008,-.40-low*.05+motion.y*.6+Math.abs(Math.sin(step*.5))*.012,-.74+motion.z*.6,.52,1,1,1),rotateZ(-.16-low*.12+motion.roll)),rotateX(-.30-low*1.22+motion.pitch)),still={frame:0,nextFrame:0,blend:0};
  gl.uniform1f(loc.material,12);draw(sabreMesh,multiply(hold,model(0,-.07,0,0,.72,.72,.72)));gl.uniform1f(loc.material,0);gl.uniform1f(loc.outfit,1);showWounds();
  if(game.survival.armLost&&actorAssets.filip.stump){const sway=Math.sin(game.distanceWalked*2.1)*.02;draw({...actorAssets.filip,...actorAssets.filip.stump,frame:1,nextFrame:1,blend:0},multiply(multiply(model(-.46,-.40+sway,-.78,.5,1,1,1),rotateX(2.1)),model(-.25,-1.36,-.07)));}
  draw({...actorAssets.filip,...arm,...still},multiply(hold,rigidInverse(gripMatrix(actorAssets.filip.grip,still))));if(actorAssets.hand){gl.uniform1f(loc.outfit,2);draw({...actorAssets.hand,...still},hold);}gl.uniform1f(loc.outfit,0);return;}
 gl.uniform3fv(loc.tint,[.28,.29,.30]);draw(jacketSegment,model(.74+motion.x*.35,-1.13+motion.y,-1.05+motion.z,0,.23,.55,.24));gl.uniform3fv(loc.tint,[.55,.5,.47]);draw(skinSegment,model(.67+motion.x,-.78+motion.y,-1.12+motion.z,0,.15,.18,.15));gl.uniform3fv(loc.tint,NO_TINT);gl.uniform1f(loc.material,12);draw(sabreMesh,multiply(multiply(model(.60+motion.x,-.86+motion.y,-1.35+motion.z,0,.82,.82,.82),rotateZ(-.12+motion.roll)),rotateX(.35+motion.pitch)));gl.uniform3fv(loc.tint,NO_TINT);
}
const mapCache=makeMapCache(()=>document.createElement('canvas')),mapPaper=new Image();mapPaper.onload=()=>{if(game.mode==='map')drawMap();};mapPaper.src='./assets/ui/paper.jpg';
let airInside=1,nearestThreat=Infinity,raised=0,deaths=0;const trail=[];game.trail=trail;
function drawMap(){drawPaperMap({steps:followingSteps(trail,game),canvas:$('full-map'),cache:mapCache,paper:mapPaper,game,cursor:mapCursor});if(wantedLocation)showCoordinates();}
function drawMiniMap(){drawSmallMap($('mini-map'),mapCache,game,game.monsters.filter(m=>chasingBehind(m,game)));}
// Under a roof the black fog stays outside.
function darkBank(){const f=game.blackFog,look=blackFogLook(f,groundHeightAt(f.x,f.z));look.thick*=airInside;return look;}
function updateFog(dt){
 airInside+=((game.inBunker?0:1)-airInside)*(1-Math.exp(-3*dt));
 const fog=game.fog;fog.target=game.inBunker?0:Math.max(fogStrengthAt(game.x,game.z),encounterDirector.fogRemaining>0?.72:0);
 fog.strength+=(fog.target-fog.strength)*(1-Math.exp(-1.8*dt));
 if(fog.strength>.3&&!fog.notified){if(ui.full)message('The fog is closing in',3);fog.notified=true;}
 if(fog.strength<.08)fog.notified=false;
 // World-space fog and precipitation are rendered with the scene.
}
const cabinMesh=upload(makeCabinGeometry()),clothMesh=upload(makeClothGeometry()),hullMesh=upload(makeHullGeometry()),doorMesh=upload(makeDoorGeometry()),oldDoorMesh=upload(makeOldDoorGeometry()),yokeMesh=upload(makeYokeGeometry()),bulbMesh=upload(makeLightsGeometry()),dialMesh=upload(makeDialsGeometry());
// Dead of night, the moon behind torn cloud.
const PROLOGUE_WEATHER={hour:1.4,type:'cloudy',cloud:.42,rain:0,snow:0,wind:.6,flash:0};
const planeMatrix=()=>{const gone=prologue.plane;return multiply(model(planeBase.x,planeBase.y-gone*.10,planeBase.z-gone),multiply(rotateZ(-Math.min(.5,gone*.02)),rotateX(-Math.min(.22,gone*.006))));};
function drawPlane(shadow){const at=planeMatrix(),p=prologue,inside=p.stage!=='fall'||p.stepTime<1.5,power=p.engine>.02?p.lights:0;actorMaterial(0);gl.uniform1f(loc.material,0);draw(hullMesh,at);if(!inside)return;
 if(!shadow)gl.uniform1f(loc.material,16);draw(cabinMesh,at);draw(doorMesh,p.open?multiply(at,model(.10,.02,-1.42)):at);for(const s of [-1,1])draw(yokeMesh,multiply(at,multiply(model(s*.46,1.02,-5.72),rotateZ(Math.sin(p.time*.7)*.22+(p.open?.5:0)))));if(!shadow)gl.uniform1f(loc.material,17);draw(clothMesh,at);
 if(scene.instanced&&things.color.ready&&p.stage!=='fall')withThings(()=>{for(const [name,x,y,z,turn,scale] of CARGO)if(thingMeshes[name]){let t=objectLooks.get('cargo'+z);if(!t){t={name,scale,turn,x:planeBase.x+x,y:planeBase.y+y,z:planeBase.z+z};objectLooks.set('cargo'+z,t);}drawThing(t);}});gl.uniform1f(loc.material,0);
 if(shadow)return;gl.uniform1f(loc.material,10);gl.uniform3fv(loc.tint,NO_TINT.map(()=>.03+1.1*power));draw(bulbMesh,at);gl.uniform3fv(loc.tint,NO_TINT.map(()=>.02+.35*power));draw(dialMesh,at);gl.uniform3fv(loc.tint,NO_TINT);gl.uniform1f(loc.material,0);}
function drawFalling(){const p=prologue,body=actorAssets.filip,t=p.stepTime;gl.uniform1f(loc.material,0);actorMaterial(0);
 if(body){filipMoves||=createFilipMoves(body.skeleton);skyFall(filipMoves,t);layPose(gl,body);filipLaid=false;gl.uniform1f(loc.outfit,1);draw(posedPart(body,'whole'),multiply(multiply(model(game.x,game.y,game.z,modelHeadingForMovement(game.yaw)+Math.PI),multiply(rotateX(1.22+Math.sin(t*1.9)*.22),rotateZ(Math.sin(t*1.37)*.38))),model(0,-1,0)));gl.uniform1f(loc.outfit,0);}
 const f=p.figure,man=actorAssets.stranger;if(!f||!man||f.fade<=0)return;const x=planeBase.x+p.startX+f.x,z=planeBase.z+p.startZ+f.z;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(loc.opacity,f.fade);gl.uniform1f(loc.silhouette,.72);draw(actorFrame(man,false,0),model(x,game.y-10,z,Math.atan2(game.x-x,game.z-z)));gl.uniform1f(loc.outfit,0);gl.uniform1f(loc.silhouette,0);gl.uniform1f(loc.opacity,1);gl.disable(gl.BLEND);}
function introAir(){const p=prologue,falling=p.stage==='fall',air=atmosphere(PROLOGUE_WEATHER,falling?cloudAt(ALTITUDE-p.fallen)*.8:0);if(falling)return {...air,color:air.color.map(v=>v*1.5)};
 const warm=p.lights*(p.engine>.02?1:0),fade=(v,w)=>v.map((c,i)=>c*1.15+w[i]*warm);return {...air,color:air.color.map(v=>v*2.4),sky:fade(air.sky,[.34,.215,.115]),ground:fade(air.ground,[.15,.10,.058])};}
const winterMeshes=Object.fromEntries(Object.entries(WINTER_VISUALS).map(([name,make])=>[name,upload(make())]));
const runBoards=upload(makeRunBoards()),runLogs=upload(makeRunLogs()),RUN_MARKS=RUN.filter((_,i)=>i%60===0);
const hearthMesh=upload(makeHearth()),plainMaterial=()=>gl.uniform1f(loc.material,0);
let hearthRing=null;function hearthStones(x,y,z){if(!hearthRing){hearthRing=scene.instances();scene.fill(hearthRing,Array.from({length:9},(_,i)=>{const a=i*.698+.13*Math.sin(i*5),s=.27+.06*Math.sin(i*3.7);return [x+Math.cos(a)*.40,y-.03,z+Math.sin(a)*.40,s,Math.cos(i*2.1),Math.sin(i*2.1),.8,0];}).flat());}return hearthRing;}
const winterTurn=o=>o.id==='winter_scale'||o.kind==='supper'||o.visual==='washing'||o.id==='winter_seat'||o.kind==='passage'?0:Math.sin(o.x*.7+o.z)*.18;
// Things built of plain boxes, with grain and stains laid over them by the shader.
const crafted=()=>{useSurface('wood');gl.uniform1f(loc.material,14);};
function drawWinter(o){if(o.id==='winter_sledge'&&(sled.active||sled.parked))return;if(o.kind==='hideout'){if(hiding.spot!==o&&scene.instanced&&thingMeshes.cabinet){let t=objectLooks.get(o.id);if(!t){t={name:'cabinet',scale:.93,x:o.inX,z:o.inZ,y:groundHeightAt(o.inX,o.inZ)-.05,turn:o.turn};objectLooks.set(o.id,t);}withThings(()=>drawThing(t));return;}crafted();draw(winterMeshes.wardrobe,model(o.inX,groundHeightAt(o.inX,o.inZ),o.inZ,o.turn));gl.uniform1f(loc.material,0);return;}const p=PROPS[o.id],x=o.x+(o.visual==='wreck'?0:p?.dx||0),z=o.z+(o.visual==='wreck'?0:p?.dz||0);crafted();const seats=o.visual==='table'&&scene.instanced&&thingMeshes.chair,turn=winterTurn(o),floor=groundHeightAt(x,z);draw(winterMeshes[seats?'tableAlone':o.visual],model(x,floor,z,turn));gl.uniform1f(loc.material,0);
 if(seats){let t=objectLooks.get(o.id);if(!t){const c=Math.cos(turn),k=Math.sin(turn);t=[-1,1].flatMap(side=>[-1.1,0,1.1].map(a=>{const b=side*.86;return {name:'chair',scale:.98,x:x+a*c+b*k,z:z-a*k+b*c,y:floor-.02,turn:turn+(side>0?Math.PI:0)+a*.04};}));objectLooks.set(o.id,t);}withThings(()=>t.forEach(drawThing));}
 if(o.visual==='wreck'){const hx=o.x+p.dx,hz=o.z+p.dz;draw(hullMesh,multiply(model(hx,groundHeightAt(hx,hz)+.25,hz),multiply(rotateX(.06),rotateZ(-.09))));}}
function drawFeast(o){const y=groundHeightAt(o.x,o.z),scanned=scene.instanced&&thingMeshes.chair;crafted();draw(winterMeshes[scanned?'tableAlone':'table'],model(o.x,y,o.z,0));gl.uniform1f(loc.material,0);if(!scanned)return;
 let t=objectLooks.get(o.id);if(!t){t=[[-1.1,-.9,0],[0,-.9,0],[1.1,-.9,0],[-1.1,.9,Math.PI],[0,.9,Math.PI],[1.1,.9,Math.PI],[-2.1,0,Math.PI/2],[2.2,0,-Math.PI/2]].map(([dx,dz,turn])=>({name:'chair',scale:.98,x:o.x+dx,z:o.z+dz,y:y-.02,turn}));objectLooks.set(o.id,t);}withThings(()=>t.forEach(c=>{if(!ending.active||c!==t[7])drawThing(c);}));}
// The other Filip, and those round the table (src/ending.js).
function drawCast(main){
 if(ending.stage==='table'){for(const m of guests)drawMonster(m);return;}
 if(!['woods','chase','wardrobe','opened'].includes(ending.stage))return;
 if(ending.me)drawMonster(ending.me);if(ending.filip&&!ending.filip.hidden)drawPlayer(FRESH);}
const pathWax={name:'candle',scale:1,x:0,y:0,z:0,turn:0};
function drawObject(o){if(o.visual==='none')return;if(o.id===LEFT_OBJECT.id&&!o.hidden&&o.visual!=='supper'&&scene.instanced&&thingMeshes.candle)withThings(()=>drawThing(Object.assign(pathWax,{x:o.x+.42,z:o.z+.2,y:groundHeightAt(o.x,o.z)})));if(o.visual==='feast'){if(!o.hidden)drawFeast(o);return;}if(winterMeshes[o.visual]&&!o.hidden){drawWinter(o);return;}if(o.kind==='npc'){if(!o.hidden&&visibleNpc(o,game.story)&&!game.victims.includes(o.id)&&Math.hypot(o.x-game.x,o.z-game.z)<360){drawNpc(o);if(o.id==='nino'&&thingMeshes.lantern&&scene.instanced){const h=handLamp();if(h){let t=objectLooks.get('hand');if(!t)objectLooks.set('hand',t={name:'lantern',scale:.9,turn:.3});Object.assign(t,{x:h.x,y:h.y-.17,z:h.z});thingLists.delete(t);withThings(()=>{gl.uniform1f(loc.metal,.7);drawThing(t);gl.uniform1f(loc.metal,0);});}}if(o.id==='tamar'){const fx=o.x+1.4,fz=o.z+.4,fy=groundHeightAt(fx,fz);const stones=hearthStones(fx,fy,fz);gl.uniform1f(loc.material,2);if(forestMeshes.stone0)scene.drawInstances(forestMeshes.stone,stones);crafted();draw(hearthMesh,model(fx,fy,fz,.6));plainMaterial();}}return;}if(o.hidden)return;if(o.collected)return;const y=groundHeightAt(o.x,o.z),x=o.x,z=o.z;let mesh=supplyMesh,w=.9,h=.55,d=.65;
 if(LOOKS[o.visual]&&drawLook(o,LOOKS[o.visual])){return;}
 if(o.visual==='cover'){const big=environmentMeshes.boulder_01;if(big){gl.uniform1f(loc.material,2);draw(big,model(x,y-.35,z,x,5.2,5.2,5.2));gl.uniform1f(loc.material,0);return;}gl.uniform1f(loc.material,2);draw(stoneMesh,model(x,y,z,.3,5,3.4,3));gl.uniform1f(loc.material,0);return;}
 if(o.visual==='climb'){useSurface('wood');draw(gearMesh,model(x,y+1.5,z,0,.3,3,.3));draw(paperMesh,model(x,y+2.8,z,0,1,.28,.3));gl.uniform1f(loc.material,0);return;}
 if(o.visual==='camp')return;
 if(o.visual==='door'){const lean=multiply(model(x,y-.18,z,-.22),multiply(rotateX(-.30),rotateZ(.13)));crafted();draw(oldDoorMesh,lean);gl.uniform1f(loc.material,0);return;}
 if(o.visual==='bag'){mesh=packRound;w=1.0;h=.8;d=.6;}else if(o.visual==='medical')mesh=medicalMesh;else if(o.visual==='water'){mesh=waterMesh;w=.35;h=.8;d=.35;}else if(o.visual==='battery')mesh=batteryMesh;else if(['map','photo','note'].includes(o.visual)){mesh=paperMesh;w=1.1;h=.15;d=.8;}else if(['gear','camera','lamp','radio'].includes(o.visual))mesh=gearMesh;else if(o.visual==='stone'){mesh=stoneMesh;w=.4;h=.35;d=.4;}
 if(o.visual==='phone'){draw(gearMesh,model(x,y+.03,z,.5,.42,.05,.8));const lit=.10+.75*phoneGlow(worldTime);gl.uniform1f(loc.material,10);gl.uniform3fv(loc.tint,[lit*.62,lit*.78,lit]);draw(screenMesh,model(x,y+.08,z,.5,.36,.02,.72));gl.uniform3fv(loc.tint,NO_TINT);gl.uniform1f(loc.material,0);return;}
 draw(mesh,model(x,y+.05,z,.22,w,h,d));if(o.visual==='medical'){draw(redMesh,model(x,y+h+.06,z,0,.55,.08,.15));draw(redMesh,model(x,y+h+.07,z,0,.15,.08,.55));}
}
// Label and the key for whichever device is in use.
function actionPrompt(near,ledge){const s=game.survival;
 if(game.climb)return game.climb.type==='rock'?['W + A / D','Stick up + left / right','Climb hand over hand']:['W','Stick up','Climb'];
 if(game.inBunker)return game.knock.phase==='waiting'?['E','RB','Answer, or stay quiet']:near?['E','RB',calmTitle(near.title)]:['','',''];
 if(hiding.spot)return hiding.holding||hiding.breath<.98||searcher()<NEAR+5?['Ctrl','LT',(hiding.spent?'Breathe ':'Hold your breath ')+breathDots(hiding)]:['E','RB','Step out'];
 if(claps.phase==='waiting')return ['E','RB','Clap back, or stay quiet'];
 if(faceInReach())return ['E','RB','Look at its face'];
 if(game.shot)return ['','',''];
 if(!isHunted()&&canShoot(game))return ['E','RB','Look through the camera'];
 if(canKnock(doors,game))return ['E','RB','Knock back '+'●'.repeat(doors.said)];
 if(sled.active)return sled.phase==='look'?['E','RB','Get off']:['','',''];
 if(game.hidden)return ['','','Hidden'];if(s.healing>0)return ['','','Applying first aid'];
 if(near)return ['E','RB',calmTitle(near.title)];if(ledge)return ['Ctrl + Space','LT + A','Climb'];return ['','',''];
}
function updateHud(){const s=game.survival,inv=s.inventory;$('health-bar').style.width=s.health+'%';$('stamina-bar').style.width=s.stamina+'%';$('battery-bar').style.width=s.battery+'%';$('health-text').textContent=Math.round(s.health);$('stamina-text').textContent=Math.round(s.stamina);$('battery-text').textContent=Math.round(s.battery);
 const health={HEALTHY:'Healthy',INJURED:'Injured',CRITICAL:'Badly hurt'}[healthStatus(s)];$('health-state').textContent=s.armLost?health+', left arm lost':health;$('movement-status').textContent=sled.active?'ON THE SLEDGE':game.sprinting?'RUNNING':game.crouched?'SNEAKING':game.moving?'WALKING':'STANDING';$('light-state').textContent=['Light off','Flashlight','Night vision'][s.lightMode];
 $('inventory-line').textContent=[['First aid',inv.medkit],['Food',inv.energy],['Water',inv.water],['Stones',inv.stones],['Batteries',inv.battery]].filter(([,n])=>n>0).map(([name,n])=>name+' '+n).join('   ');$('clue-count').textContent=`${game.clues.length} / 3`;const next=MISSIONS.find(m=>missionKnown(m,game.missions)&&!game.missions.completed.includes(m.id));$('active-mission').textContent=next?next.title:'Nothing left to do up here';
 const busy=hiding.spot||sled.active,near=busy?null:nearestInteractable(availableObjects(),game.x,game.z),ledge=!near&&!busy&&game.grounded&&!game.climb?findRockLedge({x:game.x,z:game.z,feetY:game.y-1.75,yaw:game.yaw,terrain:groundHeightAt,collision:rockCollision}):null;ui.action(...actionPrompt(near,ledge));$('grab-prompt').classList.toggle('hidden',!game.grab);if(game.grab)$('grab-count').textContent='●'.repeat(Math.min(3,game.grab.presses))+'○'.repeat(Math.max(0,3-game.grab.presses));$('night-vision').classList.toggle('hidden',s.lightMode!==2);
 ui.update(game,{threat:nearestThreat,missionId:next?.id||'',zone:zoneName(game.x,game.z),lookingAt:!!near});
}
// The title looks out over the valley by moonlight, whatever the saved hour.
// The photographed greens, darkened toward the cold woods of the trailer.
const NEEDLES=[.50,.60,.58],HERBS=[.44,.46,.40];
const TITLE_WEATHER={hour:23.4,type:'cloudy',cloud:.42,rain:0,snow:0,wind:.25,flash:0};let swayClock=0;
// The room with the table, high above the ground like the plane, so that nothing of the world reaches it.
const HOUSE_AIR={hour:0,type:'cloudy',cloud:1,rain:0,snow:0,wind:0,flash:0},houseBase={x:HOME.x,y:groundHeightAt(HOME.x,HOME.z)+400,z:HOME.z};let rooms=null;
function houseAir(){const a=atmosphere(HOUSE_AIR),k=.25+.75*house.light;return {...a,color:[0,0,0],sky:[.060,.047,.035].map(v=>v*k),ground:[.040,.028,.018].map(v=>v*k),fog:[.004,.0034,.003],glow:[0,0,0],density:.004,shafts:0};}
function furnish(){if(rooms)return rooms;const canvas=document.createElement('canvas'),skin={color:loadSurfaceImage('',4),normal:{ready:false}},write=()=>{paintWriting(canvas,'"Kavkaz Hand","Kavkaz Hand Ext",cursive');gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,skin.color.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);skin.color.ready=true;};
 write();document.fonts?.load?.('40px "Kavkaz Hand"').then(write,()=>{});const seat=makeSeatThings();
 return rooms={skin,room:upload(makeRoom()),stone:upload(makeHearthWall()),door:upload(makeInnerDoor()),night:upload(makeNight()),silver:upload(makeSilver()),ware:upload(makeTableware()),coats:upload(makeCoats()),bed:upload(makeBedding()),hook:upload(makeBigHook()),pipe:upload(makePipe()),glass:upload(makeGlasses()),pencil:upload(seat.pencil),books:upload(seat.books),papers:scene.leafMesh(makePapers()),box:scene.leafMesh(makeCardBox()),names:Object.fromEntries(['ZAZA','MZIA','ETERI','SANDRO','FILIP'].map(n=>[n,scene.leafMesh(makeNameCard(n))])),
  things:STANDING.map(([name,x,y,z,turn,scale])=>({name,scale,turn,x:houseBase.x+x,y:houseBase.y+y,z:houseBase.z+z})),chairs:PLACES.map(p=>p.chair&&{name:'chair',scale:1,x:0,y:houseBase.y,z:0,turn:0}),sheet:scene.instances()};}
function drawHouse(shadow){const r=furnish(),b=houseBase,at=model(b.x,b.y,b.z),metal=k=>gl.uniform1f(loc.metal,k),paper=(mesh,place)=>{scene.fill(r.sheet,place);scene.drawInstances(mesh,r.sheet,{skin:r.skin});},here=[b.x,b.y,b.z,1,1,0,1,0];
 crafted();draw(r.room,at);draw(r.door,multiply(at,model(-.51,0,ROOM.halfZ,house.open?-.62*Math.min(1,Math.max(0,house.time-2.8)):0)));draw(r.ware,at);useSurface('wall');draw(r.stone,at);gl.uniform1f(loc.material,17);draw(r.coats,at);draw(r.bed,at);gl.uniform1f(loc.material,0);
 metal(.5);draw(r.silver,at);draw(r.hook,at);metal(.4);draw(r.pipe,at);metal(0);
 PLACES.forEach((p,i)=>{const t=r.chairs[i];if(!t)return;const c=chairAt(house,i);if(c.gone)return;const x=b.x+c.x,z=b.z+c.z;if(t.x!==x||t.z!==z||t.turn!==c.turn){Object.assign(t,{x,z,turn:c.turn});const list=thingLists.get(t);if(list)scene.fill(list,placeOf(t));}
  if(p.id==='shelf'||p.id==='books'){crafted();draw(r[p.id==='shelf'?'pencil':'books'],model(x,b.y,z,c.turn));gl.uniform1f(loc.material,0);}});
 if(scene.instanced){if(things.color.ready)withThings(()=>{for(const t of r.things)if(thingMeshes[t.name]){metal(METAL[t.name]||0);drawThing(t);}metal(0);for(const [i,t] of r.chairs.entries())if(t&&thingMeshes.chair&&!chairAt(house,i).gone)drawThing(t);});
  gl.uniform1f(loc.material,0);paper(r.papers,here);if(!house.hand)paper(r.box,here);
  for(const p of PLACES){const name=house.at[p.id];if(!name)continue;const turn=p.chair?Math.atan2(p.chair[0]-p.x,p.chair[1]-p.z):0;paper(r.names[name],[b.x+p.card[0],b.y+.772+(p.id==='dish'?.02:0),b.z+p.card[1],1,Math.cos(turn),Math.sin(turn),1,0]);}
  gl.uniform1f(loc.assetMode,0);gl.uniform1f(loc.assetNormalOn,0);}
 gl.uniform1f(loc.material,0);if(shadow)return;
 gl.uniform1f(loc.material,10);draw(r.night,at);gl.uniform1f(loc.material,0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(loc.opacity,.30);draw(r.glass,at);gl.uniform1f(loc.opacity,1);gl.depthMask(true);gl.disable(gl.BLEND);}
const houseLights=now=>houseLamps(house,now*.001).slice(0,scene.lightCount).map(l=>({at:[houseBase.x+l.x,houseBase.y+l.y,houseBase.z+l.z,l.reach],tint:[...l.color.map(v=>v*l.power),.8],room:[0,0,0]}));
const candleAir=createParticles();function drawFlames(eye){const k=house.light,steady=k<.08?[]:[...WICKS.map((w,i)=>[...w,.034,i]),[2.44,.56,2.70,.028,2]].map(([x,y,z,size,i])=>({x:houseBase.x+x,y:houseBase.y+y,z:houseBase.z+z,size:size*Math.min(1,.45+k*.6),kind:KIND.wick,seed:i*.31,strength:1}));
 scene.drawPuffs(packParticles(candleAir,eye,steady));scene.drawAir(AIR.dust.list,{...AIR.dust,strength:.35,share:scene.quality.air*.6,time:swayClock});loc=scene.world;}
/** Everything solid in the world. Shadow passes draw only what stands near. */
function drawScene({shadow='',showPlayer,x,z,title,now,inView=sees}){
 const near=(o,d)=>Math.hypot(o.x-x,o.z-z)<d,main=!shadow,plain=()=>{gl.uniform1f(loc.material,0);};actorMaterial(0);plain();
 if(house.active){if(shadow!=='far')drawHouse(shadow);return;}
 if(shadow==='far'){if(prologue.active)return;for(const name of ['wall','tower','roof'])draw(sceneryLayerMeshes[name]);drawRocks('far',x,z,inView);bindPair(farTrees,12,5);gl.uniform1f(loc.material,9);if(farTrees.color.ready)for(const k of CONIFERS)scene.drawInstances(forestMeshes[k+'_broad'],planted['broad_'+k]);plain();return;}
 if(prologue.active){drawPlane(shadow);if(prologue.stage!=='fall'){if(main)scene.drawSky();return;}}
 draw(staticMeshes[1]);if(near(RAVE,main?700:120)){crafted();draw(raveMesh);draw(debrisMesh);useSurface('wood');draw(raveDeckMesh);plain();drawRaveDJ();}
 if(!title&&RUN_MARKS.some(p=>near(p,main?330:90))){crafted();draw(runBoards);useSurface('bark');draw(runLogs);plain();}
 for(const name of ['wall','tower','roof','wood']){useSurface(name);draw(sceneryLayerMeshes[name]);}draw(frameMesh);plain();draw(paneMesh);
 if(main&&unease.window&&!title){const w=unease.window,flicker=.86+.09*Math.sin(now*.0021)+.05*Math.sin(now*.0117);gl.uniform1f(loc.material,10);gl.uniform3fv(loc.tint,NO_TINT.map(()=>.30*w.level*flicker));for(const face of [-1,1])draw(litPane,model(w.x+5.6,groundHeightAt(w.x,w.z)+PANE.y+.03,w.z+face*6.5,0,PANE.w-.06,PANE.h-.06,.08));gl.uniform3fv(loc.tint,NO_TINT);plain();}
 // The last house of the village still has a light on, until everybody there has a place.
 if(main&&!title&&!game.missions.flags.includes('dinner_out')&&near(HOME,700)){gl.uniform1f(loc.material,10);gl.uniform3fv(loc.tint,NO_TINT.map(()=>.24*(.94+.06*Math.sin(now*.0017))));for(const dx of WINDOWS)draw(litPane,model(HOME.x+dx,groundHeightAt(HOME.x,HOME.z)+PANE.y+.03,HOME.z+6.5,0,PANE.w-.06,PANE.h-.06,.08));gl.uniform3fv(loc.tint,NO_TINT);plain();}
 drawRocks(shadow,x,z,inView);
 drawThings(t=>near(t,main?scene.quality.scan*1.4:30)&&(t.inside?near(t,26):true)&&inView(t.x,t.y+.6,t.z,1.6));
 useSurface('concrete');draw(bunkerMesh);useSurface('bark');
 if(main){
  for(const kind of ['bareA','bareB']){scene.drawInstances(forestMeshes[kind],planted[kind],{sway:.5});scene.drawInstances(forestMeshes[kind+'Far'],planted[kind+'Far']);}
  gl.uniform1f(loc.material,13);for(const k of CONIFERS)scene.drawInstances(forestMeshes[k+(scene.quality.light?'_trunk_lite':'_trunk')],planted[k],{sway:1,skin:barks[k],edge:firEdge});gl.uniform1f(loc.assetMode,0);gl.uniform1f(loc.assetNormalOn,0);
  const {grass,meadow,light}=scene.quality,sprouts=(layer,name,options)=>{for(const t of undergrowth[layer])if(t.lists[name]&&Math.hypot(t.x-x,t.z-z)<options.fade+t.r&&sees(t.x,t.y,t.z,t.r))scene.drawInstances(forestMeshes[options.mesh||(light&&forestMeshes[name+'_lite']?name+'_lite':name)],t.lists[name],options);};
  gl.uniform1f(loc.material,2);sprouts('near','pebble',{fade:grass,share:light?.4:1});gl.uniform1f(loc.material,13);for(let i=0;i<4;i++)sprouts('near','stone'+i,{fade:grass,share:light?.45:1,skin:litterSkins.stones});sprouts('far','stone',{fade:meadow,skin:litterSkins.stones,mesh:'boulderA'});for(const name of LITTER)sprouts('far',name,{fade:scene.quality.litter,skin:skinOf(name)});gl.uniform1f(loc.assetMode,0);gl.uniform1f(loc.assetNormalOn,0);
  // Nearest first and the ground after what stands on it, so little is painted twice.
  loc=scene.enter('leaf');bindPair(limbs,12,5);gl.uniform3fv(loc.tint,NEEDLES);for(const k of CONIFERS)scene.drawInstances(forestMeshes[k+(light?'_mid':'')],planted[k],{sway:1,edge:firEdge});
  bindPair(under,12,5);gl.uniform3fv(loc.tint,HERBS);for(const name of ['fern','grass','dry','bents','shrub','nettle'])sprouts('near',name,{sway:name==='fern'||name==='shrub'?1:3,fade:grass,share:light?.45:1});sprouts('far','clump',{sway:2,fade:meadow});
  if(farTrees.color.ready){loc=scene.enter('picture');bindPair(farTrees,4,9);gl.uniform3fv(loc.tint,NEEDLES);CONIFERS.forEach((k,row)=>{gl.uniform1f(loc.row,row);scene.drawInstances(forestMeshes.firPicture,planted[k+'Far'],{edge:firEdge});});}
  bindPair(forestFloor,1,5);
  loc=scene.enter('ground');const fine=scene.governor.level===0&&peaks;for(const range of visibleRanges(ground.chunks,sees,fine?'plain':'count'))draw({...staticMeshes[0],...range});if(fine)for(const range of visibleRanges(peaks.chunks,sees))draw({...peaks,...range});
  loc=scene.enter('world');drawStains();scene.drawSky();
 }else{scene.drawInstances(forestMeshes.bareAFar,planted.shade_bare);for(const k of CONIFERS)scene.drawInstances(forestMeshes[k+'_trunk_lite'],planted['shade_'+k]);bindPair(limbs,12,5);gl.uniform1f(loc.material,9);for(const k of CONIFERS)scene.drawInstances(forestMeshes[k+'_lite'],planted['shade_'+k]);}
 plain();
 if(prologue.active){if(!shadow)drawFalling();return;}
 if(title){if(main&&Math.sin(now*.00011+1)>.1)drawMonster({x:START.x-9,z:START.z-52,heading:Math.PI,phase:0,state:'watch'},true);return;}
 for(const object of game.objects)if(near(object,main?700:60)&&inView(object.x,groundHeightAt(object.x,object.z)+1.5,object.z,6))drawObject(object);
 if(main&&game.noise&&game.noise.flight>0){const n=game.noise,t=1-n.flight/.65,sx=n.fromX+(n.x-n.fromX)*t,sz=n.fromZ+(n.z-n.fromZ)*t,sy=n.fromY+(groundHeightAt(n.x,n.z)-n.fromY)*t+Math.sin(t*Math.PI)*2;gl.uniform1f(loc.material,2);draw(stoneMesh,model(sx,sy,sz,0,.25,.25,.25));plain();}
 if(main&&game.apparition&&game.weather.flash>.08){const a=game.apparition;drawMonster({...a,heading:Math.atan2(game.x-a.x,-(game.z-a.z)),phase:0,state:'watch'},true);}
 if(main&&game.missionApparition){const a=game.missionApparition,fade=Math.sin(Math.PI*(1-a.remaining/(a.duration||5)));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(loc.opacity,Math.max(0,fade)*.65);drawMonster({...a,heading:Math.atan2(game.x-a.x,-(game.z-a.z)),phase:0,state:'watch'},true);gl.uniform1f(loc.opacity,1);gl.depthMask(true);gl.disable(gl.BLEND);}
 if(game.watcher.figure&&(main||game.watcher.figure.fade>.9)){const f=game.watcher.figure;if(main){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(loc.opacity,Math.max(0,f.fade));}drawNpc({id:'watcher',role:f.role,shade:.55,x:f.x,z:f.z,motion:{heading:f.heading,phase:0,walking:false}});if(main){gl.uniform1f(loc.opacity,1);gl.disable(gl.BLEND);}}
 if(ending.active){drawCast(main);return;}
 if(game.shot&&game.shot.time>.35)for(const f of game.shot.figures){if(f.who)drawNpc(f.body);else drawMonster(f.body);}
 if(game.call.figure&&near(game.call.figure,main?300:60))drawMonster(game.call.figure);
 drawSled(near);
 for(const monster of game.monsters){if(sled.active&&monster.state!=='dead'||blackFogAt(game.blackFog,monster.x,monster.z)>.55&&Math.hypot(monster.x-game.x,monster.z-game.z)>7)continue;if(main)drawGroundMist(monster);if((main||(near(monster,70)&&monster.state!=='transforming')))drawMonster(monster);}
 drawWildlife(main?320:45,inView);
 if(showPlayer&&shadow!=='lamp')drawPlayer();
}
/** Where his eyes are on the sledge, in front of his own face. */
function sledEyes(){if(!filipMoves||!actorAssets.filip)return [sled.x,sled.y+1.2,sled.z];const [hx,hy,hz]=jointAt(actorAssets.filip.skeleton,'head'),m=multiply(sledMatrix(),model(-hx,hy+.13,-hz-.17));return [m[12],m[13],m[14]];}
let last=0,lastHud=0;
// One step of the game, never longer than a twentieth of a second.
function step(dt){applyInput(dt);if(sled.active&&game.mode!=='playing')sounds.setSled(0);updateLessons(dt);const wasInside=game.inBunker;game.inBunker=!!insideBunker(game.x,game.z);if(game.mode==='playing'&&game.inBunker&&!wasInside){const made=enterShelter(bed,game);if(made){recordMissionFlag(game,made);syncPresence(game);}if(onShelf(help,game)){addItem(game.survival,'medkit');addItem(game.survival,'energy');message('On the shelf: bandages, and something to eat. “Not from the pot”',5);}}if(game.mode==='playing'&&game.inBunker){const way=WAYS.find(w=>w.inside&&Math.abs(w.x-game.x)<4&&Math.abs(w.z-game.z)<4);if(way)recordMissionFlag(game,way.id);const firstBunker=recordMissionFlag(game,'bunker');if(firstBunker)queueMissionScene(game.missions,'bunker');const escapedSignal=game.missions.flags.includes('radio')&&recordMissionFlag(game,'signal_shelter');if(firstBunker||escapedSignal){announceMissions();saveProgress(game,previewMode);}}if(game.mode==='playing'){const deadBefore=game.monsters.filter(m=>m.state==='dead').length;if(advanceSwing(game.combat,game,game.monsters,dt)>0){const killed=game.monsters.filter(m=>m.state==='dead').length>deadBefore;message(killed?'It does not get up':game.combat.lastResult==='DOWN'?'It is down. Not for long':'It staggers',game.combat.lastResult==='DOWN'?3:1.4);sounds.event('hit');{const m=game.monsters.reduce((a,b)=>!a||Math.hypot(b.x-game.x,b.z-game.z)<Math.hypot(a.x-game.x,a.z-game.z)?b:a,null);if(m){const d=Math.hypot(m.x-game.x,m.z-game.z)||1;bleed(particles,m.x-(m.x-game.x)/d*.3,walkableHeight(m.x,m.z)+1.15,m.z-(m.z-game.z)/d*.3,(m.x-game.x)/d,(m.z-game.z)/d);}}if(killed){if(!game.monsters.some(m=>m.state!=='dead'))encounterDirector.active=null;encounterDirector.remaining=Math.max(encounterDirector.remaining,120);saveProgress(game,previewMode);}}updateWorld(dt);updateEnvironment(dt);updateFog(dt);if(!sled.active)recordTrail(trail,game);updateAir(dt);advanceUnease(unease,game,dt,{trees:collisionTrees,cabins:HOUSES,calm:!game.grab&&game.monsters.every(m=>m.state!=='chase')});}}
function frame(now){const rawDelta=now-last,elapsed=Math.min(rawDelta/1000||0,.2),steps=Math.max(1,Math.ceil(elapsed/.05-1e-6));last=now;
 // On a slow computer several steps run per picture, so Filip keeps his real speed.
 for(let i=0;i<steps;i++)step(elapsed/steps);if(now>messageUntil)$('message').classList.remove('show');
 if((filming()&&game.mode!=='settings')||game.mode==='trailer'){ui.update(game,{});game.frame++;requestAnimationFrame(frame);return;}
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(window.devicePixelRatio||1,1.25);if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);}
 let yaw=game.yaw,pitch=game.pitch,x=game.x,y=game.y-(game.crouched?.5:0),z=game.z;const riding=sled.active&&!ending.active,sledOwn=riding&&game.camera==='first';if(riding){const j=sled.shake*Math.sin(now*.047)*.07;[x,y,z]=sledOwn?sledEyes():[x,sled.y+1.2,z];y+=j;}else if(filipMoves&&game.mode==='playing'&&!hiding.spot){const m=eyeMotion(filipMoves),own=game.camera==='first';y=game.y-(own?m.down-m.breath:.5*filipMoves.crouch);if(own){x+=Math.cos(yaw)*m.side;z+=Math.sin(yaw)*m.side;if(filipMoves.climb>0){const e=climbingEyes(filipMoves);x+=(e.x-x)*e.share;y+=(e.y-y)*e.share;z+=(e.z-z)*e.share;}}}const title=onTitle(),indoors=house.active;if(indoors){x=houseBase.x+house.x;y=houseBase.y+ROOM.eye+Math.abs(Math.sin(house.step/.78*Math.PI))*.018-.009;z=houseBase.z+house.z;}if(ending.active&&ending.stage!=='table'&&!prologue.active)y-=.35;if(title){yaw=-.10+Math.sin(now*.00006)*.16;x=START.x+5;z=START.z-8;y=groundHeightAt(x,z)+2.1;pitch=.07;}
 const dir=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];const shot=pictureDue&&game.mode==='phone',outside=shot||(game.camera==='third'&&!hiding.spot&&!indoors),far=shot?6.6:riding?4.6+sled.speed*.07:4.4;let eye=[x,y,z];if(outside&&!title){eye=[x-dir[0]*far,y+(riding?1.35:.8)-dir[1]*2.4,z-dir[2]*far];const reach=firstSolidHit({x,y,z},{x:eye[0],y:eye[1],z:eye[2]},undefined,.22);if(reach<1)eye=eye.map((v,i)=>[x,y,z][i]+(v-[x,y,z][i])*reach);eye[1]=Math.max(eye[1],walkableHeight(eye[0],eye[2])+1);}
 const intro=prologue.active,falling=intro&&prologue.stage==='fall',roll=intro?cabinRoll(prologue):riding?(sledView.lean*-.075+sled.shake*Math.sin(now*.039)*.03)*Math.cos(sled.look||0):0,level=[Math.cos(yaw),0,Math.sin(yaw)],rise=[-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),Math.cos(yaw)*Math.sin(pitch)],right=level.map((v,i)=>v*Math.cos(roll)+rise[i]*Math.sin(roll)),up=rise.map((v,i)=>v*Math.cos(roll)-level[i]*Math.sin(roll));
 const target=[eye[0]+dir[0],eye[1]+dir[1],eye[2]+dir[2]],half=(33+(riding?6*Math.max(0,Math.min(1,(sled.speed-9)/14)):0))*Math.PI/180,projection=perspective(2*half,canvas.width/canvas.height,.1,2600),vp=multiply(projection,lookAt(eye,target,intro||riding?up:[0,1,0]));
 const third=outside&&!title,showPlayer=sledOwn?Math.abs(sled.look||0)<1.15:third&&Math.hypot(eye[0]-x,eye[2]-z)>1.3,lens=Math.tan(half);
 const theEnd=ending.active&&!intro,weather=theEnd?ENDING_WEATHER:title&&!previewMode?TITLE_WEATHER:game.weather,air=intro?introAir():indoors?houseAir():atmosphere(weather,title?0:game.fog.strength),lampOn=!(game.shot?.time>.35)&&(theEnd?ending.stage==='table'&&ending.light:(game.survival.lightMode===1||riding&&!game.survival.lightMode&&air.night>.35)&&(!indoors||house.light>.5&&house.stage!=='dark'))&&!title,spent=game.survival.battery<14?(Math.sin(now*.031)*Math.sin(now*.0131)>.35?.35:1):1;
 const lamp=theEnd&&ending.filip?.light?hisLamp(now):lampOn?{power:(riding?1.7:1)*(game.survival.lightUpgraded?1.5:1)*spent*(1-.05*Math.max(0,Math.sin(now*.017)*Math.sin(now*.0071))),dir:[0,1,2].map(i=>dir[i]-right[i]*.02+up[i]*(.012*Math.sin(now*.0011)-.02)+right[i]*.012*Math.sin(now*.0008)),pos:third?[x+right[0]*.34+Math.sin(yaw)*.62,y-.38,z+right[2]*.34-Math.cos(yaw)*.62]:[0,1,2].map(i=>eye[i]+right[i]*.30-up[i]*.27+dir[i]*.12)}:null;
 air.exposure*=settings.brightness/100;if(lamp){const m=Math.hypot(...lamp.dir);lamp.dir=lamp.dir.map(v=>v/m);}
 swayClock+=elapsed*(1-.96*unease.stillness)*(.7+weather.wind*1.6);if(!indoors)plantAround(eye[0],eye[2],vp);
 const drawn={showPlayer,x:eye[0],z:eye[2],title,now},casters=(shadow,matrix)=>{loc=scene.loc;drawScene({...drawn,shadow,inView:frustum(matrix)});loc=scene.world;};
 scene.begin({eye,right,up,forward:dir,lens:[lens*canvas.width/canvas.height,lens],focus:[x,intro||indoors?y:groundHeightAt(x,z)+2,z],viewproj:vp,time:now*.001,swayTime:swayClock,ground:Math.min(groundHeightAt(eye[0],eye[2]),eye[1]),lamp,lights:title?[]:indoors?houseLights(now):lightsHere(eye,title),dread:indoors?0:intro?(falling?cloudAt(ALTITUDE-prologue.fallen)*.55:0):title?0:game.fog.strength*(game.shot?.time>.35?.15:1),flash:indoors?0:visibleFlash(),black:title||intro||indoors||theEnd||game.blackFog.level<=0?null:darkBank(),vision:title||theEnd?0:game.shot?.time>.35?3:game.survival.lightMode,boost:theEnd&&ending.filip?1.9:game.shot?.time>.35||game.survival.lightMode===2?(air.night>.5?2.3:1.05):1},air,canvas.width,canvas.height,casters);
 scene.each(l=>{gl.uniform1f(l.textureReady,rockReady?1:0);gl.uniform1f(l.grassReady,grassTexture.ready?1:0);gl.uniform1f(l.outfit,0);});loc=scene.world;for(const [unit,t] of [[14,meadowRelief],[15,meadowTexture]]){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t.texture);}
 drawScene(drawn);if(!falling)scene.shadeCorners(indoors?1:1-.6*game.fog.strength);loc=scene.world;
 const crow=air.fog.map(v=>Math.sqrt(v)*.42);if(indoors)drawFlames(eye);if(!indoors&&!title&&!intro&&!game.inBunker)drawPlain(gl.TRIANGLES,flockTriangles(game,now*.001,unease.birds*(1-game.fog.strength)),vp,[...crow,1]);
 if(!indoors&&unease.eyes&&unease.eyes.open>0&&!title&&!intro){const e=unease.eyes,a=Math.atan2(game.x-e.x,game.z-e.z),shown=e.blink<0?0:e.open,pts=[-1,1].flatMap(k=>[e.x+Math.cos(a)*e.gap*k,e.y,e.z-Math.sin(a)*e.gap*k]);if(shown>0)drawPlain(gl.POINTS,pts,vp,[.86,.93,.72,shown*.85],canvas.height*.12*shown);}
 if(falling){const m=planeMatrix(),blink=now%1300<140;for(const n of NAV_LIGHTS)if(n.color[0]<1||n.color[1]<1||blink)drawPlain(gl.POINTS,[0,1,2].map(i=>m[i]*n.at[0]+m[4+i]*n.at[1]+m[8+i]*n.at[2]+m[12+i]),vp,n.color,canvas.height*.45);scene.drawMist(cloudCards(eye,.15+.75*cloudAt(ALTITUDE-prologue.fallen)));for(const l of lanterns(prologue)){const lx=planeBase.x+prologue.startX+l.x,lz=planeBase.z+prologue.startZ+l.z;drawPlain(gl.POINTS,[lx,groundHeightAt(lx,lz)+1.3,lz],vp,[1,.66,.30,l.glow*(.85+.15*Math.sin(now*.013+l.x))],canvas.height*1.7);}drawPlain(gl.LINES,airStreaks(eye,prologue.speed),vp,[.62,.72,.78,.20*Math.min(1,prologue.speed/45)]);}
 else if(!intro&&!indoors&&(!game.inBunker||title))scene.drawMist(mistCards(eye[0],eye[2],now*.001,Math.min(.74,.20+.36*air.night+.32*weather.cloud+.2*weather.rain+(title?.12:0))*(1-.4*game.fog.strength),scene.quality.mist));
 if(!title&&!intro&&!indoors){drawWeather3D(vp);drawAirborne(eye);}if(!outside&&!title&&!intro&&!hiding.spot&&!riding&&!ending.active&&!indoors&&!game.shot)drawFirstPersonSabre(projection);scene.finish(canvas.width,canvas.height);if(shot){pictureDue=false;phone.picture=takePicture(canvas);if(phone.page==='photos')drawPhone();}if(governQuality(scene.governor,rawDelta))try{localStorage.setItem(QUALITY_KEY,scene.governor.level);}catch{}
 if(game.mode==='playing')drawCompass($('compass'),game);else if(game.mode==='map')drawMap();
 if(now-lastHud>150){$('location').textContent=zoneName(game.x,game.z);$('weather-status').textContent=clockText(game.weather.hour)+', '+({cloudy:'cloudy',rain:'rain',storm:'thunderstorm',snow:'snowstorm',clear:'light clouds'}[game.weather.type]);$('coordinates').textContent=`${Math.round(game.x)} E  /  ${Math.round(-game.z)} N`;if(ui.full&&game.mode==='playing')drawMiniMap();updateHud();lastHud=now;}
 game.frame++;requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
