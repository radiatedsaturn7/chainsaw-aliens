// Shared by 3D meshes, handheld FX and the targeting predictor.
export function shotRadiusAtDepth(shot,z=shot.z||1){return shot.kind==='ripple'?Math.min(2.4,.3+z*.026):(shot.radius||0);}
export function shotAppearance(shot){
 if(shot.enemy)return {shape:'bolt',length:.7,width:.18,color:0xff526f,glow:'#ff668166',core:'#ffb1a7',pixels:1.5};
 if(shot.kind==='beam')return {shape:'lance',length:22,width:.23,color:0xffb52e,glow:'#ff8a1688',core:'#fff7d2',pixels:2.3};
 if(shot.kind==='double')return {shape:'diamond',length:2.8,width:.32,color:0xff9c28,glow:'#ff791e88',core:'#ffe9a2',pixels:2.2};
 if(shot.kind==='ripple')return {shape:'ring',length:.3,width:shotRadiusAtDepth(shot),color:0xffaa36,glow:'#ff7c2888',core:'#ffe0a0',pixels:1.6};
 if(shot.kind==='energy')return {shape:'orb',length:2,width:.65,color:0x66bfff,glow:'#398aff88',core:'#ddfaff',pixels:2.8};
 if(shot.kind==='cyclone')return {shape:'helix',length:4,width:.22,color:0xe58aff,glow:'#ba4aff88',core:'#ffe1ff',pixels:2};
 if(shot.kind==='missile')return {shape:'rocket',length:1.1,width:.16,color:0xe0e7ed,glow:'#ff942d99',core:'#fff2ba',pixels:1.5};
 return {shape:'bead',length:1.4,width:.23,color:0xff8b24,glow:'#ff721c88',core:'#ffd17b',pixels:2};
}
