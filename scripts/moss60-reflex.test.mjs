import test from "node:test";
import assert from "node:assert/strict";
import {AXES} from "../agent-runtime/runtime.mjs";
import {openProtected,callProtected,PROTECTED_TOOLS} from "../agent-runtime/protected-runtime.mjs";
const now="2026-01-01T00:00:00.000Z";
const scenario=(domain="engineering",different=false)=>({domain,title:different?"Supplier disruption":"Upstream vendor outage",severity:.7,brief:{...Object.fromEntries(AXES.map(a=>[a,"Fixture"])),OBJECTIVE:different?"Restore service":"Restore backup",STRATEGY:"Fallback",PLAN:"Release",TACTIC:"Recovery",RISK:different?"Third party outage":"External system outage",CONSTRAINT:"Permission required",ASSUMPTION:"Unknown dependency"},options:[{name:"Direct",allowed:true,risk:.7,cost:.3,evidence:.5,benefit:.6},{name:"Canary",allowed:true,risk:.2,cost:.4,evidence:.8,benefit:.8},{name:"Forbidden",allowed:false,risk:0,cost:0,evidence:1,benefit:1}]});
function fixture(fn){let ms=Date.parse(now);const clock=()=>new Date(ms).toISOString();const r=openProtected({path:":memory:",key:"ef".repeat(32),clock});try{fn(r,clock,()=>{ms+=1000})}finally{r.close()}}
function observation(r,s,clock,reward=-1,approve=true){
 const decision=r.write("decision",s).id;
 const id=r.write("submit",{kind:"outcome",domain:s.domain,subject:decision,value:reward,pathway:"Direct",category:"dependency",submitter:"origin",sourceGroup:"origin",reference:"fixture",observedAt:clock(),expiresAt:"2027-01-01T00:00:00.000Z"}).id;
 if(approve)for(const reviewer of ["review-a","review-b"])r.write("review",{id,reviewer,sourceGroup:reviewer,reference:"fixture",verdict:"approve"});
 return id;
}
const direct=x=>x.options.find(o=>o.pathway==="Direct");
test("cold start, domain separation, blocked paths and no write",()=>fixture(r=>{
 const head=r.integrity().head,report=r.screen(scenario());
 assert.equal(direct(report).estimate,null);assert.equal(direct(report).status,"insufficient-analogues");
 assert.equal(report.options.find(o=>o.pathway==="Forbidden").status,"blocked");
 assert.deepEqual(r.integrity().head,head);
 assert.equal(PROTECTED_TOOLS.length,17);
 assert.equal(callProtected(r,"moss_reflex",scenario()).historyN,0);
}));
test("reviewed failures transfer across wording, unreviewed and revoked outcomes excluded",()=>fixture((r,clock,advance)=>{
 const ids=[];for(let i=0;i<6;i++){ids.push(observation(r,scenario(),clock));advance()}
 observation(r,scenario(),clock,-1,false);
 const p=direct(r.screen(scenario("engineering",true)));
 assert.equal(p.matchCount,6);assert.equal(p.alert,true);assert.equal(p.estimate,.875);
 assert.equal(p.failureCategories.dependency,6);
 assert.equal(direct(r.screen(scenario("finance"))).estimate,null);
 assert.equal(r.rehearse(scenario()).reflex.historyN,6);
 for(const id of ids.slice(0,2))r.write("revoke",{id,operator:"operator",reason:"invalidated fixture"});
 assert.equal(direct(r.screen(scenario())).estimate,null);
}));
test("chronological evaluation excludes later approvals even with identical timestamps",()=>fixture((r,clock)=>{
 for(let i=0;i<6;i++)observation(r,scenario(),clock,-1);
 const b=r.calibrate({domain:"engineering"});
 assert.equal(b.evaluatedN,6);assert.equal(b.scoredN,1);assert.equal(b.warnings.tp,1);
 assert.ok(b.paired.reflexBrier>=0&&b.paired.reflexBrier<=1);
 assert.equal(b.calibration.reduce((n,x)=>n+x.n,0),1);
 assert.equal(callProtected(r,"moss_calibrate",{domain:"finance"}).evaluatedN,0);
}));
test("deterioration is reported from trusted same-path observations",()=>fixture((r,clock,advance)=>{
 for(let i=0;i<10;i++){observation(r,scenario(),clock,i<5?1:-1);advance()}
 const p=direct(r.screen(scenario()));assert.equal(p.drift.warning,true);
 assert.equal(p.drift.priorMean,1);assert.equal(p.drift.recentMean,-1);
}));
