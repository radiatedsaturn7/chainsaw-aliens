// Stateless UI-only MCP endpoint. No credentials, persistence or external side effects.
const URI='ui://rtg-companion/v1.html';
const tool={name:'render_companion',description:'Show the RTG Companion character and choose a gesture and optional visible dialogue.',inputSchema:{type:'object',properties:{gesture:{type:'string',enum:['idle','walk','wave','tpose']},dialogue:{type:'string',maxLength:2000}},additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false},_meta:{ui:{resourceUri:URI}}};
function html(base){return '<!doctype html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RTG Companion</title><style>body{margin:0;background:#20252d;color:#eee;font:15px system-ui}main{padding:12px}#stage{height:360px;overflow:hidden}nav,form{display:flex;gap:8px;margin:10px 0}input{flex:1;min-width:0}button,input,select{font:inherit;padding:8px}canvas{display:block}</style><main><h2>RTG Companion</h2><div id="stage"></div><p id="status" role="status">Loading…</p><p id="dialogue"></p><nav><select id="motion" aria-label="Gesture"></select><button id="expand">Fullscreen</button></nav><form id="chat"><input id="message" aria-label="Message" maxlength="2000" required><button>Send</button></form></main><script type="importmap">'+JSON.stringify({imports:{three:base+'/src/ui/characterStudio/vendor/three.module.js'}})+'</script><script type="module" src="'+base+'/apps/companion/companion.js"></script></html>';}
export function dispatch(m,base){
  const ok=result=>({jsonrpc:'2.0',id:m.id,result});
  const error=(code,message)=>({jsonrpc:'2.0',id:m.id??null,error:{code,message}});
  if(m.jsonrpc!=='2.0'||typeof m.method!=='string')return error(-32600,'Invalid request');
  if(m.id===undefined)return null;
  switch(m.method){
    case 'initialize':return ok({protocolVersion:['2025-03-26','2025-06-18','2025-11-25'].includes(m.params?.protocolVersion)?m.params.protocolVersion:'2025-11-25',capabilities:{tools:{},resources:{}},serverInfo:{name:'rtg-companion',version:'0.1.0'}});
    case 'ping':return ok({});
    case 'tools/list':return ok({tools:[tool]});
    case 'resources/list':return ok({resources:[{uri:URI,name:'RTG Companion',mimeType:'text/html;profile=mcp-app'}]});
    case 'resources/templates/list':return ok({resourceTemplates:[]});
    case 'resources/read':{
      if(m.params?.uri!==URI)return error(-32602,'Unknown resource');
      const origin=new URL(base).origin;
      return ok({contents:[{uri:URI,mimeType:'text/html;profile=mcp-app',text:html(base),_meta:{ui:{csp:{resourceDomains:[origin],connectDomains:[origin]}}}}]});
    }
    case 'tools/call':{
      if(m.params?.name!==tool.name)return error(-32602,'Unknown tool');
      const a=m.params.arguments??{}, gesture=a.gesture??'idle', dialogue=a.dialogue??'';
      if(!tool.inputSchema.properties.gesture.enum.includes(gesture)||typeof dialogue!=='string'||dialogue.length>2000)return error(-32602,'Invalid companion arguments');
      return ok({content:[{type:'text',text:'Companion view requested: '+gesture}],structuredContent:{gesture,dialogue}});
    }
    default:return error(-32601,'Method not found');
  }
}
export default {async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname==='/healthz' && req.method==='GET')return Response.json({status:'ok',service:'rtg-companion',version:'0.1.0'});
  if(url.pathname!=='/mcp')return new Response('RTG Companion MCP prototype. POST /mcp',{status:404});
  if(req.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}});
  let base;try{const u=new URL(env.ASSET_BASE);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error();base=u.href.replace(/\/$/,'');}catch{return new Response('Configure HTTPS ASSET_BASE',{status:503});}
  try{const m=await req.json();if(!m||Array.isArray(m)||typeof m!=='object')return Response.json({jsonrpc:'2.0',id:null,error:{code:-32600,message:'Invalid request'}},{status:400});const result=dispatch(m,base);return result?Response.json(result):new Response(null,{status:202});}
  catch{return Response.json({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}},{status:400});}
}};
