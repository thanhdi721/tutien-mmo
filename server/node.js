import '../build.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync,readdirSync} from 'node:fs';
import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
const service=(await import('../dist/server/index.js')).default;
export function instance(file=':memory:'){
 const db=new DatabaseSync(file);db.exec('PRAGMA busy_timeout=4000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;CREATE TABLE IF NOT EXISTS migrations(file TEXT PRIMARY KEY)');
 for(const name of readdirSync('drizzle').filter(s=>s.endsWith('.sql')).sort()){
  if(db.prepare('SELECT file FROM migrations WHERE file=?').get(name))continue;
  db.exec('BEGIN');db.exec(readFileSync('drizzle/'+name,'utf8'));
  db.prepare('INSERT INTO migrations VALUES(?)').run(name);db.exec('COMMIT')
 }
 const DB={prepare(sql){return {bind(...args){return {
  first:()=>db.prepare(sql).get(...args),
  run:()=>({meta:db.prepare(sql).run(...args)}),
  all:()=>({results:db.prepare(sql).all(...args)})
 }}}},batch(list){db.exec('BEGIN IMMEDIATE');try{let r=list.map(s=>s.run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}};
 const ASSETS={fetch(req){
  const path=new URL(req.url).pathname;
  if(!/^\/[a-zA-Z0-9_-]+\.(png|webp|js|css)$/.test(path))return new Response('',{status:404});
  try{return new Response(readFileSync('public'+path),{headers:{'Content-Type':{png:'image/png',webp:'image/webp',js:'text/javascript',css:'text/css'}[path.split('.').at(-1)]}})}catch{return new Response('',{status:404})}
 }};
 return {fetch:r=>service.fetch(r,{DB,ASSETS}),db}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 mkdirSync('.data',{recursive:true});const app=instance('.data/game.sqlite');
 const port=Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||4173;
 const host=process.argv.includes('--host')?process.argv[process.argv.indexOf('--host')+1]:'127.0.0.1';
 createServer(async(req,res)=>{
  try{
   let data='';for await(let b of req){data+=b.toString();if(data.length>8192){res.writeHead(413);return res.end()}}
   const r=await app.fetch(new Request('http://localhost'+req.url,{method:req.method,body:data||undefined,headers:req.headers}));
   res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))
  }catch{res.writeHead(400);res.end()}
 }).listen(port,host,()=>console.log('Vân Kiếm '+host+':'+port))
}
