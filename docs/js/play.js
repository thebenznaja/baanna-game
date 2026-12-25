// Starter plot for this independent sandbox only.
if(!s.demoFarm&&s.pets.length===5){
 s.demoFarm=true;
 for(const key of ["8,8","8,7","7,8","9,8","8,9","5,9","5,7","12,11","7,9","9,7"])s.cleared[key]=1;
 // A new farm starts with grandpa's puppy only; other animals are bought at the computer.
 s.food=[0,0,12,0,0]
 bag.seeds.fill(5,0,5)
 s.pets[3]??=baby(3)
 s.pets[3].days=15;s.pets[3].yard={x:7,y:9,mode:'play',face:1}
 equip(0)
}
if(!s.customGarden16){
 const root=s.tiles["10,8"], cells=["10,8","10,9","11,8","11,9"];
 if(s.demoFarm && root?.fish===3 && root.growth===0 && root.fed==null &&
    cells.every(k=>s.tiles[k]?.kind==="pond" && s.tiles[k].root==="10,8")){
   s.previousDemoPond=cells.map(k=>s.tiles[k]);
   cells.forEach(k=>delete s.tiles[k]);
 }
 s.customGarden16=true;
}
if(s.food.length===4){
 s.food.push(10);
 s.pets[36]??=baby(6);
}
// Earlier demo farms auto-cleared this entire rectangle. Reclaim only the
// untouched preset when every cell still has the original clear flag.
if(!s.wildGarden){
 const plot=[];
 for(let x=5;x<14;x++)for(let y=6;y<=12;y++)plot.push(K(x,y));
 if(plot.every(k=>s.cleared[k]===1)){
   const keep=new Set(["8,8","8,7","7,8","9,8","8,9",K(s.x,s.y),...outsidePets().map(p=>K(p.yard.x,p.yard.y))]);
   for(const k of plot)if(!keep.has(k)&&!s.tiles[k]&&!yards.has(k)&&!s.recover[k])delete s.cleared[k];
 }
 s.wildGarden=true;
}
tickPets=3500;
say("I กระเป๋า • แตะพื้นเพื่อเดิน • E ใช้ของตรงหน้า • แตะสองครั้งเพื่อใช้ของ");
