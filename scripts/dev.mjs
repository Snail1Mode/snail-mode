import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from '../worker/index.js'
const sql=new DatabaseSync(':memory:');for(const f of ['0000_steps.sql','0001_tally.sql','0002_increment.sql','0003_mountain_steps.sql','0004_mountain_tally.sql','0005_mountain_increment.sql'])sql.exec(readFileSync(new URL('../drizzle/'+f,import.meta.url),'utf8'))
const DB={prepare(query){let params=[];return {bind(...p){params=p;return this},async all(){return {results:sql.prepare(query).all(...params)}},async first(){return sql.prepare(query).get(...params)},async run(){return sql.prepare(query).run(...params)}}}}
let port=Number(process.env.PORT)||5173;const idx=process.argv.indexOf('--port');if(idx>=0)port=Number(process.argv[idx+1])||port
createServer(async (req,res)=>{try{let chunks=[];for await(const c of req)chunks.push(c);const origin=req.headers.origin||'http://'+req.headers.host;const url=new URL(req.url,origin);let options={method:req.method,headers:req.headers};if(!['GET','HEAD'].includes(req.method)){options.body=Buffer.concat(chunks)}const r=await worker.fetch(new Request(url,options),{DB});res.statusCode=r.status;for(const [k,v] of r.headers)res.setHeader(k,v);res.end(Buffer.from(await r.arrayBuffer()))}catch(e){res.statusCode=500;res.end('Preview unavailable')}}).listen(port,'0.0.0.0',()=>console.log('Preview listening on '+port))
