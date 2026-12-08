import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

function initProjector() {
  const stage = document.querySelector("#projector-stage");
  const status = document.querySelector("#projector-status");
  const panel = document.querySelector("#projector-controls");
  const speed = document.querySelector("#projector-speed");
  const color = document.querySelector("#projector-color");
  const pause = document.querySelector("#projector-pause");

  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch {
    status.textContent = "3D-сцена недоступна. Для неё требуется WebGL 2.";
    status.hidden = false;
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.domElement.setAttribute("aria-label", "Трёхмерная модель кинопроектора");
  stage.append(renderer.domElement);
  stage.hidden = false;
  panel.hidden = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e9f2fe");

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
  camera.position.set(5, 3.2, 6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.85, 0);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 12;
  controls.update();

  const ambient = new THREE.HemisphereLight("#ffffff", "#8195bb", 1.7);
  const keyLight = new THREE.DirectionalLight("#fff1da", 2.2);
  keyLight.position.set(3, 5, 4);
  scene.add(ambient, keyLight);

  const projector = new THREE.Group();
  scene.add(projector);

  const shellMaterial = new THREE.MeshStandardMaterial({
    color: color.value,
    roughness: 0.55,
  });
  const lensMaterial = new THREE.MeshStandardMaterial({
    color: "#152644",
    roughness: 0.3,
  });
  const reelMaterial = new THREE.MeshStandardMaterial({
    color: "#91a4c5",
    roughness: 0.4,
    metalness: 0.3,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.1, 1.25), shellMaterial);
  body.position.y = 0.55;

  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.43, 0.7, 32),
    lensMaterial,
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0.4, 0.62, 0.8);
  projector.add(body, lens);

  const reelGeometry = new THREE.CylinderGeometry(0.48, 0.48, 0.18, 32);

  for (const x of [-0.62, 0.62]) {
    const reel = new THREE.Mesh(reelGeometry, reelMaterial);
    reel.rotation.x = Math.PI / 2;
    reel.position.set(x, 1.53, 0);
    projector.add(reel);
  }

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(3, 48),
    new THREE.MeshStandardMaterial({ color: "#cbd9ed", roughness: 0.95 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  scene.add(floor);

  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;

    if (width === 0 || height === 0) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  resize();
  new ResizeObserver(resize).observe(stage);

  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function updatePauseLabel() {
    pause.textContent = paused ? "Продолжить вращение" : "Приостановить вращение";
  }

  updatePauseLabel();

  pause.addEventListener("click", () => {
    paused = !paused;
    updatePauseLabel();
  });

  color.addEventListener("input", () => {
    shellMaterial.color.set(color.value);
  });

  let previousTime;

  renderer.setAnimationLoop((time) => {
    const delta = Math.min((time - (previousTime ?? time)) / 1000, 0.05);
    previousTime = time;

    if (!paused) {
      projector.rotation.y += Number(speed.value) * delta;
    }

    controls.update();
    renderer.render(scene, camera);
  });
}

initProjector();