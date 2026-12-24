const indexPage=/*HTML*/;
const valid=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n;
function must(condition,msg='Dữ liệu không hợp lệ.',code=400){if(!condition)throw Object.assign(new Error(msg),{status:code})}
const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
const hex=v=>Array.from(new Uint8Array(v),b=>b.toString(16).padStart(2,'0')).join('');
const enc=s=>new TextEncoder().encode(s);
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',enc(s)));
async function verifier(password,salt){
 let k=await crypto.subtle.importKey('raw',enc(password),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc(salt),iterations:100000,hash:'SHA-256'},k,256))
}
function same(a,b){let diff=a.length^b.length;for(let j=0;j<a.length;j++)diff|=a.charCodeAt(j)^b.charCodeAt(j);return !diff}
function initial(name,school,now){
 let s={name,school,start:now,last:now,spent:0,rewards:0,armor:1,book:1,trial:0,wins:0,sect:0,gifts:[]};
 game(s,now);return s
}
const json=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
async function api(req,db,path,now){
 must(req.method==='POST'&&req.headers.get('content-type')?.split(';')[0]==='application/json','Yêu cầu không hợp lệ.',405);
 must(req.headers.get('sec-fetch-site')!=='cross-site','Khác nguồn.',403);
 const text=await req.text();must(text.length<2048);
 let data;try{data=JSON.parse(text)}catch{must(false)}
 must(data&&typeof data==='object'&&!Array.isArray(data));
 const q=(sql,...a)=>db.prepare(sql).bind(...a);
 const one=(...a)=>q(...a).first(),run=(...a)=>q(...a).run();
 if(path==='signup'||path==='login'){
  const name=typeof data.name==='string'?data.name.trim().normalize('NFC'):'',login=name.toLowerCase();
  must(/^[\p{L}\p{N}][\p{L}\p{M}0-9 _-]{1,15}$/u.test(name),'Đạo hiệu từ 2 đến 16 ký tự.');
  must(typeof data.password==='string'&&data.password.length>=8&&data.password.length<=96,'Mật khẩu từ 8 đến 96 ký tự.');
  const bucket=await hash((req.headers.get('cf-connecting-ip')||'local')+':'+Math.floor(now/60000));
  let rate=await one('INSERT INTO limits VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits',bucket,now+120000);
  must(rate.hits<=24,'Thử lại sau một phút.',429);
  let user=await one('SELECT *, (SELECT COUNT(*) FROM rooms WHERE result=players.id AND kind=\'pk\') wins FROM players WHERE login=?',login);
  let salt=user?.salt||hex(bytes(16)),check=await verifier(data.password,salt);
  if(path==='signup'){
   must(valid(data.school,3));must(!user,'Đạo hiệu đã có người dùng.',409);
   let s=initial(name,data.school,now);
   user=await one('INSERT OR IGNORE INTO players(id,login,name,salt,verifier,hero,base_power,created) VALUES(?,?,?,?,?,?,?,?) RETURNING *',crypto.randomUUID(),login,name,salt,check,JSON.stringify(s),game(s,now).base,now);
   must(user,'Đạo hiệu đã có người dùng.',409)
  }else must(user&&same(check,user.verifier),'Đạo hiệu hoặc mật khẩu chưa đúng.',401);
  const token=hex(bytes(32));
  await db.batch([q('DELETE FROM sessions WHERE expires<=?',now),q('DELETE FROM limits WHERE expires<=?',now),q('INSERT INTO sessions VALUES(?,?,?)',await hash(token),user.id,now+604800000)]);
  return {token,state:{...JSON.parse(user.hero),wins:user.wins||0},rev:user.rev}
 }
 const token=req.headers.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
 must(token,'Cần đăng nhập.',401);
 const sid=await hash(token),player=await one('SELECT p.id,p.hero,p.rev,(SELECT COUNT(*) FROM rooms WHERE result=p.id AND kind=\'pk\') wins FROM sessions t JOIN players p ON p.id=t.player WHERE t.digest=? AND expires>?',sid,now);
 must(player,'Phiên đã hết hạn. Hãy đăng nhập lại.',401);
 const {id,rev}=player,s={...JSON.parse(player.hero),wins:player.wins},g=game(s,now);
 if(path==='logout'){await run('DELETE FROM sessions WHERE digest=?',sid);return {ok:true}}
 if(path==='me')return {state:s,rev};
 if(path==='rank'){
  must(valid(data.board,2));
  const col=['power','trial','wins'][data.board];
  const rows=await q(`WITH scores AS (SELECT id,name,json_extract(hero,'$.school') AS k,json_extract(hero,'$.trial') AS trial,
  base_power+30*(2+CAST((1248+(?-created)/1000+json_extract(hero,'$.dao.xp'))/2000 AS INTEGER)) AS power,
  (SELECT COUNT(*) FROM rooms WHERE result=players.id AND kind='pk') AS wins FROM players),
  ranked AS (SELECT name,k,id=? AS self,${col} AS v,ROW_NUMBER() OVER(ORDER BY ${col} DESC,name) AS pos FROM scores)
  SELECT * FROM ranked WHERE pos<=100 OR self=1 ORDER BY pos`,now,id).all();
  return {rows:rows.results}
 }
 const activeSQL='SELECT * FROM rooms WHERE (a=? OR b=?) AND result IS NULL AND expires>? ORDER BY expires DESC LIMIT 1';
 const active=()=>one(activeSQL,id,id,now);
 if(path==='act'){
  if(rev!==data.rev)return {state:s,rev,conflict:true};
  must(!await active(),'Hãy kết thúc trận trước khi thay đổi nhân vật.',409);
  let msg=g.act(data);s.last=now;
  const updated=await one('UPDATE players SET hero=?,base_power=?,rev=rev+1 WHERE id=? AND rev=? RETURNING rev',JSON.stringify(s),game(s,now).base,id,rev);
  must(updated,'Hồ sơ đã đổi, hãy tải lại.',409);
  return {state:s,rev:updated.rev,msg}
 }
 if(path==='lobby'){
  let room=await active();
  const list=await q("SELECT code,json_extract(roster,'$[0].s.name') name,json_extract(roster,'$[0].power') power,json_extract(roster,'$[0].k') k FROM rooms WHERE kind='pk' AND b IS NULL AND a<>? AND result IS NULL AND expires>? ORDER BY expires DESC LIMIT 30",id,now).all();
  return {rooms:list.results,current:room?.code,kind:room?.kind}
 }
 must(['create','join','sync','leave','tower'].includes(path),'Không tìm thấy.',404);
 const named=()=>one('SELECT * FROM rooms WHERE code=? AND (a=? OR b=?)',data.code,id,id);
 let room;
 if(path==='create'||path==='tower'){
  const pk=path==='create',floor=pk?null:data.floor;
  must(pk||(Number.isInteger(floor)&&floor>=-1&&floor<=s.trial));
  const code=hex(bytes(5)).toUpperCase();
  room=await one(`INSERT INTO rooms(code,kind,a,roster,seed,starts,expires,floor) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (${activeSQL}) RETURNING *`,code,pk?'pk':'tower',id,JSON.stringify([g.profile()]),bytes(4).reduce((a,b)=>a*256+b,0),pk?0:now+900,now+120000,floor,id,id,now);
  if(!room)room=await active()
 }else{
  must(typeof data.code==='string'&&/^[A-F0-9]{10}$/.test(data.code));
  if(path==='join'){
   room=await one(`UPDATE rooms SET b=?,roster=json_insert(roster,'$[#]',json(?)),starts=?,expires=?,version=version+1 WHERE code=? AND a<>? AND b IS NULL AND kind='pk' AND result IS NULL AND expires>? AND NOT EXISTS (${activeSQL}) RETURNING *`,id,JSON.stringify(g.profile()),now+3900,now+120000,data.code,id,now,id,id,now);
   must(room,'Phòng đã đầy, hết hạn hoặc bạn đang có trận.',409)
  }else room=await named()
 }
 must(room,'Không tìm thấy trận.',404);
 const code=room.code,seat=room.a===id?0:1;
 if(!room.result&&(path==='leave'||now>=room.expires)){
  let result=path==='leave'&&room.b?(seat?room.a:room.b):'cancel';
  if(room.starts&&now-room.starts>90000)result='draw';
  room=await one('UPDATE rooms SET result=?,version=version+1 WHERE code=? AND result IS NULL RETURNING *',result,code)||await named()
 }
 if(!room.starts&&!room.result)return {code,waiting:true,until:room.expires-now};
 const tick=Math.floor((now-room.starts)*.03);
 if(!room.result&&path==='sync'&&data.move!=null){
  must(valid(data.move,5));
  let log=JSON.parse(room.log);
  must(log.length<360&&(!log.some(([t,i])=>i===seat&&t>Math.max(0,tick)-5)),'Thao tác quá nhanh.',429);
  const command=[Math.max(0,tick),seat,data.move];
  room=await one("UPDATE rooms SET log=json_insert(log,'$[#]',json(?)),version=version+1 WHERE code=? AND result IS NULL AND version=? RETURNING *",JSON.stringify(command),code,room.version)||await named();
  must(room.result||JSON.stringify(JSON.parse(room.log).at(-1))===JSON.stringify(command),'Thử chọn lại chiêu.',409)
 }
 const wire={code,seat,kind:room.kind,roster:JSON.parse(room.roster),floor:room.floor,seed:room.seed,log:JSON.parse(room.log),tick};
 let prize='';
 if(!room.result&&tick>=0){
  const sim=g.simulate(wire,tick);
  if(sim.done){
   let result=sim.win?room.a:sim.units[0].hp<=0&&sim.units[1].hp>0?(room.b||'monster'):'draw';
   if(room.kind==='tower'){
    prize=g.settle(room.floor,sim.win);s.last=now;
    const receipt=crypto.randomUUID();
    const settled=await db.batch([
     q('UPDATE rooms SET result=?,receipt=?,version=version+1 WHERE code=? AND result IS NULL AND version=? AND EXISTS(SELECT 1 FROM players WHERE id=? AND rev=?)',result,receipt,code,room.version,id,rev),
     q('UPDATE players SET hero=?,rev=rev+1,base_power=? WHERE id=? AND rev=? AND EXISTS(SELECT 1 FROM rooms WHERE code=? AND receipt=?)',JSON.stringify(s),game(s,now).base,id,rev,code,receipt)
    ]);
    if(!settled[0].meta.changes)prize='';
   }else await run('UPDATE rooms SET result=?,version=version+1 WHERE code=? AND result IS NULL AND version=?',result,code,room.version);
   room=await named()
  }
 }
 if(room.result){
  const current=await one('SELECT hero,rev,(SELECT COUNT(*) FROM rooms WHERE kind=\'pk\' AND result=?) wins FROM players WHERE id=?',id,id);
  const hero=JSON.parse(current.hero);hero.wins=current.wins;
  return {...wire,prize,state:hero,rev:current.rev,result:room.result===id?'win':['cancel','draw'].includes(room.result)?room.result:'loss'}
 }
 return wire
}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(!url.pathname.startsWith('/api/')){
  if(['/', '/index.html'].includes(url.pathname))return new Response(indexPage,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});
  return env.ASSETS.fetch(req)
 }
 try{return json(await api(req,env.DB,url.pathname.slice(5),Date.now()))}
 catch(e){if(!e.status)console.error(e.message);return json({error:e.status?e.message:'Máy chủ đang bận.'},e.status||500)}
}}
