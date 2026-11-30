import * as THREE from "https://esm.sh/three@0.170.0";
import { sound } from "./sound.js";
import { saveState } from "./storage.js";

/**
 * Interactive 3D Stage inspired by the 3D bloom, 3D CD/player,
 * 3D volume book ("PAGE 1" live editor), and cozy room props.
 * Safe to call even if container is absent or WebGL is unavailable.
 */
export function initInteractive3DStage({
  containerId = "interactive-3d-stage",
  state = null,
  onSave = saveState
} = {}) {
  const host = document.getElementById(containerId);
  if (!host) return null;

  if (state && !state.volumePage1) {
    state.volumePage1 = { "volume-1": "" };
  }

  let renderer = null;
  let scene = null;
  let camera = null;
  let animFrameId = null;
  let isDisposed = false;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const interactiveMeshes = [];

  // Build lightweight HTML HUD inside the 3D host for Book "PAGE 1" & Prop/CD actions
  host.innerHTML = "";
  host.style.position = host.style.position || "relative";

  const canvasWrap = document.createElement("div");
  canvasWrap.className = "stage3d-canvas-wrap";
  canvasWrap.style.cssText = "width:100%;height:340px;border-radius:18px;overflow:hidden;position:relative;";
  host.appendChild(canvasWrap);

  const hudOverlay = document.createElement("div");
  hudOverlay.className = "stage3d-hud";
  hudOverlay.style.cssText =
    "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.6rem;margin-top:0.75rem;";
  hudOverlay.innerHTML = `
    <div id="stage3d-status" style="font-size:0.86rem;font-weight:700;">
      3D Stage Ready — Click the 3D Book, 3D CD, TV, or Candle/Cake prop
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
      <button id="stage3d-bloom-btn" class="anim-btn small-btn primary-btn" type="button">🌸 Petal Bloom</button>
      <button id="stage3d-book-btn" class="anim-btn small-btn" type="button">📖 Open Book (Page 1)</button>
      <button id="stage3d-focus-btn" class="anim-btn small-btn" type="button">📺 Focus TV &amp; CD</button>
    </div>
  `;
  host.appendChild(hudOverlay);

  const bookPanel = document.createElement("div");
  bookPanel.className = "stage3d-book-panel hidden";
  bookPanel.style.cssText =
    "margin-top:0.75rem;padding:0.9rem 1rem;border-radius:16px;border:1px solid var(--accent);background:rgba(255,255,255,0.08);";
  const initialPage1 = state?.volumePage1?.["volume-1"] || "";
  bookPanel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.45rem;">
      <strong>Volume 1 — Scrapbook &amp; Page 1</strong>
      <button id="stage3d-close-book" class="anim-btn small-btn" type="button">Close</button>
    </div>
    <p id="stage3d-page1-preview" style="font-size:0.9rem;margin-bottom:0.6rem;white-space:pre-wrap;">${
      initialPage1 || "No Page 1 note written yet."
    }</p>
    <form id="stage3d-page1-form" style="display:flex;flex-wrap:wrap;gap:0.5rem;">
      <input
        id="stage3d-page1-input"
        type="text"
        placeholder="Write Page 1 note..."
        value="${initialPage1.replace(/"/g, "&quot;")}"
        style="flex:1;min-width:180px;padding:0.45rem 0.7rem;border-radius:10px;border:1px solid var(--border-soft);background:var(--bg-main);color:var(--text-main);"
      />
      <button type="submit" class="anim-btn small-btn primary-btn">Done</button>
    </form>
  `;
  host.appendChild(bookPanel);

  const statusEl = document.getElementById("stage3d-status");
  const bloomBtn = document.getElementById("stage3d-bloom-btn");
  const bookBtn = document.getElementById("stage3d-book-btn");
  const focusBtn = document.getElementById("stage3d-focus-btn");
  const closeBookBtn = document.getElementById("stage3d-close-book");
  const page1Form = document.getElementById("stage3d-page1-form");
  const page1Input = document.getElementById("stage3d-page1-input");
  const page1Preview = document.getElementById("stage3d-page1-preview");

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function toggleBook(forceOpen = null) {
    sound.playSelect();
    const shouldOpen = forceOpen !== null ? forceOpen : bookPanel.classList.contains("hidden");
    bookPanel.classList.toggle("hidden", !shouldOpen);
    setStatus(shouldOpen ? "Reading Volume 1 — edit Page 1 below and click Done." : "3D Stage Ready.");
  }

  bloomBtn?.addEventListener("click", () => {
    sound.playNotify();
    triggerPetalBloom();
    setStatus("3D flower petals bloomed across the stage!");
  });

  bookBtn?.addEventListener("click", () => toggleBook(true));
  closeBookBtn?.addEventListener("click", () => toggleBook(false));

  page1Form?.addEventListener("submit", (e) => {
    e.preventDefault();
    sound.playSelect();
    const val = (page1Input?.value || "").trim();
    if (state) {
      state.volumePage1 = { ...(state.volumePage1 || {}), "volume-1": val };
      onSave?.(state);
    }
    if (page1Preview) {
      page1Preview.textContent = val || "No Page 1 note written yet.";
    }
    setStatus("Saved Page 1 note!");
  });

  let targetCamPos = new THREE.Vector3(0, 1.4, 5.2);
  let targetLookAt = new THREE.Vector3(0, 0.6, 0);
  const currentLookAt = new THREE.Vector3(0, 0.6, 0);

  focusBtn?.addEventListener("click", () => {
    sound.playSelect();
    targetCamPos.set(0.3, 1.25, 3.3);
    targetLookAt.set(0, 0.85, 0);
    setStatus("Focused on the 3D TV & CD disc.");
  });

  // Petals group for bloom burst
  const petalsGroup = new THREE.Group();
  const petalGeo = new THREE.ConeGeometry(0.12, 0.34, 5);
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xff7eb6,
    roughness: 0.4,
    metalness: 0.05
  });
  const petals = [];
  for (let i = 0; i < 36; i += 1) {
    const mesh = new THREE.Mesh(petalGeo, petalMat);
    mesh.visible = false;
    mesh.userData = {
      vel: new THREE.Vector3(),
      rotSpeed: new THREE.Vector3(),
      life: 0
    };
    petalsGroup.add(mesh);
    petals.push(mesh);
  }

  function triggerPetalBloom() {
    petals.forEach((p, idx) => {
      p.visible = true;
      p.position.set(0, 0.8, 0.4);
      const angle = (idx / petals.length) * Math.PI * 2;
      const speed = 0.025 + (idx % 5) * 0.008;
      p.userData.vel.set(
        Math.cos(angle) * speed,
        0.03 + (idx % 3) * 0.012,
        Math.sin(angle) * speed
      );
      p.userData.rotSpeed.set(0.06, 0.08, 0.05);
      p.userData.life = 1.0;
    });
  }

  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1b1422);

    const width = canvasWrap.clientWidth || 720;
    const height = canvasWrap.clientHeight || 340;

    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.copy(targetCamPos);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    canvasWrap.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffe6f2, 0.95);
    scene.add(ambientLight);

    const warmLight = new THREE.PointLight(0xffb870, 2.2, 12);
    warmLight.position.set(2.2, 2.8, 2.4);
    scene.add(warmLight);

    const pinkLight = new THREE.PointLight(0xff7eb6, 1.8, 12);
    pinkLight.position.set(-2.2, 2.0, 2.2);
    scene.add(pinkLight);

    // Table / counter surface
    const tableMesh = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.22, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x3a2824, roughness: 0.7 })
    );
    tableMesh.position.set(0, -0.25, 0);
    scene.add(tableMesh);

    // 1. 3D TV Unit
    const tvGroup = new THREE.Group();
    tvGroup.position.set(-0.6, 0.65, -0.25);
    const tvHousing = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 1.0, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x3b3047, roughness: 0.45, metalness: 0.15 })
    );
    const tvScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.76),
      new THREE.MeshStandardMaterial({
        color: 0x161021,
        emissive: 0x3c1d3d,
        emissiveIntensity: 0.65,
        roughness: 0.2
      })
    );
    tvScreen.position.set(-0.08, 0.02, 0.185);
    tvGroup.add(tvHousing, tvScreen);
    tvHousing.userData = { action: "tv", label: "3D TV — Plays video & lyrics inside the screen." };
    interactiveMeshes.push(tvHousing);
    scene.add(tvGroup);

    // 2. 3D Spinning CD Disc
    const cdGroup = new THREE.Group();
    cdGroup.position.set(0.85, 0.12, 0.55);
    const discMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.04, 36),
      new THREE.MeshStandardMaterial({
        color: 0xff9ec9,
        metalness: 0.65,
        roughness: 0.22
      })
    );
    const hubMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.055, 24),
      new THREE.MeshStandardMaterial({ color: 0x1b1422, roughness: 0.5 })
    );
    cdGroup.add(discMesh, hubMesh);
    discMesh.userData = { action: "cd", label: "3D CD — Spins with your selected track." };
    interactiveMeshes.push(discMesh);
    scene.add(cdGroup);

    // 3. 3D Volume Book
    const bookMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.14, 0.82),
      new THREE.MeshStandardMaterial({ color: 0xff5ca8, roughness: 0.55 })
    );
    bookMesh.position.set(-1.65, -0.06, 0.45);
    bookMesh.rotation.y = 0.28;
    bookMesh.userData = { action: "book", label: "Volume 1 Book — Click to read/edit Page 1." };
    interactiveMeshes.push(bookMesh);
    scene.add(bookMesh);

    // 4. 3D Candle / Cake Prop
    const propMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.24, 0.34, 24),
      new THREE.MeshStandardMaterial({ color: 0xfff0f7, roughness: 0.5 })
    );
    propMesh.position.set(1.85, 0.03, -0.1);
    propMesh.userData = { action: "prop", label: "Cozy Table Prop — Warm glow on the counter." };
    interactiveMeshes.push(propMesh);
    scene.add(propMesh);

    scene.add(petalsGroup);

    function onPointerDown(e) {
      if (!renderer || !camera) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (!hits.length) return;

      const hitData = hits[0].object.userData;
      sound.playSelect();
      if (hitData?.label) setStatus(hitData.label);

      if (hitData?.action === "book") {
        toggleBook(true);
      } else if (hitData?.action === "cd") {
        discMesh.rotation.y += 1.2;
        triggerPetalBloom();
      } else if (hitData?.action === "tv") {
        targetCamPos.set(-0.4, 0.95, 2.7);
        targetLookAt.set(-0.6, 0.65, -0.25);
      } else if (hitData?.action === "prop") {
        targetCamPos.set(1.5, 0.85, 2.5);
        targetLookAt.set(1.85, 0.05, -0.1);
      }
    }

    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    function onResize() {
      if (!renderer || !camera || isDisposed) return;
      const w = canvasWrap.clientWidth || 720;
      const h = canvasWrap.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener("resize", onResize);

    function animate() {
      if (isDisposed) return;
      animFrameId = requestAnimationFrame(animate);

      discMesh.rotation.y += 0.018;
      warmLight.intensity = 2.0 + Math.sin(Date.now() * 0.004) * 0.25;

      petals.forEach((p) => {
        if (!p.visible) return;
        p.position.add(p.userData.vel);
        p.userData.vel.y -= 0.0008;
        p.rotation.x += p.userData.rotSpeed.x;
        p.rotation.y += p.userData.rotSpeed.y;
        p.userData.life -= 0.015;
        if (p.userData.life <= 0) {
          p.visible = false;
        }
      });

      camera.position.lerp(targetCamPos, 0.07);
      currentLookAt.lerp(targetLookAt, 0.08);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
    }
    animate();

    return {
      dispose() {
        isDisposed = true;
        if (animFrameId) cancelAnimationFrame(animFrameId);
        window.removeEventListener("resize", onResize);
        renderer?.domElement?.removeEventListener("pointerdown", onPointerDown);
        renderer?.dispose();
      },
      triggerPetalBloom
    };
  } catch {
    setStatus("3D WebGL view unavailable in this browser; interactive controls remain active.");
    return null;
  }
}