import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {consoleHint,isConsole,isPadKey,keepPageOpen} from '../src/console.js';
import {FIELD_LESSONS} from '../src/lessons.js';
const XBOX='Mozilla/5.0 (Windows NT 10.0; Win64; x64; Xbox; Xbox Series X) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0';
test('only an Xbox browser is treated as a console',()=>{assert.ok(isConsole(XBOX));assert.ok(!isConsole(XBOX.replace('Xbox; Xbox Series X','')));assert.ok(!isConsole(undefined));});
test('the player is told how to hand the controller to the game, and only then',()=>{
 assert.match(consoleHint({onConsole:true,connected:false,focused:true}),/Hold Menu.*Use game controls/);
 assert.match(consoleHint({onConsole:true,connected:true,focused:false}),/Xbox button twice/);
 assert.equal(consoleHint({onConsole:true,connected:true,focused:true}),'');
 assert.equal(consoleHint({onConsole:false,connected:false,focused:false}),'');
});
test('going back stays in a running game but can leave the title screen',()=>{
 let pushed=0,back,playing=true;const history={pushState(){pushed++;}},listen=(_,fn)=>{back=fn;};
 const page=keepPageOpen({onConsole:true,playing:()=>playing,history,listen});page.hold();page.hold();assert.equal(pushed,1);
 back();assert.equal(pushed,2);playing=false;back();assert.equal(pushed,2);
 keepPageOpen({onConsole:false,playing:()=>true,history,listen}).hold();assert.equal(pushed,2);
});
test('controller key presses are recognised, normal keys are not',()=>{assert.ok(isPadKey({key:'GamepadB',keyCode:196}));assert.ok(!isPadKey({key:'b',keyCode:66}));assert.ok(!isPadKey({code:'KeyB'}));});
test('no control is taught or shown as Menu or View',()=>{
 for(const l of FIELD_LESSONS)assert.doesNotMatch(l.pad,/Menu|View/);
 assert.doesNotMatch(readFileSync(new URL('../index.html',import.meta.url),'utf8'),/pad-key">[^<]*(Menu|View)/);
});
