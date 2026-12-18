// Generated creature clips often contain hundreds of identical keys for
// planted parts. Keep both ends of every constant interval so interpolation,
// attack boundaries and subsequent edits retain exactly the same pose.
const same=(a,b)=>['position','rotation','scale'].every(field=>{
 const x=a[field],y=b[field];return x===y||Array.isArray(x)&&Array.isArray(y)&&x.length===y.length&&x.every((value,i)=>value===y[i]);
});
export function compactCreatureAnimationTracks(model){
 let before=0,after=0;
 for(const clip of model.animations)for(const [joint,keys]of Object.entries(clip.tracks)){
  before+=keys.length;
  const packed=keys.filter((key,i)=>i===0||i===keys.length-1||!same(keys[i-1],key)||!same(key,keys[i+1]));
  clip.tracks[joint]=packed;after+=packed.length;
 }
 return {before,after};
}
