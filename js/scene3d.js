import * as THREE from "https://esm.sh/three@0.170.0";
import { sound } from "./sound.js";
import { saveState } from "./storage.js";

const ROOM_MOODS = {
  gate: {
    bg: 0x16101f,
    floor: 0x261c33,
    wall: 0x20172b,
    accent: 0xff7eb6,
    ambient: 0xffe4f0
  },
  "1": {
    bg: 0x1c1412,
    floor: 0x38251e,
    wall: 0x2a1c17,
    accent: 0xffb36b,
    ambient: 0xffe7cc
  },
  "2": {
    bg: 0x21141d,
    floor: 0x422638,
    wall: 0x311c2a,
    accent: 0xff69b4,
    ambient: 0xffe0ef
  },
  "3": {
    bg: 0x241520,
    floor: 0x47293e,
    wall: 0x351e2e,
    accent: 0xff8ec7,
    ambient: 0xffe6f3
  },
  "4": {
    bg: 0x100b1a,
    floor: 0x1d1330,
    wall: 0x160e26,
    accent: 0x9d6bff,
    ambient: 0xdcc8ff
  },
  "5": {
    bg: 0x191224,
    floor: 0x322347,
    wall: 0x241936,
    accent: 0xffd166,
    ambient: 0xfff3cc
  }
};

function createDetailedTvUnit() {
  const group = new THREE.Group();

  const cabinetMat = new THREE.MeshStandardMaterial({
    color: 0x3a2e47,
    roughness: 0.42,
    metalness: 0.18
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x564469,
    roughness: 0.35,
    metalness: 0.25
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x110b19,
    emissive: 0x3d193d,
    emissiveIntensity: 0.75,
    roughness: 0.18
  });
  const dialMat = new THREE.MeshStandardMaterial({
    color: 0xff9ec9,
    roughness: 0.3,
    metalness: 0.4
  });

  // Main 3D TV housing
  const housing = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.15, 0.46), cabinetMat);
  housing.position.set(0, 0.72, 0);
  group.add(housing);

  // Inner screen bezel frame
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.92, 0.49), trimMat);
  bezel.position.set(-0.14, 0.72, 0.01);
  group.add(bezel);

  // Screen surface
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.8), screenMat);
  screen.position.set(-0.14, 0.72, 0.26);
  group.add(screen);

  // Right-side control panel: 2 tuning/volume dials + speaker slats
  const dialTop = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 20), dialMat);
  dialTop.rotation.x = Math.PI / 2;
  dialTop.position.set(0.66, 0.92, 0.25);

  const dialBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 20), dialMat);
  dialBottom.rotation.x = Math.PI / 2;
  dialBottom.position.set(0.66, 0.68, 0.25);

  group.add(dialTop, dialBottom);

  for (let i = 0; i < 5; i += 1) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.03), trimMat);
    slat.position.set(0.66, 0.45 - i * 0.05, 0.24);
    group.add(slat);
  }

  // Stand base & 4 angled legs
  const standPlate = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.52), trimMat);
  standPlate.position.set(0, 0.12, 0);
  group.add(standPlate);

  const legOffsets = [
    [-0.5, -0.2],
    [0.5, -0.2],
    [-0.5, 0.2],
    [0.5, 0.2]
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.24, 12), cabinetMat);
    leg.position.set(lx, 0.0, lz);
    group.add(leg);
  });

  return { group, screen, dialTop, dialBottom };
}

function createDetailedCdDisc() {
  const group = new THREE.Group();

  const discMat = new THREE.MeshStandardMaterial({
    color: 0xff85bd,
    metalness: 0.72,
    roughness: 0.18
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xffe3f1,
    metalness: 0.55,
    roughness: 0.25
  });
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x191224,
    roughness: 0.45
  });

  // Outer disc body
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.035, 48), discMat);
  // Inner label ring
  const labelRing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.042, 36), ringMat);
  // Center spindle hole rim
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 24), hubMat);

  group.add(disc, labelRing, hub);
  return group;
}

function createDetailedKeyMesh() {
  const group = new THREE.Group();

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xffb3d6,
    metalness: 0.78,
    roughness: 0.2
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xff5ca8,
    metalness: 0.65,
    roughness: 0.25
  });

  // Bow (handle ring)
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 16, 32), metalMat);
  bow.position.set(-0.22, 0, 0);

  // Collar + shaft
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 16), accentMat);
  collar.rotation.z = Math.PI / 2;
  collar.position.set(0.0, 0, 0);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.46, 16), metalMat);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.set(0.24, 0, 0);

  // Teeth along shaft
  const toothA = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.11, 0.045), metalMat);
  toothA.position.set(0.39, -0.065, 0);

  const toothB = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.085, 0.045), accentMat);
  toothB.position.set(0.27, -0.055, 0);

  group.add(bow, collar, shaft, toothA, toothB);
  return group;
}

function createRoomShell() {
  const group = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x38251e, roughness: 0.8 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2a1c17, roughness: 0.88 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xffb36b, roughness: 0.5 });

  // Floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.25, 8.5), floorMat);
  floor.position.set(0, -0.25, 0);
  group.add(floor);

  // Back wall + left & right walls surrounding the scene
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.6, 0.25), wallMat);
  backWall.position.set(0, 2.0, -3.6);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.6, 8.5), wallMat);
  leftWall.position.set(-4.6, 2.0, 0.5);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.6, 8.5), wallMat);
  rightWall.position.set(4.6, 2.0, 0.5);

  // Baseboard trim
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.14, 0.28), trimMat);
  baseboard.position.set(0, -0.06, -3.46);

  group.add(backWall, leftWall, rightWall, baseboard);
  return { group, floorMat, wallMat, trimMat };
}

export function initInteractive3DStage({
  containerId = "interactive-3d-stage",
  state = null,
  onSave = saveState
} = {}) {
  const host = document.getElementById(containerId);
  if (!host) return null;

  let renderer = null;
  let scene = null;
  let camera = null;
  let animFrameId = null;
  let disposed = false;

  host.innerHTML = "";

  const canvasWrap = document.createElement("div");
  canvasWrap.style.cssText =
    "width:100%;height:360px;border-radius:18px;overflow:hidden;position:relative;border:1px solid var(--border-soft);";
  host.appendChild(canvasWrap);

  const hudRow = document.createElement("div");
  hudRow.style.cssText =
    "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.6rem;margin-top:0.65rem;";
  const initialKeyName = state?.keys?.[state.keys.length - 1]?.name || "No Key Active";
  hudRow.innerHTML = `
    <span id="stage3d-status" style="font-size:0.85rem;font-weight:700;">
      3D Room Environment — Active Key: ${initialKeyName}
    </span>
    <div style="display:flex;gap:0.4rem;">
      <button id="cam-overview-btn" class="anim-btn small-btn" type="button">Room View</button>
      <button id="cam-tv-btn" class="anim-btn small-btn" type="button">3D TV</button>
      <button id="cam-key-btn" class="anim-btn small-btn" type="button">3D Key</button>
    </div>
  `;
  host.appendChild(hudRow);

  const statusEl = document.getElementById("stage3d-status");
  const targetCamPos = new THREE.Vector3(0, 1.55, 5.2);
  const targetLookAt = new THREE.Vector3(0, 0.65, -0.3);
  const currentLookAt = new THREE.Vector3(0, 0.65, -0.3);

  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(ROOM_MOODS["1"].bg);

    const w = canvasWrap.clientWidth || 760;
    const h = canvasWrap.clientHeight || 360;
    camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 100);
    camera.position.copy(targetCamPos);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    canvasWrap.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(ROOM_MOODS["1"].ambient, 0.95);
    scene.add(ambientLight);

    const mainLight = new THREE.PointLight(ROOM_MOODS["1"].accent, 2.4, 16);
    mainLight.position.set(1.8, 2.8, 2.6);
    scene.add(mainLight);

    const fillLight = new THREE.PointLight(0xffffff, 1.1, 16);
    fillLight.position.set(-2.4, 2.0, 2.0);
    scene.add(fillLight);

    // 3D Room shell around all objects
    const roomShell = createRoomShell();
    scene.add(roomShell.group);

    // Console table holding 3D TV & 3D CD
    const consoleTable = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.22, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x4a3128, roughness: 0.7 })
    );
    consoleTable.position.set(-0.35, 0.0, -0.4);
    scene.add(consoleTable);

    // 3D TV Unit
    const tvUnit = createDetailedTvUnit();
    tvUnit.group.position.set(-0.75, 0.11, -0.45);
    tvUnit.group.rotation.y = 0.18;
    scene.add(tvUnit.group);

    // 3D CD Disc
    const cdDisc = createDetailedCdDisc();
    cdDisc.position.set(0.68, 0.13, 0.05);
    scene.add(cdDisc);

    // 3D Key floating on right pedestal
    const keyPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.52, 0.55, 24),
      new THREE.MeshStandardMaterial({ color: 0x2e223b, roughness: 0.55 })
    );
    keyPedestal.position.set(2.15, 0.14, 0.35);
    scene.add(keyPedestal);

    const keyMesh = createDetailedKeyMesh();
    keyMesh.position.set(2.15, 0.78, 0.35);
    scene.add(keyMesh);

    document.getElementById("cam-overview-btn")?.addEventListener("click", () => {
      sound.playSelect();
      targetCamPos.set(0, 1.55, 5.2);
      targetLookAt.set(0, 0.65, -0.3);
    });

    document.getElementById("cam-tv-btn")?.addEventListener("click", () => {
      sound.playSelect();
      targetCamPos.set(-0.45, 1.05, 2.55);
      targetLookAt.set(-0.75, 0.8, -0.45);
    });

    document.getElementById("cam-key-btn")?.addEventListener("click", () => {
      sound.playSelect();
      targetCamPos.set(2.0, 1.15, 2.65);
      targetLookAt.set(2.15, 0.78, 0.35);
    });

    function applyRoomMood(roomKey) {
      const mood = ROOM_MOODS[roomKey] || ROOM_MOODS["1"];
      scene.background = new THREE.Color(mood.bg);
      roomShell.floorMat.color.setHex(mood.floor);
      roomShell.wallMat.color.setHex(mood.wall);
      roomShell.trimMat.color.setHex(mood.accent);
      ambientLight.color.setHex(mood.ambient);
      mainLight.color.setHex(mood.accent);
    }

    window.addEventListener("gift:room-changed", (e) => {
      const roomKey = e.detail?.roomId || "1";
      applyRoomMood(roomKey);
    });

    window.addEventListener("gift:key-updated", (e) => {
      const name = e.detail?.name || "Key";
      if (statusEl) {
        statusEl.textContent = `3D Room Environment — Active Key: ${name}`;
      }
      keyMesh.scale.setScalar(1.28);
      setTimeout(() => keyMesh.scale.setScalar(1), 240);
      if (state) {
        state.active3dKey = name;
        onSave?.(state);
      }
    });

    function onResize() {
      if (!renderer || !camera || disposed) return;
      const nw = canvasWrap.clientWidth || 760;
      const nh = canvasWrap.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener("resize", onResize);

    function animate() {
      if (disposed) return;
      animFrameId = requestAnimationFrame(animate);

      const t = Date.now() * 0.002;
      cdDisc.rotation.y += 0.025;
      tvUnit.dialTop.rotation.y = Math.sin(t) * 0.5;
      tvUnit.dialBottom.rotation.y = Math.cos(t * 0.8) * 0.5;

      keyMesh.rotation.y += 0.02;
      keyMesh.position.y = 0.78 + Math.sin(t * 1.6) * 0.06;

      camera.position.lerp(targetCamPos, 0.07);
      currentLookAt.lerp(targetLookAt, 0.08);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
    }
    animate();

    return {
      dispose() {
        disposed = true;
        if (animFrameId) cancelAnimationFrame(animFrameId);
        window.removeEventListener("resize", onResize);
        renderer?.dispose();
      }
    };
  } catch {
    if (statusEl) {
      statusEl.textContent = "3D WebGL view unavailable in this browser.";
    }
    return null;
  }
}