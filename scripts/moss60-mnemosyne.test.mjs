import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {AXES} from "../agent-runtime/runtime.mjs";
import {openProtected,callProtected,PROTECTED_TOOLS} from "../agent-runtime/protected-runtime.mjs";
const key="ad".repeat(32);
const graph={nodes:[{id:"plan",glyph:"PLAN"},{id:"risk",glyph:"RISK"},{id:"goal",glyph:"OBJECTIVE"}],edges:[{from:"plan",to:"risk",relation:"requires"},{from:"plan",to:"goal",relation:"supports"}]};
const renamed={nodes:[{id:"x",glyph:"RISK"},{id:"y",glyph:"PLAN"},{id:"z",glyph:"OBJECTIVE"}],edges:[{from:"y",to:"z",relation:"supports"},{from:"y",to:"x",relation:"requires"}]};
const scenario=domain=>({domain,title:"Recovery",severity:.5,brief:Object.fromEntries(AXES.map(a=>[a,"Fixture"])),options:[{name:"Direct",allowed:true,benefit:.7,evidence:.7,risk:.3,cost:.3},{name:"Canary",allowed:true,benefit:.8,evidence:.8,risk:.2,cost:.2},{name:"Forbidden",allowed:false,benefit:1,evidence:1,risk:0,cost:0}]});
function fixture(fn){
 const dir=mkdtempSync(join(tmpdir(),"moss60-mnemosyne-")),path=join(dir,"memory.sqlite");let now=Date.UTC(2026,0,1),r;
 const clock=()=>new Date(now).toISOString(),open=(readOnly=false)=>openProtected({path,key,clock,readOnly,analogyDomains:["engineering","logistics"]});
 r=open();try{fn({get r(){return r},clock,advance(days){now+=days*86400000},reopen(readOnly=false){r.close();r=open(readOnly);return r}})}finally{r.close();rmSync(dir,{recursive:true,force:true})}
}
function reviewed(r,clock,claim,approve=true){
 const id=r.write("submit",{submitter:"origin",sourceGroup:"origin",reference:"fixture",observedAt:clock(),expiresAt:"2030-01-01T00:00:00.000Z",...claim}).id;
 if(approve)for(const reviewer of ["a","b"])r.write("review",{id,reviewer,sourceGroup:reviewer,reference:"fixture",verdict:"approve"});
 return id;
}
function fact(r,clock,domain,subject="backup",dependencies=[]){return reviewed(r,clock,{kind:"fact",domain,subject,value:true,dependencies})}
function episode(r,clock,domain,evidence,reward=-1,approve=true){
 const decisionId=r.write("episode",{scenario:scenario(domain),representations:[{pathway:"Direct",graph,evidence}]}).id;
 const claimId=reviewed(r,clock,{kind:"outcome",domain,subject:decisionId,value:reward,pathway:"Direct",category:"dependency"},approve);
 return {decisionId,claimId};
}
test("graph evidence must be trusted, same-domain and attached to eligible options before decision",()=>fixture(({r,clock})=>{
 const e=fact(r,clock,"engineering"),pending=reviewed(r,clock,{kind:"fact",domain:"engineering",subject:"pending",value:true},false);
 const write=(domain,pathway,evidence,g=graph)=>r.write("episode",{scenario:scenario(domain),representations:[{pathway,graph:g,evidence}]});
 const before=r.integrity().head;
 assert.throws(()=>write("engineering","Forbidden",[e]));
 assert.throws(()=>write("engineering","Direct",[pending]));
 assert.throws(()=>write("logistics","Direct",[e]));
 assert.throws(()=>write("engineering","Direct",[e],{...graph,edges:[...graph.edges,{from:"risk",to:"plan",relation:"requires"}]}));
 assert.deepEqual(r.integrity().head,before);
 assert.equal(write("engineering","Direct",[e]).event,"decision");
}));
test("structural recall survives node renaming and reconstructs provenance; no writes",()=>fixture(e=>{
 const {r,clock}=e,root=fact(r,clock,"engineering"),child=fact(r,clock,"engineering","restore",[root]);
 const observed=episode(r,clock,"engineering",[child],-1);
 episode(r,clock,"engineering",[child],1,false);
 const head=r.integrity().head,report=callProtected(r,"moss_associate",{domain:"engineering",graph:renamed});
 assert.equal(report.matchCount,1);assert.equal(report.matches[0].structural,1);assert.equal(report.matches[0].claimId,observed.claimId);
 const ancestry=callProtected(r,"moss_genealogy",{domain:"engineering",claimId:observed.claimId});
 assert.equal(ancestry.context.decisionId,observed.decisionId);
 assert.deepEqual(new Set(ancestry.records.map(x=>x.id)),new Set([observed.claimId,child,root]));
 assert.equal(callProtected(r,"moss_associate",{domain:"logistics",graph}).matchCount,0);
 assert.throws(()=>r.genealogy({domain:"logistics",claimId:observed.claimId}));
 assert.deepEqual(r.integrity().head,head);assert.equal(PROTECTED_TOOLS.length,17);
 const next=e.reopen();assert.equal(next.associate({domain:"engineering",graph}).matchCount,1);
 next.write("revoke",{id:root,operator:"operator",reason:"invalidated fixture"});
 assert.equal(next.associate({domain:"engineering",graph}).matchCount,0);
 assert.equal(next.genealogy({domain:"engineering",claimId:observed.claimId}).context,null);
}));
test("consolidation and age-based archive preserve the original ledger",()=>fixture(e=>{
 const {r,clock}=e,root=fact(r,clock,"engineering");
 episode(r,clock,"engineering",[root],-1);episode(r,clock,"engineering",[root],1);
 const before=r.integrity().head,g=r.consolidate({domain:"engineering"}).groups[0];
 assert.equal(g.n,2);assert.equal(g.failures,1);assert.equal(g.meanReward,0);
 e.advance(181);assert.equal(r.associate({domain:"engineering",graph}).matchCount,0);
 assert.equal(r.associate({domain:"engineering",graph,includeArchive:true}).matchCount,2);
 assert.equal(r.consolidate({domain:"engineering"}).archivedInWindow,2);
 assert.equal(r.consolidate({domain:"engineering",includeArchive:true}).groups[0].active,0);
 assert.deepEqual(r.integrity().head,before);
}));
test("cross-domain analogy requires operator scope and returns only aggregates",()=>fixture(e=>{
 const {r,clock}=e,root=fact(r,clock,"logistics");
 for(let i=0;i<3;i++)episode(r,clock,"logistics",[root],i===0?-1:1);
 const req={targetDomain:"engineering",sourceDomains:["logistics"],graph:renamed};
 assert.equal(r.associate({domain:"engineering",graph}).matchCount,0);
 const a=r.analogy(req);assert.equal(a.productionPromotion,false);assert.equal(a.domains[0].matchCount,3);
 assert.deepEqual(Object.keys(a.domains[0]).sort(),["domain","status","matchCount","meanStructural","truncated"].sort());
 assert.throws(()=>r.analogy({...req,sourceDomains:["private"]}));
 assert.throws(()=>callProtected(r,"moss_analogy",req));
 const ro=e.reopen(true);assert.throws(()=>ro.analogy(req));assert.equal(ro.associate({domain:"logistics",graph}).matchCount,3);
}));
test("legacy decisions are not retroactively represented",()=>fixture(({r,clock})=>{
 const d=r.write("decision",scenario("engineering")).id;
 reviewed(r,clock,{kind:"outcome",domain:"engineering",subject:d,value:1,pathway:"Direct",category:"execution"});
 const a=r.associate({domain:"engineering",graph});assert.equal(a.matchCount,0);assert.equal(a.excluded.withoutGraph,1);
}));
