import test from "node:test";
import assert from "node:assert/strict";
import {AXES} from "../agent-runtime/runtime.mjs";
import {openProtected,callProtected,PROTECTED_TOOLS} from "../agent-runtime/protected-runtime.mjs";
const scenario={domain:"engineering",title:"Recovery",severity:.5,brief:Object.fromEntries(AXES.map(a=>[a,"Fixture"])),options:[{name:"Canary",allowed:true,benefit:.7,evidence:.7,risk:.3,cost:.3},{name:"Direct",allowed:true,benefit:.7,evidence:.7,risk:.3,cost:.3},{name:"Forbidden",allowed:false,benefit:1,evidence:1,risk:0,cost:0}]};
function fixture(fn){let ms=Date.UTC(2026,0,1);const clock=()=>new Date(ms).toISOString();const r=openProtected({path:":memory:",key:"ac".repeat(32),clock});try{fn(r,clock,d=>{ms+=d*86400000})}finally{r.close()}}
function submit(r,clock,extra){return r.write("submit",{kind:"fact",domain:"engineering",subject:"backup",value:true,submitter:"origin",sourceGroup:"origin",reference:"fixture",observedAt:clock(),expiresAt:"2030-01-01T00:00:00.000Z",...extra}).id}
function approve(r,id){for(const reviewer of ["a","b"])r.write("review",{id,reviewer,sourceGroup:reviewer,reference:"fixture",verdict:"approve"})}
test("timestamp and event sequence distinguish submission, review, revocation and expiry",()=>fixture((r,clock,advance)=>{
 const id=submit(r,clock);const start={at:clock(),throughSeq:1};
 approve(r,id);const reviewed={at:clock(),throughSeq:3};
 r.write("revoke",{id,operator:"operator",reason:"fixture"});
 const end={at:clock(),throughSeq:4};
 const result=r.timeline({domain:"engineering",from:start,to:reviewed});assert.deepEqual(result.changes,[{id,from:"quarantined",to:"trusted"}]);
 assert.deepEqual(r.timeline({domain:"engineering",from:reviewed,to:end}).changes,[{id,from:"trusted",to:"revoked"}]);
 assert.equal(r.timeline({domain:"finance",from:start,to:end}).changeCount,0);
 assert.throws(()=>r.timeline({domain:"engineering",from:end,to:start}));
 assert.throws(()=>r.timeline({domain:"engineering",from:start,to:{at:clock(),throughSeq:100}}));
 assert.throws(()=>r.timeline({domain:"engineering",from:start,to:{at:"2029-01-01T00:00:00.000Z"}}));
 const other=submit(r,clock,{subject:"short",expiresAt:"2026-01-02T00:00:00.000Z"});approve(r,other);const prior={at:clock()};
 advance(2);assert.deepEqual(r.timeline({domain:"engineering",subject:"short",from:prior,to:{at:clock()}}).changes,[{id:other,from:"trusted",to:"expired"}]);
}));
test("decision replay excludes same-millisecond future approvals and decays only eligible rewards",()=>fixture((r,clock,advance)=>{
 const first=r.write("decision",scenario).id;
 const id=submit(r,clock,{kind:"outcome",subject:first,value:1,pathway:"Direct",category:"execution"});
 const second=r.write("decision",scenario).id;approve(r,id);
 const historic=r.compareTime({domain:"engineering",decisionId:second,halfLifeDays:10});
 assert.equal(historic.before.historyN,0);assert.equal(historic.now.historyN,1);
 assert.equal(historic.before.ordinary.selected,"Canary");assert.equal(historic.now.ordinary.selected,"Direct");
 advance(10);const t=r.temporal({scenario,halfLifeDays:10});
 const ordinary=t.ordinary.ranked.find(x=>x.name==="Direct"),decayed=t.decayed.ranked.find(x=>x.name==="Direct");
 assert.ok(Math.abs(decayed.weight-ordinary.weight*.5)<1e-12);
 assert.throws(()=>r.compareTime({domain:"finance",decisionId:second}));
 r.write("revoke",{id,operator:"operator",reason:"fixture"});
 assert.equal(r.temporal({scenario,halfLifeDays:10}).historyN,0);
}));
test("hypothetical branches cannot relax eligibility and do not write memory",()=>fixture(r=>{
 const head=r.integrity().head;
 const result=callProtected(r,"moss_counterfactual",{scenario,variants:[{name:"tighten",severity:1,options:[{name:"Canary",allowed:false},{name:"Direct",risk:.1}]},{name:"assumption",assumption:"Changed assumption only"}]});
 assert.equal(result.kind,"hypothetical-only");assert.equal(result.productionPromotion,false);
 assert.equal(result.variants[0].result.ordinary.selected,"Direct");
 assert.equal(result.variants[1].result.ordinary.selected,result.baseline.ordinary.selected);
 assert.equal(result.variants[0].scenario.options.find(o=>o.name==="Forbidden").allowed,false);
 assert.throws(()=>r.counterfactual({scenario,variants:[{name:"bypass",options:[{name:"Forbidden",allowed:true}]}]}));
 assert.throws(()=>r.counterfactual({scenario,variants:[{name:"invalid",severity:2}]}));
 assert.deepEqual(r.integrity().head,head);assert.equal(PROTECTED_TOOLS.length,17);
}));
test("causal sandbox implements interventions, rejects cycles and preserves ledger",()=>fixture(r=>{
 const head=r.integrity().head,nodes=[{id:"x",intercept:2,parents:[]},{id:"y",intercept:1,parents:[{id:"x",coefficient:3}]},{id:"z",intercept:0,parents:[{id:"y",coefficient:2}]}];
 const out=r.causal({nodes,interventions:[{id:"x",value:4}]});
 assert.equal(out.baseline.z,14);assert.equal(out.intervened.z,26);assert.equal(out.difference.z,12);
 assert.equal(r.causal({nodes,interventions:[{id:"y",value:0}]}).intervened.z,0);
 assert.throws(()=>r.causal({nodes:[{...nodes[0],parents:[{id:"z",coefficient:1}]},...nodes.slice(1)],interventions:[]}));
 assert.throws(()=>r.causal({nodes,interventions:[{id:"unknown",value:1}]}));
 assert.deepEqual(r.integrity().head,head);
}));
