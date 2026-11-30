// js/room4.js
const DISCORD_URL = "https://discord.gg/g8vS8U9QD";

export function initRoom4() {
  const linkEl = document.getElementById("discord-link");
  if (linkEl) {
    linkEl.href = DISCORD_URL;
  }
}