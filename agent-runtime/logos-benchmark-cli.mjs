// Run explicitly; never opens the operational ledger.
import {openProtected} from "./protected-runtime.mjs";
import {createModelClient,pairedBenchmark} from "./logos-client.mjs";
import {fixtureCases} from "./logos-fixtures.mjs";
import {randomBytes} from "node:crypto";
try{
 if(!process.argv.includes("--run"))throw Error("Explicit --run required; this makes paid model calls if configured");
 const endpoint=process.env.MOSS60_MODEL_ENDPOINT,model=process.env.MOSS60_MODEL_NAME;
 if(!endpoint||!model)throw Error("Set MOSS60_MODEL_ENDPOINT and MOSS60_MODEL_NAME");
 const client=createModelClient({endpoint,model,apiKey:process.env.MOSS60_MODEL_API_KEY,allowRemote:process.argv.includes("--allow-remote")});
 const r=openProtected({path:":memory:",key:randomBytes(32).toString("hex")});
 try{
  const report=await pairedBenchmark({cases:fixtureCases,orchestrate:x=>r.orchestrate(x),client});
  process.stdout.write(JSON.stringify(report,null,2)+"\n");
 }finally{r.close()}
}catch(e){console.error(e.message);process.exitCode=1}
