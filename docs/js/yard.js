let visiting=null;
function heldPet(){return s.pets.find(p=>p?.yard?.mode==="held")}
function canLift(i){return petKind(i)===0||petKind(i)===4||(petKind(i)===3 && age(s.pets[i],petKind(i))===0)}
// Tapping an animal in the yard opens its page.
function petMenu(p){if(p?.yard){visiting=null;petsPage(p)}}
function visitPet(p,id){
 if(!p.yard)return;
 queue=[];stroking=null;smiles.delete(p);
 if(id==="free"){
   if(p===heldPet()&&!releasePet(s.pets.indexOf(p)))return say("ไปที่โล่งก่อนวางลง");
   p.yard.mode="play";save();return say(p.name+" กลับไปเดินเล่นแล้ว");
 }
 equip(0);
 visiting={pet:p,id};
 const q=p.yard;
 if(Math.hypot(q.x-s.x,q.y-s.y)>1.5){
    travel(q.x,q.y);
    if(!queue.length){visiting=null;return}
    queue.pop();
 }
 finishVisit();
}
function finishVisit(){
 const held=heldPet();
 $("putDown").hidden=!held||!!ride;
 if(!visiting || queue.length || performance.now()<walking)return;
 const {pet:p,id}=visiting;visiting=null;
 if(!p.yard||room>=0||Math.hypot(p.yard.x-s.x,p.yard.y-s.y)>2)return;
 if(id==="pat"){patYard(p);dir=2;return}
 if(id==="lift" && canLift(s.pets.indexOf(p)) && !held){
   for(const other of s.pets)if(other?.yard?.mode==="follow")other.yard.mode="play";
   liftPet(p);p.yard.mode="held";p.yard.x=s.x;p.yard.y=s.y;say("อุ้ม "+p.name+" แล้ว");
 }else if(id==="lead"){
   p.yard.mode="follow";say(p.name+" จะเดินตามคุณ");
 }
 save();
 speakPet(p,id==="lift"?"มาให้อุ้มหน่อยนะ "+p.name:"ไปเดินเล่นกันเถอะ "+p.name,id==="lift");
}
