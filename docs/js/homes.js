// Homes of the villagers, the temple hall and the cow barn. The rooms themselves run in villagerooms.js;
// pictures are made by tools/art/homes.py, whose sizes and windows must match the ones here.
// s.homes = { read: [homes whose notebook was read], ate: day of the last dinner, n: dinners so far,
//   luck: [day, 0-3], sharp: day the hammer was sharpened }
s.homes ??= { read: [], ate: 0, n: 0, luck: [0, 0], sharp: 0 };
const homeOpenAt = 2, homeEatAt = 3, homeReadAt = 6;

// who, colours, layout a | b, bed, own corner [picture, height, name, icon, what it does], dinner [dish, two evenings], notebook [title, words].
const homes = {
  h_seng: { who: "แปะเส็ง", wall: "#a9b078", floor: "#a9713f", trim: "#5a3420", plan: "a", bed: "gold", corner: ["p_tea", 60, "โต๊ะชงชา", "🍵", "tea"],
    dinner: ["ข้าวต้มกับขิงดอง", [["ข้าวต้มต้องต้มจนเม็ดแตก คนรีบไม่มีวันได้กิน", 1], ["กินเสร็จอย่าเพิ่งลุก ชากำลังจะพอดี", 1]], [["เตี่ยเคยบอกว่า บ้านไหนมีตะเกียบสองคู่ บ้านนั้นไม่จน", 0], ["วันนี้มีสามคู่แล้ว อั๊วรวยไม่รู้เรื่องเลย ฮ่า ๆ", 4]]],
    book: ["สมุดหมอก", "จดทุกเช้ามาสามสิบปี ว่าหมอกถึงแถวไหน บรรทัดล่าสุดเขียนว่า “วันนี้ไม่ได้ดู มัวแต่คุย”"] },
  h_kan: { who: "ก้าน", wall: "#8e9cc4", floor: "#a87c50", trim: "#3a3f5e", plan: "b", bed: "plum", corner: ["p_star", 56, "โต๊ะแผนที่ดาว", "🔭", "stars"],
    dinner: ["บะหมี่กับไข่ยางมะตูม", [["ผมจับเวลาไข่ด้วยดาวเทียมครับ มันโผล่ขอบฟ้าพอดีหกนาที", 1], ["เส้นอืดนิดหนึ่ง... ดาวเทียมมาสาย", 1]], [["พี่ต้นมากินเมื่อวาน เขาล้างจานแล้วเรียงตามขนาด ผมเลยไม่กล้าหยิบใช้", 1], ["แต่คืนนี้คุณมา ผมเลยหยิบใบบนสุดครับ ใบที่ดีที่สุด", 4]]],
    book: ["สมุดชื่อดาว", "มีชื่อดาวเจ็ดดวง ท้ายเล่มเป็นรายการ “คำที่ใช้ตอบคนที่ถามว่าดูดาวแล้วได้อะไร” มีสี่สิบสามข้อ"] },
  h_ing: { who: "อิงฟ้า", wall: "#bfe0d8", floor: "#c4a478", trim: "#3f7472", plan: "a", bed: "teal", corner: ["p_crab", 54, "ตู้อนุบาลลูกปู", "🦀", "crab"],
    dinner: ["ข้าวผัดไข่ (ไม่มีปู)", [["ถามก่อนเลยนะคะ ว่าไม่มีปู! อิงกินลูกค้าไม่ลงค่ะ", 1], ["ไข่ก็... ไข่ไก่นะคะ ไข่ไก่น้าเปี๊ยก ถามชื่อแม่ไก่มาแล้วด้วย", 1]], [["พี่แอนฝากแยมมาหกขวด บอกว่าให้ชิม อิงว่าพี่แอนใช้อิงเป็นหนูทดลอง", 1], ["แต่ก็กินหมดทุกขวดค่ะ... คนนั้นเขาเคยกินข้าวไหม้ฝีมืออิงมาทั้งปีเหมือนกัน", 4]]],
    book: ["สมุดพกเล่มเก่า", "ช่องความเห็นครูถูกแปะทับด้วยกระดาษใหม่ทุกปี เขียนลายมือเดียวกันว่า “น้องสาวฉันเอง” พร้อมดาวห้าดวง"] },
  h_head: { who: "ผู้ใหญ่บ้าน", wall: "#b9804e", floor: "#b07a46", trim: "#6a3c20", plan: "a", bed: "teal", corner: ["p_radio", 60, "วิทยุของพ่อ", "📻", "radio"],
    dinner: ["แกงส้มดอกแค", [["นั่งเลย เก้าอี้ตัวนั้นไม่ต้องขออนุญาต แกงส้มผมเปรี้ยวหน่อยนะ เหมือนประชุมหมู่บ้าน", 1], ["กินคนเดียวมานาน พอมีคนนั่งตรงข้าม ข้าวหม้อเดิมมันหมดเร็วกว่าเดิม", 1]], [["เมื่อเช้ามีคนมาขอให้ตัดสินเรื่องรั้ว ผมบอกให้เขากินข้าวด้วยกันก่อน", 0], ["ก็เลยลองทำเองบ้าง ได้ผลดีนะ วันนี้ผมไม่คิดเรื่องงานเลยสักคำ", 1]]],
    book: ["สมุดบ้านเลขที่", "“บ้านเลขที่ ๔๑ ย้ายออกปีแล้ง ผมแบ่งน้ำไม่ทั่ว” ใต้บรรทัดนั้นมีหมึกใหม่ “เขียนจดหมายไปแล้ว ถ้าเขากลับมา จะรดน้ำให้ก่อนบ้านแรก”"] },
  h_daeng: { who: "ป้าแดง", wall: "#dcb878", floor: "#b8854e", trim: "#7a5228", plan: "b", bed: "rose", corner: ["p_seeds", 78, "ตู้เมล็ดพันธุ์", "🌱", "seeds"],
    dinner: ["ไข่เจียวกับน้ำพริก", [["มาพอดี! จานใบนี้วางเผื่อไว้ทุกวัน วันนี้ได้ใช้จริงสักที นั่ง ๆ ๆ", 1], ["กินเยอะ ๆ ลูก ผอมแบบนี้เดี๋ยวผักที่ฟาร์มมันสงสาร", 1]], [["ไข่เจียวขอบกรอบ ของลูกป้าทุกคนต้องแย่งขอบ มา ป้าให้หมดเลย", 1], ["ลูกคนเล็กโทรมาถามวิธีเจียวไข่ ป้าบอกว่า ใส่น้ำมันเยอะ ๆ แล้วก็กลับบ้านบ่อย ๆ", 4]]],
    book: ["หลังรูปครอบครัว", "ด้านหลังกรอบรูปเขียนว่า “ลูกคนโต ลูกคนกลาง ลูกคนเล็ก” แล้วมีดินสอเขียนต่อเบา ๆ “กับเด็กที่ฟาร์มปู่เขา”"] },
  h_chai: { who: "เฮียชัย", wall: "#c9685a", floor: "#a87444", trim: "#5a241c", plan: "a", bed: "gold", corner: ["p_scale", 60, "โต๊ะลูกคิดของเตี่ย", "🧮", "prices"],
    dinner: ["ข้าวต้มกุ๊ยกับไชโป๊", [["มื้อนี้ไม่คิดเงิน อย่าทำหน้าแบบนั้น อั๊วก็กินข้าวฟรีเป็น", 1], ["ข้าวต้มเตี่ยใส่น้ำเยอะ ตอนจนมันอิ่มนาน ตอนนี้ไม่จนแล้ว แต่ก็ยังใส่เท่าเดิม", 4]], [["ลูกอั๊วโทรมาบอกให้กินเค็มน้อยลง มันเป็นหมอแล้วสั่งเตี่ยได้", 1], ["เลยใส่ไชโป๊ชิ้นเดียว... สองชิ้น ลื้อไม่เห็นนะ", 1]]],
    book: ["สมุดบัญชีเล่มใหม่", "หน้าแรกไม่มีตัวเลขเลย มีแค่ “วันนี้ไม่มีใครติดหนี้ใคร” และข้างใต้ “ลื้อห้ามบอกใครว่าอั๊วเขียนแบบนี้”"] },
  h_piak: { who: "น้าเปี๊ยก", wall: "#dcb878", floor: "#b8854e", trim: "#7a5228", plan: "b", bed: "teal", corner: ["p_pets", 56, "มุมของถุงทอง", "🐕", "dog"],
    dinner: ["ไข่ต้มกับข้าวเหนียว", [["เสบียงนักสำรวจ! ไข่ต้มปอกในสามวินาที ดูนะ... โอเค หกวินาที", 1], ["ถุงทองนั่งตรงนี้ทุกมื้อ มันไม่ขอหรอก มันแค่มองจนน้าให้เอง", 1]], [["วันนี้น้าคิดชื่อร้านใหม่ได้สิบสองชื่อ ถุงทองส่ายหางให้ทุกชื่อเลย ตัดสินไม่ได้!", 1], ["เลยใช้ชื่อเดิม ก็ดีแล้วล่ะ คนจำทางมาถูก", 0]]],
    book: ["แผนที่ที่วงใหม่", "รอยเครื่องหมายคำถามหลังคำว่า “บ้าน” ถูกลบไปแล้ว มีวงกลมใหญ่ล้อมทั้งหมู่บ้าน และรอยเท้าหมาหนึ่งรอยตรงกลาง"] },
  h_ma: { who: "ยายมา", wall: "#dcb878", floor: "#b8854e", trim: "#7a5228", plan: "a", bed: "gold", corner: ["p_herbs", 76, "ราวตากสมุนไพร", "🍵", "herb"],
    dinner: ["แกงเห็ดป่า", [["ค่อย ๆ เคี้ยวนะหลาน เห็ดมันโตมาทั้งคืน อย่ารีบกินมันในสองนาที", 0], ["เงียบแบบนี้แหละดี กินข้าวแล้วได้ยินเสียงข้าว", 1]], [["ตาแกชอบนั่งตรงที่หลานนั่ง บ่นว่าแกงจืดทุกวัน แล้วก็ซดหมดทุกวัน", 1], ["ถ้าจืดก็บอกนะ ยายคิดถึงเสียงบ่น ฮึ ๆ", 4]]],
    book: ["ห่อผ้าใต้หมอน", "มีใบไม้แห้งสิบใบ ใบละหนึ่งปี ใบล่าสุดเขียนด้วยถ่านว่า “ปีนี้ต้นไม้ของแกมีลูกแล้วนะ แล้วก็มีหลานมาเดินเป็นเพื่อน”"] },
  h_ann: { who: "ครูแอน", wall: "#f0d6a8", floor: "#c09258", trim: "#7c5a34", plan: "b", bed: "gold", corner: ["p_jam", 88, "ชั้นแยมสามร้อยหม้อ", "🦋", "bugs"],
    dinner: ["ข้าวผัดกับแยม", [["ข้าวผัดธรรมดาค่ะ ส่วนแยมนี่... เป็นการทดลอง อย่าเพิ่งทำหน้าแบบนั้นสิคะ", 1], ["บันทึกว่า... คนชิมเงียบไปสี่วินาที แล้วตักคำที่สอง ถือว่าผ่านค่ะ!", 1]], [["วันนี้เด็ก ๆ ถามว่าทำไมครูอยู่คนเดียว ครูบอกว่าไม่ได้อยู่คนเดียว มีการบ้านสี่สิบเล่ม", 1], ["แล้วก็มีคุณมากินข้าวด้วยค่ะ คำตอบนี้เพิ่งคิดได้เมื่อกี้", 4]]],
    book: ["สมุดความผิดพลาด เล่ม ๒", "ข้อแรกเขียนว่า “คิดว่าเล่ม ๑ จะเป็นเล่มสุดท้าย” ข้อสอง “คิดว่าผิดคนเดียวมาตลอด”"] },
  h_pha: { who: "ช่างภูผา", wall: "#b9804e", floor: "#b07a46", trim: "#6a3c20", plan: "a", bed: "teal", corner: ["p_grind", 46, "หินลับมีด", "⚒", "sharp"],
    dinner: ["ปลาเผา", [["...นั่ง", 0], ["ก้างเอาออกแล้ว", 1]], [["เก้าอี้นี้ทำเผื่อคนตัวเท่าคุณ", 0], ["ทำไว้นานแล้ว ...กินสิ", 4]]],
    book: ["แบบบ้านม้วนเก่า", "มุมกระดาษจดน้ำหนักคานไว้ถี่ยิบ บรรทัดสุดท้ายดินสอยังใหม่ “เกินแบบสองตัว = ไม่ผิด”"] },
  h_ton: { who: "พี่ต้น", wall: "#a9bccb", floor: "#a87c50", trim: "#3f5264", plan: "b", bed: "teal", corner: ["p_guitar", 72, "มุมกีตาร์", "🎸", "song"],
    dinner: ["ข้าวไข่ดาวสองฟอง", [["ปกติผมทำหนึ่งฟองครับ วันนี้สองฟอง งบเกินไปเจ็ดบาท แต่คุ้มครับ", 1], ["ผมลองคำนวณแล้ว กินข้าวสองคนใช้เวลานานขึ้นยี่สิบนาที... เป็นยี่สิบนาทีที่ดีครับ", 4]], [["คุณอ้วนนั่งมองอยู่บนชั้นครับ เอ่อ กระปุกหมูน่ะครับ ไม่ใช่คน", 1], ["วันนี้ผมหยอดเหรียญไปหนึ่งเหรียญ เพราะหัวเราะไปหนึ่งครั้งครับ", 1]]],
    book: ["ตารางเดือนนี้", "ช่อง “วันนี้ได้หัวเราะ” ติ๊กไว้เกือบเต็ม ช่องที่เว้นไว้มีหมายเหตุ “หัวเราะพรุ่งนี้สองครั้งแทนได้หรือไม่ → ได้”"] },
  h_bua: { who: "บัว", wall: "#f2cfc0", floor: "#b98450", trim: "#7a4038", plan: "a", bed: "rose", corner: ["p_pantry", 90, "ตู้สูตรของยาย", "🍡", "sweet"],
    dinner: ["ข้าวคลุกกะปิ", [["บัวทำของคาวไม่เก่งเท่าของหวานนะคะ ถ้าเค็มไป... มีขนมแก้ค่ะ", 1], ["เวลามีคนกินข้าวด้วย กลิ่นในบ้านมันเปลี่ยนไปเลยค่ะ ยายเคยพูดแบบนี้เป๊ะ", 4]], [["วันนี้ขายหมดก่อนเที่ยง เลยมีเวลาทำกับข้าวให้คุณนาน ๆ ค่ะ", 1], ["ชั้นที่สี่ของขนมชั้นยังเอียงอยู่เลย... แต่บัวเริ่มชอบมันแล้วค่ะ", 1]]],
    book: ["สมุดสูตรเล่มใหม่", "หน้าแรกมีรอยนิ้วเปื้อนกล้วย หน้าที่สองเขียนว่า “สูตรขนมชั้น: ใจเย็น กะทิ แป้ง แล้วก็คนที่รอชิม”"] },
  h_fon: { who: "น้ำฝน", wall: "#d8e8e2", floor: "#cdb084", trim: "#5a8a7e", plan: "b", bed: "teal", corner: ["p_nurse", 60, "โต๊ะของหมอฝน", "🩹", "aid"],
    dinner: ["ต้มจืดตำลึง", [["ทานช้า ๆ นะคะ คุณเคี้ยวเร็วไปแปดเท่าของที่ควร... ฝนไม่ได้นับค่ะ แค่เดา", 1], ["ปกติฝนยืนกินค่ะ ตรงหน้าตู้เย็น เพิ่งรู้ว่าโต๊ะตัวนี้นั่งสบาย", 4]], [["วันนี้ไม่มีคนเจ็บเลยสักคนค่ะ ฝนเลยได้ทำต้มจืด เป็นวันที่ดีมาก", 1], ["ถ้าเหนื่อยก็พูดว่าเหนื่อยได้นะคะ บ้านนี้ไม่ต้องเก่ง... ฝนก็พยายามจำอยู่ค่ะ", 0]]],
    book: ["กระดาษหลังแฟ้มคนไข้", "“คนไข้ชื่อ น้ำฝน อาการ: ยิ้มทั้งที่เจ็บ วิธีรักษา: บอกใครสักคน” มีเครื่องหมายถูกสีเขียวต่อท้าย"] },
  h_mei: { who: "เหมย", wall: "#e8a860", floor: "#a4703e", trim: "#6c261c", plan: "a", bed: "gold", corner: ["p_orange", 56, "ลังส้มเข่งแรก", "👂", "gossip"],
    dinner: ["บะหมี่เกี๊ยว", [["เกี๊ยวหกลูก ฉันนับแล้ว สามต่อสาม ไม่มีการต่อรอง", 0], ["...เอาไปสี่ก็ได้ ฉันไม่หิว อย่ามองหน้า", 4]], [["แม่ฉันห่อเกี๊ยวเก่งกว่านี้ วันนี้หมอบอกว่าแม่ดีขึ้น เลยลองห่อดู", 4], ["เบี้ยวหมดเลย แต่ขายไม่ได้ก็ต้องกิน ช่วยกันหน่อย", 1]]],
    book: ["ใบเสนอซื้อแผง", "มีเส้นปากกาแดงขีดฆ่าทั้งแผ่น ด้านหลังเขียนว่า “ถ้าไม่มีแผง ฉันเหลืออะไร” แล้วมีรายชื่อยาวลงมา ชื่อคุณอยู่บรรทัดที่สอง"] },
  h_pim: { who: "พิมพ์ชนก", wall: "#cfbedd", floor: "#a87c50", trim: "#594270", plan: "b", bed: "plum", corner: ["p_chair", 72, "เก้าอี้อ่านหนังสือ", "🔎", "hint"],
    dinner: ["แกงจืดเต้าหู้", [["พิมพ์อ่านหนังสือระหว่างกินข้าวจนติดค่ะ วันนี้... ปิดเล่มก็ได้", 1], ["เงียบ ๆ แบบมีคนอยู่ด้วย ไม่เหมือนเงียบแบบไม่มีนะคะ เพิ่งสังเกต", 4]], [["ในนิยายเวลาตัวละครกินข้าวด้วยกัน แปลว่าเรื่องจะเปลี่ยนค่ะ", 0], ["ของเรา... พิมพ์ยังไม่อ่านไปข้างหน้าค่ะ อยากรู้ทีละหน้า", 1]]],
    book: ["สมุดจดประโยค", "เต็มไปด้วยคำพูดของคนในหมู่บ้าน มีวันที่กำกับ หน้าหลังสุดเป็นประโยคธรรมดามาก “คุณกินข้าวหรือยังครับ” วงไว้สองรอบ"] },
  h_sai: { who: "สายธาร", wall: "#a8ccc8", floor: "#c4a478", trim: "#365e60", plan: "a", bed: "teal", corner: ["p_rods", 88, "มุมเบ็ดกับแผนที่น้ำ", "🐟", "fish"],
    dinner: ["ปลาทอดขมิ้น", [["ใครกินหมดก่อนชนะ! ห้ามใช้มือซ้าย ...เออ ฉันถนัดซ้าย กติกาเปลี่ยน!", 1], ["ฮ่า ๆ ข้าวติดแก้มแน่ะ แพ้แล้วยังไม่รู้ตัวอีก", 1]], [["ปลานี่ตกเมื่อเช้าเลย ตัวที่สองปล่อยไป มันมองหน้าฉัน", 1], ["พ่อเคยนั่งตรงนั้นนะ เสียงดังกว่าเธอสิบเท่า บ้านมันเลยดูใหญ่เกินไปหน่อยเวลาเงียบ", 4]]],
    book: ["โปสการ์ดของพ่อ", "มีสิบกว่าใบจากท่าเรือไกล ๆ ทุกใบเขียนคำเดียว “สบายดี” ใบล่าสุดมีสองคำ “คิดถึง ลูก”"] },
  h_lin: { who: "ลิน", wall: "#d4c88c", floor: "#b98a54", trim: "#5c5a30", plan: "b", bed: "gold", corner: ["p_milk", 62, "ถังนมกับถ้วยรางวัล", "🥛", "milk"],
    dinner: ["สตูเนื้อนม", [["ตักเอง อย่าเกรงใจ คนที่ฟาร์มกินช้าไม่ได้กิน", 0], ["...อร่อยใช่ไหม พูดมาตรง ๆ ฉันรับได้ ...อือ ดี", 1]], [["คืนนี้ไม่มีตัวไหนจะคลอด ฉันได้นั่งกินข้าวจนหมดจาน แปลกดี", 1], ["ถ้าดึกแล้วยังไม่กลับ จะพาไปดูดาว ดวงที่ชื่อแม่ขึ้นตรงหลังคาพอดี", 4]]],
    book: ["สมุดประจำตัววัว", "ทุกตัวมีชื่อ วันเกิด และนิสัย หน้าสุดท้ายเป็นชื่อคุณ “นิสัย: มือนิ่ง ไม่หนีเวลาเห็นเลือด เก็บไว้”"] },
  h_mali: { who: "มะลิ", wall: "#f0ece0", floor: "#c8bca4", trim: "#4f8a68", plan: "a", glass: true, bed: "rose", corner: ["p_flowers", 80, "โต๊ะดอกไม้แห้ง", "🌼", "leaf"],
    dinner: ["ข้าวยำดอกไม้", [["ดอกอัญชันกินได้ค่ะ ดอกนั้นกินได้ ดอกนี้... ดอกนี้แค่อยากมานั่งด้วย", 1], ["มะลิชอบเวลาคนกินช้า ๆ ค่ะ เหมือนดอกไม้บานในจาน", 1]], [["คืนนี้ในเรือนกระจกมีดอกหนึ่งกำลังจะบาน ถ้าเราเงียบพอจะได้ยินค่ะ", 0], ["...ได้ยินไหมคะ มะลิก็ไม่แน่ใจ แต่ดีที่มีคนช่วยฟัง", 4]]],
    book: ["ดอกไม้ในหนังสือ", "ทับดอกไม้ไว้ทุกหน้า ป้ายเขียนชื่อวันแทนชื่อดอก “วันที่ฝนหยุด” “วันที่มีคนถามดอกเล็ก” “วันที่กลับมาพูดได้”"] },
};
const homeOf = (who) => Object.keys(homes).find((k) => homes[k].who === who);
const homeLocked = (place) => !!homes[place] && npcHearts(homes[place].who) < homeOpenAt && homes[place].who !== spouse();
// The owner, when the day's plan has them at home.
const homeOwner = (place = hall) => { const w = homes[place]?.who; return w && placeOf(w) === "home" && w !== spouse() && w !== visitorNow() ? w : ""; };
doorMark = (place) => (homeLocked(place) ? "🔒" : "🚪");

// --- Laying the rooms out: 8 x 7 tiles, the door below tiles 4 and 5 ---
for (const [key, h] of Object.entries(homes)) {
  const [art, high, name, icon, does] = h.corner, a = h.plan === "a", who = h.who;
  const props = [
    { at: a ? [[2, 0], [3, 0]] : [[5, 0], [6, 0]], h: high, art, icon, name, run: () => homeDaily(key), done: () => homeUsed(key) },
    { at: [[4, 2], [5, 2], [4, 3], [5, 3]], h: 16, art: "meal", icon: "🍚", name: "กินข้าวกับ" + who, run: () => homeDinner(key), done: () => s.homes.ate === s.day },
    { at: a ? [[0, 5]] : [[0, 3]], h: 38, art: "diary", icon: "📔", name: h.book[0], run: () => homeBook(key) },
    { at: a ? [[6, 0], [7, 0]] : [[0, 0], [1, 0]], h: 46, art: "cook", name: "ครัว", text: "มีกลิ่น" + h.dinner[0] + "ติดอยู่จาง ๆ" },
    { at: a ? [[0, 3], [1, 3]] : [[0, 5], [1, 5]], h: 24, art: "bed_" + h.bed, name: "เตียงของ" + who, text: "ผ้าห่มพับเรียบร้อย ไม่ควรไปนอนเตียงคนอื่น" },
    { at: a ? [[5, 0]] : [[3, 0]], h: 44, art: "photos", name: "รูปบนตู้", text: "รูปเก่าของ" + who + " กับคนที่รัก" },
    { at: [[7, 6]], h: 40, art: "money_plant", name: "ต้นไม้ในบ้าน", text: "มีคนรดน้ำสม่ำเสมอ" },
  ];
  if (a && !h.glass) props.push({ at: [[0, 0], [1, 0]], h: 72, art: "wardrobe", name: "ตู้เสื้อผ้า", text: "อย่าเปิดเลย เสียมารยาท" });
  if (!a) props.push({ at: [[7, 3]], h: 30, art: "chestbox", name: "หีบเก่า", text: "ล็อกไว้ มีชื่อ" + who + "สลักอยู่ที่ฝา" });
  addRoom(key, { size: [8, 7], win: h.glass ? [[1, 3, 5], [1, 3, 5]] : [[a ? 4 : 3], [1, 4]], wall: h.wall, floor: h.floor, trim: h.trim, staff: [who, 6, 3], seats: [[3, 3], [3, 2], [6, 2], [4, 1]], props });
}
const usedToday = (id) => () => roomDone(id);
addRoom("vihara", { size: [14, 11], up: 128, gate: 6, win: [[2, 10], [2, 5, 8]], wall: "#c04a3c", floor: "#b0583c", trim: "#8a3a22", staff: [], seats: [[4, 5], [9, 5], [4, 7], [9, 7]], props: [
  { at: [[5, 0], [6, 0], [7, 0], [8, 0], [5, 1], [6, 1], [7, 1], [8, 1], [5, 2], [6, 2], [7, 2], [8, 2]], h: 96, art: "buddha", name: "พระประธาน", text: "พระพักตร์สงบ แสงเทียนไหวอยู่บนฐานบัว" },
  { at: [[6, 4], [7, 4]], h: 46, art: "offer", icon: "🪷", name: "จุดธูปไหว้พระ", run: () => hallPray(), done: usedToday("pray") },
  { at: [[6, 6]], h: 8, soft: true, art: "cushion", icon: "🧘", name: "นั่งสมาธิ", run: () => hallSit(), done: usedToday("sit") },
  { at: [[10, 4]], h: 42, art: "siamsi", icon: "🥢", name: "เสี่ยงเซียมซี", run: () => hallFortune() },
  { at: [[1, 1], [2, 1]], h: 86, art: "gong", icon: "🔔", name: "ตีฆ้อง", run: () => { tone(98, 1.6, "sine"); tone(147, 1.2, "sine", 0.04); tone(196, 0.9, "sine", 0.08); say("ก้องงงง… เสียงเดินไปถึงท้องนา"); } },
  { at: [[12, 0], [13, 0]], h: 72, art: "wardrobe", name: "ตู้พระธรรม", text: "คัมภีร์ใบลานห่อผ้าเรียงอยู่เต็มตู้" },
  ...[[3, 3], [10, 2], [2, 8], [12, 8]].map((q) => ({ at: [q], h: 124, art: "pillar", name: "เสาวิหาร", text: "ลายทองหลุดลอกบ้าง แต่ยังสวย" })),
  ...[[4, 6], [9, 6], [4, 8], [9, 8], [7, 6]].map((q) => ({ at: [q], h: 6, soft: true, art: "cushion", name: "อาสนะ", text: "เบาะนั่งของชาวบ้าน" })),
] });
// Three stalls with a cow each.
const barnCows = [["ดอกคูน", 70, 0], ["ข้าวเม่า", 70, 1], ["น้ำค้าง", 24, 2]].map(([name, days, x]) => ({ kind: 2, days, love: 60, name, sex: "f", yard: { mode: "stay", x, y: 0 } }));
addRoom("barnroom", { size: [12, 9], up: 110, win: [[1, 5, 9], [2, 6]], wall: "#a8644a", floor: "#c8a468", trim: "#7a4a34", staff: [], seats: [[6, 5], [8, 5], [3, 6], [9, 7]], props: [
  ...[1, 4, 7].map((i, n) => ({ at: [[i - 1, 0], [i, 0], [i + 1, 0]], h: 22, art: "trough", name: "รางหญ้า", text: "ของ" + barnCows[n].name })),
  ...barnCows.map((c, n) => ({ at: [[n * 3 + 1, 2], ...(n < 2 ? [[n * 3, 2]] : [])], h: 48, art: "", name: c.name, text: ["เคี้ยวหญ้าไป มองคุณไป", "ดมมือคุณ แล้วพ่นลมใส่", "ลูกวัวตัวเล็กที่สุดในคอก ชอบให้เกาคาง"][n] })),
  ...[2, 5, 8].map((i) => ({ at: [[i + 0, 1], [i + 0, 2]], h: 36, art: "stall", name: "ราวกั้นคอก", text: "ไม้ขัดจนลื่นเพราะวัวเอาหลังมาถู" })),
  { at: [[1, 4]], h: 28, art: "milking", icon: "🥛", name: "ช่วยรีดนม", run: () => barnMilk(), done: usedToday("barnmilk") },
  { at: [[9, 4], [10, 4], [9, 5], [10, 5]], h: 48, art: "haypile", icon: "🌾", name: "ให้หญ้าวัว", run: () => barnHay(), done: usedToday("barnhay") },
  { at: [[10, 0], [11, 0]], h: 42, art: "cans", name: "ถังนม", text: "ล้างสะอาดจนส่องหน้าได้" },
  { at: [[0, 7], [1, 7]], h: 24, art: "bench", name: "ม้านั่งของลิน", text: "มีผ้าห่มพับไว้ สำหรับคืนที่วัวจะคลอด" } ],
  live(list) {
    if (hc !== g) return; // animals are only drawn on the screen itself
    barnCows.forEach((c, n) => { const [x, y] = hp(n * 3 + 0.7, 2); list.push([n * 3 + 2.9, () => { g.save(); g.translate(x, y); if (n % 2) g.scale(-1, 1); animalSprite(c, 2, petScale(c, 2) * 1.35, 0); g.restore(); }]); });
  } });

// --- Coming in ---
const homesEnter = enterHall;
enterHall = function (place) {
  if (!town || !townRooms[place]) return;
  if (homeLocked(place)) {
    const who = homes[place].who; doorGoal = null; queue = [];
    townPut(...townNear(townPlaces[place].x, townPlaces[place].y));
    return say("🔒 " + townPlaces[place].name + " • " + (npcHearts(who) ? "สนิทกันอีกนิด" : "ไปทำความรู้จัก" + who + "ก่อน") + " (ต้องมี " + homeOpenAt + " หัวใจ)");
  }
  homesEnter(place);
  if (hall !== place) return;
  townSheet("home_props");
  if (homes[place]) { const w = homes[place].who; homeSeat(); say(homeOwner(place) ? w + ": “มาแล้วเหรอ เข้ามาเลย”" : townPlaces[place].name + " • " + w + "ยังไม่กลับ บอกว่าเข้ามารอได้เลย"); }
  if (place === "vihara") say("ถอดรองเท้าก่อนเข้าวิหาร • ข้างในเย็นและเงียบ");
};
// Someone at home stands in their own room; everywhere else a person "at home" is not in the village.
function homeSeat() {
  const w = homeOwner();
  if (!w) return;
  if (folk[w]?.place !== hall) folk[w] = { place: hall, u: townPlaces[hall].x, v: townPlaces[hall].y, path: [], dir: 0, act: 0, until: 0 };
  seatPeople();
}
const homesLeave = leaveHall;
leaveHall = function (...rest) { const w = homeOwner(); if (w) delete folk[w]; return homesLeave(...rest); };
const homesMove = moveFolk;
moveFolk = function (seconds) {
  const w = hall && homeOwner(), keep = w && folk[w]?.place === hall ? folk[w] : null;
  if (keep) delete folk[w];
  homesMove(seconds);
  if (!w) return;
  if (keep) folk[w] = keep;
  homeSeat();
};
const homesSpot = spotOffer;
spotOffer = function () {
  const o = homesSpot();
  if (o && townRooms[o.key]?.size) townSheet("room_" + o.key); // on its way before the door opens
  return o;
};
// "ไปหา" in the neighbours' book leads to the house in the evening.
function visitHome(who) {
  const place = homeOf(who);
  if (homeLocked(place)) return say("🔒 ต้องมี " + homeOpenAt + " หัวใจก่อน ถึงจะไปหาที่บ้านได้");
  visitPlace(place);
}

// --- Dinner, the notebook, and each home's own corner ---
function homeDinner(place) {
  const h = homes[place], who = h.who;
  if (!homeOwner(place)) return say(who + "ยังไม่กลับบ้าน ลองมาตอนค่ำ");
  if (npcHearts(who) < homeEatAt) return say("สนิทกันถึง " + homeEatAt + " หัวใจก่อน " + who + "ถึงจะชวนกินข้าว");
  if (s.full >= 95) return say("อิ่มจนกินไม่ไหวแล้ว ไว้วันอื่นนะ");
  const [dish, ...evenings] = h.dinner, lines = evenings[s.homes.n % evenings.length];
  storyScene(who, "🍚 " + dish, place);
  storyLines([["", who + "ตักข้าวใส่จานอีกใบ แล้วเลื่อน" + dish + "มาตรงกลาง", 0], ...lines.slice(0, -1).map(([t, m]) => [who, t, m])], () => {
    s.homes.ate = s.day; s.homes.n++; s.full = Math.min(100, s.full + 40); s.t = Math.min(1019, s.t + 30);
    scene.who = who; scene.gain = addRel(who, 3); scene.note = "อิ่มขึ้นเป็น " + Math.round(s.full); known(who); save(); tone(523, 0.15); tone(659, 0.25, "sine", 0.12);
    const [t, m] = lines[lines.length - 1]; tell(who, t, m, endTalk, 5);
  });
}
function homeBook(place) {
  const { who, book: [title, words] } = homes[place];
  if (npcHearts(who) < homeReadAt) return say("📔 " + title + "ของ" + who + " • สนิทกันถึง " + homeReadAt + " หัวใจก่อน ค่อยขออ่าน");
  const body = spotPage("📔 " + title, "ของ" + who), first = !s.homes.read.includes(place), id = villagers[who].love[0];
  body.append(shopEl("p", "caveWords", words));
  if (first) { s.homes.read.push(place); const n = addRel(who, 5); known(who).likes[id] = "love"; save(); body.append(shopEl("p", "fishNew", (n ? "♥ เข้าใจ" + who + "มากขึ้น" : "") + " และรู้ว่าของโปรดคือ" + itemInfo(id).name)); }
  const ok = control("วางไว้ที่เดิม", () => panel.close()); ok.className = "primary"; body.append(ok);
}
// Corners that feed or rest the farmer share one use a day; the ones that only tell something are free.
const homeCare = ["dog", "herb", "sharp", "song", "sweet", "aid", "milk", "leaf"];
const homeUsed = (place) => homeCare.includes(homes[place].corner[4]) && roomDone("homecare");
function homeRest(text, energy, full = 0) {
  roomMark("homecare"); s.energy = Math.min(maxEnergy(), s.energy + energy); s.full = Math.min(100, s.full + full); s.t = Math.min(1019, s.t + 15); save(); tone(660, 0.2);
  say(text + " • " + (full ? "ความอิ่ม " + Math.round(s.full) + " " : "") + "พลังงาน " + Math.round(s.energy));
}
const homeActs = {
  tea() { homeRest("🍵 แปะรินชาให้ครึ่งถ้วย “อีกครึ่งไว้ใส่เรื่องคุย”", 8); },
  stars() { starBook(); },
  crab() { homeRest("🦀 ลูกปูตัวเท่าเม็ดงาเดินขบวนรอบตู้ ดูเพลินจนหายเหนื่อย", 6); },
  radio() {
    const notes = [1, 2, 3].map((d) => { const wet = rainOn(s.day + d), days = holidaysOn(s.day + d); return [wet ? "🌧" : "☀️", d === 1 ? "พรุ่งนี้" : "อีก " + d + " วัน", (wet ? "ฝนตก" : "ฟ้าโปร่ง") + (days.length ? " • " + days.map((h) => h.name).join(", ") : "")]; });
    notePage("📻 ข่าวเช้าบ้านนา", "วิทยุดังแกร๊ก ๆ แล้วเสียงผู้ประกาศก็มา", notes);
  },
  seeds() {
    const best = crops.map((c, i) => [i, (priceToday(i) - c[1]) / c[3]]).filter(([i]) => inSeason(i, s.day)).sort((a, b) => b[1] - a[1]).slice(0, 5);
    notePage("🌱 เมล็ดที่ป้าแนะนำ", "ปลูกได้ตอนนี้ และคุ้มแรงที่สุดตามราคาวันนี้", best.map(([i, v]) => ["🌱", crops[i][0], "โต " + crops[i][3] + " วัน • กำไรราว ฿" + Math.round(v) + " ต่อวันต่อต้น"]));
  },
  prices() {
    const all = crops.map((c, i) => [i, priceToday(i) / c[2]]).sort((a, b) => b[1] - a[1]), row = (icon) => ([i, r]) => [icon, crops[i][0] + " ฿" + priceToday(i), (r >= 1 ? "สูงกว่าปกติ " : "ต่ำกว่าปกติ ") + Math.abs(Math.round((r - 1) * 100)) + "%"];
    notePage("🧮 เฮียดีดลูกคิดให้ดู", "ของขึ้นกับของลงวันนี้ ขายได้ที่คอมในบ้าน", [...all.slice(0, 3).map(row("📈")), ...all.slice(-3).reverse().map(row("📉"))]);
  },
  dog() { homeRest("🐕 ถุงทองเอาคางมาเกยมือ แล้วหลับไปเลย", 5); },
  herb() { homeRest("🍵 น้ำขิงกับตะไคร้ของยาย อุ่นลงไปถึงปลายเท้า", 8); },
  bugs() {
    const list = bugKinds.map((f, i) => ["b" + i, f]).filter(([, f]) => findNow(f) && (f.wet || !rain())).slice(0, 7);
    notePage("🦋 ตารางแมลงของครูแอน", "ตัวที่ออกมาตอนนี้ และที่ที่เด็ก ๆ เจอ", list.length ? list.map(([id, f]) => [s.dex.got[id] ? "✓" : "🔍", itemInfo(id).name, f.zones.map((z) => townZones[z].name).join(", ")]) : [["🌙", "ตอนนี้ไม่มีตัวไหนออกมา", "ลองใหม่ช่วงอื่นของวัน"]]);
  },
  sharp() { roomMark("homecare"); s.homes.sharp = s.day; s.t = Math.min(1019, s.t + 15); save(); tone(1200, 0.2, "sawtooth"); say("⚒ ลับค้อนจนคมกริบ วันนี้ทุบหินในถ้ำใช้พลังงานน้อยลง 1"); },
  song() { [392, 494, 587, 494, 659, 587, 494, 392].forEach((f, i) => tone(f, 0.32, "triangle", i * 0.24)); homeRest("🎸 ลองดีดเพลงของพี่ต้น ท่อนฮุกว่า “อัตราคงที่”", 5); },
  sweet() { homeRest("🍡 ในโหลมีขนมติดชื่อคุณไว้ชิ้นหนึ่ง", 3, 12); },
  aid() { homeRest("🩹 แปะพลาสเตอร์ลายหมีตรงรอยขีดข่วน แล้วนั่งพักสักครู่", 8); },
  gossip() {
    const rnd = talkRandom("gossip" + s.day), who = villagerNames[Math.floor(rnd() * villagerNames.length)], v = villagers[who], id = v.love[Math.floor(rnd() * v.love.length)];
    known(who).likes[id] = "love"; save();
    notePage("👂 เหมยรู้หมดว่าใครซื้ออะไร", "วันละเรื่อง ห้ามบอกว่าฟังมาจากไหน", [["🎁", who, "ซื้อ" + itemInfo(id).name + "ทุกครั้งที่เจอ ของโปรดเขาเลย"]]);
  },
  hint() {
    const left = [...fishKinds.map((f, i) => ["w" + i, f]), ...bugKinds.map((f, i) => ["b" + i, f])].filter(([id, f]) => !s.dex.got[id] && (!f.seasons || f.seasons.includes(season())));
    const id = left.length ? left[Math.floor(talkRandom("hint" + s.day)() * left.length)][0] : "";
    notePage("🔎 พิมพ์คั่นหน้าไว้ให้", "เรื่องที่สมุดสะสมของคุณยังขาด", [id ? [id[0] === "w" ? "🐟" : "🦋", itemInfo(id).name, dexHint(id)] : ["✨", "ฤดูนี้ครบแล้ว", "ไว้เปิดเล่มนี้ใหม่ฤดูหน้านะคะ"]]);
  },
  fish() {
    notePage("🐟 ปลาวันนี้อยู่ไหน", "สายธารขีดไว้บนแผนที่น้ำ ตามฤดูและเวลานี้", Object.keys(waterNames).map((w) => { const list = fishPool(w).sort((a, b) => b[2] - a[2]).slice(0, 3); return ["🎣", waterNames[w], list.length ? list.map(([id]) => itemInfo(id).name).join(", ") : "เงียบสนิท"]; }));
  },
  milk() { homeRest("🥛 นมเช้านี้ยังเย็นอยู่ ดื่มรวดเดียวหมดแก้ว", 3, 10); },
  leaf() { if (!roomFor("bag", "f2", 3)) return say(bagFullText); roomMark("homecare"); save(); say("🌼 มะลิบอกว่าหยิบไปได้ • ได้" + spotGive("f2", 3)); },
};
function homeDaily(place) { homeActs[homes[place].corner[4]](); }

// --- The temple hall ---
function hallPray() { roomMark("pray"); s.energy = Math.min(maxEnergy(), s.energy + 3); s.t = Math.min(1019, s.t + 5); save(); tone(523, 0.5, "sine"); say("🪷 ควันธูปลอยขึ้นช้า ๆ ใจเบาลงนิดหนึ่ง พลังงาน +3"); }
function hallSit() {
  tradeGame("vet", "นั่งสมาธิ", "กดตามลมหายใจ ให้ตรงแถบเขียว", (stars) => {
    roomMark("sit"); s.t = Math.min(1019, s.t + 30); const e = 4 + stars * 3; s.energy = Math.min(maxEnergy(), s.energy + e);
    return [["ใจวอกแวกไปถึงแปลงผัก แต่ก็ได้พัก", "ได้ยินเสียงใบโพธิ์กระทบกัน", "เงียบจนได้ยินเสียงตัวเองคิดน้อยลง"][stars - 1] || "ได้พักสักครู่", "พลังงาน +" + e];
  });
  hallWords("🧘 นั่งสมาธิ", ["หายใจเข้า", "หายใจออก", "นิ่ง"], "🪷", () => panel.close());
}
// The trades' timing game with other words on it.
function hallWords(title, words, needle, back) {
  const head = panel.querySelector(".spotView strong"), dot = panel.querySelector(".tradeTrack span");
  if (head) head.textContent = title;
  if (dot) dot.textContent = needle;
  tradeRun.words = words; tradeRun.show(); tradeRun.back = back;
}
const fortunes = [
  [3, "ฝนชุบดิน ต้นกล้าชูยอด", "ของดีอยู่ใต้เท้า ก้มมองบ่อย ๆ"], [3, "เรือออกถูกลม ถึงฝั่งก่อนค่ำ", "คนที่คิดถึง ก็กำลังคิดถึงอยู่"], [3, "ไฟในเตาไม่เคยมอด", "ลงแรงวันนี้ ได้กินพรุ่งนี้"],
  [2, "นกกลับรังทันฝน", "ช้าหน่อยแต่ถึง"], [2, "น้ำเต็มโอ่งพอดี", "มีพอแบ่ง อย่าลืมแบ่ง"], [2, "ลมเปลี่ยนทิศ ผ้าแห้งไว", "เรื่องที่ค้างอยู่ จะเบาลง"], [2, "ไก่ขันก่อนสาง", "ตื่นเช้าเห็นอะไรมากกว่าคนอื่น"],
  [1, "ควายเดินช้าแต่ร่องตรง", "ทำทีละอย่าง"], [1, "เมฆบังแดดครึ่งวัน", "พักบ้างก็ได้ ไม่มีใครว่า"], [1, "ปลาว่ายวนในบ่อ", "คำตอบอยู่ที่เดิม ลองมองใหม่"],
  [0, "มะพร้าวหล่นไม่ดูคน", "เดินระวังหัว แล้วพรุ่งนี้มาเสี่ยงใหม่"], [0, "ฝนหลงฤดู", "ใจเย็นไว้ เดี๋ยวก็ผ่าน"],
];
const luckNow = () => (s.homes.luck[0] === s.day ? s.homes.luck[1] : 0);
function hallFortune() {
  const n = Math.floor(talkRandom("siamsi" + s.day)() * fortunes.length), [luck, verse, more] = fortunes[n], body = spotPage("🥢 เซียมซี", "วันละใบ");
  const show = () => body.replaceChildren(shopEl("h3", "tradeStep", "ใบที่ " + (n + 1) + " • " + ["ใจเย็นไว้", "พอใช้", "ดี", "ดีมาก"][luck]), shopEl("p", "caveWords", "“" + verse + "”"), shopEl("p", "", more), shopEl("p", "fishNew", luck ? "🍀 วันนี้มีโชค " + "★".repeat(luck) + " เจอแร่และปลาหายากง่ายขึ้น" : "ผูกใบนี้ไว้ที่กิ่งไม้ แล้วปล่อยไป ไม่มีผลเสียอะไร"), ok);
  const ok = control("ตกลง", () => panel.close()), shake = control("เขย่ากระบอก", () => { s.homes.luck = [s.day, luck]; save(); [0, 0.09, 0.18, 0.27, 0.36].forEach((t) => tone(900 + t * 700, 0.05, "square", t)); show(); });
  ok.className = shake.className = "primary";
  if (s.homes.luck[0] === s.day) show(); else body.append(shopEl("p", "", "ตั้งใจนึกถึงเรื่องที่อยากถาม แล้วเขย่าจนไม้หล่นหนึ่งอัน"), shake);
}
const luckLoot = pitLoot;
pitLoot = function (t) {
  const got = luckLoot(t), luck = luckNow();
  return luck && (!got || got[0][0] !== "r") && t.roll[0] > 0.75 && t.roll[0] < 0.75 + luck * 0.012 ? ["r0", 1, "B"] : got;
};
const luckPool = fishPool;
fishPool = function (water) { return luckPool(water).map(([id, odds, rare]) => [id, rare >= 3 ? odds * (1 + 0.2 * luckNow()) : odds, rare]); };
const sharpCost = pitCost;
pitCost = () => Math.max(1, sharpCost() - (s.homes.sharp === s.day ? 1 : 0));

// --- The barn ---
function barnMilk() {
  if (s.energy < 6) return say("ต้องมีพลังงาน 6 ถึงจะช่วยรีดนมได้");
  if (!roomFor("bag", "milk", 2)) return say(bagFullText);
  tradeGame("vet", "ช่วยรีดนม", "ดอกคูนยืนนิ่งให้แล้ว บีบให้เป็นจังหวะ", (stars) => {
    roomMark("barnmilk"); s.energy = Math.max(0, s.energy - 6); s.t = Math.min(1019, s.t + 30);
    const got = spotGive("milk", stars > 1 ? 2 : 1, stars > 2 ? "B" : "C"), n = metWho("ลิน") ? addRel("ลิน", 1) : 0;
    return ["ลินบอกให้เอากลับไปได้ • ได้" + got, "พลังงาน −6" + (n ? " • หัวใจลิน +" + n : "")];
  });
  hallWords("🥛 ช่วยรีดนม", ["มือซ้าย", "มือขวา", "รีดให้หมด"], "🥛", () => panel.close());
}
function barnHay() {
  if (s.energy < 3) return say("หมดแรงแล้ว พักก่อนนะ");
  roomMark("barnhay"); s.energy -= 3; s.t = Math.min(1019, s.t + 10); const n = metWho("ลิน") ? addRel("ลิน", 1) : 0; save(); tone(180, 0.3, "triangle"); tone(150, 0.4, "triangle", 0.25);
  say("🌾 " + barnCows[s.day % 3].name + "กินหญ้าจากมือคุณ มอออ~" + (n ? " • หัวใจลิน +1" : ""));
}
