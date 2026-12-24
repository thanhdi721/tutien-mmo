'use strict';
(()=>{
const labels=['Thần binh','Pháp bảo','Pháp khí','Ngoại trang','Kỹ năng','Luyện đan','Xếp hạng','Tài khoản'],groups=[[0,1,2],[4,5],[6,7,3]],icons=[0,4,6,8,5,3,15,11],styles=['Vân Y','Xích Phượng','Tử Dạ','Kim Vũ'];
const art=i=>'<i class="ico9" style="background-position:'+(i%4)*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>';
const action=(name,txt,cl='alt9',disabled=false)=>'<button data-act="'+name+'" class="'+cl+'" '+(disabled?'disabled':'')+'>'+txt+'</button>';
const main=document.querySelector('main'),dlg=document.createElement('dialog');
dlg.id='vault9';document.body.append(dlg);
main.insertAdjacentHTML('beforeend','<div id="rail9">'+[[1,'Tiên các'],[4,'Kỹ năng'],[6,'Xếp hạng'],[7,'Tài khoản']].map(([i,n])=>action('tab'+i,art(icons[i])+'<span>'+n+'</span>','')).join('')+'</div>');
const float=document.createElement('div');float.id='orbit9';$('#stage').append(float);
let page=1,selectedId=4,board=0,localOnly=false,look=0;
function applyStyle(){
 const d=state.dao;
 document.documentElement.style.setProperty('--costume',Gate.tint(d.skin));
 float.dataset.style=d.skin;float.innerHTML=art(d.worn[1])+art(d.worn[0]);
 $('#profile strong').title=hero9()
}
window.dress10=applyStyle;applyStyle();
function open(i){page=i;selectedId=state.dao.worn[i]??0;look=state.dao.skin;render();if(!dlg.open)dlg.showModal()}
$('#rail9').onclick=e=>{let btn=e.target.closest('button');if(btn)open(+btn.dataset.act.slice(3))};
function row(a,b){return '<div class="row9"><span>'+a+'</span><b>'+b+'</b></div>'}
function gear(){
 let d=state.dao,i=selectedId,it=d.items[i],spec=relics9[i],attr=spec[1],amount=it?value9(i,it):spec[2],worn=d.worn[page]===i;
 let list=groups[page].map(j=>action('pick'+j,art(j)+'<span>'+relics9[j][0]+'<small>'+(d.worn[page]===j?'Đang dùng':d.items[j]?'Đã mở':'Chưa mở')+'</small></span>','pick9 '+(j===i?'active9':''))).join('');
 let left='<div class="display9"><div class="halo9">'+art(i)+'</div><h3>'+spec[0]+(it?' +'+it.plus:'')+'</h3><div class="stars9">'+('★'.repeat(it?.star||0))+'<span>'+('☆'.repeat(5-(it?.star||0)))+'</span></div>'+row(labels9[attr],'+'+fmt(amount*scales9[attr]))+row('Lực chiến',rating(amount+(it?.gems.length||0)*8))+
 (worn?'<p class="mint9">Đang sử dụng</p>':action('equip',it?'Trang bị':'Mở và trang bị · '+(i===2?240:120)+' linh thạch','gold9'))+'</div>';
 let right='';
 if(it){
  let n=it.plus,s=it.star;
  right='<div class="box9"><h4>Cường hóa　+'+n+' / 20</h4>'+row(labels9[attr],n<20?'+'+fmt(6*scales9[attr]):'Tối đa')+action('plus',n===20?'Đã đạt giới hạn':'Cường hóa · '+(25*(n+1))+' linh thạch','gold9',n>=20)+
   '<h4>Tinh luyện　'+s+' / 5</h4>'+row(labels9[attr],s<5?'+'+fmt(16*scales9[attr]):'Tối đa')+action('refine',s===5?'Đã đạt giới hạn':'Tinh luyện · '+(s+1)*3+' tinh thạch','alt9',s>=5)+'</div>'+
   '<div class="box9"><h4>Khảm ngọc　'+it.gems.length+' / 3</h4><div class="sockets9">'+[0,1,2].map(j=>it.gems[j]!=null?action('out'+j,art(12+it.gems[j])+'Tháo','socket9'):'<span class="socket9">＋</span>').join('')+'</div>'+
   gem9.map((name,j)=>'<div class="gem9">'+art(12+j)+'<span>'+name+' ×'+d.gems[j]+'<small>'+labels9[j]+' +'+fmt(8*scales9[j])+'</small></span>'+action('set'+j,'Khảm','alt9',!d.gems[j]||it.gems.length>=3)+'</div>').join('')+'<small>Tháo miễn phí. Thắng phó bản có thể nhận thêm ngọc.</small></div>'
 }else right='<div class="box9"><h4>Nhận chủ</h4><p>Mở món này để cường hóa, tinh luyện và khảm tối đa 3 viên ngọc.</p><p>Thuộc tính chỉ có hiệu lực khi đang dùng. Đổi món giữ nguyên mọi nâng cấp.</p></div>';
 return '<div class="list9">'+list+'</div><div class="grid9">'+left+'<div>'+right+'</div></div>'
}
function clothes(){
 let d=state.dao;
 return '<div class="grid9"><div class="display9"><canvas width="400" height="390"></canvas><h3>'+styles[look]+'</h3><p>Đổi màu khi thiền và chiến đấu. Kim Vũ có thêm đôi cánh khi ra trận. Không tăng chỉ số.</p></div><div class="box9"><h4>Tủ ngoại trang</h4>'+styles.map((n,i)=>action('look'+i,art(8+i)+n+'<small>'+(d.skin===i?'Đang mặc':d.skins.includes(i)?'Sở hữu':fmt(i*70)+' linh thạch')+'</small>','pick9 '+(i===look?'active9':''))).join('')+action('wear',d.skin===look?'Đang mặc':d.skins.includes(look)?'Mặc ngay':'Mở và mặc · '+look*70+' linh thạch','gold9',d.skin===look)+'</div></div>'
}
function spells(){
 const k=school5(),d=state.dao,p=paths5[k];
 return '<div class="box9"><h3>'+p.name+'</h3><p>Nội tại · '+p.trait+'　'+p.passive+'</p>'+p.skills.map(([name,desc],i)=>{
  let n=d.skills[k][i],m=moves[i+1];return '<div class="spell9">'+ability5(k,i)+'<div><b>'+m.key+' · '+name+'　Cấp '+(n+1)+'</b><small>'+m.cool+' giây　·　'+fmt(m.mana)+' MP</small><p>'+desc+'</p><small class="mint9">'+(i===1?'Hồi máu':'Sát thương trực tiếp')+' +'+n*5+'%</small></div>'+action('skill'+i,n===9?'Tối đa':'Nâng · '+(n+1)*35+' LT','alt9',n>=9)+'</div>'
 }).join('')+'<p>Mỗi cấp cộng 5% hiệu quả cơ bản. Đổi phái giữ riêng cấp kỹ năng.</p>'+action('school','Xem tuyệt kỹ và đổi phái')+'</div>'
}
function alchemy(){
 return '<div class="grid9"><div class="display9"><div class="halo9">'+art(3)+'</div><h3>Đan phòng</h3><p>Đan dược luyện xong sẽ dùng ngay.</p></div><div class="box9"><h4>Tụ Khí Đan</h4>'+row('Tu vi','+500')+action('potion','Luyện · 60 linh thạch','gold9')+'<h4>Trường Sinh Đan</h4>'+row('Sinh lực','+900.000')+action('life','Luyện · 2 tinh thạch')+'<h4>Luyện ngọc</h4>'+gem9.map((n,i)=>'<div class="gem9">'+art(12+i)+'<span>'+n+' ×'+state.dao.gems[i]+'</span>'+action('make'+i,'30 LT')+'</div>').join('')+'</div></div>'
}
let rankLoad=0;
function ranking(){
 if(window.online){
  let current=++rankLoad;
  Net.api('rank',{board}).then(data=>{
   let target=dlg.querySelector('#onlineRanks');if(!target||current!==rankLoad)return;
   const mine=data.rows.find(x=>x.self);
   target.innerHTML=row('Hạng máy chủ',mine?'#'+mine.pos:'—')+data.rows.map(x=>'<div class="rank9 '+(x.self?'active9':'')+'"><b>'+x.pos+'</b>'+ability5(x.k,3)+'<span>'+Gate.safe(x.name)+'<small>'+paths5[x.k].short+(x.self?' · Bạn':'')+'</small></span><strong>'+(board?fmt(x.v):rating(x.v))+'</strong></div>').join('')
  }).catch(e=>{let target=dlg.querySelector('#onlineRanks');if(target)target.textContent=e.message});
  return '<div class="list9">'+['Lực chiến','Vượt tháp','Thắng PK'].map((n,i)=>action('board'+i,n,'alt9 '+(i===board?'active9':''))).join('')+'</div><div id="onlineRanks" class="box9">Đang tải bảng xếp hạng S1…</div>'
 }
 const titles=['Lực chiến','Vượt tháp','Thắng PK'],rows=[];
 function add(s,self=false){
  if(!s?.dao)return;
  let level=2+Math.floor((1248+Math.max(0,Math.floor((Date.now()-s.start)/1000))+s.dao.xp)/2000);
  let v=80+level*30+gearPower(s)+s.book*20+s.sect*15+s.bless*5+bonus9(s).score;
  rows.push({name:Gate.safe(s.name)||'Thanh Dĩ',tag:self?'Bạn':'Trên máy',self,k:s.school||0,v:[v,s.trial,s.wins][board]})
 }
 add(state,true);
 for(let key of ['tinhTam_v1',...(Gate.get(Gate.accounts)||[]).map(x=>Gate.keyFor(x.name))])if(key!==window.gameKey)add(Gate.get(key));
 if(!localOnly)['Vô Trần','Lạc Vân','Mặc Nguyệt','Bạch Ly','Tử Mộc','Diệp Phong','Tiểu Thất','Vân Ca'].forEach((name,i)=>rows.push({name,tag:'Máy',k:i%4,v:[[1900,1400,980,850,720,625,510,388],[43,32,24,12,7,4,2,1],[181,70,41,18,9,6,3,1]][board][i]}));
 rows.sort((a,b)=>b.v-a.v||Number(b.self)-Number(a.self));
 return '<div class="list9">'+titles.map((n,i)=>action('board'+i,n,'alt9 '+(i===board?'active9':''))).join('')+'</div><div class="box9">'+row('Hạng của bạn','#'+(rows.findIndex(x=>x.self)+1))+'<p>Hồ sơ cùng trình duyệt'+(localOnly?'':' và đối thủ mô phỏng')+'.</p>'+action('toggle',localOnly?'Hiện đối thủ máy':'Chỉ nhân vật trên máy')+rows.map(({name,k,v,self,tag},i)=>'<div class="rank9 '+(self?'active9':'')+'"><b>'+(i+1)+'</b>'+ability5(k,3)+'<span>'+name+'<small>'+paths5[k].short+' · '+tag+'</small></span><strong>'+(board===0?rating(v):fmt(v))+'</strong></div>').join('')+'</div>'
}
function profile(){
 if(window.online)return '<div class="box9"><h3>'+hero9()+'</h3>'+row('Máy chủ','Thiên giới · S1')+row('Môn phái',paths5[school5()].name)+row('Lực chiến',rating(power))+'<p>Tiến độ tự lưu trên máy chủ sau mỗi thao tác.</p>'+action('logout','Đăng xuất','gold9')+'</div>';
 return '<div class="box9"><h3>'+hero9()+'</h3>'+row('Hồ sơ',window.gameKey==='tinhTam_v1'?'Khách':'Tài khoản trên máy')+row('Môn phái',paths5[school5()].name)+row('Cảnh giới',rank)+row('Lực chiến',rating(power))+'<p>Tiến độ lưu tự động trong trình duyệt. PIN chỉ khóa giao diện đăng nhập trên máy. Xóa dữ liệu trang sẽ mất nhân vật.</p>'+action('logout','Đăng xuất / Đổi nhân vật','gold9')+'</div>'
}
function render(msg=''){
 const top=dlg.querySelector('.body9')?.scrollTop||0;
 dlg.innerHTML='<header><div><strong>Tiên Các</strong><small>'+hero9()+' · '+rating(power)+' lực chiến</small></div><span>'+fmt(coins)+' linh thạch　'+fmt(state.goods[1])+' tinh thạch</span><button aria-label="Đóng" data-act="close">×</button></header><div class="layout9"><aside>'+labels.map((n,i)=>action('tab'+i,art(icons[i])+n,i===page?'active9':'')).join('')+'</aside><div class="body9">'+(page<3?gear():[clothes,spells,alchemy,ranking,profile][page-3]())+'</div></div><footer role="status">'+(msg||'LT = linh thạch　·　Vượt tháp để kiếm nguyên liệu')+'</footer>';
 dlg.querySelector('.body9').scrollTop=top;
 if(page===3)Gate.portrait(dlg.querySelector('canvas'),school5(),look);
 if(innerWidth<761)dlg.querySelector('aside .active9').scrollIntoView({block:'nearest',inline:'center'})
}
dlg.onclick=e=>{
 const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
 update(true);const d=state.dao,i=selectedId,it=d.items[i],n=+a.replace(/\D/g,''),old=power;
 let msg='',changed=false;
 function pay(price,ts,fn,note){
  if(coins<price){msg='Thiếu '+fmt(price-coins)+' linh thạch';return}
  if(state.goods[1]<ts){msg='Thiếu '+(ts-state.goods[1])+' tinh thạch';return}
  state.spent+=price;state.goods[1]-=ts;fn();changed=true;msg=note
 }
 if(a==='close')return dlg.close();
 if(a==='logout'){if(window.online)return Net.logout();mark();location.reload();return}
 if(a==='school'){dlg.close();$('#select5').click();return}
 if(window.online&&/^(equip|plus|refine|set|out|wear|skill|potion|life|make)/.test(a))return Net.act({type:'forge',a,page,i,look},msg=>render(msg+(power!==old?' · Lực chiến '+(power>old?'+':'')+rating(power-old):'')));
 if(a.startsWith('tab')){dlg.querySelector('.body9').scrollTop=0;return open(n)}
 if(a.startsWith('pick'))selectedId=n;
 else if(a.startsWith('look'))look=n;
 else if(a.startsWith('board'))board=n;
 else if(a==='toggle')localOnly=!localOnly;
 else if(a==='equip')pay(it?0:i===2?240:120,0,()=>{d.items[i]??={plus:0,star:0,gems:[]};d.worn[page]=i},'Đã dùng '+relics9[i][0]);
 else if(a==='plus'&&it.plus<20)pay((it.plus+1)*25,0,()=>{it.plus++;state.improve++},'Cường hóa thành công');
 else if(a==='refine'&&it.star<5)pay(0,(it.star+1)*3,()=>{it.star++;state.improve++},'Tinh luyện thành công');
 else if(a.startsWith('set')&&d.gems[n]&&it.gems.length<3)pay(0,0,()=>{d.gems[n]--;it.gems.push(n)},'Đã khảm '+gem9[n]);
 else if(a.startsWith('out')&&it.gems[n]!=null)pay(0,0,()=>{d.gems[it.gems.splice(n,1)[0]]++},'Đã hoàn ngọc');
 else if(a==='wear')pay(d.skins.includes(look)?0:look*70,0,()=>{if(!d.skins.includes(look))d.skins.push(look);d.skin=look},'Đã mặc '+styles[look]);
 else if(a.startsWith('skill')){let list=d.skills[school5()];if(list[n]<9)pay((list[n]+1)*35,0,()=>list[n]++,'Đã nâng '+skill5(school5(),n+1))}
 else if(a==='potion')pay(60,0,()=>d.xp+=500,'Tu vi +500');
 else if(a==='life')pay(0,2,()=>state.bless++,'Sinh lực +900.000');
 else if(a.startsWith('make'))pay(30,0,()=>d.gems[n]++,'Nhận '+gem9[n]);
 if(changed){mark();update(true);applyStyle();if(power!==old)msg+=' · Lực chiến '+(power>old?'+':'')+rating(power-old)}
 render(msg)
};
window.addEventListener('storage',e=>{if(e.key===window.gameKey){applyStyle();if(dlg.open)render()}});
})();
