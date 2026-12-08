// Show startup failures before the designer has installed its task/error handler.
import('./designer.js').catch(error=>{
 console.error('Character designer startup failed',error);
 const status=document.getElementById('status');
 if(status)status.textContent='Character editor could not start: '+error.message+'. Check the local server connection and reload.';
});
