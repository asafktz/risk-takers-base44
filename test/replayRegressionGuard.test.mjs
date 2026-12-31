import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {RECORDINGS,RECORDING_BUCKET} from '../config/recordings.js';
const player=fs.readFileSync(new URL('../src/pages/RecordingLibrary.jsx',import.meta.url),'utf8');
test('replay uses restored complete catalog instead of superseded September 23 highlight bucket',()=>{
 assert.equal(RECORDING_BUCKET,'ai-defense-recordings-20260924-v2');
 assert.deepEqual(Object.fromEntries(RECORDINGS.map(r=>[r.id,r.duration])),{show:3807,terra:714,way:642,mine:834,tenet:451,act:961,'terra-qa':318,'way-qa':170,'mine-qa':358,'tenet-qa':182,'act-qa':547});
 assert.equal(RECORDINGS[0].poster,'/recordings/event-cover.png');
});
test('MSE preferred, error listener attached before media/source load, native HLS fallback only',()=>{
 const mse=player.indexOf('if (Hls.isSupported())');
 const native=player.indexOf("video.canPlayType('application/vnd.apple.mpegurl')");
 const listener=player.indexOf('player.on(Hls.Events.ERROR');
 const attached=player.indexOf('player.attachMedia(video)');
 const source=player.indexOf('player.loadSource(url)');
 assert(mse>=0&&listener>mse&&attached>listener&&source>attached&&native>source);
 assert.match(player,/data\.response\?\.code === 401\) onExpired\(\)/);
});
