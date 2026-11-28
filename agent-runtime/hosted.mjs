// Serverless PostgreSQL adapter. No local database, listeners or writable filesystem.
import {randomUUID,timingSafeEqual,createHash} from "node:crypto";
import pg from "pg";
import {immunePolicy} from "./immune.mjs";
import {registry,verifyEnvelope,prepareContribution} from "./synapse.mjs";
import {mnemosyne} from "./mnemosyne.mjs";
import {protectedView,PROTECTED_TOOLS,callProtected} from "./protected-view.mjs";
const MAX_BODY=65536,MAX_LEDGER=16*1024*1024,MAX_RESPONSE=2*1024*1024;
const json=(status,value)=>new Response(JSON.stringify(value),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
const digest=x=>createHash("sha256").update(x).digest();
const match=(header,token)=>typeof token==="string"&&token.length>=32&&timingSafeEqual(digest(header??""),digest("Bearer "+token));
const obj=x=>x&&typeof x==="object"&&!Array.isArray(x);
const err=(status,message)=>Object.assign(new Error(message),{status});
function config(env){
 const read=env.MOSS60_READ_TOKEN,operator=env.MOSS60_OPERATOR_TOKEN,ingress=env.MOSS60_INGRESS_TOKEN;
 if(!env.MOSS60_DATABASE_URL||!/^[0-9a-f]{64}$/i.test(env.MOSS60_IMMUNE_KEY??"")||typeof read!=="string"||read.length<32)throw err(503,"Hosted ledger not configured");
 const tokens=[read,operator,ingress].filter(x=>x!==undefined&&x!=="");
 if(tokens.some(x=>typeof x!=="string"||x.length<32)||new Set(tokens).size!==tokens.length)throw err(503,"Hosted credential configuration invalid");
 const anchor=env.MOSS60_IMMUNE_ANCHOR?JSON.parse(env.MOSS60_IMMUNE_ANCHOR):null;
 if(anchor&&(!Number.isInteger(anchor.seq)||anchor.seq<0||! /^[a-f0-9]{64}$/.test(anchor.hash)))throw err(503,"Invalid trusted anchor");
 return {read,operator,ingress,anchor,policy:immunePolicy(env.MOSS60_IMMUNE_KEY),reg:env.MOSS60_AGENT_REGISTRY_JSON?registry(JSON.parse(env.MOSS60_AGENT_REGISTRY_JSON)):null};
}
let pool,url;
function getPool(env){
 if(!pool){url=env.MOSS60_DATABASE_URL;pool=new pg.Pool({connectionString:url,max:2,connectionTimeoutMillis:5000,idleTimeoutMillis:10000});pool.on("error",()=>{})}
 if(url!==env.MOSS60_DATABASE_URL)throw err(503,"Database configuration changed; restart required");
 return pool;
}
async function body(request){
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")??""))throw err(415,"JSON required");
 if(Number(request.headers.get("content-length"))>MAX_BODY)throw err(413,"Body too large");
 if(!request.body)throw err(400,"Missing body");
 const reader=request.body.getReader(),chunks=[];let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>MAX_BODY){await reader.cancel();throw err(413,"Body too large")}chunks.push(Buffer.from(value))}}finally{reader.releaseLock()}
 try{const x=JSON.parse(Buffer.concat(chunks).toString("utf8"));if(!obj(x))throw Error();return x}catch{throw err(400,"Invalid JSON")}
}
async function transaction(p,cfg,write,work){
 const db=await p.connect();let started=false;
 try{
  await db.query(write?"BEGIN":"BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");started=true;
  await db.query("SET LOCAL statement_timeout = '8000ms'");
  if(write)await db.query("SELECT pg_advisory_xact_lock(606017)");
  const size=await db.query("SELECT count(*)::int AS n, coalesce(sum(octet_length(payload)),0)::bigint AS bytes FROM moss60_cloud_events");
  if(Number(size.rows[0].n)>10000||Number(size.rows[0].bytes)>MAX_LEDGER)throw err(503,"Ledger capacity exceeded");
  const rows=await db.query("SELECT seq, at, type, payload, prev, hash FROM moss60_cloud_events ORDER BY seq LIMIT 10001");
  const clock=await db.query("SELECT clock_timestamp() AS now");
  const at=new Date(clock.rows[0].now).toISOString(),events=rows.rows.map(r=>({...r,seq:Number(r.seq),payload:JSON.parse(r.payload)}));
  let head,state;
  try{head=cfg.policy.verify(events,cfg.anchor);if(events.at(-1)?.at>at)throw Error();state=cfg.policy.project(events,at,cfg.anchor)}catch{throw err(503,"Ledger integrity unavailable")}
  const result=await work({db,events,at,head,state,bytes:Number(size.rows[0].bytes)});
  if(Buffer.byteLength(JSON.stringify(result))>MAX_RESPONSE)throw err(413,"Result exceeds response budget");
  await db.query("COMMIT");started=false;return result;
 }catch(e){if(started)try{await db.query("ROLLBACK")}catch{}throw e}finally{db.release()}
}
async function append(ctx,cfg,action,input){
 const {db,events,at,state,bytes}=ctx;let p;
 if(action==="signed"){
  if(!cfg.reg)throw err(503,"Signed ingress not configured");
  const {agent,proof}=verifyEnvelope(cfg.reg,input,at);
  if(events.some(e=>e.payload.synapse?.agent===proof.agent&&e.payload.synapse?.nonce===proof.nonce))throw err(409,"Envelope replay");
  const id=randomUUID(),c=prepareContribution(state,agent,input,id);
  p=c.action==="council"?{type:"council",payload:c.payload}:cfg.policy.prepare(state,c.action,c.input,at,id);
  p.payload={...p.payload,synapse:proof};
 }else if(action==="episode"){
  const e=mnemosyne.prepare(state,input);p=cfg.policy.prepare(state,"decision",e.scenario,at,randomUUID());p.payload.representations=e.representations;
 }else p=cfg.policy.prepare(state,action,input,at,randomUUID());
 if(events.length>=10000)throw err(503,"Ledger capacity exceeded");
 const e=cfg.policy.makeEvent(events,p.type,p.payload,at),payload=JSON.stringify(e.payload);
 if(Buffer.byteLength(payload)>MAX_BODY||bytes+Buffer.byteLength(payload)>MAX_LEDGER)throw err(413,"Ledger payload budget exceeded");
 await db.query("INSERT INTO moss60_cloud_events (seq,at,type,payload,prev,hash) VALUES ($1,$2,$3,$4,$5,$6)",[e.seq,e.at,e.type,payload,e.prev,e.hash]);
 return {event:e.type,id:p.payload.id,head:{seq:e.seq,hash:e.hash},...(p.type==="decision"?{recommendation:p.payload.recommendation}:{})};
}
export function createHostedHandler({env=process.env,poolFor=getPool}={}){
 return async request=>{
  if(request.method==="GET")return json(200,{service:"MOSS60",version:"0.12.0",transport:"https-json",tools:PROTECTED_TOOLS.length,configured:!!(env.MOSS60_DATABASE_URL&&env.MOSS60_IMMUNE_KEY&&env.MOSS60_READ_TOKEN),storage:"postgresql",note:"Configuration indicator only; authenticated moss_integrity verifies database."});
  if(request.method!=="POST")return json(405,{error:"Method not allowed"});
  try{
   const cfg=config(env),authorization=request.headers.get("authorization");
   const role=match(authorization,cfg.operator)?"operator":match(authorization,cfg.ingress)?"ingress":match(authorization,cfg.read)?"reader":null;
   if(!role)throw err(401,"Unauthorized");
   const x=await body(request);
   if(x.action==="tools/list"){
    if(role==="ingress")throw err(403,"Forbidden");
    return json(200,{tools:PROTECTED_TOOLS});
   }
   if(x.action==="tools/call"){
    if(role==="ingress")throw err(403,"Forbidden");
    if(!PROTECTED_TOOLS.some(t=>t.name===x.name)||!obj(x.arguments??{}))throw err(400,"Unknown tool or invalid arguments");
    const result=await transaction(poolFor(env),cfg,false,ctx=>{
     const view=protectedView({read:fn=>fn(ctx.state,ctx.head,ctx.events),policy:cfg.policy,reg:cfg.reg,anchor:cfg.anchor,readOnly:true});
     return callProtected(view,x.name,x.arguments??{});
    });
    return json(200,{result});
   }
   if(x.action==="signed"){
    if(role!=="ingress"&&role!=="operator")throw err(403,"Forbidden");
    if(!obj(x.input))throw err(400,"Invalid envelope");
    return json(201,await transaction(poolFor(env),cfg,true,ctx=>append(ctx,cfg,"signed",x.input)));
   }
   if(x.action==="operator/write"){
    if(role!=="operator")throw err(403,"Forbidden");
    if(!["decision","episode","submit","review","revoke"].includes(x.name)||!obj(x.input))throw err(400,"Invalid operator action");
    return json(201,await transaction(poolFor(env),cfg,true,ctx=>append(ctx,cfg,x.name,x.input)));
   }
   throw err(400,"Unknown action");
  }catch(e){
   const status=e.status??(typeof e.code==="string"?503:400);
   // Never expose database errors, input values, signing details or secrets.
   return json([400,401,403,409,413,415,503].includes(status)?status:503,{error:e.status?e.message:status===400?"Request rejected":"Hosted ledger unavailable"});
  }
 };
}
export const handleHosted=createHostedHandler();
