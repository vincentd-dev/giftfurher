import { sound } from "./sound.js";

export function initRoom2({ onProceedToRoom3 }) {
  const stage = document.getElementById("room2-stage");
  const enterRoom3Btn = document.getElementById("enter-room3-btn");

  if (stage) {
    stage.innerHTML = "";
    stage.classList.add("hidden");
  }

  enterRoom3Btn?.addEventListener("click", () => {
    sound.playSelect();
    onProceedToRoom3?.();
  });
}