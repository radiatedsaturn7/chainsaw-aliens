import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import MidiComposer from '../../src/ui/MidiComposerCore.js';
import {buildMultiTrackMidiBytes} from '../../src/midi/midiParser.js';
vm.runInThisContext(fs.readFileSync(new URL('../../vendor/midi.min.js',import.meta.url),'utf8'));
const editor=()=>Object.assign(Object.create(MidiComposer.prototype),{ticksPerBeat:24});
test('MIDI import accepts percussion and preserves its SoundFont bank through normalization',async()=>{
 const e=editor();let imported;
 const bytes=buildMultiTrackMidiBytes({tracks:[
  {channel:0,program:0,notes:[{midi:60,tStartSec:0,tEndSec:1,vel:.8}]},
  {channel:9,program:0,notes:[{midi:36,tStartSec:0,tEndSec:.25,vel:.9}]}
 ]});
 e.applyImportedSong=s=>{assert.equal(e.validateSong(s).valid,true);imported=s;};
 await e.importSongFile({name:'percussion.mid',arrayBuffer:async()=>Uint8Array.from(bytes).buffer});
 assert.equal(imported.tracks.length,2);
 const drum=imported.tracks.find(t=>t.channel===9);
 assert.equal(drum.bankMSB,128);
 assert.equal(e.normalizeTrack(drum,1,imported.loopBars).bankMSB,128);
 const melodic=imported.tracks.find(t=>t.channel===0);
 assert.equal(e.validateSong({...imported,tracks:[{...melodic,bankMSB:128}]}).valid,false);
 assert.equal(e.validateSong({...imported,tracks:[{...drum,bankMSB:129}]}).valid,false);
});
