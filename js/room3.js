// js/room3.js
import { sound } from "./sound.js";
import { saveState } from "./storage.js";

export function initRoom3({ state }) {
  const container = document.getElementById("cleanup-items");
  const canvas = document.getElementById("room3-cats-canvas");
  const ctx = canvas?.getContext("2d");
  if (!container) return;

  const clutter = [
    "🧶 Fluffy Pink Yarn Ball",
    "🛋️ Cushions & Cozy Blanket",
    "🍓 Strawberry Milk Cup",
    "💌 Folded Pink Paper"
  ];

  let clearedCount = 0;
  container.innerHTML = "";

  clutter.forEach((label, idx) => {
    const isLast = idx === clutter.length - 1;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = isLast ? "secret-paper-btn hidden" : "clutter-item";
    btn.textContent = isLast ? "📄 Secret Paper: GRETEL&CLEINE" : label;

    btn.addEventListener("click", () => {
      sound.playSelect();
      if (!isLast) {
        btn.classList.add("hidden");
        clearedCount += 1;
        if (clearedCount >= clutter.length - 1) {
          container.querySelector(".secret-paper-btn")?.classList.remove("hidden");
        }
      } else {
        state.room3PaperFound = true;
        saveState(state);
        sound.playNotify();
        alert("Code found: GRETEL&CLEINE");
      }
    });

    container.appendChild(btn);
  });

  if (canvas && ctx) {
    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    const cats = [
      { x: 160, y: 240, vx: 1.4, vy: 1.1, pounceTimer: 0, label: "🐱" },
      { x: 460, y: 320, vx: -1.2, vy: 1.3, pounceTimer: 0, label: "🐈" }
    ];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);
    resize();

    function animateCats() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (document.getElementById("room-3")?.classList.contains("active-view")) {
        ctx.font = "26px serif";
        cats.forEach((cat) => {
          const dx = mouse.x - cat.x;
          const dy = mouse.y - cat.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && Math.random() < 0.02) cat.pounceTimer = 30;
          if (cat.pounceTimer > 0) {
            cat.x += (mouse.x - cat.x) * 0.2;
            cat.y += (mouse.y - cat.y) * 0.2;
            cat.pounceTimer -= 1;
          } else {
            cat.x += cat.vx + (dx / Math.max(dist, 1)) * 0.4;
            cat.y += cat.vy + (dy / Math.max(dist, 1)) * 0.4;
            if (cat.x < 30 || cat.x > canvas.width - 30) cat.vx *= -1;
            if (cat.y < 70 || cat.y > canvas.height - 30) cat.vy *= -1;
          }
          ctx.fillText(cat.label, cat.x - 13, cat.y);
        });
      }
      requestAnimationFrame(animateCats);
    }
    requestAnimationFrame(animateCats);
  }
}