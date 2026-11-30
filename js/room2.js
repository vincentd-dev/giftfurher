// js/room2.js
const ROBLOX_URL =
  "https://www.roblox.com/share?code=b7da6cf12a70ab45a9fb344161a1f3af&type=ExperienceDetails&stamp=1796046423688";

export function initRoom2() {
  const linkEl = document.getElementById("roblox-link");
  if (linkEl) {
    linkEl.href = ROBLOX_URL;
  }
}