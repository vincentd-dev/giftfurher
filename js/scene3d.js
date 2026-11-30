import * as THREE from "https://esm.sh/three@0.170.0";
import { sound } from "./sound.js";
import { saveState } from "./storage.js";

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
  canvasWrap.style.cssText = "width:100%;height:320px;border-radius:18px;overflow:hidden;position:relative;";
  host.appendChild(canvasWrap);

  const statusBar = document.createElement("div");
  statusBar.style.cssText = "margin-top:0.55rem;font-size:0.84rem;font-weight:700;";
  statusBar.textContent = "3D Stage: Spinning CD, 3D TV Housing & 3D Key";
  host.appendChild(statusBar);

  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x181120);

    const w = canvasWrap.clientWidth || 720;
    const h = canvasWrap.clientHeight || 320;
    camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 1.3, 4.8);
    camera.lookAt(0, 0.55, 0);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    canvasWrap.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffe6f2, 1.0));
    const keyLight = new THREE.PointLight(0xff9ec9, 2.2, 12);
    keyLight.position.set(2, 2.5, 2.5);
    scene.add(keyLight);

    // Table surface
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.2, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x382522, roughness: 0.75 })
    );
    table.position.set(0, -0.25, 0);
    scene.add(table);

    // 3D TV housing + screen
    const tvGroup = new THREE.Group();
    tvGroup.position.set(-0.7, 0.65, -0.2);
    const tvBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.02, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x3a2e47, roughness: 0.4, metalness: 0.15 })
    );
    const tvScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.78),
      new THREE.MeshStandardMaterial({
        color: 0x120c1b,
        emissive: 0x3b1838,
        emissiveIntensity: 0.7
      })
    );
    tvScreen.position.set(-0.08, 0.02, 0.195);
    tvGroup.add(tvBox, tvScreen);
    scene.add(tvGroup);

    // 3D CD disc
    const cdGroup = new THREE.Group();
    cdGroup.position.set(0.65, 0.05, 0.45);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.04, 36),
      new THREE.MeshStandardMaterial({ color: 0xff7eb6, metalness: 0.6, roughness: 0.25 })
    );
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.055, 24),
      new THREE.MeshStandardMaterial({ color: 0x181120 })
    );
    cdGroup.add(disc, hub);
    scene.add(cdGroup);

    // 3D Key (ring bow + shaft + teeth)
    const keyGroup = new THREE.Group();
    keyGroup.position.set(1.65, 0.22, 0.2);
    const bow = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.045, 14, 28),
      new THREE.MeshStandardMaterial({ color: 0xffb6d9, metalness: 0.7, roughness: 0.2 })
    );
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.42, 16),
      new THREE.MeshStandardMaterial({ color: 0xff7eb6, metalness: 0.7, roughness: 0.2 })
    );
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.32, 0, 0);
    const tooth1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.1, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xff7eb6, metalness: 0.7, roughness: 0.2 })
    );
    tooth1.position.set(0.45, -0.06, 0);
    const tooth2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.08, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xff7eb6, metalness: 0.7, roughness: 0.2 })
    );
    tooth2.position.set(0.34, -0.05, 0);
    keyGroup.add(bow, shaft, tooth1, tooth2);
    scene.add(keyGroup);

    window.addEventListener("gift:key-updated", (e) => {
      const name = e.detail?.name || "Key";
      statusBar.textContent = `3D Key Active: ${name}`;
      keyGroup.scale.setScalar(1.25);
      setTimeout(() => keyGroup.scale.setScalar(1), 250);
      if (state) {
        state.active3dKey = name;
        onSave?.(state);
      }
    });

    function onResize() {
      if (!renderer || !camera || disposed) return;
      const nw = canvasWrap.clientWidth || 720;
      const nh = canvasWrap.clientHeight || 320;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener("resize", onResize);

    function animate() {
      if (disposed) return;
      animFrameId = requestAnimationFrame(animate);
      disc.rotation.y += 0.025;
      keyGroup.rotation.y += 0.02;
      keyGroup.position.y = 0.22 + Math.sin(Date.now() * 0.004) * 0.05;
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
    statusBar.textContent = "WebGL 3D context unavailable; fallback UI active.";
    return null;
  }
}