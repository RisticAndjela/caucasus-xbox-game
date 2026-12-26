import {makeTerrain} from './world.js';
import {CHUNK} from './view.js';
import {buildPeaks} from './peaks.js';
self.onmessage=()=>{const made=buildPeaks(makeTerrain().data,CHUNK);self.postMessage(made,[made.data.buffer,made.index.buffer]);};
