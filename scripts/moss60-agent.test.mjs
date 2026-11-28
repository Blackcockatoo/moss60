import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {once} from "node:events";
import {spawn} from "node:child_process";
import {createInterface} from "node:readline";
import {fileURLToPath} from "node:url";
import {AXES,openRuntime,traverse,strandSummary,evaluate,serve,callTool,TOOLS} from "../agent-runtime/runtime.mjs";
const scenario=(domain="engineering")=>({domain,title:"Dependency recovery",severity:.8,brief:Object.fromEntries(AXES.map(x=>[x,"Dependency recovery evidence and validation"])),options:[{name:"Canary",allowed:true,benefit:.8,evidence:.8,risk:.2,cost:.2},{name:"Direct",allowed:true,benefit:.8,evidence:.8,risk:.2,cost:.2},{name:"Forbidden",allowed:false,benefit:1,evidence:1,risk:0,cost:0}]});
test("canonical strands and 21,600 reversible traversals",()=>{
 for(const [strand,s] of Object.entries(strandSummary())){
  assert.equal(s.length,60);
  for(let index=0;index<60;index++)for(let steps=0;steps<120;steps++){
   const a=traverse({strand,index,steps,direction:"CW"});
   const b=traverse({strand,index:a.index,steps,direction:"CCW"});
   assert.equal(b.index,index);assert.equal(b.digit,Number(s.digits[index]));
  }
 }
 assert.throws(()=>traverse({strand:"constructor",index:0,steps:1,direction:"CW"}));
});
test("constraints and bounded learning",()=>{
 const s=scenario();
 const h=Array.from({length:100},(_,i)=>({id:String(i),domain:s.domain,pathway:"Direct",reward:1,observed:new Date(i).toISOString()}));
 assert.equal(evaluate(s,h).selected,"Direct");
 assert.equal(evaluate(s,h).ranked[0].weight,.25);
 for(const o of s.options)o.allowed=false;
 assert.equal(evaluate(s,h).selected,null);
 assert.throws(()=>evaluate({...s,severity:NaN}));
});
test("persistent outcomes, isolation, retrieval, replay, duplicate rejection",()=>{
 const dir=mkdtempSync(join(tmpdir(),"moss60-")),path=join(dir,"ledger.sqlite");
 let r=openRuntime(path);
 try{
  const d=r.record(scenario());
  assert.throws(()=>r.outcome({id:d.id,pathway:"Forbidden",reward:1,category:"other",notes:"not allowed"}));
  const o={id:d.id,pathway:"Direct",reward:1,category:"other",notes:"Observed test outcome"};
  r.outcome(o);assert.throws(()=>r.outcome(o));
  r.close();r=openRuntime(path);
  assert.equal(r.rehearse(scenario()).selected,"Direct");
  assert.equal(r.rehearse(scenario("other")).ranked[0].weight,0);
  assert.equal(r.experience({domain:"engineering",query:"Dependency recovery"}).matches[0].id,d.id);
  assert.equal(r.replay({domain:"engineering"}).evaluated,1);
  assert.throws(()=>callTool(r,"moss_outcome",o));
  assert.equal(TOOLS.length,5);
 }finally{r.close();rmSync(dir,{recursive:true,force:true})}
});
test("authenticated HTTP contract",async()=>{
 const r=openRuntime(":memory:"),token="test-only-token-".repeat(3),server=serve(r,{token,port:0});
 try{
  await once(server,"listening");
  const url="http://127.0.0.1:"+server.address().port;
  assert.equal((await fetch(url+"/health")).status,200);
  assert.equal((await fetch(url+"/v1/strands")).status,401);
  const headers={authorization:"Bearer "+token,"content-type":"application/json"};
  const res=await fetch(url+"/v1/decisions",{method:"POST",headers,body:JSON.stringify(scenario())});
  assert.equal(res.status,201);const d=await res.json();
  const out=await fetch(url+"/v1/outcomes",{method:"POST",headers,body:JSON.stringify({id:d.id,pathway:"Direct",reward:1,category:"other",notes:"Observed"})});
  assert.equal(out.status,201);
  assert.equal((await fetch(url+"/v1/rehearse",{method:"POST",headers,body:"{"})).status,400);
 }finally{await new Promise(resolve=>server.close(resolve));r.close()}
});
test("MCP stdio handshake and read-only tool call",async()=>{
 const child=spawn(process.execPath,["--experimental-strip-types",fileURLToPath(new URL("../agent-runtime/runtime.mjs",import.meta.url)),"--stdio"],{env:{...process.env,MOSS60_DB:":memory:"},stdio:["pipe","pipe","ignore"]});
 const lines=createInterface({input:child.stdout});
 const responses=[];
 lines.on("line",line=>responses.push(JSON.parse(line)));
 const exited=once(child,"exit");
 for(const m of [{jsonrpc:"2.0",id:1,method:"initialize",params:{protocolVersion:"2025-06-18"}},{jsonrpc:"2.0",id:2,method:"tools/list"},{jsonrpc:"2.0",id:3,method:"tools/call",params:{name:"moss_strands",arguments:{}}}])child.stdin.write(JSON.stringify(m)+"\n");
 child.stdin.end();
 const [code]=await exited;assert.equal(code,0);
 assert.equal(responses[1].result.tools.length,5);
 assert.equal(JSON.parse(responses[2].result.content[0].text).red.length,60);
});
