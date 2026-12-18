export function sculptDemolisherCore({sweep,section:S,detail,joint}){
 const front=(material,rings,bone='chassis',segments=detail<=6?detail:detail*2)=>sweep(material,rings.map(s=>({...s,tangent:[0,0,1]})),bone,'core',segments);
 // Continuous cast counterweight, rounded shoulders and a recessed front bay.
 front('paint',[[ -.50,.001,.001],[-.49,.55,.23],[-.37,.71,.29],[.20,.71,.29],[.30,.63,.25],[.30,.001,.001]].map(([z,w,h])=>S([0,2.55,z],[w,h],.3)));
 front('steel',[[.30,.34,.235],[.36,.34,.235],[.46,.31,.215],[.46,.265,.17],[.32,.265,.17]].map(([z,w,h])=>S([0,2.55,z],[w,h],.3)));
 front('rubber',[S([0,2.55,.313],[.001,.001],.3),S([0,2.55,.317],[.265,.17],.3),S([0,2.55,.320],[.001,.001],.3)]);
 // Protected power cartridge and conductor ribs sit behind the opening shields.
 front('optic',[[.325,.001,.001],[.330,.115,.125],[.390,.10,.11],[.405,.001,.001]].map(([z,w,h])=>S([0,2.55,z],[w,h],.4)));
 if(detail>6)for(const x of [-.18,.18])front('steel',[S([x,2.55,.325],[.001,.001],.3),S([x,2.55,.34],[.025,.135],.3),S([x,2.55,.41],[.022,.115],.3),S([x,2.55,.414],[.001,.001],.3)],'chassis',8);
 for(const [side,sign]of [['L',-1],['R',1]]){
  const name='coreDoor'+side;joint(name,[sign*.32,2.55,.475],'chassis');
  front('paint',[S([sign*.16,2.55,.47],[.001,.001],.3),S([sign*.16,2.55,.474],[.165,.225],.3),S([sign*.16,2.55,.51],[.15,.21],.3),S([sign*.16,2.55,.515],[.001,.001],.3)],name,detail);
 }
}
