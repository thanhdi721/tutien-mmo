'use strict';
const paths5=[
 {name:'Thanh Long Kiếm',short:'Thanh Long',element:'Thủy',hue:'#5ff5fd',trait:'Kiếm tâm',passive:'+12% tốc đánh, +10% xuyên giáp.',skills:[
 ['Tam Kiếm','Chém 3 lần, mỗi nhát 82% công.'],
 ['Long Lân','Hồi 20% máu, giảm 64% sát thương trong 2,7 giây.'],
 ['Kiếm Vũ','Mưa kiếm gây 260% công và choáng 1 giây.'],
 ['Long Ngâm','Thanh Long xuyên qua đối thủ, gây 405% công và bỏ qua 65% giáp còn lại.']]},
 {name:'Phượng Hoàng',short:'Phượng Hoàng',element:'Hỏa',hue:'#ff9a54',trait:'Niết bàn',passive:'Hồi sinh với 26% máu một lần mỗi trận.',skills:[
 ['Hỏa Vũ','Hai lông vũ, mỗi đòn 108% công. Thiêu đốt 3 giây.'],
 ['Hỏa Liên','Hồi 32% máu, giảm 40% sát thương trong 2 giây.'],
 ['Liệt Diễm','Bão lửa 240% công, thiêu đốt 4 giây.'],
 ['Phượng Minh','Phượng hoàng giáng thế gây 360% công, thiêu đốt 5 giây và hồi 12% máu.']]},
 {name:'Bạch Hổ',short:'Bạch Hổ',element:'Kim',hue:'#ffde75',trait:'Kim cang',passive:'+20% phòng thủ, +15% phản đòn.',skills:[
 ['Hổ Trảo','Hai trảo, mỗi đòn 122% công.'],
 ['Kim Thân','Hồi 15% máu, giảm 78% sát thương và tăng 40% phản đòn trong 3 giây.'],
 ['Lôi Quyền','Quyền sấm 255% công, choáng 1,4 giây.'],
 ['Hổ Khiếu','Bạch Hổ vồ mồi, gây 380% công cộng 100% phòng thủ và choáng 1 giây.']]},
 {name:'Tán Tu · Ma Xà',short:'Ma Xà',element:'Độc',hue:'#df94ff',trait:'Ma tâm',passive:'+12% hút máu, +8% né tránh.',skills:[
 ['Song Ảnh','Hai nhát dao, mỗi đòn 101% công, trúng độc 3 giây.'],
 ['Huyết Ấn','Hồi 18% máu và hút thêm 30% máu trong 4 giây.'],
 ['Độc Vực','Gây 215% công, trúng độc 5 giây và choáng 0,7 giây.'],
 ['Xà Vương','Ma Xà cắn xé gây 345% công, tăng lên 510% nếu địch đang trúng độc.']]}
];
const school5=()=>Number.isInteger(state.school)&&paths5[state.school]?state.school:0;
function augment5(s,k){
 if(k===0){s.speed+=12;s.pierce=Math.min(95,s.pierce+10)}
 if(k===2){s.def=Math.round(s.def*1.2);s.counter=Math.min(85,s.counter+15)}
 if(k===3){s.drain+=12;s.dodge=Math.min(85,s.dodge+8)}
 return s
}
const series5=[[1,.82,0,2.60,4.05],[1,1.08,0,2.40,3.6],[1,1.22,0,2.55,3.80],[1,1.01,0,2.15,3.45]];
const moves=[{name:'Đánh thường',mana:0,cool:0},{key:'Q',mana:85000,cool:4},{key:'E',mana:100000,cool:9},{key:'R',mana:140000,cool:6},{key:'F',mana:225000,cool:12}];
const enemyNames5=['Đánh thường','Liệt trảo','Hộ thể','Lôi kiếp'];
function skill5(k,m){return k<0?enemyNames5[m]:m?paths5[k].skills[m-1][0]:'Đánh thường'}
function ability5(k,n){
 return '<i class="skillIcon5" style="background-position:'+n*100/3+'% '+k*100/3+'%"></i>'
}
function book5(k){
 let p=paths5[k];
 return '<div class="talent5"><b>Nội tại · '+p.trait+'</b> '+p.passive+'</div>'+p.skills.map(([name,text],i)=>'<div class="spell5">'+ability5(k,i)+'<div><b>'+moves[i+1].key+' · '+name+'</b><small>'+moves[i+1].cool+'s · '+moves[i+1].mana.toLocaleString("vi-VN")+' MP</small><p>'+text+'</p></div></div>').join('')
}
function setup5(){
 let button=document.createElement('button');button.id='select5';document.querySelector('main').append(button);
 let dialog=document.createElement('dialog');dialog.id='schools5';document.body.append(dialog);
 function refresh(){let k=school5();button.innerHTML=ability5(k,3)+'<span>Chọn phái · '+paths5[k].short+'</span> ❯'}
 let previewFrame;
 dialog.addEventListener('close',()=>cancelAnimationFrame(previewFrame));
 function show(k){
 cancelAnimationFrame(previewFrame);
 const p=paths5[k];dialog.style.setProperty('--aura',p.hue);
 dialog.innerHTML='<button class="exit5" aria-label="Đóng">×</button><h3>Chọn môn phái</h3><div class="tabs5">'+paths5.map((d,i)=>'<button data-path="'+i+'" style="--color:'+d.hue+'" class="'+(k===i?'selected':'')+'">'+ability5(i,3)+'<span>'+(i===3?'Tán Tu':d.short)+'</span></button>').join('')+'</div><div class="preview5"><div class="portrait5"><div class="spirit5" style="background-position:'+(k%2)*100+'% '+Math.floor(k/2)*100+'%"></div><canvas width="450" height="450"></canvas><button id="demo8">▷ Xem tuyệt kỹ</button><strong>'+p.name+'</strong></div><div>'+book5(k)+'</div></div><div class="pick5"><small>Đổi miễn phí · Giữ nguyên trang bị và tiến độ</small><button id="pick5">'+(school5()===k?'Đang sử dụng':'Chọn '+p.name)+'</button></div>';
 dialog.querySelector('.exit5').onclick=()=>dialog.close();
 dialog.querySelectorAll('[data-path]').forEach(el=>el.onclick=()=>show(+el.dataset.path));
 let c=dialog.querySelector('canvas').getContext('2d'),im=avatars5[k];
 im.decode().then(()=>{let rect=crops5[k][0],r=415/Math.max(rect[2],rect[3]);c.drawImage(im,...rect,225-rect[2]*r/2,440-rect[3]*r,rect[2]*r,rect[3]*r)}).catch(()=>{});
 const play=dialog.querySelector('#demo8');
 play.onclick=async()=>{
  if(dialog.querySelector('.demo8')){show(k);return}
  play.disabled=true;
  try{await familiar8.sheet(k).decode()}catch{play.disabled=false;toast('Không tải được linh thú');return}
  if(!dialog.open||!play.isConnected)return;
  play.disabled=false;play.textContent='‹ Nhân vật';
  const area=dialog.querySelector('.portrait5');area.classList.add('demo8');
  let canvas=c.canvas;canvas.width=780;canvas.height=580;
  const paint=spiritArt(c),start=performance.now(),u={k,side:1,x:277,y:490},v={x:569,y:460};
  const f={u,v,m:4},impact={...f,hit:true,x:v.x,y:348,crit:false};
  function animate(now){
   if(!dialog.open||!canvas.isConnected)return;
   let q=((now-start)%2330)/2110;
   c.clearRect(0,0,780,580);
   if(q<1)paint(f,q,250,780,580,490,a=>a,true);
   if(q>=.64&&q<.95)paint(impact,(q-.64)/.31,250,780,580,490,a=>a,false);
   previewFrame=requestAnimationFrame(animate)
  }
  animate(start)
 };
 $('#pick5').onclick=()=>{
 if(window.online)return Net.act({type:'school',k},msg=>{refresh();dialog.close();toast(msg)});
 state.school=k;window.refresh10?.();mark();update(true);refresh();dialog.close();toast('Môn phái · '+p.name)}
 }
 button.onclick=()=>{show(school5());dialog.showModal()};
 window.path10=refresh;refresh();window.addEventListener('storage',refresh)
}
const avatars5=[0,1,2,3].map(i=>{let im=new Image();im.src='class'+i+'.png';return im});
