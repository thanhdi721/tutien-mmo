"use strict";
const $=s=>document.querySelector(s),fmt=n=>n.toLocaleString('vi-VN'),box=$('dialog'),names=['Trang bị','Túi đồ','Công pháp','Phó bản','Đấu trường','Tông môn','Thông tin cá nhân','Hoạt động','Tu luyện','Nhiệm vụ ngày','Linh thú tầm bảo'];
const key=window.gameKey,initial={start:Date.now(),spent:0,rewards:0,armor:1,book:1,trial:0,wins:0,sect:0,gifts:[],last:0};
let state,ok=true,away=0,tab=-1,timeoutId,lastTick=-1;
try{state=window.online?window.newHero:JSON.parse(localStorage.getItem(key))||window.newHero||initial}catch{ok=false;state=window.newHero||initial}

function daily(){state.blade??=0;state.amulet??=0;
 let today=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
 if(state.day!==today){state.day=today;state.missions=[];state.focus=0;state.treasure=0;state.improve=0}
}

let pulseAt=-10000;
function save(){if(window.online)return;try{localStorage.setItem(key,JSON.stringify(state))}catch{ok=false}}
function toast(text){$('#toast').textContent=text;$('#toast').className='on';clearTimeout(timeoutId);timeoutId=setTimeout(()=>$('#toast').className='',3700)}
let elapsed=0,tu=0,lv=0,power=0,coins=0,rank='';
const gifts=[[0,50],[60,60],[300,120],[900,250],[3600,500]];
const realms=['Luyện Khí','Trúc Cơ','Kim Đan','Nguyên Anh','Hóa Thần','Luyện Hư','Hợp Thể','Đại Thừa','Độ Kiếp','Chân Tiên'];
function timeStr(sec){return (sec>=3600?Math.floor(sec/3600)+' giờ ':'')+(sec>=60?Math.floor(sec/60)%60+' phút ':'')+sec%60+' giây'}
function update(force=false){
 elapsed=Math.max(0,Math.floor((Date.now()-state.start)/1000));
 if(!force&&elapsed===lastTick)return;
 daily();wardrobe(state);init9(state);let total=1248+elapsed+state.dao.xp,prev=lv;
 lv=2+Math.floor(total/2000);tu=total%2000;
 let realm=Math.floor(lv/9);
 rank=(realms[realm]||'Thiên Tiên')+' · Tầng '+(realm>=10?lv-89:lv%9+1);
 if(lastTick>=0&&prev<lv)toast('Đột phá thành công • '+rank);
 lastTick=elapsed;$('#profile strong').textContent=hero9();
 coins=100+Math.floor(elapsed/10)+state.rewards-state.spent;
 power=parts().reduce((a,v)=>a+v[1],0);
 $('#count').textContent=fmt(tu)+' / 2.000';$('#rank').textContent=rank;
 document.querySelectorAll('.track i').forEach(o=>o.style.transform='scaleX('+tu/2000+')');
 $('#activity').classList.toggle('ready',gifts.some(([sec],i)=>elapsed>=sec&&!state.gifts.includes(i)));
 
 $('#level').textContent='Cấp '+(lv+1);
 $('#stats').innerHTML='<span title="Lực chiến">⚔ '+rating(power)+'</span><span title="Linh thạch"><i></i>'+fmt(coins)+'</span>';
 $('#daily').classList.toggle('ready',[true,state.focus>=5,state.improve>=1,state.treasure>=1].some((yes,i)=>yes&&!state.missions.includes(i)));
 let left=Math.max(0,Math.ceil(((state.returnAt||0)-Date.now())/1000));
 $('#hunt').classList.toggle('ready',!!state.returnAt&&!left);
 const timeBadge=$('#hunt small');
 timeBadge.hidden=!left;
 timeBadge.textContent=left?left+'s':'';
 $('#hunt').classList.toggle('busy',!!left);
 for(const item of document.querySelectorAll('#events button')){
  const name=item.querySelector('b').textContent;
  const status=item.classList.contains('ready')?' · Có quà để nhận':item.id==='hunt'&&left?' · Còn '+left+' giây':'';
  item.setAttribute('aria-label',name+status);
 }
 if($('#left')){if(left)$('#left').textContent=left+' giây';else paint()}
 if(box.open){$('#wallet').textContent='Lực chiến '+rating(power)+'　✦　'+fmt(coins)+' linh thạch';
 if($('#timer'))$('#timer').textContent=timeStr(2000-tu);
 if($('#now'))$('#now').textContent=fmt(tu)+' / 2.000';
 if($('#age'))$('#age').textContent=timeStr(elapsed);
 if(prev!==lv&&tab>=0)paint();if(tab===7&&gifts.some(([sec])=>elapsed===sec))paint();
 if(hub())syncHub();
 }
}
function mark(){state.last=Date.now();save()}
let gap=state.last?Math.floor((Date.now()-state.last)/1000):0;
update();mark();
if(!ok)toast('Trình duyệt đang chặn lưu tiến độ');
else if(gap>=5)toast('Trở lại động phủ • +'+fmt(gap)+' Tu vi');
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){state=JSON.parse(e.newValue);update(true);if(box.open)paint()}});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){away=Date.now();mark()}else{
 if(away&&Date.now()-away>=5000)toast('Trong lúc bạn vắng mặt • +'+fmt(Math.floor((Date.now()-state.start)/1000)-Math.floor((away-state.start)/1000))+' Tu vi');
 away=0;update(true);if(box.open)paint()}
});
window.addEventListener('pagehide',mark);
function clock(){update();setTimeout(clock,Math.max(10,1003-(Date.now()-state.start)%1000))}
clock();
$('nav').innerHTML=names.slice(0,6).map((n,i)=>'<button aria-label="'+n+'" data-page="'+i+'"><i style="--pos:'+([8,24.8,41.6,58.3,75.4,92][i])+'%"></i><span>'+n+'</span></button>').join('');
function row(a,b){return '<div class="line"><span>'+a+'</span><b>'+b+'</b></div>'}
function action(a,b,disabled=false){return '<button data-do="'+a+'" '+(disabled?'disabled':'')+'>'+b+'</button>'}
const cost=()=>tab===2?40*state.book:35*(state.sect+1);
function paint(){if(hub())return renderHub();box.classList.remove("character");
 const s=state, timer='<span id="timer">'+timeStr(2000-tu)+'</span>',counter='<span id="now">'+fmt(tu)+' / 2.000</span>';
 $('h2').textContent=names[tab];
 let html='';
 switch(tab){
 case 2:html=row('Thanh Tâm Quyết','Tầng '+s.book)+row('Lực chiến','+'+rating(20*s.book))+'<p>Tham ngộ tầng mới để tăng 200.000 lực chiến. Tốc độ tu luyện luôn là 1 tu vi mỗi giây.</p>'+action('upgrade','Tham ngộ · '+cost()+' linh thạch');break;
 case 5:html=row('Thanh Vân Tông',s.sect?'Đệ tử cấp '+s.sect:'Chưa gia nhập')+row('Lực chiến','+'+rating(s.sect*15))+'<p>Mỗi bậc đệ tử tăng 150.000 lực chiến.</p>'+action('upgrade',(s.sect?'Cống hiến':'Gia nhập')+' · '+cost()+' linh thạch');break;

 case 7:html=gifts.map(([sec,reward],i)=>row(sec?timeStr(sec).replace(' 0 giây','').replace(' 0 phút',''):'Nhập môn',s.gifts.includes(i)?'Đã nhận':'+'+reward+' linh thạch '+(sec<=elapsed?'✦':''))).join('')+action('claim','Nhận quà đã mở',!gifts.some(([sec],i)=>elapsed>=sec&&!s.gifts.includes(i)))+'<small>Quà theo tổng thời gian tu luyện. Mỗi mốc nhận một lần.</small>';break;
 case 9:{
 const tasks=[['Điểm danh',1,1,30],['Chạm linh khí giữa hai tay',s.focus,5,35],['Nâng trang bị hoặc công pháp',s.improve,1,40],['Nhận thưởng tầm bảo',s.treasure,1,50]];
 html=tasks.map(([label,n,goal,r],i)=>row(label+(i?' · '+Math.min(goal,n)+'/'+goal:''),s.missions.includes(i)?'Đã nhận':action('mission'+i,'+'+r+' ◆',n<goal))).join('')+'<p><small>Nhấn nút vàng để nhận linh thạch. Nhiệm vụ làm mới lúc 0 giờ Việt Nam.</small></p>';break}
 case 10:{
 const left=Math.max(0,Math.ceil(((s.returnAt||0)-Date.now())/1000));
 html=row('Linh thú','Bạch Hồ')+row('Địa điểm','Rừng Trúc')+row('Thời gian',left?'<span id="left">'+left+' giây</span>':s.returnAt?'Đã trở về':'60 giây')+'<p>Bạch Hồ sẽ tìm được từ 20 đến 50 linh thạch và 1 lông Bạch Hồ mỗi chuyến. Bạn vẫn tiếp tục tu luyện khi linh thú đi xa.</p>'+action('send',left?'Đang tìm bảo vật':s.returnAt?'Nhận bảo vật':'Phái Bạch Hồ',!!left);break}
 case 8:html=row('Cảnh giới',rank)+row('Tu vi',counter)+row('Tự đột phá sau',timer)+'<p>Mỗi giây hấp thu 1 tu vi. Đủ 2.000 tu vi, bạn tự tăng một tầng và nhận 300.000 lực chiến. Sau 9 tầng, bạn bước sang cảnh giới mới.</p><small>Có thể chuyển tab hoặc đóng trình duyệt. '+(window.online?'Đăng nhập lại để tiếp tục trên thiết bị khác.':'Hãy quay lại bằng cùng trình duyệt trên thiết bị này.')+'</small>';break
 }
 $('#panel').innerHTML=html;
 box.dataset.tab=tab;
 if(tab>0&&tab<6){$('h2').style.setProperty('--x',tab%3*50+'%');$('h2').style.setProperty('--y',tab<3?'0%':'100%')}
}
function openPage(n){if(window.online&&n===4)return Battle.lobby();if(n===3||n===4)return Battle.open(n);tab=n;clearChoice();resetHub(n);box.classList.toggle("character",hub());$('#result').textContent='';if(!box.open)box.showModal();update(true);paint();$('#panel').scrollTop=0;if((n===1||n===0)&&matchMedia('(max-width:760px) and (orientation:portrait)').matches)$('#panel').scrollTop=$('.showcase').offsetHeight}
document.querySelectorAll('[data-page]').forEach(el=>el.onclick=()=>openPage(+el.dataset.page));
$('#close').onclick=()=>box.close();box.onclick=e=>{let r=box.getBoundingClientRect();if(e.target===box&&(e.clientX<r.x||e.clientY<r.y||e.clientX>r.right||e.clientY>r.bottom))box.close()};
$('#panel').onclick=e=>{
 let a=e.target.closest("button")?.dataset.do;if(!a)return;if(a.startsWith("hub:"))return hubAction(a.slice(4));
 if(window.online&&a!=='gift')return Net.act({type:'daily',a,tab},msg=>{paint();$('#result').textContent=msg});
 update(true);let s=state,msg='';

 if(a.startsWith('mission')){
 let i=+a.slice(7),reward=[30,35,40,50][i];
 if(!s.missions.includes(i)&&[true,s.focus>=5,s.improve>=1,s.treasure>=1][i]){s.missions.push(i);s.rewards+=reward;msg='Đã nhận '+reward+' linh thạch.'}
 }
 if(a==='send'){
 if(!s.returnAt){s.returnAt=Date.now()+60000;msg='Bạch Hồ đã lên đường!'}
 else if(Date.now()>=s.returnAt){let n=20+Math.floor(Math.random()*31);s.rewards+=n;s.returnAt=0;s.treasure++;msg='Bạch Hồ mang về '+n+' linh thạch!'+rewardDrop(s,5)}
 }
 if(a==='gift')return openPage(7);
 if(a==='upgrade'){let price=cost();if(coins<price)msg='Còn thiếu '+(price-coins)+' linh thạch.';else{if(tab!==5)s.improve++;s.spent+=price;s[({2:'book',5:'sect'})[tab]]++;msg='Thành công! Lực chiến đã tăng.'}}
 if(a==='claim'){let sum=0;gifts.forEach(([sec,n],i)=>{if(elapsed>=sec&&!s.gifts.includes(i)){s.gifts.push(i);sum+=n}});s.rewards+=sum;msg='Đã nhận '+sum+' linh thạch.'}
 mark();update(true);paint();$('#result').textContent=msg
};

$('#touch').onclick=()=>{
 if(performance.now()-pulseAt<550)return;
 pulseAt=performance.now();if(window.online)return Net.act({type:"touch"},msg=>toast(msg||"Tụ khí · "+state.focus+"/5"));daily();state.focus++;mark();update(true);
 if(state.focus<=5)toast(state.focus===5?'Hoàn thành tụ khí · Nhận quà tại Nhiệm vụ':'Tụ khí · '+state.focus+' / 5');
};
