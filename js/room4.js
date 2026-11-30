import { sound } from "./sound.js";

export function initRoom4({ onProceedToRoom5 }) {
  const room4 = document.getElementById("room-4");
  const card = room4?.querySelector(".dungeon-card");
  if (!room4 || !card) return;

  // Rising arcane dungeon embers canvas
  const canvas = document.createElement("canvas");
  canvas.className = "room-ambient-canvas";
  room4.prepend(canvas);
  const ctx = canvas.getContext("2d");

  const embers = Array.from({ length: 34 }, () => ({
    x: Math.random() * 900,
    y: Math.random() * 520,
    r: 1.5 + Math.random() * 2.8,
    vy: -0.45 - Math.random() * 0.75,
    sway: Math.random() * Math.PI * 2,
    hue: Math.random() > 0.35 ? "175, 120, 255" : "255, 110, 185"
  }));

  function resize() {
    canvas.width = room4.clientWidth || 900;
    canvas.height = room4.clientHeight || 520;
  }
  window.addEventListener("resize", resize);
  resize();

  function renderEmbers() {
    if (room4.classList.contains("active-view")) {
      if (canvas.width !== room4.clientWidth && room4.clientWidth > 0) resize();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      embers.forEach((p) => {
        p.y += p.vy;
        p.x += Math.sin(Date.now() / 650 + p.sway) * 0.45;
        if (p.y < -12) {
          p.y = canvas.height + 12;
          p.x = Math.random() * canvas.width;
        }
        const alpha = 0.25 + (Math.sin(Date.now() / 420 + p.sway) + 1) * 0.25;
        ctx.fillStyle = `rgba(${p.hue}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    requestAnimationFrame(renderEmbers);
  }
  requestAnimationFrame(renderEmbers);

  // Quick RPG flow checklist inside Room 4
  const stepsInfo = document.createElement("ul");
  stepsInfo.style.cssText = "margin:0.85rem 0 0.4rem 1.2rem;line-height:1.65;color:#d6c8eb;font-size:0.92rem;";
  stepsInfo.innerHTML = `
    <li>Use <code>/getDungeonKey</code> and choose <strong>Mage</strong>, <strong>Fighter</strong>, or <strong>Archer</strong>.</li>
    <li>Enter <code>#fight-here</code> with <code>/useKey</code>, defeat 10 mobs &amp; upgrade your gear to earn the <strong>BOSS KEY</strong>.</li>
    <li>Challenge <strong>Simimator</strong> in <code>#the-enemy-is-here-bansot</code> to claim code <strong>DECEMBER2026</strong>.</li>
  `;
  card.insertBefore(stepsInfo, card.querySelector(".quest-actions"));

  // Progression button to Room 5
  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "anim-btn secondary-btn";
  nextBtn.style.marginTop = "0.9rem";
  nextBtn.textContent = "Proceed to Room 5 (Final Chest) →";
  nextBtn.addEventListener("click", () => {
    sound.playSelect();
    onProceedToRoom5();
  });
  card.appendChild(nextBtn);
}