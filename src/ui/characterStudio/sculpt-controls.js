// Custom-only edits keep slider values. Imported slider-backed fields replace
// their corresponding values, rather than being evaluated again as custom fields.
export function separateSculptControls(controls,fields,previous={}) {
 const custom=[],imported={};
 for(const control of controls||[]) {
  if(control.controlId&&fields[control.controlId]) {
   imported[control.controlId]=(imported[control.controlId]||0)+control.magnitude*1000;
  } else custom.push(control);
 }
 return {custom,values:{...previous,...imported}};
}
