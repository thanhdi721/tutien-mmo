import {instance} from '../server/node.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
test('registration, persistence, isolation, authoritative combat and rankings',async()=>{
 const {db,fetch}=instance();
 async function call(path,data={},token='',expected=200){
  const r=await fetch(new Request('http://localhost/api/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(data)}));
  const v=await r.json();assert.equal(r.status,expected,JSON.stringify(v));return v
 }
 const account={name:'Bạch Vân',password:crypto.randomUUID(),school:3};
 const a=await call('signup',account),b=await call('signup',{...account,name:'Hỏa Vũ',school:1}),c=await call('signup',{...account,name:'Thanh Long',school:0});
 await call('signup',account,'',409);await call('me',{},'',401);
 await call('login',{...account,password:'wrong-password'},'',401);
 const {token}=a;
 let rev=1;
 async function change(d){const r=await call('act',{...d,rev},token);rev++;assert.equal(r.rev,rev);return r.state}
 assert.equal((await change({type:'forge',page:0,i:0,a:'plus'})).dao.items[0].plus,1);
 assert.equal((await change({type:'hub',cmd:'upgrade',selected:1})).gear[0].level,2);
 assert.equal((await change({type:'daily',a:'upgrade',tab:2})).book,2);
 assert.equal((await change({type:'school',k:2})).school,2);
 await call('act',{type:'hack',rev},token,400);
 assert.equal((await call('login',account)).state.school,2);
 let {code}=await call('create',{},token);
 await call('join',{code},token,409);
 assert.equal((await call('join',{code},b.token)).seat,1);
 await call('sync',{code},c.token,404);
 await call('sync',{code,move:4},token);await call('sync',{code,move:1},b.token);
 const past=t=>db.prepare('UPDATE rooms SET starts=? WHERE code=?').run(Date.now()-t,code);
 past(4200);let left=await call('sync',{code},token),right=await call('sync',{code},b.token);
 assert.equal(left.log.length,2);assert.deepEqual(left.roster,right.roster);assert.equal(left.roster[0].k,2);
 past(91000);left=await call('sync',{code},token);right=await call('sync',{code},b.token);
 assert.deepEqual([left.result,right.result].sort(),['loss','win']);
 assert.equal((await call('rank',{board:2},token)).rows[0].v,1);
 assert.equal((await call('me',{},left.result==='win'?token:b.token)).state.wins,1);
 assert.equal((await call('login',account)).state.wins,left.result==='win'?1:0);
 code=(await call('tower',{floor:0},token)).code;past(91500);
 const tower=await call('sync',{code},token);assert.ok(tower.result);
 assert.equal((await call('sync',{code},token)).rev,rev+1);
 await call('logout',{},token);await call('me',{},token,401);db.close()
});
