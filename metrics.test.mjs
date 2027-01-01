import {handle} from './cloud.mjs';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const origin='https://example.org';
const sql=new DatabaseSync(':memory:');
const db={prepare(s){const q=sql.prepare(s);return {run:()=>q.run(),bind:(...a)=>()=>q.run(...a),all:()=>({results:q.all()})}},batch:qs=>qs.map(q=>q())};
const post=(v,from=origin)=>handle(new Request(origin+'/metrics',{method:'POST',headers:{origin:from,'content-type':'application/json'},body:JSON.stringify(v)}),null,db);
const read=async()=>await (await handle(new Request(origin+'/metrics'),null,db)).json();
const audit={kind:'audit',rating:4,mode:'peer',topic:'missed'};
test('reject cross-origin, invalid, raw and extra fields',async()=>{
 assert.equal((await post(audit,'https://other.example')).status,403);
 for(const v of [{...audit,title:'private'}, {...audit,rating:6},{...audit,topic:'paper'}, {kind:'web',count:1,matched:2},{kind:'web',count:21,matched:0},null])assert.equal((await post(v)).status,400);
 assert.deepEqual(await read(),[]);
});
test('daily rollup excludes skipped ratings',async()=>{
 for(const rating of [4,0,5])assert.equal((await post({...audit,rating})).status,200);
 const s=Object.fromEntries((await read()).map(r=>[r.metric,r.n]));
 assert.deepEqual(s,{audit:3,peer:3,missed:3,points:9,rated:2,score4:1,score5:1});
});
test('web sharing opt in, deduplicated, can be disabled',async()=>{
 const el={},events=[],element=()=>({append(){},replaceChildren(){}});
 const script=await (await handle(new Request(origin+'/check.js'))).text();
 const ctx=vm.createContext({document:{getElementById:id=>el[id]??=element(),createElement:element},AbortSignal,TextDecoder,Response,setTimeout,fetch:async (url,opt)=>{if(url==='/metrics'){events.push(JSON.parse(opt.body));return post(events.at(-1))}return Response.json({message:{DOI:'10.1234/a'}})}});
 vm.runInContext(script,ctx);el.list.value='10.1234/a\n10.1234/A';
 for(const v of [false,true,false]){(el.shareCounts??=element()).checked=v;await el.go.onclick()}
 assert.deepEqual(events,[{kind:'web',count:1,matched:1}]);
});
test('MCP private by default; count only explicitly shared batches; failure isolated',async()=>{
 const run=async(opt,d=db,status=200)=>handle(new Request(origin+'/mcp',{method:'POST',headers:{'content-type':'application/json','oai-authenticated-user-id':'private'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'lookup_public_dois',arguments:{dois:['10.1234/a'],...opt}}})}),async()=>Response.json({message:{DOI:'10.1234/a'}},{status}),d);
 await run({});await run({shareCounts:false});await run({shareCounts:true});await run({shareCounts:true},db,503);
 const data=await read();assert.equal(data.find(x=>x.metric==='mcp').n,2);assert.equal(data.find(x=>x.metric==='failed').n,1);
 assert.doesNotMatch(JSON.stringify(data),/private|10\.1234/);
 assert.equal((await (await run({shareCounts:true},null)).json()).result.structuredContent.countsSaved,false);
});
test('form and report delivered',async()=>{for(const path of ['/feedback','/stats','/']){const html=await(await handle(new Request(origin+path))).text();for(const id of ['reply','checker','shareCounts','stats'])assert.ok(html.includes('id="'+id+'"'))}});