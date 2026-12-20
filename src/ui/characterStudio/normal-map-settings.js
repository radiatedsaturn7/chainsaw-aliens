export function applyNormalSettings(material,settings={}){
 if(Number.isFinite(settings.normalStrength)&&material.normalScale)material.normalScale.setScalar(settings.normalStrength);
 if(typeof settings.normalFlipY==='boolean'&&material.normalScale)material.normalScale.y=Math.abs(material.normalScale.y)*(settings.normalFlipY?-1:1);
}
export function validateNormalSettings(settings={}){
 if(settings.normalStrength!==undefined&&(!Number.isFinite(settings.normalStrength)||settings.normalStrength<0||settings.normalStrength>2))throw Error('Normal strength must be 0–2.');
 if(settings.normalFlipY!==undefined&&typeof settings.normalFlipY!=='boolean')throw Error('Normal green-channel flip must be boolean.');
}
