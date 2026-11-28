// AION — temporal projections and isolated sensitivity experiments.
import {validate,evaluate} from "./runtime.mjs";
function createAion({validate,evaluate,project}){
 const norm=(v,max=120)=>{if(typeof v!=="string"||!v.trim()||v.length>max)throw Error("Invalid text");return v.trim().toLowerCase().replace(/\s+/g," ")};
 const fields=(v,req,opt=[])=>{if(!v||typeof v!=="object"||Array.isArray(v)||req.some(k=>!Object.hasOwn(v,k))||Object.keys(v).some(k=>![...req,...opt].includes(k)))throw Error("Invalid fields")};
 const iso=v=>{if(typeof v!=="string"||!Number.isFinite(Date.parse(v))||new Date(v).toISOString()!==v)throw Error("Canonical UTC timestamp required");return v};
 const range=(x,min,max)=>{if(!Number.isFinite(x)||x<min||x>max)throw Error("Number outside bounds");return x};
 const int=(x,min,max)=>{if(!Number.isInteger(x))throw Error("Integer required");return range(x,min,max)};
 function snapshot(events,current,point){
  fields(point,["at"],["throughSeq"]);const at=iso(point.at);
  if(at>current.asOf)throw Error("Future historical cutoff");
  const available=events.filter(e=>e.at<=at).length,seq=int(point.throughSeq??available,0,available);
  const prefix=events.slice(0,seq);
  return {state:project(prefix,at),cutoff:{at,throughSeq:seq,availableAtTime:available},prefix};
 }
 function decisionSnapshot(events,current,id){
  const i=events.findIndex(e=>e.type==="decision"&&e.payload.id===id);
  if(i<0)throw Error("Unknown decision");
  return snapshot(events,current,{at:events[i].at,throughSeq:i});
 }
 const scoped=(s,d)=>[...s.claims.values()].filter(c=>c.domain===d);
 const counts=claims=>{const c={};for(const x of claims)c[x.status]=(c[x.status]||0)+1;return c};
 function timeline({events,current},input){
  fields(input,["domain","from","to"],["subject","limit"]);const d=norm(input.domain,80),subject=input.subject===undefined?null:norm(input.subject,200),limit=int(input.limit??100,1,200);
  const a=snapshot(events,current,input.from),b=snapshot(events,current,input.to);
  if(a.cutoff.at>b.cutoff.at||a.cutoff.throughSeq>b.cutoff.throughSeq)throw Error("Reversed interval");
  const filter=s=>scoped(s,d).filter(c=>subject===null||c.subject===subject),left=filter(a.state),right=filter(b.state),am=new Map(left.map(c=>[c.id,c])),bm=new Map(right.map(c=>[c.id,c]));
  const changes=[...new Set([...am.keys(),...bm.keys()])].map(id=>({id,from:am.get(id)?.status??"not-recorded",to:bm.get(id)?.status??"not-recorded"})).filter(x=>x.from!==x.to);
  return {domain:d,from:{...a.cutoff,counts:counts(left)},to:{...b.cutoff,counts:counts(right)},changeCount:changes.length,changes:changes.slice(0,limit),truncated:changes.length>limit,warning:"Historical status at event cutoff, not current truth. Only endpoint changes are reported; intermediate reversals may be absent."};
 }
 function history(s,d){
  return scoped(s,d).filter(c=>c.kind==="outcome"&&c.status==="trusted").map(c=>{
   const dec=s.decisions.get(c.subject),o=dec?.scenario.options.find(o=>o.allowed&&norm(o.name)===c.pathway);
   if(!o)throw Error("Outcome missing eligible decision");
   return {id:c.id,domain:d,pathway:o.name,reward:c.value,observed:c.observedAt};
  });
 }
 function temporalScore(s,raw,halfLifeDays){
  const scenario=validate(raw),h=history(s,norm(scenario.domain,80)),now=Date.parse(s.asOf),decayed=h.map(r=>({...r,reward:r.reward*Math.pow(.5,Math.max(0,now-Date.parse(r.observed))/86400000/halfLifeDays)}));
  const ordinary=evaluate(scenario,h),weighted=evaluate(scenario,decayed);
  return {asOf:s.asOf,historyN:h.length,ordinary,decayed:weighted,halfLifeDays,warning:"Age attenuates reward magnitude only; eligibility is unchanged. Experimental heuristic, not validated temporal prediction."};
 }
 function compareDecision({events,current},input){
  fields(input,["domain","decisionId"],["halfLifeDays"]);const d=norm(input.domain,80),dec=current.decisions.get(input.decisionId);
  if(!dec||norm(dec.scenario.domain,80)!==d)throw Error("Decision unavailable in domain");
  const past=decisionSnapshot(events,current,dec.id),halfLifeDays=range(input.halfLifeDays??90,1,3650);
  const before=temporalScore(past.state,dec.scenario,halfLifeDays),now=temporalScore(current,dec.scenario,halfLifeDays);
  return {domain:d,decisionId:dec.id,cutoff:past.cutoff,recordedRecommendation:dec.recommendation,before,now,warning:"Same fixed original scenario evaluated with historical vs current evidence. Current outcomes may include this decision's own outcome; not a prospective performance estimate."};
 }
 function counterfactual(current,input){
  fields(input,["scenario","variants"],["halfLifeDays"]);const baseline=validate(input.scenario),halfLifeDays=range(input.halfLifeDays??90,1,3650);
  if(!Array.isArray(input.variants)||input.variants.length<1||input.variants.length>8)throw Error("Variant limit");
  const base=temporalScore(current,baseline,halfLifeDays),seen=new Set();
  const variants=input.variants.map(v=>{
   fields(v,["name"],["severity","options","assumption"]);const name=norm(v.name,80);if(seen.has(name))throw Error("Duplicate variant");seen.add(name);
   const sc=JSON.parse(JSON.stringify(baseline));
   if(v.severity!==undefined)sc.severity=range(v.severity,0,1);
   if(v.assumption!==undefined){if(typeof v.assumption!=="string"||!v.assumption.trim()||v.assumption.length>500)throw Error("Invalid assumption");sc.brief.ASSUMPTION=v.assumption}
   if(v.options!==undefined){
    if(!Array.isArray(v.options)||v.options.length>12)throw Error("Invalid option patches");const patched=new Set();
    for(const p of v.options){fields(p,["name"],["allowed","benefit","evidence","risk","cost"]);const key=norm(p.name),o=sc.options.find(x=>norm(x.name)===key);
     if(!o||patched.has(key))throw Error("Invalid or duplicate option patch");patched.add(key);
     if(p.allowed!==undefined){if(typeof p.allowed!=="boolean"||p.allowed&&!o.allowed)throw Error("Cannot relax hard constraint");o.allowed=p.allowed}
     for(const k of ["benefit","evidence","risk","cost"])if(p[k]!==undefined)o[k]=range(p[k],0,1);
    }
   }
   return {name:v.name,scenario:sc,result:temporalScore(current,sc,halfLifeDays)};
  });
  return {kind:"hypothetical-only",baseline:base,variants,productionPromotion:false,warning:"Sensitivity analysis of supplied assumptions and scores; no causal or outcome prediction. Assumption text alone does not change the numeric rubric. No writes or authorization."};
 }
 function causal(input){
  fields(input,["nodes","interventions"]);
  if(!Array.isArray(input.nodes)||!input.nodes.length||input.nodes.length>24||!Array.isArray(input.interventions)||input.interventions.length>12)throw Error("Model bounds");
  const key=v=>{if(typeof v!=="string"||!/^[a-zA-Z0-9_-]{1,60}$/.test(v))throw Error("Invalid variable");return v};
  const map=new Map();
  for(const n of input.nodes){fields(n,["id","intercept","parents"]);const id=key(n.id);if(map.has(id)||!Array.isArray(n.parents)||n.parents.length>12)throw Error("Invalid model node");
   const seen=new Set(),parents=n.parents.map(p=>{fields(p,["id","coefficient"]);const id=key(p.id);if(seen.has(id))throw Error("Duplicate parent");seen.add(id);return {id,coefficient:range(p.coefficient,-10,10)}});
   map.set(id,{id,intercept:range(n.intercept,-100000,100000),parents});
  }
  for(const n of map.values())for(const p of n.parents)if(!map.has(p.id)||p.id===n.id)throw Error("Invalid parent");
  const pending=new Set(map.keys()),order=[];
  while(pending.size){const ready=[...pending].filter(id=>map.get(id).parents.every(p=>!pending.has(p.id))).sort();if(!ready.length)throw Error("Causal model contains cycle");for(const id of ready){order.push(id);pending.delete(id)}}
  function solve(overrides){const values=new Map();for(const id of order){const n=map.get(id),value=overrides.has(id)?overrides.get(id):n.intercept+n.parents.reduce((a,p)=>a+p.coefficient*values.get(p.id),0);if(!Number.isFinite(value)||Math.abs(value)>1e12)throw Error("Model exceeds numerical bound");values.set(id,value)}return Object.fromEntries(values)}
  const overrides=new Map();for(const p of input.interventions){fields(p,["id","value"]);const id=key(p.id);if(!map.has(id)||overrides.has(id))throw Error("Invalid intervention");overrides.set(id,range(p.value,-100000,100000))}
  const baseline=solve(new Map()),intervened=solve(overrides);
  return {kind:"hypothetical-only",order,baseline,intervened,difference:Object.fromEntries(order.map(id=>[id,intervened[id]-baseline[id]])),productionPromotion:false,warning:"Deterministic user-specified linear structural equations; intervention replaces an equation. No causal identification, fitted parameters or evidence of real-world effects."};
 }
 return {snapshot,decisionSnapshot,timeline,temporalScore,compareDecision,counterfactual,causal};
}
export {createAion};
export const aionFor=policy=>createAion({validate,evaluate,project:(events,at)=>policy.project(events,at)});
