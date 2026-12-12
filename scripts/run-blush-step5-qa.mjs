// Own server lifecycle across a single reproducible run. No DB or deployment.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'),'dev','-H','127.0.0.1','-p','3006'], {stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_BUILD_DIR:'.next-auto-flex-audit'}});
let launched = false;
const forward = data => {
  process.stdout.write(data);
  if (!launched && /Ready in/.test(data.toString())) {
    launched = true;
    // Current combined-form suite supersedes the historical separate-form test.
    const audit = spawn(process.execPath,['verify-blush-execution.mjs'],{cwd:'vidioflex/tools',stdio:'inherit',env:{...process.env,AUDIT_BASE_URL:'http://127.0.0.1:3006'}});
    audit.on('exit',code=>{server.kill();process.exitCode=code??1;});
  }
};
server.stdout.on('data',forward);server.stderr.on('data',forward);
server.on('exit',code=>{if(!launched)process.exitCode=code||1;});
