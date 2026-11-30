// js/transitions.js
import { sound } from "./sound.js";

const overlay = document.getElementById("transition-overlay");
const flashLayer = document.getElementById("flash-layer");
const canvas = document.getElementById("transition-canvas");
const promptBox = document.getElementById("transition-prompt");
const ctx = canvas?.getContext("2d");

function resizeCanvas() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

export function playFlashSlideTransition(onMidpoint) {
  sound.playWhoosh();
  overlay?.classList.add("active-transition");
  if (flashLayer) {
    flashLayer.classList.remove("flash-bang");
    void flashLayer.offsetWidth;
    flashLayer.classList.add("flash-bang");
  }

  setTimeout(() => {
    onMidpoint?.();
  }, 180);

  setTimeout(() => {
    overlay?.classList.remove("active-transition");
  }, 600);
}

export function playDungeonTransition(onComplete) {
  if (!canvas || !ctx) {
    onComplete?.();
    return;
  }
  sound.playWhoosh();
  overlay?.classList.add("active-transition");
  let frame = 0;
  const maxFrames = 36;

  function step() {
    frame += 1;
    const progress = frame / maxFrames;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = `rgba(12, 8, 18, ${Math.min(0.95, progress * 1.3)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (frame < maxFrames) {
      requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      overlay?.classList.remove("active-transition");
      onComplete?.();
    }
  }
  requestAnimationFrame(step);
}

export function playWebcamHighFiveTransition(onComplete) {
  if (!canvas || !ctx || !promptBox) {
    onComplete?.();
    return;
  }

  overlay?.classList.add("active-transition");
  promptBox.classList.remove("hidden");
  promptBox.innerHTML = `
    <strong>High Five Transition</strong>
    <span>Tap below to continue to Room 2.</span>
    <button id="fallback-highfive-btn" class="anim-btn primary-btn" type="button">High Five! ✋</button>
  `;

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    promptBox.classList.add("hidden");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    playFlashSlideTransition(() => {
      overlay?.classList.remove("active-transition");
      onComplete?.();
    });
  };

  document.getElementById("fallback-highfive-btn")?.addEventListener("click", () => {
    sound.playUnlock();
    setTimeout(finish, 250);
  });
}