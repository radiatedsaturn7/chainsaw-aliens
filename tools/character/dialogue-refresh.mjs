import {dialoguePage} from './dialogue-cdp.mjs';
const page=await dialoguePage();
console.log(await page.evaluate(async()=>{
 const {dialogueAnimations}=await import('/src/ui/characterStudio/dialogue-animation.js');
 const library=await(await fetch('/src/ui/characterStudio/animations/dialogue-library.json',{cache:'no-store'})).json();
 dialogueAnimations.splice(0,dialogueAnimations.length,...library.clips);
 return dialogueAnimations.map(c=>c.name);
}));page.close();
