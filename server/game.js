function game(state,now){
 const Gate={safe:n=>n},fmt=n=>n.toLocaleString('vi-VN');
 /*RULES*/
 daily();wardrobe(state);init9(state);
 const elapsed=Math.max(0,Math.floor((now-state.start)/1000));
 const lv=2+Math.floor((1248+elapsed+state.dao.xp)/2000);
 const power=parts().reduce((a,v)=>a+v[1],0),coins=100+Math.floor(elapsed/10)+state.rewards-state.spent;
 const profile=()=>({s:{...combatStats(),name:state.name},power,k:state.school,skin:state.dao.skin,learned:state.dao.skills[state.school]});
 function rewardDrop(s,k){if(used()>=40&&!s.goods[k]){s.rewards+=15;return ' · +15 linh thạch'}s.goods[k]++;return ' · +1 '+items[k]}
 function inventory({cmd,selected,material,empty,confirmMode}){
  let section=0,filter=0;
  must(['equip','remove','auto','craft','upgrade','forge','use','accept'].includes(cmd));
  if(cmd==='craft')must(valid(empty,9)&&!state.worn[empty]);
  if(cmd==='use')must([0,2,5].includes(material));
  if(cmd==='accept')must(['salvage','sort'].includes(confirmMode));
  function clearChoice(){selected=null;empty=material=-1}
  /*HUB*/
  return msg
 }
 function forge({a,page,i,look}){
  const d=state.dao,it=d.items[i],n=+a.replace(/\D/g,''),old=power,styles=['Vân Y','Xích Phượng','Tử Dạ','Kim Vũ'];
  must(/^(equip|plus|refine|set[0-2]|out[0-2]|wear|skill[0-3]|potion|life|make[0-2])$/.test(a));
  if(['equip','plus','refine'].includes(a)||/^(set|out)/.test(a)){
   must(valid(page,2)&&[[0,1,2],[4,5],[6,7,3]][page].includes(i)&&(a==='equip'||it))
  }
  if(a==='wear')must(valid(look,3));
  let msg='',changed=false;
  function pay(price,ts,fn,note){
   if(coins<price)return msg='Thiếu linh thạch';
   if(state.goods[1]<ts)return msg='Thiếu tinh thạch';
   state.spent+=price;state.goods[1]-=ts;fn();changed=true;msg=note
  }
  if(false){}
  /*FORGE*/
  return msg
 }
 function dailyAction({a,tab}){
  let s=state,msg='';
  must(typeof a==='string'&&/^(mission[0-3]|send|upgrade|claim)$/.test(a));
  if(a==='upgrade')must(tab===2||tab===5);
  const cost=()=>tab===2?40*s.book:35*(s.sect+1);
  /*IDLE*/
  return msg
 }
 function act(req){
  switch(req.type){
   case 'hub':return inventory(req);
   case 'forge':return forge(req);
   case 'daily':return dailyAction(req);
   case 'touch':state.focus=Math.min(5,state.focus+1);return '';
   case 'school':must(valid(req.k,3));state.school=req.k;return 'Đã đổi môn phái';
   default:must(false)
  }
 }
 return {act,profile,base:power-lv*30,simulate:replay10,settle:(n,win)=>new TowerRun(n).settle(win,state)}
}
