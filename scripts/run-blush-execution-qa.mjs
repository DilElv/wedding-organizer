// One process owns a lightweight actual-renderer preview and sequential QA.
// No heavy Next dev/build alongside Playwright on the low-memory host.
import { spawn } from 'node:child_process';
const {server}=await import('./serve-blush-reference.mjs');
const run=file=>new Promise(resolve=>{
  const child=spawn(process.execPath,[file],{cwd:'vidioflex/tools',stdio:'inherit',env:{...process.env,AUDIT_BASE_URL:'http://127.0.0.1:3011',BLUSH_QA_RESUME:process.env.BLUSH_QA_RESUME||'0'}});
  child.on('exit',code=>resolve(code??1));
});
try{
  const functional=process.env.BLUSH_A11Y_ONLY==='1'?0:await run('verify-blush-execution.mjs');
  if(functional)process.exitCode=functional;
  const accessibility=await run('check-blush-accessibility.mjs');
  if(accessibility)process.exitCode=accessibility;
  const previewApi=await new Promise(resolve=>{
    const child=spawn(process.execPath,['scripts/verify-blush-preview-api.mjs'],{cwd:process.cwd(),stdio:'inherit',env:{...process.env,AUDIT_BASE_URL:'http://127.0.0.1:3011'}});
    child.on('exit',code=>resolve(code??1));
  });
  if(previewApi)process.exitCode=previewApi;
}finally{server.close();}
