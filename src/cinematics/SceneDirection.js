// Shared, deterministic direction for the installed story and game menus.
export const STORY_SCENES=Object.freeze({
 c1:'radio',c2:'radio',c3:'radio',introtowerhill:'road',lastongridintro:'garage',
 'r1-blue-hills-intro':'garage','r1-blue-hills-exit':'summit',
 'r1-providence-intro':'city','r1-providence-exit':'lab',
 'r1-ri116-intro':'road','r1-ri116-exit':'house',
 'r1-ri44-intro':'road','r1-ri44-exit':'road',
 'r1-pachaug-intro':'forest','r1-pachaug-exit':'camp',
 'r1-thompson-intro':'speedway','r1-thompson-exit':'speedway',
 'r1-boston-intro':'city','r1-boston-exit':'music-shop','r1-garage-m3':'garage'
});
export const PERFORMANCE_CLIPS={
 idle:'dialogue_idle_relaxed',listen:'dialogue_listening',explain:'dialogue_explain_casual',
 detailed:'dialogue_explain_detailed',question:'dialogue_skeptical',wry:'dialogue_sarcastic',
 upset:'dialogue_frustrated',guarded:'dialogue_arms_crossed',amused:'dialogue_amused',quiet:'dialogue_vulnerable'
};
const active=(clip,ms)=>ms>=clip.startMs&&ms<clip.startMs+clip.durationMs;
export function performanceForLine(text=''){
 if(/sorry|miss|remember|wish|didn't think|don't know|nothing left|still here/i.test(text))return 'quiet';
 if(/jesus|closing|keep left|slow down|wrong|damn|hell/i.test(text))return 'upset';
 if(/scared|lovely|educational|details|broken/i.test(text))return 'wry';
 if(/laugh|rematch|good|thank/i.test(text))return 'amused';
 if(text.includes('?'))return 'question';
 return text.length>100?'detailed':'explain';
}
export function sceneForAsset(name,fallback){
 const s=String(name).toLowerCase();
 for(const [pattern,scene] of [[/garage/,'garage'],[/summit|skyline|boston-pov/,'summit'],[/music-shop|guitar|boston-listener/,'music-shop'],[/house|ri116-.*close/,'house'],[/lab|salvage/,'lab'],[/pachaug-(camp|cups|map)/,'camp'],[/pachaug|forest|trail/,'forest'],[/thompson/,'speedway'],[/arrival/,'summit'],[/road|convoy|ri44|ri116/,'road'],[/providence-return|street|outskirts|shop-exterior/,'city']])if(pattern.test(s))return scene;
 return fallback;
}
export function cutsceneDirection(doc,timeMs,sourceShot=null){
 const fallback=doc.cinematic?.setting||STORY_SCENES[doc.name];if(!fallback||doc.cinematic?.enabled===false)return null;
 const images=(doc.clips||[]).filter(c=>c.type==='image'&&active(c,timeMs));
 // Latest starting shot takes precedence during an authored dissolve.
 const shot=sourceShot||images.sort((a,b)=>b.startMs-a.startMs)[0];
 if(!shot)return null;
 const asset=(doc.assets||[]).find(a=>a.id===shot.assetId),key=asset?.name||asset?.id||'';
 const lines=(doc.clips||[]).filter(c=>c.type==='text'&&active(c,timeMs));
 let line=lines.find(c=>/^\s*(ROB|CAIT)\s*:/i.test(c.text||''));
 let speaker=line?.text.match(/^\s*(ROB|CAIT)\s*:/i)?.[1].toLowerCase();
 if(!speaker&&['introtowerhill','lastongridintro'].includes(doc.name)){
  line=lines[0];const ordered=doc.clips.filter(c=>c.type==='text').sort((a,b)=>a.startMs-b.startMs),index=ordered.indexOf(line);
  speaker=index<0?null:(doc.name==='introtowerhill'?['cait','cait','cait']:['rob','cait','rob','rob','cait','rob','cait'])[index%7];
 }
 const legacy={ 'asset-1781021187175':'radio','asset-1781009502365':'substation','asset-1780730549477':'tunnel','asset-1781021199163':'oilfield','asset-1781049471221':'radio','asset-1780508298449':'snow'};
 const setting=fallback==='radio'?(legacy[shot.assetId]||'radio'):sceneForAsset(key,fallback),override=doc.cinematic?.shots?.[shot.id]||{};
 const close=/close|listener|driver/.test(key),insert=/map-close|paper-map|cups-close|guitar-close|wheel|line\.|debris|pov|house-light/.test(key);
 const propTarget=/guitar/.test(key)?[-.65,.8,.3]:/cups/.test(key)?[2,.9,-.8]:/map/.test(key)?(setting==='camp'?[2,.86,-.65]:setting==='garage'?[-1.8,.86,-1.6]:[0,.94,-2.1]):/wheel/.test(key)?[-.8,.35,-2.15]:/house-light/.test(key)?[2.7,2,-3.2]:null;
 const focus=/cait/.test(key)?'cait':/rob/.test(key)?'rob':speaker;
 return {setting,shotId:shot.id,time:timeMs/1000,shotTime:(timeMs-shot.startMs)/1000,
  prop:/wheel/.test(key)?'wheel':null,propTarget,camera:insert?'insert':close?'close':'two-shot',focus:focus||'cait',speaker,
  performance:performanceForLine(line?.text),lineTime:line?(timeMs-line.startMs)/1000:0,
  lineDuration:line?line.durationMs/1000:0,text:line?.text||'',
  driving:setting==='road'&&/convoy|cab|road-map|approach/.test(key),seated:['camp','music-shop'].includes(setting),activity:setting==='snow'?'walk':null,vehicle:fallback==='radio'?'none':undefined,cast:fallback==='radio'?(['radio','snow'].includes(setting)?['rob']:[]):['rob','cait'],...override};
}
export function menuDirection(document,screen,time=0){
 if(document?.name!=='Game Menu'||document.cinematic?.enabled===false)return null;
 const id=screen.id||'',garage=['garage','tuning','upgrades','cars'].includes(id);
 const setting=id.startsWith('saves-')?'map-table':garage?'garage':id==='splash'?'providence-garage':id==='loading'?'road':id==='world-map'||id.startsWith('campaign-hub')?'summit':'radio';
 return {setting,shotId:'menu-'+id,time,shotTime:time,camera:'menu',focus:'cait',speaker:null,performance:'idle',lineTime:0,lineDuration:0,seated:false,cast:['rob','cait']};
}
export function replacesMenuIllustration(element){return element.type==='image'&&['garage-artwork','tuning-garage-artwork','upgrades-garage-artwork'].includes(element.id);}
