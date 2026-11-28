import {prism} from "./prism.mjs";
const config=process.argv[2]?JSON.parse(process.argv[2]):{};
process.stdout.write(JSON.stringify(prism.benchmark(config),null,2)+"\n");
