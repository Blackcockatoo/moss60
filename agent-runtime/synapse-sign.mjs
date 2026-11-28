// Runs on agent side. Never requires the protected ledger key.
import {readFileSync} from "node:fs";
import {signEnvelope} from "./synapse.mjs";
try{
 const [audience,agent,action,bodyPath]=process.argv.slice(2);
 if(!audience||!agent||!action||!bodyPath||!process.env.MOSS60_AGENT_PRIVATE_KEY_FILE)throw Error("Usage: node agent-runtime/synapse-sign.mjs AUDIENCE AGENT ACTION BODY.json (set MOSS60_AGENT_PRIVATE_KEY_FILE)");
 const body=JSON.parse(readFileSync(bodyPath==="-"?0:bodyPath,"utf8")),privateKey=readFileSync(process.env.MOSS60_AGENT_PRIVATE_KEY_FILE,"utf8");
 process.stdout.write(JSON.stringify(signEnvelope({audience,agent,action,body,privateKey}))+"\n");
}catch(e){console.error(e.message);process.exitCode=1}
