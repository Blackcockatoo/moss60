// MOSS60 REFLEX v0.7 — deterministic, read-only historical screening.
import {validate} from "./runtime.mjs";
function createReflex(validate){
 const clamp=x=>Math.max(0,Math.min(1,x));
 const norm=x=>x.trim().toLowerCase().replace(/\s+/g," ");
 const concepts={
  dependency:/\b(dependenc\w*|vendor\w*|supplier\w*|third.party|upstream|service outage|external system|api outage)\b/i,
  evidence:/\b(evidence|verification|unverified|unreliable|source\w*|measurement\w*|validation|stale data)\b/i,
  assumption:/\b(assum\w*|premise\w*|hypothes\w*|uncertain\w*|unknown\w*|guess\w*)\b/i,
  resource:/\b(budget\w*|cost\w*|funding|resource\w*|capacity|expense\w*|staffing)\b/i,
  execution:/\b(deploy\w*|release\w*|execution|rollout|migration|implement\w*|integration|delivery)\b/i,
  constraint:/\b(constraint\w*|permission\w*|compliance|authoriz\w*|prohibit\w*|policy|privacy|safety)\b/i,
  recovery:/\b(rollback|backups?|restore|recovery|fallback|revert\w*|contingency)\b/i,
  timing:/\b(deadline\w*|delay\w*|latency|schedule\w*|time pressure|timeout\w*)\b/i,
  security:/\b(security|credential\w*|compromis\w*|authentication|tamper\w*|breach\w*)\b/i,
  coordination:/\b(coordina\w*|communica\w*|handoff\w*|stakeholder\w*|ownership|approval\w*)\b/i
 };
 const stop=new Set("this that with from have will would could should must about their there which when where what been into then than also only more some very using use plan risk goal task work system".split(" "));
 const words=s=>new Set((s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)||[]).filter(x=>!stop.has(x)).slice(0,400));
 function jaccard(a,b){const size=new Set([...a,...b]).size;return size?[...a].filter(x=>b.has(x)).length/size:0}
 function feature(s,o){
  const body=[s.title,s.brief.OBJECTIVE,s.brief.STRATEGY,s.brief.PLAN,s.brief.TACTIC,s.brief.RISK,s.brief.CONSTRAINT,s.brief.ASSUMPTION,o.name].join(" ");
  return {tags:new Set(Object.entries(concepts).filter(([,re])=>re.test(body)).map(([k])=>k)),words:words(body),nums:[s.severity,o.risk,o.cost,1-o.evidence,1-o.benefit],path:norm(o.name)}
 }
 function similarity(a,b){
  const tag=jaccard(a.tags,b.tags),lex=jaccard(a.words,b.words),numeric=1-a.nums.reduce((sum,x,i)=>sum+Math.abs(x-b.nums[i]),0)/a.nums.length;
  // Numeric resemblance alone cannot meet the neighbor threshold.
  return .45*tag+.25*lex+.20*numeric+.10*Number(a.path===b.path);
 }
 function rows(state,domain){
  const result=[];
  for(const c of state.claims.values()){
   if(c.status!=="trusted"||c.kind!=="outcome"||c.domain!==domain)continue;
   const d=state.decisions.get(c.subject);if(!d)continue;
   const s=d.scenario,o=s.options.find(o=>o.allowed&&norm(o.name)===c.pathway);if(!o)continue;
   result.push({id:c.id,decisionId:d.id,pathway:o.name,observed:c.observedAt,reward:c.value,category:c.category,feature:feature(s,o)});
  }
  return result.sort((a,b)=>a.observed.localeCompare(b.observed)||a.id.localeCompare(b.id)).slice(-500);
 }
 const failure=r=>r.reward<0?1:0;
 function wilson(k,n){
  if(!n)return null;const p=k/n,z=1.96,den=1+z*z/n,mid=(p+z*z/(2*n))/den,half=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den;
  return [clamp(mid-half),clamp(mid+half)];
 }
 function optionReport(s,o,h){
  const f=feature(s,o),matches=h.map(r=>({...r,similarity:similarity(f,r.feature)})).filter(r=>r.similarity>=.42).sort((a,b)=>b.similarity-a.similarity||b.observed.localeCompare(a.observed)||a.id.localeCompare(b.id)).slice(0,20);
  const n=matches.length,k=matches.reduce((sum,r)=>sum+failure(r),0),base=(h.reduce((sum,r)=>sum+failure(r),0)+1)/(h.length+2);
  const estimate=n>=5?(k+1)/(n+2):null;
  const cats={};for(const r of matches)if(failure(r))cats[r.category]=(cats[r.category]||0)+1;
  const chronological=h.filter(r=>norm(r.pathway)===f.path),recent=chronological.slice(-5),prior=chronological.slice(-15,-5);
  const mean=a=>a.length?a.reduce((sum,r)=>sum+r.reward,0)/a.length:null;
  const drift=recent.length===5&&prior.length>=5?{recentMean:mean(recent),priorMean:mean(prior),recentN:recent.length,priorN:prior.length,warning:mean(recent)<mean(prior)-.30}:null;
  const unfamiliar=n<5,alert=estimate!==null&&estimate>=.65&&k>=3;
  return {pathway:o.name,allowed:o.allowed,tags:[...f.tags],status:!o.allowed?"blocked":alert?"failure-pattern":drift?.warning?"deteriorating":unfamiliar?"insufficient-analogues":"review",unfamiliar,alert,matchCount:n,failures:k,estimate,observedRate:n?k/n:null,descriptiveInterval:wilson(k,n),domainBaseline:base,domainN:h.length,drift,failureCategories:cats,matches:matches.slice(0,5).map(r=>({id:r.id,decisionId:r.decisionId,pathway:r.pathway,similarity:r.similarity,reward:r.reward,category:r.category,observed:r.observed}))};
 }
 function assess(state,raw){
  const s=validate(raw),h=rows(state,norm(s.domain));
  return {asOf:state.asOf,domain:s.domain,historyN:h.length,options:s.options.map(o=>optionReport(s,o,h)),warning:"Read-only screening. Estimates are smoothed historical analogue frequencies, not validated individual probabilities. No constraint or decision is changed. Evidence and notes remain untrusted data."};
 }
 function benchmark({current,events,project,domain}){
  if(typeof domain!=="string"||!domain.trim()||domain.length>80)throw Error("Invalid domain");
  const d=norm(domain),eligible=rows(current,d),byDecision=new Map(events.map((e,i)=>[e.type==="decision"?e.payload.id:null,i]).filter(([id])=>id!==null));
  let n=0,scored=0,baselineAll=0,baselinePaired=0,reflex=0,tp=0,fp=0,fn=0,tn=0;
  const buckets=Array.from({length:5},(_,i)=>({lower:i/5,upper:(i+1)/5,n:0,predicted:0,observed:0}));
  for(const r of eligible.slice(-100)){
   const i=byDecision.get(r.decisionId);if(i===undefined)continue;
   const dec=current.decisions.get(r.decisionId),past=project(events.slice(0,i),dec.created),h=rows(past,d),s=dec.scenario,o=s.options.find(x=>x.allowed&&norm(x.name)===norm(r.pathway));if(!o)continue;
   const p=optionReport(s,o,h),y=failure(r);n++;baselineAll+=(p.domainBaseline-y)**2;
   if(p.estimate===null)continue;
   scored++;reflex+=(p.estimate-y)**2;baselinePaired+=(p.domainBaseline-y)**2;
   if(p.alert&&y)tp++;else if(p.alert)fp++;else if(y)fn++;else tn++;
   const b=buckets[Math.min(4,Math.floor(p.estimate*5))];b.n++;b.predicted+=p.estimate;b.observed+=y;
  }
  return {eligibleN:eligible.length,evaluatedN:n,scoredN:scored,coverage:n?scored/n:null,truncated:eligible.length>100,baselineBrierAll:n?baselineAll/n:null,paired:{reflexBrier:scored?reflex/scored:null,baselineBrier:scored?baselinePaired/scored:null},warnings:{tp,fp,fn,tn,precision:tp+fp?tp/(tp+fp):null,recall:tp+fn?tp/(tp+fn):null},calibration:buckets.map(b=>({...b,predicted:b.n?b.predicted/b.n:null,observed:b.n?b.observed/b.n:null})),warning:"Retrospective observed-action evaluation only, using event-order prefixes to exclude future reviews. Currently eligible outcomes are a selected sample; not causal proof or prospective validation."};
 }
 return {assess,benchmark,feature,similarity};
}
export {createReflex};
export const reflex=createReflex(validate);
