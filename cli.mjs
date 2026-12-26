#!/usr/bin/env node
import {providers,run,format,safeText} from './core.mjs';
import {parseArgs} from 'node:util';
async function input(){
 const chunks=[];let bytes=0;
 for await(const c of process.stdin){bytes+=c.length;if(bytes>48000)throw Error('Input too large');chunks.push(c)}
 return Buffer.concat(chunks).toString('utf8');
}
async function transport(req){
 let response;try{
  response=await fetch(req.url,{method:'POST',headers:req.headers,body:JSON.stringify(req.body),redirect:'error',signal:AbortSignal.timeout(30000)});
 }catch{throw Error('Provider connection failed or timed out; no retry')}
 if(!response.ok){
  try{await response.body?.cancel()}catch{}
  throw Error(response.status===429?'Rate limited; wait before trying again (no automatic retry)':'Provider HTTP '+response.status);
 }
 const chunks=[];let size=0;
 try{
  for await(const c of response.body){size+=c.length;if(size>262144)throw Error('Response too large');chunks.push(c)}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
 }catch{throw Error('Invalid, interrupted or oversized provider response')}
}
function parseChoice(s){
 const slash=s.indexOf('/');
 if(slash<1)throw Error('Expected provider/model');
 return {provider:s.slice(0,slash),model:s.slice(slash+1)};
}
try{
 const {values,positionals}=parseArgs({options:{task:{type:'string'},stdin:{type:'boolean'},consent:{type:'boolean'},format:{type:'string',default:'markdown'},help:{type:'boolean'}},allowPositionals:true,strict:true});
 if(values.help||!positionals.length){
  console.log('ThinkDock: plan|review <provider/model> or compare <provider/model> <provider/model>\n--task TEXT or --stdin (pipe explicit, authorized, non-sensitive snippets only)\n--consent authorizes sending the entire selected input to listed providers; may cost money\n--format json|markdown; output is never executed');
 }else{
  const [mode,...specs]=positionals,choices=specs.map(parseChoice);
  if(Boolean(values.task)===Boolean(values.stdin))throw Error('Select exactly one input: --task or --stdin');
  if(!['markdown','json'].includes(values.format))throw Error('Unknown output format');
  if(choices.some(c=>!Object.hasOwn(providers,c.provider)))throw Error('Unknown provider');
  if(choices.some(c=>c.provider!=='mock')&&!values.consent)throw Error('Explicit --consent required for selected providers, including local server');
  const output=await run(mode,values.stdin?await input():values.task,choices,{confirmed:values.consent===true,env:process.env,transport});
  console.log(safeText(format(output,values.format)));
  if(output.results.some(r=>r.status!=='ok'))process.exitCode=1;
 }
}catch(e){
 console.error(safeText(e instanceof Error?e.message:'Failed'));
 process.exitCode=2;
}
