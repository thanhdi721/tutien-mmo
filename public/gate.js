'use strict';
const Gate=(()=>{
 const el=document.getElementById('gate9'),id='tinhTam_v1',accounts='vk9.accounts',get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 const safe=n=>String(n||'').replace(/[^\p{L}\p{M}0-9 _-]/gu,'').slice(0,16).trim();
 const wings=new Image();wings.src='dao.webp';
 let players=get(accounts)||[],guest=get(id),k=0,chosen='',pending=null,kind='guest',loading=false;
 const splash='<div class="brand9"><small>✦　TĨNH TÂM TU LUYỆN　✦</small><h1>Vân Kiếm</h1><span>PHIÊN BẢN 10　 ·　 CỬU THIÊN</span></div>';
 const hint='<p class="hint9">Hồ sơ lưu trên trình duyệt này. Xóa dữ liệu trang sẽ mất tiến độ.</p>';
 const keyFor=n=>'vk9.hero.'+n.toLowerCase();
 function error(text){el.querySelector('output').textContent=text}
 function onlineForm(reg=false){
  el.className='';kind='online';
  el.innerHTML=splash+'<section class="panel9"><div class="title9">'+(reg?'Tạo tài khoản':'Đăng nhập')+'</div><p class="server10">◆　Thiên giới · S1　◆</p><form><label>Đạo hiệu<input id="onlineName" autocomplete="username" required maxlength="16" placeholder="Tên nhân vật"></label><label>Mật khẩu<input id="onlinePass" type="password" required minlength="8" maxlength="96" placeholder="Tối thiểu 8 ký tự" autocomplete="'+(reg?'new-password':'current-password')+'"></label><button class="gold9">'+(reg?'Chọn môn phái':'Vào game')+'</button></form><output></output><button class="alt9" id="other10">'+(reg?'Đã có tài khoản':'Đăng ký tài khoản')+'</button><button class="link9" id="legacy10">Chơi khách / Hồ sơ V9 trên máy</button><p class="hint9">Nhân vật online lưu trên máy chủ. Đạo hiệu, môn phái và hạng được hiển thị cho người chơi khác.</p></section>';
  el.querySelector('#other10').onclick=()=>{if(!loading)onlineForm(!reg)};
  el.querySelector('#legacy10').onclick=()=>{if(!loading)form()};
  el.querySelector('form').onsubmit=async e=>{
   e.preventDefault();if(loading)return;
   const name=el.querySelector('#onlineName').value.trim().normalize('NFC');
   if(name.length<2||name!==safe(name))return error('Đạo hiệu từ 2 đến 16 ký tự, dùng chữ hoặc số.');
   const payload={name,password:el.querySelector('#onlinePass').value};
   if(reg){pending=payload;chosen=name;return choose()}
   loading=true;error('Đang kết nối…');
   try{start('server',Net.enter(await Net.api('login',payload)))}catch(e){error(e.message)}finally{loading=false}
  }
 }
 function form(mode='login'){
  el.className='';kind=mode;
  let register=mode==='register',last=get('vk9.last'),has=players.length>0;
  el.innerHTML=splash+'<section class="panel9"><div class="title9">✦　'+(register?'Tạo tài khoản':'Đăng nhập')+'　✦</div><form>'+
   (register||has?'<label>Đạo hiệu<input id="user9" required maxlength="16" autocomplete="off" placeholder="Tên nhân vật" value="'+(!register?safe(last||players[0]?.name):'')+'"></label><label>Mã PIN trên máy<input required type="password" id="pin9" placeholder="4 – 8 chữ số" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="off"></label><button class="gold9">'+(register?'Chọn môn phái':'Vào game')+'</button>':'<p>Chọn môn phái, tu luyện và chinh phục Tháp Trấn Yêu.</p><button type="button" class="gold9" data-mode="register">Tạo tài khoản</button>')+
   '</form><output></output>'+(!register?'<button class="alt9" data-mode="guest">'+(guest?'Tiếp tục · '+safe(guest.name||'Thanh Dĩ')+' (khách)':'Chơi khách')+'</button>':'')+
   (register||has?'<button class="link9" data-mode="'+(register?'login':'register')+'">'+(register?'‹ Quay lại':'Tạo tài khoản mới')+'</button>':'')+hint+'<button id="online10" class="link9">‹ Đăng nhập online</button></section>';el.querySelector('#online10').onclick=()=>onlineForm();
  el.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
   if(loading)return;
   let m=b.dataset.mode;if(m!=='guest')return form(m);
   if(guest)return start(id);
   kind='guest';chosen='';choose()
  });
  el.querySelector('form').onsubmit=async e=>{
   e.preventDefault();if(loading||(!has&&!register))return;
   const raw=document.getElementById('user9').value.trim().normalize('NFC'),pin=document.getElementById('pin9').value;
   if(raw!==safe(raw)||raw.length<2)return error('Tên từ 2 đến 16 ký tự, dùng chữ hoặc số.');
   let key=keyFor(raw),found=players.find(x=>keyFor(x.name)===key);
   if(register&&found)return error('Đạo hiệu đã được dùng trên máy.');
   if(!register&&!found)return error('Không tìm thấy tài khoản trên máy.');
   loading=true;
   try{
    const salt=found?.salt||Array.from(crypto.getRandomValues(new Uint8Array(16)));
    const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
    const digest=Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:new Uint8Array(salt),iterations:600000,hash:'SHA-256'},material,256))).join('.');
    if(register){pending={name:raw,salt,digest};chosen=raw;choose()}
    else if(digest!==found.digest)error('Mã PIN chưa đúng.');
    else if(!get(key))error('Không tìm thấy dữ liệu nhân vật.');
    else{localStorage.setItem('vk9.last',JSON.stringify(found.name));start(key)}
   }catch{error('Hãy mở bằng HTTPS hoặc localhost và bật lưu dữ liệu. Bạn cũng có thể chơi khách.')}
   finally{loading=false}
  }
 }
 function choose(){
  el.className='choose9';let p=paths5[k];
  el.innerHTML='<section class="panel9"><button class="back9">‹ Quay lại</button><div class="title9">Chọn môn phái</div><div class="tabs5">'+paths5.map((v,i)=>'<button class="'+(k===i?'selected':'')+'" data-k="'+i+'" style="--color:'+v.hue+'">'+ability5(i,3)+(i===3?'Tán Tu':v.short)+'</button>').join('')+'</div><div class="chooseGrid9"><div class="hero9"><canvas width="400" height="390"></canvas><strong>'+p.name+'</strong></div><div>'+book5(k)+'</div></div><form>'+(kind==='guest'?'<input id="nick9" placeholder="Nhập đạo hiệu" maxlength="16" value="'+safe(chosen)+'">':'<strong>'+chosen+'</strong>')+'<button class="gold9">Bước vào tiên giới</button></form><output></output></section>';
  el.style.setProperty('--aura',p.hue);portrait(el.querySelector('canvas'),k,0);
  el.querySelector('.back9').onclick=()=>{if(!loading)kind==='online'?onlineForm(true):form()};
  el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(kind==='guest')chosen=document.getElementById('nick9').value;k=+b.dataset.k;choose()});
  el.querySelector('form').onsubmit=e=>{
   e.preventDefault();
   if(kind==='online'){
    if(loading)return;
    loading=true;error('Đang tạo nhân vật…');
    Net.api('signup',{...pending,school:k}).then(v=>{pending=null;start('server',Net.enter(v))}).catch(err=>error(err.message)).finally(()=>loading=false);
    return
   }
   let local=kind==='guest',name=local?document.getElementById('nick9').value.trim().normalize('NFC')||'Thanh Dĩ':chosen;
   if(safe(name)!==name||name.length<2)return error('Đạo hiệu từ 2 đến 16 ký tự, dùng chữ hoặc số.');
   let key=local?id:keyFor(name),s={name,school:k,start:Date.now(),spent:0,rewards:0,armor:1,book:1,trial:0,wins:0,sect:0,gifts:[],last:0};
   try{
    if(get(key))return error('Đã có nhân vật, hãy tải lại và đăng nhập.');
    if(!local){let all=get(accounts)||[];localStorage.setItem(accounts,JSON.stringify([...all,pending]));localStorage.setItem('vk9.last',JSON.stringify(name))}
    localStorage.setItem(key,JSON.stringify(s))
   }catch{if(!local)return error('Không thể lưu. Hãy bật bộ nhớ trình duyệt.')}
   start(key,s)
  }
 }
 function feather(c,x,y,w,t){
  if(!wings.naturalWidth)return;
  const a=wings.naturalWidth/4;
  c.save();c.translate(x,y);c.scale(1,.86+.09*Math.sin(t*5));c.drawImage(wings,a*3,a*2,a,a,-w/2,-w*.59,w,w);c.restore()
 }
 function portrait(canvas,j,style){
  const im=avatars5[j],r=crops5[j][0],scale=360/Math.max(r[2],r[3]);
  im.decode().then(()=>{const c=canvas.getContext('2d');c.clearRect(0,0,400,390);if(style===3)feather(c,200,195,415,0);c.filter=tint(style);c.drawImage(im,...r,200-r[2]*scale/2,370-r[3]*scale,r[2]*scale,r[3]*scale)}).catch(()=>{})
 }
 function tint(n){return ['none','sepia(.48) saturate(2.6) hue-rotate(320deg)','hue-rotate(83deg) saturate(1.65)','sepia(.75) saturate(2.2)'][n]||'none'}
 async function start(key,s){
  if(window.gameKey)return;
  window.gameKey=key;window.newHero=s;
  el.innerHTML='<div class="title9">Đang mở động phủ…</div>';
  try{
   await Promise.all(['dao','character','idle','motion','fight','tower','spirit','sim','battle','cultivation'].map(src=>
    new Promise((ok,fail)=>{let tag=document.createElement('script');tag.async=false;tag.src=src+'.js';tag.onload=ok;tag.onerror=fail;document.body.append(tag)})))
   document.querySelector('main').removeAttribute('inert');el.remove()
  }catch{el.innerHTML='<button class="gold9">Tải lại trò chơi</button>';el.firstChild.onclick=()=>location.reload()}
 }
 if(Net.session){Net.api('me').then(v=>start('server',Net.enter(v))).catch(()=>onlineForm())}else onlineForm();
 return {safe,feather,portrait,tint,get,accounts,keyFor}
})();
