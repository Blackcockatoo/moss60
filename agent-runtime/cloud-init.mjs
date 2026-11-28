import pg from "pg";
import {readFile} from "node:fs/promises";
if(!process.env.MOSS60_DATABASE_URL)throw Error("Set MOSS60_DATABASE_URL in your secure shell");
const pool=new pg.Pool({connectionString:process.env.MOSS60_DATABASE_URL,max:1,connectionTimeoutMillis:5000});
try{
 const sql=await readFile(new URL("./cloud-schema.sql",import.meta.url),"utf8");
 await pool.query(sql);
 console.log("MOSS60 cloud schema ready");
}finally{await pool.end()}
