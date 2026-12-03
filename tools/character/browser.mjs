export async function connect(){
 const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
 return chromium.connectOverCDP(process.env.CDP_URL||'http://127.0.0.1:9227',{timeout:120000});
}
export const baseURL=process.env.CHARACTER_URL||'http://127.0.0.1:8090';

export async function activeDesigner(browser){
 let chosen=null;
 for(const p of browser.contexts().flatMap(c=>c.pages())){
  if(!p.url().includes('designer.html'))continue;
  await p.bringToFront();
  const state=await p.evaluate(()=>{try{return window.designer?.ready?{time:performance.timeOrigin,valid:!!designer.snapshot().name}:null;}catch{return null;}}).catch(()=>null);
  if(state?.valid&&(!chosen||state.time>chosen.time))chosen={page:p,time:state.time};
 }
 if(!chosen)throw Error('No ready designer with a valid preset');await chosen.page.bringToFront();return chosen.page;
}
