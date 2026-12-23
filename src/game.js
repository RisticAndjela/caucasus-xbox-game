import {RAVE,GROVE} from './dread-world.js';
import {makeRaveGeometry} from './rave.js';
import {loseLeftArm,applyClimbGrip} from './injury.js';
import {loadActorAsset,actorFrame} from './actor-assets.js';
import {advanceNpcMotion} from './npc-motion.js';
import {choosePrey,chasingBehind,updateGroundMist} from './prey.js';
import {resolveLandmarkMotion,insideLandmark,firstSolidHit} from './landmarks.js';
import {chooseStory,storyText,storyJournal,visibleNpc,canChooseStory} from './npcs.js';
import {WORLD_SIZE, HALF, LANDMARKS, START, MONSTER_SPAWNS, ROUTES, heightAt, groundHeightAt, distanceToTrail, terrainColor, zoneName, fogStrengthAt, clampWorld, Geometry, makeTerrain, makeScenery} from './world.js';
import {createCombat, beginSwing, advanceSwing, sabreMotion, ATTACKS} from './combat.js';
import {makeSabreGeometry} from './sabre.js';
import {createSurvival,healthStatus,healthSpeed,canSprint,damage,useItem,addItem,cycleLight,advanceSurvival} from './survival.js';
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
import {createAudio} from './audio.js';
import {createBonds,bondView,chooseBond,bondJournal,syncPresence,raiseWatched,cowTakesPlace,createWalk,advanceWalk,createKnock,advanceKnock,answerKnock,horseLeadStep} from './bonds.js';
import {createWatcher,advanceWatcher,findWatcherSpot,placeWatcher,startFollowing,advanceFollower,bellInterval} from './watcher.js';
import {readSave,clearSave,applySnapshot} from './save.js';
import {getPreviewMode,getScarePreview,prepareScarePreview,applyWeatherPreview,saveProgress} from './preview.js';
import {playerPose,modelHeadingForMovement} from './animation.js';
import {makeFoliage,resolveTreeMotion} from './foliage.js';
import {makeSegment,makeDetailedFir} from './models3d.js';
import {buildPrecipitation,buildLightning} from './weather-geometry.js';
import {createWeather,advanceWeather,dayLighting,clockText} from './weather.js';
import {ENVIRONMENT_ASSETS,makeEnvironmentProps,makeScannedSceneryRocks,loadEnvironmentMesh} from './environment.js';
import {createRockCollision,surfaceHeightAt,rockSurfaceAt,moveAcrossSurface,findRockLedge,steepTrailSpeedFactor} from './climbing.js';

const $ = id => document.getElementById(id);
const previewMode=getScarePreview(globalThis.location?.search)?'scare':getPreviewMode(globalThis.location?.search);
const canvas=$('world'), gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){$('start').classList.add('hidden');$('fatal').classList.remove('hidden');$('fatal-message').textContent='This browser cannot start WebGL. Try Microsoft Edge on a compatible device.';throw new Error('WebGL unavailable');}
const VS=`attribute vec3 a_position;attribute vec3 a_normal;attribute vec3 a_nextPosition;attribute vec3 a_nextNormal;attribute vec3 a_color;attribute vec2 a_uv;varying vec2 v_uv;uniform float u_frameBlend;uniform mat4 u_viewproj;uniform mat4 u_model;varying vec3 v_color;varying vec3 v_normal;varying vec3 v_world;varying mediump vec3 v_local;void main(){v_uv=a_uv;vec3 pos=mix(a_position,a_nextPosition,u_frameBlend);vec3 norm=mix(a_normal,a_nextNormal,u_frameBlend);vec4 w=u_model*vec4(pos,1.0);v_local=pos;v_world=w.xyz;v_normal=normalize(mat3(u_model)*norm);v_color=a_color;gl_Position=u_viewproj*w;}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 v_color;varying vec3 v_normal;varying vec3 v_world;varying mediump vec3 v_local;varying vec2 v_uv;
uniform sampler2D u_assetTexture;uniform float u_assetMode;
uniform vec3 u_eye;uniform vec3 u_fog;uniform vec3 u_viewdir;uniform float u_opacity;uniform float u_smoke;uniform float u_monsterTint;uniform float u_groundMist;
uniform float u_dread;uniform float u_time;uniform float u_vision;uniform float u_lampPower;
uniform sampler2D u_surface;uniform sampler2D u_surfaceNormal;uniform float u_surfaceReady;uniform float u_normalReady;uniform sampler2D u_rock;uniform sampler2D u_grass;uniform sampler2D u_hiker;uniform sampler2D u_creature;uniform float u_actorMode;uniform float u_silhouette;uniform vec3 u_uvA;uniform vec3 u_uvB;uniform float u_material;uniform float u_textureReady;uniform float u_grassReady;uniform vec3 u_ambient;uniform float u_flash;uniform float u_snow;uniform float u_weatherHaze;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,38.233)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0)),f.x),f.y);}
void main(){
 vec3 n=normalize(v_normal),toEye=normalize(u_eye-v_world);float dist=distance(v_world,u_eye);
 float light=0.61+0.39*max(dot(n,normalize(vec3(-0.35,0.82,0.4))),0.0);
 float fine=noise(v_world.xz*.29);float broad=noise(v_world.xz*.043);
 vec3 color=v_color*light*(0.91+0.16*broad+0.10*fine);
 if(u_assetMode>0.5)color=texture2D(u_assetTexture,v_uv).rgb*light*(.96+.08*broad);
 if(u_actorMode>.5){vec2 uv=u_uvA.xy+vec2(clamp(v_local.x+.5,0.0,1.0),1.0-clamp(v_local.y,0.0,1.0))*u_uvB.xy;vec4 texel=u_actorMode<1.5?texture2D(u_hiker,uv):texture2D(u_creature,uv);color=mix(color,texel.rgb*light,texel.a*.72);}
 if(u_material>0.5&&u_material<2.5&&u_textureReady>0.5){
  // The same seamless natural rock surface is used on procedural stones and mountain faces.
  // Three-axis projection avoids stretching on steep slopes and rocks of different orientations.
  vec3 weights=pow(abs(n),vec3(4.0));weights/=max(weights.x+weights.y+weights.z,.001);
  vec3 rock=(texture2D(u_rock,v_world.zy*.18).rgb*weights.x+texture2D(u_rock,v_world.xz*.18).rgb*weights.y+texture2D(u_rock,v_world.xy*.18).rgb*weights.z);
  rock*=vec3(.93,.97,.96)*(0.93+0.14*broad);
  if(u_material>1.5){
   // UV-mapped scanned rocks retain their original details and share the rock palette.
   if(u_assetMode>.5)color=mix(color,rock*light,.65);
   else color=mix(color,rock*light,.92);
  }else{
   vec3 grass=texture2D(u_grass,v_world.xz*.11).rgb;
   float green=smoothstep(.015,.065,v_color.g-v_color.r)*u_grassReady;
   float gentle=smoothstep(.62,.88,abs(n.y));
   float low=1.0-smoothstep(65.0,125.0,v_world.y);
   float vegetation=green*gentle*low;
   vec3 surface=mix(rock,grass*vec3(.72,.82,.70),vegetation);
   color=mix(color,surface*light,.86);
  }
 }
 if(u_material>2.5&&u_surfaceReady>.5){
  vec3 weights=pow(abs(n),vec3(4.0));weights/=max(weights.x+weights.y+weights.z,.001);
  float scale=u_material<3.5?.12:u_material<4.5?.10:u_material<5.5?.18:u_material<6.5?.25:u_material<7.5?.45:.28;
  vec2 ux=v_world.zy*scale,uy=v_world.xz*scale,uz=v_world.xy*scale;
  if(u_material>7.5){ux=fract(ux*.45)*vec2(.48,.45)+vec2(.30,.10);uy=fract(uy*.45)*vec2(.48,.45)+vec2(.30,.10);uz=fract(uz*.45)*vec2(.48,.45)+vec2(.30,.10);}
  vec3 surface=texture2D(u_surface,ux).rgb*weights.x+texture2D(u_surface,uy).rgb*weights.y+texture2D(u_surface,uz).rgb*weights.z;
  float surfaceLight=light;
  if(u_normalReady>.5&&u_material<7.5){
   vec3 tx=texture2D(u_surfaceNormal,ux).rgb*2.0-1.0,ty=texture2D(u_surfaceNormal,uy).rgb*2.0-1.0,tz=texture2D(u_surfaceNormal,uz).rgb*2.0-1.0;
   vec3 nx=normalize(vec3(tx.z*sign(n.x),tx.y,tx.x)),ny=normalize(vec3(ty.x,ty.z*sign(n.y),ty.y)),nz=normalize(vec3(tz.x,tz.y,tz.z*sign(n.z)));
   vec3 bumped=normalize(mix(n,normalize(nx*weights.x+ny*weights.y+nz*weights.z),.6));
   surfaceLight=.61+.39*max(dot(bumped,normalize(vec3(-.35,.82,.4))),0.0);
  }
  if(u_material>7.5)surface*=vec3(.42,.62,.40);
  color=mix(color,surface*surfaceLight,.91);
 }
 color*=mix(vec3(1.0),vec3(.27,.30,.31),u_monsterTint);color=mix(color,vec3(.52,.56,.57)*light,u_snow*.48*smoothstep(.35,.9,n.y));color*=u_ambient;float wet=pow(max(0.0,dot(reflect(-normalize(vec3(-.35,.82,.4)),n),toEye)),20.0)*.10; color+=wet*vec3(.65,.72,.72)*min(u_material,1.0);
 float wisps=0.5+0.5*sin(v_world.x*0.025+u_time*0.18)*cos(v_world.z*0.022-u_time*0.13);
 float nearFog=mix(450.0,8.0+3.0*wisps,u_dread),farFog=mix(2600.0,54.0+10.0*wisps,u_dread);
 nearFog=mix(nearFog,min(nearFog,25.0),u_weatherHaze);farFog=mix(farFog,min(farFog,150.0),u_weatherHaze);float fog=smoothstep(nearFog,farFog,dist)*mix(0.20,0.99,max(u_dread,u_weatherHaze));color*=mix(1.0,0.58,u_dread);
 float beam=0.0;if(u_vision>0.5&&u_vision<1.5)beam=smoothstep(0.82,0.96,dot(normalize(v_world-u_eye),normalize(u_viewdir)))*(1.0-smoothstep(8.0,85.0,dist))*u_lampPower;
 if(u_vision>1.5){float lum=dot(color,vec3(0.299,0.587,0.114));color=vec3(lum*.42,lum*1.55+.055,lum*.53);}
 vec3 fogColor=mix(u_fog,vec3(.012,.016,.018),u_dread);fogColor=mix(fogColor,vec3(.30,.33,.34),u_snow*.35*(1.0-u_dread));vec3 result=mix(color,fogColor*u_ambient,fog*(1.0-min(.65,beam*.65)));result+=vec3(.38,.36,.29)*beam;result+=vec3(.22,.25,.29)*u_flash;result=mix(result,vec3(.012,.016,.019),u_silhouette);float smokeEdge=pow(clamp(abs(dot(n,toEye)),0.0,1.0),1.8);float smokeNoise=noise(v_world.xz*2.6+v_world.y*.45+u_time*.7)*.65+noise(v_world.zy*3.5-u_time*.4)*.35;float alpha=mix(u_opacity,u_opacity*smokeEdge*smokeNoise,u_smoke);result=mix(result,vec3(.008,.012,.014),u_smoke);float groundShape=1.0-smoothstep(.08,.5,length(v_local.xz));float groundNoise=noise(v_world.xz*.24+vec2(u_time*.15,-u_time*.1));alpha=mix(alpha,u_opacity*groundShape*(.22+.78*groundNoise),u_groundMist);result=mix(result,vec3(.008,.010,.010),u_groundMist);gl_FragColor=vec4(result,alpha);
}`
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));return s;}
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,VS));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const loc={groundMist:gl.getUniformLocation(program,'u_groundMist'),monsterTint:gl.getUniformLocation(program,'u_monsterTint'),smoke:gl.getUniformLocation(program,'u_smoke'),opacity:gl.getUniformLocation(program,'u_opacity'),nextPosition:gl.getAttribLocation(program,'a_nextPosition'),nextNormal:gl.getAttribLocation(program,'a_nextNormal'),frameBlend:gl.getUniformLocation(program,'u_frameBlend'),position:gl.getAttribLocation(program,'a_position'),normal:gl.getAttribLocation(program,'a_normal'),color:gl.getAttribLocation(program,'a_color'),uv:gl.getAttribLocation(program,'a_uv'),assetTexture:gl.getUniformLocation(program,'u_assetTexture'),assetMode:gl.getUniformLocation(program,'u_assetMode'),vp:gl.getUniformLocation(program,'u_viewproj'),model:gl.getUniformLocation(program,'u_model'),eye:gl.getUniformLocation(program,'u_eye'),fog:gl.getUniformLocation(program,'u_fog'),dread:gl.getUniformLocation(program,'u_dread'),time:gl.getUniformLocation(program,'u_time'),vision:gl.getUniformLocation(program,'u_vision'),viewdir:gl.getUniformLocation(program,'u_viewdir'),lampPower:gl.getUniformLocation(program,'u_lampPower'),rock:gl.getUniformLocation(program,'u_rock'),material:gl.getUniformLocation(program,'u_material'),textureReady:gl.getUniformLocation(program,'u_textureReady'),grass:gl.getUniformLocation(program,'u_grass'),grassReady:gl.getUniformLocation(program,'u_grassReady'),ambient:gl.getUniformLocation(program,'u_ambient'),flash:gl.getUniformLocation(program,'u_flash'),snow:gl.getUniformLocation(program,'u_snow'),weatherHaze:gl.getUniformLocation(program,'u_weatherHaze'),hiker:gl.getUniformLocation(program,'u_hiker'),creature:gl.getUniformLocation(program,'u_creature'),actorMode:gl.getUniformLocation(program,'u_actorMode'),silhouette:gl.getUniformLocation(program,'u_silhouette'),uvA:gl.getUniformLocation(program,'u_uvA'),uvB:gl.getUniformLocation(program,'u_uvB'),surface:gl.getUniformLocation(program,'u_surface'),surfaceNormal:gl.getUniformLocation(program,'u_surfaceNormal'),surfaceReady:gl.getUniformLocation(program,'u_surfaceReady'),normalReady:gl.getUniformLocation(program,'u_normalReady')};
// Local CC0 rock texture. Power-of-two texture with mipmaps; no network fetch is needed.
const rockTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,rockTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);let rockReady=false;
if(typeof Image!=='undefined'){const rockImage=new Image();rockImage.onload=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rockTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,rockImage);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);rockReady=true;};rockImage.src='./assets/polyhaven/rock_face_03_diff_1k.jpg';}
// Local power-of-two image textures: offline, WebGL1-compatible.
function loadEnvironmentTexture(url,unit){const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,unit===7?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const result={texture,ready:false};if(typeof Image!=='undefined'){const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);result.ready=true;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rockTexture);};img.src=url;}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rockTexture);return result;}
const grassTexture=loadEnvironmentTexture('./assets/polyhaven/ground04_diff_1k.jpg',7);
function loadSurfaceImage(url,unit,isNormal=false){const texture=gl.createTexture(),out={texture,ready:false};gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(isNormal?[128,128,255,255]:[110,110,110,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(url&&typeof Image!=='undefined'){const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);out.ready=true;};img.onerror=()=>console.warn('Surface texture unavailable:',url);img.src=url;}return out;}
const surfaceSpecs={wall:['rock_wall_09',3],roof:['roof_slates_02',4],wood:['rough_wood',5],concrete:['concrete_wall_008',6],bark:['pine_bark',7],needles:['fir_tree_01_twig',8]};
const surfaceTextures=Object.fromEntries(Object.entries(surfaceSpecs).map(([name,[asset,kind]])=>{const needles=name==='needles';return [name,{kind,diffuse:loadSurfaceImage(`./assets/polyhaven/${asset}_diff_${needles?'1k':'2k'}.jpg`,1),normal:loadSurfaceImage(needles?null:`./assets/polyhaven/${asset}_nor_gl_1k.jpg`,5,true)}];}));
function useSurface(name){const surface=surfaceTextures[name];gl.activeTexture(gl.TEXTURE0+1);gl.bindTexture(gl.TEXTURE_2D,surface.diffuse.texture);gl.activeTexture(gl.TEXTURE0+5);gl.bindTexture(gl.TEXTURE_2D,surface.normal.texture);gl.uniform1i(loc.surface,1);gl.uniform1i(loc.surfaceNormal,5);gl.uniform1f(loc.surfaceReady,surface.diffuse.ready?1:0);gl.uniform1f(loc.normalReady,surface.normal.ready?1:0);gl.uniform1f(loc.material,surface.kind);}

function loadActorTexture(url,unit){const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([60,60,60,255]));for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);if(typeof Image!=='undefined'){const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rockTexture);};img.src=url;}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rockTexture);return texture;}
const hikerTexture=loadActorTexture('./assets/hiker.png',2),creatureTexture=loadActorTexture('./assets/creature.png',3);
function upload(g){const data=new Float32Array(g.data),buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return {buffer,count:data.length/9};}
const sceneryColliders={rocks:[],trees:[]},sceneryRockGeometry=new Geometry(),sceneryLayers=Object.fromEntries(['wall','roof','wood','bark','needles'].map(k=>[k,new Geometry()]));
const staticMeshes=[upload(makeTerrain()),upload(makeScenery(sceneryColliders,sceneryRockGeometry,sceneryLayers))],raveDeckGeometry=new Geometry(),raveMesh=upload(makeRaveGeometry({wood:raveDeckGeometry})),raveDeckMesh=upload(raveDeckGeometry);
const sceneryLayerMeshes=Object.fromEntries(Object.entries(sceneryLayers).map(([name,geometry])=>[name,upload(geometry)]));
const actorAssets={};let actorAssetsLoading=true;
const actorLoads=typeof Image!=='undefined'&&typeof fetch==='function'?['man','hiker','cow','horse','monster'].map(name=>loadActorAsset(gl,name).then(mesh=>{actorAssets[name]=mesh;}).catch(err=>console.warn('Actor asset unavailable:',name,err.message))):[];
Promise.all(actorLoads).then(()=>{actorAssetsLoading=false;if(previewMode==='scare'&&game.mode==='start')updateStartMenu();});
const environmentProps=[...makeEnvironmentProps(),...makeScannedSceneryRocks(sceneryColliders.rocks)],environmentMeshes={};
let rockCollision=createRockCollision([]);
const walkableHeight=(x,z)=>surfaceHeightAt(x,z,groundHeightAt,rockCollision);
const isScrambleRoute=(x,z)=>distanceToTrail(x,z)<12;
if(typeof Image!=='undefined' && typeof fetch==='function') {
 for(const name of Object.keys(ENVIRONMENT_ASSETS))loadEnvironmentMesh(gl,name).then(mesh=>{
  environmentMeshes[name]=mesh;
  // Never leave invisible blockers behind if a model or its texture failed to load.
  rockCollision=createRockCollision(environmentProps.filter(p=>environmentMeshes[p.asset]));
 }).catch(err=>console.warn('Environment asset unavailable:',name,err.message));
}
// A lightweight animated overcast sky; no texture downloads are required.
const skyVS=`attribute vec2 a_pos;varying vec2 v_uv;void main(){v_uv=a_pos*0.5+0.5;gl_Position=vec4(a_pos,1.0,1.0);}`;
const skyFS=`precision mediump float;varying vec2 v_uv;uniform float u_time;uniform float u_dread;uniform float u_yaw;uniform float u_pitch;uniform float u_aspect;uniform float u_flash;uniform float u_cloud;uniform float u_day;uniform float u_twilight;uniform vec3 u_sunDir;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,38.233)))*312.317);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}
void main(){vec2 p=(v_uv*2.-1.)*vec2(u_aspect,1.)*.65;vec3 d=normalize(vec3(p,-1.));float cp=cos(u_pitch),sp=sin(u_pitch);d=vec3(d.x,d.y*cp-d.z*sp,d.y*sp+d.z*cp);float cy=cos(u_yaw),sy=sin(u_yaw);d=vec3(d.x*cy-d.z*sy,d.y,d.x*sy+d.z*cy);float up=clamp(d.y*.5+.5,0.0,1.0);vec3 day=mix(vec3(.39,.45,.46),vec3(.15,.29,.40),up);vec3 night=mix(vec3(.055,.075,.10),vec3(.008,.018,.04),up);vec3 color=mix(night,day,u_day);color+=vec3(.25,.11,.05)*u_twilight*(1.0-smoothstep(.0,.55,abs(d.y)));
vec2 cloudUV=d.xz/(max(d.y,0.0)+.38)*2.5+vec2(u_time*.008,u_time*.003);float c=noise(cloudUV)*.55+noise(cloudUV*2.1)*.27+noise(cloudUV*4.3)*.18;float cloud=smoothstep(.47-u_cloud*.18,.75-u_cloud*.13,c);color=mix(color,mix(vec3(.045,.055,.07),vec3(.48,.51,.50),u_day),cloud*.72);float sun=pow(max(dot(d,normalize(u_sunDir)),0.0),700.0)*u_day;float moon=pow(max(dot(d,-normalize(u_sunDir)),0.0),1000.0)*(1.0-u_day);color+=sun*vec3(.9,.73,.5)+moon*vec3(.25,.3,.38);float stars=step(.997,hash(floor(d.xz/(abs(d.y)+.15)*90.0)))*(1.0-u_day)*(1.0-cloud)*.26;color+=stars;color=mix(color,vec3(.012,.016,.018),u_dread*.85);color+=vec3(.20,.23,.28)*u_flash;gl_FragColor=vec4(color,1.);}`
const skyProgram=gl.createProgram();gl.attachShader(skyProgram,shader(gl.VERTEX_SHADER,skyVS));gl.attachShader(skyProgram,shader(gl.FRAGMENT_SHADER,skyFS));gl.linkProgram(skyProgram);if(!gl.getProgramParameter(skyProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(skyProgram));
const skyBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
function drawSky(now){gl.disable(gl.DEPTH_TEST);gl.useProgram(skyProgram);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);let a=gl.getAttribLocation(skyProgram,'a_pos');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);const light=dayLighting(game.weather.hour,game.weather.cloud),angle=(game.weather.hour-6)*Math.PI/12;gl.uniform1f(gl.getUniformLocation(skyProgram,'u_time'),worldTime);gl.uniform1f(gl.getUniformLocation(skyProgram,'u_dread'),game.fog.strength);gl.uniform1f(gl.getUniformLocation(skyProgram,'u_yaw'),game.mode==='start'?now*.00008+.4:game.yaw);gl.uniform1f(gl.getUniformLocation(skyProgram,'u_pitch'),game.mode==='start'?-.05:game.pitch);gl.uniform1f(gl.getUniformLocation(skyProgram,'u_aspect'),canvas.width/canvas.height);gl.uniform1f(gl.getUniformLocation(skyProgram,'u_day'),light.day);gl.uniform1f(gl.getUniformLocation(skyProgram,'u_twilight'),light.twilight);gl.uniform3fv(gl.getUniformLocation(skyProgram,'u_sunDir'),[Math.cos(angle),Math.sin(angle),.22]);gl.uniform1f(gl.getUniformLocation(skyProgram,'u_flash'),visibleFlash());gl.uniform1f(gl.getUniformLocation(skyProgram,'u_cloud'),game.weather.cloud);gl.drawArrays(gl.TRIANGLES,0,6);gl.enable(gl.DEPTH_TEST);gl.useProgram(program);}

const foliage=makeFoliage();
const collisionTrees=[...foliage,...sceneryColliders.trees];
// Weather uses 3D positions in world space, not painted screen overlays.
const weatherVS=`attribute vec3 a_position;uniform mat4 u_vp;uniform vec3 u_origin;uniform float u_time;uniform mediump float u_kind;uniform float u_wind;void main(){vec3 p=a_position;p.y=mod(p.y-u_time*mix(22.0,3.5,u_kind)+3200.0,32.0);p.x+=p.y*u_wind*.12+sin(u_time*.8+p.z*.15)*u_kind*.55;gl_Position=u_vp*vec4(u_origin+vec3(p.x,p.y-2.0,p.z),1.0);gl_PointSize=mix(1.0,3.3,u_kind);}`;
const weatherFS=`precision mediump float;uniform float u_strength;uniform float u_kind;uniform float u_flash;void main(){float alpha=u_strength*mix(.45,.72,u_kind);if(u_kind>.5){float d=length(gl_PointCoord-vec2(.5));alpha*=1.0-smoothstep(.18,.50,d);}gl_FragColor=vec4(mix(vec3(.55,.68,.73),vec3(.91,.95,.97),u_kind)+u_flash*.2,alpha);}`;
const weatherProgram=gl.createProgram();gl.attachShader(weatherProgram,shader(gl.VERTEX_SHADER,weatherVS));gl.attachShader(weatherProgram,shader(gl.FRAGMENT_SHADER,weatherFS));gl.linkProgram(weatherProgram);if(!gl.getProgramParameter(weatherProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(weatherProgram));
const precipitation=buildPrecipitation();function positionBuffer(data){const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return {buffer,count:data.length/3};}
const rainBuffer=positionBuffer(precipitation.rain),snowBuffer=positionBuffer(precipitation.snow),boltBuffer=positionBuffer(buildLightning());
const boltVS=`attribute vec3 a_position;uniform mat4 u_vp;uniform vec3 u_origin;void main(){gl_Position=u_vp*vec4(u_origin+a_position,1.0);}`;
const boltFS=`precision mediump float;uniform float u_strength;void main(){gl_FragColor=vec4(.76,.87,1.0,u_strength);}`;
const boltProgram=gl.createProgram();gl.attachShader(boltProgram,shader(gl.VERTEX_SHADER,boltVS));gl.attachShader(boltProgram,shader(gl.FRAGMENT_SHADER,boltFS));gl.linkProgram(boltProgram);if(!gl.getProgramParameter(boltProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(boltProgram));
function bindPositions(prog,mesh){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);const a=gl.getAttribLocation(prog,'a_position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);}
function drawWeather3D(vp){const w=game.weather;game.weatherRender={rain:0,snow:0,bolt:0,flash:visibleFlash()};gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(weatherProgram);gl.uniformMatrix4fv(gl.getUniformLocation(weatherProgram,'u_vp'),false,vp);gl.uniform3fv(gl.getUniformLocation(weatherProgram,'u_origin'),[game.x,groundHeightAt(game.x,game.z),game.z]);gl.uniform1f(gl.getUniformLocation(weatherProgram,'u_time'),worldTime);gl.uniform1f(gl.getUniformLocation(weatherProgram,'u_wind'),w.wind);gl.uniform1f(gl.getUniformLocation(weatherProgram,'u_flash'),visibleFlash());
 if(w.rain>.01){bindPositions(weatherProgram,rainBuffer);gl.uniform1f(gl.getUniformLocation(weatherProgram,'u_kind'),0);gl.uniform1f(gl.getUniformLocation(weatherProgram,'u_strength'),w.rain);gl.drawArrays(gl.LINES,0,rainBuffer.count);game.weatherRender.rain=rainBuffer.count;}
 if(w.snow>.01){bindPositions(weatherProgram,snowBuffer);gl.uniform1f(gl.getUniformLocation(weatherProgram,'u_kind'),1);gl.uniform1f(gl.getUniformLocation(weatherProgram,'u_strength'),w.snow);gl.drawArrays(gl.POINTS,0,snowBuffer.count);game.weatherRender.snow=snowBuffer.count;}
 if(game.lightning&&w.flash>.08){gl.useProgram(boltProgram);bindPositions(boltProgram,boltBuffer);gl.uniformMatrix4fv(gl.getUniformLocation(boltProgram,'u_vp'),false,vp);gl.uniform3fv(gl.getUniformLocation(boltProgram,'u_origin'),[game.lightning.x,game.lightning.y,game.lightning.z]);gl.uniform1f(gl.getUniformLocation(boltProgram,'u_strength'),visibleFlash());gl.drawArrays(gl.LINES,0,boltBuffer.count);game.weatherRender.bolt=boltBuffer.count;}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.useProgram(program);
}
function boxMesh(color){const g=new Geometry();g.box(0,0,0,1,1,1,color);return upload(g);}
const shadowMesh=boxMesh([.035,.039,.037]),jacketMesh=boxMesh([.16,.19,.18]),skinMesh=boxMesh([.60,.47,.39]),hairMesh=boxMesh([.16,.11,.085]),packMesh=boxMesh([.09,.105,.095]),pantsMesh=boxMesh([.13,.15,.14]);
const stoneMesh=boxMesh([.37,.40,.38]),supplyMesh=boxMesh([.49,.40,.25]),medicalMesh=boxMesh([.68,.72,.65]),redMesh=boxMesh([.65,.20,.17]),waterMesh=boxMesh([.18,.36,.42]),paperMesh=boxMesh([.72,.68,.54]),gearMesh=boxMesh([.27,.30,.25]),batteryMesh=boxMesh([.60,.62,.48]);
// Rounded, articulated placeholders preserve a humanoid silhouette instead of boxes.
function roundedMesh(color){const g=new Geometry(),N=12,R=8;for(let j=0;j<R;j++){const a=-Math.PI/2+j*Math.PI/R,b=-Math.PI/2+(j+1)*Math.PI/R;for(let i=0;i<N;i++){const u=2*Math.PI*i/N,v=2*Math.PI*(i+1)/N;const pt=(p,t)=>[.5*Math.cos(p)*Math.cos(t),.5+.5*Math.sin(p),.5*Math.cos(p)*Math.sin(t)];g.quad(pt(a,u),pt(a,v),pt(b,v),pt(b,u),color);}}return upload(g);}
const fleshRound=roundedMesh([.53,.40,.32]),hairRound=roundedMesh([.12,.085,.065]),jacketRound=roundedMesh([.13,.16,.15]),pantsRound=roundedMesh([.10,.12,.12]),packRound=roundedMesh([.08,.09,.085]),darkRound=roundedMesh([.025,.027,.025]),bootsRound=roundedMesh([.09,.085,.075]),bloodRound=roundedMesh([.22,.035,.025]);
const firStemGeometry=new Geometry(),firMesh=upload(makeDetailedFir(firStemGeometry)),firStemMesh=upload(firStemGeometry),jacketSegment=upload(makeSegment([.19,.21,.20])),pantsSegment=upload(makeSegment([.15,.16,.15])),skinSegment=upload(makeSegment([.62,.48,.39])),creatureSegment=upload(makeSegment([.09,.09,.085])),blackSegment=upload(makeSegment([.018,.021,.02]));
const sabreMesh=upload(makeSabreGeometry()),bunkerMesh=upload(makeBunkerGeometry());
function identity(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);}
function rotateX(angle){const c=Math.cos(angle),s=Math.sin(angle);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);}
function rotateZ(angle){const c=Math.cos(angle),s=Math.sin(angle);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);}
function model(x,y,z,rot=0,sx=1,sy=1,sz=1){let c=Math.cos(rot),s=Math.sin(rot);return new Float32Array([c*sx,0,-s*sx,0,0,sy,0,0,s*sz,0,c*sz,0,x,y,z,1]);}
function perspective(fovy,aspect,near,far){const f=1/Math.tan(fovy/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]);}
function lookAt(eye,center,up){let zx=eye[0]-center[0],zy=eye[1]-center[1],zz=eye[2]-center[2],n=Math.hypot(zx,zy,zz)||1;zx/=n;zy/=n;zz/=n;let xx=up[1]*zz-up[2]*zy,xy=up[2]*zx-up[0]*zz,xz=up[0]*zy-up[1]*zx;n=Math.hypot(xx,xy,xz)||1;xx/=n;xy/=n;xz/=n;let yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*eye[0]+xy*eye[1]+xz*eye[2]),-(yx*eye[0]+yy*eye[1]+yz*eye[2]),-(zx*eye[0]+zy*eye[1]+zz*eye[2]),1]);}
function multiply(a,b){const out=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return out;}
function draw(mesh,mat=IDENTITY){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);const stride=mesh.asset?32:36,offset=mesh.frameBytes?(mesh.frame||0)*mesh.frameBytes:0;gl.enableVertexAttribArray(loc.position);gl.vertexAttribPointer(loc.position,3,gl.FLOAT,false,stride,offset);gl.enableVertexAttribArray(loc.normal);gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,stride,offset+12);if(mesh.frameBytes){const next=(mesh.nextFrame||0)*mesh.frameBytes;gl.enableVertexAttribArray(loc.nextPosition);gl.vertexAttribPointer(loc.nextPosition,3,gl.FLOAT,false,stride,next);gl.enableVertexAttribArray(loc.nextNormal);gl.vertexAttribPointer(loc.nextNormal,3,gl.FLOAT,false,stride,next+12);gl.uniform1f(loc.frameBlend,mesh.blend||0);}else{gl.disableVertexAttribArray(loc.nextPosition);gl.disableVertexAttribArray(loc.nextNormal);gl.vertexAttrib3f(loc.nextPosition,0,0,0);gl.vertexAttrib3f(loc.nextNormal,0,0,0);gl.uniform1f(loc.frameBlend,0);}if(mesh.asset){gl.disableVertexAttribArray(loc.color);gl.vertexAttrib3f(loc.color,1,1,1);gl.enableVertexAttribArray(loc.uv);gl.vertexAttribPointer(loc.uv,2,gl.FLOAT,false,stride,offset+24);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,mesh.texture);gl.uniform1i(loc.assetTexture,4);gl.uniform1f(loc.assetMode,1);}else{gl.enableVertexAttribArray(loc.color);gl.vertexAttribPointer(loc.color,3,gl.FLOAT,false,stride,24);gl.disableVertexAttribArray(loc.uv);gl.vertexAttrib2f(loc.uv,0,0);gl.uniform1f(loc.assetMode,0);}gl.uniformMatrix4fv(loc.model,false,mat);gl.drawArrays(gl.TRIANGLES,0,mesh.count);}
const IDENTITY=identity(), fog=[.105,.14,.14];gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(...fog,1);gl.uniform3fv(loc.fog,fog);

const game={victims:[],mode:'start',camera:'third',x:START.x,z:START.z,y:groundHeightAt(START.x,START.z)+1.75,vy:0,yaw:0,pitch:-.08,grounded:true,playerHeading:0,moving:false,crouched:false,hidden:false,sprinting:false,monsters:MONSTER_SPAWNS.map(createEnemy),combat:createCombat(),survival:createSurvival(),objects:makeObjects(),clues:[],story:{},missions:createMissionState(),pins:[],fog:{strength:0,target:0,notified:false},weather:createWeather(),apparition:null,missionApparition:null,lightning:null,weatherRender:{rain:0,snow:0,bolt:0,flash:0},checkpoint:{...START},grab:null,climb:null,noise:null,distanceWalked:0,connected:false,frame:0};
const sounds=createAudio();let worldTime=0,noiseId=0,attackHeld=false,charge=0,chargePending=false,suppressAttackUntilRelease=false,towerSoundPlayed=false,lastStepDistance=0,lastAutosave=0;
let lastRaveAmbient=-30,lastGroveAmbient=-60;
let reduceFlashes=false;try{reduceFlashes=localStorage.getItem('caucasus-reduce-flashes')==='1';}catch{}function setReducedFlashes(value){reduceFlashes=!!value;$('reduce-flashes').checked=reduceFlashes;try{localStorage.setItem('caucasus-reduce-flashes',reduceFlashes?'1':'0');}catch{}}$('reduce-flashes').checked=reduceFlashes;$('reduce-flashes').addEventListener('change',()=>setReducedFlashes($('reduce-flashes').checked));
function visibleFlash(){return game.weather.flash*(reduceFlashes?.12:1);}
const encounterDirector=createHorrorDirector(),missionSceneTimer=createSceneTimer();
const steer=createNavigator({terrain:groundHeightAt,getCollision:()=>rockCollision,trees:collisionTrees,covers:game.objects});
game.horrorDirector=encounterDirector;game.missionSceneTimer=missionSceneTimer;
game.bonds=createBonds();game.watcher=createWatcher();game.walk=createWalk();game.knock=createKnock();
game.monster=game.monsters[0]; // First creature shortcut for the prototype's test harness.
window.__caucasus=game; // Inspectable state for development and automated input checks.
const keys=new Set(),edges=new Set(),prevButtons=[];
let jumpRequested=false,mapRequested=false,camRequested=false,pauseRequested=false, messageUntil=0;
const mapCursor={x:START.x,z:START.z};let pinEditing=false,pinSelected=null,pinKeyIndex=0,pinRepeat=0;
function message(s,secs=3){$('message').textContent=s;$('message').classList.add('show');messageUntil=performance.now()+secs*1000;}
function setMode(mode){const previous=game.mode;if(pinEditing&&mode!=='map')closePinEditor();if(game.mode!==mode){chargePending=false;attackHeld=false;if(mode==='playing')suppressAttackUntilRelease=true;}game.mode=mode;$('start').classList.toggle('hidden',mode!=='start');$('hud').classList.toggle('hidden',mode==='start');$('map-screen').classList.toggle('hidden',mode!=='map');$('pause-screen').classList.toggle('hidden',mode!=='pause');$('inspect-screen').classList.toggle('hidden',mode!=='inspect');$('journal-screen').classList.toggle('hidden',mode!=='journal');if(mode==='playing'){document.body.focus();}if(mode==='map'){document.exitPointerLock?.();if(previous!=='journal'){mapCursor.x=game.x;mapCursor.z=game.z;}drawMap();}if(mode==='pause'||mode==='inspect'||mode==='journal')document.exitPointerLock?.();}
let journalReturn='playing';
function openJournal(from){journalReturn=from;const entries=game.objects.filter(o=>game.clues.includes(o.id));const notes=entries.length?entries.map(o=>o.title+'\n'+o.text).join('\n\n'):'No traces discovered yet.';$('journal-text').textContent='MISSIONS\n\n'+missionLines(game.missions)+'\n\nPEOPLE AND ENCOUNTERS\n\n'+[storyJournal(game.story),bondJournal(game)].filter(Boolean).join('\n')+'\n\nTRAIL NOTES\n\n'+notes;setMode('journal');}
function closeJournal(){setMode(journalReturn);}
function updateStartMenu(){if(previewMode){$('play').disabled=previewMode==='scare'&&actorAssetsLoading;$('play').textContent=previewMode==='scare'?(actorAssetsLoading?'LOADING 3D MODELS…':'START SCARE PREVIEW'):'START WEATHER PREVIEW';$('new-game').classList.toggle('hidden',true);$('save-status').textContent='Preview mode: saved progress is not loaded or changed.';return;}const saved=readSave(game.objects);$('play').textContent=saved?'CONTINUE EXPEDITION':'ENTER THE MOUNTAINS';$('new-game').classList.toggle('hidden',!saved);$('save-status').textContent=saved?'Saved progress found. Y / NEW EXPEDITION starts over after confirmation.':'Progress saves at discoveries and checkpoints when storage is available.';}
function startGame(){if(game.mode!=='start'||(previewMode==='scare'&&actorAssetsLoading))return;const saved=previewMode?null:readSave(game.objects);if(saved)applySnapshot(game,saved,groundHeightAt);if(previewMode)applyWeatherPreview(game.weather,previewMode==='scare'?'sunset':previewMode);game.camera='third';if(previewMode==='scare')prepareScarePreview(game,groundHeightAt,createEnemy);const restoredRewards=syncMissions(game);if(restoredRewards.length)saveProgress(game,previewMode);sounds.init();setMode('playing');if(previewMode==='scare'){sounds.event('transform');message('SCARE PREVIEW — PROGRESS NOT SAVED',2);}else message(previewMode?'WEATHER PREVIEW — NO SAVE':saved?'PROGRESS LOADED AT LAST CHECKPOINT':'C / Y: camera · R / RT: flashlight · Explore the mountains.',5);}
function startFresh(){if(game.mode!=='start'||previewMode)return;if(!window.confirm('Start a new expedition and erase the saved progress on this device?'))return;if(!clearSave()){ $('save-status').textContent='Could not clear the saved progress in this browser.';return;}updateStartMenu();startGame();}
$('play').addEventListener('click',startGame);$('new-game').addEventListener('click',startFresh);$('close-map').addEventListener('click',()=>setMode('playing'));$('resume').addEventListener('click',()=>setMode('playing'));$('close-inspect').addEventListener('click',()=>setMode('playing'));$('close-journal').addEventListener('click',closeJournal);updateStartMenu();
window.addEventListener('keydown',e=>{if(pinEditing&&e.target?.id==='pin-name'){if(e.code==='Enter'){e.preventDefault();commitPin();}else if(e.code==='Escape'){e.preventDefault();closePinEditor();}return;}const newButtonFocused=e.target?.id==='new-game'||e.target?.id==='reduce-flashes';if((['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&!newButtonFocused)||(e.code==='Tab'&&game.mode!=='start'&&game.mode!=='pause'))e.preventDefault();if(!keys.has(e.code))edges.add(e.code);keys.add(e.code);if(game.mode==='start'&&!newButtonFocused&&(e.code==='Enter'||e.code==='Space')){startGame();edges.delete(e.code);}});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();edges.clear();});
canvas.addEventListener('click',()=>{if(game.mode==='playing'&&!game.connected&&canvas.requestPointerLock)canvas.requestPointerLock();});
document.addEventListener('mousemove',e=>{if(game.mode==='playing'&&document.pointerLockElement===canvas){game.yaw+=e.movementX*.0023;game.pitch=Math.max(-1.03,Math.min(1.03,game.pitch-e.movementY*.002));}});
function renderPinKeyboard(){let rows=[];for(let i=0;i<MAP_KEYBOARD.length;i+=8){rows.push(MAP_KEYBOARD.slice(i,i+8).map((key,j)=>i+j===pinKeyIndex?'['+key+']':' '+key+' ').join(''));}$('pin-keys').textContent=rows.join('\n');}
function openPinEditor(){if(game.mode!=='map')return;const selected=closestPin(game.pins,mapCursor.x,mapCursor.z);pinSelected=selected?.id||null;pinEditing=true;pinKeyIndex=0;pinRepeat=0;$('pin-title').textContent=selected?'EDIT PIN':'NAME YOUR PIN';$('pin-name').value=selected?.name||'';$('pin-error').textContent='';$('pin-delete').classList.toggle('hidden',!selected);$('pin-editor').classList.remove('hidden');renderPinKeyboard();if(!game.connected)$('pin-name').focus?.();}
function closePinEditor(){pinEditing=false;pinSelected=null;$('pin-editor').classList.add('hidden');$('pin-name').blur?.();}
function commitPin(){if(!pinEditing)return;const result=savePin(game.pins,mapCursor,$('pin-name').value||'',pinSelected);if(result.error){$('pin-error').textContent=result.error;return;}const saved=saveProgress(game,previewMode);$('pin-status').textContent=saved?'PIN SAVED: '+result.pin.name:previewMode?'PIN ADDED FOR THIS PREVIEW ONLY':'PIN ADDED — SAVE UNAVAILABLE';closePinEditor();drawMap();}
function removeSelectedPin(){if(!pinEditing||!pinSelected)return;if(deletePin(game.pins,pinSelected)){const saved=saveProgress(game,previewMode);$('pin-status').textContent=saved?'PIN DELETED':previewMode?'PIN REMOVED FOR THIS PREVIEW ONLY':'PIN DELETED — SAVE UNAVAILABLE';}closePinEditor();drawMap();}
function updatePinEditor(p,a,dt){pinRepeat=Math.max(0,pinRepeat-dt);let dx=(btnEdge(p,15)||edges.has('ArrowRight')?1:0)-(btnEdge(p,14)||edges.has('ArrowLeft')?1:0),dy=(btnEdge(p,13)||edges.has('ArrowDown')?1:0)-(btnEdge(p,12)||edges.has('ArrowUp')?1:0);if(!dx&&!dy&&pinRepeat<=0){if(Math.abs(a[0]||0)>.65)dx=Math.sign(a[0]);else if(Math.abs(a[1]||0)>.65)dy=Math.sign(a[1]);if(dx||dy)pinRepeat=.22;}
 if(dx||dy){pinKeyIndex=(pinKeyIndex+dx+dy*8+MAP_KEYBOARD.length*2)%MAP_KEYBOARD.length;renderPinKeyboard();}
 if(btnEdge(p,0)){const value=$('pin-name').value||'',letter=MAP_KEYBOARD[pinKeyIndex]==='SPACE'?' ':MAP_KEYBOARD[pinKeyIndex];if(Array.from(value).length<MAX_PIN_NAME)$('pin-name').value=value+letter;}
 if(btnEdge(p,2))$('pin-name').value=Array.from($('pin-name').value||'').slice(0,-1).join('');
 if(btnEdge(p,4))removeSelectedPin();else if(btnEdge(p,3))commitPin();else if(btnEdge(p,1)||edges.has('Escape'))closePinEditor();
}
$('pin-save').addEventListener('click',commitPin);$('pin-delete').addEventListener('click',removeSelectedPin);$('pin-cancel').addEventListener('click',closePinEditor);
$('full-map').addEventListener('click',event=>{if(game.mode!=='map'||pinEditing)return;const c=$('full-map'),point=clientToMap(event.clientX,event.clientY,c.getBoundingClientRect(),c.width,c.height);if(!point)return;mapCursor.x=point.x;mapCursor.z=point.z;openPinEditor();drawMap();});
function readPad(){try{const pads=navigator.getGamepads?.();return pads&&Array.from(pads).find(p=>p&&p.connected)||null;}catch{return null;}}
function deadzone(v){return Math.abs(v||0)<.18?0:Math.sign(v)*(Math.abs(v)-.18)/.82;}
function btnEdge(p,i){return !!p?.buttons?.[i]?.pressed&&!prevButtons[i];}
function startAttack(kind){const spec=ATTACKS[kind];if(game.grab||game.climb||game.survival.healing>0||game.survival.stamina<spec.cost||!beginSwing(game.combat,kind))return;game.survival.stamina-=spec.cost;sounds.event('swing');}
function announceMissions(){const completed=syncMissions(game);if(completed.length)message('MISSION COMPLETE: '+completed.map(m=>m.title).join(' / '),4);return completed.length>0;}
function useSupply(id){if(useItem(game.survival,id)){message(id==='medkit'?'APPLYING FIRST AID...':id.toUpperCase()+' USED',2);sounds.event('pickup');if(id!=='medkit')saveProgress(game,previewMode);}else message('CANNOT USE '+id.toUpperCase(),1.4);}
function availableObjects(){return game.objects.filter(o=>o.kind!=='npc'||(visibleNpc(o,game.story)&&!game.victims.includes(o.id)&&!o.predatorId));}
let currentStoryNpc=null;
function storyChoices(npc){return npc.bond?bondView(game,npc.id).choices:canChooseStory(game.story,npc.id)?npc.choices:null;}
// Consequences of a two-faced character's choice, or of answering a knock.
function applyEffects(e={}){
 for(const [item,count] of Object.entries(e.give||{}))for(let i=0;i<count;i++)addItem(game.survival,item);
 if(e.heal){game.survival.health=100;game.survival.stamina=100;game.survival.exhausted=false;}
 if(e.hours)game.weather.hour=(game.weather.hour+e.hours)%24;
 if(e.bell)game.bonds.bell=true;
 if(e.watched)raiseWatched(game.bonds,e.watched);
 if(e.follow)startFollowing(game.watcher,e.follow);
 if(e.calm){encounterDirector.active=null;encounterDirector.remaining=Math.max(encounterDirector.remaining,e.calm);}
 if(e.ambush)encounterDirector.remaining=Math.min(encounterDirector.remaining,14);
 if(e.sound)sounds.event(e.sound);
 if(e.flag)recordMissionFlag(game,e.flag);
}
function selectBond(index){const npc=currentStoryNpc,choice=chooseBond(game,npc.id,index);if(!choice)return;applyEffects(choice.effects);$('inspect-text').textContent=choice.text;$('story-choices').classList.add('hidden');currentStoryNpc=null;announceMissions();saveProgress(game,previewMode);}
function answerShelterKnock(){const scene=answerKnock(game.knock);if(!scene)return false;currentStoryNpc=null;applyEffects(scene.effects);$('inspect-title').textContent=scene.title;$('inspect-text').textContent=scene.text;$('story-choices').classList.add('hidden');announceMissions();saveProgress(game,previewMode);setMode('inspect');return true;}
function openStory(npc){currentStoryNpc=npc;$('inspect-title').textContent=npc.title;$('inspect-text').textContent=npc.bond?bondView(game,npc.id).text:storyText(game.story,npc);const choices=storyChoices(npc),hasChoice=!!choices;$('story-choices').classList.toggle('hidden',!hasChoice);if(hasChoice){$('story-choice-a').textContent='1 / A — '+choices[0].label;$('story-choice-b').textContent='2 / X — '+choices[1].label;}setMode('inspect');}
function selectStory(index){if(currentStoryNpc?.bond){selectBond(index);return;}if(!currentStoryNpc||!canChooseStory(game.story,currentStoryNpc.id))return;const npc=currentStoryNpc,choice=chooseStory(game.story,npc.id,npc.choices[index]?.id);if(!choice)return;if(choice.reward)addItem(game.survival,choice.reward);$('inspect-text').textContent=storyText(game.story,npc);$('story-choices').classList.add('hidden');if(choice.transform){const enemy=createEnemy({id:'impostor_'+npc.id,x:npc.x,z:npc.z});enemy.state='transforming';enemy.timer=4;enemy.transformDuration=4;enemy.transformRole=npc.role;enemy.transformNpcId=npc.id;enemy.heading=Math.atan2(game.x-npc.x,game.z-npc.z);enemy.vanishCooldown=8;game.monsters.push(enemy);if(!encounterDirector.active)encounterDirector.active={age:0,horn:Math.random()<.1};setMode('playing');sounds.event('transform');}if(game.story.elene==='help'||game.story.elene==='safe')recordMissionFlag(game,'elene_found');if(game.story.elene==='safe')recordMissionFlag(game,'nino_reunited');announceMissions();saveProgress(game,previewMode);}
$('story-choice-a').addEventListener('click',()=>selectStory(0));$('story-choice-b').addEventListener('click',()=>selectStory(1));
function interact(){
 if(game.inBunker&&answerShelterKnock())return;
 const o=nearestInteractable(availableObjects(),game.x,game.z);
 if(!o){message('NOTHING NEARBY',1);return;}
 if(o.kind==='npc'){openStory(o);return;}
 if(o.kind==='item'){if(addItem(game.survival,o.item)){o.collected=true;if(o.id==='map')queueMissionScene(game.missions,'station_map');if(o.id==='rope')queueMissionScene(game.missions,'station_gear');message(o.title+' FOUND',2);announceMissions();saveProgress(game,previewMode);sounds.event('pickup');}return;}
 if(o.kind==='trace'){currentStoryNpc=null;$('story-choices').classList.add('hidden');let reward='';if(o.id==='abandoned_bag'){const loot=game.objects.find(item=>item.id==='bag_supplies');if(loot&&!loot.collected){addItem(game.survival,'medkit');addItem(game.survival,'energy');loot.collected=true;reward='\n\nFOUND: +1 FIRST-AID KIT, +1 ENERGY BAR.';}else reward='\n\nThe supplies have already been collected.';} $('inspect-title').textContent=o.title;$('inspect-text').textContent=o.text+reward;if(['abandoned_bag','camera','tower_note'].includes(o.id)&&!game.clues.includes(o.id))game.clues.push(o.id);if(o.id==='memory')recordMissionFlag(game,'memory');if(o.requires==='camera'&&recordMissionFlag(game,o.id)){raiseWatched(game.bonds,1);startFollowing(game.watcher,30);}if(o.id==='rave_deck'){recordMissionFlag(game,'rave');sounds.event('rave_echo');}const sceneForTrace={abandoned_bag:'bag',camera:'camera',tower_note:'tower_log',memory:'memory'}[o.id];if(sceneForTrace)queueMissionScene(game.missions,sceneForTrace);announceMissions();saveProgress(game,previewMode);setMode('inspect');sounds.event('pickup');return;}
 if(o.kind==='checkpoint'){game.checkpoint={x:o.x,z:o.z};message('CHECKPOINT SET: '+o.title,3);announceMissions();const saved=saveProgress(game,previewMode);if(!saved&&!previewMode)message('CHECKPOINT SET — SAVE UNAVAILABLE',3);sounds.event('pickup');return;}
 if(o.kind==='mission'&&o.id==='tower_radio'){if(!game.clues.includes('tower_note')){message('FIND THE TOWER LOG BEFORE USING THE RADIO',3);return;}if(recordMissionFlag(game,'radio')){queueMissionScene(game.missions,'tower_radio');message('RADIO STATIC — A RECORDING MENTIONS THE HORN',3);sounds.event('radio');announceMissions();saveProgress(game,previewMode);}else message('THE RADIO HAS ALREADY BEEN CHECKED',2);return;}
 if(o.kind==='climb'){
  if(o.requiresGear&&!game.survival.climbingGear){message('CLIMBING EQUIPMENT REQUIRED',2);return;}
  if(game.survival.stamina<16){message('NOT ENOUGH STAMINA',2);return;}
  game.survival.stamina-=16;game.climb={id:o.id,from:{x:game.x,z:game.z,y:game.y},to:getClimbDestination(o,game.x,game.z),elapsed:0,duration:2.4/healthSpeed(game.survival)};message('HOLD W / LEFT STICK UP TO CLIMB',3);return;
 }
}
function tryRockClimb(){const ledge=game.grounded?findRockLedge({x:game.x,z:game.z,feetY:game.y-1.75,yaw:game.yaw,terrain:groundHeightAt,collision:rockCollision}):null;if(!ledge)return false;if(game.survival.stamina<12){message('NOT ENOUGH STAMINA',2);return true;}game.survival.stamina-=12;game.grounded=false;game.vy=0;game.playerHeading=game.yaw;game.climb={type:'rock',from:{x:game.x,z:game.z,y:game.y},to:{x:ledge.x,z:ledge.z,y:ledge.height+1.75},elapsed:0,targetElapsed:0,expectedSide:0,lastStickSide:0,duration:(1.4+ledge.rise*.35)/healthSpeed(game.survival)};message('HOLD FORWARD · ALTERNATE LEFT AND RIGHT',3);return true;}
function throwStone(){if(game.survival.inventory.stones<=0){message('NO STONES LEFT',1.5);return;}game.survival.inventory.stones--;game.noise={id:++noiseId,x:clampWorld(game.x+Math.sin(game.yaw)*22),z:clampWorld(game.z-Math.cos(game.yaw)*22),fromX:game.x,fromZ:game.z,fromY:game.y-.35,flight:.65,remaining:6};saveProgress(game,previewMode);message('STONE THROWN',1);}
function damagePlayer(amount){if(game.climb){game.climb=null;game.y=groundHeightAt(game.x,game.z)+1.75;}game.grab=null;sounds.event('hurt');if(damage(game.survival,amount)&&cowTakesPlace(game)){game.survival.health=30;if(!game.victims.includes('cow'))game.victims.push('cow');for(const m of game.monsters)if(m.state!=='dead'){m.state='retreat';m.timer=25;m.leapHeight=0;m.targetX=clampWorld(m.x+(m.x-game.x||1)*20);m.targetZ=clampWorld(m.z+(m.z-game.z||1)*20);}encounterDirector.active=null;encounterDirector.remaining=Math.max(encounterDirector.remaining,180);sounds.event('bell');message('IT LETS GO. FAR AWAY, A COW BELL STOPS.',5);}else if(game.survival.health<=0){game.x=game.checkpoint.x;game.z=game.checkpoint.z;game.y=groundHeightAt(game.x,game.z)+1.75;game.vy=0;game.survival.health=75;game.survival.stamina=75;game.survival.exhausted=false;for(const m of game.monsters)resetEnemy(m);sounds.event('bite');message('THEY CAUGHT YOU — YOU WAKE AT THE LAST CHECKPOINT',4);}else message('INJURED — FIND A SAFE PLACE',2);saveProgress(game,previewMode);}
const throughBuilding=(a,b)=>firstSolidHit(a,b)<1;
const solidNpcs=()=>game.objects.filter(n=>n.kind==='npc'&&visibleNpc(n,game.story)&&!game.victims.includes(n.id));
function seesPlayer(m,range=Math.hypot(m.x-game.x,m.z-game.z)){
 return range<150&&hasClearSight({x:m.x,z:m.z,y:walkableHeight(m.x,m.z)+2.3+(m.leapHeight||0)},{x:game.x,z:game.z,y:game.y-(game.crouched?.8:.1)},{terrain:groundHeightAt,rock:(x,z)=>rockSurfaceAt(x,z,rockCollision),trees:collisionTrees,covers:game.objects,blocked:throughBuilding});
}
function applyInput(dt){
 const climbBeforeInput=game.climb,p=readPad(),a=p?.axes||[],b=p?.buttons||[];game.connected=!!p;$('input-status').textContent=p?'CONTROLLER CONNECTED':'KEYBOARD / MOUSE';
 if(game.mode==='start'&&!previewMode&&btnEdge(p,3)&&readSave(game.objects))startFresh();const started=game.mode==='start'&&btnEdge(p,0);if(started)startGame();const initial=game.mode;
 if(initial==='journal'){if(btnEdge(p,1)||btnEdge(p,3)||edges.has('Escape')||edges.has('KeyJ'))closeJournal();}
 else if(initial==='inspect'){if(currentStoryNpc&&storyChoices(currentStoryNpc)&&(btnEdge(p,0)||edges.has('Digit1')))selectStory(0);else if(currentStoryNpc&&storyChoices(currentStoryNpc)&&(btnEdge(p,2)||edges.has('Digit2')))selectStory(1);else if(btnEdge(p,1)||btnEdge(p,5)||edges.has('Escape')||edges.has('KeyE'))setMode('playing');}
 else if(initial==='map'){
  if(pinEditing)updatePinEditor(p,a,dt);
  else if(btnEdge(p,3)||edges.has('KeyJ'))openJournal('map');
  else if(btnEdge(p,1)||btnEdge(p,8)||btnEdge(p,12)||edges.has('KeyM')||edges.has('Tab')||edges.has('Escape'))setMode('playing');
  else{const mx=deadzone(a[0])+(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0),mz=deadzone(a[1])+(keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0);mapCursor.x=Math.max(-HALF,Math.min(HALF,mapCursor.x+mx*650*dt));mapCursor.z=Math.max(-HALF,Math.min(HALF,mapCursor.z+mz*650*dt));if(btnEdge(p,0)||edges.has('Enter'))openPinEditor();}
 }
 else if(initial==='pause'){if(btnEdge(p,3))setReducedFlashes(!reduceFlashes);else if(btnEdge(p,0)||btnEdge(p,1)||btnEdge(p,9)||edges.has('Escape'))setMode('playing');}
 else if(initial==='playing'){
  if(edges.has('KeyJ'))openJournal('playing');
  else if(btnEdge(p,8)||btnEdge(p,12)||edges.has('KeyM')||edges.has('Tab'))setMode('map');
  else if(btnEdge(p,9)||edges.has('Escape'))setMode('pause');
  else {
   if(btnEdge(p,3)||edges.has('KeyC')){game.camera=game.camera==='first'?'third':'first';message(game.camera==='first'?'FIRST PERSON':'THIRD PERSON',1.4);}
   const held=keys.has('KeyF')||!!b[2]?.pressed||!!b[1]?.pressed;
   if(suppressAttackUntilRelease){if(!held)suppressAttackUntilRelease=false;attackHeld=false;chargePending=false;}
   else if(game.grab){if(btnEdge(p,2)||btnEdge(p,1)||edges.has('KeyF'))game.grab.presses++;chargePending=false;}
   else {if(held&&!attackHeld){chargePending=true;charge=0;}if(held&&chargePending){charge+=dt;if(charge>=.55){startAttack('heavy');chargePending=false;}}if(!held&&attackHeld&&chargePending){startAttack('light');chargePending=false;}}
   attackHeld=held;
   if(!game.grab&&!game.climb){
    if(btnEdge(p,5)||edges.has('KeyE'))interact();
    if(btnEdge(p,4)||edges.has('KeyQ'))throwStone();
    if(btnEdge(p,7)||edges.has('KeyR')){cycleLight(game.survival);message(['LIGHT OFF','FLASHLIGHT ON','NIGHT VISION ON'][game.survival.lightMode],1.5);}
    if(btnEdge(p,13)||edges.has('KeyH'))useSupply('medkit');
    if(btnEdge(p,14)||edges.has('KeyZ'))useSupply('energy');
    if(btnEdge(p,15)||edges.has('KeyV'))useSupply('water');
   }
   if(game.mode==='playing'){
    game.yaw+=deadzone(a[2])*2.3*dt;game.pitch=Math.max(-1.03,Math.min(1.03,game.pitch-deadzone(a[3])*1.65*dt));
    let side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+deadzone(a[0]);
    let forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-deadzone(a[1]);
    let mag=Math.hypot(side,forward);if(mag>1){side/=mag;forward/=mag;mag=1;}
    game.crouched=keys.has('ControlLeft')||keys.has('ControlRight')||!!b[6]?.pressed||(b[6]?.value||0)>.35;
    const cover=nearbyCover(game.objects,game.x,game.z);
    game.hidden=!!(game.crouched&&cover&&game.monsters.every(m=>{if(m.state==='mimic')return true;const range=Math.hypot(m.x-game.x,m.z-game.z);return range>=80||(range>8&&!seesPlayer(m,range));}));
    let consumedJump=false;if(!game.climb&&!game.grab&&game.grounded&&game.crouched&&((btnEdge(p,0)&&!started)||edges.has('Space')))consumedJump=tryRockClimb();
    if(game.climb){const c=game.climb;if(c.type==='rock'){const stick=Math.abs(a[0]||0)>.48?Math.sign(a[0]):0,edgeSide=edges.has('KeyA')||edges.has('ArrowLeft')?-1:edges.has('KeyD')||edges.has('ArrowRight')?1:stick&&stick!==c.lastStickSide?stick:0;c.lastStickSide=stick;if(forward>.18&&edgeSide&&!applyClimbGrip(c,game.survival,edgeSide)&&game.survival.stamina<4)message('REST TO RECOVER STAMINA',1.3);}else c.advancing=forward>.18;
     const cancel=c===climbBeforeInput&&(c.type==='rock'?(btnEdge(p,1)||edges.has('Space')):(btnEdge(p,5)||edges.has('KeyE')));if(cancel){const start=c.from;game.x=start.x;game.z=start.z;game.y=start.y;game.vy=0;game.grounded=true;game.climb=null;consumedJump=true;suppressAttackUntilRelease=true;message('CLIMB CANCELLED',1.5);}}
    const blocked=!!game.grab||!!game.climb||game.survival.healing>0;game.scrambling=false;
    game.moving=mag>.05&&!blocked;game.sprinting=game.moving&&!game.crouched&&(keys.has('ShiftLeft')||keys.has('ShiftRight')||!!b[10]?.pressed)&&canSprint(game.survival);
    if(!blocked){let speed=(game.crouched?CROUCH_SPEED:game.sprinting?RUN_SPEED:WALK_SPEED)*healthSpeed(game.survival);
     const fx=Math.sin(game.yaw)*forward+Math.cos(game.yaw)*side,fz=-Math.cos(game.yaw)*forward+Math.sin(game.yaw)*side;
     const gradX=(groundHeightAt(game.x+.4,game.z)-groundHeightAt(game.x-.4,game.z))/.8,gradZ=(groundHeightAt(game.x,game.z+.4)-groundHeightAt(game.x,game.z-.4))/.8;
     const slopeFactor=game.grounded&&isScrambleRoute(game.x,game.z)?steepTrailSpeedFactor(gradX,gradZ,fx,fz):1;
     game.scrambling=slopeFactor<1;if(game.scrambling){if(game.sprinting)speed=WALK_SPEED*healthSpeed(game.survival);speed*=slopeFactor;game.sprinting=false;}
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
let bellTimer=0,omenTimer=0;
// Dread that never announces itself: the figure, the steps, the bell, the lane and the knocking.
function updateDread(dt){
 syncPresence(game);const w=game.watcher;
 const living=game.monsters.filter(m=>!['dead','mimic'].includes(m.state)),nearest=Math.min(Infinity,...living.map(m=>Math.hypot(m.x-game.x,m.z-game.z)));
 const threat=living.some(m=>['chase','windup','lunge','leap_prepare','leap_air','transforming','watch'].includes(m.state)&&Math.hypot(m.x-game.x,m.z-game.z)<90);
 const clear=(x,z)=>Math.abs(x)<HALF-12&&Math.abs(z)<HALF-12&&!nearBunker(x,z)&&!insideLandmark(x,z,2)&&walkableHeight(x,z)<groundHeightAt(x,z)+.6&&!collisionTrees.some(t=>Math.hypot(t.x-x,t.z-z)<1.8);
 const sight=(x,z)=>hasClearSight({x:game.x,y:game.y,z:game.z},{x,y:groundHeightAt(x,z)+1.6,z},{terrain:groundHeightAt,rock:(a,b)=>rockSurfaceAt(a,b,rockCollision),trees:collisionTrees,covers:game.objects,blocked:throughBuilding});
 advanceWatcher(w,game,dt,{threat,findSpot:()=>findWatcherSpot(game,{isClear:clear,hasSight:sight})});
 for(const s of advanceFollower(w,game,dt))sounds.event(s.type,s);
 if(game.bonds.bell){if(!threat)encounterDirector.remaining-=dt*.5;bellTimer-=dt;const every=bellInterval(nearest);if(every===Infinity)bellTimer=Math.min(bellTimer,.5);else if(bellTimer<=0){bellTimer=every;sounds.event('bell',{volume:nearest<35?1.3:.8});}}
 // Crows leave the trees some time before an encounter begins.
 omenTimer-=dt;if(omenTimer<=0&&!game.inBunker&&encounterDirector.remaining>0&&encounterDirector.remaining<9){omenTimer=60;sounds.event('wings',{pan:Math.random()*1.6-.8});}
 for(const e of advanceWalk(game.walk,game)){
  if(e.type==='touch'){sounds.event('low');message('THE LAST TREE. NOW WALK OUT.',3);}
  if(e.type==='line'){for(let i=0;i<2;i++)w.echo.push({in:.1+i*.5,pan:0,volume:1.2});if(e.text)message(e.text,3.5);}
  if(e.type==='looked'||e.type==='kept'){recordMissionFlag(game,'walk_out');if(e.type==='looked'){raiseWatched(game.bonds,1);
    // He is standing further down the lane. He was close enough to touch.
    const z=Math.max(231.5,game.z-9);if(game.z-z>3)placeWatcher(w,game,{x:-500,z},'man').stare=2;sounds.event('low');}
   else{startFollowing(w,20);message('THE FOOTSTEPS STOP AT THE EDGE OF THE TREES.',3);}announceMissions();saveProgress(game,previewMode);}
 }
 for(const e of advanceKnock(game.knock,game,dt)){
  if(e.type==='knock')sounds.event('knock');else message(e.text,e.type==='voice'?7:4);
  if(e.type==='silence'){recordMissionFlag(game,e.flag);announceMissions();saveProgress(game,previewMode);}
 }
}
// These never wander: they stand where they are and turn to face Filip.
function keepsWatching(n,dt){if(!['vakho','tamar','other_elene'].includes(n.id)&&!(n.id==='cow'&&game.bonds.stage.cow==='bonded'))return false;const m=n.motion=n.motion||{homeX:n.x,homeZ:n.z,phase:0,seq:0,wait:1,targetX:n.x,targetZ:n.z,walking:false,heading:0};m.phase+=dt;m.walking=false;m.heading=Math.atan2(game.x-n.x,game.z-n.z);return true;}
function leadHorse(n,dt){const lead=horseLeadStep(game,n,dt);if(!lead)return false;n.motion=n.motion||{homeX:n.x,homeZ:n.z,phase:0,seq:0,wait:1,targetX:n.x,targetZ:n.z,walking:false,heading:0};const m=n.motion;m.phase+=dt;
 if(lead.arrived){Object.assign(m,{homeX:n.x,homeZ:n.z,targetX:n.x,targetZ:n.z,wait:3,walking:false});recordMissionFlag(game,'horse_led');addItem(game.survival,'energy');message('THE HORSE STOPS BESIDE A SHELTER. SOMEONE LEFT FOOD HERE.',4);announceMissions();saveProgress(game,previewMode);return true;}
 if(lead.waiting){m.walking=false;m.heading=Math.atan2(game.x-n.x,game.z-n.z);return true;}
 const to=resolvePursuerMotion(n.x,n.z,lead.dx,lead.dz,{terrain:groundHeightAt,collision:rockCollision,trees:collisionTrees,covers:game.objects});m.walking=Math.hypot(to.x-n.x,to.z-n.z)>.0001;m.heading=Math.atan2(to.x-n.x,to.z-n.z);n.x=to.x;n.z=to.z;return true;}
function updateWorld(dt){
 for(const n of game.objects){if(n.predatorId&&!game.monsters.some(m=>m.id===n.predatorId&&m.state==='prey_feed'&&m.preyId===n.id))n.predatorId=null;}
 for(const n of game.objects)if(n.kind==='npc'&&visibleNpc(n,game.story)&&!game.victims.includes(n.id)&&!n.predatorId&&!(n.id==='trail_horse'&&leadHorse(n,dt))&&!keepsWatching(n,dt))advanceNpcMotion(n,dt,(x,z,dx,dz)=>resolvePursuerMotion(x,z,dx,dz,{terrain:groundHeightAt,collision:rockCollision,trees:collisionTrees,covers:game.objects,bodies:[{x:game.x,z:game.z,radius:.75}]}));
 if(game.climb){const c=game.climb;if(c.type==='rock')c.elapsed=Math.min(c.targetElapsed||0,c.elapsed+dt*2.8);else if(c.advancing)c.elapsed+=dt;const t=Math.min(1,c.elapsed/c.duration);
  if(c.type==='rock'){
   // Rise beside the wall first, then move onto the ledge rather than through it.
   const vertical=Math.min(1,t/.65),forward=Math.max(0,(t-.65)/.35);
   game.x=c.from.x+(c.to.x-c.from.x)*forward;game.z=c.from.z+(c.to.z-c.from.z)*forward;
   game.y=c.from.y+(c.to.y+.25-c.from.y)*vertical-.25*forward;
   if(t===1){game.climb=null;game.y=walkableHeight(game.x,game.z)+1.75;game.vy=0;game.grounded=true;message('CLIMB COMPLETE',1.5);}
  }else{
   game.x=c.from.x+(c.to.x-c.from.x)*t;game.z=c.from.z+(c.to.z-c.from.z)*t;const targetY=groundHeightAt(c.to.x,c.to.z)+1.75;game.y=c.from.y+(targetY-c.from.y)*t+Math.sin(t*Math.PI)*1.4;if(t===1){game.climb=null;game.y=targetY;game.grounded=true;message('CLIMB COMPLETE',1.5);if(c.id==='summit_rope'){recordMissionFlag(game,'ridge');queueMissionScene(game.missions,'ridge');announceMissions();saveProgress(game,previewMode);}}
  }
 }
 if(game.missionApparition){game.missionApparition.remaining-=dt;if(game.missionApparition.remaining<=0)game.missionApparition=null;}
 updateDread(dt);
 const scene=advanceMissionScene(game.missions,missionSceneTimer,game,dt);
 if(scene){if(scene.message)message(scene.message,3);sounds.event(scene.sound);if(scene.type==='follow'){startFollowing(game.watcher,50);game.watcher.cooldown=Math.min(game.watcher.cooldown,8);}if(scene.fog)encounterDirector.fogRemaining=Math.max(encounterDirector.fogRemaining,scene.fog);
  if(scene.type==='shadow'){const spot=findRevealSpot();if(spot)game.missionApparition={...spot,remaining:5,duration:5};}
  if(scene.type==='ambush'&&beginMissionAmbush(encounterDirector,game,findRevealSpot()))sounds.event('ambush');
  saveProgress(game,previewMode);
 }
 for(const event of advanceHorrorDirector(encounterDirector,game,dt,{findSpot:()=>findEncounterSpot()||findRevealSpot(),canSpawn:(x,z)=>!nearBunker(x,z)&&!insideLandmark(x,z,2)&&walkableHeight(x,z)<groundHeightAt(x,z)+.6&&!foliage.some(t=>Math.hypot(t.x-x,t.z-z)<2)})){if(event.type==='fog'){sounds.event('fog');message('SOMETHING MOVES IN THE FOG...',2);}if(event.type==='ambush'){saveProgress(game,previewMode);if(!event.disguised)sounds.event('ambush');}if(event.type==='horn'){sounds.event('horn');message('A DISTANT HORN CALLS THEM AWAY...',4);}}
 if(game.noise){const before=game.noise.flight||0;game.noise.flight=Math.max(0,before-dt);if(before>0&&game.noise.flight===0)sounds.event('stone');game.noise.remaining-=dt;if(game.noise.remaining<=0)game.noise=null;}
 if(game.grab){game.grab.remaining-=dt;if(game.grab.presses>=3){const m=game.grab.enemy;m.stunRemaining=2;m.state='stunned';game.grab=null;message('YOU BROKE FREE!',2);}else if(game.grab.remaining<=0){const lost=loseLeftArm(game.survival);sounds.event('bite');damagePlayer(50);if(lost)message('LEFT ARM LOST — CLIMBING IS HARDER',5);}}
 const healingBefore=game.survival.healing;advanceSurvival(game.survival,dt,{moving:game.moving,sprinting:game.sprinting});if(healingBefore>0&&game.survival.healing===0)saveProgress(game,previewMode);
 let closest=Infinity,visibleThreat=Infinity;
 for(const m of game.monsters){updateGroundMist(m,dt);const range=Math.hypot(m.x-game.x,m.z-game.z);if(!['mimic','dead','emerging','retreat','called'].includes(m.state)&&!(m.state==='transforming'&&m.timer>1.55))closest=Math.min(closest,range);if(['chase','windup','lunge','leap_prepare','leap_air'].includes(m.state))visibleThreat=Math.min(visibleThreat,range);if(game.grab&&game.grab.enemy===m)continue;
  const enemyX=m.x,enemyZ=m.z;
  const visible=seesPlayer(m,range);
  const canLeapTo=(x,z)=>!nearBunker(x,z)&&!insideLandmark(x,z,2)&&Math.hypot(x-game.x,z-game.z)>=5&&walkableHeight(x,z)<groundHeightAt(x,z)+.6&&!collisionTrees.some(t=>Math.hypot(t.x-x,t.z-z)<1.6)&&!game.objects.some(o=>o.kind==='cover'&&Math.hypot(o.x-x,o.z-z)<3)&&Math.abs(groundHeightAt(x,z)-groundHeightAt(game.x,game.z))<7;
  for(const event of updateEnemy(m,{...game,lightMode:game.survival.lightMode,lightUpgraded:game.survival.lightUpgraded},{noise:game.noise&&game.noise.flight<=0?game.noise:null,fogStrength:game.fog.strength,visible,canLeapTo,steer,findPrey:enemy=>choosePrey(enemy,game,game.objects,game,(e,n)=>visibleNpc(n,game.story)&&!insideBunker(n.x,n.z)&&hasClearSight({x:e.x,z:e.z,y:walkableHeight(e.x,e.z)+2},{x:n.x,z:n.z,y:walkableHeight(n.x,n.z)+1},{terrain:groundHeightAt,rock:(x,z)=>rockSurfaceAt(x,z,rockCollision),trees:collisionTrees,covers:game.objects,blocked:throughBuilding})),getPrey:id=>game.objects.find(n=>n.id===id&&!game.victims.includes(id)&&visibleNpc(n,game.story)&&(!n.predatorId||n.predatorId===m.id))},dt)){
   if(event.type==='transform_break')sounds.event('transform_break');if(['pursuit','reveal'].includes(event.type))sounds.event('roar');if(['spotted','windup','leap_warning'].includes(event.type))sounds.event('warning');
   if(event.type==='prey_attacked'){const n=game.objects.find(o=>o.id===event.id);if(n)n.predatorId=m.id;}
   if(event.type==='prey_eaten'){const n=game.objects.find(o=>o.id===event.id);if(n)n.predatorId=null;if(!game.victims.includes(event.id)){game.victims.push(event.id);saveProgress(game,previewMode);}if(range<65)sounds.event('bite');}
   if(event.type==='windup')message('IT IS ABOUT TO ATTACK!',1.1);
   if(event.type==='leap_warning')message('SOMETHING IS ABOUT TO LEAP!',1.1);
   if(event.type==='damage')damagePlayer(event.amount);
   if(event.type==='grab'&&!game.grab){game.grab={enemy:m,remaining:3,presses:0};message('BREAK FREE!',2);}
  }
  const enemyMove=resolvePursuerMotion(enemyX,enemyZ,m.x-enemyX,m.z-enemyZ,{terrain:groundHeightAt,collision:rockCollision,trees:collisionTrees,covers:game.objects,airborne:m.state==='leap_air',height:m.leapHeight||0,keepOutOfBunkers:true,bodies:m.state==='leap_air'?[]:bodiesNear(enemyX,enemyZ,[],game.monsters,m)});m.x=enemyMove.x;m.z=enemyMove.z;
 }
 $('danger').textContent=visibleThreat<90?(visibleThreat<32?'DANGER CLOSE':'SOMETHING IS NEAR'):'';worldTime+=dt;if(game.moving&&game.grounded&&game.distanceWalked-lastStepDistance>(game.crouched?3:game.sprinting?1.65:2.2)){lastStepDistance=game.distanceWalked;sounds.event(game.sprinting?'run':'walk');}if(worldTime-lastAutosave>20&&!game.grab&&!game.climb&&game.survival.healing<=0){lastAutosave=worldTime;saveProgress(game,previewMode);}if(!towerSoundPlayed&&Math.hypot(game.x+600,game.z+735)<45){towerSoundPlayed=true;sounds.event('footstep');message('FOOTSTEPS ABOVE...',2);}if(Math.hypot(game.x-RAVE.x,game.z-RAVE.z)<135&&worldTime-lastRaveAmbient>28){lastRaveAmbient=worldTime;sounds.event('rave_echo');}if(Math.hypot(game.x-GROVE.x,game.z-GROVE.z)<120&&worldTime-lastGroveAmbient>50){lastGroveAmbient=worldTime;sounds.event('whisper');}sounds.update(worldTime,game.survival.health,game.survival.stamina,closest,game.weather.wind,game.weather.rain);
}
function findEncounterSpot(){const fx=Math.sin(game.yaw),fz=-Math.cos(game.yaw),rx=Math.cos(game.yaw),rz=Math.sin(game.yaw);for(const dist of [55,65,75])for(const side of [0,-8,8,-16,16]){const x=clampWorld(game.x+fx*dist+rx*side),z=clampWorld(game.z+fz*dist+rz*side),y=groundHeightAt(x,z);if(Math.abs(Math.atan2(y+2-game.y,dist)-game.pitch)>.5)continue;let blocked=false;for(let k=1;k<=8;k++){const t=k/9,px=game.x+(x-game.x)*t,pz=game.z+(z-game.z)*t,ray=game.y+(y+2-game.y)*t;if(groundHeightAt(px,pz)>ray-.1||foliage.some(tree=>Math.hypot(tree.x-px,tree.z-pz)<1.8)){blocked=true;break;}}if(!blocked&&!nearBunker(x,z)&&!insideLandmark(x,z,2)&&walkableHeight(x,z)<y+1&&!throughBuilding({x:game.x,y:game.y,z:game.z},{x,y:y+2,z}))return {x,z};}return null;}
// Prefer a visible, unobstructed spot for the scripted lightning silhouette.
function findRevealSpot(){const fx=Math.sin(game.yaw),fz=-Math.cos(game.yaw),rx=Math.cos(game.yaw),rz=Math.sin(game.yaw),eyeY=game.y;
 for(const dist of [16,20,26,32])for(const side of [0,-4,4,-7,7]){const x=clampWorld(game.x+fx*dist+rx*side),z=clampWorld(game.z+fz*dist+rz*side),y=groundHeightAt(x,z),targetY=y+2.0;if(Math.abs(Math.atan2(targetY-eyeY,dist)-game.pitch)>.42)continue;let blocked=false;
  for(let k=1;k<=5;k++){const t=k/6,px=game.x+(x-game.x)*t,pz=game.z+(z-game.z)*t,ray=eyeY+(targetY-eyeY)*t;if(groundHeightAt(px,pz)>ray-.15||foliage.some(tree=>Math.hypot(tree.x-px,tree.z-pz)<2.2)){blocked=true;break;}}
  if(!blocked&&!nearBunker(x,z)&&!insideLandmark(x,z,2)&&!throughBuilding({x:game.x,y:eyeY,z:game.z},{x,y:targetY,z})&&!game.objects.some(o=>o.kind==='cover'&&Math.hypot(o.x-x,o.z-z)<3)&&walkableHeight(x,z)<y+.6)return {x,y,z};
 }return null;
}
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
function drawMonster(m,silhouette=false){if(!silhouette&&(m.state==='emerging'||(m.state==='dead'&&m.deathRemaining<=0)))return;const scale=m.state==='transforming'?Math.max(.001,Math.min(1,(1-m.timer/m.transformDuration-.20)/.8)):1;const p=(mesh,x,y,z,q,dx,dy,dz,w,h,d)=>part(mesh,x,y,z,q,dx*scale,dy*scale,dz*scale,w*scale,h*scale,d*scale);const l=(mesh,x,y,z,q,dx,dy,dz,w,h,d,a)=>limb(mesh,x,y,z,q,dx*scale,dy*scale,dz*scale,w*scale,h*scale,d*scale,a);const y=walkableHeight(m.x,m.z)+(m.leapHeight||0),q=m.heading||0,moving=['roam','investigate','distracted','chase','lunge','leap_air','prey_hunt'].includes(m.state),phase=(m.phase||0)*(m.state==='chase'?7:4),s=moving?Math.sin(phase)*.28:0;
 if(!silhouette&&(m.state==='mimic'||m.state==='revealing')){const reveal=m.state==='revealing'?Math.max(0,1-m.timer/.8):0,scale=3.4*(1-reveal*.75),mesh=environmentMeshes.rock_09||stoneMesh;actorMaterial(0);gl.uniform1f(loc.material,2);draw(mesh,model(m.x,y-.12,m.z,.4,scale,scale,scale));gl.uniform1f(loc.material,0);if(m.state==='mimic'||reveal<.5)return;}

 if(m.state==='transforming'){const t=1-m.timer/m.transformDuration;if(t<.96)drawNpc({id:m.transformNpcId,role:m.transformRole,x:m.x,z:m.z,motion:{heading:m.heading,phase:worldTime,walking:false}},t);actorMaterial(0);gl.uniform1f(loc.material,0);
  const cloud=Math.min(1,t*3)*Math.min(1,(1-t)*5);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(loc.opacity,.28*cloud);gl.uniform1f(loc.smoke,1);
  for(let i=0;i<22;i++){const a=i*2.4+worldTime*(1.7+(i%3)*.3),r=(.10+(i%4)*.09)*Math.min(1,t*3),h=.25+(i%6)*.37+Math.sin(worldTime*3+i)*.12,size=(.75+(i%3)*.18)*Math.min(1,t*4);part(darkRound,m.x,y,m.z,q,Math.cos(a)*r,h,Math.sin(a)*r,size,size*.85,size);}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(loc.opacity,1);gl.uniform1f(loc.smoke,0);
 }
 if(actorAssets.monster){const monster=actorAssets.monster,animated=['roam','investigate','distracted','chase','lunge','leap_air','prey_hunt'].includes(m.state);const twitch=m.state==='transforming'?Math.sin((1-m.timer/m.transformDuration)*72)*.07:Math.sin((m.phase||0)*3)*.015;const pose=actorFrame(monster,animated,(m.phase||0)*1.15);const height=1.46*scale;gl.uniform1f(loc.material,0);gl.uniform1f(loc.monsterTint,1);gl.uniform1f(loc.silhouette,silhouette?1:0);actorMaterial(0);draw(pose,multiply(multiply(model(m.x,y,m.z,-q,height,height,height),rotateZ(twitch)),rotateX(m.state==='dead'?1.35:m.state==='prey_feed'?.48+Math.sin((m.phase||0)*5)*.10:0)));gl.uniform1f(loc.monsterTint,0);gl.uniform1f(loc.silhouette,0);return;}
 gl.uniform1f(loc.silhouette,silhouette?1:0);actorMaterial(2,.28,.10,.44,.40);
 p(creatureSegment,m.x,y,m.z,q,0,1.57,0,.72,1.35,.38);p(creatureSegment,m.x,y,m.z,q,0,1.43,0,.43,.35,.35);
 actorMaterial(2,.38,.00,.25,.15);p(creatureSegment,m.x,y,m.z,q,0,2.78,-.03,.48,.55,.44);
 actorMaterial(2,.25,.45,.50,.53);for(const side of [-1,1]){const a=side*s;l(creatureSegment,m.x,y,m.z,q,side*.19,1.62,0,.23,.80,.22,a);l(creatureSegment,m.x,y,m.z,q,side*.20,.84,-Math.sin(a)*.55,.20,.78,.20,a*.55);p(blackSegment,m.x,y,m.z,q,side*.20,.02,-Math.sin(a)*.55-.10,.22,.18,.42);
  l(creatureSegment,m.x,y,m.z,q,side*.45,2.72,0,.19,1.08,.20,-a*.6);l(creatureSegment,m.x,y,m.z,q,side*.48,1.72,Math.sin(a)*.25,.15,1.00,.16,a*.3);p(blackSegment,m.x,y,m.z,q,side*.48,.53,Math.sin(a)*.25,.23,.28,.20);
  for(let finger=-1;finger<=1;finger++)l(blackSegment,m.x,y,m.z,q,side*.48+finger*.07,.58,Math.sin(a)*.25,.04,.30,.05,finger*.08);
 }
 actorMaterial(0);gl.uniform1f(loc.silhouette,0);
}
function actorAssetName(n){return n.role==='cow'?'cow':n.role==='horse'?'horse':['nino','ana','maia','elene','tamar','other_elene'].includes(n.id)||n.role==='child'?'hiker':'man';}
function drawNpc(n,transform=0){const asset=actorAssets[actorAssetName(n)];if(!asset){drawNpcFallback(n);return;}
 const x=n.x,z=n.z,y=walkableHeight(x,z),walking=!!n.motion?.walking&&!transform&&!n.predatorId,q=n.motion?.heading||0,scale=n.role==='child'?.69:1;
 const twitch=transform>0?Math.sin(transform*87)*.06:0,distort=transform>0?Math.max(.13,1-Math.max(0,transform-.50)*1.7):1;
 const sx=scale*distort*(1+transform*.20),sy=scale*distort*(1+transform*.42),sz=scale*distort;
 gl.uniform1f(loc.material,0);actorMaterial(0);gl.uniform1f(loc.silhouette,transform>0?Math.max(0,transform-.12)*.8:n.shade||0);
 const tilt=transform>0?Math.sin(transform*45)*transform*.22:0;draw(actorFrame(asset,walking,n.motion?.phase||worldTime),multiply(multiply(model(x+twitch,y,z,q,sx,sy,sz),rotateZ(tilt)),rotateX(n.predatorId?1.45:0)));gl.uniform1f(loc.silhouette,0);
}
function drawNpcFallback(n){
 const x=n.x,z=n.z,y=walkableHeight(x,z),q=Math.atan2(game.x-x,-(game.z-z));actorMaterial(0);
 if(n.role==='horse'||n.role==='cow'){
  const body=n.role==='horse'?fleshRound:medicalMesh,head=n.role==='horse'?fleshRound:medicalMesh;
  part(body,x,y,z,q,0,1.0,0,1.0,.85,1.65);part(head,x,y,z,q,0,1.35,-1.05,.55,.52,.65);part(body,x,y,z,q,0,1.10,-.75,.48,.7,.55);
  for(const side of [-1,1])for(const front of [-.55,.55])part(body,x,y,z,q,side*.36,.1,front,.18,.95,.20);
  part(hairRound,x,y,z,q,0,1.35,.9,.12,.65,.12);if(n.role==='horse')for(const side of [-1,1])part(hairRound,x,y,z,q,side*.19,1.78,-1.0,.12,.28,.12);
 }else{
  const scale=n.role==='child'?.68:1,shirt=n.role==='wrestler'?fleshRound:n.role==='villager'?waterMesh:jacketSegment;
  part(shirt,x,y,z,q,0,.91*scale,0,.66*scale,.75*scale,.38*scale);part(skinSegment,x,y,z,q,0,1.68*scale,0,.31*scale,.32*scale,.30*scale);part(hairRound,x,y,z,q,0,1.92*scale,0,.33*scale,.12*scale,.32*scale);
  for(const side of [-1,1]){part(pantsSegment,x,y,z,q,side*.16*scale,.05,0,.24*scale,.9*scale,.25*scale);part(shirt,x,y,z,q,side*.4*scale,.75*scale,0,.19*scale,.76*scale,.21*scale);}
  if(n.role==='hiker')part(packRound,x,y,z,q,0,.98*scale,.27*scale,.52*scale,.6*scale,.3*scale);
 }
}
function drawRaveDJ(){if(Math.hypot(game.x-RAVE.x,game.z-RAVE.z)>180)return;const asset=actorAssets.man,y=groundHeightAt(RAVE.x+8,RAVE.z+8);actorMaterial(0);gl.uniform1f(loc.material,0);if(!asset){draw(jacketSegment,model(RAVE.x+8,y+.15,RAVE.z+8,0,.7,.3,1.1));draw(skinSegment,model(RAVE.x+8,y+.15,RAVE.z+7.3,0,.3,.25,.3));return;}draw(actorFrame(asset,false,0),multiply(model(RAVE.x+8,y+.20,RAVE.z+8,1.1,1,1,1),rotateX(Math.PI/2)));}
function drawPlayer(){const y=game.y-1.75,q=modelHeadingForMovement(game.playerHeading),pose=playerPose(game,worldTime),step=Math.sin(pose.phase)*pose.motion*(game.sprinting?.62:.43),crouch=game.crouched?.22:0;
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
 const motion=sabreMotion(game.combat);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(loc.vp,false,projection);gl.uniform3fv(loc.eye,[0,0,0]);gl.uniform1f(loc.dread,0);gl.uniform1f(loc.vision,0);actorMaterial(0);
 if(game.climb?.type==='rock'){const c=game.climb,p=c.duration?c.elapsed/c.duration:0,move=Math.sin(p*Math.PI*10)*.15;for(const side of [-1,1]){if(side===-1&&game.survival.armLost)continue;draw(jacketSegment,model(side*.46,-.85+side*move,-1.12,0,.19,.48,.22));draw(skinSegment,model(side*.46,-.43+side*move,-1.13,0,.16,.20,.16));}return;}
 draw(jacketSegment,model(.68+motion.x*.35,-.92+motion.y,-1.05+motion.z,0,.23,.55,.24));draw(skinSegment,model(.65+motion.x,-.58+motion.y,-1.12+motion.z,0,.17,.20,.16));draw(sabreMesh,multiply(multiply(model(.58+motion.x,-.67+motion.y,-1.35+motion.z,0,.82,.82,.82),rotateZ(.17+motion.roll)),rotateX(motion.pitch)));
}
const mapCache=document.createElement('canvas');mapCache.width=450;mapCache.height=450;const mapCtx=mapCache.getContext('2d');
function makeMap(){const img=mapCtx.createImageData(450,450);for(let py=0;py<450;py++)for(let px=0;px<450;px++){const x=(px/449-.5)*WORLD_SIZE,z=(py/449-.5)*WORLD_SIZE,h=heightAt(x,z),c=terrainColor(x,z,h),i=(py*450+px)*4,contour=Math.abs((h/12)%1-.5)<.035?.83:1;img.data[i]=Math.min(255,c[0]*255*1.35*contour);img.data[i+1]=Math.min(255,c[1]*255*1.34*contour);img.data[i+2]=Math.min(255,c[2]*255*1.23*contour);img.data[i+3]=255;}mapCtx.putImageData(img,0,0);mapCtx.strokeStyle='#d4c49a99';mapCtx.lineWidth=1.2;for(const line of ROUTES){mapCtx.beginPath();line.forEach(([x,z],i)=>{let px=(x/HALF*.5+.5)*450,py=(z/HALF*.5+.5)*450;if(i===0)mapCtx.moveTo(px,py);else mapCtx.lineTo(px,py);});mapCtx.stroke();}}
makeMap();
function drawMap(){const c=$('full-map'),g=c.getContext('2d'),W=c.width,H=c.height;g.fillStyle='#131c19';g.fillRect(0,0,W,H);let side=Math.min(H-38,W-60),left=(W-side)/2,top=(H-side)/2;g.drawImage(mapCache,left,top,side,side);g.strokeStyle='#b7c9aa55';g.lineWidth=2;g.strokeRect(left,top,side,side);
 const pos=(x,z)=>[left+(x/WORLD_SIZE+.5)*side,top+(z/WORLD_SIZE+.5)*side];
 g.font='bold 13px Arial';g.textBaseline='middle';for(const b of BUNKERS){const [x,y]=pos(b.x,b.z);g.fillStyle='#a7debf';g.fillRect(x-3,y-3,6,6);}for(const p of LANDMARKS){const [x,y]=pos(p.x,p.z);g.fillStyle='#e8dbb6';g.fillRect(x-4,y-4,8,8);g.fillStyle='#f1f3e9';g.fillText(p.name.toUpperCase(),x+9,y-2);}
 for(const creature of game.monsters){if(!['chase','windup','lunge','leap_prepare','leap_air'].includes(creature.state))continue;const m=pos(creature.x,creature.z);g.fillStyle='#df7163';g.beginPath();g.arc(...m,5,0,Math.PI*2);g.fill();}
 for(const pin of game.pins){const [x,y]=pos(pin.x,pin.z);g.fillStyle='#f6c374';g.beginPath();g.arc(x,y,6,0,Math.PI*2);g.fill();g.fillStyle='#fff1cc';g.font='bold 13px Arial';g.fillText(pin.name,x+9,y-7);}
 const cursor=pos(mapCursor.x,mapCursor.z);g.strokeStyle='#fff6c9';g.lineWidth=2;g.beginPath();g.arc(cursor[0],cursor[1],10,0,Math.PI*2);g.moveTo(cursor[0]-14,cursor[1]);g.lineTo(cursor[0]+14,cursor[1]);g.moveTo(cursor[0],cursor[1]-14);g.lineTo(cursor[0],cursor[1]+14);g.stroke();
 const p=pos(game.x,game.z);g.fillStyle='#e7f3a6';g.beginPath();g.arc(...p,8,0,Math.PI*2);g.fill();g.strokeStyle='#172617';g.lineWidth=2;g.stroke();g.fillStyle='#fff';g.fillText('FILIP',p[0]+13,p[1]+1);
 if(game.survival.mapFragment){const a=pos(930,-550),b=pos(-600,-735);g.strokeStyle='#f5d274';g.lineWidth=3;g.setLineDash([8,7]);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.setLineDash([]);g.fillStyle='#ffe39e';g.fillText('DISCOVERED ROUTE',a[0]-110,a[1]-16);}
 g.font='bold 18px Georgia';g.fillStyle='#e8e9d4';g.fillText('N',left+side-22,top+20);}
function drawMiniMap(){const c=$('mini-map'),g=c.getContext('2d'),size=160;g.clearRect(0,0,size,size);g.save();g.beginPath();g.arc(80,80,79,0,Math.PI*2);g.clip();const scale=450/WORLD_SIZE,range=650,src=range*scale,px=(game.x/WORLD_SIZE+.5)*450,py=(game.z/WORLD_SIZE+.5)*450;g.drawImage(mapCache,px-src/2,py-src/2,src,src,0,0,size,size);for(const pin of game.pins){const x=80+(pin.x-game.x)*size/range,y=80+(pin.z-game.z)*size/range;if(Math.abs(x-80)<80&&Math.abs(y-80)<80){g.fillStyle='#f6c374';g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();}}for(const m of game.monsters)if(chasingBehind(m,game)){let dx=(m.x-game.x)*size/range,dz=(m.z-game.z)*size/range;const r=Math.hypot(dx,dz);if(r>69){dx*=69/r;dz*=69/r;}g.fillStyle='#e75147';g.beginPath();g.arc(80+dx,80+dz,5,0,Math.PI*2);g.fill();}g.fillStyle='#eaf2c0';g.beginPath();g.arc(80,80,5,0,Math.PI*2);g.fill();g.strokeStyle='#f0f1d0';g.beginPath();g.moveTo(80,80);g.lineTo(80+Math.sin(game.yaw)*13,80-Math.cos(game.yaw)*13);g.stroke();g.restore();g.font='bold 12px Arial';g.fillStyle='#fff';g.fillText('N',77,14);}
function updateFog(dt){
 const fog=game.fog;fog.target=game.inBunker?0:Math.max(fogStrengthAt(game.x,game.z),encounterDirector.fogRemaining>0?.72:0);
 fog.strength+=(fog.target-fog.strength)*(1-Math.exp(-1.8*dt));
 if(fog.strength>.3&&!fog.notified){message('THE FOG IS CLOSING IN',3);fog.notified=true;}
 if(fog.strength<.08)fog.notified=false;
 // World-space fog and precipitation are rendered with the scene.
}
function drawObject(o){if(o.kind==='npc'){if(!o.hidden&&visibleNpc(o,game.story)&&!game.victims.includes(o.id)&&Math.hypot(o.x-game.x,o.z-game.z)<180){drawNpc(o);if(o.id==='tamar'){const fx=o.x+1.4,fz=o.z+.4,fy=groundHeightAt(fx,fz);for(let i=0;i<6;i++){const a=i*1.047;draw(stoneMesh,model(fx+Math.cos(a)*.42,fy,fz+Math.sin(a)*.42,a,.26,.2,.24));}draw(redMesh,model(fx,fy+.02,fz,worldTime*.6,.22,.24+Math.sin(worldTime*9)*.05,.22));}}return;}if(o.hidden)return;if(o.collected)return;const y=groundHeightAt(o.x,o.z),x=o.x,z=o.z;let mesh=supplyMesh,w=.9,h=.55,d=.65;
 if(o.visual==='cover'){gl.uniform1f(loc.material,2);draw(stoneMesh,model(x,y,z,.3,5,3.4,3));gl.uniform1f(loc.material,0);return;}
 if(o.visual==='climb'){useSurface('wood');draw(gearMesh,model(x,y+1.5,z,0,.3,3,.3));draw(paperMesh,model(x,y+2.8,z,0,1,.28,.3));gl.uniform1f(loc.material,0);return;}
 if(o.visual==='camp')return;
 if(o.visual==='bag'){mesh=packRound;w=1.0;h=.8;d=.6;}else if(o.visual==='medical')mesh=medicalMesh;else if(o.visual==='water'){mesh=waterMesh;w=.35;h=.8;d=.35;}else if(o.visual==='battery')mesh=batteryMesh;else if(['map','photo','note'].includes(o.visual)){mesh=paperMesh;w=1.1;h=.15;d=.8;}else if(['gear','camera','lamp','radio'].includes(o.visual))mesh=gearMesh;else if(o.visual==='stone'){mesh=stoneMesh;w=.4;h=.35;d=.4;}
 draw(mesh,model(x,y+.05,z,.22,w,h,d));if(o.visual==='bag')draw(bloodRound,model(x+1.2,y+.025,z+.4,.2,1.4,.04,.7));if(o.visual==='medical'){draw(redMesh,model(x,y+h+.06,z,0,.55,.08,.15));draw(redMesh,model(x,y+h+.07,z,0,.15,.08,.55));}
}
function updateHud(){const s=game.survival;$('health-bar').style.width=s.health+'%';$('stamina-bar').style.width=s.stamina+'%';$('health-text').textContent=Math.round(s.health);$('health-state').textContent=(s.armLost?'LEFT ARM LOST · '+healthStatus(s):healthStatus(s));$('stamina-text').textContent=Math.round(s.stamina);$('movement-status').textContent=s.exhausted?'EXHAUSTED':game.sprinting?'RUNNING':game.crouched?'SNEAKING':game.moving?'WALKING':'STANDING';$('light-state').textContent=['LIGHT OFF','FLASHLIGHT','NIGHT VISION'][s.lightMode];$('inventory-line').textContent=`KIT ${s.inventory.medkit} · FOOD ${s.inventory.energy} · WATER ${s.inventory.water} · STONES ${s.inventory.stones} · BAT ${Math.round(s.battery)}% (+${s.inventory.battery})`;$('clue-count').textContent=`${game.clues.length} / 3`;const next=MISSIONS.find(m=>missionKnown(m,game.missions)&&!game.missions.completed.includes(m.id));$('active-mission').textContent=next?'MISSION: '+next.title+' · J FOR JOURNAL':'ALL CURRENT MISSIONS COMPLETE · J FOR JOURNAL';
 const near=nearestInteractable(availableObjects(),game.x,game.z),ledge=!near&&game.grounded&&!game.climb?findRockLedge({x:game.x,z:game.z,feetY:game.y-1.75,yaw:game.yaw,terrain:groundHeightAt,collision:rockCollision}):null;$('action-hint').textContent=game.climb?(game.climb.type==='rock'?'FORWARD + ALTERNATE A / D OR STICK LEFT / RIGHT · SPACE / B CANCEL':'HOLD W / STICK UP · E / RB CANCEL'):game.inBunker?(game.knock.phase==='waiting'?'E / RB — ANSWER · OR STAY QUIET':'SHELTERED INSIDE BUNKER'):game.hidden?'HIDDEN BEHIND COVER':s.healing>0?'APPLYING FIRST AID':near?`E / RB — ${near.title}`:ledge?'CTRL + SPACE / LT + A — CLIMB ROCK':game.scrambling?'CLIMBING STEEP TRAIL':game.crouched?'SNEAKING':'';$('grab-prompt').classList.toggle('hidden',!game.grab);if(game.grab)$('grab-prompt').textContent=`BREAK FREE! TAP F / X (${game.grab.presses}/3)`;$('night-vision').classList.toggle('hidden',s.lightMode!==2);
}
let last=0,lastHud=0;function frame(now){const dt=Math.min((now-last)/1000||0,.05);last=now;applyInput(dt);game.inBunker=!!insideBunker(game.x,game.z);if(game.mode==='playing'&&game.inBunker){const firstBunker=recordMissionFlag(game,'bunker');if(firstBunker)queueMissionScene(game.missions,'bunker');const escapedSignal=game.missions.flags.includes('radio')&&recordMissionFlag(game,'signal_shelter');if(firstBunker||escapedSignal){announceMissions();saveProgress(game,previewMode);}}if(game.mode==='playing'){const deadBefore=game.monsters.filter(m=>m.state==='dead').length;if(advanceSwing(game.combat,game,game.monsters,dt)>0){const killed=game.monsters.filter(m=>m.state==='dead').length>deadBefore;message(killed?'CREATURE KILLED':game.combat.lastResult+' — CREATURE STUNNED',1.4);sounds.event('hit');if(killed){if(!game.monsters.some(m=>m.state!=='dead'))encounterDirector.active=null;encounterDirector.remaining=Math.max(encounterDirector.remaining,120);saveProgress(game,previewMode);}}updateWorld(dt);updateEnvironment(dt);updateFog(dt);}if(now>messageUntil)$('message').classList.remove('show');
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(window.devicePixelRatio||1,1.25);if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);}gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawSky(now);
 let yaw=game.yaw,pitch=game.pitch,x=game.x,y=game.y-(game.crouched?.5:0)+(game.camera==='first'&&game.mode==='playing'?playerPose(game,worldTime).bob*.45:0),z=game.z;if(game.mode==='start'){yaw=now*.00008+.4;x=START.x;y=groundHeightAt(x,START.z)+12;z=START.z+12;pitch=-.05;}
 const dir=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];let eye=[x,y,z];if(game.camera==='third'&&game.mode!=='start'){eye=[x-dir[0]*4.4,y+.8-dir[1]*2.4,z-dir[2]*4.4];const reach=firstSolidHit({x,y,z},{x:eye[0],y:eye[1],z:eye[2]},undefined,.22);if(reach<1)eye=eye.map((v,i)=>[x,y,z][i]+(v-[x,y,z][i])*reach);eye[1]=Math.max(eye[1],walkableHeight(eye[0],eye[2])+1);}
 const target=[eye[0]+dir[0],eye[1]+dir[1],eye[2]+dir[2]],projection=perspective(66*Math.PI/180,canvas.width/canvas.height,.1,1400),vp=multiply(projection,lookAt(eye,target,[0,1,0]));gl.uniformMatrix4fv(loc.vp,false,vp);gl.uniform3fv(loc.eye,eye);gl.uniform1f(loc.dread,game.fog.strength);gl.uniform1f(loc.time,now*.001);gl.uniform1f(loc.vision,game.survival.lightMode);gl.uniform1f(loc.lampPower,(game.survival.lightUpgraded?1.5:1));gl.uniform3fv(loc.viewdir,dir);gl.uniform1i(loc.rock,0);gl.uniform1i(loc.grass,7);gl.uniform1i(loc.hiker,2);gl.uniform1i(loc.creature,3);gl.uniform1f(loc.textureReady,rockReady?1:0);gl.uniform1f(loc.grassReady,grassTexture.ready?1:0);gl.uniform3fv(loc.ambient,dayLighting(game.weather.hour,game.weather.cloud).light);gl.uniform1f(loc.flash,visibleFlash());gl.uniform1f(loc.snow,game.weather.snow);gl.uniform1f(loc.weatherHaze,Math.max(game.weather.snow*.75,game.weather.rain*.2));gl.uniform1f(loc.silhouette,0);gl.uniform1f(loc.opacity,1);gl.uniform1f(loc.smoke,0);gl.uniform1f(loc.groundMist,0);gl.uniform1f(loc.monsterTint,0);actorMaterial(0);gl.uniform1f(loc.material,1);draw(staticMeshes[0]);gl.uniform1f(loc.material,0);draw(staticMeshes[1]);draw(raveMesh);useSurface('wood');draw(raveDeckMesh);gl.uniform1f(loc.material,0);drawRaveDJ();for(const name of ['wall','roof','wood','bark','needles']){useSurface(name);draw(sceneryLayerMeshes[name]);}useSurface('needles');for(const t of foliage)if(Math.hypot(t.x-game.x,t.z-game.z)<260)draw(firMesh,model(t.x,t.y,t.z,0,t.height,t.height,t.height));useSurface('bark');for(const t of foliage)if(Math.hypot(t.x-game.x,t.z-game.z)<260)draw(firStemMesh,model(t.x,t.y,t.z,0,t.height,t.height,t.height));for(const p of environmentProps){const mesh=environmentMeshes[p.asset];if(mesh&&Math.hypot(p.x-game.x,p.z-game.z)<180){gl.uniform1f(loc.material,p.asset==='dead_tree_trunk_02'?0:2);draw(mesh,model(p.x,p.y,p.z,p.angle,p.scale,p.scale,p.scale));}}useSurface('concrete');draw(bunkerMesh);gl.uniform1f(loc.material,0);for(const object of game.objects)drawObject(object);if(game.noise&&game.noise.flight>0){const n=game.noise,t=1-n.flight/.65,x=n.fromX+(n.x-n.fromX)*t,z=n.fromZ+(n.z-n.fromZ)*t,y=n.fromY+(groundHeightAt(n.x,n.z)-n.fromY)*t+Math.sin(t*Math.PI)*2;gl.uniform1f(loc.material,2);draw(stoneMesh,model(x,y,z,0,.25,.25,.25));gl.uniform1f(loc.material,0);}if(game.apparition&&game.weather.flash>.08){const a=game.apparition;drawMonster({...a,heading:Math.atan2(game.x-a.x,-(game.z-a.z)),phase:0,state:'watch'},true);}if(game.missionApparition){const a=game.missionApparition,fade=Math.sin(Math.PI*(1-a.remaining/(a.duration||5)));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(loc.opacity,Math.max(0,fade)*.65);drawMonster({...a,heading:Math.atan2(game.x-a.x,-(game.z-a.z)),phase:0,state:'watch'},true);gl.uniform1f(loc.opacity,1);gl.depthMask(true);gl.disable(gl.BLEND);}if(game.watcher.figure){const f=game.watcher.figure;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(loc.opacity,Math.max(0,f.fade));drawNpc({id:'watcher',role:f.role,shade:.55,x:f.x,z:f.z,motion:{heading:f.heading,phase:0,walking:false}});gl.uniform1f(loc.opacity,1);gl.disable(gl.BLEND);}for(const monster of game.monsters)drawGroundMist(monster);for(const monster of game.monsters)drawMonster(monster);if(game.camera==='third'&&game.mode!=='start'&&Math.hypot(eye[0]-x,eye[2]-z)>1.3)drawPlayer();drawWeather3D(vp);if(game.camera==='first'&&game.mode!=='start')drawFirstPersonSabre(projection);
 if(now-lastHud>150){$('location').textContent=zoneName(game.x,game.z);$('weather-status').textContent=clockText(game.weather.hour)+' · '+({cloudy:'CLOUDY',rain:'RAIN',storm:'THUNDERSTORM',snow:'SNOWSTORM',clear:'LIGHT CLOUDS'}[game.weather.type]);$('coordinates').textContent=`${Math.round(game.x)} E  /  ${Math.round(-game.z)} N`;if(game.mode!=='start')drawMiniMap();if(game.mode==='map')drawMap();updateHud();lastHud=now;}
 game.frame++;requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
