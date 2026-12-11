import "./style.css";
import * as THREE from "three";
import { createCheckerTexture } from "./game/createCheckerTexture";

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
scene.background = new THREE.Color("#b8dff0");

// Camera
const viewSize = 11;
const aspect = gamePanel.clientWidth / gamePanel.clientHeight;

const camera = new THREE.OrthographicCamera(
  (-viewSize * aspect) / 2,
  (viewSize * aspect) / 2,
  viewSize / 2,
  -viewSize / 2,
  0.1,
  100
);

camera.position.set(0, 14, 5);
camera.lookAt(0, 0, 0);

// Renderer
const renderer = new THREE.WebGLRenderer();

renderer.setSize(gamePanel.clientWidth, gamePanel.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

gamePanel.appendChild(renderer.domElement);

// Lights
const hemisphereLight = new THREE.HemisphereLight(
  "#ffffff",
  "#6b7280",
  2
);

scene.add(hemisphereLight);
const directionalLight = new THREE.DirectionalLight(
  "#ffffff",
  2
);

directionalLight.position.set(4, 8, 4);
scene.add(directionalLight);

// Kitchen Dimensions
const floorWidth = 13; // x
const floorDepth = 9; // z
const floorThickness = 0.4; // y

const wallHeight = 2;
const wallThickness = 0.6;

// Floor
const floorGeometry = new THREE.BoxGeometry(
  floorWidth,
  floorThickness,
  floorDepth
);

const checkerTexture = createCheckerTexture();
const floorMaterial = new THREE.MeshStandardMaterial({
  map: checkerTexture,
});

const floor = new THREE.Mesh(
  floorGeometry,
  floorMaterial
);

floor.position.set(0, -floorThickness / 2, 0);
scene.add(floor);

// Back Wall
const backWallGeometry = new THREE.BoxGeometry(
  floorWidth,
  wallHeight,
  wallThickness
);

const wallMaterial = new THREE.MeshStandardMaterial({
  color: "#593d33",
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

const sideWallGeometry = new THREE.BoxGeometry(
  wallThickness,
  wallHeight,
  floorDepth
);

const sideWall = new THREE.Mesh(
  sideWallGeometry,
  wallMaterial
);


sideWall.position.set(
  -floorWidth / 2,
  wallHeight / 2,
  0
);

scene.add(sideWall);

// Rendering

function render(): void {
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(render);

// Resize Handling

function resizeGame(): void {
  const width = gamePanel.clientWidth;
  const height = gamePanel.clientHeight;
  const newAspect = width / height;

  camera.left = (-viewSize * newAspect) / 2;
  camera.right = (viewSize * newAspect) / 2;
  camera.top = viewSize / 2;
  camera.bottom = -viewSize / 2;

  camera.updateProjectionMatrix();

  renderer.setSize(width, height, false);
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );
}

const resizeObserver = new ResizeObserver(resizeGame);
resizeObserver.observe(gamePanel);

resizeGame();