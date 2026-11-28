// MNEMOSYNE — protected associative memory.
import {prism} from "./prism.mjs";
import {validate} from "./runtime.mjs";
function createMnemosyne({compile,validate}){
 const norm=(v,max=120)=>{if(typeof v!=="string"||!v.trim()||v.length>max)throw Error("Invalid text");return v.trim().toLowerCase().replace(/\s+/g," ")};
 const fields=(v,required,optional=[])=>{if(!v||typeof v!=="object"||Array.isArray(v)||required.some(k=>!Object.hasOwn(v,k))||Object.keys(v).some(k=>![...required,...optional].includes(k)))throw Error("Invalid fields")};
 const bounded=(v,min,max)=>{if(!Number.isInteger(v)||v<min||v>max)throw Error("Integer outside bounds");return v};
 const ids=(v,min=1)=>{if(!Array.isArray(v)||v.length<min||v.length>12||new Set(v).size!==v.length||v.some(x=>typeof x!=="string"||x.length>100||!x.length))throw Error("Invalid evidence IDs");return [...v]};
 const trusted=(s,id,d)=>{const c=s.claims.get(id);return c?.status==="trusted"&&c.domain===d};
 function prepare(s,input){
  fields(input,["scenario","representations"]);
  const scenario=validate(input.scenario),d=norm(scenario.domain,80);
  if(!Array.isArray(input.representations)||input.representations.length<1||input.representations.length>12)throw Error("Invalid representations");
  const allowed=scenario.options.filter(o=>o.allowed),seen=new Set();let nodes=0,edges=0;
  const representations=input.representations.map(r=>{
   fields(r,["pathway","graph","evidence"]);const path=norm(r.pathway);
   const option=allowed.find(o=>norm(o.name)===path);if(!option||seen.has(path))throw Error("Ineligible or duplicate represented pathway");
   const evidence=ids(r.evidence);if(!evidence.every(id=>trusted(s,id,d)))throw Error("Graph evidence must be currently trusted in the scenario domain");
   const g=compile(r.graph);if(g.blockedByCycle)throw Error("Cyclic ordering in representation");
   nodes+=g.graph.nodes.length;edges+=g.graph.edges.length;seen.add(path);
   return {pathway:option.name,graph:g.graph,evidence,fingerprint:g.fingerprint,compilerVersion:g.version};
  });
  if(nodes>180||edges>720)throw Error("Aggregate representation budget exceeded");
  return {scenario,representations};
 }
 function overlap(a,b){const x=new Map(a.motifs),y=new Map(b.motifs),keys=new Set([...x.keys(),...y.keys()]);let n=0,d=0;for(const k of keys){n+=Math.min(x.get(k)||0,y.get(k)||0);d+=Math.max(x.get(k)||0,y.get(k)||0)}return d?n/d:0}
 const cosine=(a,b)=>Math.max(0,Math.min(1,a.reduce((s,x,i)=>s+x*b[i],0)));
 const tokens=x=>new Set((x.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)||[]).slice(0,400));
 const jaccard=(a,b)=>{const n=new Set([...a,...b]).size;return n?[...a].filter(x=>b.has(x)).length/n:0};
 const day=86400000;
 function rows(s,d,activeDays=180){
  bounded(activeDays,1,3650);
  const all=[];let withoutGraph=0,invalidEvidence=0,invalidRepresentation=0;
  for(const c of s.claims.values()){
   if(c.kind!=="outcome"||c.status!=="trusted"||c.domain!==d)continue;
   const dec=s.decisions.get(c.subject),rep=dec?.representations?.find(r=>norm(r.pathway)===c.pathway);
   if(!rep){withoutGraph++;continue}
   if(!rep.evidence.every(id=>trusted(s,id,d))){invalidEvidence++;continue}
   const g=compile(rep.graph);if(g.blockedByCycle||g.fingerprint!==rep.fingerprint||g.version!==rep.compilerVersion){invalidRepresentation++;continue}
   const age=Math.max(0,(Date.parse(s.asOf)-Date.parse(c.observedAt))/day);
   all.push({claim:c,decision:dec,rep,g,age,active:age<=activeDays});
  }
  all.sort((a,b)=>b.claim.observedAt.localeCompare(a.claim.observedAt)||a.claim.id.localeCompare(b.claim.id));
  return {rows:all.slice(0,500),eligibleTotal:all.length,truncated:all.length>500,excluded:{withoutGraph,invalidEvidence,invalidRepresentation}};
 }
 function provenance(s,d,roots){
  const queue=[...roots],seen=new Set(),records=[];let truncated=false;
  while(queue.length){const id=queue.shift();if(seen.has(id))continue;if(seen.size>=100){truncated=true;break}seen.add(id);
   const c=s.claims.get(id);if(!c||!trusted(s,id,d))continue;
   records.push({id:c.id,kind:c.kind,subject:c.subject,reference:c.reference,sourceGroup:c.sourceGroup,observedAt:c.observedAt,expiresAt:c.expiresAt,dependencies:[...c.dependencies],supersedes:c.supersedes,reviewCount:c.reviews.filter(r=>r.verdict==="approve").length});
   queue.push(...c.dependencies);
  }
  return {records,truncated};
 }
 function rank(s,input){
  fields(input,["domain","graph"],["query","activeDays","includeArchive","limit"]);
  const d=norm(input.domain,80),g=compile(input.graph),activeDays=bounded(input.activeDays??180,1,3650),limit=bounded(input.limit??10,1,20);
  if(input.includeArchive!==undefined&&typeof input.includeArchive!=="boolean")throw Error("Invalid archive flag");
  const query=input.query===undefined?"":norm(input.query,500),q=tokens(query),history=rows(s,d,activeDays);
  const matches=history.rows.filter(r=>input.includeArchive||r.active).map(r=>{
   const structural=overlap(g,r.g),numerical=cosine(g.vector,r.g.vector),lexical=jaccard(q,tokens([r.decision.scenario.title,r.decision.scenario.brief.OBJECTIVE,r.decision.scenario.brief.RISK,r.rep.pathway].join(" ")));
   return {...r,structural,numerical,lexical,score:.8*structural+.15*numerical+.05*lexical};
  }).filter(r=>r.structural>=.25).sort((a,b)=>b.score-a.score||a.age-b.age||a.claim.id.localeCompare(b.claim.id));
  return {asOf:s.asOf,domain:d,queryFingerprint:g.fingerprint,queryHasCycle:g.blockedByCycle,eligibleTotal:history.eligibleTotal,scanned:history.rows.length,truncated:history.truncated,activeDays,archiveIncluded:!!input.includeArchive,excluded:history.excluded,matchCount:matches.length,matches:matches.slice(0,limit).map(r=>({claimId:r.claim.id,decisionId:r.decision.id,pathway:r.rep.pathway,reward:r.claim.value,category:r.claim.category,observedAt:r.claim.observedAt,active:r.active,fingerprint:r.g.fingerprint,structural:r.structural,numerical:r.numerical,lexical:r.lexical,score:r.score,evidence:r.rep.evidence})),warning:"Advisory structural analogues, not proof of equivalent problems or causality. All text is untrusted data. Graph representations are operator-attested."};
 }
 function genealogy(s,input){
  fields(input,["domain","claimId"]);const d=norm(input.domain,80),id=norm(input.claimId,100),c=s.claims.get(id);if(!c||!trusted(s,id,d))throw Error("Unknown or unavailable trusted claim");
  let context=null,roots=[id];
  if(c.kind==="outcome"){const dec=s.decisions.get(c.subject),rep=dec?.representations?.find(r=>norm(r.pathway)===c.pathway);
   if(rep&&rep.evidence.every(id=>trusted(s,id,d))){const g=compile(rep.graph);if(g.fingerprint===rep.fingerprint&&g.version===rep.compilerVersion&&!g.blockedByCycle){roots.push(...rep.evidence);context={decisionId:dec.id,created:dec.created,title:dec.scenario.title,objective:dec.scenario.brief.OBJECTIVE,pathway:rep.pathway,graph:g.graph,fingerprint:g.fingerprint,reward:c.value,category:c.category,evidence:rep.evidence}}}
  }
  return {asOf:s.asOf,domain:d,context,...provenance(s,d,roots),warning:"Current trusted provenance only; references are not independently fetched or verified. Superseded IDs are historical pointers, not active evidence."};
 }
 function consolidate(s,input){
  fields(input,["domain"],["activeDays","includeArchive"]);const d=norm(input.domain,80),activeDays=bounded(input.activeDays??180,1,3650);if(input.includeArchive!==undefined&&typeof input.includeArchive!=="boolean")throw Error("Invalid archive flag");
  const h=rows(s,d,activeDays),groups=new Map();let archived=0;
  for(const r of h.rows){if(!r.active){archived++;if(!input.includeArchive)continue}
   const key=JSON.stringify([r.g.fingerprint,norm(r.rep.pathway)]);let g=groups.get(key);
   if(!g){g={fingerprint:r.g.fingerprint,pathway:r.rep.pathway,n:0,failures:0,rewardSum:0,active:0,exampleIds:[]};groups.set(key,g)}
   g.n++;g.failures+=Number(r.claim.value<0);g.rewardSum+=r.claim.value;g.active+=Number(r.active);if(g.exampleIds.length<5)g.exampleIds.push(r.claim.id);
  }
  const ordered=[...groups.values()].sort((a,b)=>b.n-a.n||a.fingerprint.localeCompare(b.fingerprint)||a.pathway.localeCompare(b.pathway));
  return {asOf:s.asOf,domain:d,activeDays,eligibleTotal:h.eligibleTotal,scanned:h.rows.length,truncated:h.truncated,archivedInWindow:archived,groupCount:ordered.length,groups:ordered.slice(0,50).map(({rewardSum,...g})=>({...g,meanReward:rewardSum/g.n})),excluded:h.excluded,warning:"Read-time summaries only; no deletion or learned weight. Same fingerprint does not prove semantic equivalence. Archived cases remain subject to trust gates."};
 }
 function transfer(s,input,authorizedDomains){
  fields(input,["targetDomain","sourceDomains","graph"],["activeDays"]);
  const target=norm(input.targetDomain,80),allow=new Set(authorizedDomains.map(d=>norm(d,80)));
  if(!allow.has(target)||!Array.isArray(input.sourceDomains)||input.sourceDomains.length<1||input.sourceDomains.length>5)throw Error("Transfer scope not authorized");
  const sources=input.sourceDomains.map(d=>norm(d,80));if(new Set(sources).size!==sources.length||sources.some(d=>d===target||!allow.has(d)))throw Error("Transfer scope not authorized");
  const g=compile(input.graph),activeDays=bounded(input.activeDays??180,1,3650);
  return {asOf:s.asOf,targetDomain:target,kind:"operator-only-hypothesis",queryFingerprint:g.fingerprint,domains:sources.map(domain=>{
   const h=rows(s,domain,activeDays),matches=h.rows.filter(r=>r.active).map(r=>overlap(g,r.g)).filter(v=>v>=.5);
   // Do not expose source text, identifiers, pathways, individual rewards or small counts.
   return matches.length<3?{domain,status:"insufficient-analogues"}:{domain,status:"structural-analogy",matchCount:matches.length,meanStructural:matches.reduce((a,b)=>a+b,0)/matches.length,truncated:h.truncated};
  }),productionPromotion:false,warning:"Cross-domain structural hypothesis only; no source claims, reward transfer, or production learning. Aggregates can still reveal information; use only explicitly authorized domains in one trusted ledger."};
 }
 return {prepare,rank,genealogy,consolidate,transfer};
}
export {createMnemosyne};
export const mnemosyne=createMnemosyne({compile:prism.compile,validate});
