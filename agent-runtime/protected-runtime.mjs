// Protected local agent runtime. The v0.3 ledger is deliberately not imported.
import {DatabaseSync} from "node:sqlite";
import {randomUUID} from "node:crypto";
import {homedir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {createInterface} from "node:readline";
import {readFileSync} from "node:fs";
import {registry,verifyEnvelope,prepareContribution} from "./synapse.mjs";
import {immunePolicy} from "./immune.mjs";
import {mnemosyne} from "./mnemosyne.mjs";
import {protectedView,PROTECTED_TOOLS,callProtected} from "./protected-view.mjs";
export {PROTECTED_TOOLS,callProtected} from "./protected-view.mjs";
export function openProtected({path=join(homedir(),".moss60-protected.sqlite"),key,anchor=null,readOnly=false,agentRegistry=null,analogyDomains=[],clock=()=>new Date().toISOString()}={}){
 const policy=immunePolicy(key),reg=agentRegistry?registry(agentRegistry):null,db=new DatabaseSync(path,{readOnly});
 try{
  db.exec("PRAGMA busy_timeout=5000;");
  if(!readOnly)db.exec("PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS immune_events(seq INTEGER PRIMARY KEY,at TEXT NOT NULL,type TEXT NOT NULL,payload TEXT NOT NULL,prev TEXT NOT NULL,hash TEXT NOT NULL)");
  const load=()=>{const rows=db.prepare("SELECT * FROM immune_events ORDER BY seq LIMIT 10001").all();return rows.map(r=>({...r,payload:JSON.parse(r.payload)}))};
  const state=(events,at)=>policy.project(events,at,anchor);
  const now=()=>new Date(clock()).toISOString();
  const checked=()=>{const events=load(),at=now();const head=policy.verify(events,anchor);if(events.at(-1)?.at>at)throw Error("Ledger clock reversal");return {events,at,head}};
  checked();
  function write(action,input){
   if(readOnly)throw Error("Read-only agent access");
   db.exec("BEGIN IMMEDIATE");
   try{
    const {events,at}=checked(),s=state(events,at),id=randomUUID();
    let p;
    if(action==="episode"){const episode=mnemosyne.prepare(s,input);p=policy.prepare(s,"decision",episode.scenario,at,id);p.payload.representations=episode.representations}
    else p=policy.prepare(s,action,input,at,id);
    const e=policy.makeEvent(events,p.type,p.payload,at);
    db.prepare("INSERT INTO immune_events VALUES(?,?,?,?,?,?)").run(e.seq,e.at,e.type,JSON.stringify(e.payload),e.prev,e.hash);
    db.exec("COMMIT");return {event:e.type,id:p.payload.id,head:{seq:e.seq,hash:e.hash},...(p.type==="decision"?{recommendation:p.payload.recommendation}:{})};
   }catch(e){db.exec("ROLLBACK");throw e}
  }
  function writeSigned(envelope){
   if(readOnly||!reg)throw Error("Signed ingress unavailable");
   db.exec("BEGIN IMMEDIATE");
   try{
    const {events,at}=checked(),{agent,proof}=verifyEnvelope(reg,envelope,at);
    if(events.some(e=>e.payload.synapse?.agent===proof.agent&&e.payload.synapse?.nonce===proof.nonce))throw Error("Envelope replay");
    const s=state(events,at),id=randomUUID(),contribution=prepareContribution(s,agent,envelope,id);
    const p=contribution.action==="council"?{type:"council",payload:contribution.payload}:policy.prepare(s,contribution.action,contribution.input,at,id);
    const event=policy.makeEvent(events,p.type,{...p.payload,synapse:proof},at);
    db.prepare("INSERT INTO immune_events VALUES(?,?,?,?,?,?)").run(event.seq,event.at,event.type,JSON.stringify(event.payload),event.prev,event.hash);
    db.exec("COMMIT");return {event:event.type,id:p.payload.id,head:{seq:event.seq,hash:event.hash}};
   }catch(e){db.exec("ROLLBACK");throw e}
  }
  function read(fn){const {events,at,head}=checked();return fn(state(events,at),head,events)}
  const view=protectedView({read,policy,reg,anchor,readOnly,analogyDomains});
  return {write,writeSigned,...view,close:()=>db.close()};
 }catch(e){db.close();throw e}
}
export function protectedStdio(r){
 const lines=createInterface({input:process.stdin,crlfDelay:Infinity});
 const send=x=>process.stdout.write(JSON.stringify(x)+"\n");
 lines.on("line",line=>{
  let m;try{if(Buffer.byteLength(line)>65536)throw Error("Message too large");m=JSON.parse(line);if(!m||typeof m!=="object"||Array.isArray(m))throw Error("Invalid message")}catch{send({jsonrpc:"2.0",id:null,error:{code:-32700,message:"Invalid JSON message"}});return}
  if(m.id===undefined)return;
  const reply=result=>send({jsonrpc:"2.0",id:m.id,result});
  try{switch(m.method){
   case "initialize":return reply({protocolVersion:["2024-11-05","2025-03-26","2025-06-18","2025-11-25"].includes(m.params?.protocolVersion)?m.params.protocolVersion:"2025-06-18",capabilities:{tools:{}},serverInfo:{name:"moss60-protected",version:"0.11.0"}});
   case "ping":return reply({});
   case "tools/list":return reply({tools:PROTECTED_TOOLS});
   case "tools/call":return reply({content:[{type:"text",text:JSON.stringify(callProtected(r,m.params.name,m.params.arguments||{}))}]});
   default:return send({jsonrpc:"2.0",id:m.id,error:{code:-32601,message:"Method not found"}});
  }}catch(e){return reply({isError:true,content:[{type:"text",text:e.message}]})}
 });lines.on("close",()=>r.close())
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 let r;
 try{
  const command=process.argv[2]||"audit",anchor=process.env.MOSS60_IMMUNE_ANCHOR?JSON.parse(process.env.MOSS60_IMMUNE_ANCHOR):null;
  r=openProtected({path:process.env.MOSS60_IMMUNE_DB||join(homedir(),".moss60-protected.sqlite"),key:process.env.MOSS60_IMMUNE_KEY,anchor,agentRegistry:process.env.MOSS60_AGENT_REGISTRY?JSON.parse(readFileSync(process.env.MOSS60_AGENT_REGISTRY,"utf8")):null,analogyDomains:process.env.MOSS60_ANALOGY_DOMAINS?JSON.parse(process.env.MOSS60_ANALOGY_DOMAINS):[],readOnly:command==="--stdio"});
  if(command==="--stdio")protectedStdio(r);
  else{
   const input=process.argv[3]==="-"?JSON.parse(readFileSync(0,"utf8")):process.argv[3]===undefined?{}:JSON.parse(process.argv[3]);
   const value=command==="signed"?r.writeSigned(input):command==="council"?r.council(input):["decision","episode","submit","review","revoke"].includes(command)?r.write(command,input):command==="audit"?r.audit():command==="inspect"?r.inspect(input):command==="integrity"?r.integrity():command==="recall"?r.recall(input):command==="rehearse"?r.rehearse(input):command==="replay"?r.replay(input):command==="reflex"?r.screen(input):command==="calibrate"?r.calibrate(input):command==="compile"?callProtected(r,"moss_compile",input):command==="compare"?callProtected(r,"moss_compare",input):command==="associate"?r.associate(input):command==="genealogy"?r.genealogy(input):command==="consolidate"?r.consolidate(input):command==="analogy"?r.analogy(input):command==="timeline"?r.timeline(input):command==="compare-time"?r.compareTime(input):command==="temporal"?r.temporal(input):command==="counterfactual"?r.counterfactual(input):command==="causal"?r.causal(input):command==="logos"?r.orchestrate(input):(()=>{throw Error("Unknown command")})();
   process.stdout.write(JSON.stringify(value,null,2)+"\n");r.close()
  }
 }catch(e){if(r)r.close();console.error(e.message);process.exitCode=1}
}
