import "./style.css";
import * as THREE from "three";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Could not find #app");
}

app.innerHTML = `
  <main class= "game-layout">
    <section id="game-panel"></section>

    <aside id="algorithm-panel">
      <h2>Algorithm</h2>
      <p>Chef instructions will appear here </p>
    </aside>

    <section id="timeline-panel">
      <h2> Execution Timeline </h2>
    </section>
  </main>
`;

const gamePanel = document.querySelector<HTMLElement>("#game-panel");

if (!gamePanel) {
  throw new Error("Could not find #game-panel");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color("#b8dff0")

const viewSize = 7.5;
const aspect = gamePanel.clientWidth / gamePanel.clientHeight;

const camera = new THREE.OrthographicCamera(
  (-viewSize * aspect) / 2,
  (viewSize * aspect) / 2,
  viewSize / 2,
  -viewSize / 2,
  0.1,
  100
);

camera.position.set(0, 16, 10);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer();

renderer.setSize(gamePanel.clientWidth, gamePanel.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

gamePanel.appendChild(renderer.domElement);

// general hemisphere light: general glowing
const hemisphereLight = new THREE.HemisphereLight(
  "#ffffff",
  "#6b7280",
  2
);

scene.add(hemisphereLight);

// directional light - for shadows
const directionalLight = new THREE.DirectionalLight(
  "#ffffff",
  2
);

directionalLight.position.set(4, 8, 4);
scene.add(directionalLight);

function createCheckerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not find checker texture creator");
  }

  const lightTile = "#f2d6b3";
  const darkTile = "#d9aa7c";
  const tileSize = 64;

  context.fillStyle = lightTile;
  context.fillRect(0, 0, tileSize, tileSize);
  context.fillRect(
    tileSize,
    tileSize,
    tileSize,
    tileSize
  );

  context.fillStyle = darkTile;
  context.fillRect(
    tileSize,
    0,
    tileSize,
    tileSize
  );
  context.fillRect(
    0,
    tileSize,
    tileSize,
    tileSize
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;

  texture.repeat.set(6,4);

  texture.magFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

const floorGeometry = new THREE.BoxGeometry(12, 0.4, 8);

const checkerTexture = createCheckerTexture();
const floorMaterial = new THREE.MeshStandardMaterial({
  map: checkerTexture,
});

const floor = new THREE.Mesh(
  floorGeometry,
  floorMaterial
);

floor.position.set(0, -0.1, 0);
scene.add(floor);

function render(): void {
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(render);

function resizeGame() : void {
  const width = gamePanel.clientWidth;
  const height = gamePanel.clientHeight
  const newAspect = width / height;

  camera.left = (-viewSize * newAspect) / 2;
  camera.right = (viewSize * newAspect) / 2;
  camera.top = viewSize / 2;
  camera.bottom = -viewSize / 2;

  camera.updateProjectionMatrix();

  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

const resizeObserver = new ResizeObserver(resizeGame);
resizeObserver.observe(gamePanel);
resizeGame();
