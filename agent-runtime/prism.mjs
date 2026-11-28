// PRISM: bounded structural compilation and reversible numerical operations.
import {createHash} from "node:crypto";
import {MOSS60} from "../src/moss/strands.ts";
import {dft} from "../src/core/fourier.ts";
function createPrism({strands,digest,dft}){
 const glyphs=["INTENTION","OBJECTIVE","STRATEGY","PLAN","TACTIC","RISK","CONSTRAINT","ASSUMPTION","PRINCIPLE"];
 const relations=["requires","supports","challenges","limits","precedes"];
 const names=["red","blue","black"],mod=(a,n)=>((a%n)+n)%n;
 const id=x=>{if(typeof x!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(x))throw Error("Invalid node identifier");return x};
 const integer=(x,min,max)=>{if(!Number.isInteger(x)||x<min||x>max)throw Error("Integer out of range");return x};
 const fields=(x,keys)=>{if(!x||typeof x!=="object"||Array.isArray(x)||Object.keys(x).length!==keys.length||keys.some(k=>!Object.hasOwn(x,k)))throw Error("Invalid instruction or graph fields")};
 function compile(raw){
  fields(raw,["nodes","edges"]);
  if(!Array.isArray(raw.nodes)||raw.nodes.length<1||raw.nodes.length>60||!Array.isArray(raw.edges)||raw.edges.length>240)throw Error("Graph bounds exceeded");
  const nodes=raw.nodes.map(n=>{fields(n,["id","glyph"]);if(!glyphs.includes(n.glyph))throw Error("Unknown glyph");return {id:id(n.id),glyph:n.glyph}}).sort((a,b)=>a.id.localeCompare(b.id));
  const map=new Map(nodes.map(n=>[n.id,n]));if(map.size!==nodes.length)throw Error("Duplicate nodes");
  const edges=raw.edges.map(e=>{fields(e,["from","to","relation"]);if(!map.has(e.from)||!map.has(e.to)||e.from===e.to||!relations.includes(e.relation))throw Error("Invalid edge");return {from:e.from,to:e.to,relation:e.relation}}).sort((a,b)=>a.from.localeCompare(b.from)||a.to.localeCompare(b.to)||a.relation.localeCompare(b.relation));
  if(new Set(edges.map(e=>JSON.stringify(e))).size!==edges.length)throw Error("Duplicate edges");
  const incoming=new Map(nodes.map(n=>[n.id,[]])),outgoing=new Map(nodes.map(n=>[n.id,[]]));
  for(const e of edges){incoming.get(e.to).push(e);outgoing.get(e.from).push(e)}
  const counts=new Map(),add=x=>counts.set(x,(counts.get(x)||0)+1);
  let colors=new Map(nodes.map(n=>[n.id,n.glyph]));
  for(const c of colors.values())add("0:"+c);
  for(let round=1;round<=3;round++){
   const next=new Map();
   for(const n of nodes){const neighborhood=[...incoming.get(n.id).map(e=>["in",e.relation,colors.get(e.from)]),...outgoing.get(n.id).map(e=>["out",e.relation,colors.get(e.to)])].map(x=>JSON.stringify(x)).sort();
    const c=digest(JSON.stringify([colors.get(n.id),neighborhood]));next.set(n.id,c);add(round+":"+c)}
   colors=next;
  }
  const motifs=[...counts].sort((a,b)=>a[0].localeCompare(b[0])),vector=Array(60).fill(0);
  for(const [k,n] of motifs)vector[parseInt(digest(k).slice(0,8),16)%60]+=n;
  const norm=Math.hypot(...vector);for(let i=0;i<60;i++)vector[i]/=norm;
  // Only requires/precedes define execution ordering; support and challenge remain annotations.
  const temporal=edges.filter(e=>["requires","precedes"].includes(e.relation));
  // requires: A requires B => B before A. precedes: A before B.
  const orderEdges=temporal.map(e=>e.relation==="requires"?[e.to,e.from]:[e.from,e.to]);
  const degrees=new Map(nodes.map(n=>[n.id,0]));for(const [,b] of orderEdges)degrees.set(b,degrees.get(b)+1);
  const ready=nodes.filter(n=>degrees.get(n.id)===0).map(n=>n.id),order=[];
  while(ready.length){ready.sort();const a=ready.shift();order.push(a);for(const [x,b] of orderEdges)if(x===a){degrees.set(b,degrees.get(b)-1);if(degrees.get(b)===0)ready.push(b)}}
  return {version:1,graph:{nodes,edges},fingerprint:digest(JSON.stringify(motifs)),motifs,vector,ordering:order.length===nodes.length?order:null,blockedByCycle:order.length!==nodes.length,warning:"Fingerprint is a bounded structural heuristic, not proof of graph isomorphism or correctness. Order is advisory, not execution authorization."};
 }
 function compare(a,b){const x=compile(a),y=compile(b),am=new Map(x.motifs),bm=new Map(y.motifs),keys=new Set([...am.keys(),...bm.keys()]);let overlap=0,total=0;for(const k of keys){overlap+=Math.min(am.get(k)||0,bm.get(k)||0);total+=Math.max(am.get(k)||0,bm.get(k)||0)}return {sameFingerprint:x.fingerprint===y.fingerprint,motifSimilarity:overlap/total,cycleA:x.blockedByCycle,cycleB:y.blockedByCycle,warning:"Structural resemblance is not semantic equivalence."}}
 function execute(initial,program){
  fields(initial,["red","blue","black","register"]);const s={red:integer(initial.red,0,59),blue:integer(initial.blue,0,59),black:integer(initial.black,0,59),register:integer(initial.register,0,255)};
  if(!Array.isArray(program)||program.length>256)throw Error("Program limit");
  const inverse=[],trace=[];
  for(const op of program){
   if(op?.op==="MOVE"){fields(op,["op","strand","steps"]);if(!names.includes(op.strand))throw Error("Unknown strand");integer(op.steps,-3600,3600);s[op.strand]=mod(s[op.strand]+op.steps,60);inverse.unshift({...op,steps:-op.steps})}
   else if(op?.op==="XOR_DIGIT"){fields(op,["op","strand"]);if(!names.includes(op.strand))throw Error("Unknown strand");s.register^=Number(strands[op.strand][s[op.strand]]);inverse.unshift({...op})}
   else if(op?.op==="ADD"){fields(op,["op","value"]);integer(op.value,-255,255);s.register=mod(s.register+op.value,256);inverse.unshift({...op,value:-op.value})}
   else if(op?.op==="SWAP"){fields(op,["op","a","b"]);if(!names.includes(op.a)||!names.includes(op.b)||op.a===op.b)throw Error("Invalid swap");[s[op.a],s[op.b]]=[s[op.b],s[op.a]];inverse.unshift({...op})}
   else throw Error("Unknown opcode");
   trace.push({...s});
  }
  return {state:s,inverse,trace,warning:"Only reversible numerical state operations; no external actions or memory writes."};
 }
 function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
 function shuffle(x,r){const a=[...x];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function phases(mode,seed){
  if(!["conventional","shuffled","moss"].includes(mode))throw Error("Unknown encoding");
  const r=rng(seed);
  return names.map((s,k)=>mode==="conventional"?Array.from({length:60},(_,i)=>mod(i*(k+1)+k,10)) :mode==="shuffled"?shuffle([...strands[s]].map(Number),r):[...strands[s]].map(Number));
 }
 function spectral(vector,phase){
  const out=[];
  for(const digits of phase){
   const c=dft(vector.map((v,i)=>({re:v*Math.cos(digits[i]*Math.PI/5),im:v*Math.sin(digits[i]*Math.PI/5)})));
   for(let i=0;i<12;i++)out.push(Math.sqrt(c.slice(i*5,i*5+5).reduce((n,z)=>n+z.re*z.re+z.im*z.im,0)));
  }
  const n=Math.hypot(...out);return out.map(v=>n?v/n:0);
 }
 function synthetic(seed,size){
  const r=rng(seed),rows=[];
  for(let i=0;i<size;i++){
   const y=i%4,n=8+Math.floor(r()*5),nodes=Array.from({length:n},(_,j)=>({id:"n"+j,glyph:glyphs[Math.floor(r()*glyphs.length)]}));
   const edges=[],seen=new Set(),add=(a,b)=>{if(a===b||seen.has(a+":"+b))return;seen.add(a+":"+b);edges.push({from:"n"+a,to:"n"+b,relation:"supports"})};
   // All families have the same number of initial edges. Labels never enter the compiler.
   for(let j=0;j<n;j++){if(y===0)add(j,(j+1)%n);if(y===1)add(j,(j+2)%n);if(y===2)add(j,j===0?1:0);if(y===3)add(j,j%2===0?(j+1)%n:mod(j-1,n))}
   for(let j=0;j<2;j++)add(Math.floor(r()*n),Math.floor(r()*n));
   const shuffled=shuffle(nodes,r),renames=new Map(shuffled.map((v,j)=>[v.id,"x"+j]));
   rows.push({y,graph:{nodes:shuffled.map(v=>({...v,id:renames.get(v.id)})),edges:shuffle(edges,r).map(e=>({...e,from:renames.get(e.from),to:renames.get(e.to)}))}});
  }
  return shuffle(rows,r);
 }
 function benchmark({seed=2026,seeds=5,trainSize=120,validationSize=60,holdoutSize=100}={}){
  integer(seed,0,4294967295);integer(seeds,1,12);integer(trainSize,40,500);integer(validationSize,20,300);integer(holdoutSize,20,500);
  if(seeds*(trainSize+validationSize+holdoutSize)>4000)throw Error("Total benchmark budget exceeded");
  const all=[],modes=["conventional","shuffled","moss"],grid=[0,.25,.5,.75,1];
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const fit=(rows,mix)=>Array.from({length:4},(_,y)=>{const chosen=rows.filter(r=>r.y===y),v=Array(96).fill(0);for(const r of chosen){const x=[...r.v.map(z=>z*Math.sqrt(1-mix)),...r.s.map(z=>z*Math.sqrt(mix))];x.forEach((z,i)=>v[i]+=z)}const n=Math.hypot(...v);return v.map(z=>n?z/n:0)});
  const accuracy=(rows,centroids,mix)=>rows.reduce((n,r)=>{const x=[...r.v.map(z=>z*Math.sqrt(1-mix)),...r.s.map(z=>z*Math.sqrt(mix))];const scores=centroids.map(c=>dot(c,x));return n+Number(scores.indexOf(Math.max(...scores))===r.y)},0)/rows.length;
  for(let t=0;t<seeds;t++){
   const base=(seed+Math.imul(t,2654435761))>>>0;
   const prep=(salt,n)=>synthetic((base^salt)>>>0,n).map(r=>({y:r.y,v:compile(r.graph).vector}));
   const tr=prep(0x11111111,trainSize),va=prep(0x22222222,validationSize),te=prep(0x44444444,holdoutSize);
   const results=modes.map(mode=>{
    const phase=phases(mode,base),encode=rows=>rows.map(r=>({...r,s:spectral(r.v,phase)}));
    const training=encode(tr),validation=encode(va);let chosen=null;
    for(const mix of grid){const c=fit(training,mix),score=accuracy(validation,c,mix);if(!chosen||score>chosen.validation)chosen={mix,c,validation:score}}
    return {mode,mix:chosen.mix,validation:chosen.validation,holdout:accuracy(encode(te),chosen.c,chosen.mix),rawBaseline:accuracy(encode(te),fit(training,0),0)};
   });all.push({seed:base,results});
  }
  return {kind:"synthetic-only",seeds:all,summary:modes.map(mode=>({mode,meanAccuracy:all.reduce((n,r)=>n+r.results.find(x=>x.mode===mode).holdout,0)/seeds})),budget:{candidatesPerMode:grid.length,trainSize,validationSize,holdoutSize},productionPromotion:false,warning:"Matched synthetic classification only; no claim of real AI advantage. Raw hashed motif baseline, equal tuning budgets; no operational writes."};
 }
 return {compile,compare,execute,benchmark,phases};
}
export {createPrism};
export const prism=createPrism({strands:MOSS60,digest:x=>createHash("sha256").update(x).digest("hex"),dft});
