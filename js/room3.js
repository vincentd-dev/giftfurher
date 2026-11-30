import { sound } from "./sound.js";
import { saveState } from "./storage.js";

export function initRoom3({ state }) {
  const container = document.getElementById("cleanup-items");
  const canvas = document.getElementById("room3-cats-canvas");
  const ctx = canvas.getContext("2d");

  const clutter = [
    "🧶 Fluffy Pink Yarn Ball",
    " cushions & Cozy Blanket",
    "🍵 Strawberry Milk Cup",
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
        btn.style.opacity = "0";
        btn.style.transform = "scale(0.85)";
        setTimeout(() => btn.classList.add("hidden"), 250);
        clearedCount++;
        if (clearedCount >= clutter.length - 1) {
          container.querySelector(".secret-paper-btn")?.classList.remove("hidden");
        }
      } else {
        state.room3PaperFound = true;
        saveState(state);
        sound.playNotify();
        alert("You found the hidden paper code: GRETEL&CLEINE — enter it in your Pink Key Menu!");
      }
    });

    container.appendChild(btn);
  });

  // Roaming cats that chase and occasionally jump on top of the cursor
  let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  const cats = [
    { x: 140, y: 220, vx: 1.5, vy: 1.1, pounceTimer: 0, label: "🐱" },
    { x: 420, y: 340, vx: -1.3, vy: 1.4, pounceTimer: 0, label: "🐈" },
    { x: 680, y: 190, vx: 1.1, vy: -1.5, pounceTimer: 0, label: "🐾" }
  ];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  function animateCats() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const room3Active = document.getElementById("room-3")?.classList.contains("active-view");

    if (room3Active) {
      ctx.font = "28px serif";
      cats.forEach((cat) => {
        const dx = mouse.x - cat.x;
        const dy = mouse.y - cat.y;
        const dist = Math.hypot(dx, dy);

        // Common chance to jump right onto the cursor when nearby
        if (dist < 150 && Math.random() < 0.025) {
          cat.pounceTimer = 38;
        }

        if (cat.pounceTimer > 0) {
          cat.x += (mouse.x - cat.x) * 0.22;
          cat.y += (mouse.y - cat.y) * 0.22;
          cat.pounceTimer--;
        } else {
          cat.x += cat.vx + (dx / Math.max(dist, 1)) * 0.55;
          cat.y += cat.vy + (dy / Math.max(dist, 1)) * 0.55;
          if (cat.x < 30 || cat.x > canvas.width - 30) cat.vx *= -1;
          if (cat.y < 70 || cat.y > canvas.height - 30) cat.vy *= -1;
        }

        const bounceY = cat.pounceTimer > 0 ? -12 : Math.sin(Date.now() / 180 + cat.x) * 4;
        ctx.fillText(cat.label, cat.x - 14, cat.y + bounceY);
      });
    }

    requestAnimationFrame(animateCats);
  }

  requestAnimationFrame(animateCats);
}