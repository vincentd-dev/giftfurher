import { sound } from "./sound.js";

export function initRoom1({ onProceedToRoom2 }) {
  const room1 = document.getElementById("room-1");
  const header = room1?.querySelector(".room-header");
  if (!room1 || !header) return;

  // Ambient floating warm dust motes canvas
  const canvas = document.createElement("canvas");
  canvas.className = "room-ambient-canvas";
  room1.prepend(canvas);
  const ctx = canvas.getContext("2d");

  const motes = Array.from({ length: 28 }, () => ({
    x: Math.random() * 900,
    y: Math.random() * 600,
    r: 1.2 + Math.random() * 2.4,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -0.15 - Math.random() * 0.35,
    phase: Math.random() * Math.PI * 2
  }));

  function resize() {
    canvas.width = room1.clientWidth || 900;
    canvas.height = room1.clientHeight || 600;
  }
  window.addEventListener("resize", resize);
  resize();

  function renderMotes() {
    if (room1.classList.contains("active-view")) {
      if (canvas.width !== room1.clientWidth && room1.clientWidth > 0) resize();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      motes.forEach((m) => {
        m.x += m.vx + Math.sin(Date.now() / 1200 + m.phase) * 0.18;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = canvas.height + 10;
          m.x = Math.random() * canvas.width;
        }
        if (m.x < -10) m.x = canvas.width + 10;
        if (m.x > canvas.width + 10) m.x = -10;

        const alpha = 0.22 + (Math.sin(Date.now() / 700 + m.phase) + 1) * 0.18;
        ctx.fillStyle = `rgba(255, 214, 165, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    requestAnimationFrame(renderMotes);
  }
  requestAnimationFrame(renderMotes);

  // Subtle 3D cursor tilt on TV frame & CD cards
  room1.addEventListener("mousemove", (e) => {
    const card = e.target.closest(".cd-disc-card, .tv-frame");
    room1.querySelectorAll(".tilt-card").forEach((el) => {
      if (el !== card) el.style.transform = "";
    });
    if (!card) return;
    card.classList.add("tilt-card");
    const rect = card.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    card.style.transform = `perspective(500px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(1.03)`;
  });

  room1.addEventListener("mouseleave", () => {
    room1.querySelectorAll(".tilt-card").forEach((el) => (el.style.transform = ""));
  });

  // Progression trigger to Room 2 (High-Five Gate)
  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "anim-btn primary-btn";
  nextBtn.style.marginTop = "0.7rem";
  nextBtn.textContent = "Continue to Room 2 (High-Five Gate) →";
  nextBtn.addEventListener("click", () => {
    sound.playSelect();
    onProceedToRoom2();
  });
  header.appendChild(nextBtn);
}