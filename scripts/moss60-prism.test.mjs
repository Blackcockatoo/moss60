import test from "node:test";
import assert from "node:assert/strict";
import {prism} from "../agent-runtime/prism.mjs";
import {MOSS60} from "../src/moss/strands.ts";
import {openProtected,callProtected,PROTECTED_TOOLS} from "../agent-runtime/protected-runtime.mjs";
const a={nodes:[{id:"a",glyph:"PLAN"},{id:"b",glyph:"RISK"},{id:"c",glyph:"OBJECTIVE"}],edges:[{from:"a",to:"b",relation:"requires"},{from:"a",to:"c",relation:"supports"}]};
const b={nodes:[{id:"z",glyph:"OBJECTIVE"},{id:"y",glyph:"PLAN"},{id:"x",glyph:"RISK"}],edges:[{from:"y",to:"z",relation:"supports"},{from:"y",to:"x",relation:"requires"}]};
test("rename and permutation invariance; typed edge direction and cycles",()=>{
 assert.equal(prism.compare(a,b).sameFingerprint,true);
 assert.equal(prism.compare(a,b).motifSimilarity,1);
 const result=prism.compile(a);assert.ok(result.ordering.indexOf("b")<result.ordering.indexOf("a"));
 const changed={...a,edges:[{from:"b",to:"a",relation:"requires"},a.edges[1]]};
 assert.equal(prism.compare(a,changed).sameFingerprint,false);
 const cyclic={...a,edges:[...a.edges,{from:"b",to:"a",relation:"requires"}]};
 assert.equal(prism.compile(cyclic).ordering,null);
 assert.equal(prism.compile(cyclic).blockedByCycle,true);
 assert.throws(()=>prism.compile({...a,edges:[...a.edges,a.edges[0]]}));
 assert.throws(()=>prism.compile({...a,edges:[{from:"a",to:"missing",relation:"requires"}]}));
});
test("all numerical operations invert exactly; originals unchanged",()=>{
 const original=JSON.stringify(MOSS60);
 for(let i=0;i<60;i++)for(let r=0;r<256;r+=7){
  const initial={red:i,blue:(i+17)%60,black:(i+31)%60,register:r};
  const ops=[{op:"MOVE",strand:"red",steps:-i-1},{op:"XOR_DIGIT",strand:"red"},{op:"SWAP",a:"red",b:"black"},{op:"ADD",value:255-i},{op:"XOR_DIGIT",strand:"blue"}];
  const out=prism.execute(initial,ops);
  assert.deepEqual(prism.execute(out.state,out.inverse).state,initial);
 }
 assert.equal(JSON.stringify(MOSS60),original);
 assert.throws(()=>prism.execute({red:0,blue:0,black:0,register:0},[{op:"RUN",code:"x"}]));
 assert.throws(()=>prism.execute({red:0,blue:0,black:0,register:0},Array(257).fill({op:"ADD",value:1})));
});
test("shuffle preserves digit histograms and benchmark budgets are reproducible",()=>{
 const a=prism.phases("moss",77),b=prism.phases("shuffled",77);
 for(let i=0;i<3;i++)assert.deepEqual([...a[i]].sort(),[...b[i]].sort());
 const config={seed:77,seeds:1,trainSize:40,validationSize:20,holdoutSize:20};
 const out=prism.benchmark(config);
 assert.deepEqual(out,prism.benchmark(config));
 assert.equal(out.productionPromotion,false);assert.equal(out.budget.candidatesPerMode,5);
 assert.equal(out.seeds[0].results.length,3);
 assert.equal(new Set(out.seeds[0].results.map(x=>x.rawBaseline)).size,1);
 assert.ok(out.summary.every(x=>x.meanAccuracy>=0&&x.meanAccuracy<=1));
});
test("protected graph tools do not change ledger",()=>{
 const r=openProtected({path:":memory:",key:"ab".repeat(32)});
 try{const head=r.integrity().head;assert.equal(PROTECTED_TOOLS.length,18);assert.equal(callProtected(r,"moss_compare",{a,b}).sameFingerprint,true);assert.equal(callProtected(r,"moss_compile",a).blockedByCycle,false);assert.deepEqual(r.integrity().head,head)}finally{r.close()}
});
