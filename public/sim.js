// Both clients and server advance in the same order, 30 fixed ticks per second.
function replay10(room,limit,emit=()=>{}){
 let seed=room.seed;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const [a,b]=room.roster;
 const game=new Fight(a.s,true,room.floor??0,emit,rng,a.k);
 game.tower=!b;
 if(b)Object.assign(game.units[1],{s:b.s,k:b.k,hp:b.s.hp,mp:b.s.mp,ready:1.24});
 room.roster.forEach((r,i)=>Object.assign(game.units[i],{learned:r.learned,skin:r.skin,automatic:true}));
 let cursor=0,tick=0;
 game.advance=until=>{
  while(!game.done&&tick<until){
   while(cursor<room.log.length&&room.log[cursor][0]<=tick){
    const [,seat,m]=room.log[cursor++],u=game.units[seat];
    if(m===0)u.automatic=false;
    else if(m===5)u.automatic=true;
    else u.nextSkill=m
   }
   game.step(1/30);tick++
  }
 };
 game.advance(limit);
 return game
}
