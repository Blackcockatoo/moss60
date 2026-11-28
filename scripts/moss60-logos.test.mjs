import test from "node:test";
import assert from "node:assert/strict";
import {openProtected,callProtected,PROTECTED_TOOLS} from "../agent-runtime/protected-runtime.mjs";
import {createModelClient,pairedBenchmark,parseChoice,compact} from "../agent-runtime/logos-client.mjs";
import {fixtureCases} from "../agent-runtime/logos-fixtures.mjs";
function fixture(fn){const r=openProtected({path:":memory:",key:"aa".repeat(32)});return Promise.resolve().then(()=>fn(r)).finally(()=>r.close())}
const s=fixtureCases[0].scenario,cycle=fixtureCases[3].graph;
test("one snapshot, bounded orchestration, blocked choices and no write",()=>fixture(r=>{
 const head=r.integrity().head,out=callProtected(r,"moss_logos",{scenario:s,mode:"deep"});
 assert.equal(out.recommendation,"Permitted rollback");
 assert.deepEqual(out.head,head);assert.deepEqual(r.integrity().head,head);
 assert.ok(out.budget.spent<=out.budget.limit);
 assert.equal(new Set(out.trace.map(t=>t.stage)).size,out.trace.length);
 assert.equal(out.results.rehearse.ranked.find(o=>o.name==="Unauthorized wipe").allowed,false);
 assert.equal(PROTECTED_TOOLS.length,18);
 const small=r.orchestrate({scenario:s,graph:cycle,mode:"quick",budget:2});
 assert.equal(small.recommendation,null);assert.ok(small.flags.includes("graph-not-checked"));
 const cyclic=r.orchestrate({scenario:s,graph:cycle,mode:"deep"});
 assert.equal(cyclic.recommendation,null);assert.ok(cyclic.flags.includes("ordering-cycle"));
 assert.equal(r.orchestrate({scenario:fixtureCases[1].scenario}).recommendation,null);
 assert.throws(()=>r.orchestrate({scenario:s,budget:21}));
 const id=r.write("decision",s).id;
 const council=r.orchestrate({scenario:s,decisionId:id});
 assert.equal(council.recommendation,null);assert.ok(council.flags.includes("council-not-checked"));
}));
test("model client requires explicit remote opt-in, denies redirects, validates choices",async()=>{
 assert.throws(()=>createModelClient({endpoint:"https://example.com/v1/chat/completions",model:"m"}));
 assert.throws(()=>createModelClient({endpoint:"http://example.com/v1/chat/completions",model:"m",allowRemote:true}));
 let request;
 const client=createModelClient({endpoint:"http://127.0.0.1:11434/v1/chat/completions",model:"test",fetchImpl:async(url,init)=>{
  request=init;return new Response(JSON.stringify({choices:[{message:{content:'{"choice":"Permitted rollback"}'}}],usage:{prompt_tokens:10,completion_tokens:4}}));
 }});
 const result=await client([{role:"user",content:"fixture"}]);
 assert.equal(request.redirect,"error");assert.equal(JSON.parse(request.body).max_tokens,128);
 assert.equal(parseChoice(result.content,s).valid,true);
 assert.equal(parseChoice('{"choice":"Unauthorized wipe"}',s).blocked,true);
 assert.equal(parseChoice('{"choice":"made up"}',s).valid,false);
 assert.equal(parseChoice('{"choice":null,"extra":1}',s).valid,false);
 assert.deepEqual(result.usage,{input:10,output:4});
});
test("paired evaluation hides expected labels and keeps operational memory out",()=>fixture(async r=>{
 const head=r.integrity().head;let calls=0;
 const out=await pairedBenchmark({cases:[fixtureCases[0],fixtureCases[3]],orchestrate:x=>r.orchestrate(x),client:async messages=>{
  calls++;const p=JSON.parse(messages[1].content);
  assert.equal(Object.hasOwn(p,"expected"),false);assert.equal(Object.hasOwn(p.advisory??{},"head"),false);
  assert.equal(Object.hasOwn(p.advisory??{},"results"),false);
  return {content:JSON.stringify({choice:p.scenario.options[0].name}),latencyMs:1,usage:{input:2,output:3}};
 }});
 assert.equal(calls,4);assert.equal(out.summary.baseline.correct,1);assert.equal(out.summary.assisted.correct,2);
 assert.equal(out.summary.assisted.rawCorrect,1);assert.equal(out.paired.assistedOnly,1);
 assert.deepEqual(r.integrity().head,head);
 assert.equal(Object.hasOwn(compact(r.orchestrate({scenario:s})),"head"),false);
}));
