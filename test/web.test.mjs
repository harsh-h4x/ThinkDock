import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const text=readFileSync(new URL('../web-core.js',import.meta.url),'utf8');
const {buildPrompt,buildReport}=vm.runInNewContext(text+'\n;({buildPrompt,buildReport})');
test('prompt includes selected workflow and input',()=>assert.match(buildPrompt('compare','CSV parser'),/Independent[\s\S]+CSV parser/));
test('reject unsupported mode and oversized input',()=>{assert.throws(()=>buildPrompt('other','x'));assert.throws(()=>buildPrompt('plan','x'.repeat(10001)));});
test('review uses literal user-provided text and fixed provider labels',()=>{
 const result=buildReport('Example',['<script>inert</script>','Second','',''],'Test independently');
 assert.match(result,/ChatGPT:\n<script>inert<\/script>/);
 assert.match(result,/DeepSeek:\nSecond/);
 assert.match(result,/Claude:\nNot provided/);
 assert.match(result,/Human decision:\nTest independently/);
});
test('reject oversized reviews',()=>assert.throws(()=>buildReport('x',['a'.repeat(16001),'','',''],'x')));
