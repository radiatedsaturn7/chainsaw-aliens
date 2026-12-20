import test from 'node:test';
import assert from 'node:assert/strict';
import {read,overlappingRoadsideProps} from '../../tools/campaigns/clear_thompson_scenery.mjs';
const root='data/server-storage/files/';
const manifest=read(root+'manifest.json');
const load=name=>read(root+manifest.folders.races[name]).race;
const thompson='Thompson Speedway — 1.7-mile road course';
const lime='Lime Rock Park — Connecticut';
test('Thompson and all Lime Rock layouts keep roadside sprite footprints clear of pavement',()=>{
 for(const name of Object.keys(manifest.folders.races).filter(n=>n===thompson||n.startsWith('Lime Rock Park'))){
  const r=load(name);assert.deepEqual(overlappingRoadsideProps(r),[],name);
  assert.ok(r.scenery.length>500,'retain surrounding scenery');
 }
});
test('Thompson and Lime Rock resolve to different circuits and separate menu selections',()=>{
 const t=load(thompson),l=load(lime);
 assert.notEqual(t.id,l.id);
 assert.notDeepEqual(t.road.nodes,l.road.nodes);
 assert.ok(Math.abs(t.source.origin.lon-l.source.origin.lon)>1);
 assert.equal(t.source.osmWayIds.filter(id=>l.source.osmWayIds.includes(id)).length,0);
 assert.ok(t.source.mappedLengthM>2600&&t.source.mappedLengthM<2750);
 assert.ok(l.source.mappedLengthM>2300&&l.source.mappedLengthM<2450);
 const menu=read(root+'menus/Game Menu/document.json');
 const region=menu.screens.find(s=>s.id==='campaign-hub-1');
 assert.ok(region.elements.some(e=>e.nodes?.some(n=>n.raceRef===thompson)));
 const venue=menu.screens.find(s=>s.id==='campaign-hub-1-venue-lime');
 assert.ok(venue.elements.some(e=>e.action?.parameter==='raceRef'&&e.action.value===lime));
 assert.ok(!venue.elements.some(e=>e.action?.value===thompson));
});
