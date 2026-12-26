import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PROMPTS,RANGES,loadSettings,saveSettings,adjust,loudness,promptStyle,padName} from '../src/settings.js';
const memory=(v=null)=>({v,getItem(){return this.v;},setItem(k,v){this.v=v;}});
test('choices are kept, and damaged or strange ones fall back',()=>{
 const m=memory(),s=loadSettings(m);assert.equal(s.prompts,'auto');adjust(s,'prompts',-1);adjust(s,'sound',-1);saveSettings(s,m);assert.deepEqual(loadSettings(m),s);assert.equal(s.prompts,'playstation');assert.equal(s.sound,90);
 assert.equal(loadSettings(memory('{broken')).sound,100);const odd=loadSettings(memory('{"prompts":"sega","sound":900,"look":"fast"}'));assert.deepEqual([odd.prompts,odd.sound,odd.look],['auto',100,100]);
});
test('sliders stop at their ends and the kinds of buttons go round',()=>{const s=loadSettings(memory());for(const name of Object.keys(RANGES)){for(let i=0;i<40;i++)adjust(s,name,-1);assert.equal(s[name],RANGES[name][0]);}for(let i=0;i<PROMPTS.length;i++)adjust(s,'prompts',1);assert.equal(s.prompts,'auto');assert.equal(loudness(0),0);assert.equal(loudness(100),1);});
test('automatic names follow the controller, a choice wins over it',()=>{
 assert.equal(promptStyle('auto',false),'keyboard');assert.equal(promptStyle('auto',true,'Xbox 360 Controller (XInput STANDARD GAMEPAD)'),'xbox');
 assert.equal(promptStyle('auto',true,'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'),'playstation');
 assert.equal(promptStyle('keyboard',true),'keyboard');assert.equal(promptStyle('playstation',false),'playstation');
});
test('buttons get their PlayStation names wherever they are written',()=>{
 assert.equal(padName('LT + A','playstation'),'L2 + ✕');assert.equal(padName('D-pad up, Y','playstation'),'D-pad up, △');assert.equal(padName('LT + A','xbox'),'LT + A');assert.equal(padName('Stick up + left / right','playstation'),'Stick up + left / right');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');for(const [,text] of html.matchAll(/pad-key">([^<]*)</g))assert.doesNotMatch(padName(text,'playstation'),/\b([ABXY]|[LR][BT])\b/,text);
});
