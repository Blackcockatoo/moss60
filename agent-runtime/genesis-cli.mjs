import {genesis} from "./genesis.mjs";
import {createHash} from "node:crypto";
const seed=process.argv[2]===undefined?2026:Number(process.argv[2]);
const r=genesis.experiment({seed});
const digest=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const result={...r,checkpoints:r.checkpoints.map(c=>({id:c.id,sha256:digest(c.snapshot),snapshot:c.snapshot})),canonicalSha256:digest(genesis.ids)};
process.stdout.write(JSON.stringify(result,null,2)+"\n");
