// Water never runs out, but each jar serves a few cups a day so energy stays a daily budget.
// A purchase is charged only after valid placement.
let jarPlacement=false, sip=null;
const jarPrice=500, homeJar=[48,300], jarCups=2;
function jarRecord(inside,x,y){return inside?(s.homeJarCups??={}):s.tiles[K(x,y)]}
function cupsLeft(rec){return rec?.cupDay===s.day?Math.max(0,jarCups-(rec.cups||0)):jarCups}
function jarMenu(){
  jarPlacement=false;
  panel.replaceChildren();
  const title=document.createElement("strong");
  title.textContent="ตุ่มน้ำลายรวงข้าว • ฿500 • ⚡+15 ต่อขัน • ดื่มได้ "+jarCups+" ขันต่อตุ่มต่อวัน";
  panel.append(title);
  const owned=s.kits?.jar||0;
  const note=document.createElement("p");note.textContent="ซื้อตุ่มได้ที่คอมในบ้าน (ช่างภูผา) • ตุ่มที่ซื้อไว้ "+owned+" ใบ";panel.append(note);
  choice("วางตุ่มในสวน",()=>{
    panel.close();
    if(!(s.kits?.jar>0))return say("ยังไม่มีตุ่ม • ซื้อที่คอมในบ้าน");
    jarPlacement=true;
    say("แตะช่องว่างเพื่อวางตุ่ม • เปิดเมนูเพื่อยกเลิก");
  }).disabled=!owned;
  choice("ปิด",()=>panel.close());
  panel.showModal();
}
function purchaseJar(pos){
  panel.close();
  jarPlacement=false;
  if(!(s.kits?.jar>0))return say("ยังไม่มีตุ่ม • ซื้อที่คอมในบ้าน");
  if(pos){
    const [x,y]=pos,k=K(x,y);
    if(!walkable(x,y)||fixed(x,y)||s.tiles[k]||weed(x,y)||k==="8,8"||
       (s.x===x&&s.y===y)||outsidePets().some(p=>p.yard.x===x&&p.yard.y===y))
      return say("วางไม่ได้ • เลือกช่องว่างใหม่");
    s.tiles[k]={kind:"jar"};
  }else{
    if(s.homeJar)return;
    s.homeJar=true;
  }
  if(pos)s.kits.jar--;
  save();say("วางตุ่มแล้ว • เดินไปใกล้แล้วแตะเพื่อดื่มน้ำ");
}
function jarMessage(msg){
  if(room===5)$("info").textContent=msg;else say(msg);
}
function drinkWater(x,y){
  if(sip)return;
  const inside=room===5;
  if(ride||heldPet()||action||tethered().length)return jarMessage("ลงจากรถหรือทำกิจกรรมให้เสร็จก่อนดื่มน้ำ");
  if(inside?Math.hypot(rx-x,ry-y)>155:Math.max(Math.abs(s.x-x),Math.abs(s.y-y))>1)
    return jarMessage("เดินมาใกล้ตุ่มแล้วแตะอีกครั้ง");
  const cap=maxEnergy();
  if(s.energy>=cap)return jarMessage("พลังงานเต็มแล้ว ⚡"+s.energy);
  const rec=jarRecord(inside,x,y);
  if(!rec)return;
  if(!cupsLeft(rec))return jarMessage("ตุ่มนี้ดื่มครบ "+jarCups+" ขันแล้ววันนี้ • พรุ่งนี้น้ำเย็นอีกครั้ง");
  if(walking>performance.now())return jarMessage("รอให้หยุดเดินก่อน");
  queue=[];keys={};walking=0;stroking=visiting=null;
  const dx=inside?floorPoint(x-rx,y-ry)[0]:x-s.x-y+s.y;
  facing=dx<0?-1:1;dir=1;
  const dy=inside?floorPoint(x-rx,y-ry)[1]/roomFarmerScale:(x-s.x+y-s.y)*12;
  const unitScale=276/(s.outfit?74:77)/farmerGrow;
  sip={x,y,inside,start:performance.now(),cap,room,unitScale,dx:inside?dx/roomFarmerScale:dx*24,dy};
  sip.length=2500;
  tone(680,.12,"sine",sip.length*.00051);tone(540,.15,"sine",sip.length*.00062);
}
function updateDrink(t){
  if(!sip)return;
  if(room!==sip.room){sip=null;return}
  if(t-sip.start>=sip.length){
    const gain=Math.max(0,Math.min(15,sip.cap-s.energy));
    const rec=jarRecord(sip.inside,sip.x,sip.y);
    if(rec){rec.cups=rec.cupDay===s.day?(rec.cups||0)+1:1;rec.cupDay=s.day}
    sip=null;s.energy+=gain;save();tone(940,.14);
    jarMessage("สดชื่น! ⚡+"+gain+" • พลังงาน "+s.energy+" • ตุ่มนี้เหลือ "+cupsLeft(rec)+" ขันวันนี้");
  }
}
function sipTime(){return sip?Math.max(0,Math.min(1,(performance.now()-sip.start)/sip.length)):0}
function jarTap(e){
  const px=e.clientX*W/innerWidth,py=e.clientY*H/innerHeight;
  const [a,b]=target(e);
  for(let d=0;d<=4;d++)for(let x=a;x<=a+2;x++){
    const y=b+d-(x-a);
    if(s.tiles[K(x,y)]?.kind!=="jar")continue;
    const u=W/2+(x-y-camX+camY)*24,v=H/2+(x+y-camX-camY)*12;
    if(Math.abs(px-u)<21&&py>v-45&&py<v+7){drinkWater(x,y);return true}
  }
  return false;
}
function silverBowl(ctx){
  const grad=ctx.createLinearGradient(-6,0,6,0);
  ["#627189","#fff","#9db0bc","#f9ffff","#6a7080"].forEach((c,i)=>grad.addColorStop(i/4,c));
  ctx.fillStyle=grad;ctx.strokeStyle="#51473a";ctx.lineWidth=.55;
  ctx.beginPath();ctx.moveTo(-6,0);ctx.bezierCurveTo(-5,9,5,9,6,0);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,6,2,0,0,7);ctx.fillStyle="#6acde9";ctx.fill();ctx.strokeStyle="#fff";ctx.stroke();
}
let restingJar;
function drawJar(x,y){
  const t=sip?.x===x&&sip.y===y?sipTime():0;
  if(studioArt.jar(t))return;
  if(t){paintJar(g,t);return}
  if(!restingJar){
    restingJar=document.createElement('canvas');
    restingJar.width=224;restingJar.height=240;
    const ctx=restingJar.getContext('2d');
    ctx.scale(4,4);ctx.translate(26,50);paintJar(ctx,0);
  }
  g.drawImage(restingJar,-26,-50,56,60);
}
function paintJar(g,t){
  g.save();
  const path=(d,c,w=0)=>{
    const p=new Path2D(d);
    if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
    else{g.fillStyle=c;g.fill(p)}
  };
  function oval(x,y,a,b,c,r=0){
    g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);g.fillStyle=c;g.fill();
  }
  function gradient(grad,colors){
    colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad;
  }
  oval(1,1,23,6,'#31190958');
  // Raised teak stand, pegs and hanging rope
  for(const x of [-16,-3,12]){
    g.fillStyle='#462110';g.fillRect(x,-5,4,9);
    g.fillStyle='#9c5126';g.fillRect(x,-4,2,7);
  }
  path('M-20 -7L3 -12L19 -8V-3L-1 2L-20 -3Z','#542612');
  path('M-20 -7L-1 -3V1L-20 -4Z','#98502a');
  path('M-20 -7L1 -13L19 -8L-1 -2Z','#c77a3b');
  path('M-20 -7L-1 -2L19 -8','#ffbd76',.7);
  oval(0,-7,13,3,'#4b1e10');
  path('M14 -6V-39H18V-7Z','#5d2c17');
  path('M15 -7V-39H26','#c17a3e',1.4);
  path('M15 -38L26 -38','#643215',2.5);
  oval(26,-38,1,1.3,'#e6974e');
  if(t<.1||t>.92){
    path('M19 -27L22 -39L26 -27','#714020',1.25);
    path('M19 -27L22 -39L26 -27','#ffdf95',.65);
    g.save();g.translate(22,-27);g.scale(.8,.8);silverBowl(g);g.restore();
  }
  // Fired clay, narrow foot and rounded shoulder
  const pot='M-10 -35C-21 -31 -15 -15 -10 -8Q0 -4 10 -8C16 -17 20 -31 10 -35Z';
  path(pot,'#5a2212',1.25);
  path(pot,gradient(g.createRadialGradient(-7,-29,0,-2,-24,20),
    ['#ffab79','#df7149','#b64b2f','#85341e','#522217']));
  g.save();g.clip(new Path2D(pot));
  for(let i=0;i<360;i++){
    const a=i*2.4,r=Math.sqrt(i)*.96;
    oval(Math.cos(a)*r,-22+Math.sin(a)*r,.28,.18,i%2?'#ffeab14d':'#4c151355');
  }
  path('M-14 -12Q0 -7 14 -12L11 -6H-11Z','#65281177');
  path('M-12 -12Q0 -8 12 -12','#ee935b',.5);
  oval(-9,-29,2,1,'#fff3bf80',-.7);
  g.restore();
  // Embossed rice stalks
  for(let j=0;j<3;j++){
    const y=-30+j*5;
    path('M-6 -11Q-5 '+y+' 10 '+y,'#6a2416',1.3);
    path('M-6 -11Q-5 '+y+' 10 '+y,'#ffbf60',.65);
    for(let i=0;i<6;i++){
      const u=.56+i*.08,x=-6+2*u+14*u*u,v=y+(-11-y)*(1-u)**2;
      for(const z of [-1,1]){
        oval(x,v+z+.35,1.2,.58,'#843114',z*.53-.3);
        oval(x,v+z,1.06,.45,'#ffe18a',z*.53-.3);
      }
    }
  }
  path('M-6 -11Q-13 -18 -12 -24Q-9 -21 -6 -11','#e39648');
  oval(0,-34,12,4,'#642515');oval(0,-35,10,3,'#54b8c3');
  const open=Math.min(1,t*9,(1-t)*9);
  g.translate(-13*open,-36-6*open);
  oval(0,1,13,4,'#623012');oval(0,0,13,4,'#d18b34');
  oval(0,-1,12,4,'#f8c767');
  for(let i=-11;i<=11;i++){
    const h=Math.sqrt(1-i*i/144);
    path('M'+i+' '+(3.2*h)+'L'+i*.71+' '+(-4*h),'#985021',.46);
    oval(i,2.8*h,.36,.85,i%2?'#ffe395':'#85421c');
  }
  for(let j=0;j<3;j++)path('M-11 '+(-2+j)+'Q0 '+j*2+' 11 '+(-2+j),'#995420',.43);
  path('M-3 -3Q0 -10 3 -3','#6c3718',2.4);
  path('M-3 -3Q0 -10 3 -3','#ffce6c',1.45);
  g.restore();
}
function drinkEase(t,a,b){
 const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)
}
function drinkPose(ctx,outfit,limb,orange=outfit){
 const t=sipTime(),k=sip.unitScale,dy=sip.dy;
 const grip=(28-12.5)*k;
 const height=274-(outfit?0:22)+(0-23)*k;
 const tip=drinkEase(t,.51,.57)-drinkEase(t,.65,.71);
 const radius=6*2.8, mouthX=(outfit?21:36)+radius,mouthY=outfit?120:128;
 const scoop=[20*k,274-(outfit?0:22)+(0-31)*k];
 const keys=[[0,52,196],[.12,grip,height],[.23,scoop[0],scoop[1]],[.30,scoop[0],scoop[1]+6],[.41,55,166],[.51,mouthX,mouthY],[.71,mouthX,mouthY],[.78,55,166],[.90,grip,height],[1,52,196]];
 const j=Math.max(1,keys.findIndex(v=>v[0]>=t)),a=keys[j-1],b=keys[j],w=drinkEase(t,a[0],b[0]);
 const x=a[1]+(b[1]-a[1])*w,y=a[2]+(b[2]-a[2])*w;
 const reach=drinkEase(t,0,.12)-drinkEase(t,.90,1);
 const meet=drinkEase(t,.37,.50)-drinkEase(t,.71,.81);
 const tilt=-.82*tip,cos=Math.cos(tilt),sin=Math.sin(tilt);
 // Pivot at the near rim. Both hands follow the rotated bowl.
 const bowlX=x-radius+radius*cos,bowlY=y+radius*sin;
 function arm(s){
   const joint=outfit?154:158,shoulder=s*16+(s===1?6:25*meet);
   const f=s===1?reach:meet;
   let u=shoulder+s*10*(1-f)+(bowlX+s*7*cos-8*sin-shoulder)*f,v=joint+42+(bowlY+s*7*sin+8*cos-joint-42)*f;
   const angle=Math.atan2(v-joint,u-shoulder),dist=Math.hypot(u-shoulder,v-joint);
   if(dist>59){u=shoulder+59*Math.cos(angle);v=joint+59*Math.sin(angle)}
   const bend=f*Math.sqrt(Math.max(0,29*29-Math.min(29,dist/2)**2))*.79;
   const ex=(u+shoulder)/2-bend*Math.sin(angle),ey=(v+joint)/2+bend*Math.cos(angle);
   shapedArm(ctx,shoulder,joint,ex,ey,u,v,orange);
   return [u,v]
 }
 arm(1);
 if(t>=.12&&t<.9){
   ctx.save();ctx.translate(x-radius,y);ctx.rotate(tilt);ctx.translate(radius,0);ctx.scale(2.8,2.8);silverBowl(ctx);ctx.restore();
 
 }
 arm(-1);
 if(t>.68&&t<.89){ctx.save();ctx.globalAlpha=Math.sin(Math.PI*(t-.68)/.21);ctx.fillStyle="#baffff";ctx.font="bold 29px sans-serif";ctx.fillText("✦",80,104-140*(t-.68));ctx.restore()}
}
function shapedArm(g,x,y,ex,ey,u,v,orange=false,grip=false){
 function section(x,y,a,b,sleeve){
  const h=Math.hypot(b-y,a-x);g.save();g.translate(x,y);g.rotate(Math.atan2(y-b,a-x)*-1-Math.PI/2);
  let grad=g.createLinearGradient(-12,0,12,0);
  (sleeve?(orange?['#883118','#de7034','#a43617']:['#211936','#514885','#29244f']).map(c=>wearTone('shirt',c,orange)):['#cc7041','#ffce87','#f09956']).forEach((c,i)=>grad.addColorStop(i/2,c));
  g.fillStyle=grad;g.strokeStyle=sleeve?'#321c26':'#873d23';g.lineWidth=1.6;
  let path=sleeve?'M-12 1 Q-9 -13 0 -9 Q11 -9 12 1 L11 '+h+' Q0 '+(h+4)+' -11 '+h+'Z':'M-8 -4 Q0 -10 8 -4 L6 '+(h-7)+' Q11 '+(h-4)+' 9 '+(h+3)+' L6 '+(h+7)+' Q0 '+(h+10)+' -6 '+(h+7)+' L-9 '+(h+3)+' L-6 '+(h-6)+'Z';
  let p=new Path2D(path);g.fill(p);g.stroke(p);
  if(sleeve){g.fillStyle=wearTone('shirt',orange?'#ef9850':'#7975a0',orange);g.fillRect(-11,h-4,22,3)}
  else {g.strokeStyle='#b25e38';g.lineWidth=1;for(let j of [-3,1,5]){g.beginPath();g.moveTo(j,h+6);g.lineTo(j+1,h+2);g.stroke()}}
  g.restore()
 }
 section(ex,ey,u,v,false);section(x,y,ex,ey,true);
 if(grip){g.save();g.translate(u,v);g.fillStyle='#ffc27f';g.strokeStyle='#984726';g.lineWidth=1.3;let p=new Path2D('M-6 4Q-10 1 -6 -4L-2 -8Q2 -9 1 -5L6 -5Q10 -4 8 0L6 5Q0 8 -6 4Z');g.fill(p);g.stroke(p);g.stroke(new Path2D('M3 -2L8 -2M3 1L7 1'));g.restore()}
}
// Placing what was bought at the computer: jars and tree saplings. Shown in the farm menu
// only when there is something to place or the farmer faces a planted tree.
function placeMenu(){
  const [x,y]=frontTile();
  if(s.tiles[K(x,y)]?.kind==="orchard")return orchardMenu();
  farmDialog("📦 วางของที่ซื้อ","ซื้อของได้ที่คอมในบ้าน • หันหน้าไปทางช่องว่างก่อนวาง");
  if(s.kits?.jar>0)choice("🏺 วางตุ่มน้ำ • มี "+s.kits.jar,()=>{panel.close();jarPlacement=true;say("แตะช่องว่างเพื่อวางตุ่ม • เปิดเมนูเพื่อยกเลิก")});
  if(s.kits?.sapling?.some(n=>n>0))choice("🌳 ปลูกกล้าไม้",()=>orchardMenu());
}
