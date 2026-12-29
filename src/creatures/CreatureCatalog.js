// Production manifest, not an assertion that models/behaviors have been delivered.
// C01 is intentionally absent: the existing couch implementation is out of scope.
const component=(id,hp,role,extra={})=>({id,hp,role,cutResistance:.25,fireResistance:.65,...extra});
const attack=(id,anticipation,active,recovery,range,damage=1)=>({id,anticipation,active,recovery,range,damage});
const humanoidSockets=['head','neck','abdomen','chest','shoulder','pelvis'];
const machine=(id,code,name,extra)=>({id,code,name,anatomy:'machine',mass:'heavy',size:[2,2],physical:true,cutResistance:.75,fireResistance:.8,staggerResistance:.8,lift:false,throw:false,impale:false,grab:false,sockets:[],...extra});
const manifestation=(id,code,name,extra)=>({id,code,name,anatomy:'manifestation',mass:'none',size:[.8,2.1],physical:false,cutResistance:1,fireResistance:1,staggerResistance:1,lift:false,throw:false,impale:false,grab:false,sockets:[],components:[],attacks:[],...extra});
const humanoid=(id,code,name,extra)=>({id,code,name,anatomy:'humanoid',mass:'human',size:[.65,1.8],physical:true,cutResistance:.25,fireResistance:.3,staggerResistance:.35,lift:true,throw:true,impale:true,grab:true,sockets:humanoidSockets,...extra});
const entries=[
 machine('demolisher','C02','The Demolisher',{
  identity:'Walking construction counterweight carrying a suspended wrecking ball in place of a head.',size:[2.1,4.6],mass:'colossal',locomotion:'biped-heavy',dormant:true,
  silhouette:'Tall separated hydraulic legs; low counterweight hips; empty suspension tower and pendulum ball.',
  audio:['hydraulic intake before sweep','chain tension before overhead impact','asymmetric actuator knock after damage'],
  components:[component('left-actuator',5,'locomotion',{recoveryOnly:true,sawBinding:true}),component('right-actuator',5,'locomotion',{recoveryOnly:true,sawBinding:true}),component('suspension',4,'weapon',{fireResistance:.35}),component('core',6,'core',{requires:['left-actuator','right-actuator']})],
  attacks:[attack('ball-sweep',1.1,.5,1.4,100,2),attack('overhead-impact',1.4,.25,1.8,100,2),attack('pendulum',1,.6,1.3,105,2),attack('stomp',.7,.2,1,65,2)],
  environment:'Break only designated structural supports on a committed missed impact.',burning:'damages exposed seals',defeat:'Disable both actuators; collapse exposes core.',tactic:'Bait a heavy miss, then cut a leg during recovery.'}),
 manifestation('residual','C03','The Residual',{
  identity:'An intermittent echo of human consciousness attached to an ordinary object.',locomotion:'phase',harmlessVariant:true,
  silhouette:'Human negative space with fragmented translucent edges and asynchronous head movement.',
  audio:['displaced footsteps','a breath from the anchor','abrupt silence on manifestation'],
  anchor:{reveal:'flame',revealSeconds:4,health:3,requiresReveal:true},
  environment:'Flame illumination reveals an authored terminal or object anchor; neutralization persists.',burning:'reveals anchor without harming apparition',defeat:'Cut or disconnect revealed anchor; some echoes need no defeat.',tactic:'Observe and locate the anchor rather than repeatedly attacking the apparition.'}),
 machine('excavator','C04','The Excavator',{
  identity:'A damaged excavation quadruped that treats occupied spaces as material to remove.',size:[3.2,2.3],locomotion:'quadruped',
  silhouette:'Low four-legged body with a long asymmetric digging arm and cutting bucket.',audio:['subsurface scraping','hydraulic whine before emergence','bucket teeth on concrete'],
  components:[component('digging-arm',5,'weapon',{recoveryOnly:true,sawBinding:true,sawBindingLift:true}),component('drive',5,'locomotion',{recoveryOnly:true,cutHeight:.35}),component('core',5,'core',{requires:['digging-arm','drive']})],
  attacks:[attack('arm-sweep',.9,.35,1.1,160,2),attack('overhead',1.2,.25,1.4,100,2),attack('emerge',1.5,.4,1.2,90,2),attack('charge',.8,.65,1.3,180)],
  environment:'Traverse and displace only author-tagged excavatable walls/floors.',burning:'damages hydraulic hoses',defeat:'Disable digging arm and drive before core.',tactic:'Respect emergence cues; exploit exposed hydraulics after strikes.'}),
 machine('caretaker','C05','The Caretaker',{
  heatResponse:{triggerHeat:.45,releaseHeat:.15,pursuitScale:1.4,label:'faster pursuit'},
  identity:'Medical assistance equipment fused with its restrained former patient.',size:[1.3,2.1],locomotion:'wheeled',grab:true,
  silhouette:'Bedlike patient cradle crowned by two long unequal treatment arms.',audio:['reassuring broken prompts','restraint ratchet','pump priming before injection'],
  components:[component('restraint-arm',3,'grab'),component('treatment-arm',3,'weapon'),component('core',4,'core',{requires:['restraint-arm','treatment-arm']})],
  attacks:[attack('restrain',.8,.35,1.1,52),attack('drag',.7,.8,1,50),attack('injection',1.2,.2,1.3,65,2),attack('arm-sweep',.6,.3,.8,60)],
  environment:'Uses narrow passages as treatment bays; severed restraints remain disabled.',burning:'aggressive treatment escalation',defeat:'Sever both arms to expose central mechanism.',tactic:'Attack the active restraint arm to escape; no extra escape button.'}),
 machine('employee','C06','The Employee',{
  heatResponse:{components:['cables'],triggerHeat:.4,releaseHeat:.12,trackingRange:70,cue:'tracking-short',label:'impaired tracking'},
  identity:'Office worker permanently assimilated into a workstation and powered office chair.',size:[1.2,1.8],locomotion:'wheeled',
  silhouette:'Monitor above hunched torso, desk-width arms, narrow chair stem and cable train.',audio:['typing accelerates before charge','chair wheel squeal','monitor discharge crack'],
  components:[component('wheels',3,'locomotion',{cutHeight:.35}),component('cables',3,'weapon',{fireResistance:.25}),component('power',4,'core',{requires:['wheels']})],
  attacks:[attack('chair-charge',.75,.55,1.1,170),attack('cable-lash',.65,.25,.8,110),attack('spin',.9,.6,1.2,95),attack('discharge',1,.3,1.1,90)],
  environment:'Charges along clear floor lanes and stalls against obstacles.',burning:'cables short and impair tracking',defeat:'Immobilize chair then cut power assembly.',tactic:'Get outside its committed rolling path and attack low.'}),
 machine('loader','C07','The Loader',{
  identity:'Autonomous forklift still executing cargo handling orders on living bodies.',size:[2.6,2.3],mass:'colossal',locomotion:'wheeled',
  silhouette:'Forward fork tines below a tall mast, compact cabless body and rear battery.',audio:['reversing alarm','motor load before charge','mast chain chatter'],
  components:[component('rear-drive',5,'locomotion',{recoveryOnly:true,cutHeight:.35}),component('lift',4,'weapon',{recoveryOnly:true}),component('power',5,'core',{requires:['rear-drive']})],
  attacks:[attack('charge',1,.8,1.5,230,2),attack('lift',.8,.4,1.1,85,2),attack('push',.6,.6,.9,100),attack('crush',1.1,.3,1.4,80,2)],
  environment:'Pushes designated cargo and threatens crushing against existing walls.',burning:'resistant shell; exposed rear cables vulnerable',defeat:'Disable drive then exposed rear power.',tactic:'Let it commit, then approach from the rear.'}),
 machine('watcher','C08','The Watcher',{
  identity:'Ceiling surveillance unit whose optical system cannot tolerate sustained heat.',size:[1.8,.85],mass:'medium',locomotion:'ceiling',
  silhouette:'Low multi-camera hub with six angular ceiling feet and a hanging lens stalk.',audio:['servo tracking ticks','ascending alarm chirp','lens crack on overheating'],
  components:[component('optics',3,'sensor',{cutResistance:.9,fireResistance:0,heatThreshold:2}),component('legs',4,'locomotion',{requires:['optics'],cutHeight:.35}),component('core',4,'core',{requires:['legs']})],
  attacks:[attack('alarm',1.2,.3,1.1,400,0),attack('track-beam',1,.5,1.1,220,0),attack('descend',.9,.4,1,100),attack('leg-strike',.55,.25,.7,65)],
  environment:'Uses authored ceiling paths; alarm alerts existing nearby creatures, never spawns a horde.',burning:'overheating optics forces grounded posture',defeat:'Heat optics to force descent, then cut legs and core.',tactic:'Aim flame upward; wait for the grounded vulnerability.'}),
 humanoid('scroller','C09','The Scroller',{
  identity:'Human fused to a glowing handheld screen with a permanently bent neck.',locomotion:'erratic-humanoid',
  heatResponse:{triggerHeat:.4,releaseHeat:.12,pursuitScale:1.55,cue:'heat-panic',label:'panicked pursuit'},
  silhouette:'Long thin body with hooked neck and enlarged hands framing its facial screen.',audio:['notification chirps before lunge','glass scraping','distorted breathing'],
  components:[component('screen',3,'sensor',{fireResistance:.3}),component('body',4,'core',{requires:['screen']})],
  attacks:[attack('lunge',.65,.3,.9,110),attack('grab',.75,.3,1,65),attack('disorient',1,.35,1.2,150,0)],
  environment:'Screen glare changes with nearby powered displays; damaged tracking loses the player.',burning:'panicked pursuit',defeat:'Disable screen; vulnerable body becomes eligible for compatible humanoid finishers.',tactic:'Break its tracking before closing for the finish.'}),
 machine('compactor','C10','The Compactor',{
  identity:'Mobile waste processor that classifies people as refuse.',size:[2.2,2.2],mass:'colossal',locomotion:'tracked',grab:true,
  silhouette:'Tall openable crushing mouth between folding collection arms.',audio:['sorting clacks','chamber motor winds before closing','compressed scrap cracking'],
  components:[component('shell',12,'armor',{cutResistance:1,fireResistance:1}),component('collector',4,'grab'),component('chamber',7,'core',{recoveryOnly:true,cutGripHeight:1.3})],
  attacks:[attack('collect',.9,.35,1.1,95),attack('crush',1.3,.35,1.5,75,2),attack('ram',1,.6,1.2,160,2),attack('eject',.8,.3,.9,180)],
  environment:'Collects tagged loose debris; open chamber provides a temporary weak point.',burning:'outer shell resistant',defeat:'Cut internal assembly during open-chamber recovery.',tactic:'Approach its dangerous opening only after a missed crush.'}),
 humanoid('display','C11','The Display',{
  dormant:true,identity:'Artificial display person imitating the unmoving mannequins around it.',mass:'medium',locomotion:'rigid-humanoid',lift:false,throw:false,
  silhouette:'Almost-correct human proportions with segmented joints and one asymmetrical shoulder.',audio:['plastic creak','bare joint click before movement','hollow impact'],
  components:[component('exterior',4,'armor',{cutResistance:.95,fireResistance:0}),component('joints',4,'core',{requires:['exterior']})],
  attacks:[attack('grab',.7,.3,.9,65),attack('lunge',.65,.3,.85,100)],
  environment:'Dormant among authored ordinary mannequins; repositions through clear routes.',burning:'exposes concealed mechanical frame',defeat:'Burn exterior then cut exposed joints.',tactic:'Watch the silhouette and joints; do not assume it is a light human.'}),
 machine('conduit','C12','The Conduit',{
  identity:'Segmented duct maintenance machine that constricts occupied passages.',size:[3.3,.75],locomotion:'segmented',grab:true,
  silhouette:'Low chain of armored modules with small rollers and a split tool head.',audio:['sequential roller clacks','duct resonance','coupling tension before constriction'],
  components:[component('front-link',3,'locomotion',{cutHeight:.35}),component('rear-link',3,'locomotion',{cutHeight:.35}),component('control',5,'core',{requires:['front-link','rear-link'],cutHeight:.35})],
  attacks:[attack('emerge',1,.4,1,110),attack('body-sweep',.9,.5,1.2,150),attack('constrict',1,.5,1.2,85),attack('lunge',.7,.35,.9,130)],
  environment:'Travels authored ducts; disabled segments permanently obstruct or open selected passages.',burning:'insulated plates resist; exposed links heat',defeat:'Sever links to expose control assembly.',tactic:'Cut between modules rather than their armored centers.'}),
 machine('broadcaster','C13','The Broadcaster',{
  identity:'Communications array incorporating assimilated vocal tissue.',size:[1.4,2.5],locomotion:'shuffling',
  silhouette:'Uneven stacked horns above a dangling microphone and organic cable mass.',audio:['imitated familiar voice','amplifier feedback before pulse','torn-cone rasp after damage'],
  components:[component('speaker-left',3,'weapon'),component('speaker-right',3,'weapon'),component('amplifier',4,'core',{requires:['speaker-left','speaker-right']})],
  attacks:[attack('sonic-pulse',1,.35,1.2,180),attack('call',1.5,.2,1,400,0)],
  environment:'Calls existing creatures through connected rooms; damaged speakers reduce propagation.',burning:'vocal tissue burns; damaged amplifier destabilizes',defeat:'Disable speaker assemblies before amplifier.',tactic:'Use sound direction carefully; eliminate its ability to recruit assistance.'}),
 machine('extinguisher','C14','The Extinguisher',{
  identity:'Firefighting machine that treats flame users as emergencies to suppress.',size:[1.6,2.1],locomotion:'tracked',fireResistance:1,
  silhouette:'Shielded body with twin rear tanks and a long articulated suppressant nozzle.',audio:['pressure valve squeal','compressed spray hiss','tank rattle'],
  components:[component('nozzle',4,'weapon',{fireResistance:1}),component('joints',4,'locomotion',{fireResistance:.95,cutHeight:.35}),component('core',5,'core',{requires:['joints'],fireResistance:1})],
  attacks:[attack('suppress',.8,.8,1,170),attack('pressure-blast',1,.3,1.2,120),attack('arm-strike',.7,.3,.9,75)],
  environment:'Suppresses nearby active fires and protects neighboring creatures until nozzle failure.',burning:'unaffected; pursues flame sources',defeat:'Cut joints and nozzle; expose core.',tactic:'Switch to chainsaw rather than wasting flame against its protective shell.'}),
 machine('assembler','C15','The Assembler',{
  identity:'Manufacturing machine rebuilding damaged industrial life from nearby scrap.',size:[2.2,2.4],locomotion:'wheeled',
  silhouette:'Mobile storage belly flanked by asymmetric fabrication arms around an assembly aperture.',audio:['welding arc during repair','part sorting rattle','arm servo tension'],
  components:[component('arm-left',4,'weapon'),component('arm-right',4,'weapon'),component('core',5,'core',{requires:['arm-left','arm-right']})],
  attacks:[attack('arm-strike',.8,.35,1,110),attack('launch-scrap',1,.25,1.1,220),attack('assemble',1.2,2,1.4,150,0)],
  environment:'Repairs eligible disabled machines during interruptible assembly; cannot resurrect destroyed cores.',burning:'interrupts exposed assembly work',defeat:'Interrupt fabrication and sever arms before core.',tactic:'Prevent repairs before focusing on other machines.'}),
 manifestation('unfinished','C16','The Unfinished',{
  identity:'An unresolved presence between human consciousness and machine existence; origin withheld.',size:[.9,3.2],locomotion:'manifest',
  silhouette:'Tall incomplete outline with missing intervals of physical geometry.',audio:['distant structural stress','brief electrical silence','an unlocated step'],
  environment:'Authored campaign encounters alter selected machinery and persist observation flags across regions.',burning:'unaffected',defeat:'No ordinary weapon defeat; observation, avoidance and authored environmental escape.',tactic:'Recognize the encounter and its environmental changes; do not treat it as a damage race.'})
];
function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
export const CREATURE_CATALOG=freeze(Object.fromEntries(entries.map(e=>[e.id,{...e,production:{stage:'prototype',ready:false,model:null,concept:`assets/creatures/concepts/${e.id}-v1.png`,recording:null}}])));
export function creatureDefinition(id){return CREATURE_CATALOG[id]||null;}
