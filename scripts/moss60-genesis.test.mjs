import test from "node:test";
import assert from "node:assert/strict";
import {genesis} from "../agent-runtime/genesis.mjs";
import {MOSS60} from "../src/moss/strands.ts";
const config={seed:77,trainSize:500,validationSize:150,holdoutSize:200,generations:2,population:3};
test("immutable canonical loci and matched graph degree",()=>{
 const before=JSON.stringify(MOSS60);
 assert.equal(genesis.ids.length,180);
 for(const mode of ["moss","shuffled","conventional"]){
  const graph=genesis.topology(mode,77);
  assert.equal(graph.length,180);
  for(let i=0;i<180;i++){assert.equal(graph[i].length,4);for(const j of graph[i])assert.ok(graph[j].includes(i))}
 }
 assert.equal(JSON.stringify(MOSS60),before);
});
test("plasticity remains bounded and observations validated",()=>{
 const m=genesis.makeModel("moss");
 for(let n=0;n<180;n++)for(let a=0;a<3;a++)m.learn(n,a,n%2?1:-1);
 const s=m.snapshot();
 assert.ok(s.values.flat().every(x=>Math.abs(x)<=1));
 assert.ok(s.weights.flat().every(x=>x>=.05&&x<=1));
 assert.throws(()=>m.learn(180,0,1));
 assert.throws(()=>m.learn(0,0,NaN));
 assert.equal(m.choose({node:0,options:[{a:0,signal:1,risk:0,allowed:false}]}),null);
});
test("reproducibility, quarantine, matched holdout and validation gate",()=>{
 const a=genesis.experiment(config),b=genesis.experiment(config);
 assert.deepEqual(a,b);
 assert.equal(a.productionPromotion,false);
 assert.equal(a.kind,"synthetic-only");
 assert.equal(a.results.length,5);
 assert.ok(a.results.every(x=>x.violations===0&&x.n+x.abstentions===config.holdoutSize));
 let best=Infinity;for(const l of a.lineage.filter(x=>x.accepted)){assert.ok(l.validation.meanRegret<best);best=l.validation.meanRegret}
 const snapshot=genesis.rollback(a,"original");snapshot.values[0][0]=99;assert.notEqual(a.checkpoints[0].snapshot.values[0][0],99);
 assert.throws(()=>genesis.experiment({population:1000}));
});
test("council refuses disallowed and unsupported proposals",()=>{
 const p={allowed:true,evidence:[{status:"verified",source:"test fixture",claim:"Claim"}],assumptions:[],objections:[],opportunity:.7,risk:.1,confidence:.6};
 const r=genesis.council([{...p,id:"valid"},{...p,id:"blocked",allowed:false,opportunity:1},{...p,id:"unresolved",objections:[{resolved:false}]},{...p,id:"unsupported",evidence:[]}]);
 assert.equal(r.selected,"valid");
 assert.equal(genesis.council([{...p,id:"blocked",allowed:false}]).selected,null);
});
