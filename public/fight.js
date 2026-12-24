'use strict';

const clamp4=(x,min,max)=>Math.min(max,Math.max(min,x));
function challenger(tower,n){
 if(n<0)return {...challenger(true,0),name:'Linh Hồ con',hp:4200000,atk:180000,def:90000};
 const boss=tower&&n%2===1,style=n%3,k=1+n*.11;
 return {name:tower?(boss?'Lôi Hổ':'Cửu Vĩ Hồ'):['Lạc Vân','Vô Trần','Thanh Phong'][style],
 hp:Math.round((tower?(boss?28500000:24800000):20100000)*k),
 mp:480000+n*10000,atk:Math.round(1120000*k),
 def:Math.round((tower?590000:595000)*k),hit:94,dodge:tower?3:6+style,crit:tower?14:19,res:Math.min(45,3+n),
 critical:155,drain:tower?0:4,bonus:boss?7:0,guard:boss?8:2,speed:tower?91:99+style*3,pierce:5,counter:boss?12:4,tenacity:boss?32:10}
}
class Fight {
 constructor(stats,tower,n,emit,random=Math.random,school=0){
  this.tower=tower;this.n=n;this.emit=emit;this.rng=random;this.time=0;this.done=false;this.auto=true;this.queue=[];this.manual=0;
  this.units=[{name:hero9(),...stats},challenger(tower,n)].map((s,i)=>({
   s,i,k:i?(tower?-1:(school+1+n)%4):school,hp:s.hp,mp:s.mp,cd:[0,0,0,0,0],revived:false,burn:0,nextTick:0,fortify:0,drain:0,ready:1+i*.48,stunned:0,guard:0,action:null,
   damage:0,healed:0,crits:0,misses:0,peak:0,flash:0
  }));if(!tower)augment5(this.units[1].s,this.units[1].k)
 }
 allowed(u,m){return u.cd[m]<=this.time&&u.mp>=moves[m].mana}
 request(m){if(!this.done&&this.allowed(this.units[0],m)){this.manual=m;return true}return false}
 chance(percent){return this.rng()*100<percent}
 choose(u,v){
  if(u.learned){if(u.nextSkill){const m=u.nextSkill;u.nextSkill=0;if(this.allowed(u,m))return m}if(!u.automatic)return 0}
  if(!u.learned&&!u.i&&this.manual){const m=this.manual;this.manual=0;if(this.allowed(u,m))return m}
  if(!u.learned&&!u.i&&!this.auto)return 0;
  if(u.hp<u.s.hp*.62&&this.allowed(u,2)&&(!u.i||!this.tower))return 2;
  if(u.k>=0&&this.time>2.3&&this.allowed(u,4)&&(u.k!==3||v.burn>this.time||!this.allowed(u,1)))return 4;
  if(this.time>3&&this.allowed(u,3))return 3;
  if(this.time>1.7&&this.allowed(u,1))return 1;
  return 0
 }
 heal(u,n){
  let h=Math.min(Math.round(n),u.s.hp-u.hp);if(h<=0)return;
  u.hp+=h;u.healed+=h;this.emit('heal',u,h)
 }
 cast(u,v,m){
  let duration=Math.max(.59,1.12*100/u.s.speed)+(m===4?.75:m===3?.27:m===1?.16:0);
  u.action={start:this.time,m,duration};u.ready=this.time+duration;
  u.mp-=moves[m].mana;u.cd[m]=this.time+moves[m].cool;
  this.emit('cast',u,m);
  let times=m===1?(u.k>0?[.35,.58]:[.32,.48,.64]):[m===4?.64:m===3?.52:.39];
  for(let f of times)this.queue.push({at:this.time+duration*f,u,v,m,first:f===times[0]})
 }
 revive(u){
  if(u.hp<=0&&u.k===1&&!u.revived){
   u.revived=true;this.heal(u,u.s.hp*.26);this.emit('revive',u)
  }
 }
 impact({u,v,m,first}){
  if(m===2){if(u.k===3)u.drain=this.time+4;
   else u.guard=this.time+(u.k===2?3:u.k===1?2:2.7);
   this.heal(u,u.s.hp*([.20,.32,.15,.18][u.k]||.215)*skillScale9(u,m));this.emit('shield',u);return}
  const a=u.s,d=v.s;
  if(!this.chance(clamp4(a.hit-d.dodge+(m>=3?12:0),22,100))){v.misses++;this.emit('miss',v);return}
  let crit=this.chance(clamp4(a.crit-d.res,0,100));
  let defense=d.def*(1-a.pierce/100);
  if(u.k===0&&m===4)defense*=.35;
  const multiplier=u.k<0?[1,.81,0,2.88][m]:u.k===3&&m===4&&v.burn>this.time?5.1:series5[u.k][m];
  let raw=skillScale9(u,m)*(a.atk*multiplier+(u.k===2&&m===4?a.def:0))*(.94+.12*this.rng())*(crit?a.critical/100:1);
  let hit=Math.max(1,Math.round(raw*a.atk/(a.atk+.74*defense)*(1+a.bonus/100)*(1-d.guard/100)*(v.guard>this.time?(v.k===2?.22:v.k===1?.6:.36):1)));
  let actual=Math.min(hit,v.hp);v.hp-=actual;u.damage+=actual;u.peak=Math.max(hit,u.peak);
  v.flash=this.time+.122;if(crit)u.crits++;
  this.emit('hit',v,hit,crit,m);
  this.heal(u,actual*(a.drain+(u.drain>this.time?30:0))/100);
  if(u.k===1&&m===4)this.heal(u,a.hp*.12);
  this.revive(v);
  if(!v.hp)return;
  if((u.k===1||u.k===3)&&(m===1||m===3||m===4&&u.k===1)&&!this.chance(d.tenacity)){
   if(v.burn<=this.time)v.nextTick=this.time+1;
   v.burn=Math.max(v.burn,this.time+(m===1?3:m===3&&u.k===1?4:5)+.05)
  }
  if((m===3&&u.k!==1||m===4&&u.k===2)&&!this.chance(d.tenacity)){v.stunned=this.time+(u.k===2&&m===3?1.4:u.k===3?.7:1);this.queue=this.queue.filter(a=>a.u!==v);this.emit('stun',v)}
  if(first&&this.chance(d.counter+(v.k===2&&v.guard>this.time?40:0))){
   const back=Math.min(u.hp,Math.round(actual*.42));v.damage+=back;u.hp-=back;
   this.emit('counter',u,back);this.revive(u)
  }
 }
 step(dt){
  if(this.done)return;
  this.time+=dt;
  const [a,b]=this.units;
  this.queue.sort((x,y)=>x.at-y.at);
  while(this.queue.length&&this.queue[0].at<=this.time&&a.hp&&b.hp)this.impact(this.queue.shift());
  for(let u of this.units){
   if(a.hp&&b.hp&&u.burn>=this.time&&u.nextTick>0&&this.time>=u.nextTick){
    const v=this.units[1-u.i],loss=Math.min(u.hp,Math.round(v.s.atk*(v.k===1?.23:.19)*(u.guard>this.time?.5:1)));
    u.nextTick+=1;u.hp-=loss;v.damage+=loss;this.emit('tick',u,loss,v.k);this.revive(u)
   }
  }
  if(!a.hp||!b.hp||this.time>=90){
   this.done=true;this.win=b.hp===0&&a.hp>0;this.emit('end',a,this.win);return
  }
  for(let u of this.units){
   u.mp=Math.min(u.s.mp,u.mp+dt*(20000+.028*u.s.mp));
   let v=this.units[1-u.i];
   if(this.time>=u.ready&&this.time>=u.stunned)this.cast(u,v,this.choose(u,v))
  }
 }
}
