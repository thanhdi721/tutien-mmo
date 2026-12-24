'use strict';
const Net=(()=>{
 let token=sessionStorage.getItem('vk10')||'',rev=0,busy=false;
 async function api(path,body={}){
  const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body),signal:AbortSignal.timeout(13000)});
  let v;try{v=await res.json()}catch{throw Error('Không thể kết nối máy chủ.')}
  if(!res.ok){if(res.status===401&&token){sessionStorage.removeItem('vk10');token=''}throw Error(v.error)}
  return v
 }
 function enter(v){token=v.token||token;sessionStorage.setItem('vk10',token);rev=v.rev;window.online=true;return v.state}
 function load(v){
  if(!v.state||v.rev<rev)return;
  rev=v.rev;state=v.state;update(true);window.refresh10?.();window.dress10?.();
 }
 async function act(data,cb){
  if(busy)return;
  busy=true;
  try{let v=await api('act',{...data,rev});load(v);cb?.(v.conflict?'Hồ sơ đã đồng bộ. Hãy thử lại.':v.msg||'')}
  catch(err){if(cb)cb(err.message);else toast(err.message)}
  finally{busy=false}
 }
 async function logout(){try{await api('logout')}catch{}sessionStorage.removeItem('vk10');location.reload()}
 return {api,load,act,enter,logout,get session(){return !!token}}
})();
