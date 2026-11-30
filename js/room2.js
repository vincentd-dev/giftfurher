import { sound } from "./sound.js";

export function initRoom2({ onProceedToRoom3 }) {
  const stage = document.getElementById("room2-stage");
  const critters = [
    { emoji: "🐰", name: "Strawberry Bunny", note: "10 CDs spun in Room 1!" },
    { emoji: "🐱", name: "Blossom Kitty", note: "10 songs played for you!" },
    { emoji: "🌸", name: "Petal Bunny", note: "10 letters written with love!" },
    { emoji: "🎀", name: "Ribbon Cat", note: "Code 101010 unlocked the Bunny Key!" }
  ];

  stage.innerHTML = "";
  critters.forEach((c) => {
    const card = document.createElement("div");
    card.className = "critter-card";
    card.innerHTML = `
      <div class="cute-critter" style="font-size:2.3rem;">${c.emoji}</div>
      <h4>${c.name}</h4>
      <p style="font-size:0.84rem;margin-top:0.35rem;">${c.note}</p>
    `;
    card.addEventListener("click", () => {
      sound.playSelect();
      card.style.transform = "scale(1.08) rotate(-2deg)";
      setTimeout(() => (card.style.transform = ""), 260);
    });
    stage.appendChild(card);
  });

  const nextWrap = document.createElement("div");
  nextWrap.style.gridColumn = "1 / -1";
  nextWrap.style.textAlign = "center";
  nextWrap.innerHTML = `<button id="enter-room3-btn" class="anim-btn primary-btn" type="button">Enter Room 3 (Pink Cozy Lounge) →</button>`;
  stage.appendChild(nextWrap);

  document.getElementById("enter-room3-btn")?.addEventListener("click", () => {
    sound.playSelect();
    onProceedToRoom3();
  });
}