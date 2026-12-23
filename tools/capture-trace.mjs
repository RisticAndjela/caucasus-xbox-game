// Capture the game's own WebGL calls for offscreen GLES replay (HUD is HTML and not included).
import fs from 'node:fs';import {groundHeightAt} from '../src/world.js';
const out='/tmp/caucasus-capture';fs.mkdirSync(out,{recursive:true});let id=0,bound=null,current=null,record=false,commands=[],shaders=[],programs=[],buffers=[],textures=[],activeUnit=0,textureByUnit={};
const constants={TEXTURE0:33984,TEXTURE4:33988,TEXTURE_2D:3553,ARRAY_BUFFER:34962,STATIC_DRAW:35044,TRIANGLES:4,LINES:1,POINTS:0,FLOAT:5126,VERTEX_SHADER:35633,FRAGMENT_SHADER:35632,COMPILE_STATUS:35713,LINK_STATUS:35714,DEPTH_TEST:2929,BLEND:3042,SRC_ALPHA:770,ONE_MINUS_SRC_ALPHA:771,LEQUAL:515,COLOR_BUFFER_BIT:16384,DEPTH_BUFFER_BIT:256};
const gl={...constants,createShader(type){const v={id:++id,type};shaders.push(v);return v;},shaderSource(s,src){s.src=src;},compileShader(){},getShaderParameter(){return true;},createProgram(){let p={id:++id,shaders:[]};programs.push(p);return p;},attachShader(p,s){p.shaders.push(s.id);},linkProgram(){},getProgramParameter(){return true;},useProgram(p){current=p;log('useProgram',p.id);},getAttribLocation(p,n){return {'a_pos':0,'a_position':0,'a_normal':1,'a_color':2,'a_uv':3,'a_nextPosition':4,'a_nextNormal':5}[n]},getUniformLocation(p,n){return {p:p.id,n};},createBuffer(){let b={id:++id};buffers.push(b);return b;},bindBuffer(t,b){bound=b;log('bindBuffer',t,b.id);},bufferData(t,data){fs.writeFileSync(`${out}/${bound.id}.bin`,Buffer.from(data.buffer,data.byteOffset,data.byteLength));},getShaderInfoLog(){return ''},getProgramInfoLog(){return ''},createTexture(){let t={id:++id};textures.push(t);return t;},bindTexture(target,t){textureByUnit[activeUnit]=t;log('bindTexture',target,t?.id||0);},texImage2D(){},texParameteri(){},generateMipmap(){},activeTexture(unit){activeUnit=unit;log('activeTexture',unit);}};
function log(name,...args){if(record)commands.push([name,...args]);}
for(const n of ['uniform1f','uniform1i','uniform3fv','uniformMatrix4fv','enableVertexAttribArray','disableVertexAttribArray','vertexAttrib2f','vertexAttrib3f','vertexAttribPointer','drawArrays','clear','viewport','disable','enable','depthFunc','clearColor','blendFunc','depthMask'])gl[n]=(...a)=>log(n,...a.map(x=>x instanceof Float32Array?Array.from(x):x));
const noop=()=>{},ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(t,k)=>k in t?t[k]:noop,set:(t,k,v)=>(t[k]=v,true)});let scheduled=null;const nodes=new Map();function el(id){return {width:id==='full-map'?1000:160,height:id==='full-map'?720:160,clientWidth:960,clientHeight:540,style:{},classList:{toggle:noop,add:noop,remove:noop},getContext:t=>t==='webgl'?gl:ctx,addEventListener:noop,requestPointerLock:noop};}
globalThis.document={getElementById(id){if(!nodes.has(id))nodes.set(id,el(id));return nodes.get(id)},createElement:()=>el('new'),addEventListener:noop,body:{focus:noop},exitPointerLock:noop};globalThis.window=globalThis;const listeners=new Map();window.addEventListener=(type,fn)=>{if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn);};window.devicePixelRatio=1;globalThis.requestAnimationFrame=fn=>scheduled=fn;Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[]},configurable:true});
globalThis.Image=class{set src(v){const t=textureByUnit[activeUnit];if(t)t.src=v;this.onload?.();}};
globalThis.fetch=async url=>{try{const b=fs.readFileSync(url);return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};}catch{return {ok:false}}};
await import('../src/game.js');await new Promise(r=>setTimeout(r,100));let g=globalThis.__caucasus;g.mode='playing';g.camera='third';g.pitch=-.05;g.yaw=0;g.playerHeading=0;
function scene(name,x,z,yaw,fog,monster,lamp=0){g.x=x;g.z=z;g.y=groundHeightAt(x,z)+1.75;g.yaw=yaw;g.playerHeading=yaw;g.fog.strength=fog;g.fog.target=fog;g.survival.lightMode=lamp;if(monster){g.monsters[0].x=monster.x;g.monsters[0].z=monster.z;g.monsters[0].state=monster.state||'watch';g.monsters[0].timer=monster.timer??10;if(monster.state==='transforming'){g.monsters[0].transformDuration=2.8;g.monsters[0].transformRole='hiker';g.monsters[0].transformNpcId='hiker';}}else {g.monsters[0].x=1400;g.monsters[0].z=1400;}commands=[];record=true;scheduled(0);record=false;fs.writeFileSync(`${out}/${name}.json`,JSON.stringify({programs,shaders,buffers:buffers.map(b=>b.id),textures,commands}));}
scene('planine',0,520,0,0,null);scene('susret',-320,130,0,0,{x:-320,z:120});scene('magla',-430,-50,0,1,{x:-430,z:-59});

g.camera='first';g.pitch=-.08;scene('rocks',-7,515,-.10,0,null);

g.camera='first';g.pitch=-.20;scene('predmet',70,449,0,0,null);

g.camera='third';g.pitch=-.05;scene('tower',-580,-650,-.35,.3,{x:-590,z:-670});

// Controlled states for genuine renderer previews. Canvas UI precipitation is not captured.
g.weather.hour=14;g.weather.cloud=.3;g.weather.snow=0;g.weather.flash=0;scene('day',0,520,0,0,null);
g.weather.hour=18;g.weather.cloud=.3;scene('sunset',0,520,0,0,null);
g.weather.hour=23;g.weather.cloud=.3;scene('night',0,520,0,0,null);scene('night_flashlight',0,520,0,0,null,1);
g.weather.hour=23;g.weather.type='storm';g.weather.cloud=1;g.weather.rain=1;g.weather.flash=1;g.apparition={x:0,z:504,y:groundHeightAt(0,504),remaining:.4};g.lightning={x:0,z:504,y:groundHeightAt(0,504)};scene('lightning',0,520,0,.12,null);g.apparition=null;g.weather.flash=0;
g.weather.type='snow';g.weather.rain=0;g.weather.snow=1;g.weather.cloud=.8;g.weather.hour=12;scene('snow',0,520,0,0,null);

// Close inspection views of the procedural rocks and mountain surface.
Object.assign(g.weather,{hour:14,type:'clear',cloud:.12,rain:0,snow:0,flash:0});
g.camera='first';g.pitch=-.14;scene('small_rocks',3.3,500,0,0,null);
g.pitch=.20;scene('mountain_close',-300,-170,-.52,0,null);
g.camera='third';g.pitch=-.04;scene('bunker',-238,214,0,0,null);
g.camera='third';g.pitch=-.05;scene('mimic_rock',0,520,0,0,{x:0,z:500,state:'mimic'});
Object.assign(g.weather,{hour:12,type:'clear',cloud:.12,rain:0,snow:0,flash:0});g.camera='third';g.pitch=.12;scene('tower_close',-620,-705,0,0,null);g.pitch=0;scene('village',-1000,340,0,0,null);
if(process.argv.includes('--motion')){
 g.mode='playing';Object.assign(g.weather,{hour:14,type:'cloudy',index:0,stage:0,rain:0,snow:0,cloud:.6,flash:0,flashAge:-1});g.camera='third';g.x=0;g.z=520;g.y=groundHeightAt(g.x,g.z)+1.75;g.yaw=0;g.pitch=-.05;g.grounded=true;g.fog.strength=0;g.monsters[0].x=1400;g.monsters[0].z=1400;g.monsters[0].state='roam';
 for(const fn of listeners.get('keydown')||[])fn({code:'KeyW',preventDefault(){}});
 for(let i=0;i<40;i++){commands=[];record=true;scheduled((i+1)*50);record=false;fs.writeFileSync(`${out}/walk_${String(i).padStart(2,'0')}.json`,JSON.stringify({programs,shaders,buffers:buffers.map(b=>b.id),textures,commands}));}
 for(const fn of listeners.get('keyup')||[])fn({code:'KeyW',preventDefault(){}});
}
// Exercise the rock-grip controls and capture the climb onto a boulder.
if(process.argv.includes('--climb')){
 g.mode='playing';Object.assign(g.weather,{hour:14,type:'clear',index:4,stage:5,rain:0,snow:0,cloud:.12,flash:0,flashAge:-1});
 g.camera='third';g.x=-16;g.z=503;g.y=groundHeightAt(g.x,g.z)+1.75;g.vy=0;g.yaw=Math.PI/2;g.pitch=-.12;g.grounded=true;g.fog.strength=0;g.monsters.length=0;g.climb=null;g.survival.stamina=100;g.survival.health=100;
 for(const code of ['ControlLeft','Space'])for(const fn of listeners.get('keydown')||[])fn({code,preventDefault(){}});
 const positions=[];
 for(let i=0;i<60;i++){
  commands=[];record=true;scheduled((i+1)*50);record=false;
  if(i===0){for(const code of ['ControlLeft','Space'])for(const fn of listeners.get('keyup')||[])fn({code,preventDefault(){}});for(const fn of listeners.get('keydown')||[])fn({code:'KeyW',preventDefault(){}});}if([3,9,15,21,27].includes(i)){const code=(i/6|0)%2?'KeyD':'KeyA';for(const fn of listeners.get('keydown')||[])fn({code,preventDefault(){}});}if([4,10,16,22,28].includes(i)){const code=((i-1)/6|0)%2?'KeyD':'KeyA';for(const fn of listeners.get('keyup')||[])fn({code,preventDefault(){}});}
  positions.push({x:g.x,y:g.y,z:g.z,grounded:g.grounded,climbing:!!g.climb});
  fs.writeFileSync(`${out}/climb_${String(i).padStart(2,'0')}.json`,JSON.stringify({programs,shaders,buffers:buffers.map(b=>b.id),textures,commands}));
 }
 fs.writeFileSync(`${out}/climb_positions.json`,JSON.stringify(positions));
}

// Internal preview of the actual animated NPC renderer, no HTML UI.
Object.assign(g.weather,{hour:14,type:'clear',cloud:.12,rain:0,snow:0,flash:0});g.camera='first';g.pitch=0;const npc=g.objects.find(o=>o.id==='hiker');g.story={};scene('npc_preview',npc.x,npc.z+8,0,0,null);
g.story={hiker:'approach'};scene('transform_preview',-230,413,0,0,{x:-230,z:405,state:'transforming',timer:1.5});
scene('transform_late',-230,413,0,0,{x:-230,z:405,state:'transforming',timer:.55});
g.story={};const horse=g.objects.find(o=>o.id==='horse');scene('horse_preview',horse.x,horse.z+7,0,0,null);const cow=g.objects.find(o=>o.id==='cow');scene('cow_preview',cow.x,cow.z+7,0,0,null);

// Ground-level warning before a creature emerges.
g.story={};g.camera='third';g.pitch=-.12;g.monsters[0].groundFog=1;scene('ground_mist',0,520,0,0,{x:0,z:500,state:'emerging'});
