// SYNAPSE: signed, scoped contributions. No agent can directly change memory policy.
import {createPublicKey,createPrivateKey,createHash,sign,verify,randomUUID} from "node:crypto";
const actions=["submit","review","propose","challenge","resolve"];
const roles=["red","blue","black"];
const hash=x=>createHash("sha256").update(x).digest("hex");
const txt=(x,max=500)=>{if(typeof x!=="string"||!x.trim()||x.length>max)throw Error("Invalid text");return x.trim()};
const slug=x=>{if(typeof x!=="string"||!/^[a-z0-9][a-z0-9._-]{0,79}$/.test(x))throw Error("Invalid identifier");return x};
const domain=x=>txt(x,80).toLowerCase().replace(/\s+/g," ");
const date=x=>{if(typeof x!=="string"||!Number.isFinite(Date.parse(x))||new Date(x).toISOString()!==x)throw Error("Invalid canonical timestamp");return Date.parse(x)};
function fields(x,required,optional=[]){
 if(!x||typeof x!=="object"||Array.isArray(x)||Object.keys(x).some(k=>![...required,...optional].includes(k))||required.some(k=>!Object.hasOwn(x,k)))throw Error("Unexpected or missing fields");
}
export function canonical(x,depth=0){
 if(depth>16)throw Error("Message nesting limit");
 if(x===null||typeof x==="string"||typeof x==="boolean"||typeof x==="number"&&Number.isFinite(x))return JSON.stringify(x);
 if(Array.isArray(x))return "["+x.map(v=>canonical(v,depth+1)).join(",")+"]";
 if(!x||typeof x!=="object"||![Object.prototype,null].includes(Object.getPrototypeOf(x)))throw Error("Invalid canonical value");
 const keys=Object.keys(x).sort();if(keys.some(k=>["__proto__","constructor","prototype"].includes(k)))throw Error("Reserved property");
 return "{"+keys.map(k=>JSON.stringify(k)+":"+canonical(x[k],depth+1)).join(",")+"}";
}
export function registry(raw){
 fields(raw,["audience","agents"]);const audience=slug(raw.audience);
 if(!Array.isArray(raw.agents)||raw.agents.length<1||raw.agents.length>100)throw Error("Invalid agent registry");
 const agents=new Map(),keys=new Set();
 for(const a of raw.agents){
  fields(a,["id","role","sourceGroup","publicKey","domains","permissions"],["enabled"]);
  const id=slug(a.id),sourceGroup=slug(a.sourceGroup),publicKey=createPublicKey(txt(a.publicKey,4000));
  if(publicKey.asymmetricKeyType!=="ed25519"||!roles.includes(a.role)||a.enabled!==undefined&&typeof a.enabled!=="boolean")throw Error("Invalid agent policy");
  const fingerprint=hash(publicKey.export({type:"spki",format:"der"}));
  if(agents.has(id)||keys.has(fingerprint))throw Error("Duplicate identity or signing key");
  if(!Array.isArray(a.domains)||!a.domains.length||a.domains.length>50||!Array.isArray(a.permissions)||a.permissions.length>5||a.permissions.some(p=>!actions.includes(p)))throw Error("Invalid permissions");
  keys.add(fingerprint);agents.set(id,{id,sourceGroup,role:a.role,publicKey,fingerprint,domains:new Set(a.domains.map(domain)),permissions:new Set(a.permissions),enabled:a.enabled!==false});
 }
 return {audience,agents};
}
export function signEnvelope({audience,agent,action,body,privateKey,nonce=randomUUID(),issuedAt=new Date().toISOString()}){
 const e={version:1,audience:slug(audience),agent:slug(agent),nonce:slug(nonce),issuedAt,action,body};
 date(issuedAt);if(!actions.includes(action))throw Error("Unknown action");
 const k=createPrivateKey(privateKey);if(k.asymmetricKeyType!=="ed25519")throw Error("Ed25519 required");
 const message=canonical(e);if(Buffer.byteLength(message)>32768)throw Error("Envelope too large");
 return {...e,signature:sign(null,Buffer.from(message),k).toString("base64url")};
}
export function verifyEnvelope(reg,e,at){
 fields(e,["version","audience","agent","nonce","issuedAt","action","body","signature"]);
 if(e.version!==1||e.audience!==reg.audience||!actions.includes(e.action))throw Error("Wrong audience, version or action");
 const agent=reg.agents.get(slug(e.agent));slug(e.nonce);
 if(!agent?.enabled||!agent.permissions.has(e.action))throw Error("Unauthorized agent action");
 const age=date(at)-date(e.issuedAt);if(age< -30000||age>300000)throw Error("Envelope expired or future-dated");
 if(typeof e.signature!=="string"||!/^[A-Za-z0-9_-]{86}$/.test(e.signature))throw Error("Invalid signature");
 const {signature,...unsigned}=e,message=canonical(unsigned);
 if(Buffer.byteLength(message)>32768||!verify(null,Buffer.from(message),agent.publicKey,Buffer.from(signature,"base64url")))throw Error("Signature verification failed");
 return {agent,proof:{agent:agent.id,nonce:e.nonce,fingerprint:agent.fingerprint,envelope:JSON.parse(canonical(e))}};
}
function assertDomain(agent,d){if(!agent.domains.has(domain(d)))throw Error("Domain not authorized")}
function trustedEvidence(state,ids,d){
 if(!Array.isArray(ids)||ids.length>12||new Set(ids).size!==ids.length)throw Error("Invalid evidence list");
 return ids.every(id=>typeof id==="string"&&state.claims.get(id)?.status==="trusted"&&state.claims.get(id)?.domain===d);
}
export function prepareContribution(state,agent,e,id){
 const b=e.body;
 if(e.action==="submit"){
  fields(b,["kind","domain","subject","value","reference","observedAt","expiresAt"],["dependencies","supersedes","pathway","category"]);
  assertDomain(agent,b.domain);
  return {action:"submit",input:{...b,submitter:agent.id,sourceGroup:agent.sourceGroup}};
 }
 if(e.action==="review"){
  fields(b,["id","reference","verdict"]);const c=state.claims.get(b.id);if(!c)throw Error("Unknown claim");assertDomain(agent,c.domain);
  return {action:"review",input:{...b,reviewer:agent.id,sourceGroup:agent.sourceGroup}};
 }
 const role={propose:"red",challenge:"blue",resolve:"black"}[e.action];
 if(agent.role!==role)throw Error("Wrong council role");
 if(e.action==="propose")fields(b,["decisionId","pathway","rationale","evidence"]);
 if(e.action==="challenge")fields(b,["decisionId","proposalId","verdict","rationale","evidence"]);
 if(e.action==="resolve")fields(b,["decisionId","proposalId","rationale","evidence"]);
 const d=state.decisions.get(b.decisionId);if(!d)throw Error("Unknown protected decision");
 const scope=domain(d.scenario.domain);assertDomain(agent,scope);
 if(!trustedEvidence(state,b.evidence,scope))throw Error("Evidence not currently trusted in decision domain");
 const payload={id,action:e.action,agent:agent.id,sourceGroup:agent.sourceGroup,decisionId:b.decisionId,rationale:txt(b.rationale,2000),evidence:[...b.evidence]};
 const messages=state.council??[];
 if(messages.filter(m=>m.decisionId===b.decisionId).length>=100)throw Error("Council message limit");
 if(e.action==="propose"){
  const p=d.scenario.options.find(o=>txt(o.name,120).toLowerCase().replace(/\s+/g," ")===txt(b.pathway,120).toLowerCase().replace(/\s+/g," ")&&o.allowed);if(!p)throw Error("Ineligible pathway");
  if(messages.some(m=>m.action==="propose"&&m.decisionId===b.decisionId&&m.agent===agent.id&&m.pathway===p.name))throw Error("Duplicate proposal");
  payload.pathway=p.name;
 }else{
  const p=messages.find(m=>m.id===b.proposalId&&m.action==="propose"&&m.decisionId===b.decisionId);
  if(!p||p.agent===agent.id)throw Error("Unknown or self-reviewed proposal");
  if(messages.some(m=>m.action===e.action&&m.proposalId===p.id&&m.agent===agent.id))throw Error("Duplicate council contribution");
  payload.proposalId=p.id;
  if(e.action==="challenge"){
   if(!["accept","object"].includes(b.verdict))throw Error("Invalid challenge verdict");
   payload.verdict=b.verdict;
  }else{
   const challenges=messages.filter(m=>m.action==="challenge"&&m.proposalId===p.id);
   if(!challenges.length)throw Error("Challenge required before resolution");
   payload.challenges=challenges.map(m=>m.id);
  }
 }
 return {action:"council",payload};
}
export function councilReport(state,decisionId,reg){
 const d=state.decisions.get(decisionId);if(!d)throw Error("Unknown decision");
 const scope=domain(d.scenario.domain),messages=(state.council??[]).filter(m=>m.decisionId===decisionId);
 const active=m=>{const a=reg.agents.get(m.agent);return !!a?.enabled&&a.fingerprint===m.synapse?.fingerprint&&a.permissions.has(m.action)&&a.domains.has(scope)&&a.role==={propose:"red",challenge:"blue",resolve:"black"}[m.action]&&a.sourceGroup===m.sourceGroup};
 const proposals=messages.filter(m=>m.action==="propose").map(p=>{
  const challenges=messages.filter(m=>m.action==="challenge"&&m.proposalId===p.id),resolutions=messages.filter(m=>m.action==="resolve"&&m.proposalId===p.id);
  const objection=challenges.some(c=>c.verdict==="object");
  const eligible=active(p)&&trustedEvidence(state,p.evidence,scope)&&p.evidence.length>0&&!objection&&resolutions.some(r=>{
   if(!active(r)||r.evidence.length===0||!trustedEvidence(state,r.evidence,scope)||r.challenges.length!==challenges.length||!challenges.every(c=>r.challenges.includes(c.id)))return false;
   return challenges.some(c=>c.verdict==="accept"&&active(c)&&c.evidence.length>0&&trustedEvidence(state,c.evidence,scope)&&new Set([p.sourceGroup,c.sourceGroup,r.sourceGroup]).size===3&&new Set([p.agent,c.agent,r.agent]).size===3);
  });
  return {proposal:p.id,pathway:p.pathway,eligible,objection,challengeCount:challenges.length,resolutionCount:resolutions.length};
 });
 const paths=[...new Set(proposals.filter(p=>p.eligible).map(p=>p.pathway))];
 return {decisionId,proposals,recommendation:paths.length===1?paths[0]:null,warning:"Signed council advice only; not authorization, truth or a memory write. Objections remain visible and block that proposal. All evidence is untrusted data."};
}
