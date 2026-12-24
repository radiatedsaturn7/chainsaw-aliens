// Assimilated vocal tissue stretched between the amplifier and microphone
// crown. Authored ring relief makes longitudinal folds part of the surface.
export function sculptBroadcasterVocalSystem({sweep,section:S,rod:R,hose,housing:H,joint,detail}){
 const tag='amplifier',bone='body';
 joint('vocalFold',[0,1.43,.22],bone);
 const weights=y=>{const w=Math.sin(Math.PI*Math.max(0,Math.min(1,(y-.99)/.83)))**2;return [[bone,1-w],['vocalFold',w]].filter(([,v])=>v>1e-8);};
 const rings=[
  [.99,.115,.07,.31],[1.08,.14,.075,.30],[1.19,.095,.06,.28],
  [1.32,.065,.052,.25],[1.43,.082,.065,.22],[1.52,.06,.055,.20],
  [1.65,.052,.047,.17],[1.76,.085,.055,.14],[1.82,.11,.06,.13]
 ];
 const deform=([x,y,z])=>{
  const front=Math.max(0,Math.min(1,(z-.15)/.1));
  const fold=Math.cos(x*175+y*2)*.006+Math.cos(x*83-y*4)*.004;
  return [x,y,z+front*fold];
 };
 sweep('skin',rings.map(([y,w,d,z])=>({...S([0,y,z],[w,d],.9),deform,weights:weights(y)})),bone,tag,detail*2);
 // Uneven tissue straps emerge from the main throat and terminate at ports.
 for(const s of [-1,1]){
  sweep('skin',[[s*.12,1.04,.30],[s*.15,1.15,.29],[s*.10,1.32,.24],[s*.065,1.49,.20]].map((p,i)=>({...S(p,[[.03,.025],[.025,.022],[.017,.02],[.009,.012]][i]),weights:weights(p[1])})),bone,tag,detail);
  R([s*.15,1.02,.25],[s*.15,1.02,.34],.038,'steel',bone,tag);
  // Routed rear service bundles leave the front throat unobstructed.
  hose([[s*.13,1.79,.08],[s*.23,1.5,-.08],[s*.24,1.08,-.25],[s*.15,.72,-.3]],bone,tag,.019);
 }
 H([0,1.86,.12],.26,.12,.18,bone,tag,'steel');
 // Slotted microphone crown and amplifier cooling ribs.
 for(let i=0;i<7;i++){
  const x=(i-3)*.031;
  R([x,1.83,.218],[x,1.9,.218],.006,'rubber',bone,tag);
  R([x*2,.38,.286],[x*2,.78,.286],.009,'steel',bone,tag);
 }
 hose([[.21,1.77,-.04],[.40,1.34,-.10],[.48,.96,.02],[.45,.73,.14]],bone,tag,.018);
 // Hanging microphone with a tapered capsule and separate grille bands.
 sweep('steel',[[.73,.025],[.70,.039],[.62,.039],[.60,.023]].map(([y,r])=>S([.45,y,.14],[r,r])),bone,tag,detail+4);
 for(const y of [.63,.65,.67,.69])sweep('rubber',[S([.45,y,.14],[.04,.04]),S([.45,y+.008,.14],[.04,.04])],bone,tag,detail+4);
}
