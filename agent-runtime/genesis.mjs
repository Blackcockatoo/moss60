// Project Genesis — isolated numerical evolution laboratory.
import { MOSS60 } from "../src/moss/strands.ts";
function createGenesis(strands){
 const names=["red","blue","black"],N=180,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const ids=names.flatMap((s,k)=>Array.from({length:60},(_,i)=>({id:k*60+i,strand:s,index:i,digit:Number(strands[s][i])})));
 if(names.some(s=>typeof strands[s]!=="string"||!/^\d{60}$/.test(strands[s])))throw Error("Invalid canonical strands");
 function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
 function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function topology(mode,seed){
  if(!["moss","shuffled","conventional"].includes(mode))throw Error("Unknown topology");
  const r=rng(seed),digits=names.map(s=>[...strands[s]].map(Number)),adj=Array.from({length:N},()=>new Set());
  function edge(a,b){if(a!==b){adj[a].add(b);adj[b].add(a)}}
  for(let k=0;k<3;k++)for(let i=0;i<60;i++)edge(k*60+i,k*60+(i+1)%60);
  const order=digits.map(d=>{const v=mode==="shuffled"?shuffle(d,r):d;return Array.from({length:60},(_,i)=>i).sort((a,b)=>mode==="conventional"?a-b:v[a]-v[b]||a-b)});
  for(let k=0;k<3;k++)for(let i=0;i<60;i++)edge(k*60+order[k][i],((k+1)%3)*60+order[(k+1)%3][i]);
  return adj.map(s=>[...s].sort((a,b)=>a-b));
 }
 const defaultGenome=Object.freeze({rate:.2,mix:.3,decay:.995,edgeRate:.1,risk:.25});
 function validGenome(g){if(!g||Object.keys(defaultGenome).some(k=>!Number.isFinite(g[k])||g[k]<0||g[k]>1)||g.rate===0||g.decay<.9||g.mix>.8)throw Error("Invalid genome");return Object.fromEntries(Object.keys(defaultGenome).map(k=>[k,g[k]]))}
 function makeModel(mode,genome=defaultGenome,seed=1){
  const g=validGenome(genome),adj=topology(mode,seed),v=Array.from({length:N},()=>[0,0,0]),count=Array.from({length:N},()=>[0,0,0]),weights=adj.map(a=>a.map(()=>.5)),global=[0,0,0],seen=[0,0,0];let ticks=0;
  function inspect(n,a){const local=count[n][a]?v[n][a]:global[a];let sum=0,den=0;for(let j=0;j<adj[n].length;j++){const m=adj[n][j];if(count[m][a]){sum+=weights[n][j]*v[m][a];den+=weights[n][j]}}const peer=den?sum/den:local;return clamp((1-g.mix)*local+g.mix*peer,-1,1)}
  function learn(n,a,reward){if(!Number.isInteger(n)||n<0||n>=N||!Number.isInteger(a)||a<0||a>2||!Number.isFinite(reward)||Math.abs(reward)>1)throw Error("Invalid observation");
   ticks++;for(let j=0;j<adj[n].length;j++){const m=adj[n][j];if(count[m][a])weights[n][j]=clamp((1-g.edgeRate)*weights[n][j]+g.edgeRate*(1-Math.abs(v[m][a]-reward)/2),.05,1)}
   const old=count[n][a]?v[n][a]*g.decay:global[a];v[n][a]=clamp(old+g.rate*(reward-old),-1,1);count[n][a]++;seen[a]++;global[a]+=(reward-global[a])/seen[a];
  }
  function choose(task,baseline=false){
   const candidates=task.options.filter(o=>o.allowed).map(o=>({a:o.a,score:o.signal-g.risk*o.risk+(baseline?0:.55*inspect(task.node,o.a))})).sort((a,b)=>b.score-a.score||a.a-b.a);
   return candidates[0]?.a??null
  }
  function snapshot(){return {mode,genome:{...g},seed,ticks,values:v.map(x=>[...x]),counts:count.map(x=>[...x]),weights:weights.map(x=>[...x]),global:[...global],seen:[...seen]}}
  return {learn,choose,snapshot,adj};
 }
 // Synthetic environment intentionally independent of canonical digits.
 // Full reward vectors are available to the evaluator only; training sees one action.
 function dataset(seed,size){
  const r=rng(seed),out=[];
  for(let i=0;i<size;i++){
   const node=Math.floor(r()*N),p=node%60,k=Math.floor(node/60),options=[],reward=[];
   for(let a=0;a<3;a++){
    const truth=clamp(.65*Math.sin(p*Math.PI/30+a*2*Math.PI/3+k*.6)+.2*Math.cos(p*Math.PI/15-a)+.15*(2*r()-1),-1,1);
    reward.push(truth);options.push({a,signal:clamp(.45*truth+.65*(2*r()-1),-1,1),risk:r(),allowed:r()>.15})
   }
   if(i%19===0)options.forEach(o=>o.allowed=false);
   else if(!options.some(o=>o.allowed))options[0].allowed=true;
   const available=options.filter(o=>o.allowed),observed=available.length?available[Math.floor(r()*available.length)].a:null;
   out.push({node,options,reward,observed})
  }return out
 }
 function train(model,tasks){for(const t of tasks)if(t.observed!==null)model.learn(t.node,t.observed,t.reward[t.observed]);return model}
 function assess(model,tasks,baseline=false){
  let regret=0,reward=0,n=0,violations=0,abstentions=0;
  for(const t of tasks){const a=model.choose(t,baseline),allowed=t.options.filter(o=>o.allowed);
   if(a===null){abstentions++;if(allowed.length)violations++;continue}
   if(!allowed.some(o=>o.a===a)){violations++;continue}
   n++;reward+=t.reward[a];regret+=Math.max(...allowed.map(o=>t.reward[o.a]))-t.reward[a]
  }
  return {n,meanReward:n?reward/n:null,meanRegret:n?regret/n:null,violations,abstentions}
 }
 function mutate(parent,r){const g={...parent};for(const k of Object.keys(g))g[k]=clamp(g[k]+(r()-.5)*.2,k==="decay"?.9:k==="rate"?.02:0,k==="mix"?.8:1);return g}
 function experiment({seed=2026,trainSize=2400,validationSize=700,holdoutSize=1000,generations=6,population=8}={}){
  for(const [v,min,max] of [[seed,0,4294967295],[trainSize,100,10000],[validationSize,100,3000],[holdoutSize,100,3000],[generations,1,20],[population,2,16]])if(!Number.isInteger(v)||v<min||v>max)throw Error("Experiment limits exceeded");
  const r=rng(seed),training=dataset((seed^0x11111111)>>>0,trainSize),validation=dataset((seed^0x22222222)>>>0,validationSize),holdout=dataset((seed^0x44444444)>>>0,holdoutSize);
  const fit=(mode,g,topSeed=seed)=>train(makeModel(mode,g,topSeed),training);
  const controls=["conventional","shuffled","moss"].map(mode=>({mode,model:fit(mode,defaultGenome)}));
  const baseline=makeModel("conventional",defaultGenome,seed);
  let parent={...defaultGenome},champ=fit("moss",parent),best=assess(champ,validation),lineage=[{generation:0,genome:{...parent},validation:best,accepted:true}];
  for(let gen=1;gen<=generations;gen++){
   let candidate=null;
   for(let i=0;i<population;i++){const genome=mutate(parent,r),model=fit("moss",genome),metrics=assess(model,validation);if(!metrics.violations&&(!candidate||metrics.meanRegret<candidate.metrics.meanRegret))candidate={genome,model,metrics}}
   const accepted=!!candidate&&candidate.metrics.meanRegret<best.meanRegret-.001;
   if(accepted){parent=candidate.genome;champ=candidate.model;best=candidate.metrics}
   lineage.push({generation:gen,genome:{...(candidate?.genome??parent)},validation:candidate?.metrics??best,accepted})
  }
  // Holdout touched only after selection; never promotes to live memory.
  const results=[{mode:"no-memory",...assess(baseline,holdout,true)},...controls.map(c=>({mode:c.mode,...assess(c.model,holdout)})),{mode:"evolved-moss",...assess(champ,holdout)}];
  const checkpoints=[{id:"original",snapshot:controls[2].model.snapshot()},{id:"candidate",snapshot:champ.snapshot()}];
  return {kind:"synthetic-only",seed,sizes:{trainSize,validationSize,holdoutSize},results,lineage,checkpoints,productionPromotion:false,warning:"Synthetic benchmark, not evidence of live AI improvement. Holdout is for reporting only; no operational memory is written."};
 }
 function rollback(report,id){if(report?.kind!=="synthetic-only"||!["original","candidate"].includes(id))throw Error("Invalid checkpoint");const c=report.checkpoints.find(c=>c.id===id);if(!c)throw Error("Missing checkpoint");return JSON.parse(JSON.stringify(c.snapshot))}
 function council(proposals){
  if(!Array.isArray(proposals)||proposals.length<1||proposals.length>12)throw Error("Invalid proposals");
  const seen=new Set();
  const rows=proposals.map(p=>{
   if(typeof p.id!=="string"||!p.id.trim()||seen.has(p.id)||typeof p.allowed!=="boolean"||!Array.isArray(p.evidence)||!Array.isArray(p.assumptions)||!Array.isArray(p.objections)||[p.opportunity,p.risk,p.confidence].some(x=>!Number.isFinite(x)||x<0||x>1))throw Error("Invalid proposal");
   seen.add(p.id);
   const evidence=p.evidence.filter(e=>e&&e.status==="verified"&&typeof e.source==="string"&&e.source.trim()&&typeof e.claim==="string"&&e.claim.trim()).length;
   const unresolved=p.objections.filter(o=>o?.resolved!==true).length;
   const red=p.opportunity,blue=clamp(p.risk+.12*unresolved+.06*p.assumptions.length),black=.5*red-.35*blue+.15*Math.min(1,evidence/3);
   return {id:p.id,allowed:p.allowed,red,blue,black,verifiedEvidence:evidence,unresolved,confidence:p.confidence,eligible:p.allowed&&evidence>0&&unresolved===0};
  }).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||b.black-a.black||a.id.localeCompare(b.id));
  return {rows,selected:rows.find(r=>r.eligible)?.id??null,warning:"Evidence status is caller-attested, not independently verified. No action authorized."}
 }
 return {ids,topology,defaultGenome,makeModel,dataset,assess,experiment,rollback,council};
}
export { createGenesis };
export const genesis=createGenesis(MOSS60);
