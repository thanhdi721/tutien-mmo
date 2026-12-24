"use strict";
const slots=['Giáp','Kiếm','Ngọc bội','Mão','Hài','Hộ uyển','Nhẫn','Đai','Áo choàng','Pháp bảo'];
const titles=['Giáp Vân Long','Kiếm Thanh Vân','Ngọc Hộ Tâm','Mão Thiên Cơ','Hài Đạp Vân','Uyển Long Lân','Nhẫn Tử Vi','Đai Xích Hỏa','Áo Lưu Phong','Liên Hoa Đăng'];
const rarity=['Phàm','Linh','Huyền','Tiên'],color=['#67dcb3','#69beff','#d598ff','#ffc361'];
const weight=[25,32,18,20,16,19,24,17,22,28],prices=[30,40,20,25,20,25,30,20,30,40];
const traits=['Sinh lực','Công kích','Linh lực','Phòng thủ','Né tránh','Chính xác','Bạo kích','Kháng bạo','Giảm sát thương','Tăng sát thương'];
const items=['Linh dịch','Tinh thạch','Rương bảo vật','Ấn phó bản','Huy chương','Lông Bạch Hồ'];
const tierPower=g=>g?weight[g.kind]*(g.level+g.tier):0;
function addGear(s,kind,tier,level=1,equip=false){
 const g={id:++s.gearId,kind,tier,level};s.gear.push(g);if(equip)s.worn[kind]=g.id;return g
}
function wardrobe(s){
 if(s.gear)return;
 s.gear=[];s.gearId=0;s.worn=Array(10).fill(null);s.goods=[2,6,2,0,0,1];s.bless=0;
 [s.armor,s.blade,s.amulet].forEach((v,k)=>{if(v)addGear(s,k,0,v,true)});
 [3,4,5,7].forEach(k=>addGear(s,k,0,1,true));
 [1,2,6,8,9,0,3,5].forEach((k,i)=>addGear(s,k,[2,1,1,0,2,1,0,1][i]));
}
function equipped(s,k){return s.gear.find(x=>x.id===s.worn[k])}
function gearPower(s){return s.worn.reduce((a,id,k)=>a+tierPower(equipped(s,k)),0)}
const rating=n=>fmt(n*10000);
function attr(k,n){return k===0?fmt(n*180000):k===2?fmt(n*6000):k===1||k===3?rating(n):pct(n*.06)}
function pct(n){return Math.min(n,99).toLocaleString('vi-VN',{maximumFractionDigits:2})+'%'}
function parts(){return [['Tu luyện',80+lv*30],['Trang bị',gearPower(state)],['Công pháp',state.book*20],['Tông môn',state.sect*15],['Linh dịch',state.bless*5],['Tiên khí',bonus9(state).score]]}
function combatStats(){
 const a=slots.map((_,i)=>tierPower(equipped(state,i))),base=lv+1;
 return apply9(augment5({
 hp:(900+base*150+a[0]*15+state.bless*75)*12000,mp:(320+base*60+a[2]*6+state.book*40)*1000,
 atk:(65+base*14+a[1]+state.book*10)*10000,def:(35+base*7+a[3]+state.sect*6)*10000,
 hit:Math.min(99,95+a[5]*.06),dodge:Math.min(65,3+a[4]*.06),crit:Math.min(95,23+a[6]*.06),res:Math.min(85,2+a[7]*.06),
 critical:175+state.book*2,drain:Math.min(40,3+state.sect*.5),bonus:Math.min(99,a[9]*.06),guard:Math.min(70,a[8]*.06),
 speed:Math.min(250,100+base*.5),pierce:Math.min(90,state.book*.8),counter:Math.min(65,5+state.sect*.7),tenacity:Math.min(90,base*.45)
 },school5()))}
function stats(){
 const labels=['Sinh lực','Linh lực','Công kích','Phòng thủ','Chính xác','Né tránh','Bạo kích','Kháng bạo','Sát thương bạo','Hút máu','Tăng sát thương','Giảm sát thương','Tốc độ đánh','Xuyên giáp','Phản đòn','Kháng hiệu ứng'];
 return Object.values(combatStats()).map((value,i)=>[labels[i],i<4?fmt(value):pctBig(Math.round(value*100)/100)])
}
function pctBig(n){return n.toLocaleString('vi-VN')+'%'}
let section=0,filter=0,selected=null,material=-1,empty=-1,noticeTimer;
const hub=()=>[0,1,6].includes(tab);
function resetHub(n){section=n===1?2:0;filter=0;selected=null;material=-1;empty=-1;if(n===0){selected=state.worn[0];if(!selected)empty=0}}
function icon(k){return '<i class="artIcon" style="--ix:'+(k%4)*100/3+'%;--iy:'+Math.floor(k/4)*100/3+'%"></i>'}
function btn(cmd,text,cls='',label=''){return '<button class="'+cls+'" data-do="hub:'+cmd+'" '+(label?'aria-label="'+label+'" title="'+label+'"':'')+'>'+text+'</button>'}
function quality(g){return '<span class="quality" style="--t:'+color[g.tier]+'">'+rarity[g.tier]+' phẩm</span>'}
function gearCell(g,k){
 const current=equipped(state,k);
 let label=g?titles[k]+' · '+rarity[g.tier]+' · Cấp '+g.level:slots[k]+' · Trống';
 let up=g&&tierPower(g)>tierPower(current);
 return btn(g?'item'+g.id:'empty'+k,g?'<span class="relic" style="--t:'+color[g.tier]+'">'+icon(k)+'<small>+'+g.level+'</small>'+(up?'<em>↑</em>':'')+'</span>':'<span class="relic vacant"><b>＋</b><small>'+slots[k]+'</small></span>','cell '+((g?selected===g.id:empty===k)?'chosen':''),label)
}
function stacks(){return state.goods.map((n,i)=>i===3?state.trial:i===4?state.wins:n)}
function spare(){return state.gear.filter(g=>!state.worn.includes(g.id))}
function used(){return spare().length+stacks().filter((n,i)=>n>0&&i!==3&&i!==4).length}
function tile(label,val){return '<div class="pair"><span>'+label+'</span><strong>'+val+'</strong></div>'}
function inventory(){
 let list=spare().sort((a,b)=>tierPower(b)-tierPower(a));
 let cells=filter===2?[]:list.map(g=>gearCell(g,g.kind));
 if(filter!==1)stacks().forEach((n,i)=>{if(n>0)cells.push(btn('mat'+i,'<span class="relic" style="--t:'+color[[0,1,3,2,2,0][i]]+'">'+icon(i+10)+'<small>×'+fmt(n)+'</small></span>','cell '+(material===i?'chosen':''),items[i]))});
 let count=cells.length;
 while(cells.length<20||cells.length%5)cells.push('<div class="cell"><div class="relic vacant"></div></div>');
 return '<div class="sort">'+['Tất cả','Trang bị','Vật phẩm'].map((x,i)=>btn('filter'+i,x,filter===i?'sel':'')).join('')+'<span>'+used()+' / 40</span></div><div class="cells">'+cells.join('')+'</div>'+(count?'':'<p>Chưa có vật phẩm trong nhóm này.</p>')+'<div class="tools">'+btn('auto','Mặc nhanh','primary')+btn('sort','Tách đồ yếu')+'</div><p class="note">Mũi tên xanh đánh dấu món tăng lực chiến. Chọn từng món để xem và thay đồ. Ấn và huy chương không chiếm ô.</p>'
}
function overview(){
 return '<div class="who"><span class="head10"></span><div><strong>'+hero9()+'</strong><span>'+paths5[school5()].short+' · '+rank+'　·　Cấp '+(lv+1)+'</span></div></div><div class="soul">'+tile('Tu vi','<span id="now">'+fmt(tu)+' / 2.000</span>')+'<div class="soulbar"><i style="width:'+tu/20+'%"></i></div>'+tile('Đột phá sau','<span id="timer">'+timeStr(2000-tu)+'</span>')+'</div><div class="dataGrid">'+stats().slice(0,4).map(r=>tile(...r)).join('')+'</div><h4>Lực chiến theo nguồn</h4>'+parts().map(([n,v])=>'<div class="source">'+n+'<span><i style="width:'+100*v/power+'%"></i></span><b>'+rating(v)+'</b></div>').join('')+'<div class="tools">'+btn('section1','Xem chỉ số')+btn('section2','Mở túi đồ','primary')+'</div>'
}
function allStats(){
 return '<h4>Thuộc tính cơ bản</h4><div class="dataGrid">'+stats().slice(0,4).map(r=>tile(...r)).join('')+'</div><h4>Thuộc tính nâng cao</h4><div class="dataGrid">'+stats().slice(4).map(r=>tile(...r)).join('')+'</div><h4>Hành trình</h4>'+tile('Tông môn',state.sect?'Thanh Vân Tông · Bậc '+state.sect:'Chưa gia nhập')+tile('Tháp Trấn Yêu','Đã qua '+state.trial+' tầng')+tile('Đấu trường',state.wins+' trận thắng')+tile('Thời gian tu luyện','<span id="age">'+timeStr(elapsed)+'</span>')+'<p class="note">Chỉ số được chốt khi vào trận. Linh lực dùng để thi triển kỹ năng. Kháng hiệu ứng giúp tránh choáng.</p>'
}
function detail(g,k){
 const current=equipped(state,k),worn=g&&current===g,points=tierPower(g),diff=points-tierPower(current),price=g?prices[k]*g.level:prices[k];
 let intro=g?(worn?'Đang mặc':'Trong túi'):'Vị trí trống';
 let html=btn('back','‹ Quay lại','back')+'<div class="itemHead">'+icon(k)+'<div>'+intro+' · '+slots[k]+'<h3>'+titles[k]+'</h3>'+(g?quality(g)+'　Cấp '+g.level:'Chế tạo phẩm Phàm')+'</div></div>';
 if(g){
 html+=tile('Lực chiến','+'+rating(points))+tile(traits[k],'+'+attr(k,points));
 if(!worn)html+='<h4>So với món đang mặc</h4>'+tile(current?titles[k]+' · Cấp '+current.level:'Ô trống',current?quality(current):'—')+tile('Chênh lệch lực chiến','<span class="'+(diff<0?'minus':'plus')+'">'+(diff>0?'+':'')+rating(diff)+'</span>')+tile(traits[k],attr(k,tierPower(current))+' → '+attr(k,points));
 else html+=tile('Tổng sau khi tháo',rating(power-points));
 html+='<div class="tools">'+btn(worn?'remove':'equip',worn?'Tháo xuống':'Mặc ngay','primary')+(!worn?btn('salvage','Tách lấy '+(g.tier+1)+' tinh thạch'):'')+'</div><h4>Cường hóa</h4>'+tile('Lực chiến món đồ',rating(points)+' → '+rating(points+weight[k]))+tile(traits[k],attr(k,points)+' → '+attr(k,points+weight[k]))+'<div class="tools">'+btn('upgrade','Nâng · '+price+' linh thạch','primary')+btn('forge','Dùng '+(g.level+1)+' tinh thạch')+'</div>';
 }else{
 let found=spare().filter(x=>x.kind===k).sort((a,b)=>tierPower(b)-tierPower(a))[0];
 html+=tile('Lực chiến cơ bản','+'+rating(weight[k]))+tile(traits[k],'+'+attr(k,weight[k]))+'<div class="tools">'+(found?btn('item'+found.id,'Xem món trong túi','primary'):'')+btn('craft','Chế tạo · '+price+' linh thạch')+'</div>'
 }
 return html
}
function materialInfo(i){
 return btn('back','‹ Túi đồ','back')+'<div class="itemHead">'+icon(i+10)+'<div>Vật phẩm<h3>'+items[i]+'</h3>Có '+fmt(stacks()[i])+'</div></div><p>'+['Dùng một bình để tăng vĩnh viễn 900.000 sinh lực và 50.000 lực chiến.','Chọn một món trang bị rồi dùng tinh thạch để cường hóa thay cho linh thạch.','Mở để nhận ngẫu nhiên một món trang bị phẩm Linh, Huyền hoặc Tiên.','Mỗi tầng Tháp Trấn Yêu đã vượt cho một ấn.','Mỗi trận thắng trong đấu trường cho một huy chương.','Đổi một lông Bạch Hồ lấy 3 tinh thạch để cường hóa.'][i]+'</p><div class="tools">'+([0,2,5].includes(i)?btn('use',['Dùng ngay','','Mở rương','','','Đổi tinh thạch'][i],'primary'):btn('back','Trở về túi'))+'</div>'
}
let confirmMode='';
function renderHub(){
 box.classList.add('character');box.dataset.tab='character';$('h2').textContent='Nhân vật';
 const g=state.gear.find(x=>x.id===selected);
 let content=material>=0?materialInfo(material):g||empty>=0?detail(g,g?g.kind:empty):section===0?overview():section===1?allStats():inventory();
 if(confirmMode){let many=confirmMode==='sort',targets=many?weak():[g];content='<h4>Xác nhận tách trang bị</h4><p>'+targets.filter(Boolean).map(x=>titles[x.kind]+' +'+x.level+' · '+rarity[x.tier]).join('<br>')+'</p><p>Các món này sẽ mất vĩnh viễn. Bạn nhận '+targets.filter(Boolean).reduce((a,x)=>a+x.tier+1,0)+' tinh thạch.</p><div class="tools">'+btn('cancel','Hủy')+btn('accept','Xác nhận tách','primary')+'</div>'}
 let left=[1,0,3,5,4],right=[9,2,6,7,8],rack=a=>'<div class="rack">'+a.map(k=>gearCell(equipped(state,k),k)).join('')+'</div>';
 $('#panel').innerHTML='<div class="sheet"><div class="showcase"><div class="score">Lực chiến <strong>'+rating(power)+'</strong></div>'+rack(left)+rack(right)+'<div class="caption">Trang bị　'+state.worn.filter(Boolean).length+' / 10　·　+'+rating(gearPower(state))+' lực chiến</div></div><div class="ledger"><div class="subnav">'+['Hồ sơ','Thuộc tính','Túi đồ'].map((x,i)=>btn('section'+i,x,section===i?'selected':'')).join('')+'</div><div class="pages">'+content+'</div></div></div>';
 syncHub()
}
function syncHub(){if(!box.classList.contains('character'))return;$('#wallet').textContent=fmt(coins)+' linh thạch　·　'+fmt(state.goods[1])+' tinh thạch';if($('.soulbar i'))$('.soulbar i').style.width=tu/20+'%'}
function weak(){return spare().filter(g=>tierPower(g)<tierPower(equipped(state,g.kind))&&g.level===1&&g.tier<2)}
function clearChoice(){selected=null;material=empty=-1;confirmMode=''}
function hubAction(cmd){
 if(window.online&&['equip','remove','auto','craft','upgrade','forge','use','accept'].includes(cmd))return Net.act({type:'hub',cmd,selected,material,empty,confirmMode},msg=>{
   if(['remove','craft','accept','use'].includes(cmd))clearChoice();
   renderHub();$('#result').textContent=msg
 });
 update(true);
 let s=state,g=s.gear.find(x=>x.id===selected),before=power,msg='';
 const index=+cmd.replace(/\D/g,'');
 if(cmd.startsWith('section')){clearChoice();section=index;filter=0}
 else if(cmd.startsWith('filter'))filter=index;
 else if(cmd.startsWith('item')){clearChoice();selected=index}
 else if(cmd.startsWith('mat')){clearChoice();material=index}
 else if(cmd.startsWith('empty')){clearChoice();empty=index}
 else if(cmd==='back')clearChoice();
 else if(cmd==='equip'&&g){s.worn[g.kind]=g.id;msg='Đã mặc '+titles[g.kind]}
 else if(cmd==='remove'&&g){if(used()>=40)msg='Túi đầy';else{s.worn[g.kind]=null;msg='Đã chuyển vào túi';section=2;filter=0;clearChoice()}}
 else if(cmd==='auto'){for(let k=0;k<10;k++){let best=s.gear.filter(x=>x.kind===k).sort((a,b)=>tierPower(b)-tierPower(a))[0];if(best&&tierPower(best)>tierPower(equipped(s,k)))s.worn[k]=best.id}msg=gearPower(s)>0?'Đã mặc bộ có lực chiến cao nhất':'Chưa có trang bị'}
 else if(cmd==='craft'&&empty>=0){let price=prices[empty];if(coins<price)msg='Thiếu '+(price-coins)+' linh thạch';else{selected=addGear(s,empty,0,1,true).id;s.spent+=price;s.improve++;empty=-1;msg='Đã chế tạo và mặc'}}
 else if((cmd==='upgrade'||cmd==='forge')&&g){let price=prices[g.kind]*g.level,n=g.level+1;if(cmd==='forge'?s.goods[1]<n:coins<price)msg=cmd==='forge'?'Thiếu '+(n-s.goods[1])+' tinh thạch':'Thiếu '+(price-coins)+' linh thạch';else{if(cmd==='forge')s.goods[1]-=n;else s.spent+=price;g.level++;s.improve++;msg='Đã nâng lên cấp '+g.level}}
 else if(cmd==='use'&&s.goods[material]>0){
 if(material===2&&used()>=40&&s.goods[2]>1){$('#result').textContent='Túi đầy. Hãy mặc hoặc tách trang bị trước.';return}
 if(material===2){let k=Math.floor(Math.random()*10),roll=Math.random(),loot=addGear(s,k,roll<.1?3:roll<.45?2:1);msg='Nhận '+titles[k]+' · '+rarity[loot.tier];selected=loot.id}
 if(material===0){s.bless++;msg='Sinh lực +900.000'}
 if(material===5){s.goods[1]+=3;msg='Nhận 3 tinh thạch'}
 s.goods[material]--;material=-1;filter=0
 }
 else if(cmd==='sort'&&!weak().length)msg='Không có đồ yếu chưa nâng cấp để tách';
 else if(cmd==='sort'||cmd==='salvage')confirmMode=cmd;
 else if(cmd==='cancel')confirmMode='';
 else if(cmd==='accept'&&confirmMode){
 let list=(confirmMode==='sort'?weak():[g]).filter(x=>x&&!s.worn.includes(x.id));
 for(let item of list){s.goods[1]+=item.tier+1;s.gear=s.gear.filter(x=>x!==item)}
 msg='Đã tách '+list.length+' món';clearChoice()
 }
 mark();update(true);renderHub();
 if(matchMedia('(max-width:760px) and (orientation:portrait)').matches)$('#panel').scrollTop=$('.showcase').offsetHeight;
 clearTimeout(noticeTimer);$('#result').textContent=msg+(power!==before?' · Lực chiến '+(power>before?'+':'')+rating(power-before):'');noticeTimer=setTimeout(()=>{if(hub())$('#result').textContent=''},2400)
}
function rewardDrop(s,kind){
 if(used()>=40&&!s.goods[kind]){s.rewards+=15;return ' · Túi đầy, đổi +15 linh thạch'}
 s.goods[kind]++;return ' · +1 '+items[kind]
}
