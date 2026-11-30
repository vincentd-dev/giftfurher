import { sound } from "./sound.js";

// Placeholder 10-CD catalogs for Room 1 and Room 3.
// Fill in audioSrc, coverSrc, artist, videoSrc, lyrics, screenNote, letterTitle, and letterBody when ready.
export const ROOM_CDS = {
  "1": Array.from({ length: 10 }, (_, i) => ({
    id: `r1-cd-${i + 1}`,
    title: `CD ${i + 1} — Song ${i + 1}`,
    artist: "Artist Placeholder",
    coverSrc: "",
    audioSrc: `./assets/audio/room1_song${i + 1}.mp3`,
    videoSrc: `./assets/video/room1_tv${i + 1}.mp4`,
    screenNote: `Screen Note for Room 1 — Song ${i + 1}`,
    lyrics: [
      { time: 0, text: `Track ${i + 1} playing inside the TV...` },
      { time: 6, text: "Timed lyric line placeholder" },
      { time: 12, text: "Next lyric line placeholder" }
    ],
    letterTitle: `Letter for Song ${i + 1}`,
    letterBody: `PLACEHOLDER LETTER FOR ROOM 1 — SONG ${i + 1}.\n\nReplace this text with your personal note when ready.`
  })),
  "3": Array.from({ length: 10 }, (_, i) => ({
    id: `r3-cd-${i + 1}`,
    title: `Pink CD ${i + 1} — Song ${i + 1}`,
    artist: "Artist Placeholder",
    coverSrc: "",
    audioSrc: `./assets/audio/room3_song${i + 1}.mp3`,
    videoSrc: `./assets/video/room3_tv${i + 1}.mp4`,
    screenNote: `Screen Note for Room 3 — Song ${i + 1}`,
    lyrics: [
      { time: 0, text: `Pink Room Track ${i + 1} playing inside the TV...` },
      { time: 6, text: "Timed lyric line placeholder" },
      { time: 12, text: "Next lyric line placeholder" }
    ],
    letterTitle: `Pink Room Letter ${i + 1}`,
    letterBody: `PLACEHOLDER LETTER FOR ROOM 3 — SONG ${i + 1}.\n\nReplace this text with your personal note when ready.`
  }))
};

export function initCdPlayers({ state, onSave } = {}) {
  const audioEl = document.getElementById("cd-audio");
  const notif = document.getElementById("letter-notification");
  const modal = document.getElementById("letter-modal");
  const letterTitle = document.getElementById("letter-title");
  const letterBody = document.getElementById("letter-body");
  const closeLetterBtn = document.getElementById("close-letter-btn");

  let activeTrack = null;
  let activeRoomId = null;

  function openLetterModal() {
    if (!activeTrack) return;
    sound.playSelect();
    letterTitle.textContent = activeTrack.letterTitle;
    letterBody.textContent = activeTrack.letterBody;
    modal?.classList.remove("hidden");
  }

  notif?.addEventListener("click", openLetterModal);
  closeLetterBtn?.addEventListener("click", () => {
    sound.playSelect();
    modal?.classList.add("hidden");
  });

  function setupRoomPlayer(roomId) {
    const rack = document.getElementById(`room${roomId}-cd-rack`);
    const slot = document.getElementById(`room${roomId}-cd-slot`);
    const disc = document.getElementById(`room${roomId}-spinning-disc`);
    const discLabel = disc?.querySelector(".disc-label");
    const ejectBtn = document.getElementById(`room${roomId}-eject-btn`);
    const noteBtn = document.getElementById(`room${roomId}-note-btn`);
    const loaderEl = document.getElementById(`room${roomId}-tv-loader`);
    const noteLayerEl = document.getElementById(`room${roomId}-tv-note`);
    const noteTextEl = document.getElementById(`room${roomId}-tv-note-text`);
    const videoEl = document.getElementById(`room${roomId}-tv-video`);
    const lyricsBox = document.getElementById(`room${roomId}-lyrics-box`);
    const tracks = ROOM_CDS[roomId];

    if (!rack || !slot || !disc || !videoEl || !lyricsBox || !tracks) return;

    rack.innerHTML = "";
    tracks.forEach((track) => {
      const card = document.createElement("div");
      card.className = "cd-disc-card";
      card.draggable = true;
      card.dataset.cdId = track.id;

      const artStyle = track.coverSrc
        ? `style="background-image:url('${track.coverSrc}')"`
        : "";

      card.innerHTML = `
        <div class="cd-mini-art" ${artStyle}></div>
        <span class="cd-title">${track.title}</span>
        <span class="cd-artist">${track.artist}</span>
      `;

      card.addEventListener("dragstart", (e) => {
        sound.playSelect();
        e.dataTransfer.setData("text/cd-id", track.id);
      });
      card.addEventListener("click", () => playTrack(track));
      rack.appendChild(card);
    });

    function renderLyrics(currentTime) {
      if (!activeTrack?.lyrics?.length) return;
      let currentIdx = 0;
      for (let i = 0; i < activeTrack.lyrics.length; i++) {
        if (currentTime >= activeTrack.lyrics[i].time) {
          currentIdx = i;
        } else {
          break;
        }
      }
      const prev = activeTrack.lyrics[currentIdx - 1]?.text || "";
      const curr = activeTrack.lyrics[currentIdx]?.text || "";
      const next = activeTrack.lyrics[currentIdx + 1]?.text || "";
      lyricsBox.innerHTML = `
        <p class="lyric-line">${prev}</p>
        <p class="lyric-line active-lyric">${curr}</p>
        <p class="lyric-line">${next}</p>
      `;
    }

    function playTrack(track) {
      sound.playSelect();
      activeTrack = track;
      activeRoomId = roomId;

      if (state?.lastSongByRoom) {
        state.lastSongByRoom[roomId] = track.id;
        onSave?.(state);
      }

      rack.querySelectorAll(".cd-disc-card").forEach((c) => {
        c.classList.toggle("is-playing", c.dataset.cdId === track.id);
      });

      loaderEl?.classList.remove("hidden");
      noteLayerEl?.classList.add("hidden");

      disc.classList.remove("is-ejecting");
      disc.classList.add("is-spinning");
      disc.style.backgroundImage = track.coverSrc ? `url("${track.coverSrc}")` : "";
      if (discLabel) discLabel.textContent = track.title.slice(0, 6);

      if (audioEl) {
        audioEl.src = track.audioSrc;
        audioEl.currentTime = 0;
        audioEl.play().catch(() => {});
      }

      videoEl.src = track.videoSrc;
      videoEl.muted = true;
      videoEl.loop = true;
      videoEl.play().catch(() => {});

      setTimeout(() => {
        loaderEl?.classList.add("hidden");
        renderLyrics(0);
      }, 240);

      if (notif) {
        notif.classList.add("hidden");
        void notif.offsetWidth;
        notif.classList.remove("hidden");
        sound.playNotify();
      }
    }

    function ejectCd() {
      if (!activeTrack || activeRoomId !== roomId) return;
      sound.playWhoosh();
      audioEl?.pause();
      videoEl.pause();
      noteLayerEl?.classList.add("hidden");
      disc.classList.remove("is-spinning");
      disc.classList.add("is-ejecting");

      const returnedCard = rack.querySelector(`[data-cd-id="${activeTrack.id}"]`);
      setTimeout(() => {
        disc.classList.remove("is-ejecting");
        disc.style.backgroundImage = "";
        if (discLabel) discLabel.textContent = "CD";
        if (returnedCard) {
          returnedCard.classList.remove("is-playing", "cd-returned");
          void returnedCard.offsetWidth;
          returnedCard.classList.add("cd-returned");
        }
        lyricsBox.innerHTML = `<p class="lyric-line active-lyric">CD ejected. Drag or select another CD to play...</p>`;
        activeTrack = null;
        activeRoomId = null;
      }, 560);
    }

    slot.addEventListener("dragover", (e) => {
      e.preventDefault();
      slot.classList.add("drag-over");
    });
    slot.addEventListener("dragleave", () => slot.classList.remove("drag-over"));
    slot.addEventListener("drop", (e) => {
      e.preventDefault();
      slot.classList.remove("drag-over");
      const cdId = e.dataTransfer.getData("text/cd-id");
      const found = tracks.find((t) => t.id === cdId);
      if (found) playTrack(found);
    });

    noteBtn?.addEventListener("click", () => {
      if (!activeTrack || !noteLayerEl || !noteTextEl) return;
      sound.playSelect();
      noteTextEl.textContent = activeTrack.screenNote || "";
      noteLayerEl.classList.toggle("hidden");
    });

    ejectBtn?.addEventListener("click", ejectCd);

    audioEl?.addEventListener("timeupdate", () => {
      if (activeRoomId === roomId && activeTrack) {
        renderLyrics(audioEl.currentTime);
      }
    });

    audioEl?.addEventListener("ended", () => {
      if (activeRoomId === roomId) ejectCd();
    });
  }

  setupRoomPlayer("1");
  setupRoomPlayer("3");
}