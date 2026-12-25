// Title screen life (from astra's BaanNa-Title-Motion prototype) and title music.
// - The canvas repaints title_bg.webp with the farmer waving, the dog wagging, two blinks
//   and falling golden-shower petals. title_plate.webp is the same scene without arm, tail
//   and open eyes, used to patch under the moving parts.
// - BaanNa-ChaCha loops while the title is open and fades out when the game starts.
// Reduced motion keeps the still CSS background; muting is remembered in localStorage.
const titleArt = { base: new Image(), plate: new Image(), ready: false, frame: 0, start: 0 };
const titleMusic = { audio: null, wanted: false };

titleArt.base.src = "assets/title_bg.webp";
titleArt.plate.src = "assets/title_plate.webp";
Promise.all([titleArt.base.decode(), titleArt.plate.decode()])
  .then(() => { titleArt.ready = true; titleMotion(); })
  .catch(() => {});

function titleCanvas() {
  const el = titleLayer();
  let c = el.querySelector("#titleArt");
  if (!c) {
    c = document.createElement("canvas");
    c.id = "titleArt";
    c.width = 1672;
    c.height = 941;
    c.setAttribute("aria-hidden", "true");
  }
  if (c.parentNode !== el) el.prepend(c);
  return c;
}
// Same placement as the CSS background: cover at 63% in landscape, 56dvh at 84% / 14dvh in portrait.
function fitTitleArt(c) {
  const w = innerWidth, h = innerHeight, tall = h >= w;
  const k = tall ? h * 0.56 / 941 : Math.max(w / 1672, h / 941);
  Object.assign(c.style, {
    width: 1672 * k + "px", height: 941 * k + "px",
    left: (w - 1672 * k) * (tall ? 0.84 : 0.63) + "px",
    top: (tall ? h * 0.14 : (h - 941 * k) / 2) + "px",
  });
  c.classList.toggle("tall", tall);
}
function paintTitle(ctx, t) {
  const { base, plate } = titleArt, tau = 2 * Math.PI, sin = Math.sin;
  const part = (path, x, y, angle) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.translate(-x, -y);
    ctx.clip(new Path2D(path)); ctx.drawImage(base, 0, 0, 1672, 941); ctx.restore();
  };
  const patch = (path) => { ctx.save(); ctx.clip(new Path2D(path)); ctx.drawImage(plate, 0, 0, 1672, 941); ctx.restore(); };
  const arm = "M1001 353 Q1015 340 1036 344 Q1069 390 1031 420 Q1010 417 1001 353Z";
  const hand = "M1001 358 Q989 350 980 331 L965 316 Q958 305 968 304 Q972 303 987 319 L974 293 Q970 281 981 282 Q986 282 998 307 L989 280 Q987 267 998 269 Q1004 270 1014 302 L1013 276 Q1015 263 1026 270 L1032 313 Q1042 287 1053 297 Q1057 301 1048 318 Q1047 339 1035 349 Q1023 360 1001 358Z";
  const tail = "M1467 777 Q1507 751 1470 715 Q1490 706 1507 718 L1504 711 Q1539 730 1531 772 L1536 765 Q1534 801 1480 811 Q1479 790 1467 777Z";
  ctx.drawImage(base, 0, 0, 1672, 941);
  patch("M950 299 L973 275 L987 263 L1031 262 L1036 294 L1050 290 L1057 301 L1050 331 L1039 349 L1046 360 L1010 385 L997 357 L978 336Z");
  patch("M1466 777 Q1501 749 1465 712 L1508 701 L1548 740 L1544 802 L1480 816 Q1480 794 1466 777Z");
  const u = t % 4, a = u < 2.4 ? 0.115 * sin(tau * u * 1.25) * sin(Math.PI * u / 2.4) : 0;
  ctx.save(); ctx.translate(1029, 412); ctx.rotate(a); ctx.translate(-1029, -412);
  part(arm, 0, 0, 0); part(hand, 1019, 349, a * 1.9); ctx.restore();
  part(tail, 1476, 792, 0.35 * sin(t * tau * 1.75) * (0.73 + 0.26 * sin(t * tau / 4)) + 0.08);
  const blink = Math.max(0, 1 - Math.min(...[1.22, 3.7, 4.06, 6.75].map((v) => Math.abs(v - t))) / 0.115);
  if (blink > 0) {
    ctx.globalAlpha = Math.min(1, blink * 2);
    patch("M1097 237 Q1140 230 1167 253 L1163 305 L1098 295Z M1202 254 L1272 259 L1269 322 L1204 318Z");
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 26; i++) {
    const v = (t / 8 + i * 0.618034) % 1, phase = t * tau / 4 + i * 3.8;
    const x = [85, 145, 1510, 1020, 1570, 175][i % 6] + v * 265 + 62 * sin(phase * 0.5) + (i % 5) * 18;
    const y = 45 + v * 915 + 14 * sin(phase);
    ctx.save(); ctx.translate(x, y); ctx.rotate(phase + v * 6.28);
    ctx.globalAlpha = Math.min(1, v * 12, (1 - v) * 8);
    ctx.scale(0.65 + 0.34 * sin(phase * 1.5), 0.65 + (i % 3) * 0.2);
    for (let j = 0; j < (i % 4 ? 1 : 5); j++) {
      ctx.rotate(tau / 5);
      const g = ctx.createLinearGradient(0, 0, 0, 17);
      g.addColorStop(0, "#ed8e00"); g.addColorStop(0.6, "#ffd416"); g.addColorStop(1, "#fff084");
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 9, 6, 10, 0.22, 0, tau); ctx.fill();
    }
    ctx.restore();
  }
}
const titleStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function titleMotion() {
  cancelAnimationFrame(titleArt.frame);
  const el = document.getElementById("title");
  if (!titleArt.ready || !titleShown || !el || el.hidden || titleStill()) return;
  const c = titleCanvas(), ctx = c.getContext("2d");
  fitTitleArt(c);
  el.classList.add("moving");
  const step = (ms) => {
    if (!titleShown || el.hidden) return;
    if (!titleArt.start) titleArt.start = ms;
    paintTitle(ctx, ((ms - titleArt.start) / 1000) % 8);
    titleArt.frame = requestAnimationFrame(step);
  };
  titleArt.frame = requestAnimationFrame(step);
}
addEventListener("resize", () => { const c = document.getElementById("titleArt"); if (c && titleShown) fitTitleArt(c); });

// Music. Browsers only allow sound after a tap or key, so the first gesture on the title starts it.
const titleMuted = () => localStorage.baanNaTitleMute === "1";
function titleAudio() {
  if (!titleMusic.audio) {
    const a = new Audio();
    a.src = a.canPlayType('audio/ogg; codecs="vorbis"') ? "assets/audio/BaanNa-ChaCha.ogg" : "assets/audio/BaanNa-ChaCha.m4a";
    a.loop = true;
    a.preload = "auto";
    a.volume = 0.55 * soundVolume();
    titleMusic.audio = a;
  }
  return titleMusic.audio;
}
function playTitleMusic() {
  if (!titleShown || titleMuted()) return;
  const a = titleAudio();
  clearInterval(titleMusic.fade);
  a.volume = 0.55 * soundVolume();
  if (a.paused) a.play().then(() => { titleMusic.wanted = false; }).catch(() => { titleMusic.wanted = true; });
}
function stopTitleMusic(fade) {
  const a = titleMusic.audio;
  titleMusic.wanted = false;
  if (!a || a.paused) return;
  clearInterval(titleMusic.fade);
  if (!fade) { a.pause(); return; }
  // By the clock, so a busy phone still finishes on time.
  const from = a.volume, began = performance.now();
  titleMusic.fade = setInterval(() => {
    a.volume = Math.max(0, from * (1 - (performance.now() - began) / 400));
    if (a.volume <= 0) { clearInterval(titleMusic.fade); a.pause(); a.currentTime = 0; a.volume = 0.55 * soundVolume(); }
  }, 40);
}
for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => {
  if (titleShown && !titleMuted() && (titleMusic.wanted || !titleMusic.audio || titleMusic.audio.paused)) playTitleMusic();
}, true);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopTitleMusic(false);
  else if (titleShown) playTitleMusic();
});
function titleSoundButton() {
  const b = titleButton("", () => {
    localStorage.baanNaTitleMute = titleMuted() ? "0" : "1";
    if (titleMuted()) stopTitleMusic(false); else playTitleMusic();
    show();
  }, "titleSound");
  const show = () => {
    b.textContent = titleMuted() ? "🔇" : "🔊";
    b.setAttribute("aria-label", titleMuted() ? "เปิดเพลง" : "ปิดเพลง");
  };
  show();
  return b;
}

const showTitleStill = showTitle;
showTitle = function () {
  showTitleStill();
  const el = titleLayer();
  el.append(titleSoundButton());
  titleMotion();
  playTitleMusic();
};
const titlePageStill = titlePage;
titlePage = function (heading, back) {
  cancelAnimationFrame(titleArt.frame);
  const page = titlePageStill(heading, back);
  titleLayer().classList.remove("moving");
  titleLayer().append(titleSoundButton());
  return page;
};
const enterGameStill = enterGame;
enterGame = function () {
  cancelAnimationFrame(titleArt.frame);
  stopTitleMusic(true);
  enterGameStill();
};

if (!sessionStorage.baanNaInGame) showTitle();
