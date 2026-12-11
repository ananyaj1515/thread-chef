import "./style.css";
import * as THREE from "three";
import { createCheckerTexture } from "./game/scene/createCheckerTexture";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Could not find #app");
}

app.innerHTML = `
  <main class="game-layout">
    <section id="game-panel"></section>

    <aside id="algorithm-panel">
      <h2>Algorithm</h2>
      <p>Chef instructions will appear here</p>
    </aside>

    <section id="timeline-panel">
      <h2>Execution Timeline</h2>
    </section>
  </main>
`;

const gamePanel = document.querySelector<HTMLElement>("#game-panel");

if (!gamePanel) {
  throw new Error("Could not find #game-panel");
}

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color("#d8c4b4");

// Camera
const aspect = gamePanel.clientWidth / gamePanel.clientHeight;
const camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 100);

camera.position.set(0, 12.5, 15.5);
camera.lookAt(0, 0.2, -0.5);
// Renderer
const renderer = new THREE.WebGLRenderer();

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

renderer.setSize(gamePanel.clientWidth, gamePanel.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

gamePanel.appendChild(renderer.domElement);

// Lights
const hemisphereLight = new THREE.HemisphereLight(
  "#fff0d5",
  "#9a6748",
  1.3
);

scene.add(hemisphereLight);

const directionalLight = new THREE.DirectionalLight(
  "#ffc68d",
  3.6
);

directionalLight.position.set(-5, 12, 9);
directionalLight.castShadow = true;

directionalLight.shadow.mapSize.set(2048, 2048);

directionalLight.shadow.camera.left = -10;
directionalLight.shadow.camera.right = 10;
directionalLight.shadow.camera.top = 10;
directionalLight.shadow.camera.bottom = -10;
directionalLight.shadow.bias = -0.0005;
directionalLight.shadow.normalBias = 0.03;
directionalLight.shadow.radius = 4;

scene.add(directionalLight);

// Kitchen Dimensions
const floorWidth = 13; // x
const floorDepth = 9; // z
const floorThickness = 0.4; // y

const wallHeight = 2;
const wallThickness = 0.4;

// Floor
const floorGeometry = new THREE.BoxGeometry(
  floorWidth + wallThickness,
  floorThickness,
  floorDepth
);

const checkerTexture = createCheckerTexture();
const floorMaterial = new THREE.MeshStandardMaterial({
  map: checkerTexture,
  roughness: 0.9,
});

const floor = new THREE.Mesh(
  floorGeometry,
  floorMaterial
);

floor.position.set(0, -floorThickness / 2, 0);
scene.add(floor);

// Back Wall
const backWallGeometry = new THREE.BoxGeometry(
  floorWidth + (wallThickness),
  wallHeight,
  wallThickness
);

const wallMaterial = new THREE.MeshStandardMaterial({
  color: "#7f472d",
  roughness: 0.86,
});

const backWall = new THREE.Mesh(
  backWallGeometry,
  wallMaterial
);


backWall.position.set(
  0, wallHeight / 2, -floorDepth / 2
);

scene.add(backWall);

// Left Wall

const wallGeometry = new THREE.BoxGeometry(
  wallThickness,
  wallHeight,
  floorDepth
);

const leftWall = new THREE.Mesh(
  wallGeometry,
  wallMaterial
);


leftWall.position.set(
  -floorWidth / 2,
  wallHeight / 2,
  0
);

scene.add(leftWall);

const rightWall = new THREE.Mesh(
  wallGeometry,
  wallMaterial
);

rightWall.position.set(
  floorWidth / 2,
  wallHeight / 2,
  0
);

scene.add(rightWall);

// Rendering

function render(): void {
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(render);

// Resize Handling

function resizeGame(): void {
  const width = gamePanel!.clientWidth;
  const height = gamePanel!.clientHeight;
  camera.aspect = width / height;

  camera.updateProjectionMatrix();

  renderer.setSize(width, height, false);
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );
}

const resizeObserver = new ResizeObserver(resizeGame);
resizeObserver.observe(gamePanel);

resizeGame();
