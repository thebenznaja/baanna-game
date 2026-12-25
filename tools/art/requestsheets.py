"""Numbered sheets of the stand-in pictures, for the designer to redraw.
python tools/art/requestsheets.py (needs Pillow and node). Writes art/requests/redraw/*.webp and list.md."""
import json, os, subprocess
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, "../.."); A = os.path.join(root, "docs/assets"); O = os.path.join(root, "art/requests/redraw")
js = "const fs=require('fs'),r=f=>fs.readFileSync(process.argv[1]+'/docs/js/'+f,'utf8');console.log(JSON.stringify(new Function(r('propatlas.js')+';'+r('caveatlas.js')+';return propAtlas')()))"
atlas = json.loads(subprocess.check_output(["node", "-e", js, root]))
T = lambda s: dict(q.split("=") for q in s.replace("\n", "").split("|"))
buildings = T("guesthouse=บ้านพัก|seedbank=ธนาคารเมล็ด|lighthouse=ประภาคาร|nurseboat=เรือพยาบาล|playstage=เวทีละคร|bakery=ร้านขนมบัว|bank=ธนาคาร|barn=โรงนา|clinic=คลินิก|coop=สหกรณ์|library=ห้องสมุด|workshop=โรงช่าง|temple=โบสถ์วัด|chedi=เจดีย์|belltower=หอระฆัง|school=ศาลาเรียน|pavilion=ศาลา|hut=กระท่อมริมทะเล|windmill=กังหันลม|arch=ซุ้มประตูหมู่บ้าน|watgate=ประตูวัด|weir=ฝายน้ำ|worksite=กองวัสดุก่อสร้าง|cave=ปากถ้ำ|raft=แพโคมไฟ|stall_blue=แผงตลาดสีฟ้า|stall_gold=แผงตลาดสีเหลือง|stall_plum=แผงตลาดสีม่วง|stall_red=แผงตลาดสีแดง|peddler=รถพ่อค้าเร่|boat=เรือ")
props = T("banyan=ต้นไทร|blossom=ต้นดอกชมพู|golden=ต้นราชพฤกษ์|shade=ต้นไม้ร่ม|palm2=ต้นมะพร้าว|bush=พุ่มไม้|fallen=ต้นไม้ล้ม|bed_plum=แปลงดอกม่วง|bed_rose=แปลงดอกชมพู|bed_sun=แปลงทานตะวัน|bench=ม้านั่ง|board=กระดานข่าว|lamp=เสาไฟ|well=บ่อน้ำ|fence_x=รั้วแนวขวา|fence_y=รั้วแนวซ้าย|crates=ลังผัก|hay=กองฟาง|logs=กองไม้|parasol=ร่มชายหาด|handcart=รถเข็น|kite=ว่าว|turtle=เต่า|shell=เปลือกหอย|mango1=มะม่วงหล่น|book1=หนังสือ|paper=กระดาษ|medbag=กระเป๋ายา|medbell=ระฆังเก่า|flowbasket=ตะกร้าดอกไม้|guitar=กีตาร์|pot1=กระถางต้นกล้า|tinbox=กล่องสังกะสี")
home = T("bed_teal=เตียงผ้าเขียว|bed_rose=เตียงผ้าชมพู|bed_gold=เตียงผ้าเหลือง|bed_plum=เตียงผ้าม่วง|wardrobe=ตู้เสื้อผ้า|meal=สำรับบนเสื่อ|cook=ครัวเล็ก|diary=โต๊ะกับสมุด|chestbox=หีบเก่า|photos=ตู้กับรูปถ่าย|p_radio=วิทยุ (ผู้ใหญ่บ้าน)|p_seeds=ตู้เมล็ดพันธุ์ (ป้าแดง)|p_scale=โต๊ะลูกคิด (เฮียชัย)|p_pets=มุมถุงทอง (น้าเปี๊ยก)|p_herbs=ราวสมุนไพร (ยายมา)|p_jam=ชั้นแยม (ครูแอน)|p_grind=หินลับมีด (ช่างภูผา)|p_guitar=มุมกีตาร์ (พี่ต้น)|p_pantry=ตู้สูตรขนม (บัว)|p_nurse=โต๊ะยา (น้ำฝน)|p_orange=ลังส้ม (เหมย)|p_chair=เก้าอี้อ่านหนังสือ (พิมพ์ชนก)|p_rods=เบ็ดกับแผนที่ (สายธาร)|p_milk=ถังนม (ลิน)|p_flowers=ดอกไม้แห้ง (มะลิ)|buddha=พระประธาน|offer=โต๊ะบูชา|siamsi=เซียมซี|gong=ฆ้อง|cushion=อาสนะ|pillar=เสาวิหาร|haypile=กองหญ้า|trough=รางหญ้า|milking=ม้านั่งรีดนม|cans=ถังนมโลหะ|stall=ราวกั้นคอก")
rooms = T("bankdesk=เคาน์เตอร์ธนาคาร|bed1=เตียงคนไข้ 1|bed2=เตียงคนไข้ 2|bench=ม้านั่ง|board_jobs=กระดานงาน|board_rain=กระดานพยากรณ์ฝน|books_back=ชั้นหนังสือผนังหลัง|books_left=ชั้นหนังสือผนังซ้าย|boxes=กล่องสินค้า|cloth=ผ้าทอ|desk_doctor=โต๊ะหมอ|files=ตู้แฟ้ม|globe=ลูกโลก|goods=ชั้นสินค้า|herbs=สมุนไพร|jars=โหลขนม|leaves=ใบตอง|mechbench=โต๊ะช่างยนต์|medicine=ตู้ยา|money_plant=ต้นไม้กระถาง|planks=กองแผ่นไม้|reading=โต๊ะอ่านหนังสือ|register=เคาน์เตอร์คิดเงิน|safe=ตู้เซฟ|stove=เตาทำขนม|sweets=ตู้ขนม|tea=โต๊ะน้ำชา|toolrack=แผงเครื่องมือ|toycar=รถของเล่น|workbench=โต๊ะช่างไม้")
fest = T("alms=โต๊ะใส่บาตร|arch=ซุ้มงานแต่ง|balloons=ลูกโป่งปาเป้า|candle=เทียนพรรษา|chedi=เจดีย์ทราย|feast=โต๊ะอาหาร|float_=ขบวนแห่|krathongs=กระทง|lantern0=โคมแดง|lantern1=โคมเหลือง|lantern2=โคมลอย|nets=ช้อนปลา|rockets=บั้งไฟ|trays=ถาดเสี่ยงทาย|waterjar=โอ่งน้ำสงกรานต์")
cave = {k: k for k in atlas["cave_props"]}
cave.update({k: v for k, v in T("bat0=ค้างคาว 1|bat1=ค้างคาว 2|bits=เศษหิน|chest=หีบปิด|chest1=หีบเปิด|crag0=หิน 1|crag1=หิน 2|crys0=คริสตัล 1|crys1=คริสตัล 2|crys2=คริสตัล 3|pots=หม้อโบราณ|spike=หินย้อยที่หล่น|spire=หินงอก|lantern=ตะเกียง|shroom=เห็ดเรืองแสง|spring=แอ่งน้ำ|ladder=บันไดขึ้น|hole=ช่องลง|ore=หินมีแร่|stala=หินย้อย|wall0=ผนัง 1|wall1=ผนัง 2|wall2=ผนัง 3|rim0=ขอบหน้า 1|rim1=ขอบหน้า 2").items() if k in cave})
farm = T("farm_granary=ยุ้งฉาง|farm_kitchen=ครัวแปรรูป|farm_well=บ่อบาดาลโซลาร์|farm_front=ร้านหน้าฟาร์ม (มีของ)|farm_front0=ร้านหน้าฟาร์ม (ว่าง)|farm_tractor=รถไถ|farm_truck=รถกระบะ|farm_etaen=รถอีแต๋น|farm_field0=นาข้าว (น้ำ)|farm_field1=นาข้าว (แห้ง)|farm_rice=ต้นข้าว 5 ระยะ|farm_build22=นั่งร้านเล็ก|farm_build32=นั่งร้านกลาง|farm_build33=นั่งร้านใหญ่")
shells = T("room_bakery=ร้านขนม|room_library=ห้องสมุด|room_workshop=โรงช่าง|room_clinic=คลินิก|room_coop=สหกรณ์|room_bank=ธนาคาร|room_h_head=บ้านผู้ใหญ่บ้าน|room_h_daeng=บ้านป้าแดง|room_h_chai=บ้านเฮียชัย|room_h_piak=บ้านน้าเปี๊ยก|room_h_ma=บ้านยายมา|room_h_ann=บ้านครูแอน|room_h_pha=บ้านช่างภูผา|room_h_ton=บ้านพี่ต้น|room_h_bua=บ้านบัว|room_h_fon=บ้านน้ำฝน|room_h_mei=บ้านเหมย|room_h_pim=บ้านพิมพ์ชนก|room_h_sai=บ้านสายธาร|room_h_lin=บ้านลิน|room_h_mali=เรือนกระจกมะลิ|room_vihara=วิหาร|room_barnroom=ในโรงนา")
names = lambda f: [q.split('name: "')[1].split('"')[0] for line in open(os.path.join(root, "docs/js/finds.js"), encoding="utf8").read().split("const " + f)[1].split("\n];")[0].split("\n") for q in [line[i:] for i in range(len(line)) if line.startswith('name: "', i)]]
extra = "ปุ๋ย ปุ๋ย1 ปุ๋ย2 ปุ๋ย3 ปุ๋ย4 ยาหวัด ยาท้องอืด ยาเห็บหมัด วิตามิน ลูกปลา อาหารปลา ปลานิล ข้าวกล่อง กล้วยปิ้ง ข้าวต้มปลา แกงเลียง สำรับชาวนา ช่างยนต์ พ่อครัว ช่างไม้ หมอสัตว์ แหวน หนังสือ จาน ลูกปัด แผนที่ เมล็ด สมุด กุญแจ ปิ๊กกีตาร์ อาหารสัตว์1 อาหารสัตว์2 อาหารสัตว์3 อาหารสัตว์4 อาหารสัตว์5".split(" ")
font = lambda n: ImageFont.truetype("/usr/share/fonts/opentype/tlwg/Loma-Bold.otf", n)
prop = lambda sheet: lambda k: Image.open(os.path.join(A, sheet + ".webp")).convert("RGBA").crop((lambda q: (q[0], q[1], q[0] + q[2], q[1] + q[3]))(atlas[sheet][k]))
whole = lambda k: Image.open(os.path.join(A, k + ".webp")).convert("RGBA")
def cells(sheet, n, wide, size, title):
    im = whole(sheet); return {f"{sheet}_{i:02d}": (t, im.crop((i % wide * size, i // wide * size, i % wide * size + size, i // wide * size + size))) for i, t in enumerate(title[:n])}
def of(d, get): return {k: (t, get(k)) for k, t in d.items()}
kinds = [names(f) for f in ("fishKinds", "bugKinds", "caveKinds")]
sets = [
    ("1_village_buildings", "อาคารในหมู่บ้าน", 5, of(buildings, prop("stage_props"))),
    ("2_village_things", "ต้นไม้และของข้างทาง", 8, of(props, prop("stage_props"))),
    ("3_farm", "อาคารและรถในฟาร์ม", 5, of(farm, whole)),
    ("4_rooms", "ห้องเปล่า (ผนัง พื้น หน้าต่าง)", 5, of(shells, whole)),
    ("5_home_furniture", "ของในบ้าน วิหาร และโรงนา", 8, of(home, prop("home_props"))),
    ("6_shop_furniture", "ของในอาคาร 6 แห่ง", 8, of(rooms, prop("room_props"))),
    ("7_icons", "ไอคอนของใช้", 9, cells("extra", 35, 7, 128, extra)),
    ("8_finds", "ปลา แมลง และของในถ้ำ", 10, cells("finds", 47, 8, 96, sum(kinds, []))),
    ("9_cave", "ฉากถ้ำ", 7, of(cave, prop("cave_props"))),
    ("10_festival", "ของเทศกาลและงานแต่ง", 5, of(fest, prop("fest_props"))),
]
out = ["# ภาพที่ให้ astra วาดใหม่", "", "สร้างโดย `python3 tools/art/requestsheets.py` ดูวิธีทำงานใน [README.md](README.md)", ""]
for file, title, cols, items in sets:
    cw = 2000 // cols; big = max(max(i.size) for _, i in items.values()); k = min(1, (cw - 24) / max(i.width for _, i in items.values())) if big > 200 else (cw - 40) / big
    ch = int(max(i.height for _, i in items.values()) * k) + 58; rows = -(-len(items) // cols)
    sheet = Image.new("RGB", (2000, 70 + rows * ch), "#f4ead2"); d = ImageDraw.Draw(sheet); d.text((20, 14), title, font=font(34), fill="#4a2a12")
    out += [f"## {title}", "", f"![{title}]({file}.webp)", "", "| ลำดับ | ชื่อไฟล์ที่ส่งกลับ | คืออะไร | ขนาดอย่างน้อย (px) |", "|---|---|---|---|"]
    for n, (key, (t, im)) in enumerate(items.items()):
        x, y = n % cols * cw, 70 + n // cols * ch; pic = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.LANCZOS)
        d.rectangle((x + 4, y + 4, x + cw - 5, y + ch - 5), outline="#cbb68a"); sheet.paste(pic, (x + (cw - pic.width) // 2, y + ch - 54 - pic.height), pic)
        d.text((x + cw // 2, y + ch - 48), f"{n + 1}. {t}"[:34], font=font(17), fill="#4a2a12", anchor="ma"); out.append(f"| {n + 1} | `{key}.png` | {t} | {im.width}×{im.height} |")
    sheet.save(os.path.join(O, file + ".webp"), quality=82, method=6); out.append("")
    print(file, len(items), sheet.size)
open(os.path.join(O, "list.md"), "w", encoding="utf8").write("\n".join(out))
props.update(T("babycrab=ลูกปู|campfire=กองไฟ|crabhouse=ธนาคารปูอิงฟ้า|mangrove=ต้นโกงกาง|observatory=หอดูดาวของก้าน|scope=กล้องดูดาว|sprout=กล้าโกงกาง|teadry=ชั้นตากใบชา|teahouse=กระท่อมชาแปะเส็ง|tearow=แถวต้นชา"))
home.update(T("p_crab=ถังอนุบาลปู|p_star=โต๊ะแผนที่ดาว|p_tea=ชั้นชงชา"))
shells.update(T("room_h_seng=กระท่อมแปะเส็ง|room_h_kan=หอดูดาวของก้าน|room_h_ing=บ้านอิงฟ้า"))
missing = [s + "/" + k for s, d in (("stage_props", {**buildings, **props}), ("home_props", home), ("room_props", rooms), ("fest_props", fest)) for k in atlas[s] if k not in d]; assert not missing, missing
