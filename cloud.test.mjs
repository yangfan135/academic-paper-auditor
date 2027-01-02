import test from 'node:test';
import assert from 'node:assert/strict';
import {handle} from './cloud.mjs';
test('retired endpoint never forwards any query',async()=>{
 for(const method of ['GET','POST'])assert.equal((await handle(new Request('https://site.test/mcp',{method}),()=>assert.fail())).status,410);
});
