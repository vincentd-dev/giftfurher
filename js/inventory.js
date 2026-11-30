import { sound } from "./sound.js";
import { saveState } from "./storage.js";

// Placeholder metadata until final clues/labels are finalized
export const CODE_REWARDS = {
  "2007": {
    keyId: "cupid-fairy-key",
    keyName: "Pink Cupid Fairy Key",
    emoji: "🧚‍♀️🗝️",
    targetRoom: "1",
    message: "Pink Cupid Fairy Key unlocked! Drag it onto the silhouette gate lock."
  },
  "101010": {
    keyId: "bunny-gate-key",
    keyName: "101010 Bunny Key",
    emoji: "🐰🗝️",
    targetRoom: "2",
    message: "Code 101010 accepted! Bunny Key added to your inventory."
  },
  "GRETEL&CLEINE": {
    keyId: "kitty-cozy-key",
    keyName: "Gretel & Cleine Key",
    emoji: "🐱🗝️",
    targetRoom: "4",
    message: "Code GRETEL&CLEINE accepted! Dungeon Key added to your inventory."
  },
  "DECEMBER2026": {
    keyId: "simimator-boss-key",
    keyName: "Simimator Boss Key",
    emoji: "👑🗝️",
    targetRoom: "5",
    message: "Code DECEMBER2026 accepted! Final Room Key added to your inventory."
  }
};

export function initInventory({ state, onUnlockRoom, onChestProgress }) {
  const drawer = document.getElementById("inventory-drawer");
  const toggleBtn = document.getElementById("toggle-inventory-btn");
  const closeBtn = document.getElementById("close-inventory-btn");
  const codeForm = document.getElementById("code-form");
  const codeInput = document.getElementById("code-input");
  const feedback = document.getElementById("code-feedback");
  const keyList = document.getElementById("key-list");
  const foundCodesList = document.getElementById("found-codes-list");

  function grantKey(keyObj, codeLabel) {
    if (!state.keys.some((k) => k.id === keyObj.id)) {
      state.keys.push(keyObj);
    }
    if (codeLabel && !state.foundCodes.includes(codeLabel)) {
      state.foundCodes.push(codeLabel);
    }
    saveState(state);
    renderInventory(keyObj.id);
  }

  function renderInventory(animateKeyId = null) {
    keyList.innerHTML = "";
    state.keys.forEach((key) => {
      const card = document.createElement("div");
      card.className = "key-item" + (key.id === animateKeyId ? " key-pop-anim" : "");
      card.draggable = true;
      card.dataset.keyId = key.id;
      card.innerHTML = `
        <span class="key-emoji" aria-hidden="true">${key.emoji}</span>
        <span class="key-name">${key.name}</span>
      `;
      card.addEventListener("dragstart", (e) => {
        sound.playSelect();
        e.dataTransfer.setData("text/plain", key.id);
      });
      keyList.appendChild(card);
    });

    foundCodesList.innerHTML = "";
    state.foundCodes.forEach((code) => {
      const li = document.createElement("li");
      li.textContent = code;
      foundCodesList.appendChild(li);
    });
  }

  toggleBtn?.addEventListener("click", () => {
    sound.playSelect();
    drawer?.classList.toggle("hidden");
  });

  closeBtn?.addEventListener("click", () => {
    sound.playSelect();
    drawer?.classList.add("hidden");
  });

  codeForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const entered = codeInput.value.trim().toUpperCase();
    const reward = CODE_REWARDS[entered];
    if (!reward) {
      feedback.textContent = "Code not recognized yet. Check your clue and try again.";
      return;
    }
    sound.playUnlock();
    grantKey(
      {
        id: reward.keyId,
        name: reward.keyName,
        emoji: reward.emoji,
        targetRoom: reward.targetRoom
      },
      entered
    );
    feedback.textContent = reward.message;
    codeInput.value = "";
  });

  document.querySelectorAll(".drop-target").forEach((target) => {
    target.addEventListener("dragover", (e) => {
      e.preventDefault();
      target.classList.add("drag-over");
    });
    target.addEventListener("dragleave", () => {
      target.classList.remove("drag-over");
    });
    target.addEventListener("drop", (e) => {
      e.preventDefault();
      target.classList.remove("drag-over");
      const keyId = e.dataTransfer.getData("text/plain");
      if (!keyId) return;

      if (target.dataset.acceptAllKeys === "true") {
        onChestProgress(keyId);
        return;
      }

      if (target.dataset.acceptKey === keyId) {
        sound.playUnlock();
        target.classList.add("unlock-burst");
        drawer?.classList.add("hidden");
        setTimeout(() => {
          onUnlockRoom("1");
        }, 420);
      }
    });
  });

  renderInventory();
  return { grantKey, renderInventory };
}