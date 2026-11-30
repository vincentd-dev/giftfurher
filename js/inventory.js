import { sound } from "./sound.js";
import { saveState } from "./storage.js";

export const CODE_REWARDS = {
  "2007": {
    keyId: "room-key-1",
    keyName: "Room Key 1",
    emoji: "🗝️",
    targetRoom: "1",
    message: "Room Key 1 unlocked! Drag it onto the gate lock to open Room 1."
  },
  "101010": {
    keyId: "key-2",
    keyName: "Key 2",
    emoji: "🗝️",
    targetRoom: "2",
    message: "Code 101010 accepted! Key 2 added to your inventory."
  },
  "SMALL": {
    keyId: "key-3",
    keyName: "Key 3",
    emoji: "🗝️",
    targetRoom: "3",
    message: "Code SMALL accepted! Key 3 added to your inventory."
  },
  "GRETEL&CLEINE": {
    keyId: "key-4",
    keyName: "Key 4",
    emoji: "🗝️",
    targetRoom: "4",
    message: "Code GRETEL&CLEINE accepted! Key 4 added to your inventory."
  },
  "DECEMBER2026": {
    keyId: "key-5",
    keyName: "Key 5",
    emoji: "🗝️",
    targetRoom: "5",
    message: "Code DECEMBER2026 accepted! Key 5 added to your inventory."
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
  const key3dLabel = document.getElementById("key-3d-label");

  function grantKey(keyObj, codeLabel) {
    if (!state.keys.some((k) => k.id === keyObj.id)) {
      state.keys.push(keyObj);
    }
    if (codeLabel && !state.foundCodes.includes(codeLabel)) {
      state.foundCodes.push(codeLabel);
    }
    saveState(state);
    renderInventory(keyObj.id);
    window.dispatchEvent(new CustomEvent("gift:key-updated", { detail: keyObj }));
  }

  function renderInventory(animateKeyId = null) {
    if (keyList) {
      keyList.innerHTML = "";
      state.keys.forEach((key) => {
        const card = document.createElement("div");
        card.className = "key-item" + (key.id === animateKeyId ? " key-pop-anim" : "");
        card.draggable = true;
        card.dataset.keyId = key.id;
        card.innerHTML = `
          <span class="key-emoji" aria-hidden="true">${key.emoji || "🗝️"}</span>
          <span class="key-name">${key.name}</span>
        `;
        card.addEventListener("dragstart", (e) => {
          sound.playSelect();
          e.dataTransfer.setData("text/plain", key.id);
          window.dispatchEvent(new CustomEvent("gift:key-drag", { detail: key }));
        });
        keyList.appendChild(card);
      });
    }

    if (key3dLabel) {
      const latest = state.keys[state.keys.length - 1];
      key3dLabel.textContent = latest ? latest.name : "No Key Active";
    }

    if (foundCodesList) {
      foundCodesList.innerHTML = "";
      state.foundCodes.forEach((code) => {
        const li = document.createElement("li");
        li.textContent = code;
        foundCodesList.appendChild(li);
      });
    }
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
        const roomToOpen = target.dataset.unlockRoom || "1";
        sound.playUnlock();
        target.classList.add("unlock-burst");
        drawer?.classList.add("hidden");
        setTimeout(() => {
          onUnlockRoom(roomToOpen);
        }, 420);
      }
    });
  });

  renderInventory();
  return { grantKey, renderInventory };
}