'use strict';
class TowerRun {
 constructor(n){this.floor=n;this.farming=false;this.wins=0;this.losses=0;this.coins=0;this.items=0;this.sold=0;this.on=true}
 get title(){return this.floor<0?'Bãi tập':'Tầng '+(this.floor+1)}
 settle(win,s){
  const n=this.floor;
  if(!win){
   this.losses++;this.farming=true;this.floor=Math.max(-1,n-1);
   return 'Lùi về '+this.title+' để tích lũy trang bị'
  }
  if(n>s.trial){this.on=false;return 'Tiến độ đã đổi. Vui lòng vào lại tháp.'}
  const first=n===s.trial;
  if(first){s.trial++;this.floor=s.trial;this.farming=false}
  else this.farming=true;
  let amount=first?45:n<0?8:18+Math.min(100,(n+1)*2),roll=Math.random();
  const tier=roll<.025?3:roll<.19?2:roll<.55?1:0,kind=Math.floor(Math.random()*10);
  let prize='';
  if(used()<40){
   addGear(s,kind,tier);prize=titles[kind]+' · '+rarity[tier];this.items++
  }else{amount+=10*(tier+1);this.sold++;prize='Túi đầy · Đã đổi đồ mới ra linh thạch'}
  if(first){
   if(used()<40||s.goods[2]){s.goods[2]++;prize+=' · +1 rương'}
   else amount+=15
  }
  if(s.dao&&(first||Math.random()<.25)){let g=Math.floor(Math.random()*3);s.dao.gems[g]++;prize+=" · +1 "+gem9[g]}
  if(first||Math.random()<.35){s.goods[1]++;prize+=" · +1 tinh thạch"}
  this.coins+=amount;this.wins++;s.rewards+=amount;
  return '+'+amount+' linh thạch · '+prize
 }
 summary(){return this.wins+' thắng · '+this.losses+' thua　✦　+'+fmt(this.coins)+' linh thạch · '+this.items+' món'+(this.sold?' · Đã đổi '+this.sold+' món mới':'')}
}
