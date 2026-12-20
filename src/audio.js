const SRC = "/audio/bgm_music_wrapped.mp3";
const VOLUME = 0.4;
const FADE_MS = 2000;

let audio = null;
let fade = 0;
let listening = false;

function play() {
  if (!audio || !audio.paused) return;
  cancelAnimationFrame(fade);
  audio.volume = 0;
  audio
    .play()
    .then(() => {
      const began = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - began) / FADE_MS);
        audio.volume = VOLUME * t;
        if (t < 1) fade = requestAnimationFrame(step);
      };
      fade = requestAnimationFrame(step);
    })
    .catch(() => {

    });
}

export function startMusic() {
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
    audio.loop = true;
    audio.src = SRC;
  }
  play();
  if (listening) return;
  listening = true;

  const resume = () => {
    if (!document.hidden) play();
  };
  document.addEventListener("visibilitychange", resume);
  document.addEventListener("pointerdown", resume);
  document.addEventListener("keydown", resume);
}
