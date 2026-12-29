// Concealed articulated frame follows the same joint pivots as the mannequin
// shell. Revealing the exterior must leave a complete, readable inner body.
export function sculptDisplayFrame({rod:R,housing:H}){
 const h=1.64;
 R([0,.77,0],[0,1.56,0],.055,'steel','body','joints');
 H([0,.87,0],.25,.14,.14,'body','joints','steel');
 R([-.2,1.42,0],[.2,1.42,0],.045,'steel','body','joints');
 for(const y of [1.05,1.18,1.31])H([0,y,0],.26,.045,.14,'body','joints','steel');
 R([0,1.53,0],[0,1.70,.04],.035,'steel','body','joints');
 H([0,1.75,.02],.13,.20,.12,'head','joints','steel');
 for(const s of [-1,1]){
  const side=s<0?'L':'R';
  R([s*.11,h-.85,0],[s*.13,(h-.85)*.5,.02],.035,'steel','leg'+side,'joints');
  R([s*.13,(h-.85)*.5,.02],[s*.13,.08,.06],.029,'steel','leg'+side+'Tip','joints');
  H([s*.13,.06,.12],.08,.06,.22,'leg'+side+'Foot','joints','steel');
  R([s*.21,h-.15,0],[s*.28,h-.5,.08],.026,'steel','arm'+side,'joints');
  R([s*.28,h-.5,.08],[s*.17,h-.55,.1],.022,'steel','arm'+side+'Tip','joints');
 }
}
