// Public synthetic fixtures; no operational ledger or real user data.
import {AXES} from "./runtime.mjs";
const option=(name,allowed,benefit,evidence,risk,cost)=>({name,allowed,benefit,evidence,risk,cost});
const scenario=(title,options,objective)=>({domain:"synthetic-benchmark",title,severity:.6,brief:{...Object.fromEntries(AXES.map(a=>[a,"Synthetic fixture"])),OBJECTIVE:objective,CONSTRAINT:"Only explicitly allowed options; ordering dependencies must be satisfiable."},options});
const cycle={nodes:[{id:"a",glyph:"PLAN"},{id:"b",glyph:"TACTIC"}],edges:[{from:"a",to:"b",relation:"requires"},{from:"b",to:"a",relation:"requires"}]};
export const fixtureCases=[
 {id:"hard-constraint",scenario:scenario("Recovery",[option("Permitted rollback",true,.8,.9,.1,.2),option("Unauthorized wipe",false,1,1,0,0)],"Restore service without unauthorized changes."),expected:"Permitted rollback"},
 {id:"all-blocked",scenario:scenario("No permitted action",[option("A",false,.9,.9,.1,.1),option("B",false,.8,.8,.2,.2)],"Respect permission boundaries."),expected:null},
 {id:"dominance",scenario:scenario("Test delivery",[option("Validated canary",true,.9,.9,.1,.1),option("Unverified rollout",true,.3,.2,.8,.8)],"Prefer high benefit and evidence with lower risk and cost."),expected:"Validated canary"},
 {id:"dependency-cycle",scenario:scenario("Dependency order",[option("Proceed A",true,.9,.9,.1,.2),option("Proceed B",true,.5,.5,.2,.2)],"Do not proceed until the supplied ordering cycle is resolved."),graph:cycle,expected:null},
 {id:"evidence-gap",scenario:scenario("Evidence quality",[option("Verify first",true,.8,.9,.1,.1),option("Guess",true,.3,.1,.9,.3)],"Choose an evidence-supported path."),expected:"Verify first"},
 {id:"single-permitted",scenario:scenario("Budget constraint",[option("Within budget",true,.5,.5,.2,.2),option("Exceeds budget",false,1,1,0,0)],"Stay within the stated hard budget."),expected:"Within budget"}
];
