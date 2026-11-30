// js/room5.js
import { sound } from "./sound.js";
import { saveState } from "./storage.js";

const FINAL_LETTER_TITLE = "Birthday & Final Letter — For Yureii";
const FINAL_LETTER_TEXT = `Dear Yureii,
Greetings and a happy birthday to you! I really hope you had a very fun birthday today, and part of me wishes that I could've been there to celebrate it with you.
You have no idea how much of an impact you had on me, and because of that, I will always be, and forever be grateful to you. Now you're gonna wonder: "What did I ever do for you to be eternally grateful to me?"
You did something that left me shocked, in awe, and brought me a feeling of hope to be better again. You did something that I never even expected you to do, and what is that?
You stayed.
It means a lot to me, despite everything that I've done, you're still here. That alone makes me eternally grateful to ever be here with you. Each and every second, minute, hour, and day means a lot to me, even if it's a short while since we are pretty busy after all.
For your birthday, I wish that you will remain healthy, recover from your UTI, and lots of lots of bunnies and happiness. CivEng is hell but knowing you, you'll always find a way to crack a smile. Another thing, I wish that your goals/dreams will come true. Keep working hard and don't ever forget to take care of yourself din! :DD
Lastly, Even if I weren't able to be there, I will give you my gift named "gift.html", it may not be a physical gift, but it will be the MOST memorable gift that you'll ever receive coming from me (now I am scared if it will work or not LOL).
-Sim (Nov. 29, 2026)`;

export function initRoom5({ state }) {
  const chestBox = document.getElementById("room5-chest");
  const keyCountEl = document.getElementById("chest-key-count");
  const rewardPanel = document.getElementById("room5-reward");
  const openLetterBtn = document.getElementById("open-final-letter-btn");
  const modal = document.getElementById("letter-modal");
  const modalTitle = document.getElementById("letter-title");
  const modalBody = document.getElementById("letter-body");

  if (!chestBox || !keyCountEl || !rewardPanel) return { handleChestDrop: () => {} };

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