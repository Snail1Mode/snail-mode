import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import vm from 'node:vm';
const db=new DatabaseSync(':memory:');
for(const n of readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+n,'utf8'));
const D1={prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>db.prepare(sql).run(...args)}}}}};
const app=(await import('../worker/index.js')).default;
const origin='https://snail-mode.example';
function call(path,method='GET',cookie,body,headerOrigin=origin,env={DB:D1}){let headers={};if(cookie)headers.Cookie=cookie;if(method==='POST'){headers.Origin=headerOrigin;headers['content-type']='application/json'}return app.fetch(new Request(origin+path,{method,headers,...(method==='POST'?{body:body??'{}'}:{})}),env)}
const page=await call('/');assert.equal(page.status,200);const html=await page.text();assert.match(html,/MOVE 1 CM/);assert.match(html,/hero.jpg/);assert.equal((await call('/hero.jpg')).headers.get('content-type'),'image/jpeg');new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
const start=await call('/api/cm');const c=start.headers.get('set-cookie').split(';')[0];assert.deepEqual(await start.json(),{total:0,contributed:false,day:new Date().toISOString().slice(0,10)});
let x=await call('/api/cm','POST',c);assert.equal(x.status,200);assert.equal((await x.json()).total,1);
x=await call('/api/cm','POST',c);assert.equal((await x.json()).total,1);assert.equal((await (await call('/api/cm','GET',c)).json()).contributed,true);
const c2=(await call('/api/cm')).headers.get('set-cookie').split(';')[0];const repeat=await Promise.all(Array.from({length:5},()=>call('/api/cm','POST',c2)));assert(repeat.every(r=>r.status===200));assert.equal((await (await call('/api/cm','GET',c)).json()).total,2);
assert.equal((await call('/api/cm','POST',c,'{}','https://bad.example')).status,403);assert.equal((await call('/api/cm','POST',null)).status,400);assert.equal((await call('/api/cm','POST',c,'{"x":1}')).status,400);assert.equal((await call('/api/cm','GET',c,undefined,origin,{})).status,503);
db.prepare('UPDATE tally SET n=999999 WHERE id=1').run();
const c3=(await call('/api/cm')).headers.get('set-cookie').split(';')[0];assert.equal((await (await call('/api/cm','POST',c3)).json()).total,1000000);
assert.equal(db.prepare('SELECT COUNT(*) AS c FROM mountain_steps').get().c,0);assert.equal((await (await call('/api/cm','POST',c3)).json()).total,1000000);
const c4=(await call('/api/cm')).headers.get('set-cookie').split(';')[0];assert.equal((await (await call('/api/cm','POST',c4)).json()).total,1000001);assert.equal((await (await call('/api/cm','POST',c4)).json()).total,1000001);
assert.equal(db.prepare('SELECT n FROM tally WHERE id=1').get().n,1000000);db.prepare('UPDATE mountain_tally SET n=1000000 WHERE id=1').run();
const c5=(await call('/api/cm')).headers.get('set-cookie').split(';')[0];assert.deepEqual(await (await call('/api/cm','POST',c5)).json(),{total:2000000,contributed:false,day:new Date().toISOString().slice(0,10)});
assert.equal(db.prepare('SELECT COUNT(*) AS c FROM community_steps').get().c,3);assert.equal(db.prepare('SELECT COUNT(*) AS c FROM mountain_steps').get().c,1);
console.log('PASS: initial zero, duplicate and concurrent protection, scope and invalid input, stage 1 exact boundary, no double entry, stage 2 opens, old stage count retained, final cap. Local test only.');

db.prepare('DELETE FROM community_steps').run();db.prepare('DELETE FROM mountain_steps').run();
db.prepare('UPDATE tally SET n=0 WHERE id=1').run();db.prepare('UPDATE mountain_tally SET n=0 WHERE id=1').run();
const ext='https://snail1mode.github.io',extID=crypto.randomUUID();
function remote(method,origin=ext,id=extID){
 const headers={'Origin':origin,'X-Snail-Browser':id,'Content-Type':'application/json'};
 return app.fetch(new Request(origin==='bad'?'https://snail-mode.example/api/cm':'https://snail-mode.example/api/cm',{method,headers,...(method==='POST'?{body:'{}'}:{})}),{DB:D1});
}
let pre=await remote('OPTIONS');assert.equal(pre.status,204);assert.equal(pre.headers.get('access-control-allow-origin'),ext);
assert.equal((await remote('OPTIONS','https://untrusted.example')).status,403);
let get=await remote('GET');assert.equal(get.headers.get('access-control-allow-origin'),ext);assert.equal(get.headers.get('set-cookie'),null);assert.equal((await get.json()).total,0);
let post=await remote('POST');assert.equal(post.status,200);assert.equal((await post.json()).total,1);
assert.equal((await (await remote('POST')).json()).total,1);
assert.equal((await (await call('/api/cm')).json()).total,1);
assert.equal((await remote('POST','https://untrusted.example')).status,403);
assert.equal((await remote('POST',ext,'invalid')).status,400);
console.log('PASS: exact-origin CORS, valid browser ID, same stored tally and daily dedup. No production writes.');
