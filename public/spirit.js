'use strict';
// Anchors on the muzzle/beak, recorded at half resolution within a 362px cell.
// Pin the contact point instead of centering bounding boxes of changing length.
const familiar8=(()=>{
 const heads=[
  [[164,77],[161,72],[153,36],[150,27],[155,42],[160,60],[168,76],[172,81],[172,107],[171,122],[166,139],[166,136]],
  [[168,74],[167,72],[167,71],[165,71],[166,56],[167,56],[168,56],[166,56],[166,57],[167,56],[168,71],[170,119]],
  [[171,88],[172,87],[171,106],[166,119],[151,61],[149,48],[155,45],[156,44],[166,70],[163,102],[162,106],[168,115]],
  [[163,97],[157,66],[155,46],[157,35],[160,37],[156,37],[157,45],[174,53],[176,52],[174,56],[174,74],[173,87]]
 ];
 // Non-uniform timing: hold anticipation, accelerate into contact at .64, recover.
 const keys=[
  [[0,0],[.068,1],[.14,2],[.215,3],[.31,4],[.385,5],[.448,6],[.503,7],[.552,8],[.60,9],[.64,10],[.71,11],[.79,10],[.86,9],[.93,8],[1,7]],
  [[0,0],[.035,1],[.07,2],[.105,3],[.16,4],[.19,5],[.225,6],[.26,7],[.293,1],[.325,8],[.36,9],[.402,8],[.435,1],[.467,5],[.50,6],[.535,7],[.563,10],[.608,11],[.68,11],[.74,10],[.78,8],[.827,9],[.89,4],[.93,5],[.97,6],[1,7]],
  [[0,0],[.07,1],[.14,2],[.225,3],[.30,4],[.37,5],[.435,6],[.505,7],[.59,8],[.64,9],[.72,10],[.805,11],[.89,3],[.97,4],[1,5]],
  [[0,0],[.063,1],[.129,2],[.205,3],[.286,4],[.38,5],[.478,6],[.565,7],[.647,8],[.718,9],[.81,10],[.915,11],[1,0]]
 ];
 const images=[];
 function sheet(k){
  if(!images[k]){let im=new Image();im.src='spirit'+k+'.webp';images[k]=im}
  return images[k]
 }
 function draw(c,k,q,x,y,size,angle){
  let keysFor=keys[k],i=0;
  while(i<keysFor.length-2&&q>=keysFor[i+1][0])i++;
  const [start,a]=keysFor[i],[end,b]=keysFor[i+1],z=(q-start)/(end-start);
  let blend=Math.min(1,Math.max(0,(z-.57)/.43));blend*=blend*(3-2*blend);
  const im=sheet(k),opacity=c.globalAlpha;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size/362,size/362);
  function cel(j,alpha){
   if(alpha<=.001)return;
   const left=k===2&&j===6?-15:0,right=k===2&&j===5?-15:0,w=362+right-left;
   let [hx,hy]=heads[k][j];
   c.globalAlpha=opacity*alpha;
   c.drawImage(im,j%4*362+left,Math.floor(j/4)*362, w,362,left-hx*2,-hy*2,w,362)
  }
  if(a===b)cel(a,1);
  else{cel(a,1-blend*blend);cel(b,blend)}
  c.restore()
 }
 return {sheet,draw}
})();

// All distances are in fighter heights. The local x-axis points to the opponent.
function spiritArt(c){
 const {sin,cos,PI:P,min,max,pow}=Math,T=P*2;
 const colors=[['#0974ff','#22efff','#ffea9e'],['#ff2521','#ff9220','#ffed77'],['#ff7900','#ffcc47','#e7faff'],['#7514ff','#dc43ff','#ff578c'],['#d32e16','#ff7953','#ffc768']];
 const clamp=x=>max(0,min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),out=x=>1-(1-clamp(x))**3;
 const rnd=i=>{let a=sin(812.37*i+32)*25864;return a-Math.floor(a)};
 let ink,light,gold;const white='#fffbe5';
 function at(x,y,a,fn,s=1,v=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,v);fn();c.restore()}
 function fade(a,fn){c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
 function glow(x,y,r,col,v=1){
  at(x,y,0,()=>{let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(.28,col+'82');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2)},r,r*v)
 }
 function poly(col,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle=col;c.fill()}
 function line(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function arc(r,a,b,w,col){c.beginPath();c.arc(0,0,r,a,b);line(col,w)}
 // Tapered brush stroke sampled along an arbitrary path, with a hot inner edge.
 function trail(path,w,col=light,N=24){
  let pts=[];for(let i=0;i<=N;i++)pts.push(path(i/N));
  let off=pts.map(([x,y],i)=>{let a=pts[max(0,i-1)],b=pts[min(i+1,N)],d=Math.atan2(b[1]-a[1],b[0]-a[0]),r=w*pow(sin(P*i/N),.72)*(.3+.7*i/N);return [-sin(d)*r,cos(d)*r]});
  for(let [wide,clr] of [[1.5,ink+'50'],[.72,col+'b0'],[.19,white]]){
   c.beginPath();for(let j of [1,-1])for(let i=0;i<=N;i++){let k=j>0?i:N-i,[x,y]=pts[k],[dx,dy]=off[k];c.lineTo(x+dx*wide*j,y+dy*wide*j)}c.closePath();c.fillStyle=clr;c.fill()
  }
 }
 function swirl(r,a,len,w,v=1,col=light){trail(t=>[r*cos(a+t*len),v*r*sin(a+t*len)],w,col,34)}
 function flare(x,y,s,a){
  at(x,y,a,()=>{glow(0,0,1.4,ink,.48);poly(white,-1,0,-.08,-.04,0,-.48,.07,-.04,1,0,.07,.04,0,.48,-.08,.04)},s)
 }
 function blade(x,y,a,s){
  at(x,y,a,()=>{
   glow(-.47,0,.72,ink,.13);
   poly(light,-1,-.02,-.21,-.062,0,0,-.21,.062,-1,.02);
   poly(white,-1,-.016,-.2,-.045,0,0,-1,.009);
   poly(gold,-1.28,0,-.98,-.022,-1.05,-.16,-.9,-.09,-.84,0,-.9,.09,-1.05,.16,-.98,.022);
   poly(white,-1.06,0,-.93,-.047,-.76,0,-.93,.047)
  },s)
 }
 function seal(r,rot,flat=1){
  at(0,0,0,()=>{arc(1,0,T,.009,light);arc(.93,0,T,.004,gold);arc(.72,0,T,.006,light);
   for(let j=0;j<12;j++)at(0,0,j*T/12+rot,()=>{
    arc(.96,0,.33,.016,gold);poly(j%3?light:gold,.72,0,.835,-.036,.925,0,.835,.036);
    c.beginPath();c.moveTo(.72,0);c.lineTo(0,.72);line(ink+'99',.006);
    for(let i=1;i<5;i++)arc(.86,i*.103,i*.103+.018,.049,light)
   })
  },r,r*flat)
 }
 function lightning(x,y,t,j){
  c.beginPath();c.moveTo(x,y);for(let i=1;i<=16;i++){let p=1-i/16,z=rnd(i+j*133+Math.floor(t*24)*37);c.lineTo(x*p+(z-.5)*.32*sin(P*p),y*p)}
  line(ink+'70',.076);line(light,.027);line(white,.009)
 }
 function blast(k,q,m,crit){
  let big=m===4||m===3,r=out(q)*(big?1.25:.72);
  fade((1-q)**1.5,()=>{
   glow(0,0,big?.98:.54,ink);flare(0,0,(big?1.38:.71)*(1-q),-.18);
   at(0,.41,0,()=>{swirl(r*1.26,q*4,5.8,.065,.21);swirl(r,3+q*5,5.1,.04,.23,gold)});
   for(let i=0;i<(big?46:17);i++){
    let a=i*2.4,s=r*(.4+rnd(i)),x=s*cos(a),y=s*sin(a)*.83+q*q*.55;
    at(x,y,a,()=>poly(i%3?light:gold,0,0,-.16-rnd(i)*.15,-.012,-.085,.011),.36+rnd(i+6))
   }
  });
  if(m===0||m===1||big){
   let count=k===2?3:k===3?2:1;
   for(let j=0;j<count;j++)at(0,(j-(count-1)/2)*.16,(k===3&&j?1:-1)*(.45+.33*crit),()=>{
    fade(1-q,()=>{let d=big?1.24:.8;
     trail(t=>[(t-.5)*2*d,(.18+q*.23)*sin(P*t)-.22],.076*(1-q),j?gold:light);
     if(k===1||k===0)swirl(d*.82,q*1.7-2.5,3,.067,.66,gold)
    })
   })
  }
  if(!big)return;
  fade(.64*sin(q*P),()=>{for(let i=-4;i<=4;i++){
   let a=i*.3+sway(i)*.1,h=(1.25-.13*Math.abs(i))*(.6+.65*rnd(i+11))*out(q*2);
   at(0,.44,a,()=>{poly(ink+'b0',-.15,0,-.045,-h*.52,.09,-h,.1,-h*.4,.18,0);poly(i%2?light:gold,0,0,.09,-h,.054,-h*.29,.12,0)},1,1)
  }})
 }
 function sway(i){return sin(i*43)}
 function ward(k,q){
  let r=.7*out(q*3);
  at(0,.43,0,()=>seal(r*1.22,q*2,.26));
  glow(0,0,r,ink);arc(r,0,T,.012,gold);
  for(let j=0;j<6;j++){
   let a=j*T/6+q*2;
   at(0,0,a,()=>{
    if(k===0)blade(r,.22,P/2,.35);
    if(k===1)trail(t=>[r*sin(t*P),.16*sin(t*T)],.08,gold);
    if(k===2){c.beginPath();c.moveTo(r,0);c.lineTo(r*.5,r*.866);line(gold,.024);flare(r,0,.16,a)}
    if(k===3)swirl(r,.1,1,.074,1,gold)
   })
  }
  for(let j=0;j<14;j++)flare(.55*sin(j*14),.5-(q+j/14)%1*1.3,.08+rnd(j)*.05,0)
 }
 function storm(k,q){
  const p=ease(q/.52),r=.86*out(q*5);
  at(0,.44,0,()=>seal(r,q*3,.24));
  if(k===0){
   for(let j=-4;j<=4;j++){
    let z=ease((q-.13-.036*Math.abs(j))/.36),x=j*(.31-z*.225),y=-1.45+.105*Math.abs(j)+1.72*z;
    fade(1-ease((z-.77)*4),()=>{blade(x,y,P/2+j*.12,j?.6:.98);flare(x,y,.24,0)})
   }
  }else if(k===1){
   for(let i=0;i<5;i++)trail(t=>{let a=q*10+i*1.26+t*5;return [cos(a)*(.28+.69*t),.48-t*1.7*p+.15*sin(a)]},.105,i%2?gold:light);
   for(let j=0;j<24;j++)flare(sin(j*4+q*5)*.68,.4-((q*2+rnd(j))%1)*1.56,.092,1.2)
  }else if(k===3){
   glow(0,0,.92,ink);for(let j=0;j<4;j++)at(0,0,j*P/2+q*8,()=>{
    let d=.97-.62*p;swirl(d,0,1.82,.13);blade(d,0,-1.33,.45)
   });at(0,0,0,()=>seal(.56,-q*4))
  }else{
   fade(.3+.7*p,()=>{for(let j=-1;j<=1;j++)lightning(j*1.1,-2.1,q,j);glow(0,0,.28,light,4)})
  }
 }
 function summon(k,q,D,Y,U,W,H,f){
  // Lock the landing point after contact even if the target starts a new dash.
  if(q>=.64){
   if(!f.land)f.land=[D,Y];
   [D,Y]=f.land
  }
  const wind=ease(q/.26),p=ease((q-[.295,.318,.304,.416][k])/[.345,.322,.336,.224][k]);
  const exit=ease((q-.64)/.36),flight=sin(P*p),beat=sin(23*q);
  const size=min(1.62,W/U*.58,H/U*.556)*(.76+.24*out(q*4)+.12*flight);
  const originX=[.55,.55,.57,.61][k]-.15*wind;
  const rise=[-.50-.34*wind,-.63+.085*beat,-.24+.16*sin(wind*P)-.21*wind,-.19-.68*wind][k];
  const x=originX*(1-p)+(D+(k===2?-.045:.03))*p+exit*[.34,.64,.18,-.58][k];
  const y=rise*(1-p)+p*(Y+[.015,.02,-.18,-.025][k])+exit*[-.53,-.79,.19,.21][k]-flight*[.22,.29,.43,.08][k];
  const angle=[.075*sin(13*q),-.075+.085*beat,-.08*flight,.34*p-.20*exit][k];
  const cx=x-size*.39,cy=y+size*(k===3?.29-.19*p:k===0?.23-.47*p:k===1?.08-.18*p:.04);
  at(0,-.23,0,()=>fade(1-p,()=>{seal(size*.51*out(q*4),q*1.7);glow(0,0,size*.64,ink)}));
  if(q<.52)fade(1-p,()=>{for(let i=0;i<5;i++){
   let a=i*T/5+q*4;at(0,-.23,a,()=>{swirl(size*.55,0,1,.035);if(!k)blade(size*.54,0,-P/2,.4)})
  }});
  fade(.24+.62*flight,()=>{for(let j=0;j<4;j++)trail(t=>{
   let a=j*1.56+t*4+q*9;return [cx*t-.63*(1-t),cy*t-.34*(1-t)+(.14+.18*(1-t))*sin(a)-.23*sin(P*t)]
  },.022+j*.006,j%2?light:gold)});
  glow(cx,cy,size*.62,ink);
  if(k===2&&q>.46&&q<.71)at(D,Y,0,()=>lightning(-.45,-1.8,q,3));
  if(k===3)at(cx,cy+.23,0,()=>swirl(size*.43,-q*10,4,.058,.28,gold));
  if(k===1)fade(.46,()=>{for(let i=-2;i<=2;i++)trail(t=>[cx-.86+.67*t,cy+i*(.18-.15*t)+.08*sin(5*t+beat+i*.45)],.023,gold)});
  if(k===0&&q>.32&&q<.69)fade(flight,()=>{for(let i=-2;i<=2;i++)blade(x+.12,y+i*.18,.14+i*.07,.56)});
  c.save();c.globalCompositeOperation='source-over';
  familiar8.draw(c,k,q,x,y,size,angle);c.restore();
  // Elemental accents follow the actual face and paws, leaving silhouettes clear.
  if(k===0)for(let j of [-1,1])trail(t=>[x-.07-.67*t,y+.024+j*.055*t+.08*t*sin(8*t-17*q)],.009,gold);
  if(k===1)for(let j=0;j<16;j++){
   let age=(q*2.3+rnd(j))%1;fade(1-age,()=>flare(cx-age*.92,cy+age*(rnd(j+9)-.5)*.8,.035+.07*age,.45))
  }
  if(k===2&&q>.47&&q<.76)fade(sin(P*(q-.47)/.29),()=>{for(let i=-1;i<=1;i++)
   trail(t=>[x-.28+t*.58+i*.083,y-.2+t*t*.76-i*.045],.037,gold)});
  if(k===3&&q>.32&&q<.67)fade(sin(P*(q-.32)/.35),()=>{glow(x,y+.08,.17,light);flare(x-.06,y-.02,.13,0)})
 }
 return (f,q,U,W,H,base,pos,back)=>{
  let {u,v,m,hit}=f,k=u.k<0?4:u.k,A=pos(u),B=pos(v),dir=A.side;
  [ink,light,gold]=colors[k];
  let D=(B.x-A.x)*dir/U,Y=(B.y-A.y)/U,alpha=min(1,q*9,(1-q)*5);
  if(back&&!hit&&m>=3){
   c.fillStyle='#070825';fade(alpha*(m===4?.49:.22),()=>c.fillRect(0,0,W,H))
  }
  if(back!==(!hit&&(m===2||m===4||m===3)))return;
  c.save();c.translate(hit?f.x:A.x,hit?f.y:A.y-U*.45);c.scale(dir*U,U);c.globalCompositeOperation='lighter';c.lineJoin='round';
  if(hit)blast(k,q,m,f.crit);
  else fade(alpha,()=>{
   if(m===4)summon(k,q,D,Y,U,W,H,f);
   else if(m===3)at(D,Y,0,()=>storm(k,q));
   else if(m===2)ward(k,q);
   else{
    let times=m===0?[.39]:u.k>0?[.35,.58]:[.32,.48,.64];
    times.forEach((t,j)=>{
     let a=(q-t+.27)/.34;if(a<=0||a>=1)return;
     let p=out(a*.94),sign=j%2?-1:1;
     fade(sin(P*a),()=>{
      if(m===1&&k===1){trail(z=>[D*p*z,Y*z+sign*.42*sin(P*p*z)],.12,gold);blade(D*p,Y*p+sign*.42*sin(P*p),-sign*.73,.45)}
      else if(m===1&&k===3){at(D*p,Y,0,()=>{swirl(.51,sign*p*6,4,.09);blade(.37,0,-1,.38)})}
      else at(D*.45,Y*.4,-.36*sign,()=>swirl(.72,-sign*2.6+sign*p*2,sign*3.1,.095,.79))
     })
    })
   }
  });
  c.restore()
 }
}
