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
    if (onMidpoint) onMidpoint();
  }, 190);

  setTimeout(() => {
    overlay?.classList.remove("active-transition");
  }, 680);
}

export function playDungeonTransition(onComplete) {
  if (!canvas || !ctx) {
    if (onComplete) onComplete();
    return;
  }
  sound.playWhoosh();
  overlay?.classList.add("active-transition");
  let frame = 0;
  const maxFrames = 45;

  function step() {
    frame += 1;
    const progress = frame / maxFrames;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = `rgba(12, 8, 18, ${Math.min(0.96, progress * 1.3)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#9d6bff";
    ctx.lineWidth = 4;
    const radius = Math.max(20, (1 - progress) * Math.max(canvas.width, canvas.height) * 0.6);
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, radius, 0, Math.PI * 2);
    ctx.stroke();

    if (frame < maxFrames) {
      requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      overlay?.classList.remove("active-transition");
      if (onComplete) onComplete();
    }
  }
  requestAnimationFrame(step);
}

export function playWebcamHighFiveTransition(onComplete) {
  if (!canvas || !ctx || !promptBox) {
    if (onComplete) onComplete();
    return;
  }

  overlay?.classList.add("active-transition");
  promptBox.classList.remove("hidden");
  promptBox.innerHTML = `
    <strong>High Five the Stick Figure!</strong>
    <span>Allow webcam access &amp; raise your hand in the target circle, or tap below if camera is unavailable.</span>
    <button id="fallback-highfive-btn" class="anim-btn primary-btn" type="button">High Five! ✋</button>
  `;

  let stream = null;
  let videoEl = null;
  let done = false;
  let stickX = -60;
  let handRaised = false;
  let prevFrameData = null;

  const finish = () => {
    if (done) return;
    done = true;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    promptBox.classList.add("hidden");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    playFlashSlideTransition(() => {
      overlay?.classList.remove("active-transition");
      if (onComplete) onComplete();
    });
  };

  document.getElementById("fallback-highfive-btn")?.addEventListener("click", () => {
    handRaised = true;
    sound.playUnlock();
    setTimeout(finish, 420);
  });

  if (navigator.mediaDevices?.getUserMedia) {
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: false })
      .then((mediaStream) => {
        if (done) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = mediaStream;
        videoEl = document.createElement("video");
        videoEl.srcObject = stream;
        videoEl.muted = true;
        videoEl.playsInline = true;
        videoEl.play().catch(() => {});
      })
      .catch(() => {});
  }

  const offCanvas = document.createElement("canvas");
  offCanvas.width = 64;
  offCanvas.height = 48;
  const offCtx = offCanvas.getContext("2d");

  function render() {
    if (done) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(18, 12, 26, 0.88)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    if (videoEl && videoEl.readyState >= 2) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.translate(centerX + 160, centerY - 120);
      ctx.scale(-1, 1);
      ctx.drawImage(videoEl, 0, 0, 320, 240);
      ctx.restore();

      offCtx.drawImage(videoEl, 0, 0, 64, 48);
      const data = offCtx.getImageData(0, 0, 64, 48).data;
      if (prevFrameData && !handRaised) {
        let diff = 0;
        for (let i = 0; i < data.length; i += 16) {
          diff += Math.abs(data[i] - prevFrameData[i]);
        }
        if (diff > 18000 && stickX >= centerX - 45) {
          handRaised = true;
          sound.playUnlock();
          setTimeout(finish, 450);
        }
      }
      prevFrameData = data;
    }

    if (stickX < centerX - 40) stickX += 5;
    const armLift = handRaised ? -48 : Math.sin(Date.now() / 160) * 8 - 25;

    ctx.strokeStyle = "#ff9ec9";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(stickX, centerY - 45, 18, 0, Math.PI * 2);
    ctx.moveTo(stickX, centerY - 27);
    ctx.lineTo(stickX, centerY + 32);
    ctx.moveTo(stickX, centerY + 32);
    ctx.lineTo(stickX - 18, centerY + 72);
    ctx.moveTo(stickX, centerY + 32);
    ctx.lineTo(stickX + 18, centerY + 72);
    ctx.moveTo(stickX, centerY - 12);
    ctx.lineTo(stickX - 24, centerY + 14);
    ctx.moveTo(stickX, centerY - 12);
    ctx.lineTo(stickX + 34, centerY + armLift);
    ctx.stroke();

    ctx.strokeStyle = handRaised ? "#6bffb8" : "#ff5ca8";
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(stickX + 42, centerY - 48, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}