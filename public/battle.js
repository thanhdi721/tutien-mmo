'use strict';
const Battle=(()=>{
 let live=null,waiting=0;
 const hall=document.createElement('dialog');hall.id='lobby10';document.body.append(hall);
 hall.onclose=()=>clearTimeout(waiting);
 function roomBtn(cmd,label,style='alt9'){return '<button data-room="'+cmd+'" class="'+style+'">'+label+'</button>'}
 function lobby(){
  if(!hall.open)hall.showModal();
  hall.innerHTML='<h3>Luận kiếm · S1</h3><div id="rooms10">Đang tìm đối thủ…</div>'+roomBtn('close','Về động phủ');
  async function list(){
   const panel=hall.querySelector('#rooms10');if(!panel)return;
   try{
    const data=await Net.api('lobby');if(!panel.isConnected||!hall.open)return;
    panel.innerHTML=data.current?'<p>Bạn đã có trận '+(data.kind==='pk'?'PK':'phó bản')+'</p><b>'+data.current+'</b><br>'+roomBtn('resume'+data.current,'Vào lại','gold9')+roomBtn('quit'+data.current,'Rời trận'):
    '<p>Hai người chơi online · Mỗi trận tối đa 90 giây.<br>Đánh tự động hoặc chọn chiêu bằng Q E R F.</p>'+roomBtn('create','Tạo phòng PK','gold9')+'<p>Phòng đang chờ · '+data.rooms.length+'</p>'+data.rooms.map(r=>'<div class="room10">'+ability5(r.k,3)+'<span>'+Gate.safe(r.name)+'<small>'+r.code+' · '+rating(r.power)+'</small></span>'+roomBtn('join'+r.code,'So tài')+'</div>').join('');
    waiting=setTimeout(list,2700)
   }catch(e){panel.textContent=e.message}
  }
  clearTimeout(waiting);list()
 }
 async function enterRoom(path,data={}){
  clearTimeout(waiting);
  if(!hall.open)hall.showModal();
  hall.innerHTML='<h3>Kết nối máy chủ…</h3>';
  const token=++stamp;
  try{
   const packet=await Net.api(path,data);
   if(token!==stamp)return;
   if(packet.waiting){
    hall.innerHTML='<h3>Chờ đối thủ</h3><b>'+packet.code+'</b><p>Nhờ bạn chơi vào Đấu trường và chọn phòng có mã trên.<br>Còn '+Math.ceil(packet.until/1000)+' giây</p>'+roomBtn('quit'+packet.code,'Hủy phòng');
    if(hall.open)waiting=setTimeout(()=>enterRoom('sync',{code:packet.code}),1350);
    return
   }
   if(packet.result){Net.load(packet);hall.close();toast('Trận đã kết thúc');return}
   hall.close();await beginLive(packet,token)
  }catch(e){hall.innerHTML='<h3>Chưa vào được trận</h3><p></p>'+roomBtn('list','Đấu trường')+roomBtn('close','Đóng');hall.querySelector('p').textContent=e.message}
 }
 hall.onclick=async e=>{
  const a=e.target.closest('button')?.dataset.room;if(!a)return;
  if(a==='close'){hall.close();return}
  if(a==='list')return lobby();
  if(a==='create')return enterRoom('create');
  if(a.startsWith('join'))return enterRoom('join',{code:a.slice(4)});
  if(a.startsWith('resume'))return enterRoom('sync',{code:a.slice(6)});
  if(a.startsWith('quit')){
   clearTimeout(waiting);stamp++;
   try{Net.load(await Net.api('leave',{code:a.slice(4)}));hall.close();toast('Đã rời phòng')}catch(err){hall.close();toast(err.message)}
  }
 };
 function resetLive(){
  if(live){clearTimeout(live.timer);live=null}
  $('#rate4').hidden=false;$('#stop4').textContent='Ⅱ';$('#stop4').setAttribute('aria-label','Tạm dừng')
 }
 async function beginLive(p,token){
  mode=p.kind==='pk'?4:3;
  if(mode===4)run=null;else if(!run||run.floor!==p.floor)run=new TowerRun(p.floor);
  showRun();paused=true;speed=1;auto=true;fx=[];texts=[];shake=0;frameAt=-1;
  cancelAnimationFrame(animation);clearInterval(countdown);
  const l=live={p,tick:p.tick,at:performance.now(),move:null,sending:false,lastCount:0};
  match=replay10(p,Math.max(0,p.tick),()=>{});match.emit=event;
  root.hidden=false;document.body.classList.add('battling');$('#shade4').hidden=true;resize();setSkills();
  $('#mode4 strong').textContent=mode===4?'Luận kiếm · S1':'Tháp Trấn Yêu';
  $('#mode4 span').textContent=mode===4?p.code:run.title;
  $('#rate4').hidden=true;$('#stop4').textContent='Rời trận';$('#stop4').setAttribute('aria-label','Rời trận');
  $('#auto4').classList.add('lit4');$('#auto4').textContent='Tự đánh';
  for(let [i,u] of match.units.entries()){
   bars[i].querySelector('strong').textContent=(i===p.seat?'Bạn · ':'')+u.s.name;
   bars[i].querySelector('span').textContent=u.k<0?'Thủ lĩnh':paths5[u.k].short
  }
  updateHUD(true);say('Chuẩn bị…');
  await Promise.all([...match.units.filter(u=>u.k>=0).flatMap(u=>[familiar8.sheet(u.k),avatars5[u.k]]),sheets[2],...(mode===3?[sheets[1]]:[])].map(im=>im.decode()));
  if(token!==stamp)return;
  paused=false;last=performance.now();animation=requestAnimationFrame(frame);poll(l)
 }
 function sendMove(move){
  if(!live||live.p.result||paused)return;
  live.move=move;say(move>0&&move<5?'Chọn '+skill5(live.p.roster[live.p.seat].k,move):move?'Tự đánh':'Tự chọn',.75);
  if(!live.sending){clearTimeout(live.timer);poll(live)}
 }
 async function poll(l){
  if(live!==l||l.sending)return;
  l.sending=true;const move=l.move;l.move=null;
  try{
   const p=await Net.api('sync',{code:l.p.code,move});
   if(live!==l)return;
   if(!l.commands)l.commands=l.p.log;
   if(p.log.length!==l.p.log.length){
    if(p.log.slice(l.p.log.length).some(([tick])=>tick<match.time*30)){
     l.commands=p.log;match=replay10(p,Math.floor(match.time*30+.01),()=>{});match.emit=event;fx=[];frameAt=-1
    }else l.p.log.push(...p.log.slice(l.p.log.length))
   }
   // The simulator retains its original command array until a rewind.
   if(!l.commands)l.commands=l.p.log;
   if(l.commands!==p.log)l.commands.splice(0,l.commands.length,...p.log);
   p.log=l.commands;
   l.p=p;l.tick=p.tick;l.at=performance.now();l.errors=0;
   if(p.result){Net.load(p);return}
  }catch(e){
   if(live!==l)return;
   say(e.message,2);l.errors=(l.errors||0)+1;
   if(l.errors>=5){close();toast('Mất kết nối. Mở Đấu trường để vào lại.');return}
  }finally{l.sending=false}
  l.timer=setTimeout(()=>poll(l),l.move==null?670:100)
 }
 function liveFrame(dt,now){
  const l=live,p=l.p;
  const target=l.tick+min(36,(now-l.at)*.03);
  if(target<0)say('Khai chiến · '+Math.ceil(-target/30),.25);
  if(target-match.time*30>75){match=replay10(p,Math.floor(target)-4,()=>{});match.emit=event;frameAt=-1;fx=[];texts=[]}
  match.advance(Math.floor(target));updateHUD(true);draw(dt);
  if(p.result){
   if(!l.end)l.end=now;
   if(now-l.end>690){
    const trial=mode===3,won=p.result==='win';
    if(run){
     if(won){run.wins++;run.items++;run.coins+=Number(p.prize.match(/^\+(\d+)/)?.[1]||0);
      if(state.trial>run.floor&&run.floor===state.trial-1&&!run.farming){run.floor=state.trial}else run.farming=true
     }else{run.losses++;run.floor=Math.max(-1,run.floor-1);run.farming=true}
     showRun()
    }
    match.done=true;match.win=won;
    const me=match.units[p.seat];
    card(won?'Chiến thắng':p.result==='draw'?'Hòa':'Bại trận','<p>'+me.s.name+' · '+fmt(me.damage)+' sát thương</p><p>'+(p.prize||(won?'Đã ghi nhận 1 trận thắng PK':'Kết quả đã lưu trên máy chủ'))+'</p>',trial?(run.farming?'Farm tiếp':'Tầng tiếp'):'Tìm đối thủ');
    if(!trial)$('#again4').onclick=()=>{close();lobby()};
    return
   }
  }
  animation=requestAnimationFrame(frame)
 }
 async function abandon(){
  if(!live||live.p.result)return;
  let code=live.p.code;
  try{Net.load(await Net.api('leave',{code}));close();toast('Đã rời trận')}catch(e){say(e.message,2)}
 }
 const root=document.createElement('section');
 root.id='battle';root.hidden=true;document.body.append(root);
 const hud='<div class="fighter4"><div class="id4"><strong></strong><span></span></div><div class="meter4"><div></div><b></b></div><div class="mana4"><div></div></div></div>';
 root.innerHTML='<canvas></canvas><div class="hud4">'+hud+'<div id="mode4"><strong></strong><span></span><b></b></div>'+hud+'</div><div id="call4"><span></span></div><div id="ctl4"><button id="runBtn5" class="lit4">Liên tục ✓</button><button id="stop4" aria-label="Tạm dừng">Ⅱ</button><button id="rate4">×1</button><button id="auto4" class="lit4">Tự đánh</button></div><div id="skills4"></div><div id="run5"></div><div id="shade4" hidden><div id="report4"></div></div>';
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d'),bars=[...root.querySelectorAll('.fighter4')];
 let skills=[],run=null,countdown=0,hiddenSince=0,fast=false,loading=false;
 function setSkills(){
  const k=match.units[live?.p.seat||0].k;
  $('#skills4').innerHTML=moves.slice(1).map((m,i)=>'<button data-skill="'+(i+1)+'" title="'+paths5[k].skills[i][1]+' · '+fmt(m.mana)+' MP"><span class="gem4" style="--core:'+paths5[k].hue+'">'+ability5(k,i)+'<b>'+m.key+'</b><u></u></span>'+skill5(k,i+1)+'</button>').join('');
  skills=[...root.querySelectorAll('[data-skill]')];skills.forEach((el,i)=>el.onclick=()=>queue(i+1))
 }
 let speed=1,auto=true,mode,match,fx=[],texts=[],paused=false,endedAt=0,last=0,animation,shake=0,callUntil=0,frameAt=0,worldW,worldH,base,unit,stamp=0;
 const pi=Math.PI,tau=pi*2,{sin,cos,max,min,random}=Math;
 const sheets=[null,'beast.png','arena.png'].map(path=>{if(!path)return null;let im=new Image();im.src=path;return im});
 const frames=[
 [[36,13,378,410],[449,57,399,360],[872,60,514,365],[1391,3,350,424],[32,454,382,420],[441,503,411,359],[865,502,522,373],[1389,442,352,438]],
 [[11,24,429,367],[445,46,435,332],[889,10,443,380],[1341,10,432,396],[3,542,438,306],[451,531,434,285],[887,498,442,305],[1334,445,439,430]]
 ];
 function resize(){
  let d=min(devicePixelRatio||1,1.75);worldW=innerWidth;worldH=innerHeight;
  canvas.width=Math.round(worldW*d);canvas.height=Math.round(worldH*d);c.setTransform(d,0,0,d,0,0);
  base=worldH*(worldW/worldH<=.8?.66:.726);
  unit=min(worldW*.245,worldH*.392);if(worldW<worldH)unit=min(worldW*.36,worldH*.32)
 }
 function say(str,dur=1){$('#call4 span').textContent=str;callUntil=match.time+dur}
 function origin(u){return worldW*(u.i?.742:.258)}
 function dash(u){
  if(!u.action||u.action.m>1)return 0;
  const q=clamp4((match.time-u.action.start)/u.action.duration,0,1);
  return q<.30?sin(q/.30*pi/2)**2:q<.63?1:cos((q-.63)/.37*pi/2)**2
 }
 function position(u){
  let action=u.action,t=match.time,side=u.i?-1:1,x=origin(u),y=base,pose=0,angle=0;
  if(action){
   let q=min(1,(t-action.start)/action.duration),m=action.m;
   if(m>=2){if(q<.78){pose=3;y-=unit*(m===4?.22:m===3?.18:.09)*sin(pi*q/.78)}}
   else{
    let p=dash(u),other=dash(match.units[1-u.i]);
    let dist=worldW*.484-unit*.77;
    x+=side*dist*p/max(1,p+other);y-=unit*.075*sin(pi*p);
    pose=q<.23?1:q<.66?2:q<.88?1:0;
    if(m===1&&q>.35&&q<.55){pose=3;y-=unit*.14*sin(pi*(q-.35)/.2)}
   }
  }
  if(u.flash>t){x-=side*unit*.06*(u.flash-t)/.122;angle=-side*.078}
  if(!u.hp){angle=-side*1.1;y+=unit*.04}
  return {x,y,pose,angle,side}
 }
 function label(u,str,col,big=false,heal=false){
  let x=origin(u)+(random()-.5)*unit*.18;
  for(const prior of texts)if(prior.sign===(u.i?1:-1)&&prior.heal===heal)prior.y-=max(0,unit*.14-prior.age*unit*.43);
  texts.push({x,y:base-unit*(heal?.55:1.04),str,col,big,age:0,sign:u.i?1:-1,heal})
 }
 function event(type,u,n,crit,m){
  let p=position(u),x=p.x,y=p.y-unit*.43,t=match.time;
  if(fast)return;
  switch(type){
   case 'cast':
    if(n>0)say((u.i!==(live?.p.seat||0)?'Đối thủ · ':'')+skill5(u.k,n),n===4?1.25:.78);
    fx.push({u,v:match.units[1-u.i],m:n,life:u.action.duration,age:0,start:t});
    break;
   case 'shield':label(u,skill5(u.k,2),'#a2ffee');break;
   case 'tick':label(u,(crit===1?'Cháy ':'Độc ')+'−'+fmt(n),crit===1?'#ff985b':'#dd8fff');break;
   case 'revive':say('Niết bàn · Hồi sinh',1.3);break;
   case 'miss':label(u,'Né tránh','#bceaff');break;
   case 'stun':label(u,'Choáng','#ffcf4c',false,true);break;
   case 'heal':label(u,'+'+fmt(n),'#66ffb9',false,true);break;
   case 'counter':label(u,'Phản đòn −'+fmt(n),'#ffc695',false,true);break;
   case 'hit':
    label(u,(crit?'BẠO KÍCH  ':'')+'−'+fmt(n),crit?'#ffdc54':u.i?'#fffce1':'#ff8a78',crit);
    shake=max(shake,m===4?12:m===3||crit?6:2);
    fx.push({hit:true,u:match.units[1-u.i],v:u,m,x,y,crit,age:0,life:m===4?.63:m===3?.49:.32});
    break;
   case 'end':finish(n);break
  }
 }
 function ring(x,y,r,hue,aspect=1){
  c.strokeStyle=hue;c.lineWidth=2;c.beginPath();c.ellipse(x,y,r,r*aspect,0,0,tau);c.stroke()
 }
 function drawUnit(u){
  let {x,y,angle,pose,side}=position(u),t=match.time;
  let animal=u.i&&mode===3,atlas=animal?1:0,idx=pose+4*(animal?Math.max(0,match.n)%2:u.i),rect=frames[atlas][idx];
  let h=unit*(animal?[.91,.78,.82,1.06][pose]:[1,.86,.88,1.03][pose]),w=h*rect[2]/rect[3];
  c.save();c.fillStyle='#030c1c99';c.beginPath();c.ellipse(x,base,unit*.42,unit*.066,0,0,tau);c.fill();
  let col=animal?'#ff7553':paths5[u.k].hue;c.shadowColor=col;c.shadowBlur=10;ring(x,base,unit*.46,col,.16);
  c.shadowBlur=0;
  if((u.skin??(u.i?0:state.dao.skin))===3)Gate.feather(c,x,y-unit*.51,unit*1.43,t);
  c.translate(x,y);c.rotate(angle);if(!animal)c.scale(side,1);
  if(!pose)c.translate(0,sin(t*4+u.i)*unit*.009);
  if(u.flash>t)c.filter='brightness(1.38)';
  if(animal)c.drawImage(sheets[1],...rect,-w*.5,-h,w,h);
  else{
   const q=u.action?min(1,(match.time-u.action.start)/u.action.duration):1;
   const seq=u.action?.m>=2?[0,8,8,9,9,10,10,10,10,11,11,0]:[0,1,2,3,4,5,6,6,7,3,2,1,0];
   let frame=seq[min(seq.length-1,Math.floor(q*seq.length))];
   if(!u.hp)frame=8;
   if(u.skin!=null||!u.i)c.filter=(u.flash>t?"brightness(1.38) ":"")+((u.skin??state.dao.skin)?Gate.tint(u.skin??state.dao.skin):"brightness(1)");
   const row=crops5[u.k],r=row[frame],size=unit/row[0][3];
   h=r[3]*size;w=r[2]*size;
   if(frame>=1&&frame<=3){
    for(let i=3;i>0;i--){c.globalAlpha=.07*(4-i);c.drawImage(avatars5[u.k],...r,-w*.5-i*unit*.08*(q>.5?-1:1),-h,w,h)}
    c.globalAlpha=1
   }
   c.drawImage(avatars5[u.k],...r,-w*.5,-h,w,h)
  }
  c.restore();
  if(u.guard>t){c.save();c.shadowBlur=13;c.shadowColor=col;c.fillStyle=col+'29';ring(x,y-h*.5,h*.59,col);c.fill();ring(x,y-h*.5,h*.55,'#ffe89e');c.restore()}
  if(u.burn>t||u.drain>t){
   c.save();c.fillStyle=u.drain>t?'#ffaaf9':match.units[1-u.i].k===1?'#ff9236':'#da68ff';c.shadowColor=c.fillStyle;c.shadowBlur=8;
   for(let j=0;j<15;j++){let a=j*2.4+t*6;c.beginPath();c.arc(x+unit*.32*cos(a),y-unit*((t*.85+j*.12)%1)*.69,3,0,tau);c.fill()}c.restore()
  }
  if(u.stunned>t){for(let i=0;i<3;i++){c.fillStyle='#ffda53';c.font='bold 22px Georgia';c.fillText('✦',x+unit*.21*sin(t*9+i*2),y-h-unit*.04+cos(t*9+i*2)*6)}}
 }
 const paint=spiritArt(c),gentle=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(dt){
  fx=fx.filter(f=>{f.age=f.start!=null&&!match.done?match.time-f.start:f.age+dt;return f.age<f.life&&(f.hit||f.u.stunned<=match.time)});
  let zoom=0;
  for(let f of fx)if(f.m===4&&!f.hit)zoom=max(zoom,.074*sin(pi*f.age/f.life)**2);
  if(gentle.matches){shake=0;zoom=0}
  c.clearRect(0,0,worldW,worldH);c.save();
  c.translate((random()-.5)*shake-zoom*worldW*.5,(random()-.5)*shake-zoom*base*.69);
  c.scale(1+zoom,1+zoom);shake*=Math.exp(-dt*15);
  for(let f of fx)paint(f,f.age/f.life,unit,worldW,worldH,base,position,true);
  for(let i=0;i<42;i++){
   let k=(i*.618+match.time*.097)%1;c.fillStyle=i%3?'#ffdc87':'#adfff7';c.globalAlpha=sin(k*pi)*.86;
   c.beginPath();c.arc((worldW*(i*.27%1)+sin(k*7+i)*53),base-k*worldH*.68,1+i%3*.62,0,tau);c.fill()
  }c.globalAlpha=1;
  for(let u of match.units)drawUnit(u);
  for(let f of fx)paint(f,f.age/f.life,unit,worldW,worldH,base,position,false);
  c.restore();
  for(let a of texts){
   a.age+=dt;let q=a.age/.93;if(q>=1)continue;
   let size=clamp4(unit*.105,15,36)*(a.big?1.23:a.heal?.74:1);
   c.save();c.font='900 '+size+'px Georgia';c.textAlign='center';c.lineJoin='round';
   let width=min(c.measureText(a.str).width,worldW*.46),x=clamp4(a.x+q*a.sign*unit*.23,width*.5+6,worldW-width*.5-6),y=max(worldH*.235,a.y-q*unit*.42);
   c.translate(x,y);let pop=1+(a.big?.21:.1)*sin(pi*min(1,q*6));c.scale(pop,pop);c.globalAlpha=min(1,(1-q)*3);c.strokeStyle='#210d17';c.lineWidth=4;c.strokeText(a.str,0,0,width);c.fillStyle=a.col;c.fillText(a.str,0,0,width);c.restore()
  }texts=texts.filter(a=>a.age<.93)
 }
 function updateHUD(force=false){
  if(!force&&match.time-frameAt<.05)return;
  frameAt=match.time;
  for(let [i,u] of match.units.entries()){
   let bar=bars[i];bar.querySelector('.meter4 div').style.width=u.hp/u.s.hp*100+'%';
   bar.querySelector('.meter4 b').textContent=fmt(u.hp)+' / '+fmt(u.s.hp);
   bar.querySelector('.mana4 div').style.width=u.mp/u.s.mp*100+'%';
   bar.querySelector('.mana4').title='Linh lực '+fmt(Math.floor(u.mp))+' / '+fmt(u.s.mp)
  }
  const u=match.units[live?.p.seat||0];
  skills.forEach((el,i)=>{let left=u.cd[i+1]-match.time;
   el.querySelector('u').textContent=left>0?Math.ceil(left):match.manual===i+1?'✓':u.mp<moves[i+1].mana?'MP':''});
  let seconds=Math.ceil(max(0,90-match.time));$('#mode4 b').textContent='0'+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  if(match.time>=callUntil)$('#call4 span').textContent=''
 }
 function frame(now){
  if(root.hidden||paused)return;
  let dt=min(.18,(now-last)/1000)*speed;last=now;if(live)return liveFrame(dt,now);
  if(!match.done){for(let remaining=dt;remaining>0;remaining-=1/60)match.step(min(1/60,remaining));updateHUD(match.done)}
  draw(dt);
  if(match.done&&now-endedAt>790){report();return}
  animation=requestAnimationFrame(frame)
 }
 let prize='';
 function finish(win){if(live)return;
  endedAt=performance.now();prize='';
  if(run){prize=run.settle(win,state);showRun();if(!fast){mark();update(true)}}
  else if(win){
   if(state.wins!==match.n){prize='Mốc này đã được nhận ở tab khác.';return}
   state.wins++;state.rewards+=35;prize='+35 linh thạch'+rewardDrop(state,0);mark();update(true)
  }
 }
 function showRun(){
  $('#run5').hidden=$('#runBtn5').hidden=!run;
  if(!run)return;
  $('#runBtn5').classList.toggle('lit4',run.on);$('#runBtn5').textContent=run.on?'Liên tục ✓':'Liên tục ✕';
  $('#run5').innerHTML='<strong>'+(run.farming?'Đang farm · ':'Leo tháp · ')+run.title+'</strong>'+run.summary()
 }
 function card(title,body,again){
  $('#report4').innerHTML='<h3>'+title+'</h3>'+body+'<footer><button id="leave4">Về động phủ</button><button class="lit4" id="again4">'+again+'</button></footer>';
  $('#shade4').hidden=false;$('#leave4').onclick=close;$('#again4').onclick=()=>match.done?open(mode,true):resume();
  if(run){
   $('#report4').insertAdjacentHTML('beforeend','<div class="foot5"><button id="toggle5"></button><button id="retry5">Thử tầng '+(state.trial+1)+'</button></div><div class="recap5"></div>');
   $('#retry5').onclick=()=>{run.floor=state.trial;run.farming=false;open(3,true)};
   $('#retry5').hidden=!run.farming;
   $('#toggle5').onclick=toggleRun;
   schedule()
  }
 }
 function schedule(){
  clearInterval(countdown);let el=$('#toggle5');if(!el||!run)return;
  el.textContent=run.on?'Tắt liên tục':'Bật liên tục';
  $('.recap5').textContent=run.summary();
  let deadline=Date.now()+3000;
  if(run.on&&match.done){
   let next=()=>{if(!run||!run.on||root.hidden||!match.done)return clearInterval(countdown);
    let secs=Math.ceil((deadline-Date.now())/1000);if(secs<=0){clearInterval(countdown);open(3,true);return}
    $('.recap5').textContent=(run.farming?'Farm ':'Sang ')+run.title+' sau '+secs+' giây'
   };countdown=setInterval(next,250);next()
  }
 }
 function toggleRun(){if(!run)return;run.on=!run.on;showRun();if(!$('#shade4').hidden)schedule();else say(run.on?'Tự qua trận kế tiếp':'Dừng sau trận này')}
 function report(){
  let u=match.units[0];
  const row4=(a,b)=>'<div class="rec4">'+a+'<b>'+b+'</b></div>';
  card(match.win?'Chiến thắng':match.time>=90?'Hết giờ':'Bại trận','<p>'+(mode===3?(match.n<0?'Bãi tập':'Tháp Trấn Yêu · Tầng '+(match.n+1)):'Đấu trường · Trận '+(match.n+1))+'　·　'+match.time.toFixed(1)+' giây</p>'+row4('Tổng sát thương',fmt(u.damage))+row4('Đòn mạnh nhất',fmt(u.peak))+row4('Bạo kích / Né tránh',u.crits+' / '+u.misses)+row4('Đã hồi máu',fmt(u.healed))+'<p>'+(prize||'Không mất tài nguyên. Thử nâng trang bị hoặc dùng chiêu E trước khi đối thủ tung chiêu.')+'</p>',run?(run.farming?'Farm ngay':'Tầng tiếp'):match.win?'Trận tiếp':'Đánh lại')
 }
 function pause(){if(live){if(!live.p.result&&confirm("Rời trận? Trong PK, đối thủ sẽ thắng."))abandon();return}
  if(root.hidden||match.done||paused)return;paused=true;cancelAnimationFrame(animation);
  card(paths5[match.units[0].k].name,book5(match.units[0].k)+'<small>Đánh thường tự động. Chọn Q, E, R hoặc F cho lượt tới. '+(run?'Thắng sẽ qua tầng. Thua sẽ farm tầng trước, giữ mốc cao nhất. Túi đầy tự đổi đồ rơi mới ra linh thạch.':'')+'</small>','Tiếp tục')
 }
 function resume(){paused=false;$('#shade4').hidden=true;last=performance.now();animation=requestAnimationFrame(frame);if(document.hidden)hideRun()}
 function close(){resetLive();clearInterval(countdown);run=null;hiddenSince=0;stamp++;root.hidden=true;document.body.classList.remove('battling');cancelAnimationFrame(animation);update(true)}
 async function open(n,continuing=false){
  clearInterval(countdown);loading=true;hiddenSince=0;if(!continuing){run=n===3?new TowerRun(state.trial):null;if(run){auto=true;$('#auto4').textContent='Tự đánh';$('#auto4').classList.add('lit4')}}showRun();
  if(window.online){
   resetLive();loading=false;hiddenSince=0;
   if(n===4)return lobby();
   return enterRoom('tower',{floor:run.floor})
  }
  mode=n;const token=++stamp;
  cancelAnimationFrame(animation);update(true);root.hidden=false;document.body.classList.add('battling');
  $('#shade4').hidden=true;resize();fx=[];texts=[];frameAt=-1;shake=0;paused=true;
  const trial=n===3,num=trial?run.floor:state.wins;
  match=new Fight(combatStats(),trial,num,event,Math.random,school5());match.auto=auto;setSkills();
  $('#mode4 strong').textContent=trial?'Tháp Trấn Yêu':'Đấu trường';
  $('#mode4 span').textContent=trial?run.title:'Trận '+(num+1)+' · Máy';
  for(let [i,u] of match.units.entries()){
   bars[i].querySelector('strong').textContent=u.s.name;
   bars[i].querySelector('span').textContent=i?(trial?'Thủ lĩnh':paths5[u.k].short):'⚔ '+rating(power);
  }
  updateHUD(true);say('Đang vào trận…');
  try{await Promise.all([avatars5[match.units[0].k],...match.units.filter(u=>u.k>=0).map(u=>familiar8.sheet(u.k)),sheets[2],trial?sheets[1]:avatars5[match.units[1].k]].map(im=>im.decode()))}
  catch{if(token===stamp){close();toast('Không tải được hình ảnh. Hãy thử lại.')}return}
  if(token!==stamp)return;
  loading=false;say(run?.farming?'Tự động farm':'Khai chiến',1.1);resume()
 }
 function queue(i){if(live)return sendMove(i);
  if(paused||match.done)return;
  if(match.request(i))say('Đã chọn '+skill5(match.units[0].k,i),.55);else say(match.units[0].cd[i]>match.time?'Đang hồi chiêu':'Chưa đủ linh lực',.6)
 }
 $('#runBtn5').onclick=toggleRun;
 $('#auto4').onclick=()=>{auto=!auto;if(live)sendMove(auto?5:0);match.auto=auto;$('#auto4').classList.toggle('lit4',auto);$('#auto4').textContent=auto?'Tự đánh':'Tự chọn';say(auto?'Tự dùng kỹ năng':'Chọn chiêu bằng Q · E · R · F',1.2)};
 $('#rate4').onclick=()=>{speed=speed===1?2:1;$('#rate4').textContent='×'+speed};
 $('#stop4').onclick=pause;
 window.addEventListener('keydown',e=>{if(root.hidden||e.repeat||hall.open||!match)return;let i='qerf'.indexOf(e.key.toLowerCase());if(i>=0)queue(i+1);if(e.key==='Escape'){if(match.done&&(!live||live.p.result))close();else if(paused&&!$('#shade4').hidden)resume();else pause()}});
 window.addEventListener('resize',()=>{if(!root.hidden&&match){resize();if(paused||match.done)draw(0)}});
 
 function hideRun(){if(live)return;
  if(root.hidden||!run?.on||loading||paused||hiddenSince)return;
  clearInterval(countdown);cancelAnimationFrame(animation);hiddenSince=Date.now();
 }
 document.addEventListener('visibilitychange',()=>{
  if(live)return;if(document.hidden)return hideRun();
  last=performance.now();
  if(!hiddenSince||root.hidden||!run?.on)return;
  let remaining=(Date.now()-hiddenSince)/1000;hiddenSince=0;let total=run.wins;
  fast=true;
  // Resolve elapsed turns with the same combat rules. Leave the current bout live.
  while(remaining>0&&run.on){
   if(match.done){
    if(remaining<3)break;
    remaining-=3;match=new Fight(combatStats(),true,run.floor,()=>{},Math.random,school5());match.auto=auto
   }
   let step=Math.min(1/30,remaining*speed);
   match.step(step);remaining-=step/speed;
   if(match.done)prize=run.settle(match.win,state)
  }
  fast=false;mark();update(true);showRun();match.emit=event;fx=[];texts=[];frameAt=-1;
  $('#mode4 span').textContent=match.n<0?'Bãi tập':'Tầng '+(match.n+1);
  bars[1].querySelector('strong').textContent=match.units[1].s.name;
  bars[0].querySelector('span').textContent='⚔ '+rating(power);setSkills();
  updateHUD(true);say('Vắng mặt · Thắng '+(run.wins-total)+' trận',2);
  if(match.done){draw(0);report()}else resume()
 });

 setup5();return {open,lobby}
})();
