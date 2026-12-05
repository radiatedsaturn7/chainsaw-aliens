import {compileFormula} from './formula9.mjs';
import {createGenome as createPanel,normalizeGenome as normalizePanel,buildFender} from '../surfaceStudio/surface.mjs';

export const VERSION=5;
const F=(label,min,max,step)=>({label,min,max,step});
export const GLOBAL={
 wheelbase:F('Wheelbase (m)',1.90,3.72,.005),width:F('Body width (m)',1.32,2.35,.005),height:F('Roof height (m)',.99,2.78,.005),
 front:F('Front overhang (m)',.43,1.55,.005),rear:F('Rear overhang (m)',.42,1.55,.005),track:F('Track / body width',.67,.89,.005),
 belt:F('Beltline height',.49,.70,.005),box:F('Body boxiness',0,1,.01),stance:F('Ground clearance (m)',.095,.36,.005),
 cabin:F('Cabin position',-.10,.10,.005),cabinLength:F('Cabin length',.39,.62,.005),cabinWidth:F('Cabin width',.44,.90,.005),
 hood:F('Hood length bias',-.13,.13,.005),trunk:F('Trunk length bias',-.13,.13,.005),crown:F('Roof curvature',0,1,.01),
 skirt:F('Body thickness',.65,1.15,.01),frontBox:F('Front boxiness bias',-.5,.5,.01),rearBox:F('Rear boxiness bias',-.5,.5,.01)
};
export const FAMILIES={
 sedan:{label:'Rally sedan · WRX',panel:'wrx',color:'#164bb8',wheel:'#c69a4d',dims:[2.54,1.74,1.44,.91,.965,.8535,.59,.45,.145,-.025,.50,.78,0,0,.5,1,.03,-.05]},
 coupe:{label:'Box-flare street coupe',panel:'e30',color:'#b82c34',wheel:'#bfc9d3',dims:[2.57,1.70,1.365,.72,1.07,.825,.588,.88,.12,-.055,.46,.795,.02,.02,.25,1.04,.09,.02]},
 fastback:{label:'Low wide fastback',panel:'993',color:'#e89325',wheel:'#959ca5',dims:[2.275,1.78,1.24,.82,1.105,.835,.625,.10,.10,.025,.565,.72,-.03,-.08,.88,.94,-.06,.01]}
};
const style=(label,types,shape='roundness')=>({label,types,shape});
export const COMPONENTS={
 hood:style('Hood',['crowned','flat','power bulge'],'crown'), frontFenders:style('Front fenders',['swept','boxed','integrated'],'flare'),
 rearFenders:style('Rear quarters / fenders',['swept','boxed','wide'],'flare'),frontBumper:style('Front bumper',['sport','smooth','rally']),
 rearBumper:style('Rear bumper',['sport','smooth','diffuser']), doors:style('Doors',['four door','two door','three door right'],'character line'),
 roof:style('Roof',['crowned','flat','arched','targa fabric','roadster open'],'curvature'),pillars:style('Pillars',['dark','painted','painted frame'],'thickness'),
 glass:style('Windshield, rear and side glass',['clear','tinted'],'rake'),rockers:style('Rockers and side skirts',['stock','deep','blade']),
 trunk:style('Trunk / rear deck',['notch','fastback','ducktail'],'crown'),
 headlights:style('Headlights',['swept','rectangular','round']),tails:style('Taillights',['stacked','strip','round']),
 fogs:style('Fog lights',['round','duct-integrated round','strip','blank','black blank','raked black duct','off','amber strip','vertical LED strip','chevron LED guide']),grille:style('Grille',['mesh','painted mesh','bars','broad chrome bars','contoured chrome bars','spined chrome bars','single satin blade mesh','satin shield mesh','short black slats','closed','vertical slats','seven-slot','five-slot','twin vertical slats','paired bright swept slats','paired dark kidney slats','twin mesh','twin deep mesh','crosshair','deep mesh frame','shallow mesh frame','compact swept mesh','deep vertical frame','satin horizontal frame','paired upright slats','paired closed satin shields']),
 scoop:style('Scoop and vents',['scoop','vents','off']),spoiler:style('Spoiler',['wing','lip','off','boxed wing']),
 mirrors:style('Mirrors',['standard','aero','folded rectangle'],'corner radius'),handles:style('Door handles',['lever','flush','painted lever']),
 wheels:style('Wheels',['6-spoke','5-spoke','mesh','10-spoke','stamped steel','8-spoke','15-spoke','4-spoke','7-spoke','9-spoke','3-spoke sweep','pentagonal cast pockets','wire cross-laced','10 twin spoke','7 twin spoke','6 twin spoke','5 twin spoke','5 swept turbine spokes','5 split spoke narrow slot','5 split spoke flared Y','5 cast arms with Y braces','interface cover','swept steel cover','12-slot steel cover','fine rim-slot steel cover','10-slot steel cover','8-pocket steel cover','5 double-rib steel cover','5 oval-port steel cover','6 rounded steel cover','10 radial steel cover','5 sculpted broad spokes','10 scalloped steel cover','6 broad vent steel cover'],'dish'),tires:style('Tires',['road','rally'],'sidewall'),
 exhaust:style('Exhaust',['single','dual','quad','off']),dash:style('Dashboard',['road','sport']),
 seats:style('Seats',['bucket','touring']),steering:style('Steering wheel',['round','flat-bottom']),
 instruments:style('Instrument cluster',['analog','digital']),console:style('Center console',['manual','automatic'])
};
export const NOSE_PROFILES={square:'Square / classic',round:'Rounded / rally',v:'Pointed V / hypercar'};
export const NOSE_FIELDS={sweep:F('Corner sweep',0,1,.01),rollover:F('Hood-to-bumper roll',0,1,.01),drop:F('Nose drop',0,1,.01)};
const NOSE_DEFAULTS={sedan:{profile:'round',sweep:.55,rollover:.56,drop:.30},coupe:{profile:'square',sweep:.33,rollover:.32,drop:.19},fastback:{profile:'round',sweep:.70,rollover:.65,drop:.51}};
export const FASCIA_PROFILES={...NOSE_PROFILES,aero:'Tapered / aero'};
export const INTAKE_TYPES={single:'Central opening',split:'Split ducts',triple:'Three separate lower ducts',closed:'Closed skin'};
const unit=label=>F(label,0,1,.01),signed=label=>F(label,-1,1,.01);
export const STOCK_FASCIA_OPTIONS={
 front:{quarterSillRise:F('Sweep the lower quarter into the front bumper (m)',0,.15,.005),bodyColorDuctCap:F('Body-color upper panel in lower air opening (off/on)',0,1,1),frontSplitterReach:F('Front splitter projection (m; 0 = off)',0,.14,.005),rectangularGrilleFrame:F('Broad rectangular grille frame (off/on)',0,1,1),grilleBladeRaise:F('Raise single satin grille blade',0,1,.01),roundFogDiameter:F('True round fog diameter (m; 0 = legacy)',0,.15,.005),roundFogLift:F('Move recessed round fog lamps up the fascia',0,.18,.005),wideHexGrille:F('Wide six-sided mesh grille (off/on)',0,1,1),cornerFogPockets:F('Outer hooked round fog pockets (off/on)',0,1,1),towingEyes:F('External tow eyes (0 = off, 1 = center, 2 = pair)',0,2,1),bumperRepairBand:F('Repaired lower bumper height (0 = off)',0,.40,.01),lowerTriptych:F('Lower central mouth and triangular side ducts (off/on)',0,1,1),terminalShoulderRefine:F('Fine fascia shoulder mesh (0 = legacy)',0,1,.01),rallySingleMouth:F('Rally hexagon with tall corner pockets (off/on)',0,1,1)},
 rear:{quarterSillRise:F('Sweep the lower quarter into the rear bumper (m)',0,.245,.005),deckSlopeBlend:F('Continue the rear glass slope through the quarter',0,1,.01),liftgateOutline:F('Form rounded liftgate and lower outline (off/on)',0,1,1),mirroredTrim:F('Mirror symmetric bumper trim geometry (off/on)',0,1,1),bumperReversePair:F('Dual clear reverse lights in bumper (off/on)',0,1,1),connectedTailGuide:F('Connected rear running-light surround (off/on)',0,1,1),lowerCornerReflectors:F('Recessed unlit lower corner reflectors (off/on)',0,1,1),towingEyes:F('External tow eyes (0 = off, 1 = center, 2 = pair)',0,2,1),bumperRepairBand:F('Repaired lower bumper height (0 = off)',0,.40,.01),rearTowerPlacement:F('Rear tower placement (0 legacy, 1 pillar, 2 fascia)',0,2,1),centerStopRecess:F('Recessed upper-center brake lamp (off/on)',0,1,1),terminalShoulderRefine:F('Fine rear shoulder mesh (0 = legacy)',0,1,.01),quarterLensReach:F('Additional rear lens return into quarter (0 = legacy)',0,1,.01),quarterLensHook:F('Carry lower rear lens forward around the quarter (0 = legacy)',0,1,.01),tailBridgeBetweenHalves:F('Running bar between liftgate lenses (off/on)',0,1,1),centerFogTriangle:F('Low triangular fog housing (off/on)',0,1,1)}
};
export const FASCIA_FIELDS={tailBridgeHeight:F('Rear running-light bridge section height (0 = legacy)',0,.14,.005),
 rallyAuxiliary:{...F('Rally auxiliary lamp count (0 = off)',0,6,1),group:'intake'},
 insertBand:{...F('Dark fascia insert (0 = off)',0,1,1),group:'intake'},
 insertWidth:{...F('Insert span',.40,.99,.01),group:'intake'},
 insertTop:{...F('Insert top edge',.015,.44,.005),group:'intake'},
 insertBottom:{...F('Insert bottom edge',.285,.985,.005),group:'intake'},
 insertSweep:{...F('Insert corner rise',-.16,.24,.005),group:'intake'},
 insertWaist:{...unit('Insert waist pinch'),group:'intake'},
 insertStep:{...F('Insert central drop / outer step',0,.24,.005),group:'intake'},
 insertSatinCenter:{...unit('Satin center panel'),group:'intake'},
 insertSatinWidth:{...F('Satin center panel span',.16,.62,.01),group:'intake'},
 fogBypass:{...unit('Lower corner bypass openings'),group:'intake'},
 lowerDuctCap:{...unit('Upper crossbar inside lower intake'),group:'intake'},
 lowerDuctMatte:{...F('Matte backing inside lower intake',0,1,1),group:'intake'},
 pairedLampSurround:F('Paired chrome fascia surrounds',0,1,1),
 chromeBumperBand:F('Formed chrome bumper depth (m)',0,.045,.001),chromeBandHeight:F('Chrome bumper section height (m)',.026,.11,.001),chromeBandPosition:F('Chrome bumper vertical station',.50,.91,.005),
 lowerInsert:{...F('Separate dark lower valance',0,1,.01),group:'intake'},
 rearTrayDepth:{...F('Recessed rear diffuser depth (m)',0,.095,.005),group:'intake'},
 rearTrayWidth:{...F('Recessed rear diffuser width',.58,.94,.01),group:'intake'},
 rearTrayHeight:{...F('Recessed rear diffuser upper edge',.52,.74,.005),group:'intake'},
 tailBridge:{...F('Central rear running-light bridge',0,1,.05),group:'intake'},
 rearSculptDepth:{...F('Swept rear bridge relief (m)',0,.052,.002),group:'intake'},
 rearSculptSweep:{...F('Swept rear bridge rise at corners',.08,.25,.005),group:'intake'},
 rearSculptWidth:{...F('Swept rear bridge thickness',.026,.095,.005),group:'intake'},
 hoodNoseDrop:F('Hood leading edge drop (m)',0,.085,.001),
 speedwayWedge:F('Extended pointed nose upper drop (m; 0 = off)',0,.21,.005),
 hoodNoseShoulder:unit('Preserve front fender crowns'),
 deckSurfaceBlend:unit('Smooth trunk face'),deckSurfaceCrown:F('Trunk face crown (m)',0,.035,.001),
 deckLowerRoll:F('Trunk lower edge radius',0,.90,.01),deckRailCurve:F('Taper the trunk seams',0,1,.01),
 bumperFaceBlend:unit('Smooth rear bumper face'),bumperFaceCrown:F('Rear bumper cross crown (m)',0,.05,.002),
 deckPanel:unit('Trunk panel recess / seam'),deckWidth:unit('Trunk panel width'),deckHeight:unit('Trunk panel depth'),
 wideBumperSignal:F('Wide lower bumper turn indicator',0,1,.01),
 bumperReverseSide:F('Single bumper reverse lamp (-1 left, 0 off, 1 right)',-1,1,1),
 lowerFasciaDrawIn:F('Draw lower bumper into the chin (m; 0 = off)',0,.18,.005),
 valanceRise:F('Lower valance rise (m)',0,.18,.005),valanceWidth:unit('Width of raised valance'),
 bumperBeltRise:F('Stamped bumper line depth (m)',0,.026,.001),bumperBeltHeight:F('Stamped bumper line height',.24,.78,.01),bumperBeltSweep:F('Stamped line rise at corners',-.17,.17,.01),
 lampShoulderRoll:F('Roll rear lamp shoulder (m)',0,.060,.002),cornerTuck:F('Tuck outer bumper corners (m)',0,.09,.005),paintedPocket:F('Painted rear plate pocket (off/on)',0,1,1),
 upperEndSweep:F('Pull back top edge (m)',0,.22,.005),bumperMidReach:F('Mid-bumper shoulder reach (m)',0,.10,.002),
 quarterWaist:F('Quarter panel lower draw-in (m)',0,.075,.002),quarterBlend:F('Quarter shoulder roll',0,1,.01),utilityFenderShelf:F('Separate outer wing shelf (m)',0,.14,.005),utilityLowerLipLift:F('Utility nose lower skin clearance (m)',0,.23,.005),utilityLightInsert:{...F('Ivory hardtop-color grille surround',0,1,.01),group:'intake'},sideRailFairing:F('Bumper-to-quarter surface fairing',0,1,.01),
 terminalTuck:F('Bumper tuck (m)',0,.12,.005),plateOpeningStretch:F('Rear plate opening vertical stretch',0,.36,.01),plateMount:unit('Visible rear plate mount'),platePosition:F('Rear plate height position',.50,.75,.005),
 bumperStation:F('Bumper seam span (m)',.16,.63,.005),upperFasciaLift:F('Upper fascia elevation (m)',-.085,.14,.005),outerFasciaWidth:F('Terminal fascia width',-.09,.12,.005),
 wideTruckGrille:F('Full-width truck grille between lamps (0 = off)',0,1,.01),grilleWidth:unit('Upper grille width'),grilleHeight:unit('Upper grille height'),grilleHeightPosition:unit('Upper grille position'),
 fogCoverHeight:unit('Fog cover height'),plateHeight:unit('Rear plate pocket height'),plateWidth:unit('Rear plate pocket width'),
 cornerIntakeRise:F('Outer intake upper edge rise (fascia fraction)',0,.14,.005),
 lowerIntakeRise:F('Lower intake upper edge rise',0,.105,.005),
 lowerIntakeDepth:F('Lower intake extra throat depth (m)',0,.055,.005),
 fogCoverStamp:{...F('Fog cover inset stamping',0,1,.01),group:'intake'},
 grilleLampPair:{...unit('Grille-mounted round lamp pair (0 = off)'),group:'intake'},
 grilleBezel:{...unit('Polished grille bezel (zero = body-color lip)'),group:'intake'},
 intakeWidth:unit('Lower intake width'),intakeHeight:unit('Lower intake height'),intakeHeightPosition:unit('Lower intake position'),
 sweep:unit('Corner sweep'),pointedness:unit('Pointedness'),center:unit('Center projection'),roundness:unit('Horizontal roundness'),
 taper:unit('Width taper'),drop:unit('End drop'),verticalRoundness:unit('Vertical roundness'),rake:signed('Fascia rake'),
 rollover:unit('Upper rollover'),lowerRoll:unit('Lower rollover'),wrap:unit('Fender wraparound'),
 shoulder:unit('Shoulder crown'),chin:signed('Chin / diffuser projection'),recess:unit('Center recess'),crease:unit('Character crease'),boxiness:unit('Regional boxiness')
};
export const OPTIC_HOUSINGS={'circle':'Circular',oval:'Oval',rectangle:'Rectangular','upright-wrap':'Upright rounded wrap','notchback-quarter':'Notchback quarter triangle','round-rect':'Rounded rectangle',
 trapezoid:'Trapezoidal','low-taper':'Low-taper trapezoid','tapered hexagon':'Tapered hexagon',winged:'Swept winged opening',shield:'Tapered shield',angular:'Angular','high-outer wedge':'High outer wedge','ascending coupe lens':'Ascending coupe lens','swept three-bowl':'Swept three-bowl lens',swept:'Swept',wrap:'Wraparound',compound:'Compound', 'round-twin':'Rounded twin-bowl','dual-round':'Paired round / oval lamps','dual-trapezoid':'Paired angular lamps','stacked-round':'Stacked round front lamps'};
export const OPTIC_LAYOUTS={projector:'Single projector',twin:'Twin elements',led:'LED signature',mixed:'Projector + LED','factory-split':'Factory split lens','round-stack':'Round rear lamp with running-light ring'};
const OPTIONAL_OPTIC_FIELDS={rearGlassGuide:F('Closed hatch red U-guide, separate brake and turn',0,1,1),rearUpperSplitBulbs:F('Separate reverse and signal bulbs under clear upper lens',0,1,1),rearCornerHook:F('Hooked quarter tail and separate clear hatch wedge (off/on)',0,1,1),rearSplitHook:F('Hooked red tail lens with separate hatch backup (off/on)',0,1,1),rearLiftgateRedQuarter:F('All-red quarter lens with separate liftgate backup',0,1,1),rearInboardStrip:F('Clear inboard strip with stacked rear bulbs',0,1,1),rearLowRedTurn:F('Lower clear backup inset and red turn lens (off/on)',0,1,1),rearClearNotchSplit:F('Split horizontal clear notch into reverse and turn',0,1,1),wideWarmLens:F('Full circular sealed beam (off/on)',0,1,1),frontBentGuide:F('Bent inner headlight guide (0 = standard)',0,1,.01),rearRoundClearStack:F('Round red end chambers with stacked clear center bulbs',0,1,1)};
export const OPTIC_FIELDS={...OPTIONAL_OPTIC_FIELDS,periodRoundSpread:F('Period paired lamp separation (0 = legacy)',0,1,.01),headlampBrow:F('Body-color half-cover / brow (0 = off)',0,.36,.01),roundInnerPort:F('Inner round air inlet: 0 off, 1 driver, 2 both',0,2,1),width:unit('Housing width'),height:unit('Housing height'),corner:unit('Corner radius'),angle:signed('Housing angle'),
 sweep:unit('Housing sweep'),curvature:unit('Lens curvature'),recess:unit('Recess depth'),convexity:unit('Lens convexity'),
 pairedOvalAspect:F('Paired lens height / width (1 = round)',.55,1.4,.01),position:unit('Vertical position'),outboard:unit('Outboard lamp placement'),sideWrap:F('Wrap lamp into side',0,1,.01),physicalDiameter:F('Round lens diameter (m; 0 = legacy)',0,.20,.005),innerRoundRatio:F('Inner round headlamp size ratio (0 = legacy)',0,1,.01),frontPhysicalCircle:F('Fit circular front lamps in body-plane metric units',0,1,1),circleLift:F('Round lens raise on fascia',0,.14,.005),tallHousing:F('Taller rear lens',0,.88,.01),lowerLensReach:F('Headlight lower reach',0,.11,.005),tripleBowls:F('Three reflector bowls per front housing',0,1,1),rearLightBlades:F('Rear blade lenses per side (0 = off)',0,27,1),rearCells:F('Molded red reflector cells (off/on)',0,1,1),rearRoundTriplet:F('Separate rear round chambers (off/on)',0,1,1),rearDeckReverse:F('Separate trunk-lid reverse lenses (0 = off)',0,1,.01),rearLiftgateSplit:F('Split rear lens across liftgate (0 = off)',0,1,.01),rearLiftgateLower:F('Put turn and backup bulbs in lower chambers',0,1,1),rearRoundReverse:F('Round inboard reverse cell and amber outer end',0,1,.01),rearClearNotch:F('Inboard rear-lens clear notch',0,1,.01),splitInnerRounds:F('Split amber/clear inner round pair',0,1,1),rearTriBars:F('Rear lens triads (0 off, 1 upright, 2 chevrons)',0,2,1),roundBowls:F('Rounder reflector bowls',0,1,.01),silverFront:F('Silver headlight backing (off/on)',0,1,1),silverUpper:F('Silver upper taillight chamber (off/on)',0,1,1),silverUpperSplit:F('Upper silver chamber split',-.08,.20,.005),flutedBowls:F('Reflector flute definition',0,1,.01),inboardReach:unit('Lens reach toward grille'),protrusion:unit('Lens protrusion')};
export const FASCIA_DEMOS={classic:'Upright classic',rally:'Rounded sport sedan',hyper:'Pointed hypercar',compound:'Compound-curved sports car'};
const enumValue=(v,choices,key)=>{if(typeof v!=='string'||!Object.hasOwn(choices,v))throw Error('Unknown '+key);return v;};
const cleanList=(v,n,key)=>{if(!Array.isArray(v)||v.length!==n)throw Error('Invalid '+key);return v.map(x=>number(x,{min:-1,max:1},key));};
const initial=(fields,defaults)=>Object.fromEntries(Object.keys(fields).map(k=>[k,defaults[k]??.5]));
function baseFascia(family,front,legacy){
 return {profile:front?legacy.profile:family==='coupe'?'square':family==='fastback'?'aero':'round',intakes:front?'single':family==='fastback'?'split':'closed',
  ...initial(FASCIA_FIELDS,front?{...legacy,insertStep:0,wideBumperSignal:0,lowerFasciaDrawIn:0,taper:.26,center:.82,wrap:.68,rake:.10,recess:.08,crease:.16,chin:0,boxiness:family==='coupe'?.78:.34,pointedness:0}:
  {insertStep:0,wideBumperSignal:0,lowerFasciaDrawIn:0,sweep:.46,taper:.37,drop:.20,rollover:.50,lowerRoll:.60,center:.78,wrap:.64,rake:.16,recess:.05,crease:.14,chin:-.12,boxiness:family==='coupe'?.77:.41,pointedness:0}),
  rallyAuxiliary:0,pairedLampSurround:0,chromeBumperBand:0,chromeBandHeight:.065,chromeBandPosition:.68,grilleBezel:0,grilleLampPair:0,insertBand:0,insertWaist:0,insertSatinCenter:0,insertSatinWidth:.37,fogBypass:0,lowerDuctCap:0,lowerDuctMatte:0,lowerInsert:0,rearTrayDepth:0,rearTrayWidth:.84,rearTrayHeight:.58,tailBridge:0,tailBridgeHeight:0,rearSculptDepth:0,rearSculptSweep:.17,rearSculptWidth:.055,insertWidth:.82,insertTop:.12,insertBottom:.78,insertSweep:.08,hoodNoseDrop:0,speedwayWedge:0,hoodNoseShoulder:.72,lowerIntakeRise:0,cornerIntakeRise:0,lowerIntakeDepth:0,fogCoverStamp:0,deckPanel:0,deckSurfaceBlend:0,deckSurfaceCrown:.012,deckLowerRoll:0,deckRailCurve:0,bumperFaceBlend:0,bumperFaceCrown:.018,valanceRise:0,upperEndSweep:0,bumperMidReach:0,quarterWaist:0,quarterBlend:0,utilityFenderShelf:0,utilityLowerLipLift:0,utilityLightInsert:0,wideTruckGrille:0,bumperReverseSide:0,sideRailFairing:0,lampShoulderRoll:0,cornerTuck:0,paintedPocket:0,terminalTuck:0,plateOpeningStretch:0,plateMount:0,platePosition:.615,bumperBeltRise:0,bumperBeltHeight:.44,bumperBeltSweep:0,bumperStation:.43,upperFasciaLift:0,outerFasciaWidth:0,grilleShape:'trapezoid',intakeShape:front?'angular':'trapezoid',curves:{plan:[0,0,0,0],vertical:[0,0,0,0],transverse:[0,0,0,0]}};
}
function baseOptic(family,front){return {
 housing:front?(family==='coupe'?'round-rect':family==='fastback'?'oval':'swept'):(family==='fastback'?'wrap':'trapezoid'),
 layout:front?'mixed':'led',...initial(Object.fromEntries(Object.entries(OPTIC_FIELDS).filter(([k])=>!Object.hasOwn(OPTIONAL_OPTIC_FIELDS,k))),{periodRoundSpread:0,headlampBrow:0,angle:0,width:.58,height:.54,position:.46,recess:.53,protrusion:0,sideWrap:0,physicalDiameter:0,pairedOvalAspect:1,innerRoundRatio:0,roundInnerPort:0,frontPhysicalCircle:0,circleLift:0,roundBowls:0,flutedBowls:0,silverFront:0,silverUpper:0,silverUpperSplit:-.018,tallHousing:0,lowerLensReach:0,tripleBowls:0,rearLightBlades:0,rearCells:0,rearRoundTriplet:0,rearDeckReverse:0,rearLiftgateSplit:0,rearRoundReverse:0,rearClearNotch:0,splitInnerRounds:0,rearTriBars:0}),outline:Array(8).fill(0),formula:'',modules:0,spacing:.5,outboard:.5,inboardReach:.5
};}
export function createFasciaDemo(key){
 if(!Object.hasOwn(FASCIA_DEMOS,key))throw Error('Unknown fascia demonstration');
 const family=key==='classic'?'coupe':key==='rally'?'sedan':'fastback',g=createVehicle(family);
 g.name=FASCIA_DEMOS[key];
 const {front:f,rear:r}=g.fascia,{front:h,rear:t}=g.optics,d=g.dimensions,c=g.components;
 if(key==='classic'){
  Object.assign(d,{height:1.46,belt:.587,cabinLength:.54,front:.87,box:.95});c.doors.type='four door';
  Object.assign(f,{profile:'square',sweep:.24,drop:.05,boxiness:.96,roundness:.10,rake:-.1,crease:.58,taper:.06,rollover:.17});
  Object.assign(r,{profile:'square',sweep:.22,drop:.09,boxiness:.93,rollover:.24,intakes:'closed'});
  Object.assign(h,{housing:'rectangle',layout:'twin',width:.66,height:.68});Object.assign(t,{housing:'round-rect',layout:'twin',width:.67,height:.45});
  c.grille.type='bars';c.fogs.type='off';g.materials.paint='#a2352c';
 }else if(key==='rally'){
  Object.assign(f,{profile:'round',sweep:.75,drop:.26,shoulder:.47,roundness:.78,rollover:.66,recess:.17});
  Object.assign(r,{profile:'round',sweep:.56,drop:.25,intakes:'closed'});
  Object.assign(h,{housing:'swept',layout:'mixed',width:.73,height:.59});Object.assign(t,{housing:'trapezoid',layout:'twin',width:.66,height:.65});
 }else if(key==='hyper'){
  Object.assign(d,{height:1.14,belt:.69,width:1.99,front:1.09,rear:1.08,cabinWidth:.61,track:.81,cabin:-.03,hood:-.035});c.headlights.type='swept';c.scoop.type='off';c.spoiler.type='wing';c.fogs.type='off';c.rearBumper.type='diffuser';c.exhaust.type='quad';c.glass.type='tinted';
  Object.assign(f,{profile:'v',sweep:.96,center:1,pointedness:.77,drop:.85,taper:.56,rollover:.78,rake:.58,shoulder:.46,intakes:'split',recess:.18});
  Object.assign(r,{profile:'aero',sweep:.7,taper:.69,drop:.36,chin:-.51,lowerRoll:.82,intakes:'split',crease:.69});
  Object.assign(h,{housing:'angular',layout:'led',width:.67,height:.49,sweep:.75,position:.19});Object.assign(t,{housing:'compound',layout:'led',width:.86,height:.30});
  g.materials.paint='#8334a2';g.materials.wheel='#9aa6b3';
 }else{
  Object.assign(d,{width:1.90,front:.98,rear:1.07,cabinWidth:.71,hood:-.02});c.scoop.type='off';c.spoiler.type='lip';c.fogs.type='off';
  Object.assign(f,{profile:'round',sweep:.84,shoulder:.98,drop:.57,wrap:.93,roundness:.80,rollover:.9,lowerRoll:.76,intakes:'split',recess:.23,curves:{plan:[.08,-.21,.07,.14],vertical:[0,.19,.10,0],transverse:[.09,-.18,.55,.38]}});
  Object.assign(r,{profile:'aero',sweep:.85,taper:.85,shoulder:.78,drop:.40,intakes:'single'});
  Object.assign(h,{housing:'wrap',layout:'twin',corner:.74,recess:.81,position:.24,width:.68,height:.69});Object.assign(t,{housing:'wrap',layout:'led',width:.79,height:.41,position:.30});
  g.materials.paint='#16766b';g.materials.wheel='#b5bfc6';
 }
 return normalizeVehicle(g);
}

export const SEAM_KEYS={
 rearFenderSeam:'Rear bumper to quarter',rearDoorSeam:'Rear door to quarter',centerDoorSeam:'Door center line',
 frontDoorSeam:'Front door to fender',frontFenderSeam:'Front bumper to fender',hoodSeam:'Hood leading edge',
 trunkSeam:'Trunk trailing edge',roofSeam:'Roof to glass surround'
};
export const SEAM_FIELDS={
 gap:F('Gap width (mm)',.0015,.012,.0005),offset:F('Seam position (m)',-.04,.04,.001),
 flush:F('Panel flushness (mm)',-.006,.006,.00025),radius:F('Edge rollover (mm)',.0005,.005,.0005),
 thickness:F('Panel thickness (mm)',.0008,.004,.0002),depth:F('Recess depth (mm)',.004,.028,.001),
 flange:F('Return flange',0,1,.05),seal:F('Rubber seal',0,1,.05),align:F('Boundary alignment',0,1,.025),
 tangent:F('Match tangents',0,1,.025),curvature:F('Match curvature',0,1,.025),crease:F('Keep an intentional crease',0,1,.025)
};
export const FINISH_FIELDS={paintRoughness:F('Paint base roughness',.18,.60,.005),coatRoughness:F('Clearcoat roughness',.053,.26,.002)};
export const ARCH_FIELDS={
 frontFlareScale:F('Front fender flare strength',0,1.30,.01),rearFlareScale:F('Rear fender flare strength',0,1.30,.01),
 lipScale:F('Folded arch lip radius',.20,1.20,.01),archFootBlend:F('Arch return to sill',.04,.20,.005),
 frontArchUpper:F('Front arch crown gap (m)',.016,.105,.002),rearArchUpper:F('Rear arch crown gap (m)',.016,.105,.002),
 frontArchFore:F('Front arch fore/aft gap (m)',.022,.105,.002),rearArchFore:F('Rear arch fore/aft gap (m)',.022,.105,.002)
};
export const BODY_FIELDS={rearDeckRepair:F('Secondary paint inside rear deck aperture (off/on)',0,1,1),frontBumperRepair:F('Third paint on front bumper (off/on)',0,1,1),rearQuarterRepair:F('Secondary paint on both rear quarters (off/on)',0,1,1),frontFenderRepair:F('Third paint on both front fenders (off/on)',0,1,1),frontDoorRepair:F('Secondary paint on front door (-1 left, 0 off, 1 right)',-1,1,1),cabinBeltRake:F('Rear beltline rise relative to the cowl (m)',-.12,.16,.002),waistStripe:F('Upper beltline stripe width (0 = off)',0,.13,.005),openWheelNoseBoxiness:F('Vintage radiator section corner fullness',0,1,.01),openWheelExhaustSide:F('Vintage external collector (-1 left, 0 both, 1 right)',-1,1,1),periodBrakeDrums:F('Enclosed period drum brakes',0,1,1),openWheelShell:F('Narrow open-wheel race shell fraction (0 = off)',0,.67,.005),vintageBlower:F('External period supercharger and radiator (0 = off)',0,1,.01),hoodMarkerRecess:F('Seat hood marker into panel (m; 0 = legacy)',0,.032,.001),upperHoodMarkers:F('Raised hood-corner marker length (m; 0 = off)',0,.42,.005),prototypeFenderRise:F('Prototype fender crown above axle (m)',0,.16,.002),...ARCH_FIELDS,
 pickupCompositeBed:F('Dark factory composite open bed',0,1,1),pickupBedCover:F('Three-section closed cargo box cover',0,1,1),pickupSoftCover:F('Continuous soft tonneau under closed bed (0 = folding panels)',0,1,1),pickupSailRise:F('Integrated cargo sail-panel rise (m)',0,.45,.005), pickupBedDepth:F('Open pickup bed depth (m)',0,.44,.005),lowerCladding:F('Lower side cladding height (0 = off)',0,.68,.01),polymerUtilityWings:F('Molded dark utility fenders and front mask',0,1,1),pickupBedStep:F('Stepside outer bed narrowing (m)',0,.155,.005),
 fenderGill:F('Recessed front fender gill',0,1,1),fenderGillDepth:F('Gill recess depth (m)',.005,.021,.001),fenderGillRake:F('Gill rake',-.6,.6,.025),
 quarterDuct:F('Rear-quarter cooling intake',0,1,1),quarterDuctWidth:F('Rear-quarter intake length',.18,.62,.01),quarterDuctDepth:F('Rear-quarter intake depth (m)',0,.060,.001),sideDuct:F('Sculpted side duct',0,1,1),rearwardSideDuct:F('Side duct opens toward rear wheel',0,1,1),pairedSideDucts:F('Paired diagonal and triangular ducts',0,1,1),sideDuctCrescent:F('Swept crescent profile (off/on)',0,1,1),sideDuctDepth:F('Side duct recess (m)',0,.055,.001),
 sideDuctWidth:F('Side duct length',.28,.80,.01),sideDuctSweep:F('Side duct taper',-.18,.18,.01),sideDuctHeight:F('Side duct upper edge',.02,.30,.01),
 lowHoodLinerCap:F('Fit front wheel liners under hood',0,1,1),cowlDuct:F('Hood cowl ducts',0,1,1),cowlDuctSingle:F('Single central extractor',0,1,1),cowlDuctAccent:F('Contrast center on vented bonnet',0,1,1),cowlDuctWidth:F('Cowl duct lateral width',.15,.60,.01),
 cowlDuctLength:F('Cowl duct length',.18,.62,.01),cowlDuctDepth:F('Cowl duct recess (m)',0,.035,.001),
 periodTailFin:F('Swept rear-quarter fin rise (m; 0 = off)',0,.28,.005), periodGoldSide:F('Use secondary finish on tapered anodized side insert',0,1,1),
 sideRubStrip:F('Raised protective side molding',0,1,1),sideRubStripHeight:F('Side molding vertical station',.18,.58,.01),
 cycleGuardPull:F('Separate cycle guards / tub pinch (m)',0,.30,.005),vintageFenders:F('Ponton fender separation',0,1,.01),sillRelief:F('Raised scalloped side sill (m)',0,.18,.005),
 raisedLampPods:F('Fender-mounted round lamp stalk height (m)',0,.16,.005),
 rearWheelSkirt:F('Painted rear wheel spats',0,1,.01),
 darkArchLips:F('Dark wheel-opening returns',0,1,1),
 doorStamp:F('Door character line depth (m)',0,.031,.001),doorStampFade:F('Door line end fade',.08,.36,.01),doorStampWidth:F('Door line half-width',.043,.105,.002),
 doorStampFront:F('Door line front extension (m)',-.14,.36,.005),doorStampRear:F('Door line rear extension (m)',-.14,.36,.005),doorStampHeight:F('Door line on side panel',.24,.74,.01),doorStampSweep:F('Door line sweep',-.20,.20,.01),
 creaseHeight:F('Crease height',.14,.59,.005),creaseStrength:F('Crease definition',0,1,.01),
 archCrown:F('Wheel-arch crown',0,1,.01),roofEdge:F('Roof-edge radius',0,1,.01),
 handleRecess:F('Door-handle recess',0,1,.01)
};
const SEAM_DEFAULT={gap:.0045,offset:0,flush:0,radius:.0016,thickness:.0012,depth:.012,flange:.82,seal:0,align:1,tangent:.92,curvature:.84,crease:0};
const defaultSeams=()=>Object.fromEntries(Object.keys(SEAM_KEYS).map(k=>[k,{...SEAM_DEFAULT,...(k==='roofSeam'?{gap:.0032,seal:.88}:{}),...(k==='hoodSeam'||k==='trunkSeam'?{seal:.55}:{})}]));

export const PAIR_MODES={mirrored:'Mirrored',linked:'Linked',independent:'Independent'};
export const PAIR_GROUPS={headlights:'Headlights',taillights:'Taillights',fogs:'Fog lights',mirrors:'Mirrors',fenders:'Fenders',doors:'Doors',wheels:'Wheels',vents:'Vents',rockers:'Side skirts'};
export const STYLE_KINDS={ridge:'Stamped ridge',groove:'Recessed groove',crease:'Styling crease',trim:'Raised molding',shoulder:'Raised shoulder',recess:'Local recess'};
export const BODY_EDITOR_FIELDS={cabForwardFace:F('Cab-forward front glass in place of long hood',0,1,1),pillarlessHardtop:F('Pillarless side glass between A and C pillars',0,1,1),utilityBrushGuard:F('Frame-mounted brush guard height',0,1,.01),rearHalfDoors:F('Short rear-hinged door and uninterrupted side glazing',0,1,1),periodLowSeat:F('Period front seat: low back without headrest',0,1,1),bolster:F('Seat bolster',0,1,.01),lumbar:F('Lumbar curve',0,1,.01),trim:F('Interior trim',0,1,.01),
 rearDeckVents:F('Rear deck: 0 none, 1 louvers, 2 twin ram scoops',0,2,1),
 gullwingRoofSeams:F('Closed gullwing roof seams',0,1,1),
 foldingRoofSeam:F('Closed folding roof seam station (0 = off)',0,.90,.01),
 frontBench:F('Three-place front bench seating',0,1,1),middleBench:F('Removable middle bench for three-row cabins',0,1,1),middleBenchSeats:F('Middle bench seat positions',2,3,1),middleJumpSeat:F('Small plus-one seat between middle captains chairs',0,1,1),
 cargoPanel:F('Closed cargo van panels',0,1,1),insetSideWindow:F('Window-within-window glazing contour',0,1,.01),rallyMudflaps:F('Rally mudflap drop (m; 0 = off)',0,.23,.005),
 gullwingRoofGlass:F('Glaze the outer gullwing roof leaves',0,1,1),
 roofStrake:F('Contrasting roof-edge strip span (0 = off)',0,.09,.005),roofPaneShortening:F('Shorten conventional front roof glazing',0,1,.01),roofGlazing:F('Roof insert (0 none / 1 glass / 2 T-bar / 3 metal / 4 panoramic twin)',0,4,1),
 raisedEngineLid:F('Raised twin engine-deck louver banks',0,1,.01),
 targaRearBulkhead:F('Targa rear screen and roll hoop',0,1,.01),
 hatchBridge:F('Raised split-glass spoiler (m)',0,.12,.002),hatchBridgeWidth:F('Split-glass spoiler width',.58,.98,.01),
 rearGlassSweep:F('Roll the hatch from glass into the tail',0,1,.01),rearHeaderShoulderRise:F('Raise the rear roof shoulders (m)',0,.09,.005),rearGlassSillSag:F('Dip in the center of the rear glass sill (m)',0,.115,.005),clearTailTowerShell:F('Clear hatch tower housings around the active lamps (off/on)',0,1,1),rearHatchRoofSetback:F('Rear roof header setback (m; 0 = legacy)',0,.42,.005),towerAmberTurns:F('Amber turn inserts in active hatch towers',0,1,1),functionalTailTowers:F('Use active staged hatch-edge tail lamps',0,1,1),hatchQuarterTaper:F('Hatch rear-quarter glass taper',0,1,.01),wagonTallTail:F('Tail lamp tower height',0,.91,.01),wagonGlassPillar:F('Cargo side glass divider station (below .50 = off)',0,.92,.005),wagonGlassPillarWidth:F('Cargo side glass divider width',.011,.071,.002),wagonGlassPillarLean:F('Cargo side glass divider lean',-.10,.10,.005),highRearDoorHandles:F('Conceal both rear door pulls in upper window trim',0,1,1),noDoorHandles:F('No exterior door handles',0,1,1),openScreenRatio:F('Open cockpit wind deflector height (0 = legacy)',0,1,.01),openRoofBoot:F('Folded roof boot height (m; 0 = legacy)',0,.16,.005),openRollHoop:F('Exposed roll hoop rise (m)',0,.34,.005),openCompetitionCage:F('Open roadster competition cage height (0 = off)',0,1,.01),closedRearCage:F('Closed coupe rear competition cage (0 = off)',0,1,.01),roofLipReach:F('Roof-edge wing chord (m; 0 = off)',0,.26,.005),roofLipSpan:F('Roof-edge wing span',.55,.98,.01),roofLipLift:F('Roof-edge wing rise (m)',0,.095,.005),roofLipBrakeWidth:F('Center brake lamp width under roof lip (m; 0 = off)',0,.52,.005),contrastMirrorCaps:F('Use secondary paint on mirror shells',0,1,1),wagonTailWidth:F('Tail lamp tower width',0,1,.01),hatchLampFill:F('Hatch pillar lens fill',0,1,.01),
 rearDeckButtresses:F('Twin rear-deck buttress rise (m)',0,.160,.002),rearPillarFoot:F('C-pillar base sweep aft (m)',0,.35,.005),rearRoofShift:F('Rear roof edge aft (m)',-.20,.22,.005),rearPillarWidth:F('Rear pillar frame width boost',0,.12,.005),
 citySafetyCell:F('Swept contrasting city-car safety cell',0,1,.01),pickupCabFrame:F('Painted pickup window frame size (0 = off)',0,1,.01),utilityCabinSplit:F('Utility side-window divider station (0 = off)',0,.70,.01),hardtopRearSide:F('Use hardtop paint on rear cabin shell',0,1,1),utilityBumper:F('Separate utility bumper beam',0,1,.01),utilityBumperPlate:F('Brushed steel bumper face',0,1,1),bubbleCanopy:F('Domed greenhouse shaping',0,1,.01),roofDoubleCrown:F('Twin-bubble roof depth (m; 0 = off)',0,.045,.001),hardtopContrast:F('Contrasting hardtop finish',0,1,1),rearSpareRadius:F('Rear spare tire radius (m)',0,.41,.005),rearSpareOffset:F('Rear spare lateral offset (m)',-.24,.24,.005),rearSpareHeight:F('Rear spare center height (m)',.62,1.35,.005),rearSpareCover:F('Rear spare cover: 0 exposed, 1 cap, 2 integrated blister',0,2,1),vanSideTrim:F('Van rear window applique / sliding track',0,1,.01),utilityRoofRails:F('Roof rail height',0,1,.01),rallyTubework:F('Long-travel suspension detail (visual only)',0,1,.01),rearGlassDivider:F('Painted center mullion in rear glass (0 = off)',0,.16,.005),rearWindowWiper:F('Parked rear-window wiper (0 = off)',0,1,1),rearGlassArc:F('Rear glass upper sweep (m)',0,.12,.002),rearHatchFold:F('Split rear glazing fold',0,1,.01),hatchEdgeLamps:F('Hatch-edge tail lamp height (split hatch)',0,1,.01),rearHatchUpright:F('Upright hatch / long roof',0,1,.01),rearBenchSeats:F('Third-row bench positions',2,3,1),canopyLength:F('Roof length / cabin rake',0,1,.01),roofShoulderTaper:F('Turn roof sides inward toward the screens (m)',0,.125,.005),screenShoulderRoll:F('Curved windscreen and backlight rails (m)',0,.130,.005),doorAlignedGlass:F('Side glass divided at the actual center door seam (off/on)',0,1,1),centerPillarLean:F('Move B-pillar top forward or aft (m)',-.20,.20,.005),frontScreenRake:F('Move windshield header aft (m)',-.22,.32,.005),sideGlassRise:F('Side window sill sweep (m)',0,.085,.005),darkWindscreenFrame:F('Black windscreen pillars',0,1,1),rearBenchFacingAft:F('Third-row bench faces rear window',0,1,1),centerInstruments:F('Center dashboard instruments',0,1,1),canopyShoulder:F('Roof shoulder rounding',0,1,.01),glassBow:F('Side glazing outward bow',0,1,.01)
};
export const HOOD_LIDS={off:'None',flush:'Flush headlamp covers (static)',inset:'Inset oval projectors'};
export const HOOD_LID_FIELDS={sweptNoseLenses:F('Continuous swept nose lenses across the hood rollover',0,1,1),sweptLensLength:F('Swept lens length (m)',.24,.74,.005),sweptLensCrown:F('Swept lens outer crown (m)',0,.045,.001),noseChargeDoor:F('Seamed nose charge access panel',0,1,1),lidBoxiness:F('Inset light cover boxiness',0,1,.01),insetLampMounts:F('Use inset chart for headlight mounts',0,1,1),activeInsetLamps:F('Powered inset headlight and indicator optics',0,1,1),parkedPopups:F('Move active lamps to lower fascia with parked covers',0,1,1),parkedLampRaise:F('Raise active fascia lamps with parked covers',0,.24,.005),lidWidth:F('Cover width (m)',.15,.32,.005),lidLength:F('Cover length (m)',.14,.39,.005),lidSpread:F('Spread from hood center',.23,.36,.005),lidSetback:F('Setback from front hood seam (m)',.045,.31,.005),lidGap:F('Cover shutline width (m)',.002,.008,.001)};
export const HOOD_CONSTRUCTION_FIELDS={fenderMirrorReach:F('Period fender mirror position (0 = door)',0,.86,.01),scoopMatchBonnet:F('Hood scoop uses secondary paint',0,1,1),stripeOffset:F('Offset twin coachwork stripes (0 = centered legacy)',-.32,.32,.005),diagonalCoachwork:F('Diagonal secondary coachwork finish',0,1,1),
 crossCrown:F('Smooth arch across the hood',0,1,.01),
 noseFairing:F('Smooth longitudinal hood sweep',0,1,.01),
 shoulderRise:F('Shoulder drop (m)',0,.055,.001),
 contrastDeck:F('Use secondary paint on rear deck',0,1,1),classicLampBezel:F('Chrome inset lamp perimeter',0,1,1),contrastBonnet:F('Use secondary paint on bonnet',0,1,1),bonnetStripes:F('Twin bonnet stripes',0,1,1),deckStripes:F('Twin rear deck stripes',0,1,1),lampPodRise:F('Raised inset lamp pods (m)',0,.115,.002),
 shoulderWidth:F('Shoulder blend width (m)',.045,.18,.001),
 shoulderAt:F('Shoulder position across hood',.43,.90,.01),
 shoulderSweep:F('Shoulder sweep toward grille',-.19,.19,.005),
 scoopWidth:F('Intake mouth width (m, 0 = linked to size)',0,.86,.005),scoopOffset:F('Hood intake lateral shift (m)',-.46,.46,.005),
 scoopHeight:F('Intake mouth height (m, 0 = linked to shape)',0,.20,.005),
 scoopCorner:F('Intake corner shape',0,1,.01)
};
export const WING_MOUNTS={under:'Under-wing uprights',top:'Over-wing swan neck'};
export const WING_FIELDS={deckLipRise:F('Flush deck lip rise (m; 0 = legacy)',0,.085,.002),darkWing:F('Use dark composite wing and supports',0,1,1),endPlateHeight:F('Wing endplate height (m; 0 = off)',0,.26,.005),elevation:F('Extra wing rise (m)',-.10,.12,.002),boxWallWidth:F('Box wing end-frame width (m)',.020,.075,.002),boxWallRake:F('Box wing end-frame rake',-.50,.50,.01),camber:F('Airfoil camber',0,1,.01),sweep:F('Wing sweep',-1,1,.01),taper:F('Wing taper',0,1,.01),thickness:F('Airfoil thickness',.04,.24,.005),angle:F('Angle of attack',-15,15,.25),supports:F('Supports',2,4,1),spacing:F('Support spacing',.22,.88,.01),elements:F('Wing elements',1,2,1)};
export const EXHAUST_FIELDS={
 x:F('Side location (m)',-.95,.95,.005),sideAhead:F('Side outlet forward of rear axle (m; 0 = rear exit)',0,1.35,.005),y:F('Height above floor (m)',-.04,.25,.005),fasciaHeight:F('Raised fascia mount (0 = floor mount)',0,1,.01),spacing:F('Tip spacing (m)',.045,.20,.005),count:F('Outlet count',1,6,1),
 diameter:F('Tip diameter (m)',.035,.16,.005),protrusion:F('Projection (m)',-.07,.18,.005),curvature:F('Pipe curvature',-1,1,.01),
 pitch:F('Pitch (°)',-35,35,1),yaw:F('Yaw (°)',-42,42,1),roll:F('Roll (°)',-90,90,1),wall:F('Wall thickness (m)',.002,.013,.001),
 bevel:F('Tip edge radius (m)',.001,.015,.001),recess:F('Recess depth (m)',0,.09,.005)
};
export const STYLE_FIELDS={start:F('Start station',0,1,.01),end:F('End station',0,1,.01),height:F('Curve height',.08,.92,.01),width:F('Feature width (m)',.008,.17,.001),depth:F('Feature depth (m)',.001,.045,.001),sharpness:F('Sharpness',0,1,.01),falloff:F('Endpoint blend',.02,.42,.01)};
export const EXHAUST_SHAPES={round:'Round',oval:'Oval',rect:'Rectangular',square:'Square'};
export const EXHAUST_FINISHES={steel:'Brushed steel',polished:'Polished',dark:'Dark coated'};
export const DRIVER_SIDES={left:'Left',right:'Right'};
export const CABIN_LAYOUTS={bench:'Rear bench','bench-two':'Two-place rear bench',individual:'Separate rear seats','three-row':'Three rows','front-only':'Front seats only','driver-only':'Single seat at the driver side','center-driver':'Center driver / endurance single-seater'};
export const newOutlet=(id='outlet-left',x=-.51,count=1,mirror=false)=>({id,x,y:.022,sideAhead:0,fasciaHeight:0,spacing:.091,count,diameter:.084,shape:'round',protrusion:.026,
 curvature:.21,pitch:0,yaw:0,roll:0,wall:.0035,bevel:.004,recess:.018,finish:'steel',mirror});
export const newStyle=(id='styling-1')=>({id,kind:'ridge',side:'both',start:.24,end:.74,height:.33,width:.029,depth:.009,sharpness:.49,falloff:.17,formula:'0.04*sin(pi*u)'});
const constructionDefaults=()=>({
 symmetry:Object.fromEntries(Object.keys(PAIR_GROUPS).map(k=>[k,'mirrored'])),
 sides:{L:{},R:{}},
 cabin:{cabForwardFace:0,pillarlessHardtop:0,utilityBrushGuard:0,rearHalfDoors:0,cargoPanel:0,periodLowSeat:0,foldingRoofSeam:0,roofStrake:0,frontBench:0,middleBench:0,middleBenchSeats:3,middleJumpSeat:0,insetSideWindow:0,rallyMudflaps:0,gullwingRoofSeams:0,gullwingRoofGlass:0,rearDeckVents:0,roofGlazing:0,roofPaneShortening:0,raisedEngineLid:0,layout:'bench',driverSide:'left',centerInstruments:0,bolster:.53,lumbar:.45,trim:.54,targaRearBulkhead:0,hatchBridge:0,hatchBridgeWidth:.84,hatchQuarterTaper:0,rearHatchRoofSetback:0,rearHeaderShoulderRise:0,rearGlassSillSag:0,clearTailTowerShell:0,functionalTailTowers:0,towerAmberTurns:0,hatchLampFill:0,wagonTallTail:0,wagonTailWidth:.5,highRearDoorHandles:0,noDoorHandles:0,openScreenRatio:0,openRollHoop:0,openCompetitionCage:0,roofLipReach:0,roofLipSpan:.88,roofLipLift:.02,roofLipBrakeWidth:0,contrastMirrorCaps:0,wagonGlassPillar:0,wagonGlassPillarWidth:.030,wagonGlassPillarLean:.018,rearDeckButtresses:0,rearPillarFoot:0,rearRoofShift:0,rearPillarWidth:0,pickupCabFrame:0,utilityCabinSplit:0,hardtopRearSide:0,utilityBumper:0,utilityBumperPlate:0,bubbleCanopy:0,hardtopContrast:0,rearSpareRadius:0,rearSpareOffset:0,rearSpareHeight:1.04,rearSpareCover:0,vanSideTrim:0,utilityRoofRails:0,rallyTubework:0,rearGlassArc:0,rearHatchFold:0,hatchEdgeLamps:0,rearHatchUpright:0,rearBenchFacingAft:0,rearBenchSeats:2,canopyLength:.5,roofShoulderTaper:0,screenShoulderRoll:0,centerPillarLean:0,frontScreenRake:0,sideGlassRise:0,darkWindscreenFrame:0,canopyShoulder:.5,glassBow:.5},
 finish:{paintRoughness:.44,coatRoughness:.12},
 hood:{fenderMirrorReach:0,scoopMatchBonnet:0,stripeOffset:0,lidBoxiness:0,diagonalCoachwork:0,lampLids:'off',sweptNoseLenses:0,sweptLensLength:.53,sweptLensCrown:.018,insetLampMounts:0,activeInsetLamps:0,parkedPopups:0,parkedLampRaise:0,lidWidth:.25,lidLength:.25,lidSpread:.30,lidSetback:.065,lidGap:.004,classicLampBezel:0,bonnetStripes:0,deckStripes:0,contrastBonnet:0,crossCrown:0,noseFairing:0,lampPodRise:0,shoulderRise:0,shoulderWidth:.087,shoulderAt:.65,shoulderSweep:0,scoopWidth:0,scoopOffset:0,scoopHeight:0,scoopCorner:0},
 wing:{darkWing:0,endPlateHeight:0,supportMount:'under',elevation:0,boxWallWidth:.041,boxWallRake:0,camber:.34,sweep:.08,taper:.42,thickness:.097,angle:4,supports:2,spacing:.67,formula:'',elements:1},
 exhaust:[],features:[]
});
export function getSideSettings(g,key,side,common){
 return g.construction?.symmetry?.[key]==='independent'?{...common,...(g.construction.sides?.[side]?.[key]??{})}:common;
}
const safeFormula=(s,key)=>{if(s===undefined)return '';try{compileFormula(s);return s.trim();}catch(e){throw Error(key+': '+e.message);}};
function safeRows(rows,max,defaults,label,schema,parse){
 if(!Array.isArray(rows)||rows.length>max)throw Error('Invalid '+label+' list.');
 const ids=new Set();
 return rows.map((r,i)=>{
  if(!r||typeof r!=='object')throw Error('Invalid '+label);
  const d=defaults(label+'-'+(i+1)),id=String(r.id??d.id).trim();
  if(!/^[A-Za-z0-9_-]{1,32}$/.test(id)||ids.has(id))throw Error('Invalid or duplicate '+label+' id.');
  ids.add(id);d.id=id;
  for(const [k,s] of Object.entries(schema))if(r[k]!==undefined)d[k]=number(r[k],s,label+'.'+k);
  return parse(d,r);
 });
}

export const POSITIONABLE=new Set(['headlights','tails','fogs','scoop','spoiler','mirrors','exhaust']);
export const COMPONENT_FIELDS={bias:F('Mount position bias',-1,1,.025),angle:F('Pitch or rake (°)',-12,12,.5),size:F('Size',.72,1.28,.01),shape:F('Shape',0,1,.01),depth:F('Depth',.72,1.28,.01),...NOSE_FIELDS};
const defaults={coupe:{doors:1,headlights:1,trunk:0,roof:1,wheels:2,spoiler:1,grille:1,scoop:2},fastback:{doors:1,headlights:2,tails:1,trunk:1,roof:2,wheels:1,frontBumper:1,scoop:1,spoiler:1}};
const number=(value,spec,key)=>{if(typeof value!=='number'||!Number.isFinite(value)||value<spec.min-1e-9||value>spec.max+1e-9)throw Error('Out of range: '+key);return value;};
export const TOTAL_LENGTH=F('Overall length (m)',3.47,5.73,.005);
export const PATCH_PANELS=['hood','roof','trunk'];
export const PATCH_RANGE=F('Interior patch height (m)',-.045,.045,.001);
export const DIMENSIONS={whitewallWidth:F('White sidewall width (m; 0 = off)',0,.065,.001),archReserve:F('Outer tire clearance (m)',.004,.024,.001),rearWheelRadiusDelta:F('Rear rolling radius offset (m; 0 = same axle size)',-.035,.047,.0005),rearTrackBias:F('Rear track bias (m)',-.22,.131,.001),diameter:F('Tire diameter (m)',.47,.86,.002),tireWidth:F('Tire width (m)',.12,.33,.002),rimRatio:F('Rim / tire diameter',.50,.83,.005),rearTireWidthOffset:F('Rear tire width difference (m)',-.065,.085,.001),rearRimRatioOffset:F('Rear rim / tire ratio difference',-.12,.12,.001),gap:F('Panel gap (m)',.002,.012,.001)};
const MAT={stripePaint:'#923534',roofPaint:'#dddacf',ductMatte:'#080b0d',paint:'#164bb8',wheel:'#c69a4d',glass:'#698292',rubber:'#171a20',whitewall:'#e4dfca',trim:'#22262b',chrome:'#a3abb5',head:'#d9e7fb',tail:'#b61728',interior:'#292d36',seat:'#363b48',floor:'#303843',opticCover:'#e0efff',indicator:'#f29b38',seamDark:'#141b23',projector:'#7990a0',reflector:'#a2abb1',reflectorFluted:'#b3bac1',rotor:'#64696e',barrel:'#303238',caliper:'#88643a',underbody:'#292c31',heatShield:'#575957',leather:'#323642',cloth:'#424654',stitch:'#686b71',opticRed:'#96202a',opticClear:'#8299a7',opticSilver:'#d3d7db',signalL:'#ef9c3e',signalR:'#ef9c3e',rearSignalL:'#9e1b2c',rearSignalR:'#9e1b2c',runningRed:'#87212b'};
export function createVehicle(family='sedan'){
 if(!Object.hasOwn(FAMILIES,family))throw Error('Unknown body family');
 const f=FAMILIES[family];
 return {kind:'lotg-vehicle-design',schemaVersion:1,generatorVersion:VERSION,name:f.label,family,
 dimensions:{...Object.fromEntries(Object.keys(GLOBAL).map((k,i)=>[k,f.dims[i]])),diameter:family==='fastback'?.635:.634,whitewallWidth:0,tireWidth:family==='fastback'?.235:.225,rimRatio:.681,archReserve:.011,rearWheelRadiusDelta:0,rearTrackBias:0,rearTireWidthOffset:0,rearRimRatioOffset:0},
 components:Object.fromEntries(Object.entries(COMPONENTS).map(([k,c])=>[k,{type:c.types[defaults[family]?.[k]??0],size:1,shape:.5,depth:1,...(k==='frontBumper'?NOSE_DEFAULTS[family]:{}),...(POSITIONABLE.has(k)?{bias:0,angle:0}:{})}])),
 fascia:Object.fromEntries(['front','rear'].map(end=>[end,baseFascia(family,end==='front',NOSE_DEFAULTS[family])])),
 optics:Object.fromEntries(['front','rear'].map(end=>[end,baseOptic(family,end==='front')])),
 construction:constructionDefaults(),seams:defaultSeams(),body:{cabinBeltRake:0,waistStripe:0,pickupCompositeBed:0,pickupBedCover:0,pickupSoftCover:0,pickupSailRise:0,openWheelNoseBoxiness:0,openWheelExhaustSide:0,periodBrakeDrums:0,openWheelShell:0,vintageBlower:0,prototypeFenderRise:0,upperHoodMarkers:0,hoodMarkerRecess:0,raisedLampPods:0,rearWheelSkirt:0,pickupBedDepth:0,pickupBedStep:0,lowerCladding:0,polymerUtilityWings:0,periodTailFin:0,periodGoldSide:0,sideRubStrip:0,sideRubStripHeight:.39,fenderGill:0,fenderGillDepth:.011,fenderGillRake:0,quarterDuct:0,quarterDuctWidth:.36,quarterDuctDepth:.028,sideDuct:0,rearwardSideDuct:0,pairedSideDucts:0,sideDuctCrescent:0,sideDuctDepth:.036,sideDuctWidth:.65,sideDuctSweep:.07,sideDuctHeight:.06,cycleGuardPull:0,vintageFenders:0,sillRelief:0,darkArchLips:0,lowHoodLinerCap:0,cowlDuct:0,cowlDuctSingle:0,cowlDuctAccent:0,cowlDuctWidth:.32,cowlDuctLength:.46,cowlDuctDepth:.020,frontFlareScale:1,rearFlareScale:1,lipScale:1,archFootBlend:.065,doorStamp:0,doorStampFade:.16,doorStampWidth:.066,doorStampFront:.26,doorStampRear:.26,doorStampHeight:.47,doorStampSweep:0,frontArchUpper:.045,rearArchUpper:.045,frontArchFore:.045,rearArchFore:.045,creaseHeight:.31,creaseStrength:.40,archCrown:.52,roofEdge:.47,handleRecess:.49},
 surfaces:{frontFenders:createPanel(f.panel),...Object.fromEntries(PATCH_PANELS.map(key=>[key,{kind:'bicubic-interior-v1',points:[0,0,0,0]}]))}, constraints:{gap:.005,archClearance:.045,partition:'shared-stations-v1'},
 materials:{...MAT,paint:f.color,wheel:f.wheel}, attachments:{schema:'axles-and-optics-v1'}};
}
export function normalizeVehicle(x){
 if(!x||x.kind!=='lotg-vehicle-design'||x.schemaVersion!==1||![1,2,3,4,VERSION].includes(x.generatorVersion))throw Error('Unsupported vehicle design version');
 const g=createVehicle(x.family);
 g.name=String(x.name??g.name).trim().slice(0,80)||g.name;
 for(const [k,v] of Object.entries(x.dimensions??{})){const f=GLOBAL[k]??DIMENSIONS[k];if(!f||k==='gap')throw Error('Unknown dimension '+k);g.dimensions[k]=number(v,f,k);}
 for(const [k,v] of Object.entries(x.components??{})){
  if(!Object.hasOwn(COMPONENTS,k)||!v||typeof v!=='object')throw Error('Unknown component '+k);
  if(v.type!==undefined){if(!COMPONENTS[k].types.includes(v.type))throw Error('Unknown '+k+' type');g.components[k].type=v.type;}
  if(k==='frontBumper'&&v.profile!==undefined){
   if(!Object.hasOwn(NOSE_PROFILES,v.profile))throw Error('Unknown front nose profile');
   g.components[k].profile=v.profile;
  }
  for(const s of Object.keys(g.components[k]).filter(f=>f!=='type'&&f!=='profile'))if(v[s]!==undefined)g.components[k][s]=number(v[s],COMPONENT_FIELDS[s],k+'.'+s);
 }
 for(const end of ['front','rear']){
  const front=end==='front',b=g.components.frontBumper,f=g.fascia[end],o=g.optics[end],raw=x.fascia?.[end],opt=x.optics?.[end];
  if(!raw&&front){for(const k of ['profile','sweep','rollover','drop'])f[k]=b[k];}
  if(x.generatorVersion===1&&!opt){
   const old=g.components[front?'headlights':'tails'];
   o.housing=({round:'circle',rectangular:'rectangle',strip:'wrap',stacked:'trapezoid',swept:'swept'})[old.type]??o.housing;
   o.width=math.clamp(.5+(old.size-1));o.height=math.clamp(.5+(old.depth-1));o.angle=old.angle/12;
   o.position=math.clamp(.5-old.bias*.2);
  }
  if(raw){
   if(raw.profile!==undefined)f.profile=enumValue(raw.profile,FASCIA_PROFILES,end+' profile');
   if(raw.intakes!==undefined)f.intakes=enumValue(raw.intakes,INTAKE_TYPES,end+' intakes');
   for(const shape of ['grilleShape','intakeShape'])if(raw[shape]!==undefined)f[shape]=enumValue(raw[shape],OPTIC_HOUSINGS,end+' '+shape);
   for(const [k,spec] of Object.entries(FASCIA_FIELDS))if(raw[k]!==undefined)f[k]=number(raw[k],spec,end+'.'+k);
   for(const [k,spec] of Object.entries(STOCK_FASCIA_OPTIONS[end]))if(raw[k]!==undefined)f[k]=number(raw[k],spec,end+'.'+k);
   for(const k of ['plan','vertical','transverse'])if(raw.curves?.[k]!==undefined)f.curves[k]=cleanList(raw.curves[k],4,end+'.'+k);
  }
  if(opt){
   if(opt.housing!==undefined)o.housing=enumValue(opt.housing,OPTIC_HOUSINGS,end+' housing');
   if(opt.layout!==undefined)o.layout=enumValue(opt.layout,OPTIC_LAYOUTS,end+' optical layout');
   for(const [k,spec] of Object.entries(OPTIC_FIELDS))if(opt[k]!==undefined)o[k]=number(opt[k],spec,end+'.'+k);
   if(opt.outline!==undefined)o.outline=cleanList(opt.outline,8,end+' housing outline');
   if(opt.formula!==undefined)o.formula=safeFormula(opt.formula,end+' lens formula');
   if(opt.modules!==undefined)o.modules=number(opt.modules,{min:0,max:8},end+' optical modules');
   if(opt.spacing!==undefined)o.spacing=number(opt.spacing,{min:0,max:1},end+' optical spacing');
  }
  if(front)for(const k of ['profile','sweep','rollover','drop'])b[k]=k==='profile'&&f[k]==='aero'?'round':f[k];
 }
 for(const [k,v] of Object.entries(x.materials??{})){
  if(!Object.hasOwn(MAT,k)||typeof v!=='string'||!/^#[a-f\d]{6}$/i.test(v))throw Error('Invalid material '+k);
  g.materials[k]=v.toLowerCase();
 }
 if(x.surfaces?.frontFenders)g.surfaces.frontFenders=normalizePanel(x.surfaces.frontFenders);
 for(const key of PATCH_PANELS){
  const p=x.surfaces?.[key];if(p===undefined)continue;
  if(p.kind!=='bicubic-interior-v1'||!Array.isArray(p.points)||p.points.length!==4)throw Error('Invalid surface patch '+key);
  g.surfaces[key]={kind:p.kind,points:p.points.map(v=>number(v,PATCH_RANGE,key))};
 }
 if(x.constraints?.gap!==undefined)g.constraints.gap=number(x.constraints.gap,DIMENSIONS.gap,'gap');
 for(const key of Object.keys(SEAM_KEYS)){
  const row=x.seams?.[key];
  if(!row&&x.constraints?.gap!==undefined&&key!=='roofSeam')g.seams[key].gap=g.constraints.gap;
  if(row)for(const [k,spec] of Object.entries(SEAM_FIELDS))if(row[k]!==undefined)g.seams[key][k]=number(row[k],spec,key+'.'+k);
 }
 for(const [k,spec] of Object.entries(BODY_FIELDS))if(x.body?.[k]!==undefined)g.body[k]=number(x.body[k],spec,k);
 const cc=x.construction??{},k=g.construction;
 for(const key of Object.keys(PAIR_GROUPS)){
  if(cc.symmetry?.[key]!==undefined)k.symmetry[key]=enumValue(cc.symmetry[key],PAIR_MODES,key+' symmetry');
  for(const side of ['L','R']){
   const source=cc.sides?.[side]?.[key];if(!source)continue;
   const cleaned={};
   if(['headlights','taillights'].includes(key)){
    for(const [p,f] of Object.entries(OPTIC_FIELDS))if(source[p]!==undefined)cleaned[p]=number(source[p],f,key+'.'+p);
    for(const [p,choices] of [['housing',OPTIC_HOUSINGS],['layout',OPTIC_LAYOUTS]])if(source[p]!==undefined)cleaned[p]=enumValue(source[p],choices,key+'.'+p);
    if(source.outline!==undefined)cleaned.outline=cleanList(source.outline,8,key+' outline');
    if(source.formula!==undefined)cleaned.formula=safeFormula(source.formula,key+' formula');
    for(const [p,max] of [['modules',8],['spacing',1]])if(source[p]!==undefined)cleaned[p]=number(source[p],{min:0,max},key+'.'+p);
   }else {
    for(const p of ['size','shape','depth','angle','bias'])if(source[p]!==undefined)cleaned[p]=number(source[p],COMPONENT_FIELDS[p],key+'.'+p);
    if(source.type!==undefined&&['mirrors','fogs','doors','wheels','rockers'].includes(key)){
     if(!COMPONENTS[key].types.includes(source.type))throw Error('Unknown '+key+' type');
     cleaned.type=source.type;
    }
   }
   k.sides[side][key]=cleaned;
  }
 }
 if(cc.cabin?.driverSide!==undefined)k.cabin.driverSide=enumValue(cc.cabin.driverSide,DRIVER_SIDES,'driver side');
 if(cc.cabin?.layout!==undefined)k.cabin.layout=enumValue(cc.cabin.layout,CABIN_LAYOUTS,'seating layout');
 for(const [p,s] of Object.entries(BODY_EDITOR_FIELDS))if(cc.cabin?.[p]!==undefined)k.cabin[p]=number(cc.cabin[p],s,p);
 if(!Number.isInteger(k.cabin.rearBenchSeats))throw Error("Third-row bench positions must be 2 or 3.");
 for(const [p,s] of Object.entries(FINISH_FIELDS))if(cc.finish?.[p]!==undefined)k.finish[p]=number(cc.finish[p],s,p);
 if(cc.hood?.lampLids!==undefined)k.hood.lampLids=enumValue(cc.hood.lampLids,HOOD_LIDS,'Hood light covers');
 for(const [p,s] of Object.entries(HOOD_LID_FIELDS))if(cc.hood?.[p]!==undefined)k.hood[p]=number(cc.hood[p],s,p);
 for(const [p,s] of Object.entries(HOOD_CONSTRUCTION_FIELDS))if(cc.hood?.[p]!==undefined)k.hood[p]=number(cc.hood[p],s,p);
 for(const [p,s] of Object.entries(WING_FIELDS))if(cc.wing?.[p]!==undefined)k.wing[p]=number(cc.wing[p],s,p);
 if(cc.wing?.supportMount!==undefined)k.wing.supportMount=enumValue(cc.wing.supportMount,WING_MOUNTS,'Wing support mount');
 if(cc.wing?.formula!==undefined)k.wing.formula=safeFormula(cc.wing.formula,'Airfoil');
 if(cc.exhaust!==undefined)k.exhaust=safeRows(cc.exhaust,8,newOutlet,'outlet',EXHAUST_FIELDS,(d,r)=>({...d,count:Math.round(d.count),mirror:r.mirror===true,shape:enumValue(r.shape??d.shape,EXHAUST_SHAPES,'tip profile'),finish:enumValue(r.finish??d.finish,EXHAUST_FINISHES,'tip finish')}));
 if(cc.features!==undefined)k.features=safeRows(cc.features,12,newStyle,'style',STYLE_FIELDS,(d,r)=>{
  if(d.end-d.start<.06)throw Error('Styling feature ends must be separated by at least 0.06.');
  return {...d,side:enumValue(r.side??d.side,{L:'left',R:'right',both:'both'},'feature side'),
   kind:enumValue(r.kind??d.kind,STYLE_KINDS,'feature type'),formula:safeFormula(r.formula??d.formula,'Styling profile')};
 });
 return g;
}
export function evaluateInteriorPatch(points,u,v){
 const a=3*u*(1-u)*(1-u),b=3*u*u*(1-u),c=3*v*(1-v)*(1-v),d=3*v*v*(1-v);
 return a*c*points[0]+a*d*points[1]+b*c*points[2]+b*d*points[3];
}
export const serializeVehicle=g=>JSON.stringify(normalizeVehicle(g),null,2)+'\n';
export const loadVehicle=s=>normalizeVehicle(JSON.parse(s));
export function updateDesign(x,domain,key,value,property){
 const g=normalizeVehicle(x);
 if(domain==='family')return createVehicle(value);
 if(domain==='name')g.name=value;
 else if(domain==='components'&&Object.hasOwn(COMPONENTS,key)&&Object.hasOwn(g.components[key],property)){
  g.components[key][property]=value;
  if(key==='frontBumper'&&['profile','sweep','rollover','drop'].includes(property))g.fascia.front[property]=value;
  if(['headlights','tails'].includes(key)){
   const o=g.optics[key==='headlights'?'front':'rear'];
   if(property==='type')o.housing=({round:'circle',rectangular:'rectangle',strip:'wrap',stacked:'trapezoid',swept:'swept'})[value];
   if(property==='size')o.width=math.clamp(.5+(value-1));if(property==='depth')o.height=math.clamp(.5+(value-1));
   if(property==='shape')o.corner=value;if(property==='angle')o.angle=value/12;if(property==='bias')o.position=math.clamp(.5-value*.2);
  }
 }
 else if(['fascia','optics'].includes(domain)&&['front','rear'].includes(key)&&Object.hasOwn(g[domain][key],property)){
  g[domain][key][property]=value;
  if(domain==='fascia'&&key==='front'&&['profile','sweep','rollover','drop'].includes(property))g.components.frontBumper[property]=property==='profile'&&value==='aero'?'round':value;
 }
 else if(domain==='styleFeature'&&g.construction.features.some(f=>f.id===key)){
  const row=g.construction.features.find(f=>f.id===key);
  if(!Object.hasOwn(row,property)||property==='id')throw Error('Unknown styling property');
  row[property]=value;
 }
 else if(domain==='sideOptic'){
  const [side,end]=key.split(':');
  if(!['L','R'].includes(side)||!['front','rear'].includes(end)||!Object.hasOwn(g.optics[end],property))throw Error('Unknown lamp property');
  const group=end==='front'?'headlights':'taillights';
  g.construction.sides[side][group]={...g.construction.sides[side][group],[property]:value};
 }
 else if(domain==='construction'&&Object.hasOwn(g.construction,key))g.construction[key]=value;
 else if(domain==='seams'&&Object.hasOwn(SEAM_KEYS,key)&&Object.hasOwn(SEAM_FIELDS,property))g.seams[key][property]=value;
 else if(domain==='body'&&Object.hasOwn(BODY_FIELDS,key))g.body[key]=value;
 else if(domain==='surfaces'&&Object.hasOwn(g.surfaces,key))g.surfaces[key]=value;
 else if(domain==='dimensions'&&key==='length'){
  const v=number(value,TOTAL_LENGTH,key),d=g.dimensions,sum=v-d.wheelbase;
  const lo=Math.max(GLOBAL.front.min,sum-GLOBAL.rear.max),hi=Math.min(GLOBAL.front.max,sum-GLOBAL.rear.min);
  if(lo>hi)throw Error('Overall length is outside the available overhangs at this wheelbase.');
  d.front=Math.max(lo,Math.min(hi,sum*d.front/(d.front+d.rear)));d.rear=sum-d.front;
 }
 else if(['dimensions','materials','constraints'].includes(domain)&&Object.hasOwn(g[domain],key)){
  if(domain==='constraints'&&key==='gap'){
   const old=g.constraints.gap;
   for(const [seam,s] of Object.entries(g.seams))if(seam!=='roofSeam'&&(s.gap===old||s.gap===.0045))s.gap=value;
  }
  g[domain][key]=value;
 }
 else throw Error('Unknown design property');
 return normalizeVehicle(g);
}
export function createDesignSession(initial=createVehicle()){
 let genome=normalizeVehicle(initial),undo=[],redo=[];
 const get=()=>structuredClone(genome);
 return {get,canUndo:()=>undo.length>0,canRedo:()=>redo.length>0,
 replace(next,{record=true}={}){next=normalizeVehicle(next);if(JSON.stringify(next)===JSON.stringify(genome))return get();
  if(record){undo.push(genome);if(undo.length>80)undo.shift();redo=[];}genome=next;return get();},
 edit(domain,key,value,property,opts){return this.replace(updateDesign(genome,domain,key,value,property),opts);},
 undo(){if(undo.length){redo.push(genome);genome=undo.pop();}return get();},redo(){if(redo.length){undo.push(genome);genome=redo.pop();}return get();},
 load(text){return this.replace(loadVehicle(text));},save(){return serializeVehicle(genome);},
 duplicate(){return this.replace({...genome,name:genome.name.slice(0,72)+' Copy'});},reset(){return this.replace(createVehicle(genome.family));}
 };
}
export const math={mix:(a,b,t)=>a+(b-a)*t, clamp:(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),buildFender};
