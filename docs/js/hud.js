const defaults=[0,8,9,2,3,4,10,11,1];
const bindings=new Map([[0,gear[0]],...bag.gear.map(t=>[t,gear[t]]),[1,"เมล็ดที่เลือก"],
 ...crops.map((c,i)=>[20+i,"เมล็ด"+c[0]]),[-1,"🎒 กระเป๋า"],[-2,"📊 สถานะฟาร์ม"],[-3,"🚲 จักรยาน"],[-4,"🐾 เพื่อนในฟาร์ม"],[-5,"🏡 กลับลาน"],[-6,"🗺 อาคาร"],[-7,"🔍 ซูม"],[-8,"🌿 งานในสวน"]]);
if(!Array.isArray(s.shortcuts)||s.shortcuts.length!==9||!s.shortcuts.every(t=>bindings.has(t)))s.shortcuts=defaults.slice();
function yardHome(){
 visiting=stroking=null;equip(0);walking=0;s.x=8;s.y=8;say("กลับถึงลานบ้านแล้ว");
}
function bike(){if(ride)equip(0);else mount()}
function runSlot(t){
 if(room>=0||help.open||panel.open)return;
 if(t>=20)return equip(1,t-20);
 if(t>=0)return equip(t);
 [null,()=>equipment(1),()=>statusMenu(),bike,()=>petsPage(),yardHome,buildingList,()=>setZoom(cameraZoom>1?1:1.5),()=>gardenMenu()][-t]();
}
const handSvg='<svg class="handArt" viewBox="0 0 32 34" fill="#f7b667" stroke="#6e3519" stroke-width="1.6"><path d="M9 31C6 23 1 19 1 15Q2 11 5 14L9 18V6Q11 2 14 6V14V3Q16 0 19 3V14V5Q21 2 24 5V15V9Q27 6 29 10V21Q28 26 24 31Z"/><path d="M9 18Q17 17 17 25" fill="none"/></svg>';
// Picture for a tool, seed or shortcut. Tools that have no approved art yet show a sign instead.
function toolIcon(t,id=seed,size=44){
 const el=document.createElement("span");el.className="toolIcon";
 if(t===0)el.innerHTML=handSvg;
 else if(t===1)el.append(cellSpan("items",id,size));
 else if(t in toolSheetIndex)el.append(cellSpan("tools",toolSheetIndex[t],size));
 else if(t===13)el.append(cellSpan("pipes",5,Math.round(size*1.35)));
 else if(t===14)el.append(cellSpan("sprinkler",0,size*2));
 else el.textContent={6:"➕",12:"🧱",15:"🧪",16:"🚜",17:"🌾"}[t]||(bindings.get(t)||"").split(" ")[0]||"•";
 return el;
}
// 9.1 bottom row: menu, nine shortcuts, bag. Small screens show the shortcuts five at a time.
const smallBar=matchMedia("(max-width:850px)");
let barPage=0,barHeld="";
smallBar.addEventListener("change",()=>{barHeld="";buildBar()});
function buildBar(){
 const bar=$("bar");bar.replaceChildren();
 const held=t=>t===1?tool===1:t>=20?tool===1&&seed===t-20:t>=0&&t===tool;
 const small=smallBar.matches;
 if(barHeld!==tool+":"+seed){
   barHeld=tool+":"+seed;
   const at=s.shortcuts.findIndex(held);
   if(at>=0)barPage=at<5?0:1;
 }
 const menu=control("เมนู",()=>hudMenu());menu.className="jade hudMenu";
 menu.prepend(document.createElement("i"));menu.setAttribute("aria-label","เมนู");
 const dock=document.createElement("nav");dock.className="jade dock";dock.setAttribute("aria-label","ปุ่มลัด");
 s.shortcuts.forEach((t,index)=>{
   if(small&&(index<5?0:1)!==barPage)return;
   const plant=t===1||t>=20,id=t>=20?t-20:seed;
   const name=plant?"เมล็ด"+crops[id][0]+" ×"+bag.seeds[id]:bindings.get(t);
   // The slot already in hand uses the tool on the tile in front, like the E key.
   const b=control("",()=>held(t)&&tool?useHand():runSlot(t));
   b.className="slotBtn";b.title=name;b.setAttribute("aria-label",(index+1)+" "+name);
   b.classList.toggle("active",held(t));
   const key=document.createElement("em");key.textContent=index+1;
   b.append(key,toolIcon(plant?1:t,id));
   if(plant){const n=document.createElement("sup");n.textContent="×"+bag.seeds[id];b.append(n)}
   b.oncontextmenu=e=>{e.preventDefault();settings(index)};
   dock.append(b);
 });
 if(small){
   const more=control(barPage?"‹":"›",()=>{barPage=1-barPage;buildBar()});
   more.className="slotBtn more";more.setAttribute("aria-label",barPage?"ปุ่มลัด 1–5":"ปุ่มลัด 6–9");dock.append(more);
 }
 const pack=control("กระเป๋า",()=>equipment(3));pack.className="gold hudBag";
 pack.prepend(cellSpan("bags",0,44));
 bar.append(menu,dock,pack);
}
function settings(start=0){
 keys={};queue=[];
 panel.innerHTML='<strong>ตั้งปุ่มลัด 1–9</strong><p>เดินด้วย WASD หรือปุ่มลูกศร • Shift วิ่ง • I กระเป๋า • E หรือ Space ใช้ของ</p>';
 const rows=document.createElement("div");rows.className="bindings";
 const selects=s.shortcuts.map((t,i)=>{
    const label=document.createElement("label"),sel=document.createElement("select");
    label.append(String(i+1),sel);rows.append(label);
    for(const [n,name] of bindings)sel.add(new Option(name,n));
    sel.value=t;return sel;
 });
 panel.append(rows);
 choice("บันทึกปุ่ม",()=>{s.shortcuts=selects.map(el=>Number(el.value));panel.close();buildBar();save();say("บันทึกปุ่มลัดแล้ว")});
 choice("ค่าเริ่มต้น",()=>selects.forEach((el,i)=>el.value=defaults[i]));
 choice("ยกเลิก",()=>panel.close());
 panel.showModal();selects[start].focus();
}
function control(label,fn,id){
 const el=document.createElement("button");el.textContent=label;el.onclick=fn;if(id)el.id=id;return el;
}
const header=document.querySelector("header"), extras=document.createElement("div");
extras.className="farmExtras";
const seniorToggle=control("",()=>{
 s.pauseSenior=!s.pauseSenior;
 updateSeniorLabel();save();say(seniorToggle.textContent);
});
function updateSeniorLabel(){
 seniorToggle.textContent=s.pauseSenior?"🐾 หยุดวัยสัตว์เมื่อโตเต็มวัย":"🐾 สัตว์แก่ตามวัย";
}
updateSeniorLabel();
const placeBtn=control("📦 วางของที่ซื้อ",()=>placeMenu());
extras.append(seniorToggle,placeBtn,control("📅 ฤดูและตลาด",farmCalendar),control("🌱 โรงเรือน",()=>glassMenu()),...header.querySelectorAll("button"),...$("speed").querySelectorAll("button"),
 control("เลือกอาคาร",buildingList),control("🚲 จักรยานของปู่",bike),control("🧺 ตะกร้าจักรยาน",()=>basketMenu()),control("🏡 กลับลาน",yardHome),control("⚙ ตั้งปุ่ม",()=>settings()));
extras.addEventListener("click",e=>{if(e.target.closest("button"))panel.close()},true);
function farmMenu(){
 jarPlacement=false;
 keys={};queue=[];panel.replaceChildren();
 const h=document.createElement("strong");h.textContent="เมนูฟาร์ม";panel.append(h);
 const [fx,fy]=frontTile();
 placeBtn.hidden=!(s.kits?.jar>0||s.kits?.sapling?.some(n=>n>0)||s.tiles[K(fx,fy)]?.kind==="orchard");
 choice("ปิด ×",()=>panel.close());panel.append(extras);panel.showModal();
}
// --- 9.1 top row: the farmer on the left, clock and money on the right ---
function hudBox(tag,cls,html){const el=document.createElement(tag);el.className=cls;el.innerHTML=html;return el}
const hudProfile=hudBox("button","jade hudProfile",'<span class="hudFace"><canvas width="300" height="320"></canvas></span><span class="hudStat"><strong></strong><span class="hudLine">พลังงาน <span class="hudEnergy"></span></span><span class="track"><i></i></span><span class="hudLine">ความอิ่ม <span class="hudFull"></span></span><span class="track full"><i></i></span></span>');
hudProfile.title="สถานะฟาร์ม";hudProfile.onclick=()=>statusMenu();
// Things that need attention sit under the farmer and hide themselves when there is nothing to show.
const hudChips=hudBox("div","hudChips","");
$("stats").className="jade hudClock";
$("stats").innerHTML='<span class="sky"></span><span><span class="hudDate"></span><strong class="hudTime"></strong></span>';
const hudMoney=hudBox("div","jade hudMoney",'<span class="coin">฿</span><span></span>');
const hudLeft=hudBox("div","hudLeft",""),hudRight=hudBox("div","hudRight","");
hudRight.append($("stats"),hudMoney);hudLeft.append(hudProfile,hudChips);
hudChips.append($("petMap"),control("ปล่อย",()=>{if(heldPet())visitPet(heldPet(),"free")},"putDown"));
header.replaceChildren(hudLeft,hudRight);
$("petMap").hidden=$("putDown").hidden=true;
$("mapBtn").remove();
const hudEls={name:hudProfile.querySelector("strong"),energy:hudProfile.querySelector(".hudEnergy"),full:hudProfile.querySelector(".hudFull"),
 bars:hudProfile.querySelectorAll(".track i"),face:hudProfile.querySelector("canvas"),
 sky:$("stats").querySelector(".sky"),date:$("stats").querySelector(".hudDate"),time:$("stats").querySelector(".hudTime"),money:hudMoney.lastChild};
// Runs every frame, so the page is only touched when a value changes.
const hudSeen={};
function hudSet(key,value,apply){if(hudSeen[key]!==value){hudSeen[key]=value;apply(value)}}
function drawHud(){
 const text=k=>v=>hudEls[k].textContent=v;
 const top=typeof maxEnergy==="function"?maxEnergy():100,m=Math.floor(s.t)+360,h=m/60;
 hudSet("name",s.brand||"บ้านนา",text("name"));
 hudSet("energy",s.energy+" / "+top,v=>{hudEls.energy.textContent=v;hudEls.bars[0].style.width=Math.min(100,100*s.energy/top)+"%"});
 const full=Math.round(s.full??100);
 hudSet("full",full+" / 100",v=>{hudEls.full.textContent=v;hudEls.bars[1].style.width=full+"%"});
 hudSet("sky",rain()?"rain":h<10?"dawn":h<16?"day":h<19?"dusk":"night",v=>hudEls.sky.className="sky "+v);
 hudSet("date",typeof shortDateText==="function"?shortDateText():calendarText(true),text("date"));
 hudSet("time",String(Math.floor(h)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")+" น.",text("time"));
 hudSet("money",s.money.toLocaleString("en-US"),text("money"));
 hudSet("ride",ride?1:digging?2:0,v=>{$("petMap").hidden=!v;if(v)$("petMap").textContent=v===1?"🚲 ลงรถ":"ยกเลิกขุด"});
 hudSet("face",[Object.values(s.wear||{}).join(),s.outfit,s.shirtOff,sheet.width>0,!!gardenerReady(),studioArt.ready()].join(),()=>farmerArt(hudEls.face,{tool:0}));
}
// The bottom-left menu: every place that is not in the bag or on the map.
function hudMenu(){
 keys={};queue=[];jarPlacement=false;panel.replaceChildren();
 const view=hudBox("div","jadeView",'<div class="jadeHead"><strong>เมนู</strong></div>');
 view.firstChild.append(closeButton());
 const grid=hudBox("div","hudOptions","");
 for(const [icon,label,fn] of [
   ["🏘","แผนที่หมู่บ้าน",()=>villageMap()],["💞","เพื่อนบ้าน",()=>friendsBook()],["📒","สมุดเป้าหมาย",()=>notebook(0)],["📖","สมุดบันทึก",()=>storyBook()],
   ["🗺","อาคาร",()=>buildingList()],["🐾","เพื่อนในฟาร์ม",()=>petsPage()],["🌿","งานในสวน",()=>gardenMenu()],
   ["📈","ทักษะเครื่องมือ",()=>skillsMenu()],["🎓","อาชีพ",()=>tradesMenu()],["📊","สถานะฟาร์ม",()=>statusMenu()],
   ["📅","ปฏิทิน",()=>calendarMenu()],["🚲",ride?"ลงจักรยาน":"จักรยาน",()=>{panel.close();bike()}],
   ["⌨","ตั้งปุ่มลัด",()=>settings()],["⚙","ตั้งค่า",()=>farmMenu()],
 ]){
   if(town&&["อาคาร","เพื่อนในฟาร์ม","งานในสวน","จักรยาน","ตั้งปุ่มลัด"].includes(label))continue;
   const b=control(label,()=>{panel.close();fn()});b.className="gold";
   const i=document.createElement("span");i.textContent=icon;b.prepend(i);grid.append(b);
 }
 view.append(grid);panel.append(view);panel.showModal();
}
function closeButton(){const b=control("×",()=>panel.close());b.className="jadeClose";b.setAttribute("aria-label","ปิด");return b}
buildBar();
