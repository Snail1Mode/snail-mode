const HTML=__PAGE_JSON__;
const IMAGE=__IMAGE_JSON__;
const GOAL=1000000,COOKIE='__Host-snailmode';
const EXTERNAL_ORIGIN='https://snail1mode.github.io';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const security={'x-content-type-options':'nosniff','referrer-policy':'no-referrer','permissions-policy':'camera=(), microphone=(), geolocation=()','content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'self' https://chatgpt.com",'cache-control':'no-store'};
const resp=(body,status=200,headers={})=>new Response(body,{status,headers:{...security,...headers}});
const json=(body,status=200,headers={})=>resp(JSON.stringify(body),status,{'content-type':'application/json; charset=utf-8',...headers});
function browser(req){const val=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(val||'')?val:null}
const cookie=id=>({'set-cookie':COOKIE+'='+id+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=31536000'});
async function hash(id){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('snailmode:'+id)))).map(b=>b.toString(16).padStart(2,'0')).join('')}
async function state(db,id,day){const r=await db.prepare('SELECT COALESCE((SELECT n FROM tally WHERE id=1),0)+COALESCE((SELECT n FROM mountain_tally WHERE id=1),0) AS total, (EXISTS(SELECT 1 FROM community_steps WHERE browser=? AND day=?) OR EXISTS(SELECT 1 FROM mountain_steps WHERE browser=? AND day=?)) AS contributed').bind(id,day,id,day).first();if(!r||!Number.isSafeInteger(Number(r.total)))throw Error('state unavailable');return {total:Number(r.total),contributed:Boolean(r.contributed),day}}
export default {async fetch(req,env){const url=new URL(req.url);
 if(url.pathname==='/'&&req.method==='GET')return resp(HTML,200,{'content-type':'text/html; charset=utf-8'});
 if(url.pathname==='/hero.jpg'&&req.method==='GET')return resp(Uint8Array.from(atob(IMAGE),c=>c.charCodeAt(0)),200,{'content-type':'image/jpeg','cache-control':'public, max-age=86400'});
 if(url.pathname!=='/api/cm')return resp('Not found',404,{'content-type':'text/plain'});
 const requestOrigin=req.headers.get('origin'), external=requestOrigin===EXTERNAL_ORIGIN;
 const cors=external?{'access-control-allow-origin':EXTERNAL_ORIGIN,'vary':'Origin','access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'content-type, x-snail-browser','access-control-max-age':'600'}:{};
 const answer=(body,status=200,headers={})=>json(body,status,{...headers,...cors});
 if(req.method==='OPTIONS'){if(!external)return answer({error:'origin'},403);return resp(null,204,cors)}
 if(!env.DB)return answer({error:'unavailable'},503);
 try{const externalId=req.headers.get('x-snail-browser');if(external&&!UUID.test(externalId||''))return answer({error:'browser'},400);
 const existing=external?externalId:browser(req), id=existing||crypto.randomUUID(), key=await hash(id), day=new Date().toISOString().slice(0,10);
 if(req.method==='GET')return answer(await state(env.DB,key,day),200,existing?{}:cookie(id));
 if(req.method!=='POST')return answer({error:'method'},405,{'allow':'GET, POST'});
 if(!external&&requestOrigin!==url.origin)return answer({error:'origin'},403);
 if(!existing)return answer({error:'refresh'},400,cookie(id));
 if(!req.headers.get('content-type')?.startsWith('application/json'))return answer({error:'content-type'},415);
 const raw=await req.text();if(raw.length>32||raw!=='{}')return answer({error:'body'},400);
 await env.DB.prepare('INSERT OR IGNORE INTO community_steps (browser,day,created_at) SELECT ?,?,? WHERE COALESCE((SELECT n FROM tally WHERE id=1),0) < ?').bind(key,day,Date.now(),GOAL).run();
 await env.DB.prepare('INSERT OR IGNORE INTO mountain_steps(browser,day,created_at) SELECT ?,?,? WHERE COALESCE((SELECT n FROM tally WHERE id=1),0)=? AND COALESCE((SELECT n FROM mountain_tally WHERE id=1),0)<? AND NOT EXISTS(SELECT 1 FROM community_steps WHERE browser=? AND day=?)').bind(key,day,Date.now(),GOAL,GOAL,key,day).run();
 return answer(await state(env.DB,key,day));
 }catch{return answer({error:'unavailable'},503)}
}};
