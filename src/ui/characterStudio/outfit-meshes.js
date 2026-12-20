// Named wardrobe geometry is exclusive; face, eyes and hair remain shared.
const outfits={Classic:['classic'],Casual:['casual','casual2','casual3','casual4'],Winter:['winter'],Soccer:['soccer'],Julia:['julia'],Gaby:['gaby'],Reporter:['reporter'],Shearling:['winter2'],Cowgirl:['cowgirl'],Nevan:['nevan'],Cheer:['cheer'],Reporter2:['reporter2'],Hitomi:['hitomi'],Summer:['summer'],Kasumi:['kasumi'],Yoga:['yoga'],Nightgown:['nightgown'],Night2:['night2'],Night3:['night3'],Floral:['floral']};
export function outfitIncludesMesh(name,outfit){
 const prefix=name.split('_',1)[0];
 return !outfits[prefix]||outfits[prefix].includes(outfit);
}
