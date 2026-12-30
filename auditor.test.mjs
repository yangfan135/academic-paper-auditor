import test from 'node:test';
import assert from 'node:assert/strict';
import {audit,respond} from './auditor.mjs';
import {spawnSync} from 'node:child_process';

const doi='10.1234/example';
const ref={doi,title:'中文 Test: Safety',firstAuthor:'Wang',year:2020,journal:'Journal X'};
const fake=async()=>Response.json({message:{DOI:doi,title:['中文 Test — Safety'],author:[{family:'Wang'}],
  'container-title':['Journal X'],'published-online':{'date-parts':[[2019]]},'published-print':{'date-parts':[[2020]]}}});
test('duplicates share one DOI-only request and retain separate judgments',async()=>{
  const calls=[];
  const data=await audit({references:[ref,{...ref,doi:'https://doi.org/10.1234/Example',year:2019},{...ref,title:'Wrong',year:2021,journal:'Y',firstAuthor:'Lee'},{doi}]},async url=>{calls.push(url);return fake()},0);
  assert.deepEqual(calls,['https://api.crossref.org/works/10.1234%2Fexample']);
  assert.deepEqual(data.summary,{matched:2,review:1,doi_only:1});
  assert.equal(data.results[1].duplicateOf,1);
  assert.equal(data.results[2].differences.length,4);
});
test('missing fields and mismatched DOI',async()=>{
  for(const [DOI,status] of [[doi,'incomplete'],['10.5555/z','unverified_response']]){
    assert.equal((await audit({references:[ref]},async()=>Response.json({message:{DOI}}))).results[0].status,status);
  }
});
test('invalid entries stay offline',async()=>{
  let n=0;
  const res=await audit({references:['','https://example.org','10.1111/../','10.1000/a b'].map(doi=>({doi}))},async()=>n++,0);
  assert.equal(res.summary.invalid_doi,4);assert.equal(n,0);
});
test('limits, extra fields and invalid types',async()=>{
  for(const references of [[],Array(21).fill(ref),[{doi,body:'private'}],[{doi,year:'2020'}]]){
    await assert.rejects(audit({references}));
  }
});
test('not found and offline remain distinct',async()=>{
  assert.equal((await audit({references:[ref]},async()=>new Response(null,{status:404}))).summary.not_in_crossref,1);
  assert.equal((await audit({references:[ref]},async()=>{throw Error()})).summary.unavailable,1);
});
test('stop batch after throttling',async()=>{
  let n=0;
  const data=await audit({references:[1,2,3,4].map(i=>({doi:doi+i}))},async()=>{n++;return new Response(null,{status:429})},0);
  assert.equal(n,1);assert.equal(data.summary.deferred,3);
});
test('stdio handshake, notification, discovery and invocation',()=>{
  const input=['initialize','notifications/initialized','tools/list','tools/call'].map((method,i)=>JSON.stringify({jsonrpc:'2.0',method,id:i===1?undefined:i,params:{protocolVersion:'2025-06-18',name:'audit_references',arguments:{references:[{doi:''}]}}})).join('\n')+'\n';
  const p=spawnSync(process.execPath,['auditor.mjs'],{encoding:'utf8',input,cwd:new URL('.',import.meta.url)});
  assert.equal(p.status,0,p.stderr);
  const [hello,list,call]=p.stdout.trim().split('\n').map(s=>JSON.parse(s).result);
  assert.equal(hello.protocolVersion,'2025-06-18');assert.equal(list.tools[0].name,'audit_references');assert.equal(call.structuredContent.summary.invalid_doi,1);
});
test('unknown tool fails',async()=>assert.equal((await respond({jsonrpc:'2.0',method:'tools/call',id:1,params:{name:'other'}})).error.code,-32602));
