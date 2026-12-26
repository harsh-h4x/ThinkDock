import test from 'node:test';
import assert from 'node:assert/strict';
import {request,extract,run,validate,format,safeText} from '../core.mjs';
for(const [provider,url] of Object.entries({openai:'https://api.openai.com/v1/chat/completions',deepseek:'https://api.deepseek.com/chat/completions',anthropic:'https://api.anthropic.com/v1/messages',gemini:'https://generativelanguage.googleapis.com/v1beta/models/fixture:generateContent',ollama:'http://127.0.0.1:11434/api/chat'})){
 test('fixed endpoint '+provider,()=>assert.equal(request({provider,model:'fixture'},'test','example-key').url,url));
}
test('deterministic offline compare',async()=>{
 const out=await run('compare','Sort an array',[{provider:'mock',model:'a'},{provider:'mock',model:'b'}],{});
 assert.equal(out.results.length,2);assert.equal(out.results[0].text,out.results[1].text);assert.match(format(out,'json'),/disclaimer/);
});
test('denies unconfirmed send',async()=>{
 let called=false;
 const out=await run('plan','test',[{provider:'openai',model:'a'}],{transport:()=>{called=true}});
 assert.equal(called,false);assert.equal(out.results[0].status,'error');
});
test('Gemini text only',()=>assert.equal(extract('gemini',{candidates:[{content:{parts:[{text:'hidden',thought:true},{text:'answer'}]}}]}),'answer'));
test('Anthropic text only',()=>assert.equal(extract('anthropic',{content:[{type:'thinking',thinking:'hidden'},{type:'text',text:'hello'}]}),'hello'));
test('rejects arbitrary provider, huge input and cloud model',()=>{
 assert.throws(()=>validate('x',{provider:'https://example.com',model:'x'}));
 assert.throws(()=>validate('x'.repeat(12001),{provider:'mock',model:'a'}));
 assert.throws(()=>validate('x',{provider:'ollama',model:'demo:cloud'}));
 assert.throws(()=>validate('x',null));
});
test('separate compare calls; no recursive forwarding',async()=>{
 let inputs=[];
 const out=await run('compare','toy task',[{provider:'openai',model:'a'},{provider:'deepseek',model:'b'}],{confirmed:true,env:{OPENAI_API_KEY:'fixture',DEEPSEEK_API_KEY:'fixture'},transport:async req=>{inputs.push(req.body.messages[1].content);return {choices:[{message:{content:'synthetic answer'}}]}}});
 assert.equal(out.results.length,2);assert.equal(inputs[0],inputs[1]);assert.equal(inputs.length,2);
});
test('does not expose injected transport errors or provider key',async()=>{
 const c=[{provider:'openai',model:'toy'}];
 const env={OPENAI_API_KEY:'fixture-secret'};
 const bad=await run('plan','toy task',c,{confirmed:true,env,transport:async()=>{throw Error('fixture-secret')}});
 assert.equal(bad.results[0].text,'Provider request failed');
 const echo=await run('plan','toy task',c,{confirmed:true,env,transport:async()=>({choices:[{message:{content:'echo fixture-secret'}}]})});
 assert.equal(echo.results[0].text,'echo [redacted]');
 let called=false;
 await run('plan','fixture-secret',c,{confirmed:true,env,transport:()=>{called=true}});
 assert.equal(called,false);
});
test('strips terminal and bidi controls',()=>assert.equal(safeText('\x1b[31mhello\x1b[0m\u202e'),'hello'));
