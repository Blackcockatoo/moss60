import test from "node:test";
import assert from "node:assert/strict";
import {generateKeyPairSync} from "node:crypto";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {AXES} from "../agent-runtime/runtime.mjs";
import {openProtected} from "../agent-runtime/protected-runtime.mjs";
import {signEnvelope,registry,verifyEnvelope,canonical} from "../agent-runtime/synapse.mjs";
const now="2026-01-01T00:00:00.000Z",key="cd".repeat(32);
const scenario={domain:"engineering",title:"Recovery",severity:.5,brief:Object.fromEntries(AXES.map(a=>[a,"Fixture"])),options:[{name:"Canary",allowed:true,benefit:.7,evidence:.7,risk:.3,cost:.3},{name:"Direct",allowed:true,benefit:.7,evidence:.7,risk:.3,cost:.3},{name:"Forbidden",allowed:false,benefit:1,evidence:1,risk:0,cost:0}]};
function fixture(fn){
 const agents=[],priv=new Map();
 for(const [id,role,sourceGroup,permissions,domains] of [
 ["red","red","group-red",["submit","propose"],["engineering"]],
 ["blue","blue","group-blue",["review","challenge"],["engineering"]],
 ["black","black","group-black",["review","resolve"],["engineering"]],
 ["blue2","blue","group-blue2",["challenge"],["engineering"]],
 ["outside","red","outside",["submit","propose"],["finance"]]]){
  const k=generateKeyPairSync("ed25519");priv.set(id,k.privateKey.export({type:"pkcs8",format:"pem"}));agents.push({id,role,sourceGroup,permissions,domains,publicKey:k.publicKey.export({type:"spki",format:"pem"})});
 }
 const raw={audience:"test-ledger",agents},dir=mkdtempSync(join(tmpdir(),"synapse-")),path=join(dir,"db.sqlite");
 const sign=(agent,action,body,extra={})=>signEnvelope({audience:raw.audience,agent,action,body,privateKey:priv.get(agent),issuedAt:now,...extra});
 let r=openProtected({path,key,clock:()=>now,agentRegistry:raw});
 const env={get r(){return r},raw,sign,reopen(reg=raw){r.close();r=openProtected({path,key,clock:()=>now,agentRegistry:reg});return r}};
 try{fn(env)}finally{r.close();rmSync(dir,{recursive:true,force:true})}
}
const fact={kind:"fact",domain:"engineering",subject:"backup",value:true,reference:"fixture",observedAt:now,expiresAt:"2027-01-01T00:00:00.000Z"};
function evidence(r,sign){
 const id=r.writeSigned(sign("red","submit",fact)).id;
 for(const a of ["blue","black"])r.writeSigned(sign(a,"review",{id,reference:"fixture",verdict:"approve"}));
 return id;
}
test("signed message validation, key uniqueness, canonicalization",()=>fixture(({raw,sign})=>{
 const reg=registry(raw),e=sign("red","submit",fact);assert.equal(verifyEnvelope(reg,e,now).agent.id,"red");
 assert.throws(()=>verifyEnvelope(reg,{...e,body:{...fact,value:false}},now));
 assert.throws(()=>verifyEnvelope(reg,{...e,audience:"another"},now));
 assert.throws(()=>verifyEnvelope(reg,sign("red","submit",fact,{issuedAt:"2025-01-01T00:00:00.000Z"}),now));
 assert.throws(()=>registry({...raw,agents:[...raw.agents,{...raw.agents[0],id:"copy"}]}));
 assert.equal(canonical({z:1,a:2}),canonical({a:2,z:1}));
 assert.throws(()=>canonical(JSON.parse('{"__proto__":1}')));
}));
test("signed ingress stays quarantined, rejects replay, impersonation and domain violations",()=>fixture(e=>{
 const {r,sign}=e,packet=sign("red","submit",fact),id=r.writeSigned(packet).id;
 assert.equal(r.inspect({id}).status,"quarantined");
 assert.equal(r.inspect({id}).submitter,"red");
 assert.throws(()=>r.writeSigned(packet));
 assert.throws(()=>r.writeSigned(sign("red","submit",{...fact,submitter:"other"})));
 assert.throws(()=>r.writeSigned(sign("outside","submit",fact)));
 assert.throws(()=>r.writeSigned(sign("red","review",{id,reference:"x",verdict:"approve"})));
 r.writeSigned(sign("blue","review",{id,reference:"fixture",verdict:"approve"}));
 assert.equal(r.inspect({id}).status,"quarantined");
 r.writeSigned(sign("black","review",{id,reference:"fixture",verdict:"approve"}));
 assert.equal(r.inspect({id}).status,"trusted");
 const next=e.reopen();assert.throws(()=>next.writeSigned(packet));assert.equal(next.recall({domain:"engineering"}).records.length,1);
}));
test("council requires scoped roles, trusted evidence, challenge and resolution",()=>fixture(({r,sign})=>{
 const id=evidence(r,sign),decisionId=r.write("decision",scenario).id;
 const p={decisionId,pathway:"Direct",rationale:"fixture",evidence:[id]};
 assert.throws(()=>r.writeSigned(sign("red","propose",{...p,pathway:"Forbidden"})));
 assert.throws(()=>r.writeSigned(sign("red","propose",{...p,evidence:["missing"]})));
 const proposalId=r.writeSigned(sign("red","propose",p)).id;
 const base={decisionId,proposalId,rationale:"fixture",evidence:[id]};
 assert.throws(()=>r.writeSigned(sign("black","resolve",base)));
 r.writeSigned(sign("blue","challenge",{...base,verdict:"accept"}));
 assert.equal(r.council({decisionId}).recommendation,null);
 r.writeSigned(sign("black","resolve",base));assert.equal(r.council({decisionId}).recommendation,"Direct");
 assert.equal(r.rehearse(scenario).selected,"Canary");
 r.writeSigned(sign("blue2","challenge",{...base,verdict:"object"}));
 assert.equal(r.council({decisionId}).recommendation,null);
}));
test("evidence revocation and disabled identity invalidate council advice",()=>fixture(e=>{
 const {r,sign,raw}=e,id=evidence(r,sign),decisionId=r.write("decision",scenario).id;
 const proposalId=r.writeSigned(sign("red","propose",{decisionId,pathway:"Direct",rationale:"fixture",evidence:[id]})).id;
 const base={decisionId,proposalId,rationale:"fixture",evidence:[id]};
 r.writeSigned(sign("blue","challenge",{...base,verdict:"accept"}));r.writeSigned(sign("black","resolve",base));
 assert.equal(r.council({decisionId}).recommendation,"Direct");
 const disabled={...raw,agents:raw.agents.map(a=>a.id==="black"?{...a,enabled:false}:a)};
 const next=e.reopen(disabled);assert.equal(next.council({decisionId}).recommendation,null);
 assert.throws(()=>next.writeSigned(sign("black","review",{id,reference:"x",verdict:"reject"})));
 const restored=e.reopen();restored.write("revoke",{id,operator:"operator",reason:"invalidated"});assert.equal(restored.council({decisionId}).recommendation,null);
}));
