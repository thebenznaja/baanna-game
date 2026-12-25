function handName(){
 return tool===1?"เมล็ด"+crops[seed][0]+" ×"+bag.seeds[seed]:gear[tool];
}
const jackets=["เสื้อม่อฮ่อม","เสื้อชาวสวน"];
// Draws the farmer as he looks in the game. Pass outfit (null = no shirt) or tool to preview another look.
function farmerArt(cv,look={}){
 const ctx=cv.getContext("2d");ctx.clearRect(0,0,cv.width,cv.height);
 if(!sheet.width)return false;
 const keep=[tool,s.shirtOff];
 if("tool" in look)tool=look.tool;
 if("outfit" in look)s.shirtOff=look.outfit===null;
 ctx.save();ctx.translate(126,294);ctx.imageSmoothingQuality="high";
 stride(265,look.outfit??("outfit" in look?0:s.outfit),null,0,1,ctx,true);ctx.restore();
 [tool,s.shirtOff]=keep;
 return true;
}
function shirtIcon(id){
 return '<svg viewBox="0 0 64 64"><path fill="'+(id===null?"#fff5db":id?"#bd583a":"#43528f")+'" stroke="#ffe6af" stroke-width="2" d="M20 6Q32 21 44 6L62 19 53 34 48 30V58H16V30L11 34 2 19Z"/><path stroke="#ffce74" stroke-width="3" d="M26 23h12M26 32h12M26 41h12"/></svg>';
}
// The farmer's pack (design 9.2). Tabs: 0 clothes, 1 tools, 2 seeds, 3 bag, 4 store.
function equipment(tab=3,pick=-1,qty=1,note=""){
 if(typeof tab!=="number")tab=3;
 cancelStep();keys={};queue=[];
 const scroll=panel.open&&panel.querySelector(".pack")?panel.scrollTop:0;
 panel.replaceChildren();
 const make=(cls,text="")=>{const el=document.createElement("div");el.className=cls;el.textContent=text;return el};
 const go=(label,fn,off=false)=>{const b=control(label,fn);b.className="go";b.disabled=off;return b};
 const view=make("pack jadeView"),head=make("jadeHead"),title=document.createElement("strong"),purse=document.createElement("small");
 title.textContent="สัมภาระชาวนา";
 purse.textContent="พลังงาน "+s.energy+"　·　฿ "+s.money.toLocaleString("en-US");
 head.append(title,purse,closeButton());

 function hold(t,id=seed){
   if(heldPet())return petMenu(heldPet());
   equip(t,id,true);equipment(tab,pick);
 }
 function wear(id){
   s.shirtOff=id===null;
   s.outfit=id??0;save();equipment(tab===0?0:tab,tab===0?id??0:pick,qty);
 }
 // Left: the farmer, what he wears and what he holds.
 const outfit=make("outfit"),stage=make("stage"),actor=document.createElement("canvas");
 actor.width=300;actor.height=326;stage.append(actor);
 const wornRow=(icon,label,name,button)=>{
   const row=make("wear"),text=make(""),small=document.createElement("small");
   small.textContent=label;text.append(small,name);row.append(icon,text,button);return row;
 };
 const shirt=document.createElement("span");shirt.className="toolIcon";shirt.innerHTML=shirtIcon(s.shirtOff?null:s.outfit).replace(/#bd583a|#43528f/,wearOf("shirt").tone||"$&");
 outfit.append(stage,
   wornRow(shirt,"เสื้อผ้า",s.shirtOff?"เสื้อชั้นใน":jackets[s.outfit],control(s.shirtOff?"เลือก":"ถอด",()=>s.shirtOff?equipment(0):wear(null))),
   wornRow(toolIcon(tool),"ในมือ",handName(),control(tool?"เก็บ":"เลือก",()=>tool?hold(0):equipment(1))));

 // Right: tabs, a counter line, the grid and the picked thing.
 const rack=make("rack"),tabs=document.createElement("nav"),counter=make("counter"),count=document.createElement("span"),tidy=make("tidy");
 for(const [i,label] of [[3,"กระเป๋า"],[1,"เครื่องมือ"],[0,"เสื้อผ้า"],[2,"เมล็ด"],[4,"คลัง"]]){
   const b=control(label,()=>equipment(i));b.setAttribute("aria-pressed",String(i===tab));tabs.append(b);
 }
 counter.append(count,tidy);rack.append(tabs,counter);
 const details=make("details"),about=make("");
 const describe=(name,small)=>{const sm=document.createElement("small");sm.textContent=small;about.replaceChildren(name,sm)};
 const grid=make("inv");
 const cell=(i,art,name,extra)=>{
   const b=control("",()=>equipment(tab,i));b.append(art,Object.assign(document.createElement("span"),{textContent:name}));
   if(extra)b.append(Object.assign(document.createElement("sup"),{textContent:extra}));
   b.classList.toggle("sel",i===pick);b.setAttribute("aria-pressed",String(i===pick));grid.append(b);
 };
 if(tab===3||tab===4){
   const from=tab===3?"bag":"store",to=tab===3?"store":"bag",list=slotsOf(from),used=usedSlots(from),cap=slotCapacity(from);
   if(pick<0||pick>=list.length)pick=list.length?Math.min(Math.max(pick,0),list.length-1):-1;
   count.textContent="ใช้แล้ว "+used+" / "+cap+" ช่อง"+(used>cap?" • เกินความจุ":"");
   if(list.length)tidy.append(
     control("เรียงของ",()=>{sortSlots(from);save();equipment(tab)}),
     control(tab===3?"ฝากทั้งหมด":"นำออกทั้งหมด",()=>{
       let n=0;for(let i=list.length-1;i>=0;i--)n+=moveUnit(from,to,i);
       save();equipment(tab,-1,1,n?(tab===3?"ฝากเข้าคลัง ":"นำออก ")+n+" ชิ้น"+(list.length?" • ที่เหลือใส่ไม่พอ":""):tab===3?"คลังเต็ม":"กระเป๋าเต็ม");
     }));
   list.forEach((u,i)=>{const b=unitButton(u,()=>equipment(tab,i));b.classList.toggle("sel",i===pick);b.setAttribute("aria-pressed",String(i===pick));grid.append(b)});
   if(tab===3&&s.carried){
     const b=control(wildTypes[s.carried.t].name,()=>equipment(3,pick,qty,"ถือพลั่วแล้วแตะช่องว่างเพื่อปลูก"));
     b.className="unit";b.prepend(cellSpan("carriedTree",0,43));grid.append(b);
   }
   // The store is large, so it only fills out its last row and one more.
   const shown=tab===3?cap:Math.min(cap,Math.max(20,Math.ceil(used/20)*20));
   for(let i=used;i<shown;i++)grid.append(make("empty"));
   const u=list[pick];
   if(u){
     qty=Math.min(Math.max(1,qty),u.n);
     describe(itemInfo(u.id).name,"เกรด "+u.g+" · มี "+u.n+" ชิ้น");
     const amount=make("qty"),n=document.createElement("span");n.textContent=qty;
     const step=(label,name,q,off)=>{const b=control(label,()=>equipment(tab,pick,q));b.className="step";b.setAttribute("aria-label",name);b.disabled=off;return b};
     amount.append(step("−","ลดจำนวน",qty-1,qty<=1),n,step("+","เพิ่มจำนวน",qty+1,qty>=u.n),step("สุด","ทั้งช่อง",u.n,qty>=u.n));
     details.append(about,amount,go(tab===3?"เก็บเข้าคลัง":"นำออก",()=>{
       const name=itemInfo(u.id).name,left=u.n,moved=moveUnit(from,to,pick,qty);save();
       equipment(tab,moved===left?-1:pick,1,moved?(tab===3?"เก็บ":"นำออก")+name+" "+moved+" ชิ้นแล้ว":tab===3?"คลังเต็ม":"กระเป๋าเต็ม");
     }));
   }else describe(tab===3?"ยังไม่มีของในกระเป๋า":"ยังไม่มีของในคลัง",tab===3?"เก็บเกี่ยวหรือเก็บของป่าแล้วจะมาอยู่ที่นี่":"เก็บของจากกระเป๋าเข้าคลังได้");
 }
 if(tab===1){
   const all=[0,...bag.gear.filter(t=>t)];
   if(pick<0)pick=Math.max(0,all.indexOf(tool));
   count.textContent="เลือกอุปกรณ์ที่จะถือ";grid.className="gearGrid";
   all.forEach((t,i)=>cell(i,toolIcon(t,seed,68),gear[t]));
   const t=all[pick];
   describe(gear[t]+(skillTools.includes(t)?" ระดับ "+skillLevel(t):""),t?hints[t]||"":"เดินและสำรวจโดยไม่ถืออะไร");
   details.append(about,go(tool===t?"ถืออยู่":"ถือในมือ",()=>hold(t),tool===t));
 }
 if(tab===0){
   if(pick<0)pick=s.outfit;
   count.textContent="เลือกชุดที่จะสวม";grid.className="gearGrid cloth";
   jackets.forEach((name,i)=>{
     const cv=document.createElement("canvas");cv.width=300;cv.height=326;farmerArt(cv,{outfit:i,tool:0});cell(i,cv,name);
   });
   const on=!s.shirtOff&&s.outfit===pick;
   describe(jackets[pick],on?"สวมอยู่ตอนนี้":"เปลี่ยนได้ทุกเมื่อ");
   details.append(about,go("🎨 เปลี่ยนสี",()=>closetPage()),go(on?"สวมอยู่":"สวมชุด",()=>wear(pick),on));
 }
 if(tab===2){
   const ids=bag.seeds.flatMap((n,i)=>n?[i]:[]);
   if(pick<0||pick>=ids.length)pick=ids.length?Math.max(0,ids.indexOf(tool===1?seed:-1)):-1;
   count.textContent="เลือกเมล็ดที่จะถือ";
   ids.forEach((id,i)=>cell(i,cellSpan("items",id,43),crops[id][0],"×"+bag.seeds[id]));
   if(ids.length){
     const id=ids[pick],on=tool===1&&seed===id;
     describe("เมล็ด"+crops[id][0],"มี "+bag.seeds[id]+" เมล็ด · "+cropWindow(id)+" · โตใน "+crops[id][3]+" วัน");
     details.append(about,go(on?"ถืออยู่":"ถือในมือ",()=>hold(1,id),on));
   }else describe("ยังไม่มีเมล็ด","ซื้อเมล็ดได้ที่คอมในบ้าน");
 }
 if(!details.childElementCount)details.append(about);
 rack.append(grid,details);
 const body=make("kit");body.append(outfit,rack);view.append(head,body);
 const foot=make("packNote",note);foot.setAttribute("role","status");view.append(foot);
 panel.append(view);if(!panel.open)panel.showModal();
 panel.scrollTop=scroll;
 (function render(){if(panel.contains(view)&&!farmerArt(actor))requestAnimationFrame(render)})();
}
function frontTile(){
 const a=[1,facing>0?1:0,facing,facing>0?0:-1,-1][dir];
 const b=[1,facing>0?0:1,-facing,facing>0?-1:0,-1][dir];
 return [s.x+a,s.y+b];
}
function useHand(tile=frontTile(),charged=false){
 cancelStep();
 if(room>=0||panel.open||help.open||action)return;
 if(ride)return say("ลงจากจักรยานก่อนใช้ของ");
 if(heldPet())return petMenu(heldPet());
 if(!tool)return equipment(1);
 visiting=null;
 if(charged)chargedUse(...tile);else use(...tile);
}
function toolTarget(tile,x,y){
 const px=x*W/innerWidth,py=y*H/innerHeight;
 for(let n=toolHits.length-1;n>=0;n--){
   const hit=toolHits[n];
   if(hit.tool===tool && Math.abs(px-hit.u)<=hit.r && py>=hit.v-hit.h && py<=hit.v+5)
     return [hit.x,hit.y];
 }
 return tile;
}
let pendingStep=null;
function cancelStep(){
 clearTimeout(pendingStep?.timer);pendingStep=null;
}
function tapOrUse(tile,x,y){
 const first=pendingStep;
 cancelStep();
 if(first&&first.tool===tool&&first.seed===seed&&
   (K(...tile)===K(...first.tile)||Math.hypot(x-first.x,y-first.y)<15)){
   queue=[];return useHand(first.aim);
 }
 queue=[];
 const tap={tile,x,y,tool,seed,aim:toolTarget(tile,x,y)};
 pendingStep=tap;
 tap.timer=setTimeout(()=>{
   if(pendingStep!==tap)return;
   pendingStep=null;
   if(room<0&&!planning&&!panel.open&&!help.open&&!ride&&!heldPet()&&tool===tap.tool)travel(...tile);
 },300);
}
window.addEventListener("blur",cancelStep);
window.addEventListener("keydown",cancelStep,true);
document.addEventListener("pointerdown",e=>{if(e.target!==c)cancelStep()},true);
let pressTile=null;
function touchGround(e,tile){
 if(e.button===2||e.shiftKey)return useHand(tile);
 if(!e.isPrimary||e.button!==0)return;
 const press={tile,id:e.pointerId,x:e.clientX,y:e.clientY};
 pressTile=press;
 c.setPointerCapture(e.pointerId);
 press.timer=setTimeout(()=>{
   if(pressTile!==press)return;
   pressTile=null;
   holdUse(tile,press.x,press.y);
 },370);
}
function cancelGround(){
 if(pressTile)clearTimeout(pressTile.timer);
 pressTile=null;
}
c.onpointercancel=cancelGround;
c.onlostpointercapture=cancelGround;
c.oncontextmenu=e=>e.preventDefault();
c.onpointerup=e=>{
 if(pressTile?.id!==e.pointerId)return;
 const {tile,x,y}=pressTile;
 cancelGround();
 if(room<0&&!panel.open&&!help.open&&Math.hypot(x-e.clientX,y-e.clientY)<18)tapOrUse(tile,x,y);
};
