// website/js/room5.js
import { sound } from "./sound.js";
import { saveState } from "./storage.js";

const FINAL_LETTER_TITLE = "Letter 21 — Final Letter";
const FINAL_LETTER_TEXT = `PASTE LETTER #21 HERE (YOUR 21ST & FINAL LETTER FOR HER).`;

export function initRoom5({ state }) {
  const chestBox = document.getElementById("room5-chest");
  const keyCountEl = document.getElementById("chest-key-count");
  const rewardPanel = document.getElementById("room5-reward");
  const openLetterBtn = document.getElementById("open-final-letter-btn");
  const modal = document.getElementById("letter-modal");
  const modalTitle = document.getElementById("letter-title");
  const modalBody = document.getElementById("letter-body");

  if (!state.keys.some((k) => k.id === "finale-star-key")) {
    state.keys.push({
      id: "finale-star-key",
      name: "Room 5 Star Key",
      variant: "star-gold",
      targetRoom: "5"
    });
    saveState(state);
  }

  function updateChestUI() {
    const count = state.chestKeysPlaced.length;
    keyCountEl.textContent = String(count);
    if (count >= 5) {
      chestBox.classList.add("unlock-burst");
      rewardPanel.classList.remove("hidden");
    }
  }

  function handleChestDrop(keyId) {
    if (!state.chestKeysPlaced.includes(keyId)) {
      state.chestKeysPlaced.push(keyId);
      saveState(state);
      sound.playUnlock();
      updateChestUI();
    }
  }

  openLetterBtn?.addEventListener("click", () => {
    sound.playSelect();
    if (modalTitle) modalTitle.textContent = FINAL_LETTER_TITLE;
    if (modalBody) modalBody.textContent = FINAL_LETTER_TEXT;
    modal?.classList.remove("hidden");
  });

  updateChestUI();
  return { handleChestDrop };
}