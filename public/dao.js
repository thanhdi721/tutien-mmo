'use strict';
const hero9=()=>Gate.safe(state.name)||'Thanh Dĩ';
function init9(s){
 if(s.dao)return;
 s.dao={xp:0,skin:0,skins:[0],worn:[0,4,6],items:[0,1,2,3,4,5,6,7].map(i=>[0,4,6].includes(i)?{plus:0,star:0,gems:[]}:null),gems:[2,2,2],skills:Array.from({length:4},()=>[0,0,0,0])};
 s.rewards+=600;s.goods[1]+=12;
}
const relics9=[
 ['Thanh Vân Kiếm',0,34],['Xích Vũ Thương',1,40],['U Minh Liêm',0,48],
 ['Càn Khôn Đỉnh',2,42],['Trấn Yêu Tháp',1,32],['Băng Tâm Liên',2,52],
 ['Huyền Thiên Kính',2,30],['Thanh Âm Cầm',0,36]
];
const scales9=[10000,10000,180000],labels9=['Công kích','Phòng thủ','Sinh lực'];
const gem9=['Hồng ngọc','Lam ngọc','Bích ngọc'];
const value9=(id,it)=>relics9[id][2]+it.plus*6+it.star*16;
function bonus9(s){
 let d=s.dao,points=[0,0,0];
 for(const i of d.worn){
  const it=d.items[i];points[relics9[i][1]]+=value9(i,it);
  for(let g of it.gems)points[g]+=8
 }
 const score=points.reduce((a,b)=>a+b,0)+d.skills[s.school||0].reduce((a,b)=>a+b,0)*7;
 return {score,points}
}
function apply9(stats){
 const {points}=bonus9(state);
 ['atk','def','hp'].forEach((field,i)=>stats[field]+=points[i]*scales9[i]);
 return stats
}
function skillScale9(u,m){if(u.learned&&m)return 1+.05*u.learned[m-1];return u.i||!m?1:1+.05*state.dao.skills[u.k][m-1]}
