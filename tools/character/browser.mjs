export async function connect(){
 const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
 return chromium.connectOverCDP(process.env.CDP_URL||'http://127.0.0.1:9227');
}
export const baseURL=process.env.CHARACTER_URL||'http://127.0.0.1:8090';
