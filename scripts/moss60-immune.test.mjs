import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {DatabaseSync} from "node:sqlite";
import {AXES} from "../agent-runtime/runtime.mjs";
import {openProtected,callProtected,PROTECTED_TOOLS} from "../agent-runtime/protected-runtime.mjs";
const key="ab".repeat(32);
function fixture(fn){const dir=mkdtempSync(join(tmpdir(),"moss60-immune-")),path=join(dir,"ledger.sqlite");let ms=Date.UTC(2026,0,1);const clock=()=>new Date(ms).toISOString();let r=openProtected({path,key,clock});const env={get r(){return r},clock,advance(n=1000){ms+=n},path,reopen(opts={}){r.close();r=openProtected({path,key,clock,...opts});return r}};try{fn(env)}finally{r.close();rmSync(dir,{recursive:true,force:true})}}
const claim=(clock,extra={})=>({kind:"fact",domain:"engineering",subject:"service status",value:true,submitter:"author",sourceGroup:"origin",reference:"test fixture",observedAt:clock(),expiresAt:"2027-01-01T00:00:00.000Z",...extra});
function approve(r,id,first="reviewer1",second="reviewer2"){for(const [reviewer,sourceGroup] of [[first,"independent1"],[second,"independent2"]])r.write("review",{id,reviewer,sourceGroup,reference:"fixture evidence",verdict:"approve"})}
const scenario={domain:"engineering",title:"Recovery",severity:.5,brief:Object.fromEntries(AXES.map(a=>[a,"Fixture"])),options:[{name:"Canary",allowed:true,benefit:.7,evidence:.7,risk:.3,cost:.3},{name:"Direct",allowed:true,benefit:.7,evidence:.7,risk:.3,cost:.3},{name:"Forbidden",allowed:false,benefit:1,evidence:1,risk:0,cost:0}]};
test("quarantine, distinct reviewer identities and source groups, expiry and simulation",()=>fixture(({r,clock,advance})=>{
 const id=r.write("submit",claim(clock)).id;
 assert.equal(r.inspect({id}).status,"quarantined");
 assert.throws(()=>r.write("review",{id,reviewer:" AUTHOR ",sourceGroup:"x",reference:"x",verdict:"approve"}));
 r.write("review",{id,reviewer:"one",sourceGroup:"same",reference:"x",verdict:"approve"});
 r.write("review",{id,reviewer:"two",sourceGroup:"same",reference:"x",verdict:"approve"});
 assert.equal(r.recall({domain:"engineering"}).records.length,0);
 assert.throws(()=>r.write("review",{id,reviewer:" ONE ",sourceGroup:"different",reference:"x",verdict:"approve"}));
 r.write("review",{id,reviewer:"three",sourceGroup:"different",reference:"x",verdict:"approve"});
 assert.equal(r.inspect({id}).status,"trusted");
 const sim=r.write("submit",claim(clock,{kind:"simulation"})).id;
 assert.throws(()=>approve(r,sim));assert.equal(r.inspect({id:sim}).status,"simulated");
 advance(370*86400000);
 assert.equal(r.inspect({id}).status,"expired");assert.equal(r.recall({domain:"engineering"}).records.length,0);
}));
test("conflicts, duplicates, dependencies and explicit correction",()=>fixture(({r,clock})=>{
 const a=r.write("submit",claim(clock)).id;approve(r,a);
 const dup=r.write("submit",claim(clock)).id;approve(r,dup);assert.equal(r.inspect({id:dup}).status,"duplicate");
 const child=r.write("submit",claim(clock,{subject:"dependent",dependencies:[a]})).id;approve(r,child);
 assert.equal(r.inspect({id:child}).status,"trusted");
 const b=r.write("submit",claim(clock,{value:false,supersedes:a})).id;approve(r,b);
 assert.equal(r.inspect({id:a}).status,"disputed");assert.equal(r.inspect({id:child}).status,"dependency-blocked");
 r.write("revoke",{id:b,operator:"operator",reason:"Incorrect evidence"});assert.equal(r.inspect({id:a}).status,"trusted");
 assert.equal(r.inspect({id:child}).status,"trusted");assert.equal(r.inspect({id:b}).supersedes,a);
 assert.throws(()=>r.write("submit",claim(clock,{domain:"other",dependencies:[a]})));
}));
test("only reviewed protected outcomes affect learning, including revocation and replay",()=>fixture(({r,clock,reopen})=>{
 const d=r.write("decision",scenario).id;
 const outcome=claim(clock,{kind:"outcome",subject:d,value:1,pathway:"Direct",category:"execution"});
 assert.throws(()=>r.write("submit",{...outcome,pathway:"Forbidden"}));
 assert.throws(()=>r.write("submit",{...outcome,subject:"missing"}));
 const id=r.write("submit",outcome).id;assert.equal(r.rehearse(scenario).selected,"Canary");
 approve(r,id);assert.equal(r.rehearse(scenario).selected,"Direct");
 assert.equal(r.replay({domain:"engineering"}).adaptive.n,0);
 const next=reopen();assert.equal(next.rehearse(scenario).selected,"Direct");
 next.write("revoke",{id,operator:"operator",reason:"Outcome invalidated"});assert.equal(next.rehearse(scenario).selected,"Canary");
 assert.throws(()=>callProtected(next,"submit",outcome));assert.equal(PROTECTED_TOOLS.length,18);
}));
test("read-only opening and HMAC integrity, anchor detects truncation",()=>fixture(({r,path,clock})=>{
 const id=r.write("submit",claim(clock)).id;approve(r,id);
 const anchor=r.integrity().head;
 const ro=openProtected({path,key,clock,readOnly:true,anchor});try{assert.equal(ro.recall({domain:"engineering"}).records.length,1);assert.throws(()=>ro.write("revoke",{id,operator:"x",reason:"x"}))}finally{ro.close()}
 const attacker=new DatabaseSync(path);try{
  attacker.exec("DELETE FROM immune_events WHERE seq=3");
  assert.throws(()=>openProtected({path,key,clock,anchor}));
  attacker.exec("UPDATE immune_events SET payload='{}' WHERE seq=1");
  assert.throws(()=>r.recall({domain:"engineering"}));
 }finally{attacker.close()}
}));
