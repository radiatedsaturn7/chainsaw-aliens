// Direct CDP helper for deterministic/offline capture on the Termux browser.
export async function dialoguePage(targetId=process.env.DIALOGUE_TARGET){
 const targets=await(await fetch((process.env.CDP_URL||'http://127.0.0.1:9227')+'/json/list')).json();
 const target=targetId?targets.find(p=>p.id===targetId):targets.find(p=>p.url.includes('designer.html'));
 if(!target)throw Error('Open the character designer first');
 const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(!p)return;pending.delete(m.id);if(m.error)p.reject(Error(m.error.message));else p.resolve(m.result);};
 const call=(method,params)=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 return {call,close:()=>ws.close(),evaluate:async(fn,arg)=>{const r=await call('Runtime.evaluate',{expression:'('+fn.toString()+')('+JSON.stringify(arg??null)+')',awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result?.value;}};
}
