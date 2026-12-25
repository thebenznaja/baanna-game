// Farm music: OST 05 "รำวงริมทุ่ง" (BaanNa-Meadow) loops while playing, as a stand-in until
// the game has music per place and season. It is quieter inside buildings, pauses when the
// tab is hidden or the title is open, and can be turned off in the farm menu or title settings.
const farmMusic = { audio: null, wanted: false, out: 0.4, inside: 0.16 };
const farmMuted = () => localStorage.baanNaFarmMute === "1";
function farmAudio() {
  if (!farmMusic.audio) {
    const a = new Audio();
    a.src = a.canPlayType('audio/ogg; codecs="vorbis"') ? "assets/audio/BaanNa-Meadow.ogg" : "assets/audio/BaanNa-Meadow.m4a";
    a.loop = true;
    a.preload = "auto";
    a.volume = 0;
    farmMusic.audio = a;
  }
  return farmMusic.audio;
}
const farmMusicTarget = () => (typeof room !== "undefined" && room >= 0 ? farmMusic.inside : farmMusic.out) * soundVolume();
function playFarmMusic() {
  if (titleShown || farmMuted() || document.hidden) return;
  const a = farmAudio();
  if (a.paused) a.play().then(() => { farmMusic.wanted = false; }).catch(() => { farmMusic.wanted = true; });
}
function stopFarmMusic() {
  farmMusic.wanted = false;
  if (farmMusic.audio && !farmMusic.audio.paused) farmMusic.audio.pause();
}
// Ease the volume toward outdoors or indoors; also stops the music behind the title.
setInterval(() => {
  const a = farmMusic.audio;
  if (!a || a.paused) return;
  if (titleShown || farmMuted()) return stopFarmMusic();
  const goal = farmMusicTarget(), v = a.volume;
  a.volume = Math.abs(goal - v) < 0.03 ? goal : v + Math.sign(goal - v) * 0.03;
}, 100);
for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => {
  if (!titleShown && !farmMuted() && (farmMusic.wanted || !farmMusic.audio || farmMusic.audio.paused)) playFarmMusic();
}, true);
document.addEventListener("visibilitychange", () => { if (document.hidden) stopFarmMusic(); else playFarmMusic(); });
function setFarmMusic(on) {
  localStorage.baanNaFarmMute = on ? "0" : "1";
  if (on) playFarmMusic(); else stopFarmMusic();
}

const enterGameQuiet = enterGame;
enterGame = function () {
  enterGameQuiet();
  setTimeout(playFarmMusic, 500); // after the title tune has faded
};
// Farm menu: the music switch sits next to the sound-effects switch (#vol). The menu closes on
// any click inside it, so the label is refreshed each time the menu opens.
const musicLabel = () => (farmMuted() ? "🎵 เพลงในสวน: ปิด" : "🎵 เพลงในสวน: เปิด");
const musicBtn = document.createElement("button");
musicBtn.id = "musicBtn";
musicBtn.onclick = () => { setFarmMusic(farmMuted()); musicBtn.textContent = musicLabel(); };

const farmMenuQuiet = farmMenu;
farmMenu = function () {
  musicBtn.textContent = musicLabel();
  farmMenuQuiet();
  const vol = extras.querySelector("#vol");
  if (vol) vol.after(musicBtn); else extras.append(musicBtn);
};
const titleSettingsQuiet = titleSettings;
titleSettings = function () {
  titleSettingsQuiet();
  const paper = document.querySelector("#title article");
  const row = (label, get, set) => {
    const r = document.createElement("div");
    r.className = "row";
    const text = document.createElement("span");
    const b = titleButton("", () => { set(!get()); show(); });
    const show = () => { text.textContent = label; b.textContent = get() ? "เปิด" : "ปิด"; };
    show();
    r.append(text, b);
    return r;
  };
  paper.prepend(
    row("เพลงหน้าเริ่มเกม", () => !titleMuted(), (on) => { localStorage.baanNaTitleMute = on ? "0" : "1"; on ? playTitleMusic() : stopTitleMusic(false); }),
    row("เพลงในสวน (รำวงริมทุ่ง)", () => !farmMuted(), (on) => { localStorage.baanNaFarmMute = on ? "0" : "1"; }),
  );
};
