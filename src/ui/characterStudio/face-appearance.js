// The dedicated atlas can override body skin settings. Editor controls must
// display and modify the same values that the face material compiler samples.
export function resolveFaceAppearance(definition,defaults={}) {
 return {...defaults,...definition.appearance,...definition.faceAtlas?.appearance};
}
export function setFaceAppearance(definition,key,value) {
 const target=definition.faceAtlas
  ?(definition.faceAtlas.appearance??={})
  :(definition.appearance??={});
 target[key]=value;
}
