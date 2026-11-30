import { loadState, saveState } from "./storage.js";
import { sound } from "./sound.js";
import { initInventory } from "./inventory.js";
import {
  playFlashSlideTransition,
  playDungeonTransition,
  playWebcamHighFiveTransition
} from "./transitions.js";
import { initCdPlayers } from "./cdPlayer.js";
import { initRoom1 } from "./room1.js";
import { initRoom2 } from "./room2.js";
import { initRoom3 } from "./room3.js";
import { initRoom4 } from "./room4.js";
import { initRoom5 } from "./room5.js";

const state = loadState();
const themeBtn = document.getElementById("toggle-theme-btn");
const themeStatus = document.getElementById("theme-status");
const roomNav = document.getElementById("room-nav");

function applyTheme() {
  document.body.classList.toggle("theme-pink-floral", state.pinkThemeEnabled);
  themeStatus.textContent = state.pinkThemeEnabled ? "ON" : "OFF";
}

themeBtn.addEventListener("click", () => {
  sound.playSelect();
  state.pinkThemeEnabled = !state.pinkThemeEnabled;
  saveState(state);
  applyTheme();
});

function renderRoomNav() {
  const labels = {
    "1": "Room 1",
    "2": "Room 2",
    "3": "Room 3",
    "4": "Room 4",
    "5": "Room 5"
  };
  roomNav.innerHTML = "";
  Object.entries(labels).forEach(([roomId, label]) => {
    if (!state.unlockedRooms.includes(roomId)) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "anim-btn small-btn room-nav-btn" + (state.currentRoom === roomId ? " active-room-pill" : "");
    btn.textContent = label;
    btn.addEventListener("click", () => {
      sound.playSelect();
      navigateToRoom(roomId);
    });
    roomNav.appendChild(btn);
  });
}

function showView(roomId) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active-view", "room-slide-enter"));
  const target = roomId === "gate" ? document.getElementById("gate-view") : document.getElementById(`room-${roomId}`);
  if (!target) return;
  target.classList.add("active-view", "room-slide-enter");
  state.currentRoom = roomId;
  if (!state.unlockedRooms.includes(roomId)) {
    state.unlockedRooms.push(roomId);
  }
  saveState(state);
  renderRoomNav();
}

function navigateToRoom(roomId) {
  if (roomId === "2") {
    playWebcamHighFiveTransition(() => showView("2"));
  } else if (roomId === "4") {
    playDungeonTransition(() => showView("4"));
  } else {
    playFlashSlideTransition(() => showView(roomId));
  }
}

document.addEventListener("mouseover", (e) => {
  if (e.target.closest(".anim-btn")) sound.playHover();
});

const room5Api = initRoom5({ state });

const inventoryApi = initInventory({
  state,
  onUnlockRoom: (roomId) => {
    document.getElementById("gate-silhouette")?.classList.add("gate-opened");
    navigateToRoom(roomId);
  },
  onChestProgress: (keyId) => room5Api.handleChestDrop(keyId)
});

initCdPlayers();

initRoom1({
  onProceedToRoom2: () => {
    inventoryApi.grantKey(
      { id: "bunny-gate-key", name: "101010 Bunny Key", emoji: "🐰🗝️", targetRoom: "2" },
      "101010"
    );
    navigateToRoom("2");
  }
});

initRoom2({
  onProceedToRoom3: () => navigateToRoom("3")
});

initRoom3({ state });

initRoom4({
  onProceedToRoom5: () => navigateToRoom("5")
});

applyTheme();
renderRoomNav();
showView(state.currentRoom || "gate");