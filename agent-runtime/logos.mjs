// LOGOS — bounded, snapshot-consistent metacognitive orchestration.
import {validate} from "./runtime.mjs";
import {prism} from "./prism.mjs";
import {reflex} from "./reflex.mjs";
import {mnemosyne} from "./mnemosyne.mjs";
import {aionFor} from "./aion.mjs";
import {councilReport} from "./synapse.mjs";
function createLogos({validate,prism,reflex,mnemosyne,aion,policy,councilReport,registry}){
 const fields=(x,req,opt=[])=>{if(!x||typeof x!=="object"||Array.isArray(x)||req.some(k=>!Object.hasOwn(x,k))||Object.keys(x).some(k=>![...req,...opt].includes(k)))throw Error("Invalid LOGOS request")};
 const int=(n,min,max)=>{if(!Number.isInteger(n)||n<min||n>max)throw Error("Invalid budget");return n};
 const norm=x=>x.trim().toLowerCase().replace(/\s+/g," ");
 const modes=["quick","standard","deep"];
 function run(state,head,input){
  fields(input,["scenario"],["graph","mode","budget","halfLifeDays","decisionId"]);
  const scenario=validate(input.scenario),mode=input.mode??"standard";
  if(!modes.includes(mode))throw Error("Unknown LOGOS mode");
  const budget=int(input.budget??({quick:3,standard:10,deep:16}[mode]),2,20);
  const halfLifeDays=input.halfLifeDays??90;if(!Number.isFinite(halfLifeDays)||halfLifeDays<1||halfLifeDays>3650)throw Error("Invalid half-life");
  let decision=null;
  if(input.decisionId!==undefined){
   decision=state.decisions.get(input.decisionId);
   if(!decision||JSON.stringify(validate(decision.scenario))!==JSON.stringify(scenario))throw Error("Council decision must match the supplied scenario");
  }
  let spent=0;const trace=[],results={},used=new Set();
  function step(name,cost,reason,enabled,fn){
   if(used.has(name))throw Error("Repeated orchestration stage");used.add(name);
   if(!enabled){trace.push({stage:name,status:"skipped",reason});return}
   if(spent+cost>budget){trace.push({stage:name,status:"budget-exhausted",reason});return}
   spent+=cost;results[name]=fn();trace.push({stage:name,status:"completed",cost,reason});
  }
  step("rehearse",2,"Required protected strategic baseline",true,()=>policy.rehearse(state,scenario));
  const ranked=results.rehearse.ranked,allowed=ranked.filter(o=>o.allowed),chosen=results.rehearse.selected;
  step("reflex",2,"Failure patterns for eligible alternatives",mode!=="quick"&&allowed.length>0,()=>reflex.assess(state,scenario));
  step("prism",2,"Compile explicitly supplied graph",input.graph!==undefined,()=>prism.compile(input.graph));
  step("mnemosyne",3,"Recall currently supported structural analogues",mode!=="quick"&&!!results.prism&&!results.prism.blockedByCycle,()=>mnemosyne.rank(state,{domain:scenario.domain,graph:input.graph,limit:5}));
  step("aion",2,"Compare ordinary and age-sensitive ranking",mode==="deep"&&allowed.length>0,()=>aion.temporalScore(state,scenario,halfLifeDays));
  step("synapse",2,"Read existing signed council advice, never generate or sign contributions",mode!=="quick"&&!!decision&&!!registry,()=>councilReport(state,decision.id,registry));
  const flags=[];
  if(chosen===null)flags.push("no-eligible-pathway");
  if(results.prism?.blockedByCycle)flags.push("ordering-cycle");
  if(input.graph!==undefined&&!results.prism)flags.push("graph-not-checked");
  if(decision&&!results.synapse)flags.push("council-not-checked");
  const risk=results.reflex?.options.find(o=>o.pathway===chosen);
  if(risk?.alert)flags.push("historical-failure-pattern");
  if(risk?.drift?.warning)flags.push("strategy-deterioration");
  if(risk?.unfamiliar)flags.push("insufficient-analogues");
  if(results.aion&&results.aion.decayed.selected!==chosen)flags.push("temporal-ranking-disagreement");
  if(results.synapse&&results.synapse.recommendation!==chosen)flags.push("council-disagreement-or-abstention");
  if(trace.some(t=>t.status==="budget-exhausted"))flags.push("budget-exhausted");
  const blocking=flags.some(f=>["no-eligible-pathway","ordering-cycle","graph-not-checked","council-not-checked","historical-failure-pattern","strategy-deterioration","temporal-ranking-disagreement","council-disagreement-or-abstention","budget-exhausted"].includes(f));
  return {version:"0.11.0",asOf:state.asOf,head,domain:scenario.domain,mode,budget:{limit:budget,spent,remaining:budget-spent,unit:"static-work-units"},trace,flags,baseline:chosen,recommendation:blocking?null:chosen,status:blocking?"review-required":flags.length?"limited-evidence":"advisory",results,warning:"Single verified ledger snapshot. Static budget is not measured CPU cost. Advisory only; no execution, memory writes, or automatic promotion. GENESIS remains an offline research process."};
 }
 return {run};
}
export {createLogos};
export const logosFor=(policy,registry)=>createLogos({validate,prism,reflex,mnemosyne,aion:aionFor(policy),policy,councilReport,registry});
