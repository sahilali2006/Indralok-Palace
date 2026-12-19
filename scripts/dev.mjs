import {spawn} from 'node:child_process';
const args=process.argv.slice(2).map(a=>a==='--host'?'--hostname':a).filter(a=>a!=='--strictPort');
const proc=spawn(process.execPath,['node_modules/next/dist/bin/next','dev',...args],{stdio:'inherit'});
proc.on('exit',code=>process.exit(code??0));for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>proc.kill(sig));
